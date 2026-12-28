"""Сжимает фото для сайта.

1. Положите оригиналы в папку originals: hero.jpg, 01.jpg ... 12.jpg
2. Запустите из папки сайта:  python tools/prepare_photos.py
3. Готовые файлы появятся в photos и photos/thumbs.

Метаданные снимка (в том числе координаты съёмки) в готовые файлы не попадают.
Папка originals не загружается на GitHub.
Нужна библиотека Pillow:  pip install pillow
"""

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "originals"
TARGET = ROOT / "photos"
THUMBS = TARGET / "thumbs"


def save(image, path, long_side):
    copy = image.copy()
    copy.thumbnail((long_side, long_side), Image.LANCZOS)
    profile = copy.info.get("icc_profile")
    copy.info.clear()
    copy.save(path, "JPEG", quality=80, optimize=True, progressive=True, icc_profile=profile)
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size // 1024} КБ")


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
        else:
            save(image, TARGET / name, 1600)
            save(image, THUMBS / name, 600)


if __name__ == "__main__":
    main()
