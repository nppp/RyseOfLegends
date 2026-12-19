// Simulazione headless: node tests/sim.js [partite]
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { process_env: process.env, console, Math, JSON, localStorage: undefined };
vm.createContext(ctx);
for (const f of ['cards.js', 'engine.js', 'ai.js', 'save.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8').replace(/^'use strict';/, ''), ctx, { filename: f });
const N = +process.argv[2] || 100;
vm.runInContext(`
  var D0 = process_env.D0 || 'normal', D1 = process_env.D1 || 'normal'; var res = { wins: [0,0,0], turns: 0, errors: 0, byClass: {} , maxT:0};
  var classes = Object.keys(CLASSES);
  for (var g = 0; g < ${N}; g++) {
    var c0 = classes[g % 4], c1 = classes[(g >> 2) % 4];
    var G = Engine.createGame({
      p0: { name: 'A', cls: c0, deck: Save.enemyDeck(c0, null, 'legendary'), isAI: true, difficulty: D0 },
      p1: { name: 'B', cls: c1, deck: Save.enemyDeck(c1, null, 'legendary'), isAI: true, difficulty: D1 } });
    var steps = 0;
    try {
      while (!G.over && G.turn < 60) {
        var a; var n = 0;
        while ((a = AI.choose(G, G.current)) && n++ < 40) { if (!Engine.apply(G, G.current, a)) throw new Error('illegal ' + JSON.stringify(a)); G.events = []; }
        Engine.endTurn(G); G.events = [];
      }
    } catch (e) { res.errors++; console.log('ERR', e.stack); }
    res.wins[G.winner == null ? 2 : (G.winner < 0 ? 2 : G.winner)]++;
    res.turns += G.turn; res.maxT = Math.max(res.maxT, G.turn);
    var k = G.winner === 0 ? c0 : G.winner === 1 ? c1 : 'draw';
    res.byClass[k] = (res.byClass[k] || 0) + 1;
  }
  console.log(JSON.stringify(res), 'avg turns', (res.turns / ${N}).toFixed(1));
`, ctx);
