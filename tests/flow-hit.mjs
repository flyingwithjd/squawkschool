// A tap on a control's visible body (or its label) must register that control, not a neighbor.
// Hit rects of different controls must not overlap. The switch-row bug was STROBE sitting
// under AVIONICS after group-bbox hit targets were inflated by the labels.
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const BASE = process.env.BASE || "http://127.0.0.1:8765/index.html";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"), args: ["--enable-unsafe-swiftshader"] });

const ROUTES = [
  ["#/lesson/gl1/ground", "start"],
  ["#/lesson/gl1/runup", "runup"],
  ["#/procedures/takeoff/drill", "takeoff"],
  ["#/procedures/climb/drill", "climb"],
  ["#/procedures/cruise/drill", "cruise"],
  ["#/procedures/descent/drill", "descent"],
  ["#/procedures/preland/drill", "preland"],
  ["#/procedures/landing/drill", "landing"],
  ["#/procedures/goaround/drill", "goaround"],
  ["#/procedures/afterland/drill", "afterland"],
];
const VIEWS = [[744, 1133, "ipad"], [390, 844, "phone"], [844, 390, "landscape"]];

const ov = (a, b) => a.x + a.w > b.x + 0.05 && b.x + b.w > a.x + 0.05 && a.y + a.h > b.y + 0.05 && b.y + b.h > a.y + 0.05;

async function arm(p) {
  await p.evaluate(() => {
    window.__hit = null;
    const svg = document.querySelector("svg.sf-panel");
    if (!svg || svg.dataset.hitArm) return;
    svg.dataset.hitArm = "1";
    const mark = (e) => { const g = e.target.closest?.(".sf-c"); if (g) window.__hit = g.getAttribute("data-id"); };
    svg.addEventListener("pointerdown", mark, true);
    svg.addEventListener("click", mark, true);
  });
}

async function showMode(p, mode) {
  const chip = p.locator(`.viz.startflow .chip[data-v="${mode}"]`);
  if (await chip.count()) {
    const on = await chip.first().getAttribute("class");
    if (!/\bon\b|aria-pressed="true"|chip on/.test(on || "")) {
      await chip.first().click();
      await p.waitForTimeout(80);
    }
  }
}

