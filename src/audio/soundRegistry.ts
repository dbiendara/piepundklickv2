import { z } from "zod";

/**
 * Browser- und Remotion-sichere Sound-Registry (KEINE node:fs / node:path Imports!).
 */

export interface SoundEventDefinition {
  event: string;
  label: string;
  /** Relativer Kenney-Pfad (z. B. "Interface Sounds/Audio/click_001.ogg") oder "synth:<name>" */
  defaultVariant: string;
  /** Kuratierte Liste aus 2–6 passenden Kenney-Varianten und/oder Synth-Optionen */
  candidates: readonly [string, ...string[]];
  /** Standard-Lautstärke (0.05..1.5) */
  defaultVolume: number;
  /** true bei längeren/flächigen Sounds (werden unter Sprache geduckt), false bei kurzen Akzenten */
  duckUnderSpeech: boolean;
}

export const SOUND_REGISTRY = {
  click: {
    event: "click",
    label: "Klick",
    defaultVariant: "Interface Sounds/Audio/click_001.ogg",
    candidates: [
      "Interface Sounds/Audio/click_001.ogg",
      "Interface Sounds/Audio/click_002.ogg",
      "Interface Sounds/Audio/click_003.ogg",
      "UI/Audio/click1.ogg",
      "UI/Audio/mouseclick1.ogg",
    ],
    defaultVolume: 0.78,
    duckUnderSpeech: false,
  },
  toggle_click: {
    event: "toggle_click",
    label: "Schalter-Klick",
    defaultVariant: "Interface Sounds/Audio/toggle_001.ogg",
    candidates: [
      "Interface Sounds/Audio/toggle_001.ogg",
      "Interface Sounds/Audio/toggle_002.ogg",
      "Interface Sounds/Audio/switch_001.ogg",
      "UI/Audio/switch1.ogg",
      "synth:toggle_click",
    ],
    defaultVolume: 0.8,
    duckUnderSpeech: false,
  },
  pop: {
    event: "pop",
    label: "Pop",
    defaultVariant: "Interface Sounds/Audio/pluck_001.ogg",
    candidates: [
      "Interface Sounds/Audio/pluck_001.ogg",
      "Interface Sounds/Audio/pluck_002.ogg",
      "Interface Sounds/Audio/drop_001.ogg",
      "Interface Sounds/Audio/drop_002.ogg",
      "synth:pop_soft",
    ],
    defaultVolume: 0.8,
    duckUnderSpeech: false,
  },
  pop_soft: {
    event: "pop_soft",
    label: "Sanfter Pop",
    defaultVariant: "synth:pop_soft",
    candidates: [
      "synth:pop_soft",
      "Interface Sounds/Audio/pluck_001.ogg",
      "Interface Sounds/Audio/drop_001.ogg",
      "Interface Sounds/Audio/select_001.ogg",
    ],
    defaultVolume: 0.75,
    duckUnderSpeech: false,
  },
  mascot_enter: {
    event: "mascot_enter",
    label: "Maskottchen erscheint",
    defaultVariant: "Interface Sounds/Audio/maximize_001.ogg",
    candidates: [
      "Interface Sounds/Audio/maximize_001.ogg",
      "Interface Sounds/Audio/maximize_004.ogg",
      "Interface Sounds/Audio/open_001.ogg",
      "synth:pop_soft",
      "synth:bird_chirp",
    ],
    defaultVolume: 0.78,
    duckUnderSpeech: false,
  },
  mascot_exit: {
    event: "mascot_exit",
    label: "Maskottchen geht",
    defaultVariant: "Interface Sounds/Audio/minimize_001.ogg",
    candidates: [
      "Interface Sounds/Audio/minimize_001.ogg",
      "Interface Sounds/Audio/minimize_004.ogg",
      "Interface Sounds/Audio/close_001.ogg",
      "Interface Sounds/Audio/back_001.ogg",
    ],
    defaultVolume: 0.72,
    duckUnderSpeech: false,
  },
  success: {
    event: "success",
    label: "Erfolg / Bestätigung",
    defaultVariant: "Interface Sounds/Audio/confirmation_001.ogg",
    candidates: [
      "Interface Sounds/Audio/confirmation_001.ogg",
      "Interface Sounds/Audio/confirmation_002.ogg",
      "Interface Sounds/Audio/confirmation_004.ogg",
      "synth:chime_soft",
      "synth:power_up",
    ],
    defaultVolume: 0.85,
    duckUnderSpeech: false,
  },
  chime_soft: {
    event: "chime_soft",
    label: "Sanfter Klang",
    defaultVariant: "synth:chime_soft",
    candidates: [
      "synth:chime_soft",
      "Interface Sounds/Audio/confirmation_001.ogg",
      "Interface Sounds/Audio/glass_001.ogg",
      "Interface Sounds/Audio/glass_004.ogg",
    ],
    defaultVolume: 0.82,
    duckUnderSpeech: false,
  },
  notification: {
    event: "notification",
    label: "Benachrichtigung",
    defaultVariant: "Interface Sounds/Audio/glass_001.ogg",
    candidates: [
      "Interface Sounds/Audio/glass_001.ogg",
      "Interface Sounds/Audio/glass_004.ogg",
      "Interface Sounds/Audio/bong_001.ogg",
      "Digital Audio/Audio/twoTone1.ogg",
      "synth:signal_ping",
    ],
    defaultVolume: 0.8,
    duckUnderSpeech: false,
  },
  signal_ping: {
    event: "signal_ping",
    label: "Signal-Ping",
    defaultVariant: "synth:signal_ping",
    candidates: [
      "synth:signal_ping",
      "Interface Sounds/Audio/glass_002.ogg",
      "Digital Audio/Audio/twoTone1.ogg",
      "Digital Audio/Audio/pepSound1.ogg",
    ],
    defaultVolume: 0.8,
    duckUnderSpeech: false,
  },
  question: {
    event: "question",
    label: "Frage / Hinweis",
    defaultVariant: "Interface Sounds/Audio/question_001.ogg",
    candidates: [
      "Interface Sounds/Audio/question_001.ogg",
      "Interface Sounds/Audio/question_002.ogg",
      "Interface Sounds/Audio/question_003.ogg",
      "Interface Sounds/Audio/question_004.ogg",
    ],
    defaultVolume: 0.8,
    duckUnderSpeech: false,
  },
  error: {
    event: "error",
    label: "Fehler",
    defaultVariant: "Interface Sounds/Audio/error_001.ogg",
    candidates: [
      "Interface Sounds/Audio/error_001.ogg",
      "Interface Sounds/Audio/error_003.ogg",
      "Interface Sounds/Audio/error_005.ogg",
      "Interface Sounds/Audio/error_007.ogg",
    ],
    defaultVolume: 0.78,
    duckUnderSpeech: false,
  },
  warning: {
    event: "warning",
    label: "Warnung",
    defaultVariant: "Interface Sounds/Audio/error_004.ogg",
    candidates: [
      "Interface Sounds/Audio/error_004.ogg",
      "Interface Sounds/Audio/error_006.ogg",
      "Interface Sounds/Audio/bong_001.ogg",
      "Digital Audio/Audio/lowDown.ogg",
    ],
    defaultVolume: 0.78,
    duckUnderSpeech: false,
  },
  transition: {
    event: "transition",
    label: "Folienübergang",
    defaultVariant: "RPG/Audio/bookFlip1.ogg",
    candidates: [
      "RPG/Audio/bookFlip1.ogg",
      "RPG/Audio/bookFlip2.ogg",
      "Casino/Audio/card-slide-1.ogg",
      "Interface Sounds/Audio/scroll_001.ogg",
      "synth:page_turn",
    ],
    defaultVolume: 0.45,
    duckUnderSpeech: true,
  },
  page_turn: {
    event: "page_turn",
    label: "Umblättern",
    defaultVariant: "RPG/Audio/bookFlip1.ogg",
    candidates: [
      "RPG/Audio/bookFlip1.ogg",
      "RPG/Audio/bookFlip2.ogg",
      "RPG/Audio/bookFlip3.ogg",
      "RPG/Audio/bookOpen.ogg",
      "synth:page_turn",
    ],
    defaultVolume: 0.45,
    duckUnderSpeech: true,
  },
  paper_slide: {
    event: "paper_slide",
    label: "Papier gleitet",
    defaultVariant: "Casino/Audio/card-slide-1.ogg",
    candidates: [
      "Casino/Audio/card-slide-1.ogg",
      "Casino/Audio/card-slide-3.ogg",
      "Casino/Audio/card-slide-5.ogg",
      "Casino/Audio/card-place-1.ogg",
      "synth:page_turn",
    ],
    defaultVolume: 0.55,
    duckUnderSpeech: true,
  },
  paper_shuffle: {
    event: "paper_shuffle",
    label: "Papier rascheln",
    defaultVariant: "Casino/Audio/card-shuffle.ogg",
    candidates: [
      "Casino/Audio/card-shuffle.ogg",
      "Casino/Audio/card-fan-1.ogg",
      "Casino/Audio/card-fan-2.ogg",
      "synth:paper_shuffle",
    ],
    defaultVolume: 0.55,
    duckUnderSpeech: true,
  },
  whoosh: {
    event: "whoosh",
    label: "Whoosh / Schwung",
    defaultVariant: "synth:mail_whoosh",
    candidates: [
      "synth:mail_whoosh",
      "RPG/Audio/cloth1.ogg",
      "RPG/Audio/cloth2.ogg",
      "Casino/Audio/card-shove-1.ogg",
      "Interface Sounds/Audio/scroll_002.ogg",
    ],
    defaultVolume: 0.68,
    duckUnderSpeech: true,
  },
  mail_whoosh: {
    event: "mail_whoosh",
    label: "Post-Whoosh",
    defaultVariant: "synth:mail_whoosh",
    candidates: [
      "synth:mail_whoosh",
      "RPG/Audio/cloth1.ogg",
      "Casino/Audio/card-shove-1.ogg",
      "Casino/Audio/card-slide-2.ogg",
    ],
    defaultVolume: 0.72,
    duckUnderSpeech: true,
  },
  lock_click: {
    event: "lock_click",
    label: "Schloss-Klick",
    defaultVariant: "RPG/Audio/metalClick.ogg",
    candidates: [
      "RPG/Audio/metalClick.ogg",
      "RPG/Audio/metalLatch.ogg",
      "UI/Audio/switch10.ogg",
      "synth:lock_open",
      "synth:vault_click",
    ],
    defaultVolume: 0.85,
    duckUnderSpeech: false,
  },
  lock_open: {
    event: "lock_open",
    label: "Schloss öffnen",
    defaultVariant: "synth:lock_open",
    candidates: [
      "synth:lock_open",
      "RPG/Audio/metalLatch.ogg",
      "RPG/Audio/metalClick.ogg",
    ],
    defaultVolume: 0.85,
    duckUnderSpeech: false,
  },
  door_open: {
    event: "door_open",
    label: "Tür öffnen",
    defaultVariant: "RPG/Audio/doorOpen_1.ogg",
    candidates: [
      "RPG/Audio/doorOpen_1.ogg",
      "RPG/Audio/doorOpen_2.ogg",
      "RPG/Audio/doorClose_1.ogg",
      "synth:door_open",
    ],
    defaultVolume: 0.75,
    duckUnderSpeech: true,
  },
  shield_bump: {
    event: "shield_bump",
    label: "Schutzschild-Klopfen",
    defaultVariant: "synth:shield_bump",
    candidates: [
      "synth:shield_bump",
      "Impact Sounds/Audio/impactSoft_heavy_000.ogg",
      "Impact Sounds/Audio/impactWood_medium_000.ogg",
      "Impact Sounds/Audio/impactGeneric_light_000.ogg",
    ],
    defaultVolume: 0.82,
    duckUnderSpeech: false,
  },
  typing: {
    event: "typing",
    label: "Tippen",
    defaultVariant: "Interface Sounds/Audio/tick_001.ogg",
    candidates: [
      "Interface Sounds/Audio/tick_001.ogg",
      "Interface Sounds/Audio/tick_002.ogg",
      "UI/Audio/click2.ogg",
      "UI/Audio/switch5.ogg",
    ],
    defaultVolume: 0.65,
    duckUnderSpeech: true,
  },
  clock_tick: {
    event: "clock_tick",
    label: "Uhr-Ticken",
    defaultVariant: "synth:clock_tick",
    candidates: [
      "synth:clock_tick",
      "Interface Sounds/Audio/tick_001.ogg",
      "Interface Sounds/Audio/tick_002.ogg",
      "Interface Sounds/Audio/tick_004.ogg",
    ],
    defaultVolume: 0.6,
    duckUnderSpeech: true,
  },
  pencil_write: {
    event: "pencil_write",
    label: "Bleistift schreiben",
    defaultVariant: "synth:pencil_write",
    candidates: [
      "synth:pencil_write",
      "Interface Sounds/Audio/scratch_001.ogg",
      "Interface Sounds/Audio/scratch_002.ogg",
    ],
    defaultVolume: 0.65,
    duckUnderSpeech: true,
  },
  power_up: {
    event: "power_up",
    label: "Aktivierung / Aufladen",
    defaultVariant: "synth:power_up",
    candidates: [
      "synth:power_up",
      "Digital Audio/Audio/powerUp1.ogg",
      "Digital Audio/Audio/powerUp2.ogg",
      "Digital Audio/Audio/powerUp7.ogg",
    ],
    defaultVolume: 0.82,
    duckUnderSpeech: false,
  },
  trash_drop: {
    event: "trash_drop",
    label: "Papierkorb",
    defaultVariant: "synth:trash_drop",
    candidates: [
      "synth:trash_drop",
      "Impact Sounds/Audio/impactSoft_medium_000.ogg",
      "RPG/Audio/dropLeather.ogg",
    ],
    defaultVolume: 0.78,
    duckUnderSpeech: false,
  },
  bird_chirp: {
    event: "bird_chirp",
    label: "Vogel-Zwitschern",
    defaultVariant: "synth:bird_chirp",
    candidates: [
      "synth:bird_chirp",
      "Interface Sounds/Audio/pluck_002.ogg",
    ],
    defaultVolume: 0.88,
    duckUnderSpeech: false,
  },
  dog_bark: {
    event: "dog_bark",
    label: "Hundebellen",
    defaultVariant: "synth:dog_bark",
    candidates: [
      "synth:dog_bark",
      "Impact Sounds/Audio/impactSoft_heavy_001.ogg",
    ],
    defaultVolume: 0.8,
    duckUnderSpeech: false,
  },
  car_pass: {
    event: "car_pass",
    label: "Auto fährt vorbei",
    defaultVariant: "synth:car_pass",
    candidates: [
      "synth:car_pass",
      "Sci-Fi/Audio/spaceEngineLow_000.ogg",
    ],
    defaultVolume: 0.65,
    duckUnderSpeech: true,
  },
  camera_shutter: {
    event: "camera_shutter",
    label: "Kamera-Auslöser",
    defaultVariant: "synth:camera_shutter",
    candidates: [
      "synth:camera_shutter",
      "UI/Audio/switch12.ogg",
      "Interface Sounds/Audio/click_004.ogg",
    ],
    defaultVolume: 0.82,
    duckUnderSpeech: false,
  },
  vault_click: {
    event: "vault_click",
    label: "Tresor-Klick",
    defaultVariant: "synth:vault_click",
    candidates: [
      "synth:vault_click",
      "RPG/Audio/metalClick.ogg",
      "RPG/Audio/metalLatch.ogg",
    ],
    defaultVolume: 0.82,
    duckUnderSpeech: false,
  },
  wrench_ratchet: {
    event: "wrench_ratchet",
    label: "Schraubenschlüssel",
    defaultVariant: "synth:wrench_ratchet",
    candidates: [
      "synth:wrench_ratchet",
      "RPG/Audio/metalClick.ogg",
      "UI/Audio/switch15.ogg",
    ],
    defaultVolume: 0.78,
    duckUnderSpeech: false,
  },
} as const satisfies Record<string, SoundEventDefinition>;

