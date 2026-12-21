import type { TextureMode } from '../data/gemstones';

export interface PourStoneSound {
  /** Horizontal dish position (0..100) for subtle stereo spread */
  x: number;
  /** Visual diameter percentage roughly 6..36 */
  size: number;
  /** Optional relative delay offset in ms */
  delayMs: number;
}

export interface CrystalPourOptions {
  stones: PourStoneSound[];
  chips: PourStoneSound[];
  texture: TextureMode;
  hasLucky: boolean;
  luckyX?: number;
  luckyDelayMs?: number;
}

interface AudioRig {
  ctx: AudioContext;
  master: GainNode;
  noiseBuffer: AudioBuffer;
}

let rig: AudioRig | null = null;

function getAudioRig(): AudioRig | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!rig) {
      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.12;

      const master = ctx.createGain();
      master.gain.value = 0.3;

      compressor.connect(master);
      master.connect(ctx.destination);

      // Short crisp white-noise buffer for micro impact transients
      const sampleRate = ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.045);
      const noiseBuffer = ctx.createBuffer(1, len, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        // Taper quickly so every noise click feels dry and stony
        const env = Math.pow(1 - i / len, 2.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      rig = { ctx, master, noiseBuffer };
    }

    if (rig.ctx.state === 'suspended') {
      void rig.ctx.resume().catch(() => {
        // browser may block resume until next gesture
      });
    }
    return rig;
  } catch {
    return null;
  }
}

function connectWithPan(
  ctx: AudioContext,
  node: AudioNode,
  dest: AudioNode,
  xPercent: number
): void {
  const panValue = Math.max(-0.58, Math.min(0.58, ((xPercent - 50) / 50) * 0.52));
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.value = panValue;
    node.connect(panner);
    panner.connect(dest);
  } else {
    node.connect(dest);
  }
}

/**
 * Schedules a single delicate crystal-on-dish tinkle using inharmonic glassy
 * sine partials paired with a tiny filtered noise click transient.
 */
function scheduleCrystalTap(
  active: AudioRig,
  when: number,
  options: {
    x: number;
    baseFreq: number;
    gain: number;
    decay: number;
    isChip: boolean;
    texture: TextureMode;
  }
): void {
  const { ctx, master, noiseBuffer } = active;
  const { x, baseFreq, gain, decay, isChip, texture } = options;
  const isRough = texture === 'rough';

  const output = ctx.createGain();
  output.gain.value = gain;
  connectWithPan(ctx, output, master, x);

  // 1) Crisp mineral click transient
  const click = ctx.createBufferSource();
  click.buffer = noiseBuffer;
  const clickFilter = ctx.createBiquadFilter();
  clickFilter.type = 'bandpass';
  clickFilter.frequency.value = Math.min(
    11000,
    baseFreq * (isRough ? 2.15 : 1.65) * (0.92 + Math.random() * 0.16)
  );
  clickFilter.Q.value = isChip ? 4.2 : isRough ? 3.2 : 2.6;

  const clickGain = ctx.createGain();
  const clickPeak = isRough ? 0.52 : 0.34;
  clickGain.gain.setValueAtTime(0.0001, when);
  clickGain.gain.linearRampToValueAtTime(clickPeak, when + 0.0012);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, when + (isChip ? 0.011 : 0.018));

  click.connect(clickFilter);
  clickFilter.connect(clickGain);
  clickGain.connect(output);
  click.start(when);
  click.stop(when + 0.03);

  // 2) Inharmonic quartz/ceramic resonant partials
  const ratios = isRough
    ? [1, 2.756 + (Math.random() - 0.5) * 0.08, 4.92]
    : [1, 2.38 + (Math.random() - 0.5) * 0.05, 3.86];
  const weights = isChip ? [0.55, 0.35, 0.18] : [0.68, 0.28, 0.12];

  ratios.forEach((ratio, idx) => {
    const freq = baseFreq * ratio;
    if (freq > ctx.sampleRate * 0.44) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * (1 + (Math.random() - 0.5) * 0.004), when);

    const partialGain = ctx.createGain();
    const partialDecay = decay * (idx === 0 ? 1 : idx === 1 ? 0.56 : 0.36);
    const amp = weights[idx];

    partialGain.gain.setValueAtTime(0.0001, when);
    partialGain.gain.linearRampToValueAtTime(amp, when + 0.0015);
    partialGain.gain.exponentialRampToValueAtTime(0.0001, when + partialDecay);

    osc.connect(partialGain);
    partialGain.connect(output);
    osc.start(when);
    osc.stop(when + partialDecay + 0.015);
  });
}

/**
 * Plays a delicate glass-harp shimmer when a rare carved lucky rock appears.
 */
function scheduleLuckyChime(active: AudioRig, when: number, xPercent: number): void {
  const { ctx, master } = active;
  // Gentle sparkling major-9th / pentatonic voicings (never harsh or loud)
  const chords = [
    [1174.66, 1760.0, 2349.32, 2637.02], // D6, A6, D7, E7
    [1318.51, 1975.53, 2637.02, 3520.0], // E6, B6, E7, A7
    [1046.5, 1567.98, 2349.32, 3135.96], // C6, G6, D7, G7
  ];
  const notes = chords[Math.floor(Math.random() * chords.length)];

  const output = ctx.createGain();
  output.gain.value = 0.24;
  connectWithPan(ctx, output, master, xPercent);

  notes.forEach((freq, i) => {
    const start = when + i * 0.068;
    const dur = 0.72 + i * 0.11;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    // Subtle crystalline shimmer overtone
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2.003, start);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, start);
    g1.gain.linearRampToValueAtTime(0.5 - i * 0.07, start + 0.014);
    g1.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, start);
    g2.gain.linearRampToValueAtTime(0.11, start + 0.018);
    g2.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.55);

    osc.connect(g1);
    shimmer.connect(g2);
    g1.connect(output);
    g2.connect(output);

    osc.start(start);
    shimmer.start(start);
    osc.stop(start + dur + 0.04);
    shimmer.stop(start + dur * 0.6 + 0.04);
  });
}

