// Serve the repo with the other browser tests. Set WEBKIT=1 for Safari's engine.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const base=process.env.BASE||"http://127.0.0.1:8765/";
try{
  for(const [width,height,flat] of [[390,844],[1280,900],[768,1024],[320,660,true]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:"reduce"});
    p.setDefaultTimeout(9500);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(f=>{
      localStorage.setItem("sqs.access","1");
      if(!f)return;
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.includes("webgl")?null:get.call(this,type,...args);
      };
    },!!flat);
    const mode=id=>p.selectOption("#ck-mode",id),part=id=>p.selectOption("#ck-part",id);
    const click=sel=>p.locator(sel).click(),bay=id=>click('button[data-bay="'+id+'"]');
    const choose=v=>click('[data-choice="'+v+'"]');
    const range=(k,v)=>p.locator('[data-range="'+k+'"]').evaluate((a,n)=>{
      a.value=n;a.dispatchEvent(new Event("input",{bubbles:true}));
    },v);
    const text=()=>p.innerText(".ck-readout output");
    const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+"px viewport overflow at "+p.url());
    await p.goto(base+"#/flight");
    await p.waitForSelector("a.ck-entry");
    await fit();
    await click("a.ck-entry");
    await p.waitForSelector(".ck-view canvas");await fit();
    const isFlat=await p.getAttribute(".ck-view","data-flat")==="true";
    if(flat)assert.ok(isFlat);
    if(!process.env.WEBKIT&&!flat)assert.ok(!isFlat);
    assert.equal(await p.isVisible('button[data-bay="outside"]'),!isFlat);
    await bay("flight");
    const cv=p.locator(".ck-view canvas");
    await cv.scrollIntoViewIfNeeded();
    await p.waitForTimeout(180);
    const {width:w,height:h}=await cv.boundingBox(), scale=w/Math.max(513,406*w/h);
    const position={x:w/2-scale,y:h/2+93*scale};
    if(width<1000)await cv.tap({position});else await cv.click({position});
    assert.equal(await p.inputValue("#ck-part"),"dg");
    await mode("setup");
    async function point(cx,cy,dw,dh,x,y){
      await cv.scrollIntoViewIfNeeded();
      await p.waitForTimeout(140);
      const r=await cv.boundingBox(),u=r.width/Math.max(dw,dh*r.width/r.height);
      return {x:r.width/2+(x-cx)*u,y:r.height/2+(y-cy)*u};
    }
    async function tap(pos){
      if(width<1000)await cv.tap({position:pos});else await cv.click({position:pos});
    }
    // Continue dragging after reaching 30.02. The same gesture must not
    // undo a completed step, or turn the next instrument.
    const pos=await point(419,220,513,406,570,147);
    const rect=await cv.boundingBox(), x=rect.x+pos.x,y=rect.y+pos.y;
    await p.mouse.move(x,y);await p.mouse.down();
    await p.mouse.move(x+40,y);await p.mouse.move(x+58,y);await p.mouse.up();
    assert.equal(await p.inputValue("#ck-part"),"dg");
    await range("dg",280);
    for(let i=0;i<4;i++)await click('[data-step="25"]');
    await tap(await point(...(width<700?[969,203,313,143]:[962,213,338,413]),969,243));
    assert.match(await p.innerText(".ck-guide"),/Complete/i);
    assert.match(await p.innerText(".ck-hud"),/118.100/);
    await fit();
    await mode("mags");
    await range("throttle",1800);
    for(const k of ["R","BOTH","L","BOTH"])await choose(k);
    assert.match(await p.innerText(".ck-guide"),/complete[\s\S]*80 RPM.*100 RPM.*20 RPM/i);
    await fit();
    await mode("explore");
    await bay("switches");
    await tap(await point(350,489,690,219,55,478));
    assert.match(await text(),/^R .*920 RPM/);
    await tap(await point(350,489,690,219,126,478));
    assert.match(await text(),/^BOTH .*1000 RPM/);
    await part("flaps");await tap(await point(901,471,545,266,1116,535));
    if(!isFlat){
      // Observe the actual airframe in the rendered scene. The sliders used
      // to update both the text and the hinges without moving the airplane.
      await p.evaluate(async()=>{
        const {Scene}=await import("three");
        const after=Scene.prototype.onAfterRender;
        Scene.prototype.onAfterRender=function(...args){
          if(this.children.some(o=>o.type==="GridHelper")){
            window.airframe=this.children.find(o=>o.isGroup);
            Scene.prototype.onAfterRender=after;
          }
          return after.apply(this,args);
        };
      });
      await bay("outside");assert.match(await text(),/20°/);
      await part("yoke");await range("roll",75);
      await p.waitForFunction(()=>window.airframe?.rotation.x>0 && window.airframe.rotation.z===0);
      await range("pitch",-40);
      await p.waitForFunction(()=>window.airframe.rotation.z<0 && window.airframe.rotation.x>0);
      assert.match(await text(),/75.*-40/);
      await click("[data-center]");assert.match(await text(),/Roll 0 · Pitch 0/);
      await p.waitForFunction(()=>window.airframe.rotation.z===0 && window.airframe.rotation.x===0);
      await fit();
    }
    await part("master");await choose(0);await part("com");
    assert.ok(await p.isDisabled("[data-swap]"));
    await part("flaps");assert.ok(await p.isDisabled('[data-choice="30"]'));
    await part("oil");await fit();
    await click("#ck-reset");assert.match(await text(),/29.92/);
    await click(".ck-head a");await p.waitForSelector("a.ck-entry");
    assert.equal(await cv.count(),0);
    assert.deepEqual(errors,[]);
    console.log(width,isFlat?"2D":"3D","selection, both drills, electrical state, reset and navigation passed");
    await p.close();
  }
}finally{await browser.close()}
