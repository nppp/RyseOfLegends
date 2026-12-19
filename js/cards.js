'use strict';
/* ==========================================================
   RYSE OF LEGENDS — database: fazioni, eroi, creature
   Solo creature. Ogni creatura ha 3 livelli (★, ★★, ★★★)
   e una rarità (comune, normale, rara, unica).
   ========================================================== */

const KEYWORDS = {
  /* attacco e danno */
  fendente:     { name: 'Fendente',       icon: '🪓', group: 'Attacco', desc: 'Colpisce insieme fino a tre nemici in un\'area frontale 1×3: il bersaglio e chi gli sta sopra e sotto.' },
  contrattacco: { name: 'Contrattacco',   icon: '↩️', group: 'Attacco', desc: 'Quando un nemico la attacca da dentro il suo raggio d\'azione, risponde subito con un attacco.' },
  perforazione: { name: 'Perforazione',   icon: '📌', group: 'Attacco', desc: 'I suoi danni ignorano completamente l\'Armatura del bersaglio.' },
  spezza:       { name: 'Spezza-armatura',icon: '🔨', group: 'Attacco', desc: 'Annulla l\'Armatura del bersaglio colpito e gli impedisce di rianimarsi.' },
  distanza:     { name: 'Distanza',       icon: '🏹', group: 'Attacco', desc: 'Si ferma appena un nemico è a tiro (4 caselle, 5 per le macchine d\'assedio) e lo colpisce da lontano.' },
  furia:        { name: 'Furia',          icon: '💢', group: 'Attacco', desc: 'Attacca due volte nel suo turno.' },
  /* difesa e sopravvivenza */
  armatura:     { name: 'Armatura',       icon: '🛡️', group: 'Difesa', desc: 'Ogni danno che subisce viene ridotto di N.', valued: true },
  martire:      { name: 'Martire',        icon: '✝️', group: 'Difesa', desc: 'Assorbe al posto loro tutti i danni destinati alle creature alleate accanto a sé e al suo eroe, se gli è vicino.' },
  vigilanza:    { name: 'Vigilanza',      icon: '👁️', group: 'Difesa', desc: 'Può attaccare qualsiasi nemico nelle caselle accanto, dando priorità a quelli alle sue spalle.' },
  rigenera:     { name: 'Rigenerazione',  icon: '💚', group: 'Difesa', desc: 'All\'inizio del tuo turno recupera N salute.', valued: true },
  vampiro:      { name: 'Vampirismo',     icon: '🩸', group: 'Difesa', desc: 'Si cura della stessa quantità di danni che infligge in combattimento.' },
  scudo:        { name: 'Scudo',          icon: '🔰', group: 'Difesa', desc: 'Il primo danno subito viene annullato.' },
  cura:         { name: 'Cura',           icon: '✚',  group: 'Difesa', desc: 'All\'inizio del tuo turno cura N salute alla tua creatura più ferita.', valued: true },
  /* movimento e posizionamento */
  volare:       { name: 'Volare',         icon: '☁️', group: 'Movimento', desc: 'Sorvola le unità di terra: non viene bloccata da loro e punta ai nemici volanti e all\'eroe. Solo altre unità volanti possono fermarla.' },
  carica:       { name: 'Carica',         icon: '🐎', group: 'Movimento', desc: 'Per ogni 2 caselle percorse prima di attaccare, il colpo successivo ha +N attacco.', valued: true },
  rapido:       { name: 'Rapido',         icon: '⚡', group: 'Movimento', desc: 'Avanza di 3 caselle per turno invece di 2.' },
  muro:         { name: 'Muro',           icon: '🧱', group: 'Movimento', desc: 'Non si muove: resta dove la schieri e colpisce solo chi arriva a tiro.' },
  /* potenziamento e stati alterati */
  eroico:       { name: 'Eroico',         icon: '🎖️', group: 'Potenziamento', desc: 'Ogni volta che infligge danno guadagna +N attacco per il resto della battaglia.', valued: true },
  rabbia:       { name: 'Rabbia',         icon: '😡', group: 'Potenziamento', desc: 'Ogni volta che subisce danno guadagna +N attacco per il resto della battaglia.', valued: true },
  veleno:       { name: 'Veleno',         icon: '☠️', group: 'Stati', desc: 'Avvelena chi colpisce: il bersaglio subisce N danni all\'inizio di ogni turno del suo proprietario.', valued: true },
  indebolimento:{ name: 'Indebolimento',  icon: '🥀', group: 'Stati', desc: 'Chi viene colpito perde N punti di attacco per il resto della battaglia.', valued: true },
  stordimento:  { name: 'Stordimento',    icon: '💫', group: 'Stati', desc: 'Chi viene colpito resta bloccato per N turni: non si muove e non attacca.', valued: true },
  rianima:      { name: 'Rianimazione',   icon: '⚱️', group: 'Stati', desc: 'La prima volta che muore torna in campo con un terzo della salute, a meno che sia uccisa da danni sacri (Angeli) o colpita da Spezza-armatura.' },
};
/* abilità per creatura: si sommano a quelle di base. "nome" oppure "nome:N" per i valori */
const ABILITY_SPEC = {
  // UMANI: disciplina, armature, contrattacco, cavalleria che carica
  hu_fante: 'vigilanza,contrattacco', hu_scudiero: 'armatura:1', hu_guardia: 'armatura:1,vigilanza,contrattacco', hu_balestriere: 'perforazione',
  hu_cavaliere: 'carica:1', hu_cavalleria: 'carica:2', hu_paladino: 'armatura:1,martire', hu_maestro: 'fendente,eroico:1', hu_inquisitore: 'spezza',
  hu_grifone: 'carica:1', hu_generale: 'contrattacco', hu_re: 'armatura:2,martire,contrattacco', hu_capitano: 'contrattacco', hu_catapulta: 'fendente',
  hu_frate: 'cura:1', hu_sacerdotessa: 'cura:2', hu_mercenario: 'carica:1',
  // ELFI: frecce che perforano, rigenerazione, bestie
  el_arciere: 'perforazione', el_cacciatrice: 'perforazione', el_lunare: 'perforazione', el_arbusto: 'rigenera:2', el_ent: 'armatura:1,vigilanza,rigenera:2',
  el_ancestrale: 'armatura:1,rigenera:3', el_druida: 'cura:1', el_unicorno: 'cura:1,carica:1', el_pantera: 'carica:1', el_danzatrice: 'eroico:1',
  el_veggente: 'indebolimento:1', el_lupo: 'rabbia:1', el_cinghiale: 'carica:1',
  // NON-MORTI: rianimazione, veleno, vampirismo
  un_scheletro: 'rianima', un_ratto: 'veleno:2', un_zombie: 'rianima', un_pipistrello: '', un_ghoul: 'rabbia:1,rianima', un_mummia: 'armatura:1,rianima',
  un_strega: 'veleno:2', un_cavaliere: 'vigilanza', un_abominio: 'rianima,fendente', un_drago: 'rianima', un_mietitore: 'veleno:2,fendente',
  un_morghul: 'rianima', un_lich: 'stordimento:1,indebolimento:1', un_negromante: '', un_banshee: 'indebolimento:1',
  // GOBLIN: rabbia, veleno, armi rozze ad area
  go_cavalcalupi: 'carica:1', go_alchimista: 'veleno:1', go_berserker: 'rabbia:1', go_ogre: 'fendente', go_troll: 'rigenera:2',
  go_assedio: 'spezza,fendente', go_scudato: 'armatura:1', go_lanciere: 'vigilanza,contrattacco', go_razzo: 'carica:1', go_catapulta: 'fendente',
  go_sciamano: 'cura:1', go_ingegnere: 'indebolimento:1', go_gigante: 'armatura:2,fendente', go_bombarolo: 'rabbia:1',
  // DRAGHI: volo, fendenti di fuoco, scaglie corazzate
  dr_salamandra: 'rabbia:1', dr_viverna: 'veleno:1', dr_custode: 'armatura:1,contrattacco', dr_serpe: 'veleno:1', dr_cavaliere: 'vigilanza,carica:1',
  dr_drake: 'rabbia:1', dr_corazzata: 'armatura:2', dr_soffiafuoco: 'perforazione', dr_guardiano: 'armatura:1,martire', dr_cacciatore: 'spezza',
  dr_rosso: 'fendente', dr_ghiaccio: 'stordimento:1', dr_idra: 'fendente,rabbia:1', dr_nero: 'perforazione', dr_ignivar: 'fendente,perforazione',
  dr_madre: 'armatura:1', dr_sacerdote: 'cura:1',
  // ANGELI: martiri, contrattacco, armi sacre (i loro danni impediscono la rianimazione)
  an_lanciere: 'vigilanza,contrattacco', an_arciere: 'perforazione', an_pegaso: 'carica:1', an_guardiano: 'vigilanza,martire', an_spada: 'spezza',
  an_monaco: 'armatura:1,contrattacco', an_valchiria: 'carica:1', an_angelo: 'cura:2', an_paladino: 'vigilanza,martire', an_giudice: 'spezza',
  an_vendicatore: 'eroico:1', an_arcangelo: 'contrattacco', an_oracolo: 'cura:2', an_seraphiel: 'martire', an_alba: 'eroico:1', an_novizia: 'cura:1',
};
const VALUED = Object.keys(KEYWORDS).filter(k => KEYWORDS[k].valued);

