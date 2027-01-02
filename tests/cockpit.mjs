// Serve the repo with the other browser tests. Set WEBKIT=1 for Safari's engine.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
// The mark must actually be painted. A successful fetch alone would miss
// an empty first render on a paused deck or a missing fallback texture.
async function checkYokeMark(page, canvas, scale, label) {
  const clip=await canvas.boundingBox();
  const cx=clip.x+clip.width/2,cy=clip.y+clip.height/2+35*scale;
  const pixels=await page.screenshot({clip:{x:cx-27*scale,y:cy-12*scale,width:54*scale,height:24*scale}});
  const visible=await page.evaluate(async png=>{
    const img=new Image();img.src="data:image/png;base64,"+png;await img.decode();
    const temp=document.createElement("canvas");
    temp.width=img.width;temp.height=img.height;
    const ctx=temp.getContext("2d");ctx.drawImage(img,0,0);
    const data=ctx.getImageData(0,0,img.width,img.height).data;
    let white=0,amber=0;
    for(let i=0;i<data.length;i+=4){
      const x=(i/4%img.width)/img.width;
      if(x<.7&&Math.min(data[i],data[i+1],data[i+2])>172)white++;
      if(x>.75&&data[i]>144&&data[i+1]>86&&data[i]-data[i+2]>64)amber++;
    }
    return {white,amber,total:data.length/4};
  },pixels.toString("base64"));
  assert.ok(visible.white>visible.total*.06&&visible.amber>0,label+" "+JSON.stringify(visible));
}
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
try{
  for(const [width,height,flat] of [[390,844],[1280,900],[768,1024],[320,660,true]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:"reduce"});
    p.setDefaultTimeout(9500);
    // The moving wheels can use the embedded mark on a patchy connection.
    await p.route("**/brand/squawk-mark.svg*", route=>route.abort());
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
    await p.goto(base+"/flight");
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
    async function preview(name,...coords){
      const saved=await p.inputValue("#ck-part");
      await cv.hover({position:await point(...coords)});
      await p.waitForTimeout(130);
      assert.equal(await cv.getAttribute("data-hover-part"),name);
      assert.equal(await p.inputValue("#ck-part"),saved);
      await p.mouse.move(2,2);
      assert.equal(await cv.getAttribute("data-hover-part"),null);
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
    await tap(await point(350,489,690,219,590,489));
    assert.equal(await p.inputValue("#ck-part"),"pitot");
    assert.equal(await text(),"On · powered");
    await choose(0);assert.equal(await text(),"Off");
    await part("flaps");
    if(width>=1000){
      await preview("mixture",901,471,545,266,965,518);
      await preview("throttle",901,471,545,266,831,518);
    }
    await tap(await point(901,471,545,266,1116,535));
    if(!isFlat){
      // Observe the actual airframe in the rendered scene. The sliders used
      // to update both the text and the hinges without moving the airplane.
      await p.evaluate(async()=>{
        const {Scene}=await import("/vendor/three/build/three.course.min.js?v="+document.querySelector('meta[name="build"]').content);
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
    const panel=v=>click('.ck-panels [data-panel="'+v+'"]');
    const displays=()=>p.getAttribute(".ck-view","data-displays");
    await mode("setup");
    await range("baro",3002);
    await panel("g");
    assert.match(await p.innerText(".ck-guide"),/2 \/ 4.*heading bug/is);
    assert.equal(await displays(),"both");
    await tap(await point(351,214,696,440,411,301));
    assert.equal(await p.inputValue("#ck-part"),"obs");
    await tap(await point(351,214,696,440,302,310));
    assert.equal(await p.inputValue("#ck-part"),"dg");
    await range("dg",280);
    for(let i=0;i<4;i++)await click('[data-step="25"]');
    await tap(await point(515,127,350,198,648,135));
    assert.match(await p.innerText(".ck-guide"),/Complete/i);
    assert.match(await p.innerText(".ck-hud"),/118.100/);
    await panel("r");assert.match(await p.innerText(".ck-hud"),/118.100/);
    await panel("g");await fit();
    await mode("mags");await range("throttle",1800);await choose("R");
    await panel("r");assert.match(await text(),/1720 RPM/);
    await panel("g");assert.match(await p.innerText(".ck-guide"),/3 \/ 5/);
    for(const k of ["BOTH","L","BOTH"])await choose(k);
    assert.match(await p.innerText(".ck-guide"),/complete[\s\S]*80 RPM.*100 RPM.*20 RPM/i);
    await mode("explore");
    if(width>=1000){
      await bay("flight");
      await preview("ai",351,214,696,440,264,151);
      await preview("asi",351,214,696,440,110,180);
      await preview("com",351,214,696,440,647,131);
    }
    await bay("map");await range("mapRange",8);assert.equal(await text(),"8 NM");
    await bay("switches");await tap(await point(365,486,734,275,682,490));
    assert.equal(await p.inputValue("#ck-part"),"pitot");
    assert.equal(await text(),"On · powered");
    await tap(await point(365,486,734,275,360,490));
    assert.equal(await p.inputValue("#ck-part"),"bus2");assert.equal(await displays(),"pfd");
    await bay("engine");await tap(await point(151,217,316,400,138,177));
    assert.equal(await p.inputValue("#ck-part"),"oil");
    await bay("map");assert.ok(await p.isDisabled("[data-range=mapRange]"));
    await part("master");await choose(0);assert.equal(await displays(),"pfd");
    await part("pitot");assert.equal(await text(),"On · no power");
    await part("standbyOn");await choose(0);assert.equal(await displays(),"off");
    await part("com");assert.ok(await p.isDisabled("[data-swap]"));
    await click("#ck-reset");assert.equal(await displays(),"both");
    await part("throttle");await range("throttle",1600);
    await panel("r");assert.match(await text(),/1600 RPM/);
    await panel("g");assert.match(await text(),/1600 RPM/);
    await part("yoke");await range("roll",65);
    await panel("r");assert.match(await text(),/Roll 65/);
    // Turning the wheel from the center of the hub should work on either
    // panel. The round-gauge camera used to crop everything below the grips.
    for(const which of ["r","g"]){
      await panel(which);await part("yoke");await range("roll",0);await range("pitch",0);
      await cv.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      await p.waitForTimeout(160);
      const {x,y,width:w,height:h}=await cv.boundingBox();
      const scale=Math.min(w/624,h/462)*(isFlat?1:1.22);
      const hub=y+h/2+34*scale;
      await checkYokeMark(p,cv,scale,which+" at "+width);
      await p.mouse.move(x+w/2,hub);await p.mouse.down();
      await p.mouse.move(x+w/2+40,hub);await p.mouse.up();
      assert.match(await text(),/Roll 40\b/);
    }
    await fit();
    await p.reload();await cv.waitFor();assert.equal(await displays(),"both");
    await click('.ck-footer a[href="/procedures/runup"]');
    await p.waitForSelector(".cl-book[data-panel=g]");
    await click('.cl-related a[href="/procedures/runup/drill"]');
    await p.waitForSelector(".sf-deck [data-displays=both]");
    await click(".sf-deck [data-v=r]");
    await p.goto(base+"/flight/cockpit");await cv.waitFor();
    assert.equal(await displays(),"round");
    await click(".ck-head a");await p.waitForSelector("a.ck-entry");
    assert.equal(await cv.count(),0);
    assert.deepEqual(errors,[]);
    console.log(width,isFlat?"2D":"3D","selection, both drills, electrical state, reset and navigation passed");
    await p.close();
  }
}finally{await browser.close()}
