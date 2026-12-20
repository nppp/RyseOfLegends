'use strict';
/* ==========================================================
   RYSE OF LEGENDS — rendering di carte, creature e tooltip
   ========================================================== */

const R = (() => {
  function esc(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
  function facColor(c) { return FACTIONS[c.faction].color; }
  /* illustrazioni: se esiste un'immagine in assets/ (vedi assets/manifest.js) la usa, altrimenti l'emoji */
  const ART = (typeof window !== 'undefined' && window.ART) || { cards: {}, units: {}, heroes: {}, maps: {} };
  const artKey = c => c.artId || c.id;
  /* illustrazioni dove il personaggio guarda a sinistra: si specchiano al contrario delle altre,
     così sul campo ogni creatura guarda sempre verso il nemico */
  const FACE_LEFT = new Set(['el_esploratore', 'el_danzatrice', 'un_ghoul', 'un_arciere', 'go_bombarolo', 'go_macchina', 'dr_salamandra', 'dr_coboldo', 'dr_viverna', 'dr_antico', 'hu_berserker', 'dr_fenice', 'an_valchiria', 'el_aquila', 'un_golem']);
  function cardArt(c) { return ART.cards[artKey(c)] ? `<img class="art-img" src="assets/cards/${ART.cards[artKey(c)]}" alt="" draggable="false">` : `<span>${c.art}</span>`; }
  function unitArt(c) {
    if (ART.units[artKey(c)]) return `<img class="unit-img ${FACE_LEFT.has(artKey(c)) ? 'face-left' : ''}" src="assets/units/${ART.units[artKey(c)]}" alt="" draggable="false">`;
    if (ART.cards[artKey(c)]) return `<img class="unit-img card-fallback" src="assets/cards/${ART.cards[artKey(c)]}" alt="" draggable="false">`;
    return `<span>${c.art}</span>`;
  }
  function heroArt(fac, fallback) { return ART.heroes[fac] ? `<img class="hero-img" src="assets/heroes/${ART.heroes[fac]}" alt="" draggable="false">` : `<span>${fallback}</span>`; }
  function mapImage(id) { return ART.maps[id] ? 'assets/maps/' + ART.maps[id] : null; }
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
    /* clessidra: in mano mostra i turni che mancano (✦ quando è pronta), altrove l'attesa della carta */
    const wait = opts.wait != null ? opts.wait : (c.wait || 0);
    const hourglass = `<div class="c-cost c-wait ${opts.wait != null ? (wait ? 'counting' : 'ready') : ''}" title="Turni di attesa in mano prima di poterla giocare">${opts.wait != null && !wait ? '✦' : `<small>⌛</small>${wait}`}</div>`;
    if (c.type !== 'creature') {
      // incantesimo: cornice della rarità, simbolo grande, nome ed effetto scritti sulla carta
      const sp = cardStats(id, lvl), rar = c.collectible ? c.rarity : 'common';
      const fx = c.collectible ? effectLabels({ play: sp.effects }, c.faction).map(l => `<div class="fx">${l.label}</div>`).join('') : '';
      return `<div class="card framed spellcard rar-${rar} lv${lvl} ${opts.gray ? 'gray' : ''} ${opts.extraClass || ''}" data-card="${id}" data-lvl="${lvl}" ${opts.attrs || ''} style="--fc:#9b6bd6;--rc:${RARITIES[rar].color}">
        <div class="c-frame">
          <div class="f-img sp-art"><span>${c.art}</span></div>
          ${hourglass}
          ${c.collectible ? `<div class="f-stars">${stars(lvl, rar)}</div>` : ''}
          <div class="sp-name">${esc(c.name)}</div>
          ${fx ? `<div class="f-abil">${fx}</div>` : ''}
          <div class="sp-text">${esc(sp.text || c.text)}</div>
        </div>
        ${opts.badge ? `<div class="c-badge">${opts.badge}</div>` : ''}
        ${opts.count != null ? `<div class="c-count">${opts.count}</div>` : ''}
      </div>`;
    }
    const s = cardStats(id, lvl);
    /* carta dipinta con la sua cornice: si presenta come in Rise of Mythos */
    if (ART.cards[artKey(c)]) {
      const lines = abilityLabels(s.kw, s.ab, s.range).map(l => `<div>${l.label}</div>`).join('') + effectLabels(s, c.faction).map(l => `<div class="fx">${l.label}</div>`).join('');
      return `<div class="card framed rar-${c.rarity} lv${lvl} ${opts.gray ? 'gray' : ''} ${opts.extraClass || ''}" data-card="${id}" data-lvl="${lvl}" ${opts.attrs || ''} style="--fc:${facColor(c)};--rc:${RARITIES[c.rarity].color}">
        <div class="c-frame">
          <img class="f-img" src="assets/cards/${ART.cards[artKey(c)]}" alt="" draggable="false">
          ${hourglass}
          <div class="f-stars">${stars(lvl, c.rarity)}</div>
          ${lines ? `<div class="f-abil">${lines}</div>` : ''}
          <div class="f-atk">${s.atk}</div><div class="f-hp">${s.hp}</div>
        </div>
        ${opts.badge ? `<div class="c-badge">${opts.badge}</div>` : ''}
        ${opts.count != null ? `<div class="c-count">${opts.count}</div>` : ''}
      </div>`;
    }
    return `<div class="card rar-${c.rarity} lv${lvl} ${opts.gray ? 'gray' : ''} ${opts.extraClass || ''}" data-card="${id}" data-lvl="${lvl}" ${opts.attrs || ''} style="--fc:${facColor(c)};--rc:${RARITIES[c.rarity].color}">
      <div class="c-frame">
        ${hourglass}
        <div class="c-stars">${stars(lvl, c.rarity)}</div>
        <div class="c-art ${ART.cards[c.id] ? 'has-img' : ''}">${cardArt(c)}${abilOverlay(s.kw, s.ab, s.range)}</div>
        <div class="c-name">${esc(c.name)}</div>
        <div class="c-type">${ROLES[roleOf(c.id)].icon} ${ROLES[roleOf(c.id)].name} · ${FACTIONS[c.faction].icon} ${RARITIES[c.rarity].name}</div>
        <div class="c-text">${esc(s.text || '')}</div>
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
    if (u.shield) cls.push('shielded');
    if (u.frozen > 0) cls.push('frozen');
    if (c.cost >= 6) cls.push('huge'); else if (c.cost >= 4) cls.push('large');
    // bianco di base; verde se un'abilità/potenziamento ha alzato il valore, rosso se lo ha abbassato
    const hpCls = u.maxHp > s.hp ? 'up' : (u.maxHp < s.hp ? 'down' : '');
    const atkCls = u.atk > s.atk ? 'up' : (u.atk < s.atk ? 'down' : '');
    const kws = u.kw.filter(k => k !== 'scudo').map(k => `<span>${KEYWORDS[k].icon}</span>`).join('') + Object.keys(u.ab || {}).map(k => `<span>${KEYWORDS[k].icon}<small>${u.ab[k]}</small></span>`).join('');
    return `<div class="${cls.join(' ')}" data-ref="u${u.uid}" data-card="${c.id}" style="--fc:${facColor(c)};--rc:${RARITIES[c.rarity].color}">
      <div class="u-ring"></div>
      <div class="u-sprite">${unitArt(c)}</div>
      <div class="u-name"><b>${ROLES[roleOf(c.id)].icon}</b>${esc(c.name)}</div>
      ${u.shield ? '<div class="u-bubble"></div>' : ''}
      ${kws ? `<div class="u-kw">${kws}</div>` : ''}
      <div class="u-stats"><span class="u-atk ${atkCls}">${u.atk}</span><i>|</i><span class="u-hp ${hpCls}">${u.hp}</span></div>
      <div class="u-stars" style="--sc:${RARITIES[c.rarity].color}">${'★'.repeat(u.lvl)}</div>
      ${u.frozen > 0 ? `<div class="u-status">💫${u.frozen > 1 ? u.frozen : ''}</div>` : u.slow > 0 ? `<div class="u-status">🐌</div>` : ''}
      ${u.poison > 0 ? `<div class="u-poison">☠️${u.poison}</div>` : ''}
    </div>`;
  }

  /* anteprima grande: carta a sinistra, specifiche a destra */
  function preview(id, lvl, unit, isMine) {
    const info = unit ? tipUnit(unit, isMine) : tipCard(id, lvl);
    const c = getCard(id);
    // frecce per vedere la stessa carta a 1, 2 e 3 stelle
    const nav = (c.collectible || c.special) ? `<div class="pv-nav">
        <button class="pv-arrow" data-pv-card="${id}" data-pv-lvl="${lvl > 1 ? lvl - 1 : 3}" title="Livello precedente">‹</button>
        ${[1, 2, 3].map(l => `<button class="pv-lv ${l === lvl ? 'on' : ''}" data-pv-card="${id}" data-pv-lvl="${l}">${'★'.repeat(l)}</button>`).join('')}
        <button class="pv-arrow" data-pv-card="${id}" data-pv-lvl="${lvl < 3 ? lvl + 1 : 1}" title="Livello successivo">›</button>
      </div>` : '';
    return `<div class="pv"><div class="pv-card">${card(id, lvl, { extraClass: 'pv-big' })}${nav}</div><div class="pv-info">${info}<div class="pv-close">Tocca fuori dalle frecce per chiudere</div></div></div>`;
  }
  function peek(html) { const p = document.getElementById('peek'); p.innerHTML = html; p.classList.add('show'); }
  function unpeek() { const p = document.getElementById('peek'); if (p) p.classList.remove('show'); }

  function cardBack() { return '<div class="card-back"><span>🐉</span></div>'; }

  /* ---------- tooltip ---------- */
  function kwList(kw, ab, range) { return abilityLabels(kw, ab, range).map(l => `<div class="tt-kw"><b>${KEYWORDS[l.k].icon} ${l.label}</b> ${abilityDesc(l.k, l.n)}</div>`).join(''); }
  function fxList(s, fac) { return effectLabels(s, fac).map(l => `<div class="tt-kw fx"><b>${l.icon} ${l.label}</b> ${esc(l.desc)}</div>`).join(''); }
  function abilOverlay(kw, ab, range) {
    const l = abilityLabels(kw, ab);
    return l.length ? `<div class="c-abil">${l.map(x => `<span>${x.label}</span>`).join('')}</div>` : '';
  }
  function effectLine(text) { return text ? `<div class="tt-text">${esc(text).replace(/(Entrata|Ultimo respiro|Inizio turno):/g, '<b>$1:</b>')}</div>` : ''; }
  function effectHelp(s) {
    const h = [];
    if (s.play) h.push('<b>Entrata</b>: succede quando la creatura viene schierata.');
    if (s.death) h.push('<b>Ultimo respiro</b>: succede quando la creatura muore.');
    return h.length ? `<div class="tt-help">${h.join('<br>')}</div>` : '';
  }
  function head(c, lvl) {
    return `<div class="tt-head" style="--fc:${facColor(c)}"><span class="tt-art">${ART.cards[artKey(c)] ? `<img src="assets/cards/${ART.cards[artKey(c)]}" alt="">` : c.art}</span><div><div class="tt-name">${esc(c.name)}</div>
      <div class="tt-sub">${FACTIONS[c.faction].icon} ${FACTIONS[c.faction].name} · <span style="color:${RARITIES[c.rarity].color}">${RARITIES[c.rarity].name}</span> · ${stars(lvl, c.rarity)}</div></div></div>`;
  }
  function tipUnit(u, isMine) {
    const c = getCard(u.id), s = cardStats(u.id, u.lvl);
    const st = [];
    if (u.shield) st.push('🔰 <b>Scudo attivo</b>: il prossimo danno che subisce viene annullato.');
    if (u.slow > 0) st.push(`🐌 <b>Rallentata</b>: metà movimento per ${u.slow} turn${u.slow > 1 ? 'i' : 'o'}.`);
    if (u.frozen > 0) st.push(`💫 <b>Stordita / congelata</b>: per ${u.frozen} turn${u.frozen > 1 ? 'i' : 'o'} non si muove e non attacca.`);
    if (u.poison > 0) st.push(`☠️ <b>Avvelenata</b>: subisce ${u.poison} danni all'inizio di ogni turno del suo proprietario.`);
    if (u.reanimated) st.push('⚱️ Già rianimata una volta.');
    if (u.sundered) st.push('🔨 Armatura spezzata: non può rianimarsi.');
    if (u.heroBuff) st.push('👑 Potenziata dall\'abilità del suo eroe.');
    if (u.atk !== s.atk || u.maxHp !== s.hp) st.push(`✨ Valori del livello ${'★'.repeat(u.lvl)}: ${s.atk}/${s.hp}.`);
    if (u.hp < u.maxHp) st.push(`🩹 Ferita: ${u.hp} su ${u.maxHp} salute.`);
    const melee = !u.kw.includes('distanza') && !u.kw.includes('magia') && !u.kw.includes('scossa') && !u.kw.includes('muro');
    return `${head(c, u.lvl)}
      <div class="tt-stats"><span class="tt-atk">⚔️ ${u.atk} attacco</span><span class="tt-hp">❤️ ${u.hp}/${u.maxHp} salute</span></div>
      <div class="tt-stats small"><span>👣 Movimento ${u.speed}</span><span>🎯 Gittata ${u.range}</span></div>
      ${kwList(u.kw, u.ab, u.range)}${fxList(s, c.faction)}
      <div class="tt-help">${u.kw.indexOf('distanza') !== -1 || u.kw.indexOf('magia') !== -1 || u.kw.indexOf('scossa') !== -1 ? '🏹 A fine turno avanza nella sua riga finché un nemico è entro ' + u.range + ' caselle, poi lo colpisce da lontano.' : (u.speed ? '🗡️ A fine turno avanza di ' + u.speed + ' caselle nella sua riga e attacca il primo nemico entro 2 caselle, anche oltre un alleato.' : '🧱 Resta ferma e colpisce i nemici entro 2 caselle.')}</div>
      ${st.length ? `<div class="tt-state">${st.join('<br>')}</div>` : ''}`;
  }
  function tipCard(id, lvl, playable) {
    const c = getCard(id);
    if (c.type !== 'creature') {
      const sp = cardStats(id, lvl);
      return `<div class="tt-name">${c.art} ${esc(c.name)}</div><div class="tt-sub">✨ Incantesimo${c.collectible ? ' · <span style="color:' + RARITIES[c.rarity].color + '">' + RARITIES[c.rarity].name + '</span> · ' + stars(lvl, c.rarity) : ''}</div>
        <div class="tt-stats"><span class="tt-cost">⌛ ${c.wait ? 'pronta dopo ' + (c.wait === 1 ? '1 turno' : c.wait + ' turni') : 'si usa subito'}</span></div>
        <div class="tt-text">${esc(sp.text || c.text)}</div>
        <div class="tt-help">${c.target ? 'Clicca la carta e poi il bersaglio, oppure trascinala sul bersaglio.' : 'Clicca la carta: l\'effetto parte subito.'} Si usa una volta sola.</div>`;
    }
    const s = cardStats(id, lvl);
    return `${head(c, lvl)}
      <div class="tt-stats"><span class="tt-cost">⌛ ${c.wait ? 'pronta dopo ' + (c.wait === 1 ? '1 turno' : c.wait + ' turni') : 'si gioca subito'}</span><span class="tt-atk">⚔️ ${s.atk}</span><span class="tt-hp">❤️ ${s.hp}</span></div>
      <div class="tt-stats small"><span>👣 Movimento ${s.speed}</span><span>🎯 Gittata ${s.range}</span></div>
      ${kwList(s.kw, s.ab, s.range)}${fxList(s, c.faction)}
      <div class="tt-help">Trascinala in una delle 3 caselle vicine al tuo eroe. Le carte usate e le creature morte non tornano.</div>
      ${playable === false ? '<div class="tt-warn">Non puoi giocarla ora.</div>' : ''}`;
  }
  function kitLines(kit) {
    const H = HEROES[kit.faction];
    return H.abilities.map(ab => {
      const rank = abilityRank(ab, kit.level);
      if (!rank) return `<div class="tt-kw locked">🔒 <b>${ab.icon} ${ab.name}</b> si sblocca al livello ${ABILITY_RANK_LEVELS[ab.lvl][0]}.</div>`;
      return `<div class="tt-kw"><b>${ab.icon} ${ab.name} ${'●'.repeat(rank)}${'○'.repeat(ab.ranks.length - rank)}</b> ${esc(abilityText(ab, rank, kit.faction))}</div>`;
    }).join('');
  }
  function tipHero(p) {
    const H = HEROES[p.hero];
    return `<div class="tt-head" style="--fc:${FACTIONS[p.hero].color}"><span class="tt-art">${p.portrait}</span><div><div class="tt-name">${esc(p.name)}</div>
      <div class="tt-sub">${FACTIONS[p.hero].icon} Eroe ${FACTIONS[p.hero].name} · livello ${p.level}</div></div></div>
      <div class="tt-stats"><span class="tt-hp">❤️ ${Math.max(0, p.hp)}/${p.maxHp}</span></div>
      ${kitLines(p.kit)}
      <div class="tt-help">Se la salute dell'eroe arriva a 0 la battaglia è persa. Le creature nemiche lo colpiscono quando arrivano a tiro in fondo alla loro riga. Carte rimaste: ${p.deck.length} nel mazzo, ${p.hand.length} in mano · ${p.lost} creature perse.</div>`;
  }
  function tipPower(p, key) {
    const pw = p.kit.powers.find(x => x.key === key);
    if (!pw) return '';
    const w = Engine.powerWait(p, pw);
    return `<div class="tt-name">${pw.icon} ${esc(pw.name)}</div><div class="tt-sub">${pw.once ? 'Abilità suprema' : 'Potere eroico'}</div>
      <div class="tt-text">${esc(pw.text)}</div>${w === Infinity ? '<div class="tt-warn">Già usata in questa battaglia.</div>' : (w > 0 ? `<div class="tt-warn">⌛ Pronta tra ${w === 1 ? '1 turno' : w + ' turni'}.</div>` : '<div class="tt-help">✦ Pronta.</div>')}`;
  }

  return { card, unit, cardBack, esc, stars, facColor, tipUnit, tipCard, tipHero, tipPower, kitLines, heroArt, mapImage, ART, preview, peek, unpeek };
})();
