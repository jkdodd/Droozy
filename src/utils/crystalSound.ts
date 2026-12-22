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
  dryBus: GainNode;
  reverbSend: GainNode;
  master: GainNode;
  impulseBuffer: AudioBuffer;
  gritBuffer: AudioBuffer;
  scrapeBuffer: AudioBuffer;
}

let rig: AudioRig | null = null;

/** Generates a tiny, warm stereo tabletop/ceramic-dish room impulse response (~165 ms). */
function createTabletopImpulse(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const duration = 0.165;
  const length = Math.floor(sr * duration);
  const buffer = ctx.createBuffer(2, length, sr);

  // Subtle discrete early reflections mimicking a shallow dish on a wooden table
  const earlyTaps = [
    { ms: 2.8, l: 0.42, r: 0.24 },
    { ms: 6.4, l: 0.22, r: 0.36 },
    { ms: 11.7, l: 0.18, r: 0.16 },
    { ms: 18.5, l: 0.12, r: 0.15 },
    { ms: 27.3, l: 0.08, r: 0.07 },
  ];

  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      // Warm, fast-fading diffuse tail (pink-ish via gentle 1-pole lowpass)
      const white = Math.random() * 2 - 1;
      lp = lp * 0.62 + white * 0.38;
      const env = Math.pow(1 - t, 3.6) * (i < sr * 0.004 ? i / (sr * 0.004) : 1);
      out[i] = lp * env * 0.24;
    }

    for (const tap of earlyTaps) {
      const idx = Math.floor((tap.ms / 1000) * sr);
      if (idx + 2 < length) {
        const amp = ch === 0 ? tap.l : tap.r;
        // Soft 3-sample reflection pulse instead of a single harsh click
        out[idx] += amp * 0.25;
        out[idx + 1] += amp * 0.55;
        out[idx + 2] += amp * 0.25;
      }
    }
  }

  return buffer;
}

/** Ultra-short 7 ms asymmetric fracture/contact impulse buffer for stone-on-stone snaps. */
function createContactImpulseBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.max(64, Math.floor(sr * 0.0075));
  const buffer = ctx.createBuffer(1, len, sr);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < len; i++) {
    const t = i / len;
    const attack = i < 6 ? i / 6 : 1;
    const decay = Math.pow(1 - t, 2.8);
    // Tiny secondary micro-jitter makes contact feel irregular and organic
    const micro = 0.72 + 0.28 * Math.sin(t * Math.PI * 5.3);
    data[i] = (Math.random() * 2 - 1) * attack * decay * micro;
  }

  return buffer;
}

/** Granular 50 ms mineral-grit burst for rough crystals shifting/scraping slightly. */
function createGritBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 0.05);
  const buffer = ctx.createBuffer(1, len, sr);
  const data = buffer.getChannelData(0);

  let hold = 0;
  let gate = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.sin(Math.min(1, t * 4.2) * Math.PI * 0.5) * Math.pow(1 - t, 2.1);
    if (i % 7 === 0) {
      gate = Math.random() < 0.34 ? 0.65 + Math.random() * 0.35 : 0.08;
    }
    hold = hold * 0.32 + (Math.random() * 2 - 1) * 0.68;
    data[i] = hold * gate * env;
  }

  return buffer;
}

/** Whisper-soft 72 ms friction buffer for pebbles lightly settling on ceramic. */
function createScrapeBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 0.072);
  const buffer = ctx.createBuffer(1, len, sr);
  const data = buffer.getChannelData(0);

  let prev = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.sin(t * Math.PI) * Math.pow(1 - t, 1.35);
    const white = Math.random() * 2 - 1;
    // Slight differentiation keeps friction airy and tactile without rumble
    const hp = white - prev * 0.45;
    prev = white;
    data[i] = hp * env * 0.65;
  }

  return buffer;
}

