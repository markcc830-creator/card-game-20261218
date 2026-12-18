// Emberfall Duels — tiny WebAudio synth: every sound is generated, no files.
'use strict';
var EF = window.EF || (window.EF = {});

EF.sound = (function () {
  var ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    var ac = ensure(); if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(dur, vol, delay) {
    if (muted) return;
    var ac = ensure(); if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var len = Math.floor(ac.sampleRate * dur);
    var buffer = ac.createBuffer(1, len, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource(); src.buffer = buffer;
    var gain = ac.createGain(); gain.gain.value = vol || 0.15;
    var filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
    src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
    src.start(t);
  }
  return {
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    unlock: function () { ensure(); },
    play: function (name) {
      switch (name) {
        case 'draw': tone(620, 0.09, 'triangle', 0.05, 880); break;
        case 'play': tone(330, 0.14, 'triangle', 0.12, 520); noise(0.08, 0.05); break;
        case 'spell': tone(880, 0.25, 'sine', 0.1, 1400); tone(1320, 0.3, 'sine', 0.06, 1760, 0.06); break;
        case 'attack': noise(0.16, 0.2); tone(140, 0.18, 'square', 0.08, 70); break;
        case 'hurt': tone(220, 0.2, 'sawtooth', 0.08, 110); break;
        case 'die': tone(400, 0.35, 'triangle', 0.1, 80); noise(0.25, 0.1); break;
        case 'heal': tone(660, 0.2, 'sine', 0.08); tone(990, 0.28, 'sine', 0.08, null, 0.1); break;
        case 'resonance': [523, 659, 784].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.09, null, i * 0.07); }); break;
        case 'turn': tone(494, 0.12, 'triangle', 0.07); tone(740, 0.16, 'triangle', 0.07, null, 0.09); break;
        case 'error': tone(160, 0.16, 'square', 0.06, 130); break;
        case 'win': [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.45, 'triangle', 0.12, null, i * 0.13); }); break;
        case 'lose': [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.5, 'triangle', 0.11, null, i * 0.16); }); break;
      }
    }
  };
})();
