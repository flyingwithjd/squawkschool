// Walkthroughs for answered questions are separate from the generic
// three-step lesson tour. Exercise every question/figure pairing.
import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
import {diagramTest} from "./viz-driver.mjs";
import {QUESTIONS} from "../data/index.js";
import {FIGS} from "../data/figures.js";
import {FIGURE_ANSWERS} from "../data/figure-answers.js";

const plans=[];
for (const {id,fig=[]} of Object.values(QUESTIONS)){
  for (const n of fig){
    const tag=id+" Figure "+n;
    assert.ok(FIGS[n],tag);
    const steps=FIGURE_ANSWERS[n]?.(id);
    assert.ok(steps?.length,tag);
    for (const {title,text,rect,aim} of steps){
      assert.ok(title&&text,tag);
      assert.ok(rect.length===4&&rect.every(x=>x>=0&&x<=1)&&rect[2]>rect[0]&&rect[3]>rect[1],tag);
      if (aim) assert.ok(aim.length===2&&aim.every(x=>x>0&&x<1),tag);
    }
    plans.push({id,n,steps});
  }
}
assert.deepEqual(new Set(plans.map(x=>x.n)),new Set(Object.values(FIGS).map(x=>x.n)));
const shots=process.env.SHOTS;
if(shots)mkdirSync(shots,{recursive:true});
console.log(plans.length,"question/figure pairs");
if(!process.env.STATIC)await diagramTest(async({p,width})=>{
  await p.goto(new URL("/figures/",process.env.BASE||"http://127.0.0.1:8765").href);
  await p.locator(".figrow").first().waitFor();
  await p.evaluate(async()=>{
    const {walkButton}=await import("/js/views/figview.js");
    const root=document.createElement("div");
    root.id="test";
    document.querySelector("main").replaceChildren(root);
    window.showChart=(n,id)=>{
      const button=walkButton(n,"Show me on Figure "+n,id);
      root.replaceChildren(button);
      button.click();
    };
  });
  const dialog=p.locator(".walk-dialog");
  let count=0;
  for (const {id,n,steps} of plans){
    await p.evaluate(([n,id])=>window.showChart(n,id),[n,id]);
    for(const [idx,step] of steps.entries()){
      const tag=[width,id,n,idx].join("/");
      await dialog.locator(".fig-story h2").filter({hasText:step.title}).waitFor();
      const metrics=await dialog.evaluate(async d=>{
        const img=d.querySelector(".figv-box img");
        await img.decode();
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const area=d.querySelector(".figv-box").getBoundingClientRect();
        const mark=d.querySelector(".figv-frame").getBoundingClientRect(), image=img.getBoundingClientRect();
        const trace=d.querySelector(".fig-trace")?.getBoundingClientRect();
        return {
          loaded:img.naturalWidth,
          overflow:d.scrollWidth-d.clientWidth,
          edge:Math.min(mark.left-area.left,mark.top-area.top,area.right-mark.right,area.bottom-mark.bottom),
          rect:[(mark.left-image.left)/image.width,(mark.top-image.top)/image.height,(mark.right-image.left)/image.width,(mark.bottom-image.top)/image.height],
          point:trace&&[(trace.right-mark.left)/mark.width,(trace.top-mark.top)/mark.height]
        };
      });
      assert.equal(metrics.loaded,FIGS[n].w,tag);
      assert.ok(metrics.overflow<=1,tag+" document overflow");
      assert.ok(metrics.edge>=-2,tag+" region outside viewport "+metrics.edge);
      assert.ok(metrics.rect.every((v,i)=>Math.abs(v-step.rect[i])<.004),tag+" wrong region");
      assert.equal(!!metrics.point,!!step.aim,tag+" stale trace");
      if(step.aim)assert.ok(metrics.point.every((v,i)=>Math.abs(v-step.aim[i])<.004),tag+" wrong crosshair");
      if (shots&&width===390)await dialog.locator(".figv-box").screenshot({path:`${shots}/${id}-${n}-${idx}.png`});
      if(idx===0&&step.aim){
        await dialog.locator(".figv-fit").click();
        assert.equal(await dialog.locator(".fig-trace").isVisible(),false);
        await dialog.locator(".fig-center").click();
        assert.equal(await dialog.locator(".fig-trace").isVisible(),true);
      }
      await dialog.locator(".fig-steps .pri").click();
      count++;
    }
    await dialog.waitFor({state:"detached"});
    assert.ok(await p.locator("#test button").evaluate(t=>document.activeElement===t),"return to prompt "+id);
  }
  console.log(width,count,"chart locations");
});
