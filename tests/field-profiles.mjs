// Field profile geometry and optional live browser checks. See README.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { gearGaps } from "../js/viz/wheel-profile.js";
import { progress, profile } from "../js/viz/fieldprof.js";

const phases=["to","ld"], techniques=["normal","short","soft"];
for(const phase of phases) for(const tech of techniques){
  const dep=phase==="to", seen=new Set(),contacts=new Set();
  let x=0, y=profile(phase,tech,0).height, angle=0, dx=0;
  for(let i=0;i<=1000;i++){
    const u=progress(phase,i/1000,tech);
    const {height,pitch,part}=profile(phase,tech,u);
    const {main,nose,cue}=gearGaps(height,pitch);
    assert(main>=0 && nose>=0,"a tire cannot penetrate the field");
    if(!height && pitch>1)assert.ok(nose>0 && !main);
    if(main>.01)assert.equal(cue,"Airborne");
    contacts.add(cue);
    assert(u>=x && u<=1);
    assert(height>=0 && height<=1);
    assert(dep?height>=y:height<=y);
    if(i){
      assert(Math.abs(pitch-angle)<.25,"no sudden pitch changes");
      assert(Math.abs(u-x-dx)<.00001 || i===1,"no jumps in speed");
    }
    if(height===0)assert(pitch>=-1e-10,"protect nose wheel");
    seen.add(part);dx=u-x;x=u;y=height;angle=pitch;
  }
  const steps=tech==="soft"?["Mains only","Airborne"]:["All wheels","Mains only","Airborne"];
  assert.deepEqual([...contacts],dep?steps:steps.reverse());
  assert.deepEqual([...seen],[0,1,2,3]);
  assert.equal(x,1);
  if(!dep){
    const {aim,touch}=profile(phase,tech,0);
    assert(aim<touch);
    assert(profile(phase,tech,aim).height>0);
    assert.equal(profile(phase,tech,touch).height,0);
    assert(profile(phase,tech,touch).pitch>0);
  }
}
assert(progress("to",.001,"soft")>.00015);
assert(profile("to","soft",.32).height>profile("to","normal",.32).height);
assert.equal(profile("to","soft",.35).height,profile("to","soft",.54).height);
assert(profile("to","short",.53).height>.155);
assert(profile("ld","short",.29).height>.155);
console.log("PASS · six paths, 6,006 time samples with continuous speed, pitch and ground contact");
if(process.env.BROWSER){
  const { chromium,webkit }=createRequire(import.meta.url)("playwright-core");
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
    args:["--enable-unsafe-swiftshader"]
  });
  try{
    for(const [width,height] of [[320,640],[390,844],[768,1024],[1024,768],[1366,900]]){
      const touch=width<=1024, errors=[];
      const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
      page.setDefaultTimeout(6500);
      page.on("pageerror",e=>errors.push(e.message));
      page.on("response",res=>{if(res.status()>=400)errors.push(res.url());});
      await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      await page.goto(base+"/lesson/fl8/stab");
      const f=page.locator(".fprof"), seek=f.locator("input"), play=f.locator(".path-time button.btn");
      const click=target=>touch?target.tap():target.click();
      const pick=v=>click(f.locator("[data-v='"+v+"']"));
      await play.waitFor();
      await page.evaluate(()=>document.fonts.ready);
      await f.evaluate(el=>el.scrollIntoView({block:"center"}));
      for(const phase of phases) for(const tech of techniques){
        await pick(phase);await pick(tech);
        await seek.press("Home");
        assert.equal(await play.innerText(),"Step");
        const h=(await f.boundingBox()).height;
        for(let i=1;i<=4;i++){
          assert.equal(await f.locator(".fp-count").innerText(),i+"/4 "+(i===4?"↺":"›"));
          const {x,y,bad}=await f.locator("svg.full").evaluate(svg=>{
            const b=svg.getBoundingClientRect(), a=svg.querySelector("image").getBoundingClientRect();
            const bad=[...svg.querySelectorAll("text,image")].filter(el=>{
              const r=el.getBoundingClientRect();
              return r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||r.height<=0;
            }).map(el=>el.textContent||"image");
            return {x:a.x,y:a.y,bad};
          });
          assert.deepEqual(bad,[],JSON.stringify({width,phase,tech,i,x,y,bad}));
          assert.equal((await f.boundingBox()).height,h);
          assert.match(await seek.getAttribute("aria-valuetext"),new RegExp("Step "+i+" of 4"));
          const contact=await f.locator("svg text").allTextContents();
          const cue=contact.find(t=>["Airborne","All wheels","Mains only"].includes(t));
          assert.ok(cue);
          assert.ok((await seek.getAttribute("aria-valuetext")).includes(cue));
          await click(play);
        }
        assert.equal(await play.innerText(),"Replay");
        assert.equal(await seek.inputValue(),"1000");
        await click(play);
        assert.equal(await seek.inputValue(),"0");
      }
      await page.emulateMedia({reducedMotion:"no-preference"});
      // Instant phase changes also work without reduced motion. A click
      // while playing must stop on the new stage, including the replay wrap.
      for(let i=0;i<4;i++){
        await click(f.locator(".fp-count"));
        assert.match(await seek.getAttribute("aria-valuetext"),new RegExp("Step "+((i+1)%4+1)+" of 4"));
      }
      const issues=await f.evaluate(frame=>{
        const els=[...frame.querySelectorAll("button,input")];
        return els.filter(e=>e.getBoundingClientRect().right>frame.getBoundingClientRect().right+1 || e.clientWidth<e.scrollWidth-1 ||
          els.some(o=>o!==e && overlap(o.getBoundingClientRect(),e.getBoundingClientRect()))).map(e=>e.textContent||e.type);
        function overlap(a,b){return a.width&&b.width&&a.right>b.left+1&&b.right>a.left+1&&a.bottom>b.top+1&&b.bottom>a.top+1;}
      });
      assert.deepEqual(issues,[]);
      await pick("to");await pick("short");
      await click(play);
      await page.waitForFunction(()=>document.querySelector(".fprof input").valueAsNumber>10);
      await click(play);
      const time=await seek.inputValue();
      assert.equal(await play.innerText(),"Resume");
      await page.waitForTimeout(180);
      assert.equal(await seek.inputValue(),time);
      await click(play);
      await page.waitForFunction(t=>document.querySelector(".fprof input").valueAsNumber>t,Number(time));
      await seek.press("End");
      assert.equal(await play.innerText(),"Replay");
      await click(play);
      await page.waitForFunction(()=>document.querySelector(".fprof input").valueAsNumber<100);
      await pick("normal");
      assert.equal(await seek.inputValue(),"0");
      assert.equal(await play.innerText(),"Play");
      assert.deepEqual(errors,[]);
      console.log(width+"px · 24 frames, seek, pause, resume, replay, reset OK");
      await page.close();
    }
  }finally{await browser.close();}
}
