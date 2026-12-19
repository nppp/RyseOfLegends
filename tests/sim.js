// Simulazione headless: node tests/sim.js [partite]   (D0/D1 = difficoltà, L = livello eroi)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math, JSON, process_env: process.env };
vm.createContext(ctx);
for (const f of ['cards.js', 'engine.js', 'ai.js', 'save.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
const N = +process.argv[2] || 100;
vm.runInContext(`
  var D0 = process_env.D0 || 'normal', D1 = process_env.D1 || 'normal', L = +(process_env.L || 3), ROWS = +(process_env.ROWS || 2), SIZE = +(process_env.SIZE || 14);
  var res = { wins: [0,0,0], turns: 0, errors: 0, byHero: {}, maxT: 0 };
  for (var g = 0; g < ${N}; g++) {
    var h0 = FACTION_ORDER[g % 6], h1 = FACTION_ORDER[Math.floor(g / 6) % 6];
    var G = Engine.createGame({
      p0: { name: 'A', hero: h0, level: L, deck: Save.enemyDeck([h0], SIZE, 'rare', [.6,.35,.05]), isAI: true, difficulty: D0 },
      p1: { name: 'B', hero: h1, level: L, deck: Save.enemyDeck([h1], SIZE, 'rare', [.6,.35,.05]), isAI: true, difficulty: D1 }, rows: ROWS });
    try {
      while (!G.over && G.turn < 60) {
        var a, n = 0;
        while ((a = AI.choose(G, G.current)) && n++ < 40) { if (!Engine.apply(G, G.current, a)) throw new Error('illegal ' + JSON.stringify(a)); G.events = []; }
        Engine.endTurn(G); G.events = [];
      }
    } catch (e) { res.errors++; console.log('ERR', e.stack); }
    res.wins[G.winner == null || G.winner < 0 ? 2 : G.winner]++;
    res.turns += G.turn; res.hp = (res.hp||0) + Math.max(G.players[0].hp, G.players[1].hp); res.maxT = Math.max(res.maxT, G.turn);
    if (G.winner === 0 || G.winner === 1) { var k = G.winner === 0 ? h0 : h1; res.byHero[k] = (res.byHero[k] || 0) + 1; }
  }
  console.log(JSON.stringify(res), 'avg turns', (res.turns / ${N}).toFixed(1));
`, ctx);
