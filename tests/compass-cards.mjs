import assert from "node:assert/strict";
import {turnReading,speedReading} from "../js/viz/compasserr.js";
import {wrap,headingText,dialX,magneticCard} from "../js/viz/magnetic-card.js";
import {diagramTest} from "./viz-driver.mjs";
for(let h=0;h<360;h++){
  // Larger headings pass the fixed line from left to right.
  assert.ok(dialX(h,h+5)<0 && dialX(h,h-5)>0 && dialX(h,h)===0);
  assert.ok(Math.abs(dialX(h,h+5)-dialX(h,wrap(h+5)))<.0001);
  assert.ok(!/undefined|NaN/.test(magneticCard(0,0,h)));
}
assert.equal(headingText(359.7),"360°");
assert.equal(headingText(-10),"350°");
for(const from of ["n","s","ton","tos"])for(const side of [-1,1]){
  for(let dip=0;dip<=65;dip+=5){
    for(let progress=0;progress<=90;progress++){
      const snapshot=turnReading(from,side,progress,dip);
      assert.ok(snapshot.actual>=0 && snapshot.actual<360);
      assert.ok(snapshot.compass>=0 && snapshot.compass<360);
      if(!progress||progress===90)assert.ok(Math.abs(snapshot.error)<1e-8);
      if(dip>=10 && progress>0 && progress<90){
        assert.equal(Math.sign(snapshot.error)*side,from.endsWith("n")?-1:1);
      }
      if(!dip)assert.ok(Math.abs(snapshot.error)<1.1);
    }
  }
}
assert.ok(turnReading("n",1,12,60).compass>340);
assert.ok(turnReading("n",-1,12,60).compass<20);
for(const h of [90,270]){
  assert.ok(Math.abs(speedReading(h,"acc").compass-180)>90);
  assert.ok(Math.abs(speedReading(h,"dec").compass-180)<90);
  assert.equal(speedReading(h,"steady").error,0);
}
console.log("360 headings, 10,192 turns and six speed examples checked");
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  let f=await open("gl13/compass",".compass-lab");
  const pick=k=>press(f.locator('[data-v="'+k+'"]'));
  const label=()=>f.locator("svg.full").getAttribute("aria-label");
  const check=async pattern=>{
    assert.match(await label(),pattern);
    await fit(f);
  };
  await check(/012°.*346°/);
  // A real collision between two numbers on a rotating card must still fail.
  await f.evaluate(el=>{
    const numeral=el.querySelector("svg [transform] text");
    const extra=numeral.cloneNode(true);
    extra.textContent="TEST";
    extra.setAttribute("data-deliberate-overlap","");
    numeral.parentNode.append(extra);
  });
  await assert.rejects(fit(f),/vs TEST/);
  await f.locator("[data-deliberate-overlap]").evaluate(el=>el.remove());
  await pick("s");
  await check(/ahead/);
  await pick("-1");
  await pick("ton");
  await f.locator("input").first().fill("75");
  await check(/behind/);
  await f.locator("input").first().fill("90");
  await check(/360°.*360°/);
  await pick("speed");
  await check(/090°.*070°/);
  await pick("270");
  await pick("dec");
  await check(/270°.*250°/);
  await pick("steady");
  await check(/270°.*270°/);
  await pick("read");
  for(const h of [1,7,15,33,98,236,305,360]){
    await f.locator("input:visible").fill(String(h));
    await check(new RegExp(headingText(h)+".*"+headingText(h)));
  }
  f=await open("gl13/aihi/view/2",".gyro-align");
  const gyro=f.locator("input");
  assert.ok(await gyro.isDisabled());
  await check(/105°.*070°/);
  await pick("steady");
  assert.ok(await gyro.isEnabled());
  await check(/105°.*090°/);
  await gyro.fill("90");
  await check(/Headings agree/);
  await pick("swing");
  await check(/347°.*355°/);
  if(process.env.MOTION)await f.evaluate(root=>{
    const node=root.querySelector(".stage");
    root.readings=[];
    root.watch=new MutationObserver(()=>root.readings.push(parseInt(node.querySelector("[data-float-value] text").textContent)));
    root.watch.observe(node,{childList:true,subtree:true});
  });
  await pick("last");
  await check(/347°.*015°/);
  await f.locator("[data-float-value]").getByText("015°",{exact:true}).waitFor();
  if(process.env.MOTION){
    const readings=await f.evaluate(root=>{root.watch.disconnect();return root.readings;});
    assert.ok(readings.some(h=>h>355||h<15),"see intermediate headings");
    assert.ok(readings.every(h=>h>=355||h<=15),"travel through north by the short arc");
  }
  await gyro.fill("360");
  await check(/360°.*015°/);
  await gyro.fill("365");
  assert.equal(await gyro.getAttribute("aria-valuetext"),"005°");
  await check(/005°.*015°.*midpoint/);
  await pick("first");
  await check(/005°.*355°.*midpoint/);
  await pick("steady");
  await check(/090°.*090°.*Headings agree/);
  await pick("swing");
  await check(/005°.*355°.*midpoint/);
});
