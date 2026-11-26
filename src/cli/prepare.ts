import fs from "node:fs";
import path from "node:path";
import { resolveProjectSfx } from "../audio/resolver";
import { CONFIG } from "../config";
import type {
  CompiledProject,
  CompiledSfxCue,
  CompiledSlide,
  ProjectManifest,
  SlideInput,
} from "../schema/manifest";
import { buildSentenceCues, probeAudioDurationSec } from "./tts";

const BRAND_GREETING_TEXT =
  "Hallo und herzlich willkommen bei Piep und Klick. Schön, dass du wieder dabei bist.";
const BRAND_OUTRO_TEXT =
  "Danke fürs Zusehen und bis bald! Wenn dir die Videos gefallen, abonniere gern den Kanal, damit du keine neue Folge verpasst.";
const SHORT_OUTRO_TEXT =
  "Das war die kurze Übersicht. Wenn du das Thema noch genauer und Schritt für Schritt in Ruhe verstehen möchtest, schau gern in das verlinkte ausführliche Video hinein. Bis gleich bei Piep und Klick!";

function estimateDurationSec(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2.2, Math.min(28.0, words / 2.2));
}

function getWavDurationSafe(absPath: string, fallbackText: string): number {
  if (fs.existsSync(absPath)) {
    try {
      return probeAudioDurationSec(absPath);
    } catch {
      // fall back to estimation
    }
  }
  return estimateDurationSec(fallbackText);
}

function stageProjectAudio(
  projectDir: string,
  slug: string,
): Map<string, { publicRelPath: string; absPath: string }> {
  const srcAudioDir = path.join(projectDir, "build", "audio");
  const destAudioDir = path.join(CONFIG.publicProjectsDir, slug, "audio");
  fs.mkdirSync(destAudioDir, { recursive: true });

  const staged = new Map<string, { publicRelPath: string; absPath: string }>();
  if (!fs.existsSync(srcAudioDir)) {
    return staged;
  }

  for (const file of fs.readdirSync(srcAudioDir)) {
    if (!file.endsWith(".wav")) continue;
    const srcPath = path.join(srcAudioDir, file);
    const destPath = path.join(destAudioDir, file);
    fs.copyFileSync(srcPath, destPath);
    const slideId = file.replace(/\.wav$/, "");
    staged.set(slideId, {
      publicRelPath: `projects/${slug}/audio/${file}`,
      absPath: srcPath,
    });
  }

  return staged;
}

function makeBrandIntroSlide(): SlideInput {
  return {
    id: "00_brand_intro",
    role: "intro",
    headline: "Piep & Klick",
    narration: BRAND_GREETING_TEXT,
    scene: "brand_intro",
    show_card: false,
    include_in_short: true,
    sfx: [
      { name: "bird_chirp", at_sec: 0.22, volume: 0.85 },
      { name: "toggle_click", at_sec: 1.35, volume: 0.9 },
      { name: "chime_soft", at_sec: 1.45, volume: 0.75 },
    ],
  };
}

function makeBrandOutroSlide(): SlideInput {
  return {
    id: "zz_brand_outro",
    role: "outro",
    headline: "Danke fürs Zusehen!",
    narration: BRAND_OUTRO_TEXT,
    scene: "brand_outro",
    show_card: false,
    include_in_short: false,
    sfx: [
      { name: "bird_chirp", at_sec: 0.25, volume: 0.78 },
      { name: "click", at_sec: 4.75, volume: 0.88 },
      { name: "success", at_sec: 4.88, volume: 0.82 },
    ],
  };
}

function makeShortOutroSlide(): SlideInput {
  return {
    id: "zz_short_outro",
    role: "outro",
    badge: "Ausführliches Video",
    headline: "Mehr im verlinkten Video",
    key_point:
      "Im verlinkten Hauptvideo erklären wir dir alles Schritt für Schritt in Ruhe.",
    narration: SHORT_OUTRO_TEXT,
    scene: "brand_outro",
    show_card: true,
    include_in_short: true,
    short_only: true,
    sfx: [
      { name: "door_open", at_sec: 0.85, volume: 0.75 },
      { name: "chime_soft", at_sec: 4.2, volume: 0.75 },
    ],
  };
}

