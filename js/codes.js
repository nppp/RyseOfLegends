'use strict';
/* ==========================================================
   CODICI REGALO
   Ogni codice si scrive qui solo come impronta (calcolata con
   `node tools/make-code.js "CODICE"`), così chi legge i file del gioco
   non può scoprirlo. Ogni codice si usa una volta per partita.
   Ricompense possibili: coins (dobloni), xp (all'eroe attuale),
   cards: [{ id, lvl, n }] (carte da aggiungere alla collezione).
   ========================================================== */
const GIFT_CODES = {
  '7nqwt7tyhcye': { title: 'Benvenuto in Ryse of Legends!', coins: 200, cards: [{ id: 'sp_cacciatore', lvl: 1, n: 1 }] },
  '172onsw1d76iq0': { title: 'Moon Angel si unisce a te!', cards: [{ id: 'an_luna', lvl: 1, n: 1 }] },
};

const Codes = (() => {
  function hash(code) {
    let h1 = 0x811c9dc5, h2 = 0x12345678;
    for (let i = 0; i < code.length; i++) { const c = code.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = Math.imul(h2 ^ c, 2246822519) >>> 0; h2 = (h2 << 13 | h2 >>> 19) >>> 0; }
    return h1.toString(36) + h2.toString(36);
  }
  const clean = c => String(c || '').trim().toUpperCase().replace(/\s+/g, '');
  /* prova un codice: { ok, msg, gift } */
  function redeem(raw) {
    const code = clean(raw);
    if (!code) return { ok: false, msg: 'Scrivi un codice.' };
    const h = hash(code), gift = GIFT_CODES[h];
    if (!gift) return { ok: false, msg: 'Codice non valido.' };
    const s = Save.load();
    s.codes = s.codes || [];
    if (s.codes.indexOf(h) !== -1) return { ok: false, msg: 'Hai già usato questo codice.' };
    s.codes.push(h);
    if (gift.coins) s.coins += gift.coins;
    (gift.cards || []).forEach(c => Save.addCard(c.id, c.lvl || 1, c.n || 1));
    if (gift.xp) { s.heroXp = s.heroXp || {}; s.heroXp[s.hero] = (s.heroXp[s.hero] || 0) + gift.xp; }
    Save.persist();
    return { ok: true, msg: gift.title || 'Codice attivato!', gift };
  }
  return { redeem, hash };
})();
