import assert from "node:assert/strict";
import {jetWake} from "../js/viz/wake-scene.js";
import {contributions} from "../js/viz/dragcurve.js";
import {diagramTest} from "./viz-driver.mjs";

// The jet does not lay fresh wake beyond its touchdown or before
// rotation. A go-around continues generating wake over the runway.
const arrival=jetWake("land",0,1), departure=jetWake("dep",0,1);
assert.ok(arrival.last<arrival.jet);
assert.ok(departure.first>arrival.last && departure.first<departure.jet);
const roll=jetWake("dep",0,0);
assert.ok(roll.first>roll.last);
assert.equal(jetWake("after",0,1).first,departure.first);
assert.equal(jetWake("miss",0,1).last,arrival.jet);
for (let w=-8;w<=8;w++) {
  const left=jetWake("xw",w,1),right=jetWake("xw",-w,1);
  const [x,y,z]=left.core(left.first,-1);
  assert.ok(y<left.core(left.last,-1)[1]);
  assert.equal(z,-right.core(x,1)[2]);
  if(w===3)assert.equal(z,left.core(left.last,-1)[2]);
  assert.ok(z<left.core(x,1)[2]);
}
const speeds=Array.from({length:91},(_,i)=>i+55);
for(const k of speeds){
  const {induced,parasite,total,power}=contributions(k);
  assert.ok(Math.abs(induced+parasite-total)<1e-8);
  assert.ok(Math.abs(total*k/100-power)<1e-8);
  assert.equal(Math.sign(k-100),Math.sign(parasite-induced));
}
for(const [key,min] of [["total",100],["power",76]]){
  assert.equal(speeds.reduce((v,k)=>contributions(k)[key]<contributions(v)[key]?k:v),min);
}
await diagramTest(async({p,open,press,fit})=>{
  const chart=await open("gl3/drag",".viz.drag-cost");
  for(const [curve,speed,val] of [["induced",55,"1.65"],["parasite",120,"0.72"],["total",100,"1.00"]]){
    await press(chart.locator("[data-v="+curve+"]"));
    await chart.getByRole("slider").fill(String(speed));
    assert.ok((await chart.getByRole("img").textContent()).includes(val+"×"));
    await fit(chart,44);
  }
  const wake=await open("gl3/vortex",".viz.wake-flow");
  const canvas=wake.locator("canvas.flight-scene");
  const picture=()=>canvas.evaluate(c=>c.toDataURL());
  const seek=wake.getByRole("slider",{name:"Animation progress"});
  for(const mode of ["land","dep","after","miss","xw"]){
    await press(wake.locator("[data-v="+mode+"]"));
    const manual=mode==="miss";
    const range=manual?wake.getByRole("slider",{name:"Jet position"}):seek;
    assert.equal(await seek.isVisible(),!manual);
    await range.fill("0");
    const before=await picture();
    await range.fill(manual?"90":"900");
    assert.ok(before!==await picture(),mode+" jet must move");
    const frames=new Set();
    for (const name of ["Behind","Above","Side","Quarter"]) {
      await press(wake.getByRole("button",{name,exact:true}));
      frames.add(await picture());
    }
    assert.equal(frames.size,4);
    await fit(wake,44);
  }
  const previous=await picture();
  await wake.getByRole("slider",{name:"Crosswind"}).fill("-3");
  assert.ok(previous!==await picture());
  await seek.fill("1000");
  await press(wake.getByRole("button",{name:"Replay",exact:true}));
  await p.waitForFunction(()=>Number(document.querySelector(".flight-timeline input").value)>0);
  await press(wake.getByRole("button",{name:"Pause",exact:true}));
  const still=await picture();
  await p.waitForTimeout(90);
  assert.ok(still===await picture());
  await press(wake.locator(".flight-diagram"));
  for(const [mode,first,last] of [["land","Jet lands","You land"],["dep","You rotate","Jet rotates"],["after","You land","Jet rotates"]]){
    await press(wake.locator("[data-v="+mode+"]"));
    const at=async t=>Number(await wake.locator("svg").getByText(t,{exact:true}).getAttribute("x"));
    assert.ok((await at(first))<(await at(last)));
    assert.equal(await wake.getByRole("slider").count(),0);
    await fit(wake,44);
  }
  await press(wake.locator("[data-v=xw]"));
  const cores=await p.evaluate(async()=>{
    const {corePositions}=await import("/js/viz/wake.js");
    return Array.from({length:17},(_,i)=>corePositions(i-8));
  });
  for(let i=0;i<=16;i++) {
    const [l,r]=cores[i];
    assert.equal(l,360-cores[16-i][1]);
    assert.ok(l<r&&l>21&&r<339);
    if(i)assert.ok(l>cores[i-1][0]);
  }
  assert.equal(cores[11][0],138);
  assert.equal(cores[5][1],222);
  for(const v of [-8,-3,0,3,8]){
    await wake.getByRole("slider").fill(String(v));
    assert.equal(await wake.locator("[data-core]").count(),2);
    assert.ok((await wake.getByRole("img").getAttribute("aria-label")).includes(!v?"Calm":v>0?"from left":"from right"));
    await fit(wake,44);
  }
  const motion=await p.evaluate(()=>matchMedia("(prefers-reduced-motion:reduce)").matches);
  const spin=wake.locator("[data-core]").first();
  const read=()=>spin.getAttribute("transform");
  const start=await read();
  await p.waitForTimeout(200);
  assert.equal(start===await read(),motion);
  await press(wake.locator("[data-v=land]"));
  assert.equal(await wake.locator("[data-core]").count(),0);
});
