// A student skips a check, returns, then pauses after two answers.
// Follow the real lesson, the saved session and a later scheduled review.
import assert from "node:assert/strict";
import { QUESTIONS } from "../data/index.js";
import { diagramTest } from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p,open,press}) => {
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1")));
  const click = selector => press(p.locator(selector));
  const next = () => click(".verdict [data-primary]");
  const answer = async (id,correct) => {
    const q = QUESTIONS[id];
    assert.equal(await p.locator(".qtext").textContent(),q.q);
    const choices = p.locator(".choice");
    const pick = await choices.evaluateAll((buttons,[right,ok]) =>
      buttons.findIndex(b => (b.lastChild.textContent===right)===ok),[q.c[q.a],correct]);
    assert.ok(pick>=0);
    await press(choices.nth(pick));
    await click(".conf .chip:last-child");
    await p.locator(".review-note").waitFor();
  };
  const contents = () => click(".prog-trig");
  const check = "gl1/check1";
  await open(check,".skip-now");
  await click(".skip-now");
  await p.locator(".secnav").waitFor();
  await open(check,".cp-btns .pri");
  await click(".cp-btns .pri");
  await answer("gl1-02",true);
  await contents();
  assert.equal(await p.locator("#lready .study-info").getAttribute("data-known"),"1");
  await contents();
  await next();
  await answer("gl1t-01",false);
  await contents();
  assert.equal(await p.locator(".prog-row .prog-tag").textContent(),"Blind spot");
  await contents();

  await p.goto(base+"/session/");
  const resume = p.locator(".session-hero .btn");
  assert.equal(await resume.getAttribute("href"),"/lesson/"+check);
  await press(resume);
  assert.match(await p.locator(".cp-msg").textContent(), /1 question left/);
  await click(".cp-btns .pri");
  await answer("gl1-16",false);
  const before = await saved();
  assert.deepEqual(Object.values(before.items).map(it=>it.n),[1,1,1]);
  assert.equal(before.lessons.gl1.cp.check1.n,3);
  await click(".quiz-compare");
  const sheet = p.locator("dialog.quiz-work");
  await sheet.locator(".compare-task input[type=text]").fill("13");
  await press(sheet.locator(".compare-task .calc-check"));
  assert.match(await sheet.locator(".compare-feedback strong").textContent(),/Correct/);
  await press(sheet.getByRole("button",{name:"Close",exact:true}));
  await sheet.waitFor({state:"detached"});
  assert.deepEqual(await saved(),before,"Work it out must leave the grade untouched");
  await next();
  assert.match(await p.locator(".score-known").textContent(),/Core topics on track · 1 of 3/);

  // Both misses are due. Certain answers earn quiz points immediately.
  // The first review still leaves each blind spot open.
  const due = Math.max(...Object.keys(before.blind).map(id=>before.items[id].due));
  await p.addInitScript(now => { Date.now = () => now; },due+1);
  await p.goto(base+"/review/questions/");
  for (const id of ["gl1t-01","gl1-16"]) {
    await answer(id,true);
    assert.match(await p.locator(".review-note").textContent(),/1 of 3/);
    await next();
  }
  assert.match(await p.locator(".cal").textContent(),/Certain 2\/2/);
  assert.match(await p.locator(".score-known").textContent(),/Core topics on track · 2 of 2/);
  const after = await saved();
  for (const id of Object.keys(before.blind)) {
    assert.equal(after.blind[id].k,1);
    assert.equal(after.items[id].n,2);
  }
}, {
  widths:"390,1366",
  prepare:p => p.addInitScript(()=>{
    if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1",JSON.stringify({
      v:1,items:{},lessons:{gl1:{read:["parts","c172"]}}
    }));
  })
});
