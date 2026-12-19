#!/usr/bin/env python3
"""Taglia le tavole 3x3 generate con Gemini nelle singole illustrazioni delle carte.

Uso:  python3 tools/slice_sheets.py <cartella-con-le-tavole> [--size 384x512]
Legge assets/sheets.json (creato da tools/make-sheet-prompts.js), cerca i file
tavola-01.png/.jpg/.jpeg/.webp ... e scrive assets/cards/<id>.jpg.
Le linee nere della griglia vengono trovate da sole; se non si trovano,
la tavola viene divisa in 9 parti uguali.
"""
import json, os, re, sys
from PIL import Image, ImageOps
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find_cuts(dark, n):
    """dark: frazione di pixel scuri per riga/colonna. Restituisce n+1 confini (inizio, fine) delle celle."""
    L = len(dark)
    cuts = []
    for k in range(1, n):
        guess = int(L * k / n)
        lo, hi = max(0, guess - L // 12), min(L, guess + L // 12)
        seg = dark[lo:hi]
        if seg.max() > 0.6:  # una linea scura vera
            idx = np.where(seg > 0.6)[0] + lo
            # banda contigua più vicina alla posizione attesa
            bands, start = [], idx[0]
            for a, b in zip(idx, idx[1:]):
                if b != a + 1:
                    bands.append((start, a)); start = b
            bands.append((start, idx[-1]))
            s, e = min(bands, key=lambda be: abs((be[0] + be[1]) / 2 - guess))
            cuts.append((s, e))
        else:
            cuts.append((guess, guess))
    # bordo esterno
    def edge(rng):
        for i in rng:
            if dark[i] < 0.6:
                return i
        return rng[0]
    first = edge(range(0, L // 10))
    last = edge(range(L - 1, L - L // 10, -1))
    bounds = []
    prev = first
    for s, e in cuts:
        bounds.append((prev, s)); prev = e + 1
    bounds.append((prev, last + 1))
    return bounds


def slice_sheet(path, ids, size, out_dir):
    img = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    a = np.asarray(img.convert('L'))
    dark = a < 40
    rows = find_cuts(dark.mean(axis=1), 3)
    cols = find_cuts(dark.mean(axis=0), 3)
    tw, th = size
    done = 0
    for k, cid in enumerate(ids):
        (y0, y1), (x0, x1) = rows[k // 3], cols[k % 3]
        pad = max(2, int(min(x1 - x0, y1 - y0) * 0.012))  # toglie eventuali bordi residui
        cell = img.crop((x0 + pad, y0 + pad, x1 - pad, y1 - pad))
        cell = ImageOps.fit(cell, (tw, th), Image.LANCZOS, centering=(0.5, 0.4))
        cell.save(os.path.join(out_dir, cid + '.jpg'), quality=86)
        done += 1
    return done


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__); sys.exit(1)
    src = args[0]
    size = (384, 512)
    if '--size' in args:
        w, h = args[args.index('--size') + 1].lower().split('x'); size = (int(w), int(h))
    sheets = json.load(open(os.path.join(ROOT, 'assets', 'sheets.json')))
    out_dir = os.path.join(ROOT, 'assets', 'cards')
    os.makedirs(out_dir, exist_ok=True)
    files = {}
    for f in os.listdir(src):
        m = re.search(r'tavola[-_ ]?0*(\d+)', f.lower())
        if m and f.lower().rsplit('.', 1)[-1] in ('png', 'jpg', 'jpeg', 'webp'):
            files['tavola-%02d' % int(m.group(1))] = os.path.join(src, f)
    total, missing = 0, []
    for name, ids in sheets.items():
        if name not in files:
            missing.append(name); continue
        n = slice_sheet(files[name], ids, size, out_dir)
        total += n
        print(f'{name}: {n} carte')
    print(f'Fatto: {total} illustrazioni in assets/cards/')
    if missing:
        print('Tavole mancanti:', ', '.join(missing))
    print('Ora lancia: node tools/build-manifest.js')


if __name__ == '__main__':
    main()
