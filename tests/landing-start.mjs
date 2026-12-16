// Exercise the actual start button and animation loop. A scene error used
// to leave the placeholder instruments visible even with the engine running.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p, width, press})=>{
  if(width===770)await p.setViewportSize({width,height:725});
  const url=new URL("landing/?field=impossible",process.env.BASE||"http://127.0.0.1:8765/");
  await p.goto(url.href);
  const fly=p.locator("#fly");
  await fly.waitFor();
  assert.equal(await p.locator("#phase").textContent(),"The Notch");
  const build=await p.locator('meta[name="build"]').getAttribute("content");
  assert.ok(build);
  for(const src of await p.locator("script[src]").evaluateAll(tags=>tags.map(tag=>tag.src))){
    assert.equal(new URL(src).searchParams.get("v"),build,src);
  }

  const height=Number(await p.locator("#height").textContent());
  // Read the canvas itself so a changing HUD cannot hide a frozen scene.
  const windshield=()=>p.locator("#view").evaluate(canvas=>canvas.toDataURL("image/jpeg",.6));
  const before=await windshield();
  await press(fly);
  await p.waitForFunction(start=>Number(document.querySelector("#height").textContent)<start-3,height);
  assert.equal(await p.locator(".sim").getAttribute("data-mode"),"fly");
  assert.ok(before!==await windshield(),"Windshield froze after Start approach");
},{widths:"390,770,1366"});
