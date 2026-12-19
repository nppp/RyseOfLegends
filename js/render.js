'use strict';
/* ==========================================================
   RYSE OF LEGENDS — rendering di carte, creature e tooltip
   ========================================================== */

const R = (() => {
  function esc(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
  function facColor(c) { return FACTIONS[c.faction].color; }
  function stars(lvl, rarity, max) {
    let h = '';
    for (let i = 1; i <= (max || 3); i++) h += `<span class="${i <= lvl ? 'on' : 'off'}">★</span>`;
    return `<span class="stars" style="--sc:${RARITIES[rarity].color}">${h}</span>`;
  }
  function kwHtml(kw) {
    if (!kw || !kw.length) return '';
    return '<b>' + kw.map(k => KEYWORDS[k].icon + ' ' + KEYWORDS[k].name).join(', ') + '.</b> ';
  }

  /* carta completa: card(id, lvl, {extraClass, attrs, count, gray, badge}) */
  function card(id, lvl, opts) {
    opts = opts || {};
    lvl = lvl || 1;
    const c = getCard(id);
    if (c.type !== 'creature') {
      return `<div class="card rar-common spell ${opts.extraClass || ''}" data-card="${id}" data-lvl="1" ${opts.attrs || ''} style="--fc:#3a86c8">
        <div class="c-frame"><div class="c-cost">${c.cost}</div><div class="c-art"><span>${c.art}</span></div>
        <div class="c-name">${esc(c.name)}</div><div class="c-type">Oggetto speciale</div><div class="c-text">${esc(c.text)}</div></div></div>`;
    }
    const s = cardStats(id, lvl);
    return `<div class="card rar-${c.rarity} lv${lvl} ${opts.gray ? 'gray' : ''} ${opts.extraClass || ''}" data-card="${id}" data-lvl="${lvl}" ${opts.attrs || ''} style="--fc:${facColor(c)};--rc:${RARITIES[c.rarity].color}">
      <div class="c-frame">
        <div class="c-cost">${c.cost}</div>
        <div class="c-stars">${stars(lvl, c.rarity)}</div>
        <div class="c-art"><span>${c.art}</span></div>
        <div class="c-name">${esc(c.name)}</div>
        <div class="c-type">${FACTIONS[c.faction].icon} ${FACTIONS[c.faction].name} · ${RARITIES[c.rarity].name}</div>
        <div class="c-text">${kwHtml(s.kw)}${esc(s.text || '')}</div>
        <div class="c-atk">${s.atk}</div><div class="c-hp">${s.hp}</div>
      </div>
      ${opts.badge ? `<div class="c-badge">${opts.badge}</div>` : ''}
      ${opts.count != null ? `<div class="c-count">${opts.count}</div>` : ''}
    </div>`;
  }

  /* creatura sul campo: personaggio, non carta */
  function unit(u, opts) {
    opts = opts || {};
    const c = getCard(u.id), s = cardStats(u.id, u.lvl);
    const cls = ['unit', opts.side || 'ally', 'rar-' + c.rarity];
    if (opts.ready) cls.push('ready');
    if (u.shield) cls.push('shielded');
    if (u.wait > 0) cls.push(u.frozen ? 'frozen' : 'waiting');
    if (c.cost >= 6) cls.push('huge'); else if (c.cost >= 4) cls.push('large');
    const hpCls = u.hp < u.maxHp ? 'down' : (u.maxHp > s.hp ? 'up' : '');
    const atkCls = u.atk > s.atk ? 'up' : (u.atk < s.atk ? 'down' : '');
    const kws = u.kw.filter(k => k !== 'scudo').map(k => `<span>${KEYWORDS[k].icon}</span>`).join('');
    return `<div class="${cls.join(' ')}" data-ref="u${u.uid}" data-card="${c.id}" style="--fc:${facColor(c)};--rc:${RARITIES[c.rarity].color}">
      <div class="u-ring"></div>
      <div class="u-sprite"><span>${c.art}</span></div>
      ${u.shield ? '<div class="u-bubble"></div>' : ''}
      ${kws ? `<div class="u-kw">${kws}</div>` : ''}
      <div class="u-stats"><span class="u-atk ${atkCls}">${u.atk}</span><i>|</i><span class="u-hp ${hpCls}">${u.hp}</span></div>
      <div class="u-stars" style="--sc:${RARITIES[c.rarity].color}">${'★'.repeat(u.lvl)}</div>
      ${u.wait > 0 ? `<div class="u-status">${u.frozen ? '❄️' : '💤'}</div>` : ''}
    </div>`;
  }

  function cardBack() { return '<div class="card-back"><span>🐉</span></div>'; }

  /* ---------- tooltip ---------- */
  function kwList(kw) { return kw.map(k => `<div class="tt-kw"><b>${KEYWORDS[k].icon} ${KEYWORDS[k].name}</b> ${KEYWORDS[k].desc}</div>`).join(''); }
  function effectLine(text) { return text ? `<div class="tt-text">${esc(text).replace(/(Entrata|Ultimo respiro|Inizio turno):/g, '<b>$1:</b>')}</div>` : ''; }
  function effectHelp(s) {
    const h = [];
    if (s.play) h.push('<b>Entrata</b>: succede quando la creatura viene schierata.');
    if (s.death) h.push('<b>Ultimo respiro</b>: succede quando la creatura muore.');
    return h.length ? `<div class="tt-help">${h.join('<br>')}</div>` : '';
  }
  function head(c, lvl) {
    return `<div class="tt-head" style="--fc:${facColor(c)}"><span class="tt-art">${c.art}</span><div><div class="tt-name">${esc(c.name)}</div>
      <div class="tt-sub">${FACTIONS[c.faction].icon} ${FACTIONS[c.faction].name} · <span style="color:${RARITIES[c.rarity].color}">${RARITIES[c.rarity].name}</span> · ${stars(lvl, c.rarity)}</div></div></div>`;
  }
  function tipUnit(u, isMine) {
    const c = getCard(u.id), s = cardStats(u.id, u.lvl);
    const st = [];
    if (u.shield) st.push('🔰 <b>Scudo attivo</b>: il prossimo danno che subisce viene annullato.');
    if (u.wait > 0 && u.frozen) st.push('❄️ <b>Congelata</b>: salterà il prossimo turno del suo proprietario.');
    else if (u.wait > 0) st.push('💤 <b>In attesa</b>: appena schierata, potrà agire dal prossimo turno.');
    else if (isMine && u.actions > 0) st.push('✅ <b>Pronta</b>: può attaccare o spostarsi in questo turno.');
    else if (isMine) st.push('⌛ Ha già agito in questo turno.');
    if (u.heroBuff) st.push('👑 Potenziata dall\'abilità del suo eroe.');
    if (u.atk !== s.atk || u.maxHp !== s.hp) st.push(`✨ Valori del livello ${'★'.repeat(u.lvl)}: ${s.atk}/${s.hp}.`);
    if (u.hp < u.maxHp) st.push(`🩹 Ferita: ${u.hp} su ${u.maxHp} salute.`);
    const melee = !u.kw.includes('distanza') && !u.kw.includes('volare') && !u.kw.includes('muro');
    return `${head(c, u.lvl)}
      <div class="tt-stats"><span class="tt-atk">⚔️ ${u.atk} attacco</span><span class="tt-hp">❤️ ${u.hp}/${u.maxHp} salute</span></div>
      ${effectLine(s.text)}${kwList(u.kw)}
      ${melee ? '<div class="tt-help">🗡️ Mischia: attacca solo se è la più avanzata della sua corsia e subisce il contrattacco.</div>' : ''}
      ${st.length ? `<div class="tt-state">${st.join('<br>')}</div>` : ''}${effectHelp(s)}`;
  }
  function tipCard(id, lvl, playable) {
    const c = getCard(id);
    if (c.type !== 'creature') return `<div class="tt-name">${c.art} ${esc(c.name)}</div><div class="tt-text">${esc(c.text)}</div><div class="tt-help">Costa 0 mana. Lo riceve chi gioca per secondo.</div>`;
    const s = cardStats(id, lvl);
    return `${head(c, lvl)}
      <div class="tt-stats"><span class="tt-cost">💧 ${c.cost} mana</span><span class="tt-atk">⚔️ ${s.atk}</span><span class="tt-hp">❤️ ${s.hp}</span></div>
      ${effectLine(s.text)}${kwList(s.kw)}${effectHelp(s)}
      ${!s.kw.includes('rapido') ? '<div class="tt-help">💤 Appena schierata deve aspettare un turno prima di agire.</div>' : ''}
      ${playable === false ? '<div class="tt-warn">Non puoi giocarla ora.</div>' : ''}`;
  }
  function kitLines(kit) {
    const H = HEROES[kit.faction];
    return H.abilities.map(ab => {
      const rank = abilityRank(ab, kit.level);
      if (!rank) return `<div class="tt-kw locked">🔒 <b>${ab.icon} ${ab.name}</b> si sblocca al livello ${ab.lvl}.</div>`;
      return `<div class="tt-kw"><b>${ab.icon} ${ab.name} ${'●'.repeat(rank)}${'○'.repeat(ab.ranks.length - rank)}</b> ${esc(abilityText(ab, rank, kit.faction))}</div>`;
    }).join('');
  }
  function tipHero(p) {
    const H = HEROES[p.hero];
    return `<div class="tt-head" style="--fc:${FACTIONS[p.hero].color}"><span class="tt-art">${p.portrait}</span><div><div class="tt-name">${esc(p.name)}</div>
      <div class="tt-sub">${FACTIONS[p.hero].icon} Eroe ${FACTIONS[p.hero].name} · livello ${p.level}</div></div></div>
      <div class="tt-stats"><span class="tt-hp">❤️ ${Math.max(0, p.hp)}/${p.maxHp}</span><span class="tt-cost">💧 ${p.mana}/${p.maxMana}</span><span>🃏 ${p.hand.length} in mano · ${p.deck.length} nel mazzo</span></div>
      ${kitLines(p.kit)}
      <div class="tt-help">Se la salute dell'eroe arriva a 0 la battaglia è persa. Le creature nemiche lo colpiscono solo se nella loro corsia e in quelle accanto non ci sono tue creature (chi vola lo colpisce sempre).</div>`;
  }
  function tipPower(p, key) {
    const pw = p.kit.powers.find(x => x.key === key);
    if (!pw) return '';
    const used = pw.once ? p.ultUsed : p.powerUsed;
    return `<div class="tt-name">${pw.icon} ${esc(pw.name)}</div><div class="tt-sub">${pw.once ? 'Abilità suprema' : 'Potere eroico'} · ${pw.cost} mana</div>
      <div class="tt-text">${esc(pw.text)}</div>${used ? `<div class="tt-warn">${pw.once ? 'Già usata in questa battaglia.' : 'Già usato in questo turno.'}</div>` : ''}`;
  }

  return { card, unit, cardBack, esc, stars, facColor, tipUnit, tipCard, tipHero, tipPower, kitLines };
})();
