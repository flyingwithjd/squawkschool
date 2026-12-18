// Real browser recorder, synthetic input. No hardware access or voice download.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
});
try {
  const page=await browser.newPage({viewport:{width:320,height:568}});
  page.setDefaultTimeout(7500);
  const errors=[];
  page.on("pageerror",e=>errors.push(e));
  await page.route("**/asr/p1/worker.mjs*",r=>r.fulfill({
    contentType:"text/javascript",
    body:'self.onmessage=({data})=>postMessage(data.init?{ready:true}:{id:data.id,text:"",confidence:0})'
  }));
  await page.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",light:true}));
    window.permission=Object.assign(new EventTarget(),{state:"prompt"});
    window.devices=navigator.mediaDevices;
    window.permissions=navigator.permissions;
    window.permissions.query=async()=>window.permission;
    window.inputs=[];
    window.starts=0;
    // Exercise the full idle period without making a test wait 30 seconds.
    const delay=window.setTimeout;
    window.setTimeout=(fn,ms,...args)=>delay(fn,window.fastIdle && ms===30000 ? 250 : ms,...args);
    const send=Worker.prototype.postMessage;
    Worker.prototype.postMessage=function(msg,...args){
      if(msg.pcm)window.captured=msg.pcm.slice();
      return send.call(this,msg,...args);
    };
    const start=MediaRecorder.prototype.start;
    MediaRecorder.prototype.start=function(...args){window.starts++;return start.apply(this,args)};
    window.devices.getUserMedia=async()=>{
      if(window.permission.state==="denied")throw new DOMException("Denied","NotAllowedError");
      const ctx=window.synth??=new AudioContext();
      await ctx.resume();
      const output=ctx.createMediaStreamDestination();
      const tone=ctx.createOscillator();
      window.gain=ctx.createGain();
      tone.connect(gain).connect(output);
      tone.start();
      const track=output.stream.getAudioTracks()[0];
      inputs.push(track);
      if(window.delay)await new Promise(resolve=>window.grant=resolve);
      return output.stream;
    };
  });
  await page.goto("http://127.0.0.1:8765/radio/?flight=sqf-pattern-first");
  await page.click("#fs-download");
  await page.waitForSelector("#fs-ptt-btn:enabled");
  const toggle=()=>page.click('[data-inmode="type"]');
  const standby=()=>page.waitForSelector("#fs-ptt-btn small:visible");
  const released=()=>page.waitForFunction(()=>inputs.every(t=>t.readyState==="ended"));
  await toggle();
  assert.equal(await page.evaluate(()=>inputs.length),0,"no implicit permission prompt");
  await page.evaluate(()=>permission.state="granted");
  await toggle();
  await standby();
  assert.equal(await page.evaluate(()=>starts),0,"standby never starts a recorder");
  await toggle();
  await released();
  await toggle();
  await standby();
  await page.evaluate(()=>{gain.gain.value=0});
  await page.waitForTimeout(250);
  const press=()=>page.evaluate(()=>{
    const btn=document.querySelector("#fs-ptt-btn");
    btn.dispatchEvent(new PointerEvent("pointerdown"));
    return [starts,inputs.length,btn.classList.contains("live")];
  });
  assert.deepEqual(await press(),[1,2,true],"warm TX starts in the press handler on the same stream");
  await page.waitForTimeout(320);
  await page.evaluate(()=>{
    // The last input samples arrive just as the key comes up.
    gain.gain.value=.5;
    document.querySelector("#fs-ptt-btn").dispatchEvent(new PointerEvent("pointerup"));
  });
  await page.waitForFunction(()=>window.captured);
  assert.ok(await page.evaluate(()=>captured.slice(0,1600).every(v=>Math.abs(v)<.001) &&
    captured.slice(-3200).some(v=>Math.abs(v)>.2)),"no standby sound, final packets preserved");
  await standby();
  await page.evaluate(()=>window.dispatchEvent(new Event("blur")));
  await released();
  await toggle();
  await page.evaluate(()=>window.fastIdle=true);
  await toggle();
  await standby();
  await released();
  assert.ok(await page.locator("#fs-ptt-btn small").isHidden());
  await toggle();
  await page.evaluate(()=>window.fastIdle=false);
  await toggle();
  await standby();
  await page.evaluate(()=>{permission.state="prompt";permission.dispatchEvent(new Event("change"))});
  await released();
  await toggle();
  await page.evaluate(()=>{permission.state="granted";window.delay=true});
  await toggle();
  await page.waitForFunction(()=>window.grant);
  const count=await page.evaluate(()=>inputs.length);
  assert.deepEqual(await press(),[1,count,false],"a press shares the pending device request");
  await page.dispatchEvent("#fs-ptt-btn","pointerup");
  await page.evaluate(()=>{window.delay=false;grant()});
  await released();
  assert.equal(await page.evaluate(()=>starts),1,"late permission cannot start recording");
  await toggle();
  await toggle();
  await standby();
  await press();
  await page.evaluate(()=>inputs.at(-1).dispatchEvent(new Event("ended")));
  await released();
  await page.waitForSelector("#fs-ptt-btn:enabled");
  assert.equal(await page.evaluate(()=>window.__rd.state.attempts.length),0);
  await toggle();
  await toggle();
  await standby();
  await page.evaluate(()=>window.dispatchEvent(new Event("pagehide")));
  await released();
  await page.evaluate(()=>permission.state="denied");
  await press();
  await page.waitForSelector("#fs-type-in");
  assert.deepEqual(errors,[]);
  console.log("PTT permission, standby, synchronous start, final samples, idle release, revocation, interruption and late release passed.");
}finally{await browser.close()}
