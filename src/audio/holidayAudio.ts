/**
 * Procedural Web Audio synth engine for "Break The Ice" Christmas Movie Gift Reveal.
 * Synthesizes snowball whooshes, crystalline ice cracks & shatters, wrapping-paper rips,
 * Polar Express silver sleigh bells, and warm celesta Christmas chords — zero external audio files.
 */

class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private lastCueTimes = new Map<string, number>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem('xmas_unwrap_muted') === '1';
      } catch {
        this.muted = false;
      }
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        } else if (!document.hidden && !this.muted && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      });
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      window.localStorage.setItem('xmas_unwrap_muted', next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(next ? 0.0001 : 0.88, this.ctx.currentTime, 0.02);
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -3;
      compressor.knee.value = 6;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.12;
      compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0.0001 : 0.88;
      this.masterGain.connect(compressor);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.94;
      this.sfxBus.connect(this.masterGain);

      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.6);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private canPlay(key: string, minGapMs: number): boolean {
    if (this.muted) return false;
    this.unlock();
    if (!this.ctx || !this.sfxBus) return false;
    const now = performance.now();
    const prev = this.lastCueTimes.get(key) ?? 0;
    if (now - prev < minGapMs) return false;
    this.lastCueTimes.set(key, now);
    return true;
  }

  public playUiTap(): void {
    if (!this.canPlay('uiTap', 40) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.06);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.085);
  }

  /**
   * Snowball impact + crystalline ice crack + rising Polar Express silver bell chime!
   */
  public playIceHit(hitIndex: number, totalHits: number): void {
    if (!this.canPlay('iceHit', 55) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const ratio = Math.min(1, hitIndex / Math.max(1, totalHits));
    const isFinalShatter = hitIndex >= totalHits;

    // 1. Snowball impact thump
    const thump = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(185 + ratio * 35, t);
    thump.frequency.exponentialRampToValueAtTime(48, t + 0.15);
    thumpGain.gain.setValueAtTime(isFinalShatter ? 0.44 : 0.32, t);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    thump.connect(thumpGain);
    thumpGain.connect(this.sfxBus);
    thump.start(t);
    thump.stop(t + 0.18);

    // 2. Sharp ice-crack filtered noise crunch
    if (this.noiseBuffer) {
      const crunch = this.ctx.createBufferSource();
      crunch.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3400 + ratio * 2200, t);
      hp.Q.value = isFinalShatter ? 0.8 : 2.1;
      const cGain = this.ctx.createGain();
      cGain.gain.setValueAtTime(isFinalShatter ? 0.36 : 0.2, t);
      cGain.gain.exponentialRampToValueAtTime(0.001, t + (isFinalShatter ? 0.34 : 0.12));
      crunch.connect(hp);
      hp.connect(cGain);
      cGain.connect(this.sfxBus);
      crunch.start(t);
      crunch.stop(t + (isFinalShatter ? 0.36 : 0.14));
    }

    // 3. Crystalline glass/ice shards + ascending silver bell notes
    const scale = [659.25, 783.99, 880, 1046.5, 1318.51];
    const baseFreq = scale[Math.min(scale.length - 1, Math.max(0, hitIndex - 1))];
    const shardCount = isFinalShatter ? 6 : 2;
    for (let i = 0; i < shardCount; i++) {
      const start = t + i * 0.028;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const mult = i === 0 ? 1 : 1.5 + i * 0.37;
      osc.frequency.setValueAtTime(baseFreq * mult, start);
      gain.gain.setValueAtTime(isFinalShatter ? 0.14 : 0.18 / (i + 1), start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (isFinalShatter ? 0.62 : 0.34));
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(start);
      osc.stop(start + 0.65);
    }

    if (isFinalShatter) {
      this.playSparkleSweep(0.45);
    }
  }

  public playFrostWipe(): void {
    if (!this.canPlay('frostWipe', 85) || !this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(1800, t);
    filter.frequency.exponentialRampToValueAtTime(2800, t + 0.075);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);

    const maxOffset = Math.max(0, this.noiseBuffer.duration - 0.12);
    const offset = maxOffset > 0 ? Math.random() * maxOffset : 0;
    noise.start(t, offset);
    noise.stop(t + 0.085);
  }

  public playTearNotch(notchIndex: number): void {
    if (!this.canPlay(`tear_${notchIndex}`, 45) || !this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    const baseFreq = 2200 + notchIndex * 720;
    filter.frequency.setValueAtTime(baseFreq, t);
    filter.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, t + 0.085);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    noise.start(t);
    noise.stop(t + 0.1);
  }

  public playBigRip(): void {
    if (!this.canPlay('bigRip', 180) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;

    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 0.85;
      filter.frequency.setValueAtTime(950, t);
      filter.frequency.exponentialRampToValueAtTime(6400, t + 0.42);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.02, t);
      gain.gain.linearRampToValueAtTime(0.32, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);
      noise.start(t);
      noise.stop(t + 0.48);
    }

    const thump = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(195, t);
    thump.frequency.exponentialRampToValueAtTime(58, t + 0.24);
    thumpGain.gain.setValueAtTime(0.34, t);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    thump.connect(thumpGain);
    thumpGain.connect(this.sfxBus);
    thump.start(t);
    thump.stop(t + 0.28);

    this.playSparkleSweep(0.62);
  }

  private playSparkleSweep(durationSec: number): void {
    if (!this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(1046, t + durationSec);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + durationSec * 0.38);
    gain.gain.exponentialRampToValueAtTime(0.001, t + durationSec);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + durationSec + 0.02);
  }

  public playCardFlip(): void {
    if (!this.canPlay('flip', 100) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, t);
    osc.frequency.exponentialRampToValueAtTime(1174.66, t + 0.14);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  public playGrandReveal(): void {
    if (!this.canPlay('reveal', 220) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;

    // Warm Polar-Express celesta + silver sleigh-bell arpeggio
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const start = t + idx * 0.052;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18 - idx * 0.014, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 1.25);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(start);
      osc.stop(start + 1.3);

      const shimmer = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq * 2, start);
      sGain.gain.setValueAtTime(0.05, start);
      sGain.gain.exponentialRampToValueAtTime(0.001, start + 0.6);
      shimmer.connect(sGain);
      sGain.connect(this.sfxBus);
      shimmer.start(start);
      shimmer.stop(start + 0.64);
    });

    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(7600, t);
      filter.Q.value = 3.5;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.09, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxBus);
      noise.start(t);
      noise.stop(t + 0.58);
    }
  }

  public playConfettiPop(): void {
    if (!this.canPlay('confetti', 120) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const notes = [659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const start = t + idx * 0.04;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.13, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.52);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(start);
      osc.stop(start + 0.54);
    });
  }
}

export const holidayAudio = new HolidayAudioEngine();
