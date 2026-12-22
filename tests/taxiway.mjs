import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {stopPlan} from "../js/viz/lahso.js";
for(let distance=1200;distance<=4000;distance+=100){
  for(const long of [true,false]){
    const {stop,remaining}=stopPlan(distance,long);
    assert.equal(stop,distance+(long?400:0));
    assert.equal(remaining+stop,2800);
  }
}
await diagramTest(async({open,press,fit})=>{
  const tap=(root,key)=>press(root.locator('button[data-v="'+key+'"]'));
  const hold=await open("ap3/hold","figure.hm");
  for(const [k,angle] of [["out",0],["exit",180]]){
    await tap(hold,k);
    await fit(hold);
    const p=await hold.locator(".taxi-plane").getAttribute("transform");
    assert.match(p,new RegExp("rotate\\("+angle+"\\)"));
    const station=Number(p.split(" ")[1].split(")")[0])-31;
    assert.ok(station>334);
    assert.match(await hold.locator(".taxi-cue").textContent(),k==="exit"?/Tail clear/:/Hold short/);
  }
  for(const k of ["ils","twy","sps","nmb","road","hold"]){
    await tap(hold,k);
    await fit(hold);
    assert.equal(await hold.locator("g.hl").count(),1);
  }
  const edges=await open("ap3/twy","figure.hm");
  assert.equal(await edges.locator("button[data-v=edged]").getAttribute("aria-pressed"),"true");
  for(const k of ["edged","edge","enh","center","sps","twy"]){
    if(k!=="edged")await tap(edges,k);
    await fit(edges);
    assert.equal(await edges.locator(".taxi-cue").isVisible(),true);
    assert.equal(await edges.locator(".hold-sign").isVisible(),false);
    assert.equal(await edges.locator("g.tap[tabindex='0']").count(),1);
  }
  await press(edges.locator(".zoom-back"));
  assert.equal(await edges.locator(".hold-sign").isVisible(),true);
  assert.equal(await edges.locator("g.tap[tabindex='0']").count(),10);
  await fit(edges);
  const chart=await open("ap3/hs","figure.hot-spots");
  for(const [k,rx] of [["ellipse",/converge/],["cylinder",/36R/],["circle",/crossing|crosses/]]){
    await tap(chart,k);
    assert.match(await chart.locator(".explain").textContent(),rx);
    await fit(chart);
  }
  const land=await open("ap3/lahso","figure.lahso");
  const range=land.locator("input[type=range]");
  await range.fill("2500");
  assert.match(await land.locator(".explain").textContent(),/decline/);
  await tap(land,"pvt");
  assert.match(await land.locator("svg.full").textContent(),/300 ft left/);
  await tap(land,"long");
  for(const [v,msg] of [[2500,/100 ft over/],[2400,/No margin/],[1200,/1,200 ft left/],[4000,/1,600 ft over/]]){
    await range.fill(String(v));
    assert.match(await land.locator("svg.full").textContent(),msg);
    await fit(land);
  }
});