function getAudioRig(): AudioRig | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!rig) {
      const ctx = new AudioCtx();

      // Gentle close-mic warmth roll-off (eliminates brittle digital fizz above ~7 kHz)
      const highShelf = ctx.createBiquadFilter();
      highShelf.type = 'highshelf';
      highShelf.frequency.value = 5400;
      highShelf.gain.value = -4.2;

      const airCut = ctx.createBiquadFilter();
      airCut.type = 'lowpass';
      airCut.frequency.value = 9200;
      airCut.Q.value = 0.6;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -15;
      compressor.knee.value = 20;
      compressor.ratio.value = 3.2;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;

      const master = ctx.createGain();
      master.gain.value = 0.44;

      const dryBus = ctx.createGain();
      dryBus.gain.value = 1;

      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.18;

      const convolver = ctx.createConvolver();
      convolver.buffer = createTabletopImpulse(ctx);

      dryBus.connect(highShelf);
      reverbSend.connect(convolver);
      convolver.connect(highShelf);

      highShelf.connect(airCut);
      airCut.connect(compressor);
      compressor.connect(master);
      master.connect(ctx.destination);

      rig = {
        ctx,
        dryBus,
        reverbSend,
        master,
        impulseBuffer: createContactImpulseBuffer(ctx),
        gritBuffer: createGritBuffer(ctx),
        scrapeBuffer: createScrapeBuffer(ctx),
      };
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
  active: AudioRig,
  xPercent: number,
  reverbMix = 1
): void {
  const panValue = Math.max(-0.55, Math.min(0.55, ((xPercent - 50) / 50) * 0.48));
  let tail: AudioNode = node;
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.value = panValue;
    node.connect(panner);
    tail = panner;
  }
  tail.connect(active.dryBus);
  if (reverbMix > 0) {
    if (reverbMix === 1) {
      tail.connect(active.reverbSend);
    } else {
      const send = ctx.createGain();
      send.gain.value = reverbMix;
      tail.connect(send);
      send.connect(active.reverbSend);
    }
  }
}

function randBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

interface StoneImpactOptions {
  x: number;
  /** Roughly 0 (tiny chip) to 1 (large palm stone) */
  sizeNorm: number;
  gain: number;
  texture: TextureMode;
  isChip: boolean;
  /** Whether the stone lands on the bare ceramic dish (warmer thud) vs another stone (brighter clack) */
  onDish?: boolean;
  /** Optional subtle grit/friction tail */
  withSkitter?: boolean;
  /** Lightweight path for quiet micro-bounces and settle ticks */
  lite?: boolean;
}

/**
 * Physical Foley model of a real mineral/tumbled stone tapping ceramic or another stone:
 *  1) Sub-4ms contact snap (bandpassed irregular noise impulse)
 *  2) Modal body resonance (parallel high-Q bandpass filters excited by the impulse — zero synth beep!)
 *  3) Subtle ceramic/wood dish body thud giving real physical weight
 *  4) Optional micro-grit skitter tail for rough crystals settling
 */
