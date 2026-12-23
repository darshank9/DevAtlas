import json
import sys
import types
from pathlib import Path
from unittest.mock import MagicMock

import numpy as np
from fastapi.testclient import TestClient

ML_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ML_ROOT))
sys.path.insert(0, str(ML_ROOT / "src"))

# Ensure infer/evaluate can be imported in lightweight test environments without torch
if "sentence_transformers" not in sys.modules:
    st_stub = types.ModuleType("sentence_transformers")
    st_stub.SentenceTransformer = MagicMock()
    st_stub.InputExample = MagicMock()
    st_stub.losses = MagicMock()
    sys.modules["sentence_transformers"] = st_stub

if "rouge_score" not in sys.modules:
    rs_stub = types.ModuleType("rouge_score")
    rs_stub.rouge_scorer = MagicMock()
    sys.modules["rouge_score"] = rs_stub

from src.preprocess import clean_sample, load_raw_samples, save_jsonl  # noqa: E402
from src.infer import predict, build_index, load_knowledge_base  # noqa: E402
from src.evaluate import mean_reciprocal_rank, hit_at_k  # noqa: E402
from api.app import app, state  # noqa: E402


def test_clean_sample_preserves_link_and_filters_empty():
    assert clean_sample({"question": "", "answer": "valid"}) is None
    assert clean_sample({"question": "What is div?", "answer": "   "}) is None

    cleaned = clean_sample({
        "question": "  What is Promise?  ",
        "answer": "  Async operation wrapper. ",
        "source": "JavaScript — Async",
        "link": "/javascript/async",
    })
    assert cleaned == {
        "question": "What is Promise?",
        "answer": "Async operation wrapper.",
        "source": "JavaScript — Async",
        "link": "/javascript/async",
    }


def test_load_and_save_jsonl(tmp_path):
    raw_file = tmp_path / "sample.jsonl"
    samples = [
        {"question": "Q1", "answer": "A1", "source": "HTML", "link": "/reference/html"},
        {"question": "Q2", "answer": "A2", "source": "CSS", "link": "/reference/css"},
    ]
    save_jsonl(samples, raw_file)
    loaded = load_raw_samples(tmp_path)
    assert len(loaded) == 2
    assert loaded[0]["link"] == "/reference/html"

    kb = load_knowledge_base(raw_file)
    assert len(kb) == 2


def test_infer_predict_cosine_ranking():
    fake_model = MagicMock()
    # 2 KB entries encoded as orthogonal unit vectors
    fake_model.encode.side_effect = [
        np.array([[1.0, 0.0], [0.0, 1.0]]),  # build_index call
        np.array([[0.1, 0.9]]),               # query encoding -> matches entry 1
    ]
    kb = [
        {"answer": "HTML div element", "source": "HTML Reference", "link": "/reference/html"},
        {"answer": "CSS flexbox layout", "source": "CSS Flexbox", "link": "/reference/css/flexbox"},
    ]
    index = build_index(fake_model, kb)
    answer, sources = predict(fake_model, kb, index, "flexbox", top_k=2)

    assert answer == "CSS flexbox layout"
    assert sources[0]["source"] == "CSS Flexbox"
    assert sources[0]["link"] == "/reference/css/flexbox"


def test_evaluation_metrics():
    results = [["a", "b", "c"], ["x", "y", "z"]]
    gts = ["b", "x"]
    assert np.isclose(mean_reciprocal_rank(results, gts), 0.75)
    assert np.isclose(hit_at_k(results, gts, k=1), 0.5)
    assert np.isclose(hit_at_k(results, gts, k=2), 1.0)


def test_fastapi_health_and_predict_endpoints():
    client = TestClient(app)

    # Without model loaded -> degraded & 503 on /predict
    state["model"] = None
    state["kb"] = []
    state["index"] = None
    state["load_error"] = "Not trained"

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "degraded"

    empty_req = client.post("/predict", json={"message": "   "})
    assert empty_req.status_code == 400

    unready_req = client.post("/predict", json={"message": "What is HTML?"})
    assert unready_req.status_code == 503

    # With model loaded -> 200 OK
    fake_model = MagicMock()
    fake_model.encode.return_value = np.array([[0.9, 0.1]])
    state["model"] = fake_model
    state["kb"] = [
        {"answer": "HTML structures web pages.", "source": "HTML Reference", "link": "/reference/html"},
        {"answer": "CSS styles web pages.", "source": "CSS Basics", "link": "/reference/css/basics"},
    ]
    state["index"] = np.array([[1.0, 0.0], [0.0, 1.0]])
    state["load_error"] = None

    ok_health = client.get("/health")
    assert ok_health.status_code == 200
    assert ok_health.json()["status"] == "ok"

    pred = client.post("/predict", json={"message": "What is HTML?"})
    assert pred.status_code == 200
    payload = pred.json()
    assert payload["answer"] == "HTML structures web pages."
    assert payload["sources"][0]["link"] == "/reference/html"
