// Gobble Dash — every sound is synthesized with WebAudio, no audio files.
// One job: gobbles, thuds, jingles and a little autumn pluck-loop, all made
// here, so the game ships no sound assets at all.

const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5];

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.ready = false;
  }

  unlock() {
    if (this.ready) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.ready = true;
    } catch {
      this.ready = false;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, seconds, type, volume, when = 0, slideTo = 0) {
    if (!this.ready || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  // A turkey gobble: three quick low clucks, rising at the end.
  gobble() {
    this.tone(320, 0.09, 'square', 0.16, 0, 240);
    this.tone(300, 0.09, 'square', 0.16, 0.1, 220);
    this.tone(380, 0.16, 'square', 0.18, 0.2, 520);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.22, 0, 620);
  }

  doubleJump() {
    this.tone(420, 0.14, 'sine', 0.2, 0, 880);
  }

  slide() {
    this.tone(180, 0.18, 'triangle', 0.14, 0, 90);
  }

  collectCorn() {
    this.tone(880, 0.08, 'sine', 0.2);
    this.tone(1318, 0.12, 'sine', 0.18, 0.07);
  }

  collectFeather() {
    [1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.14, 'sine', 0.18, i * 0.06));
  }

  hide() {
    this.tone(500, 0.1, 'triangle', 0.16, 0, 300);
    this.tone(700, 0.14, 'triangle', 0.16, 0.09, 900);
  }

  stumble() {
    this.tone(160, 0.25, 'sawtooth', 0.22, 0, 70);
    this.tone(90, 0.3, 'square', 0.16, 0.05, 55);
  }

  knifeWhistle() {
    this.tone(1900, 0.35, 'sine', 0.1, 0, 700);
  }

  caught() {
    [392, 311, 233, 175].forEach((f, i) => this.tone(f, 0.32, 'sawtooth', 0.2, i * 0.22));
  }

  escaped() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.2, i * 0.11));
    this.gobble();
  }

  stageClear() {
    [659, 784, 988].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.18, i * 0.08));
  }

  startMusic() {
    if (!this.ready || this.musicTimer) return;
    // A lazy autumn pluck: one note every 240 ms, walking a pentatonic line.
    const line = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 5, 4, 2, 0, 0];
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const note = NOTES[line[this.musicStep % line.length]];
      this.tone(note, 0.22, 'triangle', 0.07);
      if (this.musicStep % 4 === 0) this.tone(note / 2, 0.3, 'sine', 0.09);
      this.musicStep += 1;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
