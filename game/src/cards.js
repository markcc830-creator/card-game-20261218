// Emberfall Duels — card pool, suits, decks and the three tavern opponents.
// Every name, creature and piece of art here is original to this game.
'use strict';
var EF = window.EF || (window.EF = {});

EF.SUITS = {
  ember: { name: 'Ember', glyph: '♥', color: '#e2483d', deep: '#7c1d16', glow: '#ff9a7a' },
  tide:  { name: 'Tide',  glyph: '♠', color: '#3d7be2', deep: '#173a6e', glow: '#8fc2ff' },
  gale:  { name: 'Gale',  glyph: '♦', color: '#e2a63d', deep: '#7a5210', glow: '#ffd98a' },
  grove: { name: 'Grove', glyph: '♣', color: '#43b581', deep: '#175c3c', glow: '#9fe8c4' },
  star:  { name: 'Star',  glyph: '✦', color: '#c9a2ff', deep: '#4b2a7a', glow: '#e6d4ff' }
};

// Simple original SVG motifs (viewBox 0 0 100 100), drawn in the suit colour.
EF.ART = {
  flame: 'M50 6 C58 24 76 34 76 56 C76 76 64 90 50 90 C36 90 24 76 24 56 C24 42 34 34 40 22 C42 32 46 36 50 38 C46 26 47 15 50 6 Z',
  fox:   'M18 14 L38 30 L62 30 L82 14 L76 52 L50 88 L24 52 Z M38 46 a5 5 0 1 0 .1 0 M62 46 a5 5 0 1 0 .1 0',
  shield:'M50 6 L84 18 V48 C84 72 68 86 50 94 C32 86 16 72 16 48 V18 Z M50 20 L70 27 V48 C70 64 60 74 50 80 C40 74 30 64 30 48 V27 Z',
  drake: 'M14 78 C30 60 26 38 44 26 L40 12 L56 22 C70 16 86 24 88 38 L74 40 C82 52 78 70 62 78 L66 90 L48 82 L34 90 L36 78 Z',
  juggler:'M50 34 a12 12 0 1 0 .1 0 M20 22 a9 9 0 1 0 .1 0 M80 22 a9 9 0 1 0 .1 0 M28 92 L40 58 H60 L72 92 L58 92 L50 72 L42 92 Z',
  bolt:  'M56 4 L22 56 H44 L36 96 L78 40 H54 Z',
  wildfire:'M20 92 C14 66 30 58 34 40 C38 56 46 58 48 44 C50 28 44 18 56 6 C60 24 78 32 80 54 C82 76 68 92 50 92 Z M34 92 C32 78 42 74 44 64 C52 72 58 78 54 92 Z',
  droplet:'M50 6 C50 6 22 42 22 62 a28 28 0 0 0 56 0 C78 42 50 6 50 6 Z M38 62 a12 12 0 0 0 12 12 a14 14 0 0 1 -12 -12 Z',
  eye:   'M6 50 C24 24 40 14 50 14 C60 14 76 24 94 50 C76 76 60 86 50 86 C40 86 24 76 6 50 Z M50 32 a18 18 0 1 0 .1 0 M50 42 a8 8 0 1 0 .1 0',
  golem: 'M28 90 V44 L14 34 L24 12 H76 L86 34 L72 44 V90 H56 V62 H44 V90 Z M36 34 a5 5 0 1 0 .1 0 M64 34 a5 5 0 1 0 .1 0',
  serpent:'M16 84 C40 84 34 58 56 54 C78 50 72 30 52 26 L66 10 L74 28 C90 36 90 62 70 70 C48 79 52 96 30 94 L16 96 Z',
  dancer:'M62 8 a10 10 0 1 0 .1 0 M30 92 C36 66 22 54 34 38 L58 50 L84 34 L90 46 L62 64 C70 76 66 88 74 94 L58 96 C52 84 44 82 40 94 Z',
  wave:  'M4 66 C20 44 34 44 50 66 C66 88 80 88 96 66 V84 C80 104 64 102 50 84 C36 64 20 64 4 84 Z M4 40 C20 18 34 18 50 40 C66 62 80 62 96 40 V56 C80 76 64 74 50 56 C36 36 20 36 4 56 Z',
  book:  'M50 22 C40 12 22 10 12 14 V84 C22 80 40 82 50 92 C60 82 78 80 88 84 V14 C78 10 60 12 50 22 Z M50 22 V92',
  rider: 'M14 66 L34 40 L58 34 L78 14 L86 22 L70 42 L88 58 L80 68 L58 54 L44 78 L32 72 L42 54 L22 74 Z',
  coin:  'M50 8 a42 42 0 1 0 .1 0 M50 24 a26 26 0 1 0 .1 0 M50 36 L58 50 L50 64 L42 50 Z',
  lancer:'M70 6 L88 24 L44 68 L30 84 L18 72 L34 58 Z M16 84 L34 66 L44 76 L26 94 Z M62 34 L76 20 L84 28 L70 42 Z',
  roc:   'M50 30 L62 12 L70 30 C84 24 94 30 96 44 C82 44 74 52 72 66 L84 88 L64 78 L50 92 L36 78 L16 88 L28 66 C26 52 18 44 4 44 C6 30 16 24 30 30 L38 12 Z',
  archer:'M30 6 C56 26 56 74 30 94 L24 86 C44 68 44 32 24 14 Z M30 50 H86 M72 36 L90 50 L72 64 L76 50 Z',
  wind:  'M8 34 H58 a14 14 0 1 0 -14 -14 a10 10 0 1 1 10 10 H8 Z M8 58 H74 a14 14 0 1 1 -14 14 a10 10 0 1 0 10 -10 H8 Z',
  sprout:'M50 94 V52 M50 52 C50 32 36 20 14 18 C16 42 30 54 50 52 Z M50 44 C50 24 64 12 86 10 C84 34 70 46 50 44 Z M34 94 H66 L60 82 H40 Z',
  bear:  'M24 26 a12 12 0 1 0 .1 0 M76 26 a12 12 0 1 0 .1 0 M50 20 a34 32 0 1 0 .1 0 M50 58 a14 11 0 1 0 .1 0 M44 44 a4 4 0 1 0 .1 0 M56 44 a4 4 0 1 0 .1 0',
  stag:  'M38 34 C28 22 26 8 30 2 C36 12 40 16 44 18 C42 10 46 4 50 2 C54 4 58 10 56 18 C60 16 64 12 70 2 C74 8 72 22 62 34 C70 44 72 60 64 76 L58 96 H44 L38 76 C30 60 30 44 38 34 Z M42 52 a4 4 0 1 0 .1 0 M58 52 a4 4 0 1 0 .1 0',
  dryad: 'M50 4 C66 18 74 34 70 52 L84 66 L68 68 L76 88 L56 76 V96 H44 V76 L24 88 L32 68 L16 66 L30 52 C26 34 34 18 50 4 Z M43 40 a4 4 0 1 0 .1 0 M57 40 a4 4 0 1 0 .1 0',
  giant: 'M34 96 V56 L16 46 L26 18 a24 20 0 0 1 48 0 L84 46 L66 56 V96 H54 V70 H46 V96 Z M40 36 a4 4 0 1 0 .1 0 M60 36 a4 4 0 1 0 .1 0',
  mend:  'M42 12 H58 V42 H88 V58 H58 V88 H42 V58 H12 V42 H42 Z',
  rally: 'M26 96 V10 L78 22 L26 36 M26 48 L64 58 L26 68',
  lantern:'M42 6 H58 L62 16 H38 Z M34 22 H66 L72 72 C60 82 40 82 28 72 Z M50 34 C58 44 62 50 62 58 a12 12 0 0 1 -24 0 C38 50 42 44 50 34 Z M40 88 H60 L56 96 H44 Z',
  dawn:  'M50 34 a20 20 0 1 0 .1 0 M50 6 V18 M18 18 L26 26 M82 18 L74 26 M8 84 C24 70 38 70 50 84 C62 70 76 70 92 84 V94 H8 Z'
};

