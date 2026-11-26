import React from "react";
import { interpolate } from "remotion";
import { COLORS, SHADOWS, SPRINGS, STROKE } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

/**
 * Geriggtes Papierschnitt-Vorhängeschloss (`locked` <-> `unlocked`).
 * Bei `unlocked` springt der Bügel nach oben und dreht sich auf, das Schlüsselloch leuchtet warm auf.
 */
export const Padlock: React.FC<PropRigProps> = ({
  state = "locked",
  initialState = "locked",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const isUnlockedTarget = state === "unlocked" || state === "open" || state === "success";
  const wasUnlockedInit = initialState === "unlocked" || initialState === "open" || initialState === "success";

  const openProgress = useRigTransition(
    isUnlockedTarget,
    wasUnlockedInit,
    triggerFrame,
    SPRINGS.snap
  );

  const shackleLiftY = interpolate(openProgress, [0, 1], [0, -24]);
  const shackleRotate = interpolate(openProgress, [0, 1], [0, -24]);
  const bodyColor = openProgress > 0.5 ? COLORS.sageGreen : COLORS.honeyOchre;
  const bodyBandColor = openProgress > 0.5 ? COLORS.sageLight : COLORS.honeyLight;

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Shackle */}
      <g
        transform={`translate(-32, -26) translate(0, ${shackleLiftY}) rotate(${shackleRotate}) translate(32, 26)`}
      >
        <path
          d="M -32 -16 L -32 -46 A 32 32 0 0 1 32 -46 L 32 -16"
          fill="none"
          stroke={COLORS.slateBlue}
          strokeWidth={14}
          strokeLinecap="round"
          style={{ filter: SHADOWS.paperDrop(6, 10, 0.16) }}
        />
        <path
          d="M -32 -16 L -32 -46 A 32 32 0 0 1 32 -46 L 32 -16"
          fill="none"
          stroke={COLORS.slateLight}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.45}
        />
      </g>

      {/* Lock Body */}
      <rect
        x={-54}
        y={-22}
        width={108}
        height={92}
        rx={STROKE.radiusProp}
        fill={bodyColor}
        style={{ filter: SHADOWS.paperDrop(10, 16, 0.18) }}
      />
      {/* Highlight strip */}
      <rect
        x={-44}
        y={-12}
        width={88}
        height={18}
        rx={9}
        fill={bodyBandColor}
        opacity={0.55}
      />

      {/* Keyhole glow when unlocked */}
      {openProgress > 0.05 && (
        <circle
          cx={0}
          cy={22}
          r={interpolate(openProgress, [0, 1], [10, 26])}
          fill={COLORS.honeyLight}
          opacity={openProgress * 0.45}
        />
      )}

      {/* Keyhole */}
      <circle cx={0} cy={18} r={11} fill={COLORS.inkDark} />
      <path d="M -5 24 L 5 24 L 8 46 L -8 46 Z" fill={COLORS.inkDark} />
      <circle cx={-3} cy={15} r={2.4} fill={COLORS.cardBg} opacity={0.4} />
    </g>
  );
};
