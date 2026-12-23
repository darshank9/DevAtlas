"""
src/train.py
Fine-tunes a sentence-transformer model for semantic retrieval
(question → documentation chunk) on the DevAtlas dataset.

Usage:
    python src/train.py
"""

import json
import pathlib
from sentence_transformers import SentenceTransformer, InputExample, losses
from torch.utils.data import DataLoader

# ── Config ──────────────────────────────────────────────────────────────────
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"   # lightweight base
TRAIN_FILE = pathlib.Path("data/processed/train.jsonl")
OUTPUT_DIR = pathlib.Path("models/devatlas-retriever")
EPOCHS = 3
BATCH_SIZE = 16
WARMUP_STEPS = 100


def load_training_pairs(path: pathlib.Path) -> list[InputExample]:
    """
    Load (question, answer) pairs as cosine-similarity training examples.
    Label 1.0 = highly relevant pair.
    """
    examples = []
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            sample = json.loads(line.strip())
            examples.append(
                InputExample(
                    texts=[sample["question"], sample["answer"]],
                    label=1.0,
                )
            )
    return examples


def main():
    print(f"Loading base model: {MODEL_NAME}")
    model = SentenceTransformer(MODEL_NAME)

    print(f"Loading training data from {TRAIN_FILE}")
    train_examples = load_training_pairs(TRAIN_FILE)
    print(f"  {len(train_examples)} training pairs")

    train_dataloader = DataLoader(train_examples, shuffle=True, batch_size=BATCH_SIZE)
    train_loss = losses.CosineSimilarityLoss(model)

    print(f"Fine-tuning for {EPOCHS} epoch(s)...")
    model.fit(
        train_objectives=[(train_dataloader, train_loss)],
        epochs=EPOCHS,
        warmup_steps=WARMUP_STEPS,
        output_path=str(OUTPUT_DIR),
        show_progress_bar=True,
    )

    print(f"Model saved to {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
