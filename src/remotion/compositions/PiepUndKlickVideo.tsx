import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { CompiledProject, CompiledSlide } from "../../schema/manifest";
import { LAYOUT, type VideoFormat } from "../../theme/theme";
import { SfxTrack } from "../audio/SfxTrack";
import { PaperBackground } from "../components/PaperBackground";
import { PaperCard } from "../components/PaperCard";
import { StageCamera } from "../components/StageCamera";
import { Subtitles } from "../components/Subtitles";
import { ensureFontsLoaded } from "../fonts";
import { SceneRenderer } from "../scenes/SceneRenderer";

export interface PiepUndKlickVideoProps {
  format: VideoFormat;
  project: CompiledProject;
  soundOverrides?: Record<string, string | undefined>;
  showSubtitles?: boolean;
}

const BRAND_SCENES = new Set(["brand_intro", "brand_outro", "brand_short_outro"]);

interface SlideLayerProps {
  slide: CompiledSlide;
  isFirst: boolean;
  isLast: boolean;
  transitionFrames: number;
  displayIndex: number;
  displayTotal: number;
  format: VideoFormat;
  showSubtitles: boolean;
}

const SlideLayer: React.FC<SlideLayerProps> = ({
  slide,
  isFirst,
  isLast,
  transitionFrames,
  displayIndex,
  displayTotal,
  format,
  showSubtitles,
}) => {
  const localFrame = useCurrentFrame();
  const tf = Math.max(1, Math.min(transitionFrames, Math.floor(slide.durationFrames / 3)));

  const enterP = isFirst
    ? 1
    : interpolate(localFrame, [0, tf], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const exitP = isLast
    ? 1
    : interpolate(
        localFrame,
        [slide.durationFrames - tf, slide.durationFrames],
        [1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      );

  const opacity = Math.min(enterP, exitP);
  const translateX = (1 - enterP) * 34 - (1 - exitP) * 28;

  const isSpeaking =
    localFrame >= slide.speechStartFrame && localFrame <= slide.speechEndFrame;

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translateX(${translateX}px)`,
      }}
    >
      <StageCamera format={format} camera={slide.camera}>
        <SceneRenderer
          scene={slide.scene}
          elements={slide.elements}
          format={format}
          isSpeaking={isSpeaking}
        />
      </StageCamera>

      <PaperCard
        slide={slide}
        displayIndex={displayIndex}
        displayTotal={displayTotal}
        format={format}
      />

      <Subtitles cues={slide.subtitles} format={format} enabled={showSubtitles} />

      {slide.audioFile && (
        <Sequence from={Math.max(0, slide.speechStartFrame)}>
          <Audio src={staticFile(slide.audioFile)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/**
 * Haupt-Komposition für Piep & Klick (16:9 & 9:16, 60 FPS).
 */
export const PiepUndKlickVideo: React.FC<PiepUndKlickVideoProps> = ({
  format,
  project,
  soundOverrides,
  showSubtitles,
}) => {
  ensureFontsLoaded();

  const slides = format === "portrait" ? project.slidesPortrait : project.slidesLandscape;
  const transitionFrames = project.transitionFrames || LAYOUT.transitionFrames;
  const subtitlesOn = showSubtitles ?? project.subtitlesEnabled;

  // Inhalts-Folien für den Seitenzähler (1 / N) bestimmen
  const { displayIndexMap, displayTotal } = useMemo(() => {
    const map = new Map<string, number>();
    let count = 0;
    for (const s of slides) {
      if (s.show_card && !BRAND_SCENES.has(s.scene)) {
        count += 1;
        map.set(s.id, count);
      }
    }
    return { displayIndexMap: map, displayTotal: count };
  }, [slides]);

  // Studio-Overrides mit Manifest-Overrides zusammenführen ("auto" oder "" ignorieren)
  const mergedSoundOverrides = useMemo(() => {
    const merged: Record<string, string | undefined> = {
      ...project.soundOverrides,
    };
    if (soundOverrides) {
      for (const [event, value] of Object.entries(soundOverrides)) {
        if (value && value !== "auto" && value !== "default") {
          merged[event] = value;
        }
      }
    }
    return merged;
  }, [project.soundOverrides, soundOverrides]);

  return (
    <AbsoluteFill>
      {/* Durchgehender 60-FPS-Papierschnitt-Hintergrund */}
      <PaperBackground format={format} />

      {/* Folien-Sequenzen mit weichem 36-Frame-Übergang */}
      {slides.map((slide, idx) => (
        <Sequence
          key={`${slide.id}-${idx}`}
          from={slide.startFrame}
          durationInFrames={Math.max(1, slide.durationFrames)}
          name={slide.id}
        >
          <SlideLayer
            slide={slide}
            isFirst={idx === 0}
            isLast={idx === slides.length - 1}
            transitionFrames={transitionFrames}
            displayIndex={displayIndexMap.get(slide.id) ?? 0}
            displayTotal={displayTotal}
            format={format}
            showSubtitles={subtitlesOn}
          />
        </Sequence>
      ))}

      {/* Automatische Sound-Engine (Kenney.nl + Ducking + Live-Studio-Overrides) */}
      <SfxTrack
        slides={slides}
        soundOverrides={mergedSoundOverrides}
        sfxCatalog={project.sfxCatalog}
      />
    </AbsoluteFill>
  );
};
