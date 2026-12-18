// Emberfall Duels — DOM rendering: table, cards, portraits, overlays, effects.
'use strict';
var EF = window.EF || (window.EF = {});

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

// Original geometric portraits for the three opponents and the player.
EF.portraitSVG = function (face, color) {
  var skin = '#f0c8a0';
  var heads = {
    pip: '<circle cx="50" cy="56" r="26" fill="' + skin + '"/>' +
      '<path d="M14 40 Q50 22 86 40 L82 30 Q50 14 18 30 Z" fill="#5a3a14"/>' +
      '<rect x="34" y="8" width="32" height="24" rx="4" fill="#7a5210"/><rect x="34" y="26" width="32" height="6" fill="#e2483d"/>' +
      '<circle cx="41" cy="54" r="3.4" fill="#241708"/><circle cx="59" cy="54" r="3.4" fill="#241708"/>' +
      '<circle cx="59" cy="54" r="9" fill="none" stroke="#ffd98a" stroke-width="2.4"/>' +
      '<path d="M38 68 Q50 78 64 66" stroke="#7a3a1e" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M22 100 Q50 78 78 100 Z" fill="#8a5a2b"/>',
    vex: '<path d="M50 4 C78 14 88 40 84 100 L16 100 C12 40 22 14 50 4 Z" fill="#173a6e"/>' +
      '<ellipse cx="50" cy="52" rx="24" ry="30" fill="#e8d8c8"/>' +
      '<path d="M26 40 Q50 18 74 40 Q50 30 26 40 Z" fill="#0f2a52"/>' +
      '<circle cx="41" cy="52" r="3.6" fill="#173a6e"/><circle cx="59" cy="52" r="3.6" fill="#173a6e"/>' +
      '<path d="M42 70 Q50 75 58 70" stroke="#9a4a5a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M72 12 a10 10 0 1 0 6 17 a12 12 0 1 1 -6 -17 Z" fill="#ffd98a"/>' +
      '<circle cx="30" cy="86" r="3" fill="#8fc2ff"/><circle cx="50" cy="92" r="3" fill="#8fc2ff"/><circle cx="70" cy="86" r="3" fill="#8fc2ff"/>',
    king: '<path d="M18 100 L26 44 L50 58 L74 44 L82 100 Z" fill="#2c1a4a"/>' +
      '<ellipse cx="50" cy="52" rx="23" ry="29" fill="#cfc4de"/>' +
      '<path d="M28 30 L34 8 L46 24 L50 4 L54 24 L66 8 L72 30 Z" fill="#d8a94e" stroke="#7a5210" stroke-width="2"/>' +
      '<ellipse cx="41" cy="52" rx="5" ry="7" fill="#1a0f2e"/><ellipse cx="59" cy="52" rx="5" ry="7" fill="#1a0f2e"/>' +
      '<circle cx="41" cy="52" r="2" fill="#c9a2ff"/><circle cx="59" cy="52" r="2" fill="#c9a2ff"/>' +
      '<path d="M40 74 Q50 68 60 74" stroke="#4b2a7a" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M34 82 Q50 96 66 82 L62 100 L38 100 Z" fill="#8f83a8"/>',
    keeper: '<path d="M50 6 C76 16 84 42 80 100 L20 100 C16 42 24 16 50 6 Z" fill="#0d4a43"/>' +
      '<ellipse cx="50" cy="50" rx="23" ry="28" fill="' + skin + '"/>' +
      '<path d="M27 38 Q50 16 73 38 Q50 28 27 38 Z" fill="#08332f"/>' +
      '<circle cx="41" cy="50" r="3.4" fill="#241708"/><circle cx="59" cy="50" r="3.4" fill="#241708"/>' +
      '<path d="M41 66 Q50 72 59 66" stroke="#7a3a1e" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="76" cy="78" r="13" fill="rgba(255,190,90,.35)"/>' +
      '<rect x="69" y="66" width="14" height="20" rx="3" fill="#3a2410"/><rect x="72" y="70" width="8" height="12" fill="#ffd98a"/>'
  };
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="pg-' + face + '" cx="50%" cy="34%">' +
    '<stop offset="0%" stop-color="' + color + '"/><stop offset="100%" stop-color="#0a1a1c"/></radialGradient></defs>' +
    '<rect width="100" height="100" fill="url(#pg-' + face + ')"/>' + (heads[face] || heads.keeper) + '</svg>';
};

