// The picture must stay meaningful if the student watches a second time,
// looks away, pauses to study a trace or prefers no automatic movement.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {gustEnd, gustWindow} from "../js/viz/pitch-trim.js";

await diagramTest(async ({p,open,press,fit,width})=>{
  await p.emulateMedia({reducedMotion:"no-preference"});
  for (const [page,selector,paths,label] of [
    ["gl3/scn",".sc-art",".base-trace path","path"],
    ["gl3/left",".viz.prop-effects",".wash-flow path","slipstream"],
    ["gl7/local",".viz.local-wind",".stream","wind"],
    ["gl7/fog",".viz.fogt",".stream","fog"],
    ["gl2/other",".viz.turbines",".engine-cut .flow","airflow"]
  ]){
    if(page==="gl2/other"){
      await open(page,".hydraulics");
      await press(p.locator(".sec .switch-lesson-view button").nth(1));
    }else await open(page,selector);
    const app=p.locator(selector);
    await app.waitFor();
    if(page==="gl3/left")await press(app.locator(".flight-diagram"));
    await app.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    const button=app.locator(".trace-control");
    const flow=app.locator(paths);
    const state=async expected=>{
      await p.waitForFunction(([q,value])=>{
        const target=document.querySelector(q);
        return target && getComputedStyle(target).animationPlayState===value;
      },[selector+" "+paths,expected]);
    };
    await state("running");
    const loops=await flow.evaluateAll(nodes=>nodes.map(n=>{
      const css=getComputedStyle(n);
      return [css.animationIterationCount,parseFloat(css.animationDuration),parseFloat(css.animationDelay)];
    }));
    assert.ok(loops.length>=2 && loops.every(a=>a[0]==="infinite"),page);
    if(page==="gl3/scn") {
      assert.deepEqual(loops,[["infinite",6,0],["infinite",6,2.05]]);
      // Sample the same point in two successive cycles. The blue route
      // leads the gold one and the diagram rests before the next pass.
      const phases=await flow.evaluateAll(nodes=>[950,3100,4750,6950,9100].map(ms=>nodes.map(n=>{
        n.getAnimations()[0].currentTime=ms;
        return Number(getComputedStyle(n).opacity)>.5;
      })));
      assert.deepEqual(phases,[[true,false],[false,true],[false,false],[true,false],[false,true]]);
    }
    assert.equal(await button.getAttribute("aria-label"),"Pause "+label+" animation");
    await fit(app,39.99);
    await press(button);
    await state("paused");
    assert.equal(await button.getAttribute("aria-label"),"Resume "+label+" animation");
    if(page==="gl3/left"){
      await press(app.getByRole("button",{name:"Torque",exact:true}));
      assert.ok(await button.isHidden());
      await press(app.getByRole("button",{name:"Slipstream",exact:true}));
      await state("paused");
    }
    if(page==="gl7/local"){
      await press(app.getByRole("button",{name:"Night",exact:true}));
      await state("paused");
    }
    if(page==="gl7/fog"){
      for(const mode of ["ice","rain"]) {
        await press(app.locator("[data-v="+mode+"]"));
        assert.ok(!await button.isVisible());
      }
      await press(app.locator("[data-v=adv]"));
      await state("paused");
    }
    await press(button);
    await state("running");
    if(page==="gl3/scn"){
      // A wide screen may fit the whole lesson. Provide enough blank
      // space to move the diagram entirely out of view at every width.
      await p.evaluate(()=>{
        document.body.style.paddingBottom="125vh";
        window.scrollTo({top:document.body.scrollHeight,behavior:"instant"});
      });
      await state("paused");
      await app.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      await p.evaluate(()=>document.body.style.paddingBottom="");
      await state("running");
    }
    await p.emulateMedia({reducedMotion:"reduce"});
    assert.equal(await button.isVisible(),false);
    assert.equal(await flow.first().evaluate(el=>getComputedStyle(el).animationName),"none");
    if(page==="gl3/scn")assert.ok(await app.locator("svg path:not(.base-trace path)").count()>=4);
    await p.emulateMedia({reducedMotion:"no-preference"});
  }
  const demo=await open("gl3/stab",".viz.stab3d");
  const run=demo.getByRole("button",{name:"Gust",exact:true});
  const cues=demo.locator(".gust-cues"), chart=demo.locator(".pitch-record");
  const name=async label=>press(demo.getByRole("button",{name:label,exact:true}));
  const line=selector=>demo.locator(".pitch-plot ."+selector).getAttribute("d");
  assert.ok(!await chart.isVisible());
  // A learner reading down to the controls can leave the airplane under
  // the fixed toolbars. On Play, the body and trim line must be in sight.
  await run.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  await press(run);
  await cues.waitFor({state:"visible"});
  if(width<=390)assert.ok(await cues.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.top >= el.closest(".reader").querySelector(".prog").getBoundingClientRect().bottom-1 && r.bottom<innerHeight;
  }));
  const first=await line("current");
  assert.ok(first.startsWith("M0 "));
  assert.ok(await demo.locator(".pitch-last").isHidden());
  // The airplane really pitches relative to a fixed trim line. Wait for
  // an actual sign change instead of assuming a browser renders at 60 Hz.
  for(const direction of [1,-1]){
    await p.waitForFunction(sign=>{
      const axis=document.querySelector(".gust-axis"), level=document.querySelector(".gust-level");
      const rise=path=>path.getPointAtLength(path.getTotalLength()).y-path.getPointAtLength(0).y;
      return Math.abs(rise(level))<.5 && sign*rise(axis)>3;
    },direction);
  }
  await name("Aft limit");
  assert.ok(!await chart.isVisible() && !await cues.isVisible());
  await press(run);
  await cues.waitFor({state:"visible"});
  assert.equal(await line("previous"),first);
  assert.equal(await demo.locator(".pitch-last").textContent(),"Forward");
  assert.equal(await demo.locator(".pitch-now").textContent(),"Aft");
  const aft=await line("current");
  assert.notEqual(aft,first);
  await fit(demo,39.99);
  if(width===390){
    await cues.waitFor({state:"hidden",timeout:16000});
    assert.ok(!await demo.locator(".pitch-plot i").isVisible());
    assert.equal(await line("current"),aft);
    await name("Forward limit");
    await press(run);
    await cues.waitFor({state:"visible"});
    assert.equal(await line("previous"),aft);
    await cues.waitFor({state:"hidden",timeout:11000});
    assert.equal(await line("current"),first);
    assert.ok(gustEnd(0)<gustWindow && gustEnd(1)===gustWindow);
    assert.ok(!await demo.locator(".pitch-plot i").isVisible());
  }
  await p.emulateMedia({reducedMotion:"reduce"});
  await name("Aft limit");
  await press(run);
  assert.ok(await chart.isVisible() && await cues.isHidden());
  assert.equal(await line("current"),aft);
  assert.equal(await demo.locator(".pitch-plot .current").evaluate(n=>n.style.clipPath),"none");
  await demo.locator('input[type=range]').fill("1.1");
  assert.ok(await run.isDisabled() && await chart.isHidden());
},{
  widths:"320,390,1280",
  prepare:async p=>{
    if(process.env.SOFT)await p.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.includes("webgl")?null:get.call(this,type,...args);
      };
    });
  }
});
