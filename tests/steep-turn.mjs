import assert from "node:assert/strict";
import {turnForces,turnPoint} from "../js/viz/steepturn.js";
import {diagramTest} from "./viz-driver.mjs";

for(let a=0;a<=60;a++){
  const ref=turnForces(a,100);
  for(let k=80;k<=120;k++){
    const f=turnForces(a,k);
    assert.ok(Math.abs(Math.hypot(f.side,2000)-f.lift)<1e-8);
    assert.ok(Math.abs(f.load-f.stall**2)<1e-8);
    assert.ok(Math.abs(f.lift*Math.cos(a*Math.PI/180)-2000)<1e-8);
    const point=turnPoint(a,k,5),distance=k*5*1852/3600/.3048;
    assert.equal(point.heading,90+5*f.rate);
    assert.ok(16+.116*point.east<156&&277+.116*point.south<352);
    if(!a){
      assert.deepEqual(point,{east:distance,south:0,heading:90});
      assert.equal(f.radius,null); assert.equal(f.rate,0); continue;
    }
    assert.ok(Math.abs(Math.hypot(point.east,point.south-f.radius)-f.radius)<1e-8);
    assert.ok(Math.hypot(point.east,point.south)<distance);
    assert.ok(Math.abs(f.rate/ref.rate-100/k)<1e-8);
    assert.ok(Math.abs(f.radius/ref.radius-(k/100)**2)<1e-8);
    assert.ok(Math.abs(f.radius*f.rate*Math.PI/180-k*1852/3600/.3048)<1e-8);
  }
}
await diagramTest(async({open,fit})=>{
  const el=await open("fl9/forces","figure.turn-load");
  const svg=el.locator("svg.full");
  for(const a of [0,5,30,45,55,60]){
    await el.locator("input").first().fill(String(a));
    await el.locator("input").last().fill("120");
    const desc=await svg.getAttribute("aria-label");
    assert.ok(desc.includes(a+"° of bank at 120 kt"),desc);
    assert.doesNotMatch(desc,/NaN|Infinity/);
    if(a===60)assert.match(desc,/4,000 lb.*2.00 g.*41%/);
    assert.match(desc,a?/In 5 seconds you turn/:/Both tracks go straight/);
    const gold=await svg.locator(".map-plane").last().evaluate(n=>n.parentElement.getAttribute("transform"));
    await el.locator("input").last().fill("80");
    assert.notEqual(gold,await svg.locator(".map-plane").last().evaluate(n=>n.parentElement.getAttribute("transform")));
    if(a)assert.match(await svg.getAttribute("aria-label"),/Both tracks match at 80 kt/);
    await fit(el);
  }
});
