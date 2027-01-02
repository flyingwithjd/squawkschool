// BASE=http://127.0.0.1:8824/ [MOTION=1] node tests/weather-wire.mjs
import assert from "node:assert/strict";
import {compare} from "../js/viz/parcel.js";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({open, press, fit:checkFit, width, p}) => {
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
  assert.match(await parcel.locator("svg").textContent(), /At release.*3 °C colder/);
  await parcel.locator("input").fill("3.5");
  assert.match(await parcel.locator("svg").textContent(), /At release.*1.5 °C warmer/);
  await choose(parcel, "sat");
  await parcel.locator("input").fill("-1");
  await fit(parcel);
  assert.match(await parcel.locator("svg").textContent(), /colder/);
  for(const water of ["dry","sat"]){
    await choose(parcel,water);
    for(let env=-1;env<=4;env+=.5){
      await parcel.locator("input").fill(String(env));
      const {air,parcel:t,change}=compare(env,water==="sat");
      assert.equal(air,20-3*env);
      assert.equal(t,water==="sat"?15.5:11);
      assert.equal(change,t===air?"stays level":t<air?"sinks back":"keeps rising");
      const chart=await parcel.locator("svg").textContent();
      assert.ok(chart.includes("Air"+air+" °CParcel"+t+" °C"),chart);
      await fit(parcel);
    }
  }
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

  await open("gl7/ice", ".skill-view");
  const views=p.locator(".switch-lesson-view button");
  await press(views.nth(1));
  const shapes=p.locator("figure.ice-shapes");
  for(const [key,clue] of Object.entries({clean:"Original contour",rime:"Trapped air",clear:"Glaze farther aft",mixed:"Rough ice and glaze"})){
    await choose(shapes,key);
    const art=shapes.locator("svg");
    assert.ok((await art.textContent()).includes(clue));
    assert.ok((await art.getAttribute("aria-label")).includes(clue));
    assert.equal(await art.locator("path[stroke-dasharray]").count(),key==="clean"?0:2);
  }
  await press(views.nth(0));
  await press(views.nth(1));
  assert.equal(await shapes.locator("[data-v=mixed]").getAttribute("aria-pressed"),"true");

  const lights = await open("gl15/poslights", "[data-viz=poslights] figure");
  await press(lights.locator(".light-mode")); // Leave the opening puzzle.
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
    if(type==="slip")await figure.locator(".flight-diagram").click();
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
