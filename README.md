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

- **La foresta (la tua base)**: una mappa illustrata con cinque luoghi da visitare.
  - 🏰 **Il Fortino**: il tuo eroe, i suoi livelli (fino a 10), le sue abilità e la possibilità di cambiare eroe.
  - 🌳 **Accampamento sull'Albero**: il libro di tutte le 132 creature (a colori quelle che possiedi, in bianco e nero le altre) e l'editor del mazzo.
  - ⛵ **Mercato sul Fiume**: 3 carte uguali diventano 1 carta del livello successivo. Qui compri anche bustine e carte singole, e vendi i doppioni.
  - 🎯 **Campo d'Allenamento**: duelli singoli per guadagnare esperienza e qualche moneta, con un premio ogni 5 vittorie.
  - ⚔️ **Verso la Campagna**: la mappa con 10 sfide e il boss finale.
- **6 fazioni**: Umani, Elfi, Non-morti, Goblin, Draghi e Angeli. Ognuna ha un eroe e 22 creature: 10 comuni, 6 normali, 4 rare e 2 uniche.
- **3 livelli per creatura** (★, ★★, ★★★): migliorano statistiche, effetti e a volte parole chiave. Il colore delle stelle indica la rarità: verde, blu, arancio, rosso.
- **Eroi**: la salute cresce a ogni livello. Ai livelli 1, 3, 6 e 9 l'eroe ottiene nuove abilità, e gli altri livelli le potenziano. Al livello 9 arriva un'abilità suprema, usabile una volta per battaglia.
- **Campagna**: il percorso è grigio tranne dove sei già passato e la sfida attuale. Ogni sfida vinta dà dobloni, esperienza e una carta speciale, e il boss finale dà una carta Unica.
- **Mazzo** da 10 a 20 creature di qualsiasi fazione. Le Uniche possono entrare una sola volta.
- **Campo di battaglia** con 4 corsie: alleati a sinistra e nemici a destra. Le creature compaiono come personaggi, e ogni elemento ha un tooltip che lo spiega.
- **Sfida un amico**: due giocatori sullo stesso dispositivo.
- I progressi vengono salvati nel browser.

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
