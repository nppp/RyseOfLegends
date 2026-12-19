'use strict';
/* ==========================================================
   RYSE OF LEGENDS — schermata di battaglia
   ========================================================== */

const Battle = (() => {
  let G = null, cfg = null, onEnd = null;
  let sel = null;                 // {kind:'hand', i} | {kind:'unit', uid} | {kind:'power'}
  let hl = { refs: [], cells: [] };
  let busy = false, viewer = 0, finished = false;
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- avvio ---------- */
  function start(gameCfg, endCb) {
    cfg = gameCfg; onEnd = endCb; finished = false;
    G = Engine.createGame(gameCfg);
    G.events = [];
    viewer = 0; sel = null; hl = { refs: [], cells: [] }; busy = false;
    $('log').innerHTML = '';
    hideTip();
    App.show('battle');
    render();
    afterTurnStart();
  }

  function isHumanTurn() {
    return G && !G.over && !busy && !G.players[G.current].isAI && G.current === viewer;
  }

  async function afterTurnStart() {
    if (G.over) return finish();
    const p = G.players[G.current];
    if (p.isAI) { runAI(); return; }
    if (G.mode === 'hotseat') {
      await passScreen(p);
      viewer = G.current;
      render();
    }
    banner(G.mode === 'hotseat' ? `Turno di ${p.name}` : 'Il tuo turno');
  }

  function passScreen(p) {
    return new Promise(res => {
      App.overlay(`<div class="pass">
        <div class="pass-icon">${p.portrait}</div>
        <h2>Tocca a ${R.esc(p.name)}</h2>
        <p>Passa il dispositivo. L'altro giocatore non deve guardare la mano!</p>
        <button class="btn big primary" id="pass-ok">Sono pronto</button></div>`);
      $('pass-ok').onclick = () => { App.closeOverlay(); res(); };
    });
  }

  /* ---------- rendering ---------- */
  function heroCol(pi, isMe) {
    const p = G.players[pi];
    const hpPct = Math.max(0, p.hp) / p.maxHp * 100;
    let mana = '';
    for (let i = 0; i < Math.max(p.maxMana, p.mana); i++) mana += `<span class="gem ${i < p.mana ? 'full' : ''}"></span>`;
    const myTurn = G.current === pi && !G.over;
    const targetable = hl.refs.indexOf('h' + pi) !== -1;
    const powers = p.kit.powers.map(pw => {
      const can = isMe && isHumanTurn() && Engine.canUsePower(G, pi, pw.key);
      const used = pw.once ? p.ultUsed : p.powerUsed;
      const selP = sel && sel.kind === 'power' && sel.key === pw.key && isMe;
      return `<button class="power ${pw.once ? 'ult' : ''} ${can ? 'usable' : ''} ${selP ? 'selected' : ''} ${used ? 'used' : ''}" data-power="${pi}:${pw.key}" ${isMe ? `data-mypower="${pw.key}"` : ''}>
        <span class="power-cost">${pw.cost}</span><span class="power-icon">${pw.icon}</span><span class="power-name">${R.esc(pw.name)}</span></button>`;
    }).join('');
    return `
      <div class="hero-name">${R.esc(p.name)}</div>
      <div class="hero-class">${FACTIONS[p.hero].icon} ${FACTIONS[p.hero].name} · Liv. ${p.level}</div>
      <div class="hero ${myTurn ? 'active' : ''} ${targetable ? 'target' : ''}" data-ref="h${pi}">
        <div class="hero-figure" style="--cc:${FACTIONS[p.hero].color}"><span>${p.portrait}</span></div>
        <div class="hero-hp ${p.hp <= 10 ? 'low' : ''}">${Math.max(0, p.hp)}</div>
      </div>
      <div class="hp-bar"><div style="width:${hpPct}%"></div></div>
      <div class="mana-row" title="Mana"><span class="mana-num">💧 ${p.mana}/${p.maxMana}</span><div class="gems">${mana}</div></div>
      <div class="powers">${powers}</div>
      ${!isMe ? `<div class="mini-hand" title="Carte in mano">${p.hand.map(() => '<span class="mini-back"></span>').join('')}</div><div class="pile">🂠 ${p.deck.length} nel mazzo</div>` : ''}`;
  }

  /* lato del campo: 4 corsie (righe) × 3 caselle; a sinistra la prima linea è a destra */
  function sideHtml(pi, isLeft) {
    const p = G.players[pi];
    const isMe = pi === viewer;
    const depths = isLeft ? [2, 1, 0] : [0, 1, 2];
    let h = '';
    for (let lane = 0; lane < COLS; lane++) {
      for (const r of depths) {
        const u = p.board[r][lane];
        const cellHl = hl.cells.some(x => x.pi === pi && x.row === r && x.col === lane);
        let inner = '';
        if (u) {
          const ready = isMe && isHumanTurn() && Engine.isReady(u) && (Engine.attackTargets(G, u.uid).length || Engine.moveCells(G, u.uid).length);
          inner = R.unit(u, { ready, side: isLeft ? 'ally' : 'enemy' });
          if (hl.refs.indexOf('u' + u.uid) !== -1) inner = inner.replace('class="unit', 'class="unit target');
          if (sel && sel.kind === 'unit' && sel.uid === u.uid) inner = inner.replace('class="unit', 'class="unit selected');
        }
        h += `<div class="cell d${r} ${cellHl ? 'hl' : ''}" data-cell="${pi},${r},${lane}">${inner}</div>`;
      }
    }
    return h;
  }

  function render() {
    if (!G) return;
    const me = viewer, op = 1 - viewer;
    $('hero-left').innerHTML = heroCol(me, true);
    $('hero-right').innerHTML = heroCol(op, false);
    $('side-left').innerHTML = sideHtml(me, true);
    $('side-right').innerHTML = sideHtml(op, false);
    const p = G.players[me];
    const human = isHumanTurn();
    let slots = '';
    for (let i = 0; i < MAX_HAND; i++) {
      const item = p.hand[i];
      if (!item) { slots += '<div class="slot empty"><span>✦</span></div>'; continue; }
      const playable = human && Engine.canPlay(G, me, i);
      const selected = sel && sel.kind === 'hand' && sel.i === i;
      slots += `<div class="slot ${playable ? 'playable' : ''} ${selected ? 'selected' : ''}" data-hand="${i}">${R.card(item.id, item.lvl, { extraClass: 'in-hand' })}</div>`;
    }
    $('hand').innerHTML = slots;
    $('deck-pile').innerHTML = `<div class="pile-card">${R.cardBack()}<div class="pile-count">${p.deck.length}</div></div>
      <div class="mana-orb" title="Mana disponibile"><b>${p.mana}</b><small>/${p.maxMana}</small></div>`;
    $('actions').innerHTML = `<button class="btn end-turn ${human ? 'pulse' : ''}" id="btn-end" ${human ? '' : 'disabled'}>${human ? 'Fine turno' : (G.over ? 'Fine' : 'Turno nemico…')}</button>`;
    $('turn-label').textContent = G.over ? 'Partita terminata' :
      `Turno ${G.turn} · ${G.current === viewer ? (G.mode === 'hotseat' ? G.players[G.current].name : 'Tocca a te') : G.players[G.current].name}`;
    $('log').innerHTML = G.log.slice(-40).map(s => `<div>${R.esc(s)}</div>`).join('');
    $('log').scrollTop = 1e6;
  }

  /* ---------- tooltip ---------- */
  let tipKey = null;
  function tipContent(el) {
    if (!G) return null;
    const h = el.closest('[data-hand]');
    if (h) {
      const i = +h.dataset.hand, item = G.players[viewer].hand[i];
      if (!item) return null;
      return { key: 'c' + i + item.id + item.lvl, html: R.tipCard(item.id, item.lvl, isHumanTurn() ? Engine.canPlay(G, viewer, i) : undefined) };
    }
    const pw = el.closest('[data-power]');
    if (pw) { const [pi, k] = pw.dataset.power.split(':'); const p = G.players[+pi]; return { key: 'p' + pw.dataset.power + p.powerUsed + p.ultUsed, html: R.tipPower(p, k) }; }
    const r = el.closest('[data-ref]');
    if (r) {
      const ref = r.dataset.ref;
      if (ref[0] === 'h') { const p = G.players[+ref[1]]; return { key: ref + p.hp + p.mana, html: R.tipHero(p) }; }
      const f = Engine.refToUnit(G, ref);
      if (f) return { key: ref + f.u.hp + f.u.atk + f.u.wait + f.u.shield + f.u.actions, html: R.tipUnit(f.u, f.pi === viewer) };
    }
    return null;
  }
  function placeTip(x, y) {
    const t = $('tooltip'), w = t.offsetWidth, hh = t.offsetHeight;
    let left = x + 18, top = y + 16;
    if (left + w > window.innerWidth - 8) left = x - w - 18;
    if (top + hh > window.innerHeight - 8) top = Math.max(8, window.innerHeight - hh - 8);
    t.style.left = Math.max(8, left) + 'px'; t.style.top = top + 'px';
  }
  function showTip(el, x, y) {
    const c = tipContent(el);
    if (!c) return hideTip();
    const t = $('tooltip');
    if (c.key !== tipKey) { t.innerHTML = c.html; tipKey = c.key; }
    t.classList.add('show');
    const slot = el.closest('[data-hand]');
    if (slot) {
      // accanto alla carta ingrandita, non sopra
      requestAnimationFrame(() => {
        const r = slot.getBoundingClientRect(), w = t.offsetWidth;
        const left = r.right + 10 + w < window.innerWidth ? r.right + 10 : r.left - w - 10;
        t.style.left = Math.max(8, left) + 'px';
        t.style.top = Math.max(8, Math.min(r.top, window.innerHeight - t.offsetHeight - 8)) + 'px';
      });
      return;
    }
    placeTip(x, y);
  }
  function hideTip() { tipKey = null; const t = $('tooltip'); if (t) t.classList.remove('show'); }

  /* ---------- effetti visivi ---------- */
  function snapshot() {
    const m = {};
    document.querySelectorAll('#screen-battle [data-ref]').forEach(el => { m[el.dataset.ref] = el.getBoundingClientRect(); });
    return m;
  }
  function elFor(ref) { return document.querySelector(`#screen-battle [data-ref="${ref}"]`); }
  function rectFor(ref, snap) { const el = elFor(ref); return el ? el.getBoundingClientRect() : snap[ref]; }

  function floater(rect, text, cls) {
    if (!rect) return;
    const d = document.createElement('div');
    d.className = 'floater ' + cls;
    d.textContent = text;
    d.style.left = (rect.left + rect.width / 2) + 'px';
    d.style.top = (rect.top + rect.height / 2) + 'px';
    $('fx').appendChild(d);
    setTimeout(() => d.remove(), 1300);
  }
  function pulse(ref, cls) {
    const el = elFor(ref); if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 600);
  }

  function animate(events, snap) {
    let delay = 0;
    for (const e of events) {
      switch (e.type) {
        case 'attack': {
          const el = elFor(e.ref), a = rectFor(e.ref, snap), b = rectFor(e.target, snap);
          if (el && a && b && el.animate) {
            const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
            el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx * 0.55}px,${dy * 0.55}px) scale(1.08)` }, { transform: 'translate(0,0)' }],
              { duration: 380, easing: 'ease-in-out' });
          }
          delay = 180;
          break;
        }
        case 'dmg': setTimeout(() => { floater(rectFor(e.ref, snap), '-' + e.n, 'dmg'); pulse(e.ref, 'hit'); }, delay); break;
        case 'heal': setTimeout(() => floater(rectFor(e.ref, snap), '+' + e.n, 'heal'), delay); break;
        case 'buff': setTimeout(() => { floater(rectFor(e.ref, snap), `+${e.atk}/+${e.hp}`, 'buff'); pulse(e.ref, 'glow'); }, delay); break;
        case 'shield': setTimeout(() => floater(rectFor(e.ref, snap), '🔰 Parato!', 'buff'), delay); break;
        case 'shieldUp': setTimeout(() => pulse(e.ref, 'glow'), delay); break;
        case 'freeze': setTimeout(() => floater(rectFor(e.ref, snap), '❄️', 'freeze'), delay); break;
        case 'poison': setTimeout(() => floater(rectFor(e.ref, snap), '☠️', 'dmg'), delay + 100); break;
        case 'death': setTimeout(() => floater(snap[e.ref] || rectFor(e.ref, snap), '💥', 'death'), delay + 120); break;
        case 'summon': setTimeout(() => pulse(e.ref, 'spawn'), 0); break;
        case 'burn': if (e.pi === viewer) toast(`Mano piena: ${getCard(e.id).name} è stata bruciata.`); break;
      }
    }
  }

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }
  function banner(msg) {
    const b = $('banner');
    b.textContent = msg; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }

  async function showPlayedCard(pi, a) {
    const p = G.players[pi];
    let c = null, label = '';
    if (a.t === 'play') { c = getCard(p.hand[a.i].id); if (c.type === 'creature') return; label = `${p.name} usa`; }
    if (a.t === 'power') { const pw = Engine.getPower(p, a.k); label = `${p.name}: ${pw.icon} ${pw.name}`; }
    if (!c && !label) return;
    const d = document.createElement('div');
    d.className = 'played-card';
    d.innerHTML = `<div class="played-label">${R.esc(label)}</div>` + (c ? R.card(c.id, 1) : '');
    $('fx').appendChild(d);
    if (a.target) { const el = elFor(a.target); if (el) el.classList.add('aimed'); }
    await sleep(c ? 1000 : 600);
    d.remove();
    document.querySelectorAll('.aimed').forEach(el => el.classList.remove('aimed'));
  }

  /* ---------- azioni ---------- */
  async function perform(pi, a, showCard) {
    if (showCard) await showPlayedCard(pi, a);
    const snap = snapshot();
    const ok = Engine.apply(G, pi, a);
    const events = G.events.splice(0);
    clearSel();
    hideTip();
    render();
    animate(events, snap);
    if (G.over) { await sleep(900); finish(); }
    return ok;
  }

  async function endTurnNow() {
    if (G.over) return;
    clearSel();
    const snap = snapshot();
    Engine.endTurn(G);
    const events = G.events.splice(0);
    render();
    animate(events, snap);
    if (G.over) { await sleep(900); return finish(); }
    afterTurnStart();
  }

  async function runAI() {
    busy = true;
    render();
    await sleep(700);
    let guard = 0;
    while (!G.over && guard++ < 40) {
      const pi = G.current;
      await sleep(30);
      const a = AI.choose(G, pi);
      if (!a) break;
      const showCard = a.t === 'play' || a.t === 'power';
      await perform(pi, a, showCard);
      await sleep(a.t === 'atk' ? 700 : a.t === 'play' ? 650 : 450);
    }
    busy = false;
    if (!G.over) await endTurnNow();
  }

  function clearSel() { sel = null; hl = { refs: [], cells: [] }; }

  function select(newSel) {
    sel = newSel; hl = { refs: [], cells: [] };
    const pi = viewer;
    if (!sel) { render(); return; }
    if (sel.kind === 'hand') {
      const c = getCard(G.players[pi].hand[sel.i].id);
      if (c.type === 'creature') hl.cells = Engine.emptyCells(G, pi).map(x => ({ pi, row: x.row, col: x.col }));
      else hl.refs = Engine.validTargets(G, pi, c.target);
    } else if (sel.kind === 'power') {
      hl.refs = Engine.validTargets(G, pi, Engine.getPower(G.players[pi], sel.key).target);
    } else if (sel.kind === 'unit') {
      hl.refs = Engine.attackTargets(G, sel.uid);
      hl.cells = Engine.moveCells(G, sel.uid).map(x => ({ pi, row: x.row, col: x.col }));
    }
    render();
  }

  function onHandClick(i) {
    if (!isHumanTurn()) return;
    if (sel && sel.kind === 'hand' && sel.i === i) return select(null);
    const p = G.players[viewer], c = getCard(p.hand[i].id);
    if (c.cost > p.mana) return toast('Mana insufficiente.');
    if (!Engine.canPlay(G, viewer, i)) return toast(c.type === 'creature' ? 'Non ci sono caselle libere.' : 'Nessun bersaglio valido.');
    if (c.type === 'spell' && !c.target) return perform(viewer, { t: 'play', i });
    select({ kind: 'hand', i });
  }

  function onPowerClick(key) {
    if (!isHumanTurn()) return;
    const p = G.players[viewer], pw = Engine.getPower(p, key);
    if (!pw) return;
    if (pw.once && p.ultUsed) return toast('Abilità suprema già usata in questa battaglia.');
    if (!pw.once && p.powerUsed) return toast('Potere già usato in questo turno.');
    if (p.mana < pw.cost) return toast('Mana insufficiente.');
    if (!Engine.canUsePower(G, viewer, key)) return toast('Non puoi usarlo ora.');
    if (sel && sel.kind === 'power' && sel.key === key) return select(null);
    if (!pw.target) return perform(viewer, { t: 'power', k: key });
    select({ kind: 'power', key });
  }

  function onRefClick(ref) {
    if (!isHumanTurn()) return false;
    if (sel && hl.refs.indexOf(ref) !== -1) {
      if (sel.kind === 'hand') perform(viewer, { t: 'play', i: sel.i, target: ref });
      else if (sel.kind === 'power') perform(viewer, { t: 'power', k: sel.key, target: ref });
      else if (sel.kind === 'unit') perform(viewer, { t: 'atk', uid: sel.uid, target: ref });
      return true;
    }
    const f = Engine.refToUnit(G, ref);
    if (f && f.pi === viewer && Engine.isReady(f.u)) {
      if (sel && sel.kind === 'unit' && sel.uid === f.u.uid) { select(null); return true; }
      if (Engine.attackTargets(G, f.u.uid).length || Engine.moveCells(G, f.u.uid).length) { select({ kind: 'unit', uid: f.u.uid }); return true; }
      toast('Questa creatura non ha bersagli raggiungibili.');
      return true;
    }
    if (f && f.pi === viewer && f.u.wait > 0) toast(f.u.frozen ? 'Creatura congelata: salta il turno.' : 'Appena schierata: potrà agire dal prossimo turno.');
    return false;
  }

  function onCellClick(pi, row, col) {
    if (!isHumanTurn() || !sel) return;
    if (!hl.cells.some(x => x.pi === pi && x.row === row && x.col === col)) return;
    if (sel.kind === 'hand') perform(viewer, { t: 'play', i: sel.i, row, col });
    else if (sel.kind === 'unit') perform(viewer, { t: 'move', uid: sel.uid, row, col });
  }

  function finish() {
    if (finished) return;
    finished = true; busy = false;
    render();
    if (onEnd) onEnd({ winner: G.winner, G });
  }

  function surrender() {
    if (!G || G.over) return;
    App.confirm('Vuoi davvero arrenderti?', () => {
      G.over = true;
      G.winner = G.mode === 'hotseat' ? 1 - G.current : 1;
      finish();
    });
  }

  /* ---------- input ---------- */
  function bind() {
    const root = $('screen-battle');
    root.addEventListener('click', (e) => {
      hideTip();
      if (e.target.closest('#btn-end')) { if (isHumanTurn()) endTurnNow(); return; }
      const mp = e.target.closest('[data-mypower]');
      if (mp) { onPowerClick(mp.dataset.mypower); return; }
      if (e.target.closest('#btn-surrender')) { surrender(); return; }
      const h = e.target.closest('[data-hand]');
      if (h) { onHandClick(+h.dataset.hand); return; }
      const r = e.target.closest('[data-ref]');
      if (r && onRefClick(r.dataset.ref)) return;
      const cell = e.target.closest('[data-cell]');
      if (cell && sel) {
        const before = sel;
        const [pi, row, col] = cell.dataset.cell.split(',').map(Number);
        onCellClick(pi, row, col);
        if (sel !== before) return;
      }
      if (sel) { select(null); return; }
      // su touch: un tocco senza azione mostra la spiegazione
      if (r || e.target.closest('[data-power]')) {
        const el = r || e.target.closest('[data-power]'), b = el.getBoundingClientRect();
        showTip(el, b.right - 10, b.top);
      }
    });
    root.addEventListener('contextmenu', (e) => { if (sel) { e.preventDefault(); select(null); } });
    root.addEventListener('mousemove', (e) => {
      const el = e.target.closest('[data-hand], [data-ref], [data-power]');
      if (el) showTip(el, e.clientX, e.clientY); else hideTip();
    });
    root.addEventListener('mouseleave', hideTip);
    document.addEventListener('keydown', (e) => {
      if (!$('screen-battle').classList.contains('active')) return;
      if (e.key === 'Escape') select(null);
      if ((e.key === 'e' || e.key === 'E') && isHumanTurn()) endTurnNow();
    });
  }

  return { start, bind, render, _state: () => G };
})();
