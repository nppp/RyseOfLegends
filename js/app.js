'use strict';
/* ==========================================================
   RYSE OF LEGENDS — menu, campagna, mazzi, ricompense
   ========================================================== */

const App = (() => {
  const $ = id => document.getElementById(id);
  const state = { quickClass: null, quickDiff: 'normal', hsClass: ['guerriero', 'mago'], deckClass: null, deck: [], filter: { faction: 'all', type: 'all', owned: 'all' } };

  /* ---------- navigazione ---------- */
  function show(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    window.scrollTo(0, 0);
    const init = { menu: initMenu, campaign: initCampaign, quick: initQuick, hotseat: initHotseat, decks: initDecks, rules: initRules }[name];
    if (init) init();
  }

  function overlay(html) { $('overlay-box').innerHTML = html; $('overlay').classList.add('show'); }
  function closeOverlay() { $('overlay').classList.remove('show'); }
  function confirm(msg, yes) {
    overlay(`<h2>${R.esc(msg)}</h2><div class="row-btns"><button class="btn" id="cf-no">Annulla</button><button class="btn primary" id="cf-yes">Conferma</button></div>`);
    $('cf-no').onclick = closeOverlay;
    $('cf-yes').onclick = () => { closeOverlay(); yes(); };
  }

  /* ---------- selettore di classe ---------- */
  function classPicker(el, current, onPick, compact) {
    el.innerHTML = Object.keys(CLASSES).map(k => {
      const c = CLASSES[k];
      return `<button class="class-btn ${k === current ? 'on' : ''}" data-cls="${k}" style="--cc:${c.color}">
        <span class="cb-icon">${c.portrait}</span>
        <span class="cb-name">${c.icon} ${c.name}</span>
        ${compact ? '' : `<span class="cb-desc">${c.desc}</span><span class="cb-power">⚡ ${c.power.name}: ${c.power.text}</span>`}
      </button>`;
    }).join('');
    el.querySelectorAll('.class-btn').forEach(b => b.onclick = () => {
      el.querySelectorAll('.class-btn').forEach(x => x.classList.toggle('on', x === b));
      onPick(b.dataset.cls);
    });
  }

  /* ---------- menu ---------- */
  function initMenu() {
    const s = Save.load();
    const ownedCount = COLLECTIBLE.reduce((n, c) => n + Math.min(Save.owned(c.id), Save.maxCopies(c)), 0);
    const total = COLLECTIBLE.reduce((n, c) => n + Save.maxCopies(c), 0);
    $('menu-stats').innerHTML = `
      <span>🏆 Vittorie: <b>${s.wins}</b></span>
      <span>🗺️ Campagna: <b>${s.campaign}/${CAMPAIGN.length}</b></span>
      <span>🃏 Collezione: <b>${ownedCount}/${total}</b></span>
      <button class="link" id="reset-save">Azzera progressi</button>`;
    $('reset-save').onclick = () => confirm('Azzerare tutti i progressi e la collezione?', () => { Save.reset(); initMenu(); });
    if (!s.seenRules) { s.seenRules = true; Save.persist(); setTimeout(() => show('rules'), 200); }
  }

  /* ---------- campagna ---------- */
  function initCampaign() {
    const s = Save.load();
    classPicker($('campaign-class'), s.selectedClass, (k) => { s.selectedClass = k; Save.persist(); }, true);
    $('campaign-map').innerHTML = CAMPAIGN.map((st, i) => {
      const locked = i > s.campaign, done = i < s.campaign;
      const facs = st.factions ? st.factions.map(f => FACTIONS[f].icon).join(' ') : '🌍';
      return `<div class="stage ${locked ? 'locked' : ''} ${done ? 'done' : ''} ${i === s.campaign ? 'next' : ''}" data-stage="${i}">
        <div class="stage-num">${done ? '✔' : locked ? '🔒' : i + 1}</div>
        <div class="stage-portrait">${st.portrait}</div>
        <div class="stage-body">
          <div class="stage-name">${st.name}</div>
          <div class="stage-enemy">${st.enemy} · ${CLASSES[st.cls].icon} ${CLASSES[st.cls].name} · ${facs}</div>
          <div class="stage-story">${st.story}</div>
          <div class="stage-meta">Salute nemica ${HERO_HP + st.hpBonus} · ${{ easy: 'Facile', normal: 'Normale', hard: 'Difficile' }[st.diff]}${!done ? ' · Ricompensa: bustina da 3 carte' + (i === CAMPAIGN.length - 1 ? ' (Leggendaria garantita)' : '') : ''}</div>
        </div>
        ${locked ? '' : `<button class="btn primary small">${done ? 'Rigioca' : 'Combatti'}</button>`}
      </div>`;
    }).join('');
    $('campaign-map').querySelectorAll('.stage:not(.locked)').forEach(el => el.onclick = () => startCampaign(+el.dataset.stage));
  }

  function startCampaign(i) {
    const s = Save.load(), st = CAMPAIGN[i], cls = s.selectedClass;
    Battle.start({
      mode: 'campaign',
      p0: { name: 'Tu', cls, deck: Save.getDeck(cls) },
      p1: { name: st.enemy, cls: st.cls, portrait: st.portrait, deck: Save.enemyDeck(st.cls, st.factions, st.maxRarity), isAI: true, difficulty: st.diff, hpBonus: st.hpBonus },
    }, (res) => {
      const won = res.winner === 0;
      recordResult(won);
      let reward = null;
      if (won && i === s.campaign) {
        s.campaign = i + 1; Save.persist();
        reward = Save.openPack(3, i === CAMPAIGN.length - 1 ? 'legendary' : (i >= 4 ? 'rare' : null));
      }
      resultScreen(won, reward, {
        again: () => startCampaign(i),
        next: won && i + 1 < CAMPAIGN.length ? () => startCampaign(i + 1) : null,
        back: () => show('campaign'),
        extra: won && i === CAMPAIGN.length - 1 ? '<p class="gold">Hai conquistato il Trono dei Miti! Sei una leggenda.</p>' : '',
      });
    });
  }

  /* ---------- partita rapida ---------- */
  function initQuick() {
    const s = Save.load();
    if (!state.quickClass) state.quickClass = s.selectedClass;
    classPicker($('quick-class'), state.quickClass, k => { state.quickClass = k; });
    $('quick-diff').querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === state.quickDiff);
      b.onclick = () => { state.quickDiff = b.dataset.v; initQuick(); };
    });
    $('quick-start').onclick = startQuick;
  }

  function startQuick() {
    const classes = Object.keys(CLASSES), ecls = classes[Math.floor(Math.random() * 4)];
    const facs = Object.keys(FACTIONS).filter(f => f !== 'neutrale');
    const f1 = facs[Math.floor(Math.random() * facs.length)];
    let f2 = facs[Math.floor(Math.random() * facs.length)];
    const names = ['Mercenaria Kael', 'Barone Morgrim', 'Veggente Isolde', 'Capitano Ruggine', 'Strega Velkira', 'Cavaliere Oscuro', 'Domatore Brann', 'Arcimago Teodor'];
    const portraits = ['🧝‍♀️', '🧛', '🧙‍♀️', '🏴‍☠️', '🧟‍♀️', '🦹', '🧔', '🧙'];
    const k = Math.floor(Math.random() * names.length);
    const diff = state.quickDiff;
    const maxR = { easy: 'rare', normal: 'epic', hard: 'legendary' }[diff];
    Battle.start({
      mode: 'quick',
      p0: { name: 'Tu', cls: state.quickClass, deck: Save.getDeck(state.quickClass) },
      p1: { name: names[k], cls: ecls, portrait: portraits[k], deck: Save.enemyDeck(ecls, [f1, f2], maxR), isAI: true, difficulty: diff },
    }, (res) => {
      const won = res.winner === 0;
      recordResult(won);
      const reward = won ? Save.openPack(diff === 'easy' ? 1 : diff === 'normal' ? 2 : 3) : null;
      resultScreen(won, reward, { again: startQuick, back: () => show('quick') });
    });
  }

  /* ---------- hotseat ---------- */
  function initHotseat() {
    classPicker($('hs-class-0'), state.hsClass[0], k => { state.hsClass[0] = k; }, true);
    classPicker($('hs-class-1'), state.hsClass[1], k => { state.hsClass[1] = k; }, true);
    $('hs-start').onclick = startHotseat;
  }
  function startHotseat() {
    const all = {};
    COLLECTIBLE.forEach(c => { all[c.id] = Save.maxCopies(c); });
    const deckFor = cls => Save.autoBuild(cls, all, null, false);
    Battle.start({
      mode: 'hotseat',
      p0: { name: 'Giocatore 1', cls: state.hsClass[0], deck: deckFor(state.hsClass[0]) },
      p1: { name: 'Giocatore 2', cls: state.hsClass[1], deck: deckFor(state.hsClass[1]) },
    }, (res) => {
      const w = res.winner;
      overlay(`<div class="result win"><div class="result-icon">🏆</div>
        <h2>${w < 0 ? 'Pareggio!' : `Vince ${R.esc(res.G.players[w].name)}!`}</h2>
        <div class="row-btns"><button class="btn" id="r-back">Menu</button><button class="btn primary" id="r-again">Rivincita</button></div></div>`);
      $('r-back').onclick = () => { closeOverlay(); show('menu'); };
      $('r-again').onclick = () => { closeOverlay(); startHotseat(); };
    });
  }

  /* ---------- risultato ---------- */
  function recordResult(won) {
    const s = Save.load();
    if (won) s.wins++; else s.losses++;
    Save.persist();
  }

  function resultScreen(won, reward, o) {
    let packHtml = '';
    if (reward && reward.length) {
      packHtml = `<h3>Nuove carte!</h3><div class="pack">${reward.map((r, i) =>
        `<div class="pack-slot" style="--d:${i * 0.25}s"><div class="flip"><div class="flip-back">${R.cardBack()}</div><div class="flip-front">${R.card(getCard(r.id))}${r.isNew ? '<span class="badge-new">NUOVA</span>' : ''}</div></div></div>`).join('')}</div>
        <p class="hint">Clicca sulle carte per girarle.</p>`;
    }
    overlay(`<div class="result ${won ? 'win' : 'lose'}">
      <div class="result-icon">${won ? '🏆' : '💀'}</div>
      <h2>${won ? 'Vittoria!' : 'Sconfitta'}</h2>
      ${o.extra || ''}
      ${packHtml}
      <div class="row-btns">
        <button class="btn" id="r-back">Indietro</button>
        <button class="btn" id="r-again">Riprova</button>
        ${o.next ? '<button class="btn primary" id="r-next">Prossima sfida →</button>' : ''}
      </div></div>`);
    document.querySelectorAll('.pack-slot').forEach(sl => sl.onclick = () => sl.classList.add('open'));
    setTimeout(() => document.querySelectorAll('.pack-slot').forEach(sl => sl.classList.add('open')), 2500);
    $('r-back').onclick = () => { closeOverlay(); o.back(); };
    $('r-again').onclick = () => { closeOverlay(); o.again(); };
    if (o.next) $('r-next').onclick = () => { closeOverlay(); o.next(); };
  }

  /* ---------- mazzi ---------- */
  function initDecks() {
    const s = Save.load();
    if (!state.deckClass) state.deckClass = s.selectedClass;
    state.deck = Save.getDeck(state.deckClass);
    classPicker($('deck-class'), state.deckClass, k => { state.deckClass = k; state.deck = Save.getDeck(k); renderDecks(); }, true);
    const f = state.filter;
    const facBtns = ['all'].concat(Object.keys(FACTIONS)).map(k =>
      `<button data-f="faction" data-v="${k}" class="${f.faction === k ? 'on' : ''}" title="${k === 'all' ? 'Tutte' : FACTIONS[k].name}">${k === 'all' ? 'Tutte' : FACTIONS[k].icon}</button>`).join('');
    $('deck-filters').innerHTML = `
      <div class="seg">${facBtns}</div>
      <div class="seg"><button data-f="type" data-v="all" class="${f.type === 'all' ? 'on' : ''}">Tutto</button><button data-f="type" data-v="creature" class="${f.type === 'creature' ? 'on' : ''}">Creature</button><button data-f="type" data-v="spell" class="${f.type === 'spell' ? 'on' : ''}">Incantesimi</button></div>
      <div class="seg"><button data-f="owned" data-v="all" class="${f.owned === 'all' ? 'on' : ''}">Tutte</button><button data-f="owned" data-v="owned" class="${f.owned === 'owned' ? 'on' : ''}">Possedute</button></div>`;
    $('deck-filters').querySelectorAll('button').forEach(b => b.onclick = () => { state.filter[b.dataset.f] = b.dataset.v; initDecks(); });
    $('deck-auto').onclick = () => { state.deck = Save.autoBuild(state.deckClass, Save.load().collection); renderDecks(); msg('Mazzo creato automaticamente. Ricordati di salvare.'); };
    $('deck-clear').onclick = () => { state.deck = []; renderDecks(); };
    $('deck-save').onclick = () => {
      const v = Save.validDeck(state.deck, state.deckClass);
      if (!v.ok) return msg(v.msg, true);
      Save.setDeck(state.deckClass, state.deck);
      Save.load().selectedClass = state.deckClass; Save.persist();
      msg('Mazzo salvato! ✔');
    };
    renderDecks();
  }

  function msg(t, err) { const m = $('deck-msg'); m.textContent = t; m.className = 'deck-msg' + (err ? ' err' : ' ok'); }

  function renderDecks() {
    const cls = state.deckClass, f = state.filter;
    const count = {};
    state.deck.forEach(id => { count[id] = (count[id] || 0) + 1; });
    const list = COLLECTIBLE.filter(c => Save.cardAllowedFor(c, cls))
      .filter(c => f.faction === 'all' || c.faction === f.faction)
      .filter(c => f.type === 'all' || c.type === f.type)
      .filter(c => f.owned === 'all' || Save.owned(c.id) > 0)
      .sort((a, b) => a.cost - b.cost || (a.type === b.type ? 0 : a.type === 'spell' ? -1 : 1) || a.name.localeCompare(b.name));
    $('collection-grid').innerHTML = list.map(c => {
      const own = Math.min(Save.owned(c.id), Save.maxCopies(c)), used = count[c.id] || 0;
      const cls2 = own === 0 ? 'unowned' : (used >= own ? 'maxed' : '');
      return R.card(c, { extraClass: 'coll ' + cls2, attrs: `data-add="${c.id}"`, count: `${used}/${own}` });
    }).join('');
    $('collection-grid').querySelectorAll('[data-add]').forEach(el => el.onclick = () => addToDeck(el.dataset.add));

    const ids = Object.keys(count).sort((a, b) => getCard(a).cost - getCard(b).cost || getCard(a).name.localeCompare(getCard(b).name));
    $('deck-cards').innerHTML = ids.map(id => {
      const c = getCard(id);
      return `<div class="deck-row rar-${c.rarity}" data-remove="${id}" data-card="${id}" style="--fc:${R.cardColor(c)}">
        <span class="dr-cost">${c.cost}</span><span class="dr-art">${c.art}</span><span class="dr-name">${R.esc(c.name)}</span><span class="dr-n">×${count[id]}</span></div>`;
    }).join('') || '<p class="hint">Clicca sulle carte a sinistra per aggiungerle.</p>';
    $('deck-cards').querySelectorAll('[data-remove]').forEach(el => el.onclick = () => {
      const i = state.deck.indexOf(el.dataset.remove); if (i >= 0) state.deck.splice(i, 1); renderDecks();
    });
    $('deck-title').textContent = `Mazzo ${CLASSES[cls].icon} ${CLASSES[cls].name}`;
    $('deck-count').textContent = `${state.deck.length}/${DECK_SIZE}`;
    $('deck-count').className = state.deck.length === DECK_SIZE ? 'ok' : 'err';
    const curve = [0, 0, 0, 0, 0, 0, 0, 0];
    state.deck.forEach(id => { curve[Math.min(7, getCard(id).cost)]++; });
    const mx = Math.max(1, ...curve);
    $('deck-curve').innerHTML = curve.map((n, i) => `<div class="bar"><div style="height:${n / mx * 100}%"></div><span>${i === 7 ? '7+' : i}</span></div>`).join('');
    const ownedCount = COLLECTIBLE.filter(c => Save.owned(c.id) > 0).length;
    $('deck-collection-count').textContent = `${ownedCount}/${COLLECTIBLE.length} carte scoperte`;
  }

  function addToDeck(id) {
    const c = getCard(id);
    const n = state.deck.filter(x => x === id).length;
    if (Save.owned(id) === 0) return msg('Non possiedi ancora questa carta: vincila nelle bustine!', true);
    if (state.deck.length >= DECK_SIZE) return msg('Il mazzo è già completo (30 carte).', true);
    if (n >= Math.min(Save.owned(id), Save.maxCopies(c))) return msg(`Hai già inserito tutte le copie disponibili di ${c.name}.`, true);
    state.deck.push(id); msg('');
    renderDecks();
  }

  /* ---------- regole ---------- */
  function initRules() {
    const kw = Object.keys(KEYWORDS).map(k => `<li><b>${KEYWORDS[k].icon} ${KEYWORDS[k].name}</b>: ${KEYWORDS[k].desc}</li>`).join('');
    const fac = Object.keys(FACTIONS).map(k => `<li><b>${FACTIONS[k].icon} ${FACTIONS[k].name}</b>: ${FACTIONS[k].desc}</li>`).join('');
    const cls = Object.keys(CLASSES).map(k => `<li><b>${CLASSES[k].icon} ${CLASSES[k].name}</b>: ${CLASSES[k].desc} <i>Potere: ${CLASSES[k].power.name} (${CLASSES[k].power.cost} mana) — ${CLASSES[k].power.text}</i></li>`).join('');
    $('rules-body').innerHTML = `
      <h3>🎯 Obiettivo</h3>
      <p>Porta a zero la salute dell'eroe avversario (di solito 30).</p>
      <h3>🔄 Il turno</h3>
      <ul>
        <li>All'inizio del turno guadagni un cristallo di <b>mana</b> (massimo 10), recuperi tutto il mana e peschi una carta.</li>
        <li>Spendi il mana per giocare <b>creature</b> e <b>incantesimi</b>, oppure per il <b>potere eroico</b> della tua classe (una volta per turno).</li>
        <li>Ogni creatura pronta può fare <b>una azione</b>: attaccare oppure spostarsi in una casella vicina.</li>
        <li>Le creature appena schierate devono aspettare un turno (⏳), a meno che abbiano <b>Rapido</b>.</li>
      </ul>
      <h3>🗺️ Il campo di battaglia</h3>
      <ul>
        <li>Il campo ha <b>4 corsie</b> orizzontali. I tuoi alleati stanno a <b>sinistra</b>, i nemici a <b>destra</b>, e ogni lato ha 3 caselle per corsia.</li>
        <li>La casella più vicina al centro è la <b>prima linea</b>, quella più vicina al tuo eroe è la <b>retrovia</b>.</li>
        <li>Una creatura da mischia può attaccare solo se è la <b>più avanzata della sua corsia</b>. Colpisce la creatura nemica più avanzata nella <b>sua corsia o in quelle accanto</b>.</li>
        <li>Se nella sua corsia e in quelle accanto non ci sono nemici, può colpire direttamente <b>l'eroe</b>.</li>
        <li>Chi viene attaccato in mischia <b>contrattacca</b>. Gli attacchi a <b>Distanza</b> non subiscono contrattacco.</li>
        <li>Copri bene le corsie per proteggere il tuo eroe, e tieni i tiratori dietro i guerrieri.</li>
      </ul>
      <h3>🖱️ Comandi</h3>
      <ul>
        <li>Clicca una carta in mano, poi una casella libera (creature) o un bersaglio (incantesimi).</li>
        <li>Clicca una tua creatura pronta (alone verde), poi un bersaglio rosso per attaccare, oppure una casella evidenziata per spostarla.</li>
        <li>Passa il mouse su creature, carte, eroi e poteri per leggere che cosa fanno.</li>
        <li>Tasto destro o <kbd>Esc</kbd> annulla; <kbd>E</kbd> termina il turno.</li>
      </ul>
      <h3>✨ Parole chiave</h3><ul>${kw}</ul>
      <h3>🛡️ Classi</h3><ul>${cls}</ul>
      <h3>🏰 Fazioni</h3><ul>${fac}</ul>
      <h3>🃏 Mazzi e collezione</h3>
      <p>Un mazzo ha 30 carte: al massimo 2 copie per carta (1 per le leggendarie). Le creature di ogni fazione sono usabili da tutte le classi; gli incantesimi di classe solo dalla loro classe. Inizi con tutte le carte comuni: vinci partite e sfide della campagna per ottenere bustine con carte rare, epiche e leggendarie.</p>
      <p class="center"><button class="btn primary big" data-go="menu">Ho capito, giochiamo!</button></p>`;
  }

  /* ---------- avvio ---------- */
  function init() {
    document.addEventListener('click', (e) => {
      const g = e.target.closest('[data-go]');
      if (g) show(g.dataset.go);
    });
    $('overlay').addEventListener('click', (e) => { if (e.target.id === 'overlay' && !$('overlay-box').querySelector('.result, .pass')) closeOverlay(); });
    Battle.bind();
    show('menu');
  }

  return { init, show, overlay, closeOverlay, confirm };
})();

document.addEventListener('DOMContentLoaded', App.init);
