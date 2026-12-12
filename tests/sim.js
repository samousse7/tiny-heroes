// Run: node tests/sim.js [extra-expansion-file ...]
// Loads every expansion in the manifest (plus any files given), prints warnings, and plays AI-only games with 2, 3 and 4 players.
const path = require('path');
global.TinyHeroes = require('../js/engine.js');
require('../expansions/manifest.js');
for (const id of TinyHeroes.manifest) require(path.join(__dirname, '../expansions', id + '.js'));
for (const f of process.argv.slice(2)) require(path.resolve(f));
const E = TinyHeroes;
console.log('Expansions:', Object.values(E.EXP).map(x => `${x.id} (${x.door} door, ${x.treasure} treasure)`).join(', '));
if (E.WARN.length) console.log('WARNINGS:\n - ' + E.WARN.join('\n - ')); else console.log('No warnings.');
for (const id in E.DEF) { const i = E.cardInfo({ d: id }, 'en'); if (!i.type || !i.name) throw new Error('bad card text ' + id); }
function count(G) { let n = G.door.length + G.treasure.length + G.dd.length + G.td.length; for (const p of G.players) n += p.hand.length + E.gear(p).length + (p.cls ? 1 : 0); if (G.combat) n += G.combat.ms.length + G.combat.played.length; return n; }
const all = Object.keys(E.EXP);
const runs = [[all, 2], [all, 3], [all, 4], ...all.map(k => [[k], 2])].filter(([s]) => s.reduce((n, k) => n + E.EXP[k].monsters, 0) >= 10);
for (const [sets, np] of runs) {
  const turns = [], wins = Array(np).fill(0); let stuck = 0, reacts = 0, helps = 0;
  for (let g = 0; g < 300; g++) {
    const G = E.newGame({ names: Array.from({ length: np }, (_, i) => 'P' + i), ai: Array(np).fill(true), target: 10, sets }); const total = count(G); let s = 0;
    while (G.phase !== 'over' && s < 30000) {
      const cb = G.combat; if (cb && cb.stage === 'react') reacts++; if (cb && cb.stage === 'help') helps++;
      if (!E.aiStep(G)) { stuck++; break; } s++; if (count(G) !== total) throw new Error('card count changed');
    }
    if (G.phase === 'over') { turns.push(G.turn); wins[G.winner]++; } else stuck++;
  }
  turns.sort((a, b) => a - b);
  console.log(`[${sets.join('+')}, ${np} players] median turns ${turns[turns.length >> 1]} (${Math.round(turns[turns.length >> 1] / np)} each), p90 ${turns[Math.floor(turns.length * .9)]}, wins ${wins.join('/')}, stuck ${stuck}, react steps ${reacts}, help asks ${helps}`);
}
