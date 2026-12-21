import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {iceCase} from "../js/viz/ice-state.js";

for(const key of ["none","pitot","heated","boots","weep"]){
  const start=iceCase(key,"dry"),encounter=iceCase(key,"in"),after=iceCase(key,"out");
  for(const k of ["ice","run","pice"]){
    assert.equal(start[k],0);
    assert.equal(encounter[k],after[k]);
  }
  assert.equal(!!encounter.pice,key==="none");
  assert.equal(!!encounter.run,key==="heated");
}
const residue=iceCase("boots","in",true).ice;
assert.ok(residue>0&&residue<iceCase("boots","in").ice);
assert.equal(residue,iceCase("boots","out",true).ice);

await diagramTest(async({p,open,press,fit,width})=>{
  const root=await open("gl2/icing","figure.icing");
  for(const kind of ["icing","icing3d"]){
    if(kind==="icing3d")await press(p.locator(".switch-lesson-view button").nth(1));
    const f=kind==="icing"?root:p.locator("figure.icing3d");
    const click=t=>press(f.getByRole("button",{name:t,exact:true}));
    const expect=async(wing,probe)=>{
      assert.equal(await f.getAttribute("data-wing"),wing);
      assert.equal(await f.getAttribute("data-probe"),probe);
      if(kind==="icing")await fit(f);
    };
    await expect("clear","clear");
    await click("Enter icing");
    await expect("ice","ice");
    await click("Pitot heat");
    await expect("ice","heated");
    await click("Heated edge");
    await expect("runback","heated");
    await click("Exit icing");
    await expect("runback","heated");
    await click("Weeping wing");
    await expect("clear","heated");
    await click("Start over");
    await click("Boots");
    assert.ok(await f.getByRole("button",{name:"Cycle boots"}).isDisabled());
    await click("Enter icing");
    await click("Cycle boots");
    await expect("residual","heated");
    await click("Exit icing");
    await expect("residual","heated");
    await click("Start over");
    await expect("clear","heated");
    if(kind==="icing3d"){
      assert.ok(await f.locator("canvas").count());
      if(width<500)assert.equal(await f.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
    }
  }
});
