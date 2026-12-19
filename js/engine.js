'use strict';
/* ==========================================================
   RYSE OF LEGENDS — motore di gioco (nessun accesso al DOM)
   Lo stato è un oggetto JSON puro: si può clonare per l'IA.
   Le carte in mano e nel mazzo sono {id, lvl}.
   ========================================================== */

const ROWS = 3;          // profondità: 0 = prima linea (verso il centro), 2 = retrovia
const COLS = 4;          // corsie (righe orizzontali del campo)
const MAX_HAND = 10;
const MAX_MANA = 10;

const Engine = (() => {

  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function emptyBoard() { const b = []; for (let r = 0; r < ROWS; r++) b.push(Array(COLS).fill(null)); return b; }
  function frontmost(b, lane) { for (let r = 0; r < ROWS; r++) if (b[r][lane]) return b[r][lane]; return null; }
  function isFrontmost(b, row, lane) { for (let r = 0; r < row; r++) if (b[r][lane]) return false; return true; }
  function neighbors(row, col) { return [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]].filter(([r, c]) => r >= 0 && r < ROWS && c >= 0 && c < COLS); }
  function has(u, k) { return u.kw.indexOf(k) !== -1; }

  /* ---------- creazione partita ---------- */
  function createPlayer(cfg) {
    const kit = buildHeroKit(cfg.hero, cfg.level || 1);
    const hp = kit.maxHp + (cfg.hpBonus || 0);
    return {
      name: cfg.name, hero: cfg.hero, level: kit.level, portrait: cfg.portrait || kit.portrait, kit,
      hp, maxHp: hp, mana: 0, maxMana: 0, powerUsed: false, ultUsed: false, fatigue: 0,
      deck: shuffle(cfg.deck.map(x => ({ id: x.id, lvl: x.lvl || 1 }))), hand: [], board: emptyBoard(),
      isAI: !!cfg.isAI, difficulty: cfg.difficulty || 'normal',
    };
  }

  function createGame(cfg) {
    const G = {
      players: [createPlayer(cfg.p0), createPlayer(cfg.p1)],
      current: 0, turn: 1, over: false, winner: null,
      mode: cfg.mode || 'quick', nextUid: 1, events: [], log: [],
    };
    for (let i = 0; i < 3; i++) draw(G, 0);
    for (let i = 0; i < 5; i++) draw(G, 1);
    G.players[1].hand.push({ id: 'cristallo', lvl: 1 });
    G.players[1].hand.push({ id: 'cristallo', lvl: 1 });   // chi gioca per secondo riceve due cristalli
    for (let pi = 0; pi < 2; pi++) {
      const k = G.players[pi].kit;
      if (k.battleStart.length) runEffects(G, k.battleStart, { pi, self: null });
    }
    startTurn(G);
    return G;
  }

  function ev(G, e) { G.events.push(e); }
  function log(G, s) { G.log.push(s); if (G.log.length > 60) G.log.shift(); }
  function unitName(u) { return getCard(u.id).name; }

  /* ---------- pesca ---------- */
  function draw(G, pi) {
    const p = G.players[pi];
    if (!p.deck.length) {
      p.fatigue++;
      p.hp -= p.fatigue;
      ev(G, { type: 'dmg', ref: 'h' + pi, n: p.fatigue });
      log(G, `${p.name} non ha più carte: subisce ${p.fatigue} danni da fatica.`);
      return;
    }
    const item = p.deck.pop();
    if (p.hand.length >= MAX_HAND) {
      log(G, `${p.name} ha la mano piena: ${getCard(item.id).name} viene bruciata.`);
      ev(G, { type: 'burn', pi, id: item.id });
      return;
    }
    p.hand.push(item);
    ev(G, { type: 'draw', pi });
  }

  /* ---------- turni ---------- */
  function startTurn(G) {
    const pi = G.current, p = G.players[pi];
    p.maxMana = Math.min(MAX_MANA, p.maxMana + 1);
    p.mana = p.maxMana;
    p.powerUsed = false;
    eachUnit(G, pi, (u) => {
      u.actions = has(u, 'furia') ? 2 : 1;
      if (has(u, 'rigenera') && u.hp < u.maxHp) heal(G, 'u' + u.uid, 2);
      const s = cardStats(u.id, u.lvl);
      if (s.turn) runEffects(G, s.turn, { pi, self: u.uid });
    });
    if (p.kit.turnStart.length) runEffects(G, p.kit.turnStart, { pi, self: null });
    if (!(G.turn === 1 && pi === 0)) draw(G, pi);   // chi inizia non pesca al primo turno
    ev(G, { type: 'turn', pi });
    cleanup(G);
  }

  function endTurn(G) {
    if (G.over) return;
    const pi = G.current;
    eachUnit(G, pi, (u) => { if (u.wait > 0) { u.wait--; if (u.wait === 0) u.frozen = false; } });
    G.current = 1 - pi;
    if (G.current === 0) G.turn++;
    startTurn(G);
  }

  /* ---------- utilità tabellone ---------- */
  function eachUnit(G, pi, fn) {
    const b = G.players[pi].board;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (b[r][c]) fn(b[r][c], r, c);
  }
  function unitsOf(G, pi) { const a = []; eachUnit(G, pi, u => a.push(u)); return a; }
  function findUnit(G, uid) {
    for (let pi = 0; pi < 2; pi++) {
      const b = G.players[pi].board;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const u = b[r][c];
        if (u && u.uid === uid) return { u, pi, row: r, col: c };
      }
    }
    return null;
  }
  function refToUnit(G, ref) { return ref && ref[0] === 'u' ? findUnit(G, +ref.slice(1)) : null; }
  function emptyCells(G, pi) {
    const a = [], b = G.players[pi].board;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!b[r][c]) a.push({ row: r, col: c });
    return a;
  }
  function isReady(u) { return u.wait === 0 && u.actions > 0; }

  function makeUnit(G, id, pi, lvl) {
    const c = getCard(id), s = cardStats(id, lvl);
    const u = {
      uid: G.nextUid++, id, lvl: lvl || 1, owner: pi, atk: s.atk, hp: s.hp, maxHp: s.hp,
      kw: s.kw.slice(), shield: s.kw.indexOf('scudo') !== -1,
      wait: s.kw.indexOf('rapido') !== -1 ? 0 : 1, frozen: false,
      actions: s.kw.indexOf('furia') !== -1 ? 2 : 1, buffed: false,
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
    G.players[pi].board[row][col] = u;
    ev(G, { type: 'summon', ref: 'u' + u.uid });
    return u;
  }

  /* posto migliore per una pedina evocata */
  function autoCell(G, pi, id) {
    const c = getCard(id);
    const prefBack = c.kw.indexOf('distanza') !== -1;
    const order = [1, 2, 0, 3];
    const rows = prefBack ? [2, 1, 0] : [0, 1, 2];
    const b = G.players[pi].board;
    for (const r of rows) for (const col of order) if (!b[r][col]) return { row: r, col };
    return null;
  }

  /* ---------- bersagli ---------- */
  function validTargets(G, pi, spec) {
    if (!spec) return [];
    const opi = 1 - pi, res = [];
    const add = (p, units, hero) => {
      if (units) eachUnit(G, p, u => res.push('u' + u.uid));
      if (hero) res.push('h' + p);
    };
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

  function lanes(col) { return [col - 1, col, col + 1].filter(c => c >= 0 && c < COLS); }

  function reachesHero(G, pi, u, row, col) {
    if (has(u, 'muro') || u.atk <= 0) return false;
    if (has(u, 'volare')) return true;
    if (!has(u, 'distanza') && !isFrontmost(G.players[pi].board, row, col)) return false;
    const ob = G.players[1 - pi].board;
    return lanes(col).every(c => !frontmost(ob, c));
  }

  function attackTargets(G, uid) {
    const f = findUnit(G, uid);
    if (!f || !isReady(f.u) || G.current !== f.pi) return [];
    const { u, pi, row, col } = f;
    if (has(u, 'muro')) return [];
    const opi = 1 - pi, ob = G.players[opi].board;
    const ranged = has(u, 'distanza'), flying = has(u, 'volare');
    if (!ranged && !flying && !isFrontmost(G.players[pi].board, row, col)) return [];
    const res = [];
    if (ranged || flying) eachUnit(G, opi, e => res.push('u' + e.uid));
    else lanes(col).forEach(c => { const fm = frontmost(ob, c); if (fm) res.push('u' + fm.uid); });
    if (reachesHero(G, pi, u, row, col)) res.push('h' + opi);
    return res;
  }

  function moveCells(G, uid) {
    const f = findUnit(G, uid);
    if (!f || !isReady(f.u) || G.current !== f.pi) return [];
    const b = G.players[f.pi].board, res = [];
    neighbors(f.row, f.col).forEach(([r, c]) => { if (!b[r][c]) res.push({ row: r, col: c }); });
    return res;
  }

  /* ---------- danni e cure ---------- */
  function dealDamage(G, ref, n, src) {
    if (n <= 0) return 0;
    let dealt = 0;
    if (ref[0] === 'h') {
      const p = G.players[+ref[1]];
      p.hp -= n; dealt = n;
      ev(G, { type: 'dmg', ref, n });
    } else {
      const f = refToUnit(G, ref);
      if (!f) return 0;
      const u = f.u;
      if (u.shield) { u.shield = false; ev(G, { type: 'shield', ref }); return 0; }
      u.hp -= n; dealt = n;
      ev(G, { type: 'dmg', ref, n });
      if (src && src.uid) {
        const s = findUnit(G, src.uid);
        if (s && has(s.u, 'veleno') && u.hp > 0) { u.hp = 0; ev(G, { type: 'poison', ref }); }
      }
    }
    if (src && src.uid && dealt > 0) {
      const s = findUnit(G, src.uid);
      if (s && has(s.u, 'vampiro')) heal(G, 'h' + s.pi, dealt);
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
      case 'enemyFrontRow': { const ob = G.players[opi].board, a = []; for (let c = 0; c < COLS; c++) { const f = frontmost(ob, c); if (f) a.push('u' + f.uid); } return a; }
      case 'adjacent': {
        const f = ctx.self && findUnit(G, ctx.self);
        if (!f) return [];
        const b = G.players[pi].board, res = [];
        neighbors(f.row, f.col).forEach(([r, c]) => { if (b[r][c]) res.push('u' + b[r][c].uid); });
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
      const src = { pi: ctx.pi, uid: null };
      const p = G.players[ctx.pi];
      switch (e.t) {
        case 'dmg': resolveRefs(G, e.to, ctx).forEach(r => dealDamage(G, r, e.n, src)); break;
        case 'heal': resolveRefs(G, e.to, ctx).forEach(r => heal(G, r, e.n)); break;
        case 'buff': resolveRefs(G, e.to, ctx).forEach(r => {
          const f = refToUnit(G, r); if (!f) return;
          f.u.atk += e.atk || 0; f.u.hp += e.hp || 0; f.u.maxHp += e.hp || 0; f.u.buffed = true;
          ev(G, { type: 'buff', ref: r, atk: e.atk || 0, hp: e.hp || 0 });
        }); break;
        case 'destroy': resolveRefs(G, e.to, ctx).forEach(r => {
          const f = refToUnit(G, r); if (!f) return;
          f.u.hp = 0; ev(G, { type: 'destroy', ref: r });
        }); break;
        case 'shield': resolveRefs(G, e.to, ctx).forEach(r => {
          const f = refToUnit(G, r); if (!f) return;
          f.u.shield = true; ev(G, { type: 'shieldUp', ref: r });
        }); break;
        case 'freeze': resolveRefs(G, e.to, ctx).forEach(r => {
          const f = refToUnit(G, r); if (!f) return;
          f.u.wait = Math.min(2, f.u.wait + 1); f.u.frozen = true;
          ev(G, { type: 'freeze', ref: r });
        }); break;
        case 'ready': resolveRefs(G, e.to, ctx).forEach(r => {
          const f = refToUnit(G, r); if (!f) return;
          f.u.wait = 0; f.u.frozen = false; f.u.actions = Math.max(f.u.actions, has(f.u, 'furia') ? 2 : 1);
        }); break;
        case 'draw': for (let i = 0; i < e.n; i++) draw(G, ctx.pi); break;
        case 'mana': p.mana += e.n; break;
        case 'maxmana': p.maxMana = Math.min(MAX_MANA, p.maxMana + e.n); break;
        case 'maxhp': p.maxHp += e.n; p.hp += e.n; ev(G, { type: 'heal', ref: 'h' + ctx.pi, n: e.n }); break;
        case 'summon':
          for (let i = 0; i < e.n; i++) {
            const cell = autoCell(G, ctx.pi, e.id);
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
      for (let pi = 0; pi < 2; pi++) {
        const b = G.players[pi].board;
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const u = b[r][c];
          if (u && u.hp <= 0) { dead.push({ u, pi }); b[r][c] = null; }
        }
      }
      if (!dead.length) break;
      for (const d of dead) { ev(G, { type: 'death', ref: 'u' + d.u.uid }); log(G, `${unitName(d.u)} muore.`); }
      for (const d of dead) {
        const s = cardStats(d.u.id, d.u.lvl);
        if (s.death) runEffects(G, s.death, { pi: d.pi, self: null });
        const k = G.players[d.pi].kit;
        if (k.allyDeath.length && !getCard(d.u.id).token) runEffects(G, k.allyDeath, { pi: d.pi, self: null });
      }
    }
    checkWin(G);
  }

  function checkWin(G) {
    if (G.over) return;
    const d0 = G.players[0].hp <= 0, d1 = G.players[1].hp <= 0;
    if (d0 || d1) {
      G.over = true;
      G.winner = d0 && d1 ? -1 : (d0 ? 1 : 0);
      ev(G, { type: 'gameover', winner: G.winner });
    }
  }

  /* ---------- azioni del giocatore ---------- */
  function canPlay(G, pi, i) {
    const p = G.players[pi], item = p.hand[i];
    if (!item || G.over || G.current !== pi) return false;
    const c = getCard(item.id);
    if (c.cost > p.mana) return false;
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
      if (row == null || p.board[row][col]) return false;
      p.mana -= c.cost; p.hand.splice(i, 1);
      ev(G, { type: 'play', pi, id: item.id });
      const u = placeUnit(G, pi, item.id, row, col, item.lvl);
      log(G, `${p.name} schiera ${c.name} ${'★'.repeat(item.lvl)}.`);
      const s = cardStats(item.id, item.lvl);
      if (s.play) runEffects(G, s.play, { pi, self: u.uid });
    } else {
      if (c.target && validTargets(G, pi, c.target).indexOf(opt.target) === -1) return false;
      p.mana -= c.cost; p.hand.splice(i, 1);
      ev(G, { type: 'play', pi, id: item.id, target: opt.target || null });
      log(G, `${p.name} usa ${c.name}.`);
      runEffects(G, c.effects, { pi, target: opt.target || null });
    }
    cleanup(G);
    return true;
  }

  function getPower(p, key) { return p.kit.powers.find(x => x.key === key); }

  function canUsePower(G, pi, key) {
    const p = G.players[pi], pw = getPower(p, key);
    if (!pw || G.over || G.current !== pi || p.mana < pw.cost) return false;
    if (pw.once ? p.ultUsed : p.powerUsed) return false;
    if (pw.target) return validTargets(G, pi, pw.target).length > 0;
    if (pw.effects.some(e => e.t === 'summon')) return emptyCells(G, pi).length > 0;
    return true;
  }

  function usePower(G, pi, key, target) {
    if (!canUsePower(G, pi, key)) return false;
    const p = G.players[pi], pw = getPower(p, key);
    if (pw.target && validTargets(G, pi, pw.target).indexOf(target) === -1) return false;
    p.mana -= pw.cost;
    if (pw.once) p.ultUsed = true; else p.powerUsed = true;
    ev(G, { type: 'power', pi, key, target: target || null });
    log(G, `${p.name} usa ${pw.name}.`);
    runEffects(G, pw.effects, { pi, target: target || null });
    return true;
  }

  function attack(G, uid, target) {
    if (attackTargets(G, uid).indexOf(target) === -1) return false;
    const f = findUnit(G, uid), u = f.u;
    u.actions--;
    const tName = target[0] === 'h' ? G.players[+target[1]].name : unitName(refToUnit(G, target).u);
    log(G, `${unitName(u)} attacca ${tName}.`);
    ev(G, { type: 'attack', ref: 'u' + uid, target });
    const tf = refToUnit(G, target);
    const retaliate = tf && !has(u, 'distanza');
    const tAtk = tf ? tf.u.atk : 0, tUid = tf ? tf.u.uid : null;
    dealDamage(G, target, u.atk, { pi: f.pi, uid });
    if (retaliate && tAtk > 0 && findUnit(G, uid)) dealDamage(G, 'u' + uid, tAtk, { pi: 1 - f.pi, uid: tUid });
    cleanup(G);
    return true;
  }

  function move(G, uid, row, col) {
    if (!moveCells(G, uid).some(m => m.row === row && m.col === col)) return false;
    const f = findUnit(G, uid), b = G.players[f.pi].board;
    b[f.row][f.col] = null; b[row][col] = f.u; f.u.actions = 0;
    ev(G, { type: 'move', ref: 'u' + uid });
    return true;
  }

  function apply(G, pi, a) {
    switch (a.t) {
      case 'play': return playCard(G, pi, a.i, a);
      case 'power': return usePower(G, pi, a.k, a.target);
      case 'atk': return attack(G, a.uid, a.target);
      case 'move': return move(G, a.uid, a.row, a.col);
    }
    return false;
  }

  function legalActions(G, pi) {
    const acts = [], p = G.players[pi];
    if (G.over || G.current !== pi) return acts;
    p.hand.forEach((item, i) => {
      if (!canPlay(G, pi, i)) return;
      const c = getCard(item.id);
      if (c.type === 'creature') emptyCells(G, pi).forEach(cell => acts.push({ t: 'play', i, row: cell.row, col: cell.col }));
      else if (c.target) validTargets(G, pi, c.target).forEach(t => acts.push({ t: 'play', i, target: t }));
      else acts.push({ t: 'play', i });
    });
    p.kit.powers.forEach(pw => {
      if (!canUsePower(G, pi, pw.key)) return;
      if (pw.target) validTargets(G, pi, pw.target).forEach(t => acts.push({ t: 'power', k: pw.key, target: t }));
      else acts.push({ t: 'power', k: pw.key });
    });
    eachUnit(G, pi, u => {
      if (!isReady(u)) return;
      attackTargets(G, u.uid).forEach(t => acts.push({ t: 'atk', uid: u.uid, target: t }));
      moveCells(G, u.uid).forEach(m => acts.push({ t: 'move', uid: u.uid, row: m.row, col: m.col }));
    });
    return acts;
  }

  function clone(G) { return JSON.parse(JSON.stringify(G)); }

  return {
    createGame, endTurn, apply, legalActions, clone, playCard, usePower, attack, move,
    canPlay, canUsePower, getPower, validTargets, attackTargets, moveCells, findUnit, refToUnit,
    emptyCells, isReady, unitsOf, eachUnit, reachesHero, has, shuffle, isFrontmost,
  };
})();
