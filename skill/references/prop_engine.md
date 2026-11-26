# On-Demand Prop-Engine (`assets/props/`)

In **Piep & Klick v2** sind alle Gegenstände und Maskottchen modulare, mehrteilige **Rigged SVG-React-Komponenten** mit eigener `spring()`-Physik.

## 1. Wann wird ein Prop on-demand generiert?
Wenn ein neues Skript einen Gegenstand benötigt, der noch nicht in `assets/props/registry.ts` existiert (gemeldet durch `npm run cli -- validate projects/<slug>/manifest.json`), generierst du das Prop **sauber on-demand** — statt auf generische Platzhalter auszuweichen.

## 2. Verbindliche Stil- & Technikregeln
1. **Design-Tokens Pflicht:** Importiere Farben, Schatten, Strichstärken und Feder-Presets **ausschließlich** aus `src/theme/theme.ts` (`COLORS`, `SHADOWS`, `SPRINGS`, `STROKE`). Keine fremden Neonfarben oder fotorealistischen Verläufe!
2. **Papierschnitt-Look:** Mehrere sauber geschichtete SVG-Formen mit weichen abgerundeten Ecken (`STROKE.radiusProp`), warmen Papier-Akzenten und `filter: SHADOWS.paperDrop(...)`.
3. **Standard-Interface (`assets/props/types.ts`):**
   ```tsx
   export interface PropRigProps {
     state?: PropState;
     initialState?: PropState;
     triggerFrame?: number;
     label?: string;
     flipX?: boolean;
     scale?: number;
     isSpeaking?: boolean;
   }
   ```
4. **Echtes internes Rigging:**
   - Nutze Remotions `useCurrentFrame()`, `useVideoConfig()`, `spring()` und `interpolate()`.
   - Wenn `initialState` und `state` unterschiedlich sind, startet der Zustandsübergang genau bei `triggerFrame` mit `spring({ frame: Math.max(0, frame - triggerFrame), fps, config: SPRINGS.snap })` (oder `SPRINGS.pop` / `SPRINGS.gentle`).
   - Beispiele: Deckel klappt auf, Schalter kippt um, Bügel springt hoch, Licht oder Häkchen leuchtet auf, Papier gleitet heraus.
5. **Sauberer Zentrierpunkt:** Zeichne das SVG zentriert um `(0, 0)` (z. B. `viewBox="-120 -120 240 240"`), damit `scale`, `rotate` und `flipX` auf der 1000×580-Bühne exakt um die Objektmitte greifen.

## 3. Schritt-für-Schritt: Neues Prop hinzufügen
1. Erstelle `/home/dennis/Videos/Piep & Klick/piepundklick-v2/assets/props/objects/<PascalName>.tsx`.
2. Implementiere die Komponente mit `PropRigProps`, `COLORS`, `SPRINGS`, `STROKE`, `SHADOWS`.
3. Registriere das Prop in `/home/dennis/Videos/Piep & Klick/piepundklick-v2/assets/props/registry.ts`:
   - Eindeutiger `snake_case`-Key (plus sinnvolle Aliase, falls naheliegend)
   - `component`: deine React-Komponente
   - `states`: Liste der unterstützten `PropState`-Werte (z. B. `["closed", "open"]`)
   - `defaultSfx`: optionales Standard-SFX-Event (z. B. `"click"` oder `"door_open"`)
   - `description`: kurze deutsche Beschreibung
4. Prüfe Typen & Manifest:
   ```bash
   cd "/home/dennis/Videos/Piep & Klick/piepundklick-v2" && npm run typecheck && npm run cli -- validate projects/<slug>/manifest.json
   ```

## 4. Beispiel-Verwendung im Manifest (`elements[]`)
```json
{
  "prop": "padlock",
  "at": 0.4,
  "dur": 0.8,
  "from": [500, 300],
  "scale": 1.1,
  "z_index": 12,
  "motion": "pop",
  "initial_state": "locked",
  "state": "unlocked",
  "action_at": 3.0
}
```

## 5. Neue Protagonisten & Charaktere (On-Demand Character-Rigging)

Wenn ein Video neben **Komi** und **Rocco** eine weitere Figur benötigt (z. B. Briefträger, Bankberaterin, Großeltern, Enkelkind, Paketbote oder ein neues Tier), wird diese **nach Nutzer-Freigabe im Skript-Review** ebenfalls on-demand als voll animiertes Charakter-Rig erstellt:

- **Speicherort:** `/home/dennis/Videos/Piep & Klick/piepundklick-v2/assets/props/mascots/<PascalName>Rig.tsx`
- **Registrierung:** Eintrag in `assets/props/registry.ts` (sofort dauerhaft wiederverwendbar in allen künftigen Videos).
- **Pflicht-Rigging für jede neue Figur (analog zu `KomiRig.tsx` & `RoccoRig.tsx`):**
  1. **Papierschnitt-Treue:** Ausschließlich Farben, Schatten und Strichstärken aus `src/theme/theme.ts` verwenden.
  2. **Grund-Animation (immer aktiv im `idle`):** Sanftes Atmen/Wippen, natürliches **Blinzeln** (~3 s Zyklus) und dezente Nebenbewegung (z. B. leichte Kopf-/Arm-/Flügel-/Schwanzbewegung).
  3. **Gesichtsausdrücke:** Separate SVG-Gruppen für Augen/Brauen und Mund, die reaktiv auf `idle`, `speaking` (`isSpeaking` → Mundbewegung + leichtes Kopfnicken), `success` (freundliches Lächeln) und `alert`/`scared` (aufgerissene Augen, überraschter Mund) umschalten.
  4. **Bewegliche Gliedmaßen (Arme, Hände/Pfoten, Flügel, Beine):** Jedes Gliedmaß als eigene `<g transform="translate(...) rotate(...)">`-Gruppe mit sauberem Drehpunkt, gesteuert über `spring()` + `triggerFrame` für `waving` (Winken), `active` (Zeigen/Handeln) und `scared`/`alert` (Zurückweichen/Hüpfen).
