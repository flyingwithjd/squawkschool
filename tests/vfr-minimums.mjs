// 14 CFR 91.155(a). Read the individual spacing marks on the figure.
// The low G night pattern exception is separate from the ordinary rule.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const cases=[
  ["B",[],3,3,"clear","clear"],
  ["C",[],3,3,"standard","standard"],
  ["D",[],3,3,"standard","standard"],
  ["E",["lower"],3,3,"standard","standard"],
  ["E",["upper"],5,5,"high","high"],
  ["G",["low"],1,3,"clear","standard"],
  ["G",["up","lower"],1,3,"standard","standard"],
  ["G",["up","upper"],5,5,"high","high"]
];
const marks={
  standard:["500 ft below","1,000 ft above","2,000 ft","horizontally"],
  high:["1,000 ft below","1,000 ft above","1 SM","horizontally"],
  clear:["Clear of clouds"]
};
await diagramTest(async({open,p,press,fit})=>{
  const f=await open("gl10/wx/view/1",".vfr-window");
  const set=k=>press(f.locator('[data-v="'+k+'"]'));
  for(const [k,options,day,night,a,b] of cases){
    await set(k);
    for(const v of options)await set(v);
    for(const [t,vis,rule] of [["d",day,a],["n",night,b]]){
      await set(t);
      assert.deepEqual(await f.locator("svg text").allTextContents(),[...marks[rule],"Flight visibility","Min "+vis+" SM"]);
      assert.equal(await f.locator('[data-v="up"]').isVisible(),k==="G");
      assert.equal(await f.locator('[data-v="upper"]').isVisible(),k==="E"||options.includes("up"));
      assert.match(await f.locator(".assumptions").innerText(),t==="n"?/5 SM at night/:/3 SM by day/);
      // Guard the numeric bar and the airplane against lettering overlap.
      const clearance=await f.locator("svg.full").evaluate(svg=>{
        const rect=e=>e.getBoundingClientRect();
        const visibility=[...svg.querySelectorAll("text")].find(t=>t.textContent==="Flight visibility");
        const plane=rect(svg.querySelector("image"));
        const gaps=[rect(visibility.nextElementSibling).left-rect(visibility).right];
        for(const el of svg.querySelectorAll("text")){
          const r=rect(el);
          if(r.bottom>plane.top&&r.top<plane.bottom)gaps.push(r.left-plane.right);
        }
        return Math.min(...gaps);
      });
      assert(clearance>1,"label too close to diagram "+clearance);
      await fit(f);
    }
  }
  const buttons=p.locator(".switch-lesson-view button");
  await press(buttons.nth(1));
  await p.locator(".expt").waitFor();
  await press(buttons.first());
  assert.deepEqual(await f.locator(".chip.on").evaluateAll(es=>es.map(e=>e.dataset.v)),["G","up","upper","n"]);
  // The checked high MSL option must stop applying as soon as AGL drops.
  await set("low");
  assert.match(await f.locator(".explain").innerText(),/pattern exception/);
  await set("d");
  assert.match(await f.locator("h3").innerText(),/1 SM and clear/);
});
