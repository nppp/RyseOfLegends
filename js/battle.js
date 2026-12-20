'use strict';
/* ==========================================================
   RYSE OF LEGENDS — schermata di battaglia
   Si trascinano (o si cliccano) le carte nelle 3 caselle vicine al
   proprio eroe; a "Fine turno" le creature avanzano e attaccano da sole.
   ========================================================== */

const Battle = (() => {
  let G = null, cfg = null, onEnd = null;
  let sel = null;                 // {kind:'hand', i} | {kind:'power', key}
  let hl = { refs: [], cells: [] };
  let busy = false, viewer = 0, finished = false, fast = false, auto = false, fastBeforeAuto = false;
  let drag = null;
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, auto ? ms * 0.3 : (fast ? ms * 0.45 : ms)));

  /* ---------- avvio ---------- */
  function start(gameCfg, endCb) {
    cfg = gameCfg; onEnd = endCb; finished = false;
    if (auto) { auto = false; fast = fastBeforeAuto; }
    G = Engine.createGame(gameCfg);
    G.events = [];
    viewer = 0; sel = null; hl = { refs: [], cells: [] }; busy = false;
    $('log').innerHTML = '';
    hideTip(); infoKey = null;
    App.show('battle');
    $('screen-battle').style.setProperty('--rows', G.rows);
    const bg = (gameCfg.bg || []).map(id => R.mapImage(id)).find(Boolean);
    const battleEl = document.querySelector('#screen-battle .battle');
    battleEl.classList.toggle('has-bg', !!bg);
    battleEl.style.backgroundImage = bg ? `url('${bg}')` : '';
    render();
    afterTurnStart();
  }

  function isHumanTurn() { return G && !G.over && !busy && !G.players[G.current].isAI && G.current === viewer; }

  async function afterTurnStart() {
    if (G.over) return finish();
    const p = G.players[G.current];
    if (p.isAI) { runAI(); return; }
    if (G.mode === 'hotseat') { await passScreen(p); viewer = G.current; render(); }
    if (auto && G.mode !== 'hotseat') {
      await sleep(500);
      // in automatico il computer gioca al posto tuo: schiera le creature, usa gli incantesimi e i poteri dell'eroe
      for (let n = 0; n < 30 && auto && isHumanTurn() && !G.over; n++) {
        const a = AI.choose(G, viewer);
        if (!a) break;
        const it = a.t === 'play' ? G.players[viewer].hand[a.i] : null;
        const r = await perform(viewer, a, a.t === 'power' || (it && getCard(it.id).type !== 'creature'));
        await sleep(Math.max(300, (r && r.d) || 0));
      }
      if (auto && isHumanTurn() && !G.over) endTurnNow();
      return;
    }
    banner(G.mode === 'hotseat' ? `Turno di ${p.name}` : 'Il tuo turno');
  }

  function passScreen(p) {
    return new Promise(res => {
      App.overlay(`<div class="pass"><div class="pass-icon">${p.portrait}</div><h2>Tocca a ${R.esc(p.name)}</h2>
        <p>Passa il dispositivo. L'altro giocatore non deve guardare la mano!</p>
        <button class="btn big primary" id="pass-ok">Sono pronto</button></div>`);
      $('pass-ok').onclick = () => { App.closeOverlay(); res(); };
    });
  }

  /* ---------- rendering ---------- */
  function heroCol(pi) {
    const p = G.players[pi], isMe = pi === viewer;
    const hpPct = Math.max(0, p.hp) / p.maxHp * 100;
    const myTurn = G.current === pi && !G.over;
    const targetable = hl.refs.indexOf('h' + pi) !== -1;
    const powers = p.kit.powers.map(pw => {
      const can = isMe && isHumanTurn() && Engine.canUsePower(G, pi, pw.key);
      const wait = Engine.powerWait(p, pw), used = wait === Infinity;
      const selP = sel && sel.kind === 'power' && sel.key === pw.key && isMe;
      return `<button class="power ${pw.once ? 'ult' : ''} ${can ? 'usable' : ''} ${selP ? 'selected' : ''} ${used ? 'used' : ''}" data-power="${pi}:${pw.key}" ${isMe ? `data-mypower="${pw.key}"` : ''}>
        <span class="power-cost ${wait ? 'waiting' : 'ready'}">${used ? '✓' : (wait ? '⌛' + wait : '✦')}</span><span class="power-icon">${pw.icon}</span><span class="power-name">${R.esc(pw.name)}</span></button>`;
    }).join('');
    const creaturesInHand = p.hand.filter(x => getCard(x.id).type === 'creature').length;
    return `
      <div class="hero-name">${R.esc(p.name)}</div>
      <div class="hero-class">${FACTIONS[p.hero].icon} ${FACTIONS[p.hero].name} · Liv. ${p.level}</div>
      <div class="hero ${myTurn ? 'active' : ''} ${targetable ? 'target' : ''}" data-ref="h${pi}">
        <div class="hero-figure" style="--cc:${FACTIONS[p.hero].color}">${p.portrait === p.kit.portrait ? R.heroArt(p.hero, p.portrait) : `<span>${p.portrait}</span>`}</div>
        <div class="hero-hp ${p.hp <= 8 ? 'low' : ''}">${Math.max(0, p.hp)}</div>
      </div>
      <div class="hp-bar"><div style="width:${hpPct}%"></div></div>
      <div class="army" title="Carte rimaste: mazzo + mano. Le creature morte non tornano.">
        <span>🂠 <b>${p.deck.length}</b> mazzo</span><span>✋ <b>${creaturesInHand}</b> mano</span><span>💀 <b>${p.lost}</b> perse</span>
      </div>
      <div class="powers">${powers}</div>
      ${!isMe ? `<div class="mini-hand" title="Carte in mano">${p.hand.map(() => '<span class="mini-back"></span>').join('')}</div>` : ''}`;
  }

  function fieldHtml() {
    let h = '';
    for (let r = 0; r < G.rows; r++) {
      for (let c = 0; c < COLS; c++) {
        const u = G.board[r][c];
        const zone = Engine.inZone(0, c) ? 'zone0' : Engine.inZone(1, c) ? 'zone1' : (c < COLS / 2 ? 'half0' : 'half1');
        const cellHl = hl.cells.some(x => x.row === r && x.col === c);
        let inner = '';
        if (u) {
          inner = R.unit(u, { side: u.owner === 0 ? 'ally' : 'enemy' });
          if (hl.refs.indexOf('u' + u.uid) !== -1) inner = inner.replace('class="unit', 'class="unit target');
        }
        h += `<div class="cell ${zone} ${c === COLS / 2 - 1 ? 'mid' : ''} ${cellHl ? 'hl' : ''}" data-cell="${r},${c}">${inner}</div>`;
      }
    }
    return h;
  }

  function render() {
    if (!G) return;
    $('hero-left').innerHTML = heroCol(0);
    $('hero-right').innerHTML = heroCol(1);
    $('side-left').innerHTML = fieldHtml();
    const p = G.players[viewer];
    const human = isHumanTurn();
    let slots = '';
    for (let i = 0; i < MAX_HAND; i++) {
      const item = p.hand[i];
      if (!item) { slots += '<div class="slot empty"><span>✦</span></div>'; continue; }
      const playable = human && Engine.canPlay(G, viewer, i);
      const selected = sel && (sel.kind === 'hand' || sel.kind === 'spell') && sel.i === i;
      // pronta ma senza un bersaglio valido (o senza caselle libere): lo diciamo sulla carta
      const c = getCard(item.id), blocked = human && G.current === viewer && !item.t && !playable;
      const why = !blocked ? '' : c.type === 'creature' ? 'Nessuna casella libera' : /friendly/i.test(c.target || '') ? 'Serve una tua creatura in campo' : 'Nessun bersaglio valido';
      slots += `<div class="slot ${playable ? 'playable' : ''} ${selected ? 'selected' : ''} ${item.t > 0 ? 'waiting' : ''} ${blocked ? 'blocked' : ''}" data-hand="${i}" ${why ? `title="${why}"` : ''}>${R.card(item.id, item.lvl, { extraClass: 'in-hand', wait: item.t || 0 })}${why ? `<div class="slot-why">🎯 ${why}</div>` : ''}</div>`;
    }
    $('hand').innerHTML = slots;
    const next = p.deck[p.deck.length - 1];
    $('deck-pile').innerHTML = `<div class="pile-card" title="Carte rimaste nel mazzo">${R.cardBack()}<div class="pile-count">${p.deck.length}</div></div>
      ${next ? `<div class="pile-next" title="La prossima carta che pescherai">${R.card(next.id, next.lvl, { extraClass: 'mini-next' })}<small>Prossima</small></div>` : ''}`;
    $('actions').innerHTML = `<button class="btn end-turn ${human ? 'pulse' : ''}" id="btn-end" ${human ? '' : 'disabled'}>${human ? 'Fine turno ⚔️' : (G.over ? 'Fine' : (busy ? 'Battaglia…' : 'Turno nemico…'))}</button>
      <div class="speed-row"><button class="btn small ghost ${fast ? 'on' : ''}" id="btn-fast" title="Animazioni veloci" ${auto ? 'disabled' : ''}>⏩ ${fast ? 'Veloce' : 'Normale'}</button>
      <button class="btn small ghost ${auto ? 'on' : ''} ${!auto && nothingLeft() ? 'hint' : ''}" id="btn-auto" title="Il computer gioca al posto tuo (creature, incantesimi e poteri dell'eroe) a velocità massima, finché non lo spegni">🔁 Auto${auto ? ' ON' : ''}</button></div>`;
    $('turn-label').textContent = G.over ? 'Battaglia terminata' :
      `Turno ${G.turn} · ${G.current === viewer && !G.players[G.current].isAI ? (G.mode === 'hotseat' ? G.players[G.current].name : 'Tocca a te: schiera le carte') : G.players[G.current].name}`;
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
      if (ref[0] === 'h') { const p = G.players[+ref[1]]; return { key: ref + p.hp + p.cd + p.deck.length, html: R.tipHero(p) }; }
      const f = Engine.refToUnit(G, ref);
      if (f) return { key: ref + f.u.hp + f.u.atk + f.u.frozen + f.u.shield + f.col, html: R.tipUnit(f.u, f.pi === viewer) };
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
  function panelVisible() { const p = $('battle-info'); return p && p.offsetParent !== null; }
  let infoKey = null;
  function showInfo(el) {
    const c = tipContent(el);
    if (!c || c.key === infoKey) return;
    infoKey = c.key;
    $('battle-info').innerHTML = c.html;
  }
  function peekFor(el) {
    const h = el.closest('[data-hand]');
    if (h) { const item = G.players[viewer].hand[+h.dataset.hand]; if (item) return R.preview(item.id, item.lvl); }
    const r = el.closest('[data-ref]');
    if (r && r.dataset.ref[0] === 'u') { const f = Engine.refToUnit(G, r.dataset.ref); if (f) return R.preview(f.u.id, f.u.lvl, f.u, f.pi === viewer); }
    if (r) { const p = G.players[+r.dataset.ref[1]]; return `<div class="pv"><div class="pv-info wide">${R.tipHero(p)}<div class="pv-close">Tocca per chiudere</div></div></div>`; }
    const pw = el.closest('[data-power]');
    if (pw) { const [pi, k] = pw.dataset.power.split(':'); return `<div class="pv"><div class="pv-info wide">${R.tipPower(G.players[+pi], k)}<div class="pv-close">Tocca per chiudere</div></div></div>`; }
    return null;
  }
  function showTip(el, x, y) {
    if (panelVisible()) return;
    const c = tipContent(el);
    if (!c) return hideTip();
    const t = $('tooltip');
    if (c.key !== tipKey) { t.innerHTML = c.html; tipKey = c.key; }
    t.classList.add('show');
    const slot = el.closest('[data-hand]');
    if (slot) {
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
  function center(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function floater(rect, text, cls) {
    if (!rect) return;
    const d = document.createElement('div');
    d.className = 'floater ' + cls; d.textContent = text;
    d.style.left = (rect.left + rect.width / 2) + 'px'; d.style.top = (rect.top + rect.height / 2) + 'px';
    $('fx').appendChild(d);
    setTimeout(() => d.remove(), 1300);
  }
  function pulse(ref, cls) {
    const el = elFor(ref); if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 600);
  }
  function projectile(a, b, emoji) {
    const p = document.createElement('div');
    p.className = 'projectile'; p.textContent = emoji;
    const A = center(a), B = center(b);
    const ang = Math.atan2(B.y - A.y, B.x - A.x) * 180 / Math.PI;
    p.style.left = A.x + 'px'; p.style.top = A.y + 'px';
    $('fx').appendChild(p);
    p.animate([{ transform: `translate(-50%,-50%) rotate(${ang}deg)`, left: A.x + 'px', top: A.y + 'px' },
      { transform: `translate(-50%,-50%) rotate(${ang}deg)`, left: B.x + 'px', top: B.y + 'px' }], { duration: fast ? 160 : 300, easing: 'ease-in' });
    setTimeout(() => p.remove(), fast ? 160 : 300);
  }

  /* anima gli eventi di un passo; restituisce la durata */
  function animate(events, snap) {
    let delay = 0, dur = 0;
    for (const e of events) {
      switch (e.type) {
        case 'move': {
          const el = elFor(e.ref), old = snap[e.ref];
          if (el && old) {
            const now = el.getBoundingClientRect();
            el.animate([{ transform: `translate(${old.left - now.left}px,${old.top - now.top}px)` }, { transform: 'translate(0,0)' }],
              { duration: fast ? 160 : 330, easing: 'ease-in-out' });
            el.classList.add('walking'); setTimeout(() => el.classList.remove('walking'), fast ? 160 : 330);
          }
          delay = fast ? 170 : 340; dur = Math.max(dur, delay);
          break;
        }
        case 'attack': {
          const d0 = delay;
          setTimeout(() => {
            const el = elFor(e.ref), a = rectFor(e.ref, snap), b = rectFor(e.target, snap);
            if (!a || !b) return;
            if (e.ranged) {
              const u = Engine.refToUnit(G, e.ref);
              projectile(a, b, e.frost ? '❄️' : u && Engine.has(u.u, 'distanza') ? '➵' : u && (Engine.has(u.u, 'magia') || Engine.has(u.u, 'scossa')) ? '✨' : '✦');
            } else if (el) {
              const A = center(a), B = center(b);
              el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${(B.x - A.x) * 0.45}px,${(B.y - A.y) * 0.45}px) scale(1.08)` }, { transform: 'translate(0,0)' }],
                { duration: fast ? 180 : 340, easing: 'ease-in-out' });
            }
          }, d0);
          delay += fast ? 150 : 280; dur = Math.max(dur, delay + 150);
          break;
        }
        case 'dmg': setTimeout(() => { floater(rectFor(e.ref, snap), '-' + e.n, 'dmg'); pulse(e.ref, 'hit'); }, delay); dur = Math.max(dur, delay + 200); break;
        case 'heal': setTimeout(() => floater(rectFor(e.ref, snap), '+' + e.n, 'heal'), delay); break;
        case 'buff': setTimeout(() => { floater(rectFor(e.ref, snap), `+${e.atk}/+${e.hp}`, 'buff'); pulse(e.ref, 'glow'); }, delay); break;
        case 'grant': setTimeout(() => { floater(rectFor(e.ref, snap), `${KEYWORDS[e.kw].icon} ${KEYWORDS[e.kw].name}${e.n ? ' ' + e.n : ''}`, 'buff'); pulse(e.ref, 'glow'); }, delay); break;
        case 'shield': setTimeout(() => floater(rectFor(e.ref, snap), '🔰 Parato!', 'buff'), delay); break;
        case 'shieldUp': setTimeout(() => pulse(e.ref, 'glow'), delay); break;
        case 'freeze': setTimeout(() => floater(rectFor(e.ref, snap), '❄️', 'freeze'), delay); break;
        case 'slow': setTimeout(() => floater(rectFor(e.ref, snap), '🐌 rallentata', 'freeze'), delay); break;
        case 'frozenSkip': floater(rectFor(e.ref, snap), '💫 bloccata', 'freeze'); dur = Math.max(dur, 250); break;
        case 'poison': setTimeout(() => floater(rectFor(e.ref, snap), '☠️ Avvelenata', 'dmg'), delay + 100); break;
        case 'death': setTimeout(() => floater(snap[e.ref] || rectFor(e.ref, snap), '💥', 'death'), delay + 120); dur = Math.max(dur, delay + 300); break;
        case 'summon': pulse(e.ref, 'spawn'); dur = Math.max(dur, 250); break;
        case 'debuff': setTimeout(() => { floater(rectFor(e.ref, snap), `-${e.atk} ⚔️`, 'dmg'); pulse(e.ref, 'hit'); }, delay + 120); break;
        case 'martyr': setTimeout(() => { floater(rectFor(e.ref, snap), '✝️ Martire', 'buff'); pulse(e.ref, 'glow'); }, delay); break;
        case 'armor': setTimeout(() => floater(rectFor(e.ref, snap), '🛡️ Assorbito', 'buff'), delay); break;
        case 'sunder': setTimeout(() => floater(rectFor(e.ref, snap), '🔨 Armatura spezzata', 'dmg'), delay); break;
        case 'poisonTick': floater(rectFor(e.ref, snap), '☠️', 'dmg'); dur = Math.max(dur, 300); break;
        case 'reanimate': setTimeout(() => { floater(rectFor(e.ref, snap), '⚱️ Rianimata!', 'heal'); pulse(e.ref, 'spawn'); }, delay + 150); dur = Math.max(dur, delay + 450); break;
        case 'burn': if (e.pi === viewer) toast(`Mano piena: ${getCard(e.id).name} è stata scartata.`); break;
      }
    }
    return dur;
  }

  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); }
  function banner(msg) { const b = $('banner'); b.textContent = msg; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }

  async function showPower(pi, a) {
    const p = G.players[pi];
    let label = '';
    if (a.t === 'play') { const c = getCard(p.hand[a.i].id); if (c.type === 'creature') return; label = `${p.name} usa ${c.name}`; }
    if (a.t === 'power') { const pw = Engine.getPower(p, a.k); label = `${p.name}: ${pw.icon} ${pw.name}`; }
    const d = document.createElement('div');
    d.className = 'played-card'; d.innerHTML = `<div class="played-label">${R.esc(label)}</div>`;
    $('fx').appendChild(d);
    if (a.target) { const el = elFor(a.target); if (el) el.classList.add('aimed'); }
    await sleep(700);
    d.remove();
    document.querySelectorAll('.aimed').forEach(el => el.classList.remove('aimed'));
  }

  /* ---------- azioni ---------- */
  async function perform(pi, a, show) {
    if (show) await showPower(pi, a);
    const snap = snapshot();
    const ok = Engine.apply(G, pi, a);
    const events = G.events.splice(0);
    clearSel(); hideTip();
    render();
    const d = animate(events, snap);
    if (G.over) { await sleep(900); finish(); }
    return { ok, d };
  }

  /* fase automatica: ogni creatura avanza e attacca, una alla volta */
  async function runAutoPhase(pi) {
    const order = Engine.autoOrder(G, pi);
    for (const uid of order) {
      if (G.over) break;
      if (!Engine.findUnit(G, uid)) continue;
      const snap = snapshot();
      Engine.unitAct(G, uid);
      const events = G.events.splice(0);
      render();
      const d = animate(events, snap);
      if (d) await sleep(d + 90);
    }
  }

  async function endTurnNow() {
    if (G.over || busy) return;
    clearSel(); busy = true; render();
    await runAutoPhase(G.current);
    if (G.over) { busy = false; await sleep(700); return finish(); }
    const snap = snapshot();
    Engine.passTurn(G);
    const events = G.events.splice(0);
    busy = false;
    render(); animate(events, snap);
    if (G.over) { await sleep(700); return finish(); }
    afterTurnStart();
  }

  async function runAI() {
    busy = true; render();
    await sleep(600);
    let guard = 0;
    while (!G.over && guard++ < 30) {
      await sleep(20);
      const a = AI.choose(G, G.current);
      if (!a) break;
      const r = await perform(G.current, a, a.t === 'power' || (a.t === 'play' && getCard(G.players[G.current].hand[a.i].id).type !== 'creature'));
      await sleep(Math.max(380, r.d));
    }
    if (G.over) return finish();
    await sleep(250);
    busy = false;
    await endTurnNow();
  }

  /* battaglia automatica: i turni del giocatore finiscono da soli, ad animazioni rapide */
  function toggleAuto() {
    auto = !auto;
    if (auto) { fastBeforeAuto = fast; fast = true; } else fast = fastBeforeAuto;
    render();
    if (auto && isHumanTurn()) afterTurnStart();
  }
  /* il giocatore non ha più niente da giocare: niente in mano né nel mazzo e nessun potere usabile */
  function nothingLeft() {
    if (!G || G.over) return false;
    const p = G.players[viewer];
    if (p.hand.length || p.deck.length) return false;
    return !['A', 'U'].some(k => Engine.getPower(p, k) && Engine.canUsePower(G, viewer, k));
  }

  function clearSel() { sel = null; hl = { refs: [], cells: [] }; }
  function select(newSel) {
    sel = newSel; hl = { refs: [], cells: [] };
    if (sel && sel.kind === 'hand') hl.cells = Engine.emptyCells(G, viewer);
    else if (sel && sel.kind === 'power') hl.refs = Engine.validTargets(G, viewer, Engine.getPower(G.players[viewer], sel.key).target);
    else if (sel && sel.kind === 'spell') hl.refs = Engine.validTargets(G, viewer, getCard(G.players[viewer].hand[sel.i].id).target);
    render();
  }

  function onHandClick(i) {
    if (!isHumanTurn()) return;
    if (sel && (sel.kind === 'hand' || sel.kind === 'spell') && sel.i === i) return select(null);
    const p = G.players[viewer], c = getCard(p.hand[i].id);
    if (p.hand[i].t > 0) return toast(`${c.name} sarà pronta tra ${p.hand[i].t === 1 ? '1 turno' : p.hand[i].t + ' turni'}.`);
    if (c.type !== 'creature') {
      // incantesimo: senza bersaglio si lancia subito, altrimenti si sceglie su chi
      if (!c.target) return perform(viewer, { t: 'play', i });
      if (!Engine.validTargets(G, viewer, c.target).length) return toast('Non ci sono bersagli validi per questo incantesimo.');
      return select({ kind: 'spell', i });
    }
    if (!Engine.canPlay(G, viewer, i)) return toast('Non ci sono caselle libere nella tua zona di schieramento.');
    select({ kind: 'hand', i });
  }
  function onPowerClick(key) {
    if (!isHumanTurn()) return;
    const p = G.players[viewer], pw = Engine.getPower(p, key);
    if (!pw) return;
    const w = Engine.powerWait(p, pw);
    if (w === Infinity) return toast('Abilità suprema già usata in questa battaglia.');
    if (w > 0) return toast(`${pw.name} sarà pronta tra ${w === 1 ? '1 turno' : w + ' turni'}.`);
    if (!Engine.canUsePower(G, viewer, key)) return toast('Non puoi usarlo ora.');
    if (sel && sel.kind === 'power' && sel.key === key) return select(null);
    if (!pw.target) return perform(viewer, { t: 'power', k: key }, false);
    select({ kind: 'power', key });
  }
  function onRefClick(ref) {
    if (!isHumanTurn() || !sel || (sel.kind !== 'power' && sel.kind !== 'spell') || hl.refs.indexOf(ref) === -1) return false;
    if (sel.kind === 'spell') perform(viewer, { t: 'play', i: sel.i, target: ref });
    else perform(viewer, { t: 'power', k: sel.key, target: ref });
    return true;
  }
  function onCellClick(row, col) {
    if (!isHumanTurn() || !sel || sel.kind !== 'hand') return false;
    if (!hl.cells.some(x => x.row === row && x.col === col)) return false;
    perform(viewer, { t: 'play', i: sel.i, row, col });
    return true;
  }

  function finish() {
    if (finished) return;
    finished = true; busy = false;
    render();
    if (onEnd) onEnd({ winner: G.winner, G });
  }
  function surrender() {
    if (!G || G.over) return;
    App.confirm('Vuoi davvero arrenderti?', () => { G.over = true; G.winner = G.mode === 'hotseat' ? 1 - G.current : 1; finish(); });
  }

  /* ---------- trascinamento delle carte ---------- */
  function dragStart(e, slot) {
    const i = +slot.dataset.hand, p = G.players[viewer], item = p.hand[i];
    if (!item || !Engine.canPlay(G, viewer, i)) return;
    const c = getCard(item.id);
    if (c.type !== 'creature' && !c.target) return;
    drag = { i, x0: e.clientX, y0: e.clientY, active: false, ghost: null, id: item.id, spell: c.type !== 'creature' };
  }
  function dragMove(e) {
    if (!drag) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
      drag.active = true;
      hideTip();
      select({ kind: drag.spell ? 'spell' : 'hand', i: drag.i });
      const g = document.createElement('div');
      g.className = 'drag-ghost'; g.innerHTML = drag.spell ? R.card(drag.id, G.players[viewer].hand[drag.i].lvl, { extraClass: 'small' }) : R.unit({ uid: 0, id: drag.id, lvl: G.players[viewer].hand[drag.i].lvl, atk: cardStats(drag.id, 1).atk, hp: cardStats(drag.id, 1).hp, maxHp: cardStats(drag.id, 1).hp, kw: [], frozen: 0, shield: false }, { side: viewer === 0 ? 'ally' : 'enemy' }).replace('data-ref="u0"', '');
      $('screen-battle').appendChild(g); drag.ghost = g;
    }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cell = el && el.closest('[data-cell]');
    document.querySelectorAll('.cell.drop').forEach(c => c.classList.remove('drop'));
    if (cell && cell.classList.contains('hl')) cell.classList.add('drop');
  }
  function dragEnd(e) {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.active) return;
    d.ghost.remove();
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cell = el && el.closest('[data-cell]');
    dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 50);
    if (d.spell) {
      const r = el && el.closest('[data-ref]');
      if (r && onRefClick(r.dataset.ref)) return;
      return select(null);
    }
    if (cell) {
      const [row, col] = cell.dataset.cell.split(',').map(Number);
      if (onCellClick(row, col)) return;
    }
    select(null);
  }
  let dragJustEnded = false, peeking = false;

  /* ---------- input ---------- */
  function bind() {
    const root = $('screen-battle');
    root.addEventListener('click', (e) => {
      if (dragJustEnded) return;
      hideTip();
      if (e.target.closest('#btn-end')) { if (isHumanTurn()) endTurnNow(); return; }
      if (e.target.closest('#btn-fast')) { fast = !fast; render(); return; }
      if (e.target.closest('#btn-auto')) { toggleAuto(); return; }
      const mp = e.target.closest('[data-mypower]');
      if (mp) { onPowerClick(mp.dataset.mypower); return; }
      if (e.target.closest('#btn-surrender')) { surrender(); return; }
      const h = e.target.closest('[data-hand]');
      if (h) { onHandClick(+h.dataset.hand); return; }
      const r = e.target.closest('[data-ref]');
      if (r && onRefClick(r.dataset.ref)) return;
      const cell = e.target.closest('[data-cell]');
      if (cell) { const [row, col] = cell.dataset.cell.split(',').map(Number); if (onCellClick(row, col)) return; }
      if (sel) { select(null); return; }
      if (r || e.target.closest('[data-power]')) {
        const el = r || e.target.closest('[data-power]'), b = el.getBoundingClientRect();
        showTip(el, b.right - 10, b.top);
      }
    });
    root.addEventListener('pointerdown', (e) => {
      const slot = e.target.closest('[data-hand]');
      if (slot && isHumanTurn()) dragStart(e, slot);
    });
    window.addEventListener('pointermove', dragMove);
    window.addEventListener('pointerup', dragEnd);
    root.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (sel) { select(null); return; }
      // tasto destro: anteprima che resta aperta, con le frecce per i livelli
      const html = peekFor(e.target);
      if (html) R.peek(html);
    });
    root.addEventListener('mousemove', (e) => {
      if (drag && drag.active) return;
      const el = e.target.closest('[data-hand], [data-ref], [data-power]');
      if (el && panelVisible()) showInfo(el);
    });
    // tieni premuto: anteprima grande
    let holdT = null, holdXY = null;
    root.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('[data-hand], [data-ref], [data-power]');
      if (!el || !G) return;
      holdXY = [e.clientX, e.clientY];
      clearTimeout(holdT);
      holdT = setTimeout(() => {
        if (drag && drag.active) return;
        const html = peekFor(el);
        if (html) { drag = null; select(null); R.peek(html); peeking = true; }
      }, 450);
    });
    window.addEventListener('pointermove', (e) => { if (holdXY && Math.hypot(e.clientX - holdXY[0], e.clientY - holdXY[1]) > 8) { clearTimeout(holdT); holdXY = null; } });
    window.addEventListener('pointerup', () => { clearTimeout(holdT); holdXY = null; if (peeking) { setTimeout(() => { R.unpeek(); peeking = false; }, 10); dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 60); } });
    root.addEventListener('mouseleave', hideTip);
    document.addEventListener('keydown', (e) => {
      if (!$('screen-battle').classList.contains('active')) return;
      if (e.key === 'Escape') select(null);
      if ((e.key === 'e' || e.key === 'E') && isHumanTurn()) endTurnNow();
    });
  }

  return { start, bind, render, _state: () => G };
})();
