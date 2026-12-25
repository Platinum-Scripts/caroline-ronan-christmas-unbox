/**
 * PackHub-inspired procedural Web Audio synth engine tuned for Christmas unwrapping.
 * Zero external audio assets needed; gesture-unlocked with dynamics limiter & mute toggle.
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
      this.masterGain.gain.setTargetAtTime(next ? 0.0001 : 0.86, this.ctx.currentTime, 0.02);
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      this.masterGain.gain.value = this.muted ? 0.0001 : 0.86;
      this.masterGain.connect(compressor);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.92;
      this.sfxBus.connect(this.masterGain);

      // Pre-build 1.5s white noise buffer for paper rip & sleigh-bell shimmer
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.5);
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
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.055);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  public playBoxHit(hitIndex: number, totalHits: number): void {
    if (!this.canPlay('boxHit', 55) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const ratio = Math.min(1, hitIndex / Math.max(1, totalHits));

    // 1. Cardboard box thump
    const thump = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(165 + ratio * 45, t);
    thump.frequency.exponentialRampToValueAtTime(52, t + 0.14);
    thumpGain.gain.setValueAtTime(0.36, t);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    thump.connect(thumpGain);
    thumpGain.connect(this.sfxBus);
    thump.start(t);
    thump.stop(t + 0.16);

    // 2. Escalating holiday celesta/bell ping (C5, D5, E5, G5, C6)
    const scale = [523.25, 587.33, 659.25, 783.99, 1046.5];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, hitIndex - 1))];
    const bell = this.ctx.createOscillator();
    const bellGain = this.ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq, t + 0.01);
    bellGain.gain.setValueAtTime(0.2, t + 0.01);
    bellGain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    bell.connect(bellGain);
    bellGain.connect(this.sfxBus);
    bell.start(t + 0.01);
    bell.stop(t + 0.38);

    // Harmonic sparkle overtone
    const overtone = this.ctx.createOscillator();
    const overGain = this.ctx.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, t + 0.01);
    overGain.gain.setValueAtTime(0.07, t + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    overtone.connect(overGain);
    overGain.connect(this.sfxBus);
    overtone.start(t + 0.01);
    overtone.stop(t + 0.24);

    // 3. Subtle ribbon/paper crinkle burst
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2600 + ratio * 1600, t);
      filter.Q.value = 1.4;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.11, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxBus);
      noise.start(t);
      noise.stop(t + 0.1);
    }

    // Final crack extra bright sparkle
    if (hitIndex >= totalHits) {
      this.playSparkleSweep(0.28);
    }
  }

  public playTearNotch(notchIndex: number): void {
    if (!this.canPlay(`tear_${notchIndex}`, 45) || !this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    const baseFreq = 2200 + notchIndex * 700;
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

    // 1. Long wrapping-paper rip sweep
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 0.85;
      filter.frequency.setValueAtTime(950, t);
      filter.frequency.exponentialRampToValueAtTime(6200, t + 0.42);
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

    // 2. Pop / eruption sub-thump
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

    // 3. Magic lift
    this.playSparkleSweep(0.62);
  }

  private playSparkleSweep(durationSec: number): void {
    if (!this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + durationSec);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + durationSec * 0.4);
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
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.12);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  public playGrandReveal(): void {
    if (!this.canPlay('reveal', 220) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;

    // Warm festive celesta / music-box Cmaj9 arpeggio
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const start = t + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18 - idx * 0.015, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 1.15);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(start);
      osc.stop(start + 1.2);

      // Gentle bell octave shimmer
      const shimmer = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq * 2, start);
      sGain.gain.setValueAtTime(0.045, start);
      sGain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      shimmer.connect(sGain);
      sGain.connect(this.sfxBus);
      shimmer.start(start);
      shimmer.stop(start + 0.58);
    });

    // Sleigh-bell high sparkle whisper
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(7200, t);
      filter.Q.value = 3.2;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.08, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxBus);
      noise.start(t);
      noise.stop(t + 0.52);
    }
  }

  public playConfettiPop(): void {
    if (!this.canPlay('confetti', 120) || !this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const start = t + idx * 0.04;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(start);
      osc.stop(start + 0.52);
    });
  }
}

export const holidayAudio = new HolidayAudioEngine();
