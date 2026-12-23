"""
src/evaluate.py
Evaluation script for the DevAtlas ML chatbot.

Metrics:
  - MRR  (Mean Reciprocal Rank)
  - Hit@K (K = 1, 3, 5)
  - ROUGE-L (answer quality)
"""

import json
import pathlib
import numpy as np
from sentence_transformers import SentenceTransformer
from rouge_score import rouge_scorer

from infer import load_model, load_knowledge_base, build_index, predict

VAL_FILE = pathlib.Path("data/processed/val.jsonl")
TOP_K = 5


def mean_reciprocal_rank(results: list[list[str]], ground_truths: list[str]) -> float:
    rr_scores = []
    for retrieved, gt in zip(results, ground_truths):
        for rank, item in enumerate(retrieved, start=1):
            if item == gt:
                rr_scores.append(1.0 / rank)
                break
        else:
            rr_scores.append(0.0)
    return float(np.mean(rr_scores))


def hit_at_k(results: list[list[str]], ground_truths: list[str], k: int) -> float:
    hits = [gt in res[:k] for res, gt in zip(results, ground_truths)]
    return float(np.mean(hits))


def rouge_l(predictions: list[str], references: list[str]) -> float:
    scorer = rouge_scorer.RougeScorer(["rougeL"], use_stemmer=True)
    scores = [scorer.score(ref, pred)["rougeL"].fmeasure
              for pred, ref in zip(predictions, references)]
    return float(np.mean(scores))


def main():
    model = load_model()
    kb = load_knowledge_base()
    index = build_index(model, kb)

    # Load validation set
    val_samples = []
    with open(VAL_FILE, "r", encoding="utf-8") as f:
        for line in f:
            val_samples.append(json.loads(line.strip()))
    print(f"Evaluating on {len(val_samples)} validation samples...")

    all_retrieved_answers = []
    all_gt_answers = []

    for sample in val_samples:
        answer, _ = predict(model, kb, index, sample["question"])
        all_retrieved_answers.append(answer)
        all_gt_answers.append(sample["answer"])

    rl = rouge_l(all_retrieved_answers, all_gt_answers)
    print(f"ROUGE-L: {rl:.4f}")


if __name__ == "__main__":
    main()
