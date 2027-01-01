import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit,touch})=>{
  const dial=await open("vs1/marked",".viz.vspd");
  const val=()=>dial.locator(".vs-val").textContent();
  const select=async key=>press(dial.locator('[data-var="'+key+'"]'));
  const flap=()=>dial.locator("[data-flap]").getAttribute("data-flap");
  assert.match(await val(),/^85/);
  assert.equal(await flap(),"30");
  await select("10");
  assert.equal(await flap(),"10");
  assert.match(await val(),/^110/);
  await fit(dial);
  // Press the physical arc at 85 after comparing the off-dial 10° limit.
  const face=dial.locator(".vs-svg");
  const touchMark=async(speed,r=332)=>{
    await face.evaluate(el=>el.scrollIntoView({block:"center"}));
    const {width,height}=await face.boundingBox(),a=(speed-105)*Math.PI/90;
    const position={x:width*(.5+r*Math.sin(a)/900),y:height*(.5-r*Math.cos(a)/900)};
    if(touch)await face.tap({position});else await face.click({position});
  };
  await touchMark(85,300);
  assert.match(await val(),/^85/);
  assert.equal(await flap(),"30");
  await touchMark(40,383);
  assert.match(await val(),/^40/);
  await touchMark(129);
  assert.match(await val(),/^129/);
  const reference=dial.locator(".vs-rough strong");
  const triangle=()=>face.locator('path[fill="#7cdaff"]');
  const selectWeight=async (weight,knots)=>{
    await press(dial.locator('[data-weight="'+weight+'"]'));
    assert.equal(await reference.innerText(),knots+" KIAS");
    const angle=await triangle().evaluate(el=>el.transform.baseVal.getItem(0).angle);
    assert.equal(angle,2*(knots-105));
    await fit(dial);
  };
  await selectWeight(2550,105);
  await selectWeight(2200,98);
  await selectWeight(1900,90);
  assert.match(await val(),/^129/);
  await touchMark(143);
  assert.match(await val(),/^129–163/);
  assert.equal(await reference.innerText(),"90 KIAS");
  await selectWeight(2200,98);
  assert.match(await val(),/^129–163/);
  await touchMark(163);
  assert.equal(await reference.count(),0);
  assert.equal(await triangle().getAttribute("visibility"),"hidden");
  assert.match(await val(),/^163/);
  await touchMark(174);
  assert.match(await val(),/^163/);
  await press(dial.locator("button.vs-chip").nth(2));
  await select("full");
  assert.match(await val(),/^85/);
  for(const i of [0,1,3,4,5,6,7,8,9,10]){
    await press(dial.locator("button.vs-chip").nth(i));
    await fit(dial);
  }
  const climb=await open("vs1/unmarked",".climb-compare");
  assert.match(await climb.locator("h3").textContent(),/VX gains 75 ft/);
  const crossing=()=>climb.locator(".profile svg").evaluateAll(plots=>plots.map(svg=>{
    const fence=svg.querySelector("circle:last-of-type");
    const plane=svg.querySelector("image").parentNode.transform.baseVal.getItem(0).matrix;
    return {fence:+fence.getAttribute("cx"),height:+fence.getAttribute("cy"),x:plane.e,y:plane.f};
  }));
  const first=await crossing();
  for(const a of first)assert.ok(Math.abs(a.x-a.fence)<.1&&Math.abs(a.y-a.height)<.1);
  assert.ok(first[0].y<first[1].y);
  assert.deepEqual(await climb.locator(".profile svg text").allTextContents(),["1 NM","+600 ft","1 NM","+525 ft"]);
  await fit(climb);
  await press(climb.locator('[data-v="time"]'));
  assert.match(await climb.locator("h3").textContent(),/VY gains 100 ft/);
  const later=await crossing();
  assert.ok(later[1].x>later[1].fence&&later[1].y<later[0].y);
  assert.deepEqual(later.map(o=>o.height),first.map(o=>o.height));
  assert.deepEqual(await climb.locator(".profile svg text").allTextContents(),["1 NM","+600 ft","1 NM","+525 ft","+700 ft"]);
  await fit(climb);
  const load=await open("vs1/va",".speed-check");
  const change=(root,v)=>root.locator("input[type=range]").evaluate((el,n)=>{
    el.value=String(n);el.dispatchEvent(new Event("input",{bubbles:true}));
  },v);
  const desc=root=>root.locator(".stage svg").getAttribute("aria-label");
  for(const [w,va] of [[1900,90],[2200,98],[2550,105]]){
    await press(load.locator('[data-v="'+w+'"]'));
    for(const l of [3000,5100,6500]){
      await change(load,l);
      const text=await desc(load);
      assert.ok(text.includes((l/w).toFixed(2)+" g")&&text.includes(va+" KIAS"),text);
      await fit(load);
    }
  }
  const final=await open("vs1/approach",".speed-check");
  for(const [k,lo,hi] of [["full",60,70],["up",65,75],["short",61,61]]){
    await press(final.locator('[data-v="'+k+'"]'));
    assert.equal(await final.locator("[data-flap]").getAttribute("data-flap"),k==="up"?"0":"30");
    for(const v of [50,lo-1,lo,69,hi,hi+1,85]){
      await change(final,v);
      const check=v<lo?(lo-v)+" kt low":v>hi?(v-hi)+" kt high":lo===hi?"At chart speed":"In range";
      const text=await desc(final);
      assert.ok(text.includes(check)&&text.includes(v+" KIAS"),text);
      await fit(final);
    }
  }
});
