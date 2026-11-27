from pathlib import Path
import json
import random

import joblib
import numpy as np
from PIL import Image
from sklearn.neighbors import KNeighborsClassifier

DATASET_ROOT = Path(r"E:\B.TECH\project\Crop_Disease_Prediction\Plant Village Dataset\Train")
MODEL_PATH = Path(r"E:\B.TECH\project\Crop_Disease_Prediction\plant_village_knn_model.joblib")
LABELS_PATH = Path(r"E:\B.TECH\project\Crop_Disease_Prediction\plant_village_labels.json")

random.seed(42)

samples = []
labels = []

for class_dir in sorted(DATASET_ROOT.iterdir()):
    if not class_dir.is_dir():
        continue
    image_paths = [p for p in class_dir.glob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png"}]
    selected = image_paths[:120]

    for image_path in selected:
        image = Image.open(image_path).convert("RGB")
        arr = np.asarray(image)
        features = []
        for channel in range(3):
            features.extend(np.histogram(arr[:, :, channel], bins=16, range=(0, 256))[0])
        samples.append(np.asarray(features, dtype=np.float32))
        labels.append(class_dir.name)

X = np.vstack(samples)
y = np.array(labels)

model = KNeighborsClassifier(n_neighbors=3, weights="distance")
model.fit(X, y)

joblib.dump(model, MODEL_PATH)
with LABELS_PATH.open("w", encoding="utf-8") as f:
    json.dump(sorted(set(labels)), f)

print(f"Saved model to {MODEL_PATH}")
print(f"Saved labels to {LABELS_PATH}")
print(f"Training samples: {len(X)}")
