// Every 3D diagram is known to the loader, waits for consent on constrained
// devices, and stops drawing once its repeating motion has played.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const deps = f => [...read(f).matchAll(/^\s*(?:import|export)\s+(?!\()(?:[^;"'`]*?\bfrom\s*)?["'](\.{1,2}\/[^"'?]+)\.js/gm)].map(m => path.posix.join(path.posix.dirname(f), m[1]) + ".js");
const memo = new Map();
const heavy = f => {
  if (!memo.has(f)) { memo.set(f, false); memo.set(f, f.includes("three.course") || deps(f).some(heavy)); }
  return memo.get(f);
};
const listed = new Set(/MODELS = new Set\(`([^`]+)`/.exec(read("js/viz/index.js"))[1].split(/\s+/));
for (const file of fs.readdirSync(new URL("../js/viz/", import.meta.url))) {
  const f = "js/viz/" + file, name = file.replace(/\.js$/, "");
  if (!file.endsWith(".js") || !/export (async )?function mount/.test(read(f))) continue;
  assert.equal(listed.has(name), heavy(f) || name === "controls", name + ": update MODELS in js/viz/index.js");
}
for (const name of listed) if (!["controls", "startflow", "plane3d"].includes(name))
  assert.ok(fs.existsSync(new URL(`../assets/stills/${name}.webp`, import.meta.url)), name + ": run tools/render-stills.mjs");
for (const [, name] of /OPENINGS = \{([^\n]*)\};/.exec(read("js/viz/index.js"))[1].matchAll(/': "([\w-]+)"/g))
  assert.ok(fs.existsSync(new URL(`../assets/stills/${name}.webp`, import.meta.url)), name + ": run tools/render-stills.mjs");
console.log(listed.size, "3D diagrams known to the loader");

if (process.env.BROWSER) {
  const { diagramTest, navigateSchool } = await import("./viz-driver.mjs");
  process.env.MOTION = "1";
  await diagramTest(async ({ p, open, press }) => {
    const three = [];
    p.on("request", r => { if (r.url().includes("/vendor/three/")) three.push(r.url()); });
    await p.addInitScript(() => {
      localStorage.setItem("sqs.3d", "ask");
      window.__draws = 0;
      const clear = WebGL2RenderingContext.prototype.clear;
      WebGL2RenderingContext.prototype.clear = function (...a) { window.__draws++; return clear.apply(this, a); };
    });
    const draws = async ms => { const a = await p.evaluate(() => window.__draws); await p.waitForTimeout(ms); return await p.evaluate(() => window.__draws) - a; };

    const card = await open("gl2/fuel", ".light-3d");
    await p.waitForFunction(() => document.querySelector(".light-3d img")?.naturalWidth > 0);
    assert.deepEqual(three, [], "No 3D download before consent");
    await press(card.getByRole("button", { name: "Load 3D view" }));
    const stage = p.locator("[data-viz=fuel3d] .stage");
    await stage.locator("canvas").waitFor();
    await stage.evaluate(el => el.scrollIntoView({ block: "center" }));
    const moves = async () => { const a = await p.evaluate(() => window.__draws); await p.waitForFunction(a => window.__draws > a + 3, a, { timeout: 5000 }); };
    await moves();
    const replay = p.getByRole("button", { name: "Replay motion" });
    await replay.waitFor({ timeout: 20000 });
    await p.waitForTimeout(700);
    assert.equal(await draws(1000), 0, "Motion rests");
    await press(replay);
    await moves();

    // Consent lasts for the visit.
    await navigateSchool(p, "/lesson/gl1/axes");
    await p.locator("[data-viz=axes] canvas").waitFor();

    await p.evaluate(() => sessionStorage.clear());
    const flat = await open("gl1/parts", ".ramp-static");
    await press(p.locator('.ramp-inputs [data-part="flaps"]'));
    await press(p.getByRole("button", { name: "Switch to 3D view" }));
    await p.locator(".ramp-figure canvas").waitFor();
    assert.equal(await flat.count(), 0);
    assert.equal(await p.locator('.ramp-inputs [aria-pressed="true"]').getAttribute("data-part"), "flaps");
    assert.ok(await p.locator(".ramp-cue").filter({ visible: true }).count() >= 2);

    // Settings changes the choice for this device.
    await navigateSchool(p, "/settings");
    const group = p.getByRole("group", { name: "3D diagrams" });
    assert.equal(await group.getByRole("button", { name: "Lighter" }).getAttribute("aria-pressed"), "true");
    await press(group.getByRole("button", { name: "Always 3D" }));
    assert.equal(await p.evaluate(() => localStorage.getItem("sqs.3d")), "auto");
    await press(group.getByRole("button", { name: "Automatic" }));
    assert.equal(await p.evaluate(() => localStorage.getItem("sqs.3d")), null);
    const speeds = await p.evaluate(async () => {
      const v = document.querySelector('meta[name="build"]').content;
      const { measuredSpeed } = await import("/js/viz/index.js?v=" + v);
      const run = ms => measuredSpeed([{ transferSize: 200000, startTime: 0, responseEnd: ms }, { transferSize: 200000, startTime: ms / 2, responseEnd: ms }]);
      return [run(2000), run(100), measuredSpeed([])];
    });
    assert.deepEqual(speeds, [200, 4000, null]);

    // 2D motion rests too.
    await p.evaluate(() => localStorage.removeItem("sqs.3d"));
    const aoa = await open("gl3/lift", "[data-viz=aoa] figure");
    const again = aoa.getByRole("button", { name: "Replay motion" });
    await again.waitFor({ timeout: 25000 });
    await press(again);
    await again.waitFor({ state: "hidden" });
  }, { widths: "390" });
}
