class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.14,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.playTone(280, 580, 0.16, 'triangle', 0.13);
  }

  playPeck() {
    this.playTone(720, 260, 0.09, 'sawtooth', 0.11);
    this.playTone(1100, 480, 0.07, 'square', 0.06, 0.02);
  }

  playStomp() {
    this.playTone(240, 95, 0.14, 'square', 0.12);
    this.playTone(420, 680, 0.1, 'triangle', 0.1, 0.05);
  }

  playCoin() {
    this.playTone(987, 987, 0.07, 'sine', 0.12);
    this.playTone(1318, 1318, 0.14, 'sine', 0.12, 0.07);
  }

  playBlockOpen() {
    this.playTone(440, 660, 0.1, 'triangle', 0.13);
    this.playTone(660, 880, 0.12, 'triangle', 0.12, 0.06);
  }

  playCorrect() {
    this.playTone(523.25, 523.25, 0.1, 'triangle', 0.15, 0);
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.15, 0.08);
    this.playTone(783.99, 783.99, 0.12, 'triangle', 0.15, 0.16);
    this.playTone(1046.5, 1046.5, 0.25, 'sine', 0.16, 0.24);
  }

  playWrong() {
    this.playTone(260, 210, 0.16, 'triangle', 0.12, 0);
    this.playTone(200, 150, 0.22, 'triangle', 0.12, 0.14);
  }

  playHurt() {
    this.playTone(220, 90, 0.22, 'sawtooth', 0.13);
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, idx === notes.length - 1 ? 0.35 : 0.11, 'triangle', 0.14, idx * 0.09);
    });
  }
}

export const soundFX = new SoundManager();
