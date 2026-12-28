import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const root=await open("gl2/prop",".prop3d");
  const tab=val=>press(root.locator('[data-v="'+val+'"]').first());
  const section=root.locator(".vstrip svg");
  const values=async()=>await section.getAttribute("aria-label");
  const label=()=>root.locator(".prop-readout").textContent();
  const input=async(name,value)=>{
    const slider=root.locator('input[aria-label="'+name+'"]');
    await slider.evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}));},value);
  };
  const faults=await p.evaluate(async()=>{
    const {governor}=await import("/js/viz/prop.js");
    const errors=[];
    const limits=new Set();
    for(let speed=0;speed<=150;speed+=5) for(let rpm=2100;rpm<=2700;rpm+=50){
      let last=0;
      for(let t=0;t<=100;t+=5){
        const state=governor(t/100,speed,rpm);
        const {target,stop}=state;
        limits.add(stop);
        if(!Number.isFinite(target)||target<last||(!stop&&Math.abs(state.rpm-rpm)>.01)||
          (stop==="low"&&state.rpm>=rpm)||(stop==="high"&&state.rpm<=rpm))
          errors.push({state,speed,t,rpm});
        last=target;
      }
    }
    if(limits.size!==3)errors.push("missing a pitch limit");
    return errors.slice(0,4);
  });
  assert.deepEqual(faults,[]);
  await fit(root);
  assert.match(await values(),/2350 RPM/);
  // On a phone the main readout and feedback need to stay with the
  // sliders. A secondary diagram can easily be a full screen tall.
  if (p.viewportSize().width<=390) {
    const placement=await root.evaluate(el=>{
      const bounds=s=>el.querySelector(s).getBoundingClientRect();
      const result=bounds(".caption"), strip=bounds(".vstrip");
      const readout=el.querySelector(".prop-readout");
      return [result.bottom<=strip.top+1, result.bottom-bounds(".ctrl-live").top<510,
        readout.offsetWidth>0 && readout.scrollWidth<=readout.clientWidth+1];
    });
    assert.deepEqual(placement,[true,true,true]);
    assert.match(await label(),/2350 RPM/);
  }
  await tab("climb");
  await tab("0");
  assert.match(await root.locator("svg.lab3d").getAttribute("aria-label"),/near the hub selected/);
  assert.match(await label(),/Hub · Blade 43° · AOA 13°/);
  await fit(root);
  await tab("flat");
  assert.match(await label(),/Blade 21° · AOA -/);
  await fit(root);
  await tab("2");
  assert.match(await root.locator("svg.lab3d").getAttribute("aria-label"),/near the tip selected/);
  assert.match(await label(),/Blade 21° · AOA [1-9]/);
  await tab("tw");
  assert.match(await label(),/Tip · Blade 17°/);
  await fit(root);
  await tab("dive");
  assert.match(await root.innerText(),/overspeed/i);
  await tab("cs");
  await input("RPM set",2100);
  const settle=async pattern=>{
    await p.waitForFunction(pattern=>new RegExp(pattern).test(document.querySelector(".prop3d .vstrip svg").getAttribute("aria-label")),pattern);
  };
  await settle("high pitch stop");
  await fit(root);
  await tab("static");
  await input("Throttle",0);
  await settle("low pitch stop");
  await fit(root);
  await input("RPM set",2400);
  await tab("cruise");
  await settle("2400 RPM");
  await fit(root);
  assert.doesNotMatch(await values(),/stop/);
});
