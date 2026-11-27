import jpeg from "jpeg-js";
import { PNG } from "pngjs";
import model from "../model/plant_village_knn_model.json" with { type: "json" };

const MAX_REQUEST_BYTES = 20 * 1024 * 1024;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 20_000_000;
const SUPPORTED_LANGUAGES = new Set(["en", "hi", "mr"]);

const TEXT_RESPONSES = {
  photo: "Take a clear photo in daylight, focus on one affected leaf, include both healthy and affected areas, and avoid shadows or blur. A photo prediction is only a first check; compare it with the plant and symptoms in your field.",
  yellow: "Yellow leaves can result from watering problems, nutrient issues, pests, or disease. Check whether the soil is waterlogged or very dry, inspect the underside of leaves, and compare several plants before treating. Upload a clear leaf photo for a PlantVillage-class prediction.",
  spots: "Leaf spots may have several causes, including fungal or bacterial disease. Avoid wetting foliage, remove badly damaged leaves using clean tools, and do not apply a pesticide until the crop and cause are confirmed. Upload a clear photo for a PlantVillage-class prediction.",
  water: "Watering needs depend on the crop, soil, weather, and growth stage. Check soil moisture before watering, avoid leaving roots waterlogged, and prefer watering near the soil rather than over leaves.",
  general: "I can classify leaf photos against the bundled PlantVillage model and answer a few common crop-care questions. For other questions, share the crop name, visible symptoms, and when they began, or consult a local agricultural extension officer.",
};

function json(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function error(message, status) {
  return json({ error: message }, status);
}

function decodeBase64(value) {
  if (typeof value !== "string" || !value) {
    throw new Error("Image data must be Base64 text.");
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value) || value.length % 4 !== 0) {
    throw new Error("Image data is not valid Base64.");
  }

  return Buffer.from(value, "base64");
}

function decodeImage(bytes) {
  let decoded;
  try {
    decoded = jpeg.decode(bytes, { useTArray: true });
  } catch {
    try {
      decoded = PNG.sync.read(bytes);
    } catch {
      throw new Error("The uploaded file must be a JPEG or PNG image.");
    }
  }

  if (!decoded?.width || !decoded?.height || !decoded.data) {
    throw new Error("The uploaded file is not a supported image.");
  }

  if (decoded.width * decoded.height > MAX_IMAGE_PIXELS) {
    throw new Error("Image is too large to analyze. Please use an image under 20 megapixels.");
  }

  return decoded;
}

function imageHistogramFeatures(imageBytes) {
  const image = decodeImage(imageBytes);
  const features = new Array(48).fill(0);

  for (let offset = 0; offset < image.data.length; offset += 4) {
    features[Math.min(15, image.data[offset] >> 4)] += 1;
    features[16 + Math.min(15, image.data[offset + 1] >> 4)] += 1;
    features[32 + Math.min(15, image.data[offset + 2] >> 4)] += 1;
  }

  return features;
}

function predictLabel(features) {
  const nearest = [];

  for (let index = 0; index < model.features.length; index += 1) {
    const sample = model.features[index];
    let squaredDistance = 0;
    for (let featureIndex = 0; featureIndex < features.length; featureIndex += 1) {
      const difference = features[featureIndex] - sample[featureIndex];
      squaredDistance += difference * difference;
    }

    const candidate = { squaredDistance, target: model.targets[index] };
    const insertAt = nearest.findIndex((item) => squaredDistance < item.squaredDistance);
    if (insertAt === -1) nearest.push(candidate);
    else nearest.splice(insertAt, 0, candidate);
    if (nearest.length > model.neighbors) nearest.pop();
  }

  const hasExactMatch = nearest.some((item) => item.squaredDistance === 0);
  const scores = new Array(model.classes.length).fill(0);
  for (const item of nearest) {
    const weight = hasExactMatch
      ? (item.squaredDistance === 0 ? 1 : 0)
      : 1 / Math.sqrt(item.squaredDistance);
    scores[item.target] += weight;
  }

  let bestTarget = 0;
  for (let index = 1; index < scores.length; index += 1) {
    if (scores[index] > scores[bestTarget]) bestTarget = index;
  }
  return model.classes[bestTarget];
}

function diagnosisFromImage(imageBytes) {
  const label = predictLabel(imageHistogramFeatures(imageBytes));
  const [crop, disease = ""] = label.split(" - ", 2);
  const healthy = disease.toLowerCase().includes("healthy");

  return {
    isPlant: true,
    disease,
    crop,
    affectedPart: "Leaf (image-based estimate)",
    symptoms: `The PlantVillage KNN classifier matched this image to '${label}'. This is a preliminary image match, not a confirmed diagnosis.`,
    severity: healthy ? "Low" : "Needs inspection",
    treatment: {
      immediate: healthy
        ? "No disease symptoms were identified by this classifier. Continue regular monitoring and normal crop care."
        : "Treat this as a possible match, not a confirmed diagnosis. Inspect several plants and confirm the crop and symptoms before taking action.",
      organic: "",
      chemical: "",
      homemade: "",
    },
    prevention: healthy
      ? "Monitor new growth and keep tools clean. A healthy-class prediction does not rule out every plant problem."
      : "Keep foliage dry where practical, remove infected debris with clean tools, and seek crop-specific advice before using a pesticide.",
    additionalAdvice: TEXT_RESPONSES.general,
    source: "PlantVillage KNN classifier",
  };
}

function answerQuestion(question) {
  const normalized = question.toLocaleLowerCase();
  if (/(photo|picture|image|फोटो|तस्वीर|चित्र)/u.test(normalized)) return TEXT_RESPONSES.photo;
  if (/(yellow|yellowing|पीला|पिवळ)/u.test(normalized)) return TEXT_RESPONSES.yellow;
  if (/(spot|spots|धब्बा|डाग)/u.test(normalized)) return TEXT_RESPONSES.spots;
  if (/(water|watering|irrigat|पानी|सिंचन|पाणी)/u.test(normalized)) return TEXT_RESPONSES.water;
  return TEXT_RESPONSES.general;
}

export default async function diagnose(request) {
  if (request.method !== "POST") {
    return error("Only POST requests are supported.", 405);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return error("Image request is too large. Please upload a smaller image.", 413);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return error("The request body must be valid JSON.", 400);
  }

  if (!payload || typeof payload !== "object") {
    return error("Expected a JSON object.", 400);
  }

  if (!SUPPORTED_LANGUAGES.has(payload.language || "en")) {
    return error("Unsupported language.", 400);
  }

  try {
    if (payload.imageBase64) {
      const imageBytes = decodeBase64(payload.imageBase64);
      if (imageBytes.length > MAX_IMAGE_BYTES) {
        return error("Image is too large. Please upload an image under 12 MB.", 413);
      }
      return json({ diagnosis: diagnosisFromImage(imageBytes) });
    }

    if (typeof payload.question !== "string" || !payload.question.trim()) {
      return error("Enter a question or upload a leaf image.", 400);
    }
    return json({ answer: answerQuestion(payload.question) });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Diagnosis could not be completed.";
    return error(message, 400);
  }
}

export const config = { path: "/api/diagnose" };
