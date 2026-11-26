import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { SubtitleCue } from "../../schema/manifest";
import { COLORS, LAYOUT, SHADOWS, TYPOGRAPHY, type VideoFormat } from "../../theme/theme";

interface SubtitlesProps {
  cues: SubtitleCue[];
  format: VideoFormat;
  enabled?: boolean;
}

/**
 * Große, kontrastreiche, seniorenfreundliche Untertitel für 16:9 und 9:16.
 */
export const Subtitles: React.FC<SubtitlesProps> = ({ cues, format, enabled = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled || !cues || cues.length === 0) {
    return null;
  }

  const t = frame / fps;
  const cue = cues.find((c) => t >= c.startSec && t <= c.endSec);
  if (!cue) {
    return null;
  }

  const fadeDur = Math.min(0.15, (cue.endSec - cue.startSec) * 0.25);
  const fadeIn =
    fadeDur > 0
      ? interpolate(t, [cue.startSec, cue.startSec + fadeDur], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const fadeOut =
    fadeDur > 0
      ? interpolate(t, [cue.endSec - fadeDur, cue.endSec], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const alpha = Math.min(fadeIn, fadeOut);
  if (alpha <= 0.01) {
    return null;
  }

  const layout = LAYOUT[format];
  const typo = TYPOGRAPHY[format];
  const isPortrait = format === "portrait";

  return (
    <div
      style={{
        position: "absolute",
        left: isPortrait ? 48 : 140,
        right: isPortrait ? 48 : 140,
        bottom: layout.subtitleBottom,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: alpha,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(35, 31, 27, 0.88)",
          color: COLORS.cardBg,
          fontFamily: TYPOGRAPHY.fontFamily,
          fontWeight: TYPOGRAPHY.weights.semiBold,
          fontSize: typo.subtitleSize,
          lineHeight: typo.subtitleLineHeight,
          textAlign: "center",
          padding: isPortrait ? "18px 30px" : "16px 34px",
          borderRadius: 20,
          boxShadow: SHADOWS.boxSubtitle,
          maxWidth: layout.subtitleMaxWidth,
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};
