"""
api/app.py
FastAPI inference server for the DevAtlas ML chatbot.

Exposes POST /predict — receives a user message and returns an AI answer
using the trained sentence-transformer model from models/devatlas-retriever/.
"""

import os
import sys
import pathlib
from contextlib import asynccontextmanager

# Make sure src/ is importable
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent / "src"))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Paths ──────────────────────────────────────────────────────────────────
MODEL_DIR = pathlib.Path(__file__).parent.parent / "models" / "devatlas-retriever"
KB_FILE = pathlib.Path(__file__).parent.parent / "data" / "processed" / "train.jsonl"


# ── Request / Response schemas ─────────────────────────────────────────────
class PredictRequest(BaseModel):
    message: str


class Source(BaseModel):
    source: str
    link: str | None = None


class PredictResponse(BaseModel):
    answer: str
    sources: list[Source] = []


# ── Runtime state ──────────────────────────────────────────────────────────
state = {
    "model": None,
    "kb": [],
    "index": None,
    "load_error": None,
}


def load_artifacts(model_dir: pathlib.Path = MODEL_DIR, kb_file: pathlib.Path = KB_FILE):
    """Load trained model, knowledge base, and build vector index safely."""
    try:
        from infer import load_model, load_knowledge_base, build_index

        if not model_dir.exists():
            raise FileNotFoundError(f"Model directory not found: {model_dir}")
        if not kb_file.exists():
            raise FileNotFoundError(f"Knowledge base file not found: {kb_file}")

        model = load_model(model_dir)
        kb = load_knowledge_base(kb_file)
        index = build_index(model, kb)
        state["model"] = model
        state["kb"] = kb
        state["index"] = index
        state["load_error"] = None
    except Exception as exc:
        state["model"] = None
        state["kb"] = []
        state["index"] = None
        state["load_error"] = str(exc)
        print(f"[API] Warning: artifacts not loaded ({exc})")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    load_artifacts()
    yield


# ── App setup ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="DevAtlas ML Chatbot API",
    description="Sentence-transformer powered documentation assistant for DevAtlas",
    version="2.0.0",
    lifespan=lifespan,
)

raw_origins = os.getenv("CORS_ORIGIN", "*")
allowed_origins = ["*"] if raw_origins == "*" else [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routes ─────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    ready = state["model"] is not None and state["index"] is not None
    return {
        "status": "ok" if ready else "degraded",
        "ready": ready,
        "model": str(MODEL_DIR),
        "kb_size": len(state["kb"]),
        "error": state["load_error"],
    }


@app.post("/predict", response_model=PredictResponse)
async def predict_endpoint(request: PredictRequest):
    message = request.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="message is required")

    if state["model"] is None or state["index"] is None:
        raise HTTPException(
            status_code=503,
            detail="ML model artifacts are not loaded. Train the model first.",
        )

    from infer import predict

    answer, raw_sources = predict(state["model"], state["kb"], state["index"], message, top_k=5)

    sources = [
        Source(source=s.get("source", "DevAtlas Docs"), link=s.get("link"))
        for s in raw_sources
    ]

    return PredictResponse(answer=answer, sources=sources)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("api.app:app", host="0.0.0.0", port=8000, reload=False)
