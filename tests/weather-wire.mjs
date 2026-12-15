// BASE=http://127.0.0.1:8824/ [MOTION=1] node tests/weather-wire.mjs
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({open, press, fit:checkFit, width}) => {
  const moving = !!process.env.MOTION;
  // Allow subpixel rounding while the lesson entrance transition finishes.
  const fit = root => checkFit(root, 39.99);
  async function steady(root) {
    await root.evaluate(el => el.querySelector(".stage").scrollIntoView({ block:"center", behavior:"instant" }));
    const {changed, inserted} = await root.evaluate(async el => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      let changed = 0, inserted = 0;
      const obs = new MutationObserver(entries => {
        for (const entry of entries) {
          if (entry.type === "attributes") changed++;
          for (const child of entry.addedNodes) if (child.nodeType === 1) inserted++;
        }
      });
      obs.observe(el, {attributes:true, childList:true, subtree:true});
      await new Promise(resolve => setTimeout(resolve, 350));
      obs.disconnect();
      return {changed, inserted};
    });
    assert.equal(inserted, 0, "An animated frame recreated diagram or explanation nodes");
    assert.equal(changed > 0, moving, "Animation should follow reduced motion");
  }
  async function choose(root, key) {
    const control = root.locator(`button[data-v="${key}"]`);
    await press(control);
    assert.equal(await control.getAttribute("aria-pressed"), "true");
    await fit(root);
  }
  const pressure = await open("gl7/circ", "figure.circ");
  await fit(pressure);
  await steady(pressure);
  await choose(pressure, "aloft");
  assert.doesNotMatch(await pressure.locator("svg").textContent(), /Clockwise, out/);
  await choose(pressure, "sfc");
  assert.match(await pressure.locator("svg").textContent(), /Counterclockwise, in/);

  const parcel = await open("gl7/stab", "figure.parcel");
  await fit(parcel);
  await steady(parcel);
  if (!moving) assert.match(await parcel.locator("svg").textContent(), /After release.*warmer/);
  await choose(parcel, "sat");
  await parcel.locator("input").fill("-1");
  await fit(parcel);
  if (!moving) assert.match(await parcel.locator("svg").textContent(), /colder/);
  await parcel.locator("input").fill("1.5");
  assert.match(await parcel.locator("svg").textContent(), /Same temperature/);

  const storm = await open("gl7/ts", "figure.tsl");
  await fit(storm);
  await choose(storm, "ma");
  await steady(storm);
  assert.match(await storm.locator("svg").textContent(), /Gust front/);
  await choose(storm, "di");
  await choose(storm, "cu");
  if (moving && width === 390) {
    await choose(storm, "auto");
    await storm.locator(".stage").scrollIntoViewIfNeeded();
    await storm.getByText("Gust front", {exact:true}).waitFor({timeout:9000});
  }

  const lights = await open("gl15/poslights", "[data-viz=poslights] figure");
  for (const heading of ["0", "90", "180", "270", "345"]) {
    await lights.locator("input").fill(heading);
    await fit(lights);
  }
  const drill = await open("gl16/att", "[data-viz=attitude] figure");
  assert(await drill.evaluate(el =>
    el.querySelector(".viz-heading").getBoundingClientRect().bottom <= el.querySelector(".mn-wrap").getBoundingClientRect().top
  ));
  await fit(drill);

  for (const [route, type, label, n] of [["fl6/point", "groundref", "Wind speed", 70], ["fl5/what", "slip", "Crosswind", 55]]) {
    const figure = await open(route, `[data-viz=${type}] figure`);
    const speed = figure.locator(`input[aria-label^="${label}"]`);
    const streaks = figure.locator('g[stroke-width="2.2"] > path[opacity]');
    await speed.fill("0");
    await streaks.first().waitFor({state:"hidden"});
    await speed.fill("10");
    await streaks.first().waitFor();
    const geometry = () => streaks.evaluateAll(nodes => nodes.map(p => p.getAttribute("d")).join(""));
    const before = await geometry();
    assert.equal(before.split("M").length - 1, n);
    await figure.locator(".stage").evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
    await new Promise(resolve => setTimeout(resolve, 220));
    assert.equal((await geometry()) !== before, moving);
  }
});
