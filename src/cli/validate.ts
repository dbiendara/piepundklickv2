import fs from "node:fs";
import path from "node:path";
import { hasProp, listPropNames } from "../../assets/props/registry";
import {
  SOUND_REGISTRY,
  type SoundEventDefinition,
} from "../audio/soundRegistry";

const REGISTRY_MAP: Record<string, SoundEventDefinition> = SOUND_REGISTRY;
import {
  ManifestSchema,
  type ProjectManifest,
} from "../schema/manifest";

export interface ValidationReport {
  manifest: ProjectManifest;
  manifestPath: string;
  missingProps: string[];
  unknownSfxEvents: string[];
  multiCandidateSfxEvents: string[];
  totalPropsUsed: number;
  totalSfxCues: number;
}

export function loadAndValidateManifest(manifestPath: string): ValidationReport {
  const abs = path.resolve(manifestPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Manifest nicht gefunden: ${abs}`);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(abs, "utf-8"));
  } catch (err) {
    throw new Error(
      `Manifest ist kein gültiges JSON (${abs}): ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  const parsed = ManifestSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".") || "<root>"}: ${i.message}`)
      .join("\n");
    throw new Error(`Ungültiges Manifest (${abs}):\n${issues}`);
  }

  const manifest = parsed.data;

  // Duplicate slide ID check
  const seenIds = new Set<string>();
  for (const slide of manifest.slides) {
    if (seenIds.has(slide.id)) {
      throw new Error(`Doppelte Folien-ID im Manifest: '${slide.id}'`);
    }
    seenIds.add(slide.id);
  }

  // Prop & SFX audit
  const missingProps = new Set<string>();
  const unknownSfxEvents = new Set<string>();
  const multiCandidateSfxEvents = new Set<string>();
  let totalPropsUsed = 0;
  let totalSfxCues = 0;

  const checkElements = (elements?: Array<{ prop: string }>) => {
    if (!elements) return;
    for (const el of elements) {
      totalPropsUsed++;
      if (!hasProp(el.prop)) {
        missingProps.add(el.prop);
      }
    }
  };

  checkElements(manifest.thumbnail?.elements);

  for (const slide of manifest.slides) {
    checkElements(slide.elements);
    if (slide.sfx) {
      for (const cue of slide.sfx) {
        totalSfxCues++;
        const def = REGISTRY_MAP[cue.name];
        if (!def) {
          unknownSfxEvents.add(cue.name);
        } else if (def.candidates.length > 1) {
          multiCandidateSfxEvents.add(cue.name);
        }
      }
    }
  }

  return {
    manifest,
    manifestPath: abs,
    missingProps: [...missingProps],
    unknownSfxEvents: [...unknownSfxEvents],
    multiCandidateSfxEvents: [...multiCandidateSfxEvents],
    totalPropsUsed,
    totalSfxCues,
  };
}

export function printValidationReport(report: ValidationReport): void {
  const { manifest } = report;
  console.log(`✅ Manifest gültig: ${report.manifestPath}`);
  console.log(
    `   Projekt: ${manifest.title} (${manifest.slug}) | ${manifest.slides.length} Folien | Formate: ${manifest.formats.join(", ")}`,
  );
  console.log(
    `   Registrierte Props verfügbar: ${listPropNames().length} | Props im Manifest: ${report.totalPropsUsed} | SFX-Cues: ${report.totalSfxCues}`,
  );

  if (report.missingProps.length > 0) {
    console.log("");
    console.log("⚠️  Fehlende Props (noch nicht in assets/props/registry.ts):");
    for (const name of report.missingProps) {
      console.log(`   - ${name}`);
    }
    console.log(
      "   💡 On-Demand Prop-Generierung: Erstelle eine mehrteilige SVG-Komponente unter assets/props/objects/<Name>.tsx (mit src/theme/theme.ts Tokens) und registriere sie in assets/props/registry.ts.",
    );
  } else {
    console.log("   Props: Alle verwendeten Props sind registriert.");
  }

  if (report.unknownSfxEvents.length > 0) {
    console.log("");
    console.log(
      "ℹ️  Benutzerdefinierte SFX-Events (nicht in SOUND_REGISTRY — Fallback-Synthese wird genutzt):",
    );
    for (const ev of report.unknownSfxEvents) {
      console.log(`   - ${ev}`);
    }
  }

  if (report.multiCandidateSfxEvents.length > 0) {
    console.log(
      `   SFX-Auswahl möglich (${report.multiCandidateSfxEvents.length} Events): ${report.multiCandidateSfxEvents.join(", ")}`,
    );
    console.log(
      `   💡 Zum Anhören/Wechseln: npm run cli -- sfx-pick ${path.relative(process.cwd(), report.manifestPath)}`,
    );
  }
}
