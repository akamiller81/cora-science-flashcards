"""
Append the 2 Venn sort exercises (#29 prokaryote/eukaryote, #30 plant/animal)
to data/cards.json. Idempotent — re-running drops any existing sort exercises
first, then appends.

Run: py tools/add-sort-exercises.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).parent.parent
DATA = ROOT / "data" / "cards.json"

SORT_EXERCISES = [
    {
        "id": "sort-pro-euk",
        "type": "sort",
        "topic": "cells",
        "title": "Sort each organelle: Prokaryote only / Both / Eukaryote only",
        "sourceItem": 29,
        "buckets": [
            {"id": "pro",  "label": "Prokaryote only"},
            {"id": "both", "label": "Both"},
            {"id": "euk",  "label": "Eukaryote only"},
        ],
        "items": [
            {"label": "Cell membrane",    "bucket": "both"},
            {"label": "Cytoplasm",        "bucket": "both"},
            {"label": "DNA",              "bucket": "both"},
            {"label": "Chromosomes",      "bucket": "both"},
            {"label": "Ribosomes",        "bucket": "both"},
            {"label": "Cell wall",        "bucket": "both"},
            {"label": "Nucleus",          "bucket": "euk"},
            {"label": "Nucleolus",        "bucket": "euk"},
            {"label": "Nuclear membrane", "bucket": "euk"},
            {"label": "RER",              "bucket": "euk"},
            {"label": "SER",              "bucket": "euk"},
            {"label": "Mitochondria",     "bucket": "euk"},
            {"label": "Golgi body",       "bucket": "euk"},
            {"label": "Lysosomes",        "bucket": "euk"},
            {"label": "Vacuoles",         "bucket": "euk"},
            {"label": "Chloroplast",      "bucket": "euk"},
        ],
    },
    {
        "id": "sort-plant-animal",
        "type": "sort",
        "topic": "cells",
        "title": "Sort each organelle: Plant only / Both / Animal only",
        "sourceItem": 30,
        "buckets": [
            {"id": "plant",  "label": "Plant only"},
            {"id": "both",   "label": "Both"},
            {"id": "animal", "label": "Animal only"},
        ],
        "items": [
            {"label": "Chloroplast",      "bucket": "plant"},
            {"label": "Cell wall",        "bucket": "plant"},
            {"label": "Nucleus",          "bucket": "both"},
            {"label": "Nucleolus",        "bucket": "both"},
            {"label": "Nuclear membrane", "bucket": "both"},
            {"label": "RER",              "bucket": "both"},
            {"label": "SER",              "bucket": "both"},
            {"label": "Mitochondria",     "bucket": "both"},
            {"label": "Vacuole",          "bucket": "both"},
            {"label": "DNA",              "bucket": "both"},
            {"label": "Chromosomes",      "bucket": "both"},
            {"label": "Ribosomes",        "bucket": "both"},
            {"label": "Golgi body",       "bucket": "both"},
            {"label": "Cell membrane",    "bucket": "both"},
            {"label": "Cytoplasm",        "bucket": "both"},
            {"label": "Lysosomes",        "bucket": "animal"},
        ],
    },
]


def main() -> None:
    data = json.loads(DATA.read_text(encoding="utf-8"))
    data["exercises"] = [e for e in data["exercises"] if e.get("type") != "sort"]
    data["exercises"].extend(SORT_EXERCISES)
    DATA.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Appended {len(SORT_EXERCISES)} sort exercises.")
    print(f"Total exercises in cards.json: {len(data['exercises'])}")


if __name__ == "__main__":
    main()