const RARITIES = {
  common: { name: 'Comune',  color: '#4fc46a', price: 30,  sell: 6,   weight: 66 },
  normal: { name: 'Normale', color: '#3a8ee6', price: 90,  sell: 18,  weight: 24 },
  rare:   { name: 'Rara',    color: '#f08a20', price: 260, sell: 55,  weight: 8.5 },
  unique: { name: 'Unica',   color: '#e0403a', price: 850, sell: 180, weight: 1.5 },
};
const RARITY_ORDER = ['common', 'normal', 'rare', 'unique'];
const LEVEL_VALUE = [0, 1, 3.4, 11];   // valore di una copia per livello (3 copie = 1 livello superiore)

const FACTIONS = {
  umani:    { name: 'Umani',     icon: '🛡️', color: '#3a7bd5', desc: 'Soldati disciplinati: formazioni, scudi e rinforzi.' },
  elfi:     { name: 'Elfi',      icon: '🌿', color: '#3f9f4f', desc: 'Arcieri e bestie del bosco: colpi a distanza e rigenerazione.' },
  nonmorti: { name: 'Non-morti', icon: '💀', color: '#7a4fb0', desc: 'Legioni dei morti: veleno, vampirismo e servitori.' },
  goblin:   { name: 'Goblin',    icon: '👺', color: '#8a9a2a', desc: 'Tanti, economici e rapidi. E con molti esplosivi.' },
  draghi:   { name: 'Draghi',    icon: '🐉', color: '#c2452d', desc: 'Poche creature enormi che volano e sputano fuoco.' },
  angeli:   { name: 'Angeli',    icon: '😇', color: '#d9a93a', desc: 'Guardiani celesti: scudi divini, cure e volo.' },
};
const FACTION_ORDER = ['umani', 'elfi', 'nonmorti', 'goblin', 'draghi', 'angeli'];

/* ---------------- CREATURE ---------------- */
const CARDS = [];
const CARD_MAP = {};
function add(faction, rows, token) {
  rows.forEach(r => {
    const [id, name, rarity, cost, atk, hp, art, kw, ex] = r;
    const c = Object.assign({ id, name, faction, rarity, cost, atk, hp, art, kw: kw || [], type: 'creature', collectible: !token, token: !!token }, ex || {});
    CARDS.push(c); CARD_MAP[id] = c;
  });
}
// scorciatoie per gli effetti
const dmg = (n, to) => ({ t: 'dmg', n, to });
const heal = (n, to) => ({ t: 'heal', n, to });
const buff = (atk, hp, to) => ({ t: 'buff', atk, hp, to });
const summon = (id, n) => ({ t: 'summon', id, n: n || 1 });
const freeze = to => ({ t: 'freeze', to });
const shield = to => ({ t: 'shield', to });
const destroy = to => ({ t: 'destroy', to });
const drawN = n => ({ t: 'draw', n });

