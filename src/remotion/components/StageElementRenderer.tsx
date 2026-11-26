import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PropRenderer } from "../../../assets/props/registry";
import type { PropState, StageElement } from "../../schema/manifest";
import { SPRINGS } from "../../theme/theme";
import { MascotController } from "../mascots/MascotController";

interface StageElementRendererProps {
  elements?: StageElement[];
  isSpeaking?: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const isKomiProp = (prop: string) => {
  const p = prop.toLowerCase();
  return p === "bird" || p === "komi";
};

const isRoccoProp = (prop: string) => {
  const p = prop.toLowerCase();
  return p === "raccoon" || p === "rocco";
};

/**
 * Rendert deklarative `elements[]` auf der normierten 1000×580-Bühne:
 * - Sortierung nach `z_index`
 * - Spring-Einblendung, Positions- & Rotations-Interpolation, Exit-Ausblendung
 * - Kontinuierliche Grundbewegung (`pop | sway | spin | float | breathe | none`)
 * - Zustandsübergänge (`initial_state -> state` ab `action_at`) an `PropRenderer` / `MascotController`
 */
export const StageElementRenderer: React.FC<StageElementRendererProps> = ({
  elements,
  isSpeaking = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!elements || elements.length === 0) {
    return null;
  }

  const t = frame / fps;

  // Stabile Sortierung nach z_index
  const sorted = elements
    .map((el, originalIndex) => ({ el, originalIndex }))
    .sort((a, b) => (a.el.z_index ?? 10) - (b.el.z_index ?? 10) || a.originalIndex - b.originalIndex);

  return (
    <g>
      {sorted.map(({ el, originalIndex }) => {
        const startAt = el.at ?? 0;
        const startFrame = Math.round(startAt * fps);
        if (frame < startFrame) {
          return null;
        }

        const exitFrame =
          typeof el.exit_at === "number" ? Math.round(el.exit_at * fps) : undefined;
        const exitDurFrames = Math.round(0.4 * fps);
        if (exitFrame !== undefined && frame > exitFrame + exitDurFrames) {
          return null;
        }

        const localFrame = frame - startFrame;
        const durSec = Math.max(0.12, el.dur ?? 0.8);
        const rawP = clamp01((t - startAt) / durSec);
        const easeP = 1 - Math.pow(1 - rawP, 3);

        const enterSpring = spring({
          frame: localFrame,
          fps,
          config: el.motion === "pop" ? SPRINGS.pop : SPRINGS.gentle,
        });

        // Position
        const [fx, fy] = el.from;
        const [tx, ty] = el.to ?? el.from;
        const floatY = el.motion === "float" ? Math.sin(t * 1.9 + originalIndex) * 6 : 0;
        const x = fx + (tx - fx) * easeP;
        const y = fy + (ty - fy) * easeP + floatY;

        // Rotation
        const rotStart = el.rotate_from ?? 0;
        const rotEnd = el.rotate_to ?? rotStart;
        const swayRot = el.motion === "sway" ? Math.sin(t * 2.1 + originalIndex) * 5.5 : 0;
        const spinRot = el.motion === "spin" ? (t - startAt) * 52 : 0;
        const rot = rotStart + (rotEnd - rotStart) * easeP + swayRot + spinRot;

        // Skalierung
        const popFactor = el.motion === "pop" ? 0.35 + 0.65 * clamp01(enterSpring) : 1;
        const breatheFactor =
          el.motion === "breathe" ? 1 + Math.sin(t * 2.4 + originalIndex) * 0.04 : 1;

        // Exit-Animation
        const exitAlpha =
          exitFrame !== undefined && frame >= exitFrame
            ? interpolate(frame, [exitFrame, exitFrame + exitDurFrames], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;
        const exitScale =
          exitFrame !== undefined && frame >= exitFrame
            ? interpolate(frame, [exitFrame, exitFrame + exitDurFrames], [1, 0.82], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;

        const enterAlpha = clamp01(localFrame / Math.max(6, Math.round(0.22 * fps)));
        const alpha = enterAlpha * exitAlpha;
        const finalScale = (el.scale ?? 1) * popFactor * breatheFactor * exitScale;

        const triggerFrame = Math.round((el.action_at ?? startAt) * fps);

        // Maskottchen über MascotController rendern
        if (isKomiProp(el.prop) || isRoccoProp(el.prop)) {
          const mascot = isKomiProp(el.prop) ? "komi" : "rocco";
          const activeState: PropState | undefined =
            frame >= triggerFrame
              ? (el.state ?? el.initial_state)
              : (el.initial_state ?? el.state);

          return (
            <g key={`el-${originalIndex}-${el.prop}`} opacity={alpha}>
              <g transform={`translate(${x}, ${y}) rotate(${rot}) translate(${-x}, ${-y})`}>
                <MascotController
                  mascot={mascot}
                  x={x}
                  y={y}
                  scale={finalScale}
                  flipX={el.flip_x}
                  state={activeState}
                  enterFrame={startFrame}
                  exitFrame={exitFrame}
                  isSpeaking={isSpeaking}
                />
              </g>
            </g>
          );
        }

        // Standard- oder On-Demand-Prop über PropRenderer
        return (
          <g
            key={`el-${originalIndex}-${el.prop}`}
            transform={`translate(${x}, ${y}) rotate(${rot})`}
            opacity={alpha}
          >
            <PropRenderer
              prop={el.prop}
              initialState={el.initial_state}
              state={el.state}
              triggerFrame={triggerFrame}
              label={el.label}
              flipX={el.flip_x}
              scale={finalScale}
              isSpeaking={isSpeaking}
            />
          </g>
        );
      })}
    </g>
  );
};
