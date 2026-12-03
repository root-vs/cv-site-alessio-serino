// Procedural Web Audio synthesizer: clean, light, futuristic corporate acoustics with zero continuous hiss/drone

const FLOOR_CHIME_NOTES = [
  392.0,  // PT Lobby — G4
  440.0,  // P1 Education — A4
  493.88, // P2 Internship — B4
  587.33, // P3 EY Audit — D5
  659.25, // P4 Risk Method — E5
  783.99, // P5 Zenith Global — G5
  880.0,  // TR Rooftop — A5
];

export class ElevatorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;

  private activeFloorIndex = 0;
  private muted = false;
  private unlocked = false;
  private disposed = false;
  private pendingArrivalFloor: number | null = null;
  private arrivalTimerId: number | null = null;

  constructor() {
    window.addEventListener('pointerdown', this.unlockFromGesture, { capture: true, passive: true });
    window.addEventListener('pointerup', this.unlockFromGesture, { capture: true, passive: true });
    window.addEventListener('click', this.unlockFromGesture, { capture: true, passive: true });
    window.addEventListener('keydown', this.unlockFromGesture, { capture: true, passive: true });
    window.addEventListener('touchend', this.unlockFromGesture, { capture: true, passive: true });
  }

  public unlock() {
    if (this.disposed || this.muted) return;
    this.ensureContext();
  }

  private unlockFromGesture = () => {
    this.unlock();
  };

  private ensureContext(): AudioContext | null {
    if (this.disposed || typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -18;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 2.5;
        this.compressor.attack.value = 0.015;
        this.compressor.release.value = 0.25;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.78;

        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.dryBus = this.ctx.createGain();
        this.dryBus.gain.value = 1;
        this.dryBus.connect(this.compressor);

        // Light, airy glass-tower stereo shimmer delay (zero noise generators)
        this.reverbBus = this.ctx.createGain();
        this.reverbBus.gain.value = 0.34;

        const delayL = this.ctx.createDelay(0.6);
        delayL.delayTime.value = 0.16;
        const delayR = this.ctx.createDelay(0.6);
        delayR.delayTime.value = 0.24;

        const dampL = this.ctx.createBiquadFilter();
        dampL.type = 'lowpass';
        dampL.frequency.value = 2600;
        const dampR = this.ctx.createBiquadFilter();
        dampR.type = 'lowpass';
        dampR.frequency.value = 2200;

        const fbL = this.ctx.createGain();
        fbL.gain.value = 0.3;
        const fbR = this.ctx.createGain();
        fbR.gain.value = 0.26;

        this.reverbBus.connect(delayL);
        this.reverbBus.connect(delayR);

        delayL.connect(dampL);
        dampL.connect(this.compressor);
        dampL.connect(fbL);
        fbL.connect(delayR);

        delayR.connect(dampR);
        dampR.connect(this.compressor);
        dampR.connect(fbR);
        fbR.connect(delayL);
      } catch {
        return null;
      }
    }

    const onRunning = () => {
      if (this.disposed || !this.ctx) return;
      this.unlocked = true;

      if (this.pendingArrivalFloor !== null && !this.muted) {
        const floorToPlay = this.pendingArrivalFloor;
        this.pendingArrivalFloor = null;
        this.triggerFloorCue(floorToPlay);
      }
    };

    if (this.ctx.state === 'suspended') {
      void this.ctx
        .resume()
        .then(() => {
          if (this.ctx?.state === 'running') {
            onRunning();
          }
        })
        .catch(() => {
          // Wait for explicit user tap/click/keydown
        });
    } else if (this.ctx.state === 'running') {
      onRunning();
    }

    return this.ctx;
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (!nextMuted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.78, ctx.currentTime, 0.05);
      }
      if (this.ctx?.state === 'running') {
        const baseFreq = FLOOR_CHIME_NOTES[this.activeFloorIndex] || 440;
        this.playGlassNote(baseFreq, 0.01, 0.55, 0.032);
      } else {
        this.pendingArrivalFloor = this.activeFloorIndex;
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setActiveFloor(floorIndex: number) {
    this.activeFloorIndex = Math.max(0, Math.min(FLOOR_CHIME_NOTES.length - 1, floorIndex));
  }

  // Kept for scroll handler compatibility without continuous noise or hiss
  public updateAscentMotion(_scrollDelta: number) {
    // Intentionally silent during micro-scrolls so there is zero background hiss
  }

  /**
   * Plays a light futuristic mag-lev glide followed by the floor's crystalline arrival motif
   */
  public transitionToFloor(nextFloorIndex: number, prevFloorIndex: number) {
    const clampedNext = Math.max(0, Math.min(FLOOR_CHIME_NOTES.length - 1, nextFloorIndex));
    this.setActiveFloor(clampedNext);
    if (this.disposed || this.muted) return;

    this.ensureContext();

    if (this.arrivalTimerId !== null) {
      window.clearTimeout(this.arrivalTimerId);
      this.arrivalTimerId = null;
    }

    const direction: 1 | -1 = clampedNext >= prevFloorIndex ? 1 : -1;

    if (this.ctx && this.ctx.state === 'running') {
      this.playFuturisticGlide(direction);
    }

    this.arrivalTimerId = window.setTimeout(() => {
      this.arrivalTimerId = null;
      if (this.disposed || this.muted) return;
      if (this.ctx && this.ctx.state === 'running') {
        this.triggerFloorCue(clampedNext);
      } else {
        this.pendingArrivalFloor = clampedNext;
      }
    }, 660);
  }

  private playFuturisticGlide(direction: 1 | -1) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const now = this.ctx.currentTime;

    // Silky, whisper-light magnetic levitation sweep (pure sine + soft fifth, zero noise)
    const root = this.ctx.createOscillator();
    const fifth = this.ctx.createOscillator();
    const fifthTrim = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const startHz = direction > 0 ? 246.94 : 369.99; // B3 <-> F#4
    const endHz = direction > 0 ? 369.99 : 246.94;

    root.type = 'sine';
    root.frequency.setValueAtTime(startHz, now);
    root.frequency.exponentialRampToValueAtTime(endHz, now + 0.62);

    fifth.type = 'sine';
    fifth.frequency.setValueAtTime(startHz * 1.5, now);
    fifth.frequency.exponentialRampToValueAtTime(endHz * 1.5, now + 0.62);
    fifthTrim.gain.value = 0.28;

    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.016, now + 0.18);
    gain.gain.linearRampToValueAtTime(0.011, now + 0.44);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);

    root.connect(filter);
    fifth.connect(fifthTrim);
    fifthTrim.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.reverbBus);

    root.start(now);
    fifth.start(now);
    root.stop(now + 0.68);
    fifth.stop(now + 0.68);
  }

  private playGlassNote(
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number,
    attackSec = 0.024
  ) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const start = this.ctx.currentTime + startOffset;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const overtoneTrim = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    // Subtle airy octave overtone for futuristic glass clarity
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, start);
    overtoneTrim.gain.value = 0.1;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, start);
    filter.frequency.exponentialRampToValueAtTime(900, start + duration);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    overtone.connect(overtoneTrim);
    overtoneTrim.connect(filter);
    filter.connect(gain);

    gain.connect(this.dryBus);
    gain.connect(this.reverbBus);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + duration + 0.06);
    overtone.stop(start + duration + 0.06);
  }

  private playSoftPadSwell(freqs: number[], duration = 1.45, peakPerVoice = 0.014) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const start = this.ctx.currentTime;

    freqs.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.value = i === 1 ? 3 : i === 2 ? -3 : 0;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakPerVoice, start + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(this.dryBus!);
      gain.connect(this.reverbBus!);

      osc.start(start);
      osc.stop(start + duration + 0.08);
    });
  }

  private playMicroPing(startOffset: number, freq: number, peakGain = 0.018) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const start = this.ctx.currentTime + startOffset;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);

    osc.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.reverbBus);

    osc.start(start);
    osc.stop(start + 0.11);
  }

  private triggerFloorCue(floorIndex: number) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const idx = Math.max(0, Math.min(FLOOR_CHIME_NOTES.length - 1, floorIndex));
    const baseFreq = FLOOR_CHIME_NOTES[idx];

    if (idx === 0) {
      // PT Executive Lobby: airy futuristic welcome interval + soft decaying swell
      this.playSoftPadSwell([196.0, 293.66, 392.0], 1.35, 0.011);
      this.playGlassNote(baseFreq, 0.01, 0.85, 0.036);
      this.playGlassNote(baseFreq * 1.5, 0.1, 0.95, 0.026);
    } else if (idx === 1) {
      // P1 Education & Honors: light crystalline ascending shimmer
      this.playGlassNote(880.0, 0.01, 0.65, 0.024);
      this.playGlassNote(1108.73, 0.09, 0.72, 0.022);
      this.playGlassNote(1318.51, 0.17, 0.9, 0.02);
    } else if (idx === 2) {
      // P2 Internship: delicate glass tap + warm single bell
      this.playMicroPing(0.0, 1174.66, 0.016);
      this.playGlassNote(baseFreq, 0.06, 0.68, 0.03);
    } else if (idx === 3) {
      // P3 EY Audit: ultra-clean precision glass pings + analytical fifth
      this.playMicroPing(0.0, 1318.51, 0.016);
      this.playMicroPing(0.08, 1567.98, 0.016);
      this.playGlassNote(baseFreq, 0.16, 0.72, 0.03);
      this.playGlassNote(baseFreq * 1.25, 0.24, 0.78, 0.02);
    } else if (idx === 4 || idx === 5) {
      // P4 Risk Management & P5 Zenith Global: minimalist futuristic chord bloom (fades out cleanly)
      this.playSoftPadSwell([baseFreq * 0.5, baseFreq * 0.75, baseFreq], 1.45, 0.013);
      this.playGlassNote(baseFreq, 0.04, 0.82, 0.028);
      this.playGlassNote(baseFreq * 1.5, 0.13, 0.88, 0.02);
    } else {
      // TR Rooftop Contact: luminous open horizon chord
      this.playSoftPadSwell([293.66, 440.0, 587.33], 1.6, 0.012);
      this.playGlassNote(baseFreq * 0.5, 0.01, 0.95, 0.028);
      this.playGlassNote(baseFreq, 0.08, 1.0, 0.026);
      this.playGlassNote(baseFreq * 1.25, 0.16, 1.1, 0.02);
    }
  }

  public playFloorArrival(floorIndex: number) {
    this.transitionToFloor(floorIndex, this.activeFloorIndex);
  }

  public dispose() {
    this.disposed = true;
    if (this.arrivalTimerId !== null) {
      window.clearTimeout(this.arrivalTimerId);
      this.arrivalTimerId = null;
    }

    window.removeEventListener('pointerdown', this.unlockFromGesture, { capture: true });
    window.removeEventListener('pointerup', this.unlockFromGesture, { capture: true });
    window.removeEventListener('click', this.unlockFromGesture, { capture: true });
    window.removeEventListener('keydown', this.unlockFromGesture, { capture: true });
    window.removeEventListener('touchend', this.unlockFromGesture, { capture: true });

    try {
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close();
      }
    } catch {
      // Ignore audio cleanup errors
    }
    this.ctx = null;
  }
}
