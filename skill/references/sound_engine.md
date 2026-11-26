# Automatische Sound-Engine & Sound-Auswahl (`src/audio/`)

In **Piep & Klick v2** werden Soundeffekte über **semantische Event-Namen** im Manifest gesteuert und vollautomatisch aus der lokalen **Kenney.nl-Soundbibliothek** (oder prozeduraler Synthese als Fallback) aufgelöst, normalisiert und im Studio live umschaltbar gemacht.

## 1. Architektur & Audio-Verarbeitung
1. **Kenney.nl-Bibliothek:** `/home/dennis/Videos/Piep & Klick/Soundbibliothek/Kenny.nl` (indiziert über `src/audio/indexer.ts`, `Preview.ogg`-Dateien werden automatisch ignoriert).
2. **Automatische Normalisierung (`-22 LUFS`):** Jeder verwendete Sound wird beim `prepare`-Schritt per FFmpeg automatisch nach **48 kHz, Stereo, 16-bit PCM WAV @ -22 LUFS** normalisiert, in `assets/cache/sfx_norm/` gecacht und nach `public/sfx/` gestaged.
3. **Automatische Voiceover-Absenkung (Ducking):** Längere oder begleitende Effekte (`page_turn`, `paper_slide`, `clock_tick`, `pencil_write` etc.) tragen `duckUnderSpeech: true`. Während die Sprecherin redet, senkt `SfxTrack.tsx` ihre Lautstärke automatisch auf `0.55x` ab, damit die Sprache für ältere Menschen immer glasklar bleibt.
4. **Prozeduraler Fallback (`assets/generated_sfx/`):** Für Spezialklänge, die nicht in den Kenney-Packs enthalten sind (z. B. `bird_chirp`, `dog_bark`, `car_pass`, `camera_shutter`, oder komplett neue benutzerdefinierte Event-Namen), erzeugt `src/audio/synth/generators.ts` automatisch passende, warme 48-kHz-WAVs und cacht sie dauerhaft.
5. **Eigene Sound-Overrides:** Eigene Dateien unter `assets/custom_sfx/<event>.wav` überschreiben bei Bedarf die Standard-Auflösung automatisch.

## 2. Wichtige semantische SFX-Events
- **UI & Klicks:** `click`, `toggle_click`, `pop`, `pop_soft`, `typing`
- **Maskottchen & Bewegung:** `mascot_enter`, `mascot_exit`, `bird_chirp`, `whoosh`, `mail_whoosh`
- **Übergänge & Papier:** `transition`, `page_turn`, `paper_slide`, `paper_shuffle`, `pencil_write`
- **Feedback & Hinweise:** `success`, `chime_soft`, `notification`, `signal_ping`, `question`, `error`, `warning`
- **Sicherheit & Alltag:** `lock_click`, `lock_open`, `door_open`, `shield_bump`, `vault_click`, `trash_drop`, `power_up`, `clock_tick`, `wrench_ratchet`, `camera_shutter`, `dog_bark`, `car_pass`

## 3. Optionale Sound-Auswahl für den Nutzer (Multi-Sound-Auswahl)
Viele Events haben 2–6 kuratierte Kenney.nl-Varianten in `src/audio/soundRegistry.ts`. Der Nutzer hat **zwei bequeme Wege**, Sounds nach Geschmack zu wechseln:

### Weg A: Direkt im Remotion Studio (Live-Dropdowns)
1. Studio öffnen:
   ```bash
   cd "/home/dennis/Videos/Piep & Klick/piepundklick-v2" && npm run cli -- studio projects/<slug>/manifest.json
   ```
2. Im rechten **Props-Panel** unter `soundOverrides` das gewünschte Event anklicken und eine andere Variante auswählen — `prepare` hat bereits alle Kandidaten in `public/sfx/` gestaged, sodass der neue Sound **sofort ohne Neustart** hörbar ist!
3. Gefällt eine Variante dauerhaft, übernimm sie ins Manifest via `sfx-pick --set` (oder direkt in `manifest.json` unter `sound_overrides`).

### Weg B: Per CLI (`sfx-pick` & `sfx-index`)
- Überblick über alle indizierten Kenney-Packs:
  ```bash
  npm run cli -- sfx-index
  ```
- Alle Mehrfach-Events eines Projekts auflisten & interaktiv vorhören/auswählen:
  ```bash
  npm run cli -- sfx-pick projects/<slug>/manifest.json
  ```
- Einzelnes Event gezielt inspizieren:
  ```bash
  npm run cli -- sfx-pick projects/<slug>/manifest.json lock_click
  ```
- Direkt nicht-interaktiv im Manifest speichern:
  ```bash
  npm run cli -- sfx-pick projects/<slug>/manifest.json --set "click=Interface Sounds/Audio/click_003.ogg"
  ```

## 4. Priorität der Sound-Auflösung
1. Direkte `variant`-Angabe an einem einzelnen Cue (`slide.sfx[i].variant`)
2. Projektweiter Override in `manifest.sound_overrides[event]`
3. Eigene Datei in `assets/custom_sfx/<event>.(wav|ogg|mp3)`
4. Standard-Variante (bzw. `round-robin` bei `sound_variation_mode: "round-robin"`) aus `SOUND_REGISTRY` (Kenney.nl)
5. Prozedurale Synthese (`assets/generated_sfx/<event>.wav`)