function scheduleStoneImpact(
  active: AudioRig,
  when: number,
  options: StoneImpactOptions
): void {
  const { ctx, impulseBuffer, gritBuffer, scrapeBuffer } = active;
  const {
    x,
    sizeNorm,
    gain,
    texture,
    isChip,
    onDish = false,
    withSkitter = false,
    lite = false,
  } = options;
  const isRough = texture === 'rough';

  const output = ctx.createGain();
  output.gain.value = gain;
  connectWithPan(ctx, output, active, x, isChip ? 0.72 : 1);

  // Subtle per-stone randomisation so no two rocks sound alike
  const pitchJitter = randBetween(0.86, 1.16);
  const brightBase = isChip
    ? randBetween(3400, 5600)
    : (isRough ? 2150 : 1850) - sizeNorm * 820;
  const coreFreq = Math.max(580, brightBase * pitchJitter);

  // 1) Dry contact snap (gives immediate tactile rock-to-rock edge)
  const snap = ctx.createBufferSource();
  snap.buffer = impulseBuffer;
  snap.playbackRate.value = isChip ? randBetween(1.15, 1.55) : randBetween(0.75, 1.25);

  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = 'bandpass';
  snapFilter.frequency.value = Math.min(
    7800,
    coreFreq * (isRough ? randBetween(1.85, 2.6) : randBetween(1.45, 2.1))
  );
  snapFilter.Q.value = isRough ? randBetween(1.1, 1.8) : randBetween(1.3, 2.2);

  const snapGain = ctx.createGain();
  snapGain.gain.value = isRough ? 1.18 : 0.92;

  snap.connect(snapFilter);
  snapFilter.connect(snapGain);
  snapGain.connect(output);
  snap.start(when);
  snap.stop(when + 0.016);

  // 2) Modal stone resonances: excite high-Q bandpass filters with the same contact impulse
  //    (produces natural stony "tock/clink" without sustained pure oscillator tones!)
  const modeRatios = lite
    ? [1]
    : isChip
      ? [1, randBetween(1.52, 1.86), randBetween(2.34, 2.88)]
      : isRough
        ? [1, randBetween(1.41, 1.69), randBetween(2.18, 2.66), randBetween(3.15, 3.65)]
        : [1, randBetween(1.58, 1.92), randBetween(2.46, 2.94), randBetween(3.42, 3.92)];

  const modeWeights = lite
    ? [0.95]
    : isChip
      ? [0.75, 0.45, 0.25]
      : isRough
        ? [0.85, 0.56, 0.34, 0.16]
        : [0.95, 0.62, 0.36, 0.18];

  modeRatios.forEach((ratio, idx) => {
    const freq = coreFreq * ratio;
    if (freq > ctx.sampleRate * 0.42) return;

    const src = ctx.createBufferSource();
    src.buffer = impulseBuffer;
    src.playbackRate.value = randBetween(0.9, 1.12);

    const modal = ctx.createBiquadFilter();
    modal.type = 'bandpass';
    modal.frequency.value = freq;
    // Higher modes are damped faster; smooth pebbles ring a touch cleaner than rough rocks
    const baseQ = isRough
      ? isChip
        ? 11
        : 13
      : isChip
        ? 16
        : 22;
    modal.Q.value = Math.max(6, baseQ * (1 - idx * 0.15) * randBetween(0.85, 1.2));

    const modeGain = ctx.createGain();
    modeGain.gain.value = modeWeights[idx] * (isRough ? 1.55 : 1.85);

    src.connect(modal);
    modal.connect(modeGain);
    modeGain.connect(output);
    src.start(when);
    src.stop(when + 0.085);
  });

  // Tiny damped fundamental body knock (very short, subtle pitch drop — never whistles)
  const bodyDur = isChip ? randBetween(0.014, 0.024) : randBetween(0.024, 0.044) * (0.85 + sizeNorm * 0.4);
  const bodyOsc = ctx.createOscillator();
  bodyOsc.type = 'triangle';
  const bodyFreq = coreFreq * (isRough ? randBetween(0.96, 1.03) : randBetween(0.99, 1.04));
  bodyOsc.frequency.setValueAtTime(bodyFreq * 1.035, when);
  bodyOsc.frequency.exponentialRampToValueAtTime(bodyFreq, when + 0.008);

  const bodyLp = ctx.createBiquadFilter();
  bodyLp.type = 'lowpass';
  bodyLp.frequency.value = Math.min(4800, bodyFreq * 1.65);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.0001, when);
  bodyGain.gain.linearRampToValueAtTime(isRough ? 0.14 : 0.22, when + 0.0012);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, when + bodyDur);

  bodyOsc.connect(bodyLp);
  bodyLp.connect(bodyGain);
  bodyGain.connect(output);
  bodyOsc.start(when);
  bodyOsc.stop(when + bodyDur + 0.01);

  // 3) Sympathetic ceramic/tabletop thud (anchors larger stones in physical space)
  if (!isChip && (onDish || sizeNorm > 0.25)) {
    const thudDur = randBetween(0.022, 0.042) + sizeNorm * 0.016;
    const thudFreq = randBetween(220, 410) * (1.12 - sizeNorm * 0.34);

    const thudOsc = ctx.createOscillator();
    thudOsc.type = 'sine';
    thudOsc.frequency.setValueAtTime(thudFreq * 1.18, when);
    thudOsc.frequency.exponentialRampToValueAtTime(thudFreq * 0.86, when + thudDur);

    const thudGain = ctx.createGain();
    const thudPeak = (onDish ? 0.3 : 0.16) * (0.55 + sizeNorm * 0.65);
    thudGain.gain.setValueAtTime(0.0001, when);
    thudGain.gain.linearRampToValueAtTime(thudPeak, when + 0.0018);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, when + thudDur);

    thudOsc.connect(thudGain);
    thudGain.connect(output);
    thudOsc.start(when);
    thudOsc.stop(when + thudDur + 0.01);
  }

  // 4) Whisper-quiet mineral grit / pebble friction tail
  if (withSkitter) {
    const gritSrc = ctx.createBufferSource();
    gritSrc.buffer = isRough ? gritBuffer : scrapeBuffer;
    gritSrc.playbackRate.value = randBetween(0.82, 1.28);

    const gritFilter = ctx.createBiquadFilter();
    gritFilter.type = 'bandpass';
    gritFilter.frequency.value = isRough ? randBetween(2600, 4800) : randBetween(1900, 3400);
    gritFilter.Q.value = isRough ? 1.4 : 2.1;

    const gritGain = ctx.createGain();
    gritGain.gain.value = isRough ? 0.34 : 0.16;

    const gritStart = when + randBetween(0.006, 0.015);
    gritSrc.connect(gritFilter);
    gritFilter.connect(gritGain);
    gritGain.connect(output);
    gritSrc.start(gritStart);
    gritSrc.stop(gritStart + 0.08);
  }
}

