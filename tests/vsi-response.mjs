import assert from "node:assert/strict";
import {response} from "../js/viz/vsilag.js";
import {diagramTest} from "./viz-driver.mjs";

for(const down of [true,false]){
  const sign=down?-1:1;
  for(let t=0;t<=20;t+=.25){
    const a=response(t,false,down), b=response(t,true,down);
    assert.equal(a.real,b.real);
    assert.equal(a.altitude,b.altitude);
    for(const x of [a,b]){
      assert.ok(sign*x.altitude>=0 && sign*x.altitude<=500/6);
      assert.ok(sign*x.reading>=0 && sign*x.reading<=500);
      // A new climb or descent changes the trend before the needle settles.
      if(t>0 && t<=10)assert.ok(sign*x.real>sign*x.reading);
      if(t>=11)assert.ok(sign*x.real<sign*x.reading);
    }
    if(t<=10 || t>=11)assert.ok(Math.abs(a.real-a.reading)>=Math.abs(b.real-b.reading));
  }
  assert.ok(sign*response(2,false,down).reading<250);
  assert.ok(sign*response(2,true,down).reading>450);
  assert.ok(sign*response(10,false,down).reading>490);
  assert.ok(sign*response(12,false,down).reading>250 && sign*response(12,true,down).reading<30);
  assert.ok(sign*response(20,false,down).reading<10);
  assert.equal(Math.round(response(20,false,down).altitude),sign*83);
}
console.log("VSI and IVSI trends checked in both directions, before and after level-off");
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  const f=await open("gl13/vsi",".rate-lag");
  const pick=k=>press(f.locator('button[data-v="'+k+'"]'));
  const check=async pattern=>{
    const el=f.locator("svg.full");
    assert.match(await el.getAttribute("aria-label"),pattern);
    assert.ok(!/NaN|undefined/.test(await el.innerHTML()));
    assert.equal(await el.locator("svg").count(),1);
    await fit(f);
  };
  const slide=n=>f.locator("input[type=range]").fill(String(n));
  // The lesson opens two seconds into the level-off.
  await check(/12 seconds\. Actual \+10 fpm, VSI \+260 fpm/);
  await slide(2);
  await check(/Actual \+490 fpm, VSI \+240 fpm/);
  await pick("ivsi");
  await check(/Actual \+490 fpm, IVSI \+470 fpm/);
  await pick("down");
  await slide(10);
  await check(/Actual -500 fpm, IVSI -500 fpm/);
  await slide(12);
  await pick("vsi");
  await check(/Actual -10 fpm, VSI -260 fpm/);
  await slide(20);
  await check(/Height change -83 ft/);
  await pick("up");
  await slide(0);
  await check(/Actual 0 fpm, VSI 0 fpm/);
});