export type RegisteredSoundEvent = keyof typeof SOUND_REGISTRY;

/**
 * Zod-Schema für die wichtigsten Multi-Kandidaten-Events, damit Remotion Studio
 * im Props-Panel automatisch native Dropdown-Auswahlmenüs anzeigt.
 */
export const STUDIO_SOUND_OVERRIDES_SCHEMA = z.object({
  click: z.enum(SOUND_REGISTRY.click.candidates).optional(),
  toggle_click: z.enum(SOUND_REGISTRY.toggle_click.candidates).optional(),
  pop: z.enum(SOUND_REGISTRY.pop.candidates).optional(),
  mascot_enter: z.enum(SOUND_REGISTRY.mascot_enter.candidates).optional(),
  success: z.enum(SOUND_REGISTRY.success.candidates).optional(),
  notification: z.enum(SOUND_REGISTRY.notification.candidates).optional(),
  error: z.enum(SOUND_REGISTRY.error.candidates).optional(),
  transition: z.enum(SOUND_REGISTRY.transition.candidates).optional(),
  paper_slide: z.enum(SOUND_REGISTRY.paper_slide.candidates).optional(),
  whoosh: z.enum(SOUND_REGISTRY.whoosh.candidates).optional(),
  lock_click: z.enum(SOUND_REGISTRY.lock_click.candidates).optional(),
  door_open: z.enum(SOUND_REGISTRY.door_open.candidates).optional(),
  shield_bump: z.enum(SOUND_REGISTRY.shield_bump.candidates).optional(),
});

