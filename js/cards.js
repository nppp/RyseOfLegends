'use strict';
/* ==========================================================
   RYSE OF LEGENDS — database delle carte
   ========================================================== */

const KEYWORDS = {
  rapido:   { name: 'Rapido',   icon: '⚡', desc: 'Può agire subito, nel turno in cui viene giocata.' },
  distanza: { name: 'Distanza', icon: '🏹', desc: 'Attacca da qualsiasi posizione e colpisce qualsiasi creatura nemica, senza subire contrattacco.' },
  volare:   { name: 'Volare',   icon: '☁️', desc: 'Vola sopra le difese: può attaccare qualsiasi creatura o l\'eroe nemico, da qualsiasi posizione.' },
  scudo:    { name: 'Scudo',    icon: '🔰', desc: 'Il primo danno subito viene annullato.' },
  vampiro:  { name: 'Vampiro',  icon: '🩸', desc: 'I danni che infligge curano il tuo eroe.' },
  veleno:   { name: 'Veleno',   icon: '☠️', desc: 'Distrugge qualsiasi creatura a cui infligge danni.' },
  furia:    { name: 'Furia',    icon: '💢', desc: 'Può attaccare due volte per turno.' },
  rigenera: { name: 'Rigenera', icon: '💚', desc: 'All\'inizio del tuo turno recupera 2 salute.' },
  muro:     { name: 'Muro',     icon: '🧱', desc: 'Non può attaccare (ma contrattacca).' },
};

const RARITIES = {
  common:    { name: 'Comune',      color: '#b9b9b9', max: 2 },
  rare:      { name: 'Raro',        color: '#3a8ee6', max: 2 },
  epic:      { name: 'Epico',       color: '#a650e0', max: 2 },
  legendary: { name: 'Leggendario', color: '#f0a020', max: 1 },
};
const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];

const FACTIONS = {
  bosco:    { name: 'Bosco Antico',        icon: '🌲', color: '#3f8f4f', desc: 'Bestie ed elfi: cure, rigenerazione e potenziamenti.' },
  fiamma:   { name: 'Regno della Fiamma',  icon: '🔥', color: '#c2452d', desc: 'Aggressione pura: creature rapide e danni diretti.' },
  abisso:   { name: 'Abisso',              icon: '💀', color: '#6b3fa0', desc: 'Non-morti: veleno, vampirismo e servitori.' },
  cielo:    { name: 'Cittadella Celeste',  icon: '✨', color: '#c9a227', desc: 'Angeli e cavalieri: volo, scudi e cure.' },
  gelo:     { name: 'Picchi di Gelo',      icon: '❄️', color: '#3a86c8', desc: 'Giganti e maghi del ghiaccio: congelano e resistono.' },
  neutrale: { name: 'Neutrale',            icon: '⚙️', color: '#7a7a7a', desc: 'Mercenari utilizzabili da tutti.' },
};

const CLASSES = {
  guerriero: {
    name: 'Guerriero', icon: '⚔️', portrait: '🧔', color: '#b5523b',
    desc: 'Rafforza le proprie creature e domina la prima linea.',
    power: { name: 'Grido di Guerra', cost: 2, target: 'friendlyUnit',
      effects: [{ t: 'buff', to: 'target', atk: 1, hp: 1 }], text: 'Una tua creatura ottiene +1/+1.' },
  },
  mago: {
    name: 'Mago', icon: '🔮', portrait: '🧙', color: '#4b6cd1',
    desc: 'Incantesimi devastanti e controllo del campo.',
    power: { name: 'Dardo Arcano', cost: 2, target: 'any',
      effects: [{ t: 'dmg', to: 'target', n: 1 }], text: 'Infliggi 1 danno a un bersaglio.' },
  },
  ranger: {
    name: 'Ranger', icon: '🏹', portrait: '🧝', color: '#3f8f4f',
    desc: 'Evoca bestie e colpisce da lontano.',
    power: { name: 'Richiamo Selvaggio', cost: 2, target: null,
      effects: [{ t: 'summon', id: 'tok_lupo', n: 1 }], text: 'Evoca un Lupo 1/1.' },
  },
  chierico: {
    name: 'Chierico', icon: '🕊️', portrait: '👼', color: '#c9a227',
    desc: 'Cure, scudi divini e resistenza.',
    power: { name: 'Luce Sacra', cost: 2, target: 'friendlyAny',
      effects: [{ t: 'heal', to: 'target', n: 3 }], text: 'Cura 3 salute a un tuo personaggio.' },
  },
};

