// Answer at realistic reading positions, including near phone navigation.
// An answer that is already readable should never recenter the whole figure.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p, open, press}) => {
  async function place(node, offset) {
    await node.evaluate(async (el, offset) => {
      await document.fonts.ready;
      window.scrollBy({top:el.getBoundingClientRect().top - (innerHeight - offset), behavior:"instant"});
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, offset);
  }
  const top = node => node.evaluate(e => e.getBoundingClientRect().top);
  async function stays(node, action, label) {
    const start = await top(node);
    await press(action);
    await p.waitForTimeout(100);
    const shift = (await top(node)) - start;
    assert.ok(Math.abs(shift) < 2, `${label} shifted ${shift}px`);
  }

  // Cover a stage that changes its SVG crop, a wrapping readout and
  // a camera move. The controls outside the picture stay put in all three.
  for (const [path, type, values] of [
    ["gl15/apt", "lights", ["papi", "vasi", "runway", "taxi"]],
    ["fl5/what", "slip", ["crab", "fwd"]],
    ["gl10/overview", "airspace", ["B", "C"]]
  ]) {
    const fig = await open(path, `[data-viz="${type}"] .viz`);
    for (const value of values) {
      const control = fig.locator(`.ctrl .chip[data-v="${value}"]`);
      await place(control, 175);
      const stage = fig.locator(".stage");
      const bounds = await stage.boundingBox();
      await stays(control, control, type + " " + value);
      assert.deepEqual(await stage.boundingBox(), bounds, type + " stage moved");
      assert.equal(await control.getAttribute("aria-pressed"), "true");
    }
  }

  const worked = await open("gl2/combust", "[data-viz=worked]");
  const toggle = worked.locator(".worked-toggle");
  await place(toggle, 250);
  const graphic = worked.locator(".worked-art");
  const artTop = await top(graphic);
  await stays(toggle, toggle, "Show reasoning");
  assert.ok(Math.abs((await top(graphic))-artTop) < 2, "Worked example moved");

  // A button barely above the navigation used to leave the answer behind
  // that bar. Keep the changed picture and the opening explanation together.
  const original = p.viewportSize();
  if (original.width === 320) await p.setViewportSize({width:320,height:568});
  const road = await open("gl9/terrain/view/2", "[data-viz=worked]");
  const show = road.locator(".worked-toggle");
  await place(show, 120);
  await press(show);
  await p.waitForTimeout(100);
  const visible = await road.evaluate(el => {
    const nav = document.querySelector("nav.nav");
    const top = Math.max(...[".top",".reader > .prog"].map(s=>document.querySelector(s)?.getBoundingClientRect().bottom||0));
    const bottom = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    const art = el.querySelector(".worked-art").getBoundingClientRect();
    const why = el.querySelector(".worked-reason p").getBoundingClientRect();
    return [art.top - top, bottom - Math.min(why.bottom, why.top + 96)];
  });
  assert.ok(visible.every(v => v >= 0), "Diagram or feedback clipped by sticky controls: "+visible);
  await p.setViewportSize(original);
  const scenario = await open("gl1/scn", ".sc-decision");
  await place(scenario, 315);
  await stays(scenario, scenario.locator(".sc-opt").first(), "Scenario");
  assert.ok(await scenario.locator(".sc-mark").isVisible());

  const check = await open("gl2/koel", ".switch-lesson-view");
  await press(check.locator("button").last());
  const yes = p.locator(".inop-check .hv-step.on .hv-btn").first();
  await place(yes, 310);
  await stays(yes, yes, "Equipment answer");
  assert.ok(await p.locator(".inop-check .hv-step.on .hv-out").isVisible());

  const call = await open("ap7/ctaf", ".call-exercise");
  const option = call.locator(".call-location").first();
  await place(option, 425);
  const map = call.locator(".call-field svg");
  const mapTop = await top(map);
  await stays(option, option, "Traffic report");
  assert.ok(Math.abs((await top(map))-mapTop) < 2, "Traffic map moved");

  const card = await open("gl1/handprop", ".mnemo");
  await press(card.locator('[data-v="practice"]'));
  const pool = card.locator(".mn-pool");
  await place(pool, 295);
  const start = await top(pool);
  await press(pool.locator(".mn-pick").first());
  await p.waitForTimeout(100);
  const feedback = card.locator(".mn-feedback");
  const end = await feedback.evaluate(el => {
    const r=el.getBoundingClientRect();
    return Math.min(r.top + 96, r.bottom);
  });
  const bottom = await p.evaluate(() => {
    const nav = document.querySelector("nav.nav");
    return (nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight) - 8;
  });
  const delta = start - await top(pool);
  assert.ok(end <= bottom + 2, "Feedback obscured by navigation");
  assert.ok(delta < 2 || Math.abs(end - bottom) < 2, `Unnecessary scroll of ${delta}px`);
}, {widths:"390,1366"});
