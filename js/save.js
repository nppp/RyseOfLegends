'use strict';
/* ==========================================================
   RYSE OF LEGENDS — salvataggi, inventario, mazzo, economia,
   campagna e allenamento
   ========================================================== */

const DECK_MIN = 10, DECK_CAP = 25;
/* il mazzo cresce con la campagna: 10 carte all'inizio, +1 per ogni sfida superata, fino a 25 */
function deckMaxFor(save) { const cleared = Object.values(save.campaign || {}).reduce((a, b) => a + b, 0); return Math.min(DECK_CAP, DECK_MIN + cleared); }

/* ---------------- CAMPAGNA ---------------- */
/* coordinate x,y in percentuale sulla mappa 1000×640 */
const MAPS = [
  {
    id: 'm0', name: 'Le Terre di Brumafonda', subtitle: 'Mappa I', rows: 2,
    story: 'Le nebbie di Brumafonda nascondono predoni, morti inquieti e draghi. In fondo alla valle, nella Fortezza di Ossa, ti aspetta Lord Mor\'ghul.',
    stages: [
      { name: 'Il Sentiero dei Rovi',  enemy: 'Predoni Goblin',      hero: 'goblin',   level: 1, factions: ['goblin'],             size: 10, maxR: 'common', lv: [1, 0, 0], reward: { id: 'hu_cavaliere', lvl: 1 }, x: 118, y: 515, icon: '🌾' },
      { name: 'Il Ponte Spezzato',     enemy: 'Banditi del Guado',   hero: 'umani',    level: 1, factions: ['umani'],              size: 11, maxR: 'common', lv: [1, 0, 0], reward: { id: 'go_lupo', lvl: 1 }, x: 280, y: 461, icon: '🌉' },
      { name: 'Il Cimitero Antico',    enemy: 'Il Becchino',         hero: 'nonmorti', level: 2, factions: ['nonmorti'],           size: 12, maxR: 'normal', lv: [1, 0, 0], reward: { id: 'un_negromante', lvl: 1 }, x: 150, y: 307, icon: '🪦' },
      { name: 'Il Bosco Sussurrante',  enemy: 'Druida Selvaggia',    hero: 'elfi',     level: 2, factions: ['elfi'],               size: 13, maxR: 'normal', lv: [.85, .15, 0], reward: { id: 'el_cervo', lvl: 1 }, x: 290, y: 200, icon: '🌲' },
      { name: 'Le Rovine del Tempio',  enemy: 'Inquisitrice Caduta', hero: 'angeli',   level: 3, factions: ['angeli'],             size: 14, maxR: 'normal', lv: [.8, .2, 0], reward: { id: 'an_guardiano', lvl: 1 }, x: 425, y: 332, icon: '🏛️' },
      { name: 'La Palude Nera',        enemy: 'Strega della Palude', hero: 'nonmorti', level: 3, factions: ['nonmorti', 'goblin'], size: 15, maxR: 'rare',   lv: [.75, .25, 0], reward: { id: 'un_cavaliere', lvl: 1 }, x: 600, y: 431, icon: '🐸' },
      { name: 'Il Passo dei Venti',    enemy: 'Domatore di Viverne', hero: 'draghi',   level: 4, factions: ['draghi'],             size: 16, maxR: 'rare',   lv: [.7, .3, 0], reward: { id: 'dr_viverna', lvl: 2 }, x: 800, y: 454, icon: '🏔️' },
      { name: 'La Torre dell\'Eremita',enemy: 'Arcimago Teodor',     hero: 'elfi',     level: 5, factions: ['elfi', 'angeli'],     size: 17, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'el_aquila', lvl: 1 }, x: 810, y: 277, icon: '🗼' },
      { name: 'La Caverna Fumante',    enemy: 'Madre delle Viverne', hero: 'draghi',   level: 5, factions: ['draghi', 'goblin'],   size: 18, maxR: 'rare',   lv: [.5, .4, .1], reward: { id: 'dr_rosso', lvl: 1 }, x: 640, y: 189, icon: '🌋' },
      { name: 'La Fortezza di Ossa',   enemy: 'Lord Mor\'ghul',      hero: 'nonmorti', level: 6, factions: ['nonmorti'],           size: 20, maxR: 'unique', lv: [.35, .5, .15], reward: { id: 'un_conte', lvl: 1 }, x: 825, y: 115, icon: '🏰', boss: true, hpBonus: 6 },
    ],
  },
  {
    id: 'm1', name: 'Le Isole Cineree', subtitle: 'Mappa II', rows: 4,
    story: 'Un arcipelago di cenere e lava, dove i goblin forgiano armi per i draghi. Sul vulcano più alto, nella Fortezza Nera, regna Ignivar il Tiranno. Qui si combatte su 4 righe.',
    stages: [
      { name: 'L\'Approdo di Cenere',   enemy: 'Contrabbandieri',      hero: 'goblin',   level: 2, factions: ['goblin'],             size: 14, maxR: 'normal', lv: [.8, .2, 0], reward: { id: 'dr_drake', lvl: 1 }, x: 90, y: 538, icon: '⚓' },
      { name: 'Il Ponte di Corda',      enemy: 'Coboldi del Ponte',    hero: 'draghi',   level: 2, factions: ['draghi'],             size: 14, maxR: 'normal', lv: [.8, .2, 0], reward: { id: 'sp_gelo', lvl: 1 }, x: 260, y: 442, icon: '🌉' },
      { name: 'La Foresta Bruciata',    enemy: 'Spiriti delle Ceneri', hero: 'nonmorti', level: 3, factions: ['nonmorti'],           size: 15, maxR: 'normal', lv: [.7, .3, 0], reward: { id: 'go_orco', lvl: 1 }, x: 140, y: 256, icon: '🔥' },
      { name: 'Il Cratere Fumante',     enemy: 'Sciamani del Fuoco',   hero: 'goblin',   level: 3, factions: ['goblin', 'draghi'],   size: 15, maxR: 'rare',   lv: [.7, .3, 0], reward: { id: 'dr_viverna', lvl: 1 }, x: 300, y: 186, icon: '🌋' },
      { name: 'Il Villaggio dei Fabbri',enemy: 'Mastro Forgiaferro',   hero: 'umani',    level: 3, factions: ['umani', 'goblin'],    size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'sp_cacciatore', lvl: 1 }, x: 420, y: 346, icon: '⚒️' },
      { name: 'Il Fiume di Lava',       enemy: 'Salamandre Giganti',   hero: 'draghi',   level: 4, factions: ['draghi'],             size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'dr_guardiano', lvl: 2 }, x: 510, y: 416, icon: '🌊' },
      { name: 'La Grotta di Ossidiana', enemy: 'Il Re dei Troll',      hero: 'goblin',   level: 4, factions: ['goblin', 'nonmorti'], size: 17, maxR: 'rare',   lv: [.55, .35, .1], reward: { id: 'go_troll', lvl: 1 }, x: 700, y: 454, icon: '💎' },
      { name: 'L\'Isola dei Draghi',    enemy: 'La Nidiata Rossa',     hero: 'draghi',   level: 4, factions: ['draghi'],             size: 18, maxR: 'rare',   lv: [.5, .4, .1], reward: { id: 'dr_fenice', lvl: 1 }, x: 850, y: 346, icon: '🥚' },
      { name: 'Il Picco del Fuoco',     enemy: 'Il Guardiano del Picco', hero: 'draghi', level: 5, factions: ['draghi', 'goblin'],   size: 19, maxR: 'unique', lv: [.45, .4, .15], reward: { id: 'sp_palla', lvl: 1 }, x: 640, y: 147, icon: '🔥' },
      { name: 'La Fortezza Nera',       enemy: 'Ignivar il Tiranno',   hero: 'draghi',   level: 6, factions: ['draghi'],             size: 20, maxR: 'unique', lv: [.35, .45, .2], reward: { id: 'dr_antico', lvl: 1 }, x: 830, y: 109, icon: '🏰', boss: true, hpBonus: 8 },
    ],
  },
  {
    id: 'm2', name: 'Il Deserto di Vetro', subtitle: 'Mappa III', rows: 4,
    story: 'Dune dorate e foreste di cristallo, sotto un sole che non perdona. Nel Palazzo di Vetro, sul pianoro più alto, la Regina di Vetro comanda un esercito di luce.',
    stages: [
      { name: 'La Carovana Perduta',    enemy: 'Predoni delle Dune',   hero: 'goblin',   level: 3, factions: ['goblin', 'umani'],    size: 15, maxR: 'normal', lv: [.7, .3, 0], reward: { id: 'an_valchiria', lvl: 1 }, x: 100, y: 544, icon: '🐪' },
      { name: 'L\'Oasi delle Palme',     enemy: 'Le Guardie dell\'Oasi', hero: 'elfi',    level: 3, factions: ['elfi'],               size: 15, maxR: 'rare',   lv: [.7, .3, 0], reward: { id: 'sp_scudi', lvl: 1 }, x: 160, y: 384, icon: '🌴' },
      { name: 'Le Dune Cantanti',       enemy: 'Gli Spiriti del Vento', hero: 'angeli',  level: 4, factions: ['angeli'],             size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'el_pantera', lvl: 1 }, x: 200, y: 205, icon: '🏜️' },
      { name: 'Le Rovine Sepolte',      enemy: 'Il Faraone Senza Nome', hero: 'nonmorti', level: 4, factions: ['nonmorti'],          size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'an_inquisitore', lvl: 1 }, x: 380, y: 294, icon: '🏛️' },
      { name: 'Il Canyon Rosso',        enemy: 'I Razziatori del Canyon', hero: 'goblin', level: 5, factions: ['goblin', 'draghi'],  size: 17, maxR: 'rare',   lv: [.55, .35, .1], reward: { id: 'hu_paladino', lvl: 1 }, x: 500, y: 371, icon: '🪨' },
      { name: 'Il Lago di Sale',        enemy: 'I Cavalieri Bianchi',  hero: 'umani',    level: 5, factions: ['umani', 'angeli'],    size: 17, maxR: 'rare',   lv: [.55, .35, .1], reward: { id: 'el_ent', lvl: 1 }, x: 610, y: 301, icon: '🧂' },
      { name: 'Il Tempio del Sole',     enemy: 'Il Sommo Sacerdote',   hero: 'angeli',   level: 5, factions: ['angeli'],             size: 18, maxR: 'unique', lv: [.5, .4, .1], reward: { id: 'an_arcangelo', lvl: 1 }, x: 770, y: 486, icon: '☀️' },
      { name: 'La Foresta di Cristallo',enemy: 'La Custode dei Cristalli', hero: 'elfi', level: 6, factions: ['elfi', 'angeli'],     size: 19, maxR: 'unique', lv: [.45, .4, .15], reward: { id: 'sp_pioggia', lvl: 1 }, x: 880, y: 333, icon: '💠' },
      { name: 'La Tempesta di Sabbia',  enemy: 'Il Signore delle Tempeste', hero: 'draghi', level: 6, factions: ['draghi', 'angeli'], size: 20, maxR: 'unique', lv: [.4, .45, .15], reward: { id: 'an_leone', lvl: 2 }, x: 590, y: 154, icon: '🌪️' },
      { name: 'Il Palazzo di Vetro',    enemy: 'La Regina di Vetro',   hero: 'angeli',   level: 7, factions: ['angeli', 'elfi'],     size: 22, maxR: 'unique', lv: [.3, .45, .25], reward: { id: 'an_serafino', lvl: 1 }, x: 870, y: 115, icon: '🏰', boss: true, hpBonus: 10 },
    ],
  },
];
/* posizioni (griglia 1000×640) dei 10 luoghi dipinti nelle mappe già pronte delle prossime campagne */
const FUTURE_MAP_STOPS = {
  m1: [[90, 538], [260, 442], [140, 256], [300, 186], [420, 346], [510, 416], [700, 454], [850, 346], [640, 147], [830, 109]],
  m2: [[100, 544], [160, 384], [200, 205], [380, 294], [500, 371], [610, 301], [770, 486], [880, 333], [590, 154], [870, 115]],
};
const FUTURE_MAPS = ['Le Cime Celesti', 'La Foresta di Spine', 'Le Paludi Eterne', 'Il Regno Sommerso', 'Le Lande di Brace', 'La Città degli Angeli', 'Il Trono dei Miti'];

