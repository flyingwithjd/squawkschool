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
  const start=async (field,mission,seed,wind)=>{
    await p.goto(home+"?field="+field+"&flight="+mission+"&seed="+seed+(wind?"&wind="+wind:""));
    await p.waitForFunction(()=>window.sim&&document.getElementById("goal").textContent);
  };
  // New flight preserves a selected observation until the airport changes.
  // Tower may switch parallels, but not the heading that faces the wind.
  const conditions=()=>p.evaluate(()=>{
    const {field,weather}=sim.w;
    return [field.rw,weather.windDir,weather.windSpeed,new URL(location.href).searchParams.get("wind")];
  });
  // Only an explicit restart should keep the original traffic and runway.
  // Closing the recap, like Fly again, keeps any wind chosen in the link.
  await start("KSQX","taxi-in",3,140);
  const link=p.url(),original=await conditions();
  await p.click("#sound");await p.click("#start");await p.click("#pause");await p.click("#restart");
  assert.equal(p.url(),link);
  assert.equal(await p.evaluate(()=>sim.w.seed),3);
  assert.deepEqual(await conditions(),original);
  const end=async()=>{await p.click("#start");await p.click("#finish");await p.click("#debrief");};
  await end();await p.click("#close");
  assert.equal(new URL(p.url()).searchParams.has("seed"),false);
  assert.deepEqual(await conditions(),[original[0]==="14R"?"14L":"14R",140,8,"140"]);
  await p.click("#new");await p.selectOption("#wind","");await p.click("#new-go");
  const [previous,windBefore]=await conditions();
  await end();await p.keyboard.press("Escape");
  await p.waitForFunction(()=>!document.getElementById("sheet").open);
  const [nextRunway,nextWind,,selection]=await conditions();
  assert.notEqual(nextRunway,previous);
  assert.notEqual(nextWind,windBefore);
  assert.equal(selection,null);
  await start("KSQM","pattern",101,320);
  await p.click("#new");
  assert.equal(await p.locator("[data-field]").count(),4);
  assert.equal(await p.inputValue("#wind"),"320");
  await p.click('[data-field="KSQX"]');
  assert.equal(await p.getAttribute('[data-flight="taxi"]',"aria-pressed"),"true");
  assert.equal(await p.inputValue("#wind"),"");
  assert.equal(await p.locator("#wind option").count(),13);
  await p.click("#new-go");
  await p.waitForFunction(()=>sim.w.field.id==="KSQX"&&sim.w.taxiOnly);
  await p.click("#new");
  await p.click('[data-start="arrival"]');
  await p.click('[data-flight="taxi-in"]');
  await p.selectOption("#wind","140");
  await p.click("#new-go");
  const [first]=await conditions();
  assert.match(first,/^14[LR]$/);
  assert.deepEqual(await conditions(),[first,140,8,"140"]);
  assert.ok(await p.evaluate(()=>sim.w.taxiPractice&&sim.w.own.phase==="clear"&&sim.w.tuned==="ground"));
  assert.equal(await p.innerText("#goal"),"Taxi from "+(first==="14R"?"Hotel":"Echo")+" to the north ramp.");
  await p.click("#new");
  assert.equal(await p.getAttribute('[data-start="arrival"]',"aria-pressed"),"true");
  assert.equal(await p.getAttribute('[data-flight="taxi-in"]',"aria-pressed"),"true");
  assert.equal(await p.inputValue("#wind"),"140");
  await p.click("#new-go");
  assert.deepEqual(await conditions(),[first==="14L"?"14R":"14L",140,8,"140"]);
  for(let i=0;i<2;i++){
    const [rw,wind]=await conditions();
    await p.click("#new");
    if(i===0)await p.selectOption("#wind","");
    assert.equal(await p.inputValue("#wind"),"");
    await p.click("#new-go");
    const [next,observation,,query]=await conditions();
    assert.notEqual(next,rw);
    assert.notEqual(observation,wind);
    assert.equal(query,null);
  }
  for(const [field,wind,speed,rw] of [["KSQA",60,7,"6"],["KSQT",120,7,"12"],["KSQM",140,8]]){
    await p.click("#new");
    await p.click('[data-field="'+field+'"]');
    assert.equal(await p.inputValue("#wind"),"");
    assert.equal(await p.locator("#wind option").count(),7);
    await p.click('[data-start="arrival"]');
    assert.equal(await p.locator('[data-flight="taxi-in"]').count(),1);
    await p.click('[data-start="hold"]');await p.click('[data-flight="touch"]');
    await p.selectOption("#wind",String(wind));
    await p.click("#new-go");
    const [assigned,...wx]=await conditions();
    if(field==="KSQM")assert.match(assigned,/^14[LR]$/);
    else assert.equal(assigned,rw);
    assert.deepEqual(wx,[wind,speed,String(wind)]);
    assert.match(await p.innerText("#weather"),new RegExp(String(wind).padStart(3,"0")+"°"));
    assert.equal(await p.evaluate(()=>sim.w.tuned),field==="KSQM"?"tower":"ctaf");
    await p.click("#help");
    const identity=p.locator("#sheet details").filter({hasText:"Using your callsign"});
    await identity.locator("summary").click();
    const guidance=await identity.innerText();
    if(field==="KSQM"){
      assert.match(guidance,/November One Seven Two Sierra Papa/);
      assert.match(guidance,/controller to shorten/i);
    }else{
      assert.match(guidance,/airport name/i);
      assert.doesNotMatch(guidance,/controller/i);
    }
    await p.click("#close");
  }
  console.log("Airport selection, automatic wind, parallel assignment and reciprocal runways OK");

  for(const [field,mission,seed,weather,returnTo,wind] of [
    ["KSQM","pattern",101,"atis","ground",320],["KSQM","touch",100,"atis","tower",310],
    ["KSQX","taxi",32,"atis","ground",320],["KSQX","taxi-in",3,"atis","ground",140],
    ["KSQA","touch",100,"awos","ctaf",240],["KSQT","inbound",4,"awos","ctaf",300]]){
    await start(field,mission,seed,wind);
    await p.click("#wx-tune");
    await p.waitForFunction(()=>played.some(a=>a.key==="weather."+sim.w.tuned&&a.duration>7)||sim.rx.lost);
    assert.equal(await p.evaluate(()=>sim.rx.lost),false,"Missing "+field+" "+weather+" voice for "+mission+" wind "+wind);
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
    console.log(field,mission,weather,wind,returnTo,"decoded, tuned back and joined");
  }
  await start("KSQM","touch",100,310);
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
  await p.setViewportSize({width:390,height:844});
  await start("KSQX","taxi",32,320);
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
  console.log("Real taxi audio, live frequency change and mobile notes OK");

  // Jump the quiet intervals in the fixture. Use the real UI to transmit.
  for(const [field,goal,seed,wind,recap] of [
    ["KSQM","pattern",100,320],["KSQM","touch",100,140],
    ["KSQX","taxi",32,320,/Cross 5L.*Cross 5R.*Cross 32R.*Hold short 32L/s],
    ["KSQX","taxi",0,50,/Cross 5L at C.*Cross 32R at N.*Cross 32L at N.*Hold short 5R/s],
    ["KSQX","taxi-in",3,140,/Cross 14L at E.*Cross 23L at C.*Cross 23R at C.*North ramp/s],
    ["KSQX","taxi-in",0,230,/Cross 14L at N.*Cross 23R at D.*North ramp/s],
    ["KSQX","depart-ramp",100,320],["KSQA","overfly",100,60],["KSQT","midfield",100,120]]){
    await start(field,goal,seed,wind);
    const [rw]=await conditions();
    const note=goal==="taxi-in"?rw+" · clear <"+await p.evaluate(()=>sim.w.field.exit)+"> & north ramp":rw+" · hold <5L> & copy";
    await p.click("#sound");
    await p.click("#start");
    if(await p.locator("#keyboard").isVisible())await p.click("#keyboard");
    if(recap){
      assert.equal(await p.inputValue("#scratch"),"");
      await p.fill("#scratch",note);
    }
    // Send the alternate call shown in Help and handle each taxiway in turn.
    let firstCall="";
    if(goal==="taxi"&&rw==="5R"){
      await p.click("#help");
      const progressive=p.locator("#sheet details").filter({has:p.locator("summary",{hasText:"Request progressive taxi"})});
      await progressive.locator("summary").click();
      firstCall=await progressive.locator("p").innerText();
      assert.match(firstCall,/request progressive taxi/i);
      await p.click("#close");
    }
    const steps=await p.evaluate(async firstCall=>{
      const {flight,w,rx,changed,render}=sim;
      const id=s=>document.getElementById(s),calls=[];
      function redraw(){changed();render();}
      while(!w.done&&w.now<1400){
        const route=w.surfaceRoute;
        if(w.taxiPractice&&route?.moving&&route.at===route.legs.length-1&&w.own.remaining<1){
          // Let the normal browser frame open the end-of-flight recap.
          await new Promise(resolve=>setTimeout(resolve,80));
          continue;
        }
        rx.advance(.25,"");
        if(w.air.busy||w.pending||w.done)continue;
        if(w.need==="tune"){redraw();id("tune").click();continue;}
        if(w.need==="listen"&&!w.question)continue;
        if(!w.field.tower&&w.need==="departure"&&(w.blocked||w.ahead))continue;
        const ex=firstCall&&calls.length===0?firstCall:flight.help().example;
        if(!ex)throw Error("No transmission for "+w.need);
        calls.push(ex);
        id("words").value=ex;
        id("words").dispatchEvent(new Event("input"));
        redraw();id("send").click();
        if(id("words").value)throw Error("Call failed to send");
        if(w.retries)throw Error("Could not use "+ex);
      }
      redraw();
      return {calls:calls.length,goal:flight.goalResult,progressive:w.progressive,notes:w.notes.slice(-2)};
    },firstCall);
    if(firstCall)assert.ok(steps.progressive&&steps.calls>=10,JSON.stringify(steps));
    assert.equal(steps.goal,"met",JSON.stringify(steps));
    assert.ok(steps.calls>2);
    if(recap){
      assert.equal(await p.innerText("#sheet-title"),"Goal reached");
      const strip=await p.innerText(".route-recap");
      assert.match(strip,recap);
      assert.ok((await p.innerText(".note-recap")).includes(note));
      await p.click("#again");
      const [next,observation]=await conditions();
      assert.notEqual(next,rw);
      assert.equal(parseInt(next),parseInt(rw));
      assert.equal(observation,wind);
      assert.equal(await p.inputValue("#scratch"),"");
    }
    console.log(field,goal,rw,steps.calls,"typed calls");
  }
  assert.deepEqual(errors,[]);
}finally{await b.close();}
