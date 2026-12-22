// Renders key frames of both versions of the film for a quick look: node stills.mjs [outDir]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const TIMES = [1.5, 2.9, 5.5, 7.2, 9.2, 10.55, 11.9, 13.7, 15.5, 18.2, 21.5, 23.2, 25.0, 26.7, 28.4, 30.5, 32.7, 34.0, 35.4, 37.3, 40.5, 43.6];
const outDir = process.argv[2] ?? "out/stills";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
await Promise.all(["HanappV2", "HanappV2Reel"].map(async (id) => {
  const browser = await openBrowser("chrome");
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
  for (const t of TIMES) await renderStill({ serveUrl, composition, frame: Math.round(t * composition.fps), output: `${outDir}/${id}-${t.toFixed(2).padStart(5, "0")}.jpeg`, imageFormat: "jpeg", jpegQuality: 88, scale: 0.6, puppeteerInstance: browser });
  await browser.close({ silent: true });
}));
