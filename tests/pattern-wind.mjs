// The circuit map is runway-up. The 3D practice picture is runway-right.
// Keep the wind relative to the runway when the camera or traffic changes.
import assert from "node:assert/strict";
import {heading,newCircuit,newLabFlight,situations} from "../js/core/circuit.js";
import {planFlight} from "../js/core/flight-plan.js";
import {patternWind} from "../js/viz/pattern-path.js";
import {diagramTest} from "./viz-driver.mjs";

const seen=new Set();
for(let runway=1;runway<=36;runway++){
  for(const [mode] of [["classic"],...situations]){
    const lab={...newLabFlight(null,mode,runway),seed:runway*6537};
    const {steps,wind,kt,angle}=planFlight(lab);
    for(const {viz} of steps)if(viz.type==="pattern"){
      seen.add(angle);
      assert.deepEqual(viz.opts,{right:true,runway,wind,kt});
      for(const side of [-1,1]){
        const [[from,to]]=patternWind(runway,wind,side);
        const dx=to[0]-from[0],dz=to[2]-from[2];
        const relative=Math.atan2(-dz,-dx)*180/Math.PI;
        assert.ok(Math.abs(relative-angle)<1e-6,`${mode} runway ${runway} wind ${wind}`);
      }
    }
  }
}
assert.equal(seen.size,8);

if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const lesson=await open("gl4/legs",".pt3");
  assert.equal(await lesson.locator(".corner.tl").textContent(),"Rwy 9 · N ↑");
  assert.equal(await lesson.locator(".pt3-tag.wind").textContent(),"Wind 090°");
  const origin=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  await p.addInitScript(()=>{
    localStorage.setItem("ppg.v1",JSON.stringify({v:1,created:Date.now(),lab:JSON.parse(sessionStorage.getItem("pattern-flight"))}));
  });
  // Right and left crosswinds, north below the compass and wind from 000°.
  for(const [runway,seed] of [[36,1327],[18,1972],[6,1972]]){
    const lab=newCircuit(runway,seed),{wind,kt}=planFlight(lab);
    await p.evaluate(value=>sessionStorage.setItem("pattern-flight",JSON.stringify(value)),lab);
    await p.goto(origin+"/flight/4");
    const chart=p.locator(".lab-chart");
    await chart.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await fit(chart);
    await press(p.locator(".lab-practice summary"));
    const model=p.locator("#lab-model .pt3");
    assert.equal(await model.locator(".corner.tl").textContent(),`Rwy ${runway} · ${heading(10*runway)} →`);
    const tag=model.locator(".pt3-tag.wind");
    for(const side of [1,-1]){
      if(side<0)await press(model.locator('[data-v="-1"]'));
      assert.equal(await tag.textContent(),"Wind "+heading(wind));
      assert.ok((await tag.getAttribute("aria-label")).includes(`Wind from ${heading(wind)} at ${kt} kt`));
      // The leg buttons deliberately expand their touch targets with
      // ::before, so compare the wind lettering with the painted buttons.
      const overlaps=await tag.evaluate(async el=>{
        for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
        const stage=el.closest(".stage"),bounds=stage.getBoundingClientRect();
        const range=new Range();
        range.selectNodeContents(el);
        const a=range.getBoundingClientRect(),errors=[];
        if(!a.width||a.left<bounds.left||a.right>bounds.right||a.top<bounds.top||a.bottom>bounds.bottom)errors.push("wind outside");
        for(const button of stage.querySelectorAll("button.pt3-tag")){
          const b=button.getBoundingClientRect();
          if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)errors.push(button.textContent);
        }
        return errors;
      });
      assert.deepEqual(overlaps,[]);
    }
  }
});
