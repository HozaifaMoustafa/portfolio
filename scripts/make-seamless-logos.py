"""Logos that sit straight on the page, without a white box: see DESIGN.md, "Logos".

Usage: python scripts/make-seamless-logos.py   (needs Pillow and numpy)
Reads the originals in public/logos and public/work and writes the versions for a dark background:
the white around a logo becomes transparent and its dark ink becomes a light tint of the same colour.
The shapes are never touched, and the originals stay as they were sent.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent / "public"
OUT = ROOT / "logos" / "dark"


def load(path):
    x = np.asarray(Image.open(path).convert("RGBA")).astype(float)
    return x[..., :3], x[..., 3] / 255


def save(col, a, path):
    im = Image.fromarray(np.dstack([col, a * 255]).clip(0, 255).round().astype("uint8"), "RGBA")
    im.save(path, lossless=True)
    print(path.relative_to(ROOT), im.size)


def lift_white(col, where):
    """Everything white in `where` becomes transparent, letters' holes included."""
    a = np.where(where, 1 - col.min(2) / 255, 1)
    a = np.where(where, np.clip(a * 1.35, 0, 1), a)
    k = np.maximum(a, 0.02)[..., None]
    return np.where(where[..., None], np.clip((col - 255 * (1 - k)) / k, 0, 255), col), a


def lift_outside(col, tol):
    """Only the white around the logo becomes transparent; white inside it stays."""
    h, w = col.shape[:2]
    pad = Image.new("RGB", (w + 2, h + 2), "white")
    pad.paste(Image.fromarray(col.astype("uint8")), (1, 1))
    ImageDraw.floodfill(pad, (0, 0), (255, 0, 255), thresh=tol)
    out = (np.asarray(pad)[1:-1, 1:-1] == (255, 0, 255)).all(2)
    near = np.pad(out, 1, constant_values=True)
    for _ in range(3):
        n = near.copy()
        n[1:] |= near[:-1]
        n[:-1] |= near[1:]
        n[:, 1:] |= near[:, :-1]
        n[:, :-1] |= near[:, 1:]
        near = n
    edge = near[1:-1, 1:-1] & ~out
    soft_col, soft_a = lift_white(col, edge)
    return soft_col, np.where(out, 0, soft_a)


def lighten(col, where, target=0.42):
    c = col / 255
    lum = c @ [0.2126, 0.7152, 0.0722]
    t = np.where(where, np.clip((target - lum) / 0.25, 0, 1), 0)[..., None]
    top, low = c.max(2, keepdims=True), c.min(2, keepdims=True)
    light = np.where(top - low < 0.12, 0.93, c / np.maximum(top, 0.02) * 0.55 + 0.45)
    return (c * (1 - t) + light * t) * 255


def rows(shape, start):
    y = np.arange(shape[0])[:, None] / shape[0]
    return np.broadcast_to(y >= start, shape[:2])


# name: (how close to white counts as outside, where the lettering starts, what turns light)
BOXED = {
    "depi": (78, 0.86, "all"),
    "gdsc": (78, None, None),
    "ieee-pharos": (78, 0.88, "all"),
    "paradox-academy": (78, 0.67, "letters"),
    "pharos-university": (78, None, None),
    "zccs": (14, None, "soft"),
}


def main():
    OUT.mkdir(exist_ok=True)
    for name, (tol, letters, light) in BOXED.items():
        col, _ = load(ROOT / "logos" / f"{name}.webp")
        original = col
        col, a = lift_outside(col, tol)
        everywhere = np.ones(a.shape, bool)
        if letters:
            below = rows(a.shape, letters)
            c2, a2 = lift_white(original, below)
            col, a = np.where(below[..., None], c2, col), np.where(below, a2, a)
        if name == "zccs":  # white shows between the leaves too: only the shield and the ribbon's letters keep theirs
            h, w = a.shape
            y, x = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
            side = np.abs(x - 0.5)
            leaves = ~(((side < np.interp(y, [0.42, 0.74], [0.2, 0.05])) & (y < 0.74)) | ((side < 0.26) & (y >= 0.74) & (y < 0.96)))
            c2, a2 = lift_white(original, leaves)
            col, a = np.where(leaves[..., None], c2, col), np.where(leaves, a2, a)
        if light == "all":
            col = lighten(col, everywhere)
        elif light == "letters":
            col = lighten(col, rows(a.shape, letters))
        elif light == "soft":  # a dark badge: only lifted enough to stand out from the night
            lum = (col / 255) @ [0.2126, 0.7152, 0.0722]
            t = np.clip((0.3 - lum) / 0.2, 0, 1)[..., None] * 0.62
            col = col * (1 - t) + np.array([148, 170, 200]) * t
        save(col, a, OUT / f"{name}.webp")
    for name in ("arabian-academy", "eraasoft"):
        col, a = load(ROOT / "logos" / f"{name}.webp")
        save(lighten(col, np.ones(a.shape, bool)), a, OUT / f"{name}.webp")

    # Arcay: a light ring on its own dark tile. The tile goes; on a light page the ring takes the tile's colour.
    col, _ = load(ROOT / "logos" / "arcay.webp")
    tile = col[2, 2]
    a = np.clip(((col - tile) / (255 - tile)).max(2), 0, 1)
    a = np.where(a < 0.03, 0, a)
    ring = np.clip(tile + (col - tile) / np.maximum(a, 0.02)[..., None], 0, 255)
    save(ring, a, OUT / "arcay.webp")
    orange = np.clip((ring.max(2) - ring.min(2)) / 90, 0, 1)[..., None]
    save(ring * orange + tile * (1 - orange), a, ROOT / "logos" / "arcay-ink.webp")

    # Amazon: white letters, the orange smile stays. Samsung: its white letters alone, for Samsung's own blue.
    col, a = load(ROOT / "work" / "amazon-logo.webp")
    smile = np.clip((col[..., 0] - col[..., 2]) / 90, 0, 1)[..., None]
    save(col * smile + 255 * (1 - smile), a, OUT / "amazon.webp")
    col, a = load(ROOT / "work" / "samsung-logo.webp")
    a = a * np.clip((col[..., 0] - 20) / 215, 0, 1)
    a[:, : int(a.shape[1] * 0.1)] = 0
    a[:, int(a.shape[1] * 0.9) :] = 0
    ys, xs = np.where(a > 0.5)
    box = np.s_[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    save(np.full((*a[box].shape, 3), 255.0), a[box], OUT / "samsung-letters.webp")

    # Wikipedia's W in white.
    col, a = load(ROOT / "work" / "wikipedia-w.webp")
    save(np.full_like(col, 255), a, OUT / "wikipedia-w.webp")

    svg = (ROOT / "work" / "upheal-logo.svg").read_text()
    mark = (ROOT / "work" / "upheal-mark.svg").read_text()
    for old, new in (("#224252", "#eef7f6"), ("#1c8286", "#2f9fa3"), ("#2c9499", "#62c3c5")):
        svg, mark = svg.replace(old, new), mark.replace(old, new)
    (OUT / "upheal-logo.svg").write_text(svg)
    (OUT / "upheal-mark.svg").write_text(mark)


if __name__ == "__main__":
    main()
