import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KomiRig } from "../../../assets/props/mascots/KomiRig";
import { RoccoRig } from "../../../assets/props/mascots/RoccoRig";
import type { PropState } from "../../schema/manifest";
import { SPRINGS } from "../../theme/theme";

export interface MascotControllerProps {
  mascot: "komi" | "rocco";
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  state?: PropState;
  initialState?: PropState;
  triggerFrame?: number;
  enterFrame?: number;
  exitFrame?: number;
  isSpeaking?: boolean;
}

/**
 * Zentraler Maskottchen-Controller für Komi & Rocco.
 * Steuert weiche spring()-Ein-/Ausblendungen, sanftes Schweben/Atmen,
 * Sprech-Reaktionen und delegiert das Rendering an KomiRig / RoccoRig.
 */
export const MascotController: React.FC<MascotControllerProps> = ({
  mascot,
  x,
  y,
  scale = 1,
  flipX = false,
  state,
  initialState,
  triggerFrame,
  enterFrame = 0,
  exitFrame,
  isSpeaking = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) {
    return null;
  }

  const enterProgress = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: SPRINGS.pop,
  });

  const exitProgress =
    exitFrame !== undefined && frame >= exitFrame
      ? spring({
          frame: frame - exitFrame,
          fps,
          config: SPRINGS.gentle,
        })
      : 0;

  if (exitProgress >= 0.99) {
    return null;
  }

  const visibility = Math.max(0, Math.min(1, enterProgress * (1 - exitProgress)));
  const enterOffsetY = interpolate(enterProgress, [0, 1], [34, 0]);
  const exitOffsetY = interpolate(exitProgress, [0, 1], [0, 38]);
  const dynamicScale = scale * interpolate(visibility, [0, 1], [0.78, 1]);

  const effectiveTrigger = triggerFrame ?? enterFrame;

  return (
    <g
      transform={`translate(${x}, ${y + enterOffsetY + exitOffsetY})`}
      opacity={visibility}
    >
      {mascot === "komi" ? (
        <KomiRig
          state={state}
          initialState={initialState}
          triggerFrame={effectiveTrigger}
          scale={dynamicScale}
          flipX={flipX}
          isSpeaking={isSpeaking}
        />
      ) : (
        <RoccoRig
          state={state}
          initialState={initialState}
          triggerFrame={effectiveTrigger}
          scale={dynamicScale}
          flipX={flipX}
          isSpeaking={isSpeaking}
        />
      )}
    </g>
  );
};