/* ---- UMANI ---- */
add('umani', [
  ['hu_recluta',    'Recluta',              'common', 1, 1, 2, '🧑', [], { up3: ['scudo'] }],
  ['hu_arciere',    'Arciere del Villaggio','common', 2, 2, 1, '🏹', ['distanza']],
  ['hu_fante',      'Fante con Lancia',     'common', 2, 2, 3, '🗡️'],
  ['hu_scudiero',   'Scudiero',             'common', 2, 1, 3, '🛡️', ['scudo']],
  ['hu_balestriere','Balestriere',          'common', 3, 3, 2, '🎯', ['distanza']],
  ['hu_guardia',    'Guardia Cittadina',    'common', 3, 2, 5, '💂'],
  ['hu_frate',      'Frate Guaritore',      'common', 3, 2, 3, '🧔', [], { play: [heal(3, 'hero')] }],
  ['hu_mercenario', 'Mercenario',           'common', 3, 3, 2, '🤺', ['rapido']],
  ['hu_cavaliere',  'Cavaliere',            'common', 4, 4, 4, '🐴', [], { up3: ['rapido'] }],
  ['hu_catapulta',  'Catapulta',            'common', 5, 4, 4, '⚙️', ['distanza'], { range: 5 }],
  ['hu_capitano',   'Capitano della Guardia','normal', 4, 3, 4, '🎖️', [], { play: [buff(1, 1, 'kin')] }],
  ['hu_paladino',   'Paladino',             'normal', 4, 3, 5, '⚔️', ['scudo']],
  ['hu_esploratore','Esploratore Reale',    'normal', 3, 3, 3, '🧭', ['distanza'], { up3: ['rapido'] }],
  ['hu_sacerdotessa','Sacerdotessa',        'normal', 4, 2, 4, '⛪', [], { play: [heal(2, 'allFriendly')] }],
  ['hu_cavalleria', 'Cavalleria Pesante',   'normal', 5, 5, 5, '🏇', ['rapido']],
  ['hu_ingegnere',  'Ingegnere',            'normal', 3, 2, 3, '🔨', [], { play: [summon('hu_tok_torretta')] }],
  ['hu_generale',   'Generale Valerius',    'rare',   6, 5, 6, '👨‍✈️', [], { play: [buff(1, 1, 'otherFriendly')] }],
  ['hu_inquisitore','Inquisitore',          'rare',   5, 4, 5, '📿', [], { play: [dmg(3, 'randomEnemyUnit')] }],
  ['hu_grifone',    'Cavaliere del Grifone','rare',   5, 4, 4, '🦁', ['volare'], { up3: ['scudo'] }],
  ['hu_maestro',    'Maestro d\'Armi',      'rare',   4, 4, 3, '🥋', ['furia']],
  ['hu_re',         'Re Aldric il Giusto',  'unique', 8, 7, 8, '🤴', ['scudo'], { play: [buff(2, 2, 'otherFriendly')] }],
  ['hu_santa',      'Santa Elyria',         'unique', 7, 5, 7, '🕊️', [], { play: [shield('otherFriendly'), heal(5, 'hero')] }],
]);
add('umani', [
  ['hu_tok_fante',    'Fante',     'common', 2, 2, 2, '🗡️'],
  ['hu_tok_veterano', 'Veterano',  'common', 3, 3, 3, '⚔️'],
  ['hu_tok_torretta', 'Torretta',  'common', 2, 1, 3, '🗼', ['distanza']],
], true);

/* ---- ELFI ---- */
add('elfi', [
  ['el_sentinella', 'Sentinella Elfica',    'common', 1, 1, 1, '🏹', ['distanza']],
  ['el_lupo',       'Lupo del Bosco',       'common', 2, 3, 2, '🐺'],
  ['el_druida',     'Druido Novizio',       'common', 2, 1, 3, '🧝', [], { play: [heal(2, 'hero')] }],
  ['el_arciere',    'Arciere Silvano',      'common', 2, 2, 1, '🍃', ['distanza']],
  ['el_cinghiale',  'Cinghiale Selvatico',  'common', 2, 3, 1, '🐗', ['rapido']],
  ['el_falco',      'Falco Messaggero',     'common', 2, 2, 1, '🦅', ['volare']],
  ['el_arbusto',    'Arbusto Vivente',      'common', 3, 3, 4, '🌳', ['rigenera']],
  ['el_cacciatrice','Cacciatrice',          'common', 3, 3, 2, '🧝‍♀️', ['distanza']],
  ['el_cervo',      'Cervo Bianco',         'common', 4, 3, 4, '🦌', [], { play: [heal(2, 'allFriendlyUnits')] }],
  ['el_orso',       'Orso Bruno',           'common', 4, 4, 4, '🐻'],
  ['el_driade',     'Driade',               'normal', 3, 2, 3, '🧚', [], { play: [buff(1, 1, 'adjacent')] }],
  ['el_ent',        'Guardiano Ent',        'normal', 5, 3, 7, '🌲', ['rigenera']],
  ['el_pantera',    'Pantera d\'Ombra',     'normal', 3, 4, 2, '🐆', ['rapido']],
  ['el_veggente',   'Veggente della Luna',  'normal', 4, 2, 4, '🌙', ['distanza'], { play: [drawN(1)] }],
  ['el_unicorno',   'Unicorno',             'normal', 5, 4, 5, '🐎', [], { play: [heal(4, 'hero')] }],
  ['el_custode',    'Custode degli Spiriti','normal', 4, 3, 3, '🌿', [], { play: [summon('el_tok_spirito')] }],
  ['el_lunare',     'Arciera Lunare',       'rare',   5, 4, 4, '🌟', ['distanza'], { play: [dmg(2, 'randomEnemyUnit')] }],
  ['el_ancestrale', 'Ent Ancestrale',       'rare',   7, 6, 9, '🌴', ['rigenera']],
  ['el_bestie',     'Signore delle Bestie', 'rare',   5, 4, 5, '🐾', [], { play: [summon('el_tok_lupo', 2)] }],
  ['el_danzatrice', 'Danzatrice delle Lame','rare',   4, 3, 3, '💃', ['furia']],
  ['el_regina',     'Regina Sylvana',       'unique', 7, 5, 6, '👸', [], { play: [buff(1, 2, 'otherFriendly'), heal(2, 'hero')] }],
  ['el_spirito',    'Spirito Primordiale',  'unique', 6, 4, 6, '🦋', ['volare'], { play: [heal(3, 'allFriendly'), buff(1, 0, 'otherFriendly')] }],
]);
add('elfi', [
  ['el_tok_spirito', 'Spiritello', 'common', 1, 1, 1, '✨', ['volare']],
  ['el_tok_lupo',    'Lupo',       'common', 2, 2, 2, '🐺'],
], true);

