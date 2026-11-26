import React, { useId } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SPRINGS } from "../../../src/theme/theme";
import { clamp01, type PropRigProps, useActivePropState, useRigTransition } from "../types";

export interface RoccoRigProps extends PropRigProps {
  /** Optionale direkte Steuerung (überschreibt Zustands-Defaults) */
  sneakPhase?: number;
  lookDir?: number;
  scared?: number;
  beaniePopY?: number;
  beanieTiltDeg?: number;
}

/**
 * Rocco — der freundliche Waschbär-„Gauner“ für Betrugs-/Phishing-Warnungen.
 * Exakter 1:1-Papierschnitt-Port aus v1 (`drawPaperRaccoon` / `RoccoSvg.tsx`),
 * erweitert um Remotion spring()-Physik für Schleichen, Erschrecken, Mützen-Pop & Sprechen.
 */
export const RoccoRig: React.FC<RoccoRigProps> = ({
  state,
  initialState,
  triggerFrame = 0,
  flipX = false,
  scale = 1,
  isSpeaking = false,
  sneakPhase: sneakPhaseOverride,
  lookDir: lookDirOverride,
  scared: scaredOverride,
  beaniePopY: beaniePopOverride,
  beanieTiltDeg: beanieTiltOverride,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const shadowTailId = `rocco-tail-${uid}`;
  const shadowBodyId = `rocco-body-${uid}`;
  const shadowSmallId = `rocco-small-${uid}`;
  const shadowEarId = `rocco-ear-${uid}`;

  const activeState = useActivePropState(state, initialState, triggerFrame, "sneaking");

  const isScaredTarget = (state ?? initialState) === "scared" || (state ?? initialState) === "alert";
  const wasScaredInit = initialState === "scared" || initialState === "alert";
  const scaredTransition = useRigTransition(isScaredTarget, wasScaredInit, triggerFrame, SPRINGS.pop);

  const isWavingTarget = (state ?? initialState) === "waving";
  const wasWavingInit = initialState === "waving";
  const waveTransition = useRigTransition(isWavingTarget, wasWavingInit, triggerFrame, SPRINGS.pop);

  const speakingActive = isSpeaking || activeState === "speaking";
  const s = clamp01(scaredOverride ?? scaredTransition);

  // Sneak phase & shifty look direction
  const computedSneakPhase = sneakPhaseOverride ?? frame * 0.08;
  const computedLookDir =
    lookDirOverride ??
    (activeState === "sneaking"
      ? Math.sin(frame * 0.045) * 1.1
      : -0.6);

  // Beanie pop when startled
  const scaredElapsed = Math.max(0, frame - triggerFrame);
  const popSpring =
    isScaredTarget && frame >= triggerFrame
      ? spring({
          frame: scaredElapsed,
          fps,
          config: { damping: 9, stiffness: 220, mass: 0.7 },
        })
      : 0;
  const autoBeaniePopY =
    s > 0.02
      ? -Math.sin(Math.min(1, popSpring) * Math.PI) * 32 - s * 10
      : 0;
  const autoBeanieTilt = s > 0.02 ? Math.sin(frame * 0.35) * 6 * s + s * 12 : 0;

  const computedBeaniePopY = beaniePopOverride ?? autoBeaniePopY;
  const computedBeanieTilt = beanieTiltOverride ?? autoBeanieTilt;

  // Breathing & startle jump
  const idleBobY = Math.sin(frame * 0.075) * 2.5;
  const startleJumpY = s > 0.02 ? -Math.sin(Math.min(1, popSpring) * Math.PI) * 18 : 0;

  const tailWag = Math.sin(computedSneakPhase * 2.2) * (5 + s * 6);
  const pawLift = Math.sin(computedSneakPhase * 2.4) * 4;
  const waveAngle = waveTransition > 0.02 ? Math.sin(frame * 0.28) * 18 * waveTransition : 0;
  const pupilShiftX = computedLookDir * 4.5 * (1 - s * 0.6);

  const speakMouthOpen = speakingActive
    ? interpolate(Math.sin(frame * 0.42), [-1, 1], [1.5, 6.5])
    : 0;

  const sx = flipX ? -scale : scale;

  return (
    <g transform={`translate(0, ${idleBobY + startleJumpY}) scale(${sx}, ${scale})`}>
      <defs>
        <filter id={shadowTailId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor={COLORS.inkDark} floodOpacity="0.16" />
        </filter>
        <filter id={shadowBodyId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor={COLORS.inkDark} floodOpacity="0.18" />
        </filter>
        <filter id={shadowSmallId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={COLORS.inkDark} floodOpacity="0.18" />
        </filter>
        <filter id={shadowEarId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor={COLORS.inkDark} floodOpacity="0.14" />
        </filter>
      </defs>

      {/* 1. Bushy striped papercraft tail */}
      <g transform={`translate(52, 68) rotate(${tailWag})`}>
        <path
          d="M 0 12 C 42 16, 82 -12, 76 -64 C 72 -96, 44 -108, 30 -86 C 18 -66, 26 -34, -8 -12 Z"
          fill={COLORS.roccoFur}
          filter={`url(#${shadowTailId})`}
        />
        {[
          { sx: 28, sy: -14, rot: -22, w: 34, h: 12 },
          { sx: 48, sy: -40, rot: -12, w: 34, h: 12 },
          { sx: 52, sy: -68, rot: 4, w: 30, h: 11 },
        ].map((st, idx) => (
          <g key={idx} transform={`translate(${st.sx}, ${st.sy}) rotate(${st.rot})`}>
            <rect
              x={-st.w / 2}
              y={-st.h / 2}
              width={st.w}
              height={st.h}
              rx={6}
              fill={COLORS.roccoBeanie}
            />
          </g>
        ))}
      </g>

      {/* 2. Plump rounded papercraft body */}
      <ellipse
        cx={6}
        cy={56}
        rx={66}
        ry={62}
        fill={COLORS.roccoFur}
        filter={`url(#${shadowBodyId})`}
      />
      {/* Warm cream belly patch */}
      <ellipse cx={2} cy={62} rx={40} ry={42} fill={COLORS.roccoBelly} />

      {/* Bottom dark feet */}
      <ellipse cx={-26} cy={108} rx={20} ry={12} transform="rotate(-5.7, -26, 108)" fill={COLORS.roccoPaw} />
      <ellipse cx={34} cy={108} rx={20} ry={12} transform="rotate(5.7, 34, 108)" fill={COLORS.roccoPaw} />

      {/* Right paw (on tummy normally, thrown up when scared) */}
      <g transform={`translate(${46 + s * 18}, ${58 - s * 38}) rotate(${23 - s * 45})`}>
        <ellipse cx={0} cy={0} rx={16} ry={12} fill={COLORS.roccoPaw} />
      </g>

      {/* Left paw raised (sneaking, waving, or startled) */}
      <g
        transform={`translate(${-56 - s * 12}, ${36 + pawLift - s * 34 - waveTransition * 26}) rotate(${-20 - s * 25 + waveAngle})`}
      >
        <ellipse cx={0} cy={0} rx={19} ry={13} fill={COLORS.roccoPaw} filter={`url(#${shadowSmallId})`} />
      </g>

      {/* 3. Round raccoon head */}
      <g transform="translate(-4, -26)">
        {/* Ears behind head */}
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 52}, -48) rotate(${side * 16})`}>
            <ellipse
              cx={0}
              cy={0}
              rx={22}
              ry={26}
              fill={COLORS.roccoEarOuter}
              filter={`url(#${shadowEarId})`}
            />
            <ellipse cx={0} cy={2} rx={12} ry={15} fill={COLORS.roccoBelly} />
          </g>
        ))}

        {/* Main head shape */}
        <path
          d="M 0 -58 C 54 -58, 78 -22, 74 12 C 70 44, 38 56, 0 56 C -38 56, -70 44, -74 12 C -78 -22, -54 -58, 0 -58 Z"
          fill={COLORS.roccoFur}
          filter={`url(#${shadowBodyId})`}
        />

        {/* Soft cream cheek tufts */}
        <ellipse cx={-44} cy={24} rx={24} ry={17} transform="rotate(14.3, -44, 24)" fill={COLORS.roccoCheek} />
        <ellipse cx={44} cy={24} rx={24} ry={17} transform="rotate(-14.3, 44, 24)" fill={COLORS.roccoCheek} />

        {/* 4. Classic Bandit / Villain Eye Mask */}
        <path
          d="M -64 -12 C -56 -34, -22 -32, -8 -18 Q 0 -12, 8 -18 C 22 -32, 56 -34, 64 -12 C 68 10, 44 24, 22 18 Q 0 10, -22 18 C -44 24, -68 10, -64 -12 Z"
          fill={COLORS.inkDark}
          filter={`url(#${shadowSmallId})`}
        />

        {/* Eyes */}
        {[-28, 28].map((ex) => {
          const eyeScaleY = 1 + s * 0.25;
          const pupilR = 6.2 * (1 - s * 0.35);
          return (
            <g key={ex}>
              <ellipse cx={ex} cy={-4} rx={12.5} ry={11.5 * eyeScaleY} fill={COLORS.cloudPaper} />
              <circle cx={ex + pupilShiftX} cy={-3} r={pupilR} fill={COLORS.inkDark} />
              <circle
                cx={ex + pupilShiftX + 2.2 * (1 - s * 0.3)}
                cy={-5.5}
                r={2.2 * (1 - s * 0.3)}
                fill={COLORS.white}
              />
              {/* Sneaky upper eyelid fades away when scared */}
              {s < 0.95 && (
                <polygon
                  opacity={1 - s}
                  points={
                    ex < 0
                      ? `${ex - 15},-16 ${ex + 15},-8 ${ex + 15},-20 ${ex - 15},-20`
                      : `${ex - 15},-8 ${ex + 15},-16 ${ex + 15},-20 ${ex - 15},-20`
                  }
                  fill={COLORS.inkDark}
                />
              )}
            </g>
          );
        })}

        {/* 5. Pointed cream snout, button nose & mouth */}
        <ellipse cx={0} cy={26} rx={28} ry={22} fill={COLORS.paperCream} />

        {/* Dark rounded triangle nose */}
        <path
          d="M -11 14 Q 0 10, 11 14 Q 10 25, 0 27 Q -10 25, -11 14 Z"
          fill={COLORS.inkDark}
        />
        <ellipse cx={-3} cy={16} rx={4} ry={2} transform="rotate(-17, -3, 16)" fill="rgba(255,255,255,0.35)" />

        {/* Cheeky smirk vs. surprised O-mouth vs. speaking */}
        {s > 0.35 ? (
          <ellipse cx={0} cy={35} rx={6.5 * s} ry={8.5 * s} fill={COLORS.inkDark} />
        ) : speakingActive ? (
          <ellipse cx={0} cy={35} rx={8} ry={speakMouthOpen} fill={COLORS.inkDark} />
        ) : (
          <path
            d="M -10 35 Q 4 38, 15 30"
            fill="none"
            stroke={COLORS.inkDark}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        )}

        {/* 6. Tilted dark burglar beanie */}
        <g transform={`translate(4, ${-52 + computedBeaniePopY}) rotate(${8 + computedBeanieTilt})`}>
          <path
            d="M -42 4 A 42 42 0 0 1 42 4 Z"
            fill={COLORS.roccoBeanie}
            filter={`url(#${shadowSmallId})`}
          />
          <rect x={-46} y={-4} width={92} height={18} rx={9} fill={COLORS.roccoBeanieCuff} />
          <rect x={-40} y={2} width={80} height={5} rx={2.5} fill={COLORS.terracotta} />
        </g>
      </g>
    </g>
  );
};