// One card face. opts: {atk,hp,maxHp} overrides for board creatures, extra class, attrs.
EF.cardHTML = function (cardId, opts) {
  opts = opts || {};
  var card = EF.CARDS[cardId], suit = EF.SUITS[card.suit];
  var atk = opts.atk != null ? opts.atk : card.atk;
  var hp = opts.hp != null ? opts.hp : card.hp;
  var kw = card.kw && card.kw.length ? card.kw[0].toUpperCase() : '';
  var html = '<div class="card ' + (opts.cls || '') + '" ' + (opts.attrs || '') +
    ' style="' + (opts.style || '') + '" title="' + esc(card.name + ' — ' + card.text) + '">' +
    '<div class="band" style="background:linear-gradient(90deg,' + suit.deep + ',' + suit.color + ')">' + esc(card.name) + '</div>' +
    '<div class="cost">' + card.cost + '</div>' +
    (kw ? '<div class="kw-badge">' + kw + '</div>' : '') +
    '<div class="art" style="background:radial-gradient(90% 110% at 50% 30%,' + suit.glow + ',' + suit.color + ' 58%,' + suit.deep + ')">' +
    '<svg viewBox="0 0 100 100"><path d="' + EF.ART[card.art] + '" fill="rgba(255,250,235,.94)"/></svg></div>' +
    '<div class="suitline" style="color:' + suit.deep + '">' + suit.glyph + ' ' + suit.name + ' ' + suit.glyph + '</div>' +
    '<div class="text">' + esc(card.text) + '</div>';
  if (card.kind === 'creature') {
    html += '<div class="atk" title="Attack">⚔' + atk + '</div>' +
      '<div class="hp' + (opts.maxHp != null && hp < opts.maxHp ? ' hurt' : '') + '" title="Health">♥' + hp + '</div>';
  } else {
    html += '<div class="spell-ribbon">SPELL</div>';
  }
  return html + '</div>';
};

function gemsHTML(h) {
  var out = '';
  for (var i = 0; i < h.maxEnergy; i++) out += '<span class="gem' + (i < h.energy ? '' : ' spent') + '"></span>';
  return out || '<span class="gem spent"></span>';
}

EF.heroPanelHTML = function (ui, side) {
  var g = ui.g, h = g[side];
  var isEnemy = side === 'enemy';
  var name = isEnemy ? g.opponent.name : 'You — the Lantern Keeper';
  var title = isEnemy ? g.opponent.title : 'Keeper of the ninth lantern';
  var face = isEnemy ? g.opponent.face : 'keeper';
  var color = isEnemy ? g.opponent.color : '#14655a';
  var targetable = ui.targets && ui.targets.indexOf('hero:' + side) >= 0;
  return '<div class="hero-panel' + (targetable ? ' targetable' : '') + '" id="' + side + '-hero" data-hero="' + side + '"' +
    (targetable ? ' data-action="target" data-target="hero:' + side + '"' : '') + '>' +
    '<div class="portrait">' + EF.portraitSVG(face, color) + '</div>' +
    '<div class="hero-meta"><div class="hero-name">' + esc(name) + '</div>' +
    '<div class="hero-title">' + esc(title) + '</div>' +
    '<div class="hp-row"><span class="hp-badge">♥ ' + h.hp + '</span>' +
    '<div class="hp-bar"><div class="hp-fill" style="width:' + Math.max(0, h.hp / h.maxHp * 100) + '%"></div></div></div>' +
    '<div class="energy-row">' + gemsHTML(h) + '<span class="energy-num">◆ ' + h.energy + '/' + h.maxEnergy + ' Energy</span></div>' +
    '</div></div>';
};

