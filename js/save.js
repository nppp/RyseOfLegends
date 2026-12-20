'use strict';
/* ==========================================================
   RYSE OF LEGENDS — salvataggi, inventario, mazzo, economia,
   campagna e allenamento
   ========================================================== */

const DECK_MIN = 10, DECK_CAP = 20;
/* il mazzo cresce con la campagna: 10 carte all'inizio, +1 per ogni sfida superata, fino a 20 (cioè alla fine della prima mappa) */
const FOE_MIN = 18, FOE_MAX = 20;
const MAX_COPIES = 3;   // copie della stessa carta in un mazzo, contando tutti i livelli   // mazzi degli sfidanti di arena, torre, spedizioni e allenamento
function deckMaxFor(save) { const cleared = Object.values(save.campaign || {}).reduce((a, b) => a + b, 0); return Math.min(DECK_CAP, DECK_MIN + cleared); }

/* ---------------- CAMPAGNA ---------------- */
/* coordinate x,y in percentuale sulla mappa 1000×640 */
const MAPS = [
  {
    id: 'm0', name: 'Le Terre di Brumafonda', subtitle: 'Mappa I', rows: 2,
    story: 'Le nebbie di Brumafonda nascondono predoni, morti inquieti e draghi. In fondo alla valle, nella Fortezza di Ossa, ti aspetta Lord Mor\'ghul.',
    stages: [
      { name: 'Il Sentiero dei Rovi',  enemy: 'Predoni Goblin',      hero: 'goblin',   level: 1, factions: ['goblin'],             size: 10, maxR: 'common', lv: [1, 0, 0], reward: { id: 'hu_cavaliere', lvl: 1 }, x: 118, y: 515, icon: '🌾' },
      { name: 'Il Ponte Spezzato',     enemy: 'Banditi del Guado',   hero: 'umani',    level: 1, factions: ['umani'],              size: 11, maxR: 'common', lv: [1, 0, 0], reward: { id: 'go_lupo', lvl: 1 }, x: 280, y: 461, icon: '🌉' },
      { name: 'Il Cimitero Antico',    enemy: 'Il Becchino',         hero: 'nonmorti', level: 2, factions: ['nonmorti'],           size: 12, maxR: 'normal', lv: [1, 0, 0], reward: { id: 'un_negromante', lvl: 1 }, x: 150, y: 307, icon: '🪦' },
      { name: 'Il Bosco Sussurrante',  enemy: 'Druida Selvaggia',    hero: 'elfi',     level: 2, factions: ['elfi'],               size: 13, maxR: 'normal', lv: [.85, .15, 0], reward: { id: 'el_cervo', lvl: 1 }, x: 290, y: 200, icon: '🌲' },
      { name: 'Le Rovine del Tempio',  enemy: 'Inquisitrice Caduta', hero: 'angeli',   level: 3, factions: ['angeli'],             size: 14, maxR: 'normal', lv: [.8, .2, 0], reward: { id: 'an_guardiano', lvl: 1 }, x: 425, y: 332, icon: '🏛️' },
      { name: 'La Palude Nera',        enemy: 'Strega della Palude', hero: 'nonmorti', level: 3, factions: ['nonmorti', 'goblin'], size: 15, maxR: 'rare',   lv: [.75, .25, 0], reward: { id: 'un_cavaliere', lvl: 1 }, x: 600, y: 431, icon: '🐸' },
      { name: 'Il Passo dei Venti',    enemy: 'Domatore di Viverne', hero: 'draghi',   level: 4, factions: ['draghi'],             size: 16, maxR: 'rare',   lv: [.7, .3, 0], reward: { id: 'dr_viverna', lvl: 2 }, x: 800, y: 454, icon: '🏔️' },
      { name: 'La Torre dell\'Eremita',enemy: 'Arcimago Teodor',     hero: 'elfi',     level: 5, factions: ['elfi', 'angeli'],     size: 17, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'el_aquila', lvl: 1 }, x: 810, y: 277, icon: '🗼' },
      { name: 'La Caverna Fumante',    enemy: 'Madre delle Viverne', hero: 'draghi',   level: 5, factions: ['draghi', 'goblin'],   size: 18, maxR: 'rare',   lv: [.5, .4, .1], reward: { id: 'dr_rosso', lvl: 1 }, x: 640, y: 189, icon: '🌋' },
      { name: 'La Fortezza di Ossa',   enemy: 'Lord Mor\'ghul',      hero: 'nonmorti', level: 6, factions: ['nonmorti'],           size: 20, maxR: 'unique', lv: [.35, .5, .15], reward: { id: 'un_conte', lvl: 1 }, x: 825, y: 115, icon: '🏰', boss: true, hpBonus: 6 },
    ],
  },
  {
    id: 'm1', name: 'Le Isole Cineree', subtitle: 'Mappa II', rows: 3,
    story: 'Un arcipelago di cenere e lava, dove i goblin forgiano armi per i draghi. Sul vulcano più alto, nella Fortezza Nera, regna Ignivar il Tiranno. Qui si combatte su 3 righe.',
    stages: [
      { name: 'L\'Approdo di Cenere',   enemy: 'Contrabbandieri',      hero: 'goblin',   level: 2, factions: ['goblin'],             size: 14, maxR: 'normal', lv: [.8, .2, 0], reward: { id: 'dr_drake', lvl: 1 }, x: 90, y: 538, icon: '⚓' },
      { name: 'Il Ponte di Corda',      enemy: 'Coboldi del Ponte',    hero: 'draghi',   level: 2, factions: ['draghi'],             size: 14, maxR: 'normal', lv: [.8, .2, 0], reward: { id: 'sp_gelo', lvl: 1 }, x: 260, y: 442, icon: '🌉' },
      { name: 'La Foresta Bruciata',    enemy: 'Spiriti delle Ceneri', hero: 'nonmorti', level: 3, factions: ['nonmorti'],           size: 15, maxR: 'normal', lv: [.7, .3, 0], reward: { id: 'go_orco', lvl: 1 }, x: 140, y: 256, icon: '🔥' },
      { name: 'Il Cratere Fumante',     enemy: 'Sciamani del Fuoco',   hero: 'goblin',   level: 3, factions: ['goblin', 'draghi'],   size: 15, maxR: 'rare',   lv: [.7, .3, 0], reward: { id: 'dr_viverna', lvl: 1 }, x: 300, y: 186, icon: '🌋' },
      { name: 'Il Villaggio dei Fabbri',enemy: 'Mastro Forgiaferro',   hero: 'umani',    level: 3, factions: ['umani', 'goblin'],    size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'sp_cacciatore', lvl: 1 }, x: 420, y: 346, icon: '⚒️' },
      { name: 'Il Fiume di Lava',       enemy: 'Salamandre Giganti',   hero: 'draghi',   level: 4, factions: ['draghi'],             size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'dr_guardiano', lvl: 2 }, x: 510, y: 416, icon: '🌊' },
      { name: 'La Grotta di Ossidiana', enemy: 'Il Re dei Troll',      hero: 'goblin',   level: 4, factions: ['goblin', 'nonmorti'], size: 17, maxR: 'rare',   lv: [.55, .35, .1], reward: { id: 'go_troll', lvl: 1 }, x: 700, y: 454, icon: '💎' },
      { name: 'L\'Isola dei Draghi',    enemy: 'La Nidiata Rossa',     hero: 'draghi',   level: 4, factions: ['draghi'],             size: 18, maxR: 'rare',   lv: [.5, .4, .1], reward: { id: 'dr_fenice', lvl: 1 }, x: 850, y: 346, icon: '🥚' },
      { name: 'Il Picco del Fuoco',     enemy: 'Il Guardiano del Picco', hero: 'draghi', level: 5, factions: ['draghi', 'goblin'],   size: 19, maxR: 'unique', lv: [.45, .4, .15], reward: { id: 'sp_palla', lvl: 1 }, x: 640, y: 147, icon: '🔥' },
      { name: 'La Fortezza Nera',       enemy: 'Ignivar il Tiranno',   hero: 'draghi',   level: 6, factions: ['draghi'],             size: 20, maxR: 'unique', lv: [.35, .45, .2], reward: { id: 'dr_antico', lvl: 1 }, x: 830, y: 109, icon: '🏰', boss: true, hpBonus: 8 },
    ],
  },
  {
    id: 'm2', name: 'Il Deserto di Vetro', subtitle: 'Mappa III', rows: 3,
    story: 'Dune dorate e foreste di cristallo, sotto un sole che non perdona. Nel Palazzo di Vetro, sul pianoro più alto, la Regina di Vetro comanda un esercito di luce.',
    stages: [
      { name: 'La Carovana Perduta',    enemy: 'Predoni delle Dune',   hero: 'goblin',   level: 3, factions: ['goblin', 'umani'],    size: 15, maxR: 'normal', lv: [.7, .3, 0], reward: { id: 'an_valchiria', lvl: 1 }, x: 100, y: 544, icon: '🐪' },
      { name: 'L\'Oasi delle Palme',     enemy: 'Le Guardie dell\'Oasi', hero: 'elfi',    level: 3, factions: ['elfi'],               size: 15, maxR: 'rare',   lv: [.7, .3, 0], reward: { id: 'sp_scudi', lvl: 1 }, x: 160, y: 384, icon: '🌴' },
      { name: 'Le Dune Cantanti',       enemy: 'Gli Spiriti del Vento', hero: 'angeli',  level: 4, factions: ['angeli'],             size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'el_pantera', lvl: 1 }, x: 200, y: 205, icon: '🏜️' },
      { name: 'Le Rovine Sepolte',      enemy: 'Il Faraone Senza Nome', hero: 'nonmorti', level: 4, factions: ['nonmorti'],          size: 16, maxR: 'rare',   lv: [.6, .35, .05], reward: { id: 'an_inquisitore', lvl: 1 }, x: 380, y: 294, icon: '🏛️' },
      { name: 'Il Canyon Rosso',        enemy: 'I Razziatori del Canyon', hero: 'goblin', level: 5, factions: ['goblin', 'draghi'],  size: 17, maxR: 'rare',   lv: [.55, .35, .1], reward: { id: 'hu_paladino', lvl: 1 }, x: 500, y: 371, icon: '🪨' },
      { name: 'Il Lago di Sale',        enemy: 'I Cavalieri Bianchi',  hero: 'umani',    level: 5, factions: ['umani', 'angeli'],    size: 17, maxR: 'rare',   lv: [.55, .35, .1], reward: { id: 'el_ent', lvl: 1 }, x: 610, y: 301, icon: '🧂' },
      { name: 'Il Tempio del Sole',     enemy: 'Il Sommo Sacerdote',   hero: 'angeli',   level: 5, factions: ['angeli'],             size: 18, maxR: 'unique', lv: [.5, .4, .1], reward: { id: 'an_arcangelo', lvl: 1 }, x: 770, y: 486, icon: '☀️' },
      { name: 'La Foresta di Cristallo',enemy: 'La Custode dei Cristalli', hero: 'elfi', level: 6, factions: ['elfi', 'angeli'],     size: 19, maxR: 'unique', lv: [.45, .4, .15], reward: { id: 'sp_pioggia', lvl: 1 }, x: 880, y: 333, icon: '💠' },
      { name: 'La Tempesta di Sabbia',  enemy: 'Il Signore delle Tempeste', hero: 'draghi', level: 6, factions: ['draghi', 'angeli'], size: 20, maxR: 'unique', lv: [.4, .45, .15], reward: { id: 'an_leone', lvl: 2 }, x: 590, y: 154, icon: '🌪️' },
      { name: 'Il Palazzo di Vetro',    enemy: 'La Regina di Vetro',   hero: 'angeli',   level: 7, factions: ['angeli', 'elfi'],     size: 22, maxR: 'unique', lv: [.3, .45, .25], reward: { id: 'an_serafino', lvl: 1 }, x: 870, y: 115, icon: '🏰', boss: true, hpBonus: 10 },
    ],
  },
];
/* ---- MAPPE IV-X: luoghi, avversari e posizioni sulla mappa dipinta (griglia 1000×640) ----
   colonne: nome, avversario, eroe, fazioni, icona, x, y. Difficoltà e ricompense si calcolano sotto. */
