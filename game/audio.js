// audio.js — every sound in LAMPLIGHT, synthesized with WebAudio.
// One job: turn game events into sound. No audio files exist; the storm,
// the crank, the match and the ferry horn are all oscillators and noise.
// The context is created up front (suspended) and resumed on the first
// gesture, so the game never needs a click just to make sound.

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambience = null; // { windGain, rainGain }
    this.muted = false;
  }

  // Lazily build the graph; safe to call before any gesture.
  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
  }

  resume() {
    this.ensure();
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
    }
  }

  // A short pitched blip: UI clicks, footsteps, the lamp's tick.
  blip(freq, dur = 0.07, type = 'sine', vol = 0.25) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // Filtered noise burst: match strike, pour, rain patter.
  noiseBurst(dur, filterFreq, vol = 0.3, type = 'bandpass') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
  }

  click() { this.blip(660, 0.05, 'triangle', 0.18); }
  step() { this.blip(150 + Math.random() * 60, 0.05, 'sine', 0.1); }

  unlock() {
    this.blip(520, 0.08, 'square', 0.16);
    setTimeout(() => this.blip(780, 0.12, 'square', 0.16), 90);
  }

  pour() {
    this.noiseBurst(0.9, 900, 0.22, 'lowpass');
    this.blip(220, 0.5, 'sine', 0.08);
  }

  ratchet() {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => this.blip(340 + i * 60, 0.04, 'square', 0.2), i * 70);
    }
  }

  strike() {
    this.noiseBurst(0.18, 3200, 0.35, 'highpass');
    setTimeout(() => this.blip(1180, 0.1, 'sine', 0.2), 120);
  }

  // The lamp catching: a low swell that settles into a warm hum.
  lampOn() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 1.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.05, t + 2.2);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 2.4);
    this.noiseBurst(0.6, 2400, 0.12, 'highpass');
  }

  // The ferry answering from the dark: two low horn blasts.
  horn() {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    for (const [at, dur] of [[0, 1.1], [1.5, 1.6]]) {
      const t = t0 + at;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(98, t);
      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(147, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.14, t + 0.15);
      g.gain.setValueAtTime(0.14, t + dur - 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + dur);
      osc2.start(t);
      osc2.stop(t + dur);
    }
  }

  // Looping storm ambience: low wind drone + soft rain hiss.
  startAmbience() {
    if (!this.ctx || this.ambience) return;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown-ish drift
      data[i] = last * 3.2;
    }
    const wind = ctx.createBufferSource();
    wind.buffer = buf;
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 320;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.16;
    wind.connect(windFilter).connect(windGain).connect(this.master);
    wind.start();
    // Slow swell so the wind breathes instead of sitting flat.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.07;
    lfo.connect(lfoGain).connect(windGain.gain);
    lfo.start();
    const rain = ctx.createBufferSource();
    rain.buffer = buf;
    rain.loop = true;
    rain.playbackRate.value = 1.7;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'highpass';
    rainFilter.frequency.value = 1800;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.045;
    rain.connect(rainFilter).connect(rainGain).connect(this.master);
    rain.start();
    this.ambience = { windGain, rainGain };
  }
}
