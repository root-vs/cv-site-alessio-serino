// Procedural Web Audio synthesizer for subtle luxury skyscraper elevator acoustics

const FLOOR_FREQUENCIES = [
  392.0,  // PT — G4
  440.0,  // P1 — A4
  493.88, // P2 — B4
  587.33, // P3 — D5
  659.25, // P4 — E5
  783.99, // P5 Zenith — G5
  880.0,  // TR Rooftop — A5
];

export class ElevatorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private cabinHumGain: GainNode | null = null;
  private humOscLow: OscillatorNode | null = null;
  private humOscSub: OscillatorNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;

  private muted = false;
  private unlocked = false;
  private disposed = false;
  private lastScrollSoundAt = 0;

  constructor() {
    window.addEventListener('pointerdown', this.unlockFromGesture, { passive: true });
    window.addEventListener('keydown', this.unlockFromGesture, { passive: true });
    window.addEventListener('wheel', this.unlockFromGesture, { passive: true });
    window.addEventListener('touchstart', this.unlockFromGesture, { passive: true });
  }

  private unlockFromGesture = () => {
    if (this.disposed || this.muted) return;
    this.ensureContext();
  };

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);

        // Soft cabin cable glide & air movement bed (stays silent until scrolling)
        this.cabinHumGain = this.ctx.createGain();
        this.cabinHumGain.gain.value = 0;
        this.cabinHumGain.connect(this.masterGain);

        this.humOscLow = this.ctx.createOscillator();
        this.humOscLow.type = 'sine';
        this.humOscLow.frequency.value = 62;
        const humLowGain = this.ctx.createGain();
        humLowGain.gain.value = 0.018;
        this.humOscLow.connect(humLowGain);
        humLowGain.connect(this.cabinHumGain);
        this.humOscLow.start();

        this.humOscSub = this.ctx.createOscillator();
        this.humOscSub.type = 'triangle';
        this.humOscSub.frequency.value = 124;
        const humSubFilter = this.ctx.createBiquadFilter();
        humSubFilter.type = 'lowpass';
        humSubFilter.frequency.value = 180;
        const humSubGain = this.ctx.createGain();
        humSubGain.gain.value = 0.008;
        this.humOscSub.connect(humSubFilter);
        humSubFilter.connect(humSubGain);
        humSubGain.connect(this.cabinHumGain);
        this.humOscSub.start();

        // Subtle filtered airflow noise loop
        const sampleRate = this.ctx.sampleRate;
        const bufferSize = sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
        const data = noiseBuffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          // Brown-tinted smooth noise
          lastOut = (lastOut + 0.03 * white) / 1.03;
          data[i] = lastOut * 2.4;
        }

        this.noiseSource = this.ctx.createBufferSource();
        this.noiseSource.buffer = noiseBuffer;
        this.noiseSource.loop = true;

        this.noiseFilter = this.ctx.createBiquadFilter();
        this.noiseFilter.type = 'bandpass';
        this.noiseFilter.frequency.value = 260;
        this.noiseFilter.Q.value = 0.9;

        this.noiseGain = this.ctx.createGain();
        this.noiseGain.gain.value = 0;

        this.noiseSource.connect(this.noiseFilter);
        this.noiseFilter.connect(this.noiseGain);
        this.noiseGain.connect(this.masterGain);
        this.noiseSource.start();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().then(() => {
        this.unlocked = true;
      });
    } else {
      this.unlocked = true;
    }

    return this.ctx;
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (!nextMuted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(1, ctx.currentTime, 0.04);
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateAscentMotion(scrollDelta: number) {
    if (this.disposed || this.muted || !this.ctx || !this.unlocked) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const intensity = Math.min(1, Math.abs(scrollDelta) * 26);

    if (intensity > 0.02) {
      this.lastScrollSoundAt = performance.now();
    }

    const active = performance.now() - this.lastScrollSoundAt < 220 ? intensity : 0;

    if (this.cabinHumGain) {
      this.cabinHumGain.gain.setTargetAtTime(active * 0.65, now, 0.09);
    }
    if (this.humOscLow) {
      this.humOscLow.frequency.setTargetAtTime(60 + active * 26, now, 0.12);
    }
    if (this.humOscSub) {
      this.humOscSub.frequency.setTargetAtTime(120 + active * 52, now, 0.12);
    }
    if (this.noiseGain && this.noiseFilter) {
      this.noiseGain.gain.setTargetAtTime(active * 0.028, now, 0.08);
      this.noiseFilter.frequency.setTargetAtTime(220 + active * 280, now, 0.1);
    }
  }

  public playFloorArrival(floorIndex: number) {
    if (this.disposed || this.muted) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // 1. Subtle mechanical elevator relay/latch click
    const latchOsc = ctx.createOscillator();
    const latchGain = ctx.createGain();
    const latchFilter = ctx.createBiquadFilter();

    latchOsc.type = 'triangle';
    latchOsc.frequency.setValueAtTime(190, now);
    latchOsc.frequency.exponentialRampToValueAtTime(72, now + 0.032);

    latchFilter.type = 'bandpass';
    latchFilter.frequency.value = 340;
    latchFilter.Q.value = 1.4;

    latchGain.gain.setValueAtTime(0.0001, now);
    latchGain.gain.linearRampToValueAtTime(0.038, now + 0.004);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    latchOsc.connect(latchFilter);
    latchFilter.connect(latchGain);
    latchGain.connect(this.masterGain);

    latchOsc.start(now);
    latchOsc.stop(now + 0.055);

    // 2. Refined executive brass/glass floor-arrival chime (gentle harmonic pair)
    const baseFreq =
      FLOOR_FREQUENCIES[Math.max(0, Math.min(FLOOR_FREQUENCIES.length - 1, floorIndex))];

    const chimeStart = now + 0.035;
    const oscPrimary = ctx.createOscillator();
    const oscHarmonic = ctx.createOscillator();
    const chimeGain = ctx.createGain();

    oscPrimary.type = 'sine';
    oscPrimary.frequency.setValueAtTime(baseFreq, chimeStart);

    oscHarmonic.type = 'sine';
    oscHarmonic.frequency.setValueAtTime(baseFreq * 1.5, chimeStart); // Subtle fifth overtone

    const harmonicSubGain = ctx.createGain();
    harmonicSubGain.gain.value = 0.22;

    chimeGain.gain.setValueAtTime(0.0001, chimeStart);
    chimeGain.gain.linearRampToValueAtTime(0.042, chimeStart + 0.015);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, chimeStart + 0.56);

    oscPrimary.connect(chimeGain);
    oscHarmonic.connect(harmonicSubGain);
    harmonicSubGain.connect(chimeGain);
    chimeGain.connect(this.masterGain);

    oscPrimary.start(chimeStart);
    oscHarmonic.start(chimeStart);
    oscPrimary.stop(chimeStart + 0.6);
    oscHarmonic.stop(chimeStart + 0.6);
  }

  public dispose() {
    this.disposed = true;
    window.removeEventListener('pointerdown', this.unlockFromGesture);
    window.removeEventListener('keydown', this.unlockFromGesture);
    window.removeEventListener('wheel', this.unlockFromGesture);
    window.removeEventListener('touchstart', this.unlockFromGesture);

    try {
      this.humOscLow?.stop();
      this.humOscSub?.stop();
      this.noiseSource?.stop();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close();
      }
    } catch {
      // Ignore audio cleanup errors
    }
    this.ctx = null;
  }
}