/* ---- NON-MORTI ---- */
add('nonmorti', [
  ['un_scheletro',  'Scheletro',            'common', 1, 2, 2, '💀'],
  ['un_ratto',      'Ratto della Peste',    'common', 1, 1, 1, '🐀', ['veleno']],
  ['un_corvo',      'Corvo Nero',           'common', 1, 1, 2, '🐦', ['volare']],
  ['un_zombie',     'Zombie',               'common', 2, 2, 4, '🧟'],
  ['un_pipistrello','Pipistrello',          'common', 2, 2, 2, '🦇', ['volare'], { up3: ['vampiro'] }],
  ['un_cadavere',   'Cadavere Esplosivo',   'common', 2, 1, 3, '🤢', [], { death: [dmg(2, 'randomEnemy')] }],
  ['un_ghoul',      'Ghoul Affamato',       'common', 3, 3, 3, '🧟‍♂️', ['vampiro']],
  ['un_arciere',    'Arciere d\'Osso',      'common', 3, 2, 3, '🦴', ['distanza']],
  ['un_spettro',    'Spettro',              'common', 3, 3, 3, '👻', ['volare']],
  ['un_mummia',     'Mummia',               'common', 4, 3, 7, '🧟‍♀️'],
  ['un_negromante', 'Negromante',           'normal', 4, 2, 5, '🧙‍♂️', [], { play: [summon('un_tok_scheletro', 2)] }],
  ['un_strega',     'Strega delle Ossa',    'normal', 3, 1, 4, '🧙‍♀️', ['distanza', 'veleno']],
  ['un_cavaliere',  'Cavaliere della Morte','normal', 5, 5, 5, '🏴', ['vampiro']],
  ['un_banshee',    'Banshee',              'normal', 4, 3, 4, '😱', ['volare'], { play: [freeze('randomEnemyUnit')] }],
  ['un_abominio',   'Abominio',             'normal', 6, 6, 7, '🧌', [], { death: [summon('un_tok_scheletro', 2)] }],
  ['un_vampiro',    'Vampiro Novizio',      'normal', 3, 3, 4, '🧛', ['vampiro']],
  ['un_lich',       'Lich',                 'rare',   6, 4, 6, '☠️', ['distanza'], { play: [dmg(3, 'enemyHero'), heal(3, 'hero')] }],
  ['un_conte',      'Conte Vampiro',        'rare',   5, 4, 5, '🧛‍♂️', ['vampiro', 'volare']],
  ['un_drago',      'Drago d\'Osso',        'rare',   7, 6, 6, '🦖', ['volare'], { death: [summon('un_tok_scheletro', 2)] }],
  ['un_mietitore',  'Mietitore',            'rare',   5, 5, 4, '⚰️', ['veleno']],
  ['un_morghul',    'Lord Mor\'ghul',       'unique', 8, 7, 7, '😈', ['vampiro'], { play: [destroy('randomEnemyUnit')] }],
  ['un_regina',     'Regina delle Anime',   'unique', 7, 5, 6, '👰', [], { play: [dmg(2, 'allEnemies'), heal(4, 'hero')] }],
]);
add('nonmorti', [
  ['un_tok_scheletro', 'Scheletro', 'common', 1, 1, 1, '💀'],
], true);

/* ---- GOBLIN ---- */
add('goblin', [
  ['go_razziatore', 'Goblin Razziatore',    'common', 1, 2, 2, '👺', ['rapido']],
  ['go_fionda',     'Fiondatore',           'common', 1, 1, 2, '🪃', ['distanza']],
  ['go_bombarolo',  'Bombarolo',            'common', 2, 2, 2, '💣', [], { death: [dmg(2, 'randomEnemy')] }],
  ['go_cavalcalupi','Cavalcalupi',          'common', 2, 3, 2, '🐕', ['rapido']],
  ['go_scavatore',  'Scavatore',            'common', 2, 2, 2, '⛏️', [], { play: [drawN(1)] }],
  ['go_ladro',      'Ladro Goblin',         'common', 2, 2, 3, '💰', [], { play: [dmg(1, 'enemyHero')] }],
  ['go_scudato',    'Goblin Scudato',       'common', 2, 1, 3, '🪖', ['scudo']],
  ['go_lanciere',   'Lanciere Tozzo',       'common', 3, 3, 4, '🔱'],
  ['go_sciamano',   'Sciamano Verde',       'common', 3, 2, 4, '🍄', [], { play: [buff(1, 0, 'kin')] }],
  ['go_troll',      'Troll di Fogna',       'common', 4, 4, 6, '🧌', ['rigenera']],
  ['go_ingegnere',  'Ingegnere Pazzo',      'normal', 3, 2, 3, '🔧', [], { play: [dmg(1, 'allEnemyUnits')] }],
  ['go_catapulta',  'Catapulta Goblin',     'normal', 4, 3, 4, '🪨', ['distanza'], { range: 5 }],
  ['go_berserker',  'Berserker Goblin',     'normal', 3, 3, 3, '🪓', ['furia']],
  ['go_capobanda',  'Capobanda',            'normal', 4, 3, 5, '📣', [], { play: [summon('go_tok_goblin', 2)] }],
  ['go_dirigibile', 'Dirigibile',           'normal', 5, 4, 5, '🎈', ['volare']],
  ['go_alchimista', 'Alchimista',           'normal', 3, 2, 4, '🧪', [], { play: [dmg(2, 'randomEnemyUnit')] }],
  ['go_ogre',       'Ogre Mercenario',      'rare',   5, 6, 5, '👹'],
  ['go_razzo',      'Goblin a Razzo',       'rare',   4, 5, 2, '🚀', ['rapido', 'volare']],
  ['go_assedio',    'Macchina d\'Assedio',  'rare',   6, 5, 6, '🏗️', ['distanza'], { range: 5 }],
  ['go_gransciamano','Gran Sciamano',       'rare',   5, 3, 5, '🔮', [], { play: [buff(1, 1, 'kin'), summon('go_tok_goblin', 1)] }],
  ['go_grizzak',    'Re Grizzak',           'unique', 7, 6, 6, '👑', [], { play: [summon('go_tok_goblin', 3), buff(1, 0, 'kin')] }],
  ['go_gigante',    'Gigante Meccanico',    'unique', 8, 8, 8, '🤖', [], { play: [dmg(3, 'allEnemyUnits')] }],
]);
add('goblin', [
  ['go_tok_goblin', 'Goblin', 'common', 1, 1, 1, '👺'],
], true);

/* ---- DRAGHI ---- */
add('draghi', [
  ['dr_uovo',       'Uovo di Drago',        'common', 1, 0, 3, '🥚', ['muro'], { death: [summon('dr_tok_draghetto')] }],
  ['dr_coboldo',    'Coboldo',              'common', 1, 2, 1, '🦎', ['rapido']],
  ['dr_salamandra', 'Salamandra',           'common', 2, 2, 3, '🔥'],
  ['dr_draghetto',  'Draghetto',            'common', 2, 2, 1, '🐲', ['volare']],
  ['dr_viverna',    'Viverna',              'common', 3, 3, 2, '🐉', ['volare']],
  ['dr_custode',    'Custode del Nido',     'common', 3, 2, 5, '🐊'],
  ['dr_serpe',      'Serpe di Fuoco',       'common', 3, 2, 2, '🐍', ['veleno']],
  ['dr_cavaliere',  'Cavaliere Draconico',  'common', 4, 4, 4, '⚔️'],
  ['dr_drake',      'Drake di Lava',        'common', 4, 4, 4, '🦖', [], { up3: ['rapido'] }],
  ['dr_corazzata',  'Lucertola Corazzata',  'common', 4, 3, 6, '🦕'],
  ['dr_soffiafuoco','Drago Soffiafuoco',    'normal', 5, 4, 4, '🐉', ['volare'], { play: [dmg(1, 'allEnemyUnits')] }],
  ['dr_vivernareale','Viverna Reale',       'normal', 5, 4, 4, '🐲', ['volare', 'rapido']],
  ['dr_sacerdote',  'Sacerdote del Drago',  'normal', 3, 2, 4, '🧙', [], { play: [buff(0, 2, 'kin')] }],
  ['dr_guardiano',  'Guardiano di Scaglie', 'normal', 4, 3, 6, '🐢', ['scudo']],
  ['dr_cacciatore', 'Cacciatore di Draghi', 'normal', 4, 4, 3, '🏹', ['distanza']],
  ['dr_fenice',     'Fenice',               'normal', 5, 4, 3, '🐦', ['volare'], { death: [summon('dr_tok_fenice')] }],
  ['dr_rosso',      'Drago Rosso',          'rare',   7, 6, 6, '🐉', ['volare'], { play: [dmg(2, 'allEnemyUnits')] }],
  ['dr_ghiaccio',   'Drago di Ghiaccio',    'rare',   6, 5, 6, '🧊', ['volare'], { play: [freeze('enemyFrontRow')] }],
  ['dr_idra',       'Idra',                 'rare',   6, 5, 7, '🐍', ['furia']],
  ['dr_nero',       'Drago Nero',           'rare',   7, 6, 7, '🌑', ['volare', 'vampiro']],
  ['dr_ignivar',    'Ignivar il Primo Drago','unique', 9, 9, 9, '🐲', ['volare'], { play: [dmg(3, 'allEnemies')] }],
  ['dr_madre',      'Madre dei Draghi',     'unique', 8, 6, 8, '🌋', [], { play: [summon('dr_tok_draghetto', 2), buff(1, 1, 'kin')] }],
]);
add('draghi', [
  ['dr_tok_draghetto', 'Draghetto',     'common', 2, 2, 2, '🐲', ['volare']],
  ['dr_tok_fenice',    'Fenice Rinata', 'common', 2, 2, 2, '🐣', ['volare']],
  ['dr_tok_antico',    'Drago Antico',  'common', 8, 8, 8, '🐉', ['volare']],
], true);

