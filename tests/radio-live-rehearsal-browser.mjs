// Feed the trainer’s own spoken example to MediaRecorder using a local
// audio graph. The real microphone and the simulated frequency stay off.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[],posts=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(r.method()==="POST")posts.push(r.url());});
  page.setDefaultTimeout(40000);
  await page.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({tail:"N172SP",type:"Skyhawk",overlap:"off"}));
    const play=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(document.querySelector("[data-sample][aria-pressed=true]")&&!this.loop&&this.buffer?.duration>2)
        window.example=this.buffer;
      return play.apply(this,args);
    };
    window.uses=0;
    const getUserMedia=async()=>{
      window.uses++;
      if(window.deny)throw new DOMException("Permission denied","NotAllowedError");
      const ctx=window.ctx??=new AudioContext();
      await ctx.resume();
      window.line=ctx.createMediaStreamDestination();
      return line.stream;
    };
    // WebKit can supply a fresh, read-only MediaDevices wrapper.
    Object.defineProperty(navigator,"mediaDevices",{value:{getUserMedia},configurable:true});
    window.virtualMic=getUserMedia;
    const record=MediaRecorder.prototype.start;
    MediaRecorder.prototype.start=function(...args){
      const result=record.apply(this,args);
      const clip=ctx.createBufferSource();
      clip.buffer=example;clip.connect(line);
      window.recorded=new Promise(resolve=>clip.onended=()=>setTimeout(resolve,350));
      clip.start(ctx.currentTime+.26);
      return result;
    };
  });
  await page.route("**/radio-live/main.js*",async route=>{
    const r=await route.fetch();
    await route.fulfill({response:r,body:(await r.text()).replace("w=flight.world;","$&window.sim={w,rx,flight};")});
  });
  const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/");
  await page.goto(home+"?field=KSQX&flight=taxi-in&wind=140&seed=3");
  await page.waitForFunction(()=>window.sim);
  const snapshot=()=>page.evaluate(()=>{
    const {w,rx,flight}=sim;
    return [w.calls,w.retries,w.now,w.own.phase,w.own.p,w.air.keyed,w.air.received.length,w.air.queue.length,
      w.air.short,w.repair,w.pending,w.need,flight.visits.length,rx.state,rx.paused,rx.muted];
  });
  await page.click("#sound");
  await page.click("#help");
  const before=await snapshot();
  const model=await page.evaluate(()=>sim.flight.help().example);
  assert.match(model,/one four right at Hotel/);
  await page.click("#trial summary");
  await page.click("#trial-type");
  for(const [text,expected] of [[model.replace("one four right","one four left"),"retry"],[model,"good"]]){
    await page.fill("#trial-entry textarea",text);
    await page.click("#trial-entry button");
    assert.equal(await page.getAttribute("#trial-result","data-kind"),expected);
    assert.deepEqual(await snapshot(),before);
  }
  assert.equal(await page.evaluate(()=>window.uses),0);
  await page.click("#trial-type");
  await page.click(".sample-label [data-sample]");
  await page.waitForFunction(()=>window.example);
  if(await page.getAttribute(".sample-label [data-sample]","aria-pressed")==="true")await page.click(".sample-label [data-sample]");
  await page.waitForFunction(()=>sim.rx.voice||sim.rx.input.phase==="needed");
  if(!await page.evaluate(()=>sim.rx.voice))await page.click("#trial-mic");
  await page.waitForFunction(()=>sim.rx.voice,null,{timeout:120000});
  const mic=page.locator("#trial-mic");
  await mic.scrollIntoViewIfNeeded();
  const rect=await mic.boundingBox();
  await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
  assert.ok(await page.evaluate(()=>navigator.mediaDevices.getUserMedia===window.virtualMic));
  await page.mouse.down();
  await page.waitForFunction(()=>!!window.recorded);
  await page.evaluate(()=>recorded);
  await page.mouse.up();
  await page.waitForSelector("#trial-result:visible");
  const result=await page.innerText("#trial-result");
  console.log(result);
  assert.match(result,/Mic heard/);
  assert.equal(await page.getAttribute("#trial-result","data-kind"),"good");
  assert.deepEqual(await snapshot(),before);
  assert.equal(await page.evaluate(()=>sim.rx.input.isListening()),false);
  // Closing the sheet in mid-sentence must cancel and release every track.
  await mic.focus();await page.keyboard.down("Space");
  await page.waitForSelector("#trial-mic[data-keyed]");
  await page.keyboard.press("Escape");
  await page.keyboard.up("Space");
  await page.waitForSelector("#sheet",{state:"hidden"});
  assert.deepEqual(await page.evaluate(()=>[sim.rx.input.isListening(),line.stream.getTracks().every(t=>t.readyState==="ended")]),[false,true]);
  assert.deepEqual(await snapshot(),before);
  // A permission decision inside Help must also update the live
  // transmitter, without losing a draft or showing a stuck load button.
  await page.click("#start");
  await page.click("#help");
  await page.click("#trial summary");
  await page.evaluate(()=>{window.deny=true;});
  await mic.focus();
  await page.keyboard.down("Space");
  await page.waitForFunction(()=>sim.rx.input.denied);
  await page.keyboard.up("Space");
  assert.ok(await page.isVisible("#trial-entry textarea"));
  await page.click("#close");
  await page.waitForSelector("#words:visible");
  assert.ok(!await page.isVisible("#ptt"));
  assert.equal(await page.inputValue("#words"),"");
  assert.equal(await page.evaluate(()=>sim.w.calls),0);
  assert.deepEqual(errors,[]);
  assert.deepEqual(posts,[]);
  console.log("Off-air typed and spoken checks, quiet COM, unchanged flight data, abort and no uploads passed.");
}finally{await browser.close()}
