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
  await click("Single-axis");
  assert.equal(await root.locator(".corner.tr").textContent(),"Roll only");
  await root.locator(".caption").getByText(/AP, then HDG/).waitFor();
  await click("Two-axis");
  assert.equal(await root.locator(".corner.tr").textContent(),"GFC 700 drill");
  await root.locator(".caption").getByText(/AP, then VS/).waitFor();
  for(const action of ["AP","HDG","VS"])await click(action);
  const active=root.locator(".ap-ann span");
  await active.nth(2).getByText("VS",{exact:true}).waitFor();
  assert.deepEqual((await active.allTextContents()).slice(0,4),["AP","HDG","VS","ALTS"]);
  assert.ok(await root.locator(".ap-ann").evaluate(el=>[...el.querySelectorAll("small,span")].every(x=>x.getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom+1)));
  const geometry=async count=>{
    await p.waitForFunction(n=>Array.from(document.querySelectorAll(".ap3d .t3-tag")).filter(el=>el.style.opacity==="1").length===n,count);
    const issues=await root.evaluate(fig=>{
      const errors=[];
      const tiles=[...fig.querySelectorAll(".pr-t")];
      for(const card of tiles){
        const label=card.querySelector("span").getBoundingClientRect(),b=card.querySelector("b").getBoundingClientRect();
        if(label.bottom>=b.top||card.scrollWidth>card.offsetWidth+1||b.height>24)errors.push("crowded "+card.textContent);
      }
      const ann=fig.querySelector(".ap-ann").getBoundingClientRect();
      const panel=fig.querySelector(".stage").getBoundingClientRect();
      const points=[...fig.querySelectorAll(".t3-lines circle")].filter(c=>c.style.opacity==="1");
      for(const el of fig.querySelectorAll(".t3-tag")){
        if(el.style.opacity!=="1")continue;
        const a=el.getBoundingClientRect();
        if(a.top<ann.bottom||a.bottom>panel.bottom||a.left<panel.left||a.right>panel.right)errors.push("clipped "+el.textContent);
        for(const c of points){
          const b=c.getBoundingClientRect();
          if(a.bottom>b.top&&b.bottom>a.top&&a.left<b.right&&a.right>b.left)errors.push("hidden anchor "+el.textContent);
        }
      }
      return errors;
    });
    assert.deepEqual(issues,[]);
  };
  await geometry(2);
  if(width===390){
    await p.waitForFunction(()=>document.querySelector(".ap-ann span:nth-last-child(1)")&&document.querySelectorAll(".ap-ann span")[2]?.textContent==="ALTS",null,{timeout:30000});
    assert.deepEqual((await active.allTextContents()).slice(1,4),["HDG","ALTS","ALT"]);
    await p.waitForFunction(()=>document.querySelectorAll(".ap-ann span")[2]?.textContent==="ALT",null,{timeout:18000});
    assert.equal(await root.locator(".pr-t b").nth(1).textContent(),"6,500 ft");
  }
  await geometry(2);
  await click("Single-axis");
  assert.equal(await root.locator(".corner.tr").textContent(),"Roll only");
  await geometry(1);
  await click("VS");
  assert.ok(await root.getByRole("button",{name:"Runaway trim"}).isDisabled());
  await root.locator(".caption").getByText(/controls roll only/).waitFor();
  await click("Two-axis");
  assert.equal(await root.locator(".corner.tr").textContent(),"GFC 700 drill");
  await click("Runaway trim");
  await geometry(1);
  await root.locator(".pr-t.bad b").getByText("Running").waitFor();
});
