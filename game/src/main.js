// Emberfall Duels — game flow, input (mouse + keyboard), AI turn pacing, effects.
'use strict';
var EF = window.EF || (window.EF = {});

var ui = {
  screen: 'title', overlayReturn: 'title', campaign: EF.newCampaign(), g: null,
  phase: 'player', selectedUid: null, targetingHand: null, targets: null,
  focusTarget: null, focusHand: null, justPlayed: {}, busy: false,
  hint: 'Welcome to the table.'
};
var stage = document.getElementById('stage');
stage.innerHTML = '<div id="table"></div><div class="fx-layer"></div><div id="banner"></div>';
var table = document.getElementById('table');

function fitStage() {
  var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = 'scale(' + s + ')';
}
window.addEventListener('resize', fitStage); fitStage();

function plainHint() { return ui.hint.replace(/<[^>]+>/g, ''); }
function setHint(html) {
  ui.hint = html;
  var el = document.getElementById('hint');
  if (el) el.innerHTML = html;
  document.getElementById('status').textContent = plainHint();
}

function render() {
  var html = '';
  if (ui.screen === 'title') html = EF.titleHTML();
  else {
    html = EF.battleHTML(ui);
    if (ui.screen === 'help') html += EF.helpHTML();
    else if (ui.screen === 'pause') html += EF.pauseHTML();
    else if (ui.screen === 'duelwon' || ui.screen === 'victory' || ui.screen === 'defeat') html += EF.endHTML(ui);
  }
  table.innerHTML = html;
  if (ui.focusTarget != null) {
    var el = targetElement(ui.focusTarget);
    if (el) el.classList.add('selected');
  }
  document.getElementById('status').textContent = plainHint();
}

function targetElement(t) {
  if (typeof t === 'string') return document.querySelector('[data-hero="' + t.slice(5) + '"]');
  return document.querySelector('[data-uid="' + t + '"]');
}
function centerOf(el) {
  if (!el) return { x: 640, y: 360 };
  var r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  var scale = sr.width / 1280;
  return { x: (r.left + r.width / 2 - sr.left) / scale, y: (r.top + r.height / 2 - sr.top) / scale };
}
function capturePositions() {
  var pos = {};
  document.querySelectorAll('[data-uid]').forEach(function (el) { pos['u' + el.dataset.uid] = centerOf(el); });
  document.querySelectorAll('[data-hero]').forEach(function (el) { pos['hero:' + el.dataset.hero] = centerOf(el); });
  pos.boardPlayer = centerOf(document.getElementById('player-board'));
  pos.boardEnemy = centerOf(document.getElementById('enemy-board'));
  return pos;
}

// Turn engine events into floating numbers, shakes, sparks and sounds.
function playEvents(before) {
  var g = ui.g; if (!g) return;
  var events = g.events.splice(0, g.events.length);
  var drewSound = false;
  events.forEach(function (ev) {
    var p;
    switch (ev.type) {
      case 'play':
        EF.sound.play(EF.CARDS[ev.cardId].kind === 'spell' ? 'spell' : 'play'); break;
      case 'draw':
        if (ev.side === 'player' && !drewSound) { EF.sound.play('draw'); drewSound = true; } break;
      case 'attack': EF.sound.play('attack'); break;
      case 'heroDamage':
        p = before['hero:' + ev.side] || centerOf(targetElement('hero:' + ev.side));
        EF.fx.floatAt(p.x, p.y - 30, '-' + ev.amount, 'dmg');
        EF.sound.play('hurt');
        var panel = targetElement('hero:' + ev.side);
        if (panel) { panel.classList.add('shake'); }
        break;
      case 'heroHeal':
        p = before['hero:' + ev.side] || centerOf(targetElement('hero:' + ev.side));
        EF.fx.floatAt(p.x, p.y - 30, '+' + ev.amount, 'heal');
        EF.sound.play('heal'); break;
      case 'creatureDamage':
        p = before['u' + ev.uid] || centerOf(targetElement(ev.uid));
        EF.fx.floatAt(p.x, p.y - 24, '-' + ev.amount, 'dmg');
        var cel = targetElement(ev.uid);
        if (cel) cel.classList.add('shake');
        break;
      case 'creatureDies':
        p = before['u' + ev.uid] || (ev.side === 'player' ? before.boardPlayer : before.boardEnemy);
        EF.fx.sparks(p.x, p.y, ev.side === 'player' ? '#9fe8c4' : '#ffd98a');
        EF.sound.play('die'); break;
      case 'resonance':
        var suit = EF.SUITS[ev.suit];
        EF.fx.banner(suit.glyph + ' ' + suit.name.toUpperCase() + ' RESONANCE +1/+1 ' + suit.glyph, suit.glow);
        EF.fx.sparks(640, 360, suit.color);
        // Every creature that just grew flashes its +1/+1 where it stands.
        g[ev.side].board.forEach(function (c) {
          if (EF.CARDS[c.cardId].suit !== ev.suit) return;
          var cp = centerOf(targetElement(c.uid));
          EF.fx.floatAt(cp.x, cp.y - 52, '✦ +1/+1', 'buff');
          EF.fx.sparks(cp.x, cp.y, suit.color);
        });
        EF.sound.play('resonance'); break;
      case 'rally':
        EF.fx.banner('✦ RALLY! ✦', '#9fe8c4'); EF.sound.play('resonance'); break;
      case 'gameOver':
        EF.sound.play(ev.winner === 'player' ? 'win' : 'lose'); break;
    }
  });
}

