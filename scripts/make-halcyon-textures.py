"""Aged materials for the Halcyon Continent (needs numpy and Pillow): python3 scripts/make-halcyon-textures.py"""
import numpy as np
from PIL import Image, ImageFilter
OUT = "public/halcyon/tex/"
rng = np.random.default_rng(7)

def noise(h, w, cy, cx):
    g = rng.random((max(2, int(cy)) + 1, max(2, int(cx)) + 1)).astype("float32")
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))

def fbm(h, w, base=3, octs=6, sx=1.0, sy=1.0):
    t = np.zeros((h, w), "float32"); a = 1.0; s = 0
    for o in range(octs):
        f = base * 2**o
        t += a * noise(h, w, f * h / min(h, w) * sy, f * w / min(h, w) * sx); s += a; a *= 0.55
    return t / s

def mix(a, b, t):
    return a + (np.array(b, "float32") - a) * t[..., None]

def parchment(w, h, name):
    n, m, fine = fbm(h, w), fbm(h, w, 2, 4), fbm(h, w, 60, 3)
    img = np.ones((h, w, 3), "float32") * np.array([222, 194, 143])
    img = mix(img, [196, 157, 100], np.clip((n - 0.42) * 2.6, 0, 1))
    img = mix(img, [239, 218, 174], np.clip((m - 0.5) * 2.6, 0, 0.8))
    img += ((fine - 0.5) * 34)[..., None]
    y, x = np.mgrid[0:h, 0:w].astype("float32")
    for _ in range(9):  # water stains: a faint disc with a darker rim
        cx, cy, r = rng.random() * w, rng.random() * h, (0.05 + rng.random() * 0.12) * min(w, h)
        d = np.hypot(x - cx, y - cy) / r + (n - 0.5) * 1.1
        img = mix(img, [160, 112, 62], np.exp(-((d - 1) / 0.05) ** 2) * 0.3 + (d < 1) * 0.07)
    for k in range(1, 4):  # folds
        for p, size, axis in ((x, w, 0), (y, h, 1)):
            if axis and k == 3: continue
            c = size * k / (4 if axis == 0 else 3) + (n - 0.5) * 9
            img += (np.exp(-((p - c - 2) / 2.0) ** 2) * 30 - np.exp(-((p - c + 2) / 3.0) ** 2) * 46 * (0.5 + fine))[..., None]
    e = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y))
    rough = e - 10 - fbm(h, w, 9, 6) * 46 - np.clip(fbm(h, w, 3, 3) - 0.6, 0, 1) * 200
    img = mix(img, [92, 52, 24], np.exp(-np.clip(rough, 0, None) / 34) * 0.85)
    img = mix(img, [28, 14, 8], np.exp(-np.clip(rough, 0, None) / 7) * 0.9)
    a = np.clip(rough * 0.9, 0, 1) * 255
    Image.fromarray(np.dstack([np.clip(img, 0, 255), a]).astype("uint8")).save(OUT + name, quality=74, method=6)

def dye(name):
    """The map is dyed the red of the feather: dark stays burnt, paper turns the brick red of the mark (#e0574b at 62% on night, about #923831)."""
    im = np.asarray(Image.open(OUT + name).convert("RGBA")).astype("float32")
    l = im[..., :3].mean(2) / 255
    stops = np.array([0.0, 0.25, 0.45, 0.62, 0.78, 0.92, 1.0])
    cols = np.array([[18, 6, 5], [60, 20, 16], [108, 38, 33], [146, 56, 49], [166, 69, 60], [188, 88, 76], [204, 106, 92]], "float32")
    out = np.dstack([np.interp(l, stops, cols[:, c]) for c in range(3)] + [im[..., 3]])
    Image.fromarray(out.astype("uint8")).save(OUT + name, quality=76, method=6)

def seamless(img):  # mirrored in four, so it repeats without a seam
    a = np.concatenate([img, img[:, ::-1]], 1)
    return np.concatenate([a, a[::-1]], 0)

def page(w, h, name):
    n, m, fine = fbm(h, w), fbm(h, w, 2, 4), fbm(h, w, 60, 3)
    img = mix(np.ones((h, w, 3), "float32") * np.array([224, 199, 150]), [198, 163, 108], np.clip((n - 0.45) * 2.2, 0, 1))
    img = mix(img, [238, 219, 178], np.clip((m - 0.5) * 2.4, 0, 0.8)) + ((fine - 0.5) * 30)[..., None]
    Image.fromarray(np.clip(img, 0, 255).astype("uint8")).save(OUT + name, quality=70, method=6)

def wood(w, h, name):
    y, x = np.mgrid[0:h, 0:w].astype("float32")
    warp = fbm(h, w, 2, 4) * 90
    g = noise(h, w, 260, 3) * 0.55 + noise(h, w, 90, 2) * 0.45
    rings = 0.5 + 0.5 * np.sin((y + warp) / 7.5)
    t = np.clip(g * 0.7 + rings * 0.22 + fbm(h, w, 40, 2) * 0.12, 0, 1)
    img = mix(np.ones((h, w, 3), "float32") * np.array([30, 15, 9]), [104, 60, 32], t)
    img = mix(img, [16, 8, 5], np.clip((fbm(h, w, 3, 5) - 0.52) * 3, 0, 0.7))
    Image.fromarray(seamless(np.clip(img, 0, 255).astype("uint8"))).save(OUT + name, quality=66, method=6)

def leather(s, name):  # grey relief, multiplied over any colour
    n, cr = fbm(s, s, 26, 3), fbm(s, s, 5, 5)
    img = 168 + (n - 0.5) * 130 - np.exp(-((cr - 0.5) / 0.012) ** 2) * 60 + (fbm(s, s, 2, 2) - 0.5) * 90
    Image.fromarray(seamless(np.clip(img, 0, 255).astype("uint8"))).convert("RGB").save(OUT + name, quality=62, method=6)

import os; os.makedirs(OUT, exist_ok=True)
parchment(1800, 1125, "map-wide.webp"); parchment(900, 1650, "map-tall.webp"); dye("map-wide.webp"); dye("map-tall.webp")
page(700, 900, "page.webp"); wood(900, 520, "wood.webp"); leather(384, "leather.webp")
