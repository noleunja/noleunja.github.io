// Procedural Web Audio sound effects for Valehaven Online (zero external audio assets).

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.unlocked = true;
    } catch {
      // Ignore audio failures on restricted devices.
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, endFreq, dur, type = 'triangle', gain = 0.08, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freq), t);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playNoise(dur, filterFreq = 1200, gain = 0.06, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t);
    filter.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(t);
  }

  sword() {
    this.playNoise(0.11, 2200, 0.08);
    this.playTone(460, 150, 0.14, 'sawtooth', 0.055);
  }

  bow() {
    this.playTone(540, 260, 0.11, 'triangle', 0.07);
    this.playNoise(0.08, 3000, 0.035);
  }

  fire() {
    this.playNoise(0.24, 650, 0.09);
    this.playTone(220, 95, 0.25, 'sawtooth', 0.05);
  }

  frost() {
    this.playTone(980, 520, 0.22, 'sine', 0.07);
    this.playTone(1480, 740, 0.18, 'triangle', 0.05, 0.04);
  }

  thunder() {
    this.playNoise(0.32, 420, 0.12);
    this.playTone(160, 48, 0.34, 'sawtooth', 0.09);
    this.playTone(880, 220, 0.16, 'triangle', 0.05);
  }

  hit(crit = false) {
    if (crit) {
      this.playTone(720, 190, 0.16, 'sawtooth', 0.085);
      this.playTone(1040, 1320, 0.12, 'triangle', 0.05, 0.02);
    } else {
      this.playTone(210, 82, 0.09, 'triangle', 0.07);
    }
  }

  dodge() {
    this.playNoise(0.14, 1500, 0.05);
    this.playTone(280, 480, 0.12, 'sine', 0.04);
  }

  heal() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this.playTone(f, f * 1.02, 0.26, 'sine', 0.06, i * 0.055);
    });
  }

  coin() {
    this.playTone(1180, 1560, 0.12, 'sine', 0.06);
    this.playTone(1560, 2080, 0.16, 'sine', 0.05, 0.06);
  }

  potion() {
    this.playTone(440, 880, 0.14, 'sine', 0.065);
    this.playTone(660, 1100, 0.16, 'sine', 0.05, 0.08);
  }

  levelUp() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      this.playTone(f, f, 0.34, 'triangle', 0.075, i * 0.08);
    });
  }

  questDone() {
    [392, 523, 659, 784].forEach((f, i) => {
      this.playTone(f, f, 0.3, 'triangle', 0.07, i * 0.09);
    });
  }

  bossRoar() {
    this.playTone(110, 52, 0.65, 'sawtooth', 0.09);
    this.playNoise(0.55, 320, 0.08);
  }

  step() {
    this.playNoise(0.05, 520 + Math.random() * 180, 0.015);
  }

  click() {
    this.playTone(640, 520, 0.05, 'triangle', 0.04);
  }
}

export const sound = new SoundEngine();