const CARDS = [];
function C(id, name, faction, cost, atk, hp, rarity, art, kw, extra) {
  CARDS.push(Object.assign({ id, name, type: 'creature', faction, cls: null, cost, atk, hp, rarity, art,
    kw: kw || [], collectible: true }, extra || {}));
}
function S(id, name, cls, cost, rarity, art, target, effects, text, extra) {
  CARDS.push(Object.assign({ id, name, type: 'spell', faction: 'neutrale', cls, cost, rarity, art,
    target, effects, text, kw: [], collectible: true }, extra || {}));
}

/* ---------- BOSCO ANTICO ---------- */
C('bo_druido',   'Druido Novizio',     'bosco', 1, 1, 2, 'common', '🧝', [], { onPlay: [{ t: 'heal', to: 'hero', n: 2 }], text: 'Entrata: cura 2 al tuo eroe.' });
C('bo_falco',    'Falco Messaggero',   'bosco', 2, 2, 1, 'common', '🦅', ['volare']);
C('bo_arciere',  'Arciere Elfico',     'bosco', 2, 2, 1, 'common', '🏹', ['distanza']);
C('bo_cinghiale','Cinghiale Furioso',  'bosco', 2, 3, 1, 'common', '🐗', ['rapido']);
C('bo_treant',   'Guardiano Treant',   'bosco', 3, 2, 5, 'common', '🌳', ['rigenera']);
C('bo_driade',   'Driade Cantastorie', 'bosco', 3, 2, 3, 'rare',   '🧚', [], { onPlay: [{ t: 'buff', to: 'adjacent', atk: 1, hp: 1 }], text: 'Entrata: le tue creature adiacenti ottengono +1/+1.' });
C('bo_orso',     'Orso Bruno',         'bosco', 4, 4, 5, 'common', '🐻');
C('bo_cervo',    'Grande Cervo',       'bosco', 5, 4, 6, 'rare',   '🦌', [], { onPlay: [{ t: 'heal', to: 'allFriendly', n: 3 }], text: 'Entrata: cura 3 a tutti i tuoi personaggi.' });
C('bo_regina',   'Regina Silvana',     'bosco', 6, 5, 5, 'legendary', '👑', [], { onPlay: [{ t: 'buff', to: 'otherFriendly', atk: 1, hp: 1 }], text: 'Entrata: tutte le tue altre creature ottengono +1/+1.' });
C('bo_ent',      'Antico Ent',         'bosco', 7, 6, 9, 'epic',   '🌲', ['rigenera']);

