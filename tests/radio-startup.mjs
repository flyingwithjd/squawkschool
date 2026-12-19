// The directory should work without fetching the flight simulator or audio banks.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {directory} from "../tools/build-radio-directory.mjs";
import {diagramTest} from "./viz-driver.mjs";

assert.equal(readFileSync(new URL("../radio/data/directory.js",import.meta.url),"utf8"),directory(),
  "Run node tools/build-radio-directory.mjs after editing the flight catalog");
const base=process.env.RADIO_URL || new URL("radio/",process.env.BASE || "http://127.0.0.1:8765/").href;
await diagramTest(async ({p, press})=>{
  const files=[],docs=[];
  p.on("request",r=>{
    const url=new URL(r.url());
    if(r.resourceType()==="script")files.push(url.pathname);
    if(r.isNavigationRequest())docs.push(url.search);
  });
  await p.addInitScript(()=>localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N248AC",light:true})));
  await p.goto(base);
  await p.locator("#launch").waitFor();
  await press(p.locator('[data-tab="7"]'));
  assert.ok(await p.locator("[data-situation]").count());
  assert.ok(await p.locator("#startup").isHidden());
  const heavy=/\/(?:vendor\/three\/|(?:flight|airports|missions|scene3d|evaluator|voice-pack|phrases|recordings|radio-lexicon)\.js$)/;
  assert.deepEqual(files.filter(f=>heavy.test(f)),[]);

  // A failed launch leaves the entered aircraft and visible hub in place.
  const script="**/radio/js/flight.js*";
  await p.route(script,r=>r.abort(),{times:1});
  await press(p.locator("#launch"));
  await p.locator("#startup button").waitFor();
  assert.equal(await p.inputValue("#rd-cs-tail"),"N248AC");
  assert.deepEqual(docs,[""]);
  assert.ok(await p.locator("#launch").isVisible());
  assert.equal(await p.locator("#radio-main").evaluate(n=>n.inert),false);
  await press(p.locator("#startup button"));
  await p.waitForFunction(()=>document.querySelector("#launch") && !document.documentElement.classList.contains("boot-error"));

  // Leaving a slow launch via Activities must immediately free the hub and
  // prevent that flight from taking it back when its download finishes.
  let hold;
  const held=new Promise(resolve=>hold=resolve);
  await p.route(script,route=>hold(route),{times:1});
  await press(p.locator("#launch"));
  const route=await held;
  await press(p.locator("#activities"));
  await press(p.locator("#rd-hub-btn"));
  assert.ok(await p.locator("#radio-main:not([inert]):not([aria-busy]) #launch").isVisible());
  await route.continue();
  await p.evaluate(async url=>{await import(url); await new Promise(requestAnimationFrame)},route.request().url());
  assert.ok(await p.locator("#launch").isVisible());
  assert.equal(await p.locator("#fs-app").count(),0);
  await press(p.locator("#launch"));
  await p.locator("#fs-app").waitFor();
  assert.equal(await p.evaluate(()=>window.__rd.meta.id),"sqf-first-flight");
  assert.ok(!files.some(f=>f.endsWith("/scene3d.js")),"Map only downloaded the airport renderer");

  // A transient failure on a direct link must retry that same flight.
  await p.route(script,r=>r.abort(),{times:1});
  const link="?flight=sqf-pattern-first";
  await p.goto(base+link,{waitUntil:"commit"});
  await p.locator("#fs-app").waitFor();
  assert.equal(await p.evaluate(()=>window.__rd.meta.id),"sqf-pattern-first");
  assert.deepEqual(docs,["","",link,link]);
  assert.ok(await p.locator("#startup").isHidden());
}, {widths:"390,1366"});