EF.boardHTML = function (ui, side) {
  var g = ui.g;
  return g[side].board.map(function (c) {
    var cls = '';
    if (c.sick) cls += ' sick';
    if (side === 'player' && ui.phase === 'player' && EF.canAttack(c)) cls += ' ready';
    if (ui.selectedUid === c.uid) cls += ' selected';
    if (ui.targets && ui.targets.indexOf(c.uid) >= 0) cls += ' targetable';
    if (ui.justPlayed && ui.justPlayed[c.uid]) cls += ' pop-in';
    if (g[side].resonated[EF.CARDS[c.cardId].suit]) cls += ' resonated';
    var attrs = 'data-uid="' + c.uid + '"';
    if (ui.targets && ui.targets.indexOf(c.uid) >= 0) attrs += ' data-action="target" data-target="' + c.uid + '"';
    else if (side === 'player') attrs += ' data-action="creature" data-uid2="' + c.uid + '"';
    return EF.cardHTML(c.cardId, { atk: c.atk, hp: c.hp, maxHp: c.maxHp, cls: cls, attrs: attrs });
  }).join('');
};

EF.handHTML = function (ui) {
  var g = ui.g, n = g.player.hand.length;
  return g.player.hand.map(function (cardId, i) {
    var card = EF.CARDS[cardId];
    var mid = (n - 1) / 2, off = i - mid;
    var cls = '';
    if (ui.phase === 'player' && !EF.playProblem(g, 'player', i)) {
      cls += ' playable';
      // A second card of a suit already played this turn will resonate.
      if ((g.player.suitsPlayed[card.suit] || 0) === 1 && !g.player.resonated[card.suit]) cls += ' res-ready';
    }
    if (card.cost > g.player.energy) cls += ' unaffordable';
    if (ui.targetingHand === i) cls += ' targeting';
    if (ui.focusHand === i) cls += ' focused';
    var style = 'transform:rotate(' + (off * 3.4) + 'deg) translateY(' + (Math.abs(off) * 7) + 'px);z-index:' + (10 + i);
    return EF.cardHTML(cardId, { cls: cls, style: style,
      attrs: 'data-action="hand" data-index="' + i + '"' })
      .replace('</div>', '<span class="key-hint">' + (i + 1) + '</span></div>');
  }).join('');
};

// The always-on one-line Resonance reminder above the player's hand. It
// names the suit that is one card away from resonating, and any suit that
// has already resonated this turn.
EF.resonanceLineHTML = function (ui) {
  var g = ui.g, ready = null, fired = [];
  ['ember', 'tide', 'gale', 'grove'].forEach(function (s) {
    if (g.player.resonated[s]) fired.push(s);
    else if ((g.player.suitsPlayed[s] || 0) === 1 && ui.phase === 'player' &&
             g.player.hand.some(function (id, i) {
               return EF.CARDS[id].suit === s && !EF.playProblem(g, 'player', i);
             })) ready = s;
  });
  var text, cls = '';
  if (ready) {
    var r = EF.SUITS[ready];
    text = r.glyph + ' <b>' + r.name + ' Resonance ready</b> — play another ' + r.name +
      ' card: your ' + r.name + ' creatures gain +1/+1';
    cls = ' ready';
  } else {
    text = '✦ <b>Resonance</b> — the 2nd card of one suit in a turn gives its creatures +1/+1';
  }
  if (fired.length) {
    text += ' &nbsp;·&nbsp; ' + fired.map(function (s) {
      return EF.SUITS[s].glyph + ' ' + EF.SUITS[s].name + ' fired ✓';
    }).join(' ');
  }
  return '<div id="resonance-line" class="' + cls + '">' + text + '</div>';
};

