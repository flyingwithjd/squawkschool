// Check the visible answer rows, not just scrollY. Changing their width or
// swapping a control for a shorter result can shift content without a scroll.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p, press}) => {
  await p.goto(new URL(process.env.BASE || "http://127.0.0.1:8765").origin + "/lesson/gl1/check1");
  await p.locator(".reader .sec").waitFor();
  await p.evaluate(async () => {
    const v = document.querySelector("meta[name=build]").content;
    const {session} = await import("/js/views/quiz.js?v=" + v);
    const host = document.createElement("div");
    host.className = "quiz-in-lesson";
    document.querySelector(".reader .sec").replaceChildren(host);
    document.querySelector(".secnav")?.remove();
    window.submissions = [];
    session(host, {queue:["gl1-04","gl2c-98","em1-14"], mode:"learn", inLesson:true,
      onAnswer:id => window.submissions.push(id)});
    await document.fonts.ready;
  });
  const settle = () => p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  const geometry = () => p.evaluate(() => [
    scrollY, ...Array.from(document.querySelectorAll(".qtext,.choice,.order-item"), el => {
      const r = el.getBoundingClientRect();
      return [r.top,r.left,r.width,r.height];
    })
  ]);
  const still = async button => {
    await button.evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
    await settle();
    const before = await geometry();
    await press(button);
    await settle();
    assert.deepEqual(await geometry(), before);
  };
  const visibleFocus = async () => {
    await settle();
    assert.ok(await p.evaluate(() => {
      const r = document.activeElement.getBoundingClientRect();
      const nav = document.querySelector(".nav");
      const bottom = getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
      return r.top >= document.querySelector(".top").getBoundingClientRect().bottom && r.bottom <= bottom + 1;
    }), "keyboard focus clears fixed navigation");
  };
  const tabTo = async selector => {
    for (let n=0; n<14; n++) {
      await p.keyboard.press(process.env.WEBKIT ? "Alt+Tab" : "Tab");
      await visibleFocus();
      if (await p.locator(selector + ":focus").count()) return;
    }
    assert.fail("Could not focus " + selector);
  };

  assert.equal(await p.locator(".conf .chip:disabled").count(), 3);
  await still(p.locator(".choice").first());
  await still(p.locator(".choice").last());
  await still(p.locator(".conf .chip").last());
  assert.equal(await p.locator(".verdict .big:focus").count(), 1);
  await p.keyboard.press("Enter");
  await p.keyboard.press("1");
  await visibleFocus();
  await p.keyboard.press("ArrowUp");
  assert.ok(await p.locator(".choice").last().evaluate(el => el.matches(':focus[aria-checked="true"]')));
  await visibleFocus();
  await tabTo(".conf .chip");
  await p.keyboard.press("Space");
  await visibleFocus();
  await tabTo(".verdict [data-primary]");
  await p.keyboard.press("Enter");
  await p.locator(".order-pick").evaluateAll(buttons => buttons.slice(0,-1).forEach(b => b.click()));
  await still(p.locator(".conf .chip").first());
  assert.deepEqual(await p.evaluate(() => window.submissions), ["gl1-04","gl2c-98","em1-14"]);
  await press(p.locator(".verdict button[data-primary]"));
  await p.locator(".quiz-results").waitFor();
});
