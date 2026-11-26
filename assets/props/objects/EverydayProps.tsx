import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, SHADOWS, TYPOGRAPHY } from "../../../src/theme/theme";
import { propTransform, type PropRigProps } from "../types";

/**
 * Wanduhr mit tickendem Minuten- & Sekundenzeiger.
 */
export const WallClock: React.FC<PropRigProps> = ({
  state = "active",
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const isTicking = state !== "idle";
  const secondAngle = isTicking ? Math.floor(frame / 15) * 15 : 0;
  const minuteAngle = isTicking ? frame * 0.45 : 45;

  return (
    <g transform={propTransform(scale, flipX)}>
      <circle
        r={72}
        fill={COLORS.terracotta}
        style={{ filter: SHADOWS.paperDrop(10, 16, 0.19) }}
      />
      <circle r={58} fill={COLORS.cardBg} />
      {[0, 90, 180, 270].map((deg) => (
        <rect
          key={deg}
          x={-3}
          y={-52}
          width={6}
          height={12}
          rx={3}
          fill={COLORS.inkMuted}
          transform={`rotate(${deg})`}
        />
      ))}
      {/* Hour hand */}
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={-28}
        stroke={COLORS.inkDark}
        strokeWidth={7}
        strokeLinecap="round"
        transform={`rotate(${-45 + minuteAngle * 0.1})`}
      />
      {/* Minute hand */}
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={-42}
        stroke={COLORS.slateBlue}
        strokeWidth={5.5}
        strokeLinecap="round"
        transform={`rotate(${minuteAngle})`}
      />
      {/* Second hand */}
      <line
        x1={0}
        y1={8}
        x2={0}
        y2={-46}
        stroke={COLORS.terracotta}
        strokeWidth={3}
        strokeLinecap="round"
        transform={`rotate(${secondAngle})`}
      />
      <circle r={6} fill={COLORS.inkDark} />
    </g>
  );
};

/**
 * Geldschein (unterstützt `label`, Standard „€“).
 */
export const Banknote: React.FC<PropRigProps> = ({
  label = "€",
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)}>
    <rect
      x={-98}
      y={-52}
      width={196}
      height={104}
      rx={14}
      fill={COLORS.sageGreen}
      style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}
    />
    <rect
      x={-84}
      y={-38}
      width={168}
      height={76}
      rx={10}
      fill="none"
      stroke={COLORS.sageLight}
      strokeWidth={4}
    />
    <circle cx={0} cy={0} r={28} fill={COLORS.sageLight} opacity={0.45} />
    <text
      x={0}
      y={2}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={COLORS.cardBg}
      fontFamily={TYPOGRAPHY.fontFamily}
      fontSize={36}
      fontWeight={TYPOGRAPHY.weights.bold}
    >
      {label}
    </text>
  </g>
);

/**
 * Freundliches Papierschnitt-Auto.
 */
export const Car: React.FC<PropRigProps> = ({
  state = "idle",
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const bounceY = state === "active" ? Math.sin(frame * 0.35) * 2.5 : 0;

  return (
    <g transform={`translate(0, ${bounceY}) ${propTransform(scale, flipX)}`}>
      {/* Roof */}
      <path
        d="M -64 -6 L -38 -52 L 36 -52 L 66 -6 Z"
        fill={COLORS.terracotta}
        style={{ filter: SHADOWS.paperDrop(8, 12, 0.18) }}
      />
      {/* Windows */}
      <path d="M -50 -10 L -32 -42 L -4 -42 L -4 -10 Z" fill={COLORS.skyTop} opacity={0.9} />
      <path d="M 6 -10 L 6 -42 L 30 -42 L 50 -10 Z" fill={COLORS.skyTop} opacity={0.9} />
      {/* Body */}
      <rect
        x={-106}
        y={-12}
        width={212}
        height={58}
        rx={20}
        fill={COLORS.terracotta}
        style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}
      />
      {/* Headlight */}
      <circle cx={94} cy={12} r={9} fill={COLORS.honeyLight} />
      {/* Wheels */}
      {[-56, 56].map((wx) => (
        <g key={wx} transform={`translate(${wx}, 46)`}>
          <circle r={24} fill={COLORS.inkDark} />
          <circle r={11} fill={COLORS.paperWarm} />
        </g>
      ))}
    </g>
  );
};

/**
 * Freundlicher Papierschnitt-Hund (mit wedelndem Schwanz).
 */
export const Dog: React.FC<PropRigProps> = ({
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const tailWag = Math.sin(frame * 0.25) * 14;

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Wagging tail */}
      <g transform={`translate(-64, 2) rotate(${-28 + tailWag})`}>
        <ellipse cx={-18} cy={-10} rx={22} ry={9} fill={COLORS.branchWood} />
      </g>
      {/* Legs */}
      <rect x={-48} y={24} width={16} height={42} rx={8} fill={COLORS.branchWood} />
      <rect x={28} y={24} width={16} height={42} rx={8} fill={COLORS.branchWood} />
      {/* Body */}
      <ellipse
        cx={-6}
        cy={12}
        rx={62}
        ry={36}
        fill={COLORS.honeyOchre}
        style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}
      />
      {/* Collar */}
      <rect x={28} y={-20} width={14} height={36} rx={7} fill={COLORS.terracotta} transform="rotate(18, 35, -2)" />
      {/* Head */}
      <g transform="translate(52, -26)">
        <circle cx={0} cy={0} r={32} fill={COLORS.honeyOchre} />
        {/* Floppy ear */}
        <ellipse cx={-20} cy={8} rx={12} ry={22} transform="rotate(14, -20, 8)" fill={COLORS.branchWood} />
        {/* Snout */}
        <ellipse cx={22} cy={8} rx={18} ry={13} fill={COLORS.honeyLight} />
        <circle cx={34} cy={3} r={6} fill={COLORS.inkDark} />
        {/* Eye */}
        <circle cx={6} cy={-8} r={5} fill={COLORS.inkDark} />
        <circle cx={8} cy={-10} r={1.8} fill={COLORS.white} />
      </g>
    </g>
  );
};

