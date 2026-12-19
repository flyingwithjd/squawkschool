// Crash-only background solver, seeking while it runs and retry cleanup.
// Run with BASE=http://127.0.0.1:8765/ node tests/landing-worker.mjs
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async ({p,width})=>{
  const workers=[];
  p.on("worker",w=>workers.push(w.url()));
  await p.goto(new URL("landing/advanced/",process.env.BASE||"http://127.0.0.1:8765/").href);
  await p.locator("#fly").waitFor();
  const result=await p.evaluate(async ()=>{
    const f=Landing.initial("final",Landing.practice("hard"));
    const history=[];
    while(!f.ended && f.time<90){
      Landing.advance(f,{pull:0,turn:0},Landing.dt);
      LandingReplay.record(history,f);
    }
    if(!f.treeHit)throw new Error("Expected a trunk strike");
    const el=document.createElement("div");
    el.style.width="min(650px,95vw)";
    document.body.replaceChildren(el);
    const event=LandingDamage.assess(f), pose=history.at(-1);
    const expected=LandingImpact.simulate(LandingImpact.build(pose),f,pose,event);
    const background=await new Promise(resolve=>LandingDamage.bake(f,pose,event,resolve));
    if(!background)throw new Error("Worker fell back to the synchronous solver");
    const identical=background.track.length===expected.track.length &&
      expected.track.every((v,i)=>v===background.track[i]) &&
      expected.follow.every((v,i)=>v===background.follow[i]);
    let late=0;
    LandingReplay.open(f,history,el,event,()=>{late++})();
    const load=await new Promise(resolve=>{
      const cleanup=LandingReplay.open(f,history,el,event,report=>{
        requestAnimationFrame(()=>{
          const tag=el.querySelector(".flightTag").textContent;
          const end=Number(slider.max);
          const fraction=+el.querySelector(".seek .trace rect").getAttribute("x")/1000;
          const impact=Number(slider.min)+fraction*(end-Number(slider.min));
          cleanup();
          resolve({tag,peak:report.peakG,end,impact});
        });
      });
      const slider=el.querySelector(".seek input");
      slider.value=String(Number(slider.max)-.4);
      slider.dispatchEvent(new Event("input"));
    });
    return {identical,late,load,label:event.label,g:expected.report.peakG,
      end:event.time+expected.duration,impact:pose.time,version:document.querySelector('meta[name="build"]').content};
  });
  assert.ok(workers.some(url=>url.endsWith("/impact-worker.js?v="+result.version)),String(width));
  assert.ok(result.identical);
  assert.equal(result.late,0);
  assert.equal(result.load.tag,result.label);
  assert.equal(result.load.peak,result.g);
  assert.equal(result.load.end,result.end);
  assert.ok(Math.abs(result.load.impact-result.impact)<1e-6);
},{widths:"390,1366"});
