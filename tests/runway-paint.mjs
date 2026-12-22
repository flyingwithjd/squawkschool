import assert from "node:assert/strict";
import {sightLine} from "../js/viz/final-view.js";
import {shortFinal} from "../js/viz/runway-view.js";
import {diagramTest} from "./viz-driver.mjs";

// A fixed-length dash and a pair of lights 200 ft apart must shrink
// toward the same vanishing point, even in the small approach diagrams.
for(const [x,h,y,w,d,end] of [[150,48,116,69,900,36],[150,48,136,69,900,36],[180,88,172,163,880,"09"],[150,71,140,49,900,36]]){
  const {surface,project}=shortFinal(x,h,y,w,d,end);
  assert.doesNotMatch(surface,/NaN|undefined|Infinity|stroke-dasharray/);
  assert.deepEqual(project(50,0),[x+w,y]);
  let lastDash=Infinity,lastSpace=Infinity;
  for(let z=310;z<4310;z+=200){
    const [px,py]=project(50,z);
    const dash=py-project(0,z+120)[1],space=py-project(0,z+200)[1];
    assert.ok(dash>0 && dash<space && dash<lastDash && space<lastSpace);
    assert.ok(Math.abs((px-x)/w-(py-h)/(y-h))<1e-6);
    lastDash=dash;lastSpace=space;
  }
}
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
    if(id==="thresh"){
      let unit;
      for(const [n,width] of [["4",60],["6",75],["8",100],["12",150],["16",200],["fixed",null]]){
        await panel.locator("select").selectOption(n);
        assert.equal(await active.locator("rect").count(),width?Number(n):8);
        assert.equal(await panel.locator(".paint-measure").textContent(),(width??"?")+" ft");
        const runway=await panel.locator(".paint-pavement > rect").first().boundingBox();
        unit??=runway.height/width;
        assert.ok(Math.abs(runway.height-unit*(width??150))<1,n+" changed scale");
        await fit(panel);
      }
    }else assert.equal(await panel.locator(".paint-measure text").count(),0);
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
