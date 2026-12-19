'use strict';
/* ==========================================================
   RYSE OF LEGENDS — salvataggi, collezione, mazzi, campagna
   ========================================================== */

const DECK_SIZE = 30;

const CAMPAIGN = [
  { name: 'Il Bosco Sussurrante',     enemy: 'Druido Selvaggio',     portrait: '🧌', cls: 'ranger',    factions: ['bosco'],             diff: 'easy',   hpBonus: -10, maxRarity: 'common',    story: 'Un druido impazzito ha risvegliato le bestie del bosco. Fermalo prima che raggiunga il villaggio.' },
  { name: 'Le Cripte Dimenticate',    enemy: 'Negromante Vyrn',      portrait: '🧛', cls: 'mago',      factions: ['abisso'],            diff: 'easy',   hpBonus: -5,  maxRarity: 'common',    story: 'Sotto la vecchia abbazia, i morti tornano a camminare.' },
  { name: 'Le Fucine Ardenti',        enemy: 'Signore della Brace',  portrait: '👺', cls: 'guerriero', factions: ['fiamma'],            diff: 'normal', hpBonus: 0,   maxRarity: 'rare',      story: 'Le fucine della montagna sputano fuoco e demoni.' },
  { name: 'I Picchi Gelati',          enemy: 'Sciamana Ylva',        portrait: '🧝‍♀️', cls: 'mago',   factions: ['gelo'],              diff: 'normal', hpBonus: 0,   maxRarity: 'rare',      story: 'Una tormenta eterna avvolge il passo. Qualcuno la controlla.' },
  { name: 'La Cittadella delle Nuvole',enemy: 'Alto Inquisitore',    portrait: '🤴', cls: 'chierico',  factions: ['cielo'],             diff: 'normal', hpBonus: 2,   maxRarity: 'rare',      story: 'I custodi celesti ti considerano un eretico. Dimostra il tuo valore.' },
  { name: 'Il Confine Infernale',     enemy: 'Generale Demoniaco',   portrait: '👹', cls: 'guerriero', factions: ['fiamma', 'abisso'],  diff: 'hard',   hpBonus: 2,   maxRarity: 'epic',      story: 'Fuoco e morte marciano insieme verso il regno.' },
  { name: 'La Tundra Eterna',         enemy: 'Re del Gelo',          portrait: '🥶', cls: 'guerriero', factions: ['gelo', 'neutrale'],  diff: 'hard',   hpBonus: 4,   maxRarity: 'epic',      story: 'Il Re del Gelo vuole congelare il mondo intero.' },
  { name: 'Il Santuario Caduto',      enemy: 'Serafino Corrotto',    portrait: '😈', cls: 'chierico',  factions: ['cielo', 'abisso'],   diff: 'hard',   hpBonus: 6,   maxRarity: 'epic',      story: 'Un angelo è caduto nell\'oscurità e ha portato con sé i suoi fedeli.' },
  { name: 'Il Cuore della Foresta',   enemy: 'Antico Custode',       portrait: '🌳', cls: 'ranger',    factions: ['bosco', 'gelo'],     diff: 'hard',   hpBonus: 8,   maxRarity: 'legendary', story: 'Il guardiano più antico del mondo mette alla prova chi cerca il Trono.' },
  { name: 'Il Trono dei Miti',        enemy: 'Il Sovrano dei Miti',  portrait: '🐲', cls: 'mago',      factions: null,                  diff: 'hard',   hpBonus: 10,  maxRarity: 'legendary', story: 'La battaglia finale. Chi siede sul Trono dei Miti comanda tutte le leggende.' },
];