// kind: 'creature' | 'spell'. kw: guard (must be attacked first), swift (attacks at once),
// drain (heals its hero for the damage it deals). bc: battlecry code. fx: spell code.
EF.CARDS = {};
[
  // Ember ♥ — aggression and burn
  { id:'cinder-imp',   name:'Cinder Imp',    suit:'ember', kind:'creature', cost:1, atk:2, hp:1, kw:['swift'], art:'flame',   text:'Swift. A spark with somewhere to be.' },
  { id:'ember-fox',    name:'Ember Fox',     suit:'ember', kind:'creature', cost:2, atk:3, hp:2, kw:[],        art:'fox',     text:'It steals warmth, never chickens.' },
  { id:'ash-knight',   name:'Ash Knight',    suit:'ember', kind:'creature', cost:3, atk:3, hp:4, kw:['guard'], art:'shield',  text:'Guard. Sworn to the last hearth.' },
  { id:'flame-juggler',name:'Flame Juggler', suit:'ember', kind:'creature', cost:4, atk:4, hp:3, kw:[], bc:'ping', art:'juggler', text:'Arrival: deal 1 damage to the enemy hero.' },
  { id:'pyre-drake',   name:'Pyre Drake',    suit:'ember', kind:'creature', cost:5, atk:6, hp:5, kw:[],        art:'drake',   text:'It naps in bonfires. Do not wake it.' },
  { id:'kindle-strike',name:'Kindle Strike', suit:'ember', kind:'spell', cost:2, fx:'strike3', target:'any', art:'bolt', text:'Deal 3 damage to any target.' },
  { id:'wildfire',     name:'Wildfire',      suit:'ember', kind:'spell', cost:5, fx:'wildfire', target:'none', art:'wildfire', text:'Deal 2 damage to every enemy creature.' },
  // Tide ♠ — draw, drain and deep water
  { id:'puddle-sprite',name:'Puddle Sprite', suit:'tide', kind:'creature', cost:1, atk:1, hp:2, kw:['drain'], art:'droplet', text:'Drain. Small pond, big thirst.' },
  { id:'tide-oracle',  name:'Tide Oracle',   suit:'tide', kind:'creature', cost:2, atk:2, hp:3, kw:[], bc:'draw', art:'eye', text:'Arrival: draw a card.' },
  { id:'mist-dancer',  name:'Mist Dancer',   suit:'tide', kind:'creature', cost:3, atk:4, hp:2, kw:['swift'], art:'dancer', text:'Swift. You saw her. Then you did not.' },
  { id:'reef-golem',   name:'Reef Golem',    suit:'tide', kind:'creature', cost:4, atk:3, hp:7, kw:['guard'], art:'golem', text:'Guard. The harbour wall, walking.' },
  { id:'storm-serpent',name:'Storm Serpent', suit:'tide', kind:'creature', cost:6, atk:7, hp:6, kw:[],        art:'serpent', text:'The ninth tide always collects.' },
  { id:'undertow',     name:'Undertow',      suit:'tide', kind:'spell', cost:3, fx:'strike4c', target:'creature', art:'wave', text:'Deal 4 damage to a creature.' },
  { id:'deep-insight', name:'Deep Insight',  suit:'tide', kind:'spell', cost:3, fx:'draw2', target:'none', art:'book', text:'Draw 2 cards.' },
  // Gale ♦ — speed and coin tricks
  { id:'gust-rider',   name:'Gust Rider',    suit:'gale', kind:'creature', cost:2, atk:3, hp:1, kw:['swift'], art:'rider', text:'Swift. Arrives before the weather.' },
  { id:'coin-trickster',name:'Coin Trickster',suit:'gale', kind:'creature', cost:3, atk:3, hp:3, kw:[], bc:'energy', art:'coin', text:'Arrival: gain 1 energy this turn.' },
  { id:'dune-archer',  name:'Dune Archer',   suit:'gale', kind:'creature', cost:3, atk:2, hp:4, kw:[], bc:'ping', art:'archer', text:'Arrival: deal 1 damage to the enemy hero.' },
  { id:'sky-lancer',   name:'Sky Lancer',    suit:'gale', kind:'creature', cost:4, atk:5, hp:3, kw:[],        art:'lancer', text:'Charges downhill through clouds.' },
  { id:'tempest-roc',  name:'Tempest Roc',   suit:'gale', kind:'creature', cost:7, atk:8, hp:6, kw:[],        art:'roc', text:'Its shadow is a weather warning.' },
  { id:'tailwind',     name:'Tailwind',      suit:'gale', kind:'spell', cost:1, fx:'energy2', target:'none', art:'wind', text:'Gain 2 energy this turn.' },
  { id:'gale-volley',  name:'Gale Volley',   suit:'gale', kind:'spell', cost:4, fx:'volley', target:'any', art:'archer', text:'Deal 2 damage to any target. Draw a card.' },
  // Grove ♣ — roots, guards and mending
  { id:'sprout-warden',name:'Sprout Warden', suit:'grove', kind:'creature', cost:1, atk:1, hp:3, kw:['guard'], art:'sprout', text:'Guard. Brave for a seedling.' },
  { id:'thorn-dryad',  name:'Thorn Dryad',   suit:'grove', kind:'creature', cost:3, atk:3, hp:4, kw:['drain'], art:'dryad', text:'Drain. Every rose keeps its thorns.' },
  { id:'briar-bear',   name:'Briar Bear',    suit:'grove', kind:'creature', cost:4, atk:4, hp:6, kw:[],        art:'bear', text:'Hibernates through arguments.' },
  { id:'elder-stag',   name:'Elder Stag',    suit:'grove', kind:'creature', cost:6, atk:6, hp:8, kw:['guard'], art:'stag', text:'Guard. Older than the tavern. Older than the road.' },
  { id:'moss-giant',   name:'Moss Giant',    suit:'grove', kind:'creature', cost:8, atk:9, hp:9, kw:[],        art:'giant', text:'A hill that decided to walk.' },
  { id:'mend',         name:'Mend',          suit:'grove', kind:'spell', cost:2, fx:'mend', target:'none', art:'mend', text:'Restore 6 life to your hero.' },
  { id:'rally',        name:'Rally the Grove',suit:'grove', kind:'spell', cost:3, fx:'rally', target:'none', art:'rally', text:'Your creatures gain +1/+1.' },
  // Star ✦ — the tavern legend
  { id:'ninth-lantern',name:'The Ninth Lantern', suit:'star', kind:'creature', cost:5, atk:5, hp:5, kw:[], bc:'draw', art:'lantern', text:'Arrival: draw a card. It lights the way home.' },
  { id:'second-dawn',  name:'Second Dawn',   suit:'star', kind:'spell', cost:6, fx:'dawn', target:'none', art:'dawn', text:'Restore 8 life. Draw a card.' }
].forEach(function (c) { EF.CARDS[c.id] = c; });

