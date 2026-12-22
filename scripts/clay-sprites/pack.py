"""Packs the photographed toys (out/*.png) into public/clay/sprites.js. Run render.mjs and tiles.py first."""
import base64
import io
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
rows, total = [], 0
for f in sorted((HERE / 'out').glob('*.png')):
    b = io.BytesIO()
    Image.open(f).save(b, 'WEBP', quality=80, alpha_quality=85, method=6)
    total += b.tell()
    rows.append(f"  {f.stem}: 'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}',")
out = HERE / '../../public/clay/sprites.js'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("// Our own clay toys, made by scripts/clay-sprites (models.js, tiles.py). Don't edit by hand.\nconst SPRITE_DATA = {\n" + '\n'.join(rows) + '\n};\n')
print(len(rows), 'pictures', total // 1024, 'KB')
