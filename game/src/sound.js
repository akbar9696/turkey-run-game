// Synthesised sound effects: no audio files, everything is a WebAudio
// oscillator, so the game stays offline and tiny. Created lazily on the
// first user gesture (browsers block audio before that).
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
  blip(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  jump() { this.blip(420, 0.16, 'square', 0.06, 760); }
  land() { this.blip(140, 0.08, 'triangle', 0.07, 70); }
  pickup() { this.blip(880, 0.09, 'sine', 0.09, 1320); }
  feather() { this.blip(660, 0.1, 'sine', 0.09, 990); this.blip(990, 0.14, 'sine', 0.08, 1480); }
  hurt() { this.blip(220, 0.25, 'sawtooth', 0.1, 90); }
  alarm() { this.blip(980, 0.12, 'square', 0.05, 980); this.blip(740, 0.12, 'square', 0.05, 740); }
  gobble() {
    if (!this.ctx || this.muted) return;
    const notes = [520, 430, 380, 470, 340];
    notes.forEach((f, i) => setTimeout(() => this.blip(f, 0.09, 'square', 0.07, f * 0.8), i * 70));
  }
  fanfare() {
    if (!this.ctx || this.muted) return;
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.blip(f, 0.22, 'triangle', 0.09), i * 110));
  }
  caught() {
    if (!this.ctx || this.muted) return;
    [392, 370, 349, 311].forEach((f, i) => setTimeout(() => this.blip(f, 0.3, 'sawtooth', 0.07), i * 160));
  }
}
