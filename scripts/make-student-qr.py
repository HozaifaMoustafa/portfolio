"""Draws public/showcase/students-qr.svg, the code students scan to add a project (/showcase/qr).

Reads the address from SITE.url in src/lib/site.ts: run it again when the domain changes.
Needs segno: pip install segno
"""

import re
from pathlib import Path

import segno

ROOT = Path(__file__).resolve().parent.parent
url = re.search(r'url: "([^"]+)"', (ROOT / "src/lib/site.ts").read_text()).group(1) + "/students"
out = ROOT / "public/showcase/students-qr.svg"
out.parent.mkdir(exist_ok=True)
# Ink on paper in both themes: phones read dark on light best.
segno.make(url, error="q").save(out, scale=10, border=4, dark="#13162e", light="#f4efe2", xmldecl=False)
print(url, "->", out.relative_to(ROOT))
