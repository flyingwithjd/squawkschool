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
    const tip=hold.locator(".taxi-tip");
    assert.equal(await tip.getAttribute("cy"),k==="exit"?"29":"-29");
    const station=Number(p.split(" ")[1].split(")")[0])-31;
    assert.ok(station>334);
    assert.match(await hold.locator(".taxi-cue").textContent(),k==="exit"?/Tail clear/:/Hold short/);
  }
  for(const k of ["ils","twy","sps","nmb","road","hold"]){
    await tap(hold,k);
    await fit(hold);
    assert.equal(await hold.locator("g.hl").count(),1);
    assert.equal(await hold.locator(".taxi-tip").getAttribute("visibility"),"hidden");
    assert.equal(await hold.locator(".viz-heading .plan-reset").isVisible(),true);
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
  for(const k of ["ellipse","cylinder","circle"]){
    const marker=chart.locator('[data-spot="'+k+'"] text');
    await marker.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await press(marker);
    assert.equal(await chart.locator('button[aria-pressed=true]').getAttribute("data-v"),k);
    assert.match(await chart.locator("svg.full").getAttribute("aria-label"),k==="cylinder"?/from the south/:k==="circle"?/westbound/:/same junction/);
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
    const margin=await land.locator("svg.full").evaluate(svg=>{
      const last=svg.querySelector(".stop-limit path:last-child");
      const stop=svg.querySelector(".stop-nose path:last-child").getBBox().y;
      const limit=last.getBBox().y+(.5*Number(last.getAttribute("stroke-width")));
      return (stop-limit)*6000/228;
    });
    assert.ok(Math.abs(margin-(2800-v-400))<.05, "marker differs from the stated margin");
    await fit(land);
  }
});
