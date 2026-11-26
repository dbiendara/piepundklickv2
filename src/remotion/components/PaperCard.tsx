import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CompiledSlide } from "../../schema/manifest";
import { COLORS, LAYOUT, SHADOWS, SPRINGS, STROKE, TYPOGRAPHY, type VideoFormat } from "../../theme/theme";

interface PaperCardProps {
  slide: CompiledSlide;
  displayIndex: number;
  displayTotal: number;
  format: VideoFormat;
}

const BRAND_SCENES = new Set(["brand_intro", "brand_outro", "brand_short_outro"]);

/**
 * Papierschnitt-Stichwortkarte (1:1 v1-Layout für 16:9 und 9:16).
 */
export const PaperCard: React.FC<PaperCardProps> = ({
  slide,
  displayIndex,
  displayTotal,
  format,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!slide.show_card || BRAND_SCENES.has(slide.scene)) {
    return null;
  }

  const layout = LAYOUT[format];
  const typo = TYPOGRAPHY[format];
  const isPortrait = format === "portrait";

  const enter = spring({
    frame,
    fps,
    config: SPRINGS.gentle,
  });

  return (
    <div
      style={{
        position: "absolute",
        top: layout.cardTop,
        left: layout.cardMarginX,
        right: layout.cardMarginX,
        opacity: enter,
        transform: `translateY(${(1 - enter) * -28}px)`,
        backgroundColor: "rgba(255, 251, 242, 0.96)",
        border: `${STROKE.thin}px solid ${COLORS.cardBorder}`,
        borderRadius: STROKE.radiusCard,
        boxShadow: SHADOWS.boxCard,
        padding: isPortrait ? "26px 34px 28px 46px" : "22px 36px 24px 48px",
        fontFamily: TYPOGRAPHY.fontFamily,
        boxSizing: "border-box",
      }}
    >
      {/* Terrakotta-Akzentstreifen links */}
      <div
        style={{
          position: "absolute",
          left: 16,
          top: 20,
          bottom: 20,
          width: 12,
          borderRadius: 6,
          backgroundColor: COLORS.terracotta,
        }}
      />

      {/* Seitenzähler-Pille oben rechts */}
      {displayTotal > 0 && (
        <div
          style={{
            position: "absolute",
            top: isPortrait ? 24 : 22,
            right: isPortrait ? 24 : 24,
            backgroundColor: COLORS.counterBg,
            color: COLORS.inkMuted,
            fontWeight: TYPOGRAPHY.weights.semiBold,
            fontSize: typo.counterSize,
            padding: isPortrait ? "6px 18px" : "6px 16px",
            borderRadius: 14,
          }}
        >
          {displayIndex} / {displayTotal}
        </div>
      )}

      {/* Salbeigrünes Badge */}
      {slide.badge && (
        <div
          style={{
            display: "inline-block",
            backgroundColor: COLORS.sageGreen,
            color: COLORS.cardBg,
            fontWeight: TYPOGRAPHY.weights.semiBold,
            fontSize: typo.badgeSize,
            padding: isPortrait ? "7px 20px" : "6px 18px",
            borderRadius: 14,
            marginBottom: 12,
          }}
        >
          {slide.badge}
        </div>
      )}

      {/* Überschrift */}
      <div
        style={{
          color: COLORS.inkDark,
          fontWeight: TYPOGRAPHY.weights.bold,
          fontSize: typo.headlineSize,
          lineHeight: typo.headlineLineHeight,
          paddingRight: displayTotal > 0 ? 120 : 12,
        }}
      >
        {slide.headline}
      </div>

      {/* Merksatz / Key Point */}
      {slide.key_point && (
        <div
          style={{
            marginTop: 10,
            color: COLORS.inkMuted,
            fontWeight: TYPOGRAPHY.weights.regular,
            fontSize: typo.keyPointSize,
            lineHeight: typo.keyPointLineHeight,
          }}
        >
          {slide.key_point}
        </div>
      )}
    </div>
  );
};