export type StudioSoundOverrides = z.infer<typeof STUDIO_SOUND_OVERRIDES_SCHEMA>;

export const DEFAULT_STUDIO_SOUND_OVERRIDES: StudioSoundOverrides = {
  click: SOUND_REGISTRY.click.defaultVariant,
  toggle_click: SOUND_REGISTRY.toggle_click.defaultVariant,
  pop: SOUND_REGISTRY.pop.defaultVariant,
  mascot_enter: SOUND_REGISTRY.mascot_enter.defaultVariant,
  success: SOUND_REGISTRY.success.defaultVariant,
  notification: SOUND_REGISTRY.notification.defaultVariant,
  error: SOUND_REGISTRY.error.defaultVariant,
  transition: SOUND_REGISTRY.transition.defaultVariant,
  paper_slide: SOUND_REGISTRY.paper_slide.defaultVariant,
  whoosh: SOUND_REGISTRY.whoosh.defaultVariant,
  lock_click: SOUND_REGISTRY.lock_click.defaultVariant,
  door_open: SOUND_REGISTRY.door_open.defaultVariant,
  shield_bump: SOUND_REGISTRY.shield_bump.defaultVariant,
};

/**
 * Liefert die SoundEventDefinition für ein Event (oder einen sicheren Synth-Fallback).
 */
export function getSoundEventDefinition(event: string): SoundEventDefinition {
  const known = (SOUND_REGISTRY as Record<string, SoundEventDefinition>)[event];
  if (known) {
    return known;
  }
  const fallbackVariant = `synth:${event}`;
  return {
    event,
    label: event,
    defaultVariant: fallbackVariant,
    candidates: [fallbackVariant],
    defaultVolume: 0.8,
    duckUnderSpeech: false,
  };
}
