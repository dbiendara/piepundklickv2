import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, SHADOWS, SPRINGS } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useActivePropState, useRigTransition } from "../types";

/**
 * Schutzschild (`idle` | `active` | `success` | `alert`).
 * Pulsiert & leuchtet sanft bei `active`/`success`.
 */
export const Shield: React.FC<PropRigProps> = ({
  state = "idle",
  initialState = "idle",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const activeState = useActivePropState(state, initialState, triggerFrame, "idle");
  const isGlowingTarget = state === "active" || state === "success" || state === "alert";
  const wasGlowingInit = initialState === "active" || initialState === "success" || initialState === "alert";
  const glowProgress = useRigTransition(isGlowingTarget, wasGlowingInit, triggerFrame, SPRINGS.pop);

  const pulse = 1 + Math.sin(frame * 0.14) * 0.04 * glowProgress;
  const fillColor = activeState === "alert" ? COLORS.dangerRed : COLORS.sageGreen;
  const ringColor = activeState === "alert" ? COLORS.terracotta : COLORS.sageLight;

  return (
    <g transform={`${propTransform(scale * pulse, flipX)}`}>
      {/* Pulsing aura */}
      {glowProgress > 0.04 && (
        <path
          d="M 0 -92 L 74 -62 L 66 20 Q 52 78 0 100 Q -52 78 -66 20 L -74 -62 Z"
          fill={ringColor}
          opacity={glowProgress * (0.28 + Math.sin(frame * 0.14) * 0.1)}
          transform="scale(1.14)"
        />
      )}

      {/* Main Shield */}
      <path
        d="M 0 -86 L 68 -58 L 60 18 Q 48 72 0 92 Q -48 72 -60 18 L -68 -58 Z"
        fill={fillColor}
        style={{ filter: SHADOWS.paperDrop(10, 16, 0.19) }}
      />
      {/* Inner trim */}
      <path
        d="M 0 -72 L 54 -48 L 48 14 Q 38 58 0 76 Q -38 58 -48 14 L -54 -48 Z"
        fill="none"
        stroke={COLORS.cardBg}
        strokeWidth={4}
        opacity={0.35}
      />

      {/* Checkmark or Alert Exclamation */}
      {activeState === "alert" ? (
        <>
          <rect x={-5} y={-34} width={10} height={36} rx={5} fill={COLORS.cardBg} />
          <circle cx={0} cy={22} r={6.5} fill={COLORS.cardBg} />
        </>
      ) : (
        <path
          d="M -24 2 L -6 20 L 28 -18"
          fill="none"
          stroke={COLORS.cardBg}
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};

/**
 * Goldener Schlüssel (`idle` | `active` | `unlocked`).
 * Dreht sich sanft & funkelt bei Aktivierung.
 */
export const GoldenKey: React.FC<PropRigProps> = ({
  state = "idle",
  initialState = "idle",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const isTurnedTarget = state === "active" || state === "unlocked" || state === "open" || state === "success";
  const wasTurnedInit =
    initialState === "active" || initialState === "unlocked" || initialState === "open" || initialState === "success";
  const turnProgress = useRigTransition(isTurnedTarget, wasTurnedInit, triggerFrame, SPRINGS.snap);

  const rotateDeg = interpolate(turnProgress, [0, 1], [0, -32]);
  const glintOpacity = turnProgress * (0.45 + 0.55 * Math.abs(Math.sin(frame * 0.18)));

  return (
    <g transform={`${propTransform(scale, flipX)} rotate(${rotateDeg})`}>
      <g style={{ filter: SHADOWS.paperDrop(8, 14, 0.18) }}>
        {/* Key bow (ring) */}
        <circle cx={-52} cy={0} r={34} fill={COLORS.honeyOchre} />
        <circle cx={-52} cy={0} r={14} fill={COLORS.paperCream} />
        {/* Shaft */}
        <rect x={-22} y={-10} width={108} height={20} rx={10} fill={COLORS.honeyOchre} />
        {/* Key teeth */}
        <rect x={44} y={6} width={14} height={24} rx={5} fill={COLORS.honeyOchre} />
        <rect x={68} y={6} width={14} height={18} rx={5} fill={COLORS.honeyOchre} />
        {/* Warm highlight */}
        <rect x={-16} y={-5} width={92} height={6} rx={3} fill={COLORS.honeyLight} opacity={0.65} />
      </g>

      {/* Sparkle glint */}
      {glintOpacity > 0.05 && (
        <g transform="translate(-74, -28)" opacity={glintOpacity}>
          <path
            d="M 0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z"
            fill={COLORS.skyTop}
          />
        </g>
      )}
    </g>
  );
};

/**
 * Bank-Tresor (`locked`/`closed` <-> `unlocked`/`open`).
 * Das Drehrad rotiert und die Tresortür öffnet sich zu einem warmen Gold-Innenraum.
 */
export const BankVault: React.FC<PropRigProps> = ({
  state = "locked",
  initialState = "locked",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const isOpenTarget = state === "open" || state === "unlocked" || state === "active";
  const wasOpenInit = initialState === "open" || initialState === "unlocked" || initialState === "active";
  const progress = useRigTransition(isOpenTarget, wasOpenInit, triggerFrame, SPRINGS.gentle);

  const wheelSpin = interpolate(progress, [0, 0.65, 1], [0, 180, 210]);
  const doorScaleX = interpolate(progress, [0.35, 1], [1, 0.22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Outer Vault Shell */}
      <rect
        x={-94}
        y={-88}
        width={188}
        height={176}
        rx={22}
        fill={COLORS.slateDark}
        style={{ filter: SHADOWS.paperDrop(12, 18, 0.2) }}
      />
      {/* Vault interior revealed when opened */}
      <rect x={-76} y={-70} width={152} height={140} rx={14} fill={COLORS.honeyLight} opacity={0.9} />
      {/* Gold bars inside */}
      <rect x={-46} y={24} width={92} height={24} rx={6} fill={COLORS.honeyOchre} />
      <rect x={-32} y={2} width={64} height={22} rx={6} fill={COLORS.honeyOchre} />

      {/* Swinging Heavy Door (hinged on left x = -76) */}
      <g transform={`translate(-76, 0) scale(${doorScaleX}, 1) translate(76, 0)`}>
        <rect x={-76} y={-70} width={152} height={140} rx={14} fill={COLORS.slateBlue} />
        <rect
          x={-66}
          y={-60}
          width={132}
          height={120}
          rx={10}
          fill="none"
          stroke={COLORS.slateLight}
          strokeWidth={3.5}
          opacity={0.5}
        />
        {/* Hinges */}
        <rect x={-82} y={-46} width={14} height={26} rx={5} fill={COLORS.inkMuted} />
        <rect x={-82} y={20} width={14} height={26} rx={5} fill={COLORS.inkMuted} />

        {/* Spinning Lock Wheel */}
        <g transform={`translate(8, 0) rotate(${wheelSpin})`}>
          <circle r={34} fill="none" stroke={COLORS.honeyOchre} strokeWidth={9} />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1={0}
              y1={0}
              x2={0}
              y2={-30}
              stroke={COLORS.honeyOchre}
              strokeWidth={6}
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle r={11} fill={COLORS.honeyLight} />
        </g>
      </g>
    </g>
  );
};

/**
 * Lupe (`idle` | `active` | `alert`).
 * Führt bei `active` eine sanfte Suchbewegung (Scan-Sweep) aus.
 */
export const Magnifier: React.FC<PropRigProps> = ({
  state = "idle",
  initialState = "idle",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const isScanningTarget = state === "active" || state === "alert";
  const wasScanningInit = initialState === "active" || initialState === "alert";
  const scanProgress = useRigTransition(isScanningTarget, wasScanningInit, triggerFrame, SPRINGS.gentle);

  const sweepX = Math.sin(frame * 0.08) * 14 * scanProgress;
  const sweepY = Math.cos(frame * 0.08) * 8 * scanProgress;
  const sweepRot = Math.sin(frame * 0.08) * 8 * scanProgress;

  return (
    <g transform={`translate(${sweepX}, ${sweepY}) ${propTransform(scale, flipX)} rotate(${sweepRot})`}>
      <g style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}>
        {/* Handle */}
        <line
          x1={34}
          y1={34}
          x2={86}
          y2={86}
          stroke={COLORS.branchWood}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <line
          x1={34}
          y1={34}
          x2={52}
          y2={52}
          stroke={COLORS.honeyOchre}
          strokeWidth={18}
          strokeLinecap="round"
        />
        {/* Glass Lens */}
        <circle cx={-8} cy={-8} r={54} fill={COLORS.skyTop} opacity={0.78} />
        <circle cx={-8} cy={-8} r={54} fill="none" stroke={COLORS.slateBlue} strokeWidth={13} />
        {/* Lens reflection arc */}
        <path
          d="M -38 -24 A 34 34 0 0 1 -10 -42"
          fill="none"
          stroke={COLORS.white}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.85}
        />
      </g>
    </g>
  );
};

/**
 * Fingerabdruck-Sensor (`idle` | `active` | `success`) — v1-Kompatibilität für Passkey-Szenen.
 */
export const Fingerprint: React.FC<PropRigProps> = ({
  state = "idle",
  initialState = "idle",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const isActiveTarget = state === "active" || state === "success";
  const wasActiveInit = initialState === "active" || initialState === "success";
  const activeProg = useRigTransition(isActiveTarget, wasActiveInit, triggerFrame, SPRINGS.pop);
  const pulse = 1 + Math.sin(frame * 0.15) * 0.04 * activeProg;
  const strokeCol = state === "success" ? COLORS.sageGreen : COLORS.terracotta;

  return (
    <g transform={propTransform(scale * pulse, flipX)}>
      <circle
        r={58}
        fill={COLORS.cardBg}
        stroke={COLORS.cardBorder}
        strokeWidth={3.5}
        style={{ filter: SHADOWS.paperDrop(8, 14, 0.16) }}
      />
      {[14, 24, 34, 44].map((r, i) => (
        <path
          key={r}
          d={`M ${-r * 0.72} ${r * 0.45} A ${r} ${r} 0 1 1 ${r * 0.78} ${r * 0.35}`}
          fill="none"
          stroke={strokeCol}
          strokeWidth={4.5}
          strokeLinecap="round"
          opacity={0.55 + activeProg * 0.45 - i * 0.06}
        />
      ))}
    </g>
  );
};
