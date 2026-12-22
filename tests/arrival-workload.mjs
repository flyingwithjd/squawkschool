// Move tasks both ways and add an interruption. Gray-code order exercises
// every combination with a single action between neighboring states.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async ({open,press,fit})=>{
  const el=await open("gl16/work",".viz.workload");
  const jobs=["chart","passenger","freq","weather","traffic"];
  let last=0;
  for(let step=0;step<=32;step++){
    const n=step===32?0:step^(step>>1);
    if(step){
      const key=jobs[Math.log2(n^last)];
      const button=el.locator("[data-v="+key+"]");
      await press(button);
      assert.equal(await button.getAttribute("aria-pressed"),String(Boolean(n&(n^last))));
    }
    const [a,b,c,d,t]=jobs.map((_,i)=>(n>>i)&1);
    const arrival=9-a-b-c-d+2*t;
    const svg=el.locator(".stage svg");
    const summary=await svg.getAttribute("aria-label");
    assert.ok(summary.startsWith(`Ground ${2+a+b}, Cruise ${3+c+d}, Arrival ${arrival}. Example limit 8.`),summary);
    assert.equal(summary.includes("over the limit"),arrival>8);
    assert.equal(summary.includes("No room to spare"),arrival===8);
    assert.equal(summary.includes("Traffic ahead"),!!t);
    assert.equal(await svg.locator("image").count()>0,!!t);
    await fit(el);
    last=n;
  }
});