function stageRewardCoins(i, first, m) { const base = Math.round((i === 9 ? 300 : 50 + 12 * i) * (1 + 0.4 * (m || 0))); return first ? base : Math.round(base * 0.3); }
function stageRewardXp(i, first, m) { const base = Math.round((i === 9 ? 200 : 40 + 8 * i) * (1 + 0.5 * (m || 0))); return first ? base : 20 + 10 * (m || 0); }

/* ---------------- ALLENAMENTO ---------------- */
const TRAINING = [
  { id: 'recluta',  name: 'Duello da Recluta',  icon: '🪵', diff: 'easy',   coins: 15, xp: 30, lvOff: -1, sizeOff: -2, maxR: 'normal', lv: [1, 0, 0],      desc: 'Avversari deboli, per provare il mazzo.' },
  { id: 'veterano', name: 'Duello da Veterano', icon: '⚔️', diff: 'normal', coins: 25, xp: 45, lvOff: 0,  sizeOff: 0, maxR: 'rare',   lv: [.75, .25, 0],  desc: 'Avversari del tuo livello.' },
  { id: 'campione', name: 'Duello da Campione', icon: '🏆', diff: 'hard',   coins: 40, xp: 70, lvOff: 1,  sizeOff: 2, maxR: 'unique', lv: [.5, .4, .1],   desc: 'Avversari forti e furbi. Grande esperienza.' },
];
const TRAINING_BONUS_EVERY = 5;

