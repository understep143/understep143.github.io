"""Сжимает фото для сайта.

1. Положите оригиналы в папку originals: hero.jpg, 01.jpg ... 12.jpg
2. Запустите из папки сайта:  python tools/prepare_photos.py
3. Готовые файлы появятся в photos и photos/thumbs.

Метаданные снимка (в том числе координаты съёмки) в готовые файлы не попадают.
Папка originals не загружается на GitHub.
Нужна библиотека Pillow:  pip install pillow
"""

import base64
import io
import re
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "originals"
TARGET = ROOT / "photos"
THUMBS = TARGET / "thumbs"
INDEX = ROOT / "index.html"

PHONE_SHAPE = 0.6  # ширина к высоте, как max-aspect-ratio в index.html
FOCUS = 0.47  # как object-position по горизонтали в styles.css


def save(image, path, long_side):
    copy = image.copy()
    copy.thumbnail((long_side, long_side), Image.LANCZOS)
    profile = copy.info.get("icc_profile")
    copy.info.clear()
    copy.save(path, "JPEG", quality=80, optimize=True, progressive=True, icc_profile=profile)
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size // 1024} КБ")


def hero_extras(path):
    """Копия верхнего фото для телефонов и размытое превью в index.html."""
    with Image.open(path) as opened:
        image = opened.convert("RGB")

    width = min(image.width, round(image.height * PHONE_SHAPE))
    left = round((image.width - width) * FOCUS)
    phone = image.crop((left, 0, left + width, image.height))
    save(phone, TARGET / "hero-phone.jpg", max(phone.size))

    small = image.copy()
    small.thumbnail((48, 48), Image.LANCZOS)
    small.info.clear()
    buffer = io.BytesIO()
    small.save(buffer, "JPEG", quality=50, optimize=True)
    preview = "--preview:url(data:image/jpeg;base64,%s)" % base64.b64encode(buffer.getvalue()).decode()

    page = INDEX.read_bytes().decode("utf-8")
    page, found = re.subn(r"--preview:url\([^)]*\)", lambda _: preview, page)
    if found != 1:
        raise SystemExit("В index.html не найдено место для превью.")
    INDEX.write_bytes(page.encode("utf-8"))
    print(f"index.html: превью {len(preview)} байт")


def main():
    SOURCE.mkdir(exist_ok=True)
    THUMBS.mkdir(parents=True, exist_ok=True)

    files = sorted(p for p in SOURCE.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    if not files:
        print("В папке originals нет фото.")
        return

    for source in files:
        # "01.jpg.JPG" тоже станет "01.jpg"
        name = source.name.split(".")[0].lower() + ".jpg"
        with Image.open(source) as opened:
            image = ImageOps.exif_transpose(opened).convert("RGB")
        if name == "hero.jpg":
            save(image, TARGET / name, 2400)
            hero_extras(TARGET / name)
        else:
            save(image, TARGET / name, 1600)
            save(image, THUMBS / name, 600)


if __name__ == "__main__":
    main()