function deckOf(pairs) {
  var out = [];
  pairs.forEach(function (p) { for (var i = 0; i < p[1]; i++) out.push(p[0]); });
  return out;
}

// The player's 26-card tavern deck: a little of every suit, built for Resonance.
EF.PLAYER_DECK = deckOf([
  ['cinder-imp',2],['ember-fox',2],['ash-knight',2],['kindle-strike',2],
  ['puddle-sprite',1],['tide-oracle',2],['mist-dancer',1],['reef-golem',1],['deep-insight',1],
  ['gust-rider',2],['coin-trickster',1],['sky-lancer',1],['tailwind',1],
  ['sprout-warden',2],['thorn-dryad',1],['briar-bear',1],['mend',1],['rally',1],
  ['ninth-lantern',1]
]);

EF.OPPONENTS = [
  {
    name: 'Pip the Gambler', title: 'Duel I — the warm-up wager', hp: 20, face: 'pip',
    color: '#e2a63d', taunt: '“One coin says you fold by turn five.”',
    deck: deckOf([['cinder-imp',2],['gust-rider',2],['ember-fox',2],['sprout-warden',2],
      ['coin-trickster',2],['dune-archer',2],['ash-knight',1],['kindle-strike',1],
      ['sky-lancer',1],['flame-juggler',1],['tailwind',1],['mend',1],['briar-bear',1],['pyre-drake',1]])
  },
  {
    name: 'Madame Vex', title: 'Duel II — the tide-reader', hp: 26, face: 'vex',
    color: '#3d7be2', taunt: '“The cards already told me how this ends.”',
    deck: deckOf([['puddle-sprite',2],['tide-oracle',2],['mist-dancer',2],['thorn-dryad',2],
      ['reef-golem',2],['undertow',2],['deep-insight',1],['kindle-strike',2],
      ['briar-bear',1],['storm-serpent',1],['elder-stag',1],['gale-volley',1],['mend',1],['wildfire',1]])
  },
  {
    name: 'The Hollow King', title: 'Duel III — the last lantern', hp: 36, face: 'king',
    color: '#c9a2ff', taunt: '“Win, and the ninth lantern is yours.”',
    deck: deckOf([['ash-knight',2],['sprout-warden',1],['ember-fox',1],['flame-juggler',2],
      ['reef-golem',1],['thorn-dryad',1],['pyre-drake',2],['briar-bear',1],['elder-stag',2],
      ['storm-serpent',1],['tempest-roc',1],['moss-giant',1],['wildfire',1],['kindle-strike',2],
      ['undertow',1],['second-dawn',1],['ninth-lantern',1]])
  }
];
