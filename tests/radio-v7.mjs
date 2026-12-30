// Radio Trainer v7 browser test: hub, scripted non-towered pattern (touch-and-go, then full stop),
// towered arrival, idle-frame check (30 fps cap, 0 after debrief), console errors, min font size at 390 px, screenshots.
// Usage: node tests/radio-v7.mjs [ipad|iphone] [--shots]
import { createRequire } from "module";
import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const dev = process.argv[2] === "iphone" ? { w: 390, h: 844, tag: "iphone" } : { w: 744, h: 1133, tag: "ipad" };
const SHOTS = process.argv.includes("--shots");
const OUT = "/tmp/sqs-shots/radio-v7";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await b.newContext({ viewport: { width: dev.w, height: dev.h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const pg = await ctx.newPage();
await pg.addInitScript(() => {
  localStorage.setItem("sqs.access", "1");
  localStorage.setItem("sqs.radio.v1", JSON.stringify({ tail: "N172SP", type: "Skyhawk", mode: "learn" }));
  // Run the recorded pilot and controller audio through Web Audio. Speed up
  // long transmissions without bypassing clip loading or auto-advance.
  window.__played = 0;
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(...args) {
    if (this.context instanceof AudioContext && this.buffer?.duration > 2 && args.length < 3 && !this.loop) {
      window.__played++;
      this.playbackRate.value = 16;
    }
    return start.apply(this,args);
  };
  window.__spoken = [];
  const ss = window.speechSynthesis;
  ss.speak = (u) => { window.__spoken.push(u.text); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 120); }, 5); };
});
let bad = 0;
const ok = (c, m) => { console.log((c ? "   ok   " : "   FAIL ") + m); if (!c) bad++; };
const errs = [];
pg.on("pageerror", (e) => {console.error(e);errs.push(e.message)});
pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
const shot = async (name) => { if (SHOTS) await pg.screenshot({ path: `${OUT}/${name}_${dev.tag}.png` }); };

async function minFont() {
  return pg.evaluate(() => {
    let min = 99, where = "";
    for (const el of document.querySelectorAll("body *")) {
      if (!el.childNodes.length || el.closest("[hidden]")) continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
      if (!hasText) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      let fs = parseFloat(cs.fontSize);
      if (el.closest("svg")) { const svg = el.closest("svg"); const vb = svg.viewBox.baseVal; if (vb && vb.width) fs = fs * (svg.getBoundingClientRect().width / vb.width); }
      if (fs < min) { min = fs; where = (el.className?.baseVal ?? el.className) + " '" + el.textContent.trim().slice(0, 30) + "'"; }
    }
    return { min: +min.toFixed(2), where };
  });
}

await pg.goto("http://127.0.0.1:8765/radio/classic.html");
await pg.waitForSelector("#launch");
ok((await pg.locator("[data-landing]").count()) === 0, "no Full Stop / Touch-and-Go selector on the hub");
const hubText = await pg.evaluate(() => document.body.innerText);
ok(!/boise|caldwell|aviation academy|kboi|keul|jackson jet/i.test(hubText), "hub has no real airport names");
const airports = await pg.locator("#choose-stage option").allTextContents();
ok(["Butler County","Twin Star","Liberty Municipal","Squawk Regional","Squawk International"].every((name,i)=>airports[i]?.includes(name)), "hub orders all five airports by difficulty");
await pg.locator("#audio-open").first().click();
await pg.locator("#rd-voice-test").click();
await pg.waitForFunction(() => window.__played > 0);
ok(await pg.evaluate(() => window.__played === 1), "Preview plays the recorded pilot voice after the tap");
const firstCard = await pg.locator(".rd-missions[data-group=KSQA] .rd-mcard strong").first().textContent();
ok(firstCard === "From the ramp to the pattern", `first non-towered mission includes the ramp and pattern (${firstCard})`);
await pg.click("#find-situation");
await pg.click("[data-library='6']");
ok((await pg.locator(".rd-slang-sec .rd-term").count()) > 5, "hub has tappable terms");
await pg.locator(".rd-slang-sec .rd-term").first().click();
ok(await pg.locator(".rd-pop:not([hidden])").count() === 1, "tapping a term opens a definition");
await pg.mouse.click(5, 5);
await pg.click("[data-tab='0']");
await pg.click("#audio-open");
let mf = await minFont();
ok(mf.min >= 11, `hub min font ${mf.min}px (${mf.where})`);
await shot("hub");

async function startMission(id) {
  await pg.goto("http://127.0.0.1:8765/radio/classic.html");
  await pg.click("#choose-flight");
  await pg.waitForSelector("[data-mission]");
  const card = pg.locator("[data-mission="+id+"]");
  const airport = await card.evaluate(el=>el.closest("[data-group]").dataset.group);
  if (await pg.isVisible("#choose-stage")) await pg.selectOption("#choose-stage",airport);
  else await pg.click("[data-stage="+airport+"]");
  await card.click();
  await pg.waitForFunction(() => window.__rd && window.__rd.step);
  await pg.waitForSelector("#fs-canvas canvas");
}

