import React from "react";
import { AbsoluteFill, Freeze, useVideoConfig } from "remotion";
import { KomiRig } from "../../../assets/props/mascots/KomiRig";
import type { CompiledProject } from "../../schema/manifest";
import { COLORS, SHADOWS, STROKE, TYPOGRAPHY, type VideoFormat } from "../../theme/theme";
import { PaperBackground } from "../components/PaperBackground";
import { StageCamera } from "../components/StageCamera";
import { ensureFontsLoaded } from "../fonts";
import { SceneRenderer } from "../scenes/SceneRenderer";

export interface ThumbnailStillProps {
  format: VideoFormat;
  project: CompiledProject;
}

const BRAND_SCENES = new Set(["brand_intro", "brand_outro", "brand_short_outro"]);

/**
 * YouTube-Thumbnail-Generator (1280×720 Querformat & 1080×1920 Hochformat)
 * im exakten Piep & Klick Papierschnitt-Bilderbuch-Stil.
 */
export const ThumbnailStill: React.FC<ThumbnailStillProps> = ({ format, project }) => {
  ensureFontsLoaded();
  const { width, height } = useVideoConfig();
  const isPortrait = format === "portrait";

  const thumb = project.thumbnail;
  const firstStorySlide =
    project.slidesLandscape.find((s) => !BRAND_SCENES.has(s.scene)) ??
    project.slidesLandscape[0];

  const badge = thumb?.badge || "EINFACH ERKLÄRT";
  const title = thumb?.title || project.title;
  const subtitle = thumb?.subtitle || project.subtitle || "";
  const scene = thumb?.scene || firstStorySlide?.scene || "phone_door_analogy";
  const elements = thumb?.elements;

  // Dynamische Titelgröße abhängig von der Textlänge (1:1 an v1 thumbnail.ts angelehnt)
  const titleLen = title.length;
  const titleFontSize = isPortrait
    ? titleLen <= 14
      ? 104
      : titleLen <= 24
        ? 88
        : titleLen <= 34
          ? 74
          : 62
    : titleLen <= 16
      ? 84
      : titleLen <= 28
        ? 70
        : titleLen <= 38
          ? 58
          : 52;

  const stageBox = isPortrait
    ? { x: 20, y: 760, w: 1040, h: 920 }
    : { x: 560, y: 72, w: 690, h: 560 };

  return (
    <AbsoluteFill>
      {/* Eingefrorener, lebendiger Hero-Frame (t = 1.6s) */}
      <Freeze frame={96}>
        <PaperBackground format={format} />

        <StageCamera
          format={format}
          stageBoxOverride={stageBox}
          svgWidth={width}
          svgHeight={height}
        >
          <SceneRenderer scene={scene} elements={elements} format={format} />
        </StageCamera>
      </Freeze>

      {/* Piep & Klick Marken-Pille mit Komi (exakter v1-Look: oben zentriert in 9:16, oben links in 16:9) */}
      <div
        style={{
          position: "absolute",
          top: isPortrait ? 92 : 44,
          left: isPortrait ? "50%" : 52,
          transform: isPortrait ? "translateX(-50%)" : undefined,
          height: isPortrait ? 76 : 66,
          padding: isPortrait ? "0 34px 0 18px" : "0 28px 0 14px",
          display: "flex",
          alignItems: "center",
          gap: isPortrait ? 14 : 12,
          backgroundColor: "rgba(255, 251, 242, 0.96)",
          border: `${isPortrait ? 3.5 : 3}px solid ${COLORS.cardBorder}`,
          borderRadius: isPortrait ? 38 : 33,
          boxShadow: "0 9px 20px rgba(35, 31, 27, 0.14)",
          fontFamily: TYPOGRAPHY.fontFamily,
          boxSizing: "border-box",
        }}
      >
        <svg
          width={isPortrait ? 72 : 62}
          height={isPortrait ? 60 : 52}
          viewBox="-90 -78 180 148"
          style={{ overflow: "visible", flexShrink: 0 }}
        >
          <Freeze frame={96}>
            <KomiRig
              state="idle"
              scale={isPortrait ? 0.95 : 0.88}
              wingFlap={-8}
              headTiltDeg={4}
            />
          </Freeze>
        </svg>
        <span
          style={{
            color: COLORS.inkDark,
            fontWeight: TYPOGRAPHY.weights.bold,
            fontSize: isPortrait ? 34 : 30,
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          Piep &amp; Klick
        </span>
      </div>

      {/* Papierschnitt-Titelkarte */}
      <div
        style={{
          position: "absolute",
          top: isPortrait ? 216 : 152,
          left: isPortrait ? 64 : 52,
          width: isPortrait ? width - 128 : 556,
          backgroundColor: "rgba(255, 251, 242, 0.97)",
          border: `${isPortrait ? 4.5 : 4}px solid ${COLORS.cardBorder}`,
          borderRadius: isPortrait ? 34 : 28,
          boxShadow: SHADOWS.boxCard,
          padding: isPortrait ? "40px 40px 42px 56px" : "30px 32px 32px 44px",
          fontFamily: TYPOGRAPHY.fontFamily,
          boxSizing: "border-box",
        }}
      >
        {/* Terrakotta-Akzentstreifen links */}
        <div
          style={{
            position: "absolute",
            left: isPortrait ? 20 : 16,
            top: isPortrait ? 28 : 22,
            bottom: isPortrait ? 28 : 22,
            width: isPortrait ? 16 : 14,
            borderRadius: isPortrait ? 8 : 7,
            backgroundColor: COLORS.terracotta,
          }}
        />

        {/* Badge-Pille */}
        <div
          style={{
            display: "inline-block",
            backgroundColor: COLORS.sageGreen,
            color: COLORS.cardBg,
            fontWeight: TYPOGRAPHY.weights.bold,
            fontSize: isPortrait ? 29 : 24,
            letterSpacing: "0.03em",
            textTransform: "uppercase",
            padding: isPortrait ? "10px 22px" : "8px 18px",
            borderRadius: isPortrait ? 16 : 14,
            marginBottom: isPortrait ? 24 : 18,
          }}
        >
          {badge}
        </div>

        {/* Haupttitel */}
        <div
          style={{
            color: COLORS.inkDark,
            fontWeight: TYPOGRAPHY.weights.bold,
            fontSize: titleFontSize,
            lineHeight: 1.12,
          }}
        >
          {title}
        </div>

        {/* Untertitel */}
        {subtitle && (
          <div
            style={{
              marginTop: isPortrait ? 22 : 18,
              color: COLORS.inkMuted,
              fontWeight: TYPOGRAPHY.weights.semiBold,
              fontSize: isPortrait ? 42 : 34,
              lineHeight: 1.24,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