const Save = (() => {
  const KEY = 'ryse_of_legends_save_v1';
  let mem = null;

  function starter() {
    const collection = {};
    COLLECTIBLE.forEach(c => { if (c.rarity === 'common') collection[c.id] = 2; });
    return { collection, decks: {}, selectedClass: 'guerriero', campaign: 0, wins: 0, losses: 0, seenRules: false };
  }

  function load() {
    if (mem) return mem;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) mem = Object.assign(starter(), JSON.parse(raw));
    } catch (e) { /* storage non disponibile */ }
    if (!mem) mem = starter();
    return mem;
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignora */ }
  }

  function reset() { mem = starter(); persist(); }

  function owned(id) { return load().collection[id] || 0; }

  function maxCopies(c) { return RARITIES[c.rarity].max; }

  function cardAllowedFor(c, cls) {
    if (!c.collectible) return false;
    if (c.type === 'spell') return c.cls === null || c.cls === cls;
    return true;
  }

  /* costruzione automatica del mazzo con le carte disponibili */
  function autoBuild(cls, available, factions, preferRare) {
    const pool = COLLECTIBLE.filter(c => cardAllowedFor(c, cls) && (available[c.id] || 0) > 0 &&
      (!factions || c.type === 'spell' || factions.indexOf(c.faction) !== -1 || c.faction === 'neutrale'));
    const rv = { common: 0, rare: 1, epic: 2, legendary: 3 };
    const power = c => {
      let p = (preferRare ? rv[c.rarity] * 1.2 : rv[c.rarity] * 0.6) + Math.random() * 1.5;
      if (c.type === 'creature') p += (c.atk + c.hp) / (c.cost + 1.5) * 0.8 + c.kw.length * 0.3 + (c.onPlay ? 0.4 : 0);
      else p += c.cls ? 2.0 : 0.6;
      return p;
    };
    const curve = { 1: 4, 2: 6, 3: 6, 4: 5, 5: 4, 6: 2, 7: 3 };
    const deck = [], count = {};
    const addCard = c => {
      const lim = Math.min(maxCopies(c), available[c.id] || 0);
      if ((count[c.id] || 0) >= lim) return false;
      deck.push(c.id); count[c.id] = (count[c.id] || 0) + 1; return true;
    };
    let spells = 0;
    const spellCap = 9;
    const sorted = pool.slice().sort((a, b) => power(b) - power(a));
    for (const bucket of Object.keys(curve)) {
      const b = +bucket;
      const inB = sorted.filter(c => (b === 7 ? c.cost >= 7 : c.cost === b));
      let need = curve[bucket];
      for (const c of inB) {
        while (need > 0 && (c.type !== 'spell' || spells < spellCap) && addCard(c)) { need--; if (c.type === 'spell') spells++; }
        if (need <= 0) break;
      }
    }
    // riempi fino a 30
    for (const c of sorted) {
      if (deck.length >= DECK_SIZE) break;
      if (c.cost === 0) continue;
      while (deck.length < DECK_SIZE && addCard(c)) { /* */ }
    }
    return deck.slice(0, DECK_SIZE);
  }

  function getDeck(cls) {
    const s = load();
    let d = s.decks[cls];
    if (!d || !validDeck(d, cls).ok) {
      d = autoBuild(cls, s.collection);
      s.decks[cls] = d; persist();
    }
    return d.slice();
  }

  function setDeck(cls, deck) { load().decks[cls] = deck.slice(); persist(); }

  function validDeck(deck, cls) {
    const s = load(), count = {};
    for (const id of deck) {
      const c = getCard(id);
      if (!c || !cardAllowedFor(c, cls)) return { ok: false, msg: 'Carta non valida per questa classe.' };
      count[id] = (count[id] || 0) + 1;
      if (count[id] > maxCopies(c)) return { ok: false, msg: `Troppe copie di ${c.name}.` };
      if (count[id] > (s.collection[id] || 0)) return { ok: false, msg: `Non possiedi abbastanza copie di ${c.name}.` };
    }
    if (deck.length !== DECK_SIZE) return { ok: false, msg: `Il mazzo deve avere ${DECK_SIZE} carte (ora ${deck.length}).` };
    return { ok: true };
  }

  /* mazzo dell'avversario (accesso a tutte le carte fino a una rarità) */
  function enemyDeck(cls, factions, maxRarity) {
    const lim = RARITY_ORDER.indexOf(maxRarity);
    const avail = {};
    COLLECTIBLE.forEach(c => { if (RARITY_ORDER.indexOf(c.rarity) <= lim) avail[c.id] = maxCopies(c); });
    return autoBuild(cls, avail, factions, true);
  }

  /* bustina di carte */
  function openPack(n, guaranteed) {
    const s = load(), got = [];
    for (let i = 0; i < n; i++) {
      let rar;
      if (guaranteed && i === 0) rar = guaranteed;
      else {
        const r = Math.random() * 100;
        rar = r < 55 ? 'common' : r < 85 ? 'rare' : r < 97 ? 'epic' : 'legendary';
      }
      let idx = RARITY_ORDER.indexOf(rar), card = null;
      // preferisci carte non ancora al massimo; se una rarità è completa sali di livello
      for (let tries = 0; tries < 4 && !card; tries++) {
        const r2 = RARITY_ORDER[Math.min(3, idx + tries)];
        const cand = COLLECTIBLE.filter(c => c.rarity === r2 && (s.collection[c.id] || 0) < maxCopies(c));
        if (cand.length) card = cand[Math.floor(Math.random() * cand.length)];
      }
      if (!card) { const all = COLLECTIBLE.filter(c => c.rarity === rar); card = all[Math.floor(Math.random() * all.length)]; }
      const before = s.collection[card.id] || 0;
      if (before < maxCopies(card)) s.collection[card.id] = before + 1;
      got.push({ id: card.id, isNew: before === 0, duplicate: before >= maxCopies(card) });
    }
    persist();
    return got;
  }

  return { load, persist, reset, owned, maxCopies, cardAllowedFor, autoBuild, getDeck, setDeck, validDeck, enemyDeck, openPack };
})();
