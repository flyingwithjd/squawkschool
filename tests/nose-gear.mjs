import assert from "node:assert/strict";
import {noseMotion} from "../js/viz/nose-gear.js";
import {diagramTest} from "./viz-driver.mjs";

let reversals=0,prev=0;
for(let i=0;i<=100;i++){
  const t=i/100;
  const bump=noseMotion("bump",t);
  const [x,y]=bump.knee;
  for(const pin of [bump.top,bump.bottom]){
    assert.ok(Math.abs(Math.hypot(x-123,y-pin)-32)<1e-8);
  }
  assert.ok(bump.bottom-bump.top>=24);
  assert.equal(bump.angle,0);
  const steer=noseMotion("steer",t);
  assert.equal(steer.rise,0);
  assert.equal(steer.angle,10*steer.pedal);
  assert.ok(steer.angle>=0&&steer.angle<=10);
  const shake=noseMotion("shimmy",t);
  assert.equal(shake.pedal,0);
  assert.equal(shake.rise,0);
  if(Math.abs(shake.angle)>1e-5){
    if(prev*shake.angle<0)reversals++;
    prev=shake.angle;
  }
  for(const {angle,pedal} of [shake,steer]){
    const a=angle*Math.PI/180;
    for(const s of [-1,1]){
      // The sliding stop stays inside the bungee tube and never
      // reverses the spring, including at full pedal deflection.
      const len=Math.hypot(62-55*Math.cos(a),102-s*(7*pedal+55*Math.sin(a)));
      assert.ok(len-67>=10&&len-67<=57);
    }
  }
}
assert.equal(reversals,5);
assert.equal(noseMotion("steer",1).angle,10);
assert.equal(noseMotion("bump",.5).rise,18);
for(let i=1;i<6;i++){
  const peak=k=>Math.abs(noseMotion("shimmy",(k+.5)/6).angle);
  assert.ok(peak(i)<peak(i-1));
}
if(process.env.BROWSER)await diagramTest(async({p,open,fit,press,width})=>{
  const f=await open("gl2/airframe/view/2",".viz.nose-gear");
  const slide=f.locator("input"),svg=f.locator(".stage svg.full");
  for(const [key,ref] of [["bump","Side view"],["steer","Right pedal"],["shimmy","disturbance"]]){
    await press(f.locator('[data-v="'+key+'"]'));
    for(const t of [0,8,25,50,75,100]){
      await slide.fill(String(t));
      const alt=await svg.getAttribute("aria-label");
      assert.ok(alt.includes(ref),alt);
      if(key==="shimmy"&&(t===8||t===25))assert.ok(alt.includes(t===8?"right":"left"));
      // Measure the rendered pins, not just the formula. This catches
      // misapplied transforms in nested groups on either side of the hub.
      const error=await svg.evaluate(el=>{
        const part=name=>el.querySelector('[data-part="'+name+'"]');
        const at=(node,x,y)=>new DOMPoint(x,y).matrixTransform(node.getScreenCTM());
        const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
        if(part("wheel")){
          const hinge=at(part("joint"),0,0);
          return Math.max(...["upper","lower"].map(k=>gap(at(part(k),32,0),hinge)));
        }
        const last=part("damper").children[2].querySelector("circle");
        return gap(at(last,0,0),at(part("fork"),68,0));
      });
      assert.ok(error<.1,"disconnected link at "+key+" "+t+" ("+error+" px)");
      await fit(f,44);
    }
  }
  if(width!==320)return;
  const play=f.locator(".motion-play button");
  assert.equal(await play.innerText(),"Replay");
  await press(play);
  await p.waitForFunction(()=>+document.querySelector(".motion-play input").value<95);
  await press(play);
  const paused=await slide.inputValue();
  assert.equal(await play.innerText(),"Play");
  await p.waitForTimeout(130);
  assert.equal(await slide.inputValue(),paused);
  await press(play);
  await slide.fill("96");
  assert.equal(await play.innerText(),"Play");
  await press(play);
  await p.waitForFunction(()=>document.querySelector(".motion-play button").textContent==="Replay");
  assert.equal(await slide.inputValue(),"100");
});
