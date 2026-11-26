import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { CONFIG } from "../config.js";

const execFileAsync = promisify(execFile);

function sanitizeLabelKey(labelKey: string): string {
  const base = labelKey
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (base || "sfx").slice(0, 80);
}

function computeCacheHash(sourceAbsPath: string, filterGraph: string): string {
  const stat = fs.statSync(sourceAbsPath);
  return crypto
    .createHash("sha256")
    .update(`${sourceAbsPath}|${stat.size}|${Math.floor(stat.mtimeMs)}|${filterGraph}`)
    .digest("hex")
    .slice(0, 16);
}

/**
 * Normalisiert eine beliebige Audioquelle (.ogg/.wav/.mp3) via FFmpeg auf
 * 48 kHz Stereo 16-bit PCM WAV @ -22 LUFS in den Cache (`assets/cache/sfx_norm/<hash>.wav`),
 * kopiert sie nach `public/sfx/<safeName>.wav` und gibt den `staticFile()`-Pfad
 * (`sfx/<safeName>.wav`) zurück.
 */
export async function normalizeAndStageSfx(
  sourceAbsPath: string,
  labelKey: string
): Promise<string> {
  const resolvedSource = path.resolve(sourceAbsPath);
  if (!fs.existsSync(resolvedSource)) {
    throw new Error(`SFX-Quelldatei nicht gefunden: ${resolvedSource}`);
  }

  fs.mkdirSync(CONFIG.normalizedSfxCacheDir, { recursive: true });
  fs.mkdirSync(CONFIG.publicSfxDir, { recursive: true });

  const filterGraph = `aresample=${CONFIG.audio.sampleRate},aformat=channel_layouts=stereo,loudnorm=I=${CONFIG.audio.sfxTargetLufs}:TP=-3:LRA=7`;
  const hash = computeCacheHash(resolvedSource, filterGraph);
  const cacheAbsPath = path.join(CONFIG.normalizedSfxCacheDir, `${hash}.wav`);

  const cacheReady = fs.existsSync(cacheAbsPath) && fs.statSync(cacheAbsPath).size > 44;
  if (!cacheReady) {
    const tmpPath = `${cacheAbsPath}.${process.pid}.tmp.wav`;
    try {
      await execFileAsync("ffmpeg", [
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        resolvedSource,
        "-af",
        filterGraph,
        "-acodec",
        "pcm_s16le",
        "-ar",
        String(CONFIG.audio.sampleRate),
        "-ac",
        String(CONFIG.audio.channels),
        tmpPath,
      ]);
      fs.renameSync(tmpPath, cacheAbsPath);
    } catch (err) {
      if (fs.existsSync(tmpPath)) {
        try {
          fs.unlinkSync(tmpPath);
        } catch {
          // ignore cleanup failure
        }
      }
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`FFmpeg SFX-Normalisierung fehlgeschlagen (${resolvedSource}): ${message}`);
    }
  }

  const safeName = `${sanitizeLabelKey(labelKey)}_${hash.slice(0, 8)}.wav`;
  const stagedAbsPath = path.join(CONFIG.publicSfxDir, safeName);

  const needsCopy =
    !fs.existsSync(stagedAbsPath) ||
    fs.statSync(stagedAbsPath).size !== fs.statSync(cacheAbsPath).size;

  if (needsCopy) {
    fs.copyFileSync(cacheAbsPath, stagedAbsPath);
  }

  return `sfx/${safeName}`;
}