/* ---------- REGNO DELLA FIAMMA ---------- */
C('fi_folletto', 'Folletto Ardente',   'fiamma', 1, 2, 1, 'common', '🔥', ['rapido']);
C('fi_imp',      'Imp Dinamitardo',    'fiamma', 2, 2, 2, 'common', '👺', [], { onDeath: [{ t: 'dmg', to: 'randomEnemy', n: 2 }], text: 'Ultimo respiro: infligge 2 danni a un nemico casuale.' });
C('fi_piromante','Piromante',          'fiamma', 3, 2, 3, 'common', '🧨', ['distanza']);
C('fi_segugio',  'Segugio Infernale',  'fiamma', 3, 4, 2, 'common', '🐕', ['rapido']);
C('fi_berserker','Berserker di Lava',  'fiamma', 4, 3, 4, 'rare',   '🪓', ['furia']);
C('fi_salamandra','Salamandra',        'fiamma', 4, 3, 4, 'rare',   '🦎', [], { onPlay: [{ t: 'dmg', to: 'allEnemyUnits', n: 1 }], text: 'Entrata: infligge 1 danno a tutte le creature nemiche.' });
C('fi_fenice',   'Fenice',             'fiamma', 5, 4, 3, 'epic',   '🐦', ['volare'], { onDeath: [{ t: 'summon', id: 'tok_fenice', n: 1 }], text: 'Ultimo respiro: evoca una Fenice Rinata 2/2 con Volare.' });
C('fi_gigante',  'Gigante di Magma',   'fiamma', 6, 7, 6, 'rare',   '🌋');
C('fi_drago',    'Drago Cremisi',      'fiamma', 8, 7, 7, 'legendary', '🐉', ['volare'], { onPlay: [{ t: 'dmg', to: 'allEnemyUnits', n: 2 }], text: 'Entrata: infligge 2 danni a tutte le creature nemiche.' });

/* ---------- ABISSO ---------- */
C('ab_scheletro','Scheletro',          'abisso', 1, 2, 1, 'common', '💀');
C('ab_ratto',    'Ratto della Peste',  'abisso', 1, 1, 1, 'common', '🐀', ['veleno']);
C('ab_pipistrello','Pipistrello Vampiro','abisso', 2, 2, 1, 'common', '🦇', ['volare', 'vampiro']);
C('ab_zombie',   'Zombie Affamato',    'abisso', 3, 3, 4, 'common', '🧟');
C('ab_strega',   'Strega delle Ossa',  'abisso', 3, 1, 3, 'rare',   '🧙‍♀️', ['distanza', 'veleno']);
C('ab_necromante','Necromante',        'abisso', 4, 2, 4, 'rare',   '🧛', [], { onPlay: [{ t: 'summon', id: 'ab_scheletro', n: 2 }], text: 'Entrata: evoca due Scheletri 2/1.' });
C('ab_cavaliere','Cavaliere Spettrale','abisso', 5, 5, 4, 'rare',   '👻', ['vampiro']);
C('ab_lich',     'Lich',               'abisso', 6, 4, 6, 'epic',   '☠️', ['distanza'], { onPlay: [{ t: 'dmg', to: 'enemyHero', n: 3 }, { t: 'heal', to: 'hero', n: 3 }], text: 'Entrata: ruba 3 salute all\'eroe nemico.' });
C('ab_divoratore','Divoratore di Anime','abisso', 8, 7, 7, 'legendary', '😈', ['vampiro'], { onPlay: [{ t: 'destroy', to: 'randomEnemyUnit' }], text: 'Entrata: distrugge una creatura nemica casuale.' });

/* ---------- CITTADELLA CELESTE ---------- */
C('ci_recluta',  'Recluta Celeste',    'cielo', 1, 1, 2, 'common', '🛡️', ['scudo']);
C('ci_chierica', 'Chierica Errante',   'cielo', 2, 2, 3, 'common', '🙏', [], { onPlay: [{ t: 'heal', to: 'hero', n: 3 }], text: 'Entrata: cura 3 al tuo eroe.' });
C('ci_pegaso',   'Pegaso',             'cielo', 3, 2, 3, 'common', '🦄', ['volare', 'rapido']);
C('ci_grifone',  'Grifone',            'cielo', 3, 3, 2, 'common', '🦁', ['volare']);
C('ci_paladino', 'Paladino',           'cielo', 4, 3, 5, 'common', '🤺', ['scudo']);
C('ci_valchiria','Valchiria',          'cielo', 4, 3, 3, 'rare',   '👼', ['volare', 'scudo']);
C('ci_angelo',   'Angelo Custode',     'cielo', 5, 4, 5, 'rare',   '😇', ['volare'], { onPlay: [{ t: 'heal', to: 'allFriendly', n: 2 }], text: 'Entrata: cura 2 a tutti i tuoi personaggi.' });
C('ci_arcangelo','Arcangelo',          'cielo', 7, 6, 7, 'epic',   '✨', ['volare', 'scudo']);
C('ci_serafino', 'Serafino Solare',    'cielo', 9, 8, 9, 'legendary', '🌞', ['volare'], { onPlay: [{ t: 'shield', to: 'otherFriendly' }, { t: 'heal', to: 'hero', n: 5 }], text: 'Entrata: le tue altre creature ottengono Scudo e il tuo eroe recupera 5.' });

