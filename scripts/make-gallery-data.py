"""Small data for the home gallery's scenes: src/content/gallery.json.

Usage: python scripts/make-gallery-data.py [recorded-minute.txt]
The optional file is one recorded minute of Wikimedia's feed, each line "<arrival ms> <feed line>".
Only the arrival time, the language's lane, the size and person/bot are kept: no names, no titles.
"""
import json
import math
import re
import sys
from pathlib import Path

CONTENT = Path(__file__).resolve().parent.parent / "src" / "content"
OUT = CONTENT / "gallery.json"
LANES = ["en", "de", "fr", "es", "ru", "ja", "zh", "it", "ar", "arz"]
TOP = 5


def stc():
    data = json.loads((CONTENT / "stc-dashboard.json").read_text())
    months = []
    for i, month in enumerate(data["months"]):
        rows = sorted((t for t in data["titles"] if t["m"][i] is not None), key=lambda t: -t["m"][i])[:TOP]
        months.append({"month": month, "top": [[t["t"].replace(" (T)", ""), round(t["m"][i]), int(t["g"] == "Animation")] for t in rows]})
    return months


def minute(path):
    first, rows = None, []
    for line in Path(path).read_text(errors="ignore").splitlines():
        at, _, body = line.partition(" ")
        if not body.startswith("data: "):
            continue
        try:
            e = json.loads(body[6:])
        except ValueError:
            continue
        lang = re.fullmatch(r"([a-z][a-z-]+)\.wikipedia\.org", e.get("server_name", ""))
        if e.get("namespace") != 0 or e.get("type") not in ("edit", "new") or not lang:
            continue
        first = first or int(at)
        seconds = (int(at) - first) / 1000
        if seconds > 60:
            break
        size = e.get("length") or {}
        change = abs((size.get("new") or 0) - (size.get("old") or 0))
        lane = LANES.index(lang[1]) if lang[1] in LANES else len(LANES)
        rows.append([round(seconds, 1), lane, round(2.5 + min(9, math.sqrt(change) / 7), 1), int(bool(e.get("bot")))])
    return rows


old = json.loads(OUT.read_text()) if OUT.exists() else {}
wiki = minute(sys.argv[1]) if len(sys.argv) > 1 else old["wiki"]
OUT.write_text(json.dumps({"stc": stc(), "wiki": wiki}, ensure_ascii=False, separators=(",", ":")) + "\n")
print(len(wiki), "edits,", OUT.stat().st_size, "bytes")
