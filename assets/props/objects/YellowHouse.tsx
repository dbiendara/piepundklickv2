import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS, SPRINGS, STROKE } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

/**
 * Geriggtes Papierschnitt-Haus in warmem Honiggelb (`idle` <-> `active`).
 * Im aktiven Zustand leuchten die Fenster warm auf und kleine Papier-Wölkchen steigen aus dem Schornstein.
 */
export const YellowHouse: React.FC<PropRigProps> = ({
  state = "idle",
  initialState = "idle",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const isTargetActive =
    state === "active" || state === "open" || state === "success" || state === "unlocked";
  const wasInitActive =
    initialState === "active" ||
    initialState === "open" ||
    initialState === "success" ||
    initialState === "unlocked";

  const activeProgress = useRigTransition(
    isTargetActive,
    wasInitActive,
    triggerFrame,
    SPRINGS.gentle,
  );

  const glowOpacity = interpolate(activeProgress, [0, 1], [0.15, 0.98]);
  const puffCycle1 = (t * 0.55) % 1;
  const puffCycle2 = (t * 0.55 + 0.5) % 1;
  const houseBounce = interpolate(activeProgress, [0, 0.5, 1], [1, 1.03, 1]);

  return (
    <g transform={`${propTransform(scale, flipX)} scale(${houseBounce})`}>
      {/* Soft papercut meadow base */}
      <ellipse
        cx={0}
        cy={92}
        rx={118}
        ry={22}
        fill={COLORS.sageLight}
        style={{ filter: SHADOWS.paperDrop(6, 10, 0.14) }}
      />
      <ellipse cx={0} cy={95} rx={96} ry={13} fill={COLORS.sageGreen} opacity={0.45} />

      {/* Rising paper chimney smoke puffs when active */}
      <g opacity={activeProgress * 0.85}>
        <circle
          cx={56 + Math.sin(t * 2) * 5}
          cy={-96 - puffCycle1 * 38}
          r={8 + puffCycle1 * 7}
          fill={COLORS.cloudPaper}
          opacity={interpolate(puffCycle1, [0, 0.25, 1], [0, 0.9, 0])}
        />
        <circle
          cx={62 + Math.cos(t * 1.8) * 5}
          cy={-96 - puffCycle2 * 38}
          r={7 + puffCycle2 * 6}
          fill={COLORS.paperCream}
          opacity={interpolate(puffCycle2, [0, 0.25, 1], [0, 0.85, 0])}
        />
      </g>

      {/* Chimney */}
      <rect
        x={42}
        y={-96}
        width={26}
        height={48}
        rx={5}
        fill={COLORS.terracottaDark}
        style={{ filter: SHADOWS.paperDrop(6, 10, 0.14) }}
      />
      <rect x={38} y={-100} width={34} height={10} rx={4} fill={COLORS.terracotta} />

      {/* Main Honey-Yellow House Wall */}
      <rect
        x={-84}
        y={-22}
        width={168}
        height={114}
        rx={12}
        fill={COLORS.honeyOchre}
        stroke={COLORS.cardBorder}
        strokeWidth={STROKE.thin}
        style={{ filter: SHADOWS.paperDrop(12, 18, 0.2) }}
      />
      {/* Warm paper highlight layer on front wall */}
      <rect
        x={-76}
        y={-14}
        width={152}
        height={98}
        rx={8}
        fill={COLORS.honeyLight}
        opacity={0.72}
      />

      {/* Pitched Terracotta Roof */}
      <path
        d="M -104 -14 L 0 -102 L 104 -14 Q 108 -10 104 -4 L 94 -4 L 0 -84 L -94 -4 L -104 -4 Q -108 -10 -104 -14 Z"
        fill={COLORS.terracottaDark}
      />
      <polygon
        points="-102,-14 0,-100 102,-14"
        fill={COLORS.terracotta}
        stroke={COLORS.terracottaDark}
        strokeWidth={STROKE.normal}
        strokeLinejoin="round"
        style={{ filter: SHADOWS.paperDrop(10, 16, 0.2) }}
      />
      {/* Little attic round window */}
      <circle
        cx={0}
        cy={-48}
        r={13}
        fill={COLORS.cardBg}
        stroke={COLORS.terracottaDark}
        strokeWidth={3}
      />
      <circle cx={0} cy={-48} r={9} fill={COLORS.stickyYellow} opacity={glowOpacity} />

      {/* Front Door */}
      <path
        d="M -18 92 L -18 32 Q -18 14 0 14 Q 18 14 18 32 L 18 92 Z"
        fill={COLORS.branchWood}
        stroke={COLORS.inkDark}
        strokeWidth={2.5}
        style={{ filter: SHADOWS.paperDrop(4, 8, 0.14) }}
      />
      <circle cx={9} cy={56} r={3.5} fill={COLORS.honeyLight} />

      {/* Left Window */}
      <g transform="translate(-48, 28)">
        <rect
          x={-18}
          y={-18}
          width={36}
          height={36}
          rx={7}
          fill={COLORS.cardBg}
          stroke={COLORS.branchWood}
          strokeWidth={3}
        />
        <rect x={-13} y={-13} width={26} height={26} rx={4} fill={COLORS.slateLight} opacity={0.45} />
        <rect
          x={-13}
          y={-13}
          width={26}
          height={26}
          rx={4}
          fill={COLORS.stickyYellow}
          opacity={glowOpacity}
        />
        <line x1={0} y1={-13} x2={0} y2={13} stroke={COLORS.branchWood} strokeWidth={2.5} />
        <line x1={-13} y1={0} x2={13} y2={0} stroke={COLORS.branchWood} strokeWidth={2.5} />
      </g>

      {/* Right Window */}
      <g transform="translate(48, 28)">
        <rect
          x={-18}
          y={-18}
          width={36}
          height={36}
          rx={7}
          fill={COLORS.cardBg}
          stroke={COLORS.branchWood}
          strokeWidth={3}
        />
        <rect x={-13} y={-13} width={26} height={26} rx={4} fill={COLORS.slateLight} opacity={0.45} />
        <rect
          x={-13}
          y={-13}
          width={26}
          height={26}
          rx={4}
          fill={COLORS.stickyYellow}
          opacity={glowOpacity}
        />
        <line x1={0} y1={-13} x2={0} y2={13} stroke={COLORS.branchWood} strokeWidth={2.5} />
        <line x1={-13} y1={0} x2={13} y2={0} stroke={COLORS.branchWood} strokeWidth={2.5} />
      </g>

      {/* Warm foundation stone strip */}
      <rect x={-88} y={84} width={176} height={10} rx={5} fill={COLORS.cardBorder} />
    </g>
  );
};