EF.battleHTML = function (ui) {
  var g = ui.g, camp = ui.campaign;
  var ladder = EF.OPPONENTS.map(function (o, i) {
    var cls = i < camp.wins ? 'done' : (i === g.duelIndex ? 'now' : '');
    var mark = i < camp.wins ? '✓ beaten' : (i === g.duelIndex ? '♥ ' + g.enemy.hp : '♥ ' + o.hp);
    return '<div class="rung ' + cls + '"><span>' + (i + 1) + '. ' + esc(o.name) + '</span><span>' + mark + '</span></div>';
  }).join('');
  var backs = g.enemy.hand.map(function (_, i) {
    var mid = (g.enemy.hand.length - 1) / 2;
    return '<div class="card-back" style="transform:rotate(' + ((i - mid) * 4) + 'deg) translateY(' + Math.abs(i - mid) * 3 + 'px)">✦</div>';
  }).join('');
  var resPips = ['ember', 'tide', 'gale', 'grove'].map(function (s) {
    var lit = g.player.resonated[s] || (g.player.suitsPlayed[s] || 0) >= 1;
    return '<div class="res-pip' + (lit ? ' lit' : '') + '" title="' + EF.SUITS[s].name + ' Resonance" ' +
      'style="' + (lit ? 'background:' + EF.SUITS[s].color : '') + '">' + EF.SUITS[s].glyph + '</div>';
  }).join('');
  var logLines = g.log.slice(-5).map(function (l) {
    return '<div' + (l.indexOf('Resonance!') >= 0 ? ' class="res-log"' : '') + '>' + esc(l) + '</div>';
  }).join('');
  var turnText = g.winner ? 'The duel is decided'
    : ui.phase === 'enemy' ? '⏳ ' + g.opponent.name + '’s turn…'
    : '▶ YOUR TURN · ◆ ' + g.player.energy + '/' + g.player.maxEnergy + ' Energy · Round ' + g.turn;
  var turnCls = g.winner ? '' : (ui.phase === 'enemy' ? ' enemy-turn' : ' your-turn');
  return '' +
  '<div id="topbar">' +
    '<div id="ladder"><h3>✦ EMBERFALL DUELS</h3>' + ladder +
      '<div class="score">★ Score ' + camp.score + '</div></div>' +
    EF.heroPanelHTML(ui, 'enemy') +
    '<div id="enemy-hand"><div class="fan">' + backs + '</div>' +
      '<div class="hand-count">Opponent hand · ' + g.enemy.hand.length + ' cards · deck ' + g.enemy.deck.length + '</div></div>' +
    '<div id="top-buttons">' +
      '<button class="icon-btn" data-action="help" title="How to play (H)">?</button>' +
      '<button class="icon-btn" data-action="mute" title="Sound on/off (M)">' + (EF.sound.isMuted() ? '🔇' : '🔊') + '</button>' +
      '<button class="icon-btn" data-action="pause" title="Pause (P)">⏸</button>' +
    '</div></div>' +
  '<div class="board" id="enemy-board" data-empty="— ' + esc(g.opponent.name) + ' has no creatures —">' + EF.boardHTML(ui, 'enemy') + '</div>' +
  '<div id="log"><h4>TAVERN LOG</h4>' + logLines + '</div>' +
  '<div id="hint">' + ui.hint + '</div>' +
  '<div id="midline"><div id="resonance-pips">' + resPips + '</div>' +
    '<div id="turn-banner" class="' + turnCls + '">' + esc(turnText) + '</div></div>' +
  '<div class="board" id="player-board" data-empty="— your creatures take the table here —">' + EF.boardHTML(ui, 'player') + '</div>' +
  EF.resonanceLineHTML(ui) +
  '<div id="bottombar">' + EF.heroPanelHTML(ui, 'player') +
    '<div id="player-hand">' + EF.handHTML(ui) + '</div>' +
    '<div id="turn-controls"><div id="deck-info">🂠 Your deck: ' + g.player.deck.length + ' cards<br>Hand: ' + g.player.hand.length + '/8</div>' +
    '<button id="end-turn" data-action="end-turn"' + (ui.phase === 'player' && !g.winner ? '' : ' disabled') +
      '>End Turn<span class="sub">SPACE</span></button></div>' +
  '</div>';
};

