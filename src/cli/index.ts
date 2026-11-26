import path from "node:path";
import type { ProjectManifest } from "../schema/manifest";
import { initProject } from "./init";
import { prepareProject } from "./prepare";
import { renderProject, renderThumbnails } from "./render";
import { printSfxIndexSummary, runSfxPick } from "./sfxPick";
import { launchRemotionStudio } from "./studio";
import { runProjectTts } from "./tts";
import { loadAndValidateManifest, printValidationReport } from "./validate";

function getFlag(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
  return undefined;
}

function getAllFlags(args: string[], flag: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === flag && i + 1 < args.length) {
      out.push(args[i + 1]);
    }
  }
  return out;
}

function hasFlag(args: string[], flag: string): boolean {
  return args.includes(flag);
}

function parseFormats(
  args: string[],
  manifest: ProjectManifest,
): Array<"landscape" | "portrait"> {
  const f = getFlag(args, "--format");
  if (!f || f === "both") return manifest.formats;
  if (f === "landscape" || f === "portrait") return [f];
  throw new Error(
    `Unbekanntes Format '${f}'. Erlaubt: landscape, portrait, both.`,
  );
}

function printHelp(): void {
  console.log(`Piep & Klick v2 CLI (Remotion 60-FPS Papierschnitt + Gemini 3.8 Flash TTS + Sound-Engine)

Befehle:
  init <slug> [--title "..."] [--topic "..."] [--force]
      Legt ein neues Projekt unter projects/<slug>/manifest.json an.

  validate <manifest.json>
      Validiert das Manifest, prüft fehlende Props (On-Demand Prop-Engine) und SFX-Events.

  tts <manifest.json> [--force] [--silent-preview]
      Erzeugt deutsches Voiceover (Gemini 3.8 Flash TTS, Sulafat, -16 LUFS, SHA-256-Cache).
      Mit --silent-preview werden Offline-Platzhalter-WAVs passend zur Wortanzahl erzeugt.

  prepare <manifest.json>
      Kompiliert build/compiled_slides.json, löst & normalisiert SFX, staged Projekt-Audio
      und schreibt public/active_project.json für Remotion Studio & Rendering.

  sfx-index [--search "<query>"]
      Zeigt alle indizierten Kenney.nl-Soundpacks & Dateizahlen.

  sfx-pick <manifest.json> [event] [--set <event>=<variant>]
      Listet alternative Sound-Kandidaten, erlaubt Vorhören und speichert sound_overrides.

  studio <manifest.json> [--port <nr>]
      Führt prepare aus und öffnet Remotion Studio zur Live-Vorschau (16:9, 9:16 & Sound-Dropdowns).

  thumbnail <manifest.json> [--format landscape|portrait|both]
      Führt prepare aus und rendert YouTube- & Shorts-Vorschaubilder (PNG).

  render <manifest.json> [--format landscape|portrait|both] [--subtitles | --no-subtitles]
      Führt prepare aus, exportiert .srt, rendert 60-FPS-MP4s + Thumbnails + YouTube-Paket
      und synchronisiert nach Obsidian.
`);
}

async function main(): Promise<void> {
  const [cmd, ...rest] = process.argv.slice(2);

  if (!cmd || cmd === "--help" || cmd === "-h") {
    printHelp();
    return;
  }

  if (cmd === "init") {
    const slug = rest[0];
    if (!slug || slug.startsWith("-")) {
      throw new Error("Bitte einen Slug angeben, z. B.: init passkeys --title \"Passkeys einfach erklärt\"");
    }
    const manifestPath = initProject({
      slug,
      title: getFlag(rest, "--title"),
      topic: getFlag(rest, "--topic"),
      force: hasFlag(rest, "--force"),
    });
    console.log(`✅ Projekt angelegt: ${manifestPath}`);
    return;
  }

  if (cmd === "sfx-index") {
    printSfxIndexSummary(getFlag(rest, "--search"));
    return;
  }

  const manifestArg = rest[0];
  if (!manifestArg || manifestArg.startsWith("-")) {
    throw new Error(`Bitte Pfad zur manifest.json angeben (z. B. projects/demo_passkeys/manifest.json).`);
  }

  const report = loadAndValidateManifest(manifestArg);
  const { manifest, manifestPath } = report;
  const projectDir = path.dirname(manifestPath);

  if (cmd === "validate") {
    printValidationReport(report);
    return;
  }

  if (cmd === "tts") {
    const results = await runProjectTts(manifest, projectDir, {
      force: hasFlag(rest, "--force"),
      silentPreview: hasFlag(rest, "--silent-preview"),
    });
    const totalSec = results.reduce((sum, r) => sum + r.durationSec, 0);
    const cachedCount = results.filter((r) => r.cached).length;
    console.log(
      `✅ TTS bereit für ${results.length} Folien (${totalSec.toFixed(1)}s reine Sprechzeit, ${cachedCount} aus Cache).`,
    );
    return;
  }

  if (cmd === "prepare") {
    await prepareProject(manifest, projectDir);
    return;
  }

  if (cmd === "sfx-pick") {
    const possibleEvent = rest[1] && !rest[1].startsWith("-") ? rest[1] : undefined;
    await runSfxPick(manifest, manifestPath, {
      eventFilter: possibleEvent,
      setAssignments: getAllFlags(rest, "--set"),
    });
    return;
  }

  if (cmd === "studio") {
    const portStr = getFlag(rest, "--port");
    const port = portStr ? parseInt(portStr, 10) : undefined;
    await launchRemotionStudio(manifest, projectDir, { port });
    return;
  }

  if (cmd === "thumbnail") {
    const formats = parseFormats(rest, manifest);
    const outputs = await renderThumbnails(manifest, projectDir, formats);
    for (const out of outputs) {
      console.log(`✅ Thumbnail gespeichert: ${out}`);
    }
    return;
  }

  if (cmd === "render") {
    const subtitles = hasFlag(rest, "--no-subtitles")
      ? false
      : hasFlag(rest, "--subtitles")
        ? true
        : undefined;
    const outputs = await renderProject(manifest, projectDir, {
      formats: parseFormats(rest, manifest),
      subtitles,
    });
    console.log(`\n📦 Erzeugte Dateien (${outputs.length}):`);
    for (const out of outputs) {
      console.log(`   - ${out}`);
    }
    return;
  }

  throw new Error(`Unbekannter Befehl: '${cmd}'. Nutze --help für eine Übersicht.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
