// Browsing courses and previewing the horn shouldn't fetch the whole simulator.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const hub=new URL("landing/",process.env.BASE||"http://127.0.0.1:8765/");
await diagramTest(async({p,press})=>{
  const scripts=[], docs=[];
  p.on("request",r=>{
    const path=new URL(r.url()).pathname;
    if(path.endsWith(".js"))scripts.push(path.split("/").pop());
    if(r.isNavigationRequest())docs.push(path);
  });
  await p.goto(hub.href);
  await press(p.locator("#guide"));
  await press(p.locator("#listen"));
  await press(p.locator("#dismiss"));
  assert.ok(!scripts.some(name=>/^(flight|scenery|engine-samples|impact|replay)\.js$/.test(name)));
  await press(p.locator("#sound")); // muted flights can skip recorded audio too

  let allow;
  const blocked=new Promise(resolve=>allow=resolve);
  await p.route("**/landing/flight.js*",async r=>{await blocked;await r.continue()},{times:1});
  await press(p.locator("[data-field=easy]"));
  await p.locator("[data-field=easy][aria-busy=true]").waitFor();
  await p.goBack();
  await p.locator("[aria-busy=true]").waitFor({state:"detached"});
  assert.equal(p.url(),hub.href);
  await press(p.locator("[data-field=hard]"));
  await press(p.locator("[data-field=impossible]"));
  allow();
  await p.locator("#fly").waitFor();
  assert.equal(await p.locator("#phase").textContent(),"The Notch");
  assert.equal(scripts.filter(name=>name==="flight.js").length,1);
  assert.ok(!scripts.includes("engine-samples.js"));
  await press(p.locator("#landing-home"));
  await p.locator("#courses").waitFor();
  assert.equal(p.url(),hub.href);
  assert.equal(docs.length,1);
},{widths:"390"});

// Use a fresh browser to keep a successful preload from satisfying the request.
// A failed selection should retry the selected route without looping.
await diagramTest(async({p,press})=>{
  const docs=[];
  p.on("request",r=>{if(r.isNavigationRequest())docs.push(new URL(r.url()).pathname)});
  await p.route("**/landing/flight.js*",r=>docs.length===1?r.abort():r.continue());
  await p.goto(hub.href);
  await press(p.locator("[data-field=medium]"));
  await p.locator("#fly").waitFor();
  assert.equal(await p.locator("#phase").textContent(),"High Mesa");
  assert.deepEqual(docs,[hub.pathname,new URL("intermediate/",hub).pathname]);
},{widths:"390"});
