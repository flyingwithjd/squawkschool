// Visual examples remain a separate page, even on devices without WebGL.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio","--enable-unsafe-swiftshader"]});
const home=new URL("../radio-live/models/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
try{
  for(const fallback of [false,true]){
    const p=await b.newPage({viewport:{width:1300,height:820}});
    const errors=[];
    p.setDefaultTimeout(10000);
    p.on("pageerror",e=>errors.push(e.message));
    p.on("response",r=>{if(r.status()>=400)errors.push(r.url()+" "+r.status());});
    await p.addInitScript(fallback=>{
      localStorage.setItem("sqs.access","1");
      const play=HTMLMediaElement.prototype.play;
      window.voices=[];
      HTMLMediaElement.prototype.play=function(){
        window.clip=this;
        const result=play.apply(this);
        result.then(()=>voices.push(this.src),()=>{});
        return result;
      };
      if(fallback){
        const context=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(k,...opts){
          return k.includes("webgl")?null:context.call(this,k,...opts);
        };
      }
    },fallback);
    await p.goto(home+"?view=runway");
    await p.waitForFunction(()=>document.getElementById("caption").textContent);
    assert.equal(await p.getAttribute("#stage","data-scene"),"runway");
    assert.equal(await p.isVisible("#fallback"),fallback);
    await p.click("#play");
    await p.waitForFunction(()=>window.clip?.currentTime>.15&&voices.length>0);
    assert.match(await p.evaluate(()=>voices[0]),/rt71cb83064fa6160c\.mp3/);
    await p.click("#play");
    const paused=await p.inputValue("#scrub");
    await p.waitForTimeout(170);
    assert.equal(paused,await p.inputValue("#scrub"));
    assert.ok(await p.evaluate(()=>clip.paused));
    await p.click("#sound");
    assert.ok(await p.evaluate(()=>clip.muted));
    await p.click("#sound");
    assert.ok(!await p.evaluate(()=>clip.muted));
    const seek=async t=>p.locator("#scrub").evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event("input"));},String(t));
    await seek(366);
    await p.click("#play");
    await p.waitForFunction(()=>voices.some(v=>v.includes("rt9524febb17f07a07"))&&clip.currentTime>.12);
    assert.match(await p.innerText("#caller"),/Mooney/);
    const before=await p.evaluate(()=>[voices.length,clip.currentTime]);
    await p.click('[data-view="chart"]');
    assert.ok(+await p.inputValue("#scrub")>=488);
    assert.ok(await p.evaluate(([count,t])=>!clip.paused&&voices.length===count&&clip.currentTime>=t,before));
    await p.click("#play");
    await seek(0);
    if(!fallback){
      const x=()=>p.locator("#label2").evaluate(e=>e.getBoundingClientRect().x);
      const a=await x();await seek(825);const c=await x();await seek(1000);
      assert.ok(a>c&&c>await x(),"The Mooney moved toward the wrong runway end");
    }
    await p.click('[data-view="traffic"]');
    await p.click("#play");
    await p.waitForFunction(()=>voices.some(v=>v.includes("rt3e26035651ea9694"))&&clip.currentTime>.12);
    await seek(490);await p.click("#play");
    await p.waitForFunction(()=>document.getElementById("play").textContent==="Replay");
    await p.click("#play");
    await p.waitForFunction(()=>clip.currentTime<1&&!clip.paused);
    await p.click("#play");
    for(const [width,height] of [[1300,820],[770,660],[390,844],[320,568]]){
      await p.setViewportSize({width,height});
      for(const name of ["runway","chart","traffic"]){
        await p.locator('[data-view="'+name+'"]').click();
        await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
        const fail=await p.evaluate(async()=>{
          const d=document,stage=d.getElementById("stage");
          if(d.documentElement.scrollWidth>innerWidth+1)return "overflow";
          for(const e of d.querySelectorAll(".station,.tune,#speaker,#line,.ident")){
            if(!e.clientHeight)continue;
            const r=stage.getBoundingClientRect(),s=e.getBoundingClientRect();
            if(s.left<r.left-1||s.right>r.right+1||s.top<r.top-1||s.bottom>r.bottom+1)return e.className;
          }
          if(stage.hasAttribute("data-still")){
            const src=getComputedStyle(d.getElementById("fallback")).backgroundImage.split('"')[1];
            const img=new Image();img.src=src;await img.decode();
            if(img.naturalWidth<600)return "fallback";
          }
          return "";
        });
        assert.equal(fail,"",name+" "+width+" "+fail);
      }
    }
    assert.deepEqual(errors,[]);
    await p.close();
    console.log(fallback?"Still images":"WebGL","playback, seek, replay and four screen sizes passed");
  }
}finally{await b.close();}
