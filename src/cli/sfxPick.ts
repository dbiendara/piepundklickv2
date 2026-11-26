import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { indexKenneyLibrary, searchKenneySounds } from "../audio/indexer";
import { normalizeAndStageSfx } from "../audio/normalizer";
import {
  SOUND_REGISTRY,
  type SoundEventDefinition,
} from "../audio/soundRegistry";

const REGISTRY_MAP: Record<string, SoundEventDefinition> = SOUND_REGISTRY;
import { CONFIG } from "../config";
import type { ProjectManifest } from "../schema/manifest";

export function printSfxIndexSummary(query?: string): void {
  const index = indexKenneyLibrary();
  if (index.length === 0) {
    console.log(`⚠️  Keine Audiodateien in ${CONFIG.kenneySfxDir} gefunden.`);
    return;
  }

  if (query) {
    const matches = searchKenneySounds(query, index);
    console.log(`🔍 Suche nach "${query}": ${matches.length} Treffer (zeige max. 30):`);
    for (const item of matches.slice(0, 30)) {
      console.log(`   - ${item.id}`);
    }
    return;
  }

  const byPack = new Map<string, number>();
  for (const item of index) {
    byPack.set(item.pack, (byPack.get(item.pack) ?? 0) + 1);
  }

  console.log(`🔊 Kenney.nl Soundbibliothek (${CONFIG.kenneySfxDir})`);
  console.log(`   Gesamt: ${index.length} Sounds in ${byPack.size} Packs:\n`);
  for (const [pack, count] of [...byPack.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    console.log(`   - ${pack}: ${count} Dateien`);
  }
  console.log(
    `\n   Registrierte semantische Events in SOUND_REGISTRY: ${Object.keys(SOUND_REGISTRY).length}`,
  );
}

function tryPlayAudio(filePath: string): boolean {
  for (const [cmd, args] of [
    ["ffplay", ["-nodisp", "-autoexit", "-loglevel", "quiet", filePath]],
    ["paplay", [filePath]],
  ] as const) {
    const res = spawnSync(cmd, [...args], { stdio: "ignore" });
    if (!res.error && res.status === 0) {
      return true;
    }
  }
  return false;
}

async function resolveAuditionPath(
  eventName: string,
  variant: string,
): Promise<string | null> {
  if (variant.startsWith("synth:")) {
    const synthName = variant.slice("synth:".length);
    const wavPath = path.join(CONFIG.generatedSfxDir, `${synthName}.wav`);
    return fs.existsSync(wavPath) ? wavPath : null;
  }
  const kenneyAbs = path.join(CONFIG.kenneySfxDir, variant);
  if (!fs.existsSync(kenneyAbs)) return null;
  try {
    const rel = await normalizeAndStageSfx(kenneyAbs, `${eventName}_${variant}`);
    return path.join(CONFIG.publicDir, rel);
  } catch {
    return kenneyAbs;
  }
}

function collectUsedEvents(manifest: ProjectManifest): string[] {
  const events = new Set<string>();
  for (const slide of manifest.slides) {
    if (!slide.sfx) continue;
    for (const cue of slide.sfx) {
      events.add(cue.name);
    }
  }
  return [...events];
}

export async function runSfxPick(
  manifest: ProjectManifest,
  manifestPath: string,
  options: {
    eventFilter?: string;
    setAssignments?: string[];
    audition?: boolean;
  } = {},
): Promise<void> {
  // Non-interactive --set <event>=<variant>
  if (options.setAssignments && options.setAssignments.length > 0) {
    const rawJson = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    rawJson.sound_overrides = rawJson.sound_overrides || {};

    for (const pair of options.setAssignments) {
      const eqIdx = pair.indexOf("=");
      if (eqIdx <= 0) {
        throw new Error(
          `Ungültiges --set Format '${pair}'. Erwartet: --set <event>=<variant>`,
        );
      }
      const ev = pair.slice(0, eqIdx).trim();
      const variant = pair.slice(eqIdx + 1).trim();
      if (!variant || variant === "default") {
        delete rawJson.sound_overrides[ev];
        console.log(`🔄 Override entfernt für '${ev}' (nutzt Standard).`);
      } else {
        rawJson.sound_overrides[ev] = variant;
        console.log(`✅ Override gesetzt: ${ev} -> ${variant}`);
      }
    }

    fs.writeFileSync(
      manifestPath,
      JSON.stringify(rawJson, null, 2) + "\n",
      "utf-8",
    );
    console.log(`Gespeichert in: ${manifestPath}`);
    return;
  }

  const targetEvents = options.eventFilter
    ? [options.eventFilter]
    : collectUsedEvents(manifest).filter(
        (ev) => (REGISTRY_MAP[ev]?.candidates.length ?? 0) > 1,
      );

  if (targetEvents.length === 0) {
    console.log(
      "ℹ️  Keine Mehrfach-Kandidaten-Events im Manifest gefunden (oder gib ein Event direkt an, z. B. 'sfx-pick <manifest> click').",
    );
    return;
  }

  console.log(`🎵 SFX-Auswahl für '${manifest.slug}' (${manifestPath}):\n`);
  for (const ev of targetEvents) {
    const def = REGISTRY_MAP[ev];
    if (!def) {
      console.log(`  ⚠️  Unbekanntes Event '${ev}' (nutzt Fallback-Synthese).`);
      continue;
    }
    const active = manifest.sound_overrides[ev] || def.defaultVariant;
    console.log(`  [${ev}] (aktiv: ${active})`);
    def.candidates.forEach((cand: string, idx: number) => {
      const marker = cand === active ? " *" : "  ";
      console.log(`   ${marker} ${idx + 1}) ${cand}`);
    });
    console.log("");
  }

  if (!process.stdin.isTTY) {
    console.log(
      "💡 Nicht-interaktiver Modus: Nutze --set <event>=<variant> zum Speichern, oder wechsle Sounds live im Remotion Studio!",
    );
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const rawJson = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    rawJson.sound_overrides = rawJson.sound_overrides || {};
    let changed = false;

    for (const ev of targetEvents) {
      const def = REGISTRY_MAP[ev];
      if (!def || def.candidates.length === 0) continue;

      while (true) {
        const answer = (
          await rl.question(
            `Event '${ev}': Nummer wählen (1-${def.candidates.length}), 'p <nr>' zum Vorhören, oder Enter zum Überspringen: `,
          )
        ).trim();

        if (!answer) break;

        if (answer.toLowerCase().startsWith("p ")) {
          const idx = parseInt(answer.slice(2).trim(), 10) - 1;
          if (idx >= 0 && idx < def.candidates.length) {
            const playPath = await resolveAuditionPath(ev, def.candidates[idx]);
            if (playPath) {
              const ok = tryPlayAudio(playPath);
              if (!ok) {
                console.log(
                  `   (Vorhören nicht verfügbar — weder ffplay noch paplay aktiv; Datei: ${playPath})`,
                );
              }
            } else {
              console.log(`   (Datei für '${def.candidates[idx]}' nicht gefunden)`);
            }
          }
          continue;
        }

        const chosenIdx = parseInt(answer, 10) - 1;
        if (chosenIdx >= 0 && chosenIdx < def.candidates.length) {
          const chosen = def.candidates[chosenIdx];
          rawJson.sound_overrides[ev] = chosen;
          changed = true;
          console.log(`   ✅ Gesetzt: ${ev} -> ${chosen}`);
          break;
        }
        console.log("   Bitte eine gültige Nummer oder Enter eingeben.");
      }
    }

    if (changed) {
      fs.writeFileSync(
        manifestPath,
        JSON.stringify(rawJson, null, 2) + "\n",
        "utf-8",
      );
      console.log(`\n✅ sound_overrides gespeichert in ${manifestPath}`);
    }
  } finally {
    rl.close();
  }
}