const NEW_MAPS = [
  { id: 'm3', name: 'Le Cime Gelate', subtitle: 'Mappa IV',
    story: 'Ponti di corda, monasteri nel vento e laghi ghiacciati. In cima alla montagna, nel Castello delle Fiamme Azzurre, Re Frostmar aspetta chi osa salire.',
    stops: [
      ['La Torre di Guardia',     'Le Sentinelle del Passo', 'umani',    ['umani'],             '🗼', 120, 540],
      ['Il Villaggio dei Pastori','I Briganti delle Capre',  'goblin',   ['goblin', 'umani'],   '🐐', 165, 455],
      ['Il Ponte di Corda',       'I Lupi Bianchi',          'elfi',     ['elfi'],              '🌉', 250, 385],
      ['La Caverna dei Cristalli','Il Drago di Brina',       'draghi',   ['draghi'],            '💎', 340, 335],
      ['Il Monastero del Vento',  'I Monaci Guerrieri',      'umani',    ['umani', 'angeli'],   '🏯', 490, 290],
      ['Il Lago Ghiacciato',      'Gli Spettri del Lago',    'nonmorti', ['nonmorti'],          '🧊', 545, 430],
      ['L\'Arco di Pietra',       'I Giganti di Ghiaccio',   'goblin',   ['goblin', 'draghi'],  '🌁', 650, 400],
      ['Il Santuario d\'Oro',     'La Sacerdotessa del Gelo','angeli',   ['angeli'],            '⛩️', 780, 360],
      ['Il Passo delle Valanghe', 'La Guardia Reale',        'umani',    ['umani', 'draghi'],   '🏔️', 720, 255],
      ['Il Castello delle Fiamme Azzurre', 'Re Frostmar',    'umani',    ['umani', 'draghi'],   '🏰', 770, 165],
    ] },
  { id: 'm4', name: 'La Giungla Perduta', subtitle: 'Mappa V',
    story: 'Fiumi, cascate e rovine inghiottite dalla foresta. Nella grande piramide, tra fuochi verdi, la Regina Serpente custodisce un antico potere.',
    stops: [
      ['L\'Approdo delle Canoe',   'I Pescatori del Fiume',   'elfi',     ['elfi'],              '🛶', 190, 570],
      ['Il Campo dei Cacciatori',  'I Cacciatori di Teste',   'goblin',   ['goblin'],            '⛺', 165, 490],
      ['Il Recinto dei Totem',     'Lo Sciamano dei Totem',   'goblin',   ['goblin', 'elfi'],    '🗿', 110, 370],
      ['Le Case sugli Alberi',     'Il Popolo delle Fronde',  'elfi',     ['elfi'],              '🌳', 245, 250],
      ['Le Rovine degli Archi',    'I Guardiani di Pietra',   'angeli',   ['angeli', 'elfi'],    '🏛️', 440, 150],
      ['Il Ponte dei Leoni',       'Le Pantere Nere',         'elfi',     ['elfi', 'draghi'],    '🌉', 510, 315],
      ['Il Tempio Sommerso',       'Gli Annegati',            'nonmorti', ['nonmorti'],          '🌊', 560, 485],
      ['Il Cenote di Giada',       'Lo Spirito del Cenote',   'draghi',   ['draghi', 'elfi'],    '💚', 810, 500],
      ['La Porta del Serpente',    'I Custodi della Porta',   'draghi',   ['draghi', 'goblin'],  '🐍', 900, 310],
      ['La Piramide di Smeraldo',  'La Regina Serpente',      'elfi',     ['elfi', 'draghi'],    '🔺', 850, 115],
    ] },
  { id: 'm5', name: 'Il Regno Sommerso', subtitle: 'Mappa VI',
    story: 'Spiagge, coralli e moli in rovina sul mare turchese. Oltre il vortice, nel Tempio degli Abissi, si risveglia il Leviatano.',
    stops: [
      ['Il Villaggio dei Pescatori','I Pirati della Baia',    'umani',    ['umani', 'goblin'],   '🛖', 90, 540],
      ['Il Relitto',               'L\'Equipaggio Fantasma',  'nonmorti', ['nonmorti'],          '🏴‍☠️', 270, 530],
      ['La Grotta delle Conchiglie','Il Granchio Gigante',    'goblin',   ['goblin'],            '🐚', 85, 365],
      ['Il Pontile',               'I Contrabbandieri',       'umani',    ['umani'],             '⚓', 250, 335],
      ['L\'Isola del Tempietto',   'Le Sirene',               'elfi',     ['elfi', 'angeli'],    '🧜', 340, 180],
      ['Il Molo Sommerso',         'Le Guardie del Mare',     'angeli',   ['angeli'],            '🏛️', 455, 335],
      ['La Laguna dei Coralli',    'Le Meduse Giganti',       'draghi',   ['draghi', 'elfi'],    '🪸', 590, 440],
      ['L\'Arco degli Scogli',     'Il Capitano Annegato',    'nonmorti', ['nonmorti', 'umani'], '🪨', 745, 490],
      ['Il Faro',                  'Il Guardiano del Faro',   'angeli',   ['angeli', 'umani'],   '🗼', 850, 330],
      ['Il Tempio degli Abissi',   'Il Leviatano',            'draghi',   ['draghi', 'nonmorti'],'🌀', 820, 115],
    ] },
  { id: 'm6', name: 'Le Lande d\'Ottone', subtitle: 'Mappa VII',
    story: 'Canyon rossi, miniere fumanti e macchine a vapore. Nella Fabbrica Fortezza il Barone degli Ingranaggi costruisce un esercito di metallo.',
    stops: [
      ['Le Baracche',              'I Rottamai',              'goblin',   ['goblin'],            '🏚️', 80, 520],
      ['Il Deposito',              'I Ladri di Rame',         'goblin',   ['goblin', 'umani'],   '🔧', 310, 525],
      ['Il Ponte degli Ingranaggi','I Meccanici',             'umani',    ['umani'],             '⚙️', 190, 375],
      ['La Miniera',               'I Minatori Ribelli',      'goblin',   ['goblin'],            '⛏️', 275, 215],
      ['Il Villaggio del Vapore',  'La Milizia del Vapore',   'umani',    ['umani', 'goblin'],   '🏘️', 420, 320],
      ['La Cava delle Gru',        'Il Capocantiere',         'goblin',   ['goblin', 'draghi'],  '🏗️', 560, 420],
      ['L\'Arco di Ferro',         'I Cavalieri d\'Ottone',   'umani',    ['umani'],             '🌉', 720, 500],
      ['La Fonderia',              'Il Drago di Ferro',       'draghi',   ['draghi', 'goblin'],  '🔥', 860, 390],
      ['Le Caldaie',               'Le Macchine da Guerra',   'goblin',   ['goblin', 'umani'],   '💨', 750, 265],
      ['La Fabbrica Fortezza',     'Il Barone degli Ingranaggi', 'goblin',['goblin', 'umani'],   '🏭', 830, 130],
    ] },
  { id: 'm7', name: 'Il Bosco di Cristallo', subtitle: 'Mappa VIII',
    story: 'Un bosco viola dove i cristalli brillano nella notte e gli spiriti vagano tra le rune. Nel Castello di Ametista regna l\'Arcimaga di Cristallo.',
    stops: [
      ['Il Bivacco',               'I Viandanti Smarriti',    'umani',    ['umani', 'elfi'],     '🏕️', 110, 510],
      ['Il Ponte di Pietra',       'I Folletti dei Cristalli','goblin',   ['goblin', 'elfi'],    '🌉', 290, 515],
      ['L\'Albero delle Lanterne', 'Le Driadi',               'elfi',     ['elfi'],              '🏮', 160, 320],
      ['Il Cerchio di Pietre',     'I Druidi della Luna',     'elfi',     ['elfi', 'angeli'],    '🌕', 340, 215],
      ['Il Guado delle Ninfee',    'Gli Spiriti del Fiume',   'nonmorti', ['nonmorti', 'elfi'],  '🪷', 500, 370],
      ['Le Pietre delle Rune',     'Il Custode delle Rune',   'angeli',   ['angeli'],            '🔮', 545, 480],
      ['L\'Arco Fiorito',          'Le Fate Oscure',          'nonmorti', ['nonmorti', 'elfi'],  '🌸', 710, 520],
      ['L\'Osservatorio',          'L\'Astrologo',            'angeli',   ['angeli', 'elfi'],    '🔭', 860, 330],
      ['La Cascata Viola',         'Il Drago d\'Ametista',    'draghi',   ['draghi', 'elfi'],    '💜', 640, 200],
      ['Il Castello di Ametista',  'L\'Arcimaga di Cristallo','elfi',     ['elfi', 'angeli'],    '🏰', 830, 140],
    ] },
  { id: 'm8', name: 'Le Terre dei Morti', subtitle: 'Mappa IX',
    story: 'Cimiteri, paludi e forche sotto un cielo senza luna. Nel castello dai fuochi verdi il Re dei Morti chiama a raccolta le sue legioni.',
    stops: [
      ['La Capanna del Becchino',  'Il Becchino Pazzo',       'nonmorti', ['nonmorti'],          '🛖', 100, 510],
      ['Il Ponte dei Salici',      'I Ghoul del Fiume',       'nonmorti', ['nonmorti', 'goblin'],'🌉', 290, 520],
      ['Il Recinto delle Tombe',   'Gli Scheletri Guardiani', 'nonmorti', ['nonmorti'],          '🪦', 110, 270],
      ['Il Mausoleo',              'Il Conte Senza Pace',     'nonmorti', ['nonmorti', 'umani'], '⚱️', 300, 150],
      ['La Palude dei Fuochi',     'Le Streghe della Palude', 'goblin',   ['goblin', 'nonmorti'],'🕯️', 450, 330],
      ['Il Pozzo Verde',           'Lo Spirito del Pozzo',    'nonmorti', ['nonmorti'],          '🟢', 545, 425],
      ['Il Cancello dei Gargoyle', 'I Gargoyle',              'draghi',   ['draghi', 'nonmorti'],'🗿', 700, 510],
      ['La Torre della Strega',    'La Strega Nera',          'nonmorti', ['nonmorti', 'elfi'],  '🧙', 870, 370],
      ['La Collina delle Forche',  'Il Boia',                 'umani',    ['umani', 'nonmorti'], '⛓️', 640, 215],
      ['Il Castello dei Fuochi Verdi', 'Il Re dei Morti',     'nonmorti', ['nonmorti', 'draghi'],'🏰', 840, 140],
    ] },
  { id: 'm9', name: 'Il Regno dei Cieli', subtitle: 'Mappa X',
    story: 'Isole sospese tra le nuvole, fontane di luce e ponti dorati. In cima, nella Cattedrale del Sole, il Signore dei Miti attende l\'ultima sfida.',
    stops: [
      ['Il Portale delle Nuvole',  'I Guardiani del Portale', 'angeli',   ['angeli'],            '🌀', 140, 555],
      ['Il Ponte Dorato',          'I Cavalieri del Cielo',   'umani',    ['umani', 'angeli'],   '🌉', 240, 480],
      ['Il Tempietto',             'Le Vestali',              'angeli',   ['angeli', 'elfi'],    '🏛️', 165, 320],
      ['La Meridiana',             'Il Signore del Tempo',    'angeli',   ['angeli'],            '☀️', 340, 260],
      ['La Fontana della Luce',    'Gli Spiriti della Fonte', 'elfi',     ['elfi', 'angeli'],    '⛲', 475, 345],
      ['Il Giardino Sospeso',      'Il Giardiniere Celeste',  'elfi',     ['elfi', 'angeli'],    '🌼', 485, 500],
      ['L\'Arco dei Venti',        'I Draghi d\'Oro',         'draghi',   ['draghi', 'angeli'],  '🌬️', 705, 420],
      ['Il Faro Alato',            'L\'Arcangelo Custode',    'angeli',   ['angeli', 'umani'],   '🕊️', 855, 330],
      ['La Scalinata Celeste',     'Il Coro dei Serafini',    'angeli',   ['angeli', 'draghi'],  '🪜', 720, 240],
      ['La Cattedrale del Sole',   'Il Signore dei Miti',     'angeli',   ['angeli', 'draghi', 'umani'], '⛪', 810, 140],
    ] },
];

