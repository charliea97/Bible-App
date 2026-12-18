"use client";

/**
 * Generative ambient "angelic" music, synthesised with the Web Audio API.
 * Slow choir-like chords (formant-filtered voices) in a long reverb, a soft
 * drone, and occasional high shimmer bells. Nothing is downloaded or looped.
 *
 * Browsers only allow audio after a user gesture, so `start()` must be called
 * from an event handler (see AmbientMusic.tsx).
 */

import { readJSON, writeJSON } from "./storage";

const PREF_KEY = "vl:music";
const MASTER_LEVEL = 0.1; // overall loudness: ≈ -33 dBFS RMS, a quiet bed that sits well under speech
const DUCK_LEVEL = 0.15; // fraction of MASTER_LEVEL while a verse is read aloud
const CHORD_SECONDS = 13;
const ATTACK = 4.5;
const RELEASE = 7;

// D major, slow and open. [bass, ...choir voices] as MIDI notes.
const PROGRESSION: number[][] = [
  [38, 57, 61, 64, 66], // Dmaj9
  [35, 54, 57, 61, 62], // Bm9
  [31, 54, 57, 59, 62], // Gmaj9
  [33, 52, 57, 59, 64], // Asus2
  [38, 54, 57, 62, 64], // Dadd9
  [43, 55, 59, 62, 66], // Gmaj7/D colour
  [40, 55, 59, 62, 66], // Em9
  [33, 52, 57, 61, 64], // A
];
const SHIMMER_SCALE = [74, 76, 78, 81, 83, 86, 88]; // D major pentatonic-ish, high

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

type State = { enabled: boolean; playing: boolean };

let state: State = { enabled: true, playing: false };
let hydrated = false;
const listeners = new Set<() => void>();

function emit(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  state = { ...state, enabled: readJSON<boolean>(PREF_KEY, true) !== false };
}

/* ───────────────────────── Engine ───────────────────────── */

type Engine = {
  ctx: AudioContext;
  master: GainNode;
  dry: GainNode;
  wet: GainNode;
  timers: number[];
  chordIndex: number;
  ducked: boolean;
};

let engine: Engine | null = null;

function makeImpulse(ctx: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      // Darkened noise (one-pole lowpass) with exponential tail → cathedral-ish space.
      lp = lp * 0.82 + (Math.random() * 2 - 1) * 0.18;
      data[i] = lp * Math.pow(1 - i / len, decay) * 2.2;
    }
  }
  return buf;
}

function createEngine(): Engine | null {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC({ latencyHint: "playback" });

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -24;
  comp.ratio.value = 3;
  comp.attack.value = 0.05;
  comp.release.value = 0.8;
  comp.connect(ctx.destination);

  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(comp);

  const reverb = ctx.createConvolver();
  reverb.buffer = makeImpulse(ctx, 7, 3.2);
  const wet = ctx.createGain();
  wet.gain.value = 0.85;
  reverb.connect(wet).connect(master);

  const dry = ctx.createGain();
  dry.gain.value = 0.35;
  dry.connect(master);

  // Expose the reverb input as `wet`'s source via a send node.
  const send = ctx.createGain();
  send.connect(reverb);

  return { ctx, master, dry, wet: send, timers: [], chordIndex: 0, ducked: false };
}

/** One sustained chord: choir voices through "ah" formants + sine drone. */
function playChord(e: Engine, notes: number[], when: number) {
  const { ctx } = e;
  const [bass, ...voices] = notes;
  const end = when + CHORD_SECONDS + RELEASE;

  // Envelope bus for this chord.
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(1, when + ATTACK);
  env.gain.setValueAtTime(1, when + CHORD_SECONDS);
  env.gain.linearRampToValueAtTime(0, end);
  env.connect(e.dry);
  env.connect(e.wet);

  // Choir: saws + triangle per note → shared formant filter bank.
  const choirIn = ctx.createGain();
  choirIn.gain.value = 0.5 / voices.length;
  const formants: [number, number, number][] = [
    [700, 9, 1], // F1 "ah"
    [1150, 11, 0.55],
    [2700, 14, 0.18],
  ];
  const choirOut = ctx.createGain();
  choirOut.gain.value = 1.6;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2600;
  choirOut.connect(tone).connect(env);

  // Slow vowel drift (ah ↔ oh) for a breathing, human quality.
  const vowelLfo = ctx.createOscillator();
  vowelLfo.frequency.value = 0.06 + Math.random() * 0.04;
  const vowelDepth = ctx.createGain();
  vowelDepth.gain.value = 110;
  vowelLfo.connect(vowelDepth);

  for (const [f, q, g] of formants) {
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f;
    bp.Q.value = q;
    if (f < 1000) vowelDepth.connect(bp.frequency);
    const fg = ctx.createGain();
    fg.gain.value = g;
    choirIn.connect(bp).connect(fg).connect(choirOut);
  }

  // Shared vibrato.
  const vib = ctx.createOscillator();
  vib.frequency.value = 4.6;
  const vibDepth = ctx.createGain();
  vibDepth.gain.value = 7; // cents
  vib.connect(vibDepth);

  const oscs: OscillatorNode[] = [vowelLfo, vib];
  for (const n of voices) {
    for (const [type, cents, level] of [
      ["sawtooth", -7, 1],
      ["sawtooth", 6, 1],
      ["triangle", 0, 0.8],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = midi(n);
      o.detune.value = cents + (Math.random() - 0.5) * 4;
      vibDepth.connect(o.detune);
      const g = ctx.createGain();
      g.gain.value = level;
      o.connect(g).connect(choirIn);
      oscs.push(o);
    }
  }

  // Warm drone: pure sines on the bass note and its fifth.
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.22;
  droneGain.connect(env);
  for (const [n, lvl] of [
    [bass, 1],
    [bass + 12, 0.5],
    [bass + 19, 0.2],
  ]) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = midi(n);
    const g = ctx.createGain();
    g.gain.value = lvl;
    o.connect(g).connect(droneGain);
    oscs.push(o);
  }

  for (const o of oscs) {
    o.start(when);
    o.stop(end + 0.1);
  }
  // Release graph after it finishes.
  oscs[oscs.length - 1].onended = () => {
    env.disconnect();
  };
}

