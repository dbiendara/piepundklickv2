import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, SHADOWS, SPRINGS, TYPOGRAPHY } from "../../../src/theme/theme";
import { propTransform, type PropRigProps, useActivePropState, useRigTransition } from "../types";

/**
 * WLAN-Router (`idle` | `active` | `alert`).
 * Sendet bei `active` pulsierende Funkwellen aus.
 */
export const WifiRouter: React.FC<PropRigProps> = ({
  state = "active",
  initialState = "active",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const activeState = useActivePropState(state, initialState, triggerFrame, "active");
  const isActive = activeState === "active" || activeState === "success";
  const waveColor = activeState === "alert" ? COLORS.dangerRed : COLORS.sageGreen;

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Pulsing Wi-Fi waves */}
      {[1, 2, 3].map((ring) => {
        const phase = ((frame * 0.045 - ring * 0.28) % 1 + 1) % 1;
        const opacity = isActive ? Math.sin(phase * Math.PI) * 0.9 : 0.22;
        const r = 24 + ring * 22;
        return (
          <path
            key={ring}
            d={`M ${-r * 0.7} ${-48 - r * 0.45} A ${r} ${r} 0 0 1 ${r * 0.7} ${-48 - r * 0.45}`}
            fill="none"
            stroke={waveColor}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={opacity}
          />
        );
      })}

      {/* Antennas */}
      <line x1={-54} y1={-4} x2={-66} y2={-62} stroke={COLORS.slateDark} strokeWidth={9} strokeLinecap="round" />
      <line x1={54} y1={-4} x2={66} y2={-62} stroke={COLORS.slateDark} strokeWidth={9} strokeLinecap="round" />

      {/* Router Body */}
      <rect
        x={-96}
        y={-12}
        width={192}
        height={58}
        rx={16}
        fill={COLORS.slateBlue}
        style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}
      />
      <rect x={-86} y={-4} width={172} height={14} rx={7} fill={COLORS.slateLight} opacity={0.35} />

      {/* Status LEDs */}
      {[-56, -32, -8].map((lx, idx) => (
        <circle
          key={lx}
          cx={lx}
          cy={20}
          r={6}
          fill={
            activeState === "alert" && idx === 0
              ? COLORS.dangerRed
              : idx === 0
                ? COLORS.sageGreen
                : COLORS.honeyLight
          }
          opacity={isActive ? 0.65 + 0.35 * Math.sin(frame * 0.2 + idx * 1.4) : 0.4}
        />
      ))}
    </g>
  );
};

/**
 * Akku / Batterie (`empty` | `charging` | `full`).
 */
export const Battery: React.FC<PropRigProps> = ({
  state = "charging",
  initialState = "empty",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const activeState = useActivePropState(state, initialState, triggerFrame, "charging");
  const isFullTarget = state === "full" || state === "success";
  const wasFullInit = initialState === "full" || initialState === "success";
  const fullProgress = useRigTransition(isFullTarget, wasFullInit, triggerFrame, SPRINGS.gentle);

  const barsFilled =
    activeState === "empty"
      ? 1
      : activeState === "full" || activeState === "success"
        ? 4
        : activeState === "charging"
          ? 1 + (Math.floor(frame / 18) % 4)
          : Math.max(1, Math.round(1 + fullProgress * 3));

  const barColor =
    activeState === "empty" || activeState === "alert"
      ? COLORS.dangerRed
      : activeState === "charging"
        ? COLORS.honeyOchre
        : COLORS.sageGreen;

  return (
    <g transform={propTransform(scale, flipX)}>
      {/* Battery Cap */}
      <rect x={92} y={-22} width={16} height={44} rx={6} fill={COLORS.slateDark} />
      {/* Battery Outer Body */}
      <rect
        x={-96}
        y={-52}
        width={188}
        height={104}
        rx={18}
        fill={COLORS.cardBg}
        stroke={COLORS.slateBlue}
        strokeWidth={8}
        style={{ filter: SHADOWS.paperDrop(10, 16, 0.18) }}
      />
      {/* 4 Charge Bars */}
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={-78 + i * 40}
          y={-34}
          width={30}
          height={68}
          rx={7}
          fill={i < barsFilled ? barColor : COLORS.paperWarm}
        />
      ))}
      {/* Lightning bolt when charging */}
      {activeState === "charging" && (
        <polygon
          points="4,-26 -14,4 0,4 -6,28 16,-4 2,-4"
          fill={COLORS.inkDark}
          opacity={0.78}
        />
      )}
    </g>
  );
};

/**
 * PDF-Dokument (1:1 Port von `PdfDocumentSvg` aus v1).
 */
