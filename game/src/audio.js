// Tiny WebAudio synth: every sound is generated, no audio files ship with the game.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, gain = 0.05, freq = 900) {
    if (this.muted || !this.ctx) return;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const amp = this.ctx.createGain();
    amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start();
  }

  cast() { this.noise(0.35, 0.04, 1400); this.tone(520, 0.25, 'sine', 0.03, 240); }
  plip() { this.tone(740, 0.12, 'sine', 0.06, 320); this.noise(0.12, 0.03, 700); }
  bite() { this.tone(1180, 0.1, 'triangle', 0.09); this.tone(1560, 0.14, 'triangle', 0.09, null, 0.09); }
  splash() { this.noise(0.4, 0.09, 500); }
  reelTick() { this.tone(1900, 0.03, 'square', 0.012); }
  snap() { this.noise(0.15, 0.1, 2600); this.tone(220, 0.3, 'sawtooth', 0.05, 90); }
  coin() { this.tone(1320, 0.09, 'triangle', 0.07); this.tone(1760, 0.16, 'triangle', 0.07, null, 0.07); }
  fanfare(rare) {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.08, null, i * 0.11));
  }
  buy() { this.coin(); this.tone(880, 0.2, 'triangle', 0.06, null, 0.16); }
  quest() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.07, null, i * 0.1)); }
}
