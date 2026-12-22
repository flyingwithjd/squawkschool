// Verify both wheel tracks and the outer tip throughout the proposed turn.
import assert from "node:assert/strict";
import {taxiPlan} from "../js/viz/taxi-turn.js";
import {diagramTest} from "./viz-driver.mjs";

const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+" differs from "+b);
const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b);
const scale=3.72;
for(const right of [true,false]){
  const pole=taxiPlan(right,false,45).tip.at;
  for(const brake of [false,true]){
    let closest=Infinity;
    for(let angle=0;angle<=90;angle++){
      const {cx,py,tip,nose,axle,steer,radius,sign}=taxiPlan(right,brake,angle);
      const origin=[cx,py],mirror=taxiPlan(!right,brake,angle);
      near(dist(axle,origin)/scale,radius);
      near(dist(nose.at,axle)/scale,65/12);
      for(const [key,track] of Object.entries({tip,nose})){
        near(track.at[0]+mirror[key].at[0],258);
        near(track.at[1],mirror[key].at[1]);
        near(dist(track.at,origin)/scale,track.radius);
        if(angle===0)near(dist(track.at,track.start),0);
        if(angle===90)near(dist(track.at,track.end),0);
        assert.ok(track.at[0]>10&&track.at[0]<248&&track.at[1]>10&&track.at[1]<275);
      }
      // The displayed tire rolls tangentially to the blue track.
      const a=(angle+steer)*sign*Math.PI/180;
      near((nose.at[0]-cx)*Math.sin(a)-(nose.at[1]-py)*Math.cos(a),0);
      assert.equal(steer,brake?30:10);
      assert.ok(tip.radius>nose.radius);
      if(brake)near(tip.radius,27+5.5/12,.1);
      if(!brake&&angle===45)near(dist(tip.at,pole),0);
      closest=Math.min(closest,dist(tip.at,pole)/scale);
      assert.ok(dist(nose.at,pole)>15*scale);
    }
    assert.equal(closest>0,brake);
  }
}
if(process.env.BROWSER)await diagramTest(async({p,open,fit,press})=>{
  const f=await open("gl1/ground/view/2",".viz.taxi-turn");
  const card=p.locator(".sf-card .label");
  const pick=v=>press(f.locator('[data-v="'+v+'"]'));
  const tab=name=>press(p.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const slider=f.locator("input");
  const heading=f.locator("h3");
  const svg=f.locator(".stage svg.full");
  await fit(f);
  assert.match(await heading.innerText(),/which path/i);
  await tab("Engine start");
  const start=p.locator(".viz.startflow");
  await press(start.locator("[data-v=g]"));
  await press(start.locator("[data-v=warm]"));
  await press(start.getByRole("button",{name:"Go to Start",exact:true}));
  const step=await card.innerText();
  assert.match(step,/step 8 of 14/i);
  await tab("Steering");
  for(const right of [true,false]){
    await pick(right?"right":"left");
    for(const brake of [false,true]){
      await pick(brake?"brake":"pedal");
      for(const angle of [0,45,90]){
        await slider.fill(String(angle));
        const alt=await svg.getAttribute("aria-label");
        assert.ok(alt.includes("a "+(right?"right":"left")+" turn at "+angle));
        assert.ok(alt.includes((right?"left":"right")+" wingtip "+(brake?"passes inside":"crosses")));
        if(!brake&&angle===45)assert.match(await heading.innerText(),/crosses the pole site/);
        if(brake)assert.ok((await f.locator(".explain").innerText()).includes((right?"right":"left")+" toe brake"));
        await fit(f);
      }
    }
  }
  await tab("Engine start");
  assert.equal(await card.innerText(),step);
  await tab("Steering");
  assert.equal(await slider.inputValue(),"90");
  assert.equal(await f.locator('[data-v="brake"]').getAttribute("aria-pressed"),"true");
});