export const PdfDocument: React.FC<PropRigProps> = ({
  label,
  flipX = false,
  scale = 1,
}) => {
  const hw = 84;
  const hh = 108;
  const fold = 38;
  const r = 16;

  const pageD = [
    `M ${-hw + r} ${-hh}`,
    `L ${hw - fold} ${-hh}`,
    `L ${hw} ${-hh + fold}`,
    `L ${hw} ${hh - r}`,
    `Q ${hw} ${hh} ${hw - r} ${hh}`,
    `L ${-hw + r} ${hh}`,
    `Q ${-hw} ${hh} ${-hw} ${hh - r}`,
    `L ${-hw} ${-hh + r}`,
    `Q ${-hw} ${-hh} ${-hw + r} ${-hh}`,
    "Z",
  ].join(" ");

  return (
    <g transform={propTransform(scale, flipX)}>
      <path
        d={pageD}
        fill={COLORS.cardBg}
        stroke={COLORS.cardBorder}
        strokeWidth={3.5}
        style={{ filter: SHADOWS.paperDrop(12, 16, 0.19) }}
      />
      <path
        d={`M ${hw - fold + 2} ${-hh + fold + 7} L ${hw} ${-hh + fold + 7} L ${hw - fold + 2} ${-hh + 6} Z`}
        fill="rgba(35, 31, 27, 0.08)"
      />
      <path
        d={`M ${hw - fold} ${-hh} L ${hw - fold} ${-hh + fold - 6} Q ${hw - fold} ${-hh + fold} ${hw - fold + 6} ${-hh + fold} L ${hw} ${-hh + fold} Z`}
        fill={COLORS.skyBottom}
        stroke={COLORS.cardBorder}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <rect x={-hw + 22} y={-hh + 26} width={62} height={10} rx={5} fill={COLORS.hillFar} />
      <rect x={-hw + 22} y={-hh + 44} width={42} height={8} rx={4} fill={COLORS.hillFar} />
      <path d={`M ${-hw - 12} -16 L ${-hw} -8 L ${-hw} -22 Z`} fill={COLORS.terracottaDark} />
      <rect
        x={-hw - 12}
        y={-52}
        width={142}
        height={42}
        rx={11}
        fill={COLORS.terracotta}
        style={{ filter: SHADOWS.paperDrop(6, 8, 0.18) }}
      />
      <rect x={-hw - 4} y={-46} width={126} height={10} rx={5} fill="rgba(255, 251, 242, 0.22)" />
      {label ? (
        <text
          x={-hw + 59}
          y={-30}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={COLORS.cardBg}
          fontFamily={TYPOGRAPHY.fontFamily}
          fontSize={20}
          fontWeight={TYPOGRAPHY.weights.bold}
        >
          {label}
        </text>
      ) : (
        <>
          <circle cx={-hw + 20} cy={-31} r={10} fill="none" stroke={COLORS.cardBg} strokeWidth={4} />
          <rect x={-hw + 40} y={-37} width={52} height={6} rx={3} fill={COLORS.cardBg} />
          <rect x={-hw + 40} y={-27} width={34} height={5} rx={2.5} fill={COLORS.cardBg} opacity={0.85} />
        </>
      )}
      <rect x={-hw + 22} y={12} width={116} height={10} rx={5} fill={COLORS.cardBorder} />
      <rect x={-hw + 22} y={34} width={124} height={10} rx={5} fill={COLORS.cardBorder} />
      <rect x={-hw + 22} y={56} width={102} height={10} rx={5} fill={COLORS.cardBorder} />
      <rect x={-hw + 22} y={78} width={76} height={10} rx={5} fill={COLORS.cardBorder} />
      <circle cx={hw - 26} cy={hh - 26} r={12} fill={COLORS.sageLight} />
      <circle cx={hw - 26} cy={hh - 26} r={6.5} fill={COLORS.sageGreen} />
    </g>
  );
};

/**
 * Haftnotiz / Passwort-Zettel (unterstützt `label`).
 */
export const StickyNote: React.FC<PropRigProps> = ({
  label,
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)}>
    <rect
      x={-78}
      y={-72}
      width={156}
      height={144}
      rx={12}
      fill={COLORS.stickyYellow}
      stroke={COLORS.cardBorder}
      strokeWidth={3}
      style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}
    />
    {/* Top tape strip */}
    <rect x={-26} y={-82} width={52} height={18} rx={4} fill={COLORS.paperWarm} opacity={0.85} />
    {label ? (
      <text
        x={0}
        y={4}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={COLORS.inkDark}
        fontFamily={TYPOGRAPHY.fontFamily}
        fontSize={22}
        fontWeight={TYPOGRAPHY.weights.bold}
      >
        {label}
      </text>
    ) : (
      <>
        <rect x={-48} y={-24} width={96} height={10} rx={5} fill="rgba(92, 83, 73, 0.42)" />
        <rect x={-48} y={2} width={74} height={10} rx={5} fill="rgba(92, 83, 73, 0.42)" />
        <rect x={-48} y={28} width={86} height={10} rx={5} fill="rgba(92, 83, 73, 0.42)" />
      </>
    )}
  </g>
);

