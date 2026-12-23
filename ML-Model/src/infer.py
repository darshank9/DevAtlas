"""
src/infer.py
Inference pipeline for the DevAtlas ML chatbot.

Loads the fine-tuned sentence-transformer and uses semantic similarity
to retrieve the best-matching documentation chunk for a user query.
"""

import json
import pathlib
import numpy as np
from sentence_transformers import SentenceTransformer

MODEL_DIR = pathlib.Path("models/devatlas-retriever")
KNOWLEDGE_FILE = pathlib.Path("data/processed/train.jsonl")  # or a dedicated KB file
TOP_K = 5


def load_model(model_dir: str | pathlib.Path = MODEL_DIR) -> SentenceTransformer:
    """Load the fine-tuned SentenceTransformer from disk."""
    print(f"Loading model from {model_dir}...")
    return SentenceTransformer(str(model_dir))


def load_knowledge_base(kb_file: pathlib.Path = KNOWLEDGE_FILE) -> list[dict]:
    """Load the knowledge base (Q-A pairs) and pre-encode answers."""
    kb = []
    with open(kb_file, "r", encoding="utf-8") as f:
        for line in f:
            kb.append(json.loads(line.strip()))
    return kb


def build_index(model: SentenceTransformer, kb: list[dict]) -> np.ndarray:
    """Encode all KB answers into a vector index."""
    texts = [item["answer"] for item in kb]
    embeddings = model.encode(texts, convert_to_numpy=True, show_progress_bar=True)
    return embeddings  # shape: (len(kb), embedding_dim)


def predict(
    model: SentenceTransformer,
    kb: list[dict],
    index: np.ndarray,
    query: str,
    top_k: int = TOP_K,
) -> tuple[str, list[dict]]:
    """
    Retrieve top_k most semantically similar KB entries for the given query.

    Returns:
        answer  (str)        — the top answer text
        sources (list[dict]) — source metadata for the top results
    """
    query_embedding = model.encode([query], convert_to_numpy=True)

    # Cosine similarity
    norms = np.linalg.norm(index, axis=1, keepdims=True)
    normed_index = index / (norms + 1e-10)
    query_norm = query_embedding / (np.linalg.norm(query_embedding) + 1e-10)
    scores = (normed_index @ query_norm.T).flatten()

    top_indices = scores.argsort()[::-1][:top_k]
    top_items = [kb[i] for i in top_indices]

    # Use the best match as the primary answer
    answer = top_items[0]["answer"] if top_items else "I couldn't find a relevant answer."
    sources = [
        {"source": item.get("source", "DevAtlas Docs"), "link": item.get("link")}
        for item in top_items
    ]

    return answer, sources
