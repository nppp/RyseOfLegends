'use strict';
/* ==========================================================
   RYSE OF LEGENDS — motore di gioco (nessun accesso al DOM)
   Campo condiviso: G.rows righe × 10 caselle.
   Giocatore 0 a sinistra (schiera nelle caselle 0-2, avanza verso destra),
   giocatore 1 a destra (schiera nelle caselle 7-9, avanza verso sinistra).
   Nel proprio turno si schierano carte e si usa il potere; a fine turno
   le proprie creature avanzano e attaccano da sole.
   Le carte non tornano: il mazzo si esaurisce.
   ========================================================== */

const COLS = 10;
const ZONE = 3;          // caselle di schieramento dal lato del proprio eroe
const MAX_HAND = 10;
const MAX_MANA = 10;
const TURN_LIMIT = 40;

const Engine = (() => {

  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /* Mazzo mescolato a caso: tutte le carte possono arrivare in qualsiasi momento.
     Unica garanzia: tra le prime 3 carte ce n'è almeno una pronta subito o quasi (clessidra 0-1),
     così nessuno resta a guardare nei primi turni. */
  function curveOrder(cards) {
    const deck = shuffle(cards);
    const top = deck.slice(-3);   // si pesca dalla fine
    if (deck.length > 3 && !top.some(x => (getCard(x.id).wait || 0) <= 1)) {
      const j = deck.slice(0, -3).findIndex(x => (getCard(x.id).wait || 0) <= 1);
      if (j !== -1) { const k = deck.length - 1; [deck[j], deck[k]] = [deck[k], deck[j]]; }
    }
    return deck;
  }
  function has(u, k) { return u.kw.indexOf(k) !== -1; }
  const ranged = u => has(u, 'distanza') || has(u, 'magia') || has(u, 'scossa');   // colpisce da lontano e si ferma appena un nemico è a tiro
  const dir = pi => pi === 0 ? 1 : -1;
  const heroColOf = pi => pi === 0 ? -1 : COLS;           // colonna "virtuale" dell'eroe
  const inZone = (pi, col) => pi === 0 ? col < ZONE : col >= COLS - ZONE;

  /* ---------- creazione partita ---------- */
  function createPlayer(cfg) {
    const kit = buildHeroKit(cfg.hero, cfg.level || 1);
    const maxHp = kit.maxHp + (cfg.hpBonus || 0);
    const hp = cfg.hp != null ? Math.max(1, Math.min(maxHp, cfg.hp)) : maxHp;   // Torre e Spedizioni: la salute non si ricarica tra una battaglia e l'altra
    return {
      name: cfg.name, hero: cfg.hero, level: kit.level, portrait: cfg.portrait || kit.portrait, kit,
      hp, maxHp, cd: 0, turns: 0, ultUsed: false,
      deck: curveOrder(cfg.deck.map(x => ({ id: x.id, lvl: x.lvl || 1 }))), hand: [], lost: 0,
      isAI: !!cfg.isAI, difficulty: cfg.difficulty || 'normal',
    };
  }

  function createGame(cfg) {
    const rows = cfg.rows || 2;
    const G = {
      rows, board: Array.from({ length: rows }, () => Array(COLS).fill(null)),
      players: [createPlayer(cfg.p0), createPlayer(cfg.p1)],
      current: 0, turn: 1, over: false, winner: null,
      mode: cfg.mode || 'quick', nextUid: 1, events: [], log: [],
    };
    for (let i = 0; i < 3; i++) draw(G, 0);
    for (let i = 0; i < 3; i++) draw(G, 1);
    G.players[0].cd = 2;   // chi inizia ha già il vantaggio della prima mossa: il suo potere parte dal secondo turno
    for (let pi = 0; pi < 2; pi++) {
      const k = G.players[pi].kit;
      if (k.battleStart.length) runEffects(G, k.battleStart, { pi, self: null });
    }
    startTurn(G);
    return G;
  }

  function ev(G, e) { G.events.push(e); }
  function log(G, s) { G.log.push(s); if (G.log.length > 80) G.log.shift(); }
  function unitName(u) { return getCard(u.id).name; }

  /* ---------- pesca (nessuna fatica: il mazzo semplicemente finisce) ---------- */
  function draw(G, pi) {
    const p = G.players[pi];
    if (!p.deck.length) return;
    const item = p.deck.pop();
    if (p.hand.length >= MAX_HAND) {
      log(G, `${p.name} ha la mano piena: ${getCard(item.id).name} viene scartata.`);
      ev(G, { type: 'burn', pi, id: item.id });
      return;
    }
    item.t = getCard(item.id).wait || 0;
    p.hand.push(item);
    ev(G, { type: 'draw', pi });
  }

  /* ---------- tabellone ---------- */
  function eachUnit(G, pi, fn) {
    for (let r = 0; r < G.rows; r++) for (let c = 0; c < COLS; c++) {
      const u = G.board[r][c];
      if (u && (pi == null || u.owner === pi)) fn(u, r, c);
    }
  }
  function unitsOf(G, pi) { const a = []; eachUnit(G, pi, u => a.push(u)); return a; }
  function findUnit(G, uid) {
    for (let r = 0; r < G.rows; r++) for (let c = 0; c < COLS; c++) {
      const u = G.board[r][c];
      if (u && u.uid === uid) return { u, pi: u.owner, row: r, col: c };
    }
    return null;
  }
  function refToUnit(G, ref) { return ref && ref[0] === 'u' ? findUnit(G, +ref.slice(1)) : null; }
  function emptyCells(G, pi) {
    const a = [];
    for (let r = 0; r < G.rows; r++) for (let c = 0; c < COLS; c++) if (inZone(pi, c) && !G.board[r][c]) a.push({ row: r, col: c });
    return a;
  }

  function makeUnit(G, id, pi, lvl) {
    const c = getCard(id), s = cardStats(id, lvl);
    const u = {
      uid: G.nextUid++, id, lvl: lvl || 1, owner: pi, atk: s.atk, hp: s.hp, maxHp: s.hp,
      kw: s.kw.slice(), ab: Object.assign({}, s.ab), speed: s.speed, range: s.range, shield: s.kw.indexOf('scudo') !== -1, frozen: 0, poison: 0, slow: 0, fresh: true,
    };
    const sb = G.players[pi].kit.summonBuff;
    if (sb && c.faction === sb.faction) {
      u.atk += sb.atk; u.hp += sb.hp; u.maxHp += sb.hp;
      sb.kw.forEach(k => { if (u.kw.indexOf(k) === -1) u.kw.push(k); if (k === 'scudo') u.shield = true; });
      u.heroBuff = true;
    }
    return u;
  }
  function placeUnit(G, pi, id, row, col, lvl) {
    const u = makeUnit(G, id, pi, lvl);
    G.board[row][col] = u;
    ev(G, { type: 'summon', ref: 'u' + u.uid });
    // Spina di Ghiaccio: chi la possiede colpisce ogni creatura che l'avversario mette in campo, e il suo eroe
    eachUnit(G, 1 - pi, w => {
      if (!w.ab.spina || w.hp <= 0) return;
      const src = { pi: w.owner, uid: w.uid };
      dealDamage(G, 'u' + u.uid, w.ab.spina, src);
      dealDamage(G, 'h' + pi, Math.min(w.ab.spina, u.maxHp), src);
    });
    return u;
  }
  /* posto per una pedina evocata: zona di schieramento, poi la propria metà campo */
  function autoCell(G, pi, id) {
    const isFar = ['distanza', 'magia', 'scossa'].some(k => getCard(id).kw.indexOf(k) !== -1);
    const cols = pi === 0 ? [0, 1, 2, 3, 4] : [9, 8, 7, 6, 5];
    const zone = cols.slice(0, ZONE);
    const order = (isFar ? zone : zone.slice().reverse()).concat(cols.slice(ZONE));
    const rowsOrder = Array.from({ length: G.rows }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (const c of order) for (const r of rowsOrder) if (!G.board[r][c]) return { row: r, col: c };
    return null;
  }

  /* ---------- bersagli ---------- */
  function validTargets(G, pi, spec) {
    if (!spec) return [];
    const opi = 1 - pi, res = [];
    const add = (p, units, hero) => { if (units) eachUnit(G, p, u => res.push('u' + u.uid)); if (hero) res.push('h' + p); };
    switch (spec) {
      case 'enemyUnit': add(opi, true, false); break;
      case 'friendlyUnit': add(pi, true, false); break;
      case 'anyUnit': add(pi, true, false); add(opi, true, false); break;
      case 'enemyAny': add(opi, true, true); break;
      case 'friendlyAny': add(pi, true, true); break;
      case 'any': add(pi, true, true); add(opi, true, true); break;
    }
    return res;
  }

  /* bersaglio automatico di una creatura: il nemico più vicino davanti a sé entro la gittata,
     altrimenti l'eroe se è a tiro, altrimenti un nemico subito dietro */
  function autoTarget(G, u, row, col) {
    const d = dir(u.owner), hc = heroColOf(1 - u.owner);
    if (has(u, 'vigilanza')) {
      /* Vigilanza: qualsiasi nemico nelle caselle subito attorno (dietro, di lato e davanti, anche nelle
         righe vicine; con 2 righe sono 5 caselle, con 3 righe fino a 8). Indietro e di lato colpisce solo a 1
         casella; in avanti arriva a 2 come tutti. Prima quelli che l'hanno superata, poi di lato, poi davanti. */
      const near = [[row, col - d], [row - 1, col - d], [row + 1, col - d], [row - 1, col], [row + 1, col], [row, col + d], [row - 1, col + d], [row + 1, col + d]];
      for (const [r, c] of near) {
        if (r < 0 || r >= G.rows || c < 0 || c >= COLS) continue;
        const o = G.board[r][c];
        if (o && o.owner !== u.owner) return 'u' + o.uid;
      }
    }
    for (let k = 1; k <= u.range; k++) {
      const c = col + d * k;
      if (c === hc) return 'h' + (1 - u.owner);
      if (c < 0 || c >= COLS) break;
      const o = G.board[row][c];
      if (o && o.owner !== u.owner) return 'u' + o.uid;
    }
    // senza Vigilanza una creatura guarda solo in avanti: chi l'ha superata non la vede
    return null;
  }
  /* si può passare oltre un alleato, mai oltre un nemico */
  function canPass(G, u, row, c) {
    const o = G.board[row][c];
    if (!o) return true;
    return o.owner === u.owner;   // si può passare oltre un alleato (per esempio un arciere fermo a tirare), mai oltre un nemico
  }

  /* ---------- danni e cure ---------- */
  /* un Martire accanto (o accanto all'eroe) assorbe i danni al posto del bersaglio */
  function martyrFor(G, ref) {
    let pi, row, col;
    if (ref[0] === 'h') { pi = +ref[1]; col = pi === 0 ? -1 : COLS; }
    else { const f = refToUnit(G, ref); if (!f) return null; pi = f.pi; row = f.row; col = f.col; }
    const cand = [];
    for (let r = 0; r < G.rows; r++) for (let c = 0; c < COLS; c++) {
      const o = G.board[r][c];
      if (!o || o.owner !== pi || !has(o, 'martire') || 'u' + o.uid === ref) continue;
      const adj = ref[0] === 'h' ? Math.abs(c - col) === 1 : (Math.abs(r - row) + Math.abs(c - col) === 1);
      if (adj) cand.push(o);
    }
    return cand.length ? 'u' + cand[0].uid : null;
  }

  function dealDamage(G, ref, n, src) {
    src = src || {};
    if (n <= 0) return 0;
    if (!src.redirected) {
      const m = martyrFor(G, ref);
      if (m) { ev(G, { type: 'martyr', ref: m, from: ref }); return dealDamage(G, m, n, Object.assign({}, src, { redirected: true })); }
    }
    let dealt = 0;
    const s = src.uid ? findUnit(G, src.uid) : null;
    if (ref[0] === 'h') {
      const p = G.players[+ref[1]];
      p.hp -= n; dealt = n;
      ev(G, { type: 'dmg', ref, n });
    } else {
      const f = refToUnit(G, ref);
      if (!f) return 0;
      const u = f.u;
      if (s && has(s.u, 'spezza') && u.ab.armatura) { u.ab.armatura = 0; ev(G, { type: 'sunder', ref }); }
      if (s && has(s.u, 'spezza')) u.sundered = true;
      if (u.shield) { u.shield = false; ev(G, { type: 'shield', ref }); return 0; }
      if (u.ab.armatura && !(s && has(s.u, 'perforazione'))) { n = Math.max(0, n - u.ab.armatura); if (!n) { ev(G, { type: 'armor', ref }); return 0; } }
      u.hp -= n; dealt = n;
      ev(G, { type: 'dmg', ref, n });
      if (u.ab.rabbia && u.hp > 0) { u.atk += u.ab.rabbia; ev(G, { type: 'buff', ref, atk: u.ab.rabbia, hp: 0 }); }
      if (s && s.u.ab.veleno && u.hp > 0 && src.attack) { u.poison = Math.max(u.poison, s.u.ab.veleno); ev(G, { type: 'poison', ref }); }
      if (src.holy && u.hp <= 0) u.noRevive = true;
    }
    if (s && dealt > 0 && src.attack) {
      if (has(s.u, 'vampiro')) heal(G, 'u' + s.u.uid, dealt);
      if (s.u.ab.eroico) { s.u.atk += s.u.ab.eroico; ev(G, { type: 'buff', ref: 'u' + s.u.uid, atk: s.u.ab.eroico, hp: 0 }); }
    }
    return dealt;
  }
  function heal(G, ref, n) {
    if (ref[0] === 'h') {
      const p = G.players[+ref[1]];
      const h = Math.min(n, p.maxHp - p.hp);
      if (h > 0) { p.hp += h; ev(G, { type: 'heal', ref, n: h }); }
    } else {
      const f = refToUnit(G, ref);
      if (!f) return;
      const h = Math.min(n, f.u.maxHp - f.u.hp);
      if (h > 0) { f.u.hp += h; ev(G, { type: 'heal', ref, n: h }); }
    }
  }

  /* ---------- effetti ---------- */
  function resolveRefs(G, to, ctx) {
    const pi = ctx.pi, opi = 1 - pi;
    const units = p => unitsOf(G, p).map(u => 'u' + u.uid);
    switch (to) {
      case 'target': return ctx.target ? [ctx.target] : [];
      case 'self': return ctx.self && findUnit(G, ctx.self) ? ['u' + ctx.self] : [];
      case 'hero': return ['h' + pi];
      case 'enemyHero': return ['h' + opi];
      case 'allEnemyUnits': return units(opi);
      case 'allEnemies': return units(opi).concat(['h' + opi]);
      case 'allUnits': return units(pi).concat(units(opi));
      case 'allFriendlyUnits': return units(pi);
      case 'allFriendly': return units(pi).concat(['h' + pi]);
      case 'otherFriendly': return units(pi).filter(r => r !== 'u' + ctx.self);
      case 'kin': {
        const me = ctx.self && findUnit(G, ctx.self);
        const fac = me ? getCard(me.u.id).faction : null;
        return unitsOf(G, pi).filter(u => u.uid !== ctx.self && getCard(u.id).faction === fac).map(u => 'u' + u.uid);
      }
      case 'enemyFrontRow': {   // la creatura nemica più avanzata di ogni riga
        const a = [];
        for (let r = 0; r < G.rows; r++) {
          const cols = pi === 0 ? [...Array(COLS).keys()] : [...Array(COLS).keys()].reverse();
          for (const c of cols) { const o = G.board[r][c]; if (o && o.owner === opi) { a.push('u' + o.uid); break; } }
        }
        return a;
      }
      case 'adjacent': {
        const f = ctx.self && findUnit(G, ctx.self);
        if (!f) return [];
        const res = [];
        [[f.row - 1, f.col], [f.row + 1, f.col], [f.row, f.col - 1], [f.row, f.col + 1]].forEach(([r, c]) => {
          if (r >= 0 && r < G.rows && c >= 0 && c < COLS) { const o = G.board[r][c]; if (o && o.owner === pi) res.push('u' + o.uid); }
        });
        return res;
      }
      case 'frontInRow': {   // il primo nemico davanti a sé nella sua riga
        const f = ctx.self && findUnit(G, ctx.self);
        if (!f) return [];
        const dd = dir(f.pi);
        for (let c = f.col + dd; c >= 0 && c < COLS; c += dd) { const o = G.board[f.row][c]; if (o && o.owner !== pi) return ['u' + o.uid]; }
        return [];
      }
      case 'nearEnemies': {   // nemici nelle 8 caselle attorno (anche per chi è appena morto)
        const f = ctx.self && findUnit(G, ctx.self);
        const at = f ? { row: f.row, col: f.col } : ctx.at;
        if (!at) return [];
        const res = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const r = at.row + dr, c = at.col + dc;
          if ((dr || dc) && r >= 0 && r < G.rows && c >= 0 && c < COLS) { const o = G.board[r][c]; if (o && o.owner !== pi) res.push('u' + o.uid); }
        }
        return res;
      }
      case 'randomEnemyUnit': { const a = units(opi); return a.length ? [a[rnd(a.length)]] : []; }
      case 'randomEnemy': { const a = units(opi).concat(['h' + opi]); return [a[rnd(a.length)]]; }
    }
    return [];
  }

  function runEffects(G, effects, ctx) {
    if (!effects) return;
    for (const e of effects) {
      if (G.over) return;
      const p = G.players[ctx.pi];
      const src = { pi: ctx.pi, uid: null, holy: p.kit.faction === 'angeli' };
      switch (e.t) {
        case 'dmg': resolveRefs(G, e.to, ctx).forEach(r => dealDamage(G, r, e.n, src)); break;
        case 'heal': resolveRefs(G, e.to, ctx).forEach(r => heal(G, r, e.n)); break;
        case 'buff': resolveRefs(G, e.to, ctx).forEach(r => {
          const f = refToUnit(G, r); if (!f) return;
          f.u.atk += e.atk || 0; f.u.hp += e.hp || 0; f.u.maxHp += e.hp || 0; f.u.buffed = true;
          ev(G, { type: 'buff', ref: r, atk: e.atk || 0, hp: e.hp || 0 });
        }); break;
        case 'destroy': resolveRefs(G, e.to, ctx).forEach(r => { const f = refToUnit(G, r); if (!f) return; f.u.hp = 0; ev(G, { type: 'destroy', ref: r }); }); break;
        case 'shield': resolveRefs(G, e.to, ctx).forEach(r => { const f = refToUnit(G, r); if (!f) return; f.u.shield = true; ev(G, { type: 'shieldUp', ref: r }); }); break;
        case 'grant': resolveRefs(G, e.to, ctx).forEach(r => {   // dona un'abilità a una creatura
          const f = refToUnit(G, r); if (!f) return;
          if (e.n) f.u.ab[e.kw] = (f.u.ab[e.kw] || 0) + e.n;
          else if (f.u.kw.indexOf(e.kw) === -1) f.u.kw.push(e.kw);
          f.u.buffed = true;
          ev(G, { type: 'grant', ref: r, kw: e.kw, n: e.n || 0 });
        }); break;
        case 'freeze': resolveRefs(G, e.to, ctx).forEach(r => { const f = refToUnit(G, r); if (!f) return; f.u.frozen = Math.max(f.u.frozen, e.n || 1); ev(G, { type: 'freeze', ref: r }); }); break;
        case 'act': {   // fa avanzare e attaccare subito: tutte le creature oppure solo il bersaglio
          cleanup(G);
          if (e.to === 'allFriendlyUnits') autoOrder(G, ctx.pi).forEach(uid => unitAct(G, uid));
          else resolveRefs(G, e.to, ctx).forEach(r => { if (r[0] === 'u') unitAct(G, +r.slice(1)); });
          break;
        }
        case 'draw': for (let i = 0; i < e.n; i++) draw(G, ctx.pi); break;
        case 'hurry': p.hand.forEach(h => { h.t = Math.max(0, (h.t || 0) - e.n); }); break;
        case 'maxhp': p.maxHp += e.n; p.hp += e.n; ev(G, { type: 'heal', ref: 'h' + ctx.pi, n: e.n }); break;
        case 'summon':
          for (let i = 0; i < e.n; i++) {
            // chi rinasce dopo la morte (per esempio lo scheletro dello Zombi) prende il posto di chi è morto
            const back = i === 0 && ctx.at && !ctx.self && G.board[ctx.at.row] && !G.board[ctx.at.row][ctx.at.col] ? ctx.at : null;
            const cell = back || autoCell(G, ctx.pi, e.id);
            if (!cell) break;
            placeUnit(G, ctx.pi, e.id, cell.row, cell.col, e.lvl || 1);
          }
          break;
      }
    }
    cleanup(G);
  }

  /* ---------- morti e vittoria ---------- */
  function cleanup(G) {
    let guard = 0;
    while (guard++ < 20) {
      const dead = [];
      for (let r = 0; r < G.rows; r++) for (let c = 0; c < COLS; c++) {
        const u = G.board[r][c];
        if (u && u.hp <= 0) {
          if (has(u, 'rianima') && !u.reanimated && !u.sundered && !u.noRevive) {
            u.reanimated = true; u.kw = u.kw.filter(k => k !== 'rianima');
            u.hp = Math.max(1, Math.ceil(u.maxHp / 3));
            ev(G, { type: 'reanimate', ref: 'u' + u.uid });
            log(G, `${unitName(u)} torna in vita!`);
            continue;
          }
          u._at = { row: r, col: c }; dead.push(u); G.board[r][c] = null;
        }
      }
      if (!dead.length) break;
      for (const u of dead) {
        ev(G, { type: 'death', ref: 'u' + u.uid });
        log(G, `${unitName(u)} muore.`);
        if (!getCard(u.id).token) G.players[u.owner].lost++;
      }
      for (const u of dead) {
        const s = cardStats(u.id, u.lvl);
        if (s.death) runEffects(G, s.death, { pi: u.owner, self: null, at: u._at });
        const k = G.players[u.owner].kit;
        if (k.allyDeath.length && !getCard(u.id).token) runEffects(G, k.allyDeath, { pi: u.owner, self: null, at: u._at });   // lo scheletro dell'eroe Non-morti nasce dove è morta la creatura
      }
    }
    checkWin(G);
  }
  function checkWin(G) {
    if (G.over) return;
    const d0 = G.players[0].hp <= 0, d1 = G.players[1].hp <= 0;
    if (d0 || d1) finishGame(G, d0 && d1 ? -1 : (d0 ? 1 : 0));
  }
  function finishGame(G, winner) {
    if (G.over) return;
    G.over = true; G.winner = winner;
    ev(G, { type: 'gameover', winner });
  }
  /* nessuno ha più carte né creature: vince chi ha più salute */
  function checkExhausted(G) {
    if (G.over) return;
    const empty = p => !p.deck.length && !p.hand.filter(x => getCard(x.id).type === 'creature').length;
    const p0 = G.players[0], p1 = G.players[1];
    const noUnits = !unitsOf(G).length;
    if ((empty(p0) && empty(p1) && noUnits) || G.turn > TURN_LIMIT) {
      log(G, 'Le forze sono esaurite: vince chi ha più salute.');
      finishGame(G, p0.hp === p1.hp ? -1 : (p0.hp > p1.hp ? 0 : 1));
    }
  }

  /* ---------- turni ---------- */
  function startTurn(G) {
    const pi = G.current, p = G.players[pi];
    // clessidre: ogni carta in mano e il potere dell'eroe si avvicinano di un turno
    p.turns++;
    if (p.cd > 0) p.cd--;
    p.hand.forEach(h => { if (h.t > 0) h.t--; });
    eachUnit(G, pi, (u) => {
      if (u.ab && u.ab.cura) {
        const hurt = unitsOf(G, pi).filter(x => x.hp < x.maxHp).sort((a, b) => (b.maxHp - b.hp) - (a.maxHp - a.hp))[0];
        if (hurt) heal(G, 'u' + hurt.uid, u.ab.cura);
      }
      if (u.poison > 0) { ev(G, { type: 'poisonTick', ref: 'u' + u.uid }); dealDamage(G, 'u' + u.uid, u.poison, { redirected: true }); }
      if (u.ab.rigenera && u.hp > 0 && u.hp < u.maxHp) heal(G, 'u' + u.uid, u.ab.rigenera);
      const s = cardStats(u.id, u.lvl);
      if (s.turn) runEffects(G, s.turn, { pi, self: u.uid });
    });
    if (p.kit.turnStart.length) runEffects(G, p.kit.turnStart, { pi, self: null });
    draw(G, pi);
    ev(G, { type: 'turn', pi });
    cleanup(G);
  }

  /* ordine di azione: prima le creature più avanzate */
  function autoOrder(G, pi) {
    const list = [];
    eachUnit(G, pi, (u, r, c) => list.push({ uid: u.uid, k: (pi === 0 ? c : COLS - 1 - c) * 10 + (G.rows - r) }));
    return list.sort((a, b) => b.k - a.k).map(x => x.uid);
  }

  /* una creatura avanza e attacca (automatico) */
  /* La creatura è già "a contatto" e deve fermarsi ad attaccare?
     - chi tira da lontano e chi ha Vigilanza: appena un nemico è a tiro;
     - tutti gli altri (fanti e cavalleria): avanzano il più possibile e si fermano
       solo quando il nemico è subito davanti, oppure a 2 caselle con qualcuno in mezzo
       (per esempio dietro a un alleato: allora colpiscono oltre di lui). */
  function engaged(G, u, row, col) {
    const t = autoTarget(G, u, row, col);
    if (!t) return false;
    if (ranged(u) || has(u, 'vigilanza')) return true;
    const d = dir(u.owner);
    let tc, tr = row;
    if (t[0] === 'h') tc = d > 0 ? COLS : -1;
    else { const f = findUnit(G, +t.slice(1)); if (!f) return true; tc = f.col; tr = f.row; }
    if (tr !== row) return true;
    const dist = (tc - col) * d;
    if (dist <= 1) return true;
    if (dist === 2) { const mid = col + d; return mid >= 0 && mid < COLS && !!G.board[row][mid]; }
    return false;
  }

  function unitAct(G, uid) {
    if (G.over) return false;
    const f = findUnit(G, uid);
    if (!f) return false;
    const u = f.u;
    if (u.frozen > 0) { u.frozen--; if (u.slow > 0) u.slow--; ev(G, { type: 'frozenSkip', ref: 'u' + uid }); return true; }
    // Brina: prima di muoversi colpisce un nemico casuale (una creatura o l'eroe)
    if (u.ab.brina) {
      const foes = ['h' + (1 - u.owner)]; eachUnit(G, 1 - u.owner, o => foes.push('u' + o.uid));
      const t = foes[Math.floor(Math.random() * foes.length)];
      ev(G, { type: 'attack', ref: 'u' + uid, target: t, ranged: true, frost: true });
      dealDamage(G, t, u.ab.brina, { pi: u.owner, uid });
      if (t[0] === 'u' && has(u, 'scossa')) slowDown(G, t);
      cleanup(G);
      if (G.over || !findUnit(G, uid)) return true;
    }
    const speed = u.slow > 0 ? Math.floor(u.speed / 2) : u.speed;   // rallentata dalla Scossa Gelida: metà movimento
    if (u.slow > 0) u.slow--;
    let { row, col } = f;
    const d = dir(u.owner);
    // movimento: si ferma se bloccata o appena un nemico è a tiro
    const advance = steps => {
      if (steps <= 0 || engaged(G, u, row, col)) return 0;
      const from = col;
      let pos = col;
      for (let s = 0; s < steps; s++) {
        const nc = pos + d;
        if (nc < 0 || nc >= COLS) break;
        const o = G.board[row][nc];
        if (o && !canPass(G, u, row, nc)) break;   // resta sempre nella sua riga: solo un nemico la blocca; gli alleati si scavalcano
        pos = nc;
        if (!o) {
          G.board[row][col] = null; G.board[row][pos] = u; col = pos;
          if (engaged(G, u, row, col)) break;
        }
      }
      if (col !== from) ev(G, { type: 'move', ref: 'u' + uid, from, to: col, row, fromRow: row });
      return Math.abs(col - from);
    };
    const moved = speed > 0 ? advance(speed) : 0;
    // attacco
    const times = has(u, 'furia') ? 2 : 1;
    let bonus = u.ab.carica ? u.ab.carica * Math.floor(moved / 2) : 0;
    let killed = false;
    for (let t = 0; t < times && !G.over; t++) {
      if (!findUnit(G, uid)) break;
      const target = autoTarget(G, u, row, col);
      if (!target || u.atk + bonus <= 0) break;
      const tf = target[0] === 'u' ? refToUnit(G, target) : null, tUid = tf ? tf.u.uid : null;
      strike(G, uid, row, col, target, bonus);
      bonus = 0;
      if (tUid != null) { cleanup(G); if (!findUnit(G, tUid)) killed = true; }
    }
    // se ha ucciso, chi combatte corpo a corpo avanza con i passi che le restano (arcieri, maghi e Vigilanza restano al loro posto)
    if (killed && !G.over && findUnit(G, uid) && speed > moved && !has(u, 'vigilanza') && !ranged(u)) {
      const f2 = findUnit(G, uid); row = f2.row; col = f2.col;
      advance(speed - moved);
    }
    u.fresh = false;
    return true;
  }

  function slowDown(G, ref) {
    const f = refToUnit(G, ref);
    if (!f || f.u.hp <= 0 || f.u.speed <= 0) return;
    f.u.slow = 2; ev(G, { type: 'slow', ref });
  }

  function strike(G, uid, row, col, target, bonus) {
    const u = findUnit(G, uid).u;
    const tf = refToUnit(G, target);
    const tName = target[0] === 'h' ? G.players[+target[1]].name : unitName(tf.u);
    const holy = getCard(u.id).faction === 'angeli';
    log(G, `${unitName(u)} attacca ${tName}${bonus ? ` (carica +${bonus})` : ''}.`);
    const dist = tf ? Math.abs(tf.col - col) + Math.abs(tf.row - row) : Math.abs(heroColOf(1 - u.owner) - col);
    ev(G, { type: 'attack', ref: 'u' + uid, target, ranged: dist > 1 });
    const src = { pi: u.owner, uid, attack: true, holy };
    const victims = [target];
    if (tf && has(u, 'fendente')) [tf.row - 1, tf.row + 1].forEach(r => {
      if (r < 0 || r >= G.rows) return;
      const o = G.board[r][tf.col];
      if (o && o.owner !== u.owner) victims.push('u' + o.uid);
    });
    const tUid = tf ? tf.u.uid : null;
    victims.forEach(v => {
      let n = u.atk + (bonus || 0);
      const vf = v[0] === 'u' ? refToUnit(G, v) : null;
      if (u.ab.carica && vf && ranged(vf.u)) n *= 2;   // la carica travolge tiratori e maghi
      dealDamage(G, v, n, src);
      if (vf && has(u, 'scossa')) slowDown(G, v);
      if (u.ab.protettrice) heal(G, 'h' + u.owner, u.ab.protettrice);   // Luce Protettrice: ogni colpo cura l'eroe
    });
    if (tf && u.ab.indebolimento) {
      const t1 = findUnit(G, tUid);
      if (t1 && t1.u.hp > 0 && t1.u.atk > 0) { const n = Math.min(t1.u.atk, u.ab.indebolimento); t1.u.atk -= n; ev(G, { type: 'debuff', ref: 'u' + tUid, atk: n }); }
    }
    if (tf && u.ab.stordimento) {
      const t2 = findUnit(G, tUid);
      if (t2 && t2.u.hp > 0) { t2.u.frozen = Math.max(t2.u.frozen, u.ab.stordimento); ev(G, { type: 'freeze', ref: 'u' + tUid }); }
    }
    // contrattacco: solo chi ha l'abilità, se l'attaccante è nel suo raggio d'azione
    const t3 = tUid ? findUnit(G, tUid) : null, me = findUnit(G, uid);
    if (t3 && me && t3.u.hp > 0 && has(t3.u, 'contrattacco') && t3.u.atk > 0 && t3.u.frozen <= 0) {
      const dd = Math.abs(t3.col - me.col) + Math.abs(t3.row - me.row);
      if (dd <= t3.u.range) {
        ev(G, { type: 'attack', ref: 'u' + tUid, target: 'u' + uid, ranged: dd > 1 });
        dealDamage(G, 'u' + uid, t3.u.atk, { pi: t3.pi, uid: tUid, attack: true, holy: getCard(t3.u.id).faction === 'angeli' });
      }
    }
    cleanup(G);
  }

  function autoPhase(G, pi) { autoOrder(G, pi).forEach(uid => unitAct(G, uid)); }

  /* passa il turno all'avversario (dopo che le creature hanno agito) */
  function passTurn(G) {
    if (G.over) return;
    G.current = 1 - G.current;
    if (G.current === 0) G.turn++;
    checkExhausted(G);
    if (!G.over) startTurn(G);
  }
  function endTurn(G) { if (G.over) return; autoPhase(G, G.current); passTurn(G); }

  /* ---------- azioni del giocatore ---------- */
  function canPlay(G, pi, i) {
    const p = G.players[pi], item = p.hand[i];
    if (!item || G.over || G.current !== pi) return false;
    const c = getCard(item.id);
    if (item.t > 0) return false;
    if (c.type === 'creature') return emptyCells(G, pi).length > 0;
    if (c.target) return validTargets(G, pi, c.target).length > 0;
    return true;
  }
  function playCard(G, pi, i, opt) {
    opt = opt || {};
    if (!canPlay(G, pi, i)) return false;
    const p = G.players[pi], item = p.hand[i], c = getCard(item.id);
    if (c.type === 'creature') {
      const { row, col } = opt;
      if (row == null || !inZone(pi, col) || G.board[row][col]) return false;
      p.hand.splice(i, 1);
      ev(G, { type: 'play', pi, id: item.id });
      const u = placeUnit(G, pi, item.id, row, col, item.lvl);
      log(G, `${p.name} schiera ${c.name} ${'★'.repeat(item.lvl)}.`);
      const s = cardStats(item.id, item.lvl);
      if (s.play) runEffects(G, s.play, { pi, self: u.uid });
    } else {
      if (c.target && validTargets(G, pi, c.target).indexOf(opt.target) === -1) return false;
      p.hand.splice(i, 1);
      ev(G, { type: 'play', pi, id: item.id, target: opt.target || null });
      log(G, `${p.name} usa ${c.name}.`);
      runEffects(G, (cardStats(item.id, item.lvl).effects || c.effects), { pi, target: opt.target || null });
    }
    cleanup(G);
    return true;
  }

  /* turni che mancano prima di poter usare un potere (0 = pronto, Infinity = suprema già usata) */
  function powerWait(p, pw) {
    if (pw.once) return p.ultUsed ? Infinity : Math.max(0, pw.cost + 1 - p.turns);
    return p.cd;
  }
  function getPower(p, key) { return p.kit.powers.find(x => x.key === key); }
  function canUsePower(G, pi, key) {
    const p = G.players[pi], pw = getPower(p, key);
    if (!pw || G.over || G.current !== pi || powerWait(p, pw) > 0) return false;
    if (pw.target) return validTargets(G, pi, pw.target).length > 0;
    const sm = pw.effects.find(e => e.t === 'summon');
    if (sm) return !!autoCell(G, pi, sm.id);
    if (pw.effects.some(e => e.t === 'act' || e.t === 'buff')) return unitsOf(G, pi).length > 0;
    return true;
  }
  function usePower(G, pi, key, target) {
    if (!canUsePower(G, pi, key)) return false;
    const p = G.players[pi], pw = getPower(p, key);
    if (pw.target && validTargets(G, pi, pw.target).indexOf(target) === -1) return false;
    if (pw.once) p.ultUsed = true; else p.cd = Math.max(1, pw.cost);
    ev(G, { type: 'power', pi, key, target: target || null });
    log(G, `${p.name} usa ${pw.name}.`);
    runEffects(G, pw.effects, { pi, target: target || null });
    return true;
  }

  function apply(G, pi, a) {
    switch (a.t) {
      case 'play': return playCard(G, pi, a.i, a);
      case 'power': return usePower(G, pi, a.k, a.target);
    }
    return false;
  }
  function legalActions(G, pi) {
    const acts = [], p = G.players[pi];
    if (G.over || G.current !== pi) return acts;
    const cells = emptyCells(G, pi);
    const seen = {};
    p.hand.forEach((item, i) => {
      const key = item.id + '@' + item.lvl;
      if (seen[key] || !canPlay(G, pi, i)) return;
      seen[key] = 1;
      const c = getCard(item.id);
      if (c.type === 'creature') cells.forEach(cell => acts.push({ t: 'play', i, row: cell.row, col: cell.col }));
      else if (c.target) validTargets(G, pi, c.target).forEach(t => acts.push({ t: 'play', i, target: t }));
      else acts.push({ t: 'play', i });
    });
    p.kit.powers.forEach(pw => {
      if (!canUsePower(G, pi, pw.key)) return;
      if (pw.target) validTargets(G, pi, pw.target).forEach(t => acts.push({ t: 'power', k: pw.key, target: t }));
      else acts.push({ t: 'power', k: pw.key });
    });
    return acts;
  }

  function clone(G) { return JSON.parse(JSON.stringify(G)); }

  return {
    createGame, endTurn, passTurn, autoPhase, autoOrder, unitAct, autoTarget, apply, legalActions, clone,
    playCard, usePower, canPlay, canUsePower, getPower, powerWait, validTargets, findUnit, refToUnit,
    emptyCells, unitsOf, eachUnit, has, shuffle, inZone, dir,
  };
})();
