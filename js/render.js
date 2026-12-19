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

  function unit(u, opts) {
    opts = opts || {};
    const c = getCard(u.id);
    const cls = ['unit'];
    if (opts.ready) cls.push('ready');
    if (u.shield) cls.push('shielded');
    if (u.wait > 0) cls.push(u.frozen ? 'frozen' : 'waiting');
    const hpCls = u.hp < u.maxHp ? 'down' : (u.maxHp > c.hp ? 'up' : '');
    const atkCls = u.atk > c.atk ? 'up' : (u.atk < c.atk ? 'down' : '');
    const kws = u.kw.filter(k => k !== 'scudo' || u.shield).map(k => `<span title="${KEYWORDS[k].name}">${KEYWORDS[k].icon}</span>`).join('');
    return `<div class="${cls.join(' ')}" data-ref="u${u.uid}" data-card="${c.id}" style="--fc:${cardColor(c)}">
      <div class="u-art">${c.art}</div>
      <div class="u-kw">${kws}</div>
      <div class="u-name">${esc(c.name)}</div>
      <div class="u-atk ${atkCls}">${u.atk}</div>
      <div class="u-hp ${hpCls}">${u.hp}</div>
      ${u.wait > 0 ? `<div class="u-status">${u.frozen ? '❄️' : '⏳'}</div>` : ''}
    </div>`;
  }

  function cardBack() { return '<div class="card-back"><span>🐉</span></div>'; }

  return { card, unit, cardBack, esc, cardColor, typeLine };
})();
