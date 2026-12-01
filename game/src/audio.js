// Sunglow Hollow — all sound is synthesized live with WebAudio.
// No audio files, no network. M toggles mute. Every verb has its own short sound.
const AudioSys = {
  ctx: null,
  muted: false,
  unlocked: false, // true only after a real user gesture; keeps headless runs warning-free

  ensure() {
    if (!this.unlocked) return null;
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    } catch (e) {
      this.ctx = null;
    }
    return this.ctx;
  },

  // A short oscillator blip with a pitch slide and a volume envelope.
  tone(freqFrom, freqTo, durMs, type, gain) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx || ctx.state === 'suspended') {
      if (ctx) ctx.resume().catch(function () {});
      if (!ctx || ctx.state === 'suspended') return;
    }
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + durMs / 1000);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + durMs / 1000 + 0.02);
  },

  // Filtered noise burst (water, rain).
  noise(durMs, gain, filterFreq) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx || ctx.state === 'suspended') return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * (durMs / 1000)));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain || 0.1, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(t0);
  },

  plant() { this.tone(320, 180, 120, 'triangle', 0.14); this.noise(90, 0.05, 700); },
  water() { this.noise(420, 0.12, 1600); this.tone(520, 260, 220, 'sine', 0.05); },
  harvest(bonus) {
    this.tone(660, 660, 110, 'sine', 0.13);
    setTimeout(() => this.tone(880, 880, 130, 'sine', 0.13), 90);
    if (bonus) setTimeout(() => this.tone(1320, 1320, 180, 'sine', 0.13), 190);
  },
  buy() { this.tone(740, 990, 110, 'square', 0.06); },
  deny() { this.tone(180, 120, 160, 'sawtooth', 0.07); },
  endDay() { this.tone(392, 392, 140, 'sine', 0.1); setTimeout(() => this.tone(523, 523, 200, 'sine', 0.1), 130); },
  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, n, 260, 'triangle', 0.14), i * 140));
  },
  lose() { this.tone(392, 220, 500, 'triangle', 0.12); },
  click() { this.tone(900, 700, 50, 'sine', 0.05); },

  toggleMute() {
    this.muted = !this.muted;
    World.muted = this.muted;
    return this.muted;
  },
};
