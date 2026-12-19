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
- **Abilità scritte sulla carta**: Armatura N, Eroico N, Cura N, Vigilanza, Rianima, Distanza, Volare, Scudo, Veleno, Vampiro, Furia, Rigenera, Rapido, Muro.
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

## 🎨 Illustrazioni

Il gioco usa da solo le immagini che metti in `assets/`, se hanno il nome giusto:

- `assets/cards/<id>.png`: illustrazione della carta
- `assets/units/<id>.png`: avatar sul campo, con sfondo trasparente
- `assets/heroes/<fazione>.png`: ritratto dell'eroe
- `assets/maps/forest.jpg` e `assets/maps/m0.jpg`: sfondi della foresta e della campagna

Dopo averle aggiunte, lancia `node tools/build-manifest.js`. Se un'immagine manca, il gioco usa l'icona disegnata.
In `assets/PROMPTS.md` trovi un prompt pronto per ogni creatura, eroe e mappa, da usare con un generatore di immagini. Lo rigeneri con `node tools/make-prompts.js`.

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
