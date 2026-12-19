// Calcola l'impronta di un codice regalo da mettere in js/codes.js (il codice vero non va scritto nel gioco).
// Uso: node tools/make-code.js "IL-MIO-CODICE"
const code = (process.argv[2] || '').trim().toUpperCase().replace(/\s+/g, '');
if (!code) { console.log('Uso: node tools/make-code.js "CODICE"'); process.exit(1); }
let h1 = 0x811c9dc5, h2 = 0x12345678;
for (let i = 0; i < code.length; i++) { const c = code.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = Math.imul(h2 ^ c, 2246822519) >>> 0; h2 = (h2 << 13 | h2 >>> 19) >>> 0; }
console.log(code, '→', h1.toString(36) + h2.toString(36));
