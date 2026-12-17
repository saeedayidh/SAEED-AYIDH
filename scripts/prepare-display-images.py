"""Prepare local small display copies; never overwrite original images."""
from pathlib import Path
import concurrent.futures, hashlib, io, json, urllib.request
from PIL import Image, ImageOps
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
out = root / "public/assets/optimized"
out.mkdir(parents=True, exist_ok=True)
sources = json.loads((root / "scripts/display-image-sources.json").read_text())
def optimize(pair):
    source, width = pair
    name = hashlib.sha256(source.encode()).hexdigest()[:20] + ".webp"
    dest = out / name
    try:
        if source.startswith("/assets/"):
            raw = (root / "public" / source.lstrip("/")).read_bytes()
        else:
            request = urllib.request.Request(source, headers={"User-Agent": "SaeedSiteDisplayAssetBuilder/1.0", "Accept": "image/*"})
            with urllib.request.urlopen(request, timeout=25) as response:
                raw = response.read(16 * 1024 * 1024 + 1)
                if len(raw) > 16 * 1024 * 1024:
                    raise ValueError("image exceeds size limit")
        img = ImageOps.exif_transpose(Image.open(io.BytesIO(raw)))
        if img.width > 12000 or img.height > 12000:
            raise ValueError("image dimensions exceed limit")
        img.thumbnail((width, width), Image.Resampling.LANCZOS)
        img = img.convert("RGBA" if "A" in img.getbands() or "transparency" in img.info else "RGB")
        img.save(dest, format="WEBP", quality=86 if width <= 256 else 82, method=6)
        size = dest.stat().st_size
        if size >= len(raw):
            dest.unlink(missing_ok=True)
            print("Already efficient:", source, len(raw))
            return None
        print(f"Optimized {source}: {len(raw)} -> {size} bytes ({img.width}x{img.height})")
        return source, "/assets/optimized/" + name, len(raw), size
    except Exception as exp:
        print("SOURCE UNAVAILABLE (using original):", source, repr(exp))
        dest.unlink(missing_ok=True)
        return None
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    results = [r for r in pool.map(optimize, sources.items()) if r]
mapping = {r[0]: r[1] for r in results}
(root / "src/data/display-images.json").write_text(json.dumps(mapping, ensure_ascii=False, indent=2) + "\n")
font = TTFont(root / "public/assets/resource-fonts/cairo.ttf")
font.flavor = "woff2"
font.save(out / "cairo.woff2")
print("Image size totals:", sum(r[2] for r in results), "->", sum(r[3] for r in results), "bytes", len(results), "images")
assert "/assets/sba_logo_transparent.png" in mapping, "Logo optimization failed"