// Touch layouts may start on a close-up. Audit every target at full scale.
async function fullPanel(p) {
  await p.evaluate(async () => {
    const sel=document.querySelector(".sf-tools select");
    if(!sel||sel.value==="all")return;
    sel.value="all";
    sel.dispatchEvent(new Event("change"));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
}

function auditFn() {
  const ov = (a, b) => a.x + a.w > b.x + 0.05 && b.x + b.w > a.x + 0.05 && a.y + a.h > b.y + 0.05 && b.y + b.h > a.y + 0.05;
  const svg = document.querySelector("svg.sf-panel");
  if (!svg) return { err: "no svg" };
  const nav = document.querySelector("nav.nav");
  const navTop = nav ? nav.getBoundingClientRect().top : innerHeight;
  const reveal = (el) => {
    el.scrollIntoView({ block: "center", inline: "nearest" });
    const r = el.getBoundingClientRect();
    if (r.bottom > navTop - 4) window.scrollBy(0, r.bottom - (navTop - 8));
    if (r.top < 8) window.scrollBy(0, r.top - 8);
    return el.getBoundingClientRect();
  };
  const at = (x, y) => document.elementFromPoint(x, y)?.closest(".sf-c")?.getAttribute("data-id") || null;
  const hits = [];
  const bodies = [];
  const labs = [];
  for (const g of svg.querySelectorAll(".sf-c")) {
    const id = g.getAttribute("data-id");
    if (!id) continue;
    for (const el of g.querySelectorAll(svg.closest(".sf-deck") ? "rect.sf-body" : ".sf-hit")) {
      hits.push({ id, x: +el.getAttribute("x"), y: +el.getAttribute("y"), w: +el.getAttribute("width"), h: +el.getAttribute("height") });
    }
    for (const el of g.querySelectorAll(".sf-body")) {
      const r = reveal(el);
      if (r.width < 0.5 || r.height < 0.5) continue;
      if (r.top < 4 || r.bottom > navTop - 2 || r.left < 0 || r.right > innerWidth) continue;
      // The yoke is hollow above the hub. Check both grips as well as the hub.
      for(const [u,v] of id==="yoke"?[[.5,.70],[.075,.3],[.925,.3]]:[[.5,.5]]){
        const x=r.left+r.width*u,y=r.top+r.height*v;
        bodies.push({id,x,y,ev:at(x,y)});
      }
    }
    for (const el of g.querySelectorAll(".sf-lab")) {
      const r = reveal(el);
      if (r.width < 0.5 || r.height < 0.5) continue;
      if (r.top < 4 || r.bottom > navTop - 2 || r.left < 0 || r.right > innerWidth) continue;
      labs.push({ id, t: (el.textContent || "").trim(), x: r.left + r.width / 2, y: r.top + r.height / 2, ev: at(r.left + r.width / 2, r.top + r.height / 2) });
    }
  }
  const overlaps = [];
  for (let i = 0; i < hits.length; i++) for (let j = i + 1; j < hits.length; j++) {
    if (hits[i].id === hits[j].id) continue;
    const A = hits[i], B = hits[j];
    if (ov(A, B)) {
      const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
      const oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
      overlaps.push(`${A.id}/${B.id} ${ox.toFixed(2)}x${oy.toFixed(2)}`);
    }
  }
  return { overlaps, bodies, labs, navTop };
}

let fail = 0, ok = 0;
const seenTap = new Set();
for (const [w, h, vname] of VIEWS) {
  for (const pn of ["r", "g"]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.addInitScript((pn) => { try { localStorage.setItem("sqs.access", "1"); localStorage.setItem("sqs.panel", pn); } catch {} }, pn);
    for (const [route, name] of ROUTES) {
      for (const mode of ["learn", "practice"]) {
        const tag = `${name} ${pn} ${mode} ${vname}`;
        await p.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 30000 });
        // Learn can open on a cabin detail with the full panel behind it.
        await p.waitForSelector(".viz.startflow .sf-tools select", {state:"attached",timeout:8000});
        // A tap uses absolute coordinates. Wait for the incoming page and
        // its fonts to settle before measuring touch targets.
        await p.evaluate(async () => {
          await document.fonts.ready;
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const panel = document.querySelector("svg.sf-panel");
          const transitions = document.getAnimations().filter(a =>
            a.effect?.target?.contains(panel) && Number.isFinite(a.effect.getComputedTiming().endTime));
          await Promise.allSettled(transitions.map(a => a.finished));
        });
        await showMode(p, mode);
        // Embedded panels can start off-screen. Their renderer sleeps until
        // intersection, so let the camera and its hit plane settle together.
        await p.locator(".sf-viewport").evaluate(el=>el.scrollIntoView({block:"center"}));
        await fullPanel(p);
        await p.waitForSelector(".viz.startflow svg.sf-panel", {timeout:8000});
        await p.waitForFunction(()=> {
          const box=document.querySelector(".sf-panel").viewBox.baseVal;
          return box.width>=1559 && !document.querySelector(".sf-panel g[aria-hidden=true]:not([data-id=yoke])");
        },null,{timeout:4000});
        await arm(p);
        const m = await p.evaluate(auditFn);
        if (m.err) { fail++; console.log("FAIL", tag, m.err); continue; }
        if (m.overlaps.length) { fail++; console.log("FAIL", tag, "hit overlap", m.overlaps); }
        else ok++;
        const badEv = [
          ...m.bodies.filter((x) => x.ev !== x.id).map((x) => `body ${x.id} -> ${x.ev}`),
          ...m.labs.filter((x) => x.ev !== x.id).map((x) => `label ${x.id} "${x.t}" -> ${x.ev}`),
        ];
        if (badEv.length) { fail++; console.log("FAIL", tag, "elementFromPoint", badEv); }
        else ok++;
        // Real touch at each on-screen body center. Every control is tapped on a floor
        // flow (runup) and a no-floor flow (climb); other routes still get the overlap
        // and elementFromPoint checks, plus the switch-row ids that regressed.
        const tapAll = name === "runup" || name === "climb";
        const switchRow = new Set(["strb", "avn", "bus1", "bus2", "land", "taxi", "nav", "malt", "mbat", "bcn", "pump"]);
        for (const body of m.bodies) {
          if (!tapAll && !switchRow.has(body.id)) continue;
          const key = `${vname}:${pn}:${mode}:${body.id}:${tapAll ? name : "row"}`;
          if (seenTap.has(key)) continue;
          seenTap.add(key);
          await fullPanel(p);
          await p.evaluate(({ x, y }) => {
            window.__hit = null;
            const nav = document.querySelector("nav.nav");
            const navTop = nav ? nav.getBoundingClientRect().top : innerHeight;
            const el = document.elementFromPoint(x, y);
            el?.scrollIntoView?.({ block: "center" });
            const r = el?.getBoundingClientRect?.();
            if (r && r.bottom > navTop - 4) window.scrollBy(0, r.bottom - (navTop - 8));
          }, { x: body.x, y: body.y });
          // Re-measure after scroll, then tap
          const pt = await p.evaluate((id) => {
            const nav = document.querySelector("nav.nav");
            const navTop = nav ? nav.getBoundingClientRect().top : innerHeight;
            const g = document.querySelector(`svg.sf-panel .sf-c[data-id="${id}"]`);
            const el = g?.querySelector(".sf-body");
            if (!el) return null;
            el.scrollIntoView({ block: "center", inline: "nearest" });
            let r = el.getBoundingClientRect();
            if (r.bottom > navTop - 4) window.scrollBy(0, r.bottom - (navTop - 8));
            if (r.top < 8) window.scrollBy(0, r.top - 8);
            r = el.getBoundingClientRect();
            if (r.top < 4 || r.bottom > navTop - 2 || r.left < 0 || r.right > innerWidth) return null;
            return { x: r.left + r.width / 2, y: r.top + r.height * (id==="yoke"?.70:.5) };
          }, body.id);
          if (!pt) continue;
          await arm(p);
          await p.evaluate(() => { window.__hit = null; });
          await p.touchscreen.tap(pt.x, pt.y);
          const got = await p.evaluate(() => window.__hit);
          if (got !== body.id) {
            // Click event should still have fired; one retry with a mouse click at the same point.
            await p.evaluate(() => { window.__hit = null; });
            await p.mouse.click(pt.x, pt.y);
            const got2 = await p.evaluate(() => window.__hit);
            if (got2 !== body.id) { fail++; console.log("FAIL", tag, `tap ${body.id} registered ${got2 || got}`); }
            else ok++;
          } else ok++;
        }
      }
    }
    await ctx.close();
  }
}
console.log(`${ok} clear, ${fail} failed`);
await b.close();
process.exit(fail ? 1 : 0);