/* ---- ANGELI ---- */
add('angeli', [
  ['an_cherubino',  'Cherubino',            'common', 1, 1, 2, '👼', ['volare']],
  ['an_recluta',    'Recluta Celeste',      'common', 1, 1, 1, '🛡️', ['scudo']],
  ['an_novizia',    'Novizia della Luce',   'common', 2, 1, 3, '🙏', [], { play: [heal(3, 'hero')] }],
  ['an_colomba',    'Colomba della Pace',   'common', 2, 1, 3, '🕊️', [], { play: [heal(1, 'allFriendly')] }],
  ['an_lanciere',   'Lanciere Celeste',     'common', 2, 2, 4, '⚜️'],
  ['an_arciere',    'Arciere Solare',       'common', 3, 3, 3, '☀️', ['distanza']],
  ['an_pegaso',     'Pegaso',               'common', 3, 3, 3, '🦄', ['volare', 'rapido']],
  ['an_guardiano',  'Guardiano del Cancello','common', 3, 2, 3, '🚪', ['scudo']],
  ['an_spada',      'Spada Divina',         'common', 3, 3, 4, '🗡️'],
  ['an_monaco',     'Monaco Guerriero',     'common', 4, 3, 5, '🧘', [], { up3: ['scudo'] }],
  ['an_valchiria',  'Valchiria',            'normal', 4, 3, 2, '🦢', ['volare', 'scudo']],
  ['an_angelo',     'Angelo Custode',       'normal', 5, 4, 5, '😇', ['volare'], { play: [heal(2, 'allFriendly')] }],
  ['an_paladino',   'Paladino Celeste',     'normal', 5, 4, 5, '🌟', ['scudo'], { play: [shield('adjacent')] }],
  ['an_giudice',    'Giudice Alato',        'normal', 4, 4, 3, '⚖️', ['volare']],
  ['an_custode',    'Custode della Fiamma', 'normal', 4, 3, 4, '🕯️', [], { play: [dmg(2, 'randomEnemyUnit')] }],
  ['an_coro',       'Coro Celeste',         'normal', 3, 2, 3, '🎶', [], { play: [buff(0, 2, 'kin')] }],
  ['an_arcangelo',  'Arcangelo',            'rare',   7, 6, 7, '✨', ['volare', 'scudo']],
  ['an_serafino',   'Serafino',             'rare',   6, 5, 5, '🔆', ['volare'], { play: [shield('otherFriendly')] }],
  ['an_vendicatore','Vendicatore',          'rare',   5, 4, 3, '💫', ['volare', 'furia']],
  ['an_oracolo',    'Oracolo',              'rare',   5, 3, 5, '🪄', [], { play: [drawN(1), heal(3, 'hero')] }],
  ['an_seraphiel',  'Seraphiel la Radiosa', 'unique', 9, 8, 9, '🌞', ['volare'], { play: [shield('otherFriendly'), heal(8, 'hero')] }],
  ['an_alba',       'Spada dell\'Alba',     'unique', 7, 6, 6, '🌅', ['volare', 'furia'], { play: [shield('self')] }],
]);

/* carta speciale "Clessidra del Tempo": accorcia l'attesa delle carte in mano */
CARD_MAP.cristallo = { id: 'cristallo', name: 'Clessidra del Tempo', type: 'spell', faction: 'umani', rarity: 'common', cost: 0, art: '⏳', kw: [], target: null,
  effects: [{ t: 'hurry', n: 1 }], text: 'Le carte che hai in mano sono pronte 1 turno prima.', collectible: false, token: true };
CARDS.push(CARD_MAP.cristallo);

/* normalizza: le abilità con valore vanno in c.ab, le altre in c.kw */
CARDS.forEach(c => {
  if (c.type !== 'creature') return;
  c.ab = c.ab || {};
  if (c.kw.indexOf('rigenera') !== -1) c.ab.rigenera = 2;
  if (c.kw.indexOf('veleno') !== -1) c.ab.veleno = 1;
  c.kw = c.kw.filter(k => VALUED.indexOf(k) === -1);
  (ABILITY_SPEC[c.id] || '').split(',').filter(Boolean).forEach(tok => {
    const [k, v] = tok.split(':');
    if (!KEYWORDS[k]) throw new Error('abilità sconosciuta ' + k);
    if (KEYWORDS[k].valued) c.ab[k] = +v || 1;
    else if (c.kw.indexOf(k) === -1) c.kw.push(k);
  });
  if (c.up3) c.up3 = c.up3.filter(k => VALUED.indexOf(k) === -1);
  simplify(c);
  // ritocchi di bilanciamento dopo la semplificazione
  if (c.faction === 'angeli') c.hp += 1;
  if (c.faction === 'goblin') c.hp += 1;
  if (c.faction === 'draghi' && c.cost >= 4) c.hp += 1;
});

/* Semplificazione: poche abilità per carta, così ogni creatura si ricorda a colpo d'occhio.
   Comune 1, Normale 2, Rara 2, Unica 3. Si tengono quelle che definiscono il ruolo;
   ogni abilità tolta diventa statistica (+1 salute, poi +1 attacco, alternando). */
