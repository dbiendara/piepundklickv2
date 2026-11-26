import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "../config";
import type { ProjectManifest } from "../schema/manifest";

export interface InitOptions {
  slug: string;
  title?: string;
  topic?: string;
  force?: boolean;
}

export function initProject(options: InitOptions): string {
  const slug = options.slug.trim().toLowerCase();
  if (!/^[a-z0-9_-]{2,}$/.test(slug)) {
    throw new Error(
      `Ungültiger Slug '${slug}'. Erlaubt sind Kleinbuchstaben, Ziffern, '-' und '_' (mind. 2 Zeichen).`,
    );
  }

  const title = (options.title || `${slug} einfach erklärt`).trim();
  const topic = (options.topic || title).trim();
  const projectDir = path.join(CONFIG.projectsDir, slug);
  const manifestPath = path.join(projectDir, "manifest.json");

  if (fs.existsSync(manifestPath) && !options.force) {
    throw new Error(
      `Manifest existiert bereits: ${manifestPath} (nutze --force zum Überschreiben)`,
    );
  }

  fs.mkdirSync(projectDir, { recursive: true });

  const starter: ProjectManifest = {
    slug,
    title,
    subtitle: "Schritt für Schritt verständlich erklärt",
    topic,
    language: "de-DE",
    voice: CONFIG.tts.defaultVoice,
    subtitles: true,
    brand_intro: true,
    brand_outro: true,
    length_mode: "standard",
    short_portrait_mode: false,
    formats: ["landscape", "portrait"],
    sound_overrides: {},
    sound_variation_mode: "fixed",
    thumbnail: {
      badge: "EINFACH ERKLÄRT",
      title: title.slice(0, 28),
      subtitle: "Ganz in Ruhe verstehen",
      scene: "phone_door_analogy",
    },
    youtube: {
      title: `${title} | Piep & Klick`,
      description: `In diesem Video von Piep & Klick erklären wir dir das Thema „${topic}“ ganz in Ruhe, Schritt für Schritt und ohne Fachchinesisch.`,
      tags: [topic, "einfach erklärt", "Technik einfach verstehen", "Piep und Klick"],
      short_title: `${title} #Shorts`,
      short_description: `${topic} einfach und in Ruhe erklärt — das komplette Video findest du auf unserem Kanal Piep & Klick! #Shorts #PiepUndKlick`,
    },
    slides: [
      {
        id: "01_intro",
        role: "intro",
        badge: "Einfach erklärt",
        headline: title,
        key_point: "Ganz in Ruhe und ohne Fachchinesisch.",
        narration:
          "Heute schauen wir uns dieses Thema gemeinsam in Ruhe an. Keine Sorge, wir erklären dir jeden einzelnen Schritt ganz einfach und verständlich.",
        scene: "phone_door_analogy",
        sfx: [{ name: "pop", at_sec: 0.5, volume: 0.75 }],
        show_card: true,
        include_in_short: true,
      },
      {
        id: "02_erklaerung",
        role: "explain",
        badge: "So funktioniert es",
        headline: "Der einfache Alltagsvergleich",
        key_point: "Wie ein sicherer Schlüssel zu deiner Haustür.",
        narration:
          "Stell dir vor, das Ganze funktioniert wie ein gut geordneter Schlüsselbund. Alles liegt sicher an einem festen Platz, und du findest es sofort wieder.",
        scene: "custom_stage",
        elements: [
          {
            prop: "padlock",
            at: 0.4,
            dur: 0.8,
            from: [500, 310],
            scale: 1.15,
            z_index: 10,
            rotate_from: 0,
            motion: "pop",
            initial_state: "locked",
            state: "unlocked",
            action_at: 3.2,
          },
          {
            prop: "komi",
            at: 1.0,
            dur: 0.8,
            from: [180, 390],
            to: [240, 390],
            scale: 0.9,
            z_index: 15,
            rotate_from: 0,
            motion: "float",
            state: "speaking",
          },
        ],
        sfx: [
          { name: "mascot_enter", at_sec: 1.0, volume: 0.7 },
          { name: "lock_open", at_sec: 3.2, volume: 0.85 },
        ],
        show_card: true,
        include_in_short: true,
      },
      {
        id: "03_fazit",
        role: "summary",
        badge: "Kurz gemerkt",
        headline: "Das Wichtigste auf einen Blick",
        key_point: "Schritt für Schritt sicher unterwegs.",
        narration:
          "Prima, jetzt weißt du das Wichtigste. Du kannst dir dieses Video jederzeit noch einmal in Ruhe anschauen.",
        scene: "generic_summary",
        sfx: [{ name: "success", at_sec: 0.6, volume: 0.8 }],
        show_card: true,
        include_in_short: true,
      },
    ],
  };

  fs.writeFileSync(manifestPath, JSON.stringify(starter, null, 2) + "\n", "utf-8");
  return manifestPath;
}