/** A soft, high, bell-like shimmer that blooms in the reverb. */
function playShimmer(e: Engine, when: number) {
  const { ctx } = e;
  const note = SHIMMER_SCALE[Math.floor(Math.random() * SHIMMER_SCALE.length)];
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(0.05, when + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 6);
  const pan = ctx.createStereoPanner();
  pan.pan.value = Math.random() * 1.4 - 0.7;
  g.connect(pan);
  pan.connect(e.wet);
  const dryTap = ctx.createGain();
  dryTap.gain.value = 0.25;
  pan.connect(dryTap).connect(e.dry);

  for (const [mult, lvl] of [
    [1, 1],
    [2.01, 0.25],
    [3.0, 0.08],
  ]) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = midi(note) * mult;
    const og = ctx.createGain();
    og.gain.value = lvl;
    o.connect(og).connect(g);
    o.start(when);
    o.stop(when + 6.2);
  }
}

function schedule(e: Engine) {
  // While suspended the audio clock is frozen: don't pile up notes, just check back soon.
  const loop = () => {
    if (e.ctx.state !== "running") {
      e.timers.push(window.setTimeout(loop, 1000));
      return;
    }
    playChord(e, PROGRESSION[e.chordIndex % PROGRESSION.length], e.ctx.currentTime + 0.05);
    e.chordIndex++;
    e.timers.push(window.setTimeout(loop, (CHORD_SECONDS - 1.5) * 1000));
  };
  const shimmer = () => {
    if (e.ctx.state === "running" && Math.random() < 0.8) playShimmer(e, e.ctx.currentTime + 0.05);
    e.timers.push(window.setTimeout(shimmer, 5000 + Math.random() * 9000));
  };
  loop();
  e.timers.push(window.setTimeout(shimmer, 6000));
}

function rampMaster(e: Engine, target: number, seconds: number) {
  const t = e.ctx.currentTime;
  e.master.gain.cancelScheduledValues(t);
  e.master.gain.setValueAtTime(e.master.gain.value, t);
  e.master.gain.linearRampToValueAtTime(target, t + seconds);
}

const targetLevel = (e: Engine) => MASTER_LEVEL * (e.ducked ? DUCK_LEVEL : 1);

/* ───────────────────────── Public API ───────────────────────── */

export const ambient = {
  subscribe(fn: () => void) {
    hydrate();
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getState(): State {
    hydrate();
    return state;
  },
  getServerState(): State {
    return SERVER_STATE;
  },

  /** Call from a user-gesture handler. No-op if disabled or already playing. */
  start() {
    hydrate();
    if (!state.enabled || state.playing) return;
    if (!engine) {
      engine = createEngine();
      if (!engine) return;
      schedule(engine);
    }
    const e = engine;
    e.ctx.resume().then(() => {
      rampMaster(e, targetLevel(e), 6);
      emit({ playing: true });
    });
  },

  stop(fadeSeconds = 1.5) {
    const e = engine;
    if (!e) return emit({ playing: false });
    rampMaster(e, 0, fadeSeconds);
    emit({ playing: false });
    window.setTimeout(() => {
      if (!state.playing && e.ctx.state === "running") e.ctx.suspend();
    }, fadeSeconds * 1000 + 100);
  },

  setEnabled(enabled: boolean) {
    hydrate();
    writeJSON(PREF_KEY, enabled);
    emit({ enabled });
    if (enabled) this.start();
    else this.stop();
  },

  /** Lower the music while a verse is being read aloud. */
  duck(on: boolean) {
    if (!engine) return;
    engine.ducked = on;
    if (state.playing) rampMaster(engine, targetLevel(engine), on ? 0.6 : 2.5);
  },

  /** Pause while the tab is hidden; resume when visible. */
  setVisible(visible: boolean) {
    const e = engine;
    if (!e || !state.enabled) return;
    if (!visible && state.playing) {
      rampMaster(e, 0, 0.4);
      window.setTimeout(() => document.hidden && e.ctx.suspend(), 500);
    } else if (visible && state.playing) {
      e.ctx.resume().then(() => rampMaster(e, targetLevel(e), 3));
    }
  },
};

const SERVER_STATE: State = { enabled: true, playing: false };

// Dev-only hook for calibrating loudness from the console.
if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  (window as unknown as { __ambientEngine?: () => Engine | null }).__ambientEngine = () => engine;
}
