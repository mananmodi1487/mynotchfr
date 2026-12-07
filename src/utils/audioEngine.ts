// Lightweight Web Audio API ambient synth for real playable feedback in Media module

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private isPlaying = false;

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0;
      this.gainNode.connect(this.ctx.destination);
    }
    return true;
  }

  start(baseFreqHz: number, volumePercent: number, muted: boolean): void {
    try {
      if (!this.ensureContext() || !this.ctx || !this.gainNode) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.stopOscillators();

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(baseFreqHz, this.ctx.currentTime);
      osc2.frequency.setValueAtTime(baseFreqHz * 1.5, this.ctx.currentTime);

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.25;

      osc1.connect(this.gainNode);
      osc2.connect(subGain);
      subGain.connect(this.gainNode);

      osc1.start();
      osc2.start();
      this.oscPrimary = osc1;
      this.oscHarmonic = osc2;
      this.isPlaying = true;
      this.setVolume(volumePercent, muted);
    } catch {
      // Graceful degradation if audio context is blocked
    }
  }

  setVolume(volumePercent: number, muted: boolean): void {
    try {
      if (!this.ctx || !this.gainNode) return;
      const target = muted || !this.isPlaying ? 0 : (volumePercent / 100) * 0.045;
      this.gainNode.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    } catch {
      // Ignore audio ramp errors
    }
  }

  stop(): void {
    this.isPlaying = false;
    try {
      if (this.ctx && this.gainNode) {
        this.gainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      }
    } catch {
      // Ignore
    }
    this.stopOscillators();
  }

  private stopOscillators(): void {
    try {
      this.oscPrimary?.stop();
      this.oscPrimary?.disconnect();
    } catch {
      // Ignore
    }
    try {
      this.oscHarmonic?.stop();
      this.oscHarmonic?.disconnect();
    } catch {
      // Ignore
    }
    this.oscPrimary = null;
    this.oscHarmonic = null;
  }
}

export const audioEngine = new AmbientAudioEngine();