/* ---- difficoltà: una curva sola per le mappe II-X, a metà strada tra la prima mappa e le vecchie mappe II-III ----
   livello dell'eroe nemico: parte da quello che di solito hai quando arrivi alla mappa, sale di 1 ogni 3 sfide, boss +3.
   carte nemiche: poche ★★ all'inizio, più ★★ e ★★★ verso la fine del percorso. */
function stageDifficulty(m, i) {
  const boss = i === 9;
  const base = [1, 5, 9, 12, 16, 19, 23, 26, 28, 29][m];   // più o meno il livello che hai quando arrivi alla mappa
  const level = Math.min(HERO_MAX_LEVEL, boss ? base + 4 : base + Math.floor(i / 3));
  const size = Math.min(DECK_CAP, (m >= 3 ? 18 : 14 + m) + Math.floor(i / 3) + (boss ? 2 : 0));
  const t = Math.min(1, (m - 1) / 9 + i / 90);
  const l3 = +(0.06 + 0.25 * t + (boss ? 0.07 : 0)).toFixed(2), l2 = +(0.3 + 0.25 * t + (boss ? 0.08 : 0)).toFixed(2);
  const maxR = boss || i >= 6 || (m >= 3 && i >= 3) ? 'unique' : 'rare';
  return { level, size, maxR, lv: [+(1 - l2 - l3).toFixed(2), l2, l3], hpBonus: boss ? 4 + m : 0 };
}
/* righe del campo: nella prima mappa le prime 5 sfide si giocano su 2 righe, poi si passa a 3; tutto il resto del gioco usa 3 righe */
MAPS[0].rows = 3;
const OLD_TO_NEW_LEVEL = [0, 1, 3, 4, 6, 7, 9, 11, 12, 14, 16];   // stessa forza di prima nella nuova scala a 30 livelli
MAPS[0].stages.forEach((st, i) => {
  st.level = (OLD_TO_NEW_LEVEL[st.level] || st.level) + (i >= 3 ? 1 : 0);
  // un po' più difficile: dalla terza sfida i nemici portano più carte ★★ (e qualche ★★★ verso la fine)
  if (i >= 2) { const up = Math.min(.15, .05 * (i - 1)); st.lv = [+(st.lv[0] - up).toFixed(2), +(st.lv[1] + up * .75).toFixed(2), +(st.lv[2] + up * .25).toFixed(2)]; }
});
MAPS[0].stages.forEach((st, i) => { if (i < 5) st.rows = 2; });
function fieldRows(save) { return ((save && save.campaign && save.campaign.m0) || 0) >= 5 ? 3 : 2; }
MAPS.slice(1).forEach((map, k) => map.stages.forEach((st, i) => Object.assign(st, stageDifficulty(k + 1, i))));