/**
 * Warme Teetasse mit sanft aufsteigendem Dampf.
 */
export const Teacup: React.FC<PropRigProps> = ({
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Rising steam wisps */}
      {[-22, 0, 22].map((sx, idx) => {
        const phase = ((frame * 0.03 + idx * 0.33) % 1 + 1) % 1;
        const yOff = interpolate(phase, [0, 1], [-46, -98]);
        const op = Math.sin(phase * Math.PI) * 0.55;
        return (
          <path
            key={sx}
            d={`M ${sx} ${yOff + 18} Q ${sx + 10} ${yOff + 8} ${sx} ${yOff} Q ${sx - 10} ${yOff - 8} ${sx} ${yOff - 18}`}
            fill="none"
            stroke={COLORS.cardBorder}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={op}
          />
        );
      })}
      {/* Handle */}
      <path
        d="M 52 -16 C 84 -16, 84 28, 48 28"
        fill="none"
        stroke={COLORS.terracottaDark}
        strokeWidth={12}
        strokeLinecap="round"
      />
      {/* Saucer */}
      <ellipse cx={0} cy={52} rx={82} ry={16} fill={COLORS.paperWarm} stroke={COLORS.cardBorder} strokeWidth={3} />
      {/* Cup Body */}
      <path
        d="M -60 -34 L 60 -34 L 48 36 Q 44 50 28 50 L -28 50 Q -44 50 -48 36 Z"
        fill={COLORS.terracotta}
        style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}
      />
      {/* Tea surface */}
      <ellipse cx={0} cy={-34} rx={58} ry={11} fill={COLORS.branchWood} />
    </g>
  );
};

/**
 * Salbeigrünes Blatt (1:1 Port aus v1 `LeafSvg`).
 */
export const Leaf: React.FC<PropRigProps> = ({
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)}>
    <path d="M -52 0 Q 0 -34 52 0 Q 0 34 -52 0 Z" fill={COLORS.sageGreen} />
    <line x1={-40} y1={0} x2={40} y2={0} stroke={COLORS.sageLight} strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

/**
 * Wisch-Hand / Tipp-Geste (`idle` | `active`).
 */
export const SwipeHand: React.FC<PropRigProps> = ({
  state = "active",
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const swipeX = state === "active" ? Math.sin(frame * 0.14) * 24 : 0;

  return (
    <g transform={`translate(${swipeX}, 0) ${propTransform(scale, flipX)}`}>
      {/* Motion trail when swiping */}
      {state === "active" && (
        <path
          d="M -52 -44 L -16 -44"
          stroke={COLORS.honeyOchre}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="10 8"
          opacity={0.7}
        />
      )}
      <g style={{ filter: SHADOWS.paperDrop(8, 12, 0.18) }}>
        {/* Palm */}
        <rect x={-30} y={-8} width={64} height={66} rx={24} fill={COLORS.paperWarm} stroke={COLORS.cardBorder} strokeWidth={3} />
        {/* Pointing index finger */}
        <rect x={-10} y={-64} width={22} height={66} rx={11} fill={COLORS.paperWarm} stroke={COLORS.cardBorder} strokeWidth={3} />
        {/* Thumb */}
        <ellipse cx={-34} cy={14} rx={12} ry={22} transform="rotate(-24, -34, 14)" fill={COLORS.paperWarm} stroke={COLORS.cardBorder} strokeWidth={3} />
      </g>
    </g>
  );
};

/**
 * Telefonhörer / Anruf (`idle` | `active` | `alert` — wackelt sanft beim Klingeln).
 */
export const PhoneCall: React.FC<PropRigProps> = ({
  state = "active",
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const ring = state === "active" || state === "alert" ? Math.sin(frame * 0.55) * 9 : 0;
  const color = state === "alert" ? COLORS.dangerRed : COLORS.sageGreen;

  return (
    <g transform={`${propTransform(scale, flipX)} rotate(${ring})`}>
      <circle r={62} fill={color} style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }} />
      <path
        d="M -24 -20 C -28 -10 -14 16 10 24 C 18 28 28 20 26 14 L 16 6 C 12 4 8 8 4 10 C -4 6 -10 -2 -12 -10 C -10 -14 -6 -18 -10 -22 L -18 -28 C -22 -30 -24 -24 -24 -20 Z"
        fill={COLORS.cardBg}
      />
    </g>
  );
};

/**
 * Grüner „Annehmen“-Hörer-Button.
 */
export const CallAccept: React.FC<PropRigProps> = (props) => (
  <PhoneCall {...props} state={props.state ?? "active"} />
);

/**
 * Roter „Auflegen / Ablehnen“-Hörer-Button.
 */
export const CallDecline: React.FC<PropRigProps> = ({
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)}>
    <circle r={62} fill={COLORS.dangerRed} style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }} />
    <path
      d="M -34 6 C -16 -14 16 -14 34 6 L 28 18 C 22 22 14 18 12 12 C 4 8 -4 8 -12 12 C -14 18 -22 22 -28 18 Z"
      fill={COLORS.cardBg}
    />
  </g>
);
