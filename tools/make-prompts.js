// Genera assets/PROMPTS.md: un prompt per ogni illustrazione (carte, avatar, eroi, mappe).
// Uso: node tools/make-prompts.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math, JSON }; vm.createContext(ctx);
for (const f of ['cards.js', 'save.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx);
const { CARDS, FACTIONS, FACTION_ORDER, HEROES, RARITIES, MAPS, cardStats } = vm.runInContext('({ CARDS, FACTIONS, FACTION_ORDER, HEROES, RARITIES, MAPS, cardStats })', ctx);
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
  vigilanza: 'watchful sentinel stance', rianima: 'risen from the grave', armatura: 'heavily armored', eroico: 'heroic champion pose', cura: 'healer with glowing hands' };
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
console.log('assets/PROMPTS.md scritto,', CARDS.filter(c => c.type === 'creature').length, 'creature');
