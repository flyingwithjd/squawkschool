// Browser regression for a student who misses one question, opens a new tab
// and tries every study route while the rest of the page is waiting too.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = await (process.env.WEBKIT ? webkit.launch() : chromium.launch({
  executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args: ["--enable-unsafe-swiftshader"]
}));
try {
  const width = +(process.env.WIDTH || 390);
  const ctx = await browser.newContext({ viewport: { width, height: width < 360 ? 568 : 860 }, reducedMotion: "reduce" });
  const errors = [];
  ctx.on("page", p => p.on("pageerror", e => errors.push(e.message)));
  const t = new Date(2026, 11, 12, 2, 10).getTime();
  await ctx.addInitScript(time => {
    if (location.protocol === "about:") return;
    localStorage.setItem("sqs.access","1");
    Date.now = () => Number(sessionStorage.getItem("testTime") || time);
  }, t);
  const page = await ctx.newPage(), idle = await ctx.newPage();
  page.setDefaultTimeout(4500);
  const go = async route => {
    await page.goto(base + "/" + route);
    await page.waitForFunction(() => document.querySelector("main")?.innerText.trim().length > 10);
    await page.waitForTimeout(120);
  };
  const dialog = page.getByRole("dialog");
  async function checkHelp(container, match, dismiss = "Escape") {
    const trigger = page.locator(container + " .study-info").first();
    const before = page.url();
    await trigger.click();
    await dialog.waitFor();
    const description = await dialog.innerText();
    assert.match(description, match);
    if (container === ".kc-stat") assert.match(description, /35 shared questions count under other units/);
    assert.match(description, /2 scheduled reviews in a row/);
    assert.match(description, /first try or a scheduled review/);
    assert.match(description, /Certain takes 3 in a row/);
    assert.match(description, /12 hours/);
    assert.ok(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth && d.offsetWidth <= innerWidth && d.offsetHeight <= innerHeight));
    if (dismiss === "outside") await page.mouse.click(2, 2);
    else if (dismiss === "button") await dialog.getByRole("button", { name: "Close" }).click();
    else await page.keyboard.press(dismiss);
    await dialog.waitFor({ state: "detached" });
    assert.ok(await trigger.evaluate(b => b === document.activeElement));
    assert.equal(page.url(), before);
  }
  await go("review");
  await checkHelp(".review-new", /How readiness works/);
  await idle.goto(base + "/course");
  await idle.waitForSelector("#cq");
  const { id, topic, text } = await page.evaluate(async () => {
    const tag = document.querySelector('meta[name="build"]').content;
    const core = path => import("/js/core/" + path + ".js?v=" + tag);
    const {QUESTIONS} = await import("/data/index.js?v=" + tag);
    const {pageIds} = await core("flow"), s = await core("store"), {review} = await core("srs");
    s.lessonState("gl3").read.push("forces");
    const [id, ...rest] = pageIds("gl3","forces");
    for (const other of rest) review(other, {ok:true, conf:"sure"});
    return {id, topic:QUESTIONS[id].t, text:QUESTIONS[id].q};
  });
  await go("practice/gl3");
  await page.waitForSelector(".qtext");
  const wrong = await page.evaluate(async id => {
    const {QUESTIONS} = await import("/data/index.js?v=" + document.querySelector('meta[name="build"]').content);
    const q = QUESTIONS[id], correct = q.c[q.a];
    return [...document.querySelectorAll(".choice")].findIndex(b => b.lastChild.textContent !== correct);
  }, id);
  await page.locator(".choice").nth(wrong).click();
  await checkHelp(".conf", /quiz points/, "button");
  await page.locator(".conf .chip").last().click();
  await checkHelp(".review-note", /0 \/ 3/);
  assert.match(await page.locator(".review-note").innerText(), /Blind spot.*3.*\nNext review in 12 hours/);
  const due = t + 12 * 3600000;
  await idle.waitForFunction(async id => {
    const v = document.querySelector('meta[name="build"]').content;
    return (await import("/js/core/srs.js?v=" + v)).isBlind(id);
  }, id);
  await idle.close();
  await page.locator(".verdict [data-primary]").click();
  assert.equal(await page.locator(".next-btns button").count(), 1);
  const setTime = ts => page.evaluate(t => sessionStorage.setItem("testTime", String(t)), ts);
  await setTime(t + 3 * 60000);
  await page.reload();
  assert.equal(await page.evaluate(id => JSON.parse(localStorage.getItem("ppg.v1")).items[id].due, id), due);
  for (const route of ["practice/gl3","review","today","drill/"+topic,"lesson/gl3/check1","lesson/gl3/wrap","blindspots/quiz"]) {
    await go(route);
    assert.equal(await page.locator(".qtext, #bl-start, .next-btns .btn.arrow").count(), 0, route);
    assert.match(await page.locator("main").innerText(), /in 12 hours/i, route);
  }
  await setTime(due - 1);
  await go("review");
  assert.match(await page.locator("main").innerText(), /in 1 minute/i);
  await setTime(due);
  await go("");
  await page.locator(".review-status a").click();
  await page.waitForSelector(".qtext");
  assert.equal(await page.locator(".qtext").textContent(), text);
  assert.equal(await page.locator(".blind-tag").count(), 1);
  // GL1: its first page unlocks 12 items. A normal set can contain all
  // twelve. Once a second page is read there are 19 and the choices differ.
  await go("lesson/gl1/0");
  await page.locator(".pg.next").click(); // Finish the page before testing what it unlocks.
  await go("lesson/gl1/wrap");
  const buttons = page.locator(".cp-btns button");
  assert.equal(await page.locator(".secnav").count(), 0);
  assert.equal(await page.locator(".prog-lab").textContent(), "1 / 19");
  assert.deepEqual(await buttons.allTextContents(), ["Continue reading", "Practice 2 questions"]);
  await page.evaluate(async () => {
    const v = document.querySelector('meta[name="build"]').content;
    const {review} = await import("/js/core/srs.js?v=" + v);
    const {pageIds} = await import("/js/core/flow.js?v=" + v);
    pageIds("gl1", "parts").forEach((id, i) => review(id, {ok:i < 6, conf:"sure"}));
  });
  await page.reload();
  await page.waitForSelector(".cp-intro");
  assert.deepEqual(await buttons.allTextContents(), ["Continue reading"]);
  await page.locator(".kc-detail > summary").click();
  assert.match(await page.locator(".kc-stat").textContent(), /12 of 137 tried.*Readiness · 6 of 137 \(4%\)/);
  await checkHelp(".kc-stat", /4%\s+Readiness credit · 6 of 137/, "outside");
  await page.locator(".prog-trig").click();
  await checkHelp("#lready", /6 of 137/);
  assert.ok(await page.locator(".prog-menu").isVisible(), "Escape only closes the dialog");
  await page.locator(".prog-trig").click();
  await go("");
  await checkHelp("#ready-card", /entire stage/);
  await checkHelp("#blind-card", /How to clear blind spots/, "button");
  await page.locator("#blind-card .go").click();
  await page.waitForURL("**/blindspots/");
  await checkHelp(".blind-lesson .hero", /Any miss opens a blind spot/);
  await go("lesson/gl1/wrap");
  await setTime(due + 24 * 3600000);
  await page.reload();
  await page.waitForSelector(".cp-intro");
  assert.deepEqual(await buttons.allTextContents(), ["Continue reading", "Review 2 questions"]);
  await page.getByRole("button", {name:"Continue reading"}).click();
  await page.waitForURL("**/lesson/gl1/1/");
  await page.locator(".pg.next").click();
  await go("lesson/gl1/wrap");
  assert.deepEqual(await buttons.allTextContents(), ["Continue reading", "Review 2 questions"]);
  await page.locator(".kc-detail > summary").click();
  await page.getByRole("button", {name:"All 19 in order"}).click();
  assert.match(await page.locator(".qhead").textContent(), /Answered 0 \/ 19/);
  assert.deepEqual(errors, []);
  console.log("PASS cross-tab save, reload, seven study routes, due-time retry and GL1 set choices at", width);
} finally { await browser.close(); }