/* ---------- PICCHI DI GELO ---------- */
C('ge_lupo',     'Lupo Artico',        'gelo', 2, 2, 3, 'common', '🐺');
C('ge_mago',     'Mago del Ghiaccio',  'gelo', 2, 1, 3, 'common', '🧊', ['distanza'], { onPlay: [{ t: 'freeze', to: 'randomEnemyUnit' }], text: 'Entrata: congela una creatura nemica casuale.' });
C('ge_golem',    'Golem di Ghiaccio',  'gelo', 3, 1, 7, 'common', '🗿', ['muro']);
C('ge_sciamano', 'Sciamano del Gelo',  'gelo', 3, 2, 3, 'rare',   '🥶', [], { onPlay: [{ t: 'freeze', to: 'enemyFrontRow' }], text: 'Entrata: congela la creatura più avanzata di ogni corsia nemica.' });
C('ge_yeti',     'Yeti',               'gelo', 4, 4, 5, 'common', '🦍');
C('ge_elementale','Elementale di Neve','gelo', 4, 3, 4, 'rare',   '❄️', ['distanza']);
C('ge_orso',     'Orso Polare',        'gelo', 5, 5, 6, 'common', '🐻‍❄️');
C('ge_gigante',  'Gigante del Gelo',   'gelo', 7, 7, 8, 'epic',   '🏔️', [], { onPlay: [{ t: 'freeze', to: 'allEnemyUnits' }], text: 'Entrata: congela tutte le creature nemiche.' });
C('ge_regina',   'Regina dei Ghiacci', 'gelo', 8, 5, 8, 'legendary', '👸', ['distanza'], { onPlay: [{ t: 'dmg', to: 'allEnemyUnits', n: 2 }, { t: 'freeze', to: 'allEnemyUnits' }], text: 'Entrata: infligge 2 danni e congela tutte le creature nemiche.' });

/* ---------- NEUTRALI ---------- */
C('ne_mercenario','Mercenario',        'neutrale', 2, 3, 2, 'common', '🗡️');
C('ne_mercante', 'Mercante Ambulante', 'neutrale', 3, 2, 3, 'common', '🧔', [], { onPlay: [{ t: 'draw', n: 1 }], text: 'Entrata: pesca una carta.' });
C('ne_cavaliere','Cavaliere Errante',  'neutrale', 3, 3, 3, 'common', '🐴');
C('ne_golem',    'Golem di Pietra',    'neutrale', 4, 2, 7, 'common', '⛰️');
C('ne_ogre',     'Ogre',               'neutrale', 5, 6, 5, 'common', '👹');
C('ne_titano',   'Titano Antico',      'neutrale', 10, 10, 10, 'epic', '🏛️');

/* ---------- PEDINE (non collezionabili) ---------- */
C('tok_lupo',    'Lupo',               'neutrale', 1, 1, 1, 'common', '🐕', [], { collectible: false, token: true });
C('tok_fenice',  'Fenice Rinata',      'fiamma',   2, 2, 2, 'common', '🐣', ['volare'], { collectible: false, token: true });
C('tok_lupo_grigio','Lupo Grigio',     'neutrale', 2, 2, 2, 'common', '🐺', [], { collectible: false, token: true });
C('tok_orso_spirito','Orso Spirituale','neutrale', 6, 6, 6, 'common', '🐻', ['rigenera'], { collectible: false, token: true });

