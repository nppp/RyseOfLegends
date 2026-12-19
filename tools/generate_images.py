#!/usr/bin/env python3
"""
Ryse of Legends - generatore di illustrazioni con Gemini (Nano Banana).

Crea, una dopo l'altra, tutte le immagini elencate in assets/prompts.json:
  - assets/heroes/<fazione>.png   ritratti dei 6 eroi
  - assets/maps/forest.png, m0.png  sfondi della foresta e della campagna
  - assets/cards/<id>.png         illustrazioni delle carte (3:4)
  - assets/units/<id>.png         avatar per il campo, generati partendo dalla
                                  carta (stesso personaggio) e scontornati
                                  (sfondo trasparente)

Le immagini già presenti vengono saltate: puoi interrompere e riprendere.

USO
  1. Crea una chiave API gratuita su https://aistudio.google.com/apikey
  2. pip install google-genai pillow rembg onnxruntime
  3. export GEMINI_API_KEY="la-tua-chiave"     (Windows: set GEMINI_API_KEY=...)
  4. dalla cartella del gioco:
        python tools/generate_images.py                     # tutto
        python tools/generate_images.py --only heroes       # solo gli eroi
        python tools/generate_images.py --only cards --faction umani
        python tools/generate_images.py --ids hu_cavaliere,el_orso
        python tools/generate_images.py --limit 5           # prova con 5 immagini
  5. node tools/build-manifest.js   (aggiorna l'elenco usato dal gioco)

Opzioni utili: --model per cambiare modello, --redo per rifare immagini già esistenti,
--style-ref <file> per passare un'immagine di stile da imitare in tutte le carte.
"""
import argparse, json, os, sys, time
from io import BytesIO
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets'
SIZES = {'cards': (600, 800), 'units': (600, 800), 'heroes': (512, 512), 'maps': (1920, 1080)}


def load_jobs():
    p = ASSETS / 'prompts.json'
    if not p.exists():
        sys.exit('Manca assets/prompts.json: lancia prima  node tools/make-prompts.js')
    return json.loads(p.read_text(encoding='utf-8'))


def find_existing(kind, ident):
    for ext in ('png', 'jpg', 'jpeg', 'webp'):
        f = ASSETS / kind / f'{ident}.{ext}'
        if f.exists():
            return f
    return None


def remove_background(img):
    """Scontorna l'avatar (sfondo trasparente). Usa rembg se installato,
    altrimenti rende trasparente il bianco quasi puro."""
    try:
        from rembg import remove
        return remove(img)
    except ImportError:
        img = img.convert('RGBA')
        px = img.load()
        w, h = img.size
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if r > 238 and g > 238 and b > 238:
                    px[x, y] = (255, 255, 255, 0)
        return img


def generate(client, types, model, prompt, aspect, refs):
    from PIL import Image
    contents = [prompt] + refs
    cfg = types.GenerateContentConfig(
        response_modalities=['IMAGE'],
        image_config=types.ImageConfig(aspect_ratio=aspect),
    )
    resp = client.models.generate_content(model=model, contents=contents, config=cfg)
    for cand in (resp.candidates or []):
        for part in (cand.content.parts if cand.content else []) or []:
            if getattr(part, 'inline_data', None) and part.inline_data.data:
                return Image.open(BytesIO(part.inline_data.data))
    raise RuntimeError('nessuna immagine nella risposta (forse bloccata dai filtri)')


def main():
    ap = argparse.ArgumentParser(description='Genera le illustrazioni di Ryse of Legends con Gemini')
    ap.add_argument('--model', default=os.environ.get('GEMINI_IMAGE_MODEL', 'gemini-3.1-flash-image'),
                    help='modello di immagini (es. gemini-3.1-flash-image, gemini-3-pro-image-preview, gemini-2.5-flash-image)')
    ap.add_argument('--only', choices=['heroes', 'maps', 'cards', 'units'], help='genera solo un tipo')
    ap.add_argument('--faction', help='solo una fazione: umani, elfi, nonmorti, goblin, draghi, angeli')
    ap.add_argument('--ids', help='solo questi id, separati da virgola')
    ap.add_argument('--limit', type=int, default=0, help='numero massimo di immagini da generare')
    ap.add_argument('--redo', action='store_true', help='rigenera anche le immagini già presenti')
    ap.add_argument('--style-ref', help='immagine di stile da imitare (passata come riferimento a ogni carta)')
    ap.add_argument('--pause', type=float, default=4.0, help='secondi di pausa tra una richiesta e l\'altra')
    args = ap.parse_args()

    key = os.environ.get('GEMINI_API_KEY') or os.environ.get('GOOGLE_API_KEY')
    if not key:
        sys.exit('Imposta la variabile GEMINI_API_KEY (chiave da https://aistudio.google.com/apikey)')
    try:
        from google import genai
        from google.genai import types
        from PIL import Image
    except ImportError:
        sys.exit('Installa le librerie:  pip install google-genai pillow rembg onnxruntime')
    client = genai.Client(api_key=key)

    jobs = load_jobs()
    # prima eroi e mappe, poi tutte le carte, poi gli avatar (che usano le carte come riferimento)
    order = {'heroes': 0, 'maps': 1, 'cards': 2, 'units': 3}
    jobs.sort(key=lambda j: order[j['kind']])
    if args.only: jobs = [j for j in jobs if j['kind'] == args.only]
    if args.faction: jobs = [j for j in jobs if j.get('faction') == args.faction or j['id'] == args.faction]
    if args.ids:
        wanted = set(x.strip() for x in args.ids.split(','))
        jobs = [j for j in jobs if j['id'] in wanted]

    style_ref = Image.open(args.style_ref) if args.style_ref else None
    done = skipped = failed = 0
    for j in jobs:
        kind, ident = j['kind'], j['id']
        out = ASSETS / kind / f'{ident}.png'
        if not args.redo and find_existing(kind, ident):
            skipped += 1
            continue
        refs = []
        if j.get('ref'):
            rk, rid = j['ref'].split('/')
            rf = find_existing(rk, rid)
            if not rf:
                print(f'  - {kind}/{ident}: manca prima l\'illustrazione della carta, salto')
                skipped += 1
                continue
            refs.append(Image.open(rf))
        if style_ref is not None and kind == 'cards':
            refs.append(style_ref)
        print(f'[{done + 1}] {kind}/{ident} ...', flush=True)
        for attempt in range(4):
            try:
                img = generate(client, types, args.model, j['prompt'], j['aspect'], refs)
                if kind == 'units':
                    img = remove_background(img)
                img.thumbnail(SIZES[kind])
                out.parent.mkdir(parents=True, exist_ok=True)
                img.save(out)
                done += 1
                break
            except Exception as e:  # limiti di frequenza, errori temporanei, filtri
                wait = 10 * (attempt + 1)
                print(f'    errore: {e} - riprovo tra {wait}s', flush=True)
                time.sleep(wait)
        else:
            failed += 1
            print(f'    !! {kind}/{ident} non generata')
        if args.limit and done >= args.limit:
            break
        time.sleep(args.pause)

    print(f'\nFatto: {done} generate, {skipped} saltate, {failed} non riuscite.')
    print('Ora lancia:  node tools/build-manifest.js')


if __name__ == '__main__':
    main()
