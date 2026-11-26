import { GoogleGenAI } from "@google/genai";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "../config";
import type { ProjectManifest, SubtitleCue } from "../schema/manifest";

export interface TtsSlideResult {
  slideId: string;
  wavPath: string;
  durationSec: number;
  cached: boolean;
  silent: boolean;
  subtitles: SubtitleCue[];
}

export function probeAudioDurationSec(filePath: string): number {
  const out = execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf-8" },
  );
  const dur = parseFloat(out.trim());
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Ungültige Audiodauer für ${filePath}: '${out.trim()}'`);
  }
  return dur;
}

export function splitSentences(text: string): string[] {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function buildSentenceCues(
  narration: string,
  leadInSec: number,
  audioDurationSec: number,
): SubtitleCue[] {
  const sentences = splitSentences(narration);
  if (sentences.length === 0) return [];
  const totalChars = sentences.reduce((acc, s) => acc + s.length, 0) || 1;
  let cursor = leadInSec;
  return sentences.map((s) => {
    const dur = Math.max(0.7, audioDurationSec * (s.length / totalChars));
    const cue: SubtitleCue = {
      startSec: Number(cursor.toFixed(3)),
      endSec: Number((cursor + dur).toFixed(3)),
      text: s,
    };
    cursor += dur;
    return cue;
  });
}

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}

async function synthesizeSingleWav(
  client: GoogleGenAI | null,
  text: string,
  voice: string,
  voiceStyle: string | undefined,
  wavPath: string,
  metaPath: string,
  label: string,
  options: { force?: boolean; silentPreview?: boolean },
): Promise<{ durationSec: number; cached: boolean }> {
  const hash = sha256(
    JSON.stringify({
      narration: text.trim(),
      voice,
      voiceStyle: voiceStyle || "",
      model: CONFIG.tts.model,
      silent: Boolean(options.silentPreview),
    }),
  );

  if (!options.force && fs.existsSync(wavPath) && fs.existsSync(metaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
      if (meta.hash === hash && typeof meta.durationSec === "number") {
        return { durationSec: meta.durationSec, cached: true };
      }
    } catch {
      // regenerate on corrupted meta
    }
  }

  fs.mkdirSync(path.dirname(wavPath), { recursive: true });

  let durationSec = 0;
  if (options.silentPreview) {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const estSec = Math.max(2.2, Math.min(28.0, words / 2.2));
    execFileSync("ffmpeg", [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      `anullsrc=r=${CONFIG.audio.sampleRate}:cl=stereo`,
      "-t",
      estSec.toFixed(2),
      wavPath,
    ]);
    durationSec = probeAudioDurationSec(wavPath);
  } else {
    console.log(`  [Gemini TTS] ${label} (${voice})...`);
    const promptText = voiceStyle
      ? `${voiceStyle}\n\n${text.trim()}`
      : text.trim();

    const response = await client!.models.generateContent({
      model: CONFIG.tts.model,
      contents: promptText,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;
    const mimeType = (inlineData?.mimeType || "").toLowerCase();
    if (!base64Audio) {
      throw new Error(`Gemini TTS lieferte keine Audiodaten für '${label}'.`);
    }

    const audioBuf = Buffer.from(base64Audio, "base64");
    const isRawPcm =
      mimeType.includes("pcm") ||
      mimeType.includes("l16") ||
      !audioBuf.subarray(0, 4).equals(Buffer.from("RIFF"));

    const rawPath = `${wavPath}.${isRawPcm ? "pcm" : "raw.wav"}`;
    fs.writeFileSync(rawPath, audioBuf);

    const inputArgs = isRawPcm
      ? ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", rawPath]
      : ["-i", rawPath];

    execFileSync("ffmpeg", [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      ...inputArgs,
      "-af",
      `loudnorm=I=${CONFIG.tts.targetLufs}:TP=-1.5:LRA=11`,
      "-ar",
      String(CONFIG.audio.sampleRate),
      "-ac",
      String(CONFIG.audio.channels),
      wavPath,
    ]);
    fs.rmSync(rawPath, { force: true });
    durationSec = probeAudioDurationSec(wavPath);
  }

  fs.writeFileSync(
    metaPath,
    JSON.stringify(
      {
        label,
        hash,
        voice,
        model: CONFIG.tts.model,
        durationSec: Number(durationSec.toFixed(4)),
        silent: Boolean(options.silentPreview),
      },
      null,
      2,
    ),
    "utf-8",
  );

  return { durationSec, cached: false };
}

export async function runProjectTts(
  manifest: ProjectManifest,
  projectDir: string,
  options: { force?: boolean; silentPreview?: boolean } = {},
): Promise<TtsSlideResult[]> {
  const voice = (manifest.voice || CONFIG.tts.defaultVoice).trim();
  const audioDir = path.join(projectDir, "build", "audio");
  fs.mkdirSync(audioDir, { recursive: true });

  let client: GoogleGenAI | null = null;
  if (!options.silentPreview) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY fehlt. Bitte setze GEMINI_API_KEY in .env oder als Umgebungsvariable (oder nutze --silent-preview für eine Vorschau ohne API-Aufruf).",
      );
    }
    client = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
  }

  const results: TtsSlideResult[] = [];
  for (const slide of manifest.slides) {
    const wavPath = path.join(audioDir, `${slide.id}.wav`);
    const metaPath = path.join(audioDir, `${slide.id}.meta.json`);
    const { durationSec, cached } = await synthesizeSingleWav(
      client,
      slide.narration,
      voice,
      manifest.voice_style,
      wavPath,
      metaPath,
      slide.id,
      options,
    );

    results.push({
      slideId: slide.id,
      wavPath,
      durationSec,
      cached,
      silent: Boolean(options.silentPreview),
      subtitles: buildSentenceCues(slide.narration, CONFIG.video.leadInSec, durationSec),
    });
  }

  return results;
}
