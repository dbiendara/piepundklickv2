import { spawn } from "node:child_process";
import { CONFIG } from "../config";
import type { ProjectManifest } from "../schema/manifest";
import { prepareProject } from "./prepare";

export async function launchRemotionStudio(
  manifest: ProjectManifest,
  projectDir: string,
  options: { port?: number } = {},
): Promise<void> {
  console.log(`Bereite Projekt '${manifest.slug}' für Remotion Studio vor...`);
  await prepareProject(manifest, projectDir);

  const args = ["remotion", "studio", "src/remotion/index.ts"];
  if (options.port) {
    args.push("--port", String(options.port));
  }

  console.log("");
  console.log("🎬 Starte Remotion Studio (16:9 & 9:16 Live-Vorschau + Sound-Auswahl)...");
  console.log("   Tipp: Im rechten Props-Panel kannst du unter 'soundOverrides' andere Sounds testen.");
  console.log("   Beenden mit Strg+C.");
  console.log("");

  await new Promise<void>((resolve, reject) => {
    const child = spawn("npx", args, {
      cwd: CONFIG.projectRoot,
      stdio: "inherit",
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0 || code === null || code === 130) {
        resolve();
      } else {
        reject(new Error(`Remotion Studio beendet mit Exit-Code ${code}`));
      }
    });
  });
}
