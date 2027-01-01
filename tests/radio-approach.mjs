import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
try {
  const p=await b.newPage({viewport:{width:1440,height:850}});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.setDefaultTimeout(30000);
  // Exercise the mocked device voice without waiting for real recordings.
  await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N576Y",runways:{field:21,tower:11}}));
    const busy=location.search.includes("sqf-busy-saturday");
    speechSynthesis.speak=u=>{u.onstart?.();if(!busy || !u.text.trim())setTimeout(()=>u.onend?.(),100)};
  });
  const flight=async id=>{
    await p.goto("http://127.0.0.1:8765/radio/?flight="+id);
    await p.waitForSelector("#fs-canvas canvas");
    const play = p.locator("#fs-listen-next").filter({hasText:"Play call"});
    if (await play.isVisible()) await play.click();
  };
  const send=async text=>{
    await p.fill("#fs-type-in",text);
    await p.click("#fs-type-form button");
  };
  const telemetry=()=>p.locator("#fs-gps-telem").textContent();
  await flight("radio-continue");
  assert.match(await telemetry(),/2.0 NM · FINAL.*650 FT/);
  await p.click("[data-inmode=type]");
  await p.waitForSelector("#fs-type-in");
  assert.equal(await p.locator("#fs-listen-next").count(),0);
  async function centered(text) {
    const label=p.locator(".fs-action-bar button").filter({hasText:text});
    const offset=await label.evaluate(el=>{
      const range=document.createRange();
      range.selectNodeContents(el);
      const ink=range.getBoundingClientRect(),box=el.getBoundingClientRect();
      return Math.abs(ink.top+ink.bottom-box.top-box.bottom)/2;
    });
    assert.ok(offset<=2,text+" vertical offset "+offset);
  }
  await send("cleared to land Runway 22 right Skyhawk 576 Yankee");
  await p.waitForFunction(()=>window.__rd.state.attempts.at(-1)?.passed===false);
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"final_2mi");
  // Tower issues the clearance at one mile. The next readback must wait for both
  // the descent and the end of the transmission, even when the pilot skips.
  await p.evaluate(()=>{speechSynthesis.speak=u=>{
    u.onstart?.();
    if(/cleared to land/i.test(u.text))window.tower=u;
    else setTimeout(()=>u.onend?.(),30);
  }});
  await send("continuing Runway 22 right Skyhawk 576 Yankee");
  await p.waitForFunction(()=>window.__rd.scene.getState().animProgress>.18);
  const during=await p.evaluate(()=>{
    const {scene,state}=window.__rd;
    return [state.lastAtc.text,scene.getState().y,!!scene.getSpeakerFocus()];
  });
  assert.match(during[0],/continue/i);
  assert.ok(during[1]>350/22 && during[1]<650/22);
  assert.equal(during[2],false);
  assert.equal(await p.locator("#fs-ptt-btn,#fs-type-in").count(),0);
  await p.click(".fs-action-bar #fs-skip-anim");
  await p.waitForFunction(()=>window.tower);
  assert.equal(await p.evaluate(()=>window.__rd.state.nodeId),"final_28r");
  assert.equal(await p.evaluate(()=>window.__rd.scene.getState().moving),false);
  assert.equal(await p.locator("#fs-ptt-btn,#fs-type-in,#fs-skip-anim").count(),0);
  await centered("Skip audio");
  await p.evaluate(()=>window.tower.onend());
  await p.waitForFunction(()=>window.__rd.step.id==="continue-2");
  assert.equal(await p.inputValue("#fs-type-in"),"");
  assert.match(await telemetry(),/1.0 NM · FINAL.*350 FT/);
  assert.match(await p.evaluate(()=>window.__rd.state.lastAtc.text),/cleared to land/i);
  assert.equal(await p.evaluate(()=>!!window.__rd.scene.getSpeakerFocus()),false);
  for(const [width,height] of [[1024,768],[390,844]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(400);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.ok((await p.locator("#fs-canvas canvas").boundingBox()).width>300);
  }
  // Test the rendered heading, bank and camera as well as the planned track.
  async function flyBase(start,path,side=1){
    const result=await p.evaluate(async ({start,path,side})=>{
      const {scene}=window.__rd;
      const {PerspectiveCamera,Vector3}=await import("three");
      const original=PerspectiveCamera.prototype.lookAt;
      const vector=new Vector3();
      let yaw,prevHdg,prevYaw,minBank=0,left=0,panLeft=0,right=0;
      PerspectiveCamera.prototype.lookAt=function(...args){
        original.apply(this,args);
        this.getWorldDirection(vector);
        yaw=Math.atan2(vector.x,-vector.z)*180/Math.PI;
      };
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      try {
        scene.placeAtNode(start);
        while(yaw==null)await frame();
        scene.animateToNodes(path,{});
        do {
          await frame();
          const {hdg,bank}=scene.getState();
          const turn=(hdg-(prevHdg??hdg)+540)%360-180;
          const pan=(yaw-(prevYaw??yaw)+540)%360-180;
          minBank=Math.min(minBank,bank*side);
          left+=Math.max(0,-turn*side);
          right+=Math.max(0,turn*side);
          panLeft+=Math.max(0,-pan*side);
          prevYaw=yaw;
          prevHdg=hdg;
        }while(scene.getState().moving);
        return {left,right,minBank,panLeft};
      }finally{PerspectiveCamera.prototype.lookAt=original}
    },{start,path,side});
    assert.ok(result.left<.2 && Math.abs(result.right-180)<1 && result.minBank>-.2 && result.panLeft<.2,JSON.stringify(result));
  }
  await flyBase("extend_28r",["wide_base","final_2mi"]);
  await flight("sqf-pattern-first");
  await flyBase("dw_30_ext",["base_30","final_30"],-1);
  await flight("sqf-inbound");
  await flyBase("dw_30_ext",["base_30","final_30"]);
  await flight("sqf-busy-saturday");
  await p.click("#fs-listen-replay");
  await p.waitForFunction(()=>window.__rd.scene.getSpeakerFocus()?.type==="traffic");
  assert.match(await p.evaluate(()=>window.__rd.scene.getSpeakerFocus().label),/Bonanza 44B/);
  assert.deepEqual(errors,[]);
  console.log("Continue, readback, descent, clearance, responsive view and speaker focus passed.");
} finally {await b.close()}
