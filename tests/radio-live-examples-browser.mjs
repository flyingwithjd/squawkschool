// The example is local coaching. Playing it can never key COM, grade a
// readback or advance a flight, including when the receiver is muted.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/");
const errors=[];
try{
  const page=await browser.newPage({viewport:process.env.WEBKIT?{width:390,height:844}:{width:1366,height:840}});
  page.setDefaultTimeout(20000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  await page.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({type:"Skyhawk",tail:"N816CM",overlap:"off"}));
    window.examples=[];
    const play=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!this.loop&&this.buffer?.duration>.6&&document.querySelector("[data-sample][aria-pressed=true]")){
        const buffer=this.buffer,pcm=buffer.getChannelData(0);
        let peak=0;
        for(let i=0;i<pcm.length;i+=111)peak=Math.max(peak,Math.abs(pcm[i]));
        if(peak>.05)window.examples.push(buffer.duration);
      }
      return play.apply(this,args);
    };
  });
  await page.route("**/radio-live/main.js*",async route=>{
    const r=await route.fetch();
    await route.fulfill({response:r,body:(await r.text()).replace("w=flight.world;","$&window.sim={w,rx,flight};")});
  });
  async function preview(field,mission,wind,seed,full){
    await page.goto(home+"?field="+field+"&flight="+mission+"&wind="+wind+"&seed="+seed);
    await page.waitForFunction(()=>window.sim);
    await page.click("#sound");
    await page.click(mission==="free"?"#preview-call":"#help");
    const panel=page.locator("#sheet-body");
    const button=panel.locator(".example [data-sample]");
    const model=await panel.locator(".example p").innerText();
    assert.match(model,/Eight One Six Charlie Mike/);
    await button.click();
    await page.waitForFunction(()=>window.examples.length||document.querySelector(".audio-error"));
    assert.equal(await panel.locator(".audio-error").count(),0,"No pilot example for "+model);
    if(full)await page.waitForFunction(()=>document.querySelector("[data-sample]").getAttribute("aria-pressed")==="false");
    else await button.click();
    await page.waitForFunction(()=>sim.rx.muted);
    const state=await page.evaluate(()=>[sim.w.calls,sim.w.now,sim.w.air.received.length,sim.w.air.keyed,sim.rx.paused,sim.rx.muted]);
    assert.deepEqual(state,[0,0,0,false,true,true]);
    assert.ok(await page.evaluate(()=>examples[0]>2.5));
    await button.click();
    await page.click("#close");
    assert.ok(await page.evaluate(()=>sim.rx.muted&&sim.rx.paused&&!sim.w.air.keyed&&!sim.w.calls));
  }
  await preview("KSQM","free",310,52,true);
  await preview("KSQX","free",140,249,false);
  await preview("KSQT","midfield",120,5,false);
  assert.deepEqual(errors,[]);
  console.log("Spoken examples for a custom callsign, cancellation, mute restoration and paused clock passed.");
}finally{await browser.close()}
