// Entry gate: blocks every route (deep links too) until the access code is entered, then remembers this device.
// Set SQS_TEST_CODE in the test environment before running node tests/gate.mjs [width height] [shot.png].
import { createRequire } from "module"; import { readFileSync, readdirSync } from "fs";
const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const code = process.env.SQS_TEST_CODE?.trim();
if (!code) throw new Error("Set SQS_TEST_CODE to run the access form test.");
const testCode = "  " + code.toUpperCase() + " ";
const [w = 1440, hh = 900, shot] = process.argv.slice(2); const W = +w, H = +hh;
const b = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome")
});
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1100, isMobile: W < 500 }); const pg = await ctx.newPage();
const errs = []; pg.on("pageerror", (e) => errs.push(e.message)); const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const vis = (sel) => pg.evaluate((s) => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0; }, sel);
// first paint: the gate is there and nothing else is (checked as soon as the DOM exists, before modules run)
await pg.goto(base+"/lesson/gl1/2", { waitUntil: "commit" }); await pg.waitForSelector("#gate", { state: "attached" });
ok(await pg.evaluate(() => document.documentElement.classList.contains("locked")), "html not locked at first paint");
await pg.waitForLoadState("load"); await pg.waitForTimeout(500);
ok(await vis("#gate"), "gate not visible"); ok(!(await vis("#main")), "main visible while locked"); ok(!(await vis("#nav")), "nav visible while locked");
ok(await pg.evaluate(() => !document.getElementById("main").children.length), "route rendered behind the gate");
ok(await pg.evaluate(() => document.activeElement && document.activeElement.id === "gate-code"), "input not focused");
ok(await pg.evaluate(() => parseFloat(getComputedStyle(document.getElementById("gate-code")).fontSize) >= 16), "input font < 16px (iOS zoom)");
ok(await pg.evaluate(() => !!document.querySelector('meta[name=robots][content*=noindex]')), "no robots noindex meta");
await pg.fill("#gate-code", "nope"); await pg.press("#gate-code", "Enter"); await pg.waitForTimeout(200);
ok((await pg.textContent(".gate-err")).trim().length > 0, "no error on wrong code"); ok(await vis("#gate"), "wrong code unlocked");
ok(await pg.evaluate(() => localStorage.getItem("sqs.access") == null), "flag set on wrong code");
await pg.fill("#gate-code", testCode); await pg.press("#gate-code", "Enter"); await pg.waitForTimeout(800);
ok(!(await vis("#gate")), "gate still visible after right code"); ok(await vis("#main") && await vis("#nav"), "site not shown after unlock");
ok(await pg.evaluate(() => location.pathname === "/lesson/gl1/2/" && document.getElementById("main").children.length > 0), "deep link not rendered after unlock");
ok(await pg.evaluate(() => localStorage.getItem("sqs.access") === "1"), "flag not stored");
await pg.reload(); await pg.waitForTimeout(800); ok(!(await vis("#gate")) && await vis("#main"), "asked again after reload");

// A first-time visitor can press Enter before even the gate module arrives.
// Hold a separate dependency to make the interval after unlock observable.
const fresh = await b.newPage({ viewport: {width: W, height: H} });
const docs = [];
fresh.on("request", r => { if (r.isNavigationRequest() && !r.redirectedFrom()) docs.push(new URL(r.url())); });
let allowGate, allowApp;
const waitGate = new Promise(resolve => allowGate = resolve);
const waitApp = new Promise(resolve => allowApp = resolve);
await fresh.route("**/js/gate.js*", async route => { await waitGate; await route.continue(); });
await fresh.route("**/js/app.js*", async route => { await waitApp; await route.continue(); });
await fresh.goto(base+"/course",{waitUntil:"commit"});
await fresh.fill("#gate-code",testCode);
await fresh.press("#gate-code","Enter");
allowGate();
await fresh.locator("#gate.approved").waitFor();
ok(await fresh.locator("#startup").isHidden(),"showed a loading screen after approval");
ok(await fresh.locator("#gate-code").isDisabled(),"code was not accepted");
ok(docs.length===1 && !docs[0].searchParams.has("code"),"early submit caused a navigation");
allowApp();
await fresh.locator("#cq").waitFor();
ok(fresh.url().endsWith("/course/") && await fresh.locator("#gate").isHidden() && await fresh.locator("#startup").isHidden(),"lost course after early unlock");
await fresh.close();
// the plain code never ships as a readable string
const files = ["index.html", ...readdirSync("js", { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => "js/" + f)];
ok(!files.some((f) => readFileSync(f, "utf8").toLowerCase().includes(code.toLowerCase())), "plain access code found in shipped files");
if (shot) { const p2 = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1100, isMobile: W < 500 })).newPage(); await p2.goto(base); await p2.waitForTimeout(700); await p2.screenshot({ path: shot }); }
ok(!errs.length, "page errors: " + errs.join(" | "));
console.log(`${W}px gate: ` + (fails.length ? "FAIL\n  " + fails.join("\n  ") : "ALL PASS")); await b.close(); process.exit(fails.length ? 1 : 0);
