import React from "react";
import { interpolate } from "remotion";
import { COLORS, SHADOWS, SPRINGS, TYPOGRAPHY } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

/**
 * Geriggter Papierschnitt-Briefumschlag (`closed` <-> `open`).
 * Die Lasche klappt nach oben auf und ein Brief (optional mit `label`) gleitet heraus.
 */
export const Envelope: React.FC<PropRigProps> = ({
  state = "closed",
  initialState = "closed",
  triggerFrame = 0,
  label,
  flipX = false,
  scale = 1,
}) => {
  const isOpenTarget = state === "open" || state === "active" || state === "alert";
  const wasOpenInit = initialState === "open" || initialState === "active" || initialState === "alert";

  const openProgress = useRigTransition(isOpenTarget, wasOpenInit, triggerFrame, SPRINGS.gentle);

  const flapTipY = interpolate(openProgress, [0, 1], [12, -112]);
  const letterSlideY = interpolate(openProgress, [0.15, 1], [10, -56], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const letterOpacity = interpolate(openProgress, [0, 0.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stripeColor = state === "alert" ? COLORS.dangerRed : COLORS.terracotta;

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Back interior */}
      <rect
        x={-90}
        y={-58}
        width={180}
        height={116}
        rx={14}
        fill={COLORS.paperWarm}
        stroke={COLORS.cardBorder}
        strokeWidth={3.5}
        style={{ filter: SHADOWS.paperDrop(10, 16, 0.18) }}
      />

      {/* Open Flap behind letter when lifted */}
      {openProgress > 0.45 && (
        <path
          d={`M -86 -56 L 0 ${flapTipY} L 86 -56 Z`}
          fill={COLORS.cardBg}
          stroke={COLORS.cardBorder}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      )}

      {/* Sliding Letter */}
      <g transform={`translate(0, ${letterSlideY})`} opacity={letterOpacity}>
        <rect
          x={-72}
          y={-42}
          width={144}
          height={92}
          rx={10}
          fill={COLORS.stickyYellow}
          stroke={COLORS.cardBorder}
          strokeWidth={3}
        />
        {label ? (
          <text
            x={0}
            y={-8}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={COLORS.inkDark}
            fontFamily={TYPOGRAPHY.fontFamily}
            fontSize={18}
            fontWeight={TYPOGRAPHY.weights.bold}
          >
            {label}
          </text>
        ) : (
          <>
            <rect x={-50} y={-22} width={100} height={8} rx={4} fill={COLORS.cardBorder} />
            <rect x={-50} y={-6} width={76} height={8} rx={4} fill={COLORS.cardBorder} />
            <rect x={-50} y={10} width={88} height={8} rx={4} fill={COLORS.cardBorder} />
          </>
        )}
      </g>

      {/* Envelope front pocket */}
      <path
        d="M -90 -48 L 0 14 L 90 -48 L 90 44 Q 90 58 76 58 L -76 58 Q -90 58 -90 44 Z"
        fill={COLORS.cardBg}
        stroke={COLORS.cardBorder}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />

      {/* Closed Flap in front when down */}
      {openProgress <= 0.45 && (
        <path
          d={`M -84 -54 L 0 ${flapTipY} L 84 -54`}
          fill={COLORS.cardBg}
          stroke={stripeColor}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};
