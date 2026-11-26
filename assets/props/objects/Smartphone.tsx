import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, SHADOWS, SPRINGS, TYPOGRAPHY } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useActivePropState, useRigTransition } from "../types";

/**
 * Geriggtes Papierschnitt-Smartphone (`idle` | `active` | `alert` | `success`).
 * 1:1 Proportionen & Farbwerte aus v1 `SmartphoneSvg.tsx`, erweitert um Bildschirm-Zustände & Badges.
 */
export const Smartphone: React.FC<PropRigProps> = ({
  state = "idle",
  initialState = "idle",
  triggerFrame = 0,
  label,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const activeState = useActivePropState(state, initialState, triggerFrame, "idle");

  const isActivated = state === "active" || state === "alert" || state === "success";
  const wasActivated = initialState === "active" || initialState === "alert" || initialState === "success";
  const stateProgress = useRigTransition(isActivated, wasActivated, triggerFrame, SPRINGS.pop);

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.12);
  const badgeScale = interpolate(stateProgress, [0, 1], [0.2, 1]);

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Subtle aura glow when active/alert/success */}
      {stateProgress > 0.05 && (
        <rect
          x={-105}
          y={-175}
          width={210}
          height={350}
          rx={42}
          fill={
            activeState === "alert"
              ? COLORS.dangerRed
              : activeState === "success"
                ? COLORS.sageGreen
                : COLORS.honeyLight
          }
          opacity={stateProgress * (0.14 + pulse * 0.08)}
        />
      )}

      {/* Body */}
      <rect
        x={-95}
        y={-165}
        width={190}
        height={330}
        rx={34}
        fill={COLORS.slateBlue}
        style={{ filter: SHADOWS.paperDrop(12, 16, 0.19) }}
      />
      <rect x={-87} y={-157} width={174} height={314} rx={28} fill="rgba(122, 156, 198, 0.28)" />
      {/* Screen */}
      <rect x={-76} y={-130} width={152} height={248} rx={18} fill={COLORS.cardBg} />
      {/* Speaker & Home button */}
      <rect x={-24} y={-148} width={48} height={7} rx={3.5} fill={COLORS.slateDark} />
      <circle cx={0} cy={138} r={11} fill={COLORS.slateDark} opacity={0.55} />

      {/* Screen UI */}
      {label ? (
        <>
          <rect x={-56} y={-96} width={112} height={24} rx={8} fill={COLORS.sageLight} opacity={0.45} />
          <text
            x={0}
            y={-8}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={COLORS.inkDark}
            fontFamily={TYPOGRAPHY.fontFamily}
            fontSize={22}
            fontWeight={TYPOGRAPHY.weights.bold}
          >
            {label}
          </text>
          <rect x={-34} y={56} width={68} height={28} rx={14} fill={COLORS.terracotta} />
        </>
      ) : (
        <>
          <rect x={-52} y={-96} width={104} height={24} rx={8} fill={COLORS.sageLight} opacity={0.5} />
          <rect x={-52} y={-56} width={46} height={46} rx={12} fill={COLORS.honeyLight} />
          <rect x={6} y={-56} width={46} height={46} rx={12} fill={COLORS.sageGreen} opacity={0.85} />
          <rect x={-52} y={4} width={104} height={12} rx={6} fill={COLORS.hillFar} />
          <rect x={-52} y={26} width={82} height={12} rx={6} fill={COLORS.hillFar} />
          <rect x={-32} y={64} width={64} height={30} rx={15} fill={COLORS.terracotta} />
        </>
      )}

      {/* State Badge Overlay */}
      {activeState === "success" && stateProgress > 0.05 && (
        <g transform={`translate(68, -124) scale(${badgeScale})`}>
          <circle r={30} fill={COLORS.sageGreen} style={{ filter: SHADOWS.paperDrop(6, 10, 0.2) }} />
          <path
            d="M -12 1 L -3 10 L 14 -9"
            fill="none"
            stroke={COLORS.cardBg}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {activeState === "alert" && stateProgress > 0.05 && (
        <g transform={`translate(68, -124) scale(${badgeScale})`}>
          <circle r={30} fill={COLORS.dangerRed} style={{ filter: SHADOWS.paperDrop(6, 10, 0.2) }} />
          <rect x={-3.5} y={-14} width={7} height={17} rx={3.5} fill={COLORS.cardBg} />
          <circle cx={0} cy={11} r={4} fill={COLORS.cardBg} />
        </g>
      )}
    </g>
  );
};