/**
 * Physical carved-jade / porcelain-bowl tap for rare lucky stones:
 * replaces synth chord arpeggios with a single grounded stone knock that lets
 * a delicate, naturally inharmonic resonant ring bloom softly.
 */
function scheduleLuckyStoneRing(
  active: AudioRig,
  when: number,
  xPercent: number,
  texture: TextureMode
): void {
  const { ctx } = active;
  const output = ctx.createGain();
  output.gain.value = 0.24;
  connectWithPan(ctx, output, active, xPercent, 1.45);

  // Subtle unquantized base pitch (sounds like a real carved agate/jade piece, not a piano note)
  const baseFreq = randBetween(980, 1340);
  const partials = [
    { ratio: 1, amp: 0.48, dur: randBetween(0.36, 0.46) },
    { ratio: randBetween(2.64, 2.79), amp: 0.2, dur: randBetween(0.18, 0.26) },
    { ratio: randBetween(4.08, 4.34), amp: 0.09, dur: randBetween(0.09, 0.14) },
  ];

  partials.forEach((p, idx) => {
    const freq = baseFreq * p.ratio;
    if (freq > ctx.sampleRate * 0.42) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    // Natural tiny pitch glide as energy relaxes in a real struck stone
    osc.frequency.setValueAtTime(freq * (1 + (idx === 0 ? 0.003 : 0.006)), when);
    osc.frequency.exponentialRampToValueAtTime(freq, when + 0.04);

    // Extremely subtle beating pair on the fundamental adds authentic ceramic/jade warmth
    const osc2 = idx === 0 ? ctx.createOscillator() : null;
    if (osc2) {
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * randBetween(1.0025, 1.0045), when);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(
      p.amp * (texture === 'rough' ? 0.85 : 1),
      when + 0.0045 + idx * 0.002
    );
    env.gain.exponentialRampToValueAtTime(0.0001, when + p.dur);

    osc.connect(env);
    if (osc2) osc2.connect(env);
    env.connect(output);

    osc.start(when);
    osc.stop(when + p.dur + 0.02);
    if (osc2) {
      osc2.start(when);
      osc2.stop(when + p.dur + 0.02);
    }
  });
}

/**
 * Plays a naturalistic cascade of real minerals & tumbled pebbles pouring into a shallow ceramic dish.
 */
