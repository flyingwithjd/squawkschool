import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

// The end of the axle leans toward the clock position that tips away.
// Check the actual 3D pose from the front, then orbit to both sides.
await diagramTest(async({open,fit,p})=>{
  const gyro=await open("gl13/gyro",".gyro-lab");
  const key=value=>gyro.locator('[data-v="'+value+'"]').press("Enter");
  const view=gyro.locator("svg.full");
  const camera=gyro.locator('input[aria-label="Camera"]');
  const spindle="[data-cylinder]:last-child > g";
  const spinAngle=()=>view.locator("[data-spin]").getAttribute("transform");
  const axle=()=>view.locator(spindle).evaluate(g=>{
    const {e,f}=g.transform.baseVal[0].matrix;
    return [e,f];
  });
  await key("pre");
  await camera.fill("0");
  for(const [spin,away] of [["cw",[3,6,9,12]],["ccw",[9,12,3,6]]]){
    await key(spin);
    for(const [i,n] of [12,3,6,9].entries()){
      await key(n);
      const far=away[i], near=away[(i+2)%4];
      assert.equal(await gyro.locator(".chip.on:focus").getAttribute("data-v"),String(n));
      const text=await view.getAttribute("aria-label");
      assert.ok(text.includes("away from you at "+far+" o’clock and toward you at "+near+" o’clock"));
      if(process.env.MOTION){
        // Wait through the smooth return from the previous push. Its
        // starting deflection can be the same size as the new final one.
        await p.waitForFunction(sel=>{
          const {e,f}=document.querySelector(sel).transform.baseVal[0].matrix;
          return Math.hypot(e,f)<3;
        },".gyro-lab "+spindle);
        await p.waitForFunction(sel=>{
          const {e,f}=document.querySelector(sel).transform.baseVal[0].matrix;
          return Math.hypot(e,f)>30.5;
        },".gyro-lab "+spindle);
      }
      const [x,y]=await axle();
      const [u,v]={12:[0,-1],3:[1,0],6:[0,1],9:[-1,0]}[far];
      assert.ok(x*u+y*v>30&&Math.abs(x*v-y*u)<.01,"Wrong tilt at "+n+" "+spin);
    }
  }
  const replay=gyro.locator(".gyro-replay");
  if(process.env.MOTION){
    const pause=gyro.locator(".trace-control");
    await pause.click();
    const angle=await spinAngle();
    await p.waitForTimeout(130);
    assert.equal(await spinAngle(),angle);
    await replay.click();
    await p.waitForFunction(a=>document.querySelector(".gyro-lab [data-spin]").getAttribute("transform")!==a,angle);
    assert.ok(Math.hypot(...await axle())<30,"Replay returns toward neutral");
  }else{
    await replay.click();
    assert.deepEqual(await axle(),[0,0]);
    await replay.click();
    assert.ok((await axle())[1]>30);
  }
  for(const angle of ["-48","48"]){
    await camera.fill(angle);
    await fit(gyro);
    assert.equal(await gyro.locator(".chip.effect").innerText(),"6");
  }
  const box=await view.boundingBox();
  const x=box.x+box.width*.6,y=box.y+box.height*.5;
  await p.mouse.move(x,y);
  await p.mouse.down();
  await p.mouse.move(x-box.width*.3,y,{steps:6});
  await p.mouse.up();
  assert.ok(Number(await camera.inputValue())<10,"Dragging adjusts the camera");
  await key("rig");
  assert.equal(await gyro.locator(".rim-points button:visible").count(),0);
  assert.equal(await camera.isVisible(),false);
  await key("pre");
  assert.equal(await gyro.locator(".chip.effect").innerText(),"6");
  await fit(gyro);
},{widths:"390,1366"});
