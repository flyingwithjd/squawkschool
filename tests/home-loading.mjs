// A returning student can check readiness before asking for a lesson definition.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { historyFor } from "./study-fixture.mjs";

const origin = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p, press}) => {
  const state = historyFor({lessons:["gl3"], answers:2, miss:1});
  state.lessons.gl3.page = "load";
  await p.addInitScript(s => localStorage.setItem("ppg.v1", JSON.stringify(s)), state);
  const glossary = ["/js/core/rich.js", "/data/glossary.js"], requests = [];
  p.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (glossary.includes(path)) requests.push(path);
  });
  const help = async (selector, title) => {
    const trigger = p.locator(selector + " .study-info");
    await press(trigger);
    const dialog = p.locator("dialog.study-help");
    await dialog.waitFor();
    assert.equal(await dialog.locator("h2").textContent(), title);
    await press(dialog.getByRole("button", {name:"Close"}));
    await dialog.waitFor({state:"detached"});
    assert.ok(await trigger.evaluate(el => el === document.activeElement));
  };
  await p.goto(origin + "/");
  const main = await p.locator("main").elementHandle();
  await help("#ready-card", "How readiness works");
  await help("#blind-card", "How to clear blind spots");
  assert.deepEqual(requests, [], "Home help should work without loading definitions");
  await press(p.locator('[data-nav="review"]'));
  await press(p.locator('#review-all'));
  await help(".review-new", "How to clear blind spots");
  await press(p.locator("#bs-guide"));
  await p.locator("#study-skill").waitFor();
  assert.deepEqual(requests, [], "The map and study guide only need study help");
  await press(p.locator('[data-nav="tools"]'));
  await p.locator("main .tools-hero").waitFor();
  assert.deepEqual(requests, [], "Tools links to the glossary without fetching the dictionary");

  // Stay in this document so a cached help promise can't hide a missing initializer.
  await press(p.locator('[data-nav="home"]'));
  await press(p.locator('.last-opened[href="/lesson/gl3/load"]'));
  const term = p.locator('.prose .gl[data-term="load factor"]').first();
  // A term in the middle of a narrow screen can put the last definition
  // link directly on top of the bottom navigation.
  await term.evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
  await press(term);
  await p.locator('#pop a[href="/glossary?term=load-factor"]').waitFor();
  assert.equal(await term.getAttribute("aria-expanded"), "true");
  assert.ok(await p.locator("#pop").evaluate(pop => {
    const box = pop.getBoundingClientRect(), top = document.getElementById("top").getBoundingClientRect();
    const nav = document.getElementById("nav");
    const limit = getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    return box.top >= top.bottom && box.bottom <= limit;
  }), "A definition should leave both navigation bars available");
  assert.deepEqual(requests.sort(), glossary.sort());
  await press(p.locator('[data-nav="home"]'));
  await p.locator("#pop").waitFor({state:"hidden"});
  await help("#ready-card", "How readiness works");
  assert.ok(await main.evaluate(el => el.isConnected));
  // A cold Tools visit also uses the document's preload list.
  requests.length = 0;
  await p.goto(origin + "/tools/");
  await p.locator("main .tools-hero").waitFor();
  assert.deepEqual(requests, [], "Opening Tools directly should defer the dictionary");
  await press(p.locator('main a[href="/glossary"]'));
  await p.locator(".glossary-entries article").first().waitFor();
  assert.deepEqual(requests.sort(), glossary.sort());
}, {widths:"390,1280"});
