import React from "react";
import { interpolate } from "remotion";
import { COLORS, SHADOWS, SPRINGS } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

/**
 * Geriggter Papierschnitt-Papierkorb (`closed` <-> `open`).
 * Der Deckel klappt mit spring()-Physik auf und ein kleiner Zettel fällt hinein.
 */
export const TrashBin: React.FC<PropRigProps> = ({
  state = "closed",
  initialState = "closed",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const isOpenTarget = state === "open" || state === "active";
  const wasOpenInit = initialState === "open" || initialState === "active";

  const openProgress = useRigTransition(isOpenTarget, wasOpenInit, triggerFrame, SPRINGS.snap);

  // Lid hinges up on the left side (-66, -68)
  const lidRotate = interpolate(openProgress, [0, 1], [0, -56]);
  // Paper ball drops into bin as it opens
  const paperY = interpolate(openProgress, [0, 0.55, 1], [-120, -68, -14]);
  const paperOpacity = interpolate(openProgress, [0, 0.2, 0.85, 1], [0, 1, 1, 0]);

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Falling crumpled paper note */}
      {openProgress > 0.02 && (
        <g transform={`translate(4, ${paperY}) rotate(${openProgress * 65})`} opacity={paperOpacity}>
          <circle cx={0} cy={0} r={18} fill={COLORS.stickyYellow} stroke={COLORS.cardBorder} strokeWidth={3} />
          <path d="M -8 -4 L 4 2 L -2 8" fill="none" stroke={COLORS.inkMuted} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}

      {/* Bin Body */}
      <path
        d="M -56 -56 L 56 -56 L 44 86 Q 42 96 32 96 L -32 96 Q -42 96 -44 86 Z"
        fill={COLORS.slateBlue}
        style={{ filter: SHADOWS.paperDrop(10, 16, 0.18) }}
      />
      {/* Vertical paper-cut ribs */}
      {[-24, 0, 24].map((rx) => (
        <rect
          key={rx}
          x={rx - 4.5}
          y={-34}
          width={9}
          height={108}
          rx={4.5}
          fill={COLORS.slateDark}
          opacity={0.48}
        />
      ))}

      {/* Hinged Lid */}
      <g transform={`translate(-66, -62) rotate(${lidRotate}) translate(66, 62)`}>
        <rect
          x={-66}
          y={-72}
          width={132}
          height={20}
          rx={10}
          fill={COLORS.slateDark}
          style={{ filter: SHADOWS.paperDrop(4, 8, 0.16) }}
        />
        {/* Handle */}
        <path
          d="M -20 -72 L -20 -86 Q -20 -94 -12 -94 L 12 -94 Q 20 -94 20 -86 L 20 -72"
          fill="none"
          stroke={COLORS.slateDark}
          strokeWidth={8}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};
