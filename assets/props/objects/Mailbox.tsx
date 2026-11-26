import React from "react";
import { interpolate } from "remotion";
import { COLORS, SHADOWS, SPRINGS } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useRigTransition } from "../types";

/**
 * Geriggter Papierschnitt-Briefkasten (`closed` <-> `open`).
 * 1:1 Formensprache aus v1 `MailboxSvg.tsx`: Klappe schwingt auf und Fähnchen schnellt nach oben.
 */
export const Mailbox: React.FC<PropRigProps> = ({
  state = "closed",
  initialState = "closed",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const isOpenTarget = state === "open" || state === "active" || state === "success";
  const wasOpenInit = initialState === "open" || initialState === "active" || initialState === "success";

  const openProgress = useRigTransition(isOpenTarget, wasOpenInit, triggerFrame, SPRINGS.pop);

  const flagAngle = interpolate(openProgress, [0, 1], [0, -90]);
  const doorScaleY = interpolate(openProgress, [0, 1], [1, 0.25]);
  const doorDropY = interpolate(openProgress, [0, 1], [0, 56]);

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Wooden post */}
      <rect x={-12} y={40} width={24} height={115} rx={8} fill={COLORS.branchWood} />

      {/* Box body */}
      <path
        d="M -85 48 L -85 -16 A 54 54 0 0 1 -31 -70 L 58 -70 A 42 42 0 0 1 100 -28 L 100 48 Z"
        fill={COLORS.terracotta}
        style={{ filter: SHADOWS.paperDrop(12, 16, 0.19) }}
      />

      {/* Dark interior arch revealed when open */}
      <path
        d="M -85 48 L -85 -16 A 42 42 0 0 1 -1 -16 L -1 48 Z"
        fill={COLORS.inkDark}
        opacity={0.7}
      />

      {/* Peek-out envelope inside when open */}
      {openProgress > 0.2 && (
        <g transform={`translate(${interpolate(openProgress, [0.2, 1], [-45, -72])}, 16)`} opacity={openProgress}>
          <rect x={-24} y={-14} width={48} height={28} rx={4} fill={COLORS.cardBg} stroke={COLORS.cardBorder} strokeWidth={2} />
          <path d="M -22 -12 L 0 2 L 22 -12" fill="none" stroke={COLORS.terracotta} strokeWidth={2.5} />
        </g>
      )}

      {/* Front arch door (swings down around y = 48) */}
      <g transform={`translate(0, ${doorDropY}) translate(0, 48) scale(1, ${doorScaleY}) translate(0, -48)`}>
        <path
          d="M -85 48 L -85 -16 A 42 42 0 0 1 -1 -16 L -1 48 Z"
          fill={COLORS.terracottaDark}
        />
        <rect x={-64} y={-24} width={44} height={9} rx={4.5} fill={COLORS.cardBg} opacity={0.85} />
      </g>

      {/* Flag springing up */}
      <g transform={`translate(34, -18) rotate(${flagAngle})`}>
        <rect x={0} y={-6} width={54} height={10} rx={5} fill={COLORS.honeyOchre} />
        <rect x={36} y={-20} width={24} height={18} rx={4} fill={COLORS.honeyLight} />
      </g>
    </g>
  );
};
