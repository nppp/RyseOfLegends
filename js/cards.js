'use strict';
/* ==========================================================
   RYSE OF LEGENDS — database: fazioni, eroi, creature
   Solo creature. Ogni creatura ha 3 livelli (★, ★★, ★★★)
   e una rarità (comune, normale, rara, unica).
   ========================================================== */

/* versione del gioco: 1.x mentre si prova il gameplay; il secondo numero sale di 1 a ogni modifica pubblicata (1.9, 1.10, 1.11...). La 2 arriverà con un'espansione */
const GAME_VERSION = '1.53';

const KEYWORDS = {
  /* attacco e danno */
  fendente:     { name: 'Fendente',       icon: '🪓', group: 'Attacco', desc: 'Colpisce insieme fino a tre nemici in un\'area frontale 1×3: il bersaglio e chi gli sta sopra e sotto.' },
  contrattacco: { name: 'Contrattacco',   icon: '↩️', group: 'Attacco', desc: 'Quando un nemico la attacca da dentro il suo raggio d\'azione, risponde subito con un attacco.' },
  perforazione: { name: 'Perforazione',   icon: '📌', group: 'Attacco', desc: 'I suoi danni ignorano completamente l\'Armatura del bersaglio.' },
  spezza:       { name: 'Spezza-armatura',icon: '🔨', group: 'Attacco', desc: 'Annulla l\'Armatura del bersaglio colpito e gli impedisce di rianimarsi.' },
  scossa:       { name: 'Scossa Gelida',  icon: '🌀', group: 'Attacco', desc: '+2 gittata. Le creature che danneggia hanno metà movimento per 2 turni.' },
  spina:        { name: 'Spina di Ghiaccio', icon: '🧊', group: 'Attacco', desc: 'Quando l\'avversario mette in campo una creatura, colpisce quella creatura con N danni di gelo e il suo eroe con altrettanti (all\'eroe al massimo quanto la salute massima della creatura evocata).', valued: true },
  brina:        { name: 'Brina',          icon: '❄️', group: 'Attacco', desc: 'Ogni turno, prima di muoversi, colpisce con N danni di gelo un nemico casuale: una creatura o l\'eroe.', valued: true },
  protettrice:  { name: 'Luce Protettrice', icon: '💖', group: 'Difesa', desc: 'Ogni volta che colpisce un nemico, il tuo eroe recupera N salute.', valued: true },
  magia:        { name: 'Magia',          icon: '🔮', group: 'Attacco', desc: 'Creatura di sostegno: colpisce con la magia da lontano (Magia 3 = fino a 3 caselle, Magia 4 = fino a 4) e si ferma appena un nemico è a tiro. Non conta come abilità.' },
  distanza:     { name: 'Arco',           icon: '🏹', group: 'Attacco', desc: 'Si ferma appena un nemico è a tiro e lo colpisce da lontano: Arco corto 3 caselle, Arco 4, Assedio 5.' },
  furia:        { name: 'Furia',          icon: '💢', group: 'Attacco', desc: 'Attacca due volte nel suo turno.' },
  /* difesa e sopravvivenza */
  armatura:     { name: 'Armatura',       icon: '🛡️', group: 'Difesa', desc: 'Ogni danno che subisce viene ridotto di N.', valued: true },
  martire:      { name: 'Martire',        icon: '✝️', group: 'Difesa', desc: 'Assorbe al posto loro tutti i danni destinati alle creature alleate accanto a sé e al suo eroe, se gli è vicino.' },
  vigilanza:    { name: 'Vigilanza',      icon: '👁️', group: 'Difesa', desc: 'Sorveglia le caselle subito attorno a sé: dietro, di lato e davanti, anche nella riga accanto (con 2 righe sono 5 caselle). Se lì c\'è un nemico non avanza e lo colpisce restando ferma, a partire da quelli che l\'hanno superata. In avanti colpisce fino a 2 caselle come tutti. È l\'unica abilità che permette di colpire chi sta alle spalle.' },
  rigenera:     { name: 'Rigenerazione',  icon: '💚', group: 'Difesa', desc: 'All\'inizio del tuo turno recupera N salute.', valued: true },
  vampiro:      { name: 'Vampirismo',     icon: '🩸', group: 'Difesa', desc: 'Si cura della stessa quantità di danni che infligge in combattimento.' },
  scudo:        { name: 'Scudo',          icon: '🔰', group: 'Difesa', desc: 'Il primo danno subito viene annullato.' },
  cura:         { name: 'Cura',           icon: '✚',  group: 'Difesa', desc: 'All\'inizio del tuo turno cura N salute alla tua creatura più ferita.', valued: true },
  /* movimento e posizionamento */
  carica:       { name: 'Carica',         icon: '🏇', group: 'Movimento', desc: 'Per ogni 2 caselle percorse prima di attaccare, il colpo successivo ha +N attacco. Infligge danni doppi alle creature che tirano a distanza.', valued: true },
  rapido:       { name: 'Cavalleria',     icon: '🐎', group: 'Movimento', desc: '+1 movimento: avanza di 3 caselle per turno invece di 2.' },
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
  // UMANI
  hu_recluta: 'armatura:1', hu_arciere: 'distanza', hu_picchiere: 'vigilanza', hu_frate: 'magia',
  hu_cavaliere: 'rapido,carica:1', hu_ingegnere: 'distanza,spezza', hu_berserker: 'fendente,rabbia:1',
  hu_paladino: 'martire,vigilanza', hu_grifone: 'rapido,carica:1', hu_giovanna: 'eroico:1,contrattacco',
  // ELFI
  el_esploratore: 'distanza', el_lupo: 'rapido', el_danzatrice: 'furia', el_druido: 'magia',
  el_cervo: 'rapido,stordimento:1', el_pantera: 'rapido,perforazione', el_sentinella: 'armatura:1,vigilanza',
  el_ent: 'armatura:1,rigenera:2', el_aquila: 'perforazione', el_unicorno: 'cura:2,rapido,carica:1',
  // NON-MORTI
  un_scheletro: 'rianima', un_zombi: 'vigilanza', un_arciere: 'distanza', un_pipistrello: 'vampiro',
  un_ghoul: 'veleno:1,rabbia:1', un_banshee: 'indebolimento:1,stordimento:1', un_negromante: 'magia',
  un_cavaliere: 'rapido,vampiro', un_golem: 'fendente,rianima', un_conte: 'vampiro,rianima,eroico:1',
  // GOBLIN
  go_predone: 'rapido', go_fromboliere: 'distanza', go_bombarolo: '', go_sciamano: 'magia,indebolimento:1',
  go_lupo: 'rapido,rabbia:1', go_orco: 'spezza,vigilanza', go_razzo: 'rapido',
  go_troll: 'rigenera:3', go_macchina: 'distanza,fendente', go_bruk: 'furia,rabbia:1,armatura:1',
  // DRAGHI
  dr_coboldo: 'vigilanza', dr_draghetto: 'rabbia:1', dr_salamandra: 'fendente', dr_sacerdotessa: 'magia',
  dr_drake: 'rapido,armatura:1', dr_viverna: 'veleno:1,perforazione', dr_guardiano: 'armatura:2,contrattacco',
  dr_rosso: 'fendente,rabbia:1', dr_fenice: 'rianima,eroico:1', dr_antico: 'fendente,armatura:1,rabbia:1',
  // ANGELI
  an_novizio: 'vigilanza', an_spirito: 'scudo', an_arciere: 'distanza', an_sacerdotessa: 'magia,cura:2',
  an_valchiria: 'rapido,eroico:1', an_guardiano: 'muro,martire', an_inquisitore: 'spezza',
  an_arcangelo: 'fendente,contrattacco', an_leone: 'rapido,carica:2', an_serafino: 'cura:2,scudo,contrattacco',
};
const VALUED = Object.keys(KEYWORDS).filter(k => KEYWORDS[k].valued);

