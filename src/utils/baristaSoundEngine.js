/**
 * Procedural Web Audio API Barista ASMR Sound Engine (0 KB Asset Footprint)
 *
 * - Starts 100% muted with zero AudioContext overhead until the user explicitly enables it.
 * - Dynamically blends roastery ambience, delicate first-crack snaps, precision burr grinder
 *   texture, and realistic espresso pour acoustics synchronized to the 3D scroll progress (0..1).
 * - Automatically suspends when the browser tab/app goes into the background.
 */

function createNoiseBuffer(ctx, seconds = 2.5, pink = false) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  if (!pink) {
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // Paul Kellet refined pink noise filter for warm velvet acoustic texture
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }
  return buffer;
}

class BaristaSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.grindGain = null;
    this.grindFilter = null;
    this.pourBodyGain = null;
    this.pourBodyFilter = null;
    this.pourFizzGain = null;
    this.active = false;
    this.lastProgress = 0;
    this.lastCrackMs = 0;
    this.climaxChimed = false;
    this.boundVisibility = this.handleVisibilityChange.bind(this);
  }

  ensureGraph() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    this.masterGain = master;

    const pinkBuf = createNoiseBuffer(ctx, 3.0, true);
    const whiteBuf = createNoiseBuffer(ctx, 2.5, false);

    // 1. Warm Roastery Room Ambience (gentle low-passed pink bed + soft warm drone)
    const ambNoise = ctx.createBufferSource();
    ambNoise.buffer = pinkBuf;
    ambNoise.loop = true;

    const ambFilter = ctx.createBiquadFilter();
    ambFilter.type = 'lowpass';
    ambFilter.frequency.setValueAtTime(240, ctx.currentTime);

    const ambGain = ctx.createGain();
    ambGain.gain.setValueAtTime(0.14, ctx.currentTime);

    ambNoise.connect(ambFilter);
    ambFilter.connect(ambGain);
    ambGain.connect(master);
    ambNoise.start();
    this.ambienceGain = ambGain;

    // Subtle warm roaster drum harmonic (108 Hz)
    const drumOsc = ctx.createOscillator();
    drumOsc.type = 'sine';
    drumOsc.frequency.setValueAtTime(108, ctx.currentTime);
    const drumGain = ctx.createGain();
    drumGain.gain.setValueAtTime(0.016, ctx.currentTime);
    drumOsc.connect(drumGain);
    drumGain.connect(master);
    drumOsc.start();

    // 2. Act 2 — Precision Flat-Burr Grinder Texture
    const grindSrc = ctx.createBufferSource();
    grindSrc.buffer = pinkBuf;
    grindSrc.loop = true;

    const grindFilter = ctx.createBiquadFilter();
    grindFilter.type = 'bandpass';
    grindFilter.frequency.setValueAtTime(420, ctx.currentTime);
    grindFilter.Q.setValueAtTime(1.6, ctx.currentTime);

    const grindGain = ctx.createGain();
    grindGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    // Subtle mechanical burr modulation
    const burrLfo = ctx.createOscillator();
    burrLfo.frequency.setValueAtTime(13.5, ctx.currentTime);
    const burrDepth = ctx.createGain();
    burrDepth.gain.setValueAtTime(42, ctx.currentTime);
    burrLfo.connect(burrDepth);
    burrDepth.connect(grindFilter.frequency);
    burrLfo.start();

    grindSrc.connect(grindFilter);
    grindFilter.connect(grindGain);
    grindGain.connect(master);
    grindSrc.start();
    this.grindFilter = grindFilter;
    this.grindGain = grindGain;

    // 3. Act 3 — Silky Espresso Pour Stream (warm body + delicate crema shimmer)
    const pourSrc = ctx.createBufferSource();
    pourSrc.buffer = whiteBuf;
    pourSrc.loop = true;

    const pourBodyFilter = ctx.createBiquadFilter();
    pourBodyFilter.type = 'bandpass';
    pourBodyFilter.frequency.setValueAtTime(760, ctx.currentTime);
    pourBodyFilter.Q.setValueAtTime(2.2, ctx.currentTime);

    const pourBodyGain = ctx.createGain();
    pourBodyGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    pourSrc.connect(pourBodyFilter);
    pourBodyFilter.connect(pourBodyGain);
    pourBodyGain.connect(master);

    const pourFizzFilter = ctx.createBiquadFilter();
    pourFizzFilter.type = 'highpass';
    pourFizzFilter.frequency.setValueAtTime(2750, ctx.currentTime);

    const pourFizzGain = ctx.createGain();
    pourFizzGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    pourSrc.connect(pourFizzFilter);
    pourFizzFilter.connect(pourFizzGain);
    pourFizzGain.connect(master);

    pourSrc.start();
    this.pourBodyFilter = pourBodyFilter;
    this.pourBodyGain = pourBodyGain;
    this.pourFizzGain = pourFizzGain;

    return true;
  }

  playFirstCrackPop() {
    if (!this.ctx || !this.active) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    const baseFreq = 1600 + Math.random() * 1400;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.022);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(1.4, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055 + Math.random() * 0.03, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  playPorcelainChime() {
    if (!this.ctx || !this.active) return;
    const now = this.ctx.currentTime;
    const freqs = [528, 792];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      const peak = idx === 0 ? 0.032 : 0.014;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.6);
    });
  }

  handleVisibilityChange() {
    if (!this.ctx || !this.active) return;
    if (document.hidden) {
      this.ctx.suspend().catch(() => {});
    } else {
      this.ctx.resume().catch(() => {});
    }
  }

  async start(initialProgress = 0) {
    if (!this.ensureGraph()) return false;
    try {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.active = true;
      this.lastProgress = initialProgress;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.6, now, 0.09);
      document.addEventListener('visibilitychange', this.boundVisibility);
      this.setProgress(initialProgress, true);
      this.playPorcelainChime();
      return true;
    } catch {
      return false;
    }
  }

  stop() {
    this.active = false;
    document.removeEventListener('visibilitychange', this.boundVisibility);
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
    window.setTimeout(() => {
      if (!this.active && this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }, 240);
  }

  setProgress(progress, immediate = false) {
    if (!this.active || !this.ctx) return;
    const p = Math.max(0, Math.min(1, progress));
    const delta = Math.abs(p - this.lastProgress);
    const now = this.ctx.currentTime;
    const tau = immediate ? 0.04 : 0.12;

    // Act 1 (0.06..0.34): First-crack roasted bean pops as user scrolls
    if (p > 0.06 && p < 0.34 && delta > 0.004) {
      const perfNow = performance.now();
      if (perfNow - this.lastCrackMs > 155 + Math.random() * 140) {
        this.lastCrackMs = perfNow;
        this.playFirstCrackPop();
      }
    }

    // Act 2 (0.34..0.63): Velvet burr grinder bed
    let grindAmp = 0.0001;
    if (p > 0.33 && p < 0.65) {
      const bell = Math.sin(((p - 0.33) / 0.32) * Math.PI);
      const motionBoost = 0.55 + Math.min(1.0, delta * 95) * 0.45;
      grindAmp = Math.max(0.0001, bell * 0.22 * motionBoost);
      this.grindFilter.frequency.setTargetAtTime(360 + p * 340, now, tau);
    }
    this.grindGain.gain.setTargetAtTime(grindAmp, now, tau);

    // Act 3 (0.61..0.96): Rich espresso pour + crema shimmer
    let pourBody = 0.0001;
    let pourFizz = 0.0001;
    if (p > 0.61 && p < 0.97) {
      const bell = Math.sin(((p - 0.61) / 0.36) * Math.PI);
      pourBody = Math.max(0.0001, bell * 0.14);
      pourFizz = Math.max(0.0001, bell * 0.022);
      // Rising cup resonance pitch as cup fills with espresso!
      this.pourBodyFilter.frequency.setTargetAtTime(
        640 + ((p - 0.61) / 0.36) * 580,
        now,
        tau
      );
    }
    this.pourBodyGain.gain.setTargetAtTime(pourBody, now, tau);
    this.pourFizzGain.gain.setTargetAtTime(pourFizz, now, tau);

    // Subtle harmonic shimmer once reaching final climax cup
    if (p > 0.87 && !this.climaxChimed) {
      this.climaxChimed = true;
      this.playPorcelainChime();
    } else if (p < 0.72) {
      this.climaxChimed = false;
    }

    this.lastProgress = p;
  }
}

export const baristaSoundEngine = new BaristaSoundEngine();
