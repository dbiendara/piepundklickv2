import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, type VideoFormat } from "../../theme/theme";

interface PaperBackgroundProps {
  format?: VideoFormat;
}

/**
 * Lebendiger 60-FPS-Papierschnitt-Hintergrund für 16:9 (1920×1080) und 9:16 (1080×1920).
 * Läuft kontinuierlich über den globalen Frame ohne Sprünge zwischen Folien.
 */
export const PaperBackground: React.FC<PaperBackgroundProps> = ({ format }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const isPortrait = format ? format === "portrait" : height > width;

  // Sanfte Parallax-Bewegung für die 3 Papierhügel
  const driftFar = Math.sin(t * 0.32) * 16;
  const driftMid = Math.cos(t * 0.38) * 22;
  const driftNear = Math.sin(t * 0.45) * 28;
  const sunPulse = 1 + Math.sin(t * 0.9) * 0.028;

  // Sonne
  const sunX = isPortrait ? width * 0.8 : width * 0.84;
  const sunY = isPortrait ? height * 0.22 : height * 0.29;
  const sunOuterR = isPortrait ? 105 : 124;
  const sunInnerR = isPortrait ? 74 : 88;

  // Ferner 3er-Vogelschwarm (ruhiges Gleiten am Himmel)
  const flockSpan = width + 420;
  const flockBaseX = width + 180 - ((t * 34) % flockSpan);
  const flockBaseY = isPortrait ? height * 0.19 : height * 0.22;
  const flockOffsets = [
    { dx: 0, dy: 0, s: 1.0, phase: 0 },
    { dx: 42, dy: -18, s: 0.82, phase: 1.3 },
    { dx: 76, dy: 12, s: 0.72, phase: 2.5 },
  ];

  // 3 ziehende Papierwolken vor der Sonne
  const span = width + 560;
  const clouds = isPortrait
    ? [
        { startOffset: width * 0.12, speed: 20, y: height * 0.25, scale: 0.95, alpha: 0.86 },
        { startOffset: width * 0.62, speed: 15, y: height * 0.31, scale: 0.82, alpha: 0.74 },
        { startOffset: width * 0.9, speed: 26, y: height * 0.18, scale: 0.7, alpha: 0.68 },
      ]
    : [
        { startOffset: width * 0.14, speed: 24, y: height * 0.27, scale: 1.06, alpha: 0.86 },
        { startOffset: width * 0.62, speed: 17, y: height * 0.34, scale: 0.88, alpha: 0.74 },
        { startOffset: width * 0.92, speed: 30, y: height * 0.23, scale: 0.75, alpha: 0.68 },
      ];

  // Hügel-Basislinie
  const baseY = isPortrait ? height * 0.79 : height * 0.74;

  // Vorbeitreibendes Salbei-Blatt
  const leafCycle = (t + 5) % 18;
  const showLeaf = leafCycle < 10;
  const leafU = leafCycle / 10;
  const leafX = -60 + leafU * (width + 120);
  const leafY = baseY - 40 + Math.sin(leafU * Math.PI * 2.5) * 32 + leafU * 55;
  const leafAlpha = showLeaf ? 0.38 * Math.sin(leafU * Math.PI) : 0;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 28% 20%, ${COLORS.skyTop} 0%, ${COLORS.paperCream} 58%, ${COLORS.skyBottom} 100%)`,
        overflow: "hidden",
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <filter id="hill-paper-shadow" x="-5%" y="-20%" width="110%" height="140%">
            <feDropShadow dx="0" dy="-5" stdDeviation="8" floodColor={COLORS.inkDark} floodOpacity="0.08" />
          </filter>
        </defs>

        {/* Warme Honig-Sonne */}
        <g transform={`translate(${sunX}, ${sunY}) scale(${sunPulse})`}>
          <circle r={sunOuterR} fill={COLORS.honeyLight} opacity={0.44} />
          <circle r={sunInnerR} fill={COLORS.honeyOchre} opacity={0.26} />
        </g>

        {/* Ferner 3er-Vogelschwarm */}
        <g opacity={0.28}>
          {flockOffsets.map((b, idx) => {
            const bx = flockBaseX + b.dx;
            const by = flockBaseY + b.dy + Math.sin(t * 1.4 + b.phase) * 8;
            const flap = Math.sin(t * 6.5 + b.phase) * 7;
            return (
              <g key={idx} transform={`translate(${bx}, ${by}) scale(${b.s})`}>
                <path
                  d={`M -18 ${flap} Q -9 ${-10 - flap * 0.3} 0 0 Q 9 ${-10 - flap * 0.3} 18 ${flap}`}
                  fill="none"
                  stroke={COLORS.inkMuted}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </g>

        {/* 3 ziehende Papierwolken vor der Sonne */}
        {clouds.map((cl, idx) => {
          const cx = ((cl.startOffset + t * cl.speed) % span) - 280;
          return (
            <g
              key={idx}
              transform={`translate(${cx}, ${cl.y}) scale(${cl.scale})`}
              opacity={cl.alpha}
            >
              <ellipse cx={4} cy={10} rx={118} ry={36} fill="rgba(35, 31, 27, 0.045)" />
              <ellipse cx={0} cy={6} rx={112} ry={34} fill={COLORS.cloudPaper} />
              <ellipse cx={-44} cy={-10} rx={62} ry={34} fill={COLORS.cloudPaper} />
              <ellipse cx={26} cy={-16} rx={74} ry={38} fill={COLORS.cloudPaper} />
              <ellipse cx={76} cy={-2} rx={48} ry={26} fill={COLORS.cloudPaper} />
            </g>
          );
        })}

        {/* 3 Parallax-Papierschnitt-Hügel mit weichem Schnittkanten-Schatten */}
        <g transform={`translate(${driftFar}, 0)`} filter="url(#hill-paper-shadow)">
          <path
            d={`M -140 ${baseY + 40} Q ${width * 0.28} ${baseY - 70}, ${width * 0.56} ${baseY + 10} Q ${width * 0.82} ${baseY + 25}, ${width + 140} ${baseY - 20} L ${width + 140} ${height + 100} L -140 ${height + 100} Z`}
            fill={COLORS.hillFar}
          />
        </g>
        <g transform={`translate(${driftMid}, 0)`} opacity={0.72} filter="url(#hill-paper-shadow)">
          <path
            d={`M -140 ${baseY + 92} Q ${width * 0.36} ${baseY + 5}, ${width * 0.72} ${baseY + 80} Q ${width * 0.86} ${baseY + 100}, ${width + 140} ${baseY + 55} L ${width + 140} ${height + 100} L -140 ${height + 100} Z`}
            fill={COLORS.sageLight}
          />
        </g>
        <g transform={`translate(${driftNear}, 0)`} filter="url(#hill-paper-shadow)">
          <path
            d={`M -140 ${baseY + 150} Q ${width * 0.25} ${baseY + 95}, ${width * 0.58} ${baseY + 145} Q ${width * 0.82} ${baseY + 160}, ${width + 140} ${baseY + 115} L ${width + 140} ${height + 100} L -140 ${height + 100} Z`}
            fill={COLORS.paperWarm}
          />
        </g>

        {/* Vorbeitreibendes Salbei-Blatt */}
        {showLeaf && (
          <g
            transform={`translate(${leafX}, ${leafY}) rotate(${-20 + Math.sin(t * 2.2) * 24}) scale(${isPortrait ? 0.62 : 0.55})`}
            opacity={leafAlpha}
          >
            <path d="M -52 0 Q 0 -34 52 0 Q 0 34 -52 0 Z" fill={COLORS.sageGreen} />
            <line
              x1={-40}
              y1={0}
              x2={40}
              y2={0}
              stroke={COLORS.sageLight}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
