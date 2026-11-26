---
name: piepundklick-v2
description: >-
  Erstellt einfach verständliche, seniorenfreundliche 60-FPS-Erklärvideos für „Piep & Klick“
  mit der neuen Remotion-Pipeline (v2): Papierschnitt-Bilderbuch-Stil, rigged SVG-Props inkl.
  On-Demand-Prop-Generierung, automatische Sound-Engine (Kenney.nl + Synthese + Live-Sound-Auswahl),
  deutsches Gemini-3.8-Flash-TTS-Voiceover (Sulafat), Remotion Studio Review-Checkpoint vor dem
  Rendern, 16:9 & 9:16 Export, Thumbnails, SRT-Untertitel und Obsidian-Integration.
---

# Piep & Klick v2 — Remotion 60-FPS Video-Workflow

Dieser Skill steuert die **v2 Remotion-Pipeline** unter `/home/dennis/Videos/Piep & Klick/piepundklick-v2` (die alte v1-Pipeline unter `/home/dennis/agy/VideoTooler` bleibt davon unberührt).

Jedes Video behält den vertrauten **Piep & Klick Papierschnitt-Bilderbuch-Look**, die warme **„Du“-Ansprache** für ältere Menschen und Technik-Einsteiger, die **60-FPS-Animationen** mit weicher `spring()`-Physik, die ruhige Stimme **Sulafat** (`gemini-3.8-flash-tts`) sowie die automatische Sound-Engine.

## Pfade & Markenregeln

- **v2-Tooling-Wurzel:** `/home/dennis/Videos/Piep & Klick/piepundklick-v2`
- **Design-Tokens:** `/home/dennis/Videos/Piep & Klick/piepundklick-v2/src/theme/theme.ts`
- **Prop-Registry:** `/home/dennis/Videos/Piep & Klick/piepundklick-v2/assets/props/registry.ts`
- **Sound-Registry:** `/home/dennis/Videos/Piep & Klick/piepundklick-v2/src/audio/soundRegistry.ts`
- **Projekte:** `/home/dennis/Videos/Piep & Klick/piepundklick-v2/projects/<slug>/`
- **Obsidian-Videoskripte & Upload-Pakete:** `/home/dennis/Dokumente/ObsidianVault/DennisVaullt/Piep & Klick/Videoscripts/<slug>/` (`<slug>_script.md` & `<slug>_youtube.md`) — zentral verknüpft in `Piep & Klick Projekte.md`.
- **Maskottchen (interne Namen!):**
  - **Komi** (`prop: "komi"` / `"bird"`): Das freundliche Papier-Rotkehlchen. *Intern verwenden — im gesprochenen Skript nur namentlich nennen, wenn der Nutzer es ausdrücklich wünscht.*
  - **Rocco** (`prop: "raccoon"` / `"rocco"`): Der freche Papier-Waschbär mit Banditenmaske und Gaunermütze für Betrugs-, Phishing- und Sicherheitsthemen. *Ebenfalls intern verwenden.*
- **Ansprache (feste Regel, nicht abfragen):** Immer warm, freundlich, geduldig und respektvoll per **„Du“** auf Augenhöhe. Keine Fachbegriffe ohne sofortigen Alltagsvergleich.
- **Referenzen:**
  - [Prop-Engine & On-Demand Prop-Generierung](./references/prop_engine.md)
  - [Automatische Sound-Engine & Sound-Auswahl](./references/sound_engine.md)

## Schritt-für-Schritt-Ablauf

### 0. Kurzes Briefing (`ask_question`)
Stelle vor Recherche und Skripterstellung **3–4 kompakte Rückfragen** (überspringe bereits beantwortete Punkte):
1. **Videolänge:** Kompakt (~1,5–2 Min., 6–7 Folien, *Empfohlen*), Ausführliche 16:9-Langversion (8–10+ Min., ~20–26 Folien) + 9:16-Kurzfassung, oder Sehr kurz (~1 Min., 4–5 Folien).
2. **Zielgerät:** Allgemein für jedes Smartphone (*Empfohlen*), Android, iPhone / iPad, Windows-PC.
3. **Formate & Untertitel:** 16:9 + 9:16 mit großen Untertiteln (*Empfohlen*), Nur 16:9, Nur 9:16.
4. **Themenspezifischer Fokus** (optional, z. B. SMS vs. App bei 2FA).

### 1. Thema recherchieren & Struktur planen
- Prüfe aktuelle Fakten und Menüpfade bei Bedarf per `search_web`.
- Bei **Langversion (`length_mode: "long"`, `short_portrait_mode: true`)**: Gliedere in 5–6 ruhige Kapitel (~20–26 Folien) und markiere 5–6 Kernfolien mit `"include_in_short": true`. Das Short-Outro (`zz_short_outro`) wird automatisch für 9:16 angehängt.

### 2. Projekt anlegen, Skript & Props entwerfen
1. Projekt initialisieren:
   ```bash
   cd "/home/dennis/Videos/Piep & Klick/piepundklick-v2" && npm run cli -- init <slug> --title "<Titel>" --topic "<Thema>"
   ```
