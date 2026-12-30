// Allow one real recorded transmission to finish. Then mute and advance
// only the world clock, driving normal controls and real interpretation.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {replayTranscripts} from "./fixtures/radio-transcripts.mjs";

const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--enable-unsafe-swiftshader"]});
const home=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";

try{
  const p=await b.newPage({viewport:{width:1360,height:850}});
  await replayTranscripts(p);
  const errors=[],bad=[];
  p.setDefaultTimeout(16500);
  p.on("pageerror",err=>errors.push(err.message));
  p.on("response",r=>{if(r.status()>=400&&/\/radio\//.test(r.url()))bad.push(r.status()+" "+r.url())});
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N198TX",type:"Skyhawk",light:true,mode:"practice",overlap:location.search.includes("step-on")?"next":"off"}));
    window.buffers=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.duration>.65){
        const channel=this.buffer.getChannelData(0);
        buffers.push({time:this.buffer.duration,peak:channel.reduce((peak,x)=>Math.max(peak,Math.abs(x)),0)});
      }
      return start.apply(this,args);
    };
  });
  const $=s=>p.locator(s);
  const fits=()=>p.evaluate(()=>{
    const bad=[];
    if(document.documentElement.scrollWidth>innerWidth+1)bad.push("page");
    for(const el of document.querySelectorAll(".fq-room button,.fq-room h1,.fq-room h2,.fq-brief,.fq-map-top,.fq-readings,.fq-grid")){
      const r=el.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      if(r.left<-.5||r.right>innerWidth+.5||el.scrollWidth>el.clientWidth+2)bad.push(el.id||el.className||el.tagName);
    }
    return bad;
  });
  const snap=async tag=>{
    if(process.env.FQ_SCREEN)await p.screenshot({path:process.env.FQ_SCREEN+tag+".png",fullPage:true});
    assert.deepEqual(await fits(),[],tag);
  };
  const go=async query=>{
    await p.goto(home+"?training=frequency&"+query);
    await p.waitForSelector("#fq-launch");
    await p.click("#fq-launch");
    await p.click("#fq-sound");
  };
  const reach=async (need,phase)=>p.evaluate(async ([need,phase])=>{
    const w=__rd.frequency;
    for(let i=0;i<500;i++){
      if(w.done)break;
      if(!w.air.busy&&!w.pending&&w.need===need&&(!phase||w.own.phase===phase))return w.now;
      w.tick(w.air.active?1.8:.75);
      await new Promise(r=>requestAnimationFrame(r));
    }
    throw Error("Waiting for "+need+" / "+phase+" at "+[w.now,w.need,w.own.phase,w.repair,w.pending?.key].join(", "));
  },[need,phase]);
  const send=async (text,expected)=>{
    const result=await p.evaluate(text=>{
      const w=__rd.frequency;
      const input=document.querySelector("#fq-text");
      input.value=text;
      input.dispatchEvent(new Event("input"));
      const send=document.querySelector("#fq-send");
      if(send.disabled)throw Error("Radio busy "+w.need+" / "+text);
      send.click();
      const tx=w.air.received.at(-1);
      return tx.act||tx.hint;
    },text);
    if(expected)assert.equal(result,expected,text+" / "+result);
  };
  const press=async (text,meta={confidence:.99})=>{
    await p.evaluate(({text,meta})=>{window.heard=text;window.localResult=meta;},{text,meta});
    const mic=p.locator("#fq-ptt[aria-disabled=false]");
    await mic.waitFor();await mic.scrollIntoViewIfNeeded();
    const r=await mic.boundingBox();
    await p.mouse.move(r.x+10,r.y+12);
    await p.mouse.down();await p.mouse.up();
  };
  await p.goto(home);
  await p.click("#frequency-open");
  await p.waitForSelector("#fq-launch");
  for(const width of [1360,850,390,320]){
    await p.setViewportSize({width,height:width<700?812:850});
    await snap("setup-"+width);
  }
  await p.setViewportSize({width:1360,height:850});
  await p.goto(home+"?training=frequency&field=KSQM&start=arrival&seed=101");
  await p.click("#fq-launch");
  await p.waitForFunction(()=>__rd.frequency.air.active&&buffers.some(b=>b.time>1.5&&b.peak>.03));
  assert.match(await $("#fq-speaker").innerText(),/Cirrus/);
  await snap("speaking");
  await p.click("#fq-pause");
  const before=await p.evaluate(()=>__rd.frequency.now);
  await p.waitForTimeout(350);
  assert.equal(await p.evaluate(()=>__rd.frequency.now),before);
  await p.click("#fq-go");
  await p.waitForFunction(()=>!__rd.frequency.air.busy);
  await p.click("#fq-sound");
  await reach("report");
  const report="Liberty Tower Skyhawk 198TX midfield right downwind runway 32 full stop";
  await press(report,{confidence:.42});
  assert.equal(await $("#fq-text").inputValue(),report);
  assert.equal(await p.evaluate(()=>__rd.frequency.calls),0);
  await send(report,"report");
  await reach("traffic");
  await p.click("#fq-hint");
  assert.match(await $("#fq-dialog").innerText(),/traffic in sight/i);
  assert.match(await $("#fq-dialog").innerText(),/negative contact/i);
  await p.click("#fq-go");
  await press("Skyhawk 198TX negative contact");
  await reach("extend");
  await send("extending right downwind you'll call my base Skyhawk 8TX","extend");
  await reach("land");
  await send("turning right base runway 32 cleared to land Skyhawk 8TX","land");
  await reach("exit");await send("right at Foxtrot Ground one two one point seven Skyhawk 8TX","exit");
  await reach("tune");
  await p.click("#fq-switch");
  assert.equal(await $("#fq-freq").innerText(),"121.7");
  await send("Liberty Ground Skyhawk 198TX clear runway 32 at Foxtrot taxi to the FBO ramp","clear");
  await reach("park");
  await send("ramp via Bravo Skyhawk 198TX","park");
  await p.evaluate(()=>__rd.frequency.tick(18));
  await p.waitForSelector("#fq-same");
  await snap("review");
  assert.match(await $(".fq-results").innerText(),/negative contact/i);
  assert.equal(await $("#fq-transcript .rx:visible").count(),0);
  assert.equal(await $("#fq-transcript .tx [data-replay]").count(),0);
  const replay=p.locator("#fq-transcript .direct [data-replay]").first();
  await p.evaluate(()=>{buffers.length=0;});
  await replay.click();
  await p.waitForFunction(()=>buffers.some(b=>b.time>1.2&&b.peak>.02));
  assert.equal(await replay.getAttribute("aria-pressed"),"true");
  await replay.click();
  assert.equal(await replay.getAttribute("aria-pressed"),"false");
  await p.click("#fq-filter");
  assert.ok(await $("#fq-transcript .rx:visible").count()>1);
  await p.setViewportSize({width:360,height:750});await snap("review-mobile");
  await p.setViewportSize({width:1360,height:850});
  await p.click("#fq-same");
  assert.equal(await p.evaluate(()=>__rd.frequency.seed),101);
  await p.click("#fq-end");
  await p.click("#fq-finish");
  await p.click("#fq-change");
  await p.click("#fq-back");
  await p.waitForSelector("#frequency-open");
  assert.ok(!p.url().includes("training="));
  await go("field=KSQM&seed=100&start=hold");
  await reach("departure");
  await send("Liberty Tower Skyhawk 198TX holding short 32 at Mike ready northbound","depart");
  await reach("hold");
  await snap("hold");
  await send("holding short 32 Skyhawk 198TX","hold");
  await reach("lineup");
  await send("line up and wait runway 32 Skyhawk 8TX","lineup");
  await reach("listen","lined");
  await snap("lined");
  await reach("takeoff");
  await send("runway 32 right turnout cleared for takeoff Skyhawk 8TX","takeoff");
  await snap("roll");
  await go("field=KSQM&start=arrival&seed=101");
  await reach("report");
  await send("Liberty Tower Skyhawk 198TX midfield right downwind 32 request the option","report");
  await reach("traffic");await send("traffic in sight Skyhawk 198TX","visual");
  await reach("follow");await send("number two following Cirrus Skyhawk 8TX","follow");
  assert.equal(await p.evaluate(()=>__rd.frequency.continuing),true,"follow already included continue");
  await reach("land");await send("32 cleared for the option Skyhawk 8TX","land");
  await p.selectOption("#fq-maneuver","low");
  assert.equal(await p.evaluate(()=>__rd.frequency.finishPlan),"low");
  await snap("option");
  await p.setViewportSize({width:390,height:844});
  await go("field=KSQA&start=hold&seed=101");
  await reach("departure");
  await send("Butler County traffic Skyhawk 8TX Cirrus on final say your position Butler County","query");
  await p.waitForFunction(()=>__rd.frequency.air.received.some(q=>q.speaker.startsWith("Cirrus")));
  await snap("query");
  await reach("departure");
  await send("Butler County traffic Skyhawk 8TX holding short Runway 24 for traffic Butler County","yield");
  await p.click("#fq-log");
  assert.doesNotMatch(await $("#fq-dialog").innerText(),/Tower|clearance/);
  await p.click("#fq-go");
  for(const width of [390,320,844,1030]){
    await p.setViewportSize({width,height:width<700?740:820});
    await snap("live-"+width);
  }
  // Keep position, AGL and the current call leg legible on a phone,
  // through both the high crossing and the low 45-degree entry.
  await p.setViewportSize({width:360,height:760});
  await go("field=KSQT&start=inbound&seed=101");
  await reach("inbound");
  assert.match(await $("#fq-phase").innerText(),/NM southwest/i);
  await snap("inbound");
  await send("Twin Star traffic Skyhawk 8TX ten miles southwest at two thousand five hundred inbound to overfly midfield runway 30 full stop Twin Star","inbound");
  await reach("overhead");
  await p.waitForFunction(()=>document.querySelector("#fq-alt").textContent.includes("1,500"));
  await snap("overhead");
  await send("Twin Star traffic Skyhawk 8TX crossing midfield at fifteen hundred teardrop for right downwind runway 30 Twin Star","overhead");
  await reach("listen","teardrop");
  await p.evaluate(()=>__rd.frequency.tick(25));
  await p.waitForTimeout(260);
  await snap("teardrop");
  await reach("giveSpace");
  await snap("yield");
  await send("Twin Star traffic Skyhawk 8TX staying outside for traffic on the 45 runway 30 Twin Star","giveSpace");
  await reach("on45");
  await p.waitForFunction(()=>document.querySelector("#fq-alt").textContent.includes("1,000"));
  await snap("on45");
  await send("Twin Star traffic Skyhawk 8TX on the 45 for right downwind runway 30 Twin Star","on45");
  await reach("report");
  await snap("joined");
  // Force one overlap using the real audio path. The first attempt
  // should never reach either the recognizer or the instructor.
  await p.goto(home+"?training=frequency&field=KSQM&start=ramp&seed=303&step-on");
  await p.click("#fq-launch");
  const taxi="Liberty Ground Skyhawk 198TX at the ramp ready to taxi";
  await press(taxi);
  await p.waitForFunction(()=>__rd.state().colliding);
  assert.match(await $("#fq-speaker").innerText(),/two calls/i);
  await p.waitForFunction(()=>!__rd.state().colliding);
  assert.ok(await p.evaluate(()=>buffers.some(b=>b.time>.7&&b.peak>.02)));
  assert.deepEqual(await p.evaluate(()=>{
    const w=__rd.frequency;
    return [w.calls,w.retries,w.air.keyed,w.air.received.some(q=>q.key==="pilot"),w.notes.at(-1).title];
  }),[0,0,false,false,"Blocked call"]);
  await press(taxi);
  await p.waitForFunction(()=>__rd.frequency.calls===1);
  assert.equal(await p.evaluate(()=>__rd.frequency.air.received.find(q=>q.key==="pilot")?.act),"taxiRequest");
  assert.deepEqual(errors,[]);
  assert.deepEqual(bad,[]);
  console.log("Busy frequency launch, audio, push-to-talk review, pilot choices, runway states, handoff, CTAF, debrief and mobile layout passed.");
}finally{await b.close()}
