import assert from "node:assert/strict";
import {verticalModes,climbStep} from "../js/viz/afcs.js";
import {diagramTest} from "./viz-driver.mjs";
for(const hz of [5,10,24,30,50,60,90,120]){
  let mode="VS",alt=5500;
  const indications=new Set();
  for(let i=0;i<180*hz;i++){
    indications.add(verticalModes(true,2,mode).join("/"));
    const step=climbStep(mode,alt,6500,1/hz);
    assert.ok(step.alt>=alt&&step.alt<=6500);
    ({alt,mode}=step);
  }
  assert.deepEqual([...indications],["VS/ALTS","ALTS/ALT","ALT/"]);
  assert.equal(alt,6500);
}
assert.deepEqual(verticalModes(true,1,"PIT"),["",""]);
assert.deepEqual(verticalModes(false,2,"ALTS"),["",""]);
console.log("VS to capture to hold, 5–120 Hz passed");
if(process.env.BROWSER)await diagramTest(async({open,press,p,width})=>{
  const root=await open("gl2/ap",".viz.ap3d");
  const click=t=>press(root.getByRole("button",{name:t,exact:true}));
  for(const action of ["AP","HDG","VS"])await click(action);
  const active=root.locator(".ap-ann span");
  await active.nth(2).getByText("VS",{exact:true}).waitFor();
  assert.deepEqual((await active.allTextContents()).slice(0,4),["AP","HDG","VS","ALTS"]);
  assert.ok(await root.locator(".ap-ann").evaluate(el=>[...el.querySelectorAll("small,span")].every(x=>x.getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom+1)));
  if(width===390){
    await p.waitForFunction(()=>document.querySelector(".ap-ann span:nth-last-child(1)")&&document.querySelectorAll(".ap-ann span")[2]?.textContent==="ALTS",null,{timeout:30000});
    assert.deepEqual((await active.allTextContents()).slice(1,4),["HDG","ALTS","ALT"]);
    await p.waitForFunction(()=>document.querySelectorAll(".ap-ann span")[2]?.textContent==="ALT",null,{timeout:18000});
    assert.equal(await root.locator(".pr-t b").nth(1).textContent(),"6,500 ft");
  }
  await click("Single-axis");
  await click("VS");
  assert.ok(await root.getByRole("button",{name:"Runaway trim"}).isDisabled());
  await root.locator(".caption").getByText(/controls roll only/).waitFor();
});