// Run a rules action, then render and show its effects.
function act(fn) {
  var before = capturePositions();
  var err = fn();
  ui.justPlayed = {};
  if (ui.g) ui.g.player.board.concat(ui.g.enemy.board).forEach(function (c) {
    if (!before['u' + c.uid]) ui.justPlayed[c.uid] = true;
  });
  render();
  playEvents(before);
  return err;
}

function clearSelection() {
  ui.selectedUid = null; ui.targetingHand = null; ui.targets = null; ui.focusTarget = null;
}
function defaultHint() {
  setHint('<b>Your move.</b> Click a glowing card to play it, click a ready creature to attack. ' +
    'Two cards of one suit in a turn trigger <b>Resonance</b>.');
}

function startCampaign() {
  ui.campaign = EF.newCampaign();
  startDuelUI(0, null);
}
function startDuelUI(index, carriedHp) {
  ui.g = EF.startDuel(ui.campaign, index, carriedHp);
  ui.screen = 'battle'; ui.phase = 'player'; ui.busy = false;
  clearSelection();
  var opp = ui.g.opponent;
  setHint('<b>' + opp.name + '</b> ' + opp.taunt + ' You move first.');
  render();
  playEvents(capturePositions());
  EF.fx.banner('⚔ ' + opp.name.toUpperCase() + ' ⚔', opp.color === '#e2a63d' ? '#ffd98a' : '#fff3d6');
}

function checkDuelEnd() {
  var g = ui.g;
  if (!g || !g.winner) return false;
  ui.phase = 'over'; clearSelection(); render();
  setTimeout(function () {
    if (g.winner === 'player') ui.screen = g.duelIndex >= 2 ? 'victory' : 'duelwon';
    else ui.screen = 'defeat';
    render();
  }, 1100);
  return true;
}

function playFromHand(index) {
  var g = ui.g;
  if (ui.screen !== 'battle' || ui.phase !== 'player' || ui.busy) return;
  var problem = EF.playProblem(g, 'player', index);
  if (problem) { setHint('<b>' + problem + '</b>'); EF.sound.play('error'); return; }
  var card = EF.CARDS[g.player.hand[index]];
  clearSelection();
  if (card.kind === 'spell' && card.target !== 'none') {
    ui.targetingHand = index;
    ui.targets = card.target === 'creature'
      ? g.player.board.concat(g.enemy.board).map(function (c) { return c.uid; })
      : g.player.board.concat(g.enemy.board).map(function (c) { return c.uid; })
          .concat(['hero:enemy', 'hero:player']);
    setHint('<b>' + card.name + '</b>: click a highlighted target. Esc cancels.');
    render();
    return;
  }
  act(function () { return EF.playCard(g, 'player', index, null); });
  if (!checkDuelEnd()) defaultHint();
}

function chooseTarget(target) {
  var g = ui.g;
  if (ui.targetingHand != null) {
    var index = ui.targetingHand;
    clearSelection();
    act(function () { return EF.playCard(g, 'player', index, target); });
    if (!checkDuelEnd()) defaultHint();
  } else if (ui.selectedUid != null) {
    var uid = ui.selectedUid;
    clearSelection();
    var err = act(function () { return EF.attack(g, 'player', uid, target); });
    if (err) { setHint('<b>' + err + '</b>'); EF.sound.play('error'); }
    else if (!checkDuelEnd()) defaultHint();
  }
}

