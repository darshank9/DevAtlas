# ML-Model — DevAtlas AI Chatbot (Machine Learning)

This folder contains the machine learning model and inference pipeline for the DevAtlas chatbot.

## Folder Structure

```
ML-Model/
├── data/              # Raw & processed training data (JSONL / CSV)
├── notebooks/         # Jupyter notebooks for training, evaluation, EDA
├── src/
│   ├── train.py       # Model training script
│   ├── infer.py       # Inference / prediction script
│   ├── preprocess.py  # Data cleaning & feature engineering
│   └── evaluate.py    # Evaluation metrics
├── models/            # Saved model weights / checkpoints
├── api/
│   └── app.py         # FastAPI / Flask server exposing /predict endpoint
├── requirements.txt   # Python dependencies
└── README.md          # This file
```

## Getting Started

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Prepare data
Place raw training data in `data/raw/` and run:
```bash
python src/preprocess.py
```

### 3. Train the model
```bash
python src/train.py
```

### 4. Start the inference API
```bash
uvicorn api.app:app --host 0.0.0.0 --port 8000
```

The chatbot frontend will call `POST http://localhost:8000/predict` with `{ "message": "..." }`.

## API Contract

**Endpoint:** `POST /predict`

**Request:**
```json
{ "message": "What is a JavaScript Promise?" }
```

**Response:**
```json
{
  "answer": "...",
  "sources": [{ "source": "JavaScript — Async", "link": "/javascript/async" }]
}
```