function compileSlideList(
  rawSlides: SlideInput[],
  stagedAudio: Map<string, { publicRelPath: string; absPath: string }>,
  fps: number,
  transitionFrames: number,
  voiceLower: string,
): { slides: CompiledSlide[]; totalFrames: number } {
  const compiled: CompiledSlide[] = [];
  let cursorFrame = 0;

  rawSlides.forEach((slide, idx) => {
    let audioFile: string | undefined;
    let audioAbsPath: string | undefined;
    let leadInSec: number = CONFIG.video.leadInSec;
    let tailPauseSec: number = slide.pause_after_sec ?? CONFIG.video.tailPauseSec;
    let minDurationSec: number = CONFIG.video.minSlideDurationSec;

    if (slide.id === "00_brand_intro") {
      const brandName = `greeting_${voiceLower}.wav`;
      const fallbackName = "greeting_sulafat.wav";
      const fileName = fs.existsSync(path.join(CONFIG.publicBrandDir, brandName))
        ? brandName
        : fallbackName;
      const abs = path.join(CONFIG.publicBrandDir, fileName);
      if (fs.existsSync(abs)) {
        audioFile = `brand/${fileName}`;
        audioAbsPath = abs;
      }
      leadInSec = 1.6;
      tailPauseSec = 0.7;
      minDurationSec = 3.0;
    } else if (slide.id === "zz_brand_outro") {
      const brandName = `outro_${voiceLower}.wav`;
      const fallbackName = "outro_sulafat.wav";
      const fileName = fs.existsSync(path.join(CONFIG.publicBrandDir, brandName))
        ? brandName
        : fallbackName;
      const abs = path.join(CONFIG.publicBrandDir, fileName);
      if (fs.existsSync(abs)) {
        audioFile = `brand/${fileName}`;
        audioAbsPath = abs;
      }
      leadInSec = 0.5;
      tailPauseSec = 0.8;
      minDurationSec = 5.0;
    } else if (slide.id === "zz_short_outro") {
      const brandName = `short_outro_${voiceLower}.wav`;
      const fallbackName = "short_outro_sulafat.wav";
      const fileName = fs.existsSync(path.join(CONFIG.publicBrandDir, brandName))
        ? brandName
        : fallbackName;
      const abs = path.join(CONFIG.publicBrandDir, fileName);
      if (fs.existsSync(abs)) {
        audioFile = `brand/${fileName}`;
        audioAbsPath = abs;
      }
    } else {
      const staged = stagedAudio.get(slide.id);
      if (staged) {
        audioFile = staged.publicRelPath;
        audioAbsPath = staged.absPath;
      }
    }

    const speechDurationSec = audioAbsPath
      ? getWavDurationSafe(audioAbsPath, slide.narration)
      : estimateDurationSec(slide.narration);

    const totalSec = Math.max(
      minDurationSec,
      leadInSec + speechDurationSec + tailPauseSec,
    );
    const durationFrames = Math.ceil(totalSec * fps);
    const speechStartFrame = Math.round(leadInSec * fps);
    const speechEndFrame = Math.round((leadInSec + speechDurationSec) * fps);

    const sfxCues: CompiledSfxCue[] = [];
    if (idx > 0) {
      sfxCues.push({
        id: `${slide.id}_page_turn`,
        event: "page_turn",
        atFrame: 0,
        volume: CONFIG.audio.pageTurnVolume,
        resolvedFile: "",
        variantId: "",
        duckUnderSpeech: true,
      });
    }

    if (slide.sfx) {
      slide.sfx.forEach((cue, cueIdx) => {
        sfxCues.push({
          id: `${slide.id}_sfx_${cueIdx}_${cue.name}`,
          event: cue.name,
          atFrame: Math.round(cue.at_sec * fps),
          volume: cue.volume ?? CONFIG.audio.defaultSfxVolume,
          resolvedFile: "",
          variantId: cue.variant ?? "",
          duckUnderSpeech: false,
        });
      });
    }

    const startFrame = cursorFrame;
    compiled.push({
      id: slide.id,
      index: idx,
      role: slide.role,
      badge: slide.badge,
      headline: slide.headline,
      key_point: slide.key_point,
      narration: slide.narration,
      scene: slide.scene,
      elements: slide.elements,
      camera: slide.camera,
      show_card: slide.show_card,
      include_in_short: slide.include_in_short,
      short_only: slide.short_only,
      startFrame,
      durationFrames,
      speechStartFrame,
      speechEndFrame,
      audioFile,
      subtitles: buildSentenceCues(slide.narration, leadInSec, speechDurationSec),
      sfx: sfxCues,
    });

    cursorFrame +=
      idx < rawSlides.length - 1
        ? Math.max(1, durationFrames - transitionFrames)
        : durationFrames;
  });

  return { slides: compiled, totalFrames: Math.max(1, cursorFrame) };
}

