#!/usr/bin/env python3
# generate-icons.py — تولید آیکون‌های PNG محلی برای PWA (فاز ۱۱ / واحد ۱)
# آیکون‌ها یک‌بار ساخته و commit می‌شوند؛ بدون وابستگی به سرویس خارجی.

from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

TEAL = (15, 118, 110)        # --primary
TEAL_DARK = (11, 93, 87)     # --primary-strong
BG_SOFT = (246, 248, 248)
WHITE = (255, 255, 255)

FONT_BOLD = ROOT / "node_modules" / "vazirmatn" / "fonts" / "ttf" / "Vazirmatn-Bold.ttf"
if not FONT_BOLD.exists():
    raise SystemExit("فونت وزیرمتن پیدا نشد — اول npm install")

def make(size: int, path: Path, maskable: bool = False) -> None:
    img = Image.new("RGB", (size, size), TEAL)
    d = ImageDraw.Draw(img)
    # گرادیان ملایم عمودی
    for y in range(size):
        t = y / size
        r = int(TEAL[0] + (TEAL_DARK[0] - TEAL[0]) * t)
        g = int(TEAL[1] + (TEAL_DARK[1] - TEAL[1]) * t)
        b = int(TEAL[2] + (TEAL_DARK[2] - TEAL[2]) * t)
        d.line([(0, y), (size, y)], fill=(r, g, b))
    # ناحیهٔ امن maskable: محتوا تا ۶۰٪ مرکز
    safe = size * (0.36 if maskable else 0.5)

    # کتابچهٔ ساده: مستطیل + خط ستون فقرات
    bw, bh = safe * 0.78, safe * 0.62
    bx, by = size / 2 - bw / 2, size / 2 - bh / 2 - safe * 0.08
    rad = max(4, int(size * 0.03))
    d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=rad, outline=WHITE, width=max(3, int(size * 0.02)))
    spine_x = bx + bw * 0.22
    d.line([(spine_x, by + rad), (spine_x, by + bh - rad)], fill=WHITE, width=max(2, int(size * 0.012)))

    # عدد ۴۰
    fsize = int(size * (0.30 if not maskable else 0.24))
    font = ImageFont.truetype(str(FONT_BOLD), fsize)
    text = "۴۰"
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = size / 2 - tw / 2 - bbox[0]
    ty = by + bh + safe * 0.06
    if ty + th > size * (0.92 if maskable else 0.96):
        ty = size / 2 + safe * 0.10
    d.text((tx, ty), text, font=font, fill=WHITE)

    img.save(path, "PNG", optimize=True)
    print(f"  ✓ {path.name} ({size}x{size}, {path.stat().st_size // 1024}KB)")

print("تولید آیکون‌ها:")
make(192, OUT / "icon-192.png")
make(512, OUT / "icon-512.png")
make(512, OUT / "maskable-512.png", maskable=True)
make(180, OUT / "apple-touch-icon.png")
print("DONE")