export function playCrystalPour(options: CrystalPourOptions): void {
  const active = getAudioRig();
  if (!active) return;

  const { stones, chips, texture, hasLucky, luckyX = 50, luckyDelayMs = 260 } = options;
  const now = active.ctx.currentTime + 0.015;
  const isRough = texture === 'rough';

  // Cap density so the pour always feels tactile, unhurried, and physically plausible
  const chosenStones = stones
    .slice()
    .sort((a, b) => a.delayMs - b.delayMs)
    .filter((_, idx) => idx < 11);

  chosenStones.forEach((stone, idx) => {
    // Organic non-uniform cascade spacing (cluster-y rather than metronomic)
    const jitter = randBetween(-0.018, 0.032);
    const offsetSec = Math.max(
      0.02,
      Math.min(0.68, (stone.delayMs / 1000) * 0.84 + 0.06 + idx * 0.011 + jitter)
    );
    const sizeNorm = Math.max(0, Math.min(1, (stone.size - 10) / 26));
    const gain = (isRough ? 0.24 : 0.22) + sizeNorm * 0.14 + randBetween(-0.03, 0.04);
    const onDish = idx < 3 || Math.random() < 0.35;

    scheduleStoneImpact(active, now + offsetSec, {
      x: stone.x,
      sizeNorm,
      gain,
      texture,
      isChip: false,
      onDish,
      withSkitter: isRough ? Math.random() < 0.52 : Math.random() < 0.24,
    });

    // Natural bounce: stone tips back onto the dish or neighbour 20–50 ms later
    if (Math.random() < 0.55) {
      const bounce1 = offsetSec + randBetween(0.024, 0.052);
      scheduleStoneImpact(active, now + bounce1, {
        x: stone.x + randBetween(-4, 4),
        sizeNorm: Math.max(0, sizeNorm - 0.18),
        gain: gain * randBetween(0.32, 0.48),
        texture,
        isChip: false,
        onDish: false,
        withSkitter: false,
        lite: true,
      });

      // Occasional tiny final settle tick
      if (Math.random() < 0.36) {
        const bounce2 = bounce1 + randBetween(0.032, 0.065);
        scheduleStoneImpact(active, now + bounce2, {
          x: stone.x + randBetween(-6, 6),
          sizeNorm: 0.08,
          gain: gain * randBetween(0.14, 0.22),
          texture,
          isChip: true,
          onDish: false,
          withSkitter: false,
          lite: true,
        });
      }
    }
  });

  // Trailing feather-light mineral chips landing on top
  chips.slice(0, 7).forEach((chip, idx) => {
    const offsetSec = Math.min(0.86, 0.2 + idx * 0.052 + randBetween(0, 0.06));
    scheduleStoneImpact(active, now + offsetSec, {
      x: chip.x,
      sizeNorm: 0,
      gain: randBetween(0.11, 0.18),
      texture,
      isChip: true,
      onDish: false,
      withSkitter: isRough && Math.random() < 0.4,
    });
  });

  // Subtle carved-jade / porcelain ring when a rare lucky stone lands in the dish
  if (hasLucky) {
    const luckyOffsetSec = Math.min(
      0.56,
      Math.max(0.22, (luckyDelayMs / 1000) * 0.8 + 0.1)
    );
    scheduleStoneImpact(active, now + luckyOffsetSec, {
      x: luckyX,
      sizeNorm: 0.58,
      gain: 0.26,
      texture,
      isChip: false,
      onDish: true,
      withSkitter: false,
    });
    scheduleLuckyStoneRing(active, now + luckyOffsetSec + 0.002, luckyX, texture);
  }
}

/**
 * Plays a single crisp, tactile mineral tap when picking, swapping, or inspecting a stone.
 */
export function playCrystalTap(
  texture: TextureMode,
  options?: { x?: number; isChip?: boolean; isLucky?: boolean }
): void {
  const active = getAudioRig();
  if (!active) return;

  const { x = 50, isChip = false, isLucky = false } = options ?? {};
  const now = active.ctx.currentTime + 0.005;

  if (isLucky) {
    scheduleStoneImpact(active, now, {
      x,
      sizeNorm: 0.55,
      gain: 0.28,
      texture,
      isChip: false,
      onDish: true,
      withSkitter: false,
    });
    scheduleLuckyStoneRing(active, now + 0.002, x, texture);
    return;
  }

  scheduleStoneImpact(active, now, {
    x,
    sizeNorm: isChip ? 0 : randBetween(0.32, 0.55),
    gain: isChip ? 0.18 : 0.28,
    texture,
    isChip,
    onDish: !isChip,
    withSkitter: texture === 'rough' && !isChip && Math.random() < 0.45,
  });
}

/**
 * Plays two distinct stones lightly knocking together when adding a tier or switching Rough/Smooth.
 */
export function playCrystalPair(texture: TextureMode): void {
  const active = getAudioRig();
  if (!active) return;

  const now = active.ctx.currentTime + 0.008;
  const gap = randBetween(0.044, 0.068);

  scheduleStoneImpact(active, now, {
    x: 42,
    sizeNorm: 0.52,
    gain: 0.25,
    texture,
    isChip: false,
    onDish: true,
    withSkitter: texture === 'rough',
  });

  scheduleStoneImpact(active, now + gap, {
    x: 58,
    sizeNorm: 0.28,
    gain: 0.2,
    texture,
    isChip: false,
    onDish: false,
    withSkitter: false,
  });

  // Subtle settling micro-tick
  if (Math.random() < 0.65) {
    scheduleStoneImpact(active, now + gap + randBetween(0.032, 0.048), {
      x: 55,
      sizeNorm: 0.08,
      gain: 0.09,
      texture,
      isChip: true,
      onDish: false,
      withSkitter: false,
      lite: true,
    });
  }
}
