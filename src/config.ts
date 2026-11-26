import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PROJECT_ROOT = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(PROJECT_ROOT, ".env") });

export const CONFIG = {
  projectRoot: PROJECT_ROOT,
  publicDir: path.join(PROJECT_ROOT, "public"),
  publicSfxDir: path.join(PROJECT_ROOT, "public", "sfx"),
  publicProjectsDir: path.join(PROJECT_ROOT, "public", "projects"),
  publicBrandDir: path.join(PROJECT_ROOT, "public", "brand"),
  activeProjectJson: path.join(PROJECT_ROOT, "public", "active_project.json"),
  projectsDir: path.join(PROJECT_ROOT, "projects"),
  propsDir: path.join(PROJECT_ROOT, "assets", "props"),
  generatedSfxDir: path.join(PROJECT_ROOT, "assets", "generated_sfx"),
  customSfxDir: path.join(PROJECT_ROOT, "assets", "custom_sfx"),
  normalizedSfxCacheDir: path.join(PROJECT_ROOT, "assets", "cache", "sfx_norm"),
  kenneySfxDir:
    process.env.KENNEY_SFX_DIR ||
    "/home/dennis/Videos/Piep & Klick/Soundbibliothek/Kenny.nl",
  obsidianVideoscriptsDir:
    process.env.OBSIDIAN_VIDEOSCRIPTS_DIR ||
    "/home/dennis/Dokumente/ObsidianVault/DennisVaullt/Piep & Klick/Videoscripts",
  tts: {
    model: "gemini-3.8-flash-tts",
    defaultVoice: "Sulafat",
    defaultStyle:
      "Sprich in einem sehr warmen, freundlichen, ruhigen und gut verständlichen Hochdeutsch. Geduldig, natürlich, auf Augenhöhe mit älteren Menschen, klare Pausen zwischen den Sätzen, keine Hektik.",
    targetLufs: -16,
  },
  audio: {
    sampleRate: 48000,
    channels: 2,
    sfxTargetLufs: -22,
    defaultSfxVolume: 0.85,
    pageTurnVolume: 0.45,
    duckingMultiplier: 0.55,
  },
  video: {
    fps: 60,
    transitionFrames: 36, // 0.6s @ 60fps
    leadInSec: 0.65,
    tailPauseSec: 1.1,
    minSlideDurationSec: 4.5,
  },
} as const;
