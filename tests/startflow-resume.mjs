// Exercise the lesson wrappers as well as the shared procedure trainer.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({ p, open, press }) => {
  const trainer = p.locator(".viz.startflow");
  const card = trainer.locator(".sf-card");
  const chip = name => trainer.locator('[data-v="' + name + '"]');
  const station = n => trainer.locator('[data-id="s' + n + '"]').press("Enter");
  const backFromTools = async () => {
    await press(p.locator('[data-nav="tools"]'));
    await trainer.waitFor({ state:"detached" });
    await press(p.locator("#page-back"));
    await trainer.waitFor();
  };
  const saved = page => p.evaluate(async key => {
    const tag = document.querySelector('meta[name="build"]').content;
    const {lessonState} = await import("/js/core/store.js?v=" + tag);
    return lessonState("gl1").views?.[key]?.startflow;
  }, page);

  await open("gl1/walk", ".sf-walkflow");
  assert.equal(await saved("walk"), undefined, "mount alone does not record an action");
  await station(5);
  await backFromTools();
  assert.match(await card.innerText(), /station 5 of 8/i);
  assert.equal(await trainer.locator(".sf-c.on").getAttribute("data-id"), "s5");
  await press(chip("practice"));
  await station(2); // miss before leaving
  await backFromTools();
  assert.equal(await chip("practice").getAttribute("aria-pressed"), "true");
  assert.match(await card.innerText(), /try another station/i);
  await station(1);
  await p.reload();
  assert.match(await card.innerText(), /station 2 of 8/i);
  for (let n = 2; n <= 8; n++) await station(n);
  const score = await card.innerText();
  assert.match(score, /7 of 8 first try/i);
  assert.match(score, /Missed: Cabin\./);
  await backFromTools();
  assert.equal(await card.innerText(), score, "no duplicate credit on return");
  await press(trainer.getByRole("button", {name:"Again", exact:true}));
  await p.reload();
  assert.match(await card.innerText(), /station 1 of 8/i);
  assert.deepEqual((await saved("walk")).missed, []);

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