const RARITIES = {
  common: { name: 'Comune',  color: '#4fc46a', price: 30,  sell: 6,   weight: 66 },
  normal: { name: 'Normale', color: '#3a8ee6', price: 90,  sell: 18,  weight: 24 },
  rare:   { name: 'Rara',    color: '#f08a20', price: 260, sell: 55,  weight: 8.5 },
  unique: { name: 'Unica',   color: '#e0403a', price: 850, sell: 180, weight: 1.5 },
  spell:   { name: 'Incantesimo', color: '#2ee6c8', price: 0, sell: 0, weight: 0 },   // gli incantesimi non hanno rarità: un colore tutto loro
  special: { name: 'Speciale', color: '#d8b04a', price: 0, sell: 300, weight: 0 },   // creature speciali: catalogo a parte, non escono nelle bustine normali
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
/* gli incantesimi non appartengono a nessuna razza: si possono mettere in qualsiasi mazzo */
FACTIONS.neutro = { name: 'Incantesimi', icon: '✨', color: '#9b6bd6', desc: 'Magie che si usano una volta e poi finiscono.' };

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

/* Ogni razza: 4 comuni, 3 normali, 2 rare, 1 unica (l'eroe è fuori dal campo).
   Colonne: id, nome, rarità, potenza (decide la clessidra), attacco, salute, icona di riserva, abilità, extra */
/* ---- UMANI: disciplina, armature, cavalleria che carica ---- */
add('umani', [
  ['hu_recluta',    'Recluta',                 'common', 1, 1, 4, '🧑'],
  ['hu_arciere',    'Arciere del Villaggio',   'common', 2, 2, 4, '🏹'],
  ['hu_picchiere',  'Picchiere',               'common', 2, 2, 5, '🛡️'],
  ['hu_frate',      'Frate Guaritore',         'common', 2, 1, 4, '🧔', [], { play: [heal(3, 'hero')], turn: [heal(1, 'adjacent')] }],
  ['hu_cavaliere',  'Cavaliere',               'normal', 3, 3, 6, '🐴'],
  ['hu_ingegnere',  'Ingegnere d\'Assedio',    'normal', 4, 3, 4, '⚙️', [], { range: 5 }],
  ['hu_berserker',  'Berserker',               'normal', 4, 5, 6, '🪓'],
  ['hu_paladino',   'Paladino',                'rare',   5, 4, 8, '⚔️', [], { play: [shield('adjacent')] }],
  ['hu_grifone',    'Cavaliere del Grifone',   'rare',   5, 4, 7, '🦅', [], { play: [dmg(2, 'frontInRow')] }],
  ['hu_giovanna',   'Giovanna, la Santa Condottiera', 'unique', 7, 5, 9, '🕊️', [], { play: [buff(1, 1, 'otherFriendly')] }],
]);
add('umani', [
  ['hu_tok_fante',    'Fante',    'common', 2, 2, 2, '🗡️', [], { artId: 'hu_recluta' }],
  ['hu_tok_veterano', 'Veterano', 'common', 3, 3, 3, '⚔️', [], { artId: 'hu_picchiere' }],
], true);

/* ---- ELFI: archi precisi, bestie veloci, natura che protegge ---- */
add('elfi', [
  ['el_esploratore','Esploratore Silvano',     'common', 1, 1, 3, '🏹', [], { range: 3, play: [dmg(1, 'randomEnemyUnit')] }],
  ['el_lupo',       'Lupo della Foresta',      'common', 2, 2, 3, '🐺', [], { play: [summon('el_tok_lupo')] }],
  ['el_danzatrice', 'Danzatrice delle Lame',   'common', 2, 2, 4, '🗡️'],
  ['el_druido',     'Druido',                  'common', 2, 1, 5, '🌿', [], { turn: [buff(0, 1, 'adjacent')] }],
  ['el_cervo',      'Cavaliere del Cervo',     'normal', 3, 3, 5, '🦌'],
  ['el_pantera',    'Pantera d\'Ombra',        'normal', 3, 4, 3, '🐆'],
  ['el_sentinella', 'Sentinella di Quercia',   'normal', 3, 2, 8, '🌳'],
  ['el_ent',        'Antico Ent',              'rare',   6, 4, 10, '🌲'],
  ['el_aquila',     'Aquila Reale',            'rare',   5, 4, 5, '🦅', [], { play: [dmg(2, 'frontInRow'), freeze('frontInRow')] }],
  ['el_unicorno',   'L\'Unicorno Bianco',      'unique', 7, 5, 8, '🦄', [], { play: [heal(99, 'hero')] }],
]);
add('elfi', [
  ['el_tok_lupo', 'Lupacchiotto', 'common', 1, 1, 1, '🐺', ['rapido'], { artId: 'el_lupo' }],
], true);

/* ---- NON-MORTI: tornano dalla tomba, veleno, sangue ---- */
add('nonmorti', [
  ['un_scheletro',  'Scheletro Guerriero',     'common', 1, 1, 2, '💀'],
  ['un_zombi',      'Zombi Putrido',           'common', 2, 2, 5, '🧟', [], { death: [summon('un_tok_scheletro')] }],
  ['un_arciere',    'Arciere Scheletro',       'common', 2, 3, 2, '🏹'],
  ['un_pipistrello','Pipistrello Vampiro',     'common', 2, 2, 2, '🦇', [], { death: [heal(2, 'hero')] }],
  ['un_ghoul',      'Ghoul',                   'normal', 3, 3, 5, '👹'],
  ['un_banshee',    'Banshee',                 'normal', 3, 2, 3, '👻', [], { play: [dmg(1, 'allEnemyUnits')] }],
  ['un_negromante', 'Negromante',              'normal', 4, 2, 5, '🧙', [], { range: 4, play: [summon('un_tok_scheletro')] }],
  ['un_cavaliere',  'Cavaliere della Morte',   'rare',   5, 4, 6, '🏇'],
  ['un_golem',      'Golem d\'Ossa',           'rare',   6, 5, 7, '🦴'],
  ['un_conte',      'Il Conte Vampiro',        'unique', 7, 5, 7, '🧛', [], { play: [dmg(2, 'enemyHero'), heal(2, 'hero')] }],
]);
add('nonmorti', [
  ['un_tok_scheletro', 'Scheletro', 'common', 1, 1, 1, '💀', [], { artId: 'un_scheletro' }],
], true);

/* ---- GOBLIN: veloci, rabbiosi, esplosivi ---- */
add('goblin', [
  ['go_predone',    'Goblin Predone',          'common', 1, 2, 4, '👺'],
  ['go_fromboliere','Goblin Fromboliere',      'common', 1, 2, 3, '🪨', [], { range: 3, play: [dmg(1, 'enemyHero')] }],
  ['go_bombarolo',  'Goblin Bombarolo',        'common', 2, 3, 3, '💣', [], { death: [dmg(2, 'nearEnemies')] }],
  ['go_sciamano',   'Sciamano Goblin',         'common', 2, 1, 5, '🪶', [], { play: [buff(1, 0, 'kin')] }],
  ['go_lupo',       'Cavaliere di Lupo',       'normal', 3, 4, 4, '🐺'],
  ['go_orco',       'Orco Picchiatore',        'normal', 3, 4, 6, '👹'],
  ['go_razzo',      'Goblin col Razzo',        'normal', 3, 4, 2, '🚀', [], { death: [dmg(3, 'randomEnemyUnit')] }],
  ['go_troll',      'Troll delle Caverne',     'rare',   5, 6, 9, '🧌'],
  ['go_macchina',   'Macchina da Guerra',      'rare',   6, 4, 7, '🛞', [], { range: 5 }],
  ['go_bruk',       'Bruk, l\'Ogre a Due Teste','unique', 7, 6, 10, '👹'],
]);

/* ---- DRAGHI: volo, fuoco, scaglie ---- */
add('draghi', [
  ['dr_coboldo',    'Coboldo Squamato',        'common', 1, 1, 4, '🦎'],
  ['dr_draghetto',  'Draghetto di Fuoco',      'common', 2, 2, 4, '🐲'],
  ['dr_salamandra', 'Salamandra Sputafuoco',   'common', 2, 2, 5, '🔥'],
  ['dr_sacerdotessa','Sacerdotessa del Drago', 'common', 2, 2, 5, '🧝‍♀️', [], { play: [shield('adjacent')] }],
  ['dr_drake',      'Cavaliere di Drake',      'normal', 3, 3, 6, '🦖'],
  ['dr_viverna',    'Viverna Velenosa',        'normal', 3, 3, 6, '🐍'],
  ['dr_guardiano',  'Guardiano Draconico',     'normal', 3, 3, 8, '🛡️'],
  ['dr_rosso',      'Drago Rosso',             'rare',   5, 5, 8, '🐉', [], { play: [dmg(1, 'enemyFrontRow')] }],
  ['dr_fenice',     'Fenice',                  'rare',   5, 3, 7, '🐦‍🔥'],
  ['dr_antico',     'Il Drago Antico',         'unique', 8, 7, 11, '🐉', [], { play: [dmg(1, 'allEnemyUnits')] }],
]);
add('draghi', [
  ['dr_tok_antico', 'Drago Antico', 'common', 8, 8, 8, '🐉', ['fendente'], { artId: 'dr_antico' }],
], true);

/* ---- ANGELI: luce, scudi, danni sacri che impediscono la rianimazione ---- */
add('angeli', [
  ['an_novizio',    'Novizio Celeste',         'common', 1, 2, 4, '🙏'],
  ['an_spirito',    'Spirito di Luce',         'common', 1, 1, 2, '✨', [], { death: [heal(2, 'allFriendlyUnits')] }],
  ['an_arciere',    'Arciere di Luce',         'common', 2, 2, 4, '🏹'],
  ['an_sacerdotessa','Sacerdotessa del Sole',  'common', 2, 1, 5, '☀️', [], { range: 4 }],
  ['an_valchiria',  'Valchiria',               'normal', 4, 3, 5, '🦢', [], { play: [dmg(1, 'frontInRow')] }],
  ['an_guardiano',  'Guardiano del Tempio',    'normal', 3, 2, 9, '🗿'],
  ['an_inquisitore','Inquisitore',             'normal', 4, 4, 5, '🔥', [], { play: [dmg(2, 'randomEnemyUnit')] }],
  ['an_arcangelo',  'Arcangelo',               'rare',   6, 5, 6, '😇'],
  ['an_leone',      'Leone Celeste',           'rare',   5, 5, 5, '🦁'],
  ['an_serafino',   'Il Serafino',             'unique', 8, 6, 10, '🔆', [], { play: [heal(5, 'hero')] }],
]);

/* ---- CREATURE SPECIALI: catalogo a parte nell'accampamento, cornice nero-oro.
   Si ottengono con i codici o con lo Scrigno Speciale. Attacco e salute non cambiano con il livello:
   salendo di livello guadagnano abilità. Una sola copia per mazzo. ---- */
add('angeli', [
  ['an_luna', 'Moon Angel', 'special', 6, 1, 17, '🌙', ['scossa'], { special: true, ab: { spina: 1 },
    levels: { 1: { ab: { spina: 1 } }, 2: { ab: { spina: 1, brina: 3 } }, 3: { ab: { spina: 3, brina: 3 } } } }],
]);
CARD_MAP.an_luna.collectible = false;

/* ---- INCANTESIMI: si giocano dalla mano su un bersaglio, poi finiscono ----
   colonne: id, nome, rarità, potenza (decide la clessidra), bersaglio, effetti, icona */
function addSpells(rows) {
  rows.forEach(([id, name, rarity, cost, target, effects, art]) => {
    const c = { id, name, faction: 'neutro', rarity, cost, art, kw: [], ab: {}, type: 'spell', target, effects, collectible: true, token: false };
    CARDS.push(c); CARD_MAP[id] = c;
  });
}
addSpells([
  ['sp_freccia',    'Freccia Infuocata',      'common', 2, 'enemyUnit',   [dmg(3, 'target')], '🔥'],
  ['sp_pozione',    'Pozione di Cura',        'common', 1, 'friendlyAny', [heal(5, 'target')], '🧪'],
  ['sp_benedizione','Benedizione',            'common', 2, 'friendlyUnit',[buff(2, 2, 'target')], '🙌'],
  ['sp_clessidra',  'Sabbia del Tempo',       'common', 1, null,          [{ t: 'hurry', n: 1 }], '⏳'],
  ['sp_gelo',       'Morsa di Gelo',          'normal', 2, 'enemyUnit',   [dmg(1, 'target'), freeze('target')], '❄️'],
  ['sp_cacciatore', 'Freccia del Cacciatore', 'normal', 3, 'enemyAny',    [dmg(4, 'target')], '🏹'],
  ['sp_scudi',      'Muro di Scudi',          'normal', 3, null,          [shield('allFriendlyUnits')], '🛡️'],
  ['sp_pioggia',    'Pioggia di Frecce',      'rare',   5, null,          [dmg(2, 'allEnemyUnits')], '🌧️'],
  ['sp_palla',      'Palla di Fuoco',         'rare',   4, 'enemyUnit',   [dmg(6, 'target')], '☄️'],
  ['sp_fulmine',    'Fulmine Divino',         'unique', 6, 'enemyUnit',   [destroy('target')], '⚡'],
  // incantesimi che donano un'abilità a una tua creatura per il resto della battaglia
  ['sp_sentinella', 'Occhio della Sentinella', 'common', 1, 'friendlyUnit', [{ t: 'grant', kw: 'vigilanza', to: 'target' }], '👁️'],
  ['sp_rappresaglia','Lame di Rappresaglia',   'common', 2, 'friendlyUnit', [{ t: 'grant', kw: 'contrattacco', to: 'target' }], '🔁'],
  ['sp_pelle',      'Pelle di Pietra',        'normal', 2, 'friendlyUnit', [{ t: 'grant', kw: 'armatura', n: 1, to: 'target' }], '🪨'],
  ['sp_sangue',     'Patto di Sangue',        'normal', 3, 'friendlyUnit', [{ t: 'grant', kw: 'vampiro', to: 'target' }], '🩸'],
  ['sp_furia',      'Furia Selvaggia',        'rare',   4, 'friendlyUnit', [{ t: 'grant', kw: 'furia', to: 'target' }], '💢'],
]);

/* Occhio della Sentinella ★★★: oltre a Vigilanza e +1/+1, ogni colpo della creatura cura il tuo eroe */
CARD_MAP.sp_sentinella.lvl3 = [{ t: 'grant', kw: 'protettrice', n: 2, to: 'target' }];
/* incantesimi che prima non cambiavano salendo di livello: effetti scritti livello per livello */
CARD_MAP.sp_clessidra.lvlFx = { 2: [{ t: 'hurry', n: 1 }, { t: 'draw', n: 1 }], 3: [{ t: 'hurry', n: 2 }, { t: 'draw', n: 1 }] };
CARD_MAP.sp_gelo.lvlFx = { 2: [dmg(2, 'target'), freeze('target')], 3: [dmg(3, 'target'), { t: 'freeze', to: 'target', n: 2 }] };
CARD_MAP.sp_scudi.lvlFx = { 2: [shield('allFriendlyUnits'), buff(0, 1, 'allFriendlyUnits')], 3: [shield('allFriendlyUnits'), buff(1, 1, 'allFriendlyUnits')] };
CARD_MAP.sp_pioggia.lvlFx = { 2: [dmg(2, 'allEnemyUnits'), dmg(2, 'enemyHero')], 3: [dmg(3, 'allEnemyUnits'), dmg(3, 'enemyHero')] };
CARD_MAP.sp_fulmine.lvlFx = { 2: [destroy('target'), dmg(2, 'enemyHero')], 3: [destroy('target'), dmg(3, 'enemyHero'), heal(3, 'hero')] };

/* bonus ★★★ degli altri incantesimi che donano abilità, per tenerli alla pari */
CARD_MAP.sp_rappresaglia.lvl3 = [{ t: 'grant', kw: 'armatura', n: 1, to: 'target' }];   // risponde ai colpi e ne subisce meno
CARD_MAP.sp_pelle.lvl3 = [{ t: 'grant', kw: 'rigenera', n: 1, to: 'target' }];          // la pietra si richiude
CARD_MAP.sp_sangue.lvl3 = [buff(1, 0, 'target')];                                       // più attacco = più vita rubata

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
});

