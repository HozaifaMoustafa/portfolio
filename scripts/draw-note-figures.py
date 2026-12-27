"""Draws the figures for the data-splitting article (public/notes/*.svg). Run: python3 scripts/draw-note-figures.py

Original drawings on the article's own apple example. Colours follow DESIGN.md; the apples are red, green and
gold because the text is about apple colours (the two differ in lightness too, so they read without hue).
Text is 21px or more on a 640 grid, so it stays readable on a phone.
"""
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "notes"
NIGHT, RAISED, LINE, STAR, MUTED, BLUE = "#13162e", "#1a1e3d", "#3a3f6b", "#f4efe2", "#b4b6d3", "#7ea6ee"
RED, GREEN, GOLD = "#cf4a45", "#a9d673", "#edbd4c"
BODY = "M0-5C-3-9-11-8-11 0C-11 7-6 11-3 11C-1.500 11-1 10 0 10C1 10 1.500 11 3 11C6 11 11 7 11 0C11-8 3-9 0-5Z"


def apple(x, y, color, s=1.0):
    return (f'<g transform="translate({x:.1f} {y:.1f}) scale({s})"><path d="{BODY}" fill="{color}"/>'
            f'<path d="M0-5C0-8 .5-10 2-12" stroke="{MUTED}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>')


def text(x, y, s, size=22, color=STAR, weight=600, anchor="start"):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="{anchor}">{s}</text>'


def box(x, y, w, h, stroke=LINE, fill=RAISED, dash=""):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{fill}" stroke="{stroke}" stroke-width="2"{d}/>'


def arrow(d, color=BLUE):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="3" stroke-linecap="round" marker-end="url(#a)"/>'


def save(name, h, title, body):
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="{h}" viewBox="0 0 640 {h}" role="img" '
        f'font-family="Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"><title>{title}</title>'
        f'<defs><marker id="a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">'
        f'<path d="M0 0L10 5L0 10Z" fill="{BLUE}"/></marker></defs>'
        f'<rect width="640" height="{h}" fill="{NIGHT}"/>{body}</svg>\n', encoding="utf-8")


def split():
    colors = [RED] * 50 + [GREEN] * 50
    random.Random(7).shuffle(colors)
    step, b = 27, text(28, 48, "80 images for training and validation")
    b += box(24, 68, 446, 132) + box(486, 68, 130, 132, BLUE, dash="7 6")
    it = iter(colors)
    for r in range(4):
        for c in range(20):
            b += apple((42 + c * step) if c < 16 else (510 + (c - 16) * step), 90 + r * 30, next(it), 0.95)
    b += text(247, 232, "Training", 22, MUTED, 500, "middle") + text(551, 232, "Validation", 22, BLUE, 500, "middle")
    b += text(28, 296, "20 images for testing") + box(24, 316, 592, 50)
    for c in range(20):
        b += apple(50 + c * 28.4, 342, next(it), 0.95)
    b += text(28, 402, "Kept apart until the end", 22, MUTED, 500)
    save("data-split", 426, "100 apple images split into training, validation and testing sets", b)


def loop():
    b = box(24, 28, 250, 104) + text(149, 72, "Training set", 23, anchor="middle") + text(149, 104, "Learn the patterns", 21, MUTED, 400, "middle")
    b += box(366, 28, 250, 104, BLUE) + text(491, 72, "Validation set", 23, anchor="middle") + text(491, 104, "Check the learning", 21, MUTED, 400, "middle")
    b += arrow("M280 80H356") + arrow("M491 138V196H149V144")
    b += text(320, 230, "Adjust the hyperparameters, repeat each epoch", 22, BLUE, 500, "middle")
    b += arrow("M320 252V304") + text(340, 285, "Training complete", 21, MUTED, 400)
    b += box(145, 316, 350, 104) + text(320, 360, "Testing set", 23, anchor="middle") + text(320, 392, "Final test on unseen images", 21, MUTED, 400, "middle")
    save("train-validate-test", 446, "Training and validation repeat each epoch, then one final test", b)


def golden():
    b = apple(320, 76, GOLD, 3.6)
    b += arrow("M262 104C200 118 158 138 144 178") + arrow("M378 104C440 118 482 138 496 178")
    b += text(196, 100, "?", 34, BLUE, 600, "middle") + text(444, 100, "?", 34, BLUE, 600, "middle")
    for x, c, name in ((24, RED, "Red"), (376, GREEN, "Green")):
        b += box(x, 192, 240, 116)
        for i in range(4):
            b += apple(x + 48 + i * 48, 232, c, 1.5)
        b += text(x + 120, 290, name, 23, anchor="middle")
    b += text(320, 352, "The model only knows two answers", 22, MUTED, 500, "middle")
    save("golden-apple", 378, "A golden apple facing a model that only knows red and green", b)


split()
loop()
golden()