EF.titleHTML = function () {
  var fan = ['ember-fox', 'tide-oracle', 'ninth-lantern', 'sky-lancer', 'thorn-dryad'];
  var cards = fan.map(function (id, i) {
    var off = i - 2;
    return EF.cardHTML(id, { style: 'transform:rotate(' + off * 7 + 'deg) translateY(' + Math.abs(off) * 10 + 'px);z-index:' + (10 - Math.abs(off)) });
  }).join('');
  var ladder = EF.OPPONENTS.map(function (o, i) {
    return (i ? '<div class="ladder-arrow">➜</div>' : '') +
      '<div class="ladder-card"><div class="step">DUEL ' + ['I', 'II', 'III'][i] + '</div>' +
      '<div class="portrait">' + EF.portraitSVG(o.face, o.color) + '</div>' +
      '<div class="n">' + esc(o.name) + '</div><div class="t">' + esc(o.title.split(' — ')[1] || o.title) + '</div>' +
      '<div class="h">♥ ' + o.hp + ' life</div></div>';
  }).join('');
  var suits = [['ember', 'burn'], ['tide', 'draw &amp; drain'],
               ['gale', 'speed'], ['grove', 'guard &amp; mend']].map(function (p) {
    var s = EF.SUITS[p[0]];
    return '<span class="suit-chip" style="border-color:' + s.color + ';color:' + s.glow + '">' +
      s.glyph + ' ' + s.name.toUpperCase() + ' <em>' + p[1] + '</em></span>';
  }).join('');
  return '<div class="overlay"><div class="panel" style="width:780px">' +
    '<h1>EMBERFALL DUELS</h1>' +
    '<div class="suit-chips">' + suits + '</div>' +
    '<p class="tagline">A card game of the four suits. Play two cards of one suit in a turn to wake its <b>Resonance</b> (+1/+1).</p>' +
    '<div class="title-cards">' + cards + '</div>' +
    '<p class="loop-line">✦ Beat all <b>three duelists</b> in a row — your life carries over, mended by 10 between duels ✦</p>' +
    '<div class="ladder-cards">' + ladder + '</div>' +
    '<button class="big-btn" data-action="start">⚔ &nbsp;Take Your Seat</button>' +
    '<button class="ghost-btn" data-action="help">How to Play</button>' +
    '<p class="tagline" style="font-size:13.5px">Mouse or keys 1–8 · Space ends turn · H help · M mute</p>' +
    '</div></div>';
};

EF.helpHTML = function () {
  return '<div class="overlay"><div class="panel" style="width:700px"><h2>How to Play</h2>' +
  '<div class="help-body">' +
  '<p><b>Goal.</b> Beat all three duelists. Reduce the enemy hero to ♥ 0 before they do the same to you. Your life carries between duels, mended by 10.</p>' +
  '<p><b>Energy.</b> You gain one more energy crystal each turn (up to 10) and draw a card. Click a glowing card in your hand to play it; spells that need a target then light up their targets.</p>' +
  '<p><b>Creatures</b> wait a turn before attacking unless they have <b>Swift</b>. <b>Guard</b> creatures must be attacked first. <b>Drain</b> heals your hero for the damage dealt. Click a ready creature, then click its target.</p>' +
  '<p><b>Resonance.</b> The second card you play of one suit in a single turn makes every creature of that suit gain +1/+1 — the pips by the turn banner track your suits.</p>' +
  '<div class="keys"><span>1 – 8</span><span>play that card from your hand</span>' +
  '<span>Tab / Enter</span><span>cycle targets, confirm</span>' +
  '<span>Space</span><span>end your turn</span>' +
  '<span>H · P · M</span><span>help · pause · mute</span><span>Esc</span><span>cancel / close</span></div>' +
  '</div><button class="big-btn" data-action="close-overlay">Back to the Table</button></div></div>';
};