function simplify(c) {
  const MAX = { common: 1, normal: 2, rare: 2, unique: 3 }[c.rarity];
  const ORDER = ['distanza', 'volare', 'muro', 'cura', 'rapido', 'carica', 'rianima', 'veleno', 'vampiro', 'furia', 'fendente', 'stordimento',
    'rigenera', 'perforazione', 'spezza', 'eroico', 'rabbia', 'indebolimento', 'martire', 'scudo', 'armatura', 'vigilanza', 'contrattacco'];
  const all = c.kw.concat(Object.keys(c.ab));
  all.sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y));
  all.slice(MAX).forEach((k, i) => {
    const extra = c.ab[k] ? Math.max(0, c.ab[k] - 1) : 0;
    if (i % 2 === 0 || c.atk === 0) c.hp += 1 + extra; else { c.atk += 1; c.hp += extra; }
    if (c.ab[k]) delete c.ab[k]; else c.kw.splice(c.kw.indexOf(k), 1);
  });
}

/* Ruolo della creatura: un'icona e un nome che si riconoscono subito sul campo */
const ROLES = {
  arciere:  { icon: '🏹', name: 'Tiratore' },
  assedio:  { icon: '🎯', name: 'Assedio' },
  volante:  { icon: '🪽', name: 'Volante' },
  torre:    { icon: '🗼', name: 'Torre' },
  guaritore:{ icon: '✚',  name: 'Guaritore' },
  cavaliere:{ icon: '🐎', name: 'Cavalleria' },
  difensore:{ icon: '🛡️', name: 'Difensore' },
  bruto:    { icon: '🪓', name: 'Bruto' },
  fante:    { icon: '⚔️', name: 'Fante' },
};
function roleOf(id) {
  const c = CARD_MAP[id];
  if (!c || c.type !== 'creature') return null;
  const has = k => c.kw.indexOf(k) !== -1 || (c.ab && c.ab[k]);
  if (has('distanza')) return (c.range || 4) >= 5 ? 'assedio' : 'arciere';
  if (has('volare')) return 'volante';
  if (has('muro')) return 'torre';
  if (has('cura')) return 'guaritore';
  if (has('rapido') || has('carica')) return 'cavaliere';
  if (has('armatura') || has('scudo') || has('martire') || has('vigilanza') || (c.hp >= c.atk * 2 && c.hp >= 4)) return 'difensore';
  if (c.atk >= c.hp && c.atk >= 4 || has('fendente') || has('furia')) return 'bruto';
  return 'fante';
}
/* Clessidra: turni di attesa da quando la carta arriva in mano a quando si può giocare (al posto del mana) */
const WAIT_BY_COST = [0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 6];
CARDS.forEach(c => { c.wait = c.type === 'creature' ? WAIT_BY_COST[Math.max(0, Math.min(10, c.cost))] : 0; });
const COLLECTIBLE = CARDS.filter(c => c.collectible);
function getCard(id) { return CARD_MAP[id]; }

/* ---------------- LIVELLI ---------------- */
function scaleN(n, lvl) { return n + (lvl >= 3 ? 1 : 0) + (lvl >= 2 && n >= 3 ? 1 : 0); }
function scaleEffects(effects, lvl) {
  if (!effects) return null;
  return effects.map(e => {
    const x = Object.assign({}, e);
    if ((e.t === 'dmg' || e.t === 'heal') && e.n) x.n = scaleN(e.n, lvl);
    if (e.t === 'buff' && lvl >= 3) x.hp = (e.hp || 0) + 1;
    if (e.t === 'summon' && !e.lvl) x.lvl = lvl;
    return x;
  });
}
const _statCache = {};
/* statistiche di una creatura a un certo livello (1-3) */
function cardStats(id, lvl) {
  lvl = lvl || 1;
  const key = id + '@' + lvl;
  if (_statCache[key]) return _statCache[key];
  const c = CARD_MAP[id];
  let atk = c.atk, hp = c.hp;
  if (c.type === 'creature') {
    if (lvl >= 2) { atk += atk > 0 ? Math.max(1, Math.round(c.atk * 0.25)) : 0; hp += Math.max(1, Math.round(c.hp * 0.3)); }
    if (lvl >= 3) { atk = c.atk + (c.atk > 0 ? Math.max(2, Math.round(c.atk * 0.5)) : 0); hp = c.hp + Math.max(2, Math.round(c.hp * 0.6)); }
  }
  const kw = c.kw.slice();
  if (lvl >= 3 && c.up3) c.up3.forEach(k => { if (kw.indexOf(k) === -1) kw.push(k); });
  const speed = kw.indexOf('muro') !== -1 ? 0 : (kw.indexOf('rapido') !== -1 ? 3 : 2);
  const range = kw.indexOf('distanza') !== -1 ? (c.range || 4) : 1;
  const ab = {};
  Object.keys(c.ab || {}).forEach(k => { ab[k] = c.ab[k] + (lvl >= 3 && k !== 'stordimento' ? 1 : 0); });
  const s = { atk, hp, kw, ab, speed, range, play: scaleEffects(c.play, lvl), death: scaleEffects(c.death, lvl), turn: scaleEffects(c.turn, lvl) };
  _statCache[key] = s;
  s.text = c.type === 'creature' ? effectsText(s, c.faction) : c.text;
  return s;
}

/* ---------------- TESTI AUTOMATICI ---------------- */
const DAT = {
  hero: 'al tuo eroe', allFriendly: 'a tutti i tuoi personaggi', allFriendlyUnits: 'a tutte le tue creature',
  adjacent: 'alle tue creature adiacenti', otherFriendly: 'a tutte le tue altre creature', self: 'a sé stessa',
  randomEnemy: 'a un nemico casuale', randomEnemyUnit: 'a una creatura nemica casuale', allEnemyUnits: 'a tutte le creature nemiche',
  allEnemies: 'a tutti i nemici (eroe compreso)', enemyHero: 'all\'eroe nemico', enemyFrontRow: 'alla creatura più avanzata di ogni corsia nemica',
  allUnits: 'a tutte le creature in campo', target: 'al bersaglio scelto',
};
const OBJ = {
  randomEnemyUnit: 'una creatura nemica casuale', allEnemyUnits: 'tutte le creature nemiche', enemyFrontRow: 'la creatura più avanzata di ogni corsia nemica',
  target: 'il bersaglio scelto', allUnits: 'tutte le creature in campo', allFriendlyUnits: 'tutte le tue creature', self: 'sé stessa',
};
function effectPhrase(e, fac) {
  const dat = e.to === 'kin' ? `alle tue altre creature ${FACTIONS[fac].name}` : (DAT[e.to] || '');
  const obj = OBJ[e.to] || dat;
  switch (e.t) {
    case 'dmg': return `infligge ${e.n} dann${e.n === 1 ? 'o' : 'i'} ${dat}`;
    case 'heal': return e.n >= 99 ? `cura completamente ${obj}` : `cura ${e.n} ${dat}`;
    case 'buff': return `dà +${e.atk || 0}/+${e.hp || 0} ${dat}`;
    case 'summon': {
      const s = cardStats(e.id, e.lvl || 1), t = CARD_MAP[e.id];
      return `evoca ${e.n > 1 ? e.n + ' ×' : 'un'} ${t.name} ${s.atk}/${s.hp}${s.kw.length ? ' (' + s.kw.map(k => KEYWORDS[k].name).join(', ') + ')' : ''}`;
    }
    case 'freeze': return `congela ${obj}`;
    case 'destroy': return `distrugge ${obj}`;
    case 'shield': return `dà Scudo ${dat}`;
    case 'draw': return `peschi ${e.n === 1 ? 'una carta' : e.n + ' carte'}`;
    case 'hurry': return `le carte in mano sono pronte ${e.n === 1 ? '1 turno' : e.n + ' turni'} prima`;
    case 'maxhp': return `il tuo eroe ottiene +${e.n} salute massima`;
    case 'act': return `fa avanzare e attaccare subito ${obj}`;
  }
  return '';
}
function joinPhrases(effects, fac, lower) {
  const p = effects.map(e => effectPhrase(e, fac));
  const last = p[p.length - 1];
  const s = p.length > 1 ? p.slice(0, -1).join(', ') + (/^[aeiou]/i.test(last) ? ' ed ' : ' e ') + last : p[0];
  return (lower ? s : s.charAt(0).toUpperCase() + s.slice(1)) + '.';
}
function effectsText(s, fac) {
  const out = [];
  if (s.play) out.push('Entrata: ' + joinPhrases(s.play, fac));
  if (s.death) out.push('Ultimo respiro: ' + joinPhrases(s.death, fac));
  if (s.turn) out.push('Inizio turno: ' + joinPhrases(s.turn, fac));
  return out.join(' ');
}

