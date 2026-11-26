import React, { useId } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SPRINGS } from "../../../src/theme/theme";
import { clamp01, type PropRigProps, useActivePropState, useRigTransition } from "../types";

export interface KomiRigProps extends PropRigProps {
  /** Optionale direkte Steuerung (überschreibt Zustands-Defaults) */
  wingFlap?: number;
  headTiltDeg?: number;
  waveAmount?: number;
  beakOpen?: number;
}

/**
 * Komi — das Piep & Klick Rotkehlchen-Maskottchen.
 * Exakter 1:1-Papierschnitt-Port aus v1 (`drawPaperBird` / `KomiSvg.tsx`),
 * erweitert um Remotion spring()-Physik, sanftes Atmen, Blinzeln, Sprechen, Winken & Picken.
 */
export const KomiRig: React.FC<KomiRigProps> = ({
  state,
  initialState,
  triggerFrame = 0,
  flipX = false,
  scale = 1,
  isSpeaking = false,
  wingFlap: wingFlapOverride,
  headTiltDeg: headTiltOverride,
  waveAmount: waveOverride,
  beakOpen: beakOverride,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const filterId = `komi-shadow-${useId().replace(/:/g, "")}`;

  const activeState = useActivePropState(state, initialState, triggerFrame, "idle");
  const isWavingTarget = (state ?? initialState) === "waving";
  const wasWavingInit = initialState === "waving";
  const waveTransition = useRigTransition(isWavingTarget, wasWavingInit, triggerFrame, SPRINGS.pop);

  const isPeckingTarget = (state ?? initialState) === "pecking";
  const wasPeckingInit = initialState === "pecking";
  const peckTransition = useRigTransition(isPeckingTarget, wasPeckingInit, triggerFrame, SPRINGS.snap);

  const isAlertTarget = (state ?? initialState) === "alert" || (state ?? initialState) === "scared";
  const wasAlertInit = initialState === "alert" || initialState === "scared";
  const alertTransition = useRigTransition(isAlertTarget, wasAlertInit, triggerFrame, SPRINGS.pop);

  const isSuccessTarget = (state ?? initialState) === "success" || (state ?? initialState) === "active";
  const wasSuccessInit = initialState === "success" || initialState === "active";
  const successTransition = useRigTransition(isSuccessTarget, wasSuccessInit, triggerFrame, SPRINGS.pop);

  const speakingActive = isSpeaking || activeState === "speaking";

  // Gentle idle breathing & bobbing (60 FPS friendly)
  const breathePhase = frame * 0.085;
  const idleBobY = Math.sin(breathePhase) * 2.5;
  const breatheScaleY = 1 + Math.sin(breathePhase) * 0.018;

  // Natural eye blink every ~3.2s (192 frames)
  const blinkCycle = frame % 192;
  const isBlinking = blinkCycle >= 184 && blinkCycle <= 189 && alertTransition < 0.3;

  // Pecking cycle when in pecking state
  const peckElapsed = Math.max(0, frame - triggerFrame);
  const peckBounce =
    peckTransition > 0.01
      ? Math.sin(
          spring({
            frame: peckElapsed % 36,
            fps,
            config: SPRINGS.snap,
          }) * Math.PI
        ) * peckTransition
      : 0;

  // Happy hop on success/active
  const hopY =
    successTransition > 0.01
      ? -Math.abs(Math.sin((frame - triggerFrame) * 0.14)) * 10 * successTransition
      : 0;

  // Alert startle hop
  const alertHopY = alertTransition > 0.01 ? -Math.sin(alertTransition * Math.PI) * 14 : 0;

  // Compute wing, wave, head tilt, and beak values
  const computedWave = clamp01(waveOverride ?? waveTransition);

  const computedWingFlap =
    wingFlapOverride ??
    (computedWave > 0.05
      ? Math.sin(frame * 0.28) * 16 * computedWave
      : alertTransition > 0.1
        ? -18 * alertTransition + Math.sin(frame * 0.45) * 6 * alertTransition
        : successTransition > 0.1
          ? Math.sin(frame * 0.25) * 10 * successTransition
          : Math.sin(breathePhase * 0.9) * 3.5);

  const computedHeadTilt =
    headTiltOverride ??
    (peckBounce * 26 +
      (speakingActive ? Math.sin(frame * 0.24) * 5.5 : Math.sin(breathePhase * 0.5) * 2.5) -
      alertTransition * 8);

  const computedBeakOpen = clamp01(
    beakOverride ??
      (speakingActive
        ? Math.max(0, Math.sin(frame * 0.42) * 0.55 + Math.sin(frame * 0.73) * 0.35 + 0.25)
        : alertTransition > 0.3
          ? 0.45 * alertTransition
          : 0)
  );

  // Wing morph (identical to v1 drawPaperBird / KomiSvg.tsx)
  const wingTransform =
    computedWave > 0.01
      ? `translate(${-10 + computedWave * 6}, ${-6 - computedWave * 18}) rotate(${computedWave * (-18 + computedWingFlap)})`
      : `translate(-10, -6) rotate(${computedWingFlap})`;

  const wingCx = computedWave > 0.01 ? -6 * (1 - computedWave) + -4 * computedWave : -6;
  const wingCy = computedWave > 0.01 ? -4 * (1 - computedWave) + -30 * computedWave : -4;
  const wingRx = computedWave > 0.01 ? 34 * (1 - computedWave) + 16 * computedWave : 34;
  const wingRy = computedWave > 0.01 ? 18 * (1 - computedWave) + 34 * computedWave : 18;
  const wingTiltRad = computedWave > 0.01 ? -0.25 * (1 - computedWave) : -0.25;
  const wingTiltDeg = (wingTiltRad * 180) / Math.PI;

  const bodyPitchDeg = interpolate(peckBounce, [0, 1], [0, 14]);
  const sx = flipX ? -scale : scale;

  return (
    <g
      transform={`translate(0, ${idleBobY + hopY + alertHopY}) scale(${sx}, ${scale * breatheScaleY}) rotate(${bodyPitchDeg})`}
    >
      <defs>
        <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor={COLORS.inkDark} floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Legs */}
      <g stroke={COLORS.honeyOchre} strokeWidth={5} strokeLinecap="round">
        <line x1={-6} y1={40} x2={-6} y2={58} />
        <line x1={14} y1={40} x2={14} y2={58} />
      </g>

      {/* Tail */}
      <polygon points="-46,8 -92,-10 -84,20" fill={COLORS.terracottaDark} />

      {/* Body with papercraft drop shadow */}
      <ellipse cx={0} cy={0} rx={56} ry={44} fill={COLORS.terracotta} filter={`url(#${filterId})`} />

      {/* Warm cream belly */}
      <ellipse cx={10} cy={14} rx={34} ry={24} fill={COLORS.cardBg} />

      {/* Wing */}
      <g transform={wingTransform}>
        <ellipse
          cx={wingCx}
          cy={wingCy}
          rx={wingRx}
          ry={wingRy}
          transform={`rotate(${wingTiltDeg}, ${wingCx}, ${wingCy})`}
          fill={COLORS.terracottaDark}
        />
      </g>

      {/* Head */}
      <g transform={`translate(38, -28) rotate(${computedHeadTilt})`}>
        <circle cx={0} cy={0} r={28} fill={COLORS.terracotta} />

        {/* Beak (upper + lower when chirping/speaking) */}
        {computedBeakOpen > 0.02 ? (
          <>
            <polygon
              points={`22,-6 46,${2 - computedBeakOpen * 6} 22,3`}
              fill={COLORS.honeyOchre}
            />
            <polygon
              points={`22,2 44,${2 + computedBeakOpen * 7} 22,10`}
              fill={COLORS.beakLower}
            />
          </>
        ) : (
          <polygon points="22,-6 46,2 22,10" fill={COLORS.honeyOchre} />
        )}

        {/* Eye + glint (with natural blink & alert wide-eye) */}
        {isBlinking ? (
          <path
            d="M 3 -5 Q 8 -2 13 -5"
            fill="none"
            stroke={COLORS.inkDark}
            strokeWidth={3}
            strokeLinecap="round"
          />
        ) : (
          <>
            <circle cx={8} cy={-5} r={5 + alertTransition * 1.4} fill={COLORS.inkDark} />
            <circle cx={10} cy={-7} r={1.8 + alertTransition * 0.4} fill={COLORS.white} />
          </>
        )}
      </g>
    </g>
  );
};
