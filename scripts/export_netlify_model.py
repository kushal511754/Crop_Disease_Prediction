"""Export the local scikit-learn KNN model for the Netlify Node function.

Run this only when plant_village_knn_model.joblib is retrained. The generated
JSON contains the fitted feature vectors and encoded class targets needed to
reproduce the existing 3-neighbor distance-weighted KNN prediction.
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib


ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT / "plant_village_knn_model.joblib"
OUTPUT_PATH = ROOT / "netlify" / "model" / "plant_village_knn_model.json"


def main() -> None:
    model = joblib.load(MODEL_PATH)
    payload = {
        "format": "plant-village-histogram-knn-v1",
        "neighbors": int(model.n_neighbors),
        "classes": [str(value) for value in model.classes_],
        "features": model._fit_X.tolist(),
        "targets": [int(value) for value in model._y],
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Exported {len(payload['features'])} KNN samples to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
