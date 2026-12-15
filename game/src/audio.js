'use strict';
// Tiny WebAudio synth: no audio files, every sound is made here.
const SoundBox = (() => {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, when, slideTo) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    found(streak) {
      const base = 523 * Math.pow(1.059, Math.min(streak, 8));
      tone(base, 0.16, 'sine', 0.14, 0);
      tone(base * 1.5, 0.22, 'sine', 0.12, 0.07);
      tone(base * 2, 0.3, 'triangle', 0.08, 0.14);
    },
    wrong() { tone(180, 0.22, 'sawtooth', 0.05, 0, 120); },
    hint() { tone(880, 0.18, 'triangle', 0.1, 0, 1320); },
    click() { tone(660, 0.06, 'triangle', 0.06, 0); },
    win() {
      [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.12, i * 0.13));
    },
    tick() { tone(990, 0.05, 'square', 0.03, 0); },
  };
})();