/* Semplificazione: poche abilità per carta, così ogni creatura si ricorda a colpo d'occhio.
   Comune 1, Normale 2, Rara 2, Unica 3. Si tengono quelle che definiscono il ruolo;
   ogni abilità tolta diventa statistica (+1 salute, poi +1 attacco, alternando). */
function simplify(c) {
  if (c.special) return;   // le speciali tengono le loro abilità così come sono
  const MAX = { common: 1, normal: 2, rare: 2, unique: 3 }[c.rarity];
  const ORDER = ['distanza', 'muro', 'cura', 'rapido', 'carica', 'rianima', 'veleno', 'vampiro', 'furia', 'fendente', 'stordimento',
    'rigenera', 'perforazione', 'spezza', 'eroico', 'rabbia', 'indebolimento', 'martire', 'scudo', 'armatura', 'vigilanza', 'contrattacco'];
  const all = c.kw.filter(k => k !== 'magia').concat(Object.keys(c.ab));   // la Magia è un modo di colpire, non conta come abilità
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
  if (has('magia')) return 'guaritore';
  if (has('distanza')) return (c.range || 4) >= 5 ? 'assedio' : 'arciere';
  if (has('muro')) return 'torre';
  if (has('cura')) return 'guaritore';
  if (has('rapido') || has('carica')) return 'cavaliere';
  if (has('armatura') || has('scudo') || has('martire') || has('vigilanza') || (c.hp >= c.atk * 2 && c.hp >= 4)) return 'difensore';
  if (c.atk >= c.hp && c.atk >= 4 || has('fendente') || has('furia')) return 'bruto';
  return 'fante';
}
/* Clessidra: turni di attesa da quando la carta arriva in mano a quando si può giocare (al posto del mana) */
const WAIT_BY_COST = [0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 6];
CARDS.forEach(c => { c.wait = c.type === 'creature' || c.collectible ? WAIT_BY_COST[Math.max(0, Math.min(10, c.cost))] : 0; });
const COLLECTIBLE = CARDS.filter(c => c.collectible);
const SPECIALS = CARDS.filter(c => c.special);
/* rarità da mostrare: gli incantesimi hanno il loro colore (la rarità interna serve solo per il prezzo) */
function shownRarity(c) { return c.type === 'spell' ? 'spell' : c.rarity; }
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
  if (c.type === 'creature' && !c.special) {
    if (lvl >= 2) { atk += atk > 0 ? Math.max(1, Math.round(c.atk * 0.25)) : 0; hp += Math.max(1, Math.round(c.hp * 0.3)); }
    if (lvl >= 3) { atk = c.atk + (c.atk > 0 ? Math.max(2, Math.round(c.atk * 0.5)) : 0); hp = c.hp + Math.max(2, Math.round(c.hp * 0.6)); }
  }
  const kw = c.kw.slice();
  if (lvl >= 3 && c.up3) c.up3.forEach(k => { if (kw.indexOf(k) === -1) kw.push(k); });
  const speed = kw.indexOf('muro') !== -1 ? 0 : (kw.indexOf('rapido') !== -1 ? 3 : 2);
  let range = kw.indexOf('distanza') !== -1 ? (c.range || 4) : kw.indexOf('magia') !== -1 ? (c.range || 3) : 2;
  if (kw.indexOf('scossa') !== -1) range += 2;   // Scossa Gelida: +2 gittata   // corpo a corpo: fino a 2 caselle, anche oltre un alleato
  const ab = {};
  if (c.special) Object.assign(ab, (c.levels && c.levels[lvl] && c.levels[lvl].ab) || c.ab);   // le speciali hanno abilità fissate livello per livello
  else Object.keys(c.ab || {}).forEach(k => { ab[k] = c.ab[k] + (lvl >= 3 && k !== 'stordimento' ? 1 : 0); });
  const s = { atk, hp, kw, ab, speed, range, play: scaleEffects(c.play, lvl), death: scaleEffects(c.death, lvl), turn: scaleEffects(c.turn, lvl) };
  _statCache[key] = s;
  if (c.type === 'spell') {
    s.effects = scaleEffects(c.effects, lvl).map(e => (e.t === 'buff' && lvl >= 2 ? Object.assign({}, e, { atk: (e.atk || 0) + (lvl >= 3 ? 1 : 0), hp: (e.hp || 0) + 1 }) : e));
    if (lvl >= 2) s.effects = s.effects.map(e => (e.t === 'hurry' ? Object.assign({}, e, { n: e.n + (lvl >= 3 ? 1 : 0) }) : e));
    if (lvl >= 2 && s.effects.some(e => e.t === 'grant')) {
      s.effects = s.effects.map(e => (e.t === 'grant' && e.n && lvl >= 3 ? Object.assign({}, e, { n: e.n + 1 }) : e));
      s.effects.push(buff(lvl >= 3 ? 1 : 0, 1, 'target'));
    }
    if (c.lvlFx && c.lvlFx[lvl]) s.effects = c.lvlFx[lvl].map(e => Object.assign({}, e));
    if (lvl >= 3 && c.lvl3) c.lvl3.forEach(x => {
      const same = x.t === 'buff' && s.effects.find(e => e.t === 'buff' && e.to === x.to);   // un bonus in più si somma a quello che c'è già
      if (same) { same.atk = (same.atk || 0) + (x.atk || 0); same.hp = (same.hp || 0) + (x.hp || 0); } else s.effects.push(x);
    });
    s.text = c.collectible ? joinPhrases(s.effects, c.faction) : c.text;
    s.atk = s.hp = 0; s.speed = 0; s.range = 0;
  } else s.text = effectsText(s, c.faction);
  return s;
}

