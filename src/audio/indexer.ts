import fs from "node:fs";
import path from "node:path";
import { CONFIG } from "../config.js";

const AUDIO_EXTENSIONS = new Set([".ogg", ".wav", ".mp3"]);

export interface KenneyIndexEntry {
  /** Relativer Pfad mit Forward-Slashes, z. B. "Interface Sounds/Audio/click_001.ogg" */
  id: string;
  /** Absoluter Dateisystempfad */
  absPath: string;
  /** Oberster Pack-Ordner, z. B. "Interface Sounds" */
  pack: string;
  /** Dateiname ohne Erweiterung, z. B. "click_001" */
  name: string;
  /** Dateiendung in Kleinbuchstaben, z. B. ".ogg" */
  ext: string;
  /** Such-Tokens aus Packname und Dateiname */
  tags: string[];
}

function tokenize(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9äöüß]+/i)
    .filter((token) => token.length > 0 && token !== "audio");
}

function walkAudioFiles(dir: string, out: string[]): void {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkAudioFiles(fullPath, out);
      continue;
    }
    if (!entry.isFile()) {
      continue;
    }
    // Preview.ogg (case-insensitive) an Pack-Wurzeln und Unterordnern ignorieren
    if (entry.name.toLowerCase() === "preview.ogg") {
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (AUDIO_EXTENSIONS.has(ext)) {
      out.push(fullPath);
    }
  }
}

/**
 * Scannt die Kenney.nl Soundbibliothek rekursiv nach .ogg, .wav und .mp3 Dateien.
 * Ignoriert Preview.ogg (case-insensitive).
 */
export function indexKenneyLibrary(baseDir: string = CONFIG.kenneySfxDir): KenneyIndexEntry[] {
  const root = path.resolve(baseDir);
  if (!fs.existsSync(root)) {
    return [];
  }

  const files: string[] = [];
  walkAudioFiles(root, files);

  const entries: KenneyIndexEntry[] = files.map((absPath) => {
    const rel = path.relative(root, absPath).split(path.sep).join("/");
    const parts = rel.split("/");
    const pack = parts.length > 1 ? parts[0] : "Root";
    const ext = path.extname(absPath).toLowerCase();
    const name = path.basename(absPath, path.extname(absPath));
    const tags = Array.from(new Set([...tokenize(pack), ...tokenize(name)]));

    return {
      id: rel,
      absPath,
      pack,
      name,
      ext,
      tags,
    };
  });

  entries.sort((a, b) => a.id.localeCompare(b.id));
  return entries;
}

/**
 * Durchsucht den Kenney-Index nach einem Suchbegriff (Tokens gegen ID, Name, Pack, Tags).
 */
export function searchKenneySounds(
  query: string,
  index: KenneyIndexEntry[]
): KenneyIndexEntry[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return [...index];
  }

  const tokens = tokenize(trimmed);
  if (tokens.length === 0) {
    return [...index];
  }

  const scoredAll: Array<{ entry: KenneyIndexEntry; score: number }> = [];
  const scoredAny: Array<{ entry: KenneyIndexEntry; score: number }> = [];

  for (const entry of index) {
    const idLower = entry.id.toLowerCase();
    const nameLower = entry.name.toLowerCase();
    const packLower = entry.pack.toLowerCase();

    let matchedTokens = 0;
    let score = 0;

    if (idLower === trimmed || nameLower === trimmed) {
      score += 100;
    }

    for (const token of tokens) {
      let tokenScore = 0;
      if (nameLower === token) {
        tokenScore = 30;
      } else if (nameLower.includes(token)) {
        tokenScore = 20;
      } else if (entry.tags.includes(token)) {
        tokenScore = 15;
      } else if (packLower.includes(token)) {
        tokenScore = 10;
      } else if (idLower.includes(token)) {
        tokenScore = 8;
      }

      if (tokenScore > 0) {
        matchedTokens += 1;
        score += tokenScore;
      }
    }

    if (matchedTokens === tokens.length) {
      scoredAll.push({ entry, score });
    } else if (matchedTokens > 0) {
      scoredAny.push({ entry, score: score + matchedTokens * 5 });
    }
  }

  const results = scoredAll.length > 0 ? scoredAll : scoredAny;
  results.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  return results.map((item) => item.entry);
}
