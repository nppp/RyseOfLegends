#!/usr/bin/env python3
"""Ritaglia le immagini a griglia generate con Gemini.

  python3 tools/slice_grid.py carte <tutte-le-carte.png>   # 10 colonne x 6 righe
  python3 tools/slice_grid.py eroi  <eroi.png>             # 3 colonne x 2 righe

carte -> assets/cards/<id>.jpg (carta intera con cornice) e assets/units/<id>.png
         (personaggio scontornato per il campo; serve pip install "rembg[cpu]")
eroi  -> assets/heroes/<fazione>.jpg (ritratto senza cornice)
Le carte vengono trovate da sole cercando i rettangoli chiari sullo sfondo scuro.
Poi lancia: node tools/build-manifest.js
"""
import os, sys
import numpy as np
from PIL import Image, ImageOps, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, 'assets', *p)

FACTIONS = ['umani', 'elfi', 'nonmorti', 'goblin', 'draghi', 'angeli']
CARD_IDS = [
    ['hu_recluta', 'hu_arciere', 'hu_picchiere', 'hu_frate', 'hu_cavaliere', 'hu_ingegnere', 'hu_berserker', 'hu_paladino', 'hu_grifone', 'hu_giovanna'],
    ['el_esploratore', 'el_lupo', 'el_danzatrice', 'el_druido', 'el_cervo', 'el_pantera', 'el_sentinella', 'el_ent', 'el_aquila', 'el_unicorno'],
    ['un_scheletro', 'un_zombi', 'un_arciere', 'un_pipistrello', 'un_ghoul', 'un_banshee', 'un_negromante', 'un_cavaliere', 'un_golem', 'un_conte'],
    ['go_predone', 'go_fromboliere', 'go_bombarolo', 'go_sciamano', 'go_lupo', 'go_orco', 'go_razzo', 'go_troll', 'go_macchina', 'go_bruk'],
    ['dr_draghetto', 'dr_coboldo', 'dr_salamandra', 'dr_sacerdotessa', 'dr_drake', 'dr_viverna', 'dr_guardiano', 'dr_rosso', 'dr_fenice', 'dr_antico'],
    ['an_novizio', 'an_arciere', 'an_spirito', 'an_sacerdotessa', 'an_valchiria', 'an_guardiano', 'an_inquisitore', 'an_arcangelo', 'an_leone', 'an_serafino'],
]
CARD_W, CARD_H = 300, 400


def spans(profile, want, min_len):
    """intervalli contigui sopra soglia; abbassa la soglia finché non trova `want` intervalli"""
    for thr in (0.35, 0.3, 0.25, 0.2, 0.45, 0.5):
        on = profile > thr
        out, s = [], None
        for i, v in enumerate(on):
            if v and s is None:
                s = i
            if not v and s is not None:
                if i - s >= min_len:
                    out.append((s, i))
                s = None
        if s is not None and len(on) - s >= min_len:
            out.append((s, len(on)))
        if len(out) == want:
            return out
    # ripiego: griglia uniforme
    L = len(profile)
    return [(round(L * k / want), round(L * (k + 1) / want)) for k in range(want)]


def grid(img, cols, rows):
    a = np.asarray(img.convert('L')) > 55
    W, H = img.size
    return spans(a.mean(0), cols, W // (cols * 3)), spans(a.mean(1), rows, H // (rows * 3))


def upscale(im, w, h):
    im = im.resize((w, h), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))


def inner(im, side=0.085, top=0.075, bottom=0.075):
    w, h = im.size
    return im.crop((round(w * side), round(h * top), round(w * (1 - side)), round(h * (1 - bottom))))


def cards(path):
    img = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    cs, rs = grid(img, 10, 6)
    os.makedirs(A('cards'), exist_ok=True); os.makedirs(A('units'), exist_ok=True)
    try:
        from rembg import remove, new_session
        sessions = [new_session('isnet-general-use'), new_session('u2net')]
    except Exception as e:
        print('rembg non disponibile, salto gli avatar:', e); sessions = None

    def cutout(art):
        """scontorna con il primo modello; se il personaggio non viene trovato (soggetti di luce, sfondi simili) prova il secondo"""
        best, best_cov = None, -1
        for sess in sessions:
            cut = remove(art, session=sess)
            al = cut.getchannel('A').point(lambda v: max(0, min(255, (v - 50) * 3)))
            cut.putalpha(al)
            cov = (np.asarray(al) > 128).mean()
            if 0.15 <= cov <= 0.75:
                return cut
            if cov <= 0.75 and cov > best_cov:
                best, best_cov = cut, cov
        return best
    for r, (y0, y1) in enumerate(rs):
        for c, (x0, x1) in enumerate(cs):
            cid = CARD_IDS[r][c]
            card = img.crop((x0, y0, x1, y1))
            upscale(card, CARD_W, CARD_H).save(A('cards', cid + '.jpg'), quality=90)
            if sessions:
                cut = cutout(upscale(inner(card), 330, 440))
                bb = cut and cut.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
                if bb:
                    cut.crop(bb).save(A('units', cid + '.png'))
            print(cid)


def heroes(path):
    img = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    cs, rs = grid(img, 3, 2)
    os.makedirs(A('heroes'), exist_ok=True)
    for r, (y0, y1) in enumerate(rs):
        for c, (x0, x1) in enumerate(cs):
            fac = FACTIONS[r * 3 + c]
            card = img.crop((x0, y0, x1, y1))
            # la corona della cornice sporge in alto: si toglie un po' di più sopra
            portrait = inner(card, side=0.075, top=0.11, bottom=0.06)
            portrait.save(A('heroes', fac + '.jpg'), quality=90)
            print(fac)


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('carte', 'eroi'):
        print(__doc__); sys.exit(1)
    (cards if sys.argv[1] == 'carte' else heroes)(sys.argv[2])
    print('Ora lancia: node tools/build-manifest.js')
