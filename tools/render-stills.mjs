// Render the small opening picture shown while a 3D diagram loads.
//   BASE=http://127.0.0.1:8765 NODE_PATH=… node tools/render-stills.mjs [name …]
// Run again after changing how a 3D diagram opens. Names match stillFor() in js/viz/index.js.
import { createRequire } from "node:module";
import fs from "node:fs";
import { LESSONS } from "../data/catalog.js";
import { loadLesson } from "../js/views/lesson-content.js";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.BASE || "http://127.0.0.1:8765";
const out = new URL("../assets/stills/", import.meta.url);
fs.mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome", args: ["--enable-unsafe-swiftshader"] });
const context = await browser.newContext({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
await context.addInitScript(() => { localStorage.setItem("sqs.access", "1"); localStorage.setItem("sqs.3d", "auto"); });
const page = await context.newPage();
await page.goto(base + "/course");
const scenes = new Map();
for (const unit of Object.keys(LESSONS)) {
const reasons = { ...(await import(`../data/text/${unit}.js`)).reasoning, ...(LESSONS[unit].textx ? (await import(`../data/text/x/${unit}.js`)).reasoning : {}) };
for (const s of (await loadLesson(unit)).sections)
  for (const [i, base] of [].concat(s.viz || []).entries()) {
    const reason = reasons[i ? s.id + "/" + (i + 1) : s.id];
    const spec = reason?.lessonStart && reason.initial !== undefined ? { ...base, opts: { ...base.opts, initial: reason.initial } } : base;
    const name = await page.evaluate(async spec => {
      const v = document.querySelector('meta[name="build"]').content;
      return (await import("/js/viz/index.js?v=" + v)).stillFor(spec);
    }, spec);
    if (name && !scenes.has(name) && (!only.length || only.includes(name))) scenes.set(name, `/lesson/${unit}/${s.id}/view/${i + 1}`);
  }
}
for (const [name, route] of scenes) {
  await page.goto(base + route);
  const stage = page.locator(".sec [data-viz] .stage").first();
  await stage.waitFor({ timeout: 20000 });
  await stage.evaluate(el => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(1500);
  const png = await stage.screenshot({ style: ".top,.reader > .prog,.nav{visibility:hidden!important}" });
  const webp = await page.evaluate(async data => {
    const img = new Image(); img.src = "data:image/png;base64," + data; await img.decode();
    const c = document.createElement("canvas"), k = Math.min(1, 560 / img.width);
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/webp", .62).split(",")[1];
  }, png.toString("base64"));
  const bytes = Buffer.from(webp, "base64");
  fs.writeFileSync(new URL(name + ".webp", out), bytes);
  console.log(name, route, Math.round(bytes.length / 1024) + " KB");
}
await browser.close();
