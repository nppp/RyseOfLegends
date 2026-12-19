// Genera i prompt "a tavola" per Gemini: ogni immagine contiene 9 illustrazioni di carte
// in una griglia 3x3, così si salvano 18 immagini invece di 142.
// Uso: node tools/make-sheet-prompts.js  →  assets/PROMPTS-CARTE.md e assets/sheets.json
// Poi: python3 tools/slice_sheets.py <cartella con tavola-01.png ... tavola-18.png>
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const jobs = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'prompts.json'), 'utf8'));
const FACTION_NAME = { umani: 'Umani', elfi: 'Elfi', nonmorti: 'Non-morti', goblin: 'Goblin', draghi: 'Draghi', angeli: 'Angeli' };
const PER = 9;

const cards = jobs.filter(j => j.kind === 'cards');
const sheets = [];
for (const f of Object.keys(FACTION_NAME)) {
  const list = cards.filter(c => c.faction === f);
  for (let i = 0; i < list.length; i += PER) sheets.push({ faction: f, cards: list.slice(i, i + PER) });
}

const subject = p => p.split('. Painted fantasy trading-card')[0].replace(/^Fantasy creature named /, '');
const POS = ['top-left', 'top-center', 'top-right', 'middle-left', 'center', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right'];

const RULES = `LAYOUT (very important):
- One single image, vertical 3:4, highest resolution available.
- Split it into an exact grid of 3 columns x 3 rows: 9 cells of identical size, each cell vertical 3:4.
- Separate the cells with straight, thin, solid pure-black lines (about 1% of the image width), including a black border around the whole image.
- Each cell is a separate card illustration that fills its cell completely, edge to edge. Nothing crosses from one cell into another.
- Cells marked EMPTY are filled with plain solid black.

STYLE OF EVERY CELL: painted fantasy trading-card illustration, semi-realistic digital painting in the style of 2010s browser card games such as Rise of Mythos. One full-body character per cell, three-quarter view facing right, centered, dramatic rim lighting, rich detail, soft painterly background that matches the character. All nine cells share the same style and lighting.

DO NOT include: text, letters, numbers, names, card frames, borders inside the cells, icons, stats, watermarks, user interface.`;

let md = `# Ryse of Legends: prompt per tutte le carte (Gemini)

**Come funziona.** Ogni prompt chiede a Gemini **una sola immagine con 9 carte in griglia 3×3**.
In tutto sono **${sheets.length} immagini** invece di ${cards.length}: le salvi tutte e poi le taglio io automaticamente.
Le singole carte vengono ritagliate, ridimensionate a **384×512 px** (JPEG, circa 40 KB l'una) e messe in \`assets/cards/\` con il nome giusto.

**Come salvarle.**
1. Incolla un prompt alla volta in Gemini (scegli il modello di immagini "Nano Banana").
2. Scarica l'immagine con la freccia di download e rinominala come indicato (\`tavola-01.png\`, \`tavola-02.png\` …).
   Anche se Gemini la chiama in un altro modo, basta che il numero sia giusto.
3. Se una tavola non rispetta la griglia (celle storte, testo, personaggi che escono dalla cella), scrivi a Gemini:
   *"Redo it: exact 3x3 grid, equal cells, thin black lines, no text."*
4. Alla fine mandami tutte le tavole insieme (anche in un file ZIP).

---

`;

const map = {};
sheets.forEach((s, i) => {
  const n = String(i + 1).padStart(2, '0');
  const name = `tavola-${n}`;
  map[name] = s.cards.map(c => c.id);
  const cells = POS.map((p, k) => {
    const c = s.cards[k];
    return `${k + 1}. ${p}: ${c ? subject(c.prompt) : 'EMPTY'}`;
  }).join('\n');
  md += `## ${name} — ${FACTION_NAME[s.faction]} (${s.cards.length} carte)

Salva come \`${name}.png\`. Carte: ${s.cards.map(c => '`' + c.id + '`').join(', ')}

\`\`\`
Create ONE image: a sheet of 9 fantasy card illustrations arranged in a 3x3 grid.

${RULES}

CELLS (read left to right, top to bottom):
${cells}
\`\`\`

`;
});

fs.writeFileSync(path.join(ROOT, 'assets', 'PROMPTS-CARTE.md'), md);
fs.writeFileSync(path.join(ROOT, 'assets', 'sheets.json'), JSON.stringify(map, null, 1));
console.log(`${sheets.length} tavole, ${cards.length} carte → assets/PROMPTS-CARTE.md, assets/sheets.json`);
