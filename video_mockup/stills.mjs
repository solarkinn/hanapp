// Renders key frames of both versions of the film for a quick look: node stills.mjs [outDir]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const TIMES = [2.9, 3.6, 4.1, 8.2, 9.4, 10.72, 12.1, 12.42, 18.2, 21.77, 23.4, 23.97, 25.8, 27.57, 28.0, 31.0, 32.02, 32.8, 33.9, 35.4, 37.22, 38.7, 41.6, 43.8];
const outDir = process.argv[2] ?? "out/stills";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
await Promise.all(["HanappV2", "HanappV2Reel"].map(async (id) => {
  const browser = await openBrowser("chrome");
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
  for (const t of TIMES) await renderStill({ serveUrl, composition, frame: Math.round(t * composition.fps), output: `${outDir}/${id}-${t.toFixed(2).padStart(5, "0")}.jpeg`, imageFormat: "jpeg", jpegQuality: 88, scale: 0.6, puppeteerInstance: browser });
  await browser.close({ silent: true });
}));
