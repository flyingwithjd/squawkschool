import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {route,logEntries,routeFuel} from "../js/viz/navlog.js";
import {AP,hwyY,riverY,LAKE} from "../js/viz/nav-map.js";
import {fuel} from "../js/viz/models-nav.js";
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+" vs "+b);
assert.deepEqual(route[0],AP.twr);
assert.deepEqual(route[1],LAKE);
assert.deepEqual(route[3],AP.cedar);
near(route[2][1],hwyY(route[2][0]));
near(route[2][1],riverY(route[2][0]));
// These two arrivals would both display 4.25 gallons if rounded first.
for (const [speed,extra,start,sign] of [[0,10,9.25,"below"],[10,12,9.5,"above"]]){
  const scene=routeFuel({from:0,speed}).scene({extra,start});
  assert.ok(scene.why.includes("less than 0.01 gal "+sign));
  assert.ok(scene.title.startsWith(sign==="below"?"<4.25":">4.25"));
}
for(let kt=0;kt<=40;kt+=5)for(let from=0;from<360;from+=10){
  const rows=logEntries(from,kt);
  for(const [i,r] of rows.entries()){
    const dx=route[i+1][0]-route[i][0],dy=route[i+1][1]-route[i][1];
    near(r.dist,Math.hypot(dx,dy)/2);
    near(Math.atan2(dx,-dy)*180/Math.PI,r.tc,.51);
    const rad=Math.PI/180;
    near(110*Math.sin(r.th*rad)-kt*Math.sin(from*rad),r.gs*Math.sin(r.tc*rad),1);
    near(110*Math.cos(r.th*rad)-kt*Math.cos(from*rad),r.gs*Math.cos(r.tc*rad),1);
    assert.equal((r.th-6+360)%360,r.mh);
    assert.equal((r.mh+r.dev+360)%360,r.ch);
    near(r.gs*r.mins/60,r.dist);
    near(r.gal,8.5*r.mins/60);
  }
}
for(let t=15;t<=30;t++)for(let f=12;f<=24;f++){
  const {title,why}=fuel.scene({t,f});
  const available=f-10*3*t/60;
  if(available<=0)assert.match(title,/run out|No fuel/);
  else assert.equal(parseFloat(title),available);
  assert.equal(why.includes("miss your"),available<10);
}
await diagramTest(async({open,fit,press,p})=>{
  const f=await open("gl14/plan",".chart-log");
  for(let i=0;i<3;i++){
    await press(f.locator(".chips button").nth(i));
    for(const [from,speed] of [[300,20],[0,0],[350,40],[90,20]]){
      await f.locator("input").first().fill(String(from));
      await f.locator("input").last().fill(String(speed));
      const v=logEntries(from,speed)[i];
      assert((await f.locator(".caption").innerText()).includes(String(v.ch||360).padStart(3,"0")+"°"));
      await fit(f);
    }
  }
  const tab=name=>press(p.locator(".switch-lesson-view").getByText(name));
  await tab("Fuel remaining");
  const fuelView=p.locator(".expt[data-subject=fuel]");
  const chart=()=>fuelView.locator("svg[role=img]").getAttribute("aria-label");
  assert.match(await chart(),/Bridge → Cedar Flat, wind 090° \/ 20 kt/);
  const delay=fuelView.locator("input").first();
  await delay.fill("6");
  const left=(from,kt)=>(8.5-logEntries(from,kt).reduce((s,r)=>s+r.gal,0)-.85).toFixed(2);
  assert((await chart()).includes(left(90,20)+" gal at Cedar Flat"));
  await fit(fuelView);
  await tab("Navigation log");
  await press(f.locator(".chips button").nth(1));
  await f.locator("input").first().fill("350");
  await tab("Fuel remaining");
  assert.match(await chart(),/Lake → Bridge, wind 350° \/ 20 kt/);
  assert((await chart()).includes(left(350,20)+" gal at Cedar Flat"));
  await press(fuelView.getByText("30 NM example"));
  assert.match(await chart(),/Last 30 NM in 20 minutes/);
  await delay.fill("23");
  await press(fuelView.getByText("My route"));
  assert.equal(await delay.inputValue(),"6");
  await press(fuelView.locator(".expt-toggle"));
  assert.match(await chart(),/Last 30 NM/);
  await press(fuelView.locator(".expt-toggle"));
  assert.match(await chart(),/Lake → Bridge/);
  await press(fuelView.getByText("30 NM example"));
  assert.equal(await delay.inputValue(),"23");
});
