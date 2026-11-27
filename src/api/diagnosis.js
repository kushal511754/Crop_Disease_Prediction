export async function diagnoseLocally({ imageBase64, question, language }) {
  let response;
  try {
    response = await fetch("/api/diagnose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64, question, language }),
    });
  } catch {
    throw new Error("Cannot reach the local diagnosis service. Restart the Vite server and try again.");
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`The local diagnosis service returned an invalid response (${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data?.error || `Local diagnosis failed (${response.status}).`);
  }

  if (!data || (!data.diagnosis && typeof data.answer !== "string")) {
    throw new Error("The local diagnosis service returned an unexpected response.");
  }

  return data;
}