/* ---------------- TESTI AUTOMATICI ---------------- */
const DAT = {
  hero: 'al tuo eroe', allFriendly: 'a tutti i tuoi personaggi', allFriendlyUnits: 'a tutte le tue creature',
  adjacent: 'alle tue creature adiacenti', nearEnemies: 'ai nemici attorno a sé', frontInRow: 'al primo nemico davanti a sé nella sua riga', otherFriendly: 'a tutte le tue altre creature', self: 'a sé stessa',
  randomEnemy: 'a un nemico casuale', randomEnemyUnit: 'a una creatura nemica casuale', allEnemyUnits: 'a tutte le creature nemiche',
  allEnemies: 'a tutti i nemici (eroe compreso)', enemyHero: 'all\'eroe nemico', enemyFrontRow: 'alla creatura più avanzata di ogni corsia nemica',
  allUnits: 'a tutte le creature in campo', target: 'al bersaglio scelto',
};
const OBJ = {
  randomEnemyUnit: 'una creatura nemica casuale', allEnemyUnits: 'tutte le creature nemiche', enemyFrontRow: 'la creatura più avanzata di ogni corsia nemica',
  hero: 'il tuo eroe', target: 'il bersaglio scelto', allUnits: 'tutte le creature in campo', allFriendlyUnits: 'tutte le tue creature', self: 'sé stessa',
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
    case 'freeze': return `congela ${obj.replace(/^al /, 'il ').replace(/^alla /, 'la ').replace(/^ai /, 'i ').replace(/^a /, '')}${e.n > 1 ? ` per ${e.n} turni` : ''}`;
    case 'destroy': return `distrugge ${obj}`;
    case 'shield': return `dà Scudo ${dat}`;
    case 'grant': return `dona ${KEYWORDS[e.kw].name}${e.n ? ' ' + e.n : ''} ${dat} per il resto della battaglia`;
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
/* livelli in cui ogni abilità dell'eroe si sblocca e si potenzia: con 30 livelli sono distribuite lungo tutto il percorso */
const ABILITY_RANK_LEVELS = { 1: [1, 8], 3: [4, 12, 20], 6: [9, 17, 25], 9: [14, 28] };
const HERO_MAX_LEVEL = 30;
function heroHp(level) { return 30 + (level - 1); }   // 30 salute al livello 1, 59 al livello 30
/* esperienza per passare da level a level+1 (in tutto circa 24.800 punti): con campagna, arena, torre e spedizioni
   il livello 30 arriva verso la 7ª-8ª mappa; con la sola campagna verso la fine della 10ª */
function xpForLevel(level) { return 180 + 45 * level; }
const XP_TABLE = Array.from({ length: HERO_MAX_LEVEL }, (_, i) => (i ? xpForLevel(i) : 0));

const HEROES = {
  umani: {
    name: 'Re Aldric', portrait: '🤴', title: 'Sovrano degli Uomini',
    desc: 'Comandante equilibrato: rafforza le truppe e chiama rinforzi.',
    abilities: [
      { lvl: 1, type: 'power', name: 'Grido di Guerra', icon: '📯', ranks: [
        { cost: 3, target: 'friendlyUnit', effects: [buff(1, 0, 'target'), { t: 'act', to: 'target' }] },
        { cost: 3, target: 'friendlyUnit', effects: [buff(1, 1, 'target'), { t: 'act', to: 'target' }] }] },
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
        { cost: 2, target: 'enemyUnit', effects: [dmg(2, 'target')] },
        { cost: 2, target: 'enemyUnit', effects: [dmg(3, 'target')] }] },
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
        { cost: 2, target: 'enemyUnit', effects: [dmg(2, 'target'), heal(1, 'hero')] },
        { cost: 2, target: 'enemyUnit', effects: [dmg(2, 'target'), heal(3, 'hero')] }] },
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
        { cost: 2, target: null, effects: [dmg(2, 'randomEnemy')] },
        { cost: 2, target: null, effects: [dmg(3, 'randomEnemy')] }] },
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
        { cost: 2, target: null, effects: [dmg(1, 'enemyFrontRow')] },
        { cost: 2, target: null, effects: [dmg(2, 'enemyFrontRow')] }] },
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
        { cost: 2, target: 'friendlyUnit', effects: [heal(3, 'target'), shield('target'), buff(1, 1, 'target')] },
        { cost: 2, target: 'friendlyUnit', effects: [heal(4, 'target'), shield('target'), buff(2, 1, 'target')] }] },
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
  // il bersaglio si descrive una volta sola: "a una tua creatura" o "a una creatura nemica", poi "la stessa creatura"
  const who = { friendlyUnit: ['a una tua creatura', 'una tua creatura'], enemyUnit: ['a una creatura nemica', 'una creatura nemica'], friendlyAny: ['a una tua creatura o al tuo eroe', 'una tua creatura o il tuo eroe'], enemyAny: ['a un nemico', 'un nemico'] }[r.target] || ['a un bersaglio', 'un bersaglio'];
  const fx = () => {
    let t = joinPhrases(r.effects, fac, true), first = true;
    t = t.replace(/(al|il) bersaglio scelto/g, (m, art) => { const out = first ? (art === 'al' ? who[0] : who[1]) : (art === 'al' ? 'alla stessa' : 'la stessa'); first = false; return out; });
    return t;
  };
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
/* Ogni effetto di una carta diventa un'abilità con un nome breve, scritto sulla carta come le altre:
   stesso nome = stesso effetto su tutte le carte. La spiegazione dice anche quando succede. */