/* ---------------- EROI ---------------- */
/* abilità: livello 1 (potere, gradi ai liv. 1-2), 3 (gradi 3-4-5), 6 (gradi 6-7-8), 9 (suprema, gradi 9-10) */
const ABILITY_RANK_LEVELS = { 1: [1, 2], 3: [3, 4, 5], 6: [6, 7, 8], 9: [9, 10] };
const HERO_MAX_LEVEL = 10;
function heroHp(level) { return 20 + 2 * (level - 1); }
function xpForLevel(level) { return 100 * level; }   // esperienza per passare da level a level+1

const HEROES = {
  umani: {
    name: 'Re Aldric', portrait: '🤴', title: 'Sovrano degli Uomini',
    desc: 'Comandante equilibrato: rafforza le truppe e chiama rinforzi.',
    abilities: [
      { lvl: 1, type: 'power', name: 'Grido di Guerra', icon: '📯', ranks: [
        { cost: 1, target: 'friendlyUnit', effects: [buff(1, 1, 'target')] },
        { cost: 1, target: 'friendlyUnit', effects: [buff(2, 1, 'target')] }] },
      { lvl: 3, type: 'summonBuff', name: 'Formazione Serrata', icon: '🛡️', ranks: [
        { atk: 0, hp: 1 }, { atk: 0, hp: 2 }, { atk: 1, hp: 2 }] },
      { lvl: 6, type: 'battleStart', name: 'Rinforzi', icon: '🏰', ranks: [
        { effects: [summon('hu_tok_fante', 1)] }, { effects: [summon('hu_tok_fante', 2)] }, { effects: [summon('hu_tok_veterano', 2)] }] },
      { lvl: 9, type: 'ultimate', name: 'Carica Reale', icon: '🐎', ranks: [
        { cost: 4, target: null, effects: [buff(2, 0, 'allFriendlyUnits'), { t: 'act', to: 'allFriendlyUnits' }] },
        { cost: 4, target: null, effects: [buff(3, 1, 'allFriendlyUnits'), { t: 'act', to: 'allFriendlyUnits' }] }] },
    ],
  },
  elfi: {
    name: 'Sylwen', portrait: '🧝‍♀️', title: 'Cacciatrice del Bosco',
    desc: 'Colpisce da lontano e mantiene in vita le sue creature.',
    abilities: [
      { lvl: 1, type: 'power', name: 'Tiro', icon: '🏹', ranks: [
        { cost: 1, target: 'enemyUnit', effects: [dmg(2, 'target')] },
        { cost: 1, target: 'enemyUnit', effects: [dmg(3, 'target')] }] },
      { lvl: 3, type: 'summonBuff', name: 'Occhio di Falco', icon: '🦅', ranks: [
        { atk: 1, hp: 0 }, { atk: 1, hp: 1 }, { atk: 2, hp: 1 }] },
      { lvl: 6, type: 'turnStart', name: 'Grazia della Foresta', icon: '🍃', ranks: [
        { effects: [heal(1, 'allFriendly')] }, { effects: [heal(2, 'allFriendly')] }, { effects: [heal(2, 'allFriendly'), dmg(1, 'randomEnemy')] }] },
      { lvl: 9, type: 'ultimate', name: 'Pioggia di Stelle', icon: '🌠', ranks: [
        { cost: 5, target: null, effects: [dmg(2, 'allEnemies')] },
        { cost: 5, target: null, effects: [dmg(3, 'allEnemies')] }] },
    ],
  },
  nonmorti: {
    name: 'Mor\'ghul', portrait: '🧛', title: 'Signore dei Non-morti',
    desc: 'Ruba la vita ai nemici e trae forza dalla morte dei suoi.',
    abilities: [
      { lvl: 1, type: 'power', name: 'Risucchio', icon: '🩸', ranks: [
        { cost: 1, target: 'enemyUnit', effects: [dmg(1, 'target'), heal(2, 'hero')] },
        { cost: 1, target: 'enemyUnit', effects: [dmg(2, 'target'), heal(2, 'hero')] }] },
      { lvl: 3, type: 'summonBuff', name: 'Morso Gelido', icon: '🦷', ranks: [
        { atk: 1, hp: 1 }, { atk: 1, hp: 2 }, { atk: 1, hp: 2, kw: ['vampiro'] }] },
      { lvl: 6, type: 'allyDeath', name: 'Raccolto di Anime', icon: '👻', ranks: [
        { effects: [heal(2, 'hero')] }, { effects: [heal(2, 'hero'), dmg(1, 'randomEnemy')] }, { effects: [heal(2, 'hero'), summon('un_tok_scheletro', 1)] }] },
      { lvl: 9, type: 'ultimate', name: 'Mietitura', icon: '⚰️', ranks: [
        { cost: 6, target: 'enemyUnit', effects: [destroy('target')] },
        { cost: 4, target: 'enemyUnit', effects: [destroy('target'), heal(4, 'hero')] }] },
    ],
  },
  goblin: {
    name: 'Grizzak', portrait: '👺', title: 'Capo dei Goblin',
    desc: 'Caos ed esplosioni: tante carte, carte rapide, tante bombe.',
    abilities: [
      { lvl: 1, type: 'power', name: 'Bomba Rozza', icon: '💣', ranks: [
        { cost: 1, target: null, effects: [dmg(2, 'randomEnemy')] },
        { cost: 1, target: null, effects: [dmg(3, 'randomEnemy')] }] },
      { lvl: 3, type: 'summonBuff', name: 'Orda', icon: '📣', ranks: [
        { atk: 1, hp: 1 }, { atk: 1, hp: 2 }, { atk: 2, hp: 2 }] },
      { lvl: 6, type: 'battleStart', name: 'Saccheggio', icon: '💰', ranks: [
        { effects: [drawN(1)] }, { effects: [drawN(1), { t: 'hurry', n: 1 }] }, { effects: [drawN(2), { t: 'hurry', n: 1 }] }] },
      { lvl: 9, type: 'ultimate', name: 'Esplosione Totale', icon: '💥', ranks: [
        { cost: 4, target: null, effects: [dmg(2, 'allEnemies')] },
        { cost: 4, target: null, effects: [dmg(3, 'allEnemies')] }] },
    ],
  },
  draghi: {
    name: 'Ignivar', portrait: '🐲', title: 'Signore dei Draghi',
    desc: 'Lento ma devastante: scaglie robuste e un drago antico come asso.',
    abilities: [
      { lvl: 1, type: 'power', name: 'Soffio di Fuoco', icon: '🔥', ranks: [
        { cost: 1, target: 'enemyUnit', effects: [dmg(2, 'target')] },
        { cost: 1, target: 'enemyUnit', effects: [dmg(3, 'target')] }] },
      { lvl: 3, type: 'summonBuff', name: 'Scaglie d\'Acciaio', icon: '🐉', ranks: [
        { atk: 0, hp: 1 }, { atk: 0, hp: 2 }, { atk: 1, hp: 2 }] },
      { lvl: 6, type: 'battleStart', name: 'Tesoro del Drago', icon: '💎', ranks: [
        { effects: [{ t: 'maxhp', n: 5 }] }, { effects: [{ t: 'maxhp', n: 8 }] }, { effects: [{ t: 'maxhp', n: 12 }] }] },
      { lvl: 9, type: 'ultimate', name: 'Volo del Drago Antico', icon: '🐉', ranks: [
        { cost: 7, target: null, effects: [{ t: 'summon', id: 'dr_tok_antico', n: 1, lvl: 1 }] },
        { cost: 6, target: null, effects: [{ t: 'summon', id: 'dr_tok_antico', n: 1, lvl: 2 }] }] },
    ],
  },
  angeli: {
    name: 'Seraphiel', portrait: '👼', title: 'Voce del Cielo',
    desc: 'Cure continue e scudi divini: difficile da abbattere.',
    abilities: [
      { lvl: 1, type: 'power', name: 'Luce Sacra', icon: '✨', ranks: [
        { cost: 1, target: 'friendlyUnit', effects: [heal(3, 'target'), shield('target')] },
        { cost: 1, target: 'friendlyUnit', effects: [heal(5, 'target'), shield('target'), buff(1, 0, 'target')] }] },
      { lvl: 3, type: 'summonBuff', name: 'Benedizione', icon: '🔰', ranks: [
        { atk: 0, hp: 1 }, { atk: 1, hp: 1 }, { atk: 1, hp: 2 }] },
      { lvl: 6, type: 'turnStart', name: 'Aura Celeste', icon: '🌤️', ranks: [
        { effects: [heal(2, 'hero')] }, { effects: [heal(3, 'hero')] }, { effects: [heal(4, 'hero')] }] },
      { lvl: 9, type: 'ultimate', name: 'Risveglio Divino', icon: '🌞', ranks: [
        { cost: 5, target: null, effects: [heal(99, 'allFriendlyUnits'), shield('allFriendlyUnits')] },
        { cost: 5, target: null, effects: [heal(99, 'allFriendlyUnits'), shield('allFriendlyUnits'), heal(10, 'hero')] }] },
    ],
  },
};

