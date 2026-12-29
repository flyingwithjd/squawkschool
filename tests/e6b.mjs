import {compute,dialAngle} from "../js/viz/e6b.js";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
import assert from "node:assert/strict";
function dial({rate,mins,outer}){
  const angle=dialAngle(mins)+dialAngle(rate)-dialAngle(60)-dialAngle(outer);
  assert.ok(Math.abs(angle-Math.round(angle/360)*360)<1e-8,"rate track and cursor must align");
}
for(let gs=60;gs<=160;gs+=5)for(let dist=20;dist<=200;dist+=5){
  const time=compute({mode:"time",gs,dist});
  dial(time);
  assert(Math.abs(time.mins*gs-60*dist)<1e-8);
  for(let gph=6;gph<=12;gph+=.5)for(const night of [false,true]){
    const fuel=compute({mode:"fuel",gs,dist,gph,night});
    dial(fuel);
    assert.equal(time.mins,fuel.mins);
    const floor=(dist/gs+(night ? .75 : .5))*gph;
    assert(fuel.minimum+1e-10>=floor && fuel.minimum<floor+.1-1e-10);
  }
}
for(let observed=10;observed<=40;observed++)for(let elapsed=10;elapsed<=30;elapsed++){
  const s=compute({mode:"speed",observed,elapsed});
  dial(s);
  assert(Math.abs(s.rate*elapsed-observed*60)<1e-8);
}
await diagramTest(async({open,fit,press,p})=>{
  const f=await open("gl14/calc",".e6b-face");
  const pick=k=>press(f.locator("[data-v='"+k+"']"));
  const read=()=>f.locator(".caption").innerText();
  // Recreate the two checkpoint times, then compare fuel for the same 90 NM.
  const adjust=(i,value)=>f.locator("input:visible").nth(i).fill(String(value));
  assert.match(await read(),/24 NM in 16 min/i);
  assert.match(await read(),/90 kt/);
  await adjust(1,12);
  assert.match(await read(),/120 kt/);
  await adjust(1,16);
  await pick("fuel");
  assert.match(await read(),/8 gal \+ 4 gal/);
  await adjust(0,120);
  assert.match(await read(),/6 gal \+ 4 gal/);
  // The decimal-hours example uses a different leg and fuel flow.
  for(const [i,value] of [100,120,8.5].entries())await adjust(i,value);
  await pick("time");
  assert.match(await read(),/1 h 12 min/);
  await fit(f);
  await pick("fuel");
  assert.match(await read(),/10.2 gal \+ 4.25 gal/);
  await fit(f);
  await pick("time");
  await f.locator("input").first().fill("80");
  assert.match(await read(),/1 h 30 min/);
  await pick("fuel");
  assert.match(await read(),/12.75 gal \+ 4.25 gal/);
  assert.equal(await f.locator("svg text").filter({hasText:/^12\.75 gal$/}).count(),2);
  await pick("night");
  assert.match(await f.locator(".explain").innerText(),/19.2 gal/);
  await fit(f);
  await pick("speed");
  assert.match(await read(),/90 kt/);
  await f.locator("input:visible").last().fill("12");
  assert.match(await read(),/120 kt/);
  await fit(f);
  await pick("fuel");
  assert.match(await read(),/6.375 gal/);
  for(const [gs,d,g] of [[120,90,9],[160,20,6],[60,200,12],[110,110,7.5],[120,95,8]]){
    for(const [i,v] of [gs,d,g].entries())await f.locator("input:visible").nth(i).fill(String(v));
    if(gs===120&&d===90){
      assert.match(await read(),/6\.75 gal/);
      assert.equal(await f.locator("svg text").filter({hasText:/^6\.75 gal$/}).count(),2);
    }
    await fit(f);
  }
  // The calculator draft belongs to this school visit. Follow an in-app
  // lesson link and return without relying on the browser's page cache.
  const caption=await read();
  assert.match(caption,/6\.333 gal \+ 6 gal/);
  await navigateSchool(p,"/lesson/gl14/plan");
  await p.locator(".sec [data-viz='navlog']").waitFor();
  await p.goBack();
  await f.waitFor();
  assert.equal(await f.locator("[data-v=night]").getAttribute("aria-pressed"),"true");
  assert.deepEqual(await f.locator("input:visible").evaluateAll(inputs=>inputs.map(e=>e.value)),["120","95","8"]);
  assert.equal(await read(),caption);
});
