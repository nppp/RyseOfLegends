// Rigenera assets/manifest.js elencando le illustrazioni presenti.
// Uso: node tools/build-manifest.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'assets');
const out = { cards: {}, units: {}, heroes: {}, maps: {} };
for (const kind of Object.keys(out)) {
  const dir = path.join(root, kind);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^(.+)\.(png|jpe?g|webp|gif|avif)$/i);
    if (m) out[kind][m[1]] = f;
  }
}
fs.writeFileSync(path.join(root, 'manifest.js'),
  '// File generato da tools/build-manifest.js: elenca le illustrazioni disponibili.\nwindow.ART = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('Illustrazioni trovate:', Object.entries(out).map(([k, v]) => `${k}: ${Object.keys(v).length}`).join(', '));
