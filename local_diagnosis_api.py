from __future__ import annotations

import base64
import binascii
import io
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from PIL import Image, UnidentifiedImageError


ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "plant_village_knn_model.joblib"
MAX_REQUEST_BYTES = 20 * 1024 * 1024
MAX_IMAGE_BYTES = 12 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000
Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS
MODEL = joblib.load(MODEL_PATH) if MODEL_PATH.is_file() else None

TEXT_RESPONSES = {
    "photo": {
        "en": "Take a clear photo in daylight, focus on one affected leaf, include both healthy and affected areas, and avoid shadows or blur. A photo prediction is only a first check; compare it with the plant and symptoms in your field.",
        "hi": "दिन की रोशनी में प्रभावित पत्ती की साफ़ तस्वीर लें। पत्ती के स्वस्थ और प्रभावित दोनों हिस्से दिखाएं और धुंधली तस्वीर से बचें। तस्वीर से मिला अनुमान केवल शुरुआती जांच है; खेत के लक्षण भी देखें।",
        "mr": "दिवसाच्या प्रकाशात बाधित पानाचा स्पष्ट फोटो घ्या. पानाचा निरोगी आणि बाधित भाग दोन्ही दिसू द्या; धूसर फोटो टाळा. फोटोवरील अंदाज ही प्राथमिक तपासणी आहे—शेतातील लक्षणेही तपासा.",
    },
    "yellow": {
        "en": "Yellow leaves can result from watering problems, nutrient issues, pests, or disease. Check whether the soil is waterlogged or very dry, inspect the underside of leaves, and compare several plants before treating. Upload a clear leaf photo for a PlantVillage-class prediction.",
        "hi": "पत्तों का पीला होना अधिक या कम पानी, पोषक तत्वों की कमी, कीट या रोग के कारण हो सकता है। मिट्टी की नमी जांचें, पत्तों के नीचे कीट देखें और उपचार से पहले कई पौधों की जांच करें। अनुमान के लिए साफ़ पत्ती की तस्वीर अपलोड करें।",
        "mr": "पाने पिवळी होण्यामागे जास्त किंवा कमी पाणी, अन्नद्रव्यांची कमतरता, कीड किंवा रोग कारणीभूत असू शकतात. मातीतील ओलावा आणि पानांच्या खालची बाजू तपासा; उपचाराआधी अनेक झाडे पाहा. अंदाजासाठी स्पष्ट फोटो अपलोड करा.",
    },
    "spots": {
        "en": "Leaf spots may have several causes, including fungal or bacterial disease. Avoid wetting foliage, remove badly damaged leaves using clean tools, and do not apply a pesticide until the crop and cause are confirmed. Upload a clear photo for a PlantVillage-class prediction.",
        "hi": "पत्तों के धब्बों के कई कारण हो सकते हैं, जैसे फफूंद या बैक्टीरिया। पत्तों को गीला करने से बचें, बहुत खराब पत्ते साफ़ औज़ार से हटाएं और कारण की पुष्टि से पहले दवा न डालें। अनुमान के लिए साफ़ तस्वीर अपलोड करें।",
        "mr": "पानांवरील डागांचे कारण बुरशी किंवा जिवाणू असू शकतात. पानांवर पाणी पडणे टाळा, जास्त बाधित पाने स्वच्छ साधनाने काढा आणि कारण निश्चित होईपर्यंत औषध फवारू नका. अंदाजासाठी स्पष्ट फोटो अपलोड करा.",
    },
    "water": {
        "en": "Watering needs depend on the crop, soil, weather, and growth stage. Check soil moisture before watering, avoid leaving roots waterlogged, and prefer watering near the soil rather than over leaves.",
        "hi": "पानी की ज़रूरत फसल, मिट्टी, मौसम और पौधे की अवस्था पर निर्भर करती है। पानी देने से पहले मिट्टी की नमी जांचें, जड़ों में पानी जमा न होने दें और पत्तों के बजाय मिट्टी के पास पानी दें।",
        "mr": "पाण्याची गरज पीक, माती, हवामान आणि वाढीच्या अवस्थेवर अवलंबून असते. पाणी देण्यापूर्वी मातीतील ओलावा तपासा, मुळांजवळ पाणी साचू देऊ नका आणि पानांवर पाणी मारण्याऐवजी मुळांजवळ द्या.",
    },
    "general": {
        "en": "I run locally without a cloud AI service. I can classify leaf photos against the bundled PlantVillage model and answer a few common crop-care questions. For other questions, share the crop name, visible symptoms, and when they began, or consult a local agricultural extension officer.",
        "hi": "मैं बिना क्लाउड AI के आपके कंप्यूटर पर चलता हूँ। मैं तस्वीरों को PlantVillage मॉडल की श्रेणियों से मिलाता हूँ और फसल देखभाल के कुछ सामान्य सवालों के जवाब देता हूँ। अन्य सवालों के लिए फसल का नाम, लक्षण और उनके शुरू होने का समय बताएं या स्थानीय कृषि अधिकारी से सलाह लें।",
        "mr": "मी क्लाउड AI शिवाय तुमच्या संगणकावर चालतो. PlantVillage मॉडेलच्या वर्गांनुसार पानांचे फोटो तपासू शकतो आणि काही सामान्य पीक-देखभाल प्रश्नांची उत्तरे देऊ शकतो. इतर प्रश्नांसाठी पिकाचे नाव, लक्षणे आणि ती कधी सुरू झाली ते सांगा किंवा स्थानिक कृषी अधिकाऱ्यांचा सल्ला घ्या.",
    },
}


