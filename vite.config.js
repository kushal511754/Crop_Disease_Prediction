import { Buffer } from "node:buffer";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import process from "node:process";
import { resolve } from "node:path";
import { createServer } from "node:net";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiPath = "/api/diagnose";
const maxRequestSize = 24 * 1024 * 1024;
const startupTimeoutMs = 15000;

function isDiagnosisRoute(pathname) {
  return (pathname.replace(/\/+$/, "") || "/") === apiPath;
}

function reserveLocalPort() {
  return new Promise((resolvePort, reject) => {
    const listener = createServer();
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const { port } = listener.address();
      listener.close((error) => {
        if (error) reject(error);
        else resolvePort(port);
      });
    });
  });
}

function localDiagnosisService() {
  let child;
  let backendUrl;
  let readyPromise;

  async function startBackend() {
    const root = process.cwd();
    const virtualEnvPython = resolve(root, ".venv", "Scripts", "python.exe");
    const python = process.env.KRISHIBOT_PYTHON ||
      (existsSync(virtualEnvPython) ? virtualEnvPython : "python");
    const script = resolve(root, "local_diagnosis_api.py");
    const port = await reserveLocalPort();
    backendUrl = `http://127.0.0.1:${port}`;

    child = spawn(python, [script], {
      cwd: root,
      env: {
        ...process.env,
        KRISHIBOT_API_HOST: "127.0.0.1",
        KRISHIBOT_API_PORT: String(port),
      },
      stdio: "inherit",
      windowsHide: true,
    });

    const startTime = Date.now();
    while (Date.now() - startTime < startupTimeoutMs) {
      if (child.exitCode !== null) {
        throw new Error(`Local diagnosis service exited with code ${child.exitCode}.`);
      }
      try {
        const health = await fetch(`${backendUrl}/health`);
        if (health.ok) return;
      } catch {
        await new Promise((resolveDelay) => setTimeout(resolveDelay, 200));
      }
    }
    throw new Error("Local diagnosis service did not start within 15 seconds.");
  }

  function stopBackend() {
    if (child && child.exitCode === null) child.kill();
  }

  async function handleRequest(req, res, next) {
    const requestUrl = new URL(req.url || "/", "http://localhost");
    if (!isDiagnosisRoute(requestUrl.pathname)) {
      next();
      return;
    }

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
      res.statusCode = 405;
      res.end(JSON.stringify({ error: "Only POST requests are supported." }));
      return;
    }

    const declaredSize = Number(req.headers["content-length"] || 0);
    if (declaredSize > maxRequestSize) {
      res.statusCode = 413;
      res.end(JSON.stringify({ error: "Image request is too large. Please upload a smaller image." }));
      return;
    }

    try {
      await readyPromise;
      const chunks = [];
      let requestSize = 0;
      for await (const chunk of req) {
        requestSize += chunk.length;
        if (requestSize > maxRequestSize) {
          res.statusCode = 413;
          res.end(JSON.stringify({ error: "Image request is too large. Please upload a smaller image." }));
          return;
        }
        chunks.push(chunk);
      }

      const upstream = await fetch(`${backendUrl}/diagnose`, {
        method: "POST",
        headers: { "content-type": req.headers["content-type"] || "application/json" },
        body: Buffer.concat(chunks),
      });
      res.statusCode = upstream.status;
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      if (!res.headersSent) {
        res.statusCode = 503;
        res.end(JSON.stringify({
          error: error instanceof Error ? error.message : "Local diagnosis service could not start.",
        }));
      }
    }
  }

  function attach(server) {
    server.middlewares.use(handleRequest);
    readyPromise = startBackend();
    readyPromise.catch(() => {});
    server.httpServer?.once("close", stopBackend);
    process.once("exit", stopBackend);
  }

  return {
    name: "local-diagnosis-service",
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

export default defineConfig({
  plugins: [react(), localDiagnosisService()],
});