const WHEN = { play: 'Quando entra in campo', turn: 'All\'inizio di ogni tuo turno', death: 'Quando muore' };
const WHEN_ICON = { play: '✨', turn: '🔄', death: '⚰️' };
function effectName(e, fac) {
  const pm = (a, h) => `+${a || 0}/+${h || 0}`;
  switch (e.t) {
    case 'heal':
      if (e.to === 'hero') return e.n >= 99 ? 'Cura eroe totale' : `Cura eroe ${e.n}`;
      if (e.to === 'adjacent') return `Cura vicini ${e.n}`;
      if (e.to === 'allFriendlyUnits') return `Cura alleati ${e.n}`;
      return `Cura ${e.n}`;
    case 'dmg':
      return ({ randomEnemyUnit: 'Dardo', allEnemyUnits: 'Onda', enemyHero: 'Colpo all\'eroe', enemyFrontRow: 'Soffio', nearEnemies: 'Esplosione', frontInRow: 'Assalto' }[e.to] || 'Danno') + ' ' + e.n;
    case 'summon': return `Evoca ${CARD_MAP[e.id].name}`;
    case 'buff':
      if (e.to === 'kin') return `Incita ${FACTIONS[fac].name} ${pm(e.atk, e.hp)}`;
      if (e.to === 'adjacent') return `Crescita ${pm(e.atk, e.hp)}`;
      if (e.to === 'otherFriendly') return `Ispirazione ${pm(e.atk, e.hp)}`;
      return `Potenzia ${pm(e.atk, e.hp)}`;
    case 'shield': return e.to === 'adjacent' ? 'Scudo ai vicini' : 'Scudo agli alleati';
    case 'grant': return `Dona ${KEYWORDS[e.kw].name}${e.n ? ' ' + e.n : ''}`;
    case 'freeze': return e.to === 'frontInRow' ? 'Gelo davanti' : 'Gelo';
    case 'destroy': return 'Distruzione';
    case 'draw': return `Pesca ${e.n}`;
    case 'hurry': return `Fretta ${e.n}`;
    case 'maxhp': return `Vigore ${e.n}`;
  }
  return 'Effetto';
}
function effectLabels(s, fac) {
  const out = [];
  ['play', 'turn', 'death'].forEach(w => (s[w] || []).forEach(e => out.push({
    label: effectName(e, fac), icon: WHEN_ICON[w], when: w,
    desc: `${WHEN[w]}: ${joinPhrases([e], fac, true)}`,
  })));
  return out;
}

function abilityLabels(kw, ab, range) {
  const out = [];
  (kw || []).forEach(k => out.push({ k, label: k === 'distanza' ? ({ 3: 'Arco corto', 5: 'Assedio' }[range] || 'Arco') : k === 'magia' ? `Magia ${range}` : KEYWORDS[k].name }));
  Object.keys(ab || {}).forEach(k => out.push({ k, label: `${KEYWORDS[k].name} ${ab[k]}`, n: ab[k] }));
  return out;
}
function abilityDesc(k, n) { return KEYWORDS[k].desc.replace(/N/g, n != null ? n : 'N'); }
