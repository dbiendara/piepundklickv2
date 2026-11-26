import { z } from "zod";

/**
 * Alle bekannten semantischen Sound-Events (v1-kompatibel + v2-Erweiterungen).
 * Neue/unbekannte Events sind als beliebiger String ebenfalls erlaubt (Fallback-Synthese).
 */
export const KnownSfxEventSchema = z.enum([
  "click",
  "toggle_click",
  "pop",
  "pop_soft",
  "mascot_enter",
  "mascot_exit",
  "success",
  "chime_soft",
  "notification",
  "signal_ping",
  "question",
  "error",
  "warning",
  "transition",
  "page_turn",
  "paper_slide",
  "paper_shuffle",
  "whoosh",
  "mail_whoosh",
  "lock_click",
  "lock_open",
  "door_open",
  "shield_bump",
  "typing",
  "clock_tick",
  "pencil_write",
  "power_up",
  "trash_drop",
  "bird_chirp",
  "dog_bark",
  "car_pass",
  "camera_shutter",
  "vault_click",
  "wrench_ratchet",
]);

export type KnownSfxEvent = z.infer<typeof KnownSfxEventSchema>;

export const SfxCueSchema = z.object({
  /** Semantisches Sound-Event (z. B. "pop", "lock_click", "bird_chirp") */
  name: z.string().min(1),
  /** Zeitpunkt relativ zum Folienbeginn in Sekunden */
  at_sec: z.number().min(0),
  /** Relative Lautstärke (0.05 bis 1.5, Standard: 0.85) */
  volume: z.number().min(0.05).max(1.5).optional(),
  /** Optionale direkte Varianten-Auswahl (relativer Kenney-Pfad oder "synth:<name>") */
  variant: z.string().optional(),
});

export type SfxCue = z.infer<typeof SfxCueSchema>;

/**
 * Prop-Zustände für die dynamische Prop- & Objekt-Engine (Rigging).
 */
export const PropStateSchema = z.enum([
  "idle",
  "closed",
  "open",
  "locked",
  "unlocked",
  "active",
  "alert",
  "success",
  "charging",
  "empty",
  "full",
  "speaking",
  "waving",
  "pecking",
  "scared",
  "sneaking",
]);

export type PropState = z.infer<typeof PropStateSchema>;

export const StageElementSchema = z.object({
  /** Prop-Name aus assets/props/registry.ts (z. B. "padlock", "laptop", "trash_bin", "bird") */
  prop: z.string().min(1),
  /** Einblend-Zeitpunkt in Sekunden relativ zum Folienbeginn */
  at: z.number().min(0).default(0),
  /** Bewegungsdauer in Sekunden */
  dur: z.number().positive().default(0.8),
  /** Optionaler Ausblend-Zeitpunkt in Sekunden */
  exit_at: z.number().min(0).optional(),
  /** Startposition auf der 1000×580 Bühne */
  from: z.tuple([z.number(), z.number()]).default([500, 300]),
  /** Optionale Zielposition auf der 1000×580 Bühne */
  to: z.tuple([z.number(), z.number()]).optional(),
  /** Skalierung (1.0 = Standardgröße) */
  scale: z.number().positive().default(1),
  /** Z-Index für saubere Tiefenstaffelung */
  z_index: z.number().int().default(10),
  /** Start-/Zielrotation in Grad */
  rotate_from: z.number().default(0),
  rotate_to: z.number().optional(),
  /** Kontinuierliche Grundbewegung */
  motion: z.enum(["none", "pop", "sway", "spin", "float", "breathe"]).default("pop"),
  /** Initialer Prop-Zustand vor action_at */
  initial_state: PropStateSchema.optional(),
  /** Ziel-Zustand ab action_at (z. B. Schloss schnappt auf, Deckel öffnet sich) */
  state: PropStateSchema.optional(),
  /** Zeitpunkt in Sekunden, wann die Prop-Zustandsänderung ausgelöst wird */
  action_at: z.number().min(0).optional(),
  /** Optionales Label/Text innerhalb eines Props (z. B. Laptop-Screen, Sticky-Note, Chat-Blase) */
  label: z.string().optional(),
  /** Spiegelt das Prop horizontal */
  flip_x: z.boolean().optional(),
});

export type StageElement = z.infer<typeof StageElementSchema>;

export const CameraKeyframeSchema = z.object({
  at_sec: z.number().min(0),
  zoom: z.number().min(0.8).max(1.8).default(1),
  focus_x: z.number().min(0).max(1000).default(500),
  focus_y: z.number().min(0).max(580).default(290),
});

export type CameraKeyframe = z.infer<typeof CameraKeyframeSchema>;

