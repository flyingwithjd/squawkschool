import assert from "node:assert/strict";
import {compareAir} from "../js/viz/air-mile.js";
import {pressure} from "../js/viz/isa.js";
import {diagramTest} from "./viz-driver.mjs";

// Independent NWS density altitude shortcut (virtual temperature in Rankine).
// https://www.weather.gov/media/epz/wxcalc/densityAltitude.pdf
let count=0, maxError=0;
for(let pa=0;pa<=9000;pa+=250){
  for(let t=0;t<=40;t++){
    for(let h=0;h<=100;h+=5){
      const P=pressure(pa), {da,sigma,tas,humidityRise}=compareAir(pa,t,h);
      const e=h/100*6.11*10**(7.5*t/(237.3+t));
      const tv=(t+273.15)*1.8/(1-e/(P*33.86389)*(1-.622));
      const nws=145366*(1-(17.326*P/tv)**.235);
      maxError=Math.max(maxError,Math.abs(nws-da));
      assert.ok(Math.abs(tas*tas*sigma-65**2)<1e-9);
      if(h){
        const prior=compareAir(pa,t,h-5);
        assert.ok(prior.da<da && prior.tas<tas && humidityRise>0);
      } else assert.ok(Math.abs(humidityRise)<1e-8);
      count++;
    }
  }
}
assert.ok(maxError<18);
assert.equal(compareAir(0,15,0).tas,65);
console.log(count,"combinations. Largest separation from approximate NWS formula",maxError.toFixed(2),"ft");
await diagramTest(async({p,open,press,fit})=>{
  const switcher=await open("wx4/da",".switch-lesson-view");
  await press(switcher.locator("button").last());
  const f=p.locator(".viz.air-mile");
  const handle=key=>f.locator("input").nth(key);
  const out=f.locator(".distance-compare");
  const plane=()=>f.locator(".mile-plane").evaluateAll(els=>els.map(e=>e.transform.baseVal.getItem(0).matrix.e));
  const getGap=async()=>{const [a,b]=await plane();return b-a;};
  await f.waitFor();
  assert.equal(await out.textContent(),"Both start here");
  const play=f.locator(".fly-both");
  const progress=async v=>p.waitForFunction(sec=>+document.querySelector(".air-mile input").value>=sec,v);
  await press(play);
  await progress(.2);
  await press(play);
  assert.equal(await play.textContent(),"Resume");
  const paused=await handle(0).inputValue();
  await p.waitForTimeout(140);
  assert.equal(await handle(0).inputValue(),paused);
  await press(play);
  await progress(+paused+.1);
  await handle(0).fill("5.5");
  assert.equal(await handle(0).inputValue(),"5.5");
  assert.equal(await play.textContent(),"Resume");
  await handle(0).fill("9.8");
  await press(play);
  await progress(10);
  assert.equal(await play.textContent(),"Fly 10 s");
  assert.match(await out.textContent(),/137 ft farther/);
  const warm=await getGap();
  await handle(3).fill("80");
  assert.ok(await getGap()>warm);
  await handle(0).fill("0");
  assert.equal(await getGap(),0);
  await fit(f);
  for(const [pa,t,h,sec] of [[0,15,0,10],[0,0,0,10],[5000,30,80,4.5],[9000,40,100,10]]){
    for(const [k,v] of [sec,pa,t,h].entries())await handle(k).fill(String(v));
    await fit(f);
    const track=compareAir(pa,t,h);
    assert.ok(Math.abs(await getGap()-.2*(track.tas-65)*sec*1852/.3048/3600)<1e-4);
  }
  await press(play);
  await p.waitForFunction(()=>+document.querySelector(".air-mile input").value<1);
  await press(switcher.locator("button").first());
  await press(switcher.locator("button").last());
  assert.equal(await handle(3).inputValue(),"100");
  assert.notEqual(await play.textContent(),"Pause");
  const t=await handle(0).inputValue();
  await p.waitForTimeout(160);
  assert.equal(await handle(0).inputValue(),t);
});
