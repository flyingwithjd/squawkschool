import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {landingLength} from "../js/viz/landing-length.js";
import {QUESTIONS} from "../data/index.js";

const scenarios=[
  [9,3000,3100,2900,-100],[27,3000,3600,3600,600],
  [9,2600,3100,2900,300],[27,2600,3600,3600,1000]
];
for(const [end,plan,physical,lda,margin] of scenarios){
  const row=landingLength(end,plan);
  assert.equal(row.pavement,physical);
  assert.equal(row.lda,lda);
  assert.equal(row.margin,margin);
  assert.ok(row.lda<=row.pavement && row.lda<=row.asda);
}
for(const [id,key] of [["gl5t-13","4,100 ft"],["gl5t-14","80 ft short"]]){
  const {a,c}=QUESTIONS[id];
  assert.equal(c[a],key);
  assert.equal(new Set(c.map(s=>s.split(" ")[0])).size,c.length);
}
const fmt=n=>n.toLocaleString("en-US");
await diagramTest(async({open,press,fit})=>{
  const page=await open("gl5/perf",".page-visual");
  const switchTo=name=>press(page.locator(".switch-lesson-view").getByRole("button",{name}));
  await switchTo("Runway length");
  const panel=page.locator(".landing-length");
  await panel.waitFor();
  const tap=name=>press(panel.getByRole("button",{name,exact:true}));
  const details=panel.locator("details");
  await press(details.locator("summary"));
  for(const [end,plan,physical,lda,margin] of scenarios){
    await tap("Runway "+end);
    await tap(fmt(plan)+" ft");
    const alt=await panel.locator(".stage svg.full").getAttribute("aria-label");
    assert.ok(alt.includes(fmt(physical)+" ft of pavement"));
    assert.ok(alt.includes(fmt(lda)+" ft."));
    const result=await panel.locator(".caption").textContent();
    assert.ok(result.includes(fmt(Math.abs(margin))+" ft "+(margin>0?"beyond":"short")));
    assert.ok(await details.evaluate(d=>d.open));
    await fit(panel,42);
  }
  await switchTo("Performance chart");
  await switchTo("Runway length");
  assert.ok((await panel.locator(".caption").textContent()).includes("1,000 ft beyond"));
});
