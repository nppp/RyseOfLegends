# 🐉 Ryse of Legends

Gioco di carte tattico fantasy che si gioca nel browser, ispirato ai giochi di carte collezionabili su browser dei primi anni 2010.
Guida il tuo eroe dal fortino nella foresta, colleziona ed evolvi le creature di sei fazioni e conquista le Terre di Brumafonda.

È fatto solo di HTML, CSS e JavaScript: non serve installare nulla e non c'è niente da compilare.

## ▶️ Come giocare

**Online, con GitHub Pages (consigliato)**
1. Nel repository vai su **Settings → Pages**.
2. In *Build and deployment* scegli **Source: Deploy from a branch**, poi il branch **main** e la cartella **/ (root)**. Premi **Save**.
3. Dopo un paio di minuti il gioco sarà online su `https://<tuo-utente>.github.io/RyseOfLegends/`.

**Sul tuo computer**
Scarica il repository e apri `index.html` con un doppio clic.

## ✨ Cosa c'è

- **Battaglia automatica in stile Rise of Mythos**: ogni riga del campo ha 10 caselle (5 tue, 5 del nemico). La prima campagna si gioca su 2 righe, più avanti su 4.
  - Trascini le carte nelle 3 caselle vicine al tuo eroe.
  - A **Fine turno** le creature avanzano e attaccano da sole: i fanti di 2 caselle, la cavalleria di 3, gli arcieri si fermano appena un nemico è a 4 caselle.
- **Le carte non tornano**: il mazzo si esaurisce e le creature morte sono perse, sia per te sia per il nemico. Il mazzo parte da 10 carte e cresce di 1 a ogni sfida della campagna superata, fino a 25. I nemici crescono di pari passo.
- **Abilità scritte sulla carta**, in stile Rise of Mythos:
  - attacco: Fendente, Contrattacco, Perforazione, Spezza-armatura, Distanza, Furia
  - difesa: Armatura N, Martire, Vigilanza, Rigenerazione N, Vampirismo, Scudo, Cura N
  - movimento: Volare, Carica N, Rapido, Muro
  - potenziamento e stati: Eroico N, Rabbia N, Veleno N, Stordimento N, Rianimazione
  - ogni razza ha le sue abilità tipiche, e i danni degli Angeli sono sacri: impediscono la rianimazione
  - In battaglia le spiegazioni compaiono nel pannello a destra.
  - Tenendo premuto su una carta si apre l'anteprima grande, con la carta da un lato e le abilità spiegate dall'altro.
- **La foresta (la tua base)**: una mappa illustrata con cinque luoghi.
  - 🏰 **Il Fortino**: eroe, livelli e abilità.
  - 🌳 **Accampamento sull'Albero**: il libro di tutte le creature e il mazzo, a forma di libro. A sinistra il mazzo attuale, a destra le carte che possiedi, con filtri per razza e rarità.
  - ⛵ **Mercato sul Fiume**: combina 3 carte uguali in 1 del livello successivo, compra bustine e carte singole, vendi i doppioni.
  - 🎯 **Campo d'Allenamento**: duelli singoli per esperienza e monete.
  - ⚔️ **Campagna**: mappa con 10 sfide e un boss. Ogni prima vittoria dà monete, esperienza e una carta speciale.
- **6 fazioni**: Umani, Elfi, Non-morti, Goblin, Draghi e Angeli, con 22 creature ciascuna, 3 livelli (★ ★★ ★★★) e 4 rarità. Il mazzo può mescolare liberamente le fazioni; l'eroe che scegli decide le abilità che usi in battaglia.
- **Sfida un amico** sullo stesso dispositivo.

## 🎨 Illustrazioni (generate con Gemini)

Il gioco usa da solo le immagini che trovi in `assets/`. Se un'immagine manca, resta l'icona disegnata.

| Cartella | Contenuto |
|---|---|
| `assets/cards/<id>.png` | illustrazione della carta (3:4) |
| `assets/units/<id>.png` | avatar sul campo di battaglia (sfondo trasparente) |
| `assets/heroes/<fazione>.png` | ritratto dell'eroe |
| `assets/maps/forest.png` | la casa: il territorio della foresta (16:9) |
| `assets/maps/m0.png`, `m1.png`, `m2.png` | mappe delle prime 3 campagne (3:2) |
| `assets/maps/battle-m0.png`, `battle-m1.png`, `battle-m2.png`, `battle-training.png` | sfondi del campo di battaglia (16:9) |