def image_histogram_features(image_bytes: bytes) -> np.ndarray:
    """Create the same 48-channel histogram features used by the training script."""
    try:
        with Image.open(io.BytesIO(image_bytes)) as image:
            if image.width * image.height > MAX_IMAGE_PIXELS:
                raise ValueError("Image is too large to analyze. Please use an image under 20 megapixels.")
            image = image.convert("RGB")
            pixels = np.asarray(image)
    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError("The uploaded file is not a supported image.") from exc

    features: list[int] = []
    for channel in range(3):
        histogram, _ = np.histogram(pixels[:, :, channel], bins=16, range=(0, 256))
        features.extend(histogram.tolist())
    return np.asarray(features, dtype=np.float32).reshape(1, -1)


def classify_image(image_bytes: bytes, language: str) -> dict[str, Any]:
    if MODEL is None:
        raise RuntimeError(f"Local model file is missing: {MODEL_PATH.name}")

    label = str(MODEL.predict(image_histogram_features(image_bytes))[0])
    crop, _, disease = label.partition(" - ")
    healthy = "healthy" in disease.lower()
    general_advice = TEXT_RESPONSES["general"][language]

    if healthy:
        treatment = {
            "immediate": {
                "en": "No disease symptoms were identified by this classifier. Continue regular monitoring and normal crop care.",
                "hi": "इस वर्गीकरण में रोग के लक्षण नहीं मिले। नियमित निगरानी और सामान्य देखभाल जारी रखें।",
                "mr": "या वर्गीकरणात रोगाची लक्षणे आढळली नाहीत. नियमित निरीक्षण आणि नेहमीची काळजी सुरू ठेवा.",
            }[language],
            "organic": "",
            "chemical": "",
            "homemade": "",
        }
        severity = {"en": "Low", "hi": "कम", "mr": "कमी"}[language]
        prevention = {
            "en": "Monitor new growth and keep tools clean. A healthy-class prediction does not rule out every plant problem.",
            "hi": "नई पत्तियों की निगरानी करें और औज़ार साफ़ रखें। स्वस्थ वर्ग का अनुमान हर समस्या को पूरी तरह नकारता नहीं है।",
            "mr": "नवीन वाढ तपासा आणि साधने स्वच्छ ठेवा. निरोगी वर्गाचा अंदाज प्रत्येक समस्या नाकारत नाही.",
        }[language]
    else:
        treatment = {
            "immediate": {
                "en": "Treat this as a possible match, not a confirmed diagnosis. Inspect several plants and confirm the crop and symptoms before taking action.",
                "hi": "इसे संभावित मिलान समझें, पक्का निदान नहीं। कोई कदम उठाने से पहले कई पौधों, फसल और लक्षणों की जांच करें।",
                "mr": "हा संभाव्य अंदाज आहे, निश्चित निदान नाही. कृतीपूर्वी अनेक झाडे, पीक आणि लक्षणे तपासा.",
            }[language],
            "organic": "",
            "chemical": "",
            "homemade": "",
        }
        severity = {"en": "Needs inspection", "hi": "जांच ज़रूरी", "mr": "तपासणी आवश्यक"}[language]
        prevention = {
            "en": "Keep foliage dry where practical, remove infected debris with clean tools, and seek crop-specific advice before using a pesticide.",
            "hi": "संभव हो तो पत्तों को सूखा रखें, संक्रमित अवशेष साफ़ औज़ार से हटाएं और कीटनाशक से पहले फसल-विशेष सलाह लें।",
            "mr": "शक्य असल्यास पाने कोरडी ठेवा, बाधित अवशेष स्वच्छ साधनाने काढा आणि कीटकनाशक वापरण्यापूर्वी पिकानुसार सल्ला घ्या.",
        }[language]

    return {
        "isPlant": True,
        "disease": disease,
        "crop": crop,
        "affectedPart": {"en": "Leaf (image-based estimate)", "hi": "पत्ती (तस्वीर पर आधारित अनुमान)", "mr": "पान (फोटोवर आधारित अंदाज)"}[language],
        "symptoms": {
            "en": f"The local PlantVillage KNN classifier matched this image to '{label}'. This is a preliminary image match, not a confirmed diagnosis.",
            "hi": f"स्थानीय PlantVillage KNN मॉडल ने तस्वीर को '{label}' से मिलाया। यह शुरुआती अनुमान है, पक्का निदान नहीं।",
            "mr": f"स्थानिक PlantVillage KNN मॉडेलने फोटो '{label}' या वर्गाशी जुळवला. हा प्राथमिक अंदाज आहे, निश्चित निदान नाही.",
        }[language],
        "severity": severity,
        "treatment": treatment,
        "prevention": prevention,
        "additionalAdvice": general_advice,
        "source": "Local PlantVillage KNN classifier",
    }


