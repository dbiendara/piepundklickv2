import React from "react";
import { Composition, Still, staticFile } from "remotion";
import { z } from "zod";
import {
  DEFAULT_STUDIO_SOUND_OVERRIDES,
  STUDIO_SOUND_OVERRIDES_SCHEMA,
} from "../audio/soundRegistry";
import type { CompiledProject } from "../schema/manifest";
import { LAYOUT } from "../theme/theme";
import { PiepUndKlickVideo } from "./compositions/PiepUndKlickVideo";
import { ThumbnailStill } from "./compositions/ThumbnailStill";
import { ACTIVE_FORMATS } from "./activeProjectMeta";
import { ensureFontsLoaded } from "./fonts";

ensureFontsLoaded();

/**
 * Eingebautes Beispiel-Projekt als sauberer Fallback, falls `public/active_project.json`
 * noch nicht durch `npm run cli -- prepare ...` erzeugt wurde.
 */
const FALLBACK_SAMPLE_PROJECT: CompiledProject = {
  slug: "vorschau_beispiel",
  title: "Passkeys einfach erklärt",
  subtitle: "Sicher anmelden ohne Passwort-Zettel",
  topic: "Passkeys",
  fps: LAYOUT.fps,
  transitionFrames: LAYOUT.transitionFrames,
  subtitlesEnabled: true,
  totalFramesLandscape: 600,
  totalFramesPortrait: 600,
  soundOverrides: {},
  sfxCatalog: {},
  thumbnail: {
    badge: "EINFACH ERKLÄRT",
    title: "Passkeys einfach erklärt",
    subtitle: "Sicher anmelden ohne Zettelwirtschaft",
    scene: "phone_door_analogy",
  },
  slidesLandscape: [
    {
      id: "00_brand_intro",
      index: 0,
      role: "intro",
      headline: "Piep & Klick",
      narration: "Hallo und herzlich willkommen bei Piep und Klick!",
      scene: "brand_intro",
      show_card: false,
      startFrame: 0,
      durationFrames: 180,
      speechStartFrame: 12,
      speechEndFrame: 150,
      subtitles: [
        { startSec: 0.2, endSec: 2.5, text: "Hallo und herzlich willkommen bei Piep & Klick!" },
      ],
      sfx: [],
    },
    {
      id: "01_passkey_idee",
      index: 1,
      role: "analogy",
      badge: "EINFACH ERKLÄRT",
      headline: "Wie ein Schlüssel für Deine Haustür",
      key_point: "Dein Smartphone öffnet die Tür — ganz ohne kompliziertes Passwort.",
      narration:
        "Stell Dir einen Passkey vor wie einen modernen Haustürschlüssel, der sicher in Deinem Handy liegt.",
      scene: "phone_door_analogy",
      show_card: true,
      startFrame: 180,
      durationFrames: 240,
      speechStartFrame: 15,
      speechEndFrame: 210,
      subtitles: [
        {
          startSec: 0.25,
          endSec: 3.5,
          text: "Ein Passkey ist wie ein moderner Schlüssel in Deinem Handy.",
        },
      ],
      sfx: [],
    },
    {
      id: "02_fazit",
      index: 2,
      role: "summary",
      badge: "MERKSATZ",
      headline: "Sicher, einfach und stressfrei",
      key_point: "Kein Zettel, kein Vergessen — ein kurzer Blick oder Fingerabdruck genügt.",
      narration: "So meldest Du Dich in Ruhe sicher an — ganz ohne Passwort-Chaos.",
      scene: "generic_summary",
      show_card: true,
      startFrame: 420,
      durationFrames: 180,
      speechStartFrame: 15,
      speechEndFrame: 160,
      subtitles: [
        {
          startSec: 0.25,
          endSec: 2.7,
          text: "So meldest Du Dich ganz in Ruhe sicher an.",
        },
      ],
      sfx: [],
    },
  ],
  slidesPortrait: [
    {
      id: "00_brand_intro",
      index: 0,
      role: "intro",
      headline: "Piep & Klick",
      narration: "Hallo und herzlich willkommen bei Piep und Klick!",
      scene: "brand_intro",
      show_card: false,
      startFrame: 0,
      durationFrames: 180,
      speechStartFrame: 12,
      speechEndFrame: 150,
      subtitles: [
        { startSec: 0.2, endSec: 2.5, text: "Hallo und herzlich willkommen bei Piep & Klick!" },
      ],
      sfx: [],
    },
    {
      id: "01_passkey_idee",
      index: 1,
      role: "analogy",
      badge: "EINFACH ERKLÄRT",
      headline: "Wie ein Schlüssel für Deine Haustür",
      key_point: "Dein Smartphone öffnet die Tür — ganz ohne Passwort-Zettel.",
      narration:
        "Stell Dir einen Passkey vor wie einen modernen Haustürschlüssel, der sicher in Deinem Handy liegt.",
      scene: "phone_door_analogy",
      show_card: true,
      startFrame: 180,
      durationFrames: 240,
      speechStartFrame: 15,
      speechEndFrame: 210,
      subtitles: [
        {
          startSec: 0.25,
          endSec: 3.5,
          text: "Ein Passkey ist wie ein moderner Schlüssel in Deinem Handy.",
        },
      ],
      sfx: [],
    },
    {
      id: "02_fazit",
      index: 2,
      role: "summary",
      badge: "MERKSATZ",
      headline: "Sicher, einfach und stressfrei",
      key_point: "Ein kurzer Blick oder Fingerabdruck genügt.",
      narration: "So meldest Du Dich in Ruhe sicher an — ganz ohne Passwort-Chaos.",
      scene: "generic_summary",
      show_card: true,
      startFrame: 420,
      durationFrames: 180,
      speechStartFrame: 15,
      speechEndFrame: 160,
      subtitles: [
        {
          startSec: 0.25,
          endSec: 2.7,
          text: "So meldest Du Dich ganz in Ruhe sicher an.",
        },
      ],
      sfx: [],
    },
  ],
};