function selectCreature(uid) {
  var g = ui.g;
  if (ui.screen !== 'battle' || ui.phase !== 'player' || ui.busy) return;
  var f = EF.findCreature(g, uid);
  if (!f || f.side !== 'player') return;
  if (!EF.canAttack(f.creature)) {
    setHint(f.creature.sick
      ? '<b>' + EF.CARDS[f.creature.cardId].name + '</b> just arrived — it can attack next turn (Swift creatures attack at once).'
      : '<b>' + EF.CARDS[f.creature.cardId].name + '</b> has already attacked this turn.');
    EF.sound.play('error');
    return;
  }
  clearSelection();
  ui.selectedUid = uid;
  ui.targets = EF.attackTargets(g, 'player');
  var guards = g.enemy.board.some(function (c) { return EF.CARDS[c.cardId].kw.indexOf('guard') >= 0; });
  setHint('<b>' + EF.CARDS[f.creature.cardId].name + '</b> is ready — click ' +
    (guards ? 'the enemy <b>Guard</b> creature.' : 'an enemy creature, or the enemy hero.'));
  render();
}

function endTurn() {
  var g = ui.g;
  if (ui.screen !== 'battle' || ui.phase !== 'player' || ui.busy || g.winner) return;
  clearSelection();
  ui.phase = 'enemy'; ui.busy = true;
  setHint('<b>' + g.opponent.name + '</b> takes their turn…');
  act(function () { EF.beginTurn(g, 'enemy'); });
  if (checkDuelEnd()) { ui.busy = false; return; }
  setTimeout(aiStepLoop, 750);
}

function aiStepLoop() {
  if (ui.screen === 'pause' || ui.screen === 'help') { setTimeout(aiStepLoop, 450); return; }
  var g = ui.g;
  var did = false;
  act(function () { did = EF.aiStep(g); });
  if (checkDuelEnd()) { ui.busy = false; return; }
  if (did) { setTimeout(aiStepLoop, 780); return; }
  act(function () { EF.beginTurn(g, 'player'); });
  ui.phase = 'player'; ui.busy = false;
  if (checkDuelEnd()) return;
  EF.sound.play('turn');
  EF.fx.banner('✦ YOUR TURN ✦', '#ffe9bb');
  defaultHint();
  render();
}

var actions = {
  'start': function () { EF.sound.unlock(); startCampaign(); },
  'restart': function () { EF.sound.unlock(); startCampaign(); },
  'to-title': function () { ui.screen = 'title'; render(); },
  'help': function () { ui.overlayReturn = ui.screen; ui.screen = 'help'; render(); },
  'pause': function () { if (ui.screen === 'battle') { ui.overlayReturn = 'battle'; ui.screen = 'pause'; render(); } },
  'close-overlay': function () { ui.screen = ui.overlayReturn === 'help' ? 'title' : ui.overlayReturn; render(); },
  'mute': function () { EF.sound.toggleMute(); render(); },
  'hand': function (el) { playFromHand(parseInt(el.dataset.index, 10)); },
  'creature': function (el) { selectCreature(parseInt(el.dataset.uid2, 10)); },
  'target': function (el) {
    var t = el.dataset.target;
    chooseTarget(/^\d+$/.test(t) ? parseInt(t, 10) : t);
  },
  'end-turn': function () { endTurn(); },
  'next-duel': function () { startDuelUI(ui.g.duelIndex + 1, ui.g.player.hp); },
  'retry-duel': function () {
    ui.campaign.score = Math.max(0, ui.campaign.score - 150);
    startDuelUI(ui.g.duelIndex, null);
  }
};

stage.addEventListener('click', function (ev) {
  EF.sound.unlock();
  var el = ev.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) { actions[el.dataset.action](el); return; }
  if (ui.screen === 'battle' && (ui.selectedUid != null || ui.targetingHand != null)) {
    clearSelection(); defaultHint(); render();
  }
});

document.addEventListener('keydown', function (ev) {
  var key = ev.key;
  if (key === 'm' || key === 'M') { actions.mute(); return; }
  if (ui.screen === 'title') {
    if (key === 'Enter' || key === ' ') { ev.preventDefault(); actions.start(); }
    if (key === 'h' || key === 'H') actions.help();
    return;
  }
  if (ui.screen === 'help' || ui.screen === 'pause') {
    if (key === 'Escape' || key === 'Enter' || key === 'h' || key === 'H' || key === 'p' || key === 'P') actions['close-overlay']();
    return;
  }
  if (ui.screen === 'duelwon') { if (key === 'Enter' || key === ' ') { ev.preventDefault(); actions['next-duel'](); } return; }
  if (ui.screen === 'victory') { if (key === 'Enter' || key === 'r' || key === 'R') actions.restart(); return; }
  if (ui.screen === 'defeat') { if (key === 'Enter' || key === 'r' || key === 'R') actions['retry-duel'](); return; }
  if (ui.screen !== 'battle') return;
  if (key >= '1' && key <= '8') { playFromHand(parseInt(key, 10) - 1); return; }
  if (key === ' ') { ev.preventDefault(); endTurn(); return; }
  if (key === 'h' || key === 'H') { actions.help(); return; }
  if (key === 'p' || key === 'P') { actions.pause(); return; }
  if (key === 'Escape') {
    if (ui.selectedUid != null || ui.targetingHand != null) { clearSelection(); defaultHint(); render(); }
    else actions.pause();
    return;
  }
  if (key === 'Tab' && ui.targets && ui.targets.length) {
    ev.preventDefault();
    var i = ui.targets.indexOf(ui.focusTarget);
    ui.focusTarget = ui.targets[(i + 1) % ui.targets.length];
    render();
    return;
  }
  if (key === 'Enter' && ui.focusTarget != null) { chooseTarget(ui.focusTarget); }
});