export async function prepareProject(
  manifest: ProjectManifest,
  projectDir: string,
  options: { subtitlesOverride?: boolean } = {},
): Promise<CompiledProject> {
  const fps = CONFIG.video.fps;
  const transitionFrames = CONFIG.video.transitionFrames;
  const voiceLower = (manifest.voice || CONFIG.tts.defaultVoice).trim().toLowerCase();

  const stagedAudio = stageProjectAudio(projectDir, manifest.slug);

  const missingAudioIds = manifest.slides
    .filter((s) => !stagedAudio.has(s.id))
    .map((s) => s.id);
  if (missingAudioIds.length > 0) {
    console.warn(
      `⚠️  Hinweis: Für ${missingAudioIds.length} Folie(n) liegt noch kein TTS-WAV vor (${missingAudioIds.join(", ")}). Nutze geschätzte Dauer — starte 'tts' oder 'tts --silent-preview' für echtes Timing.`,
    );
  }

  // Landscape slide sequence
  const landscapeRaw: SlideInput[] = [];
  const hasIntroAlready = manifest.slides.some(
    (s) => s.id === "00_brand_intro" || s.scene === "brand_intro",
  );
  if (manifest.brand_intro && !hasIntroAlready) {
    landscapeRaw.push(makeBrandIntroSlide());
  }
  for (const s of manifest.slides) {
    if (!s.short_only) landscapeRaw.push(s);
  }
  const hasOutroAlready = manifest.slides.some(
    (s) => s.id === "zz_brand_outro" || s.scene === "brand_outro",
  );
  if (manifest.brand_outro && !hasOutroAlready) {
    landscapeRaw.push(makeBrandOutroSlide());
  }

  // Portrait slide sequence
  const isShortPortrait =
    manifest.short_portrait_mode || manifest.length_mode === "long";
  const portraitRaw: SlideInput[] = [];
  if (manifest.brand_intro && !hasIntroAlready) {
    portraitRaw.push(makeBrandIntroSlide());
  }
  if (isShortPortrait) {
    const marked = manifest.slides.filter(
      (s) => s.include_in_short === true || s.short_only === true,
    );
    portraitRaw.push(...(marked.length > 0 ? marked : manifest.slides));
    const hasShortOutro = portraitRaw.some(
      (s) => s.id === "zz_short_outro" || s.short_only === true,
    );
    if (!hasShortOutro) {
      portraitRaw.push(makeShortOutroSlide());
    }
  } else {
    for (const s of manifest.slides) {
      if (!s.short_only) portraitRaw.push(s);
    }
    if (manifest.brand_outro && !hasOutroAlready) {
      portraitRaw.push(makeBrandOutroSlide());
    }
  }

  const landscapeTimeline = compileSlideList(
    landscapeRaw,
    stagedAudio,
    fps,
    transitionFrames,
    voiceLower,
  );
  const portraitTimeline = compileSlideList(
    portraitRaw,
    stagedAudio,
    fps,
    transitionFrames,
    voiceLower,
  );

  // Resolve & normalize all SFX for both timelines and merge Studio catalog
  const resolvedLandscape = await resolveProjectSfx(
    manifest,
    landscapeTimeline.slides,
  );
  const resolvedPortrait = await resolveProjectSfx(
    manifest,
    portraitTimeline.slides,
  );

  const sfxCatalog: Record<string, Record<string, string>> = {};
  for (const cat of [resolvedLandscape.sfxCatalog, resolvedPortrait.sfxCatalog]) {
    for (const [ev, variants] of Object.entries(cat)) {
      sfxCatalog[ev] = { ...(sfxCatalog[ev] || {}), ...variants };
    }
  }

  const compiled: CompiledProject = {
    slug: manifest.slug,
    title: manifest.title,
    subtitle: manifest.subtitle,
    topic: manifest.topic,
    fps,
    transitionFrames,
    subtitlesEnabled: options.subtitlesOverride ?? manifest.subtitles,
    totalFramesLandscape: landscapeTimeline.totalFrames,
    totalFramesPortrait: portraitTimeline.totalFrames,
    slidesLandscape: resolvedLandscape.slides,
    slidesPortrait: resolvedPortrait.slides,
    soundOverrides: { ...manifest.sound_overrides },
    sfxCatalog,
    thumbnail: manifest.thumbnail,
    youtube: manifest.youtube,
  };

  const buildDir = path.join(projectDir, "build");
  fs.mkdirSync(buildDir, { recursive: true });
  const compiledPath = path.join(buildDir, "compiled_slides.json");
  fs.writeFileSync(compiledPath, JSON.stringify(compiled, null, 2) + "\n", "utf-8");

  fs.mkdirSync(CONFIG.publicDir, { recursive: true });
  fs.writeFileSync(
    CONFIG.activeProjectJson,
    JSON.stringify(compiled, null, 2) + "\n",
    "utf-8",
  );

  // Schreibe die bevorzugten Formate für Remotion Studio, damit 9:16-Projekte direkt im Hochformat öffnen
  const activeMetaPath = path.join(CONFIG.projectRoot, "src", "remotion", "activeProjectMeta.ts");
  fs.writeFileSync(
    activeMetaPath,
    `// Automatisch erzeugt durch prepare.ts\nexport const ACTIVE_FORMATS: ReadonlyArray<"landscape" | "portrait"> = ${JSON.stringify(manifest.formats)};\n`,
    "utf-8",
  );

  console.log(
    `✅ Projekt vorbereitet: ${compiledPath} & public/active_project.json`,
  );
  console.log(
    `   16:9: ${compiled.slidesLandscape.length} Folien (${(compiled.totalFramesLandscape / fps).toFixed(1)}s) | 9:16: ${compiled.slidesPortrait.length} Folien (${(compiled.totalFramesPortrait / fps).toFixed(1)}s) | SFX-Katalog: ${Object.keys(sfxCatalog).length} Events`,
  );

  return compiled;
}
