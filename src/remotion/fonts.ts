import { continueRender, delayRender, staticFile } from "remotion";

const FONT_SPECS: Array<{ family: string; weight: string; file: string }> = [
  { family: "Fira Sans", weight: "400", file: "fonts/FiraSans-Regular.ttf" },
  { family: "Fira Sans", weight: "600", file: "fonts/FiraSans-SemiBold.ttf" },
  { family: "Fira Sans", weight: "700", file: "fonts/FiraSans-Bold.ttf" },
];

let fontsPromise: Promise<void> | null = null;

/**
 * Lädt die lokal gebündelten Fira-Sans-Schriftschnitte (400, 600, 700)
 * deterministisch über die FontFace-API + Remotion delayRender/continueRender.
 */
export function ensureFontsLoaded(): Promise<void> {
  if (fontsPromise) {
    return fontsPromise;
  }

  if (typeof window === "undefined" || typeof FontFace === "undefined" || typeof document === "undefined") {
    fontsPromise = Promise.resolve();
    return fontsPromise;
  }

  const handle = delayRender("Loading Fira Sans fonts");

  fontsPromise = Promise.all(
    FONT_SPECS.map(async (spec) => {
      try {
        const url = staticFile(spec.file);
        const face = new FontFace(spec.family, `url(${url}) format("truetype")`, {
          weight: spec.weight,
          style: "normal",
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
      } catch (err) {
        // Fallback auf Systemschrift, Render nicht hart abbrechen
        console.warn(`[fonts] Konnte ${spec.file} nicht laden:`, err);
      }
    }),
  )
    .then(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    })
    .finally(() => {
      continueRender(handle);
    });

  return fontsPromise;
}