2. Schreibe `projects/<slug>/manifest.json` mit:
   - Ruhigen, kurzen Sätzen im `narration`-Text (seniorenfreundliches Hochdeutsch per „Du“).
   - Lebendigen Szenen (`phone_door_analogy`, `key_unlock`, `shield_protect`, `custom_stage`, etc.) und zeitversetzten `elements[]` mit echten Zustandsübergängen (`initial_state` -> `state` bei `action_at`).
   - Passenden semantischen SFX-Cues (`pop`, `lock_open`, `door_open`, `mascot_enter`, `trash_drop`, `shield_bump`, `success`, `chime_soft`, etc. — siehe [sound_engine.md](./references/sound_engine.md)).
   - Klickstarkem, ruhigem `thumbnail` (max. 2–4 große Wörter im `title`) und `youtube`-Metadaten.
3. **On-Demand Prop-Check (Pflicht vor dem Review!):**
   Führe aus:
   ```bash
   cd "/home/dennis/Videos/Piep & Klick/piepundklick-v2" && npm run cli -- validate projects/<slug>/manifest.json
   ```
   Meldet `validate` fehlende Props oder neue Figuren/Protagonisten, kennzeichne sie im Skript-Review klar als `[NEUES PROP]` bzw. `[NEUER CHARAKTER]` und generiere sie nach Freigabe exakt nach [prop_engine.md](./references/prop_engine.md) (Gegenstände in `assets/props/objects/<Name>.tsx`, neue Protagonisten mit Pflicht-Rigging für Gesicht & Gliedmaßen in `assets/props/mascots/<Name>Rig.tsx` + Eintrag in `assets/props/registry.ts`).

### 3. PFLICHT-CHECKPOINT 1: Vollständiges Skript-Review VOR TTS!
**Starte niemals `tts` oder `render` ohne ausdrückliche Freigabe durch den Nutzer!**

- Speichere das vollständige Skript in Obsidian unter:
  `/home/dennis/Dokumente/ObsidianVault/DennisVaullt/Piep & Klick/Videoscripts/<slug>/<slug>_script.md`
  (mit Frontmatter `tags: [piep-und-klick, videoskript]` und Rücklink `← [[Piep & Klick Projekte]] | [[<slug>_youtube|YouTube-Paket]]`).
- Trage das Projekt direkt in `Piep & Klick Projekte.md` ein:
  `- **<Titel>** (\`<slug>\`) — [[<slug>/<slug>_script|Skript]] | [[<slug>/<slug>_youtube|YouTube-Paket]]`
- Zeige dem Nutzer YouTube-Metadaten, Thumbnail-Entwurf, Intro/Outro sowie jede Folie (Papierkarte, Szene/Props inkl. `[NEUES PROP]`, SFX-Cues, wortwörtliche `narration`) und warte auf grünes Licht.

### 4. On-Demand Props bauen (falls benötigt) & TTS erzeugen
Erst nach Freigabe:
1. Eventuelle neue Props nach [prop_engine.md](./references/prop_engine.md) erstellen und mit `npm run typecheck` + `npm run cli -- validate projects/<slug>/manifest.json` prüfen.
2. Deutsches Voiceover erzeugen:
   ```bash
   cd "/home/dennis/Videos/Piep & Klick/piepundklick-v2" && npm run cli -- tts projects/<slug>/manifest.json
   ```
   *(Für schnelle Offline-Tests ohne API-Aufruf: `--silent-preview` anhängen.)*

### 5. PFLICHT-CHECKPOINT 2: Remotion Studio Review VOR dem finalen Render!
**Bevor `render` gestartet wird, öffne IMMER zuerst Remotion Studio**, damit der Nutzer Animationen, Timing, Props und Soundeffekte live prüfen und bei Bedarf alternative Sounds auswählen kann:

```bash
cd "/home/dennis/Videos/Piep & Klick/piepundklick-v2" && npm run cli -- studio projects/<slug>/manifest.json
```

Weise den Nutzer auf folgende Prüfpunkte im Studio hin:
- Kompositionen `PiepUndKlick-16x9`, `PiepUndKlick-9x16`, `Thumbnail-16x9` und `Thumbnail-9x16` durchsehen.
- **Optionale Sound-Auswahl:** Im rechten Props-Panel unter `soundOverrides` lassen sich für Mehrfach-Events (`click`, `pop`, `success`, `door_open`, `lock_click`, etc.) andere Kenney.nl-Varianten live anhören! Gewünschte Änderungen können per `npm run cli -- sfx-pick projects/<slug>/manifest.json --set <event>=<variant>` dauerhaft ins Manifest geschrieben werden.

Warte auf das finale Okay des Nutzers für das Rendering.

### 6. Finales 60-FPS-Rendering & Ergebnisübergabe
```bash
cd "/home/dennis/Videos/Piep & Klick/piepundklick-v2" && npm run cli -- render projects/<slug>/manifest.json --format both
```

Erzeugte Dateien in `projects/<slug>/output/`:
- `<slug>_landscape_16x9.mp4` + `.srt`
- `<slug>_portrait_9x16.mp4` *(bzw. `_short.mp4`)* + `.srt`
- `<slug>_thumbnail_1280x720.png` & `<slug>_thumbnail_1080x1920.png`
- `<slug>_youtube.md` (mit automatischen `00:00`-Kapitelmarken, automatisch nach Obsidian synchronisiert & im Projekt-Index verlinkt)

Verlinke alle Dateien als klickbare `file://`-Links und nenne Laufzeit, Folienanzahl und verwendete SFX.
