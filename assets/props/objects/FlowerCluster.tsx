import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SHADOWS, SPRINGS } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

interface BlossomProps {
  cx: number;
  cy: number;
  petalColor: string;
  centerColor: string;
  bloomScale: number;
  rotateDeg: number;
  radius?: number;
}

const PaperBlossom: React.FC<BlossomProps> = ({
  cx,
  cy,
  petalColor,
  centerColor,
  bloomScale,
  rotateDeg,
  radius = 16,
}) => {
  const petalOffsets = [0, 60, 120, 180, 240, 300];
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotateDeg}) scale(${bloomScale})`}>
      {petalOffsets.map((deg) => (
        <ellipse
          key={deg}
          cx={0}
          cy={-radius * 0.78}
          rx={radius * 0.48}
          ry={radius * 0.72}
          fill={petalColor}
          transform={`rotate(${deg})`}
          style={{ filter: SHADOWS.paperDrop(3, 5, 0.14) }}
        />
      ))}
      <circle cx={0} cy={0} r={radius * 0.44} fill={centerColor} />
      <circle cx={-radius * 0.12} cy={-radius * 0.12} r={radius * 0.14} fill={COLORS.white} opacity={0.5} />
    </g>
  );
};

/**
 * Geriggte Papierschnitt-Blumengruppe (`closed` <-> `open`).
 * Beim Öffnen erblühen drei bunte Papierblüten auf sanft wiegenden Stängeln.
 */
export const FlowerCluster: React.FC<PropRigProps> = ({
  state = "open",
  initialState = "closed",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const isTargetOpen =
    state === "open" || state === "active" || state === "success" || state === "idle";
  const wasInitOpen =
    initialState === "open" || initialState === "active" || initialState === "success";

  const bloomProgress = useRigTransition(
    isTargetOpen,
    wasInitOpen,
    triggerFrame,
    SPRINGS.pop,
  );

  const sway = Math.sin(t * 2.1) * 3.5;
  const bloomScaleMain = interpolate(bloomProgress, [0, 1], [0.32, 1.05]);
  const bloomScaleSide = interpolate(bloomProgress, [0, 1], [0.25, 0.92]);

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Small papercut grass tuft base */}
      <ellipse
        cx={0}
        cy={56}
        rx={58}
        ry={13}
        fill={COLORS.sageLight}
        style={{ filter: SHADOWS.paperDrop(5, 8, 0.14) }}
      />

      {/* Left Stem & Blossom */}
      <g transform={`translate(-22, 54) rotate(${sway * 0.85 - 4}) translate(22, -54)`}>
        <path
          d="M -18 54 Q -32 18 -36 -10"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <ellipse
          cx={-36}
          cy={26}
          rx={14}
          ry={7}
          fill={COLORS.sageGreen}
          transform="rotate(-28 -36 26)"
        />
        <PaperBlossom
          cx={-36}
          cy={-14}
          petalColor={COLORS.slateLight}
          centerColor={COLORS.honeyLight}
          bloomScale={bloomScaleSide}
          rotateDeg={sway * 1.4}
          radius={15}
        />
      </g>

      {/* Right Stem & Blossom */}
      <g transform={`translate(22, 54) rotate(${sway * 0.9 + 5}) translate(-22, -54)`}>
        <path
          d="M 18 54 Q 32 22 38 -6"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <ellipse
          cx={36}
          cy={28}
          rx={14}
          ry={7}
          fill={COLORS.sageGreen}
          transform="rotate(26 36 28)"
        />
        <PaperBlossom
          cx={38}
          cy={-10}
          petalColor={COLORS.honeyOchre}
          centerColor={COLORS.cardBg}
          bloomScale={bloomScaleSide}
          rotateDeg={-sway * 1.2}
          radius={14}
        />
      </g>

      {/* Center Tall Stem & Hero Terracotta Blossom */}
      <g transform={`translate(0, 56) rotate(${sway * 0.65}) translate(0, -56)`}>
        <path
          d="M 0 56 Q -4 14 0 -30"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <ellipse
          cx={14}
          cy={20}
          rx={16}
          ry={8}
          fill={COLORS.sageLight}
          transform="rotate(-22 14 20)"
        />
        <ellipse
          cx={-14}
          cy={32}
          rx={15}
          ry={7.5}
          fill={COLORS.sageGreen}
          transform="rotate(24 -14 32)"
        />
        <PaperBlossom
          cx={0}
          cy={-34}
          petalColor={COLORS.terracotta}
          centerColor={COLORS.honeyLight}
          bloomScale={bloomScaleMain}
          rotateDeg={sway * 1.1}
          radius={19}
        />
      </g>
    </g>
  );
};
