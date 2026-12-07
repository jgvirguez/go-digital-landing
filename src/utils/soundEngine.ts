// Lightweight Web Audio API sound engine (zero external assets, opt-in)
class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private isEnabled = false;
  private ambientGain: GainNode | null = null;
  private oscNodes: OscillatorNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public toggle(): boolean {
    if (this.isEnabled) {
      this.disable();
    } else {
      this.enable();
    }
    return this.isEnabled;
  }

  public enable(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isEnabled = true;
    this.startAmbient();
    this.playClick(660);
  }

  public disable(): void {
    this.isEnabled = false;
    this.stopAmbient();
  }

  private startAmbient(): void {
    const ctx = this.ctx;
    if (!ctx || this.oscNodes.length > 0) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.025, ctx.currentTime + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, ctx.currentTime);

    masterGain.connect(filter);
    filter.connect(ctx.destination);
    this.ambientGain = masterGain;

    // Warm minimalist monochrome chord (C2, G2, D3)
    const freqs = [65.41, 98.0, 146.83];
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.connect(masterGain);
      osc.start();
      this.oscNodes.push(osc);
    });
  }

  private stopAmbient(): void {
    const ctx = this.ctx;
    if (ctx && this.ambientGain) {
      try {
        this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value || 0.01, ctx.currentTime);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      } catch {
        // Ignore ramp errors if context closed
      }
    }
    const nodes = [...this.oscNodes];
    this.oscNodes = [];
    window.setTimeout(() => {
      nodes.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped
        }
      });
    }, 450);
  }

  public playClick(freq = 520): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.06);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const soundEngine = new StudioSoundEngine();
