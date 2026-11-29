// Ember Clash — tiny WebAudio synth for swings, hits, blocks and the KO boom.
// No audio files: every sound is an oscillator or filtered noise burst, built
// lazily on the first user gesture so browsers never block it.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (this.ctx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    } catch (err) { this.ctx = null; }
  }

  tone(freqFrom, freqTo, seconds, type, volume) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqFrom, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t + seconds);
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + seconds + 0.02);
    } catch (err) { /* sound is decoration; a failure never stops the game */ }
  }

  noise(seconds, volume, cutoff) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * seconds);
      const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(t);
    } catch (err) { /* sound is decoration */ }
  }

  swing() { this.tone(320, 90, 0.12, 'sawtooth', 0.10); this.noise(0.1, 0.06, 2400); }
  hit() { this.tone(180, 55, 0.16, 'square', 0.22); this.noise(0.12, 0.2, 900); }
  block() { this.tone(620, 480, 0.08, 'triangle', 0.16); }
  jump() { this.tone(240, 420, 0.1, 'sine', 0.07); }
  roundStart() { this.tone(392, 392, 0.12, 'square', 0.14); setTimeout(() => this.tone(523, 523, 0.2, 'square', 0.14), 130); }
  ko() { this.tone(120, 28, 0.7, 'sawtooth', 0.3); this.noise(0.6, 0.3, 500); }
}
