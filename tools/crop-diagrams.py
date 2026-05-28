"""
One-off: crop diagrams out of the rendered study guide PDF pages.

Reads assets/source-pdf/page-NN.png, masks out the header band (Name: Date: Period:)
and the question-number text line at the top, then auto-detects the bounding box of
remaining non-white content and writes a tight crop to assets/<name>.png.
"""

from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).parent.parent
SRC  = ROOT / "assets" / "source-pdf"
OUT  = ROOT / "assets"

# (source page, output filename, y_start, y_end)
# These are pixel y-coordinates on the rendered 200 DPI page (~1700x2200) bounding the
# diagram so auto-bbox doesn't grab nearby question text. Tuned by inspection per page.
TARGETS = [
    ("page-07.png", "plant-cell.png",    180, 1100),  # plant cell, stop before #32 text
    ("page-08.png", "animal-cell.png",   180, 1130),  # animal cell, stop before #34 text
    ("page-11.png", "skin-layers.png",  1110, 2200),  # skin is lower half of p11
    ("page-12.png", "digestive.png",     180, 2200),  # digestive fills the page
    ("page-13.png", "respiratory.png",   180, 1280),  # respiratory, upper portion
    ("page-14.png", "excretory.png",     180, 1700),  # excretory, upper 3/4
    ("page-15.png", "skeleton.png",      180, 2100),  # full skeleton
]

def crop_to_content(im: Image.Image, y_start: int, y_end: int) -> Image.Image:
    """Slice the image to (y_start, y_end), then tight-bbox the remaining content."""
    w, h = im.size
    y0 = max(0, y_start)
    y1 = min(h, y_end)
    body = im.crop((0, y0, w, y1))
    # bbox on the non-white region. Diff against pure white background.
    bg = Image.new("RGB", body.size, (255, 255, 255))
    diff = ImageChops.difference(body.convert("RGB"), bg)
    # Squelch tiny JPEG-like noise so a stray pixel doesn't ruin the bbox.
    diff = diff.point(lambda v: 0 if v < 10 else 255)
    bbox = diff.getbbox()
    if not bbox:
        return body  # all-white; nothing to crop
    # pad 24px around the bbox so labels don't touch the edges
    pad = 24
    bx0 = max(0, bbox[0] - pad)
    by0 = max(0, bbox[1] - pad)
    bx1 = min(body.size[0], bbox[2] + pad)
    by1 = min(body.size[1], bbox[3] + pad)
    return body.crop((bx0, by0, bx1, by1))

def main() -> None:
    for src, out_name, y_start, y_end in TARGETS:
        src_path = SRC / src
        if not src_path.exists():
            print(f"SKIP {src} (not found)")
            continue
        im = Image.open(src_path)
        cropped = crop_to_content(im, y_start, y_end)
        out_path = OUT / out_name
        cropped.save(out_path, optimize=True)
        print(f"{src} -> {out_name}: {cropped.size[0]}x{cropped.size[1]}")

if __name__ == "__main__":
    main()