/**
 * Plays an ASMR cascade of light crystal confetti dropping into a shallow dish.
 */
export function playCrystalPour(options: CrystalPourOptions): void {
  const active = getAudioRig();
  if (!active) return;

  const { stones, chips, texture, hasLucky, luckyX = 50, luckyDelayMs = 260 } = options;
  const now = active.ctx.currentTime + 0.015;
  const isRough = texture === 'rough';

  // Cap density so the pour always feels airy, delicate, and ASMR rather than cluttered
  const chosenStones = stones
    .slice()
    .sort((a, b) => a.delayMs - b.delayMs)
    .filter((_, idx) => idx < 11);

  chosenStones.forEach((stone, idx) => {
    // Map drop animation start into crisp landing feel (slightly faster than end of fade)
    const offsetSec = Math.min(0.68, stone.delayMs / 1000 * 0.85 + 0.07 + idx * 0.012);
    const sizeNorm = Math.max(0, Math.min(1, (stone.size - 10) / 26));
    const baseFreq = (isRough ? 2950 : 2550) - sizeNorm * 1050 + (Math.random() - 0.5) * 260;
    const gain = 0.095 + sizeNorm * 0.06 + Math.random() * 0.025;
    const decay = (isRough ? 0.075 : 0.115) + sizeNorm * 0.035;

    scheduleCrystalTap(active, now + offsetSec, {
      x: stone.x,
      baseFreq,
      gain,
      decay,
      isChip: false,
      texture,
    });

    // Occasional tiny second micro-bounce as a stone lightly settles on the dish
    if (idx % 3 === 1 && Math.random() < 0.7) {
      const bounceOffset = offsetSec + 0.045 + Math.random() * 0.035;
      scheduleCrystalTap(active, now + bounceOffset, {
        x: stone.x + (Math.random() - 0.5) * 4,
        baseFreq: baseFreq * (1.06 + Math.random() * 0.06),
        gain: gain * 0.34,
        decay: decay * 0.55,
        isChip: false,
        texture,
      });
    }
  });

  // Trailing feather-light confetti chip tinkles
  chips.slice(0, 7).forEach((chip, idx) => {
    const offsetSec = Math.min(0.86, 0.24 + idx * 0.055 + Math.random() * 0.035);
    const baseFreq = (isRough ? 4800 : 4300) + Math.random() * 1700;
    scheduleCrystalTap(active, now + offsetSec, {
      x: chip.x,
      baseFreq,
      gain: 0.05 + Math.random() * 0.025,
      decay: isRough ? 0.048 : 0.068,
      isChip: true,
      texture,
    });
  });

  // Special crystalline shimmer if a rare carved lucky rock landed in the dish
  if (hasLucky) {
    const luckyOffsetSec = Math.min(0.55, Math.max(0.24, luckyDelayMs / 1000 * 0.8 + 0.12));
    scheduleLuckyChime(active, now + luckyOffsetSec, luckyX);
  }
}

/**
 * Plays a single soft mineral tap when picking, swapping, or switching finish.
 */
export function playCrystalTap(
  texture: TextureMode,
  options?: { x?: number; isChip?: boolean; isLucky?: boolean }
): void {
  const active = getAudioRig();
  if (!active) return;

  const { x = 50, isChip = false, isLucky = false } = options ?? {};
  const isRough = texture === 'rough';
  const now = active.ctx.currentTime + 0.005;

  if (isLucky) {
    scheduleCrystalTap(active, now, {
      x,
      baseFreq: isRough ? 2780 : 2480,
      gain: 0.13,
      decay: 0.11,
      isChip: false,
      texture,
    });
    scheduleLuckyChime(active, now + 0.04, x);
    return;
  }

  scheduleCrystalTap(active, now, {
    x,
    baseFreq: isChip
      ? (isRough ? 4700 : 4200) + Math.random() * 1200
      : (isRough ? 2650 : 2250) + (Math.random() - 0.5) * 320,
    gain: isChip ? 0.08 : 0.13,
    decay: isChip ? 0.058 : isRough ? 0.085 : 0.12,
    isChip,
    texture,
  });
}

/**
 * Plays a gentle two-chip clink when adding a tier or switching Rough/Smooth.
 */
export function playCrystalPair(texture: TextureMode): void {
  const active = getAudioRig();
  if (!active) return;

  const isRough = texture === 'rough';
  const now = active.ctx.currentTime + 0.008;

  scheduleCrystalTap(active, now, {
    x: 42,
    baseFreq: (isRough ? 2750 : 2350) + (Math.random() - 0.5) * 200,
    gain: 0.11,
    decay: isRough ? 0.08 : 0.11,
    isChip: false,
    texture,
  });
  scheduleCrystalTap(active, now + 0.068, {
    x: 58,
    baseFreq: (isRough ? 3450 : 3050) + (Math.random() - 0.5) * 220,
    gain: 0.09,
    decay: isRough ? 0.07 : 0.1,
    isChip: false,
    texture,
  });
}
