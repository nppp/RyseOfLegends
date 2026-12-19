#!/usr/bin/env python3
"""Crea gli avatar del campo di battaglia ritagliando il personaggio dall'illustrazione della carta.

Uso:  python3 tools/make_avatars.py [--redo] [id ...]
Legge assets/cards/<id>.jpg|png e scrive assets/units/<id>.png (sfondo trasparente).
Salta gli avatar già presenti, a meno di --redo. Serve: pip install "rembg[cpu]".
Poi lancia: node tools/build-manifest.js
"""
import os, sys
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARDS, UNITS = os.path.join(ROOT, 'assets', 'cards'), os.path.join(ROOT, 'assets', 'units')
MAX_H = 300


def main():
    args = sys.argv[1:]
    redo = '--redo' in args
    only = [a for a in args if not a.startswith('--')]
    from rembg import remove, new_session
    session = new_session('isnet-general-use')
    os.makedirs(UNITS, exist_ok=True)
    done = 0
    for f in sorted(os.listdir(CARDS)):
        cid, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.jpeg', '.png', '.webp'):
            continue
        if only and cid not in only:
            continue
        out = os.path.join(UNITS, cid + '.png')
        if os.path.exists(out) and not redo:
            continue
        im = Image.open(os.path.join(CARDS, f)).convert('RGB')
        cut = remove(im, session=session, alpha_matting=True)
        a = cut.getchannel('A')
        # toglie i puntini isolati e ammorbidisce appena il bordo
        a = a.point(lambda v: 0 if v < 24 else v).filter(ImageFilter.SMOOTH)
        cut.putalpha(a)
        bb = a.point(lambda v: 255 if v > 40 else 0).getbbox()
        if not bb:
            print(cid, ': nessun personaggio trovato'); continue
        cut = cut.crop(bb)
        if cut.height > MAX_H:
            cut = cut.resize((round(cut.width * MAX_H / cut.height), MAX_H), Image.LANCZOS)
        cut.save(out)
        done += 1
        print(cid)
    print(f'Fatto: {done} avatar in assets/units/. Ora lancia: node tools/build-manifest.js')


if __name__ == '__main__':
    main()
