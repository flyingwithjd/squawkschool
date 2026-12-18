// Check the cockpit against the same errors used in the approach grade.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,width,press})=>{
  if(width===568)await p.setViewportSize({width,height:320});
  await p.goto(new URL("landing/",process.env.BASE||"http://127.0.0.1:8765/").href);
  await p.locator("#courses").waitFor();
  const samples=await p.evaluate(()=>{
    const $=id=>document.getElementById(id);
    // Capture the initial flight at the recorder and hold the clock still
    // so each test position reaches the instruments without another tick.
    const record=LandingReplay.record,raf=window.requestAnimationFrame;
    let flight,frame;
    try{
      LandingReplay.record=(history,f)=>{flight=f;record(history,f)};
      document.querySelector('[data-field="impossible"]').click();
      window.requestAnimationFrame=fn=>{frame=fn};
      $("fly").click();
      function read(s,x=0,error=0){
        Object.assign(flight,{s,x,h:Landing.path(s,flight.env)+error});
        frame(0);
        return {
          loc:$("loc").transform.baseVal.getItem(0).matrix.e,
          gs:$("gs").transform.baseVal.getItem(0).matrix.f,
          opacity:$("ils").hidden?0:Number(getComputedStyle($("ils")).opacity)
        };
      }
      flight.power=.5;
      read(-300);
      const gauge=$("ils").getBoundingClientRect(),power=$("power").getBoundingClientRect();
      const powerClear=!$("power").hidden && power.top>=gauge.bottom &&
        power.bottom<=document.querySelector(".window").getBoundingClientRect().bottom;
      const fade=[];
      for(let s=-360;s<=0;s+=10)fade.push(read(s).opacity);
      return {fade,powerClear,center:read(-1700),highLeft:read(-1700,-10,9),
        lowRight:read(-1700,10,-9),limit:read(-1700,-50,-45),visual:read(40)};
    }finally{
      window.requestAnimationFrame=raf;
      LandingReplay.record=record;
      $("restart").click();
    }
  });
  assert.deepEqual(samples.center,{loc:0,gs:0,opacity:1});
  assert.deepEqual(samples.highLeft,{loc:13,gs:13,opacity:1});
  assert.deepEqual(samples.lowRight,{loc:-13,gs:-13,opacity:1});
  assert.deepEqual(samples.limit,{loc:26,gs:-26,opacity:1});
  assert.ok(samples.powerClear,"power cue must fit below the dial");
  assert.equal(samples.fade[0],1);
  assert.ok(samples.fade[16]>.3 && samples.fade[16]<.7,"runway emerging at 200 ft");
  assert.ok(samples.fade.every((o,i,a)=>!i||a[i-1]>=o && a[i-1]-o<.15),"continuous fade");
  assert.equal(samples.fade[26],0);
  assert.equal(samples.visual.opacity,0);
  assert.equal(await p.locator("#ils").evaluate(el=>getComputedStyle(el).opacity),"1");
  const gauge=await p.locator("#ils").boundingBox();
  const heading=await p.locator(".heading").boundingBox();
  assert.ok(gauge.width<=100 && gauge.x+gauge.width<heading.x);
  assert.ok(await p.locator("#power").isHidden());
  await press(p.locator("#landing-home"));
  await press(p.locator('[data-field="hard"]'));
  assert.ok(await p.locator("#ils").isVisible());
  const {deck,clear}=await p.evaluate(()=>{
    const opacity=(id,stations)=>{
      const f=Landing.initial("final",Landing.practice(id));
      return stations.map(([s,h])=>{
        f.s=s;
        f.h=h??Landing.path(s,f.env);
        return LandingWeather.approachOpacity(f);
      });
    };
    // Above, within and below the Pine Hollow cloud deck. The visual cues
    // replace the dial as the pilot's eye passes 96–82 ft over the strip.
    const deck=opacity("hard",[[-2400],[-1650,113],[-1200,90.75],[-1000,83.75],[-900,76.75],[-100]]);
    const clear=["easy","medium"].map(id=>opacity(id,[[-1600],[-300],[-200],[-100],[0]]));
    return {deck,clear};
  });
  assert.deepEqual(deck,[1,1,1,.5,0,0]);
  for(const course of clear)assert.deepEqual(course,[1,1,.5,0,0]);
},{widths:"320,390,568,1366"});