// Drive a mission using each step's own example call; `say(step)` can rewrite the call (e.g. intentions).
async function fly(say = (st) => st.hint, { onTng = null, maxSteps = 80 } = {}) {
  for (let n = 0; n < maxSteps; n++) {
    if (await pg.locator(".rd-debrief").count()) return true;
    const st = await pg.evaluate(() => { const s = window.__rd.step; if (!s) return null; return { id: s.id, kind: s.kind, hint: s.hint, freqKey: s.freqKey, tng: !!s.tng, intentKw: (s.evalSpec?.keywords || []).some((k) => k && k.intent && !k.optional) }; });
    if (!st) { await pg.waitForTimeout(300); continue; }

    if (st.kind === "listen") {
      if (await pg.isVisible("#fs-listen-next")) await pg.click("#fs-listen-next");
      else await pg.waitForFunction(() => window.__rd.step?.kind !== "listen");
    } else if (st.kind === "taxi") {
      await pg.waitForSelector(".fs-action-bar #fs-skip-anim");
      if (st.tng && onTng) { await pg.waitForTimeout(300); await onTng(st); }
    } else {
      if (st.freqKey) {
        const fb = pg.locator(`.fs-freq[data-fkey="${st.freqKey}"]`);
        if (await fb.count() && !(await fb.evaluate(b=>b.classList.contains("on")))) await fb.click();
        await pg.waitForTimeout(150);
      }
      const text = say(st);
      const input = pg.locator("#fs-type-in");
      if (!(await input.count())) { await pg.locator('[data-inmode="type"]').click(); }
      await pg.locator("#fs-type-in").fill(text);
      await pg.locator("#fs-type-form button[type=submit]").click();
      await pg.waitForFunction(() => window.__rd.state.feedback || window.__rd.state.waitingForContinue);
      const passed = await pg.evaluate(()=>window.__rd.state.attempts.at(-1)?.passed);
      if (!passed) {
        ok(false, st.id+": call failed "+await pg.locator("#fs-dock").innerText());
        return false;
      }
      const cont = pg.locator("#fs-continue-btn");
      if (await cont.isVisible()) await cont.click();
    }
    // A transmission can also fly a leg before the controller calls back.
    const advanced = id => window.__rd.step?.id !== id || document.querySelector(".rd-debrief");
    await pg.waitForFunction(id => window.__rd.step?.id !== id || document.querySelector(".rd-debrief,.fs-action-bar #fs-skip-anim"), st.id);
    if (await pg.evaluate(id => window.__rd.step?.id === id && window.__rd.state.moving, st.id)) await pg.click(".fs-action-bar #fs-skip-anim");
    await pg.waitForFunction(advanced, st.id);
  }
  return pg.locator(".rd-debrief").count();
}

// ---------- Non-towered: first pattern, one touch-and-go then full stop ----------
await startMission("sqf-pattern-first");
await pg.waitForTimeout(1500);
const f0 = await pg.evaluate(() => [window.__rdFrames,performance.now()]);
await pg.waitForTimeout(3000);
const f1 = await pg.evaluate(() => [window.__rdFrames,performance.now()]);
const fps = (f1[0]-f0[0])*1000/(f1[1]-f0[1]);
ok(fps>0 && fps<=31, `idle scene animates within 30 fps budget: ${fps.toFixed(1)} fps`);
mf = await minFont();
ok(mf.min >= 11, `mission HUD min font ${mf.min}px (${mf.where})`);
await shot("pattern_downwind");
let tngShot = false;
let finals = 0;
const done1 = await fly((st) => {
  if (st.intentKw && /final/.test(st.id)) { finals++; return finals === 1 ? st.hint.replace("full stop", "touch and go") : st.hint.replace("touch and go", "full stop"); }
  return st.hint;
}, { onTng: async () => { if (!tngShot) { tngShot = true; await shot("touch_and_go"); } } });
ok(done1, "non-towered pattern flown to debrief");
const deb = await pg.evaluate(() => document.querySelector(".rd-debrief")?.innerText || "");
ok(/1 touch-and-go, then a full stop/.test(deb), "debrief reports 1 touch-and-go then a full stop");
const ov = await pg.evaluate(() => { const a = document.querySelector(".rd-debrief-label").getBoundingClientRect(), h = document.querySelector(".rd-debrief-h").getBoundingClientRect(); return a.bottom <= h.top + 1; });
ok(ov, "debrief label sits above the heading (no overlap)");
await shot("debrief");
const endFrames = await pg.evaluate(()=>window.__rdFrames);
await pg.waitForTimeout(3000);
ok(await pg.evaluate(()=>window.__rdFrames)===endFrames, "no 3D frames over 3 s on debrief");

// ---------- Non-towered inbound view ----------
await startMission("sqf-inbound");
await pg.waitForTimeout(2500);
await shot("inbound");
const gps = await pg.locator("#fs-gps-telem").innerText();
ok(/10\.0 NM/.test(gps), `GPS at the 10-mile call shows 10.0 NM (${gps.replace(/\n/g, " ")})`);

// ---------- Towered arrival (default full stop) ----------
await startMission("sqr-arrival");
await pg.waitForTimeout(1200);
await shot("tower");
const done2 = await fly();
ok(done2, "towered arrival flown to debrief");

ok(await pg.evaluate(() => window.__played > 1 && !window.__spoken.some(t=>t.trim())), "recorded transmissions played without fallback to speech synthesis");
const real = errs.filter((e) => !/favicon|404/.test(e));
ok(real.length === 0, `console errors: ${real.slice(0, 3).join(" | ")}`);
await b.close();
console.log(bad ? `radio-v7 (${dev.tag}): ${bad} FAILED` : `radio-v7 (${dev.tag}): all passed`);
process.exit(bad ? 1 : 0);
