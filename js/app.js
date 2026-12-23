'use strict';
/* ==========================================================
   RYSE OF LEGENDS — base nella foresta, fortino, accampamento,
   mercato, allenamento, campagna, ricompense
   ========================================================== */

const App = (() => {
  const $ = id => document.getElementById(id);
  const st = {
    current: 'menu', rulesBack: 'menu',
    campTab: 'book', bookFac: 'all', deckFac: 'all', deckDraft: null,
    boatTab: 'shop', shopFac: 'all', shopRar: 'all', packFac: 'umani', sellFac: 'all',
    mapIdx: null, selStage: null, hs: ['umani', 'goblin'],
  };
  const DIFF = { easy: 'Facile', normal: 'Normale', hard: 'Difficile' };

  /* ---------- navigazione e utilità ---------- */
  function show(name) {
    st.current = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    window.scrollTo(0, 0);
    hideTip();
    const init = { menu: initMenu, choose: initChoose, hub: initHub, fortress: initFortress, camp: initCamp, boat: initBoat,
      training: initTraining, arena: initArena, tower: initTower, exped: initExped, campaign: initCampaign, hotseat: initHotseat, rules: initRules }[name];
    if (init) init();
    if (typeof Music !== 'undefined') { Music.scene(name === 'battle' ? 'battle' : 'forest'); if (name === 'battle') $('battle-music').innerHTML = Music.button(); }
  }
  function overlay(html, cls) { $('overlay-box').className = 'overlay-box ' + (cls || ''); $('overlay-box').innerHTML = html; $('overlay').classList.add('show'); }
  function closeOverlay() { $('overlay').classList.remove('show'); }
  function confirm(msg, yes, detail) {
    overlay(`<h2>${R.esc(msg)}</h2>${detail ? `<p class="hint">${detail}</p>` : ''}<div class="row-btns"><button class="btn" id="cf-no">Annulla</button><button class="btn primary" id="cf-yes">Conferma</button></div>`);
    $('cf-no').onclick = closeOverlay;
    $('cf-yes').onclick = () => { closeOverlay(); yes(); };
  }
  function toast(msg, bad) {
    const t = $('app-toast');
    t.textContent = msg; t.className = 'app-toast' + (bad ? ' bad' : ''); void t.offsetWidth; t.classList.add('show');
  }
  const coin = n => `<span class="coin">🪙 ${n}</span>`;

  function hud(id, title, back) {
    const s = Save.load(), H = HEROES[s.hero], L = Save.levelInfo();
    const pct = L.max ? 100 : Math.round(L.into / L.need * 100);
    $(id).innerHTML = `
      ${back ? `<button class="btn small" data-go="${back}">← ${back === 'hub' ? 'Valle' : 'Indietro'}</button>` : `<button class="btn small" data-go="menu">☰ Menu</button>`}
      <h2>${title}</h2>
      <div class="hud-right">
        ${Music.button()}
        <span class="hud-coins" title="Dobloni">🪙 <b>${s.coins}</b></span>
        <button class="hud-hero" data-go="fortress" title="Apri il Fortino">
          <span class="hh-portrait" style="--cc:${FACTIONS[s.hero].color}">${R.heroArt(s.hero, H.portrait)}</span>
          <span class="hh-info"><b>${H.name}</b><small>Livello ${L.level}${L.max ? ' (max)' : ''}</small><span class="xpbar"><i style="width:${pct}%"></i></span></span>
        </button>
      </div>`;
  }

  /* ---------- tooltip delle carte fuori dalla battaglia ---------- */
  function hideTip() { const t = $('tooltip'); if (t) t.classList.remove('show'); }
  function bindTips() {
    // fuori dalla battaglia: tieni premuto (o tasto destro) su una carta per l'anteprima grande
    let t = null, xy = null, opened = false;
    const target = e => !$('screen-battle').classList.contains('active') && e.target.closest('[data-card][data-lvl]');
    document.addEventListener('pointerdown', (e) => {
      const el = target(e); if (!el) return;
      xy = [e.clientX, e.clientY];
      clearTimeout(t);
      t = setTimeout(() => { R.peek(R.preview(el.dataset.card, +el.dataset.lvl)); opened = true; }, 450);
    });
    document.addEventListener('pointermove', (e) => { if (xy && Math.hypot(e.clientX - xy[0], e.clientY - xy[1]) > 8) { clearTimeout(t); xy = null; } });
    document.addEventListener('pointerup', () => { clearTimeout(t); xy = null; });
    document.addEventListener('click', (e) => { if (opened) { e.stopPropagation(); e.preventDefault(); opened = false; } }, true);
    document.addEventListener('contextmenu', (e) => { const el = target(e); if (!el) return; e.preventDefault(); R.peek(R.preview(el.dataset.card, +el.dataset.lvl)); });
    $('peek').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pv-lvl]');
      if (b) { e.stopPropagation(); R.peek(R.preview(b.dataset.pvCard, +b.dataset.pvLvl)); return; }
      R.unpeek();
    });
    // frecce della tastiera quando l'anteprima è aperta
    document.addEventListener('keydown', (e) => {
      const p = $('peek');
      if (!p.classList.contains('show')) return;
      if (e.key === 'Escape') return R.unpeek();
      const on = p.querySelector('.pv-lv.on');
      if (!on || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      const l = +on.dataset.pvLvl, n = e.key === 'ArrowRight' ? (l % 3) + 1 : ((l + 1) % 3) + 1;
      R.peek(R.preview(on.dataset.pvCard, n)); e.preventDefault();
    });
  }

  /* ================= MENU ================= */
  function initMenu() {
    const s = Save.load();
    const has = !!s.hero;
    $('menu-buttons').innerHTML = `
      ${has ? '<button class="btn big primary" id="m-continue">🌲 Continua</button>' : ''}
      <button class="btn big ${has ? '' : 'primary'}" id="m-new">✨ Nuova avventura</button>
      <button class="btn big ghost" id="m-rules">📖 Come si gioca</button>`;
    if (has) $('m-continue').onclick = () => show('hub');
    $('m-new').onclick = () => has ? confirm('Iniziare una nuova avventura?', () => show('choose'), 'Perderai eroe, carte, monete e progressi della campagna.') : show('choose');
    $('m-rules').onclick = () => { st.rulesBack = 'menu'; show('rules'); };
    $('menu-version').innerHTML = 'Versione ' + GAME_VERSION + ' ' + Music.button();
    if (has) {
      const L = Save.levelInfo();
      $('menu-stats').innerHTML = `<span>${HEROES[s.hero].portrait} <b>${HEROES[s.hero].name}</b> · livello ${L.level}</span><span>🪙 <b>${s.coins}</b></span>
        <span>🃏 <b>${Save.distinctOwned()}/${COLLECTIBLE.length}</b> creature</span><span>🗺️ <b>${MAPS.reduce((a, m) => a + (s.campaign[m.id] || 0), 0)}/${MAPS.length * 10}</b></span>`;
    } else $('menu-stats').innerHTML = '';
  }

  /* ================= SCELTA EROE ================= */
  function heroCardHtml(f, level, btn) {
    const H = HEROES[f];
    return `<div class="hero-card" style="--cc:${FACTIONS[f].color}">
      <div class="hc-portrait">${R.heroArt(f, H.portrait)}</div>
      <div class="hc-name">${H.name}</div>
      <div class="hc-title">${FACTIONS[f].icon} ${H.title}</div>
      <p class="hc-desc">${H.desc}</p>
      <ul class="hc-abil">${H.abilities.map(ab => `<li><span>${ab.icon}</span> <b>${ab.name}</b> <small>liv. ${ABILITY_RANK_LEVELS[ab.lvl][0]}</small></li>`).join('')}</ul>
      ${btn || ''}
    </div>`;
  }
  function initChoose() {
    $('choose-grid').innerHTML = FACTION_ORDER.map(f => heroCardHtml(f, 1, `<button class="btn primary" data-pick="${f}">Scegli ${HEROES[f].name}</button>`)).join('');
    $('choose-grid').querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
      Save.newGame(b.dataset.pick);
      show('hub');
      setTimeout(() => welcome(), 300);
    });
  }
  function welcome() {
    overlay(`<div class="result win"><div class="result-icon">🏕️</div><h2>Benvenuto nel tuo fortino!</h2>
      <p>Questa è la tua base nella Valle degli Eroi. Clicca sui luoghi della mappa:</p>
      <ul class="welcome-list">
        <li>🏰 <b>Il Fortino</b>: il tuo eroe, i suoi livelli e le sue abilità.</li>
        <li>🌳 <b>Accampamento sull'Albero</b>: il libro di tutte le creature e il tuo mazzo.</li>
        <li>⛵ <b>Mercato sul Fiume</b>: compra le carte una per una (o copia quelle ★★/★★★ che hai già), combina 3 carte uguali per evolverle, vendi i doppioni. Gli scrigni speciali contengono le creature nero-oro.</li>
        <li>🎯 <b>Campo d'Allenamento</b>: duelli singoli per esperienza e qualche moneta.</li>
        <li>⚔️ <b>Verso la Campagna</b>: la mappa delle sfide, con monete e una carta speciale per ogni vittoria.</li>
        <li>🏟️ <b>Arena dei Campioni</b>: 5 sfide al giorno, punti Gloria, gradi e uno scrigno ogni settimana.</li>
        <li>🗼 <b>La Torre Infinita</b>: sali di piano in piano contro avversari sempre più forti, con un forziere ogni 10 piani.</li>
        <li>⛵ <b>Il Porto delle Spedizioni</b>: un viaggio tra le isole con un mazzo preso a prestito.</li>
      </ul>
      <p class="hint">Hai già un mazzo iniziale di 10 creature e 150 dobloni. Il mazzo crescerà con la campagna.</p>
      <div class="row-btns"><button class="btn primary" id="w-ok">Iniziamo!</button></div></div>`);
    $('w-ok').onclick = closeOverlay;
  }

  /* ================= FORESTA ================= */
  function initHub() {
    const sv = Save.load();
    if (sv.migrated) {
      delete sv.migrated; Save.persist();
      setTimeout(() => toast('Le creature sono cambiate: 60 nuovi personaggi! Hai ricevuto il nuovo mazzo iniziale e monete in cambio delle carte vecchie.'), 400);
    }
    hud('hud-hub', 'La Valle degli Eroi');
    const img = R.mapImage('hub') || R.mapImage('forest');
    if (!$('hub-map').firstChild) {
      $('hub-map').innerHTML = img
        ? `<div class="map-photo"><div class="mp-blur" style="background-image:url('${img}')"></div><div class="mp-frame"><div class="mp-bg" style="background-image:url('${img}')"></div>
            ${Object.keys(Maps.HUB_SPOTS).map(k => { const p = Maps.HUB_SPOTS[k]; return `<div class="hub-area spot" data-place="${k}" style="left:${p.area[0]}%;top:${p.area[1]}%;width:${p.area[2]}%;height:${p.area[3]}%"></div>
              <button class="hub-spot spot" data-place="${k}" style="left:${p.label[0]}%;top:${p.label[1]}%">${p.name}<small>${p.hint}</small></button>`; }).join('')}</div></div>`
        : Maps.hub();
    }
    $('hub-codes').onclick = codesModal;
    $('hub-map').querySelectorAll('.spot').forEach(g => {
      g.onclick = () => { if (g.dataset.place === 'campaign') { st.mapIdx = null; st.selStage = null; } show(g.dataset.place); };
      g.onmouseenter = () => $('hub-map').querySelectorAll(`[data-place="${g.dataset.place}"]`).forEach(x => x.classList.add('lit'));
      g.onmouseleave = () => $('hub-map').querySelectorAll('.lit').forEach(x => x.classList.remove('lit'));
    });
  }

  /* codici regalo: si scrivono nella foresta e sbloccano carte, monete o esperienza */
  function codesModal() {
    overlay(`<h2>🎁 Codici regalo</h2>
      <p class="hint">Hai ricevuto un codice? Scrivilo qui per sbloccare il tuo premio. Ogni codice si usa una sola volta.</p>
      <div class="code-row"><input id="code-in" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Scrivi il codice"><button class="btn primary" id="code-go">Attiva</button></div>
      <div id="code-out" class="code-out"></div>
      <div class="row-btns"><button class="btn" id="code-close">Chiudi</button></div>`);
    const go = () => {
      const r = Codes.redeem($('code-in').value);
      if (!r.ok) { $('code-out').innerHTML = `<div class="code-bad">${R.esc(r.msg)}</div>`; return; }
      const g = r.gift;
      $('code-out').innerHTML = `<div class="code-good"><b>${R.esc(r.msg)}</b>
        <div class="code-prizes">${g.coins ? `<span>${coin('+' + g.coins)}</span>` : ''}${g.xp ? `<span>⭐ +${g.xp} esperienza</span>` : ''}</div>
        <div class="code-cards">${(g.cards || []).map(c => R.card(c.id, c.lvl || 1, { extraClass: 'coll', badge: (c.n || 1) > 1 ? '×' + c.n : '' })).join('')}</div></div>`;
      $('code-in').value = '';
      hud('hud-hub', 'La Valle degli Eroi');
    };
    $('code-go').onclick = go;
    $('code-in').onkeydown = e => { if (e.key === 'Enter') go(); };
    $('code-close').onclick = closeOverlay;
    setTimeout(() => $('code-in').focus(), 50);
  }

  /* ================= FORTINO ================= */
  function levelUnlockText(f, lvl) {
    const H = HEROES[f], parts = [`+1 salute (${heroHp(lvl)})`];
    H.abilities.forEach(ab => {
      const idx = ABILITY_RANK_LEVELS[ab.lvl].indexOf(lvl);
      if (idx === 0) parts.push(`sblocca ${ab.icon} ${ab.name}`);
      else if (idx > 0) parts.push(`potenzia ${ab.icon} ${ab.name}`);
    });
    if (lvl === 1) parts[0] = `${heroHp(1)} salute`;
    return parts.join(' · ');
  }
  function initFortress() {
    hud('hud-fortress', 'Il Fortino', 'hub');
    const s = Save.load(), f = s.hero, H = HEROES[f], L = Save.levelInfo();
    const pct = L.max ? 100 : Math.round(L.into / L.need * 100);
    // si può guardare l'eroe a qualsiasi livello cliccando il percorso dei livelli
    const VL = st.fortView && st.fortView.hero === f ? st.fortView.lvl : L.level;
    const viewing = VL !== L.level;
    const abil = H.abilities.map(ab => {
      const rank = abilityRank(ab, VL), max = ab.ranks.length;
      const levels = ABILITY_RANK_LEVELS[ab.lvl];
      const next = rank < max ? `<div class="ab-next">Al livello ${levels[rank]}: ${R.esc(abilityText(ab, rank + 1, f))}</div>` : '<div class="ab-next done">Potenziata al massimo.</div>';
      return `<div class="ab-card ${rank ? '' : 'locked'}">
        <div class="ab-top"><span class="ab-icon">${ab.icon}</span><div><b>${ab.name}</b><small>${{ power: 'Potere (si ricarica in qualche turno)', ultimate: 'Suprema (una per battaglia)', summonBuff: 'Bonus passivo', turnStart: 'Bonus passivo', battleStart: 'Bonus passivo', allyDeath: 'Bonus passivo' }[ab.type]}</small></div></div>
        <div class="ab-pips">${levels.map((lv, i) => `<span class="${i < rank ? 'on' : ''}" title="Livello ${lv}">${i < rank ? '●' : '○'}</span>`).join('')}<small>liv. ${levels.join(', ')}</small></div>
        <div class="ab-text">${rank ? R.esc(abilityText(ab, rank, f)) : `🔒 Si sblocca al livello ${levels[0]}: ${R.esc(abilityText(ab, 1, f))}`}</div>
        ${next}
      </div>`;
    }).join('');
    const track = Array.from({ length: HERO_MAX_LEVEL }, (_, i) => {
      const lv = i + 1;
      return `<div class="lv-step ${lv <= L.level ? 'reached' : ''} ${lv === L.level ? 'now' : ''} ${lv === VL ? 'viewing' : ''}" data-viewlvl="${lv}" title="Clicca per vedere l'eroe al livello ${lv}"><span class="lv-num">${lv}</span><span class="lv-txt">${levelUnlockText(f, lv)}</span></div>`;
    }).join('');
    $('fortress-body').innerHTML = `
      <div class="fort-top">
        <div class="fort-hero" style="--cc:${FACTIONS[f].color}">
          <div class="fh-portrait">${R.heroArt(f, H.portrait)}</div>
          <div class="fh-info">
            <div class="fh-name">${H.name}</div><div class="fh-title">${FACTIONS[f].icon} ${H.title}</div>
            <div class="fh-stats"><span>⭐ Livello <b>${L.level}</b>/${HERO_MAX_LEVEL}</span><span>❤️ Salute <b>${heroHp(L.level)}</b></span><span>🏆 Vittorie <b>${s.stats.wins}</b></span></div>
            <div class="xp-big"><i style="width:${pct}%"></i><span>${L.max ? 'Livello massimo raggiunto' : `Esperienza ${L.into} / ${L.need}`}</span></div>
            <p class="hint">${H.desc} L'esperienza si guadagna soprattutto al Campo d'Allenamento.</p>
          </div>
        </div>
      </div>
      <h3>Abilità dell'eroe ${viewing ? `<span class="lv-viewing">👁️ anteprima al livello ${VL} (tu sei al livello ${L.level}) · salute ${heroHp(VL)} <button class="btn small" id="lv-back">Torna al mio livello</button></span>` : '<span class="lv-viewing hint">Clicca un livello del percorso per vedere come cambiano le abilità</span>'}</h3>
      <div class="ab-grid ${viewing ? 'is-preview' : ''}">${abil}</div>
      <div class="fort-cols">
        <div><h3>Percorso dei livelli</h3><div class="lv-track">${track}</div></div>
        <div><h3>Cambia eroe</h3><p class="hint">Ogni eroe ha il suo livello: sale solo quello con cui combatti. Le creature restano tutte nel tuo inventario.</p>
          <div class="hero-switch">${FACTION_ORDER.map(x => `<button class="hs-btn ${x === f ? 'on' : ''}" data-hero="${x}" style="--cc:${FACTIONS[x].color}">
            <span>${R.heroArt(x, HEROES[x].portrait)}</span><b>${HEROES[x].name}</b><small>${FACTIONS[x].icon} ${FACTIONS[x].name} · liv. ${Save.heroLevel(x)}</small></button>`).join('')}</div>
          <div class="hero-preview" id="hero-preview"></div>
        </div>
      </div>`;
    $('fortress-body').querySelectorAll('[data-viewlvl]').forEach(el => el.onclick = () => {
      const lv = +el.dataset.viewlvl;
      st.fortView = lv === L.level ? null : { hero: f, lvl: lv };
      initFortress();
    });
    if ($('lv-back')) $('lv-back').onclick = () => { st.fortView = null; initFortress(); };
    $('fortress-body').querySelectorAll('[data-hero]').forEach(b => {
      b.onmouseenter = () => { const hl = Save.heroLevel(b.dataset.hero), k = buildHeroKit(b.dataset.hero, hl); $('hero-preview').innerHTML = `<b>${HEROES[b.dataset.hero].name} al livello ${hl}:</b>` + R.kitLines(k); };
      b.onclick = () => {
        if (b.dataset.hero === f) return;
        s.hero = b.dataset.hero; Save.persist();
        toast(`Ora guidi ${HEROES[s.hero].name}!`);
        initFortress();
      };
    });
  }

  /* ================= ACCAMPAMENTO ================= */
  function tabs(el, items, cur, onPick) {
    $(el).innerHTML = items.map(([k, label]) => `<button class="${k === cur ? 'on' : ''}" data-tab="${k}">${label}</button>`).join('');
    $(el).querySelectorAll('[data-tab]').forEach(b => b.onclick = () => onPick(b.dataset.tab));
  }
  function facFilter(cur, attr, withCounts) {
    return `<div class="seg fac-seg">` + ['all'].concat(FACTION_ORDER, ['neutro']).map(k => {
      const cnt = withCounts && k !== 'all' ? ` <small>${COLLECTIBLE.filter(c => c.faction === k && Save.totalOwned(c.id) > 0).length}/${COLLECTIBLE.filter(c => c.faction === k).length}</small>` : '';
      return `<button data-${attr}="${k}" class="${cur === k ? 'on' : ''}">${k === 'all' ? 'Tutte' : FACTIONS[k].icon + ' ' + FACTIONS[k].name}${cnt}</button>`;
    }).join('') + '</div>';
  }
  const byRarityCost = (a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.cost - b.cost || a.name.localeCompare(b.name);

  function initCamp() {
    hud('hud-camp', 'Accampamento sull\'Albero', 'hub');
    tabs('camp-tabs', [['book', '📖 Libro delle creature'], ['special', '🌙 Creature speciali'], ['deck', '🃏 Il mio mazzo']], st.campTab, t => { st.campTab = t; initCamp(); });
    if (st.campTab === 'book') renderBook(); else if (st.campTab === 'special') renderBook(true); else renderDeck();
    quickLink('camp-tabs', '🛶 Mercato sul Fiume →', 'Vai al mercato per comprare, combinare e vendere carte', () => {
      // se hai modificato il mazzo e va bene, lo salviamo prima di uscire
      if (st.deckDraft && Save.validDeck(st.deckDraft).ok && JSON.stringify(st.deckDraft) !== JSON.stringify(Save.getDeck())) { Save.setDeck(st.deckDraft); toast('Mazzo salvato!'); }
      show('boat');
    });
  }

  function renderBook(special) {
    const list = special ? SPECIALS.slice() : COLLECTIBLE.filter(c => st.bookFac === 'all' || c.faction === st.bookFac).sort((a, b) => FACTION_ORDER.indexOf(a.faction) - FACTION_ORDER.indexOf(b.faction) || byRarityCost(a, b));
    $('camp-body').innerHTML = `
      ${special ? `<p class="hint">🌙 <b>Creature speciali</b>: personaggi rari con la cornice nero-oro, fuori dal libro normale. Attacco e salute restano uguali a ogni livello: salendo di stelle guadagnano nuove abilità. Si ottengono con i <b>codici regalo</b> o con lo <b>Scrigno Speciale</b> al mercato (🪙 900, 2 creature speciali). Una sola copia per mazzo.</p>` : `<p class="hint">Tutte le creature esistenti. A colori quelle che possiedi (con il numero di copie), in bianco e nero quelle che ti mancano. Sfoglia le 3 evoluzioni con la rotella o con i pulsanti ★, clicca una carta per la sua scheda completa.</p>
      ${facFilter(st.bookFac, 'bf', true)}
      <div class="legend">${RARITY_ORDER.map(r => `<span style="color:${RARITIES[r].color}">★ ${RARITIES[r].name}</span>`).join('')}</div>`}
      <div class="book-rows">${FACTION_ORDER.concat(['neutro']).filter(f => list.some(c => c.faction === f)).map(f => `
        <div class="book-row-title" style="--cc:${FACTIONS[f].color}">${FACTIONS[f].icon} ${FACTIONS[f].name}</div>
        <div class="book-row">${list.filter(c => c.faction === f).map(c => {
        const n = Save.totalOwned(c.id);
        const lv = [1, 2, 3].map(l => Save.owned(c.id, l));
        const best = lv[2] ? 3 : lv[1] ? 2 : 1;
        // tre carte in rilievo, una per livello: davanti quella del livello più alto posseduto
        const order = [best, ...[1, 2, 3].filter(l => l !== best)];
        return `<div class="book-item" data-book="${c.id}">
          <div class="evo-stack" data-evo="${c.id}" data-front="${best}" title="Rotella o frecce per sfogliare i 3 livelli, clic per i dettagli">
            ${[3, 2, 1].map(l => R.card(c.id, l, { gray: !lv[l - 1], badge: lv[l - 1] ? '×' + lv[l - 1] : '', extraClass: 'coll pos' + order.indexOf(l) })).join('')}
          </div>
          <div class="evo-tabs">${lv.map((x, i) => `<button class="${x ? 'has' : ''} ${i + 1 === best ? 'on' : ''}" data-lvl="${i + 1}">${'★'.repeat(i + 1)} <b>${x}</b></button>`).join('')}</div></div>`;
      }).join('')}</div>`).join('')}</div>`;
    $('camp-body').querySelectorAll('[data-bf]').forEach(b => b.onclick = () => { st.bookFac = b.dataset.bf; renderBook(); });
    $('camp-body').querySelectorAll('[data-evo]').forEach(el => el.onclick = () => cardDetail(el.dataset.evo, +el.dataset.front || 1));
    /* sfogliare i 3 livelli: pulsanti sotto la pila, rotella sopra la pila, trascinamento col dito */
    $('camp-body').querySelectorAll('.book-item').forEach(item => {
      const stack = item.querySelector('.evo-stack');
      const front = lvl => {
        const order = [lvl, ...[1, 2, 3].filter(l => l !== lvl)];
        stack.dataset.front = lvl;
        stack.querySelectorAll('.card').forEach(cd => { cd.classList.remove('pos0', 'pos1', 'pos2'); cd.classList.add('pos' + order.indexOf(+cd.dataset.lvl)); });
        item.querySelectorAll('.evo-tabs button').forEach(b => b.classList.toggle('on', +b.dataset.lvl === lvl));
      };
      const step = d => front(((+stack.dataset.front - 1 + d + 3) % 3) + 1);
      item.querySelectorAll('.evo-tabs button').forEach(b => {
        b.onclick = e => { e.stopPropagation(); front(+b.dataset.lvl); };
        b.onmouseenter = () => front(+b.dataset.lvl);
      });
      stack.addEventListener('wheel', e => { e.preventDefault(); step(e.deltaY > 0 ? 1 : -1); }, { passive: false });
      let sx = null;
      stack.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
      stack.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 30) step(dx < 0 ? 1 : -1); sx = null; });
    });
  }

  /* scheda della carta: la carta grande a sinistra, a destra cosa significa ogni cosa */
  function cardDetail(id, lvl) {
    const c = getCard(id), s = cardStats(id, lvl);
    const lv = [1, 2, 3].map(l => Save.owned(id, l));
    if (c.type === 'spell') return spellDetail(id, lvl, c, s, lv);
    const legend = `<div class="cd-legend">
      <div><span class="cd-ico">⌛</span><b>Clessidra ${c.wait}</b>: ${c.wait ? `turni che deve passare in mano prima di poterla giocare` : 'si gioca appena arriva in mano'}.</div>
      <div><span class="cd-ico">⚔️</span><b>Attacco ${s.atk}</b> (numero in basso a sinistra): i danni che infligge a ogni colpo.</div>
      <div><span class="cd-ico">❤️</span><b>Salute ${s.hp}</b> (numero in basso a destra): quando arriva a 0 la creatura muore.</div>
      <div><span class="cd-ico">👣</span><b>Movimento ${s.speed}</b>: caselle che avanza a fine turno, sempre nella sua riga.</div>
      <div><span class="cd-ico">🎯</span><b>Gittata ${s.range}</b>: fino a quante caselle colpisce${s.range === 2 ? ' (corpo a corpo, anche oltre un alleato)' : ''}.</div>
      <div><span class="cd-ico" style="color:${RARITIES[c.rarity].color}">★</span><b>${RARITIES[c.rarity].name}</b>: colore della cornice e delle stelle. Le stelle piene sono il livello (★ ★★ ★★★).</div>
    </div>`;
    const abil = abilityLabels(s.kw, s.ab, s.range);
    overlay(`<div class="card-detail">
        <div class="cd-left">${R.card(id, lvl, { extraClass: 'pv-big', gray: !lv[lvl - 1] })}
          <div class="evo-tabs cd-tabs">${lv.map((x, i) => `<button class="${x ? 'has' : ''} ${i + 1 === lvl ? 'on' : ''}" data-cdl="${i + 1}">${'★'.repeat(i + 1)} <b>${x}</b></button>`).join('')}</div>
          <div class="cd-owned">${lv[lvl - 1] ? `Possiedi <b>${lv[lvl - 1]}</b> ${lv[lvl - 1] === 1 ? 'copia' : 'copie'} di questo livello` : 'Non possiedi questo livello'}</div>
        </div>
        <div class="cd-right">
          <h2>${R.esc(c.name)}</h2>
          <div class="cd-sub">${FACTIONS[c.faction].icon} ${FACTIONS[c.faction].name} · <span style="color:${RARITIES[c.rarity].color}">${RARITIES[c.rarity].name}</span> · ${ROLES[roleOf(id)].icon} ${ROLES[roleOf(id)].name} · livello ${'★'.repeat(lvl)}</div>
          <h3>Abilità</h3>
          ${abil.map(l => `<div class="cd-abil"><b>${KEYWORDS[l.k].icon} ${l.label}</b><span>${R.esc(abilityDesc(l.k, l.n))}</span></div>`).join('')}
          ${effectLabels(s, c.faction).map(l => `<div class="cd-abil fx"><b>${l.icon} ${l.label}</b><span>${R.esc(l.desc)}</span></div>`).join('')}
          ${!abil.length && !s.text ? '<p class="hint">Nessuna abilità: combatte con attacco e salute.</p>' : ''}
          <h3>Come leggere la carta</h3>${legend}
          <p class="hint">Al Mercato sul Fiume 3 copie dello stesso livello diventano 1 copia del livello successivo.</p>
          <div class="row-btns"><button class="btn" id="cd-close">Chiudi</button><button class="btn primary" id="cd-boat">⛵ Vai al Mercato</button></div>
        </div></div>`, 'wide');
    document.querySelectorAll('[data-cdl]').forEach(b => b.onclick = () => cardDetail(id, +b.dataset.cdl));
    $('cd-close').onclick = closeOverlay;
    $('cd-boat').onclick = () => { closeOverlay(); st.boatTab = 'combine'; show('boat'); };
  }

  function spellDetail(id, lvl, c, s, lv) {
    const tgt = { enemyUnit: 'una creatura nemica', friendlyUnit: 'una tua creatura', friendlyAny: 'una tua creatura o il tuo eroe', enemyAny: 'una creatura nemica o l\'eroe nemico', anyUnit: 'una creatura qualsiasi' }[c.target];
    overlay(`<div class="card-detail">
        <div class="cd-left">${R.card(id, lvl, { extraClass: 'pv-big', gray: !lv[lvl - 1] })}
          <div class="evo-tabs cd-tabs">${lv.map((x, i) => `<button class="${x ? 'has' : ''} ${i + 1 === lvl ? 'on' : ''}" data-cdl="${i + 1}">${'★'.repeat(i + 1)} <b>${x}</b></button>`).join('')}</div>
          <div class="cd-owned">${lv[lvl - 1] ? `Possiedi <b>${lv[lvl - 1]}</b> ${lv[lvl - 1] === 1 ? 'copia' : 'copie'} di questo livello` : 'Non possiedi questo livello'}</div>
        </div>
        <div class="cd-right">
          <h2>${R.esc(c.name)}</h2>
          <div class="cd-sub">✨ Incantesimo · livello ${'★'.repeat(lvl)}</div>
          <h3>Effetto</h3>
          ${effectLabels({ play: s.effects }, c.faction).map(l => `<div class="cd-abil fx"><b>${l.label}</b><span>${R.esc(s.text)}</span></div>`).slice(0, 1).join('')}
          <h3>Come si usa</h3>
          <div class="cd-legend">
            <div><span class="cd-ico">⌛</span><b>Clessidra ${c.wait}</b>: ${c.wait ? 'turni che deve passare in mano prima di poterla usare' : 'si usa appena arriva in mano'}.</div>
            <div><span class="cd-ico">🎯</span>${tgt ? `Clicca la carta, poi ${tgt} (oppure trascinala sul bersaglio).` : 'Clicca la carta: l\'effetto parte subito, senza scegliere un bersaglio.'}</div>
            <div><span class="cd-ico">♻️</span>Si usa una volta sola, poi la carta è persa per il resto della battaglia. Non occupa caselle sul campo.</div>
            <div><span class="cd-ico">✨</span>Gli incantesimi non hanno razza: puoi metterli in qualsiasi mazzo. Ai livelli ★★ e ★★★ l'effetto è più forte.</div>
          </div>
          <div class="row-btns"><button class="btn" id="cd-close">Chiudi</button><button class="btn primary" id="cd-boat">⛵ Vai al Mercato</button></div>
        </div></div>`, 'wide');
    document.querySelectorAll('[data-cdl]').forEach(b => b.onclick = () => cardDetail(id, +b.dataset.cdl));
    $('cd-close').onclick = closeOverlay;
    $('cd-boat').onclick = () => { closeOverlay(); st.boatTab = 'combine'; show('boat'); };
  }

  function evolutionModal(id) {
    const c = getCard(id);
    const cols = [1, 2, 3].map(l => {
      const n = Save.owned(id, l);
      return `<div class="evo-col">${R.card(id, l, { gray: !n })}<div class="evo-owned">${n ? `Possedute: <b>${n}</b>` : 'Non posseduta'}</div></div>`;
    });
    overlay(`<h2>${c.art} ${R.esc(c.name)}</h2><p class="hint">${FACTIONS[c.faction].icon} ${FACTIONS[c.faction].name}${c.type === 'spell' ? '' : ` · <span style="color:${RARITIES[c.rarity].color}">${RARITIES[c.rarity].name}</span>`} · Al Mercato sul Fiume 3 copie dello stesso livello diventano 1 copia del livello successivo.</p>
      <div class="evo-row">${cols[0]}<div class="evo-arrow">3 ➜ 1</div>${cols[1]}<div class="evo-arrow">3 ➜ 1</div>${cols[2]}</div>
      <div class="row-btns"><button class="btn" id="evo-close">Chiudi</button><button class="btn primary" id="evo-boat">⛵ Vai al Mercato</button></div>`, 'wide');
    $('evo-close').onclick = closeOverlay;
    $('evo-boat').onclick = () => { closeOverlay(); st.boatTab = 'combine'; show('boat'); };
  }

  /* ---- mazzo (libro: a sinistra il mazzo attuale, a destra le carte possedute) ---- */
  function deckPower(deck) { return deck.reduce((a, x) => { const t = cardStats(x.id, x.lvl); return a + (t.atk + t.hp) * 10 + getCard(x.id).cost * 5; }, 0); }
  function renderDeck() {
    if (!st.deckDraft) st.deckDraft = Save.getDeck();
    if (st.deckRar == null) st.deckRar = 'all';
    if (st.deckPage == null) st.deckPage = 0;
    const draft = st.deckDraft, mx = Save.deckMax();
    const inDraft = (id, lvl) => draft.filter(x => x.id === id && x.lvl === lvl).length;
    const grouped = [];
    draft.slice().sort((a, b) => getCard(a.id).cost - getCard(b.id).cost || getCard(a.id).name.localeCompare(getCard(b.id).name) || b.lvl - a.lvl)
      .forEach(x => { const g = grouped.find(y => y.id === x.id && y.lvl === x.lvl); if (g) g.n++; else grouped.push({ id: x.id, lvl: x.lvl, n: 1 }); });
    const inv = Save.inventoryList()
      .filter(x => st.deckFac === 'neutro' ? getCard(x.id).type === 'spell' : getCard(x.id).type !== 'spell' && (st.deckFac === 'all' || getCard(x.id).faction === st.deckFac))
      .filter(x => st.deckFac === 'neutro' || st.deckRar === 'all' || getCard(x.id).rarity === st.deckRar)
      .sort((a, b) => RARITY_ORDER.indexOf(getCard(a.id).rarity) - RARITY_ORDER.indexOf(getCard(b.id).rarity) || getCard(a.id).cost - getCard(b.id).cost || b.lvl - a.lvl || getCard(a.id).name.localeCompare(getCard(b.id).name));
    const PER = 12, pages = Math.max(1, Math.ceil(inv.length / PER));
    st.deckPage = Math.min(st.deckPage, pages - 1);
    const pageItems = inv.slice(st.deckPage * PER, st.deckPage * PER + PER);
    const curve = Array(9).fill(0); draft.forEach(x => curve[Math.min(8, getCard(x.id).cost)]++);
    const cmax = Math.max(1, ...curve);
    const v = Save.validDeck(draft);
    const saved = JSON.stringify(Save.load().deck) === JSON.stringify(draft);
    const facCount = f => Save.inventoryList().filter(x => f === 'neutro' ? getCard(x.id).type === 'spell' : getCard(x.id).type !== 'spell' && (f === 'all' || getCard(x.id).faction === f)).reduce((a, x) => a + x.n, 0);
    $('camp-body').innerHTML = `
      <div class="deckbook">
        <aside class="db-side">
          <div class="db-box"><small>Carte nel mazzo</small><b class="${v.ok ? 'ok' : 'err'}">${draft.length}/${mx}</b><small>Minimo: ${DECK_MIN}</small></div>
          <div class="db-box"><small>Potenza</small><b>${deckPower(draft)}</b></div>
          <div class="db-curve">${curve.map((n, i) => `<div class="bar"><div style="height:${n / cmax * 100}%"></div><span>${i === 8 ? '8+' : i}</span></div>`).join('')}</div>
          <button class="btn small primary" id="deck-auto">✨ Auto</button>
          <button class="btn small" id="deck-clear">Svuota</button>
          <button class="btn small ${saved ? '' : 'primary'}" id="deck-save" ${saved ? 'disabled' : ''}>${saved ? '✔ Salvato' : '💾 Salva'}</button>
          <p class="deck-msg ${v.ok ? 'ok' : 'err'}">${v.ok ? (saved ? 'Mazzo pronto.' : 'Ricordati di salvare.') : v.msg}</p>
          <p class="db-note">Ogni sfida della campagna superata aggiunge un posto nel mazzo, fino a ${DECK_CAP}.</p>
        </aside>
        <div class="db-book">
          <div class="db-page db-left">
            <div class="db-title">Mazzo attuale <small>clicca una carta per toglierla</small></div>
            <div class="db-grid">${grouped.map(g => `<div class="db-card" data-remove="${g.id}@${g.lvl}">${R.card(g.id, g.lvl, { extraClass: 'coll' })}<span>${g.n} ×</span></div>`).join('') || '<p class="db-empty">Il mazzo è vuoto: scegli le carte dalla pagina a destra.</p>'}</div>
          </div>
          <div class="db-page db-right">
            <div class="db-title">Le mie carte
              ${st.deckFac === 'neutro' ? '<span class="db-rank">✨ Incantesimi</span>' : `<span class="db-rank">Rarità: ${['all'].concat(RARITY_ORDER).map(r => `<button data-rar="${r}" class="${st.deckRar === r ? 'on' : ''}" title="${r === 'all' ? 'Tutte' : RARITIES[r].name}" style="--rc:${r === 'all' ? '#f4ead2' : RARITIES[r].color}"></button>`).join('')}</span>`}
              <span class="db-pager"><button data-pg="-1" ${st.deckPage ? '' : 'disabled'}>◀</button>${st.deckPage + 1}/${pages}<button data-pg="1" ${st.deckPage < pages - 1 ? '' : 'disabled'}>▶</button></span>
            </div>
            <div class="db-grid">${pageItems.map(x => {
              const free = x.n - inDraft(x.id, x.lvl);
              return `<div class="db-card ${free ? '' : 'used'}" data-add="${x.id}@${x.lvl}">${R.card(x.id, x.lvl, { extraClass: 'coll' })}<span>${free} / ${x.n}</span></div>`;
            }).join('') || '<p class="db-empty">Nessuna carta con questi filtri.</p>'}</div>
          </div>
          <div class="db-tabs">${['all'].concat(FACTION_ORDER).map(f => `<button data-df="${f}" class="${st.deckFac === f ? 'on' : ''}" title="${f === 'all' ? 'Tutte le creature' : FACTIONS[f].name} (${facCount(f)})" style="--fc:${f === 'all' ? '#8a6a2e' : FACTIONS[f].color}">${f === 'all' ? '★' : FACTIONS[f].icon}</button>`).join('')}
            <button data-df="neutro" class="db-spelltab ${st.deckFac === 'neutro' ? 'on' : ''}" title="Incantesimi (${facCount('neutro')})" style="--fc:${RARITIES.spell.color}">✨</button></div>
        </div>
      </div>`;
    $('camp-body').querySelectorAll('[data-df]').forEach(b => b.onclick = () => { st.deckFac = b.dataset.df; st.deckPage = 0; renderDeck(); });
    $('camp-body').querySelectorAll('[data-rar]').forEach(b => b.onclick = () => { st.deckRar = b.dataset.rar; st.deckPage = 0; renderDeck(); });
    $('camp-body').querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { st.deckPage += +b.dataset.pg; renderDeck(); });
    $('camp-body').querySelectorAll('[data-add]').forEach(el => el.onclick = () => {
      const [id, l] = el.dataset.add.split('@'), lvl = +l, c = getCard(id);
      if (draft.length >= mx) return toast(`Per ora il mazzo può avere al massimo ${mx} carte. Supera sfide della campagna per aumentarlo.`, true);
      if (inDraft(id, lvl) >= Save.owned(id, lvl)) return toast('Hai già inserito tutte le copie che possiedi.', true);
      if ((c.rarity === 'unique' || c.special) && draft.some(x => x.id === id)) return toast(`${c.name} è ${c.special ? 'Speciale' : 'Unica'}: una sola copia per mazzo.`, true);
      if (draft.filter(x => x.id === id).length >= MAX_COPIES) return toast(`Al massimo ${MAX_COPIES} copie di ${c.name} nel mazzo (di qualsiasi livello).`, true);
      draft.push({ id, lvl }); renderDeck();
    });
    $('camp-body').querySelectorAll('[data-remove]').forEach(el => el.onclick = () => {
      const [id, l] = el.dataset.remove.split('@');
      const i = draft.findIndex(x => x.id === id && x.lvl === +l); if (i >= 0) draft.splice(i, 1); renderDeck();
    });
    $('deck-auto').onclick = () => { st.deckDraft = Save.autoDeck(); renderDeck(); };
    $('deck-clear').onclick = () => { st.deckDraft = []; renderDeck(); };
    $('deck-save').onclick = () => {
      const r = Save.validDeck(draft);
      if (!r.ok) return toast(r.msg, true);
      Save.setDeck(draft); toast('Mazzo salvato!'); renderDeck();
    };
  }

  /* ================= MERCATO SUL FIUME ================= */
  function initBoat() {
    hud('hud-boat', 'Mercato sul Fiume', 'hub');
    st.deckDraft = null;
    if (!st.boatTab) st.boatTab = 'shop';
    tabs('boat-tabs', [['shop', '🛒 Carte'], ['combine', '🔮 Combina'], ['packs', '🌙 Scrigni speciali'], ['sell', '💰 Vendi']], st.boatTab, t => { st.boatTab = t; initBoat(); });
    ({ combine: renderCombine, packs: renderPacks, shop: renderShop, sell: renderSell })[st.boatTab]();
    quickLink('boat-tabs', '🃏 Il mio mazzo →', 'Apri il tuo mazzo nell\'Accampamento', () => { st.campTab = 'deck'; show('camp'); });
  }
  /* scorciatoia tra mercato e mazzo, senza ripassare dalla valle */
  function quickLink(tabsId, label, title, go) {
    const b = document.createElement('button');
    b.className = 'tab quick-link'; b.textContent = label; b.title = title;
    b.onclick = go;
    $(tabsId).appendChild(b);
  }

  function renderCombine() {
    const inv = Save.inventoryList().filter(x => x.lvl < 3).sort((a, b) => (b.n >= 3) - (a.n >= 3) || b.n - a.n || byRarityCost(getCard(a.id), getCard(b.id)));
    $('boat-body').innerHTML = `
      <div class="boat-intro"><span class="bi-icon">🧙‍♂️</span><p>"Portami <b>3 copie uguali</b> dello stesso livello e le fonderò in <b>una sola creatura più forte</b>: ★ ➜ ★★ ➜ ★★★. Se una copia era nel tuo mazzo, ci metto al suo posto la versione evoluta."</p></div>
      <div class="combine-grid">${inv.map(x => {
        const c = getCard(x.id), ready = x.n >= 3;
        const a = cardStats(x.id, x.lvl), b = cardStats(x.id, x.lvl + 1);
        return `<div class="combine-item ${ready ? 'ready' : ''}">
          ${R.card(x.id, x.lvl, { extraClass: 'coll small' })}
          <div class="ci-info"><b>${R.esc(c.name)}</b>${R.stars(x.lvl, c.rarity)}
            <div class="ci-bar"><i style="width:${Math.min(100, x.n / 3 * 100)}%"></i><span>${x.n} / 3</span></div>
            <small>${'★'.repeat(x.lvl + 1)}: ${a.atk}/${a.hp} ➜ <b>${b.atk}/${b.hp}</b>${b.kw.length > a.kw.length ? ' + ' + b.kw.filter(k => !a.kw.includes(k)).map(k => KEYWORDS[k].name).join(', ') : ''}</small>
            <button class="btn small ${ready ? 'primary' : ''}" data-comb="${x.id}@${x.lvl}" ${ready ? '' : 'disabled'}>Combina ➜ ${'★'.repeat(x.lvl + 1)}</button>
          </div></div>`;
      }).join('') || '<p class="hint">Non hai ancora creature da combinare.</p>'}</div>`;
    $('boat-body').querySelectorAll('[data-comb]').forEach(b => b.onclick = () => {
      const [id, l] = b.dataset.comb.split('@'), lvl = +l;
      if (!Save.combine(id, lvl)) return;
      overlay(`<div class="result win"><h2>Evoluzione riuscita!</h2>
        <div class="merge-anim"><div class="merge-src">${[0, 1, 2].map(i => `<div style="--i:${i}">${R.card(id, lvl)}</div>`).join('')}</div><div class="merge-dst">${R.card(id, lvl + 1)}</div></div>
        <p>${R.esc(getCard(id).name)} è salita a <b>${'★'.repeat(lvl + 1)}</b>.</p>
        <div class="row-btns"><button class="btn primary" id="m-ok">Fantastico!</button></div></div>`, 'wide');
      $('m-ok').onclick = () => { closeOverlay(); initBoat(); };
    });
  }

  function renderPacks() {
    const s = Save.load();
    $('boat-body').innerHTML = `
      <div class="boat-intro"><span class="bi-icon">🧔</span><p>"Le creature normali le trovi una per una nella bottega accanto. Qui vendo solo gli <b>scrigni speciali</b>: dentro ci sono le creature con la cornice nero-oro, che non si comprano in nessun altro modo!"</p></div>
      <div class="pack-grid">${PACKS.map(P => `
        <div class="pack-card">
          <div class="pk-icon">${P.icon}</div><div class="pk-name">${P.name}</div><p>${P.desc}</p>
          ${P.faction ? `<div class="pk-fac">${FACTION_ORDER.map(f => `<button data-pf="${f}" class="${st.packFac === f ? 'on' : ''}" title="${FACTIONS[f].name}">${FACTIONS[f].icon}</button>`).join('')}</div><small>${FACTIONS[st.packFac].name}</small>` : ''}
          <button class="btn primary" data-pack="${P.id}" ${s.coins < P.price ? 'disabled' : ''}>Compra · 🪙 ${P.price}</button>
        </div>`).join('')}</div>`;
    $('boat-body').querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { st.packFac = b.dataset.pf; renderPacks(); });
    $('boat-body').querySelectorAll('[data-pack]').forEach(b => b.onclick = () => {
      const got = Save.openPack(b.dataset.pack, st.packFac);
      if (!got) return toast('Non hai abbastanza dobloni.', true);
      revealCards('Cosa c\'è nello scrigno?', got, () => initBoat());
      hud('hud-boat', 'Mercato sul Fiume', 'hub');
    });
  }

  function revealCards(title, got, done) {
    overlay(`<div class="result win"><h2>${title}</h2><div class="pack">${got.map((r, i) =>
      `<div class="pack-slot" style="--d:${i * 0.2}s"><div class="flip"><div class="flip-back">${R.cardBack()}</div><div class="flip-front">${R.card(r.id, r.lvl)}${r.isNew ? '<span class="badge-new">NUOVA</span>' : ''}</div></div></div>`).join('')}</div>
      <p class="hint">Clicca sulle carte per girarle.</p><div class="row-btns"><button class="btn primary" id="rv-ok">Prendi le carte</button></div></div>`, 'wide');
    document.querySelectorAll('.pack-slot').forEach(sl => sl.onclick = () => sl.classList.add('open'));
    setTimeout(() => document.querySelectorAll('.pack-slot').forEach((sl, i) => setTimeout(() => sl.classList.add('open'), i * 250)), 1400);
    $('rv-ok').onclick = () => { closeOverlay(); if (done) done(); };
  }

  function renderShop() {
    const s = Save.load();
    const list = COLLECTIBLE.filter(c => (st.shopFac === 'all' || c.faction === st.shopFac) && (st.shopFac === 'neutro' || st.shopRar === 'all' || c.rarity === st.shopRar)).sort(byRarityCost);
    $('boat-body').innerHTML = `
      <div class="boat-intro"><span class="bi-icon">👩‍🌾</span><p>"Cerchi una creatura precisa? Te la vendo a livello ★. Più è rara, più costa. Se ne hai già una a ★★ o ★★★ posso fartene una <b>copia</b> uguale: costa come le 3 o 9 copie ★ che servirebbero per comporla."</p></div>
      ${facFilter(st.shopFac, 'sf')}
      ${st.shopFac === 'neutro' ? '' : `<div class="seg">${['all'].concat(RARITY_ORDER).map(r => `<button data-sr="${r}" class="${st.shopRar === r ? 'on' : ''}">${r === 'all' ? 'Tutte' : `<span style="color:${RARITIES[r].color}">★</span> ${RARITIES[r].name} · 🪙 ${RARITIES[r].price}`}</button>`).join('')}</div>`}
      <div class="card-grid">${list.map(c => {
        const n = Save.totalOwned(c.id);
        const best = Save.owned(c.id, 3) ? 3 : Save.owned(c.id, 2) ? 2 : 1;
        // comprare una ★ oppure copiare una ★★/★★★ che possiedi già
        const btn = l => { const p = Save.cardPrice(c.id, l), ok = s.coins >= p;
          return `<button class="btn small ${ok ? 'primary' : ''}" data-buy="${c.id}@${l}" ${ok ? '' : 'disabled'} title="${l > 1 ? `Costa come ${Math.pow(3, l - 1)} copie ★` : ''}">${l === 1 ? 'Compra ★' : 'Copia ' + '★'.repeat(l)} · 🪙 ${p}</button>`; };
        const lv = [1].concat([2, 3].filter(l => Save.owned(c.id, l)));
        return `<div class="shop-item">${R.card(c.id, best, { extraClass: 'coll', badge: n ? '×' + n : '' })}<div class="shop-btns">${lv.map(btn).join('')}</div></div>`;
      }).join('')}</div>`;
    $('boat-body').querySelectorAll('[data-sf]').forEach(b => b.onclick = () => { st.shopFac = b.dataset.sf; renderShop(); });
    $('boat-body').querySelectorAll('[data-sr]').forEach(b => b.onclick = () => { st.shopRar = b.dataset.sr; renderShop(); });
    $('boat-body').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const [id, l] = b.dataset.buy.split('@');
      if (!Save.buyCard(id, +l)) return toast('Non hai abbastanza dobloni.', true);
      toast(`Hai comprato ${getCard(id).name} ${'★'.repeat(+l)}!`);
      hud('hud-boat', 'Mercato sul Fiume', 'hub'); renderShop();
    });
  }

  function renderSell() {
    const inv = Save.inventoryList().filter(x => st.sellFac === 'all' || getCard(x.id).faction === st.sellFac)
      .sort((a, b) => byRarityCost(getCard(a.id), getCard(b.id)) || a.lvl - b.lvl);
    $('boat-body').innerHTML = `
      <div class="boat-intro"><span class="bi-icon">🧑‍💼</span><p>"Compro i tuoi doppioni! Pago di più per le carte rare e per quelle evolute. Le copie che usi nel mazzo restano a te."</p></div>
      ${facFilter(st.sellFac, 'xf')}
      <div class="card-grid">${inv.map(x => {
        const free = Save.available(x.id, x.lvl), val = Save.sellValue(x.id, x.lvl);
        return `<div class="shop-item">${R.card(x.id, x.lvl, { extraClass: 'coll', count: `${x.n} copi${x.n === 1 ? 'a' : 'e'}${x.n - free ? ` · ${x.n - free} nel mazzo` : ''}` })}
          <button class="btn small" data-sell="${x.id}@${x.lvl}" ${free ? '' : 'disabled'}>Vendi · 🪙 ${val}</button></div>`;
      }).join('') || '<p class="hint">Niente da vendere.</p>'}</div>`;
    $('boat-body').querySelectorAll('[data-xf]').forEach(b => b.onclick = () => { st.sellFac = b.dataset.xf; renderSell(); });
    $('boat-body').querySelectorAll('[data-sell]').forEach(b => b.onclick = () => {
      const [id, l] = b.dataset.sell.split('@');
      if (!Save.sell(id, +l)) return toast('Questa copia è nel tuo mazzo.', true);
      toast(`Venduta: +🪙 ${Save.sellValue(id, +l)}`);
      hud('hud-boat', 'Mercato sul Fiume', 'hub'); renderSell();
    });
  }

  /* ================= ALLENAMENTO ================= */
  function initTraining() {
    hud('hud-training', 'Campo d\'Allenamento', 'hub');
    st.deckDraft = null;
    const s = Save.load(), L = Save.levelInfo();
    const toBonus = TRAINING_BONUS_EVERY - (s.training.wins % TRAINING_BONUS_EVERY);
    $('training-body').innerHTML = `
      <div class="boat-intro"><span class="bi-icon">🧔‍♂️</span><p>"Qui ci si allena! Duelli singoli contro avversari di ogni fazione: poche monete, ma tanta <b>esperienza</b> per il tuo eroe."</p></div>
      <div class="train-bonus"><div><b>Premio fedeltà</b>: ogni ${TRAINING_BONUS_EVERY} vittorie ricevi <b>una carta Normale o migliore</b> e <b>🪙 50</b>.</div>
        <div class="ci-bar big"><i style="width:${(s.training.wins % TRAINING_BONUS_EVERY) / TRAINING_BONUS_EVERY * 100}%"></i><span>${s.training.wins % TRAINING_BONUS_EVERY} / ${TRAINING_BONUS_EVERY} · ancora ${toBonus}</span></div>
        <small>Duelli giocati: ${s.training.played} · vinti: ${s.training.wins}</small></div>
      <div class="train-grid">${TRAINING.map((T, i) => {
        const lv = Math.max(1, Math.min(HERO_MAX_LEVEL, L.level + T.lvOff));
        return `<div class="train-card">
          <div class="tc-icon">${T.icon}</div><div class="tc-name">${T.name}</div><p>${T.desc}</p>
          <ul><li>Difficoltà: <b>${DIFF[T.diff]}</b></li><li>Eroe avversario: livello <b>${lv}</b></li><li>Mazzo avversario: ${FOE_MIN + i} carte (il tuo: ${Save.getDeck().length})</li></ul>
          <div class="tc-rew">Vittoria: <b>⭐ ${T.xp} esperienza</b> · ${coin(T.coins)}</div>
          <button class="btn primary" data-train="${i}">Combatti</button></div>`;
      }).join('')}</div>`;
    $('training-body').querySelectorAll('[data-train]').forEach(b => b.onclick = () => startTraining(+b.dataset.train));
  }

  function startTraining(i) {
    const s = Save.load(), T = TRAINING[i], L = Save.levelInfo();
    const fac = FACTION_ORDER[Math.floor(Math.random() * 6)];
    const lv = Math.max(1, Math.min(HERO_MAX_LEVEL, L.level + T.lvOff));
    const names = { umani: 'Capitano Brann', elfi: 'Arciera Lyra', nonmorti: 'Necromante Vyrn', goblin: 'Sgherro Nix', draghi: 'Domatrice Kael', angeli: 'Paladina Isolde' };
    Battle.start({
      mode: 'training',
      p0: { name: HEROES[s.hero].name, hero: s.hero, level: L.level, deck: Save.getDeck() },
      p1: { name: names[fac], hero: fac, level: lv, deck: Save.enemyDeck([fac], FOE_MIN + i, T.maxR, T.lv), isAI: true, difficulty: T.diff },
      rows: fieldRows(s),
      bg: ['battle-training', 'battle-m0'],
    }, (res) => {
      const out = Save.trainingResult(i, res.winner === 0);
      rewardScreen(out, { again: () => startTraining(i), back: () => show('training'), extra: out.bonus ? '<p class="gold">🎁 Premio fedeltà: 5 vittorie raggiunte!</p>' : '' });
    });
  }

  /* ================= CAMPAGNA ================= */
  /* una mappa si apre quando la precedente è finita (boss sconfitto) */
  function mapUnlocked(k) { const s = Save.load(); return k === 0 || (s.campaign[MAPS[k - 1].id] || 0) >= 10; }
  function latestMap() { let k = 0; while (k + 1 < MAPS.length && mapUnlocked(k + 1)) k++; return k; }
  function initCampaign() {
    if (st.mapIdx == null || !mapUnlocked(st.mapIdx)) { st.mapIdx = latestMap(); st.selStage = null; }
    hud('hud-campaign', MAPS[st.mapIdx].name, 'hub');
    st.deckDraft = null;
    const s = Save.load(), map = MAPS[st.mapIdx], prog = s.campaign[map.id] || 0;
    if (st.selStage == null) st.selStage = Math.min(prog, 9);
    const img = R.mapImage(map.id);
    if (img) {
      const masks = map.stages.filter((x, i) => i <= prog).map(x => `radial-gradient(circle at ${x.x / 10}% ${x.y / 6.4}%, #000 ${x === map.stages[prog] ? 9 : 8}%, transparent ${x === map.stages[prog] ? 12 : 11}%)`).join(',');
      $('campaign-map').innerHTML = `<div class="map-photo camp-photo"><div class="mp-blur" style="background-image:url('${img}')"></div><div class="mp-frame">
        <div class="mp-bg gray" style="background-image:url('${img}')"></div>
        <div class="mp-bg color" style="background-image:url('${img}');-webkit-mask-image:${masks};mask-image:${masks}"></div>
        ${Maps.campaignNodesOnly(st.mapIdx, prog)}</div></div>`;
    } else $('campaign-map').innerHTML = Maps.campaign(st.mapIdx, prog);
    $('campaign-map').querySelectorAll('.node').forEach(n => n.onclick = () => { st.selStage = +n.dataset.stage; renderStagePanel(); markSel(); });
    markSel();
    renderStagePanel();
  }
  function markSel() { $('campaign-map').querySelectorAll('.node').forEach(n => n.classList.toggle('sel', +n.dataset.stage === st.selStage)); }

  function renderStagePanel() {
    const s = Save.load(), map = MAPS[st.mapIdx], prog = s.campaign[map.id] || 0, i = st.selStage, S = map.stages[i];
    const locked = i > prog, done = i < prog;
    const H = HEROES[S.hero];
    $('campaign-side').innerHTML = `
      <div class="cs-map"><small>${map.subtitle}</small><b>${map.name}</b><p>${map.story}</p>
        <div class="ci-bar"><i style="width:${prog * 10}%"></i><span>${prog} / 10 sfide</span></div></div>
      <div class="cs-stage ${locked ? 'locked' : ''}">
        <div class="cs-head"><span class="cs-portrait" style="--cc:${FACTIONS[S.hero].color}">${R.heroArt(S.hero, H.portrait)}</span>
          <div><small>Sfida ${i + 1}${S.boss ? ' · BOSS' : ''}</small><b>${S.name}</b><span>${R.esc(S.enemy)} · ${FACTIONS[S.hero].icon} eroe ${FACTIONS[S.hero].name} liv. ${S.level}</span></div></div>
        <ul><li>Mazzo nemico: <b>${S.size}</b> carte · il tuo: <b>${Save.getDeck().length}</b> (max ${Save.deckMax()})</li>
          <li>Fazioni nemiche: ${S.factions.map(f => FACTIONS[f].icon + ' ' + FACTIONS[f].name).join(', ')} · campo a ${S.rows || map.rows || 2} righe</li>
          <li>Salute nemica: <b>${heroHp(S.level) + (S.hpBonus || 0)}</b></li></ul>
        ${locked ? '<div class="cs-lock">🔒 Supera le sfide precedenti per sbloccarla.</div>' : ''}
        <div class="cs-rew"><b>${done ? 'Rigiocandola' : 'Ricompensa'}:</b> ${coin(stageRewardCoins(i, !done, st.mapIdx))} · ⭐ ${stageRewardXp(i, !done, st.mapIdx)} esperienza</div>
        ${!done ? `<div class="cs-card"><small>${S.boss ? 'Carta Unica' : 'Carta speciale'} alla prima vittoria:</small>${R.card(S.reward.id, S.reward.lvl, { extraClass: 'coll' })}</div>` : '<div class="cs-done">✔ Sfida già superata. La carta speciale è già tua.</div>'}
        ${locked ? '' : `<button class="btn big primary" id="cs-fight">⚔️ ${done ? 'Rigioca' : 'Combatti'}</button>`}
      </div>
      <div class="cs-future"><b>Mappe</b>${MAPS.map((m, k) => {
          const open = mapUnlocked(k), p = s.campaign[m.id] || 0;
          return `<button class="map-pick ${k === st.mapIdx ? 'on' : ''}" data-map="${k}" ${open ? '' : 'disabled'}>${open ? (p >= 10 ? '✔' : '🗺️') : '🔒'} ${m.subtitle}: ${m.name} <small>${open ? p + '/10' : 'finisci la mappa precedente'}</small></button>`;
        }).join('')}
        </div>`;
    if (!locked) $('cs-fight').onclick = () => startCampaign(i);
    $('campaign-side').querySelectorAll('[data-map]').forEach(b => b.onclick = () => { st.mapIdx = +b.dataset.map; st.selStage = null; initCampaign(); });
  }

  function startCampaign(i) {
    const s = Save.load(), map = MAPS[st.mapIdx], S = map.stages[i], L = Save.levelInfo();
    Battle.start({
      mode: 'campaign',
      p0: { name: HEROES[s.hero].name, hero: s.hero, level: L.level, deck: Save.getDeck() },
      p1: { name: S.enemy, hero: S.hero, level: S.level, portrait: S.boss ? '😈' : null, deck: Save.enemyDeck(S.factions, S.size, S.maxR, S.lv, map.id + '-' + i), isAI: true,
        difficulty: st.mapIdx > 0 ? (i < 1 ? 'normal' : 'hard') : (i < 1 ? 'easy' : i < 4 ? 'normal' : 'hard'), hpBonus: S.hpBonus || 0 },
      rows: S.rows || map.rows || 2,
      bg: ['battle-' + map.id, 'battle-m0'],
    }, (res) => {
      const out = Save.campaignResult(st.mapIdx, i, res.winner === 0);
      const next = out.won && i + 1 < 10 ? () => { st.selStage = i + 1; startCampaign(i + 1); } : null;
      st.selStage = out.won ? Math.min(i + 1, 9) : i;
      rewardScreen(out, { again: () => startCampaign(i), back: () => show('campaign'), next,
        extra: out.won && i === 9 && out.first ? '<p class="gold">Hai sconfitto Lord Mor\'ghul e liberato le Terre di Brumafonda!</p>' : '' });
    });
  }

  /* ================= ARENA DEI CAMPIONI ================= */
  function modeBg(id) { document.querySelectorAll(`.mode-bg[data-bg="${id}"]`).forEach(el => { const img = R.mapImage(id); if (img) el.style.backgroundImage = `url('${img}')`; }); }
  function initArena() {
    hud('hud-arena', 'Arena dei Campioni', 'hub');
    modeBg('arena');
    st.deckDraft = null;
    const wk = Modes.arenaWeekly();
    const a = Modes.arenaState(), gi = Modes.gradeOf(a.glory), G = Modes.GRADES[gi], NG = Modes.GRADES[gi + 1];
    const opp = Modes.arenaOpponents(), won = a.fights.filter(Boolean).length, played = a.fights.filter(x => x != null).length;
    const pct = NG ? Math.round((a.glory - G.min) / (NG.min - G.min) * 100) : 100;
    $('arena-body').innerHTML = `
      <div class="mode-head glass">
        <div class="grade-badge" style="--gc:${G.color}"><span>${G.icon}</span><b>${G.name}</b></div>
        <div class="mh-main">
          <div class="mh-title">🏆 Gloria: <b>${a.glory}</b> ${NG ? `<small>· ancora ${NG.min - a.glory} per ${NG.icon} ${NG.name}</small>` : '<small>· grado massimo!</small>'}</div>
          <div class="ci-bar big"><i style="width:${pct}%;background:linear-gradient(90deg,${G.color},${NG ? NG.color : G.color})"></i><span>${NG ? `${a.glory - G.min} / ${NG.min - G.min}` : 'Leggenda'}</span></div>
          <p class="hint">Ogni giorno 5 sfide nuove. Vittoria <b>+${Modes.GLORY_WIN}</b> Gloria, sconfitta <b>−${Modes.GLORY_LOSS}</b> (non scendi mai sotto il grado raggiunto). Vincile tutte e 5 per un premio di 🪙 100.</p>
        </div>
        <div class="mh-side"><small>Oggi</small><b>${won} / ${Modes.ARENA_FIGHTS}</b><small>vittorie</small></div>
      </div>
      <div class="arena-grid">${opp.map(o => `
        <div class="arena-card glass ${o.done === true ? 'won' : o.done === false ? 'lost' : ''} ${o.i === 4 ? 'champion' : ''}">
          <div class="ac-portrait" style="--cc:${FACTIONS[o.hero].color}">${R.heroArt(o.hero, HEROES[o.hero].portrait)}</div>
          <small>${o.i === 4 ? '👑 Campione del giorno' : 'Sfida ' + (o.i + 1)}</small>
          <b>${R.esc(o.name)}</b>
          <span>${o.factions.map(f => FACTIONS[f].icon).join(' ')} liv. ${o.level} · ${o.size} carte</span>
          ${o.done === true ? '<div class="ac-res win">✔ Vinta</div>' : o.done === false ? '<div class="ac-res lose">✖ Persa</div>'
            : `<button class="btn primary" data-arena="${o.i}">⚔️ Combatti</button>`}
        </div>`).join('')}</div>
      ${played >= Modes.ARENA_FIGHTS ? '<p class="mode-note glass">Hai giocato tutte le sfide di oggi. Torna domani per 5 nuovi avversari!</p>' : ''}
      <div class="grades glass"><b>Gradi e premi</b>${Modes.GRADES.map((g, i) => `
        <div class="gr ${i === gi ? 'on' : ''} ${a.reached.indexOf(g.id) !== -1 ? 'got' : ''}" style="--gc:${g.color}"><span>${g.icon}</span><div><b>${g.name}</b> <small>da ${g.min} Gloria</small>
          <small>${g.reach ? 'Al primo arrivo: ' + (g.reach.coins ? '🪙 ' + g.reach.coins : 'una carta ' + RARITIES[g.reach.card].name) + ' · ' : ''}Scrigno settimanale: 🪙 ${g.chest}${g.chestCard ? ' + una carta Rara' : ''}</small></div></div>`).join('')}
        <p class="hint">Lo scrigno della settimana si apre la prima volta che entri nell'arena di lunedì, in base al grado che hai.</p></div>`;
    $('arena-body').querySelectorAll('[data-arena]').forEach(b => b.onclick = () => startArena(+b.dataset.arena));
    if (wk) setTimeout(() => {
      overlay(`<h2>🎁 Scrigno della settimana</h2><p>Grado ${wk.grade.icon} <b>${wk.grade.name}</b>: ricevi ${coin(wk.coins)}${wk.card ? ' e una carta:' : '.'}</p>
        ${wk.card ? `<div class="pack"><div class="pack-slot open"><div class="flip"><div class="flip-back">${R.cardBack()}</div><div class="flip-front">${R.card(wk.card.id, wk.card.lvl)}</div></div></div></div>` : ''}
        <div class="row-btns"><button class="btn primary" id="wk-ok">Grazie!</button></div>`);
      $('wk-ok').onclick = () => { closeOverlay(); initArena(); };
    }, 300);
  }
  function startArena(i) {
    const s = Save.load(), L = Save.levelInfo(), o = Modes.arenaOpponents()[i];
    if (o.done != null) return;
    Battle.start({
      mode: 'arena',
      p0: { name: HEROES[s.hero].name, hero: s.hero, level: L.level, deck: Save.getDeck() },
      p1: { name: o.name, hero: o.hero, level: o.level, deck: Save.enemyDeck(o.factions, o.size, o.maxR, o.lv, o.seed), isAI: true, difficulty: o.diff },
      rows: fieldRows(s),
      bg: ['battle-arena', 'arena', 'battle-m0'],
    }, (res) => {
      const out = Modes.arenaResult(i, res.winner === 0);
      const next = Modes.arenaOpponents().find(x => x.done == null);
      rewardScreen(out, { back: () => show('arena'), backLabel: 'Torna all\'arena', next: next ? () => startArena(next.i) : null, nextLabel: 'Prossima sfida →',
        extra: `<p class="gold">🏆 Gloria ${out.glory >= 0 ? '+' : ''}${out.glory}</p>${out.reached ? `<p class="gold">${out.reached.icon} Nuovo grado: <b>${out.reached.name}</b>!</p>` : ''}${out.perfect ? '<p class="gold">✨ Tutte e 5 vinte: +🪙 100!</p>' : ''}` });
    });
  }

  /* ================= TORRE INFINITA ================= */
  function initTower() {
    hud('hud-tower', 'La Torre Infinita', 'hub');
    modeBg('tower');
    st.deckDraft = null;
    const t = Modes.towerState(), F = Modes.towerFloor(t.floor);
    const nextChest = Math.ceil(t.floor / 10) * 10, C = Modes.towerChest(nextChest);
    // la scala mostra i piani dal tuo fino al prossimo forziere (la torre non finisce mai)
    const floors = [];
    for (let f = nextChest; f >= Math.max(1, t.floor - 1); f--) floors.push(Modes.towerFloor(f));
    const run = t.run;
    $('tower-body').innerHTML = `
      <div class="tower-layout">
        <div class="tower-ladder glass">
          <div class="tl-head">🗼 La torre non finisce mai: ecco i piani fino al prossimo forziere</div>
          ${floors.map(x => `
          <div class="tl-floor ${x.floor === t.floor ? 'now' : x.floor < t.floor ? 'done' : ''} ${x.guardian ? 'guardian' : ''}">
            <span class="tl-num">${x.floor}</span>
            <span class="tl-name">${x.guardian ? '🛡️ ' + x.name : x.floor < t.floor ? '✔ superato' : x.floor === t.floor ? '⚔️ Tocca a te' : 'Piano ' + x.floor}
              <small>${x.guardian ? `🎁 forziere: 🪙 ${x.coins + Modes.towerChest(x.floor).coins} + carta ${RARITIES[Modes.towerChest(x.floor).rarity].name}` : `🪙 ${x.coins} · ⭐ ${x.xp}`}</small></span>
            <span class="tl-lv">liv. ${x.level}</span></div>`).join('')}
          <div class="tl-foot">⋯ e avanti all'infinito, sempre più difficile</div>
        </div>
        <div class="tower-main glass">
          <small>Piano attuale</small><div class="tm-floor">${t.floor}</div>
          <div class="tm-name">${F.guardian ? '🛡️ ' + F.name : 'Avversario ' + FACTIONS[F.hero].icon + ' ' + FACTIONS[F.hero].name}</div>
          <ul><li>Eroe nemico: livello <b>${F.level}</b>${F.hpBonus ? ` · salute +${F.hpBonus}` : ''}</li><li>Mazzo nemico: <b>${F.size}</b> carte · campo a ${F.rows} righe</li>
            <li>Se vinci questo piano: ${coin(F.coins)} · ⭐ ${F.xp}${F.guardian ? ' + il forziere' : ''}</li></ul>
          <div class="tm-run">💰 <b>Questa scalata</b>: ${coin(run.coins)} · ⭐ ${run.xp} esperienza · 🃏 ${run.cards.length} carte <small>(già tue: le tieni anche se perdi)</small></div>
          <div class="tm-tries">🎟️ Scalate di oggi: <b>${Math.min(t.used, Modes.TOWER_PER_DAY)} / ${Modes.TOWER_PER_DAY}</b>${t.floor > 1 ? ' <small>· la scalata in corso puoi continuarla quanto vuoi</small>' : ''}</div>
          ${Modes.towerCanFight() ? `<button class="btn big primary" id="tw-go">⚔️ ${t.floor === 1 ? 'Inizia una scalata' : 'Affronta il piano ' + t.floor}</button>` : '<div class="tm-wait">⏳ Hai già fatto la scalata di oggi. Torna domani!</div>'}
          ${t.floor > 1 ? '<button class="btn small" id="tw-reset">↺ Abbandona la scalata</button>' : ''}
          <div class="tm-stats"><span>🏅 Record: piano <b>${t.best}</b></span><span>🎁 Forzieri aperti: <b>${t.chests}</b></span><span>🔁 Scalate: <b>${t.climbs + 1}</b></span></div>
        </div>
      </div>
      <div class="tower-rules glass">
        <b>📜 Regole della torre</b>
        <ul>
          <li><b>Ogni piano vinto paga subito</b> dobloni ed esperienza (sempre di più salendo). I premi sono tuoi per sempre, anche se poi perdi.</li>
          <li>Ogni <b>10 piani</b> c'è un <b>Guardiano</b> più forte: battendolo apri un <b>forziere</b> con dobloni extra e una carta (Rara, Unica ogni 30 piani, ★★ dal piano 40).</li>
          <li>A ogni piano il tuo eroe parte con la <b>salute piena</b>: sono gli avversari a diventare sempre più forti. Si misurano con <b>il tuo eroe</b>: al piano 1 sono 3 livelli sotto di te, al piano 9 al tuo livello e poi ti superano (1 livello ogni 3 piani). Salendo hanno sempre più carte ★★ e ★★★, le carte Uniche dal piano 4, salute extra e dal piano 5 il computer gioca in modalità difficile.</li>
          <li>Se <b>perdi</b> non perdi niente di quello che hai vinto, ma la scalata finisce: si riparte dal <b>piano 1</b>. Il tuo <b>record</b> resta salvato.</li>
          <li>Puoi iniziare <b>una scalata al giorno</b>. Una scalata comincia quando affronti il piano 1 e finisce quando perdi: finché vinci puoi continuarla senza limiti, anche il giorno dopo. Conviene arrivare più in alto possibile, perché i piani alti e i forzieri pagano molto di più.</li>
        </ul>
      </div>`;
    if ($('tw-go')) $('tw-go').onclick = startTower;
    if ($('tw-reset')) $('tw-reset').onclick = () => confirm('Abbandonare la scalata?', () => { Modes.towerRestart(); initTower(); }, 'Torni al piano 1. I premi già vinti restano tuoi, il record resta salvato. Per ripartire userai la scalata del giorno: se oggi l\'hai già usata, dovrai aspettare domani.');
  }
  function startTower() {
    if (!Modes.towerCanFight()) { toast('Hai già fatto la scalata di oggi. Torna domani!', true); return show('tower'); }
    Modes.towerBegin();
    const s = Save.load(), L = Save.levelInfo(), t = Modes.towerState(), F = Modes.towerFloor(t.floor);
    Battle.start({
      mode: 'tower',
      p0: { name: HEROES[s.hero].name, hero: s.hero, level: L.level, deck: Save.getDeck(), hp: Modes.towerHp() },
      p1: { name: F.name, hero: F.hero, level: F.level, portrait: F.guardian ? '🗿' : null, deck: Save.enemyDeck([F.hero], F.size, F.maxR, F.lv, 'tower-' + F.floor), isAI: true, difficulty: F.diff, hpBonus: F.hpBonus },
      rows: F.rows,
      bg: ['battle-tower', 'battle-m0'],
    }, (res) => {
      const won = res.winner === 0, out = Modes.towerResult(won, res.G.players[0].hp);
      rewardScreen(out, { back: () => show('tower'), backLabel: 'Torna alla torre', next: won ? startTower : null, nextLabel: `Sali al piano ${out.floor + 1} →`, again: undefined,
        extra: won ? `<p class="gold">🗼 Piano ${out.floor} superato!</p>${out.chest ? `<p class="gold">🎁 Forziere del piano ${out.floor}: ${coin(out.chest.coins)} e una carta!</p>` : ''}`
          : `<p>Sei caduto al piano <b>${out.floor}</b>: la scalata finisce qui.</p><p class="gold">In questa scalata hai vinto in tutto ${coin(out.run.coins)} e ⭐ ${out.run.xp}${out.run.cards.length ? ' e ' + out.run.cards.length + ' carte' : ''}: sono già tuoi.</p><p class="hint">${Modes.towerCanFight() ? 'Puoi ripartire dal piano 1 oggi stesso.' : 'Hai già usato la scalata di oggi: torna domani per ripartire dal piano 1!'}</p>` });
    });
  }

  /* ================= SPEDIZIONI ================= */
  function initExped() {
    hud('hud-exped', 'Il Porto delle Spedizioni', 'hub');
    st.deckDraft = null;
    const e = Modes.expState(), img = R.mapImage('expedition') || 'assets/maps/expedition.jpg';
    const I = Modes.ISLES, N = Modes.NODE;
    const routes = [], nodes = [];
    Object.keys(I).forEach(k => I[k].to.forEach(t => {
      const walked = e && e.path.indexOf(k) !== -1 && e.path[e.path.indexOf(k) + 1] === t;
      routes.push(`<line x1="${I[k].x}" y1="${I[k].y}" x2="${I[t].x}" y2="${I[t].y}" class="exp-route ${walked ? 'walked' : ''}"/>`);
    }));
    Object.keys(I).forEach(k => {
      if (k === 'start') return;
      const type = e ? (e.types[k] || 'boss') : (k === 'boss' ? 'boss' : null);
      const can = e && Modes.canGo(k), here = e && e.pos === k, seen = e && e.path.indexOf(k) !== -1;
      nodes.push(`<g class="exp-node ${can ? 'can' : ''} ${here ? 'here' : ''} ${seen ? 'seen' : ''} ${type === 'boss' ? 'boss' : ''}" data-isle="${k}" transform="translate(${I[k].x},${I[k].y})">
        ${can ? '<circle r="40" class="en-pulse"/>' : ''}<circle r="${type === 'boss' ? 34 : 26}" class="en-base"/>
        <text y="${type === 'boss' ? 12 : 9}" text-anchor="middle" font-size="${type === 'boss' ? 32 : 24}">${type ? N[type].icon : '🏝️'}</text></g>`);
    });
    const ship = e ? I[e.pos] : I.start;
    $('exp-map').innerHTML = `<div class="exp-map" style="${img ? `background-image:url('${img}')` : ''}">
      <svg viewBox="0 0 1000 640" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${routes.join('')}${nodes.join('')}
        <g class="exp-ship" transform="translate(${ship.x},${ship.y - (e && e.pos !== 'start' ? 44 : 0)})"><text text-anchor="middle" font-size="34" y="10">⛵</text></g></svg></div>`;
    $('exp-map').querySelectorAll('.exp-node.can').forEach(g => g.onclick = () => expGo(g.dataset.isle));
    $('exp-map').querySelectorAll('.exp-node').forEach(g => {
      const k = g.dataset.isle, type = e ? (e.types[k] || 'boss') : null;
      if (type) g.setAttribute('title', N[type].name);
      g.onmouseenter = () => { if (type) $('exp-tip').innerHTML = `<b>${N[type].icon} ${N[type].name}</b> ${N[type].desc}`; };
    });
    if (!e) {
      $('exp-side').innerHTML = `
        <div class="cs-map"><small>Avventura</small><b>Le Isole dei Pirati</b>
          <p>Salpa con un <b>mazzo preso a prestito</b> e attraversa le isole fino all'Isola del Teschio. A ogni bivio scegli la rotta: pirati, tesori, incontri misteriosi e fuochi da campo. Dopo ogni vittoria scegli <b>1 carta su 3</b> per rinforzare il mazzo.</p></div>
        <div class="exp-rules glass-in"><div>❤️ La salute dell'eroe passa da un'isola all'altra: si recupera vincendo, ai fuochi da campo e ai pozzi.</div>
          <div>💰 Il bottino raccolto diventa <b>dobloni</b> alla fine (metà se perdi).</div>
          <div>🏆 Vinci contro il capitano per 🪙 150 + bottino, tanta esperienza e, a volte, puoi <b>tenere una delle carte trovate</b>.</div>
          <div>🃏 Il tuo mazzo vero non si tocca: ogni spedizione riparte da un mazzo di <b>14 carte della tua razza</b>, che cresce di una carta a ogni vittoria.</div>
          <div>⚖️ I pirati hanno un mazzo <b>alla pari con il tuo</b>: stesso numero di carte, stesse rarità e stesse stelle. I nemici temibili e Capitan Teschio hanno una carta in più e ne migliorano qualcuna. Più rinforzi il tuo mazzo, più forti diventano anche loro: conta scegliere bene!</div>
          <div>❤️ Dopo ogni vittoria l'eroe recupera un po' di salute (il 30%).</div>
          <div>📅 Puoi partire per <b>una spedizione al giorno</b>; quella iniziata puoi finirla quando vuoi.</div></div>
        ${Modes.expCanStart() ? '<button class="btn big primary" id="exp-start">⛵ Salpa!</button>' : '<div class="tm-wait">⏳ Hai già fatto la spedizione di oggi. Torna domani!</div>'}`;
      if ($('exp-start')) $('exp-start').onclick = () => { if (!Modes.expCanStart()) return initExped(); Modes.expStart(); initExped(); };
      return;
    }
    const pct = Math.round(e.hp / e.maxHp * 100);
    $('exp-side').innerHTML = `
      <div class="cs-map"><small>Spedizione in corso</small><b>Le Isole dei Pirati</b>
        <div class="tm-hp"><span>❤️ Salute</span><div class="ci-bar big hp"><i style="width:${pct}%"></i><span>${e.hp} / ${e.maxHp}</span></div></div>
        <div class="exp-stats"><span>💰 Bottino <b>${e.loot}</b></span><span>🃏 Mazzo <b>${e.deck.length}</b> carte</span><span>🗺️ Isole <b>${e.path.length - 1}</b> / 6</span></div></div>
      <p class="exp-tip glass-in" id="exp-tip">${e.over ? '' : 'Scegli la prossima isola: quelle che brillano sono raggiungibili. Passa sopra un\'isola per sapere cosa c\'è.'}</p>
      <div class="row-btns col"><button class="btn" id="exp-deck">🃏 Guarda il mazzo</button><button class="btn small" id="exp-quit">🏳️ Abbandona la spedizione</button></div>
      <div class="exp-legend">${Object.keys(N).map(k => `<span>${N[k].icon} ${N[k].name}</span>`).join('')}</div>`;
    $('exp-deck').onclick = () => {
      const groups = {}; e.deck.forEach(x => { const k = x.id + '@' + x.lvl; groups[k] = (groups[k] || 0) + 1; });
      overlay(`<h2>🃏 Il mazzo della spedizione</h2><div class="exp-deckgrid">${Object.keys(groups).map(k => { const [id, l] = k.split('@'); return `<div>${R.card(id, +l, { extraClass: 'coll', badge: groups[k] > 1 ? '×' + groups[k] : '' })}</div>`; }).join('')}</div>
        <div class="row-btns"><button class="btn primary" id="ed-ok">Chiudi</button></div>`, 'wide');
      $('ed-ok').onclick = closeOverlay;
    };
    $('exp-quit').onclick = () => confirm('Abbandonare la spedizione?', () => { const out = Modes.expFinish(false); Modes.expAbandon(); expEnd(out, true); }, 'Ricevi metà del bottino raccolto in dobloni.');
    // cose in sospeso: una carta da scegliere o un incontro
    if (e.pending) expOffer();
    else if (e.event) expEventModal();
    else if (e.over) { Modes.expAbandon(); initExped(); }
  }
  function expGo(k) {
    const res = Modes.expMove(k);
    if (!res) return;
    const e = Modes.expState();
    if (res.type === 'fight' || res.type === 'elite' || res.type === 'boss') return startExpBattle();
    initExped();
    if (res.type === 'treasure' && !e.pending) toast(`💰 Tesoro! +${res.loot} di bottino.`);
    if (res.type === 'treasure' && e.pending) toast(`💰 Tesoro! +${res.loot} di bottino e una carta.`);
    if (res.type === 'camp') toast(`🔥 Ti riposi: +${res.heal} salute.`);
  }
  function expOffer() {
    const e = Modes.expState();
    overlay(`<h2>🃏 ${e.pending.why}</h2><p class="hint">Clicca la carta che vuoi aggiungere al mazzo della spedizione.</p>
      <div class="exp-offer">${e.pending.cards.map((c, i) => `<div class="eo-card" data-pick="${i}">${R.card(c.id, c.lvl)}</div>`).join('')}</div>
      <div class="row-btns"><button class="btn small" id="eo-skip">Non prendere niente</button></div>`, 'wide');
    document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { Modes.expPick(+b.dataset.pick); closeOverlay(); initExped(); });
    $('eo-skip').onclick = () => { Modes.expPick(null); closeOverlay(); initExped(); };
  }
  function expEventModal() {
    const e = Modes.expState(), E = Modes.EVENTS[e.event];
    overlay(`<div class="exp-event"><div class="ee-icon">${E.icon}</div><h2>${E.title}</h2><p>${E.text}</p>
      <div class="row-btns col">${E.options.map(o => `<button class="btn ${o.id !== 'leave' ? 'primary' : ''}" data-opt="${o.id}" ${o.need && !o.need(e) ? 'disabled' : ''}>${o.label}</button>`).join('')}</div></div>`);
    document.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { closeOverlay(); const r = Modes.expEvent(b.dataset.opt); initExped(); if (r && r.msg) toast(r.msg); });
  }
  function startExpBattle() {
    const e = Modes.expState(), en = Modes.enemyFor(e.pos);
    Battle.start({
      mode: 'exped',
      p0: { name: HEROES[e.hero].name, hero: e.hero, level: e.level, deck: e.deck, hp: e.hp },
      p1: { name: en.name, hero: en.hero, level: en.level, portrait: en.type === 'boss' ? '☠️' : null, deck: Modes.mirrorDeck(e, en.hero, en.size, en.upgrade), isAI: true, difficulty: en.diff, hpBonus: en.hpBonus },
      rows: fieldRows(Save.load()),
      bg: ['battle-exped', 'battle-m0'],
    }, (res) => {
      const won = res.winner === 0;
      const out = Modes.expBattle(won, res.G.players[0].hp);
      if (out) return expEnd(out);
      show('exped');
    });
  }
  function expEnd(out, quit) {
    rewardScreen(out, { back: () => { if (out.keep) return; Modes.expAbandon(); show('exped'); }, backLabel: 'Torna al porto',
      extra: out.won ? '<p class="gold">☠️ Hai sconfitto Capitan Teschio! Spedizione completata.</p>' : `<p>${quit ? 'Hai abbandonato la spedizione.' : 'La spedizione è finita.'} Il bottino vale metà.</p>` });
    if (out.keep) {
      // premio raro: puoi tenere una delle carte trovate
      const box = document.createElement('div');
      box.className = 'exp-keep';
      box.innerHTML = `<h3>🎁 Premio raro! Scegli una carta trovata da tenere per sempre (★):</h3><div class="exp-offer">${out.keep.map((c, i) => `<div class="eo-card" data-keep="${i}">${R.card(c.id, 1)}</div>`).join('')}</div>`;
      document.querySelector('#overlay-box .result').appendChild(box);
      $('r-back').disabled = true;
      box.querySelectorAll('[data-keep]').forEach(b => b.onclick = () => { const c = Modes.expKeep(+b.dataset.keep); toast(`${getCard(c.id).name} è tua!`); out.keep = null; $('r-back').disabled = false; box.remove(); });
    }
  }

  /* ================= RICOMPENSE ================= */
  function rewardScreen(out, o) {
    const L = Save.levelInfo(), pct = L.max ? 100 : Math.round(L.into / L.need * 100);
    let lvlHtml = '';
    if (out.levelUp) {
      const f = Save.load().hero;
      lvlHtml = `<div class="levelup">⭐ <b>Livello ${out.levelUp}!</b> ${levelUnlockText(f, out.levelUp)}</div>`;
    }
    overlay(`<div class="result ${out.won ? 'win' : 'lose'}">
      <div class="result-icon">${out.won ? '🏆' : '💀'}</div>
      <h2>${out.won ? 'Vittoria!' : 'Sconfitta'}</h2>
      ${o.extra || ''}
      <div class="rewards"><div class="rw">${coin('+' + out.coins)}<small>dobloni</small></div><div class="rw">⭐ +${out.xp}<small>esperienza</small></div></div>
      <div class="xp-big"><i style="width:${pct}%"></i><span>Livello ${L.level} · ${L.max ? 'massimo' : `${L.into} / ${L.need}`}</span></div>
      ${lvlHtml}
      ${out.card ? `<h3>Nuova carta!</h3><div class="pack"><div class="pack-slot"><div class="flip"><div class="flip-back">${R.cardBack()}</div><div class="flip-front">${R.card(out.card.id, out.card.lvl)}</div></div></div></div>` : ''}
      ${!out.won ? '<p class="hint">Suggerimento: combina le carte al Mercato sul Fiume e allenati per far salire di livello il tuo eroe.</p>' : ''}
      <div class="row-btns">
        <button class="btn" id="r-back">${o.backLabel || 'Torna alla mappa'}</button>
        ${o.again ? `<button class="btn" id="r-again">${o.againLabel || 'Riprova'}</button>` : ''}
        ${o.next ? `<button class="btn primary" id="r-next">${o.nextLabel || 'Prossima sfida →'}</button>` : ''}
      </div></div>`, 'wide');
    document.querySelectorAll('.pack-slot').forEach(sl => { sl.onclick = () => sl.classList.add('open'); setTimeout(() => sl.classList.add('open'), 1200); });
    $('r-back').onclick = () => { closeOverlay(); o.back(); };
    if (o.again) $('r-again').onclick = () => { closeOverlay(); o.again(); };
    if (o.next) $('r-next').onclick = () => { closeOverlay(); o.next(); };
  }

  /* ================= HOTSEAT ================= */
  function initHotseat() {
    [0, 1].forEach(p => {
      $('hs-hero-' + p).innerHTML = FACTION_ORDER.map(f => `<button class="hs-btn ${st.hs[p] === f ? 'on' : ''}" data-h="${f}" style="--cc:${FACTIONS[f].color}"><span>${R.heroArt(f, HEROES[f].portrait)}</span><b>${HEROES[f].name}</b><small>${FACTIONS[f].icon} ${FACTIONS[f].name}</small></button>`).join('');
      $('hs-hero-' + p).querySelectorAll('[data-h]').forEach(b => b.onclick = () => { st.hs[p] = b.dataset.h; initHotseat(); });
    });
    $('hs-start').onclick = startHotseat;
  }
  function startHotseat() {
    const deck = f => Save.enemyDeck([f], 15, 'unique', [.6, .3, .1]);
    Battle.start({
      mode: 'hotseat',
      p0: { name: 'Giocatore 1', hero: st.hs[0], level: 15, deck: deck(st.hs[0]) },
      p1: { name: 'Giocatore 2', hero: st.hs[1], level: 15, deck: deck(st.hs[1]) },
      rows: 2,
      bg: ['battle-m0'],
    }, (res) => {
      const w = res.winner;
      overlay(`<div class="result win"><div class="result-icon">🏆</div>
        <h2>${w < 0 ? 'Pareggio!' : `Vince ${R.esc(res.G.players[w].name)}!`}</h2>
        <div class="row-btns"><button class="btn" id="r-back">Menu</button><button class="btn primary" id="r-again">Rivincita</button></div></div>`);
      $('r-back').onclick = () => { closeOverlay(); show('menu'); };
      $('r-again').onclick = () => { closeOverlay(); startHotseat(); };
    });
  }

  /* ================= REGOLE ================= */
  function initRules() {
    $('rules-back').onclick = () => show(st.rulesBack);
    const fac = FACTION_ORDER.map(k => `<li><b>${FACTIONS[k].icon} ${FACTIONS[k].name}</b> (eroe: ${HEROES[k].portrait} ${HEROES[k].name}): ${FACTIONS[k].desc}</li>`).join('');
    $('rules-body').innerHTML = `
      <h3>🎯 Obiettivo</h3><p>Porta a zero la salute dell'eroe avversario.</p>
      <h3>🔄 Il turno</h3>
      <ul>
        <li>All'inizio del turno peschi una carta, finché il mazzo non finisce. Ogni carta ha una <b>clessidra ⌛</b>: il numero di turni che deve passare in mano prima di poterla giocare. Le carte deboli si giocano subito, le più forti richiedono più turni. Quando la clessidra arriva a zero la carta si illumina (✦) e puoi giocare tutte le carte pronte che vuoi, finché hai caselle libere.</li>
        <li><b>Il mazzo</b>: da 10 a ${DECK_CAP} carte (il massimo cresce di 1 per ogni sfida della campagna superata, quindi arrivi a ${DECK_CAP} finendo la prima mappa). Gli sfidanti di arena, torre, spedizioni e allenamento hanno sempre mazzi da ${FOE_MIN} a ${FOE_MAX} carte. Di ogni carta puoi mettere <b>al massimo ${MAX_COPIES} copie</b>, contando tutti i livelli insieme; le carte <b>Uniche</b> e le <b>Speciali</b> una sola copia. Gli incantesimi stanno nel loro segnalibro ✨ e hanno un colore tutto loro, senza rarità.</li>
        <li><b>Incantesimi</b>: carte senza razza che si mettono in qualsiasi mazzo. Hanno anche loro la clessidra; quando sono pronte le clicchi (o le trascini) sul bersaglio, per esempio la Freccia del Cacciatore fa 4 danni a una creatura o all'eroe nemico. Si usano una volta sola. Alcuni <b>donano un'abilità</b> a una tua creatura per il resto della battaglia: Vigilanza, Contrattacco, Armatura, Vampirismo o Furia.</li>
        <li>Il mazzo è mescolato a caso: qualsiasi carta può arrivare in qualsiasi momento. Tra le prime carte ce n'è sempre almeno una che si gioca subito. Accanto al mazzo vedi la <b>prossima carta</b> che pescherai, così puoi pianificare.</li>
        <li>Anche i poteri dell'eroe hanno una clessidra: dopo l'uso si ricaricano in qualche turno. L'abilità suprema è pronta dopo alcuni turni e si usa una sola volta per battaglia.</li>
        <li><b>Trascina</b> (o clicca) le carte nelle <b>3 caselle vicine al tuo eroe</b> e usa il <b>potere</b> del tuo eroe. Dal livello 14 l'eroe ha anche un'<b>abilità suprema</b>, usabile una volta per battaglia.</li>
        <li>Premi <b>Fine turno</b>: tutte le tue creature <b>avanzano e attaccano da sole</b>, partendo dalla più avanzata.</li>
      </ul>
      <h3>🗺️ Il campo di battaglia</h3>
      <ul>
        <li>Ogni riga ha <b>10 caselle</b>: le prime 5 sono la tua metà campo, le altre 5 quella del nemico. Le prime 5 sfide della campagna si giocano su <b>2 righe</b>; da lì in poi il campo standard è di <b>3 righe</b>, in tutte le modalità.</li>
        <li>Una creatura <b>resta sempre nella riga</b> in cui la schieri: non cambia mai riga. Può scavalcare un alleato che le sta davanti (per esempio un arciere fermo a tirare) e fermarsi nella prima casella libera; solo i nemici la bloccano.</li>
        <li>I fanti avanzano di <b>2 caselle</b> per turno, la <b>Cavalleria</b> di <b>3</b>.</li>
        <li>Una creatura si ferma appena ha un nemico a tiro. Chi combatte corpo a corpo (anche la cavalleria) <b>avanza il più possibile</b> e si ferma solo quando il nemico è subito davanti; colpisce a <b>2 caselle</b> solo se in mezzo c'è qualcuno, per esempio un lanciere dietro a un soldato corazzato colpisce il nemico che sta davanti al compagno. Se uccide il nemico, chi combatte corpo a corpo (fanti e cavalleria) <b>continua ad avanzare</b> con i passi che gli restano, finché non trova un altro nemico; arcieri, maghi e chi ha <b>Vigilanza</b> restano invece al loro posto. Le creature si muovono in ordine, prima quelle più avanzate. Gli archi tirano più lontano: <b>Arco corto 3</b>, <b>Arco 4</b>, <b>Assedio 5</b>. Le creature di sostegno (sacerdotesse, druidi, sciamani, negromanti) colpiscono con la <b>Magia</b> a 3 o 4 caselle e restano nelle retrovie.</li>
        <li>Solo alcune abilità colpiscono nelle righe vicine: <b>Fendente</b> (il bersaglio e chi gli sta sopra e sotto) e <b>Vigilanza</b> (i nemici nelle caselle subito attorno, anche quelli che l'hanno superata: finché ne ha uno vicino resta ferma a colpirlo). Senza Vigilanza una creatura guarda solo in avanti: chi l'ha superata non la vede.</li>
        <li>Chi arriva in fondo alla riga colpisce l'<b>eroe nemico</b>. Rispondono agli attacchi solo le creature con <b>Contrattacco</b>.</li>
        <li><b>Le carte non tornano</b>: il mazzo si esaurisce e le creature morte sono perse per tutta la battaglia, per te e per il nemico. Se entrambi restano senza forze, vince chi ha più salute.</li>
      </ul>
      <h3>⭐ Livelli e rarità delle carte</h3>
      <ul>
        <li>Ogni creatura ha <b>3 livelli</b> (★, ★★, ★★★). A ogni livello migliorano attacco e salute, e spesso anche gli effetti o le parole chiave.</li>
        <li>Al <b>Mercato sul Fiume</b> 3 copie uguali dello stesso livello diventano 1 copia del livello successivo.</li>
        <li>Il colore delle stelle indica la rarità: <span style="color:${RARITIES.common.color}">★ Comune</span>, <span style="color:${RARITIES.normal.color}">★ Normale</span>, <span style="color:${RARITIES.rare.color}">★ Rara</span>, <span style="color:${RARITIES.unique.color}">★ Unica</span>. Le carte Uniche possono stare nel mazzo una sola volta. Le <b>creature speciali</b> hanno la cornice nero-oro: stanno in un catalogo a parte nell'accampamento, si ottengono con i codici regalo o con lo Scrigno Speciale, e anche loro una sola copia per mazzo.</li>
        <li>Il mazzo parte da <b>${DECK_MIN} carte</b> e ogni sfida della campagna superata aggiunge un posto, fino a <b>${DECK_CAP}</b>. Anche i nemici portano mazzi sempre più grandi.</li>
      </ul>
      <h3>🏕️ La Valle degli Eroi</h3>
      <ul>
        <li><b>Il Fortino</b>: livello del tuo eroe (massimo ${HERO_MAX_LEVEL}) e abilità. A ogni livello l'eroe guadagna 1 salute. Ai livelli 1, 4, 9 e 14 ottiene una nuova abilità, e ai livelli 8, 12, 17, 20, 25 e 28 le potenzia. Il livello 30 si raggiunge verso la 7ª-8ª mappa giocando anche arena, torre e spedizioni.</li>
        <li><b>Accampamento sull'Albero</b>: libro di tutte le creature ed editor del mazzo.</li>
        <li><b>Mercato sul Fiume</b>: compra le carte una per una, oppure fai una copia di una carta ★★ o ★★★ che hai già (costa come 3 o 9 copie ★); combina, vendi i doppioni e compra gli Scrigni Speciali con le creature nero-oro.</li>
        <li><b>Campo d'Allenamento</b>: duelli per esperienza e qualche moneta, con un premio ogni ${TRAINING_BONUS_EVERY} vittorie.</li>
        <li><b>Campagna</b>: 10 mappe da 10 sfide, ognuna con un boss finale. Ogni sfida superata dà monete, esperienza e una carta speciale.</li>
        <li><b>Arena dei Campioni</b>: ogni giorno 5 avversari nuovi. Vittoria +30 Gloria, sconfitta −10 (mai sotto il grado raggiunto). Gradi Bronzo, Argento, Oro e Leggenda, con un premio al primo arrivo e uno scrigno ogni settimana.</li>
        <li><b>La Torre Infinita</b>: piani sempre più difficili con il tuo mazzo, ogni piano vinto paga subito. Si può iniziare una scalata al giorno. Se perdi ricominci dal piano 1 tenendo i premi. Ogni 10 piani un Guardiano con un forziere e una carta.</li>
        <li><b>Spedizioni</b>: una al giorno. Un percorso a bivi tra le isole fino a Capitan Teschio, con un mazzo preso a prestito di 14 carte che rinforzi scegliendo 1 carta su 3 dopo ogni vittoria; i nemici hanno un mazzo alla pari con il tuo (stesse rarità e stelle). Il bottino diventa dobloni e a volte puoi tenere una carta trovata.</li>
      </ul>
      <h3>✨ Abilità</h3>
      <p>Una creatura può non avere abilità oppure averne più di una: le combinazioni la rendono più o meno forte. Le abilità con un numero (per esempio Armatura 1) crescono di 1 al livello ★★★. Ogni razza ha le sue abilità tipiche: i Non-morti si rianimano, gli Angeli infliggono danni sacri che impediscono la rianimazione, i Draghi volano e colpiscono ad area.</p>
      ${['Attacco', 'Difesa', 'Movimento', 'Potenziamento', 'Stati'].map(g => `<h4>${g}</h4><ul>${Object.keys(KEYWORDS).filter(k => KEYWORDS[k].group === g).map(k => `<li><b>${KEYWORDS[k].icon} ${KEYWORDS[k].name}${KEYWORDS[k].valued ? ' N' : ''}</b>: ${KEYWORDS[k].desc}</li>`).join('')}</ul>`).join('')}
      <h3>🏰 Fazioni ed eroi</h3><ul>${fac}</ul>
      <h3>🖱️ Comandi</h3>
      <ul><li>Trascina una carta dalla mano a una casella verde, oppure cliccala e poi clicca la casella.</li>
        <li>Passa il mouse su creature, carte, eroi e poteri per leggere che cosa fanno. Il pulsante ⏩ accelera le animazioni. <kbd>E</kbd> termina il turno.</li></ul>`;
  }

  /* ================= AVVIO ================= */
  function init() {
    document.addEventListener('click', (e) => {
      const g = e.target.closest('[data-go]');
      if (!g) return;
      const to = g.dataset.go;
      if (to !== 'menu' && to !== 'hotseat' && to !== 'rules' && !Save.load().hero) return show('choose');
      if (st.deckDraft && st.current === 'camp' && JSON.stringify(st.deckDraft) !== JSON.stringify(Save.load().deck) && Save.validDeck(st.deckDraft).ok) {
        Save.setDeck(st.deckDraft); toast('Mazzo salvato automaticamente.');
      }
      if (st.current === 'camp') st.deckDraft = null;
      show(to);
    });
    $('overlay').addEventListener('click', (e) => { if (e.target.id === 'overlay' && !$('overlay-box').querySelector('.result, .pass')) closeOverlay(); });
    Battle.bind();
    bindTips();
    show('menu');
  }

  return { init, show, overlay, closeOverlay, confirm, setCurrent: n => { st.current = n; } };
})();

document.addEventListener('DOMContentLoaded', App.init);
