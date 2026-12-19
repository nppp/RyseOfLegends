# 🐉 Ryse of Legends

Gioco di carte tattico fantasy che si gioca nel browser, ispirato ai giochi di carte collezionabili su browser dei primi anni 2010.
Costruisci il mazzo, schiera le creature su un campo a griglia e conquista il **Trono dei Miti**.

È fatto solo di HTML, CSS e JavaScript: non serve installare nulla e non c'è niente da compilare.

## ▶️ Come giocare

**Online, con GitHub Pages (consigliato)**
1. Nel repository vai su **Settings → Pages**.
2. In *Build and deployment* scegli **Source: Deploy from a branch**, poi il branch **main** e la cartella **/ (root)**. Premi **Save**.
3. Dopo un paio di minuti il gioco sarà online su `https://<tuo-utente>.github.io/RyseOfLegends/`.

**Sul tuo computer**
Scarica il repository e apri `index.html` con un doppio clic.

## ✨ Cosa c'è

- **4 classi**: Guerriero, Mago, Ranger e Chierico. Ognuna ha un potere eroico e 6 incantesimi esclusivi.
- **5 fazioni più i neutrali**: Bosco Antico, Regno della Fiamma, Abisso, Cittadella Celeste e Picchi di Gelo, per un totale di oltre 75 carte.
- **Campo tattico**: due file da 5 caselle per giocatore. Le creature da mischia combattono sulla propria colonna e su quelle vicine, i tiratori colpiscono dalla retrovia, chi vola scavalca le difese.
- **9 parole chiave**: Rapido, Distanza, Volare, Scudo, Vampiro, Veleno, Furia, Rigenera e Muro.
- **Campagna**: 10 sfide di difficoltà crescente, con boss a tema.
- **Partita rapida** contro il computer in tre livelli di difficoltà.
- **Sfida un amico**: due giocatori sullo stesso dispositivo.
- **Collezione e bustine**: si parte con le carte comuni e vincendo se ne ottengono di rare, epiche e leggendarie.
- **Editor dei mazzi** con curva di mana e costruzione automatica.
- I progressi vengono salvati nel browser (localStorage).

## 🕹️ Comandi

- Clicca una carta in mano, poi una casella libera (per le creature) o un bersaglio (per gli incantesimi).
- Clicca una tua creatura pronta (bordo verde), poi un bersaglio rosso per attaccare, oppure una casella verde per spostarla.
- **Esc** o il tasto destro annullano, **E** termina il turno.

## 🗂️ Struttura

```
index.html        pagina unica con tutte le schermate
css/style.css     grafica
js/cards.js       database di carte, classi, fazioni e parole chiave
js/engine.js      regole del gioco (non usa il DOM)
js/ai.js          intelligenza artificiale
js/save.js        salvataggi, collezione, mazzi, bustine e campagna
js/render.js      disegno di carte e unità
js/battle.js      schermata di battaglia
js/app.js         menu, campagna, editor dei mazzi e regole
tests/sim.js      simulazione IA contro IA per controllare il bilanciamento
```

### Aggiungere una carta

In `js/cards.js` basta una riga:

```js
C('fi_mia_carta', 'Nome', 'fiamma', 3, 3, 3, 'rare', '🦊', ['rapido'],
  { onPlay: [{ t: 'dmg', to: 'randomEnemy', n: 2 }], text: 'Entrata: infligge 2 danni a un nemico casuale.' });
```

Effetti disponibili: `dmg`, `heal`, `buff`, `destroy`, `freeze`, `shield`, `ready`, `draw`, `mana`, `summon`.
Momenti in cui si attivano: `onPlay` (Entrata), `onDeath` (Ultimo respiro) e `onTurnStart` (Inizio turno).

### Test di bilanciamento

```bash
node tests/sim.js 200                    # 200 partite IA contro IA
D0=hard D1=normal node tests/sim.js 200  # confronto tra difficoltà
```

## 📜 Licenza

Progetto personale. Carte, nomi e testi sono originali; le illustrazioni sono emoji di sistema.
