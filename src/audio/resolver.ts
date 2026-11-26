import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "../config.js";
import type {
  CompiledSfxCue,
  CompiledSlide,
  ProjectManifest,
  SlideInput,
} from "../schema/manifest.js";
import { indexKenneyLibrary, type KenneyIndexEntry } from "./indexer.js";
import { normalizeAndStageSfx } from "./normalizer.js";
import { getSoundEventDefinition } from "./soundRegistry.js";
import { ensureSynthSfx } from "./synth/generators.js";

const CUSTOM_EXTENSIONS = [".wav", ".ogg", ".mp3"];

function findCustomSfxFile(eventOrName: string): string | null {
  if (!fs.existsSync(CONFIG.customSfxDir)) {
    return null;
  }

  const direct = path.join(CONFIG.customSfxDir, eventOrName);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) {
    return direct;
  }

  for (const ext of CUSTOM_EXTENSIONS) {
    const candidate = path.join(CONFIG.customSfxDir, `${eventOrName}${ext}`);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

async function resolveVariantToAbsPath(
  variantId: string,
  eventName: string,
  kenneyMap: Map<string, KenneyIndexEntry>
): Promise<{ absPath: string; effectiveVariantId: string }> {
  // 1. Expliziter Synth-Sound ("synth:<name>")
  if (variantId.startsWith("synth:")) {
    const synthName = variantId.slice("synth:".length) || eventName;
    const absPath = await ensureSynthSfx(synthName);
    return { absPath, effectiveVariantId: `synth:${synthName}` };
  }

  // 2. Expliziter Custom-Sound ("custom:<filename>")
  if (variantId.startsWith("custom:")) {
    const customName = variantId.slice("custom:".length);
    const found = findCustomSfxFile(customName);
    if (found) {
      return { absPath: found, effectiveVariantId: variantId };
    }
  }

  // 3. Direkter Treffer in der Kenney-Bibliothek
  const normalizedId = variantId.split(path.sep).join("/");
  const kenneyHit = kenneyMap.get(normalizedId);
  if (kenneyHit) {
    return { absPath: kenneyHit.absPath, effectiveVariantId: kenneyHit.id };
  }

  // Fallback: direkter relativer Pfad unter CONFIG.kenneySfxDir
  const directKenney = path.join(CONFIG.kenneySfxDir, normalizedId);
  if (fs.existsSync(directKenney) && fs.statSync(directKenney).isFile()) {
    return { absPath: directKenney, effectiveVariantId: normalizedId };
  }

  // 4. Fallback auf prozedurale Synthese für das Event
  const synthPath = await ensureSynthSfx(eventName);
  return { absPath: synthPath, effectiveVariantId: `synth:${eventName}` };
}

/**
 * Löst alle SFX-Cues auf allen Folien auf, normalisiert und staged sie nach `public/sfx/`
 * und baut zusätzlich den `sfxCatalog` (event -> variantId -> "sfx/...") für alle
 * im Projekt verwendeten Events, sodass Live-Wechsel im Remotion Studio sofort funktionieren.
 */
export async function resolveProjectSfx(
  manifest: ProjectManifest,
  slides: CompiledSlide[]
): Promise<{
  slides: CompiledSlide[];
  sfxCatalog: Record<string, Record<string, string>>;
}> {
  const kenneyIndex = indexKenneyLibrary();
  const kenneyMap = new Map<string, KenneyIndexEntry>(
    kenneyIndex.map((entry) => [entry.id, entry])
  );

  const manifestSlideById = new Map<string, SlideInput>(
    manifest.slides.map((s) => [s.id, s])
  );

  // Memoization pro (event|variantId) -> public/sfx/... Pfad
  const stagedCache = new Map<string, Promise<string>>();

  const stageVariant = async (
    eventName: string,
    variantId: string
  ): Promise<{ publicPath: string; effectiveVariantId: string }> => {
    const { absPath, effectiveVariantId } = await resolveVariantToAbsPath(
      variantId,
      eventName,
      kenneyMap
    );

    const cacheKey = `${absPath}|${eventName}`;
    let pending = stagedCache.get(cacheKey);
    if (!pending) {
      const labelKey = `${eventName}_${path.basename(absPath, path.extname(absPath))}`;
      pending = normalizeAndStageSfx(absPath, labelKey);
      stagedCache.set(cacheKey, pending);
    }
    const publicPath = await pending;
    return { publicPath, effectiveVariantId };
  };

  const eventOccurrences = new Map<string, number>();
  const usedEvents = new Set<string>(Object.keys(manifest.sound_overrides ?? {}));
  const sfxCatalog: Record<string, Record<string, string>> = {};

  const recordCatalogEntry = (eventName: string, variantId: string, publicPath: string) => {
    if (!sfxCatalog[eventName]) {
      sfxCatalog[eventName] = {};
    }
    sfxCatalog[eventName][variantId] = publicPath;
  };

  const resolvedSlides: CompiledSlide[] = [];

  for (const slide of slides) {
    const manifestSlide = manifestSlideById.get(slide.id);

    // Falls slide.sfx noch leer ist, aber manifestSlide.sfx Cues enthält, hier übernehmen
    const rawCues: Array<{
      id: string;
      event: string;
      atFrame: number;
      volume?: number;
      explicitVariant?: string;
      duckUnderSpeech?: boolean;
    }> =
      slide.sfx.length > 0
        ? slide.sfx.map((cue, idx) => ({
            id: cue.id,
            event: cue.event,
            atFrame: cue.atFrame,
            volume: cue.volume,
            explicitVariant:
              cue.variantId && cue.variantId.trim().length > 0
                ? cue.variantId
                : manifestSlide?.sfx?.[idx]?.variant,
            duckUnderSpeech: cue.duckUnderSpeech,
          }))
        : (manifestSlide?.sfx ?? []).map((cue, idx) => ({
            id: `${slide.id}_sfx_${idx}`,
            event: cue.name,
            atFrame: Math.max(0, Math.round(cue.at_sec * CONFIG.video.fps)),
            volume: cue.volume,
            explicitVariant: cue.variant,
          }));

    const compiledCues: CompiledSfxCue[] = [];

    for (const rawCue of rawCues) {
      const eventName = rawCue.event;
      usedEvents.add(eventName);

      const def = getSoundEventDefinition(eventName);
      const occurrence = eventOccurrences.get(eventName) ?? 0;
      eventOccurrences.set(eventName, occurrence + 1);

      let chosenVariant: string;
      if (rawCue.explicitVariant && rawCue.explicitVariant.trim().length > 0) {
        chosenVariant = rawCue.explicitVariant.trim();
      } else if (manifest.sound_overrides?.[eventName]) {
        chosenVariant = manifest.sound_overrides[eventName];
      } else {
        const customFile = findCustomSfxFile(eventName);
        if (customFile) {
          chosenVariant = `custom:${path.basename(customFile)}`;
        } else if (
          manifest.sound_variation_mode === "round-robin" &&
          def.candidates.length > 1
        ) {
          chosenVariant = def.candidates[occurrence % def.candidates.length];
        } else {
          chosenVariant = def.defaultVariant;
        }
      }

      const { publicPath, effectiveVariantId } = await stageVariant(eventName, chosenVariant);
      recordCatalogEntry(eventName, chosenVariant, publicPath);
      recordCatalogEntry(eventName, effectiveVariantId, publicPath);

      compiledCues.push({
        id: rawCue.id,
        event: eventName,
        atFrame: Math.max(0, Math.round(rawCue.atFrame)),
        volume: rawCue.volume ?? def.defaultVolume ?? CONFIG.audio.defaultSfxVolume,
        resolvedFile: publicPath,
        variantId: effectiveVariantId,
        duckUnderSpeech: rawCue.duckUnderSpeech ?? def.duckUnderSpeech,
      });
    }

    resolvedSlides.push({
      ...slide,
      sfx: compiledCues,
    });
  }

  // Alle kuratierten Kandidaten für alle im Projekt verwendeten Events vorab stagen,
  // damit das Dropdown im Remotion Studio verzögerungsfrei live umgeschaltet werden kann.
  for (const eventName of usedEvents) {
    const def = getSoundEventDefinition(eventName);
    for (const candidate of def.candidates) {
      if (sfxCatalog[eventName]?.[candidate]) {
        continue;
      }
      const { publicPath } = await stageVariant(eventName, candidate);
      recordCatalogEntry(eventName, candidate, publicPath);
    }
  }

  return {
    slides: resolvedSlides,
    sfxCatalog,
  };
}
