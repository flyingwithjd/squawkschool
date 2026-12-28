import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {reversal} from "../js/viz/turn180.js";

const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" vs "+b);
// Wind changes elapsed ground displacement without changing heading or
// time between equal angle increments. Check all possible slider values.
for(const bank of [5,10])for(const wind of [16,0,-16]){
  const finish=reversal(bank,wind,180);
  approx(finish.east,0);
  assert.ok(finish.seconds>(bank===5?187:93)&&finish.seconds<(bank===5?189:94));
  const radius=100*finish.seconds/3600/Math.PI;
  for(let degrees=0;degrees<=180;degrees+=5){
    const p=reversal(bank,wind,degrees);
    approx(p.heading,90+degrees);
    approx(p.seconds,degrees*finish.seconds/180);
    approx(Math.hypot(p.east,p.south-wind*p.seconds/3600-radius),radius);
    approx(p.south-reversal(bank,0,degrees).south,wind*p.seconds/3600);
  }
}
await diagramTest(async({open,press,fit})=>{
  const panel=await open("fl11/cp",".scan-panel");
  const choose=(g,i)=>press(panel.locator(".chips").nth(g).locator("button").nth(i));
  const value=k=>panel.locator('[data-v="'+k+'"] .ip-read').innerText();
  for(let drill=0;drill<4;drill++){
    await choose(0,drill);
    assert.equal(await value("asi"),["100 KIAS","100 KIAS","80 KIAS","92 KIAS"][drill]);
    await choose(1,1);
    assert.match(await panel.locator(".ip-top .tl").innerText(),/RPM/);
    assert.deepEqual(await panel.locator(".ip-cell.on").evaluateAll(a=>a.map(b=>b.dataset.v)),["ai","tach"]);
    assert.equal(await value("vsi"),["0 fpm","0 fpm","+600 fpm","+200 fpm"][drill]);
    await choose(1,2);
    assert.equal(await value("vsi"),["+600 fpm","-500 fpm","0 fpm","-300 fpm"][drill]);
    assert.equal(await value("alt"),["4,600 ft","4,400 ft","4,500 ft","4,600 ft"][drill]);
    assert.equal(await panel.locator(".ip-cell.on").count(),5);
    const cue=panel.locator(".ip-top .tl");
    assert.equal(await cue.innerText(),(await value("asi"))+" · "+(await value("vsi")));
    assert.ok(await cue.evaluate(el=>getComputedStyle(el).fontSize==="14px"&&el.scrollWidth<=el.clientWidth+1));
    await fit(panel);
  }
  const v=await open("fl11/t180",".lost-horizon");
  for(const bank of [5,10])for(const wind of [16,0,-16]){
    for(const n of [bank,wind])await press(v.locator('[data-v="'+n+'"]'));
    for(const deg of [0,90,180]){
      await v.locator('input').fill(String(deg));
      const svg=v.locator("svg.full"), a=reversal(bank,wind,deg);
      assert.ok((await svg.getAttribute("aria-label")).includes("heading "+String(a.heading).padStart(3,"0")+"°"));
      assert.ok((await svg.textContent()).includes(Math.hypot(a.east,a.south).toFixed(2)+" NM"));
      assert.doesNotMatch(await svg.innerHTML(),/NaN|undefined|Infinity/);
      await fit(v);
    }
  }
});
