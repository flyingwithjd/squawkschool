import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {spinPose} from "../js/viz/spin.js";

// A developed spin holds steady rates of descent and rotation.
// The unstalled dive accelerates.
const start=spinPose("dev",0),end=spinPose("dev",1);
let previous=0;
for(let i=1;i<=40;i++){
  const spin=spinPose("dev",i/40);
  assert.equal(spin.stalled,"both");
  for(const key of ["y","yaw"]){
    const expected=start[key]+(end[key]-start[key])*i/40;
    assert.ok(Math.abs(spin[key]-expected)<1e-8);
  }
  const from=spinPose("dive",(i-1)/40),to=spinPose("dive",i/40);
  assert.equal(to.stalled,null);
  assert.ok(to.y<from.y&&spin.y<start.y);
  const travel=Math.hypot(to.x-from.x,to.y-from.y,to.z-from.z);
  assert.ok(travel>previous);
  previous=travel;
}
assert.equal(spinPose("entry",0).stalled,null);
assert.equal(spinPose("entry",1).stalled,"left");
assert.equal(spinPose("rec",0).stalled,"both");
assert.equal(spinPose("rec",1).stalled,null);
assert.equal(Math.abs(spinPose("rec",1).bank),0);

await diagramTest(async({open,press,fit,p})=>{
  for(const unit of ["fl3","fl10"]){
    const plot=await open(unit+"/spin","figure.spin-path");
    const scene=plot.locator("canvas.flight-scene"),diagram=plot.locator("svg.full");
    const seek=plot.getByRole("slider",{name:"Animation progress"});
    const control=name=>plot.getByRole("button",{name,exact:true});
    const chip=phase=>plot.locator(`[data-v="${phase}"]`);
    assert.ok(await scene.isVisible());
    assert.equal(await chip(unit==="fl3"?"compare":"entry").getAttribute("aria-pressed"),"true");
    assert.equal(await diagram.isVisible(),false);
    if(process.env.MOTION)await press(control("Pause"));
    else assert.ok(await control("Play").isVisible());
    for(const [phase,trend] of Object.entries({entry:"Slowing",inc:"Often falling",dev:"Low, steady",rec:"Increasing",dive:"Rising fast",compare:"airspeed rises rapidly"})){
      await press(chip(phase));
      await fit(plot);
      assert.equal(await plot.locator(".chips [aria-pressed=true]").count(),1);
      const desc=await scene.getAttribute("aria-label");
      assert.ok(desc.includes(trend),desc);
      if(phase==="dive")assert.ok(desc.includes("Unstalled"));
      if(phase==="compare")assert.ok(desc.includes("wings stalled"));
      await press(control("Diagram"));
      await fit(plot);
      assert.ok(await diagram.isVisible());
      assert.equal(await scene.isVisible(),false);
      assert.equal(await seek.isVisible(),false);
      assert.ok((await diagram.getAttribute("aria-label")).includes(trend));
      const text=await plot.innerText();
      assert.ok(text.includes(trend)&&text.includes("Act at the first sign"));
      await press(control("Quarter"));
      assert.equal(await chip(phase).getAttribute("aria-pressed"),"true");
    }
    // Both halves move on the same clock and rotate independently of time.
    await seek.fill("450");
    const halves=()=>scene.evaluate(canvas=>{
      const ctx=canvas.getContext("2d"),w=canvas.width/2,h=canvas.height;
      return [0,w].map(x=>ctx.getImageData(x,.18*h,w,.54*h).data
        .reduce((sum,value)=>sum+value,0));
    });
    const before=await halves();
    await press(control("Step forward"));
    assert.equal(await seek.inputValue(),"500");
    const next=await halves();
    await press(control("Above"));
    const overhead=await halves();
    assert.equal(await seek.inputValue(),"500");
    for(const i of [0,1]){
      assert.notEqual(before[i],next[i]);
      assert.notEqual(overhead[i],next[i]);
    }
    await press(control("Quarter"));
    assert.deepEqual(await halves(),next);
    await scene.press("ArrowRight");
    assert.notDeepEqual(await halves(),next);
    assert.equal(await seek.inputValue(),"500");
    await press(control("Play"));
    await p.waitForFunction(()=>+document.querySelector(".spin-path .flight-timeline input").value!==500);
    await press(control("Pause"));
  }
});