/**
 * Zod-Schema für das Remotion Studio:
 * Stellt `showSubtitles` und `soundOverrides` (Dropdowns pro Event) live editierbar bereit.
 */
const VideoCompositionSchema = z.object({
  format: z.enum(["landscape", "portrait"]),
  showSubtitles: z.boolean(),
  soundOverrides: STUDIO_SOUND_OVERRIDES_SCHEMA,
  project: z.custom<CompiledProject>(),
});

const ThumbnailCompositionSchema = z.object({
  format: z.enum(["landscape", "portrait"]),
  project: z.custom<CompiledProject>(),
});

type VideoStudioProps = z.infer<typeof VideoCompositionSchema>;
type ThumbnailStudioProps = z.infer<typeof ThumbnailCompositionSchema>;

const PiepUndKlickVideoEntry: React.FC<VideoStudioProps> = (props) => (
  <PiepUndKlickVideo
    format={props.format}
    project={props.project}
    showSubtitles={props.showSubtitles}
    soundOverrides={props.soundOverrides}
  />
);

const ThumbnailStillEntry: React.FC<ThumbnailStudioProps> = (props) => (
  <ThumbnailStill format={props.format} project={props.project} />
);

async function loadActiveProject(): Promise<CompiledProject> {
  try {
    const res = await fetch(staticFile("active_project.json"));
    if (!res.ok) {
      return FALLBACK_SAMPLE_PROJECT;
    }
    const data = (await res.json()) as CompiledProject;
    if (data && Array.isArray(data.slidesLandscape) && data.slidesLandscape.length > 0) {
      return data;
    }
    return FALLBACK_SAMPLE_PROJECT;
  } catch {
    return FALLBACK_SAMPLE_PROJECT;
  }
}

