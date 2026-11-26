import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { KomiRig } from "../../../assets/props/mascots/KomiRig";
import { PropRenderer } from "../../../assets/props/registry";
import { COLORS, SHADOWS, STROKE, TYPOGRAPHY, type VideoFormat } from "../../theme/theme";

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const easeOutCubic = (v: number): number => {
  const c = clamp01(v);
  return 1 - Math.pow(1 - c, 3);
};
const easeOutBack = (v: number): number => {
  const c = clamp01(v);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};

interface MiniLaptopProps {
  x: number;
  y: number;
  scale?: number;
  openProgress: number;
  keyPressed?: number;
  screenLit?: number;
}

/**
 * Sauberer 1:1-SVG-Port des v1-Mini-Laptops (`drawMiniLaptop` aus VideoTooler):
 * Bildschirmdeckel öffnet rechts angeschlagen Richtung Komi, drei integrierte Tasten
 * auf der schlanken Basis, linke Taste federt beim Picken mit Honig-Glow & Klick-Ring ein.
 */
const BrandMiniLaptop: React.FC<MiniLaptopProps> = ({
  x,
  y,
  scale = 1,
  openProgress,
  keyPressed = 0,
  screenLit = 0,
}) => {
  const p = clamp01(openProgress);
  const kp = clamp01(keyPressed);
  const sl = clamp01(screenLit);
  const lidScaleY = Math.max(0.08, p);
  const keyDrop = kp * 6;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Bildschirmdeckel (rechts bei x = 64 angeschlagen, damit Komi von links draufschaut) */}
      <g transform={`translate(64, 0) scale(1, ${lidScaleY})`}>
        <rect
          x={-110}
          y={-86}
          width={110}
          height={86}
          rx={12}
          fill={COLORS.slateBlue}
          filter={`url(#${SHADOWS.svgFilterId})`}
        />
        <rect
          x={-100}
          y={-76}
          width={90}
          height={66}
          rx={6}
          fill={sl > 0.1 ? "#FFFDF2" : "#EFE7D8"}
        />
        {p > 0.6 && sl > 0.05 && (
          <g opacity={sl}>
            <circle cx={-55} cy={-43} r={18} fill={COLORS.sageGreen} />
            <path
              d="M -63 -43 L -57 -37 L -46 -49"
              fill="none"
              stroke={COLORS.cardBg}
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>

      {/* Integrierte Tasten direkt auf der Tastatur-Basis (linke Taste federt beim Picken ein) */}
      <rect
        x={-56}
        y={-8 + keyDrop}
        width={26}
        height={Math.max(4, 10 - keyDrop * 0.4)}
        rx={4}
        fill={kp > 0.3 ? COLORS.honeyOchre : COLORS.cardBg}
      />
      <rect x={-24} y={-6} width={22} height={8} rx={3} fill={COLORS.cardBorder} />
      <rect x={4} y={-6} width={22} height={8} rx={3} fill={COLORS.cardBorder} />

      {/* Feiner Klick-Ripple-Ring genau auf der Taste im Moment des Pickens */}
      {kp > 0.2 && (
        <circle
          cx={-43}
          cy={-4}
          r={14 + (1 - kp) * 18}
          fill="none"
          stroke={COLORS.honeyOchre}
          strokeWidth={4}
          opacity={kp * 0.75}
        />
      )}

      {/* Schlanke Laptop-Basis */}
      <rect
        x={-70}
        y={0}
        width={142}
        height={16}
        rx={8}
        fill={COLORS.slateLight}
        filter={`url(#${SHADOWS.svgFilterId})`}
      />
    </g>
  );
};

interface BrandIntroSceneProps {
  isSpeaking?: boolean;
}

