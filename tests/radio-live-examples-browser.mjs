// The example is local coaching. Playing it can never key COM, grade a
// readback or advance a flight, including when the receiver is muted.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/");
const errors=[],loads=new Set();
try{
  const page=await browser.newPage({viewport:process.env.WEBKIT?{width:390,height:844}:{width:1366,height:840}});
  page.setDefaultTimeout(20000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{
    if(r.status()>=400)errors.push(r.status()+" "+r.url());
    if(r.ok()&&r.url().includes("/radio/audio/"))loads.add(r.url());
  });
  await page.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({type:"Skyhawk",tail:"N816CM",overlap:"off"}));
    window.voices=[];
    // Observe speech before the output gain. Nothing needs to be audible.
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest,...args){
      if(dest===this.context.destination&&this.context instanceof AudioContext){
        const silent=this.context.createGain();silent.gain.value=0;
        connect.call(silent,dest);connect.call(this,silent,...args);return dest;
      }
      return connect.call(this,dest,...args);
    };
    const play=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!this.loop&&this.buffer?.duration>.6&&this.context instanceof AudioContext){
        const buffer=this.buffer,pcm=buffer.getChannelData(0);
        let peak=0;
        for(let i=0;i<pcm.length;i+=111)peak=Math.max(peak,Math.abs(pcm[i]));
        if(peak>.05)window.voices.push(buffer.duration);
      }
      return play.apply(this,args);
    };
  });
  await page.route("**/radio-live/main.js*",async route=>{
    const r=await route.fetch();
    await route.fulfill({response:r,body:(await r.text()).replace("w=flight.world;","$&window.sim={w,rx,flight};")});
  });
  const state=()=>page.evaluate(()=>[sim.w.calls,sim.w.now,sim.w.air.received.length,sim.w.air.keyed,sim.rx.paused,sim.rx.muted]);
  const ready=[0,0,0,false,true,true];
  async function failPlayback(row,path){
    // Drop this clip including internal retries. No partial audio should
    // escape, and a failed attempt must restore mute without resuming COM.
    const before=await state(),starts=await page.evaluate(()=>voices.length);
    const offline=route=>route.abort();
    await page.route(path,offline);
    await row.locator(".playback:visible").click();
    await row.locator(".audio-error").waitFor();
    await page.unroute(path,offline);
    assert.ok(await row.locator(".audio-error").evaluate(e=>{
      const r=e.getBoundingClientRect();
      const visible=document.getElementById("sheet-body").getBoundingClientRect();
      return r.bottom<=visible.bottom+1&&r.top>=visible.top-1;
    }),"Playback warning out of view");
    assert.equal(await page.evaluate(()=>voices.length),starts);
    assert.deepEqual(await state(),before);
  }
  async function fits(button){
    const bounds=await button.boundingBox();
    assert.ok(bounds&&bounds.width>=44&&bounds.height>=44,"Small playback target: "+JSON.stringify(bounds));
    assert.ok(bounds.x>=0&&bounds.x+bounds.width<=page.viewportSize().width);
    assert.ok(await page.locator("#sheet-body").evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  }
  async function firstReply(request){
    await page.click("#start");
    if(await page.isVisible("#keyboard"))await page.click("#keyboard");
    await page.fill("#words",request);
    await page.click("#send");
    await page.waitForSelector('#sheet[open][data-panel="help"] [data-replay]');
    await fits(page.locator('#sheet[open] [data-replay]').first());
    const paused=await state();
    assert.equal(paused[0],1);
    assert.deepEqual(paused.slice(3),[false,true,true]);
    // The two speakers are adjacent in Help. Check the actual network
    // requests against the received instruction and the model answer.
    const [atc,pilot]=await page.evaluate(async()=>{
      const {takeFor}=await import("./channel.js");
      const {audioFile}=await import("../radio/js/voice-pack.js");
      const {exampleParts}=await import("./example.js");
      const q=sim.w.air.received.findLast(q=>q.own);
      const url=id=>new URL("../radio/audio/"+audioFile(id),location.href).href;
      return [url(takeFor(sim.w.field,q.key,q)),url(exampleParts(sim.flight.help().example).at(-1))];
    });
    await failPlayback(page.locator("#sheet-body .call"),atc);
    for(const [button,expected,other] of [["[data-replay]",atc,pilot],[".sample-label [data-sample]",pilot,atc]]){
      const starts=await page.evaluate(()=>voices.length);
      loads.clear();
      await page.click("#sheet-body "+button);
      await page.waitForFunction(()=>sim.rx.muted);
      assert.ok(loads.has(expected)&&!loads.has(other),"Wrong clip for "+button);
      assert.ok(await page.evaluate(()=>voices.length)>starts,"Silent playback for "+button);
      assert.equal(await page.locator("#sheet .audio-error").count(),0);
      assert.deepEqual(await state(),paused);
    }
  }
  async function practicePhrase(){
    const before=await state();
    await page.click("#split-call");
    await page.evaluate(()=>{
      const play=sim.rx.playExample.bind(sim.rx);
      sim.rx.playExample=(text,clips)=>{
        window.played={text,clips};
        return play(text,clips);
      };
    });
    const rows=page.locator("#call-parts > div");
    const count=await rows.count();
    assert.ok(count>1);
    for(let i=0;i<count;i++){
      const row=rows.nth(i),b=row.locator("[data-sample]");
      const words=await row.locator("dd").innerText();
      const expected=await page.evaluate(async words=>{
        const {exampleParts}=await import("./example.js");
        return {text:words,clips:exampleParts(words)};
      },words);
      assert.ok(expected.clips.length);
      assert.ok((await b.getAttribute("aria-label")).includes(words));
      const bounds=await b.boundingBox();
      assert.ok(bounds.width>=44&&bounds.height>=44);
      const starts=await page.evaluate(()=>voices.length);
      await b.click();
      assert.deepEqual(await page.evaluate(()=>window.played),expected);
      await page.waitForFunction(()=>sim.rx.muted);
      assert.equal(await page.locator(".audio-error").count(),0);
      assert.ok(await page.evaluate(()=>voices.length)>starts,"Silent phrase "+words);
      assert.deepEqual(await state(),before);
    }
    await rows.nth(1).locator("[data-sample]").click();
    await page.click("#split-call");
    assert.equal(await page.locator('#call-parts [aria-pressed=true]').count(),0);
    assert.deepEqual(await state(),before);
  }
  async function compareRunways(){
    const pair=page.locator(".parallel-help");
    const [active,other,reverse]=await page.evaluate(()=>{
      const {field:f,airport}=sim.w;
      const ends=airport.runways.find(r=>r.ends.includes(f.rw)).ends;
      return [f.rw,f.parallel?.rw,ends.find(end=>end!==f.rw)];
    });
    if(!other){assert.equal(await pair.count(),0);return;}
    await pair.locator("summary").click();
    assert.ok((await pair.locator("summary").innerText()).includes(active));
    assert.ok((await pair.locator("p").first().innerText()).includes(reverse));
    const buttons=pair.locator(".threshold");
    assert.deepEqual(await buttons.evaluateAll(a=>a.map(s=>s.dataset.end)),[active,other].sort());
    const before=await state();
    for(const r of [active,other]){
      const button=pair.locator(`[data-end="${r}"] .playback`);
      await fits(button);
      const n=await page.evaluate(()=>voices.length);
      await button.click();
      await page.waitForFunction(()=>sim.rx.muted);
      assert.equal(await pair.locator(".audio-error").count(),0);
      assert.equal(await page.evaluate(()=>voices.length),n+1);
      assert.equal(await page.evaluate(()=>sim.w.field.rw),active);
      assert.deepEqual(await state(),before);
    }
    await pair.locator("summary").click();
  }
  async function preview(field,mission,wind,seed,full){
    await page.goto(home+"?field="+field+"&flight="+mission+"&wind="+wind+"&seed="+seed);
    await page.waitForFunction(()=>window.sim);
    await page.click("#sound");
    await page.click(mission==="free"?"#preview-call":"#help");
    const panel=page.locator("#sheet-body");
    const button=panel.locator(".sample-label [data-sample]");
    await fits(button);
    const model=await panel.locator(".example p").innerText();
    assert.match(model,/Eight One Six Charlie Mike/);
    if(full){
      assert.ok(!await page.isChecked("#pause-coach"));
      await page.check("#pause-coach");
      await failPlayback(panel.locator(".example"),"**/radio/audio/takes/*");
      assert.equal(await panel.locator(".example p").innerText(),model);
      assert.deepEqual(await state(),ready);
    }
    await button.click();
    if(!full){
      await page.waitForFunction(()=>window.voices.length||document.querySelector(".audio-error"));
      if(await button.getAttribute("aria-pressed")==="true")await button.click();
    }
    await page.waitForFunction(()=>sim.rx.muted);
    assert.equal(await panel.locator(".audio-error").count(),0,"Failed playback or stale warning for "+model);
    assert.deepEqual(await state(),ready);
    assert.ok(await page.evaluate(()=>voices[0]>2.5));
    if(full)await practicePhrase();
    await compareRunways();
    await button.click();
    await page.click("#close");
    assert.deepEqual(await state(),ready);
    if(full)await firstReply(model.replace(/[“”]/g,""));
  }
  await preview("KSQM","free",310,52,true);
  await preview("KSQX","taxi-in",140,3,false);
  await preview("KSQT","midfield",120,5,false);
  await page.setViewportSize({width:320,height:568});
  await page.goto(home+"?field=KSQX&flight=free&seed=249");
  await page.click("#sound");
  await page.click("#preview-call");
  await page.click("#split-call");
  await failPlayback(page.locator("#call-parts > div").first(),"**/radio/audio/takes/*");
  await page.click("#split-call");
  await compareRunways();
  await page.click("#student-id summary");
  const alternate=page.locator("#student-id .short-example");
  await fits(alternate.locator("[data-sample]"));
  const size=await alternate.locator("p").boundingBox();
  await failPlayback(alternate,"**/radio/audio/takes/*");
  assert.ok((await alternate.locator("p").boundingBox()).width>=size.width-1);
  assert.deepEqual(errors,[]);
  console.log("First-call coaching, recording retry, ATC and pilot playback, cancellation, mute and clock checks passed.");
}finally{await browser.close()}
