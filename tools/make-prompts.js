// Genera assets/PROMPTS.md: un prompt per ogni illustrazione (carte, avatar, eroi, mappe).
// Uso: node tools/make-prompts.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math, JSON }; vm.createContext(ctx);
for (const f of ['cards.js', 'save.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx);
const { CARDS, FACTIONS, FACTION_ORDER, HEROES, RARITIES, MAPS, cardStats, KEYWORDS } = vm.runInContext('({ CARDS, FACTIONS, FACTION_ORDER, HEROES, RARITIES, MAPS, cardStats, KEYWORDS })', ctx);
const LOOK = {
  umani: 'medieval human, polished steel armor with blue and silver heraldry',
  elfi: 'forest elf or woodland creature, green and brown leather, leaves and vines, dappled sunlight',
  nonmorti: 'undead creature, bones or rotting flesh, tattered cloth, eerie purple necrotic glow',
  goblin: 'green-skinned goblin, crude scrap-metal gear, mischievous grin, ragged clothes',
  draghi: 'dragon or draconic being, red-orange scales, glowing embers and smoke',
  angeli: 'celestial angelic being, white and gold armor, feathered wings, holy light',
};
const ROLE = { distanza: 'ranged attacker holding a bow or ranged weapon', volare: 'flying, wings spread', rapido: 'fast, mounted or running', muro: 'stationary guardian, heavy and sturdy',
  veleno: 'poisonous, dripping green venom', vampiro: 'vampiric, red blood aura', furia: 'berserker, two weapons, aggressive pose', scudo: 'holding a large shield', rigenera: 'regenerating, living bark or glowing green aura',
  vigilanza: 'watchful sentinel stance', rianima: 'risen from the grave', armatura: 'heavily armored', eroico: 'heroic champion pose', cura: 'healer with glowing hands',
  fendente: 'wielding a huge two-handed weapon in a wide sweeping slash', contrattacco: 'defensive fighting stance ready to riposte', perforazione: 'armor-piercing weapon', spezza: 'massive war hammer',
  martire: 'self-sacrificing protector with a tower shield', carica: 'charging mount, lance forward', rabbia: 'furious, veins glowing', stordimento: 'stunning magic or heavy blunt weapon', indebolimento: 'casting a withering curse' };
const STYLE = 'Painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games, full-body character, three-quarter view facing right, dramatic rim lighting, rich detail, soft painterly background, no text, no border, vertical 3:4.';
const UNIT = 'Same character, full body, standing, facing right, isolated on a transparent background (PNG), no ground, no text.';
let md = `# Prompt per le illustrazioni di Ryse of Legends

Il gioco usa da solo le immagini che metti nella cartella \`assets\`, se hanno il nome giusto:

| Cartella | Contenuto | Nome del file |
|---|---|---|
| \`assets/cards/\` | illustrazione della carta (verticale, 3:4) | \`<id>.png\` (anche .jpg o .webp) |
| \`assets/units/\` | avatar sul campo di battaglia (figura intera, **sfondo trasparente**) | \`<id>.png\` |
| \`assets/heroes/\` | ritratto dell'eroe (quadrato) | \`<fazione>.png\` |
| \`assets/maps/\` | sfondi: foresta (\`forest\`, 16:9) e mappa della campagna (\`m0\`, 1000×640) | \`forest.jpg\`, \`m0.jpg\` |

Dopo aver aggiunto le immagini, lancia \`node tools/build-manifest.js\`: aggiorna \`assets/manifest.js\` con l'elenco delle immagini presenti.
Se manca l'avatar, sul campo viene usata l'illustrazione della carta; se manca anche quella, resta l'icona attuale.

**Stile comune (da aggiungere a ogni prompt):**
> ${STYLE}

**Per gli avatar del campo (assets/units):**
> ${UNIT}

`;
md += `## Eroi (assets/heroes)\n\n| File | Prompt |\n|---|---|\n`;
FACTION_ORDER.forEach(f => { const H = HEROES[f]; md += `| \`${f}.png\` | Portrait of "${H.name}", ${H.title}: ${LOOK[f]}, heroic leader, square format |\n`; });
md += `\n## Mappe (assets/maps)\n\n`;
md += `- \`forest.jpg\` (16:9): isometric painted fantasy forest base seen from above, realistic style. A wooden palisade fort with towers in the center-left, a treehouse camp on a huge tree in the upper left, a river flowing diagonally from top-right to bottom-left with a small sailing boat at a wooden dock (bottom center), a wooden bridge across the river, a fenced training ground with straw dummies and archery targets in the upper right, a stone gate with a red banner and a road leaving the map in the bottom right. Dirt paths connect all places, dense lush forest all around, warm sunlight. No text. Positions used by the game for the buttons: treehouse 18%/30%, fort 35%/52%, boat 52%/72%, training 76%/32%, gate 92%/80%.\n`;
md += `- \`m0.jpg\` (1000×640): painted fantasy region map, realistic style, an island surrounded by sea with forests, mountains, a lake and a swamp. A winding road connects these places (positions in pixels): ${MAPS[0].stages.map(s => `${s.name} (${s.x},${s.y})`).join(', ')}. No text, no labels.\n\n`;
FACTION_ORDER.forEach(f => {
  md += `## ${FACTIONS[f].name}\n\n| File | Nome | Rarità | Prompt |\n|---|---|---|---|\n`;
  CARDS.filter(c => c.faction === f && c.type === 'creature').forEach(c => {
    const s = cardStats(c.id, 1);
    const roles = s.kw.concat(Object.keys(s.ab || {})).map(k => ROLE[k]).filter(Boolean);
    md += `| \`${c.id}.png\` | ${c.name}${c.token ? ' (pedina)' : ''} | ${RARITIES[c.rarity].name} | Fantasy creature named "${c.name}": ${LOOK[f]}${roles.length ? ', ' + roles.join(', ') : ''}${c.rarity === 'unique' ? ', legendary and majestic, epic scale' : c.rarity === 'rare' ? ', elite and imposing' : ''} |\n`;
  });
  md += '\n';
});
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'PROMPTS.md'), md);
/* elenco leggibile dallo script tools/generate_images.py */
const jobs = [];
FACTION_ORDER.forEach(f => {
  const H = HEROES[f];
  jobs.push({ kind: 'heroes', id: f, aspect: '1:1', prompt: `Portrait of the fantasy hero "${H.name}", ${H.title}: ${LOOK[f]}, heroic leader, bust portrait, looking at the viewer. ${STYLE.replace('full-body character, three-quarter view facing right, ', '').replace('vertical 3:4', 'square')}` });
});
const PAINT = 'Highly detailed realistic digital painting, semi-realistic fantasy game art in the style of 2010s browser strategy games (such as Rise of Mythos), soft natural lighting, rich textures, no text, no labels, no UI, no characters.';
/* 1. la casa: il territorio della foresta */
jobs.push({ kind: 'maps', id: 'forest', aspect: '16:9', prompt: `Isometric bird's-eye view of a fantasy forest base camp, as the home screen of a fantasy card game. ${PAINT} Layout (percent of width / height): a huge ancient tree with a wooden treehouse camp, platforms and a rope ladder at upper-left (18% / 30%); a wooden palisade fort with four watchtowers, a central keep with a red roof and a banner at center-left (35% / 52%); a river flowing diagonally from the top-right corner to the bottom-left corner, with a wooden dock and a small sailing merchant boat with crates at bottom-center (52% / 72%) and a wooden bridge crossing the river at about (63% / 53%); a fenced sandy training ground with straw dummies and archery targets at upper-right (76% / 32%); a stone archway gate with a red banner and a road leaving the map at bottom-right (92% / 80%). Dirt paths connect all these places. Dense lush green forest, mossy rocks, flowers, warm afternoon sunlight, light mist.` });
/* 2. le prime tre mappe della campagna (le tappe sono in percentuale: x = larghezza, y = altezza) */
const CAMPAIGN_MAPS = [
  { id: 'm0', desc: 'a temperate island region surrounded by sea: green meadows, forests, a lake, a dark swamp, snowy mountains in the north-east and a volcano', stops: MAPS[0].stages.map(s => [s.name, Math.round(s.x / 10), Math.round(s.y / 6.4)]) },
  { id: 'm1', desc: '"Le Isole Cineree": a volcanic archipelago of black rock and ash, lava rivers, smoking craters, burned forests, rope bridges between islands, a dark obsidian fortress', stops: [['Approdo di Cenere', 10, 82], ['Ponte di Corda', 22, 68], ['Foresta Bruciata', 18, 48], ['Cratere Fumante', 32, 32], ['Villaggio dei Fabbri', 46, 44], ['Fiume di Lava', 55, 62], ['Grotta di Ossidiana', 68, 76], ['Isola dei Draghi', 78, 56], ['Picco del Fuoco', 70, 30], ['Fortezza Nera', 88, 16]] },
  { id: 'm2', desc: '"Il Deserto di Vetro": a vast desert of golden dunes and shards of glass-like crystal, an oasis with palms, ancient ruins, canyons, a sandstorm on the horizon and a crystal palace', stops: [['Carovana Perduta', 8, 78], ['Oasi delle Palme', 20, 62], ['Dune Cantanti', 30, 80], ['Rovine Sepolte', 38, 55], ['Canyon Rosso', 50, 70], ['Lago di Sale', 58, 45], ['Tempio del Sole', 70, 60], ['Foresta di Cristallo', 78, 38], ['Tempesta di Sabbia', 66, 22], ['Palazzo di Vetro', 88, 14]] },
];
CAMPAIGN_MAPS.forEach(m => jobs.push({ kind: 'maps', id: m.id, aspect: '3:2', prompt: `Top-down painted fantasy region map for a campaign screen: ${m.desc}. ${PAINT} A winding dirt road connects ten landmark places in this order (percent of width / height): ${m.stops.map(([n, x, y]) => `${n} (${x}% / ${y}%)`).join(', ')}. Each place is drawn as a small detailed landmark on the map (village, ruins, tower, cave, castle...), but with no text or labels.` }));
/* 3. lo sfondo del campo di battaglia di ogni campagna, in stile Rise of Mythos */
const BATTLE_BG = [
  { id: 'battle-m0', desc: 'a sunny forest clearing: tall old trees and ferns at the top edge, a wide flat grassy meadow in the middle, a few tree stumps, mossy rocks and roots near the edges, soft god rays and light mist' },
  { id: 'battle-m1', desc: 'a volcanic battlefield: black rocky ground with cracks of glowing lava at the edges, burned trees and smoking craters at the top edge, floating embers, warm red-orange light' },
  { id: 'battle-m2', desc: 'a desert battlefield: flat hard-packed golden sand in the middle, glass-like crystal formations and broken ancient columns at the edges, dunes and a hazy sky at the top, bright midday light' },
  { id: 'battle-training', desc: 'a fenced training yard in a forest camp: flat trampled dirt and grass in the middle, wooden fences, weapon racks, straw dummies and archery targets along the top and side edges' },
];
BATTLE_BG.forEach(b => jobs.push({ kind: 'maps', id: b.id, aspect: '16:9', prompt: `Background for the battle screen of a fantasy card game, seen from a slightly elevated side view like Rise of Mythos: ${b.desc}. ${PAINT} The central horizontal band (from about 25% to 75% of the height) must be open, flat, evenly lit ground with no objects, so that a grid of cells and small characters can be drawn on top of it; decorative details only along the top, bottom and side edges. No grid lines drawn.` }));
CARDS.filter(c => c.type === 'creature').forEach(c => {
  const s = cardStats(c.id, 1);
  const roles = s.kw.concat(Object.keys(s.ab || {})).map(k => ROLE[k]).filter(Boolean);
  const subject = `Fantasy creature named "${c.name}" (Italian name), from the ${FACTIONS[c.faction].name} faction: ${LOOK[c.faction]}${roles.length ? ', ' + roles.join(', ') : ''}${c.rarity === 'unique' ? ', legendary and majestic, epic scale' : c.rarity === 'rare' ? ', elite and imposing' : ''}`;
  jobs.push({ kind: 'cards', id: c.id, faction: c.faction, aspect: '3:4', prompt: `${subject}. ${STYLE}` });
  jobs.push({ kind: 'units', id: c.id, faction: c.faction, aspect: '3:4', ref: 'cards/' + c.id, prompt: `Using the attached card illustration as reference, draw exactly the same character (same design, colors, armor and weapons) as a full-body game avatar: standing, whole body visible from head to feet, three-quarter view facing right, centered, on a plain pure white background with no shadow, no scenery, no text. Semi-realistic painted 3D-like rendering, crisp edges.` });
});
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'prompts.json'), JSON.stringify(jobs, null, 1));
md = md.replace(/## Mappe \(assets\/maps\)[\s\S]*?(?=## Umani)/, '## Sfondi e mappe (assets/maps)\n\n| File | Formato | Prompt |\n|---|---|---|\n' +
  jobs.filter(j => j.kind === 'maps').map(j => `| \`${j.id}.png\` | ${j.aspect} | ${j.prompt.replace(/\|/g, '/')} |`).join('\n') + '\n\n');
md = md.replace("| `assets/maps/` | sfondi: foresta (`forest`, 16:9) e mappa della campagna (`m0`, 1000×640) | `forest.jpg`, `m0.jpg` |",
  "| `assets/maps/` | sfondi: casa (`forest`, 16:9), mappe della campagna (`m0`, `m1`, `m2`, 3:2), campi di battaglia (`battle-m0`, `battle-m1`, `battle-m2`, `battle-training`, 16:9) | `<nome>.png` |");
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'PROMPTS.md'), md);
console.log('assets/prompts.json scritto:', jobs.length, 'immagini');
console.log('assets/PROMPTS.md scritto,', CARDS.filter(c => c.type === 'creature').length, 'creature');