/* ricompense delle nuove mappe: carte delle fazioni della mappa, più rare e di livello più alto andando avanti */
function rewardFor(m, i, factions) {
  const rar = i === 9 ? 'unique' : i === 8 ? 'spell' : i >= 5 ? 'rare' : 'normal';
  const pool = rar === 'spell' ? COLLECTIBLE.filter(c => c.type === 'spell' && c.rarity !== 'common')
    : COLLECTIBLE.filter(c => c.rarity === rar && factions.indexOf(c.faction) !== -1);
  const c = pool[(m * 7 + i * 3) % pool.length];
  const lvl = Math.min(3, 1 + (m >= 5 ? 1 : 0) + (m >= 8 && i >= 5 ? 1 : 0));
  return { id: c.id, lvl };
}
NEW_MAPS.forEach((nm, k) => {
  const m = k + 3;
  MAPS.push({ id: nm.id, name: nm.name, subtitle: nm.subtitle, rows: 3, story: nm.story,
    stages: nm.stops.map(([name, enemy, hero, factions, icon, x, y], i) => Object.assign(
      { name, enemy, hero, factions, icon, x, y, reward: rewardFor(m, i, factions) }, i === 9 ? { boss: true } : {}, stageDifficulty(m, i))) });
});
const FUTURE_MAPS = [];

