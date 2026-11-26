# Piep & Klick v2 (Remotion 60-FPS Erklärvideo-Pipeline)

Moderne, modulare **60-FPS Papierschnitt-Bilderbuch**-Erklärvideo-Pipeline für **Piep & Klick** auf Basis von **Remotion (React + TypeScript)**, **Gemini 3.8 Flash TTS (`Sulafat`)**, **On-Demand Rigged Props** und einer **automatischen Sound-Engine** (Kenney.nl Soundbibliothek + prozedurale Synthese).

## Highlights gegenüber v1
- **Echte Remotion-Engine (60 FPS):** `spring()`-Physik, modulare mehrteilige SVG-Props mit Zuständen (`locked -> unlocked`, `closed -> open`, `sneaking -> scared`, `speaking`, `waving`), weiche Kamera-Keyframes und kontinuierlicher Papierschnitt-Hintergrund.
- **1:1 Marken-Kontinuität:** Exakte v1-Farbpalette (`src/theme/theme.ts`), lokale `Fira Sans`-Fonts, vertraute Maskottchen **Komi** (Rotkehlchen) & **Rocco** (Waschbär), warmes Hochdeutsch per „Du“ (`Sulafat`).
- **On-Demand Prop-Engine (`assets/props/`):** Fehlt ein Prop für ein neues Skript, wird es sauber als mehrteilige SVG-React-Komponente unter `assets/props/objects/` generiert und in `assets/props/registry.ts` registriert.
- **Automatische Sound-Engine (`src/audio/`):** Indiziert die lokale Kenney.nl-Soundbibliothek, normalisiert alle Effekte auf `-22 LUFS` (48 kHz Stereo WAV), duckt lange SFX automatisch unter Voiceover und fällt für Spezialklänge (`bird_chirp` etc.) auf prozedurale Synthese zurück.
- **Interaktive Sound-Auswahl & Studio-Vorschau:** Vor dem finalen Rendering öffnet `studio` den **Remotion Studio**-Editor — inklusive Live-Dropdowns im Props-Panel zum Testen alternativer Sound-Varianten (`soundOverrides`).

## Voraussetzungen
- Node.js 20+
- `ffmpeg`, `ffprobe` (und optional `ffplay`/`paplay` zum Vorhören in `sfx-pick`)
- Umgebungsvariable `GEMINI_API_KEY` in `.env` (für echte Sprachausgabe; `--silent-preview` funktioniert komplett offline ohne API-Key)

## Schnellstart (Demo-Projekt `demo_passkeys`)

```bash
# 1. Manifest prüfen (inkl. Prop- & SFX-Check)
npm run cli -- validate projects/demo_passkeys/manifest.json

# 2. Voiceover erzeugen (oder --silent-preview ohne API-Aufruf testen)
npm run cli -- tts projects/demo_passkeys/manifest.json --silent-preview

# 3. Projekt vorbereiten & Remotion Studio öffnen (Pflicht-Review vor Render!)
npm run cli -- studio projects/demo_passkeys/manifest.json

# 4. Finale Videos (16:9 + 9:16 @ 60 FPS), SRT-Untertitel, Thumbnails & YouTube-Paket rendern
npm run cli -- render projects/demo_passkeys/manifest.json --format both
```

## CLI-Befehle (`npm run cli -- <befehl>`)

| Befehl | Beschreibung |
| :--- | :--- |
| `init <slug> --title "..." --topic "..."` | Legt ein neues Projekt unter `projects/<slug>/manifest.json` an |
| `validate <manifest>` | Validiert das Manifest per Zod, prüft alle Props gegen `assets/props/registry.ts` und listet fehlende Props & SFX-Hinweise auf |
| `tts <manifest> [--force] [--silent-preview]` | Erzeugt deutsches Voiceover (Gemini 3.8 Flash TTS, `Sulafat`, `-16 LUFS`, SHA-256-Cache in `build/audio/`) |
| `prepare <manifest>` | Kompiliert `build/compiled_slides.json` (inkl. Brand-Intro/Outro), löst & normalisiert alle SFX, kopiert Projekt-Audio nach `public/` und schreibt `public/active_project.json` |
| `sfx-index` | Zeigt eine Übersicht aller indizierten Kenney.nl-Soundpacks & Dateianzahl |
| `sfx-pick <manifest> [event] [--set e=v]` | Zeigt alternative Sound-Kandidaten für Events im Manifest, erlaubt Vorhören (`ffplay`/`paplay`) und speichert `sound_overrides` im Manifest |
| `studio <manifest> [--port 3000]` | Führt `prepare` aus und startet Remotion Studio (`16:9`, `9:16`, Thumbnails & Live-Sound-Dropdowns) |
| `thumbnail <manifest> [--format ...]` | Rendert `1280×720` (16:9) und/oder `1080×1920` (9:16) Vorschaubilder in `projects/<slug>/output/` |
| `render <manifest> [--format ...]` | Führt `prepare` aus, exportiert `.srt`, rendert 60-FPS-MP4s, Thumbnails, `<slug>_youtube.md` (mit `00:00` Kapitelmarken) und synchronisiert nach Obsidian |

## Projektstruktur

```text
piepundklick-v2/
├── assets/
│   ├── props/                 # Rigged SVG-Props (mascots/, objects/, registry.ts)
│   ├── generated_sfx/         # Prozedural erzeugte Fallback-SFX (Cache)
│   └── cache/sfx_norm/        # Auf -22 LUFS normalisierte SFX (Cache)
├── projects/
│   └── demo_passkeys/         # Demo-Projekt (manifest.json, build/, output/)
├── public/
│   ├── brand/                 # Gecachte Brand-Audio-Dateien (Sulafat)
│   ├── fonts/                 # Lokale Fira Sans TTFs
│   ├── projects/              # Gestagte Projekt-Voiceover für Remotion
│   ├── sfx/                   # Gestagte normalisierte SFX für Remotion
│   └── active_project.json    # Aktives kompiliertes Projekt für Studio/Render
└── src/
    ├── audio/                 # Kenney-Indexer, Sound-Registry, Normalizer, Resolver, Synth
    ├── cli/                   # CLI-Befehle (init, validate, tts, prepare, sfxPick, studio, render, obsidian)
    ├── remotion/              # Remotion-Kompositionen, Szenen, Kamera, PaperCard, SfxTrack
    ├── schema/                # Zod-Manifest-Schema & CompiledProject-Typen
    └── theme/                 # Kanonische Piep & Klick Design-Tokens
```