/**
 * Chat-Sprechblase (unterstützt `label` und `alert`-Zustand).
 */
export const ChatBubble: React.FC<PropRigProps> = ({
  state = "idle",
  label,
  flipX = false,
  scale = 1,
}) => {
  const isAlert = state === "alert";
  const bg = isAlert ? COLORS.terracotta : COLORS.cardBg;
  const fg = isAlert ? COLORS.cardBg : COLORS.inkDark;

  return (
    <g transform={propTransform(scale, flipX)}>
      <path
        d="M -94 -52 L 94 -52 Q 112 -52 112 -34 L 112 24 Q 112 42 94 42 L -44 42 L -78 66 L -70 42 L -94 42 Q -112 42 -112 24 L -112 -34 Q -112 -52 -94 -52 Z"
        fill={bg}
        stroke={isAlert ? COLORS.terracottaDark : COLORS.cardBorder}
        strokeWidth={3.5}
        style={{ filter: SHADOWS.paperDrop(10, 14, 0.18) }}
      />
      {label ? (
        <text
          x={0}
          y={-4}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={fg}
          fontFamily={TYPOGRAPHY.fontFamily}
          fontSize={22}
          fontWeight={TYPOGRAPHY.weights.bold}
        >
          {label}
        </text>
      ) : (
        <>
          <rect x={-76} y={-22} width={152} height={11} rx={5.5} fill={fg} opacity={0.35} />
          <rect x={-76} y={4} width={110} height={11} rx={5.5} fill={fg} opacity={0.35} />
        </>
      )}
    </g>
  );
};

/**
 * Wolke / Cloud-Speicher (1:1 Port aus v1 `CloudSvg`).
 */
export const Cloud: React.FC<PropRigProps> = ({
  state = "idle",
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)} style={{ filter: SHADOWS.paperDrop(12, 16, 0.18) }}>
    <ellipse cx={0} cy={14} rx={92} ry={34} fill={COLORS.cardBg} />
    <circle cx={-38} cy={-8} r={38} fill={COLORS.cardBg} />
    <circle cx={14} cy={-16} r={46} fill={COLORS.cardBg} />
    <circle cx={58} cy={-2} r={30} fill={COLORS.cardBg} />
    {state === "success" && (
      <path
        d="M -16 6 L -4 18 L 20 -10"
        fill="none"
        stroke={COLORS.sageGreen}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </g>
);

/**
 * WhatsApp-ähnliche grüne Nachrichten-Blase (1:1 Port aus v1 `WhatsappLogoSvg`).
 */
export const WhatsappLogo: React.FC<PropRigProps> = ({
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)}>
    <path
      d="M 0 -58 A 58 58 0 1 1 -36 45 L -58 56 L -48 30 A 58 58 0 0 1 0 -58 Z"
      fill={COLORS.whatsappGreen}
      stroke={COLORS.cardBg}
      strokeWidth={7}
      strokeLinejoin="round"
      style={{ filter: SHADOWS.paperDrop(10, 14, 0.19) }}
    />
    <path
      d="M -22 -18 C -26 -10 -14 14 8 22 C 16 25 24 18 22 12 L 14 6 C 10 4 6 8 3 9 C -4 6 -10 -2 -12 -8 C -10 -11 -7 -15 -10 -19 L -16 -24 C -19 -26 -21 -22 -22 -18 Z"
      fill={COLORS.cardBg}
    />
  </g>
);

/**
 * Tablet im Querformat (unterstützt `label`).
 */
export const Tablet: React.FC<PropRigProps> = ({
  label,
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)}>
    <rect
      x={-118}
      y={-82}
      width={236}
      height={164}
      rx={22}
      fill={COLORS.slateBlue}
      style={{ filter: SHADOWS.paperDrop(10, 16, 0.19) }}
    />
    <rect x={-100} y={-68} width={196} height={136} rx={12} fill={COLORS.cardBg} />
    <circle cx={106} cy={0} r={6} fill={COLORS.slateDark} opacity={0.65} />
    {label ? (
      <text
        x={-2}
        y={2}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={COLORS.inkDark}
        fontFamily={TYPOGRAPHY.fontFamily}
        fontSize={22}
        fontWeight={TYPOGRAPHY.weights.bold}
      >
        {label}
      </text>
    ) : (
      <>
        <rect x={-82} y={-48} width={76} height={46} rx={10} fill={COLORS.honeyLight} />
        <rect x={6} y={-48} width={72} height={46} rx={10} fill={COLORS.sageLight} />
        <rect x={-82} y={10} width={160} height={12} rx={6} fill={COLORS.hillFar} />
        <rect x={-82} y={32} width={120} height={12} rx={6} fill={COLORS.hillFar} />
      </>
    )}
  </g>
);