/* ---------- INCANTESIMI: GUERRIERO ---------- */
S('gu_colpo',     'Colpo Possente',    'guerriero', 1, 'common', '💥', 'enemyUnit',    [{ t: 'dmg', to: 'target', n: 2 }], 'Infliggi 2 danni a una creatura nemica.');
S('gu_carica',    'Carica',            'guerriero', 1, 'common', '🐎', 'friendlyUnit', [{ t: 'buff', to: 'target', atk: 1, hp: 0 }, { t: 'ready', to: 'target' }], 'Una tua creatura ottiene +1 attacco e può agire subito.');
S('gu_armatura',  'Armatura d\'Acciaio','guerriero', 2, 'common', '🛡️', 'friendlyUnit', [{ t: 'buff', to: 'target', atk: 0, hp: 4 }, { t: 'shield', to: 'target' }], 'Una tua creatura ottiene +4 salute e Scudo.');
S('gu_turbine',   'Turbine di Lame',   'guerriero', 3, 'rare',   '🌀', null,           [{ t: 'dmg', to: 'enemyFrontRow', n: 2 }], 'Infliggi 2 danni alla creatura più avanzata di ogni corsia nemica.');
S('gu_legioni',   'Grido delle Legioni','guerriero', 4, 'rare',  '📯', null,           [{ t: 'buff', to: 'allFriendlyUnits', atk: 2, hp: 1 }], 'Tutte le tue creature ottengono +2/+1.');
S('gu_decapitare','Decapitare',        'guerriero', 5, 'epic',   '⚔️', 'enemyUnit',    [{ t: 'destroy', to: 'target' }], 'Distruggi una creatura nemica.');

/* ---------- INCANTESIMI: MAGO ---------- */
S('ma_fiammella', 'Fiammella',         'mago', 1, 'common', '🔥', 'enemyAny',  [{ t: 'dmg', to: 'target', n: 2 }], 'Infliggi 2 danni a un nemico.');
S('ma_intuizione','Intuizione',        'mago', 2, 'common', '📜', null,        [{ t: 'draw', n: 2 }], 'Pesca 2 carte.');
S('ma_gelata',    'Gelata',            'mago', 2, 'common', '❄️', 'enemyUnit', [{ t: 'dmg', to: 'target', n: 1 }, { t: 'freeze', to: 'target' }], 'Infliggi 1 danno a una creatura nemica e congelala.');
S('ma_palla',     'Palla di Fuoco',    'mago', 4, 'rare',   '☄️', 'enemyAny',  [{ t: 'dmg', to: 'target', n: 6 }], 'Infliggi 6 danni a un nemico.');
S('ma_tempesta',  'Tempesta Arcana',   'mago', 5, 'rare',   '⚡', null,        [{ t: 'dmg', to: 'allEnemyUnits', n: 3 }], 'Infliggi 3 danni a tutte le creature nemiche.');
S('ma_meteore',   'Pioggia di Meteore','mago', 7, 'epic',   '🌠', null,        [{ t: 'dmg', to: 'allEnemies', n: 4 }], 'Infliggi 4 danni a tutti i nemici, eroe compreso.');

