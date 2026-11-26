import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import type { CompiledSlide } from "../../schema/manifest.js";

export interface SfxTrackProps {
  slides: CompiledSlide[];
  soundOverrides?: Record<string, string | undefined>;
  sfxCatalog?: Record<string, Record<string, string>>;
}

const DUCKING_MULTIPLIER = 0.55;
const DUCK_RAMP_FRAMES = 6; // 0.1s sanfte Rampe bei 60 FPS

function computeDuckMultiplier(
  globalFrame: number,
  speechStart: number,
  speechEnd: number
): number {
  if (speechEnd <= speechStart) {
    return 1;
  }

  if (globalFrame >= speechStart && globalFrame <= speechEnd) {
    return DUCKING_MULTIPLIER;
  }

  if (globalFrame >= speechStart - DUCK_RAMP_FRAMES && globalFrame < speechStart) {
    const t = (globalFrame - (speechStart - DUCK_RAMP_FRAMES)) / DUCK_RAMP_FRAMES;
    return 1 - t * (1 - DUCKING_MULTIPLIER);
  }

  if (globalFrame > speechEnd && globalFrame <= speechEnd + DUCK_RAMP_FRAMES) {
    const t = (globalFrame - speechEnd) / DUCK_RAMP_FRAMES;
    return DUCKING_MULTIPLIER + t * (1 - DUCKING_MULTIPLIER);
  }

  return 1;
}

export const SfxTrack: React.FC<SfxTrackProps> = ({
  slides,
  soundOverrides,
  sfxCatalog,
}) => {
  return (
    <>
      {slides.map((slide) => {
        const speechStart = slide.startFrame + slide.speechStartFrame;
        const speechEnd = slide.startFrame + slide.speechEndFrame;

        return slide.sfx.map((cue) => {
          const overrideVariant = soundOverrides?.[cue.event];
          const catalogHit =
            overrideVariant && sfxCatalog?.[cue.event]?.[overrideVariant]
              ? sfxCatalog[cue.event][overrideVariant]
              : undefined;
          const resolvedPath = catalogHit ?? cue.resolvedFile;

          if (!resolvedPath) {
            return null;
          }

          const cueStartFrame = Math.max(0, Math.round(slide.startFrame + cue.atFrame));
          const baseVolume = Math.max(0, Math.min(1.5, cue.volume));

          return (
            <Sequence
              key={`${slide.id}-${cue.id}-${cueStartFrame}`}
              from={cueStartFrame}
              name={`SFX: ${cue.event} (${slide.id})`}
            >
              <Audio
                src={staticFile(resolvedPath)}
                volume={(localFrame) => {
                  if (!cue.duckUnderSpeech) {
                    return baseVolume;
                  }
                  const globalFrame = cueStartFrame + localFrame;
                  const mult = computeDuckMultiplier(globalFrame, speechStart, speechEnd);
                  return baseVolume * mult;
                }}
              />
            </Sequence>
          );
        });
      })}
    </>
  );
};
