/**
 * Zentrale Design-Tokens für Piep & Klick (v2 Remotion)
 * 1:1 extrahiert aus v1 style_manifest.json, src/skia/draw.ts & src/skia/props.ts.
 * Jede Komponente und jedes On-Demand-Prop MUSS diese Tokens verwenden!
 */

export const COLORS = {
  // Kanonische v1-Palette (style_manifest.json)
  paperCream: "#FAF5EC",
  paperWarm: "#F3EADF",
  cardBg: "#FFFBF2",
  cardBorder: "#D8CCB8",
  inkDark: "#231F1B",
  inkMuted: "#5C5349",
  terracotta: "#D96B43",
  terracottaDark: "#B8522E",
  sageGreen: "#6B9080",
  sageLight: "#A4C3B2",
  slateBlue: "#4A6FA5",
  slateLight: "#7A9CC6",
  honeyOchre: "#E5A93C",
  honeyLight: "#F5D07A",

  // Erweiterte Papierschnitt- & Himmels-Töne (v1 draw.ts)
  skyTop: "#FFFDF9",
  skyBottom: "#EFE4D2",
  cloudPaper: "#FFFDF8",
  hillFar: "#E6DACA",
  counterBg: "#EEE5D6",
  stickyYellow: "#FFF6DC",
  branchWood: "#9C724E",

  // Komi & Rocco Detail-Töne (v1 props.ts / KomiSvg / RoccoSvg)
  beakLower: "#C88A24",
  roccoFur: "#8E8880",
  roccoEarOuter: "#7E7870",
  roccoBelly: "#EFE6D8",
  roccoCheek: "#F3ECE0",
  roccoBeanie: "#2B2622",
  roccoBeanieCuff: "#3F3934",
  roccoPaw: "#332E29",

  // Technik- & App-Akzente (v1 props.ts)
  slateDark: "#365580",
  lensRing: "#8FAFD4",
  whatsappGreen: "#4E9A6F",
  whatsappBright: "#2BB664",
  dangerRed: "#C84B31",
  white: "#FFFFFF",
} as const;

export const SHADOWS = {
  /** Standard Papierschnitt-Schatten (analog zu v1 withShadow) */
  paperDrop: (dy = 10, blur = 18, alpha = 0.18) =>
    `drop-shadow(${Math.round(dy * 0.35)}px ${dy}px ${blur}px rgba(35, 31, 27, ${alpha}))`,
  boxCard: "0 12px 26px rgba(35, 31, 27, 0.14)",
  boxSubtitle: "0 10px 24px rgba(35, 31, 27, 0.24)",
  svgFilterId: "piep-paper-shadow",
} as const;

export const TYPOGRAPHY = {
  fontFamily: "'Fira Sans', 'DejaVu Sans', system-ui, sans-serif",
  weights: {
    regular: 400,
    semiBold: 600,
    bold: 700,
  },
  landscape: {
    badgeSize: 25,
    headlineSize: 48,
    headlineLineHeight: 1.18,
    keyPointSize: 31,
    keyPointLineHeight: 1.28,
    counterSize: 23,
    subtitleSize: 40,
    subtitleLineHeight: 1.32,
  },
  portrait: {
    badgeSize: 28,
    headlineSize: 52,
    headlineLineHeight: 1.18,
    keyPointSize: 34,
    keyPointLineHeight: 1.28,
    counterSize: 26,
    subtitleSize: 46,
    subtitleLineHeight: 1.32,
  },
} as const;

export const LAYOUT = {
  fps: 60,
  transitionFrames: 36,
  stageWidth: 1000,
  stageHeight: 580,
  landscape: {
    width: 1920,
    height: 1080,
    cardMarginX: 84,
    cardTop: 36,
    stageBox: { x: 110, y: 255, w: 1700, h: 690 },
    subtitleBottom: 42,
    subtitleMaxWidth: 1620,
  },
  portrait: {
    width: 1080,
    height: 1920,
    cardMarginX: 48,
    cardTop: 180,
    stageBox: { x: 40, y: 540, w: 940, h: 840 },
    subtitleBottom: 340,
    subtitleMaxWidth: 920,
  },
  thumbnail: {
    landscape: { width: 1280, height: 720 },
    portrait: { width: 1080, height: 1920 },
  },
} as const;

export const SPRINGS = {
  /** Sanftes Papierschnitt-Einschweben (kein hektisches Wackeln für 60+) */
  gentle: { damping: 16, stiffness: 120, mass: 0.9 },
  /** Lebendiger Pop für Props, Badges und Komi-Landung */
  pop: { damping: 12, stiffness: 180, mass: 0.75 },
  /** Präzises Einrasten für mechanische Props (Schloss, Schalter, Deckel) */
  snap: { damping: 14, stiffness: 240, mass: 0.65 },
  /** Weiche Kamerabewegung / Fokus-Wechsel */
  camera: { damping: 22, stiffness: 90, mass: 1.1 },
} as const;

export const STROKE = {
  thin: 3,
  normal: 4.5,
  thick: 6,
  radiusCard: 26,
  radiusProp: 18,
} as const;

export type VideoFormat = "landscape" | "portrait";
