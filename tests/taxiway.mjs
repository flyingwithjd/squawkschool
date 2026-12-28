import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
import {stopPlan} from "../js/viz/lahso.js";
for(let distance=1200;distance<=4000;distance+=100){
  for(const long of [true,false]){
    const {stop,remaining}=stopPlan(distance,long);
    assert.equal(stop,distance+(long?400:0));
    assert.equal(remaining+stop,2800);
  }
}
await diagramTest(async({open,press,fit,p})=>{
  const tap=(root,key)=>press(root.locator('button[data-v="'+key+'"]'));
  const hold=await open("ap3/hold","figure.hm");
  for(const [k,angle] of [["out",0],["exit",180]]){
    await tap(hold,k);
    await fit(hold);
    const p=await hold.locator(".taxi-plane").getAttribute("transform");
    assert.match(p,new RegExp("rotate\\("+angle+"\\)"));
    const sign=hold.locator(".hold-sign");
    assert.equal(await sign.isVisible(),true);
    if(k==="exit"){
      assert.equal(await sign.locator("text").count(),0);
      assert.equal(await sign.locator("path").count(),10,"Two solid stripes and two rows of four dashes");
    }else assert.deepEqual(await sign.locator("text").allTextContents(),["A","9–27"]);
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
  assert.deepEqual(await hold.locator(".hold-sign text").allTextContents(),["A","9–27"]);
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
  const picture=chart.locator("svg.full");
  const view=chart.getByRole("group",{name:"Compare the taxi diagram and arrival alert"});
  const strips=chart.locator('.chips[aria-label="Inspect a runway on approach"]');
  for(const [k,rx] of [["ellipse",/converge/],["circle",/crossing|crosses/]]){
    await tap(chart,k);
    assert.equal(await strips.isVisible(),false);
    assert.equal(await picture.locator("[data-spot]").count(),2);
    assert.equal(await picture.locator("[data-spot=circle] circle,[data-spot=ellipse] ellipse").count(),2);
    assert.doesNotMatch(await picture.getAttribute("aria-label"),/cylinder|HS 3/i);
    assert.match(await chart.locator(".explain").textContent(),rx);
    await fit(chart);
  }
  for(const k of ["ellipse","circle"]){
    const marker=chart.locator('[data-spot="'+k+'"] text');
    await marker.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await press(marker);
    assert.equal(await view.locator('button[aria-pressed=true]').getAttribute("data-v"),k);
    assert.match(await picture.getAttribute("aria-label"),k==="circle"?/westbound/:/same junction/);
  }
  // Misalignment gets its own approach view. Keep the two 360° cues
  // visible when the chosen strip's number and letter are magnified.
  await tap(chart,"arrival");
  assert.equal(await strips.isVisible(),true);
  assert.equal(await picture.locator("[data-spot]").count(),0);
  assert.match(await picture.getAttribute("aria-label"),/Arrival Alert Notice.*from the south.*36R.*360°/);
  const faces=picture.locator("[data-strip] text");
  assert.deepEqual(await faces.allTextContents(),["360°","360°"]);
  assert.deepEqual(await picture.evaluate(svg=>{
    const hit=x=>{
      const point=new DOMPoint(x,170).matrixTransform(svg.getScreenCTM());
      return document.elementFromPoint(point.x,point.y)?.closest("[data-strip]")?.dataset.strip||null;
    };
    return [hit(94),hit(180),hit(266)];
  }),["left",null,"right"],"Only the runway targets should react to a tap.");
  await fit(chart);
  for(const [k,rx] of [["left",/36L.*Wrong runway/],["right",/36R.*Assigned runway/]]){
    const marker=picture.locator('[data-strip="'+k+'"] text');
    await marker.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await press(marker);
    assert.equal(await strips.locator("button[aria-pressed=true]").getAttribute("data-v"),k);
    assert.match(await chart.locator(".explain").textContent(),rx);
    assert.match(await picture.getAttribute("aria-label"),rx);
    assert.deepEqual(await faces.allTextContents(),["36L · 360°","36R · 360°"]);
    assert.equal(await picture.locator('[data-strip="'+k+'"] path[fill-rule=evenodd]').count(),1);
    await fit(chart);
  }
  await strips.locator("button[data-v=both]").press("Enter");
  assert.deepEqual(await faces.allTextContents(),["360°","360°"]);
  await strips.locator("button[data-v=left]").press("Space");
  assert.match(await chart.locator(".explain").textContent(),/36L.*go around/);
  await navigateSchool(p,"/lesson/ap3/hold");
  await hold.waitFor();
  await p.goBack();
  await chart.waitFor();
  assert.equal(await view.locator("button[aria-pressed=true]").getAttribute("data-v"),"arrival");
  assert.equal(await strips.locator("button[aria-pressed=true]").getAttribute("data-v"),"left");
  await tap(chart,"circle");
  assert.equal(await strips.isVisible(),false);
  assert.equal(await picture.locator("[data-strip]").count(),0);
  await fit(chart);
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
