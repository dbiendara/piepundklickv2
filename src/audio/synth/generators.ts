import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "../../config.js";

const SR = CONFIG.audio.sampleRate; // 48000 Hz

function makeBuffer(sec: number): Float32Array {
  return new Float32Array(Math.floor(SR * sec));
}

function lowpass(arr: Float32Array, cutoffHz: number): void {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SR;
  const alpha = dt / (rc + dt);
  let y = 0;
  for (let i = 0; i < arr.length; i++) {
    y = y + alpha * (arr[i] - y);
    arr[i] = y;
  }
}

function writeStereoWav(filePath: string, samples: Float32Array): void {
  const numFrames = samples.length;
  const dataSize = numFrames * 4; // 16-bit stereo
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // stereo
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numFrames; i++) {
    const v = Math.max(-0.98, Math.min(0.98, samples[i]));
    const s16 = Math.round(v * 32767);
    buf.writeInt16LE(s16, 44 + i * 4);
    buf.writeInt16LE(s16, 44 + i * 4 + 2);
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
}

/** Deterministischer Pseudo-Zufallsgenerator, damit prozedurale Sounds reproduzierbar bleiben */
function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type SynthGeneratorFn = () => Float32Array;

const GENERATORS: Record<string, SynthGeneratorFn> = {
  // 1. Warm acoustic chime (gentle marimba/kalimba C-major triad arpeggio)
  chime_soft() {
    const buf = makeBuffer(1.4);
    const notes = [
      { f: 523.25, t0: 0.0, amp: 0.35 },
      { f: 659.25, t0: 0.11, amp: 0.32 },
      { f: 783.99, t0: 0.22, amp: 0.34 },
      { f: 1046.5, t0: 0.34, amp: 0.25 },
    ];
    for (const n of notes) {
      const start = Math.floor(n.t0 * SR);
      for (let i = start; i < buf.length; i++) {
        const t = (i - start) / SR;
        const env = Math.min(1, t / 0.012) * Math.exp(-t * 4.2);
        buf[i] +=
          n.amp *
          env *
          (0.78 * Math.sin(2 * Math.PI * n.f * t) +
            0.18 * Math.sin(2 * Math.PI * n.f * 2 * t) * Math.exp(-t * 8) +
            0.04 * Math.sin(2 * Math.PI * n.f * 3 * t) * Math.exp(-t * 14));
      }
    }
    return buf;
  },

  // 2. Sweet melodic bird chirp (3 gentle morning chirps)
  bird_chirp() {
    const buf = makeBuffer(1.25);
    const chirps = [
      { t0: 0.05, dur: 0.14, fStart: 2500, fPeak: 3700, fEnd: 2900 },
      { t0: 0.28, dur: 0.12, fStart: 2800, fPeak: 4100, fEnd: 3200 },
      { t0: 0.52, dur: 0.18, fStart: 2600, fPeak: 3900, fEnd: 3400 },
    ];
    for (const c of chirps) {
      const start = Math.floor(c.t0 * SR);
      const len = Math.floor(c.dur * SR);
      let phase = 0;
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const u = j / len;
        const f =
          u < 0.45
            ? c.fStart + (c.fPeak - c.fStart) * Math.sin((u / 0.45) * (Math.PI / 2))
            : c.fPeak + (c.fEnd - c.fPeak) * ((u - 0.45) / 0.55);
        phase += (2 * Math.PI * f) / SR;
        const env = Math.sin(Math.PI * u) ** 1.4;
        buf[start + j] += 0.34 * env * (Math.sin(phase) + 0.15 * Math.sin(phase * 2));
      }
    }
    lowpass(buf, 5200);
    return buf;
  },

  // 3. Mechanical lock click & turn (two crisp metallic clicks)
  lock_open() {
    const rand = createRng(303);
    const buf = makeBuffer(0.65);
    const clicks = [0.08, 0.28];
    for (const t0 of clicks) {
      const start = Math.floor(t0 * SR);
      const len = Math.floor(0.09 * SR);
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const t = j / SR;
        const env = Math.exp(-t * 55);
        const noise = (rand() * 2 - 1) * 0.4;
        const metal =
          Math.sin(2 * Math.PI * 1450 * t) * 0.4 +
          Math.sin(2 * Math.PI * 2680 * t) * 0.3 +
          Math.sin(2 * Math.PI * 4120 * t) * 0.15;
        buf[start + j] += 0.65 * env * (noise + metal);
      }
    }
    return buf;
  },

  // 4. Soft paper page turn (filtered airy swoosh)
  page_turn() {
    const rand = createRng(404);
    const buf = makeBuffer(0.45);
    for (let i = 0; i < buf.length; i++) {
      const u = i / buf.length;
      const env = Math.sin(Math.PI * u) ** 1.6;
      buf[i] = (rand() * 2 - 1) * 0.35 * env;
    }
    lowpass(buf, 2400);
    return buf;
  },

  // 5. Gentle wooden door opening (warm low latch + soft whoosh)
  door_open() {
    const rand = createRng(505);
    const buf = makeBuffer(0.9);
    for (let i = 0; i < buf.length; i++) {
      const t = i / SR;
      if (t >= 0.05 && t < 0.14) {
        const dt = t - 0.05;
        buf[i] +=
          0.45 * Math.exp(-dt * 45) * (Math.sin(2 * Math.PI * 620 * dt) + (rand() * 2 - 1) * 0.3);
      }
      if (t >= 0.15) {
        const u = (t - 0.15) / 0.75;
        const env = Math.sin(Math.PI * Math.min(1, u)) ** 1.5;
        const creak = Math.sin(2 * Math.PI * (240 + 70 * u) * t) * 0.12;
        const air = (rand() * 2 - 1) * 0.14;
        buf[i] += env * (creak + air);
      }
    }
    lowpass(buf, 1600);
    return buf;
  },

  // 6. Friendly UI toggle click
  toggle_click() {
    const buf = makeBuffer(0.22);
    for (let i = 0; i < buf.length; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 40);
      buf[i] = 0.45 * env * Math.sin(2 * Math.PI * (720 + 380 * Math.min(1, t * 25)) * t);
    }
    return buf;
  },

  // 7. Gentle passing car hum (warm soft Doppler purr)
  car_pass() {
    const rand = createRng(707);
    const buf = makeBuffer(1.8);
    let phase = 0;
    for (let i = 0; i < buf.length; i++) {
      const u = i / buf.length;
      const env = Math.sin(Math.PI * u) ** 1.3;
      const f = 115 - 28 * u;
      phase += (2 * Math.PI * f) / SR;
      const engine =
        0.22 * Math.sin(phase) + 0.12 * Math.sin(phase * 2) + 0.06 * Math.sin(phase * 3);
      const road = (rand() * 2 - 1) * 0.12;
      buf[i] = env * (engine + road);
    }
    lowpass(buf, 900);
    return buf;
  },

  // 8. Friendly playful short double-woof (soft, warm, non-startling)
  dog_bark() {
    const rand = createRng(808);
    const buf = makeBuffer(0.95);
    const barks = [0.08, 0.42];
    for (const t0 of barks) {
      const start = Math.floor(t0 * SR);
      const len = Math.floor(0.18 * SR);
      let phase = 0;
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const u = j / len;
        const f = 260 + 180 * Math.sin(Math.PI * u) - 90 * u;
        phase += (2 * Math.PI * f) / SR;
        const env = Math.sin(Math.PI * u) ** 1.2;
        const formant =
          Math.sin(phase) * 0.45 + Math.sin(phase * 2) * 0.25 + (rand() * 2 - 1) * 0.15;
        buf[start + j] += 0.45 * env * formant;
      }
    }
    lowpass(buf, 1400);
    return buf;
  },

  // 9. Soft connection ping (warm glass/woodbell harmonic)
  signal_ping() {
    const buf = makeBuffer(0.75);
    const tones = [
      { f: 660, t0: 0.0, amp: 0.34 },
      { f: 990, t0: 0.14, amp: 0.28 },
    ];
    for (const tn of tones) {
      const start = Math.floor(tn.t0 * SR);
      for (let i = start; i < buf.length; i++) {
        const t = (i - start) / SR;
        const env = Math.min(1, t / 0.01) * Math.exp(-t * 6.5);
        buf[i] +=
          tn.amp * env * (Math.sin(2 * Math.PI * tn.f * t) + 0.2 * Math.sin(2 * Math.PI * tn.f * 2 * t));
      }
    }
    return buf;
  },

  // 10. Paper plane / mail delivery whoosh
  mail_whoosh() {
    const rand = createRng(1010);
    const buf = makeBuffer(0.65);
    for (let i = 0; i < buf.length; i++) {
      const u = i / buf.length;
      const env = Math.sin(Math.PI * u) ** 1.4;
      const tone = Math.sin(2 * Math.PI * (320 + 480 * u) * (i / SR)) * 0.14;
      const air = (rand() * 2 - 1) * 0.36;
      buf[i] = env * (tone + air);
    }
    lowpass(buf, 2200);
    return buf;
  },

  // 11. Gentle wrench ratchet clicks
  wrench_ratchet() {
    const rand = createRng(1111);
    const buf = makeBuffer(0.85);
    const times = [0.06, 0.15, 0.24, 0.33, 0.52, 0.61];
    for (const t0 of times) {
      const start = Math.floor(t0 * SR);
      const len = Math.floor(0.045 * SR);
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const t = j / SR;
        const env = Math.exp(-t * 85);
        buf[start + j] +=
          0.5 * env * (Math.sin(2 * Math.PI * 1850 * t) * 0.5 + (rand() * 2 - 1) * 0.45);
      }
    }
    lowpass(buf, 3600);
    return buf;
  },

  // 12. Paper crumple & soft bin drop
  trash_drop() {
    const rand = createRng(1212);
    const buf = makeBuffer(0.75);
    for (let i = 0; i < buf.length; i++) {
      const t = i / SR;
      if (t >= 0.05 && t < 0.32) {
        const u = (t - 0.05) / 0.27;
        const flutter = 0.6 + 0.4 * Math.sin(2 * Math.PI * 26 * t);
        buf[i] += (rand() * 2 - 1) * 0.28 * Math.sin(Math.PI * u) * flutter;
      }
      if (t >= 0.38 && t < 0.6) {
        const dt = t - 0.38;
        buf[i] += 0.42 * Math.exp(-dt * 26) * Math.sin(2 * Math.PI * (165 - 60 * dt) * dt);
      }
    }
    lowpass(buf, 2600);
    return buf;
  },

  // 13. Warm rising power-up chime
  power_up() {
    const buf = makeBuffer(1.0);
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((f, idx) => {
      const start = Math.floor(idx * 0.13 * SR);
      for (let i = start; i < buf.length; i++) {
        const t = (i - start) / SR;
        const env = Math.min(1, t / 0.015) * Math.exp(-t * 5.0);
        buf[i] +=
          0.28 * env * (Math.sin(2 * Math.PI * f * t) + 0.15 * Math.sin(2 * Math.PI * f * 2 * t));
      }
    });
    return buf;
  },

  // 14. Soft friendly pop
  pop_soft() {
    const buf = makeBuffer(0.24);
    let phase = 0;
    for (let i = 0; i < buf.length; i++) {
      const t = i / SR;
      const f = 320 + 520 * Math.min(1, t / 0.06);
      phase += (2 * Math.PI * f) / SR;
      const env = Math.min(1, t / 0.008) * Math.exp(-t * 28);
      buf[i] = 0.5 * env * Math.sin(phase);
    }
    return buf;
  },

  // 15. Vault dial clicks + solid latch
  vault_click() {
    const buf = makeBuffer(0.95);
    const dialClicks = [0.08, 0.17, 0.26, 0.35, 0.44];
    for (const t0 of dialClicks) {
      const start = Math.floor(t0 * SR);
      const len = Math.floor(0.03 * SR);
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const t = j / SR;
        buf[start + j] += 0.36 * Math.exp(-t * 110) * Math.sin(2 * Math.PI * 2200 * t);
      }
    }
    const latchStart = Math.floor(0.62 * SR);
    for (let j = 0; j < Math.floor(0.14 * SR) && latchStart + j < buf.length; j++) {
      const t = j / SR;
      buf[latchStart + j] +=
        0.55 *
        Math.exp(-t * 32) *
        (Math.sin(2 * Math.PI * 420 * t) * 0.6 + Math.sin(2 * Math.PI * 1180 * t) * 0.4);
    }
    lowpass(buf, 3400);
    return buf;
  },

  // 16. Calm wooden wall-clock ticks (4 gentle ticks)
  clock_tick() {
    const rand = createRng(1616);
    const buf = makeBuffer(1.7);
    const ticks = [
      { t0: 0.1, f: 920 },
      { t0: 0.5, f: 760 },
      { t0: 0.9, f: 920 },
      { t0: 1.3, f: 760 },
    ];
    for (const tk of ticks) {
      const start = Math.floor(tk.t0 * SR);
      const len = Math.floor(0.05 * SR);
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const t = j / SR;
        const env = Math.exp(-t * 95);
        buf[start + j] +=
          0.45 * env * (Math.sin(2 * Math.PI * tk.f * t) + (rand() * 2 - 1) * 0.25);
      }
    }
    lowpass(buf, 2200);
    return buf;
  },

  // 17. Soft paper shuffle
  paper_shuffle() {
    const rand = createRng(1717);
    const buf = makeBuffer(0.9);
    const rustles = [
      { t0: 0.04, dur: 0.22, amp: 0.28 },
      { t0: 0.24, dur: 0.24, amp: 0.34 },
      { t0: 0.46, dur: 0.26, amp: 0.26 },
    ];
    for (const r of rustles) {
      const start = Math.floor(r.t0 * SR);
      const len = Math.floor(r.dur * SR);
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const u = j / len;
        const env = Math.sin(Math.PI * u) ** 1.5;
        const flutter = 0.65 + 0.35 * Math.sin(2 * Math.PI * 19 * (j / SR));
        buf[start + j] += (rand() * 2 - 1) * r.amp * env * flutter;
      }
    }
    lowpass(buf, 2500);
    return buf;
  },

  // 18. Warm wooden/felt shield bump
  shield_bump() {
    const rand = createRng(1818);
    const buf = makeBuffer(0.48);
    let phase = 0;
    for (let i = 0; i < buf.length; i++) {
      const t = i / SR;
      const f = 92 + 125 * Math.exp(-t * 28);
      phase += (2 * Math.PI * f) / SR;
      const body = 0.58 * Math.exp(-t * 14) * Math.sin(phase);
      const tap =
        t < 0.05
          ? 0.26 * Math.exp(-t * 75) * (Math.sin(2 * Math.PI * 520 * t) + (rand() * 2 - 1) * 0.25)
          : 0;
      buf[i] = body + tap;
    }
    lowpass(buf, 1400);
    return buf;
  },

  // 19. Gentle pencil writing on paper
  pencil_write() {
    const rand = createRng(1919);
    const buf = makeBuffer(1.15);
    const strokes = [
      { t0: 0.05, dur: 0.16, amp: 0.22 },
      { t0: 0.25, dur: 0.21, amp: 0.26 },
      { t0: 0.52, dur: 0.15, amp: 0.2 },
      { t0: 0.72, dur: 0.24, amp: 0.25 },
    ];
    let prev = 0;
    for (const st of strokes) {
      const start = Math.floor(st.t0 * SR);
      const len = Math.floor(st.dur * SR);
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const u = j / len;
        const env = Math.sin(Math.PI * u) ** 1.3;
        const white = rand() * 2 - 1;
        const grit = white - 0.75 * prev;
        prev = white;
        const grain = 0.7 + 0.3 * Math.sin(2 * Math.PI * 34 * (j / SR));
        buf[start + j] += grit * st.amp * env * grain;
      }
    }
    lowpass(buf, 2800);
    return buf;
  },

  // 20. Warm, friendly smartphone camera shutter click
  camera_shutter() {
    const rand = createRng(2020);
    const buf = makeBuffer(0.36);
    const clicks = [
      { t0: 0.03, freq: 1450, amp: 0.44, decay: 95 },
      { t0: 0.095, freq: 1120, amp: 0.36, decay: 80 },
    ];
    for (const cl of clicks) {
      const start = Math.floor(cl.t0 * SR);
      const len = Math.floor(0.075 * SR);
      for (let j = 0; j < len && start + j < buf.length; j++) {
        const t = j / SR;
        const env = Math.exp(-t * cl.decay);
        const clickTone =
          Math.sin(2 * Math.PI * cl.freq * t) * 0.45 +
          Math.sin(2 * Math.PI * (cl.freq * 0.48) * t) * 0.35 +
          (rand() * 2 - 1) * 0.38;
        buf[start + j] += cl.amp * env * clickTone;
      }
    }
    lowpass(buf, 2600);
    return buf;
  },
};

