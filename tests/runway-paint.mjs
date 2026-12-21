import assert from "node:assert/strict";
import {sightLine} from "../js/viz/final-view.js";
import {diagramTest} from "./viz-driver.mjs";

const center=sightLine(1800,1095).blocks;
for(const target of [520,1095,1800]){
  for(let feet=1800;feet>=650;feet-=25){
    const {project,blocks}=sightLine(feet,target);
    assert.ok(Math.abs(project(0,target)[1]-center)<1e-5);
    assert.ok(Math.abs(blocks-center-(target-1095)*990*Math.tan(Math.PI/60)/(feet+1095))<1e-5);
    assert.ok(project(0,0)[1]>blocks&&project(0,3020)[1]<blocks);
  }
}
await diagramTest(async({open,press,p,fit})=>{
  const panel=await open("ap2/elem","figure.rwy-plan");
  const counts=await panel.locator('[aria-label="Touchdown zone"] rect').evaluateAll(rr=>{
    const pairs={};
    for(const r of rr){
      const ft=Math.round((+r.getAttribute("x")-360)/.36);
      (pairs[ft]??=[0,0])[Number(+r.getAttribute("y")>360)]++;
    }
    return pairs;
  });
  assert.deepEqual(counts,{520:[3,3],1520:[2,2],2020:[2,2],2520:[1,1],3020:[1,1]});
  for(const id of ["tdz","thresh","aim","center","side","desig","disp","bar","chev","demarc"]){
    if(id==="disp")await press(panel.locator(".plan-types [data-v=disp]"));
    await press(panel.locator(`.ctrl [data-v=${id}]`));
    const active=panel.locator('svg .tap[aria-pressed=true]');
    assert.equal(await active.locator(".paint-box").count(),1);
    const color=["chev","demarc"].includes(id)?"#f2cf60":"#e2ebf5";
    assert.ok(await active.locator(`[stroke="${color}"],[fill="${color}"]`).count()>0);
    assert.equal(await panel.locator(".paint-box").count(),1);
  }
  await press(p.locator(".switch-lesson-view button").nth(1));
  const f=p.locator("figure.final-view");
  await f.waitFor();
  for(const [id,expected] of [["near","above"],["aim","level with"],["far","below"]]){
    await press(f.locator(`[data-v=${id}]`));
    for(const val of [0,725,1150]){
      await f.locator('input').fill(String(val));
      await fit(f);
      assert.ok((await f.locator('svg').getAttribute('aria-label')).includes(expected));
    }
  }
});