/* ---------------- NEGOZIO ---------------- */
const PACKS = [
  { id: 'esploratore', name: 'Sacca dell\'Esploratore', icon: '🎒', price: 120, n: 4, desc: '4 creature di qualsiasi fazione.' },
  { id: 'fazione',     name: 'Bustina di Fazione',      icon: '📜', price: 170, n: 4, faction: true, desc: '4 creature della fazione che scegli.' },
  { id: 'campione',    name: 'Scrigno del Campione',    icon: '🧰', price: 420, n: 5, guarantee: 'rare', desc: '5 creature, almeno una Rara o migliore.' },
  { id: 'speciale',    name: 'Scrigno Speciale',        icon: '🌙', price: 900, n: 2, special: true, desc: '2 creature speciali, con la cornice nero-oro.' },
];

const Save = (() => {
  const KEY = 'ryse_of_legends_save_v2';
  let mem = null;

  function blank() {
    return { v: 3, hero: null, xp: 0, heroXp: {}, coins: 150, inv: {}, deck: [], campaign: { m0: 0 }, training: { wins: 0, played: 0 }, stats: { wins: 0, losses: 0 }, seenRules: false };
  }
  function load() {
    if (mem) return mem;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        mem = Object.assign(blank(), d, { v: d.v || 2 });
        // prima l'esperienza era unica: ora va all'eroe con cui si giocava
        if (!d.heroXp) { mem.heroXp = {}; if (d.hero) mem.heroXp[d.hero] = d.xp || 0; }
      }
    } catch (e) { /* */ }
    if (!mem) mem = blank();
    if (mem.v !== 3) migrate();
    if (mem.hero && !mem.gotSpells) {   // regalo: i primi due incantesimi per chi aveva già una partita
      mem.gotSpells = true; addCard('sp_freccia', 1); addCard('sp_pozione', 1); persist();
    }
    return mem;
  }
  /* versione 3: nuove 60 creature. Si tengono eroe, livello, monete e progressi;
     la collezione riparte dal mazzo iniziale della razza e le carte vecchie diventano monete */
  function migrate() {
    const old = mem;
    let refund = 0;
    Object.keys(old.inv || {}).forEach(k => { const { id, lvl } = parse(k); if (!getCard(id)) refund += 6 * [0, 1, 3, 9][lvl || 1] * old.inv[k]; });
    old.inv = {}; old.deck = []; old.v = 3;
    if (old.hero) {
      mem = old;
      starterCollection(old.hero);
      old.coins += Math.min(1500, refund) + 200;
      old.deck = autoDeck();
      old.migrated = true;
    }
    persist();
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* */ } }
  function reset() { mem = blank(); persist(); }

  const key = (id, lvl) => id + '@' + lvl;
  const parse = k => { const [id, l] = k.split('@'); return { id, lvl: +l }; };

  /* ---- livello eroe ---- */
  /* ogni eroe ha la sua esperienza: sale di livello solo l'eroe con cui giochi */
  function heroXp(fac) { const s = load(); return (s.heroXp && s.heroXp[fac || s.hero]) || 0; }
  function heroLevel(fac) { return levelInfo(heroXp(fac)).level; }
  function levelInfo(xp) {
    if (xp == null) xp = heroXp();
    let level = 1, rest = xp;
    while (level < HERO_MAX_LEVEL && rest >= xpForLevel(level)) { rest -= xpForLevel(level); level++; }
    return { level, into: rest, need: level < HERO_MAX_LEVEL ? xpForLevel(level) : 0, max: level >= HERO_MAX_LEVEL };
  }

  /* ---- inventario ---- */
  function owned(id, lvl) { return load().inv[key(id, lvl)] || 0; }
  function inDeck(id, lvl) { return load().deck.filter(x => x.id === id && x.lvl === lvl).length; }
  function available(id, lvl) { return owned(id, lvl) - inDeck(id, lvl); }
  function totalOwned(id) { return owned(id, 1) + owned(id, 2) + owned(id, 3); }
  function addCard(id, lvl, n) { const s = load(), k = key(id, lvl); s.inv[k] = (s.inv[k] || 0) + (n || 1); }
  function removeCard(id, lvl, n) { const s = load(), k = key(id, lvl); s.inv[k] = Math.max(0, (s.inv[k] || 0) - (n || 1)); if (!s.inv[k]) delete s.inv[k]; }
  function inventoryList() {
    return Object.keys(load().inv).map(k => Object.assign(parse(k), { n: load().inv[k] })).filter(x => x.n > 0 && getCard(x.id));
  }
  function distinctOwned() { return COLLECTIBLE.filter(c => totalOwned(c.id) > 0).length; }

  /* ---- mazzo ---- */
  function cardPower(id, lvl) {
    const c = getCard(id), s = cardStats(id, lvl);
    if (c.type === 'spell') return 1.1 + lvl * 0.4 + RARITY_ORDER.indexOf(c.rarity) * 0.35 + Math.random() * 0.3;
    return (s.atk + s.hp * 0.9 + s.kw.length * 1.2 + (s.play || s.death ? 1.5 : 0)) / (c.cost + 1.2) + lvl * 0.4 + RARITY_ORDER.indexOf(c.rarity) * 0.3 + Math.random() * 0.3;
  }
  /* costruisce un mazzo da un insieme {chiave: copie} */
  function buildDeckFrom(pool, size, preferFaction) {
    const items = [];
    Object.keys(pool).forEach(k => { const p = parse(k); for (let i = 0; i < pool[k]; i++) items.push(p); });
    const scored = items.map(x => ({ x, s: cardPower(x.id, x.lvl) + (preferFaction && getCard(x.id).faction === preferFaction ? 0.6 : 0) }))
      .sort((a, b) => b.s - a.s);
    const curveCap = { 1: 0.2, 2: 0.3, 3: 0.3, 4: 0.25, 5: 0.18, 6: 0.12, 7: 0.1, 8: 0.08, 9: 0.06 };
    const deck = [], uniq = {}, perCost = {};
    for (const { x } of scored) {
      if (deck.length >= size) break;
      const c = getCard(x.id);
      if ((c.rarity === 'unique' || c.special) && uniq[x.id]) continue;
      if (x.lvl === 3 && deck.some(d => d.id === x.id && d.lvl === 3)) continue;   // al massimo una copia ★★★ per carta
      const cap = Math.max(1, Math.ceil((curveCap[Math.min(9, c.cost)] || 0.1) * size));
      if ((perCost[c.cost] || 0) >= cap) continue;
      deck.push({ id: x.id, lvl: x.lvl }); uniq[x.id] = 1; perCost[c.cost] = (perCost[c.cost] || 0) + 1;
    }
    for (const { x } of scored) {   // riempi se la curva ha lasciato buchi
      if (deck.length >= size) break;
      const c = getCard(x.id);
      if ((c.rarity === 'unique' || c.special) && uniq[x.id]) continue;
      if (x.lvl === 3 && deck.some(d => d.id === x.id && d.lvl === 3)) continue;
      const used = deck.filter(d => d.id === x.id && d.lvl === x.lvl).length;
      if (used >= pool[key(x.id, x.lvl)]) continue;
      deck.push({ id: x.id, lvl: x.lvl }); uniq[x.id] = 1;
    }
    return deck.sort((a, b) => getCard(a.id).cost - getCard(b.id).cost);
  }
  function deckMax() { return deckMaxFor(load()); }
  function autoDeck(size) {
    const s = load();
    return buildDeckFrom(Object.assign({}, s.inv), Math.min(size || deckMax(), deckMax(), Object.values(s.inv).reduce((a, b) => a + b, 0)), s.hero);
  }
  function validDeck(deck) {
    const count = {}, uniq = {};
    for (const x of deck) {
      const c = getCard(x.id);
      if (!c || !(c.collectible || c.special)) return { ok: false, msg: 'Carta non valida.' };
      const k = key(x.id, x.lvl);
      count[k] = (count[k] || 0) + 1;
      if (count[k] > owned(x.id, x.lvl)) return { ok: false, msg: `Non possiedi abbastanza copie di ${c.name} ${'★'.repeat(x.lvl)}.` };
      if (c.rarity === 'unique' || c.special) { if (uniq[x.id]) return { ok: false, msg: `${c.name} è ${c.special ? 'Speciale' : 'Unica'}: una sola copia per mazzo.` }; uniq[x.id] = 1; }
      if (x.lvl === 3 && count[k] > 1) return { ok: false, msg: `Al massimo una copia ★★★ di ${c.name} per mazzo.` };
    }
    const mx = deckMax();
    if (deck.length < DECK_MIN || deck.length > mx) return { ok: false, msg: mx === DECK_MIN ? `Per ora il mazzo deve avere esattamente ${DECK_MIN} carte (ora ${deck.length}). Ogni sfida della campagna superata ne aggiunge una.` : `Il mazzo deve avere da ${DECK_MIN} a ${mx} carte (ora ${deck.length}).` };
    return { ok: true };
  }
  function setDeck(deck) { load().deck = deck.map(x => ({ id: x.id, lvl: x.lvl })); persist(); }
  function getDeck() {
    const s = load();
    if (!validDeck(s.deck).ok) { s.deck = autoDeck(); persist(); }
    return s.deck.slice();
  }

  /* ---- nuova partita ---- */
  function newGame(hero) {
    const s = blank();
    mem = s;
    s.hero = hero;
    starterCollection(hero);
    s.deck = autoDeck();
    persist();
    return s;
  }
  function starterCollection(hero) {
    const commons = COLLECTIBLE.filter(c => c.faction === hero && c.rarity === 'common').sort((a, b) => a.cost - b.cost);
    commons.forEach(c => addCard(c.id, 1, 3));
    const others = COLLECTIBLE.filter(c => c.faction !== hero && c.rarity === 'common');
    for (let i = 0; i < 4; i++) addCard(others[Math.floor(Math.random() * others.length)].id, 1);
    const normals = COLLECTIBLE.filter(c => c.faction === hero && c.rarity === 'normal');
    addCard(normals[Math.floor(Math.random() * normals.length)].id, 1);
    addCard('sp_freccia', 1); addCard('sp_pozione', 1);
    load().gotSpells = true;
  }

  /* ---- barchetta: combina, vendi, compra ---- */
  function canCombine(id, lvl) { return lvl < 3 && owned(id, lvl) >= 3; }
  /* se il mazzo usa più copie di quante ne possiedi, sostituisce con la versione evoluta o le toglie */
  function repairDeck() {
    const s = load(), used = {}, out = [];
    for (const x of s.deck) {
      const k = key(x.id, x.lvl);
      used[k] = (used[k] || 0) + 1;
      if (used[k] <= owned(x.id, x.lvl)) { out.push(x); continue; }
      let placed = false;
      for (let l = 3; l > x.lvl && !placed; l--) {
        const k2 = key(x.id, l), u2 = out.filter(y => y.id === x.id && y.lvl === l).length;
        if (l === 3 && u2 >= 1) continue;   // una sola ★★★ per carta
        if (u2 < owned(x.id, l)) { out.push({ id: x.id, lvl: l }); placed = true; }
      }
    }
    s.deck = out;
  }
  function combine(id, lvl) {
    if (!canCombine(id, lvl)) return false;
    removeCard(id, lvl, 3); addCard(id, lvl + 1, 1); repairDeck(); persist(); return true;
  }
  function sellValue(id, lvl) { return Math.round(RARITIES[getCard(id).rarity].sell * LEVEL_VALUE[lvl]); }
  function sell(id, lvl) {
    if (available(id, lvl) < 1) return false;
    removeCard(id, lvl, 1); load().coins += sellValue(id, lvl); persist(); return true;
  }
  function cardPrice(id) { return RARITIES[getCard(id).rarity].price; }
  function buyCard(id) {
    const s = load(), p = cardPrice(id);
    if (s.coins < p) return false;
    s.coins -= p; addCard(id, 1, 1); persist(); return true;
  }
  function rollRarity(min) {
    const opts = RARITY_ORDER.slice(RARITY_ORDER.indexOf(min || 'common'));
    const tot = opts.reduce((a, r) => a + RARITIES[r].weight, 0);
    let x = Math.random() * tot;
    for (const r of opts) { x -= RARITIES[r].weight; if (x <= 0) return r; }
    return opts[opts.length - 1];
  }
  function randomCard(rarity, faction) {
    const pool = COLLECTIBLE.filter(c => c.rarity === rarity && (!faction || c.faction === faction));
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function openPack(packId, faction) {
    const s = load(), P = PACKS.find(p => p.id === packId);
    if (!P || s.coins < P.price) return null;
    s.coins -= P.price;
    const got = [];
    for (let i = 0; i < P.n; i++) {
      const c = P.special ? SPECIALS[Math.floor(Math.random() * SPECIALS.length)]
        : randomCard((P.guarantee && i === 0) ? rollRarity(P.guarantee) : rollRarity(), P.faction ? faction : null);
      got.push({ id: c.id, lvl: 1, isNew: totalOwned(c.id) === 0 });
      addCard(c.id, 1, 1);
    }
    persist();
    return got;
  }

  /* ---- ricompense ---- */
  function addXp(n) {
    const s = load(), before = levelInfo().level;
    s.heroXp = s.heroXp || {};
    s.heroXp[s.hero] = (s.heroXp[s.hero] || 0) + n;
    const after = levelInfo().level;
    return after > before ? after : null;
  }
  function campaignResult(mapIdx, stageIdx, won) {
    const s = load(), m = MAPS[mapIdx], prog = s.campaign[m.id] || 0;
    const first = won && stageIdx === prog;
    const out = { won, coins: 0, xp: 0, card: null, levelUp: null, first };
    if (won) {
      out.coins = stageRewardCoins(stageIdx, first, mapIdx);
      out.xp = stageRewardXp(stageIdx, first, mapIdx);
      if (first) {
        s.campaign[m.id] = prog + 1;
        const r = m.stages[stageIdx].reward;
        addCard(r.id, r.lvl, 1);
        out.card = { id: r.id, lvl: r.lvl, isNew: true };
      }
      s.stats.wins++;
    } else { out.xp = 10; s.stats.losses++; }
    s.coins += out.coins;
    out.levelUp = addXp(out.xp);
    persist();
    return out;
  }
  function trainingResult(tierIdx, won) {
    const s = load(), T = TRAINING[tierIdx];
    const out = { won, coins: 0, xp: 0, card: null, levelUp: null, bonus: false };
    s.training.played++;
    if (won) {
      out.coins = T.coins; out.xp = T.xp;
      s.training.wins++; s.stats.wins++;
      if (s.training.wins % TRAINING_BONUS_EVERY === 0) {
        const c = randomCard(rollRarity('normal'));
        addCard(c.id, 1, 1);
        out.card = { id: c.id, lvl: 1, isNew: totalOwned(c.id) === 1 };
        out.coins += 50; out.bonus = true;
      }
    } else { out.xp = 10; s.stats.losses++; }
    s.coins += out.coins;
    out.levelUp = addXp(out.xp);
    persist();
    return out;
  }

  /* ---- mazzi avversari ---- */
  function enemyDeck(factions, size, maxR, lvDist, seedKey) {
    const lim = RARITY_ORDER.indexOf(maxR);
    const pool = {};
    // con un seme la stessa sfida ha sempre lo stesso mazzo nemico: la difficoltà non cambia a caso tra un tentativo e l'altro
    let sd = 0; String(seedKey || '').split('').forEach(ch => { sd = (sd * 31 + ch.charCodeAt(0)) % 2147483647; });
    const rand = seedKey ? () => { sd = (sd * 16807 + 11) % 2147483647; return sd / 2147483647; } : Math.random;
    const realRandom = Math.random;
    if (seedKey) Math.random = rand;
    try {
    COLLECTIBLE.forEach(c => {
      if (factions && factions.indexOf(c.faction) === -1 && !(c.faction === 'neutro' && size >= 12)) return;
      if (RARITY_ORDER.indexOf(c.rarity) > lim) return;
      const r = Math.random();
      const lvl = r < lvDist[0] ? 1 : r < lvDist[0] + lvDist[1] ? 2 : 3;
      pool[key(c.id, lvl)] = c.rarity === 'unique' || c.faction === 'neutro' ? 1 : 2;
    });
    const deck = buildDeckFrom(pool, size, factions ? factions[0] : null);
    // anche i nemici usano qualche incantesimo (1 ogni 7 carte, dalla dodicesima in su)
    const nSp = size >= 12 ? Math.floor(size / 7) : 0;
    const spells = Object.keys(pool).map(parse).filter(x => getCard(x.id).type === 'spell' && !deck.some(d => d.id === x.id));
    for (let k = 0; k < nSp && spells.length; k++) {
      const sp = spells.splice(Math.floor(Math.random() * spells.length), 1)[0];
      let worst = -1, wv = 1e9;
      deck.forEach((d, j) => { if (getCard(d.id).type !== 'spell' && getCard(d.id).rarity !== 'unique') { const v = cardPower(d.id, d.lvl); if (v < wv) { wv = v; worst = j; } } });
      if (worst >= 0) deck[worst] = sp;
    }
    return deck;
    } finally { Math.random = realRandom; }
  }

  return {
    load, persist, reset, levelInfo, heroXp, heroLevel, deckMax, owned, inDeck, available, totalOwned, addCard, inventoryList, distinctOwned,
    autoDeck, validDeck, setDeck, getDeck, newGame, canCombine, combine, repairDeck, sellValue, sell, cardPrice, buyCard, openPack,
    campaignResult, trainingResult, enemyDeck, key,
  };
})();