EF.endHTML = function (ui) {
  var camp = ui.campaign, g = ui.g;
  var stats = '<div class="stats-row">' +
    '<div class="stat"><div class="v">' + camp.score + '</div><div class="k">Score</div></div>' +
    '<div class="stat"><div class="v">' + camp.damageDealt + '</div><div class="k">Damage dealt</div></div>' +
    '<div class="stat"><div class="v">' + camp.resonances + '</div><div class="k">Resonances</div></div>' +
    '<div class="stat"><div class="v">' + camp.cardsPlayed + '</div><div class="k">Cards played</div></div></div>';
  if (ui.screen === 'duelwon') {
    var next = EF.OPPONENTS[g.duelIndex + 1];
    return '<div class="overlay"><div class="panel"><div class="suit-row" style="color:#ffd98a">✦ ✦ ✦</div>' +
      '<h2>' + esc(g.opponent.name) + ' Yields!</h2>' +
      '<p class="taunt">The tavern roars. Your life is mended by 10 — next across the table: <b>' + esc(next.name) + '</b>.</p>' +
      '<p class="taunt">' + esc(next.taunt) + '</p>' + stats +
      '<button class="big-btn" data-action="next-duel">⚔ &nbsp;Face ' + esc(next.name) + '</button></div></div>';
  }
  if (ui.screen === 'victory') {
    return '<div class="overlay"><div class="panel"><div class="suit-row">' +
      '<span style="color:#ff8a7a">♥</span><span style="color:#8fc2ff">♠</span><span style="color:#ffd98a">♦</span><span style="color:#9fe8c4">♣</span></div>' +
      '<h2>🏆 Champion of the<br>Ninth Lantern!</h2>' +
      '<p class="taunt">The Hollow King bows, and the last lantern is lit in your honour. The table is yours.</p>' + stats +
      '<button class="big-btn" data-action="restart">Play Again</button>' +
      '<button class="ghost-btn" data-action="to-title">Title Screen</button></div></div>';
  }
  return '<div class="overlay"><div class="panel"><div class="suit-row" style="color:#8a97a5">♥ ♠ ♦ ♣</div>' +
    '<h2>The Lantern Goes Dark…</h2>' +
    '<p class="taunt">' + esc(g.opponent.name) + ' sweeps the coins into a neat pile. ' + esc(g.opponent.taunt) + '</p>' + stats +
    '<button class="big-btn" data-action="retry-duel">↻ &nbsp;Rematch ' + esc(g.opponent.name) + '</button>' +
    '<button class="ghost-btn" data-action="restart">New Campaign</button></div></div>';
};

EF.pauseHTML = function () {
  return '<div class="overlay"><div class="panel" style="width:460px"><h2>⏸ Paused</h2>' +
    '<p class="taunt">The tavern holds its breath.</p>' +
    '<button class="big-btn" data-action="close-overlay">Resume</button><br>' +
    '<button class="ghost-btn" data-action="restart">Restart Campaign</button>' +
    '<button class="ghost-btn" data-action="to-title">Title Screen</button></div></div>';
};

// ---- effects layer ----
EF.fx = {
  layer: function () { return document.querySelector('.fx-layer'); },
  floatAt: function (x, y, text, cls) {
    var el = document.createElement('div');
    el.className = 'float-num ' + cls; el.textContent = text;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    EF.fx.layer().appendChild(el);
    setTimeout(function () { el.remove(); }, 1200);
  },
  sparks: function (x, y, color) {
    for (var i = 0; i < 14; i++) {
      var s = document.createElement('div');
      s.className = 'spark'; s.style.background = color;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      var ang = Math.random() * Math.PI * 2, dist = 34 + Math.random() * 62;
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      EF.fx.layer().appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 850); })(s);
    }
  },
  banner: function (text, color) {
    var b = document.getElementById('banner');
    b.textContent = text; b.style.color = color || '#fff3d6';
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }
};
