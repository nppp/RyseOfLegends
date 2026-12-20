'use strict';
/* ==========================================================
   RYSE OF LEGENDS — intelligenza artificiale (schieramento)
   Prova ogni carta in ogni casella su una copia dello stato,
   simula la fase automatica (e, a Difficile, quella avversaria)
   e sceglie la mossa che porta alla situazione migliore.
   ========================================================== */

const AI = (() => {
  const KW_VALUE = { distanza: 1.2, magia: 1.0, scossa: 2, scudo: 1.4, vampiro: 1.0, rapido: 0.6, furia: 0, muro: -0.5, vigilanza: 0.8, rianima: 2.0, fendente: 1.4, contrattacco: 1.2, perforazione: 0.6, spezza: 0.6, martire: 1.0 };

  function unitValue(u, col, pi) {
    let atk = u.atk * (Engine.has(u, 'furia') ? 1.7 : 1);
    let v = atk + u.hp * 0.7 + 0.5;
    u.kw.forEach(k => { v += KW_VALUE[k] || 0; });
    if (u.shield && !Engine.has(u, 'scudo')) v += 1.2;
    if (u.ab) v += (u.ab.armatura || 0) * 1.6 + (u.ab.eroico || 0) * 1.2 + (u.ab.cura || 0) * 1.0 + (u.ab.rigenera || 0) * 0.7 + (u.ab.rabbia || 0) * 0.9 + (u.ab.veleno || 0) * 1.0 + (u.ab.carica || 0) * 0.8 + (u.ab.stordimento || 0) * 1.5 + (u.ab.indebolimento || 0) * 1.0;
    if (u.poison) v -= u.poison * 1.5;
    if (u.frozen) v -= 0.6;
    const progress = (pi === 0 ? col : COLS - 1 - col) / (COLS - 1);
    v += progress * atk * 0.45;
    return v;
  }
  function heroValue(hp) { return hp <= 0 ? -1000 : hp + (hp < 10 ? (hp - 10) * 0.7 : 0); }

  function evaluate(G, pi) {
    if (G.over) return G.winner === pi ? 100000 : (G.winner === -1 ? -50000 : -100000);
    const opi = 1 - pi, me = G.players[pi], op = G.players[opi];
    let s = heroValue(me.hp) * 0.8 - heroValue(op.hp) * 1.0;
    Engine.eachUnit(G, null, (u, r, c) => { const v = unitValue(u, c, u.owner); s += u.owner === pi ? v : -v * 1.05; });
    const res = p => p.deck.length + p.hand.filter(x => getCard(x.id).type === 'creature').length;
    s += res(me) * 1.1 - res(op) * 0.9;
    return s;
  }

  function scoreAfter(S, pi, diff) {
    Engine.autoPhase(S, pi);
    if (diff === 'hard' && !S.over) Engine.autoPhase(S, 1 - pi);
    return evaluate(S, pi);
  }

  /* prossima azione di schieramento, o null per terminare il turno */
  function choose(G, pi, onlyPowers) {
    const diff = onlyPowers ? 'normal' : (G.players[pi].difficulty || 'normal');
    let acts = Engine.legalActions(G, pi);
    if (onlyPowers) acts = acts.filter(a => a.t === 'power');   // modalità automatica del giocatore: solo i poteri dell'eroe
    if (!acts.length) return null;
    if (diff === 'easy' && !onlyPowers && Math.random() < 0.4) {
      const plays = acts.filter(a => a.t === 'play');
      return plays.length && Math.random() < 0.8 ? plays[Math.floor(Math.random() * plays.length)] : null;
    }
    const prep = () => { const S = Engine.clone(G); S.events = []; S.log = []; return S; };
    const base = scoreAfter(prep(), pi, diff);
    let best = null, bestSc = -Infinity;
    for (const a of acts) {
      const S = prep();
      if (!Engine.apply(S, pi, a)) continue;
      const sc = scoreAfter(S, pi, diff);
      if (sc > bestSc) { bestSc = sc; best = a; }
    }
    return best && bestSc - base > (diff === 'easy' ? 0.8 : 0.2) ? best : null;
  }

  return { choose, evaluate };
})();
