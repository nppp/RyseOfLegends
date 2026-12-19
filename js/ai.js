'use strict';
/* ==========================================================
   RYSE OF LEGENDS — intelligenza artificiale
   Avido con simulazione: prova ogni azione legale su una copia
   dello stato e sceglie quella che migliora di più la valutazione.
   ========================================================== */

const AI = (() => {
  const W = { exp: 0.25, lethal: 40 };
  const KW_VALUE = { volare: 1.2, distanza: 1.4, scudo: 1.5, vampiro: 1.0, veleno: 2.0, rigenera: 1.5, rapido: 0.2, furia: 0, muro: 0 };

  function unitValue(G, pi, u, row, col) {
    let atk = u.atk;
    if (Engine.has(u, 'muro')) atk = atk * 0.3;
    if (Engine.has(u, 'furia')) atk *= 1.7;
    let v = atk * 1.0 + u.hp * 0.75 + 0.5;
    u.kw.forEach(k => { v += KW_VALUE[k] || 0; });
    if (u.shield && !Engine.has(u, 'scudo')) v += 1.2;
    const melee = !Engine.has(u, 'distanza') && !Engine.has(u, 'volare') && !Engine.has(u, 'muro');
    if (melee && !Engine.isFrontmost(G.players[pi].board, row, col)) v *= 0.72;   // bloccato da un alleato davanti
    if (melee && row > 0) v *= 0.96;                                               // meglio avanti
    if (Engine.has(u, 'distanza') && row === 0) v *= 0.88;                         // tiratore esposto
    if (u.wait > 0 && u.frozen) v -= 0.5;
    return v;
  }

  function exposure(G, attackerPi) {
    // somma dell'attacco delle unità di attackerPi che possono colpire l'eroe nemico
    let s = 0;
    Engine.eachUnit(G, attackerPi, (u, r, c) => { if (Engine.reachesHero(G, attackerPi, u, r, c)) s += u.atk * (Engine.has(u, 'furia') ? 2 : 1); });
    return s;
  }

  function heroValue(hp) {
    if (hp <= 0) return -1000;
    // ogni punto vita conta di più quando si è vicini alla morte
    return hp + (hp < 10 ? (hp - 10) * 0.6 : 0);
  }

  function evaluate(G, pi, diff) {
    if (G.over) return G.winner === pi ? 100000 : (G.winner === -1 ? -50000 : -100000);
    const opi = 1 - pi, me = G.players[pi], op = G.players[opi];
    let s = 0;
    s += heroValue(me.hp) * 0.7 - heroValue(op.hp) * 1.0;
    Engine.eachUnit(G, pi, (u, r, c) => { s += unitValue(G, pi, u, r, c); });
    Engine.eachUnit(G, opi, (u, r, c) => { s -= unitValue(G, opi, u, r, c) * 1.08; });
    s += me.hand.length * 0.9 - op.hand.length * 0.5;
    const wExp = W.exp;
    const opExp = exposure(G, opi), myExp = exposure(G, pi);
    s -= opExp * wExp;
    s += myExp * wExp * 0.6;
    if (diff === 'hard' && opExp >= me.hp) s -= W.lethal;           // rischio di letale avversario
    if (myExp >= op.hp) s += 15;
    return s;
  }

  /* valutazione avida di tutte le azioni: restituisce [{a, sc}] ordinate */
  function scoreAll(G, pi, diff, acts) {
    const samples = diff === 'hard' ? 2 : 1, out = [];
    for (const a of acts) {
      let total = 0;
      for (let k = 0; k < samples; k++) {
        const S = Engine.clone(G);
        S.events = []; S.log = [];
        if (!Engine.apply(S, pi, a)) { total = -Infinity; break; }
        total += evaluate(S, pi, diff);
      }
      out.push({ a, sc: total / samples });
    }
    return out.sort((x, y) => y.sc - x.sc);
  }

  function greedyStep(G, pi, diff) {
    const acts = Engine.legalActions(G, pi);
    if (!acts.length) return null;
    const base = evaluate(G, pi, diff);
    const best = scoreAll(G, pi, diff, acts)[0];
    return best && best.sc - base > 0.15 ? best.a : null;
  }

  /* gioca avidamente il resto del turno di chi è di turno, poi passa */
  function rolloutTurn(S, diff) {
    const p = S.current;
    let n = 0, a;
    while (!S.over && n++ < 25 && (a = greedyStep(S, p, diff))) { Engine.apply(S, p, a); S.events = []; S.log = []; }
    if (!S.over) { Engine.endTurn(S); S.events = []; S.log = []; }
  }

  /* sceglie la prossima azione, o null per passare il turno */
  function choose(G, pi) {
    const diff = G.players[pi].difficulty || 'normal';
    const acts = Engine.legalActions(G, pi);
    if (!acts.length) return null;

    if (diff === 'easy' && Math.random() < 0.3) {
      const safe = acts.filter(a => a.t !== 'move');
      if (safe.length && Math.random() < 0.85) return safe[Math.floor(Math.random() * safe.length)];
      return null;
    }

    const base = evaluate(G, pi, diff);
    const ranked = scoreAll(G, pi, diff, acts);
    if (diff !== 'hard') {
      const threshold = diff === 'easy' ? 0.6 : 0.15;
      return ranked[0] && ranked[0].sc - base > threshold ? ranked[0].a : null;
    }
    // DIFFICILE: per le azioni migliori simula il resto del turno e la risposta avversaria
    if (ranked[0].sc >= 50000) return ranked[0].a;            // vittoria immediata
    const cands = ranked.slice(0, 4).map(r => r.a).concat([null]);
    let best = null, bestSc = -Infinity;
    for (const a of cands) {
      const S = Engine.clone(G); S.events = []; S.log = [];
      if (a) { Engine.apply(S, pi, a); S.events = []; S.log = []; }
      if (!S.over) {
        if (a) rolloutTurn(S, 'normal'); else { Engine.endTurn(S); S.events = []; S.log = []; }
        if (!S.over) rolloutTurn(S, 'normal');               // risposta dell'avversario
      }
      const sc = evaluate(S, pi, 'normal');
      if (sc > bestSc + 0.01) { bestSc = sc; best = a; }
    }
    return best;
  }

  return { choose, evaluate, W };
})();

if (typeof module !== 'undefined') module.exports = { AI };
