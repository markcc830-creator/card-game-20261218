// Emberfall Duels — the rules engine. No DOM in here: it mutates one state
// object and records events, so the renderer (and a headless test) can follow.
'use strict';
var EF = window.EF || (window.EF = {});

// Small seeded RNG so screenshot setups and tests are reproducible.
EF.makeRng = function (seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
EF.rng = EF.makeRng((Date.now() % 2147483647) + 7);

var uidCounter = 1;
function shuffled(ids) {
  var a = ids.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(EF.rng() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function hero(hp) {
  return { hp: hp, maxHp: hp, energy: 0, maxEnergy: 0, hand: [], board: [], deck: [],
           fatigue: 0, suitsPlayed: {}, resonated: {} };
}

EF.newCampaign = function () {
  return { duel: 0, score: 0, wins: 0, damageDealt: 0, cardsPlayed: 0, resonances: 0 };
};

// Start duel `index` of the campaign. Player life carries over, mended by 10.
EF.startDuel = function (campaign, index, carriedHp) {
  var opp = EF.OPPONENTS[index];
  var g = {
    campaign: campaign, duelIndex: index, opponent: opp, turn: 0,
    phase: 'player', winner: null, events: [], log: [],
    player: hero(30), enemy: hero(opp.hp)
  };
  if (carriedHp != null) g.player.hp = Math.min(30, carriedHp + 10);
  g.player.deck = shuffled(EF.PLAYER_DECK);
  g.enemy.deck = shuffled(opp.deck);
  EF.drawCards(g, 'player', 4);
  EF.drawCards(g, 'enemy', 4);
  EF.beginTurn(g, 'player');
  EF.say(g, 'Duel ' + (index + 1) + ': ' + opp.name + ' takes the far chair.');
  return g;
};

EF.say = function (g, text) { g.log.push(text); if (g.log.length > 40) g.log.shift(); };
EF.emit = function (g, ev) { g.events.push(ev); };
EF.other = function (side) { return side === 'player' ? 'enemy' : 'player'; };

EF.drawCards = function (g, side, n) {
  var h = g[side];
  for (var i = 0; i < n; i++) {
    if (h.deck.length === 0) {
      h.fatigue += 1;
      EF.damageHero(g, side, h.fatigue, 'fatigue');
      EF.say(g, (side === 'player' ? 'Your' : 'Their') + ' deck is empty — fatigue bites for ' + h.fatigue + '.');
    } else if (h.hand.length < 8) {
      h.hand.push(h.deck.pop());
      EF.emit(g, { type: 'draw', side: side });
    } else {
      h.deck.pop();
      EF.say(g, 'A card burns away — hand is full.');
    }
    if (g.winner) return;
  }
};

EF.beginTurn = function (g, side) {
  var h = g[side];
  if (side === 'player') g.turn += 1;
  h.maxEnergy = Math.min(10, h.maxEnergy + 1);
  h.energy = h.maxEnergy;
  h.suitsPlayed = {}; h.resonated = {};
  h.board.forEach(function (c) { c.sick = false; c.attacked = false; });
  EF.emit(g, { type: 'turn', side: side });
  EF.drawCards(g, side, 1);
};

EF.findCreature = function (g, uid) {
  var found = null;
  ['player', 'enemy'].forEach(function (side) {
    g[side].board.forEach(function (c) { if (c.uid === uid) found = { side: side, creature: c }; });
  });
  return found;
};

EF.damageHero = function (g, side, amount, source) {
  if (amount <= 0 || g.winner) return;
  var h = g[side];
  h.hp -= amount;
  if (side === 'enemy') { g.campaign.damageDealt += amount; g.campaign.score += amount * 10; }
  EF.emit(g, { type: 'heroDamage', side: side, amount: amount, source: source || '' });
  if (h.hp <= 0) {
    h.hp = 0;
    g.winner = EF.other(side);
    g.phase = 'over';
    if (g.winner === 'player') { g.campaign.wins += 1; g.campaign.score += 250 + g.player.hp * 10; }
    EF.emit(g, { type: 'gameOver', winner: g.winner });
  }
};

EF.healHero = function (g, side, amount) {
  var h = g[side];
  var healed = Math.min(amount, h.maxHp - h.hp);
  h.hp += healed;
  if (healed > 0) EF.emit(g, { type: 'heroHeal', side: side, amount: healed });
  return healed;
};

EF.damageCreature = function (g, uid, amount) {
  var f = EF.findCreature(g, uid);
  if (!f || amount <= 0) return;
  f.creature.hp -= amount;
  EF.emit(g, { type: 'creatureDamage', uid: uid, amount: amount });
  EF.sweepDead(g);
};

EF.sweepDead = function (g) {
  ['player', 'enemy'].forEach(function (side) {
    var dead = g[side].board.filter(function (c) { return c.hp <= 0; });
    dead.forEach(function (c) {
      EF.emit(g, { type: 'creatureDies', uid: c.uid, side: side, name: EF.CARDS[c.cardId].name });
      EF.say(g, EF.CARDS[c.cardId].name + ' falls.');
    });
    g[side].board = g[side].board.filter(function (c) { return c.hp > 0; });
  });
};

// Can this hand card be played right now? Returns '' or the reason it cannot.
EF.playProblem = function (g, side, handIndex) {
  var h = g[side];
  var card = EF.CARDS[h.hand[handIndex]];
  if (!card) return 'No card there.';
  if (g.winner) return 'The duel is over.';
  if (card.cost > h.energy) return 'Not enough energy.';
  if (card.kind === 'creature' && h.board.length >= 5) return 'Your side of the table is full.';
  if (card.kind === 'spell' && card.target === 'creature' &&
      g.player.board.length + g.enemy.board.length === 0) return 'No creature to target.';
  return '';
};

// Play a card. target: null, 'hero:player' / 'hero:enemy', or a creature uid.
EF.playCard = function (g, side, handIndex, target) {
  var problem = EF.playProblem(g, side, handIndex);
  if (problem) return problem;
  var h = g[side], foe = EF.other(side);
  var cardId = h.hand.splice(handIndex, 1)[0];
  var card = EF.CARDS[cardId];
  h.energy -= card.cost;
  if (side === 'player') g.campaign.cardsPlayed += 1;
  EF.emit(g, { type: 'play', side: side, cardId: cardId });
  EF.say(g, (side === 'player' ? 'You play ' : g.opponent.name + ' plays ') + card.name + '.');

  var played = null;
  if (card.kind === 'creature') {
    played = { uid: uidCounter++, cardId: cardId, atk: card.atk, hp: card.hp, maxHp: card.hp,
               sick: card.kw.indexOf('swift') < 0, attacked: false, bornTurn: g.turn };
    h.board.push(played);
    if (card.bc === 'ping') EF.damageHero(g, foe, 1, card.name);
    else if (card.bc === 'draw') EF.drawCards(g, side, 1);
    else if (card.bc === 'energy') { h.energy += 1; EF.emit(g, { type: 'energy', side: side }); }
  } else {
    EF.castSpell(g, side, card, target);
  }
  EF.checkResonance(g, side, card, played);
  return '';
};

EF.castSpell = function (g, side, card, target) {
  var foe = EF.other(side);
  function hit(t, amount) {
    if (t === 'hero:player' || t === 'hero:enemy') EF.damageHero(g, t.slice(5), amount, card.name);
    else if (t != null) EF.damageCreature(g, t, amount);
  }
  switch (card.fx) {
    case 'strike3': hit(target, 3); break;
    case 'strike4c': hit(target, 4); break;
    case 'volley': hit(target, 2); EF.drawCards(g, side, 1); break;
    case 'wildfire':
      g[foe].board.slice().forEach(function (c) { c.hp -= 2; EF.emit(g, { type: 'creatureDamage', uid: c.uid, amount: 2 }); });
      EF.sweepDead(g); break;
    case 'draw2': EF.drawCards(g, side, 2); break;
    case 'mend': EF.healHero(g, side, 6); break;
    case 'dawn': EF.healHero(g, side, 8); EF.drawCards(g, side, 1); break;
    case 'energy2': g[side].energy += 2; EF.emit(g, { type: 'energy', side: side }); break;
    case 'rally':
      g[side].board.forEach(function (c) { c.atk += 1; c.hp += 1; c.maxHp += 1; });
      EF.emit(g, { type: 'rally', side: side }); break;
  }
};

// Second card of one suit in a turn resonates: that suit's creatures grow.
EF.checkResonance = function (g, side, card, played) {
  var h = g[side];
  h.suitsPlayed[card.suit] = (h.suitsPlayed[card.suit] || 0) + 1;
  if (h.suitsPlayed[card.suit] >= 2 && !h.resonated[card.suit]) {
    h.resonated[card.suit] = true;
    var grown = 0;
    h.board.forEach(function (c) {
      if (EF.CARDS[c.cardId].suit === card.suit) { c.atk += 1; c.hp += 1; c.maxHp += 1; grown += 1; }
    });
    if (grown === 0 && played) { played.atk += 1; played.hp += 1; played.maxHp += 1; grown = 1; }
    if (side === 'player') { g.campaign.resonances += 1; g.campaign.score += 40; }
    var suit = EF.SUITS[card.suit];
    EF.emit(g, { type: 'resonance', side: side, suit: card.suit, grown: grown });
    EF.say(g, suit.glyph + ' ' + suit.name + ' Resonance! ' + (grown ? grown + ' creature(s) gain +1/+1.' : 'The table hums.'));
  }
};

EF.canAttack = function (creature) { return !creature.sick && !creature.attacked && creature.atk > 0; };

// Legal attack targets for a side, honouring Guard.
EF.attackTargets = function (g, side) {
  var foe = g[EF.other(side)];
  var guards = foe.board.filter(function (c) { return EF.CARDS[c.cardId].kw.indexOf('guard') >= 0; });
  if (guards.length) return guards.map(function (c) { return c.uid; });
  return foe.board.map(function (c) { return c.uid; }).concat(['hero:' + EF.other(side)]);
};

// Attack with a creature. target: 'hero:enemy' etc. or a creature uid.
EF.attack = function (g, side, attackerUid, target) {
  if (g.winner) return 'The duel is over.';
  var f = EF.findCreature(g, attackerUid);
  if (!f || f.side !== side) return 'That creature is not yours.';
  var atk = f.creature;
  if (!EF.canAttack(atk)) return atk.sick ? 'It just arrived — it attacks next turn.' : 'It has already attacked.';
  if (EF.attackTargets(g, side).indexOf(target) < 0) return 'A Guard creature blocks the way.';
  atk.attacked = true;
  EF.emit(g, { type: 'attack', side: side, uid: attackerUid, target: target });
  var drain = EF.CARDS[atk.cardId].kw.indexOf('drain') >= 0;
  if (typeof target === 'string') {
    EF.damageHero(g, target.slice(5), atk.atk, EF.CARDS[atk.cardId].name);
    if (drain) EF.healHero(g, side, atk.atk);
    EF.say(g, EF.CARDS[atk.cardId].name + ' strikes the hero for ' + atk.atk + '.');
  } else {
    var d = EF.findCreature(g, target).creature;
    var dealt = atk.atk, taken = d.atk;
    d.hp -= dealt; atk.hp -= taken;
    EF.emit(g, { type: 'creatureDamage', uid: target, amount: dealt });
    if (taken > 0) EF.emit(g, { type: 'creatureDamage', uid: attackerUid, amount: taken });
    if (drain) EF.healHero(g, side, dealt);
    EF.say(g, EF.CARDS[atk.cardId].name + ' trades blows with ' + EF.CARDS[d.cardId].name + '.');
    EF.sweepDead(g);
  }
  return '';
};

// ---- The opponent's brain: one visible action per call, false when done. ----
EF.aiStep = function (g) {
  if (g.winner) return false;
  var h = g.enemy, me = g.player;
  // 1) Removal / burn spells with a worthwhile target.
  for (var i = 0; i < h.hand.length; i++) {
    var card = EF.CARDS[h.hand[i]];
    if (card.kind !== 'spell' || EF.playProblem(g, 'enemy', i)) continue;
    var target = EF.aiSpellTarget(g, card);
    if (target !== undefined) { EF.playCard(g, 'enemy', i, target); return true; }
  }
  // 2) Play the most expensive affordable creature (or a value spell).
  var best = -1, bestCost = -1;
  for (var j = 0; j < h.hand.length; j++) {
    var c2 = EF.CARDS[h.hand[j]];
    if (EF.playProblem(g, 'enemy', j)) continue;
    var want = c2.kind === 'creature' ||
      (c2.fx === 'draw2' && h.hand.length <= 5) ||
      (c2.fx === 'mend' && h.hp <= h.maxHp - 6) ||
      (c2.fx === 'dawn' && h.hp <= h.maxHp - 8) ||
      (c2.fx === 'rally' && h.board.length >= 2) ||
      (c2.fx === 'energy2' && h.hand.some(function (id) { return EF.CARDS[id].cost === h.energy + 1 || EF.CARDS[id].cost === h.energy + 2; }));
    if (want && c2.cost > bestCost) { best = j; bestCost = c2.cost; }
  }
  if (best >= 0) { EF.playCard(g, 'enemy', best, null); return true; }
  // 3) Attack with anything ready.
  for (var k = 0; k < h.board.length; k++) {
    var creature = h.board[k];
    if (!EF.canAttack(creature)) continue;
    var t = EF.aiAttackTarget(g, creature);
    if (t !== null) { EF.attack(g, 'enemy', creature.uid, t); return true; }
    creature.attacked = true; // holds back rather than suiciding pointlessly
  }
  return false;
};

EF.aiSpellTarget = function (g, card) {
  var me = g.player, h = g.enemy;
  var damage = card.fx === 'strike3' ? 3 : card.fx === 'strike4c' ? 4 : card.fx === 'volley' ? 2 : 0;
  if (card.fx === 'wildfire') {
    var kills = me.board.filter(function (c) { return c.hp <= 2; }).length;
    return (me.board.length >= 3 || kills >= 2) ? null : undefined;
  }
  if (!damage) return undefined;
  if (me.hp <= damage && card.target === 'any') return 'hero:player'; // lethal burn
  var prey = me.board.filter(function (c) { return c.hp <= damage && c.atk >= 3; })
                     .sort(function (a, b) { return b.atk - a.atk; })[0];
  if (prey) return prey.uid;
  if (card.fx === 'volley' && h.hand.length <= 4) return 'hero:player';
  return undefined;
};

EF.aiAttackTarget = function (g, creature) {
  var targets = EF.attackTargets(g, 'enemy');
  var heroTarget = targets.indexOf('hero:player') >= 0;
  if (heroTarget && g.player.hp <= creature.atk) return 'hero:player'; // lethal
  var trades = targets.filter(function (t) { return typeof t === 'number'; })
    .map(function (uid) { return EF.findCreature(g, uid).creature; })
    .filter(function (d) { return d.hp <= creature.atk && (creature.hp > d.atk || d.atk >= 4); })
    .sort(function (a, b) { return b.atk - a.atk; });
  if (trades.length) return trades[0].uid;
  if (heroTarget) {
    // Race, unless far behind on board and low on life.
    var myPower = g.enemy.board.reduce(function (s, c) { return s + c.atk; }, 0);
    var theirPower = g.player.board.reduce(function (s, c) { return s + c.atk; }, 0);
    if (g.enemy.hp > 10 || myPower >= theirPower) return 'hero:player';
    var anyTrade = targets.filter(function (t) { return typeof t === 'number'; })[0];
    return anyTrade != null ? anyTrade : 'hero:player';
  }
  return targets[0] != null ? targets[0] : null; // must chew through a Guard
};
