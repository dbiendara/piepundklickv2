import React from "react";
import { interpolate } from "remotion";
import { COLORS, SHADOWS, SPRINGS } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

/**
 * Geriggte Papierschnitt-Haustür (`closed` <-> `open`).
 * Beim Öffnen schwingt das Terrakotta-Türblatt perspektivisch auf und gibt warmes Honig-Licht frei.
 */
export const Door: React.FC<PropRigProps> = ({
  state = "closed",
  initialState = "closed",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const isOpenTarget = state === "open" || state === "unlocked" || state === "active" || state === "success";
  const wasOpenInit =
    initialState === "open" || initialState === "unlocked" || initialState === "active" || initialState === "success";

  const openProgress = useRigTransition(isOpenTarget, wasOpenInit, triggerFrame, SPRINGS.gentle);

  // Door swings inward/perspective along left hinge (x = -62)
  const doorScaleX = interpolate(openProgress, [0, 1], [1, 0.24]);
  const doorSkewY = interpolate(openProgress, [0, 1], [0, -10]);
  const glowOpacity = interpolate(openProgress, [0, 0.3, 1], [0, 0.45, 0.95]);

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Outer Door Frame */}
      <rect
        x={-76}
        y={-122}
        width={152}
        height={244}
        rx={18}
        fill={COLORS.cardBg}
        stroke={COLORS.cardBorder}
        strokeWidth={4}
        style={{ filter: SHADOWS.paperDrop(12, 18, 0.18) }}
      />

      {/* Interior doorway backdrop */}
      <rect x={-62} y={-108} width={124} height={218} rx={10} fill={COLORS.paperWarm} />

      {/* Warm honey light spilling out when open */}
      <g opacity={glowOpacity}>
        <rect x={-62} y={-108} width={124} height={218} rx={10} fill={COLORS.honeyLight} />
        <polygon
          points="-62,110 62,110 108,156 -32,156"
          fill={COLORS.honeyLight}
          opacity={0.35 * openProgress}
        />
        <circle cx={8} cy={-26} r={34} fill={COLORS.skyTop} opacity={0.45} />
      </g>

      {/* Swinging Terracotta Door Leaf (hinged at x = -62) */}
      <g transform={`translate(-62, 0) scale(${doorScaleX}, 1) skewY(${doorSkewY}) translate(62, 0)`}>
        <rect
          x={-62}
          y={-108}
          width={124}
          height={218}
          rx={10}
          fill={COLORS.terracotta}
          style={{ filter: SHADOWS.paperDrop(6, 10, 0.16) }}
        />
        {/* Decorative top & bottom panels */}
        <rect
          x={-44}
          y={-88}
          width={88}
          height={74}
          rx={8}
          fill={COLORS.terracottaDark}
          opacity={0.45}
        />
        <rect
          x={-44}
          y={12}
          width={88}
          height={76}
          rx={8}
          fill={COLORS.terracottaDark}
          opacity={0.45}
        />
        {/* Brass/Honey doorknob */}
        <circle cx={40} cy={4} r={9} fill={COLORS.honeyOchre} />
        <circle cx={38} cy={2} r={3} fill={COLORS.honeyLight} />
      </g>

      {/* Threshold step */}
      <rect x={-86} y={108} width={172} height={16} rx={6} fill={COLORS.branchWood} />
    </g>
  );
};
