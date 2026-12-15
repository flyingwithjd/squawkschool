import assert from "node:assert/strict";
import { samples } from "../js/viz/samples.js";
import { diagramTest } from "./viz-driver.mjs";

assert.deepEqual(samples.map(s=>s.kind),["water","clear","dirt","haze","normal","ticket"]);
assert.equal(samples.find(s=>s.ticket)?.ticket,"Jet A");
assert.match(samples.at(-1).answer,/do not start/i);
assert(samples.every(s=>s.alt&&s.title&&s.answer&&s.prompt&&s.look));
console.log("Six inspection cases with text equivalents");
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const v=await open("gl2/refuel",".viz.samples");
  const svg=v.locator("svg"), prev=v.locator(".sample-arrow").first(), next=v.locator(".sample-arrow").last();
  const card=v.locator(".sample-paper"), reveal=v.locator(".sample-report > button");
  await press(prev);
  assert.match(await v.locator(".sample-count").textContent(),/6 of 6/);
  await press(next);
  for(const [i,s] of samples.entries()){
    assert.equal(await svg.getAttribute("aria-label"),s.alt);
    assert.equal(await v.locator(".sample-inspect:not(.sample-finding) strong").textContent(),s.prompt);
    assert.equal(await v.locator(".sample-guides").count(),0);
    await fit(v);
    await press(v.locator("summary"));
    assert.equal(await v.locator(".sample-description").innerText(),s.alt);
    await press(v.locator("summary"));
    await press(card);
    assert.equal(await card.getAttribute("aria-pressed"),String(!(i%2)));
    await press(reveal);
    await fit(v);
    assert.equal(await v.locator(".sample-finding strong").textContent(),s.title);
    assert.equal(await v.locator(".sample-record.mismatch").count(),+!!s.ticket);
    assert(await v.locator(".sample-guides text").count()>=2);
    await press(reveal);
  }
  await reveal.focus();
  await p.keyboard.press("Enter");
  assert.equal(await v.locator(".sample-finding strong").textContent(),samples[0].title);
});
