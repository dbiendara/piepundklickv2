import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CameraKeyframe } from "../../schema/manifest";
import { COLORS, LAYOUT, SHADOWS, SPRINGS, type VideoFormat } from "../../theme/theme";

interface StageBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface StageCameraProps {
  format: VideoFormat;
  camera?: CameraKeyframe[];
  children: React.ReactNode;
  stageBoxOverride?: StageBox;
  svgWidth?: number;
  svgHeight?: number;
}

/**
 * Bildet die normierte 1000×580-Bühne sauber in `LAYOUT[format].stageBox` ab
 * und interpoliert optionale `camera`-Keyframes weich mit `SPRINGS.camera`.
 */
export const StageCamera: React.FC<StageCameraProps> = ({
  format,
  camera,
  children,
  stageBoxOverride,
  svgWidth,
  svgHeight,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const w = svgWidth ?? width;
  const h = svgHeight ?? height;
  const box = stageBoxOverride ?? LAYOUT[format].stageBox;

  const baseScale = Math.min(box.w / LAYOUT.stageWidth, box.h / LAYOUT.stageHeight);
  const offsetX = box.x + (box.w - LAYOUT.stageWidth * baseScale) / 2;
  const offsetY = box.y + (box.h - LAYOUT.stageHeight * baseScale) / 2;

  // Kamera-Keyframes weich akkumulieren
  let zoom = 1;
  let focusX = LAYOUT.stageWidth / 2;
  let focusY = LAYOUT.stageHeight / 2;

  if (camera && camera.length > 0) {
    const sorted = [...camera].sort((a, b) => a.at_sec - b.at_sec);
    let prevZoom = 1;
    let prevX = LAYOUT.stageWidth / 2;
    let prevY = LAYOUT.stageHeight / 2;

    for (const kf of sorted) {
      const kfFrame = Math.round(kf.at_sec * fps);
      if (frame >= kfFrame) {
        const p = spring({
          frame: frame - kfFrame,
          fps,
          config: SPRINGS.camera,
        });
        zoom = prevZoom + (kf.zoom - prevZoom) * p;
        focusX = prevX + (kf.focus_x - prevX) * p;
        focusY = prevY + (kf.focus_y - prevY) * p;
        prevZoom = zoom;
        prevX = focusX;
        prevY = focusY;
      }
    }
  }

  const cx = LAYOUT.stageWidth / 2;
  const cy = LAYOUT.stageHeight / 2;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
    >
      <defs>
        <filter id={SHADOWS.svgFilterId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow
            dx="3"
            dy="10"
            stdDeviation="9"
            floodColor={COLORS.inkDark}
            floodOpacity="0.18"
          />
        </filter>
      </defs>

      <g transform={`translate(${offsetX}, ${offsetY}) scale(${baseScale})`}>
        <g
          transform={`translate(${cx}, ${cy}) scale(${zoom}) translate(${-focusX}, ${-focusY})`}
        >
          {children}
        </g>
      </g>
    </svg>
  );
};