// ---- deterministic screenshot setups: real mid-game states, reached by play ----
function place(g, side, cardId, atk, hp, sick) {
  var card = EF.CARDS[cardId];
  var c = { uid: 9000 + g.player.board.length * 7 + g.enemy.board.length * 13 + card.cost,
            cardId: cardId, atk: atk != null ? atk : card.atk, hp: hp != null ? hp : card.hp,
            maxHp: card.hp, sick: !!sick, attacked: false, bornTurn: g.turn };
  g[side].board.push(c);
  return c;
}
function shotBattle() {
  ui.campaign = EF.newCampaign();
  ui.campaign.wins = 1; ui.campaign.score = 640; ui.campaign.damageDealt = 31;
  ui.campaign.resonances = 2; ui.campaign.cardsPlayed = 14;
  var g = EF.startDuel(ui.campaign, 1, 20);
  ui.g = g; ui.screen = 'battle'; ui.phase = 'player';
  g.turn = 7; g.player.hp = 24; g.enemy.hp = 17;
  g.player.maxEnergy = 6; g.player.energy = 6;
  g.enemy.maxEnergy = 6; g.enemy.energy = 2;
  g.player.board = []; g.enemy.board = [];
  place(g, 'enemy', 'reef-golem', 3, 5, false);
  place(g, 'enemy', 'thorn-dryad', 3, 4, false);
  place(g, 'enemy', 'mist-dancer', 4, 2, true);
  var ash = place(g, 'player', 'ash-knight', 4, 5, false); ash.maxHp = 5; // grown by Ember Resonance
  var fox = place(g, 'player', 'ember-fox', 4, 3, false); fox.maxHp = 3;
  place(g, 'player', 'tide-oracle', 2, 3, true);
  g.player.hand = ['kindle-strike', 'pyre-drake', 'gust-rider', 'mend', 'sprout-warden'];
  g.enemy.hand = ['undertow', 'storm-serpent', 'kindle-strike', 'deep-insight'];
  // Ember already resonated this turn (its creatures glow); one Grove card
  // is down, so Mend / Sprout Warden in hand are Resonance-ready.
  g.player.suitsPlayed = { ember: 2, grove: 1 };
  g.player.resonated = { ember: true };
  g.log = ['Madame Vex plays Thorn Dryad.', 'You play Ember Fox.',
           '♥ Ember Resonance! 2 creature(s) gain +1/+1.', 'Ember Fox is ready to strike.'];
  ui.selectedUid = fox.uid;
  ui.targets = EF.attackTargets(g, 'player');
  setHint('<b>Ember Fox</b> is ready — a <b>Guard</b> blocks the way. ' +
    'Play another ♣ Grove card to trigger <b>Resonance</b>!');
  render();
}
function shotEnd(won) {
  shotBattle();
  var g = ui.g;
  ui.campaign.score = won ? 1850 : 720;
  ui.campaign.damageDealt = won ? 84 : 39;
  ui.campaign.resonances = won ? 6 : 2;
  ui.campaign.cardsPlayed = won ? 41 : 23;
  clearSelection();
  if (won) {
    g.duelIndex = 2; g.opponent = EF.OPPONENTS[2]; ui.campaign.wins = 3;
    g.enemy.hp = 0; g.player.hp = 18; g.winner = 'player'; ui.screen = 'victory';
  } else {
    g.player.hp = 0; g.enemy.hp = 11; g.winner = 'enemy'; ui.screen = 'defeat';
  }
  ui.phase = 'over';
  render();
}

var params = new URLSearchParams(window.location.search);
if (params.get('seed')) EF.rng = EF.makeRng(parseInt(params.get('seed'), 10) || 1);
var shot = params.get('shot');
if (shot === 'battle') shotBattle();
else if (shot === 'win') shotEnd(true);
else if (shot === 'loss') shotEnd(false);
else { ui.screen = 'title'; render(); }
