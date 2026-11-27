import assert from "node:assert/strict";
import test from "node:test";
import { PNG } from "pngjs";
import diagnose from "../netlify/functions/diagnose.mjs";

function request(payload, method = "POST") {
  return new Request("http://localhost/api/diagnose", {
    method,
    headers: { "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(payload) : undefined,
  });
}

test("answers a supported text question", async () => {
  const response = await diagnose(request({ question: "How should I water crops?", language: "en" }));

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.match(body.answer, /Watering needs/i);
});

test("classifies a PNG image and returns the expected report shape", async () => {
  const image = new PNG({ width: 2, height: 2 });
  image.data.fill(0);
  for (let offset = 0; offset < image.data.length; offset += 4) image.data[offset + 3] = 255;
  const imageBase64 = PNG.sync.write(image).toString("base64");

  const response = await diagnose(request({ imageBase64, question: "", language: "en" }));

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.diagnosis.isPlant, true);
  assert.ok(body.diagnosis.crop);
  assert.ok(body.diagnosis.disease);
  assert.equal(body.diagnosis.source, "PlantVillage KNN classifier");
});

test("rejects unsupported HTTP methods", async () => {
  const response = await diagnose(request({}, "GET"));

  assert.equal(response.status, 405);
});
