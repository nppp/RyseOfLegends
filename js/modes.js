'use strict';
/* ==========================================================
   MODALITÀ PARALLELE ALLA CAMPAGNA
   - Arena dei Campioni: 5 sfide al giorno, punti Gloria, gradi e scrigno settimanale
   - Torre Infinita: piani sempre più difficili, la salute dell'eroe non si ricarica
   - Spedizioni: percorso a bivi tra le isole con un mazzo preso a prestito
   Qui ci sono solo dati e salvataggi; le schermate sono in app.js.
   ========================================================== */
const Modes = (() => {
  const pad = n => String(n).padStart(2, '0');
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function weekKey(d) { d = d || new Date(); const days = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)); return Math.floor((days + 3) / 7); }   // settimane da lunedì
  /* numeri casuali ripetibili a partire da una parola */
  function seeded(key) {
    let s = 0; String(key).split('').forEach(ch => { s = (s * 31 + ch.charCodeAt(0)) % 2147483647; });
    if (!s) s = 1;
    return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }
  const pick = (arr, r) => arr[Math.floor((r || Math.random)() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const playerLevel = () => Save.levelInfo().level;
    function giveCard(rarity, lvl) { const c = Save.randomCard(rarity); Save.addCard(c.id, lvl || 1, 1); return { id: c.id, lvl: lvl || 1, isNew: Save.totalOwned(c.id) === 1 }; }

  /* ================= ARENA ================= */
  const GRADES = [
    { id: 'bronzo',   name: 'Bronzo',   icon: '🥉', min: 0,   color: '#cd7f32', off: -1, diff: 'normal', lv: [.75, .22, .03], chest: 150 },
    { id: 'argento',  name: 'Argento',  icon: '🥈', min: 120, color: '#cfd8e3', off: 0,  diff: 'normal', lv: [.6, .32, .08],  chest: 300, reach: { coins: 300 } },
    { id: 'oro',      name: 'Oro',      icon: '🥇', min: 300, color: '#ffcc33', off: 1,  diff: 'hard',   lv: [.45, .4, .15],  chest: 500, reach: { card: 'rare' }, chestCard: 'rare' },
    { id: 'leggenda', name: 'Leggenda', icon: '👑', min: 600, color: '#ff6ad5', off: 2,  diff: 'hard',   lv: [.3, .45, .25],  chest: 800, reach: { card: 'unique' }, chestCard: 'rare' },
  ];
  const ARENA_FIGHTS = 5, GLORY_WIN = 30, GLORY_LOSS = 10;
  const ARENA_NAMES = {
    umani: ['Sir Aldric il Giusto', 'Capitana Mira', 'Il Gladiatore Varro'], elfi: ['Sylwen dell\'Arco', 'Il Ranger Thalor', 'Druida Elowen'],
    nonmorti: ['Il Cavaliere Spettrale', 'Lady Morwen', 'Il Lich Kazrak'], goblin: ['Grishnak lo Svelto', 'Boss Zagga', 'Il Bombarolo Pip'],
    draghi: ['Draka la Fiammeggiante', 'Il Domatore Ruk', 'Vermithrax'], angeli: ['Seraphina', 'Il Giudice Aurion', 'La Paladina Lys'],
  };
  function arenaState() {
    const s = Save.load();
    if (!s.arena) s.arena = { day: null, fights: [], glory: 0, best: 0, week: weekKey(), reached: ['bronzo'] };
    const a = s.arena;
    if (a.day !== dayKey()) { a.day = dayKey(); a.fights = []; }
    return a;
  }
  function gradeOf(glory) { let g = 0; GRADES.forEach((G, i) => { if (glory >= G.min) g = i; }); return g; }
  /* scrigno della settimana: si apre alla prima visita di una nuova settimana, in base al grado raggiunto */
  function arenaWeekly() {
    const a = arenaState(), wk = weekKey();
    if (a.week === wk) return null;
    const G = GRADES[gradeOf(a.glory)], s = Save.load();
    const out = { grade: G, coins: G.chest, card: G.chestCard ? giveCard(G.chestCard) : null };
    s.coins += out.coins; a.week = wk;
    Save.persist();
    return out;
  }
  /* i 5 avversari di oggi: uguali per tutta la giornata */
  function arenaOpponents() {
    const a = arenaState(), r = seeded('arena-' + a.day), G = GRADES[gradeOf(a.glory)], L = playerLevel();
    const size = FOE_MIN + Math.floor(r() * (FOE_MAX - FOE_MIN));
    return Array.from({ length: ARENA_FIGHTS }, (_, i) => {
      const fac = pick(FACTION_ORDER, r), fac2 = r() < .4 ? pick(FACTION_ORDER, r) : fac;
      const last = i === ARENA_FIGHTS - 1;
      return { i, name: pick(ARENA_NAMES[fac], r), hero: fac, factions: fac2 === fac ? [fac] : [fac, fac2],
        level: clamp(L + G.off + (last ? 1 : 0), 1, HERO_MAX_LEVEL), size: last ? FOE_MAX : size, lv: G.lv, diff: last ? 'hard' : G.diff,
        maxR: G.id === 'bronzo' ? 'rare' : 'unique', seed: 'arena-' + a.day + '-' + i, done: a.fights[i] != null ? a.fights[i] : null };
    });
  }
  function arenaResult(i, won) {
    const a = arenaState(), s = Save.load(), before = gradeOf(a.glory), G = GRADES[before];
    const out = { won, coins: 0, xp: 0, card: null, levelUp: null, glory: 0, reached: null, perfect: false };
    a.fights[i] = !!won;
    if (won) {
      out.coins = 40 + 20 * before; out.xp = 35 + 10 * before; out.glory = GLORY_WIN;
      a.glory += GLORY_WIN; s.stats.wins++;
      if (a.fights.filter(Boolean).length === ARENA_FIGHTS) { out.perfect = true; out.coins += 100; }
    } else {
      out.xp = 10; s.stats.losses++;
      out.glory = -Math.min(GLORY_LOSS, a.glory - G.min);   // non si scende sotto il grado già raggiunto
      a.glory += out.glory;
    }
    a.best = Math.max(a.best || 0, a.glory);
    const after = gradeOf(a.glory), NG = GRADES[after];
    if (after > before && a.reached.indexOf(NG.id) === -1) {
      a.reached.push(NG.id); out.reached = NG;
      if (NG.reach.coins) out.coins += NG.reach.coins;
      if (NG.reach.card) out.card = giveCard(NG.reach.card);
    }
    s.coins += out.coins;
    out.levelUp = Save.addXp(out.xp);
    Save.persist();
    return out;
  }

  /* ================= TORRE INFINITA ================= */
  function towerState() {
    const s = Save.load();
    if (!s.tower) s.tower = { floor: 1, hp: null, best: 0, chests: 0 };
    if (!s.tower.run) s.tower.run = { coins: 0, xp: 0, cards: [] };   // quanto hai guadagnato nella scalata in corso
    s.tower.climbs = s.tower.climbs || 0;
    if (s.tower.day !== dayKey()) { s.tower.day = dayKey(); s.tower.used = 0; }   // scalate iniziate oggi
    return s.tower;
  }
  function towerFloor(f) {
    const guardian = f % 10 === 0;
    // la torre cresce rispetto a TE: si parte da avversari 3 livelli sotto il tuo eroe e ogni 3 piani salgono di un livello,
    // con sempre più carte ★★/★★★, carte Uniche dal piano 4, computer in modalità difficile dal piano 5 e salute extra
    const P = playerLevel();
    const l3 = Math.min(.45, .03 + f * .022), l2 = Math.min(.55, .15 + f * .025);
    return {
      floor: f, guardian,
      level: clamp(P - 3 + Math.floor(f / 3) + (guardian ? 2 : 0), 1, HERO_MAX_LEVEL),
      size: clamp(FOE_MIN + Math.floor(f / 10), FOE_MIN, FOE_MAX),
      lv: [+(1 - l2 - l3).toFixed(2), +l2.toFixed(2), +l3.toFixed(2)],
      maxR: f < 4 ? 'rare' : 'unique',
      rows: f >= 10 ? 3 : 2,
      diff: guardian || f >= 5 ? 'hard' : 'normal',
      hpBonus: Math.floor(f / 4) + (guardian ? 5 : 0),
      hero: FACTION_ORDER[(f * 5 + 1) % 6],
      name: guardian ? ['Il Guardiano di Pietra', 'Il Signore delle Rune', 'La Strega del Vortice', 'Il Golem di Cristallo', 'L\'Arcimago della Torre'][(f / 10 - 1) % 5] : 'Piano ' + f,
      coins: 10 + 3 * f, xp: 15 + 4 * f,
    };
  }
  function towerChest(f) {   // forziere ogni 10 piani: sempre più ricco
    const n = f / 10;
    return { coins: 100 * n, rarity: n % 3 === 0 ? 'unique' : 'rare', lvl: n >= 4 ? 2 : 1 };
  }
  function towerHp() { return heroHp(playerLevel()); }   // a ogni piano l'eroe riparte con la salute piena: a salire è la difficoltà
  function towerResult(won, hpLeft) {
    const t = towerState(), s = Save.load(), F = towerFloor(t.floor);
    const out = { won, coins: 0, xp: 0, card: null, levelUp: null, floor: t.floor, chest: null, reset: false };
    if (won) {
      out.coins = F.coins; out.xp = F.xp; s.stats.wins++;
      if (F.guardian) {
        const C = towerChest(t.floor);
        out.chest = C; out.coins += C.coins; out.card = giveCard(C.rarity, C.lvl); t.chests++;
      }
      t.best = Math.max(t.best, t.floor);
      t.floor++; t.hp = null;
    } else {
      out.xp = 5 + t.floor; s.stats.losses++;
      t.floor = 1; t.hp = null; out.reset = true;
    }
    t.run.coins += out.coins; t.run.xp += out.xp; if (out.card) t.run.cards.push(out.card);
    out.run = { coins: t.run.coins, xp: t.run.xp, cards: t.run.cards.slice() };
    if (out.reset) { t.run = { coins: 0, xp: 0, cards: [] }; t.climbs++; }
    s.coins += out.coins;
    out.levelUp = Save.addXp(out.xp);
    Save.persist();
    return out;
  }
  const TOWER_PER_DAY = 1;
  /* una scalata comincia quando affronti il piano 1: si può iniziare una sola scalata al giorno, ma quella in corso si può sempre continuare */
  function towerCanFight() { const t = towerState(); return t.floor > 1 || t.used < TOWER_PER_DAY; }
  function towerBegin() { const t = towerState(); if (t.floor === 1) { t.used++; Save.persist(); } }
  function towerRestart() { const t = towerState(); t.floor = 1; t.hp = null; t.run = { coins: 0, xp: 0, cards: [] }; t.climbs++; Save.persist(); }

  /* ================= SPEDIZIONI ================= */
  /* le isole della carta nautica (griglia 1000×640) e le rotte tra loro, da sinistra verso il teschio */
  const ISLES = {
    start: { x: 262, y: 448, layer: 0, to: ['a1', 'a2'] },
    a1: { x: 140, y: 300, layer: 1, to: ['b1', 'b2'] },
    a2: { x: 160, y: 505, layer: 1, to: ['b2', 'b3'] },
    b1: { x: 322, y: 118, layer: 2, to: ['c1'] },
    b2: { x: 340, y: 258, layer: 2, to: ['c1', 'c2'] },
    b3: { x: 360, y: 405, layer: 2, to: ['c2', 'c3'] },
    c1: { x: 560, y: 145, layer: 3, to: ['d1'] },
    c2: { x: 525, y: 320, layer: 3, to: ['d1', 'd2'] },
    c3: { x: 520, y: 520, layer: 3, to: ['d2'] },
    d1: { x: 660, y: 230, layer: 4, to: ['e1'] },
    d2: { x: 650, y: 440, layer: 4, to: ['e2'] },
    e1: { x: 810, y: 122, layer: 5, to: ['boss'] },
    e2: { x: 830, y: 512, layer: 5, to: ['boss'] },
    boss: { x: 838, y: 300, layer: 6, to: [] },
  };
  const NODE = {
    fight:    { icon: '⚔️', name: 'Pirati',          desc: 'Un combattimento. Se vinci scegli 1 carta su 3 per il tuo mazzo.' },
    elite:    { icon: '💀', name: 'Nemico temibile', desc: 'Un avversario forte. Se vinci scegli tra carte più rare.' },
    treasure: { icon: '💰', name: 'Tesoro',          desc: 'Un forziere sepolto: bottino e a volte una carta.' },
    event:    { icon: '❓', name: 'Incontro',        desc: 'Qualcosa di strano ti aspetta sull\'isola…' },
    camp:     { icon: '🔥', name: 'Fuoco da campo',  desc: 'Riposa e recupera salute.' },
    boss:     { icon: '☠️', name: 'Isola del Teschio', desc: 'Il capitano dei pirati maledetti. Battilo per completare la spedizione.' },
  };
  const LAYER_TYPES = [null, ['fight', 'fight'], ['fight', 'treasure', 'event'], ['elite', 'fight', 'event'], ['camp', 'treasure'], ['fight', 'elite'], ['boss']];
  function expState() { return Save.load().exp || null; }
  /* una spedizione al giorno: quella in corso si può sempre finire */
  function expCanStart() { const s = Save.load(); return !expState() && s.expDay !== dayKey(); }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function cardsOf(factions, rarity) { return COLLECTIBLE.filter(c => c.type === 'creature' && factions.indexOf(c.faction) !== -1 && c.rarity === rarity); }
  function expStart() {
    const s = Save.load(), L = playerLevel(), hero = s.hero;
    const other = pick(FACTION_ORDER.filter(f => f !== hero));
    const types = {};
    for (let l = 1; l <= 6; l++) {
      const ids = Object.keys(ISLES).filter(k => ISLES[k].layer === l);
      const t = shuffle(LAYER_TYPES[l].slice());
      ids.forEach((k, i) => { types[k] = t[i % t.length]; });
    }
    // mazzo preso a prestito: comuni della tua razza e di un'altra, un paio di normali e una freccia
    const deck = [];
    const com = shuffle(cardsOf([hero], 'common'));   // il mazzo parte dalla tua razza: le carte dell'altra razza arrivano con le scelte
    // 14 carte della tua razza: 10 comuni, 3 normali e una freccia (al massimo 3 copie per carta)
    for (let k = 0; deck.length < 10 && k < com.length * 3; k++) { const c = com[k % com.length]; if (deck.filter(d => d.id === c.id).length < MAX_COPIES) deck.push({ id: c.id, lvl: 1 }); }
    shuffle(cardsOf([hero], 'normal')).slice(0, 3).forEach(c => deck.push({ id: c.id, lvl: 1 }));
    deck.push({ id: 'sp_freccia', lvl: 1 });
    const maxHp = heroHp(L);
    s.expDay = dayKey();
    s.exp = { hero, other, level: L, pos: 'start', path: ['start'], types, deck, hp: maxHp, maxHp, loot: 0, pending: null, event: null, over: null, started: Date.now() };
    Save.persist();
    return s.exp;
  }
  function expAbandon() { const s = Save.load(); s.exp = null; Save.persist(); }
  function canGo(k) { const e = expState(); return !!e && !e.over && !e.pending && !e.event && ISLES[e.pos].to.indexOf(k) !== -1; }
  /* tre carte tra cui scegliere dopo una vittoria (o da un evento) */
  function offer(kind) {
    const e = expState(), facs = [e.hero, e.other];
    const rar = () => {
      const x = Math.random();
      if (kind === 'elite') return x < .15 ? 'unique' : x < .65 ? 'rare' : 'normal';
      if (kind === 'rare') return x < .2 ? 'unique' : 'rare';
      return x < .08 ? 'rare' : x < .45 ? 'normal' : 'common';
    };
    const out = [];
    for (let n = 0; out.length < 3 && n < 40; n++) {
      const r = rar();
      const pool = r === 'common' || Math.random() < .75 ? cardsOf(facs, r) : COLLECTIBLE.filter(c => c.rarity === r && c.type === 'creature');
      const spell = Math.random() < .15 ? pick(COLLECTIBLE.filter(c => c.type === 'spell' && c.rarity === (r === 'unique' ? 'rare' : r))) : null;
      const c = spell || pick(pool);
      const pos = ISLES[e.pos] ? ISLES[e.pos].layer : 1;
      if (c && !out.some(o => o.id === c.id)) out.push({ id: c.id, lvl: Math.random() < (kind === 'elite' ? .45 : kind === 'rare' ? .35 : .08 * pos) ? 2 : 1 });
    }
    return out;
  }
  /* il mazzo dei pirati è uno "specchio" del tuo: per ogni tua carta prendono una carta della stessa rarità e dello stesso livello.
     I nemici temibili e il capitano ne migliorano qualcuna (una stella o una rarità in più), ma restano alla tua portata. */
  function mirrorDeck(e, fac, size, upgrade) {
    const RO = RARITY_ORDER, out = [];
    const src = e.deck.slice();
    while (src.length < size) src.push(src[Math.floor(Math.random() * src.length)]);
    shuffle(src).slice(0, size).forEach(x => {
      const c = getCard(x.id); let rar = c.rarity, lvl = x.lvl;
      if (Math.random() < upgrade) { if (Math.random() < .5 && lvl < 3) lvl++; else rar = RO[Math.min(RO.indexOf(rar) + 1, RO.length - 1)]; }
      const ok = y => !y.special && y.rarity === rar && y.type === c.type && out.filter(o => o.id === y.id).length < (y.rarity === 'unique' ? 1 : MAX_COPIES);
      let pool = COLLECTIBLE.filter(y => ok(y) && (y.type === 'spell' || y.faction === fac));
      if (!pool.length) pool = COLLECTIBLE.filter(ok);
      if (!pool.length) return;
      out.push({ id: pick(pool).id, lvl });
    });
    return out;
  }
  function enemyFor(k) {
    const e = expState(), I = ISLES[k], type = e.types[k] || 'boss', d = I.layer;
    const fac = type === 'boss' ? 'nonmorti' : pick(FACTION_ORDER);
    const names = { fight: ['Pirati della Baia', 'Bucanieri', 'Contrabbandieri', 'Naufraghi Furiosi'], elite: ['Il Nostromo Gigante', 'La Strega del Mare', 'Il Kraken Giovane'], boss: ['Capitan Teschio'] };
    return {
      name: pick(names[type] || names.fight), hero: fac, factions: [fac],
      level: clamp(e.level - 3 + Math.floor(d / 3) + (type === 'elite' ? 1 : 0) + (type === 'boss' ? 1 : 0), 1, HERO_MAX_LEVEL),
      // i nemici delle isole hanno un mazzo grande come il tuo (+1 i temibili, +2 il capitano): chi finisce le carte prima resta senza rinforzi
      size: clamp(e.deck.length + (type === 'boss' || type === 'elite' ? 1 : 0), 10, FOE_MAX),
      upgrade: type === 'boss' ? .12 : type === 'elite' ? .1 : 0,
      diff: type === 'fight' ? 'normal' : 'hard', hpBonus: 0, type,
    };
  }
  /* arriva su un'isola: i combattimenti si risolvono in battaglia, il resto subito */
  function expMove(k) {
    if (!canGo(k)) return null;
    const e = expState();
    e.pos = k; e.path.push(k);
    const type = e.types[k] || 'boss';
    let res = { type };
    if (type === 'treasure') {
      const g = 40 + Math.floor(Math.random() * 40) + 10 * ISLES[k].layer;
      e.loot += g; res.loot = g;
      if (Math.random() < .5) { e.pending = { cards: offer('normal'), why: 'Nel forziere c\'è anche una carta!' }; }
    } else if (type === 'camp') {
      const h = Math.ceil(e.maxHp * .4), before = e.hp;
      e.hp = Math.min(e.maxHp, e.hp + h); res.heal = e.hp - before;
    } else if (type === 'event') {
      e.event = pick(['mercante', 'pozzo', 'altare', 'forgia']);
    }
    Save.persist();
    return res;
  }
  const EVENTS = {
    mercante: { icon: '🧙', title: 'Il Mercante Errante', text: 'Un vecchio mercante ti mostra carte rare in cambio di parte del bottino.',
      options: [{ id: 'buy', label: 'Paga 40 di bottino: scegli una carta rara', need: e => e.loot >= 40 }, { id: 'leave', label: 'Prosegui' }] },
    pozzo: { icon: '⛲', title: 'Il Pozzo dei Desideri', text: 'L\'acqua brilla. Puoi bere oppure gettare una moneta e sperare.',
      options: [{ id: 'drink', label: 'Bevi: recuperi metà della salute' }, { id: 'wish', label: 'Esprimi un desiderio: +50 di bottino' }] },
    altare: { icon: '🗿', title: 'L\'Altare Oscuro', text: 'Un altare antico chiede sangue in cambio di potere.',
      options: [{ id: 'blood', label: 'Offri 6 di salute: scegli tra carte rare', need: e => e.hp > 6 }, { id: 'leave', label: 'Allontanati' }] },
    forgia: { icon: '⚒️', title: 'La Forgia del Fabbro', text: 'Un fabbro nano può rinforzare una delle tue carte.',
      options: [{ id: 'forge', label: 'Una carta a caso del mazzo sale di una stella' }, { id: 'leave', label: 'No grazie' }] },
  };
  function expEvent(opt) {
    const e = expState(); if (!e || !e.event) return null;
    const out = { msg: '' };
    if (opt === 'buy' && e.loot >= 40) { e.loot -= 40; e.pending = { cards: offer('rare'), why: 'Il mercante apre il suo baule.' }; }
    else if (opt === 'drink') { const b = e.hp; e.hp = Math.min(e.maxHp, e.hp + Math.ceil(e.maxHp / 2)); out.msg = `Recuperi ${e.hp - b} di salute.`; }
    else if (opt === 'wish') { e.loot += 50; out.msg = 'Il pozzo ti regala 50 di bottino!'; }
    else if (opt === 'blood' && e.hp > 6) { e.hp -= 6; e.pending = { cards: offer('rare'), why: 'L\'altare ti offre il suo potere.' }; }
    else if (opt === 'forge') {
      const up = e.deck.filter(x => x.lvl < 3 && getCard(x.id).type === 'creature');
      if (up.length) { const x = pick(up); x.lvl++; out.msg = `${getCard(x.id).name} sale a ${'★'.repeat(x.lvl)}!`; } else out.msg = 'Non c\'è niente da rinforzare.';
    }
    e.event = null;
    Save.persist();
    return out;
  }
  function expPick(i) {
    const e = expState(); if (!e || !e.pending) return;
    if (i != null && e.pending.cards[i]) e.deck.push(e.pending.cards[i]);
    e.pending = null;
    Save.persist();
  }
  /* dopo una battaglia */
  function expBattle(won, hpLeft) {
    const e = expState(), type = e.types[e.pos] || 'boss';
    if (!won) return expFinish(false);
    e.hp = Math.min(e.maxHp, Math.max(1, hpLeft) + Math.ceil(e.maxHp * .3));   // dopo ogni vittoria l'eroe recupera un po' di salute
    if (type === 'boss') return expFinish(true);
    e.loot += type === 'elite' ? 40 : 20;
    e.pending = { cards: offer(type === 'elite' ? 'elite' : 'normal'), why: 'Vittoria! Scegli una carta per il tuo mazzo.' };
    Save.persist();
    return null;
  }
  /* fine spedizione: il bottino diventa dobloni (metà se perdi); a volte puoi tenere una carta trovata */
  function expFinish(won) {
    const s = Save.load(), e = s.exp;
    const out = { won, coins: won ? 150 + e.loot : Math.floor(e.loot / 2), xp: won ? 120 + 20 * e.level : 20 + 5 * e.path.length, card: null, levelUp: null, keep: null };
    if (won) {
      s.stats.wins++;
      const found = e.deck.filter((x, i) => i >= 10 && CARD_MAP[x.id] && CARD_MAP[x.id].collectible);
      if (found.length && Math.random() < .35) out.keep = found;
    } else s.stats.losses++;
    s.coins += out.coins;
    out.levelUp = Save.addXp(out.xp);
    e.over = { won, keep: out.keep };
    Save.persist();
    return out;
  }
  function expKeep(i) {
    const s = Save.load(), e = s.exp; if (!e || !e.over || !e.over.keep) return null;
    const c = e.over.keep[i]; if (!c) return null;
    Save.addCard(c.id, 1, 1);   // la carta si tiene al livello ★
    e.over.keep = null; Save.persist();
    return c;
  }

  return { dayKey, weekKey, GRADES, ARENA_FIGHTS, GLORY_WIN, GLORY_LOSS, arenaState, gradeOf, arenaWeekly, arenaOpponents, arenaResult,
    towerState, towerFloor, towerChest, towerHp, towerResult, towerRestart, towerCanFight, towerBegin, TOWER_PER_DAY,
    ISLES, NODE, EVENTS, expState, expCanStart, expStart, mirrorDeck, expAbandon, canGo, expMove, expEvent, expPick, expBattle, expFinish, expKeep, enemyFor };
})();
