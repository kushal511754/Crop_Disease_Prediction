# KrishiBot - Crop Disease Prediction

KrishiBot is a multilingual crop-health helper with local leaf-image classification, basic crop-care Q&A, and diagnosis history. It does not use Claude, Anthropic, or any cloud AI API. The web UI is React + Vite; image inference runs locally in Python with the bundled PlantVillage KNN model.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm, and the project's Python environment with NumPy, Pillow, scikit-learn, and joblib installed.

1. Install frontend packages:

   ```powershell
   npm install
   ```

2. Start the app:

   ```powershell
   npm run dev
   ```

3. Open the local URL printed by Vite, usually `http://localhost:5173/`.

Vite starts the Python diagnosis service automatically. It uses `.venv\Scripts\python.exe` when that environment exists; otherwise set `KRISHIBOT_PYTHON` to a Python executable that has the required packages. The local service binds only to `127.0.0.1`.

## Useful commands

```powershell
npm run build
npm run preview
npm run lint
```

`npm run preview` also starts the local diagnosis service. The Python service and Vite proxy are intended for local development/preview.

## Netlify deployment

The hosted site uses a Netlify Function at `/api/diagnose`. It includes an export of the bundled PlantVillage KNN training vectors and runs the same 3-neighbor, distance-weighted color-histogram matching algorithm as the local Python service. This is necessary because Netlify serves the React app separately from the local Python process.

Netlify reads `netlify.toml` during deployment. It builds the frontend with `npm run build`, publishes `dist`, and deploys `netlify/functions/diagnose.mjs` at `/api/diagnose`. Push the repository to the Git branch connected to Netlify and wait for its deployment to finish before testing the hosted URL.

The hosted function accepts JPEG and PNG files up to 12 MB. If `plant_village_knn_model.joblib` is retrained, regenerate the matching function data before committing:

```powershell
& .\.venv\Scripts\python.exe .\scripts\export_netlify_model.py
```

Test the function locally after installing the Node packages:

```powershell
npm run test:netlify
```

## Local API tests

With the project's Python environment installed:

```powershell
& .\.venv\Scripts\python.exe -m unittest discover -s tests
```

## Local model and limitations

`build_plant_village_model.py` trains a 3-neighbor distance-weighted KNN classifier from the local PlantVillage training folders. It extracts 48 RGB histogram features (16 bins per channel) and saves `plant_village_knn_model.joblib`. The bundled model contains 29 classes and 3,480 training feature vectors. `test_hist_model.py` performs a basic single-image prediction check.

The local model compares color histograms; it is not a vision-language model and does not provide free-form AI chat. Text questions receive limited local, keyword-based guidance in English, Hindi, or Marathi. Image matches are preliminary and should be confirmed by inspecting crop symptoms or consulting an agricultural expert. The training scripts do not report formal validation metrics, so do not claim a numerical accuracy without measuring it separately.