/**
 * Piep & Klick Marken-Intro (1:1-Choreografie aus v1 `drawBrandIntro`):
 * - Ast schwingt links herein
 * - Komi fliegt im hohen Bogen mit schnellem Flügelschlag von oben links ein und landet auf dem Ast
 * - Mini-Laptop klappt auf, Komi pickt bei t=1.35s auf die linke Taste -> Häkchen leuchtet auf
 * - „Piep & Klick“-Banner schwebt darunter ein
 */
export const BrandIntroScene: React.FC<BrandIntroSceneProps> = ({ isSpeaking = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const branchEnter = easeOutCubic(t / 0.55);
  const birdLand = easeOutCubic((t - 0.12) / 0.72);
  const laptopOpen = easeOutCubic((t - 0.65) / 0.45);

  // Komi pickt zwischen t=1.18s und t=1.52s (Peak exakt bei t=1.35s, synchron zu toggle_click!)
  const peckU = clamp01((t - 1.18) / 0.34);
  const peckWave = peckU > 0 && peckU < 1 ? Math.sin(peckU * Math.PI) : 0;
  const screenLit = easeOutCubic((t - 1.33) / 0.35);
  const titleEnter = easeOutCubic((t - 1.35) / 0.6);

  // Flugbahn wie in v1: von weit oben-links im Bogen exakt auf den Ast neben die Tastatur
  const originX = 500;
  const originY = 235;
  const birdX = originX + (-320 + (-22 - -320) * birdLand + peckWave * 16);
  const birdY =
    originY + (-10 - 210 * (1 - birdLand) - Math.sin(birdLand * Math.PI) * 95 + peckWave * 14);
  const landed = birdLand >= 0.98;
  const wingFlap = landed ? Math.sin(t * 4) * 5 - peckWave * 14 : Math.sin(t * 28) * 36;
  const headTilt = landed ? peckWave * 46 + (1 - peckWave) * Math.sin(t * 5) * 6 : 4;

  const sway = Math.sin(t * 2) * 3;

  return (
    <g>
      {/* Gemütlicher Bastelpapier-Ast von links */}
      <g
        transform={`translate(${originX + (1 - branchEnter) * -90}, ${originY})`}
        opacity={branchEnter}
      >
        <path
          d="M -360 72 Q -80 32 260 56"
          fill="none"
          stroke={COLORS.branchWood}
          strokeWidth={24}
          strokeLinecap="round"
          filter={`url(#${SHADOWS.svgFilterId})`}
        />
        <g transform={`translate(-270, 54) rotate(${-36 + sway})`}>
          <PropRenderer prop="leaf" scale={0.72} />
        </g>
        <g transform={`translate(-195, 62) rotate(${28 - sway})`}>
          <PropRenderer prop="leaf" scale={0.62} />
        </g>
        <g transform={`translate(215, 50) rotate(${-18 + Math.sin(t * 2.2) * 3})`}>
          <PropRenderer prop="leaf" scale={0.68} />
        </g>

        {/* Sauberer v1 Mini-Laptop direkt auf dem Ast */}
        <BrandMiniLaptop
          x={106}
          y={34}
          scale={1.0}
          openProgress={laptopOpen}
          keyPressed={peckWave}
          screenLit={screenLit}
        />
      </g>

      {/* Komi fliegt im Bogen ein, landet neben der Tastatur und pickt auf die Taste */}
      <g transform={`translate(${birdX}, ${birdY}) rotate(${peckWave * 16})`}>
        <KomiRig
          scale={0.96}
          wingFlap={wingFlap}
          headTiltDeg={headTilt}
          isSpeaking={landed && isSpeaking}
        />
      </g>

      {/* „Piep & Klick“-Titelbanner unter dem Ast (wie in v1) */}
      {titleEnter > 0.01 && (
        <g
          transform={`translate(500, ${456 + (1 - titleEnter) * 28})`}
          opacity={titleEnter}
        >
          <rect
            x={-330}
            y={-68}
            width={660}
            height={136}
            rx={28}
            fill="rgba(255, 251, 242, 0.96)"
            stroke={COLORS.cardBorder}
            strokeWidth={3.5}
            filter={`url(#${SHADOWS.svgFilterId})`}
          />
          <rect x={-312} y={-46} width={12} height={92} rx={6} fill={COLORS.terracotta} />
          <text
            x={6}
            y={-6}
            textAnchor="middle"
            fill={COLORS.inkDark}
            fontFamily={TYPOGRAPHY.fontFamily}
            fontWeight={TYPOGRAPHY.weights.bold}
            fontSize={62}
          >
            Piep &amp; Klick
          </text>
          <text
            x={6}
            y={38}
            textAnchor="middle"
            fill={COLORS.inkMuted}
            fontFamily={TYPOGRAPHY.fontFamily}
            fontWeight={TYPOGRAPHY.weights.regular}
            fontSize={26}
          >
            Technik einfach verstehen — ganz in Ruhe
          </text>
        </g>
      )}
    </g>
  );
};

interface BrandOutroSceneProps {
  format: VideoFormat;
  shortOutro?: boolean;
  isSpeaking?: boolean;
}

/**
 * Piep & Klick Marken-Outro (1:1-Choreografie aus v1 `drawBrandOutro`):
 * - Komi fliegt im Bogen von oben links ein und landet auf dem Ast neben dem Abonnieren-Button
 * - Winkt während „Danke fürs Zusehen und bis bald!“ (t=1.10s..3.75s)
 * - Pickt bei „abonniere gern den Kanal“ (t=4.75s) auf den Terrakotta-Button -> Glocke wird zu ✓ Abonniert!
 */
export const BrandOutroScene: React.FC<BrandOutroSceneProps> = ({
  format,
  shortOutro = false,
  isSpeaking = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (shortOutro) {
    const birdFly = easeOutCubic((t - 0.1) / 0.85);
    const bannerPop = easeOutCubic((t - 0.25) / 0.55);
    const arrowPulse = Math.sin(t * 4.2) * 8;

    const targetBirdX = 325;
    const targetBirdY = 335;
    const birdX = -120 + (targetBirdX - -120) * birdFly;
    const birdY = targetBirdY - 190 * (1 - birdFly) - Math.sin(birdFly * Math.PI) * 80;
    const landed = birdFly >= 0.98;
    const wingFlap = landed ? Math.sin(t * 9.5) * 18 : Math.sin(t * 26) * 36;

    return (
      <g>
        <g transform="translate(155, 455) rotate(-32)">
          <PropRenderer prop="leaf" scale={0.85} />
        </g>
        <g transform="translate(845, 455) rotate(-148)">
          <PropRenderer prop="leaf" scale={0.85} />
        </g>

        <g transform="translate(685, 295)">
          <PropRenderer
            prop="door"
            initialState="closed"
            state="open"
            triggerFrame={Math.round(0.35 * fps)}
            scale={1.15}
          />
        </g>

        <g transform={`translate(${birdX}, ${birdY})`}>
          <KomiRig
            scale={1.15}
            wingFlap={wingFlap}
            waveAmount={landed ? 1 : 0}
            isSpeaking={landed && isSpeaking}
          />
        </g>

        <g
          transform={`translate(500, ${98 + (1 - bannerPop) * -20})`}
          opacity={bannerPop}
        >
          <rect
            x={-330}
            y={-50}
            width={660}
            height={100}
            rx={24}
            fill={COLORS.cardBg}
            stroke={COLORS.cardBorder}
            strokeWidth={STROKE.normal}
            filter={`url(#${SHADOWS.svgFilterId})`}
          />
          <rect x={-312} y={-32} width={12} height={64} rx={6} fill={COLORS.terracotta} />
          <text
            x={8}
            y={12}
            textAnchor="middle"
            fill={COLORS.inkDark}
            fontFamily={TYPOGRAPHY.fontFamily}
            fontWeight={TYPOGRAPHY.weights.bold}
            fontSize={38}
          >
            Mehr im verlinkten Video
          </text>
        </g>

        <g transform={`translate(500, ${505 + arrowPulse})`} opacity={bannerPop}>
          <circle r={32} fill={COLORS.terracotta} filter={`url(#${SHADOWS.svgFilterId})`} />
          <path
            d="M -12 -6 L 0 10 L 12 -6"
            fill="none"
            stroke={COLORS.cardBg}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    );
  }

  // Standard-Outro (1:1-Choreografie aus v1 drawBrandOutro, auf 1000x580 Bühne skaliert)
  const btnEnter = easeOutCubic(t / 0.55);
  const birdFly = easeOutCubic((t - 0.15) / 0.9);

  // 1) Während „Danke fürs Zusehen und bis bald!“ (t=1.10s..3.75s): Komi winkt!
  const waveUp = easeOutCubic((t - 1.1) / 0.35);
  const waveDown = 1 - easeOutCubic((t - 3.55) / 0.38);
  const waveAmount = clamp01(Math.min(waveUp, waveDown));

  // 2) Bei „abonniere gern den Kanal“ (t=4.56s..4.94s, Peak bei t=4.75s): Komi pickt den Button!
  const peckU = clamp01((t - 4.56) / 0.38);
  const peckWave = peckU > 0 && peckU < 1 ? Math.sin(peckU * Math.PI) : 0;
  const subscribed = t >= 4.75;
  const subPop = subscribed ? easeOutBack((t - 4.75) / 0.45) : 0;
  const footerEnter = easeOutCubic((t - 0.6) / 0.65);

  const btnW = 390;
  const btnH = 104;
  const btnCenterX = 635;
  const btnCenterY = 290 + peckWave * 7;
  const btnX = btnCenterX - btnW / 2;
  const btnY = btnCenterY - btnH / 2;
  const btnScale = subscribed ? 1 + (subPop - 1) * 0.08 : 1 - peckWave * 0.03;

  // Komi fliegt von oben links im Bogen zum Ast direkt neben dem Abonnieren-Button
  const targetBirdX = btnX - 80;
  const targetBirdY = 292;
  const birdX = -110 + (targetBirdX - -110) * birdFly + peckWave * 28;
  const birdY =
    targetBirdY - 210 * (1 - birdFly) - Math.sin(birdFly * Math.PI) * 85 + peckWave * 8;
  const landed = birdFly >= 0.98;
  const wingFlap = landed
    ? waveAmount > 0.05
      ? Math.sin(t * 9.5) * 20
      : Math.sin(t * 4) * 5 - peckWave * 16
    : Math.sin(t * 26) * 36;
  const headTilt = landed
    ? peckWave * 36 + (1 - peckWave) * (Math.sin(t * 4.5) * 6 - waveAmount * 6)
    : 4;

  const isPortrait = format === "portrait";
  const sway = Math.sin(t * 2) * 3;
  const rippleProgress = t >= 4.68 && t <= 5.32 ? clamp01((t - 4.68) / 0.64) : -1;

  return (
    <g>
      {/* Freundliche Überschrift oben */}
      <g transform={`translate(500, ${88 + (1 - btnEnter) * -20})`} opacity={btnEnter}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fill={COLORS.inkDark}
          fontFamily={TYPOGRAPHY.fontFamily}
          fontWeight={TYPOGRAPHY.weights.bold}
          fontSize={isPortrait ? 50 : 54}
        >
          Danke fürs Zusehen &amp; bis bald!
        </text>
      </g>

      {/* Gemütlicher Ast links unter Komis Landeplatz */}
      <g opacity={btnEnter}>
        <path
          d={`M ${btnX - 360} 364 Q ${btnX - 180} 332 ${btnX - 24} 346`}
          fill="none"
          stroke={COLORS.branchWood}
          strokeWidth={22}
          strokeLinecap="round"
          filter={`url(#${SHADOWS.svgFilterId})`}
        />
        <g transform={`translate(${btnX - 300}, 348) rotate(${-34 + sway})`}>
          <PropRenderer prop="leaf" scale={0.72} />
        </g>
        <g transform={`translate(${btnX - 220}, 356) rotate(${26 - sway})`}>
          <PropRenderer prop="leaf" scale={0.6} />
        </g>
      </g>

      {/* Abonnieren-Button mit Papier-Glocke -> Haken */}
      <g
        transform={`translate(${btnCenterX}, ${btnCenterY}) scale(${btnScale})`}
        opacity={btnEnter}
      >
        <rect
          x={-btnW / 2}
          y={-btnH / 2}
          width={btnW}
          height={btnH}
          rx={52}
          fill={subscribed ? COLORS.sageGreen : COLORS.terracotta}
          filter={`url(#${SHADOWS.svgFilterId})`}
        />
        <rect
          x={-btnW / 2 + 6}
          y={-btnH / 2 + 6}
          width={btnW - 12}
          height={btnH - 12}
          rx={46}
          fill="none"
          stroke="rgba(255, 251, 242, 0.38)"
          strokeWidth={4}
        />

        {/* Links im Button: Papier-Glocke oder Häkchen */}
        <g transform={`translate(${-btnW / 2 + 64}, 0)`}>
          {subscribed ? (
            <path
              d="M -18 2 L -4 16 L 20 -14"
              fill="none"
              stroke={COLORS.cardBg}
              strokeWidth={10}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <g fill={COLORS.cardBg}>
              <path d="M -19 -6 A 19 19 0 0 1 19 -6 L 23 13 L -23 13 Z" />
              <circle cx={0} cy={20} r={6.5} />
            </g>
          )}
        </g>

        <text
          x={-btnW / 2 + 108}
          y={15}
          textAnchor="start"
          fill={COLORS.cardBg}
          fontFamily={TYPOGRAPHY.fontFamily}
          fontWeight={TYPOGRAPHY.weights.bold}
          fontSize={44}
        >
          {subscribed ? "Abonniert!" : "Abonnieren"}
        </text>
      </g>

      {/* Klick-Ripple genau dort, wo Komis Schnabel den Button antippt */}
      {rippleProgress >= 0 && (
        <circle
          cx={btnX + 36}
          cy={btnCenterY - 4}
          r={24 + rippleProgress * 56}
          fill="none"
          stroke={COLORS.honeyOchre}
          strokeWidth={7 * (1 - rippleProgress * 0.5)}
          opacity={(1 - rippleProgress) * 0.85}
        />
      )}

      {/* Komi fliegt ein, winkt und pickt dann auf Abonnieren */}
      <g transform={`translate(${birdX}, ${birdY}) rotate(${peckWave * 14})`}>
        <KomiRig
          scale={1.06}
          wingFlap={wingFlap}
          headTiltDeg={headTilt}
          waveAmount={waveAmount}
          isSpeaking={landed && isSpeaking}
        />
      </g>

      {/* Warme Kanal-Karte unten */}
      {footerEnter > 0.01 && (
        <g
          transform={`translate(500, ${485 + (1 - footerEnter) * 20})`}
          opacity={footerEnter}
        >
          <rect
            x={-350}
            y={-40}
            width={700}
            height={80}
            rx={24}
            fill="rgba(255, 251, 242, 0.96)"
            stroke={COLORS.cardBorder}
            strokeWidth={3}
            filter={`url(#${SHADOWS.svgFilterId})`}
          />
          <rect x={-332} y={-22} width={10} height={44} rx={5} fill={COLORS.terracotta} />
          <text
            x={8}
            y={10}
            textAnchor="middle"
            fill={COLORS.inkDark}
            fontFamily={TYPOGRAPHY.fontFamily}
            fontWeight={TYPOGRAPHY.weights.bold}
            fontSize={30}
          >
            Piep &amp; Klick — Technik einfach verstehen
          </text>
        </g>
      )}
    </g>
  );
};
