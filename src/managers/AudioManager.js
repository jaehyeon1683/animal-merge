// WebAudio 기반 절차적 효과음 — 동물합치기용
class AudioManagerSingleton {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterGain = null;
    this.lastPlay = new Map();
  }

  _ensure() {
    if (this.ctx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.4;
      this.masterGain.connect(this.ctx.destination);
    } catch (_) { this.ctx = null; }
  }

  setMuted(v) {
    this.muted = !!v;
    if (this.masterGain) this.masterGain.gain.value = this.muted ? 0 : 0.4;
  }
  toggleMute() { this.setMuted(!this.muted); return this.muted; }

  _tone(freq, dur, type = 'sine', g0 = 0.5, freqEnd = null) {
    this._ensure(); if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd != null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    gain.gain.setValueAtTime(g0, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(this.masterGain);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  _throttle(key, ms) {
    const now = performance.now();
    const last = this.lastPlay.get(key) || 0;
    if (now - last < ms) return false;
    this.lastPlay.set(key, now);
    return true;
  }

  // SFX
  drop() { if (this._throttle('drop', 80)) this._tone(440, 0.05, 'triangle', 0.25, 660); }
  bounce() { if (this._throttle('bounce', 60)) this._tone(330, 0.04, 'sine', 0.15); }
  // 합체 — 티어가 올라갈수록 음높이 상승 (1~11)
  merge(tier = 1) {
    const base = 440 + Math.min(tier, 11) * 80;
    this._tone(base, 0.1, 'square', 0.35, base * 1.5);
    setTimeout(() => this._tone(base * 1.5, 0.08, 'triangle', 0.3), 60);
  }
  combo(chain = 2) {
    const base = 660 + chain * 110;
    this._tone(base, 0.12, 'square', 0.4);
    setTimeout(() => this._tone(base * 1.25, 0.1, 'square', 0.4), 80);
  }
  unlockNew() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      setTimeout(() => this._tone(f, 0.18, 'triangle', 0.5), i * 100)
    );
  }
  gameOver() {
    [440, 392, 349, 294, 247].forEach((f, i) =>
      setTimeout(() => this._tone(f, 0.25, 'sawtooth', 0.45), i * 140)
    );
  }
  uiClick() { this._tone(660, 0.04, 'square', 0.2); }
}

const AudioManager = new AudioManagerSingleton();
export default AudioManager;