**Generarle tutte in automatico** (298 immagini):

```bash
pip install google-genai pillow rembg onnxruntime
export GEMINI_API_KEY="la-tua-chiave"        # da https://aistudio.google.com/apikey
python tools/generate_images.py --limit 3    # prova con 3 immagini
python tools/generate_images.py              # tutte (si può interrompere e riprendere)
node tools/build-manifest.js                 # aggiorna l'elenco usato dal gioco
```

Altri esempi: `--only maps`, `--only heroes`, `--only cards --faction umani`, `--ids hu_cavaliere,el_orso`, `--redo` per rifare un'immagine.
Gli avatar del campo vengono generati partendo dall'illustrazione della carta, così il personaggio è lo stesso, e poi vengono scontornati.
Tutti i prompt sono in `assets/PROMPTS.md`, utili anche per incollarli a mano nell'app di Gemini. Per rigenerarli dopo aver cambiato le carte: `node tools/make-prompts.js`.

## 🕹️ Comandi

- Clicca una carta in mano, poi una casella libera (per le creature) o un bersaglio (per gli incantesimi).
- Clicca una tua creatura pronta (bordo verde), poi un bersaglio rosso per attaccare, oppure una casella verde per spostarla.
- **Esc** o il tasto destro annullano, **E** termina il turno.

## 🗂️ Struttura

```
index.html        pagina unica con tutte le schermate
css/style.css     grafica
js/cards.js       fazioni, eroi e abilità, 132 creature, livelli e testi automatici
js/engine.js      regole della battaglia (non usa il DOM)
js/ai.js          intelligenza artificiale
js/save.js        salvataggi, inventario, mazzo, economia, campagna, allenamento
js/render.js      disegno di carte, creature e tooltip
js/maps.js        mappe SVG della foresta e della campagna
js/battle.js      schermata di battaglia
js/app.js         foresta, fortino, accampamento, mercato, allenamento, campagna
tests/sim.js      simulazione IA contro IA per controllare il bilanciamento
```

### Aggiungere una creatura

In `js/cards.js` basta aggiungere una riga alla fazione:

```js
['go_mia_carta', 'Nome', 'rare', 4, 4, 3, '🦊', ['rapido'], { play: [dmg(2, 'randomEnemy')], up3: ['scudo'] }],
```

I campi sono: id, nome, rarità (`common`, `normal`, `rare`, `unique`), costo, attacco, salute, emoji, parole chiave, effetti.
Effetti disponibili: `dmg`, `heal`, `buff`, `summon`, `freeze`, `shield`, `destroy`, `drawN`.
Momenti in cui si attivano: `play` (Entrata), `death` (Ultimo respiro) e `turn` (Inizio turno).
`up3` aggiunge parole chiave al livello ★★★. Le statistiche dei livelli 2 e 3 e il testo della carta vengono calcolati in automatico.

### Test di bilanciamento

```bash
node tests/sim.js 200                         # 200 partite IA contro IA tra le 6 fazioni
D0=hard D1=normal L=5 node tests/sim.js 100   # difficoltà e livello degli eroi
```

## 📜 Licenza

Progetto personale. Carte, nomi e testi sono originali; le illustrazioni sono emoji di sistema.

### Tutte le carte con Gemini, a tavole

Per non generare e salvare 142 immagini una per una: `assets/PROMPTS-CARTE.md` contiene 18 prompt, ognuno chiede **una sola immagine con 9 carte in griglia 3×3**.
Salva le tavole come `tavola-01.png` … `tavola-18.png` in una cartella, poi:

```
python3 tools/slice_sheets.py <cartella>   # ritaglia le carte a 384×512 in assets/cards/
node tools/build-manifest.js
```
I prompt si rigenerano con `node tools/make-sheet-prompts.js`.

### Avatar del campo ricavati dalle carte

`python3 tools/make_avatars.py` ritaglia il personaggio da ogni illustrazione in `assets/cards/` e salva l'avatar con sfondo trasparente in `assets/units/` (serve `pip install "rembg[cpu]"`). Le carte che hanno già un avatar vengono saltate; `--redo` li rifà. Poi `node tools/build-manifest.js`.
