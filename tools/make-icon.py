"""
Generate a 180x180 apple-touch-icon for the flashcards app.
Turquoise (#2eb6c8) background with a white "C" centered.

Run: py tools/make-icon.py
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).parent.parent
OUT  = ROOT / "assets" / "apple-touch-icon.png"

SIZE = 180
BG   = (46, 182, 200)   # --color-primary
FG   = (255, 255, 255)

im = Image.new("RGB", (SIZE, SIZE), BG)
draw = ImageDraw.Draw(im)

# Try to find a suitable bold font; fall back to PIL default if not available.
font = None
for candidate in [
    "C:/Windows/Fonts/segoeuib.ttf",   # Segoe UI Bold
    "C:/Windows/Fonts/arialbd.ttf",    # Arial Bold
    "C:/Windows/Fonts/calibrib.ttf",   # Calibri Bold
]:
    try:
        font = ImageFont.truetype(candidate, 130)
        break
    except OSError:
        continue
if font is None:
    font = ImageFont.load_default()

text = "C"
bbox = draw.textbbox((0, 0), text, font=font)
text_w = bbox[2] - bbox[0]
text_h = bbox[3] - bbox[1]
x = (SIZE - text_w) // 2 - bbox[0]
y = (SIZE - text_h) // 2 - bbox[1]
draw.text((x, y), text, fill=FG, font=font)

im.save(OUT, optimize=True)
print(f"Wrote {OUT} ({SIZE}x{SIZE})")