def answer_question(question: str, language: str) -> str:
    normalized = question.casefold()
    if any(word in normalized for word in ("photo", "picture", "image", "फोटो", "तस्वीर", "चित्र")):
        intent = "photo"
    elif any(word in normalized for word in ("yellow", "yellowing", "पिला", "पीला", "पिवळ", "पिवळी")):
        intent = "yellow"
    elif any(word in normalized for word in ("spot", "spots", "धब्बा", "धब्बे", "डाग")):
        intent = "spots"
    elif any(word in normalized for word in ("water", "watering", "irrigat", "पानी", "सिंचन", "पाणी")):
        intent = "water"
    else:
        intent = "general"
    return TEXT_RESPONSES[intent][language]


class DiagnosisHandler(BaseHTTPRequestHandler):
    def send_json(self, status: int, value: dict[str, Any]) -> None:
        body = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path == "/health":
            self.send_json(200, {"ok": True, "modelLoaded": MODEL is not None})
            return
        self.send_json(404, {"error": "Not found."})

    def do_POST(self) -> None:
        request_path = self.path.split("?", 1)[0].rstrip("/") or "/"
        if request_path != "/diagnose":
            self.send_json(404, {"error": "Not found."})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            if content_length <= 0 or content_length > MAX_REQUEST_BYTES:
                self.send_json(413, {"error": "Request is empty or too large. Please use an image under 16 MB."})
                return

            payload = json.loads(self.rfile.read(content_length))
            if not isinstance(payload, dict):
                raise ValueError("Expected a JSON object.")

            language = payload.get("language", "en")
            if not isinstance(language, str) or language not in {"en", "hi", "mr"}:
                raise ValueError("Unsupported language.")

            image_base64 = payload.get("imageBase64")
            if image_base64:
                if not isinstance(image_base64, str):
                    raise ValueError("Image data must be Base64 text.")
                try:
                    image_bytes = base64.b64decode(image_base64, validate=True)
                except (binascii.Error, ValueError) as exc:
                    raise ValueError("Image data is not valid Base64.") from exc
                if len(image_bytes) > MAX_IMAGE_BYTES:
                    self.send_json(413, {"error": "Image is too large. Please upload an image under 12 MB."})
                    return
                self.send_json(200, {"diagnosis": classify_image(image_bytes, language)})
                return

            question = payload.get("question", "")
            if not isinstance(question, str) or not question.strip():
                raise ValueError("Enter a question or upload a leaf image.")
            self.send_json(200, {"answer": answer_question(question, language)})
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json(400, {"error": "The request body must be valid JSON."})
        except ValueError as exc:
            self.send_json(400, {"error": str(exc)})
        except Exception as exc:
            self.send_json(500, {"error": f"Local diagnosis failed: {exc}"})

    def log_message(self, format: str, *args: Any) -> None:
        print(f"[local-diagnosis] {format % args}")


def main() -> None:
    host = os.environ.get("KRISHIBOT_API_HOST", "127.0.0.1")
    port = int(os.environ.get("KRISHIBOT_API_PORT", "8765"))
    if MODEL is None:
        print(f"Warning: model file not found at {MODEL_PATH}; image classification is unavailable.")
    server = ThreadingHTTPServer((host, port), DiagnosisHandler)
    print(f"Local diagnosis API listening on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
