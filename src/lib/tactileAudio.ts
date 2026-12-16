"use client";

// Zero-dependency Pure Web Audio API Tactile Micro-SFX Synthesizer
// Strictly lazy-initialized inside user gestures; low luxury hardware gain (0.03–0.07 max).

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext || (window as WebkitWindow).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.22);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function scheduleEscapementTick(
  ctx: AudioContext,
  startTime: number,
  gainPeak = 0.042,
  freq = 2850
) {
  // Crisp high-Q filtered micro-noise impulse
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(freq, startTime);
  filter.Q.setValueAtTime(2.6, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.018);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(startTime);
  src.stop(startTime + 0.022);

  // Subtle machined metallic resonance ping
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(1780, startTime);
  osc.frequency.exponentialRampToValueAtTime(860, startTime + 0.016);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.0001, startTime);
  oscGain.gain.linearRampToValueAtTime(gainPeak * 0.65, startTime + 0.0015);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.019);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.024);
}

/** Crisp Swiss watch escapement micro-tick */
export function playTick() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    scheduleEscapementTick(ctx, ctx.currentTime, 0.045, 2900);
  } catch {
    // Gracefully ignore in restricted environments
  }
}

/** Soft staggered mechanical split-flap clacks (~5 muted ticks over ~250ms) */
export function playFlapCascade() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const offsets = [0, 0.048, 0.102, 0.165, 0.235];

    offsets.forEach((offset, idx) => {
      const t = now + offset;
      const peak = idx === offsets.length - 1 ? 0.048 : 0.036;
      const freq = 1650 + idx * 170;

      // Mechanical flap click
      const src = ctx.createBufferSource();
      src.buffer = getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(freq, t);
      filter.Q.setValueAtTime(2.0, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.0025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      src.start(t);
      src.stop(t + 0.028);

      // Subtle low chassis body resonance
      const bodyOsc = ctx.createOscillator();
      bodyOsc.type = "triangle";
      bodyOsc.frequency.setValueAtTime(260 + idx * 14, t);
      bodyOsc.frequency.exponentialRampToValueAtTime(115, t + 0.022);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0001, t);
      bodyGain.gain.linearRampToValueAtTime(0.024, t + 0.002);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(ctx.destination);

      bodyOsc.start(t);
      bodyOsc.stop(t + 0.028);
    });
  } catch {
    // Gracefully ignore
  }
}

/** Subtle metallic snap + low-pass air swish for ExecutiveKeycard 180-deg flip */
export function playCardFlip() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Metallic release snap
    scheduleEscapementTick(ctx, now, 0.044, 3400);

    // 2. Smooth low-pass air swish
    const swish = ctx.createBufferSource();
    swish.buffer = getNoiseBuffer(ctx);

    const lp = ctx.createBiquadFilter();
    lp.type = "bandpass";
    lp.frequency.setValueAtTime(620, now + 0.01);
    lp.frequency.exponentialRampToValueAtTime(1450, now + 0.09);
    lp.frequency.exponentialRampToValueAtTime(420, now + 0.19);
    lp.Q.setValueAtTime(1.4, now + 0.01);

    const swishGain = ctx.createGain();
    swishGain.gain.setValueAtTime(0.0001, now + 0.01);
    swishGain.gain.linearRampToValueAtTime(0.036, now + 0.065);
    swishGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    swish.connect(lp);
    lp.connect(swishGain);
    swishGain.connect(ctx.destination);

    swish.start(now + 0.01);
    swish.stop(now + 0.21);
  } catch {
    // Gracefully ignore
  }
}

/** Ultra-soft low-pass tactile click for Navbar 3D drawer open/close */
export function playDrawerToggle() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(185, now + 0.032);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.046, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);

    // Soft damped air click
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1100, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.028, now + 0.002);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 0.03);
  } catch {
    // Gracefully ignore
  }
}
