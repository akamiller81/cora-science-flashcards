"""
Generate "quiz" variants of each labeled diagram by painting white rectangles
over the label boxes (and short leader lines), so that in quiz mode Cora has
to recall the label rather than read it off the page.

Output: assets/<name>-quiz.png for each diagram.

Mask rectangles are (x_pct, y_pct, w_pct, h_pct) — percent of the source image
width/height. Tuned by visual inspection per diagram. Adjust as needed.
"""

from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).parent.parent
ASSETS = ROOT / "assets"

# Mask rectangles per diagram. White fills will erase labels and short leader
# lines connecting label boxes to the anatomy.
MASKS = {
    "plant-cell.png": [
        # "31. Label the plant cell" header
        (0, 0, 35, 7),
        # Top-center labels: Nuclear membrane, Nucleus (with leaders pointing down)
        (27, 7, 51, 13),
        # Top-right: Nucleolus
        (78, 12, 22, 11),
        # Left column (Mitochondria, Chloroplast, Vacuole, Cytoplasm, Cell wall)
        (0, 8, 22, 90),
        # Right column (Rough ER, Smooth ER, Golgi body, Cell membrane)
        (78, 8, 22, 90),
    ],
    "animal-cell.png": [
        # "33. Label the animal cell" header
        (0, 0, 35, 7),
        # Top-center labels: Nuclear membrane, Nucleus
        (27, 7, 51, 13),
        # Top-right: Nucleolus
        (78, 12, 22, 11),
        # Left column (Mitochondria, Ribosome, Vacuole, Cytoplasm, Lysosome)
        (0, 8, 22, 95),
        # Right column (Rough ER, Smooth ER, Golgi body, Cell membrane)
        (78, 8, 22, 95),
    ],
    "skin-layers.png": [
        # Title header at top
        (0, 0, 60, 8),
        # Left side labels (diagram is in right half)
        (0, 8, 42, 95),
    ],
    "digestive.png": [
        # Title "62. Label the parts of the digestive system"
        (0, 0, 55, 7),
        # Left column labels (Pharynx, Liver, Gallbladder, Large Intestine, Appendix)
        (0, 7, 22, 80),
        # Right column labels (Mouth, Epiglottis, Esophagus, Stomach, Pancreas, Small Intestine, Rectum)
        # Diagram organs end around x=66%, labels start around x=72%
        (72, 5, 28, 90),
    ],
    "respiratory.png": [
        # Title
        (0, 0, 55, 7),
        # Top-center: Larynx label (above the trachea), trachea is around x=44-48%
        (35, 7, 28, 13),
        # Right column: Alveoli, Bronchiole, Bronchi, Lung
        # Right lung ends around x=68%, labels start around x=68%
        (68, 12, 32, 90),
        # Left: Trachea label
        (12, 18, 23, 14),
    ],
    "excretory.png": [
        # Title
        (0, 0, 50, 7),
        # Right column: all 4 labels (Kidney, Ureter, Bladder, Urethra)
        # Organs end around x=55%, labels are around x=63-100%
        (60, 8, 40, 95),
    ],
    "skeleton.png": [
        # Title "65. Label the skeleton"
        (0, 0, 40, 5),
        # Left margin labels — body's left arm extends to ~x=33%, labels are
        # in x=0-28% range
        (0, 8, 28, 80),
        # Right margin labels — body's right arm extends to ~x=66%,
        # right-margin labels are in x=70-100% range
        (70, 6, 30, 85),
        # Top center: Skull label (right of skull)
        (50, 1, 18, 6),
        # Bottom labels: Tarsus, Metatarsus, Phalanges (foot)
        (24, 91, 36, 9),
        # Per-label tight rectangles for small text labels that sit close to bones.
        # Format: each rect is (x%, y%, w%, h%). Tuned for skeleton.png (1433x1536).
        # Mandible (right of jaw, in body cavity)
        (50, 9,  14, 3),
        # Clavicle (right of left clavicle, inside body)
        (29, 16, 12, 3),
        # Sternum (right of sternum, inside ribcage area)
        (49, 24, 13, 3),
        # Ribs (boxed label on right of ribcage)
        (54, 19, 18, 8),
        # Vertebrae (boxed label on right of spine)
        (52, 36, 18, 7),
        # Pelvis (right of pelvis)
        (52, 41, 12, 3),
        # Sacrum (right of sacrum)
        (51, 45, 12, 3),
        # Femur (right of right thigh)
        (55, 60, 10, 3),
        # Patella (right of right kneecap)
        (58, 67, 10, 3),
        # Tibia (right of right shin)
        (55, 73, 10, 3),
        # Fibula (right of right shin, just below tibia)
        (57, 77, 10, 3),
        # Phalanges (hand) — leader line points up-left, label below hand
        (24, 56, 14, 4),
    ],
}


def mask_image(in_path: Path, out_path: Path, rects: list) -> None:
    im = Image.open(in_path).convert("RGB")
    w, h = im.size
    draw = ImageDraw.Draw(im)
    for (xp, yp, wp, hp) in rects:
        x0 = int(w * xp / 100)
        y0 = int(h * yp / 100)
        x1 = int(w * (xp + wp) / 100)
        y1 = int(h * (yp + hp) / 100)
        draw.rectangle([x0, y0, x1, y1], fill=(255, 255, 255))
    im.save(out_path, optimize=True)


def main() -> None:
    for name, rects in MASKS.items():
        src = ASSETS / name
        out_name = name.replace(".png", "-quiz.png")
        out = ASSETS / out_name
        if not src.exists():
            print(f"SKIP {name} (source not found)")
            continue
        mask_image(src, out, rects)
        print(f"{name} -> {out_name} ({len(rects)} rects)")


if __name__ == "__main__":
    main()
