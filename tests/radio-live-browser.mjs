// Browser checks for the stand-alone Radio page. Works against a local
// server (RADIO_URL=.../radio/), with Playwright Core in NODE_PATH.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio","--enable-unsafe-swiftshader"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const errors=[];
try{
  const p=await b.newPage({viewport:{width:1250,height:840}});
  p.setDefaultTimeout(13000);
  p.on("pageerror",e=>errors.push(e.message));
  p.on("response",r=>{if(r.status()>=400)errors.push(r.url()+" "+r.status());});
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({tail:"N172SP",type:"Skyhawk",overlap:"off"}));
    window.played=[];
    const play=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const buf=this.buffer;
      if(buf?.duration>1&&!this.loop){
        const samples=buf.getChannelData(0);
        let peak=0;
        for(let i=0;i<samples.length;i+=127)peak=Math.max(peak,Math.abs(samples[i]));
        if(peak>.05)window.played.push({key:window.sim?.w.air.active?.key,duration:buf.duration});
      }
      return play.apply(this,args);
    };
  });
  // This hook is installed only into the isolated browser response.
  await p.route("**/radio-live/main.js*",async route=>{
    const r=await route.fetch();
    await route.fulfill({response:r,body:(await r.text()).replace("w=flight.world;","w=flight.world;window.sim={w,rx,flight,render,changed};")});
  });
  const start=async (field,mission,seed=100)=>{
    await p.goto(home+"?field="+field+"&flight="+mission+"&seed="+seed);
    await p.waitForFunction(()=>window.sim&&document.getElementById("goal").textContent);
  };
  for(const [field,mission,seed,weather,returnTo] of [
    ["KSQM","pattern",101,"atis","ground"],["KSQM","touch",100,"atis","tower"],
    ["KSQX","taxi",32,"atis","ground"],["KSQA","touch",100,"awos","ctaf"],["KSQT","inbound",4,"awos","ctaf"]]){
    await start(field,mission,seed);
    await p.click("#wx-tune");
    await p.waitForFunction(()=>played.some(a=>a.key==="weather."+sim.w.tuned&&a.duration>7)||sim.rx.lost);
    assert.equal(await p.evaluate(()=>sim.rx.lost),false,"Missing "+field+" "+weather+" voice");
    const q=await p.evaluate(()=>[sim.w.tuned,sim.w.air.active.key,sim.w.freq,
      document.getElementById("freq").textContent,sim.flight.returnStation,sim.flight.monitoring]);
    assert.deepEqual(q,[weather,"weather."+weather,q[2],(+q[2]).toFixed(3),returnTo,true]);
    assert.ok(await p.locator("#work").isHidden());
    assert.match(await p.innerText("#back-freq"),new RegExp(returnTo,"i"));
    await p.click("#back-freq");
    assert.equal(await p.evaluate(()=>sim.w.tuned),returnTo);
    await p.waitForFunction(()=>!document.getElementById("back-freq")&&!/observation|Zulu/.test(document.getElementById("calls").innerText));
    await p.click("#join-btn");
    await p.waitForFunction(()=>!sim.flight.monitoring);
    assert.equal(await p.evaluate(()=>sim.w.tuned),returnTo);
    assert.ok(await p.locator("#work").isVisible());
    console.log(field,weather,returnTo,"decoded, tuned back and joined");
  }
  await start("KSQM","touch");
  await p.click("#listen");
  await p.waitForFunction(()=>played.some(a=>a.key?.endsWith("fromTower.takeoff")));
  const t0=await p.evaluate(()=>sim.w.now);
  await p.click("#help");
  assert.equal(await p.innerText("#sheet-title"),"Listening to traffic");
  const frozen=await p.evaluate(()=>sim.w.now);
  await p.waitForTimeout(150);
  assert.equal(await p.evaluate(()=>sim.w.now),frozen);
  await p.click("#close");
  await p.click("#cc");
  await p.waitForFunction(()=>!document.querySelector("#calls p"));
  await p.click("#sound");
  await p.waitForFunction(()=>document.querySelector("#calls p"));
  await p.click("#join-btn");
  await p.waitForFunction(()=>!sim.flight.monitoring);
  assert.ok(await p.evaluate(t=>sim.w.now>=t&&sim.w.air.received.some(q=>q.key.endsWith("fromTower.takeoff")),t0));
  await p.click("#log");assert.ok(await p.locator("[data-replay]").count());
  await p.click("#close");
  await p.click("#view");await p.click('[data-view="field"]');
  await p.click("#view");await p.click('[data-view="follow"]');
  await p.click("#finish");await p.click("#resume");
  assert.ok(await p.locator("#sheet").isHidden());
  console.log("Monitor, audio, CC, join, pause, map and replay controls OK");

  // A student's notes never share a buffer with the transmitter.
  // Leave in the middle of an actual recorded Ground clearance.
  await start("KSQM","pattern");
  await p.click("#new");
  assert.equal(await p.locator("[data-field]").count(),4);
  await p.click('[data-field="KSQX"]');
  assert.equal(await p.getAttribute('[data-flight="taxi"]',"aria-pressed"),"true");
  await p.click("#new-go");
  await p.waitForFunction(()=>sim.w.field.id==="KSQX"&&sim.w.taxiOnly);
  await p.setViewportSize({width:390,height:844});
  await start("KSQX","taxi",32);
  await p.click("#start");
  assert.equal(await p.getAttribute("#cc","aria-pressed"),"false");
  assert.ok(await p.locator("#scratch").isVisible());
  if(await p.locator("#keyboard").isVisible())await p.click("#keyboard");
  await p.fill("#words",await p.evaluate(()=>sim.flight.help().example));
  await p.click("#send");
  await p.waitForFunction(()=>played.some(a=>a.key?.startsWith("ground.route")&&a.duration>2)||sim.rx.lost);
  assert.equal(await p.evaluate(()=>sim.rx.lost),false);
  await p.click('[data-quick="tower"]');
  assert.ok(await p.evaluate(()=>sim.w.tuned==="tower"&&sim.w.air.received.some(q=>q.cut&&q.key.startsWith("ground.route"))));
  await p.click("#scratch");
  await p.keyboard.type("32L A C L D");
  await p.keyboard.press("Enter");
  await p.keyboard.type("HS 5L");
  await p.keyboard.press("Escape");
  await p.click("#pad-toggle");
  assert.ok(await p.locator("#scratch").isHidden());
  await p.click("#pad-toggle");
  await p.click('[data-quick="ground"]');
  assert.equal(await p.inputValue("#scratch"),"32L A C L D\nHS 5L");
  assert.equal(await p.inputValue("#words"),"");
  assert.equal(await p.evaluate(()=>sim.w.calls),1);
  await p.click("#cc");
  await p.waitForFunction(()=>document.querySelector("#cc").getAttribute("aria-pressed")==="true");
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&!sim.w.own.track));
  await p.setViewportSize({width:1250,height:840});
  console.log("Airport selection, real taxi audio, live frequency change and mobile notes OK");

  // Jump the quiet intervals in the fixture. Use the real UI to transmit.
  for(const [field,goal] of [["KSQM","pattern"],["KSQM","touch"],["KSQX","taxi"],["KSQX","depart-ramp"],["KSQA","overfly"],["KSQT","midfield"]]){
    await start(field,goal);
    await p.click("#sound");
    await p.click("#start");
    if(await p.locator("#keyboard").isVisible())await p.click("#keyboard");
    if(goal==="taxi"){
      assert.equal(await p.inputValue("#scratch"),"");
      await p.fill("#scratch","32L · hold <5L> & copy");
    }
    const steps=await p.evaluate(async()=>{
      const {flight,w,rx,changed,render}=sim;
      const id=s=>document.getElementById(s),calls=[];
      function redraw(){changed();render();}
      while(!w.done&&w.now<1400){
        const route=w.surfaceRoute;
        if(w.taxiOnly&&route?.moving&&route.at===route.legs.length-1&&w.own.remaining<1){
          // Let the normal browser frame open the end-of-flight recap.
          await new Promise(resolve=>setTimeout(resolve,80));
          continue;
        }
        rx.advance(.25,"");
        if(w.air.busy||w.pending||w.done)continue;
        if(w.need==="tune"){redraw();id("tune").click();continue;}
        if(w.need==="listen"&&!w.question)continue;
        if(!w.field.tower&&w.need==="departure"&&(w.blocked||w.ahead))continue;
        const ex=flight.help().example;
        if(!ex)throw Error("No transmission for "+w.need);
        calls.push(ex);
        id("words").value=ex;
        id("words").dispatchEvent(new Event("input"));
        redraw();id("send").click();
        if(id("words").value)throw Error("Call failed to send");
        if(w.retries)throw Error("Could not use "+ex);
      }
      redraw();
      return {calls:calls.length,goal:flight.goalResult,notes:w.notes.slice(-2)};
    });
    assert.equal(steps.goal,"met",JSON.stringify(steps));
    assert.ok(steps.calls>2);
    if(goal==="taxi"){
      assert.equal(await p.innerText("#sheet-title"),"Goal reached");
      const strip=await p.innerText(".route-recap");
      assert.match(strip,/Cross 5L[\s\S]*Cross 5R[\s\S]*Cross 32R[\s\S]*Hold short 32L/);
      assert.ok((await p.innerText(".note-recap")).includes("32L · hold <5L> & copy"));
    }
    console.log(field,goal,steps.calls,"typed calls");
  }
  assert.deepEqual(errors,[]);
}finally{await b.close();}
