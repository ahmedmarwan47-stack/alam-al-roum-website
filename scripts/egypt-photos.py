"""The photos of the About page's Qatari Diar Egypt scene (public/images/egypt), as WebP with smaller copies.

The scenes fill the screen, so they go up to 3840 px (`srcSet(src, [2400])` in lib/img.ts knows the 2400 copy); the cards
are 320 px squares, so 960 px is enough. Run with the folder of the sources (upscaled with Real-ESRGAN, see NEXT-STEPS):
  ~/alam-elroum/docs/upscale/env/bin/python -I scripts/egypt-photos.py <folder>
"""
import json, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.path.join(ROOT, "public/images/egypt"); os.makedirs(OUT, exist_ok=True)
SIZES = os.path.join(ROOT, "lib/img-sizes.json"); widths = json.load(open(SIZES))
IN = lambda n: Image.open(n if os.path.isabs(n) else os.path.join(sys.argv[1], n)).convert("RGB")
PHOTOS = os.path.join(ROOT, "public/images")

for name, src in {"scene-lagoon": "lagoon.png", "scene-masterplan": "aerial.png", "scene-tower": "tower.png"}.items():
    im = IN(src)
    for v in (800, 1400, 2400, im.width):
        s = im if v == im.width else im.resize((v, round(im.height * v / im.width)), Image.LANCZOS)
        s.save(f"{OUT}/{name}{'' if v == im.width else f'-{v}'}.webp", "WEBP", quality=74 if v > 1400 else 80, method=6)
    widths[f"/images/egypt/{name}.webp"] = im.width

# square crops: (source, left, top, side) in the source's own pixels
for name, (src, x, y, a) in {
    "card-experience-center": ("expcenter.png", 632, 60, 678),
    "card-marina": (f"{PHOTOS}/masterplan/marina-boulevard.webp", 640, 150, 1180),
    "card-lighthouse": ("lighthouse.png", 0, 0, 1200),
}.items():
    IN(src).crop((x, y, x + a, y + a)).resize((min(a, 960),) * 2, Image.LANCZOS).save(f"{OUT}/{name}.webp", "WEBP", quality=82, method=6)

json.dump(widths, open(SIZES, "w"), indent=0)