export const RemotionRoot: React.FC = () => {
  const portraitFirst = ACTIVE_FORMATS.length === 1 && ACTIVE_FORMATS[0] === "portrait";

  const landscapeComp = (
    <Composition
      key="PiepUndKlick-16x9"
      id="PiepUndKlick-16x9"
      component={PiepUndKlickVideoEntry}
      durationInFrames={FALLBACK_SAMPLE_PROJECT.totalFramesLandscape}
      fps={LAYOUT.fps}
      width={LAYOUT.landscape.width}
      height={LAYOUT.landscape.height}
      schema={VideoCompositionSchema}
      defaultProps={{
        format: "landscape",
        showSubtitles: true,
        soundOverrides: DEFAULT_STUDIO_SOUND_OVERRIDES,
        project: FALLBACK_SAMPLE_PROJECT,
      }}
      calculateMetadata={async ({ props }) => {
        const project = await loadActiveProject();
        return {
          durationInFrames: Math.max(1, project.totalFramesLandscape),
          fps: project.fps || LAYOUT.fps,
          props: {
            ...props,
            format: "landscape" as const,
            project,
          },
        };
      }}
    />
  );

  const portraitComp = (
    <Composition
      key="PiepUndKlick-9x16"
      id="PiepUndKlick-9x16"
      component={PiepUndKlickVideoEntry}
      durationInFrames={FALLBACK_SAMPLE_PROJECT.totalFramesPortrait}
      fps={LAYOUT.fps}
      width={LAYOUT.portrait.width}
      height={LAYOUT.portrait.height}
      schema={VideoCompositionSchema}
      defaultProps={{
        format: "portrait",
        showSubtitles: true,
        soundOverrides: DEFAULT_STUDIO_SOUND_OVERRIDES,
        project: FALLBACK_SAMPLE_PROJECT,
      }}
      calculateMetadata={async ({ props }) => {
        const project = await loadActiveProject();
        return {
          durationInFrames: Math.max(1, project.totalFramesPortrait),
          fps: project.fps || LAYOUT.fps,
          props: {
            ...props,
            format: "portrait" as const,
            project,
          },
        };
      }}
    />
  );

  const landscapeThumb = (
    <Composition
      key="Thumbnail-16x9"
      id="Thumbnail-16x9"
      component={ThumbnailStillEntry}
      durationInFrames={120}
      fps={LAYOUT.fps}
      width={LAYOUT.thumbnail.landscape.width}
      height={LAYOUT.thumbnail.landscape.height}
      schema={ThumbnailCompositionSchema}
      defaultProps={{
        format: "landscape",
        project: FALLBACK_SAMPLE_PROJECT,
      }}
      calculateMetadata={async ({ props }) => {
        const project = await loadActiveProject();
        return {
          props: {
            ...props,
            format: "landscape" as const,
            project,
          },
        };
      }}
    />
  );

  const portraitThumb = (
    <Composition
      key="Thumbnail-9x16"
      id="Thumbnail-9x16"
      component={ThumbnailStillEntry}
      durationInFrames={120}
      fps={LAYOUT.fps}
      width={LAYOUT.thumbnail.portrait.width}
      height={LAYOUT.thumbnail.portrait.height}
      schema={ThumbnailCompositionSchema}
      defaultProps={{
        format: "portrait",
        project: FALLBACK_SAMPLE_PROJECT,
      }}
      calculateMetadata={async ({ props }) => {
        const project = await loadActiveProject();
        return {
          props: {
            ...props,
            format: "portrait" as const,
            project,
          },
        };
      }}
    />
  );

  return (
    <>
      {portraitFirst ? (
        <>
          {portraitComp}
          {portraitThumb}
          {landscapeComp}
          {landscapeThumb}
        </>
      ) : (
        <>
          {landscapeComp}
          {portraitComp}
          {landscapeThumb}
          {portraitThumb}
        </>
      )}
    </>
  );
};
