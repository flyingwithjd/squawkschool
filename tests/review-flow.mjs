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
    if (container === ".review-note") await trigger.evaluate(b => b.scrollIntoView({block:"center"}));
    await trigger.click();
    await dialog.waitFor();
    const description = await dialog.innerText();
    assert.match(description, match);
    if (container === ".kc-stat") assert.match(description, /core topics taught in this lesson/);
    assert.match(description, /2 correct scheduled reviews in a row/);
    assert.match(description, /Each core topic has one review schedule/);
    assert.match(description, /3 in a row if the miss was marked Certain/);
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
  // Runs in the page with the same module instances the app uses.
  const engine = (fn, arg) => page.evaluate(async ([src, arg]) => {
    const tag = document.querySelector('meta[name="build"]').content;
    const load = path => import("/" + path + ".js?v=" + tag);
    const mods = { ...(await load("data/index")), ...(await load("js/core/store")), ...(await load("js/core/srs")),
      ...(await load("js/core/mastery")), ...(await load("js/core/progress")), ...(await load("js/core/flow")) };
    return new Function("return " + src)()(mods, arg);
  }, [fn.toString(), arg]);
  // Answer everything else on the page so only one core question is left.
  const { id, topic, text } = await engine(E => {
    const c = E.unitConcepts("gl3").find(c => E.QUESTIONS[c.qs[0]].c && !E.QUESTIONS[c.qs[0]].type);
    const sid = c.page.split("/")[1], id = c.qs[0];
    E.lessonState("gl3").read.push(sid);
    for (const other of E.pageIds("gl3", sid)) if (other !== id) E.review(other, {ok:true, conf:"sure", now:Date.now() - 1000});
    E.save(true);
    return {id, topic:E.QUESTIONS[id].t, text:E.QUESTIONS[id].q};
  });
  await go("practice/gl3");
  await page.waitForSelector(".qtext");
  assert.equal(await page.locator(".qtext").textContent(), text);
  const wrong = await engine((E, id) => {
    const q = E.QUESTIONS[id], correct = q.c[q.a];
    return [...document.querySelectorAll(".choice")].findIndex(b => b.lastChild.textContent !== correct);
  }, id);
  await page.locator(".choice").nth(wrong).click();
  await checkHelp(".conf", /guesses don’t count/, "button");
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
  // The first retry after a miss returns to the missed question.
  assert.equal(await page.locator(".qtext").textContent(), text);
  assert.equal(await page.locator(".blind-tag").count(), 1);
  // GL1: read up to the first core topic, then try everything it unlocks.
  const gl1 = await engine(E => {
    const pages = E.pagesOf("gl1").map(p => p.id), list = E.unitConcepts("gl1");
    const at = pages.indexOf(list[0].page.split("/")[1]);
    E.lessonState("gl1").read.push(...pages.slice(0, at));
    E.save(true);
    return {at, pages:pages.length, total:list.length};
  });
  await go("lesson/gl1/" + gl1.at);
  await page.locator(".pg.next").click(); // Finish the page before testing what it unlocks.
  await go("lesson/gl1/wrap");
  const buttons = page.locator(".cp-btns button");
  assert.equal(await page.locator(".secnav").count(), 0);
  assert.equal(await page.locator(".prog-lab").textContent(), `${gl1.at + 1} / ${gl1.pages}`);
  const shown = await buttons.allTextContents();
  assert.equal(shown.length, 2);
  assert.equal(shown[0], "Continue reading");
  assert.match(shown[1], /^Practice \d+ questions?$/);
  const tried = await engine(E => {
    const ids = E.onlyReached(E.wrapPool("gl1", E.pagesOf("gl1")));
    const cores = E.unitConcepts("gl1").filter(c => ids.includes(c.qs[0]));
    cores.forEach((c, i) => E.review(c.qs[0], {ok:i > 0, conf:"sure"}));
    for (const id of ids) if (!E.get(id)?.n) E.review(id, {ok:true, conf:"sure"});
    E.save(true);
    return {n:ids.length, cores:cores.length};
  });
  await page.reload();
  await page.waitForSelector(".cp-intro");
  assert.deepEqual(await buttons.allTextContents(), ["Continue reading"]);
  await page.locator(".kc-detail > summary").click();
  assert.match(await page.locator(".kc-stat").textContent(), new RegExp(`${tried.n} of \\d+ tried.*Readiness · \\S+ · ${tried.cores} of ${gl1.total} core topics checked`));
  const onTrack = new RegExp(`Core topics on track · \\d+ of ${gl1.total}`);
  await checkHelp(".kc-stat", onTrack, "outside");
  await page.locator(".prog-trig").click();
  await checkHelp("#lready", onTrack);
  assert.ok(await page.locator(".prog-menu").isVisible(), "Escape only closes the dialog");
  await page.locator(".prog-trig").click();
  await go("");
  await checkHelp("#ready-card", /across the whole course/);
  await checkHelp("#blind-card", /How to clear blind spots/, "button");
  await page.locator("#blind-card .go").click();
  await page.waitForURL("**/blindspots/");
  await checkHelp(".blind-lesson .hero", /Any miss opens a blind spot/);
  await go("lesson/gl1/wrap");
  await setTime(due + 24 * 3600000);
  await page.reload();
  await page.waitForSelector(".cp-intro");
  await page.getByRole("button", {name:"Continue reading"}).click();
  await page.waitForURL(`**/lesson/gl1/${gl1.at + 1}/`);
  await page.locator(".pg.next").click();
  await go("lesson/gl1/wrap");
  assert.equal((await buttons.allTextContents())[0], "Continue reading");
  await page.locator(".kc-detail > summary").click();
  const open = await engine(E => E.onlyReached(E.wrapPool("gl1", E.pagesOf("gl1"))).filter(id => E.canAsk(id)).length);
  await page.getByRole("button", {name:`All ${open} in order`}).click();
  assert.match(await page.locator(".qhead").textContent(), new RegExp(`Answered 0 / ${open}(?!\\d)`));
  assert.deepEqual(errors, []);
  console.log("PASS cross-tab save, reload, seven study routes, due-time retry and GL1 set choices at", width);
} finally { await browser.close(); }