function stageRewardCoins(i, first, m) { const base = Math.round((i === 9 ? 300 : 50 + 12 * i) * (1 + 0.4 * (m || 0))); return first ? base : Math.round(base * 0.3); }
function stageRewardXp(i, first, m) { const base = Math.round((i === 9 ? 200 : 40 + 8 * i) * (1 + 0.5 * (m || 0))); return first ? base : 20 + 10 * (m || 0); }

/* ---------------- ALLENAMENTO ---------------- */
const TRAINING = [
  { id: 'recluta',  name: 'Duello da Recluta',  icon: '🪵', diff: 'easy',   coins: 15, xp: 30, lvOff: -2, sizeOff: -2, maxR: 'normal', lv: [1, 0, 0],      desc: 'Avversari deboli, per provare il mazzo.' },
  { id: 'veterano', name: 'Duello da Veterano', icon: '⚔️', diff: 'normal', coins: 25, xp: 45, lvOff: 0,  sizeOff: 0, maxR: 'rare',   lv: [.75, .25, 0],  desc: 'Avversari del tuo livello.' },
  { id: 'campione', name: 'Duello da Campione', icon: '🏆', diff: 'hard',   coins: 40, xp: 70, lvOff: 2,  sizeOff: 2, maxR: 'unique', lv: [.5, .4, .1],   desc: 'Avversari forti e furbi. Grande esperienza.' },
];
const TRAINING_BONUS_EVERY = 5;

/* ---------------- NEGOZIO ---------------- */
/* le carte normali si comprano una per una: le bustine restano solo per le creature speciali */
const PACKS = [
  { id: 'speciale',    name: 'Scrigno Speciale',        icon: '🌙', price: 900, n: 2, special: true, desc: '2 creature speciali, con la cornice nero-oro.' },
];