/**
 * Smartphone-Kamera-Rückseite (1:1 Port von `PhoneCameraSvg` aus v1).
 * Bei `active` / `success` löst der Honig-Blitz mit Sucher-Ecken aus.
 */
export const PhoneCamera: React.FC<PropRigProps> = ({
  state = "idle",
  initialState = "idle",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const isFlashingTarget = state === "active" || state === "success";
  const wasFlashingInit = initialState === "active" || initialState === "success";
  const flashProgress = useRigTransition(isFlashingTarget, wasFlashingInit, triggerFrame, SPRINGS.pop);

  const renderLens = (lx: number, ly: number, rad: number) => (
    <g key={`${lx}-${ly}`}>
      <circle cx={lx} cy={ly} r={rad + 4} fill={COLORS.lensRing} />
      <circle cx={lx} cy={ly} r={rad} fill={COLORS.inkDark} />
      <circle cx={lx} cy={ly} r={rad * 0.62} fill={COLORS.slateDark} />
      <circle cx={lx} cy={ly} r={rad * 0.34} fill="#1B1815" />
      <circle
        cx={lx - rad * 0.32}
        cy={ly - rad * 0.32}
        r={Math.max(3, rad * 0.18)}
        fill={COLORS.cardBg}
        opacity={0.85}
      />
      <circle
        cx={lx + rad * 0.24}
        cy={ly + rad * 0.24}
        r={Math.max(1.8, rad * 0.09)}
        fill={COLORS.cardBg}
        opacity={0.45}
      />
    </g>
  );

  const pad = 12 + (1 - flashProgress) * 10;

  return (
    <g transform={propTransform(scale, flipX)}>
      <rect
        x={-95}
        y={-165}
        width={190}
        height={330}
        rx={34}
        fill={COLORS.slateBlue}
        style={{ filter: SHADOWS.paperDrop(12, 16, 0.19) }}
      />
      <rect x={-85} y={-155} width={170} height={310} rx={27} fill="rgba(122, 156, 198, 0.28)" />
      <circle cx={0} cy={26} r={26} fill="none" stroke="rgba(255, 251, 242, 0.16)" strokeWidth={4} />
      {/* Raised camera island */}
      <rect
        x={-74}
        y={-144}
        width={114}
        height={118}
        rx={26}
        fill={COLORS.slateDark}
        style={{ filter: SHADOWS.paperDrop(6, 8, 0.22) }}
      />
      <rect
        x={-72}
        y={-142}
        width={110}
        height={114}
        rx={24}
        fill="none"
        stroke="rgba(122, 156, 198, 0.45)"
        strokeWidth={2.5}
      />
      {renderLens(-42, -112, 19)}
      {renderLens(-42, -58, 19)}
      {renderLens(10, -85, 16)}
      {/* Honey LED flash */}
      <circle cx={10} cy={-120} r={8.5} fill={COLORS.honeyLight} stroke={COLORS.honeyOchre} strokeWidth={2.5} />
      <circle cx={10} cy={-52} r={4} fill={COLORS.inkDark} opacity={0.65} />

      {flashProgress > 0.02 && (
        <g opacity={flashProgress * 0.85}>
          <circle cx={10} cy={-120} r={54} fill={COLORS.honeyLight} opacity={0.55} />
          <circle cx={10} cy={-120} r={24} fill={COLORS.skyTop} opacity={0.85} />
          {[
            [-74 - pad, -144 - pad, 1, 1],
            [40 + pad, -144 - pad, -1, 1],
            [-74 - pad, -26 + pad, 1, -1],
            [40 + pad, -26 + pad, -1, -1],
          ].map(([cx, cy, dx, dy], idx) => (
            <path
              key={idx}
              d={`M ${cx} ${cy + dy * 20} L ${cx} ${cy} L ${cx + dx * 20} ${cy}`}
              fill="none"
              stroke={COLORS.honeyOchre}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>
      )}
    </g>
  );
};
