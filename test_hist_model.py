import glob
import os

import numpy as np
from PIL import Image
from sklearn.neighbors import KNeighborsClassifier

root = r"E:\B.TECH\project\Crop_Disease_Prediction\Plant Village Dataset\Train"

samples = []
labels = []

for class_dir in sorted(glob.glob(os.path.join(root, "*"))):
    if not os.path.isdir(class_dir):
        continue
    image_paths = glob.glob(os.path.join(class_dir, "*"))[:30]
    class_name = os.path.basename(class_dir)
    for path in image_paths:
        img = Image.open(path).convert("RGB")
        arr = np.asarray(img)
        hist = []
        for channel in range(3):
            hist.extend(np.histogram(arr[:, :, channel], bins=16, range=(0, 256))[0])
        samples.append(np.array(hist, dtype=np.float32))
        labels.append(class_name)

X = np.vstack(samples)
model = KNeighborsClassifier(n_neighbors=3, weights="distance")
model.fit(X, labels)

sample = glob.glob(r"E:\B.TECH\project\Crop_Disease_Prediction\Plant Village Dataset\Train\Apple - Healthy\*")[0]
img = Image.open(sample).convert("RGB")
arr = np.asarray(img)
hist = []
for channel in range(3):
    hist.extend(np.histogram(arr[:, :, channel], bins=16, range=(0, 256))[0])

a = np.array(hist, dtype=np.float32)
print("pred", model.predict([a])[0])
print("true", os.path.basename(os.path.dirname(sample)))
