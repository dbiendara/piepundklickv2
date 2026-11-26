import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "../config";
import type { CompiledSlide, ProjectManifest } from "../schema/manifest";
import { writeYouTubeUploadPack } from "./obsidian";
import { prepareProject } from "./prepare";

function fmtSrtTime(sec: number): string {
  const s = Math.max(0, sec);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(
    2,
    "0",
  )},${String(Math.min(999, ms)).padStart(3, "0")}`;
}

export function writeSrtFile(slides: CompiledSlide[], fps: number, outSrtPath: string): void {
  let idx = 1;
  const lines: string[] = [];

  for (const slide of slides) {
    const slideStartSec = slide.startFrame / fps;
    for (const cue of slide.subtitles) {
      lines.push(String(idx++));
      lines.push(
        `${fmtSrtTime(slideStartSec + cue.startSec)} --> ${fmtSrtTime(slideStartSec + cue.endSec)}`,
      );
      lines.push(cue.text);
      lines.push("");
    }
  }

  fs.mkdirSync(path.dirname(outSrtPath), { recursive: true });
  fs.writeFileSync(outSrtPath, lines.join("\n"), "utf-8");
}

function runRemotionCli(args: string[]): void {
  execFileSync("npx", ["remotion", ...args], {
    cwd: CONFIG.projectRoot,
    stdio: "inherit",
  });
}

export async function renderThumbnails(
  manifest: ProjectManifest,
  projectDir: string,
  formats: Array<"landscape" | "portrait">,
  options: { skipPrepare?: boolean } = {},
): Promise<string[]> {
  if (!options.skipPrepare) {
    await prepareProject(manifest, projectDir);
  }

  const outputDir = path.join(projectDir, "output");
  fs.mkdirSync(outputDir, { recursive: true });
  const outputs: string[] = [];

  if (formats.includes("landscape")) {
    const outPath = path.join(outputDir, `${manifest.slug}_thumbnail_1280x720.png`);
    console.log(`Rendere Thumbnail (1280x720) -> ${outPath}`);
    runRemotionCli([
      "still",
      "src/remotion/index.ts",
      "Thumbnail-16x9",
      outPath,
      "--image-format=png",
    ]);
    outputs.push(outPath);
  }

  if (formats.includes("portrait")) {
    const outPath = path.join(outputDir, `${manifest.slug}_thumbnail_1080x1920.png`);
    console.log(`Rendere Shorts-Thumbnail (1080x1920) -> ${outPath}`);
    runRemotionCli([
      "still",
      "src/remotion/index.ts",
      "Thumbnail-9x16",
      outPath,
      "--image-format=png",
    ]);
    outputs.push(outPath);
  }

  return outputs;
}

export async function renderProject(
  manifest: ProjectManifest,
  projectDir: string,
  options: {
    formats?: Array<"landscape" | "portrait">;
    subtitles?: boolean;
  } = {},
): Promise<string[]> {
  const startTime = Date.now();
  const targetFormats = options.formats ?? manifest.formats;
  const compiled = await prepareProject(manifest, projectDir, {
    subtitlesOverride: options.subtitles,
  });

  const outputDir = path.join(projectDir, "output");
  fs.mkdirSync(outputDir, { recursive: true });
  const outputs: string[] = [];

  const propsPayload = JSON.stringify({
    showSubtitles: options.subtitles ?? manifest.subtitles,
    soundOverrides: manifest.sound_overrides,
  });

  if (targetFormats.includes("landscape")) {
    const outMp4 = path.join(outputDir, `${manifest.slug}_landscape_16x9.mp4`);
    const outSrt = path.join(outputDir, `${manifest.slug}_landscape_16x9.srt`);

    writeSrtFile(compiled.slidesLandscape, compiled.fps, outSrt);
    console.log(
      `Rendere 16:9 (1920x1080 @ ${compiled.fps} FPS, ${(compiled.totalFramesLandscape / compiled.fps).toFixed(1)}s)...`,
    );
    runRemotionCli([
      "render",
      "src/remotion/index.ts",
      "PiepUndKlick-16x9",
      outMp4,
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--props",
      propsPayload,
    ]);
    outputs.push(outMp4, outSrt);
  }

  if (targetFormats.includes("portrait")) {
    const isShort = manifest.short_portrait_mode || manifest.length_mode === "long";
    const ratioTag = isShort ? "9x16_short" : "9x16";
    const outMp4 = path.join(outputDir, `${manifest.slug}_portrait_${ratioTag}.mp4`);
    const outSrt = path.join(outputDir, `${manifest.slug}_portrait_${ratioTag}.srt`);

    writeSrtFile(compiled.slidesPortrait, compiled.fps, outSrt);
    console.log(
      `Rendere 9:16 (1080x1920 @ ${compiled.fps} FPS, ${(compiled.totalFramesPortrait / compiled.fps).toFixed(1)}s)...`,
    );
    runRemotionCli([
      "render",
      "src/remotion/index.ts",
      "PiepUndKlick-9x16",
      outMp4,
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--props",
      propsPayload,
    ]);
    outputs.push(outMp4, outSrt);
  }

  const thumbOutputs = await renderThumbnails(manifest, projectDir, targetFormats, {
    skipPrepare: true,
  });
  outputs.push(...thumbOutputs);

  const ytResult = writeYouTubeUploadPack(manifest, compiled, outputDir);
  outputs.push(ytResult.outputMdPath);
  console.log(`YouTube-Upload-Paket erzeugt: ${ytResult.outputMdPath}`);
  if (ytResult.obsidianMdPath) {
    console.log(`Obsidian-Kopie gespeichert: ${ytResult.obsidianMdPath}`);
  }
  if (ytResult.obsidianIndexUpdated) {
    console.log(`Obsidian-Projektindex aktualisiert (Piep & Klick Projekte.md).`);
  }

  const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`Fertig in ${elapsedSec}s.`);
  return outputs;
}
