// Games Hub: small synthesised sounds for Skateboard Halfpipe (the original is silent). WebAudio only, no files; silent
// until the first tap, and the hub's sound switch mutes them (HUB.muted).
(function () {
  'use strict';
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.2;
      master.connect(ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  function tone(from, to, dur, type, vol, delay) {
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(from, t0);
      if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
      gain.gain.setValueAtTime(vol || 0.4, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (e) {
      // Sound is decoration.
    }
  }

  function noise(dur, from, to, vol) {
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(from, t0);
      if (to !== from) filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol || 0.3, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(t0);
    } catch (e) {
      // Sound is decoration.
    }
  }

  window.HalfpipeSound = {
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    play(name) {
      if ((typeof HUB !== 'undefined' && HUB.muted) || !ctx) return;
      switch (name) {
        case 'pump': noise(0.25, 300, 1200, 0.2); break;
        case 'air': tone(500, 700, 0.12, 'sine', 0.3); break;
        case 'trick': tone(660, 660, 0.08, 'sine', 0.35); tone(990, 990, 0.14, 'sine', 0.3, 0.07); break;
        case 'big': [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'sine', 0.35, i * 0.08)); noise(0.6, 800, 2500, 0.12); break;
        case 'grind': noise(0.35, 2500, 1500, 0.18); break;
        case 'bail': tone(220, 60, 0.35, 'triangle', 0.5); noise(0.2, 400, 120, 0.3); break;
        case 'over': [392, 523, 659].forEach((f, i) => tone(f, f, 0.2, 'sine', 0.35, i * 0.12)); break;
        case 'click': tone(700, 700, 0.04, 'square', 0.15); break;
        default: break;
      }
    },
  };
})();
