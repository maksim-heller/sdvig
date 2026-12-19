import { computePentatonicFrequency } from './experienceLogic';

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(next ? 0.55 : 0.0001, now, 0.03);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const AudioCtx =
        window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? 0.55 : 0.0001;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return true;
    } catch {
      return false;
    }
  }

  private getReadyContext(): { ctx: AudioContext; out: GainNode } | null {
    if (!this.enabled || !this.ctx || !this.masterGain) return null;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return { ctx: this.ctx, out: this.masterGain };
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Ultra-short glass micro-click (sine 900 -> 1200 Hz, 25ms) */
  public playHover(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.025);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  /** Tactile mechanical shutter click */
  public playClick(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    // Short percussive body
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.045);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.24, now + 0.003);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(oscGain);
    oscGain.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);

    // Filtered noise transient simulating camera shutter leaf
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2600, now);
      filter.Q.setValueAtTime(2.4, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.14, now + 0.002);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.028);
    }
  }

  /** Frequency / mode toggle switch */
  public playSwitch(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);

    osc.frequency.setValueAtTime(340, now);
    osc.frequency.setValueAtTime(510, now + 0.022);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Clean harmonic pentatonic interval */
  public playChord(index: number = 0): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const rootFreq = computePentatonicFrequency(index);
    const fifthFreq = computePentatonicFrequency(index + 3);

    [rootFreq, fifthFreq].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const peak = i === 0 ? 0.14 : 0.06;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.62);
    });
  }

  /** Coordinate-mapped pentatonic pluck for LAB_01 field synthesizer */
  public playFieldNote(normX: number, normY: number): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const clampedX = Math.min(1, Math.max(0, normX));
    const clampedY = Math.min(1, Math.max(0, normY));
    const idx = Math.min(9, Math.max(0, Math.round(clampedX * 5) + Math.round((1 - clampedY) * 4)));
    const freq = computePentatonicFrequency(idx);

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.24);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900 + (1 - clampedY) * 2600, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.36);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  /** Soft frequency sweep for X-Ray blueprint scan */
  public playScan(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.22);
    filter.Q.setValueAtTime(3.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /** Low elastic sub-bass + soft muffled thud for secret gravity collapse */
  public playCollapse(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.48);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.42, now + 0.015);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

    sub.connect(subGain);
    subGain.connect(out);
    sub.start(now);
    sub.stop(now + 0.6);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(360, now);
      filter.frequency.exponentialRampToValueAtTime(80, now + 0.3);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.22, now + 0.01);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.34);
    }
  }

  /** Ascending swoosh for reverse assembly restore */
  public playRestore(): void {
    const ready = this.getReadyContext();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.34);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.46);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(3400, now + 0.32);
      filter.Q.setValueAtTime(2.0, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.14, now + 0.18);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.38);
    }
  }
}

export const soundEngine = new SoundEngine();
