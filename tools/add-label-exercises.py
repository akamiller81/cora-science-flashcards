"""
Append the 7 label exercises (anatomy + cells) to data/cards.json.

Hotspot coordinates are visual estimates from the cropped diagrams in assets/.
Adam can fine-tune any that miss using tools/hotspot-mapper.html.

Run: py tools/add-label-exercises.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).parent.parent
DATA = ROOT / "data" / "cards.json"

LABEL_EXERCISES = [
    {
        "id": "label-plant-cell",
        "type": "label",
        "topic": "cells",
        "title": "Label the plant cell",
        "image": "assets/plant-cell.png",
        "sourceItem": 31,
        "hotspots": [
            {"id": "h1",  "x": 30.0, "y": 22.0, "answer": "Mitochondria",     "alts": []},
            {"id": "h2",  "x": 50.0, "y": 28.0, "answer": "Nuclear membrane", "alts": []},
            {"id": "h3",  "x": 55.0, "y": 38.0, "answer": "Nucleus",          "alts": []},
            {"id": "h4",  "x": 62.0, "y": 35.0, "answer": "Nucleolus",        "alts": []},
            {"id": "h5",  "x": 33.0, "y": 30.0, "answer": "Chloroplast",      "alts": []},
            {"id": "h6",  "x": 68.0, "y": 40.0, "answer": "Rough ER",         "alts": ["RER", "Rough Endoplasmic Reticulum"]},
            {"id": "h7",  "x": 37.0, "y": 55.0, "answer": "Vacuole",          "alts": ["Central Vacuole", "Large Central Vacuole"]},
            {"id": "h8",  "x": 65.0, "y": 52.0, "answer": "Smooth ER",        "alts": ["SER", "Smooth Endoplasmic Reticulum"]},
            {"id": "h9",  "x": 40.0, "y": 68.0, "answer": "Cytoplasm",        "alts": []},
            {"id": "h10", "x": 62.0, "y": 65.0, "answer": "Golgi body",       "alts": ["Golgi bodies", "Golgi apparatus"]},
            {"id": "h11", "x": 25.0, "y": 92.0, "answer": "Cell wall",        "alts": []},
            {"id": "h12", "x": 72.0, "y": 90.0, "answer": "Cell membrane",    "alts": []},
        ],
    },
    {
        "id": "label-animal-cell",
        "type": "label",
        "topic": "cells",
        "title": "Label the animal cell",
        "image": "assets/animal-cell.png",
        "sourceItem": 33,
        "hotspots": [
            {"id": "h1",  "x": 28.0, "y": 22.0, "answer": "Mitochondria",     "alts": []},
            {"id": "h2",  "x": 50.0, "y": 23.0, "answer": "Nuclear membrane", "alts": []},
            {"id": "h3",  "x": 52.0, "y": 36.0, "answer": "Nucleus",          "alts": []},
            {"id": "h4",  "x": 57.0, "y": 33.0, "answer": "Nucleolus",        "alts": []},
            {"id": "h5",  "x": 28.0, "y": 35.0, "answer": "Ribosome",         "alts": ["Ribosomes"]},
            {"id": "h6",  "x": 68.0, "y": 36.0, "answer": "Rough ER",         "alts": ["RER", "Rough Endoplasmic Reticulum"]},
            {"id": "h7",  "x": 35.0, "y": 55.0, "answer": "Vacuole",          "alts": ["Vacuoles"]},
            {"id": "h8",  "x": 62.0, "y": 52.0, "answer": "Smooth ER",        "alts": ["SER", "Smooth Endoplasmic Reticulum"]},
            {"id": "h9",  "x": 38.0, "y": 65.0, "answer": "Cytoplasm",        "alts": []},
            {"id": "h10", "x": 60.0, "y": 65.0, "answer": "Golgi body",       "alts": ["Golgi bodies", "Golgi apparatus"]},
            {"id": "h11", "x": 35.0, "y": 78.0, "answer": "Lysosome",         "alts": ["Lysosomes"]},
            {"id": "h12", "x": 68.0, "y": 78.0, "answer": "Cell membrane",    "alts": []},
        ],
    },
    {
        "id": "label-skin",
        "type": "label",
        "topic": "body",
        "title": "Label the layers of the skin",
        "image": "assets/skin-layers.png",
        "sourceItem": 61,
        "hotspots": [
            {"id": "h1", "x": 75.0, "y": 28.0, "answer": "Epidermis",         "alts": []},
            {"id": "h2", "x": 75.0, "y": 52.0, "answer": "Dermis",            "alts": []},
            {"id": "h3", "x": 75.0, "y": 82.0, "answer": "Subcutaneous Fat",  "alts": ["Subcutaneous", "Hypodermis"]},
        ],
    },
    {
        "id": "label-digestive",
        "type": "label",
        "topic": "body",
        "title": "Label the parts of the digestive system",
        "image": "assets/digestive.png",
        "sourceItem": 62,
        "hotspots": [
            {"id": "h1",  "x": 45.0, "y":  9.0, "answer": "Mouth",            "alts": []},
            {"id": "h2",  "x": 42.0, "y": 13.0, "answer": "Pharynx",          "alts": []},
            {"id": "h3",  "x": 47.0, "y": 18.0, "answer": "Epiglottis",       "alts": []},
            {"id": "h4",  "x": 47.0, "y": 28.0, "answer": "Esophagus",        "alts": []},
            {"id": "h5",  "x": 37.0, "y": 45.0, "answer": "Liver",            "alts": []},
            {"id": "h6",  "x": 52.0, "y": 47.0, "answer": "Stomach",          "alts": []},
            {"id": "h7",  "x": 38.0, "y": 50.0, "answer": "Gallbladder",      "alts": []},
            {"id": "h8",  "x": 50.0, "y": 55.0, "answer": "Pancreas",         "alts": []},
            {"id": "h9",  "x": 40.0, "y": 62.0, "answer": "Large Intestine",  "alts": []},
            {"id": "h10", "x": 35.0, "y": 72.0, "answer": "Appendix",         "alts": []},
            {"id": "h11", "x": 52.0, "y": 75.0, "answer": "Small Intestine",  "alts": []},
            {"id": "h12", "x": 45.0, "y": 90.0, "answer": "Rectum",           "alts": []},
        ],
    },
    {
        "id": "label-respiratory",
        "type": "label",
        "topic": "body",
        "title": "Label the parts of the respiratory system",
        "image": "assets/respiratory.png",
        "sourceItem": 63,
        "hotspots": [
            {"id": "h1", "x": 45.0, "y": 18.0, "answer": "Larynx",            "alts": []},
            {"id": "h2", "x": 65.0, "y": 32.0, "answer": "Alveoli",           "alts": []},
            {"id": "h3", "x": 40.0, "y": 35.0, "answer": "Trachea",           "alts": []},
            {"id": "h4", "x": 47.0, "y": 50.0, "answer": "Bronchiole",        "alts": ["Bronchioles"]},
            {"id": "h5", "x": 43.0, "y": 55.0, "answer": "Bronchi",           "alts": ["Bronchus"]},
            {"id": "h6", "x": 60.0, "y": 75.0, "answer": "Lung",              "alts": ["Lungs"]},
        ],
    },
    {
        "id": "label-excretory",
        "type": "label",
        "topic": "body",
        "title": "Label the parts of the excretory system",
        "image": "assets/excretory.png",
        "sourceItem": 64,
        "hotspots": [
            {"id": "h1", "x": 45.0, "y": 17.0, "answer": "Kidney",            "alts": ["Kidneys"]},
            {"id": "h2", "x": 40.0, "y": 35.0, "answer": "Ureter",            "alts": ["Ureters"]},
            {"id": "h3", "x": 40.0, "y": 75.0, "answer": "Bladder",           "alts": []},
            {"id": "h4", "x": 40.0, "y": 90.0, "answer": "Urethra",           "alts": []},
        ],
    },
    {
        "id": "label-skeleton",
        "type": "label",
        "topic": "body",
        "title": "Label the skeleton",
        "image": "assets/skeleton.png",
        "sourceItem": 65,
        "hotspots": [
            {"id": "h1",  "x": 52.0, "y":  5.0, "answer": "Skull",            "alts": []},
            {"id": "h2",  "x": 57.0, "y": 10.0, "answer": "Mandible",         "alts": ["Jaw"]},
            {"id": "h3",  "x": 42.0, "y": 17.0, "answer": "Clavicle",         "alts": ["Collarbone"]},
            {"id": "h4",  "x": 37.0, "y": 21.0, "answer": "Scapula",          "alts": ["Shoulder blade"]},
            {"id": "h5",  "x": 37.0, "y": 27.0, "answer": "Humerus",          "alts": []},
            {"id": "h6",  "x": 52.0, "y": 25.0, "answer": "Sternum",          "alts": []},
            {"id": "h7",  "x": 46.0, "y": 24.0, "answer": "Ribs",             "alts": ["Rib", "Ribcage"]},
            {"id": "h8",  "x": 35.0, "y": 35.0, "answer": "Ulna",             "alts": []},
            {"id": "h9",  "x": 37.0, "y": 38.0, "answer": "Radius",           "alts": []},
            {"id": "h10", "x": 50.0, "y": 38.0, "answer": "Vertebrae",        "alts": ["Spine", "Vertebra", "Spinal column"]},
            {"id": "h11", "x": 55.0, "y": 42.0, "answer": "Pelvis",           "alts": ["Hip"]},
            {"id": "h12", "x": 52.0, "y": 46.0, "answer": "Sacrum",           "alts": []},
            {"id": "h13", "x": 30.0, "y": 47.0, "answer": "Carpus",           "alts": ["Wrist"]},
            {"id": "h14", "x": 30.0, "y": 52.0, "answer": "Metacarpus",       "alts": ["Metacarpals"]},
            {"id": "h15", "x": 30.0, "y": 58.0, "answer": "Phalanges",        "alts": ["Finger bones", "Fingers"]},
            {"id": "h16", "x": 55.0, "y": 62.0, "answer": "Femur",            "alts": ["Thigh bone"]},
            {"id": "h17", "x": 57.0, "y": 67.0, "answer": "Patella",          "alts": ["Kneecap"]},
            {"id": "h18", "x": 57.0, "y": 75.0, "answer": "Tibia",            "alts": ["Shin bone"]},
            {"id": "h19", "x": 57.0, "y": 78.0, "answer": "Fibula",           "alts": []},
            {"id": "h20", "x": 45.0, "y": 92.0, "answer": "Tarsus",           "alts": ["Ankle"]},
            {"id": "h21", "x": 48.0, "y": 94.0, "answer": "Metatarsus",       "alts": ["Metatarsals"]},
            {"id": "h22", "x": 45.0, "y": 96.0, "answer": "Phalanges",        "alts": ["Toe bones", "Toes"]},
        ],
    },
]


def main() -> None:
    data = json.loads(DATA.read_text(encoding="utf-8"))
    # Drop any existing label exercises first (idempotent — safe to re-run).
    data["exercises"] = [e for e in data["exercises"] if e.get("type") != "label"]
    data["exercises"].extend(LABEL_EXERCISES)
    DATA.write_text(json.dumps(data, indent=2), encoding="utf-8")
    total_hotspots = sum(len(e["hotspots"]) for e in LABEL_EXERCISES)
    print(f"Appended {len(LABEL_EXERCISES)} label exercises with {total_hotspots} hotspots.")
    print(f"Total exercises in cards.json: {len(data['exercises'])}")


if __name__ == "__main__":
    main()
