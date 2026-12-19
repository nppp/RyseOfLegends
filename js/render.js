'use strict';
/* ==========================================================
   RYSE OF LEGENDS — rendering di carte e unità (HTML)
   ========================================================== */

const R = (() => {
  function esc(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }

  function cardColor(c) {
    if (c.type === 'spell' && c.cls) return CLASSES[c.cls].color;
    return FACTIONS[c.faction].color;
  }

  function typeLine(c) {
    if (c.type === 'creature') return 'Creatura · ' + FACTIONS[c.faction].name;
    return 'Incantesimo · ' + (c.cls ? CLASSES[c.cls].name : 'Neutrale');
  }

  function kwHtml(c) {
    if (!c.kw || !c.kw.length) return '';
    return '<b>' + c.kw.map(k => KEYWORDS[k].icon + ' ' + KEYWORDS[k].name).join(', ') + '.</b> ';
  }

  /* carta completa; opts: {extraClass, attrs, unit (stato attuale), count} */
  function card(c, opts) {
    opts = opts || {};
    const u = opts.unit;
    const atk = u ? u.atk : c.atk, hp = u ? u.hp : c.hp;
    const atkCls = u && u.atk > c.atk ? 'up' : (u && u.atk < c.atk ? 'down' : '');
    const hpCls = u && u.hp < u.maxHp ? 'down' : (u && u.maxHp > c.hp ? 'up' : '');
    return `<div class="card rar-${c.rarity} ${c.type} ${opts.extraClass || ''}" data-card="${c.id}" ${opts.attrs || ''} style="--fc:${cardColor(c)}">
      <div class="c-frame">
        <div class="c-cost">${c.cost}</div>
        <div class="c-art"><span>${c.art}</span></div>
        <div class="c-name">${esc(c.name)}</div>
        <div class="c-type">${typeLine(c)}</div>
        <div class="c-text">${kwHtml(c)}${esc(c.text || '')}</div>
        ${c.type === 'creature' ? `<div class="c-atk ${atkCls}">${atk}</div><div class="c-hp ${hpCls}">${hp}</div>` : ''}
        <div class="c-gem" title="${RARITIES[c.rarity].name}"></div>
      </div>
      ${opts.count != null ? `<div class="c-count">${opts.count}</div>` : ''}
    </div>`;
  }

  /* creatura sul campo: personaggio, non carta */
  function unit(u, opts) {
    opts = opts || {};
    const c = getCard(u.id);
    const cls = ['unit', opts.side || 'ally'];
    if (opts.ready) cls.push('ready');
    if (u.shield) cls.push('shielded');
    if (u.wait > 0) cls.push(u.frozen ? 'frozen' : 'waiting');
    if (c.cost >= 6) cls.push('huge'); else if (c.cost >= 4) cls.push('large');
    const hpCls = u.hp < u.maxHp ? 'down' : (u.maxHp > c.hp ? 'up' : '');
    const atkCls = u.atk > c.atk ? 'up' : (u.atk < c.atk ? 'down' : '');
    const kws = u.kw.filter(k => k !== 'scudo').map(k => `<span>${KEYWORDS[k].icon}</span>`).join('');
    return `<div class="${cls.join(' ')}" data-ref="u${u.uid}" data-card="${c.id}" style="--fc:${cardColor(c)}">
      <div class="u-ring"></div>
      <div class="u-sprite"><span>${c.art}</span></div>
      ${u.shield ? '<div class="u-bubble"></div>' : ''}
      ${kws ? `<div class="u-kw">${kws}</div>` : ''}
      <div class="u-stats"><span class="u-atk ${atkCls}">${u.atk}</span><i>|</i><span class="u-hp ${hpCls}">${u.hp}</span></div>
      ${u.wait > 0 ? `<div class="u-status">${u.frozen ? '❄️' : '💤'}</div>` : ''}
    </div>`;
  }

  /* ---------- tooltip ---------- */
  function kwList(kw) {
    return kw.map(k => `<div class="tt-kw"><b>${KEYWORDS[k].icon} ${KEYWORDS[k].name}</b> ${KEYWORDS[k].desc}</div>`).join('');
  }
  function effectLine(c) {
    return c.text ? `<div class="tt-text">${esc(c.text).replace(/^(Entrata|Ultimo respiro|Inizio turno):/, '<b>$1:</b>')}</div>` : '';
  }
  function effectHelp(c) {
    const h = [];
    if (c.onPlay) h.push('<b>Entrata</b>: succede quando la creatura viene schierata.');
    if (c.onDeath) h.push('<b>Ultimo respiro</b>: succede quando la creatura muore.');
    return h.length ? `<div class="tt-help">${h.join('<br>')}</div>` : '';
  }
  function tipUnit(u, isMine) {
    const c = getCard(u.id);
    const st = [];
    if (u.shield) st.push('🔰 <b>Scudo attivo</b>: il prossimo danno che subisce viene annullato.');
    if (u.wait > 0 && u.frozen) st.push('❄️ <b>Congelata</b>: salterà il prossimo turno del suo proprietario.');
    else if (u.wait > 0) st.push('💤 <b>In attesa</b>: appena schierata, potrà agire dal prossimo turno.');
    else if (isMine && u.actions > 0) st.push('✅ <b>Pronta</b>: può attaccare o spostarsi in questo turno.');
    else if (isMine) st.push('⌛ Ha già agito in questo turno.');
    if (u.atk !== c.atk || u.maxHp !== c.hp) st.push(`✨ Potenziata: base ${c.atk}/${c.hp}.`);
    if (u.hp < u.maxHp) st.push(`🩹 Ferita: ${u.hp} su ${u.maxHp} salute.`);
    const melee = !u.kw.includes('distanza') && !u.kw.includes('volare') && !u.kw.includes('muro');
    return `<div class="tt-head" style="--fc:${cardColor(c)}"><span class="tt-art">${c.art}</span><div><div class="tt-name">${esc(c.name)}</div>
      <div class="tt-sub">${FACTIONS[c.faction].icon} ${FACTIONS[c.faction].name} · <span style="color:${RARITIES[c.rarity].color}">${RARITIES[c.rarity].name}</span></div></div></div>
      <div class="tt-stats"><span class="tt-atk">⚔️ ${u.atk} attacco</span><span class="tt-hp">❤️ ${u.hp}/${u.maxHp} salute</span></div>
      ${effectLine(c)}${kwList(u.kw)}
      ${melee ? '<div class="tt-help">🗡️ Mischia: attacca solo se è la più avanzata della sua corsia e subisce il contrattacco.</div>' : ''}
      ${st.length ? `<div class="tt-state">${st.join('<br>')}</div>` : ''}${effectHelp(c)}`;
  }
  function tipCard(c, playable) {
    return `<div class="tt-head" style="--fc:${cardColor(c)}"><span class="tt-art">${c.art}</span><div><div class="tt-name">${esc(c.name)}</div>
      <div class="tt-sub">${typeLine(c)} · <span style="color:${RARITIES[c.rarity].color}">${RARITIES[c.rarity].name}</span></div></div></div>
      <div class="tt-stats"><span class="tt-cost">💧 ${c.cost} mana</span>${c.type === 'creature' ? `<span class="tt-atk">⚔️ ${c.atk}</span><span class="tt-hp">❤️ ${c.hp}</span>` : ''}</div>
      ${effectLine(c)}${kwList(c.kw)}${effectHelp(c)}
      ${c.type === 'creature' && !c.kw.includes('rapido') ? '<div class="tt-help">💤 Appena schierata deve aspettare un turno prima di agire.</div>' : ''}
      ${playable === false ? '<div class="tt-warn">Non puoi giocarla ora.</div>' : ''}`;
  }
  function tipHero(p, isMe) {
    return `<div class="tt-head" style="--fc:${CLASSES[p.cls].color}"><span class="tt-art">${p.portrait}</span><div><div class="tt-name">${esc(p.name)}</div>
      <div class="tt-sub">${CLASSES[p.cls].icon} ${CLASSES[p.cls].name}</div></div></div>
      <div class="tt-stats"><span class="tt-hp">❤️ ${Math.max(0, p.hp)}/${p.maxHp}</span><span class="tt-cost">💧 ${p.mana}/${p.maxMana}</span></div>
      <div class="tt-text">🃏 ${p.hand.length} carte in mano · ${p.deck.length} nel mazzo</div>
      <div class="tt-help">Se la salute dell'eroe arriva a 0, la partita è persa. Le creature nemiche possono colpirlo solo se nella loro corsia e in quelle accanto non ci sono tue creature (chi vola lo colpisce sempre).</div>`;
  }
  function tipPower(p) {
    const pw = CLASSES[p.cls].power;
    return `<div class="tt-name">${CLASSES[p.cls].icon} ${esc(pw.name)}</div><div class="tt-sub">Potere eroico · ${pw.cost} mana</div>
      <div class="tt-text">${esc(pw.text)}</div><div class="tt-help">Si può usare una volta per turno.${p.powerUsed ? ' <b>Già usato in questo turno.</b>' : ''}</div>`;
  }

  function cardBack() { return '<div class="card-back"><span>🐉</span></div>'; }

  return { card, unit, cardBack, esc, cardColor, typeLine, tipUnit, tipCard, tipHero, tipPower };
})();
