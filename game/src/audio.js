// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
// audio.js — WebAudio synth sound effects and a soft ambient pad.
// No audio files: every sound is oscillators + gain envelopes, created lazily on
// the first user interaction so browser autoplay rules are respected.

class GameAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.padNodes = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startPad();
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.03);
    }
  }

  tone(freq, start, dur, type, vol, glideTo) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // Rising two-note chime; pitch climbs with the combo streak.
  find(streak) {
    if (!this.ensure()) return;
    const base = 660 * Math.pow(1.059, Math.min(streak, 8));
    this.tone(base, 0, 0.28, 'sine', 0.26);
    this.tone(base * 1.5, 0.07, 0.34, 'sine', 0.22);
    this.tone(base * 2, 0.14, 0.3, 'triangle', 0.12);
  }

  wrong() {
    if (!this.ensure()) return;
    this.tone(180, 0, 0.22, 'square', 0.1, 120);
    this.tone(90, 0, 0.26, 'sine', 0.22, 60);
  }

  hint() {
    if (!this.ensure()) return;
    for (let i = 0; i < 4; i++) {
      this.tone(1180 + i * 240, i * 0.07, 0.32, 'sine', 0.1);
    }
  }

  click() {
    if (!this.ensure()) return;
    this.tone(520, 0, 0.08, 'triangle', 0.12);
  }

  tick() {
    if (!this.ensure()) return;
    this.tone(980, 0, 0.06, 'square', 0.05);
  }

  fanfare() {
    if (!this.ensure()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.tone(f, i * 0.13, 0.42, 'triangle', 0.22);
      this.tone(f / 2, i * 0.13, 0.42, 'sine', 0.12);
    });
  }

  timeUp() {
    if (!this.ensure()) return;
    [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.18, 0.4, 'triangle', 0.2));
  }

  // Gentle two-oscillator pad through a slow filter LFO; very quiet under play.
  startPad() {
    if (!this.ctx || this.padNodes) return;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.035;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 240;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    const oscA = this.ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 220;
    const oscB = this.ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 329.63;
    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    oscA.start();
    oscB.start();
    lfo.start();
    this.padNodes = { gain, filter, lfo, oscA, oscB };
  }
}

Object.assign(MR, { GameAudio });
})(window.MR);
