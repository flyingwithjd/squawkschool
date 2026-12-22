import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {groundPath,groundSample,stepPosition,advance} from "../js/viz/ground-track.js";
import {approach} from "../js/viz/slip.js";

const near=(n,v,t=1e-7)=>assert.ok(Math.abs(n-v)<t,n+" expected "+v);
const rad=d=>d*Math.PI/180;
const vel=a=>[Math.sin(rad(a)),-Math.cos(rad(a))];
for(let kt=-15;kt<=15;kt++){
  const crab=approach("crab",kt),side=approach("side",kt),fwd=approach("fwd",kt);
  near(Math.sin(rad(crab.heading))*65,kt);
  near(crab.bank,0);near(crab.rudder,0);
  near(side.heading,0);near(Math.sign(side.bank),Math.sign(kt));near(side.rudder,-side.wing);
  assert.ok(fwd.heading*fwd.bank<0&&fwd.rudder*fwd.bank<0);
}
let count=0;
for(const mode of ["point","rect","s"]){
  for(let i=0;i<=1000;i++){
    const u=i/1000;
    for(let from=0;from<360;from+=10){
      const p=groundPath(mode,u,from);
      const q=groundPath(mode,Math.min(1,u+1e-6),from);
      if(i<1000)near((Math.atan2(q.x-p.x,p.y-q.y)*180/Math.PI-p.track+540)%360-180,0,.001);
    }
    for(let from=0;from<360;from+=10)for(const kt of [0,15,25]){
      count++;
      const p=groundPath(mode,u,from);
      const c=groundSample(mode,u,from,kt);
      const [hx,hy]=vel(c.heading),[tx,ty]=vel(c.track),[wx,wy]=vel(from);
      near(90*hx-kt*wx,c.gs*tx);near(90*hy-kt*wy,c.gs*ty);
      assert.ok(Math.abs(c.bank)<45);
      near(Math.tan(rad(c.bank))*32.174*Math.cos(rad(c.correction)),p.turn*(c.gs*6076.11549/3600)**2/1300);
      if(i!==1000){
        const r=advance(mode,u,from,kt,.001),end=groundPath(mode,r,from);
        near(Math.hypot(p.x-end.x,p.y-end.y)*1000,c.gs*6076.11549/3600,.004);
      }
    }
  }
}
for(const u of [0,.5,1]){
  const p=groundPath("s",u);
  near(p.x,0);near(p.y,5200*u-2600);near(p.track,u===.5?270:90);near(p.turn,0);
}
for(const u of [.25,.75])near(groundPath("s",u).x,u===.25?1300:-1300);
const start=stepPosition("rect",0);
near(groundSample("rect",start,270,15).gs,105);near(groundSample("rect",start+.5,270,15).gs,75);
// From a common downwind entry, preserve the bank. Each position's
// derivative must still equal the sum of air velocity and the given wind.
for(let from=0;from<360;from+=10) for(let kt=0;kt<=25;kt++){
  const start=groundSample("point",0,from,kt);
  near(start.gs,90+kt);
  near(Math.hypot(start.x,start.y),1300);
  for(let i=0;i<=100;i++){
    const u=i/100,s=groundSample("fixed",u,from,kt);
    near(s.bank,start.bank);
    if(!i)near(Math.hypot(s.x-start.x,s.y-start.y),0);
    if(!kt)near(Math.hypot(s.x,s.y),1300);
    if(i===100){
      near(s.gs,90-kt);
      assert.ok(!kt||Math.hypot(s.x,s.y)<1300);
      near(advance("fixed",u,from,kt,1),1);
      continue;
    }
    const [hx,hy]=vel(s.heading),[tx,ty]=vel(s.track),[wx,wy]=vel(from);
    near(90*hx-kt*wx,s.gs*tx);near(90*hy-kt*wy,s.gs*ty);
    const dt=1e-5,q=groundSample("fixed",advance("fixed",u,from,kt,dt),from,kt);
    near((q.x-s.x)/dt,s.gs*tx*6076.11549/3600,.0003);
    near((q.y-s.y)/dt,s.gs*ty*6076.11549/3600,.0003);
  }
}
console.log(count,"maneuver, position and wind cases");
await diagramTest(async({p,open,fit,press})=>{
  const slip=await open("wx2/crab",".slip-scene");
  const wheels=()=>slip.evaluate(el=>{
    const svg=el.querySelector("svg.full");
    return [...svg.querySelectorAll(".rear-tire")].map(tire=>{
      const bounds=tire.getBBox();
      const pt=new DOMPoint(bounds.x+bounds.width/2,bounds.y+bounds.height);
      const {x,y}=pt.matrixTransform(svg.getCTM().inverse().multiply(tire.getCTM()));
      return {x,y};
    });
  });
  const [nose,lmain,rmain]=await wheels();
  assert.equal((await wheels()).length,3);
  assert.ok(nose.x>180&&lmain.x<180&&rmain.x>180);
  near(lmain.y,rmain.y,.01);
  const tab=(f,m)=>press(f.locator(`button[data-v=${m}]`));
  const read=f=>f.locator(".axes-strip b").allTextContents();
  assert.deepEqual(await read(slip),["Level","Coordinated","Right 9°"]);
  await fit(slip);
  await tab(slip,"side");
  assert.deepEqual(await read(slip),["Right low","Left","Aligned"]);
  for(const w of ["-15","0","15"]){
    await slip.locator("input").fill(w);
    const [,left,right]=await wheels();
    near(right.y-left.y,2*.94*31*Math.sin(rad(+w*.77)),.001);
    if(w==="0")assert.deepEqual(await read(slip),["Level","Coordinated","Aligned"]);
    await fit(slip);
  }
  await tab(slip,"fwd");await fit(slip);
  assert.deepEqual(await read(slip),["Right low","Left","Left"]);
  // The rear view tracks the runway, so the tail shifts left for a
  // right crab, right for a left crab, and centers with the nose aligned.
  const fin=()=>slip.locator('svg circle[fill="#ff8056"]').first().evaluate(c=>{
    const center=c.ownerSVGElement.getBoundingClientRect();
    const light=c.getBoundingClientRect();
    return (light.left+light.right-center.left-center.right)/2;
  });
  assert.ok(await fin()>0);
  assert.ok((await wheels())[0].x<180);
  await tab(slip,"crab");
  assert.ok(await fin()<0);
  assert.ok((await wheels())[0].x>180);
  await slip.locator("input").fill("-15");
  assert.ok(await fin()>0);
  await tab(slip,"side");
  await slip.locator("input").fill("0");
  assert.ok(Math.abs(await fin())<1);
  const f=await open("fl6/rect",".track-scene");
  await fit(f);
  const go=()=>press(f.getByRole("button",{name:"Step"}));
  const level=await read(f);
  assert.deepEqual(level,["105 kt","None","Level"]);
  await tab(f,"point");await fit(f);
  assert.deepEqual(await read(f),["105 kt","None","37° L"]);
  const hold=f.getByRole("button",{name:"Hold bank"});
  const distance=()=>f.locator("svg").getAttribute("aria-label");
  await f.locator("input").first().fill(".5");
  assert.match(await distance(),/1,300 feet from the barn/);
  assert.deepEqual(await read(f),["75 kt","None","21° L"]);
  await press(hold);
  assert.deepEqual(await read(f),["75 kt","None","37° L"]);
  assert.match(await distance(),/789 feet from the barn/);
  assert.equal(await hold.getAttribute("aria-pressed"),"true");
  await fit(f);
  await f.locator("input").last().fill("0");
  assert.match(await distance(),/1,300 feet from the barn/);
  await f.locator("input").last().fill("15");
  await press(hold);
  assert.equal(await f.locator("input").first().inputValue(),"0.5");
  await tab(f,"s");assert.ok(await hold.isHidden());await fit(f);
  await go();assert.match((await read(f))[2],/R$/);
  await f.locator("input").first().fill("0.5");
  assert.deepEqual(await read(f),["75 kt","None","Level"]);
  await go();assert.match((await read(f))[2],/L$/);
  await press(f.locator(".track-play button").last());
  await p.waitForTimeout(350);
  assert.ok(Number(await f.locator("input").first().inputValue())>.563);
  await go();await fit(f);
});