/* ---------- INCANTESIMI: RANGER ---------- */
S('ra_rete',      'Rete',              'ranger', 1, 'common', '🕸️', 'enemyUnit',    [{ t: 'freeze', to: 'target' }], 'Congela una creatura nemica.');
S('ra_tiro',      'Tiro Mirato',       'ranger', 2, 'common', '🎯', 'enemyUnit',    [{ t: 'dmg', to: 'target', n: 3 }], 'Infliggi 3 danni a una creatura nemica.');
S('ra_branco',    'Branco',            'ranger', 3, 'common', '🐾', null,           [{ t: 'summon', id: 'tok_lupo_grigio', n: 2 }], 'Evoca due Lupi Grigi 2/2.');
S('ra_istinto',   'Istinto Selvaggio', 'ranger', 2, 'rare',   '🌿', 'friendlyUnit', [{ t: 'buff', to: 'target', atk: 3, hp: 0 }, { t: 'ready', to: 'target' }], 'Una tua creatura ottiene +3 attacco e può agire subito.');
S('ra_frecce',    'Pioggia di Frecce', 'ranger', 4, 'rare',   '🏹', null,           [{ t: 'dmg', to: 'allEnemies', n: 2 }], 'Infliggi 2 danni a tutti i nemici, eroe compreso.');
S('ra_compagno',  'Compagno Spirituale','ranger', 6, 'epic',  '🐻', null,           [{ t: 'summon', id: 'tok_orso_spirito', n: 1 }, { t: 'draw', n: 1 }], 'Evoca un Orso Spirituale 6/6 con Rigenera. Pesca una carta.');

/* ---------- INCANTESIMI: CHIERICO ---------- */
S('ch_benedizione','Benedizione',      'chierico', 1, 'common', '✋', 'friendlyUnit', [{ t: 'buff', to: 'target', atk: 1, hp: 2 }], 'Una tua creatura ottiene +1/+2.');
S('ch_scudo',     'Scudo Divino',      'chierico', 1, 'common', '🔰', 'friendlyUnit', [{ t: 'shield', to: 'target' }, { t: 'buff', to: 'target', atk: 0, hp: 1 }], 'Una tua creatura ottiene Scudo e +1 salute.');
S('ch_guarigione','Guarigione',        'chierico', 2, 'common', '💖', 'friendlyAny',  [{ t: 'heal', to: 'target', n: 5 }, { t: 'draw', n: 1 }], 'Cura 5 a un tuo personaggio. Pesca una carta.');
S('ch_purificazione','Luce Purificatrice','chierico', 3, 'rare', '🌟', 'enemyUnit',   [{ t: 'dmg', to: 'target', n: 3 }, { t: 'heal', to: 'hero', n: 3 }], 'Infliggi 3 danni a una creatura nemica e cura 3 al tuo eroe.');
S('ch_aura',      'Aura Sacra',        'chierico', 4, 'rare',   '🕊️', null,           [{ t: 'buff', to: 'allFriendlyUnits', atk: 0, hp: 3 }, { t: 'heal', to: 'hero', n: 4 }], 'Le tue creature ottengono +3 salute. Cura 4 al tuo eroe.');
S('ch_giudizio',  'Giudizio Finale',   'chierico', 6, 'epic',   '⚖️', null,           [{ t: 'destroy', to: 'allUnits' }], 'Distruggi TUTTE le creature in campo.');

/* ---------- INCANTESIMI NEUTRALI ---------- */
S('ne_pozione',   'Pozione Curativa',  null, 1, 'common', '🧪', 'friendlyAny', [{ t: 'heal', to: 'target', n: 4 }], 'Cura 4 a un tuo personaggio.');
S('ne_esplosivo', 'Barile Esplosivo',  null, 2, 'common', '🛢️', 'enemyUnit',   [{ t: 'dmg', to: 'target', n: 3 }], 'Infliggi 3 danni a una creatura nemica.');
S('cristallo',    'Cristallo di Mana', null, 0, 'common', '💎', null, [{ t: 'mana', n: 1 }], 'Ottieni 1 mana solo per questo turno.', { collectible: false, token: true });

const CARD_MAP = {};
CARDS.forEach(c => { CARD_MAP[c.id] = c; });
function getCard(id) { return CARD_MAP[id]; }
const COLLECTIBLE = CARDS.filter(c => c.collectible);

/* Testo completo della carta (parole chiave + effetto) */
function cardRulesText(c) {
  const parts = [];
  if (c.kw && c.kw.length) parts.push(c.kw.map(k => KEYWORDS[k].name).join(', ') + '.');
  if (c.text) parts.push(c.text);
  return parts.join(' ');
}
