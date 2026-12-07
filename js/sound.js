(function (global) {
  'use strict';

  let ctx = null;
  let enabled = true;
  let unlocked = false;

  // Bright C-major pentatonic frequencies spanning 2+ octaves
  const SCALE = [
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.00, // A5
    1046.50, // C6
    1174.66, // D6
    1318.51, // E6
    1567.98, // G6
    1760.00, // A6
    2093.00  // C7
  ];

  function ensureContext() {
    if (!enabled) return null;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    if (unlocked) return;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      unlocked = true;
    } catch (_err) {
      // Ignore audio unlock error
    }
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    if (enabled) ensureContext();
  }

  function isEnabled() {
    return enabled;
  }

  function tone(freq, startOffset, duration, options = {}) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = options.type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (options.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(options.endFreq, now + duration);
    }

    const peak = options.volume != null ? options.volume : 0.16;
    const attack = options.attack != null ? options.attack : 0.008;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTap() {
    tone(520, 0, 0.055, { type: 'sine', endFreq: 680, volume: 0.09, attack: 0.004 });
  }

  function playCorrect(combo, isFever) {
    const idx = Math.min(SCALE.length - 1, Math.max(0, (combo - 1) % SCALE.length));
    const base = SCALE[idx];
    // Warm marimba-like pop + crisp sparkle overtone
    tone(base, 0, 0.17, { type: 'triangle', volume: 0.17, attack: 0.005 });
    tone(base * 2, 0.015, 0.13, { type: 'sine', volume: 0.075, attack: 0.004 });

    if (isFever) {
      // Add harmonic fifth shimmer in FEVER mode
      tone(base * 1.5, 0.025, 0.18, { type: 'sine', volume: 0.07, attack: 0.006 });
    }
    if (combo > 0 && combo % 5 === 0) {
      tone(base * 1.25, 0.05, 0.16, { type: 'triangle', volume: 0.09 });
    }
  }

  function playRare() {
    const notes = [1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      tone(f, i * 0.045, 0.24, { type: 'sine', volume: 0.1 });
    });
  }

  function playFeverStart() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      tone(f, i * 0.04, 0.28, { type: 'triangle', volume: 0.13 });
    });
  }

  function playBlockClear() {
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((f, i) => {
      tone(f, i * 0.065, 0.28, { type: 'triangle', volume: 0.14 });
      tone(f * 2, i * 0.065 + 0.01, 0.2, { type: 'sine', volume: 0.05 });
    });
  }

  function playMiss() {
    // Gentle bouncy "poyon" rather than harsh buzzer
    tone(270, 0, 0.14, { type: 'triangle', endFreq: 175, volume: 0.16, attack: 0.005 });
    tone(210, 0.09, 0.17, { type: 'sine', endFreq: 140, volume: 0.13, attack: 0.005 });
  }

  function playHint() {
    tone(880, 0, 0.12, { type: 'sine', volume: 0.1 });
    tone(1318.51, 0.08, 0.26, { type: 'sine', volume: 0.12 });
  }

  function playCountdown(isGo) {
    if (isGo) {
      tone(783.99, 0, 0.25, { type: 'triangle', volume: 0.16 });
      tone(1046.5, 0.03, 0.34, { type: 'triangle', volume: 0.16 });
    } else {
      tone(523.25, 0, 0.14, { type: 'sine', volume: 0.12 });
    }
  }

  function playAchievement() {
    const seq = [
      { f: 783.99, t: 0, d: 0.12 },
      { f: 987.77, t: 0.08, d: 0.12 },
      { f: 1174.66, t: 0.16, d: 0.14 },
      { f: 1567.98, t: 0.25, d: 0.35 }
    ];
    seq.forEach((n) => {
      tone(n.f, n.t, n.d, { type: 'triangle', volume: 0.11 });
      tone(n.f * 2, n.t + 0.01, n.d * 0.8, { type: 'sine', volume: 0.04 });
    });
  }

  function playClear(rank) {
    const fanfare = [
      { f: 523.25, t: 0.00, d: 0.16 },
      { f: 659.25, t: 0.11, d: 0.16 },
      { f: 783.99, t: 0.22, d: 0.16 },
      { f: 1046.50, t: 0.34, d: 0.30 },
      { f: 880.00, t: 0.50, d: 0.14 },
      { f: 1046.50, t: 0.62, d: 0.60 }
    ];
    fanfare.forEach((n) => {
      tone(n.f, n.t, n.d, { type: 'triangle', volume: 0.16 });
      tone(n.f * 0.5, n.t, n.d, { type: 'sine', volume: 0.08 });
    });
    if (rank === 'SSS' || rank === 'S') {
      [1318.51, 1567.98, 2093.0].forEach((f, i) => {
        tone(f, 0.64 + i * 0.04, 0.55, { type: 'sine', volume: 0.075 });
      });
    }
  }

  function playNewRecord() {
    const notes = [659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      tone(f, i * 0.055, 0.3, { type: 'sine', volume: 0.095 });
    });
  }

  global.PrimeGameSound = {
    unlock,
    setEnabled,
    isEnabled,
    playTap,
    playCorrect,
    playRare,
    playFeverStart,
    playBlockClear,
    playMiss,
    playHint,
    playCountdown,
    playAchievement,
    playClear,
    playNewRecord
  };
})(window);