export const SlideSchema = z.object({
  id: z.string().min(1),
  role: z
    .enum(["intro", "hook", "analogy", "explain", "step", "warning", "summary", "outro"])
    .default("explain"),
  badge: z.string().optional(),
  headline: z.string().min(1),
  key_point: z.string().optional(),
  narration: z.string().min(1),
  scene: z.string().default("custom_stage"),
  elements: z.array(StageElementSchema).max(16).optional(),
  sfx: z.array(SfxCueSchema).max(8).optional(),
  camera: z.array(CameraKeyframeSchema).optional(),
  include_in_short: z.boolean().optional(),
  short_only: z.boolean().optional(),
  pause_after_sec: z.number().min(0).max(5).optional(),
  show_card: z.boolean().default(true),
});

export type SlideInput = z.infer<typeof SlideSchema>;

export const ThumbnailSchema = z.object({
  badge: z.string().default("EINFACH ERKLÄRT"),
  title: z.string().min(1),
  subtitle: z.string().default(""),
  scene: z.string().default("phone_door_analogy"),
  elements: z.array(StageElementSchema).optional(),
});

export const YoutubeMetaSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  tags: z.array(z.string()).default([]),
  short_title: z.string().optional(),
  short_description: z.string().optional(),
});

export const ManifestSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9_-]+$/, "Slug darf nur Kleinbuchstaben, Ziffern, - und _ enthalten"),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  topic: z.string().min(1),
  language: z.string().default("de-DE"),
  voice: z.string().default("Sulafat"),
  voice_style: z.string().optional(),
  subtitles: z.boolean().default(true),
  brand_intro: z.boolean().default(true),
  brand_outro: z.boolean().default(true),
  length_mode: z.enum(["short", "standard", "long"]).default("standard"),
  short_portrait_mode: z.boolean().default(false),
  formats: z.array(z.enum(["landscape", "portrait"])).default(["landscape", "portrait"]),
  /** Optionale globale Sound-Auswahl pro Event-Typ (Req 6.2) */
  sound_overrides: z.record(z.string(), z.string()).default({}),
  /** Variation bei wiederholten Events: "fixed" oder "round-robin" */
  sound_variation_mode: z.enum(["fixed", "round-robin"]).default("fixed"),
  thumbnail: ThumbnailSchema.optional(),
  youtube: YoutubeMetaSchema.optional(),
  slides: z.array(SlideSchema).min(1).max(40),
});

export type ProjectManifest = z.infer<typeof ManifestSchema>;

export interface SubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface CompiledSfxCue {
  id: string;
  event: string;
  atFrame: number;
  volume: number;
  /** Relativer Pfad unter public/sfx/ für staticFile() */
  resolvedFile: string;
  /** Original-Kandidat-ID (Kenney-Pfad oder synth:...) */
  variantId: string;
  /** Ob dieser Sound unter Sprache geduckt werden soll */
  duckUnderSpeech: boolean;
}

export interface CompiledSlide {
  id: string;
  index: number;
  role: SlideInput["role"];
  badge?: string;
  headline: string;
  key_point?: string;
  narration: string;
  scene: string;
  elements?: StageElement[];
  camera?: CameraKeyframe[];
  show_card: boolean;
  include_in_short?: boolean;
  short_only?: boolean;
  /** Startframe in der Gesamtkomposition (60 FPS) */
  startFrame: number;
  /** Dauer dieser Folie in Frames (60 FPS) */
  durationFrames: number;
  /** Frame-Offset, an dem die Sprache beginnt */
  speechStartFrame: number;
  /** Frame-Offset, an dem die Sprache endet */
  speechEndFrame: number;
  /** Relativer Pfad unter public/ (z. B. "projects/demo/audio/01.wav" oder "brand/greeting_sulafat.wav") */
  audioFile?: string;
  subtitles: SubtitleCue[];
  sfx: CompiledSfxCue[];
}

export interface CompiledProject {
  slug: string;
  title: string;
  subtitle?: string;
  topic: string;
  fps: number;
  transitionFrames: number;
  subtitlesEnabled: boolean;
  totalFramesLandscape: number;
  totalFramesPortrait: number;
  slidesLandscape: CompiledSlide[];
  slidesPortrait: CompiledSlide[];
  soundOverrides: Record<string, string>;
  /** Mapping von Event-Name -> aufgelöste Kandidaten (variantId -> public/sfx/... Pfad) für Live-Wechsel im Studio */
  sfxCatalog: Record<string, Record<string, string>>;
  thumbnail?: z.infer<typeof ThumbnailSchema>;
  youtube?: z.infer<typeof YoutubeMetaSchema>;
}
