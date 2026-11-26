import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "../config";
import type { CompiledProject, CompiledSlide, ProjectManifest } from "../schema/manifest";

function fmtChapterTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

export function buildYoutubeChapters(slides: CompiledSlide[], fps: number): string[] {
  const chapters: string[] = [];
  for (const slide of slides) {
    if (slide.id === "zz_brand_outro" || slide.id === "zz_short_outro") continue;
    const sec = slide.startFrame / fps;
    const label =
      slide.id === "00_brand_intro" ? "Begrüßung & Einstieg" : slide.headline;
    chapters.push(`${fmtChapterTime(sec)} ${label}`);
  }
  if (chapters.length === 0) {
    chapters.push("00:00 Einstieg");
  } else if (!chapters[0].startsWith("00:00 ")) {
    chapters[0] = `00:00 ${chapters[0].replace(/^\d{2}:\d{2}\s+/, "")}`;
  }
  return chapters;
}

export function writeYouTubeUploadPack(
  manifest: ProjectManifest,
  compiled: CompiledProject,
  outputDir: string,
): { outputMdPath: string; obsidianMdPath?: string; obsidianIndexUpdated: boolean } {
  const yt = manifest.youtube;
  const title16x9 = yt?.title || `${manifest.title} | Piep & Klick`;
  const shortTitle = yt?.short_title || `${manifest.title} #Shorts`;
  const chapters = buildYoutubeChapters(compiled.slidesLandscape, compiled.fps);

  const baseDesc =
    yt?.description ||
    `In diesem Video von Piep & Klick erklären wir dir das Thema „${manifest.topic}“ ganz in Ruhe, Schritt für Schritt und ohne Fachchinesisch.\n\nLeite dieses Video gern an Familie oder Freunde weiter, für die diese Erklärung ebenfalls hilfreich ist.`;

  const tags =
    yt?.tags && yt.tags.length > 0
      ? yt.tags
      : [
          manifest.topic,
          "einfach erklärt",
          "Technik einfach verstehen",
          "Handy Hilfe",
          "Piep und Klick",
        ];

  const shortDesc =
    yt?.short_description ||
    `${manifest.topic} einfach und in Ruhe erklärt – das komplette Video findest du auf unserem Kanal Piep & Klick! #Shorts #PiepUndKlick`;

  const md = `# YouTube Upload-Paket: ${manifest.title}

## 16:9 Video — Titel (Copy & Paste)
\`\`\`text
${title16x9}
\`\`\`

## 16:9 Video — Beschreibung inkl. Kapitelmarken (Copy & Paste)
\`\`\`text
${baseDesc}

Kapitel in diesem Video:
${chapters.join("\n")}

#PiepUndKlick #TechnikEinfachErklärt #DigitalImAlltag
\`\`\`

## Tags (Copy & Paste)
\`\`\`text
${tags.join(", ")}
\`\`\`

## 9:16 Short — Titel & Kurzbeschreibung
\`\`\`text
${shortTitle}
\`\`\`
\`\`\`text
${shortDesc}
\`\`\`

## Fertige Dateien in diesem Ordner
- Querformat (16:9): \`${manifest.slug}_landscape_16x9.mp4\`
- Untertitel (16:9): \`${manifest.slug}_landscape_16x9.srt\`
- Hochformat (9:16): \`${manifest.slug}_portrait_9x16.mp4\` *(bzw. \`${manifest.slug}_portrait_9x16_short.mp4\`)*
- YouTube-Thumbnail (16:9): \`${manifest.slug}_thumbnail_1280x720.png\`
- Shorts-Thumbnail (9:16): \`${manifest.slug}_thumbnail_1080x1920.png\`
`;

  fs.mkdirSync(outputDir, { recursive: true });
  const outputMdPath = path.join(outputDir, `${manifest.slug}_youtube.md`);
  fs.writeFileSync(outputMdPath, md, "utf-8");

  const syncResult = syncToObsidian(manifest, md);
  return {
    outputMdPath,
    obsidianMdPath: syncResult.obsidianMdPath,
    obsidianIndexUpdated: syncResult.indexUpdated,
  };
}

export function syncToObsidian(
  manifest: ProjectManifest,
  youtubeMarkdown: string,
): { obsidianMdPath?: string; indexUpdated: boolean } {
  const videoscriptsDir = CONFIG.obsidianVideoscriptsDir;
  let obsidianMdPath: string | undefined;
  let indexUpdated = false;

  try {
    if (!fs.existsSync(videoscriptsDir)) {
      return { indexUpdated: false };
    }

    const obsidianProjectDir = path.join(videoscriptsDir, manifest.slug);
    fs.mkdirSync(obsidianProjectDir, { recursive: true });

    obsidianMdPath = path.join(obsidianProjectDir, `${manifest.slug}_youtube.md`);
    const obsidianContent = `---
tags:
  - piep-und-klick
  - youtube
  - upload-paket
---

← [[Piep & Klick Projekte]] | [[${manifest.slug}_script|Video-Skript]]

${youtubeMarkdown}`;

    fs.writeFileSync(obsidianMdPath, obsidianContent, "utf-8");

    const indexPath = path.join(videoscriptsDir, "Piep & Klick Projekte.md");
    if (fs.existsSync(indexPath)) {
      const indexContent = fs.readFileSync(indexPath, "utf-8");
      if (!indexContent.includes(`${manifest.slug}_youtube`)) {
        const entryLine = `- **${manifest.title}** (\`${manifest.slug}\`) — [[${manifest.slug}/${manifest.slug}_script|Skript]] | [[${manifest.slug}/${manifest.slug}_youtube|YouTube-Paket]]`;
        const marker = "<!-- Neue Projekte werden automatisch hier ergänzt -->";
        let updated: string;
        if (indexContent.includes(marker)) {
          updated = indexContent.replace(marker, `${entryLine}\n\n${marker}`);
        } else {
          updated = `${indexContent.trimEnd()}\n${entryLine}\n`;
        }
        fs.writeFileSync(indexPath, updated, "utf-8");
        indexUpdated = true;
      }
    }
  } catch {
    // Non-fatal if Obsidian vault is outside sandbox or temporarily unavailable
  }

  return { obsidianMdPath, indexUpdated };
}