/**
 * Generischer, warmer Fallback-Chime/Pop für beliebige unbekannte Event-Namen.
 */
function generateWarmFallback(name: string): Float32Array {
  const pentatonic = [440.0, 493.88, 523.25, 587.33, 659.25];
  const baseFreq = pentatonic[hashString(name) % pentatonic.length];
  const buf = makeBuffer(0.45);
  const notes = [
    { f: baseFreq, t0: 0.0, amp: 0.36 },
    { f: baseFreq * 1.25, t0: 0.075, amp: 0.28 },
  ];

  for (const n of notes) {
    const start = Math.floor(n.t0 * SR);
    for (let i = start; i < buf.length; i++) {
      const t = (i - start) / SR;
      const env = Math.min(1, t / 0.01) * Math.exp(-t * 11);
      buf[i] +=
        n.amp *
        env *
        (0.82 * Math.sin(2 * Math.PI * n.f * t) +
          0.18 * Math.sin(2 * Math.PI * n.f * 2 * t) * Math.exp(-t * 16));
    }
  }
  lowpass(buf, 3200);
  return buf;
}

function sanitizeFileName(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return clean || "fallback";
}

export const KNOWN_SYNTH_NAMES = Object.keys(GENERATORS);

/**
 * Stellt sicher, dass der prozedurale 48-kHz-Stereo-WAV-Sound unter
 * `assets/generated_sfx/<name>.wav` existiert und gibt den absoluten Pfad zurück.
 */
export async function ensureSynthSfx(name: string): Promise<string> {
  const cleanName = sanitizeFileName(name);
  const outPath = path.join(CONFIG.generatedSfxDir, `${cleanName}.wav`);

  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 44) {
      return outPath;
    }
  }

  const gen = GENERATORS[cleanName];
  const samples = gen ? gen() : generateWarmFallback(cleanName);
  writeStereoWav(outPath, samples);
  return outPath;
}
