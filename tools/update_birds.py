"""Обновляет birds-data.js по странице участника на Birds.kz.

Запуск из папки сайта:  python tools/update_birds.py
"""

import html
import json
import re
import urllib.request
from datetime import date
from pathlib import Path

PROFILE = "https://birds.kz/members/174"
OUTPUT = Path(__file__).resolve().parent.parent / "birds-data.js"


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "personal-site-updater"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8")


def clean(text):
    text = html.unescape(re.sub(r"<[^>]+>", "", text)).strip()
    return text.replace("\u2014", "-").replace("\u2013", "-")


def parse_species(page):
    result = []
    for item in re.findall(r"<li\b.*?</li>", page, re.S):
        name = re.search(r'<a class="bk-psp" href="([^"]+)" title="([^"]*)">(.*?)</a>', item, re.S)
        if not name:
            continue
        first = re.search(r'title="первое ([^",]+)', item)
        count = re.search(r'<a class="bk-sn"[^>]*>\s*(\d+)\s*</a>', item)
        result.append({
            "ru": clean(name.group(3)),
            "lat": clean(name.group(2)),
            "first": first.group(1) if first else "",
            "n": int(count.group(1)) if count else 0,
            "url": html.unescape(name.group(1)),
        })
    return result


def parse_places(page):
    found = re.search(r"""data-map=(["'])(.*?)\1""", page, re.S)
    if not found:
        return []
    data = json.loads(html.unescape(found.group(2)))
    return [
        {
            "lat": point["lat"],
            "lon": point["lon"],
            "n": point["n"],
            "name": clean(point["name"]),
            "url": point["href"],
        }
        for point in data["points"]
    ]


def main():
    species = parse_species(fetch(PROFILE + "?tab=species"))
    places = parse_places(fetch(PROFILE + "?tab=map"))

    # Если сайт поменял разметку, старые данные не затираются
    if not species or not places:
        raise SystemExit("Не удалось прочитать страницу. birds-data.js не изменён.")

    data = {
        "profile": PROFILE,
        "updated": date.today().strftime("%d.%m.%Y"),
        "observations": sum(place["n"] for place in places),
        "species": species,
        "places": places,
    }
    # Если изменилась бы только дата, файл не трогаем
    if OUTPUT.exists():
        old = OUTPUT.read_text(encoding="utf-8")
        old = json.loads(old[old.index("{"):old.rindex("}") + 1])
        if {**old, "updated": data["updated"]} == data:
            print("Новых наблюдений нет.")
            return

    text = "// Создано скриптом tools/update_birds.py\n"
    text += "window.BIRDS = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
    OUTPUT.write_text(text, encoding="utf-8")
    print(f"Видов: {len(species)}, мест: {len(places)}, наблюдений: {data['observations']}")


if __name__ == "__main__":
    main()
