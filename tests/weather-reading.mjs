// Test the geometry and labels a student can use without opening notes.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit,p,width})=>{
  const chip=(root,key)=>press(root.locator('button[data-v="'+key+'"]'));
  const dial=await open("wx1/lim",".wind-lab");
  const speed=dial.locator("input").nth(2);
  for(const kt of [0,12,13,18,30]){
    await speed.fill(String(kt));
    // Sample inside each one-degree bin, away from the SVG stroke's
    // quadrant joins. Both runway ends have the same excluded sectors.
    const marked=await dial.locator(".dial-limit").evaluate(arc=>
      Array.from({length:360},(_,deg)=>{
        const a=(deg+.25)*Math.PI/180;
        return arc.isPointInStroke(new DOMPoint(136*Math.sin(a),-136*Math.cos(a)));
      }));
    for(const [deg,on] of marked.entries())
      assert.equal(on,Math.abs(kt*Math.sin((deg+.25)*Math.PI/180))>12,`${deg+.25}° at ${kt} kt`);
  }
  const sweep=()=>dial.locator(".dial-angle").evaluate(el=>el.getTotalLength()/112*180/Math.PI);
  assert.ok(Math.abs(await sweep()-60)<.1);
  await press(dial.locator(".wind-flip"));
  assert.ok(Math.abs(await sweep()-120)<.1);
  await fit(dial);

  const local=await open("gl7/local",".local-wind");
  const pos=name=>local.locator("svg").getByText(name,{exact:true}).evaluate(t=>t.x.baseVal[0].value);
  for(const [choice,side] of [["day","right"],["night","left"],["ridge","left"],["east","right"]]){
    await chip(local,choice);
    assert.equal(await pos("Rising")<await pos("Sinking"),side==="left");
    await fit(local);
  }

  const front=await open("gl7/front",".fr3d");
  await chip(front,"warm");
  await p.evaluate(()=>document.fonts.ready);
  assert.ok(await front.locator(".fr3-tag").evaluateAll(tags=>tags.every(t=>parseFloat(getComputedStyle(t).fontSize)>=11)));
  const row=front.locator(".chips").last();
  const tops=await row.locator("button").evaluateAll(buttons=>buttons.map(b=>b.offsetTop));
  assert.equal(new Set(tops).size,1,"all three field positions stay together");

  const taf=await open("gl8/taf",".metar");
  const select=code=>press(taf.getByRole("button",{name:code,exact:true}));
  const rows=taf.locator(".mt-period");
  assert.deepEqual(await rows.evaluateAll(nodes=>nodes.map(n=>n.querySelector("button").textContent)),
    ["TAF","10006KT","TEMPO","FM111500","FM120000","PROB30"]);
  await select("BKN008");
  assert.match(await taf.locator(".mt-det").textContent(),/Day 11 · 12–14Z.*800 ft/);
  const art=taf.locator(".mt-art svg");
  assert.match(await art.textContent(),/13Z arrival/);
  const selected=await art.locator("rect").evaluateAll(nodes=>nodes.filter(n=>n.getAttribute("stroke-width")==="1.9").map(n=>n.getBBox().width));
  assert.equal(selected.length,2);
  assert.ok(Math.abs((selected[0]+2)/(selected[1]+2)-3/2)<.01,"3 hours prevailing and 2 hours temporary");
  await select("PROB30");
  assert.match(await art.textContent(),/Wind stays 18008KT/);
  await chip(taf,"find");
  assert.equal(await taf.locator(".mt-period.current").count(),0);
  assert.equal(await taf.locator(".mt-period>span>span:visible").count(),0,"no decoded times during search");
  assert.doesNotMatch(await art.textContent(),/13Z arrival|Wind stays/);
  await select("1112/1212");
  assert.match(await art.textContent(),/Full forecast · 24 hours/);
  if(width>=1024){
    await press(taf.locator('[data-action="next"]'));
    assert.equal(await p.evaluate(()=>document.activeElement.textContent),"TAF");
  }

  const radar=await open("gl8/sources",".radar-age");
  for(const age of [0,3,15]){
    await radar.locator("input").fill(String(age));
    assert.deepEqual(await radar.locator(".wx-intervals text").allTextContents(),["9 min","+"+age+" min"]);
    assert.ok((await radar.locator(".stage svg").textContent()).includes(9+age+" min old"));
    await fit(radar);
  }
  const chart=await open("gl8/gfa",".gfa");
  for(const [hr,clock,gap] of [[6,"18Z","In cloud"],[8,"20Z","600 ft"],[12,"00Z","3,400 ft"]]){
    await chart.locator("input").fill(String(hr));
    assert.ok((await chart.locator("output").textContent()).startsWith(clock));
    const inProfile=await chart.locator("svg").getByText(gap,{exact:true}).evaluateAll(labels=>
      labels.filter(t=>t.y.baseVal[0].value>t.ownerSVGElement.viewBox.baseVal.height/2).length);
    assert.equal(inProfile,1);
  }
  const winds=await open("gl8/fbcalc",".fbc");
  const leg=()=>winds.locator(".caption .big").textContent();
  assert.equal(await leg(),"24 min out · 53 min back");
  await press(winds.getByText("Reverse course",{exact:true}));
  assert.equal(await leg(),"53 min out · 24 min back");

  const distance=await open("wx4/da/view/2",".air-mile");
  await distance.locator("input").first().fill("10");
  const [a,b]=await distance.locator(".mile-plane").evaluateAll(nodes=>nodes.map(n=>n.transform.baseVal[0].matrix.e));
  const bracket=await distance.locator(".mile-gap").evaluate(el=>el.getBBox().width);
  assert.ok(Math.abs(bracket-Math.abs(b-a))<.001);
  assert.match(await distance.locator("svg.full").textContent(),/65\.0 KTAS.*73\.1 KTAS/);
  await fit(distance);
});
