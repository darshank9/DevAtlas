"""
src/preprocess.py
Data cleaning and feature engineering for the DevAtlas chatbot dataset.

Input:  data/raw/  (JSONL or CSV files)
Output: data/processed/train.jsonl, data/processed/val.jsonl
"""

import json
import pathlib
import random

RAW_DIR = pathlib.Path("data/raw")
PROCESSED_DIR = pathlib.Path("data/processed")
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

VAL_SPLIT = 0.1  # 10% validation set


def load_raw_samples(raw_dir: pathlib.Path) -> list[dict]:
    """Load all JSONL files from raw_dir."""
    samples = []
    for file in raw_dir.glob("*.jsonl"):
        with open(file, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    samples.append(json.loads(line))
    return samples


def clean_sample(sample: dict) -> dict | None:
    """
    Validate and clean a single sample.
    Expected fields: { "question": str, "answer": str, "source"?: str }
    Returns None if the sample should be discarded.
    """
    question = sample.get("question", "").strip()
    answer = sample.get("answer", "").strip()
    if not question or not answer:
        return None
    cleaned = {
        "question": question,
        "answer": answer,
        "source": sample.get("source", "unknown"),
    }
    if sample.get("link") is not None:
        cleaned["link"] = sample.get("link")
    return cleaned


def save_jsonl(samples: list[dict], path: pathlib.Path):
    with open(path, "w", encoding="utf-8") as f:
        for s in samples:
            f.write(json.dumps(s, ensure_ascii=False) + "\n")
    print(f"  Saved {len(samples)} samples → {path}")


def main():
    print("Loading raw data...")
    raw = load_raw_samples(RAW_DIR)
    print(f"  Found {len(raw)} raw samples")

    cleaned = [c for s in raw if (c := clean_sample(s)) is not None]
    print(f"  {len(cleaned)} valid samples after cleaning")

    random.shuffle(cleaned)
    split_idx = int(len(cleaned) * (1 - VAL_SPLIT))
    train_samples = cleaned[:split_idx]
    val_samples = cleaned[split_idx:]

    save_jsonl(train_samples, PROCESSED_DIR / "train.jsonl")
    save_jsonl(val_samples, PROCESSED_DIR / "val.jsonl")
    print("Preprocessing complete.")


if __name__ == "__main__":
    main()