const Save = (() => {
  const KEY = 'ryse_of_legends_save_v2';
  let mem = null;

  function blank() {
    return { v: 3, hero: null, xp: 0, heroXp: {}, coins: 150, inv: {}, deck: [], campaign: { m0: 0 }, training: { wins: 0, played: 0 }, stats: { wins: 0, losses: 0 }, seenRules: false };
  }
  function load() {
    if (mem) return mem;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        mem = Object.assign(blank(), d, { v: d.v || 2 });
        // prima l'esperienza era unica: ora va all'eroe con cui si giocava
        if (!d.heroXp) { mem.heroXp = {}; if (d.hero) mem.heroXp[d.hero] = d.xp || 0; }
      }
    } catch (e) { /* */ }
    if (!mem) mem = blank();
    if (mem.v !== 3) migrate();
    if (mem.hero && !mem.gotSpells) {   // regalo: i primi due incantesimi per chi aveva già una partita
      mem.gotSpells = true; addCard('sp_freccia', 1); addCard('sp_pozione', 1); persist();
    }
    // al massimo 3 copie per carta: si tengono le più forti
    if (mem.deck && mem.deck.length) {
      const per = {}, before = mem.deck.length;
      mem.deck = mem.deck.map((x, i) => ({ x, i })).sort((a, b) => b.x.lvl - a.x.lvl).filter(o => (per[o.x.id] = (per[o.x.id] || 0) + 1) <= MAX_COPIES).sort((a, b) => a.i - b.i).map(o => o.x);
      if (mem.deck.length !== before) persist();
    }
    // il mazzo massimo è sceso a 20: si tolgono le carte più deboli in eccesso
    if (mem.deck && mem.deck.length > deckMaxFor(mem)) {
      const mx = deckMaxFor(mem);
      mem.deck = mem.deck.map((x, i) => ({ x, i, p: cardPower(x.id, x.lvl) })).sort((a, b) => b.p - a.p).slice(0, mx).sort((a, b) => a.i - b.i).map(o => o.x);
      persist();
    }
    return mem;
  }
  /* versione 3: nuove 60 creature. Si tengono eroe, livello, monete e progressi;
     la collezione riparte dal mazzo iniziale della razza e le carte vecchie diventano monete */
  function migrate() {
    const old = mem;
    let refund = 0;
    Object.keys(old.inv || {}).forEach(k => { const { id, lvl } = parse(k); if (!getCard(id)) refund += 6 * [0, 1, 3, 9][lvl || 1] * old.inv[k]; });
    old.inv = {}; old.deck = []; old.v = 3;
    if (old.hero) {
      mem = old;
      starterCollection(old.hero);
      old.coins += Math.min(1500, refund) + 200;
      old.deck = autoDeck();
      old.migrated = true;
    }
    persist();
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* */ } }
  function reset() { mem = blank(); persist(); }

  const key = (id, lvl) => id + '@' + lvl;
  const parse = k => { const [id, l] = k.split('@'); return { id, lvl: +l }; };

  /* ---- livello eroe ---- */
  /* ogni eroe ha la sua esperienza: sale di livello solo l'eroe con cui giochi */
  function heroXp(fac) { const s = load(); return (s.heroXp && s.heroXp[fac || s.hero]) || 0; }
  function heroLevel(fac) { return levelInfo(heroXp(fac)).level; }
  function levelInfo(xp) {
    if (xp == null) xp = heroXp();
    let level = 1, rest = xp;
    while (level < HERO_MAX_LEVEL && rest >= xpForLevel(level)) { rest -= xpForLevel(level); level++; }
    return { level, into: rest, need: level < HERO_MAX_LEVEL ? xpForLevel(level) : 0, max: level >= HERO_MAX_LEVEL };
  }

  /* ---- inventario ---- */
  function owned(id, lvl) { return load().inv[key(id, lvl)] || 0; }
  function inDeck(id, lvl) { return load().deck.filter(x => x.id === id && x.lvl === lvl).length; }
  function available(id, lvl) { return owned(id, lvl) - inDeck(id, lvl); }
  function totalOwned(id) { return owned(id, 1) + owned(id, 2) + owned(id, 3); }
  function addCard(id, lvl, n) { const s = load(), k = key(id, lvl); s.inv[k] = (s.inv[k] || 0) + (n || 1); }
  function removeCard(id, lvl, n) { const s = load(), k = key(id, lvl); s.inv[k] = Math.max(0, (s.inv[k] || 0) - (n || 1)); if (!s.inv[k]) delete s.inv[k]; }
  function inventoryList() {
    return Object.keys(load().inv).map(k => Object.assign(parse(k), { n: load().inv[k] })).filter(x => x.n > 0 && getCard(x.id));
  }
  function distinctOwned() { return COLLECTIBLE.filter(c => totalOwned(c.id) > 0).length; }

  /* ---- mazzo ---- */
  function cardPower(id, lvl) {
    const c = getCard(id), s = cardStats(id, lvl);
    if (c.type === 'spell') return 1.1 + lvl * 0.4 + RARITY_ORDER.indexOf(c.rarity) * 0.35 + Math.random() * 0.3;
    return (s.atk + s.hp * 0.9 + s.kw.length * 1.2 + (s.play || s.death ? 1.5 : 0)) / (c.cost + 1.2) + lvl * 0.4 + RARITY_ORDER.indexOf(c.rarity) * 0.3 + Math.random() * 0.3;
  }
  /* costruisce un mazzo da un insieme {chiave: copie} */
  function buildDeckFrom(pool, size, preferFaction) {
    const items = [];
    Object.keys(pool).forEach(k => { const p = parse(k); for (let i = 0; i < pool[k]; i++) items.push(p); });
    const scored = items.map(x => ({ x, s: cardPower(x.id, x.lvl) + (preferFaction && getCard(x.id).faction === preferFaction ? 0.6 : 0) }))
      .sort((a, b) => b.s - a.s);
    const curveCap = { 1: 0.2, 2: 0.3, 3: 0.3, 4: 0.25, 5: 0.18, 6: 0.12, 7: 0.1, 8: 0.08, 9: 0.06 };
    const deck = [], uniq = {}, perCost = {};
    for (const { x } of scored) {
      if (deck.length >= size) break;
      const c = getCard(x.id);
      if ((c.rarity === 'unique' || c.special) && uniq[x.id]) continue;
      if (deck.filter(d => d.id === x.id).length >= MAX_COPIES) continue;
      const cap = Math.max(1, Math.ceil((curveCap[Math.min(9, c.cost)] || 0.1) * size));
      if ((perCost[c.cost] || 0) >= cap) continue;
      deck.push({ id: x.id, lvl: x.lvl }); uniq[x.id] = 1; perCost[c.cost] = (perCost[c.cost] || 0) + 1;
    }
    for (const { x } of scored) {   // riempi se la curva ha lasciato buchi
      if (deck.length >= size) break;
      const c = getCard(x.id);
      if ((c.rarity === 'unique' || c.special) && uniq[x.id]) continue;
      if (deck.filter(d => d.id === x.id).length >= MAX_COPIES) continue;
      const used = deck.filter(d => d.id === x.id && d.lvl === x.lvl).length;
      if (used >= pool[key(x.id, x.lvl)]) continue;
      deck.push({ id: x.id, lvl: x.lvl }); uniq[x.id] = 1;
    }
    return deck.sort((a, b) => getCard(a.id).cost - getCard(b.id).cost);
  }
  function deckMax() { return deckMaxFor(load()); }
  function autoDeck(size) {
    const s = load();
    return buildDeckFrom(Object.assign({}, s.inv), Math.min(size || deckMax(), deckMax(), Object.values(s.inv).reduce((a, b) => a + b, 0)), s.hero);
  }
  function validDeck(deck) {
    const count = {}, uniq = {}, per = {};
    for (const x of deck) {
      const c = getCard(x.id);
      if (!c || !(c.collectible || c.special)) return { ok: false, msg: 'Carta non valida.' };
      const k = key(x.id, x.lvl);
      count[k] = (count[k] || 0) + 1;
      if (count[k] > owned(x.id, x.lvl)) return { ok: false, msg: `Non possiedi abbastanza copie di ${c.name} ${'★'.repeat(x.lvl)}.` };
      if (c.rarity === 'unique' || c.special) { if (uniq[x.id]) return { ok: false, msg: `${c.name} è ${c.special ? 'Speciale' : 'Unica'}: una sola copia per mazzo.` }; uniq[x.id] = 1; }
      per[x.id] = (per[x.id] || 0) + 1;
      if (per[x.id] > MAX_COPIES) return { ok: false, msg: `Al massimo ${MAX_COPIES} copie di ${c.name} nel mazzo (di qualsiasi livello).` };
    }
    const mx = deckMax();
    if (deck.length < DECK_MIN || deck.length > mx) return { ok: false, msg: mx === DECK_MIN ? `Per ora il mazzo deve avere esattamente ${DECK_MIN} carte (ora ${deck.length}). Ogni sfida della campagna superata ne aggiunge una.` : `Il mazzo deve avere da ${DECK_MIN} a ${mx} carte (ora ${deck.length}).` };
    return { ok: true };
  }
  function setDeck(deck) { load().deck = deck.map(x => ({ id: x.id, lvl: x.lvl })); persist(); }
  function getDeck() {
    const s = load();
    if (!validDeck(s.deck).ok) { s.deck = autoDeck(); persist(); }
    return s.deck.slice();
  }

  /* ---- nuova partita ---- */
  function newGame(hero) {
    const s = blank();
    mem = s;
    s.hero = hero;
    starterCollection(hero);
    s.deck = autoDeck();
    persist();
    return s;
  }
  function starterCollection(hero) {
    const commons = COLLECTIBLE.filter(c => c.faction === hero && c.rarity === 'common').sort((a, b) => a.cost - b.cost);
    commons.forEach(c => addCard(c.id, 1, 3));
    const others = COLLECTIBLE.filter(c => c.faction !== hero && c.rarity === 'common');
    for (let i = 0; i < 4; i++) addCard(others[Math.floor(Math.random() * others.length)].id, 1);
    const normals = COLLECTIBLE.filter(c => c.faction === hero && c.rarity === 'normal');
    addCard(normals[Math.floor(Math.random() * normals.length)].id, 1);
    addCard('sp_freccia', 1); addCard('sp_pozione', 1);
    load().gotSpells = true;
  }

  /* ---- barchetta: combina, vendi, compra ---- */
  function canCombine(id, lvl) { return lvl < 3 && owned(id, lvl) >= 3; }
  /* se il mazzo usa più copie di quante ne possiedi, sostituisce con la versione evoluta o le toglie */
  function repairDeck() {
    const s = load(), used = {}, out = [];
    for (const x of s.deck) {
      const k = key(x.id, x.lvl);
      used[k] = (used[k] || 0) + 1;
      if (used[k] <= owned(x.id, x.lvl)) { out.push(x); continue; }
      let placed = false;
      for (let l = 3; l > x.lvl && !placed; l--) {
        const k2 = key(x.id, l), u2 = out.filter(y => y.id === x.id && y.lvl === l).length;
        if (u2 < owned(x.id, l)) { out.push({ id: x.id, lvl: l }); placed = true; }
      }
    }
    s.deck = out;
  }
  function combine(id, lvl) {
    if (!canCombine(id, lvl)) return false;
    removeCard(id, lvl, 3); addCard(id, lvl + 1, 1); repairDeck(); persist(); return true;
  }
  function sellValue(id, lvl) { return Math.round(RARITIES[getCard(id).rarity].sell * LEVEL_VALUE[lvl]); }
  function sell(id, lvl) {
    if (available(id, lvl) < 1) return false;
    removeCard(id, lvl, 1); load().coins += sellValue(id, lvl); persist(); return true;
  }
  /* prezzo di una copia: a ★★ vale 3 copie ★, a ★★★ vale 9 copie ★ (quanto costerebbe comporla al mercato) */
  function cardPrice(id, lvl) { return RARITIES[getCard(id).rarity].price * Math.pow(3, (lvl || 1) - 1); }
  function buyCard(id, lvl) {
    lvl = lvl || 1;
    const s = load(), p = cardPrice(id, lvl);
    if (s.coins < p) return false;
    s.coins -= p; addCard(id, lvl, 1); persist(); return true;
  }
  function rollRarity(min) {
    const opts = RARITY_ORDER.slice(RARITY_ORDER.indexOf(min || 'common'));
    const tot = opts.reduce((a, r) => a + RARITIES[r].weight, 0);
    let x = Math.random() * tot;
    for (const r of opts) { x -= RARITIES[r].weight; if (x <= 0) return r; }
    return opts[opts.length - 1];
  }
  function randomCard(rarity, faction) {
    const pool = COLLECTIBLE.filter(c => c.rarity === rarity && (!faction || c.faction === faction));
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function openPack(packId, faction) {
    const s = load(), P = PACKS.find(p => p.id === packId);
    if (!P || s.coins < P.price) return null;
    s.coins -= P.price;
    const got = [];
    for (let i = 0; i < P.n; i++) {
      const c = P.special ? SPECIALS[Math.floor(Math.random() * SPECIALS.length)]
        : randomCard((P.guarantee && i === 0) ? rollRarity(P.guarantee) : rollRarity(), P.faction ? faction : null);
      got.push({ id: c.id, lvl: 1, isNew: totalOwned(c.id) === 0 });
      addCard(c.id, 1, 1);
    }
    persist();
    return got;
  }

  /* ---- ricompense ---- */
  function addXp(n) {
    const s = load(), before = levelInfo().level;
    s.heroXp = s.heroXp || {};
    s.heroXp[s.hero] = (s.heroXp[s.hero] || 0) + n;
    const after = levelInfo().level;
    return after > before ? after : null;
  }
  function campaignResult(mapIdx, stageIdx, won) {
    const s = load(), m = MAPS[mapIdx], prog = s.campaign[m.id] || 0;
    const first = won && stageIdx === prog;
    const out = { won, coins: 0, xp: 0, card: null, levelUp: null, first };
    if (won) {
      out.coins = stageRewardCoins(stageIdx, first, mapIdx);
      out.xp = stageRewardXp(stageIdx, first, mapIdx);
      if (first) {
        s.campaign[m.id] = prog + 1;
        const r = m.stages[stageIdx].reward;
        addCard(r.id, r.lvl, 1);
        out.card = { id: r.id, lvl: r.lvl, isNew: true };
      }
      s.stats.wins++;
    } else { out.xp = 10; s.stats.losses++; }
    s.coins += out.coins;
    out.levelUp = addXp(out.xp);
    persist();
    return out;
  }
  function trainingResult(tierIdx, won) {
    const s = load(), T = TRAINING[tierIdx];
    const out = { won, coins: 0, xp: 0, card: null, levelUp: null, bonus: false };
    s.training.played++;
    if (won) {
      out.coins = T.coins; out.xp = T.xp;
      s.training.wins++; s.stats.wins++;
      if (s.training.wins % TRAINING_BONUS_EVERY === 0) {
        const c = randomCard(rollRarity('normal'));
        addCard(c.id, 1, 1);
        out.card = { id: c.id, lvl: 1, isNew: totalOwned(c.id) === 1 };
        out.coins += 50; out.bonus = true;
      }
    } else { out.xp = 10; s.stats.losses++; }
    s.coins += out.coins;
    out.levelUp = addXp(out.xp);
    persist();
    return out;
  }

  /* ---- mazzi avversari ---- */
  function enemyDeck(factions, size, maxR, lvDist, seedKey) {
    const lim = RARITY_ORDER.indexOf(maxR);
    const pool = {};
    // con un seme la stessa sfida ha sempre lo stesso mazzo nemico: la difficoltà non cambia a caso tra un tentativo e l'altro
    let sd = 0; String(seedKey || '').split('').forEach(ch => { sd = (sd * 31 + ch.charCodeAt(0)) % 2147483647; });
    const rand = seedKey ? () => { sd = (sd * 16807 + 11) % 2147483647; return sd / 2147483647; } : Math.random;
    const realRandom = Math.random;
    if (seedKey) Math.random = rand;
    try {
    COLLECTIBLE.forEach(c => {
      if (c.special) return;   // le creature speciali sono solo dei giocatori: nessun nemico le usa
      if (factions && factions.indexOf(c.faction) === -1 && !(c.faction === 'neutro' && size >= 12)) return;
      if (RARITY_ORDER.indexOf(c.rarity) > lim) return;
      const r = Math.random();
      const lvl = r < lvDist[0] ? 1 : r < lvDist[0] + lvDist[1] ? 2 : 3;
      pool[key(c.id, lvl)] = c.rarity === 'unique' || c.faction === 'neutro' ? 1 : 2;
    });
    const deck = buildDeckFrom(pool, size, factions ? factions[0] : null);
    // anche i nemici usano qualche incantesimo (1 ogni 7 carte, dalla dodicesima in su)
    const nSp = size >= 12 ? Math.floor(size / 7) : 0;
    const spells = Object.keys(pool).map(parse).filter(x => getCard(x.id).type === 'spell' && !deck.some(d => d.id === x.id));
    for (let k = 0; k < nSp && spells.length; k++) {
      const sp = spells.splice(Math.floor(Math.random() * spells.length), 1)[0];
      let worst = -1, wv = 1e9;
      deck.forEach((d, j) => { if (getCard(d.id).type !== 'spell' && getCard(d.id).rarity !== 'unique') { const v = cardPower(d.id, d.lvl); if (v < wv) { wv = v; worst = j; } } });
      if (worst >= 0) deck[worst] = sp;
    }
    return deck;
    } finally { Math.random = realRandom; }
  }

  return {
    load, persist, reset, levelInfo, heroXp, heroLevel, deckMax, owned, inDeck, available, totalOwned, addCard, inventoryList, distinctOwned,
    autoDeck, validDeck, setDeck, getDeck, newGame, canCombine, combine, repairDeck, sellValue, sell, cardPrice, buyCard, openPack,
    campaignResult, trainingResult, enemyDeck, key, addXp, randomCard, rollRarity,
  };
})();
