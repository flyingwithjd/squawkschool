// Exercise the lesson wrappers as well as the shared procedure trainer.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({ p, open, press }) => {
  const trainer = p.locator(".viz.startflow");
  const card = trainer.locator(".sf-card");
  const chip = name => trainer.locator('[data-v="' + name + '"]');
  const backFromTools = async (view=trainer) => {
    await press(p.locator('[data-nav="tools"]'));
    await view.waitFor({state:"detached"});
    await press(p.locator("#page-back"));
    await view.waitFor();
  };
  const saved = page => p.evaluate(async key => {
    const tag = document.querySelector('meta[name="build"]').content;
    const {lessonState} = await import("/js/core/store.js?v=" + tag);
    return lessonState("gl1").views?.[key]?.startflow;
  }, page);

  const walk=await open("gl1/walk", ".cl-walk");
  const progress=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1"))?.checklists?.phases?.["r-walk"]);
  assert.equal(await progress(),undefined,"mount alone does not record an action");
  await press(walk.locator(".cl-map-button"));
  await walk.locator('[data-id="s5"]').press("Enter");
  await backFromTools(walk);
  assert.match(await walk.locator(".cl-kicker").innerText(),/station 5 of 8/i);
  assert.equal(await walk.locator('[data-id="s5"]').getAttribute("aria-pressed"),"true");
  await press(walk.locator("[data-act=do]"));
  await p.reload();
  await walk.locator('[data-answer="0"]').waitFor();
  assert.equal((await progress()).seen,1);
  assert.deepEqual((await progress()).done,[]);
  await press(walk.locator('[data-answer="0"]'));
  await press(walk.locator("[data-act=next]"));
  await backFromTools(walk);
  assert.deepEqual((await progress()).done,["drains"]);
  assert.equal(await walk.locator("h2").innerText(),"Engine oil");

  await open("gl1/ground", ".sf-deck");
  await press(chip("g"));
  await press(chip("warm"));
  await press(trainer.getByRole("button", {name:"Go to Start", exact:true}));
  const step = await card.locator(".label").textContent();
  assert.match(step, /step 8 of 14/i);
  await p.evaluate(() => localStorage.setItem("sqs.panel", "r"));
  await backFromTools();
  for (const name of ["g","warm"]) assert.equal(await chip(name).getAttribute("aria-pressed"), "true");
  assert.equal(await card.locator(".label").textContent(), step);
  assert.ok(await trainer.locator('.sf-ramp[data-ramp="visitor"]').isVisible(),"a saved position cannot clear the ramp");
  for(const action of ["hold","nose","tail","call"])await press(trainer.locator('.sf-ramp [data-action="'+action+'"]'));
  assert.equal(await trainer.locator(".sf-c.on").getAttribute("data-id"), "key");
  await press(chip("practice"));
  const checkThrottle = async value => {
    await trainer.locator('.sf-panel [data-id="thr"]').press("Enter");
    await trainer.locator(".sf-operate input").fill(value);
    await press(trainer.locator(".sf-check"));
  };
  await checkThrottle("8");
  await backFromTools();
  await checkThrottle("2");
  assert.deepEqual((await saved("ground")).missed, [0], "failed settings count after leaving");

  await open("gl1/runup", ".sf-deck");
  await press(trainer.getByRole("button", {name:"Go to Run-up"}));
  const runup = await saved("runup");
  await p.reload();
  await trainer.waitFor();
  assert.deepEqual(await saved("runup"), runup);
  assert.equal(await trainer.locator(".sf-c.on").first().getAttribute("data-id"), "thr");
  await p.evaluate(async () => {
    const tag = document.querySelector('meta[name="build"]').content;
    const {lessonState, save} = await import("/js/core/store.js?v=" + tag);
    Object.assign(lessonState("gl1").views.runup.startflow, {step: -1, missed: ["broken"]});
    save(true);
  });
  await p.reload();
  assert.match(await card.innerText(), /step 1 of/i);
  assert.equal(await chip("learn").getAttribute("aria-pressed"), "true");
}, {widths:"390,1280"});