function abilityRank(ab, heroLevel) { return ABILITY_RANK_LEVELS[ab.lvl].filter(l => l <= heroLevel).length; }

function abilityText(ab, rank, fac) {
  const r = ab.ranks[Math.max(0, rank - 1)];
  const facName = FACTIONS[fac].name;
  const fx = () => joinPhrases(r.effects, fac, true).replace('al bersaglio scelto', 'a un bersaglio').replace('il bersaglio scelto', 'una creatura nemica a scelta');
  switch (ab.type) {
    case 'power': return `${r.cost <= 1 ? 'Ogni turno' : 'Si ricarica in ' + r.cost + ' turni'}: ${fx()}`;
    case 'ultimate': return `Pronta dal turno ${r.cost + 1}, una sola volta per battaglia: ${fx()}`;
    case 'summonBuff': return `Le tue creature ${facName} entrano in campo con +${r.atk}/+${r.hp}${r.kw ? ' e ' + r.kw.map(k => KEYWORDS[k].name).join(', ') : ''}.`;
    case 'turnStart': return `All'inizio di ogni tuo turno: ${fx()}`;
    case 'battleStart': return `All'inizio della battaglia: ${fx()}`;
    case 'allyDeath': return `Quando una tua creatura (non evocata) muore: ${fx()}`;
  }
  return '';
}

/* kit di battaglia dell'eroe a un certo livello */
function buildHeroKit(fac, level) {
  const H = HEROES[fac];
  const kit = { faction: fac, name: H.name, portrait: H.portrait, level, maxHp: heroHp(level), powers: [], summonBuff: null, turnStart: [], battleStart: [], allyDeath: [] };
  H.abilities.forEach(ab => {
    const rank = abilityRank(ab, level);
    if (!rank) return;
    const r = ab.ranks[rank - 1];
    if (ab.type === 'power' || ab.type === 'ultimate') {
      kit.powers.push({ key: ab.type === 'power' ? 'A' : 'U', name: ab.name, icon: ab.icon, cost: r.cost, target: r.target, effects: r.effects,
        once: ab.type === 'ultimate', rank, text: abilityText(ab, rank, fac) });
    } else if (ab.type === 'summonBuff') {
      kit.summonBuff = { atk: r.atk, hp: r.hp, kw: r.kw || [], faction: fac, name: ab.name };
    } else {
      kit[ab.type] = kit[ab.type].concat(r.effects);
    }
  });
  return kit;
}

/* etichette delle abilità mostrate sulla carta: "Armatura 1", "Distanza", ... */
function abilityLabels(kw, ab) {
  const out = [];
  Object.keys(ab || {}).forEach(k => out.push({ k, label: `${KEYWORDS[k].name} ${ab[k]}`, n: ab[k] }));
  (kw || []).forEach(k => out.push({ k, label: KEYWORDS[k].name }));
  return out;
}
function abilityDesc(k, n) { return KEYWORDS[k].desc.replace(/N/g, n != null ? n : 'N'); }
