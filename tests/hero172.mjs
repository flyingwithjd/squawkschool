// First-visit screen: Begin stays visible on a phone, the fleet draws at <= 30 fps on screen, 0 off screen, 0 with reduced motion.
// Usage: node tests/hero172.mjs
import { navigateSchool } from "./viz-driver.mjs";
import { createRequire } from "module"; const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const BASE = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("   FAIL " + m); } else console.log("   ok   " + m); };
const chrome = process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome");
const b = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ executablePath: chrome, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const init = () => { try { localStorage.setItem("sqs.access", "1"); } catch (e) {} window.__draws = 0; for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (C) { const f = C.prototype.clear; C.prototype.clear = function (...a) { window.__draws++; return f.apply(this, a); }; } };
for (const [w, hgt, rm] of [[390, 844, false], [360, 640, false], [1100, 800, false], [390, 844, true]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: hgt }, hasTouch: w < 700, isMobile: w < 700, reducedMotion: rm ? "reduce" : "no-preference" });
  const pg = await ctx.newPage(); await pg.addInitScript(init); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  const L = `${w}x${hgt}${rm ? " reduced" : ""}`;
  // Hold the real mesh. The page should work without flashing a different model.
  let release, fleetRequested = false;
  if (w === 390 && !rm) {
    const held = new Promise(resolve => { release = resolve; });
    // Read the transparent canvas before compositing, independent of the
    // horizon and compass. At the initial angle the nose points left.
    await pg.addInitScript(() => {
      const proto = WebGLRenderingContext.prototype, draw = proto.drawArrays;
      window.__extent = {};
      proto.drawArrays = function (...args) {
        draw.apply(this, args);
        const frame = window.__draws;
        if ((frame !== 5 && frame !== 42) || !this.canvas.closest(".hero172")) return;
        const {width, height} = this.canvas, pixels = new Uint8Array(width*height*4);
        this.readPixels(0, 0, width, height, this.RGBA, this.UNSIGNED_BYTE, pixels);
        let right = -1;
        for (let i=0; i<width*height; i++) if (pixels[i*4+3] > 12) right = Math.max(right,i%width);
        window.__extent[frame] = right/width;
      };
    });
    await pg.route(/c172\.bin/, async route => { await held; await route.continue(); });
    pg.on("request", req => { if (/fleet\/(?!c172)\w+\.bin/.test(req.url())) fleetRequested = true; });
  }
  await pg.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  if (release) {
    await pg.locator("#begin").waitFor();
    ok(!await pg.locator(".hero172-opening img, .hero172 canvas").count() && !fleetRequested, L + ": no undersized opening image");
    ok(await pg.locator("#startup").isHidden(), L + ": no interstitial while the plane is fetched");
    release();
  }
  await pg.waitForSelector(".hero172 canvas", { timeout: 20000 });
  if (release) {
    ok(!await pg.evaluate(()=>performance.getEntriesByType("resource").some(e=>/skyhawk-home|vendor\/three/.test(e.name))),L+": no substitute frame or lesson renderer");
    ok(!fleetRequested, L + ": Skyhawk draws before fleet request");
  }
  await pg.waitForTimeout(2500);
  if (release) {
    await pg.waitForFunction(() => 42 in window.__extent, null, {timeout:5000});
    const extent = await pg.evaluate(() => window.__extent);
    ok(extent[5] > 0 && extent[5] < .57 && extent[42] > .7, L + ": nose fades in before tail " + JSON.stringify(extent));
  }
  const r = await pg.evaluate(() => { const b = document.getElementById("begin").getBoundingClientRect(), f = document.querySelector(".hero172").getBoundingClientRect(); return { bb: b.bottom, ih: innerHeight, ft: f.top, bt: b.top, fl: f.left, br: b.right }; });
  ok(r.bt >= 0 && r.bb <= r.ih, `${L}: Begin visible without scrolling (bottom ${Math.round(r.bb)} of ${r.ih})`);
  ok(w < 700 ? r.ft > r.bb : r.fl > r.br, `${L}: model clears Begin on the correct axis`);
  ok(!await pg.locator(".hero172 figcaption, .hero172 button").count(), L + ": no aircraft label or pause button");
  const stage=pg.locator(".hero172-stage");
  ok(await stage.getAttribute("data-aircraft")==="c172", L + ": opens with the Skyhawk");
  const d0 = await pg.evaluate(() => window.__draws); await pg.waitForTimeout(2000); const d1 = await pg.evaluate(() => window.__draws); const fps = (d1 - d0) / 2;
  if (rm) ok(d1 - d0 === 0, `${L}: still (${d1 - d0} draws in 2 s)`); else ok(fps >= 10 && fps <= 31, `${L}: on screen ${fps} draws/s (cap 30)`);
  if (w===1100) {
    await stage.evaluate(el=>new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(new Error("No Vision Jet")),14000);
      const check=()=>{if(el.dataset.aircraft==="sf50"){clearTimeout(timeout);resolve()}else requestAnimationFrame(check)};
      check();
    }));
    ok(await pg.locator(".hero172 canvas").count()===1,L+": handed off to Vision Jet on a single canvas");
    await pg.emulateMedia({reducedMotion:"reduce"});
    await pg.waitForTimeout(550);
    ok(await stage.getAttribute("data-aircraft")==="c172",L+": reduced motion freezes the Skyhawk");
    await pg.emulateMedia({reducedMotion:"no-preference"});
  }
  if(rm)ok(await pg.evaluate(()=>!performance.getEntriesByType("resource").some(e=>/fleet\/(?!c172)\w+\.bin/.test(e.name))), L+": no extra model bundle");
  // The new home screen fits on tall displays. Allow enough scroll distance to exercise the observer.
  await pg.evaluate(() => { document.body.style.minHeight = "300vh"; window.scrollTo(0, document.querySelector(".hero172").getBoundingClientRect().bottom + scrollY + 40); }); await pg.waitForTimeout(700);
  const o0 = await pg.evaluate(() => window.__draws); await pg.waitForTimeout(1500); const o1 = await pg.evaluate(() => window.__draws);
  ok(o1 - o0 === 0 || rm, `${L}: off screen ${o1 - o0} draws in 1.5 s`);
  await navigateSchool(pg, "/course"); await pg.waitForTimeout(800);
  const g0 = await pg.evaluate(() => window.__draws); await pg.waitForTimeout(1200); const g1 = await pg.evaluate(() => window.__draws);
  ok(g1 - g0 === 0, `${L}: after leaving home ${g1 - g0} draws`);
  ok(!errs.length, `${L}: no page errors ${errs.join(" | ")}`);
  await ctx.close();
}
await b.close(); console.log(bad ? `hero172: ${bad} problem(s)` : "hero172: all good"); process.exit(bad ? 1 : 0);
