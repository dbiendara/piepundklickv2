import React from "react";
import { interpolate } from "remotion";
import { COLORS, SHADOWS, SPRINGS, TYPOGRAPHY } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

/**
 * Geriggter Papierschnitt-Laptop (`closed` <-> `open`, unterstützt `label` auf dem Bildschirm).
 * Der Deckel klappt federnd auf und der Bildschirm leuchtet warm auf.
 */
export const Laptop: React.FC<PropRigProps> = ({
  state = "open",
  initialState = "open",
  triggerFrame = 0,
  label,
  flipX = false,
  scale = 1,
}) => {
  const isOpenTarget = state === "open" || state === "active" || state === "success" || state === "alert";
  const wasOpenInit =
    initialState === "open" || initialState === "active" || initialState === "success" || initialState === "alert";

  const openProgress = useRigTransition(isOpenTarget, wasOpenInit, triggerFrame, SPRINGS.snap);

  // Screen hinges from y = 44 (keyboard hinge)
  const lidScaleY = interpolate(openProgress, [0, 1], [0.06, 1]);
  const screenGlow = interpolate(openProgress, [0.35, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const accentColor =
    state === "alert"
      ? COLORS.dangerRed
      : state === "success"
        ? COLORS.sageGreen
        : COLORS.terracotta;

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Hinged Lid / Screen */}
      <g transform={`translate(0, 44) scale(1, ${lidScaleY}) translate(0, -44)`}>
        <rect
          x={-114}
          y={-94}
          width={228}
          height={142}
          rx={16}
          fill={COLORS.slateBlue}
          style={{ filter: SHADOWS.paperDrop(10, 16, 0.18) }}
        />
        {/* Bezel inner highlight */}
        <rect
          x={-106}
          y={-86}
          width={212}
          height={126}
          rx={12}
          fill={COLORS.slateDark}
          opacity={0.45}
        />
        {/* Screen */}
        <rect x={-98} y={-78} width={196} height={110} rx={8} fill={COLORS.cardBg} opacity={0.25 + screenGlow * 0.75} />

        {/* Screen UI content */}
        <g opacity={screenGlow}>
          {/* Top window bar */}
          <rect x={-98} y={-78} width={196} height={20} rx={8} fill={COLORS.paperWarm} />
          <circle cx={-84} cy={-68} r={3.5} fill={COLORS.terracotta} />
          <circle cx={-72} cy={-68} r={3.5} fill={COLORS.honeyOchre} />
          <circle cx={-60} cy={-68} r={3.5} fill={COLORS.sageGreen} />

          {label ? (
            <text
              x={0}
              y={-18}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={COLORS.inkDark}
              fontFamily={TYPOGRAPHY.fontFamily}
              fontSize={22}
              fontWeight={TYPOGRAPHY.weights.bold}
            >
              {label}
            </text>
          ) : (
            <>
              <rect x={-78} y={-44} width={96} height={12} rx={6} fill={COLORS.cardBorder} />
              <rect x={-78} y={-22} width={140} height={10} rx={5} fill={COLORS.paperWarm} />
              <rect x={-78} y={-4} width={112} height={10} rx={5} fill={COLORS.paperWarm} />
              <rect x={-78} y={14} width={54} height={14} rx={7} fill={accentColor} />
            </>
          )}
        </g>

        {/* Camera dot */}
        <circle cx={0} cy={-86} r={3} fill={COLORS.slateLight} />
      </g>

      {/* Laptop Base / Keyboard deck */}
      <path
        d="M -134 44 L 134 44 L 146 64 Q 148 70 140 70 L -140 70 Q -148 70 -146 64 Z"
        fill={COLORS.slateDark}
        style={{ filter: SHADOWS.paperDrop(8, 14, 0.18) }}
      />
      <rect x={-124} y={44} width={248} height={8} rx={4} fill={COLORS.slateLight} opacity={0.45} />
      {/* Thumb notch */}
      <rect x={-26} y={48} width={52} height={5} rx={2.5} fill={COLORS.cardBg} opacity={0.4} />
    </g>
  );
};