/**
 * Desktop-PC mit Monitor & Standfuß (unterstützt `label`).
 */
export const DesktopPc: React.FC<PropRigProps> = ({
  label,
  flipX = false,
  scale = 1,
}) => (
  <g transform={propTransform(scale, flipX)}>
    {/* Stand */}
    <rect x={-18} y={56} width={36} height={36} rx={6} fill={COLORS.slateDark} />
    <rect x={-56} y={84} width={112} height={14} rx={7} fill={COLORS.slateBlue} />
    {/* Monitor */}
    <rect
      x={-124}
      y={-96}
      width={248}
      height={158}
      rx={18}
      fill={COLORS.slateBlue}
      style={{ filter: SHADOWS.paperDrop(12, 16, 0.19) }}
    />
    <rect x={-110} y={-82} width={220} height={126} rx={10} fill={COLORS.cardBg} />
    {label ? (
      <text
        x={0}
        y={-18}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={COLORS.inkDark}
        fontFamily={TYPOGRAPHY.fontFamily}
        fontSize={24}
        fontWeight={TYPOGRAPHY.weights.bold}
      >
        {label}
      </text>
    ) : (
      <>
        <rect x={-90} y={-62} width={180} height={18} rx={6} fill={COLORS.paperWarm} />
        <rect x={-90} y={-32} width={110} height={12} rx={6} fill={COLORS.cardBorder} />
        <rect x={-90} y={-10} width={144} height={12} rx={6} fill={COLORS.cardBorder} />
        <rect x={-90} y={12} width={64} height={20} rx={10} fill={COLORS.terracotta} />
      </>
    )}
  </g>
);

/**
 * Schraubenschlüssel (`idle` | `active`).
 * Macht bei `active` eine sanfte Drehbewegung.
 */
export const Wrench: React.FC<PropRigProps> = ({
  state = "idle",
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const rock = state === "active" ? Math.sin(frame * 0.18) * 18 : 0;

  return (
    <g transform={`${propTransform(scale, flipX)} rotate(${-35 + rock})`}>
      <path
        d="M -78 -14 L 30 -14 A 34 34 0 1 1 30 14 L -78 14 A 14 14 0 0 1 -78 -14 Z M 46 -12 L 74 -12 L 74 12 L 46 12 Z"
        fill={COLORS.slateBlue}
        fillRule="evenodd"
        style={{ filter: SHADOWS.paperDrop(8, 12, 0.18) }}
      />
      <circle cx={-70} cy={0} r={6} fill={COLORS.cardBg} />
    </g>
  );
};

/**
 * Zahnrad (`idle` | `active` — dreht sich sanft bei `active`).
 */
export const Gear: React.FC<PropRigProps> = ({
  state = "active",
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const angle = state === "idle" ? 0 : frame * 1.1;

  return (
    <g transform={`${propTransform(scale, flipX)} rotate(${angle})`}>
      <g style={{ filter: SHADOWS.paperDrop(8, 14, 0.18) }}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect
            key={deg}
            x={-13}
            y={-68}
            width={26}
            height={26}
            rx={6}
            fill={COLORS.slateBlue}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r={48} fill={COLORS.slateBlue} />
        <circle r={22} fill={COLORS.paperCream} />
      </g>
    </g>
  );
};

/**
 * Salbeigrüner Haken-Badge (1:1 Port aus v1 `CheckmarkSvg`).
 */
export const Checkmark: React.FC<PropRigProps> = ({
  state = "success",
  initialState = "idle",
  triggerFrame = 0,
  flipX = false,
  scale = 1,
}) => {
  const popProgress = useRigTransition(
    state === "success" || state === "active",
    initialState === "success" || initialState === "active",
    triggerFrame,
    SPRINGS.pop
  );
  const s = interpolate(popProgress, [0, 1], [0.85, 1]);

  return (
    <g transform={propTransform(scale * s, flipX)}>
      <circle r={54} fill={COLORS.sageGreen} style={{ filter: SHADOWS.paperDrop(10, 14, 0.19) }} />
      <circle r={46} fill="none" stroke="rgba(255, 251, 242, 0.25)" strokeWidth={4} />
      <path
        d="M -22 2 L -6 18 L 24 -16"
        fill="none"
        stroke={COLORS.cardBg}
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};
