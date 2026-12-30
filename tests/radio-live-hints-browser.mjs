// Set RADIO_URL to the local /radio/ page and WEBKIT=1 for mobile WebKit.
// Drive the real receiver on a deterministic clock without opening the mic.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const safari=!!process.env.WEBKIT;
const browser=safari?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const errors=[];

async function controls(p,phase){
  const issues=await p.evaluate(()=>{
    const issues=[];
    // A short screen can scroll to the radio. Once there, the student
    // should be able to copy, check the hint and transmit in one place.
    document.getElementById("controls").scrollIntoView({block:"nearest"});
    if(document.documentElement.scrollWidth>innerWidth+1)issues.push("horizontal overflow");
    const targets=[...document.querySelectorAll("#scratch,#next-step,#ptt,#keyboard,#words,#send")].filter(e=>e.offsetWidth);
    if(!targets.some(e=>e.id==="ptt"||e.id==="words"))issues.push("no transmitter");
    for(const [i,e] of targets.entries()){
      const r=e.getBoundingClientRect();
      if(r.left< -1||r.right>innerWidth+1||r.top< -1||r.bottom>innerHeight+1||
         !e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))issues.push("unreachable "+e.id);
      if(e.id==="next-step"&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1))issues.push("clipped hint");
      for(const other of targets.slice(i+1)){
        const s=other.getBoundingClientRect();
        if(Math.min(r.right,s.right)>Math.max(r.left,s.left)+1&&Math.min(r.bottom,s.bottom)>Math.max(r.top,s.top)+1)
          issues.push(e.id+" overlaps "+other.id);
      }
    }
    return issues;
  });
  assert.deepEqual(issues,[],p.viewportSize().width+"px "+phase);
}

async function exercise(width,height){
  const mobile=width<600;
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
  const press=selector=>mobile?p.tap(selector):p.click(selector);
  p.setDefaultTimeout(7000);
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({tail:"N172SP",type:"Skyhawk",overlap:"off"}));
  });
  await p.route("**/radio-live/main.js*",async route=>{
    const r=await route.fetch();
    const body=(await r.text()).replace("w=flight.world;","$&window.sim={w,flight,rx,changed,render};");
    await route.fulfill({response:r,body});
  });
  async function loadFlight(query){
    await p.goto(home+"?"+query);
    await p.waitForFunction(()=>window.sim&&document.getElementById("goal").textContent);
    await p.evaluate(async()=>{
      await document.fonts.ready;
      window.advance=sim.rx.advance.bind(sim.rx);
      sim.rx.advance=()=>{};
    });
    await press("#sound");
  }
  async function help(button,example,clearance){
    await press(button);
    const sheet=p.locator("#sheet-body");
    assert.ok(await sheet.locator("h3").first().innerText());
    // Scrolling Settings down to Save must not hide the next Help heading.
    const headingVisible=await sheet.evaluate(e=>{
      const box=e.getBoundingClientRect(),title=e.querySelector("h3").getBoundingClientRect();
      return e.scrollTop<=1&&title.top>=box.top-1&&title.bottom<=box.bottom+1;
    });
    assert.ok(headingVisible,width+"px Help inherited a previous scroll position");
    const line=(await sheet.locator(".example p").first().innerText()).replace(/[“”]/g,"");
    assert.match(line,example);
    if(await p.isVisible("#split-call")){
      await press("#split-call");
      assert.ok(!await sheet.locator(".example p").isVisible());
      const words=await sheet.locator("#call-parts dd").allTextContents();
      assert.equal(words.join(" ").replaceAll(", "," "),line.slice(0,-1).replaceAll(", "," "));
      if(/cross runway/i.test(line)&&/hold short/i.test(line)){
        const labels=await p.innerText("#call-parts");
        assert.match(labels,/Where to cross/i);
        assert.match(labels,/Where to stop/i);
      }
      await press("#split-call");
      assert.ok(!await p.isVisible("#call-parts"));
      assert.ok(await sheet.locator(".example p").isVisible());
    }
    assert.ok(await sheet.evaluate(e=>e.scrollWidth<=e.clientWidth+1),"Help overflow");
    const replay=sheet.locator("[data-replay]");
    if(clearance){
      assert.ok((await sheet.innerText()).includes(clearance.text),"Current clearance missing from Help");
      if(await replay.count())assert.equal(await replay.first().getAttribute("data-replay"),String(clearance.serial));
    }else assert.equal(await replay.count(),0);
    await press("#close");
    return line;
  }
  async function transmit(words){
    if(await p.isVisible("#keyboard"))await press("#keyboard");
    await p.fill("#words",words);
    await press("#send");
    assert.equal(await p.inputValue("#words"),"");
  }
  async function nextCall(reminder=false){
    return p.evaluate(reminder=>{
      const {w,changed,render}=sim;
      for(let i=0;i<600;i++){
        advance(.2,"");
        if(w.air.busy||w.pending||w.need!=="taxiRead")continue;
        const last=w.air.received.findLast(q=>q.own);
        if(reminder&&last?.key!=="ground.copyCross")continue;
        changed();render();
        return {text:last.text,serial:last.serial};
      }
      throw Error("Expected Ground readback, got "+w.need);
    },reminder);
  }
  async function cue(pattern){
    assert.ok(await p.isVisible("#next-step"),"No action hint");
    const text=await p.innerText("#next-step");
    assert.match(text,/your turn/i);
    assert.match(text,pattern);
  }

  // The pilot can choose to update their position in a gap. Help
  // should show the same bearing as the strip, without grading silence.
  await loadFlight("field=KSQA&flight=overfly&wind=240&seed=3");
  await press("#start");
  await transmit(await p.evaluate(()=>sim.flight.help().example));
  await press("#back-mic");
  const update=await p.evaluate(()=>{
    const {w,flight}=sim;
    for(let i=0;i<500&&w.need==="listen";i++){
      advance(.2,"");
      if(w.frame.range(w.own.p)>5||w.air.busy)continue;
      sim.changed();sim.render();
      if(document.querySelector("#step-label").textContent==="Optional")
        return {text:flight.help().example,range:w.frame.range(w.own.p)};
    }
  });
  assert.ok(update,"Expected a gap for a closer report");
  assert.equal(await p.innerText("#position"),update.range.toFixed(1)+" NM northwest");
  assert.ok(update.text.includes("miles northwest"));
  await controls(p,"CTAF position update");
  await press("#next-step");
  assert.match(await p.innerText("#sheet-body h3"),/optional/i);
  assert.ok((await p.innerText("#sheet-body .example p")).includes(update.text));
  await press("#split-call");
  assert.match(await p.innerText("#call-parts"),/miles northwest/i);
  await press("#close");
  await transmit(update.text);
  assert.equal(await p.evaluate(()=>sim.w.entry.closerReported),true);
  await p.waitForFunction(()=>document.getElementById("step-label").textContent!=="Optional");

  // Ground's answer to a pre-taxi question must not remove ATIS
  // or lead a student to mistake an expectation for a taxi route.
  await loadFlight("field=KSQX&flight=free&start=ramp&wind=320&seed=1");
  await press("#start");
  assert.equal(await p.innerText("#goal"),"At the north ramp");
  await press("#help");
  const asks=p.locator("#sheet-body .short-example").filter({hasText:"which runway should I expect for departure"});
  assert.equal(await asks.count(),1);
  assert.equal(await asks.locator("[data-sample]").count(),1);
  const ask=(await asks.locator("p").textContent()).replace(/[“”]/g,"");
  await press("#close");
  await transmit(ask);
  await p.evaluate(()=>{
    const {w}=sim;
    for(let i=0;i<350;i++){
      advance(.2,"");
      if(!w.air.busy&&w.air.received.some(q=>q.own&&q.key==="ground.active"))break;
    }
    sim.changed();sim.render();
  });
  await press("#help");
  assert.match(await p.innerText("#sheet-body"),/expect Runway three two right for departure/i);
  assert.match(await p.innerText("#sheet-body"),/Wait for a taxi clearance/i);
  assert.ok(await p.isVisible("#help-wx"));
  assert.equal(await asks.count(),0);
  assert.ok(await p.evaluate(()=>sim.w.own.phase==="ramp"&&!sim.w.own.track));
  await press("#close");

  // A new pilot can hear the actual broadcast from Help, cut it
  // short, then return to the same flight without losing a note.
  for(const [field,station] of [["KSQM","ATIS"],["KSQT","AWOS"]]){
    await loadFlight("field="+field+"&flight=free&seed=2");
    await press("#start");
    assert.ok((await p.innerText("#next-step")).includes(station));
    await press("#pad-toggle");
    await p.fill("#scratch","Copy weather");
    await press("#next-step");
    assert.ok((await p.innerText("#help-wx")).includes(station));
    await press("#help-wx");
    assert.ok(await p.evaluate(()=>sim.w.receivingWeather&&!sim.flight.monitoring));
    await p.evaluate(()=>advance(.35,""));
    await press("#back-freq");
    assert.ok(await p.evaluate(()=>!sim.w.observation.received&&sim.flight.com.onChannel));
    await press("#help");await press("#help-wx");
    await p.evaluate(()=>{
      for(let i=0;i<300&&!sim.w.observation.received;i++)advance(.2,"");
      sim.changed();sim.render();
    });
    assert.ok(await p.evaluate(()=>sim.w.observation.received));
    await press("#back-freq");
    assert.equal(await p.inputValue("#scratch"),"Copy weather");
    await press("#help");
    assert.ok(!await p.isVisible("#help-wx"));
    assert.ok(await p.isVisible("#trial"));
    await press("#close");
    assert.ok(await p.evaluate(()=>!sim.w.calls&&sim.flight.com.onChannel));
  }
  await loadFlight("field=KSQX&flight=free&wind=320&seed=9");
  await press("#preview-call");
  assert.ok(await p.isVisible("#split-call"));
  const model=await p.evaluate(()=>sim.flight.help().example);
  await press("#trial summary");await press("#trial-type");
  for(const [call,kind,pattern] of [
    [model.replace("north ramp","south ramp"),"retry",/north ramp/],
    [model.replace(/information \w+/,"information Zulu"),"retry",/ATIS/],
    [model.split(", ").slice(0,2).join(", ")+", student pilot.","other",/go ahead/],
    [model,"good",/works here.*Start the flight/]
  ]){
    await p.fill("#trial-entry textarea",call);await press("#trial-entry button");
    assert.equal(await p.getAttribute("#trial-result","data-kind"),kind,call);
    assert.match(await p.innerText("#trial-result"),pattern);
    await p.fill("#trial-entry textarea","um");
    assert.ok(!await p.isVisible("#trial-result"),"Practice feedback must apply only to the checked wording");
  }
  assert.ok(await p.evaluate(()=>!sim.w.calls&&!sim.w.air.studentPilot&&!sim.w.contact));
  await press("#close");
  await press("#start");
  await transmit("Summit Ground, Skyhawk One Seven Two Sierra Papa, request taxi for departure.");
  await p.evaluate(()=>{
    for(let i=0;i<150&&(sim.w.need!=="spot"||sim.w.air.busy);i++)advance(.2,"");
    sim.changed();sim.render();
  });
  assert.equal(await p.evaluate(()=>sim.w.need),"spot");
  await press("#help");
  await press("#trial summary");await press("#trial-type");
  const position=await p.evaluate(()=>sim.flight.help().example);
  await p.fill("#trial-entry textarea",position);
  await press("#trial-entry button");
  assert.equal(await p.getAttribute("#trial-result","data-kind"),"good");
  assert.ok((await p.innerText("#trial-result")).includes("ATIS"));
  assert.equal(await p.evaluate(()=>sim.w.calls),1);
  await press("#close");
  await loadFlight("field=KSQX&flight=taxi-in&wind=140&seed=3");
  await help("#preview-call",/Summit Ground.*clear of Runway one four right at Hotel.*north ramp/i);
  assert.ok(await p.isVisible("#start"));
  await press("#listen");
  assert.ok(!await p.isVisible("#next-step"));
  await p.evaluate(()=>{window.sessionFlight=sim.flight;});
  await press("#join-btn");
  await p.waitForFunction(()=>!sim.flight.monitoring);
  const note="14R at H / HS 14L";
  await p.fill("#scratch",note);
  const request=await help("#help",/Summit Ground.*clear of Runway one four right at Hotel.*north ramp/i);
  await transmit(request);
  const route=await nextCall();
  await cue(/read back the route/i);
  await controls(p,"typing with Notes");
  const readback=await help("#next-step",/Bravo, Echo.*hold short of Runway one four left/i,route);
  await transmit(readback);
  const crossing=await nextCall();
  if(await p.isVisible("#back-mic"))await press("#back-mic");
  await cue(/read back the crossing/i);
  await controls(p,"crossing with Notes");
  const phrase=/cross Runway one four left at Echo.*hold short of Runway two three left/i;
  await help("#next-step",phrase,crossing);
  await press("#next-step");
  await press("#trial summary");await press("#trial-type");
  const prefix=await p.evaluate(()=>sim.w.cs.abbrevSpoken+", ");
  const calls=await p.evaluate(()=>sim.w.calls);
  for(const [message,pattern] of [
    ["say again slowly",/slower repeat/],
    ["stand by",/time to write/],
    ["say again one turn at a time",/progressive taxi/]
  ]){
    await p.fill("#trial-entry textarea",prefix+message);await press("#trial-entry button");
    assert.equal(await p.getAttribute("#trial-result","data-kind"),"good",message);
    assert.match(await p.innerText("#trial-result"),pattern);
    assert.equal(await p.evaluate(()=>sim.w.calls),calls);
    assert.ok(await p.evaluate(()=>!sim.w.progressive&&!sim.w.surfaceRoute.copying&&!sim.w.own.track));
  }
  await press("#close");
  await press("#settings");
  assert.equal(await p.isChecked("#hints"),true);
  await press("#hints");await press("#resume");
  assert.ok(!await p.isVisible("#next-step"));
  await help("#help",phrase,crossing);
  await press("#settings");
  assert.equal(await p.isChecked("#hints"),false);
  await press("#hints");await press("#resume");
  await cue(/read back the crossing/i);
  assert.equal(await p.inputValue("#scratch"),note);
  await press("#pad-toggle");
  await controls(p,"crossing without Notes");
  // A follow-up question must not displace the clearance it refers to.
  const reminder=await nextCall(true);
  assert.match(reminder.text,/did you copy/i);
  await help("#next-step",phrase,crossing);
  assert.ok(await p.evaluate(()=>sim.flight===sessionFlight&&sim.w.calls===2&&!sim.w.retries));

  // The recap is optional. It pairs a live retry with the actual
  // crossing clearance and model, not the later “Did you copy?”.
  const correct=await p.evaluate(()=>sim.flight.help().example);
  const wrong=correct.replace("one four left","one four right");
  assert.notEqual(wrong,correct);
  await transmit(wrong);
  assert.equal(await p.evaluate(()=>sim.w.retries),1);
  await press("#finish");await press("#debrief");
  assert.equal(await p.innerText("#sheet-title"),"Flight recap");
  assert.ok(!await p.locator("#revisit").evaluate(e=>e.open));
  await press("#revisit summary");
  const recap=await p.innerText("#revisit");
  for(const text of [wrong,correct,crossing.text])assert.ok(recap.includes(text),recap);
  assert.ok(!recap.includes(reminder.text));
  assert.match(recap,/crossing is Runway 14L at Echo.*readback used 14R/);
  assert.ok(await p.isVisible("#revisit [data-sample]"));
  assert.equal(await p.getAttribute("#revisit [data-replay]","data-replay"),String(crossing.serial));
  assert.ok(await p.locator("#revisit").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await press("#next");await press('[data-field="KSQT"]');
  await p.selectOption("#wind","120");await press('[data-start="inbound"]');
  await press('[data-flight="midfield"]');await press("#new-go");await press("#start");
  await cue(/direct midfield/i);
  await controls(p,"CTAF");
  await help("#next-step",/^Twin Star traffic.*direct midfield.*right downwind.*one two.*Twin Star/i);

  // Moving through the downwind landmarks must not move the mic
  // under a student's thumb. Both COM labels must show the service.
  await loadFlight("field=KSQA&flight=arrival&wind=240&seed=0");
  await press("#start");
  const landmarks=await p.evaluate(()=>{
    const {w,flight,render,changed}=sim;
    w.air.key();flight.send(flight.help().example);
    w.questionFrom([...w.planes.values()].find(a=>a.phase==="hold"),"downwind","position");
    const ptt=document.getElementById("ptt"),position=document.getElementById("position");
    const pt=w.own.p,results=[];
    for(const ratio of [0,.58,1,1.55]){
      w.own.p={...pt,u:w.frame.end*ratio};
      changed();render();
      const {top,bottom}=ptt.getBoundingClientRect();
      results.push({top,bottom,location:position.innerText,example:flight.help().example});
    }
    return results;
  });
  for(const [i,mark] of ["midfield","approaching","abeam","past"].entries()){
    const entry=landmarks[i];
    assert.ok(entry.location.toLowerCase().includes(mark)&&entry.example.includes(mark));
    assert.ok(Math.abs(entry.top-landmarks[0].top)<=1&&entry.bottom<=height+1,JSON.stringify(landmarks));
  }
  for(const id of ["station","stby-station"]){
    assert.ok(await p.locator("#"+id).evaluate(e=>e.scrollWidth<=e.clientWidth),id+" clipped");
  }
  await help("#next-step",/^Butler County traffic.*left downwind Runway two four, past the numbers/i);

  // This traffic sequence includes a visitor calling Ground for parking.
  await loadFlight("field=KSQM&flight=free&wind=110&seed=2");
  const taxi=await help("#preview-call",/^Liberty Ground.*Foxtrot.*request taxi/i);
  assert.ok(await p.isVisible("#start"));
  await press("#preview-call");
  assert.equal(await p.isChecked("#pause-coach"),false);
  await press("#pause-coach");await press("#close");
  await press("#settings");
  assert.ok(await p.isChecked("#pause-replies"));
  await press("#hints");await press("#resume");
  assert.ok(!await p.isVisible("#preview-call"));

  // Step through the quiet interval. Let the app's animation frames finish
  // both transmissions so the normal end-of-call pause logic runs.
  await press("#listen");
  await p.evaluate(()=>{
    const {rx,w}=sim;
    for(let i=0;i<1000;i++){
      advance(.2,"");
      const call=w.air.active;
      if(call?.station==="ground"&&!call.who&&!call.own){
        rx.advance=()=>advance(.2,"");
        return;
      }
    }
    throw Error("No Ground transmission for another pilot");
  });
  await p.waitForFunction(()=>!sim.w.air.active||sim.rx.paused);
  assert.ok(await p.evaluate(()=>sim.flight.monitoring&&!sim.rx.paused));
  assert.ok(!await p.isVisible("#sheet"));
  await press("#finish");await press("#start");
  await transmit(taxi);
  await p.waitForFunction(()=>sim.w.air.active?.own);
  assert.ok(!await p.isVisible("#sheet"),"Help interrupted Ground");
  await p.waitForFunction(()=>document.querySelector("#sheet[open]"));
  assert.equal(await p.innerText("#sheet-title"),"Help");
  const paused=await p.evaluate(()=>{
    const {rx,w,flight}=sim;
    if(!rx.paused||w.air.active||w.air.reply?.station!=="ground")throw Error("Expected a completed Ground call");
    return {time:w.now,call:w.air.received.findLast(q=>q.own).text,example:flight.help().example};
  });
  assert.ok((await p.innerText("#sheet-body")).includes(paused.call));
  assert.ok((await p.innerText("#sheet-body .example p")).includes(paused.example));
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await p.evaluate(()=>sim.w.now),paused.time);
  await press("#resume");
  await p.waitForFunction(t=>sim.w.now>t+1,paused.time);
  assert.ok(!await p.isVisible("#sheet"),"Help opened twice for the same call");
  await p.close();
  console.log(width+"×"+height+" listen, Ground, crossing reminder, settings, CTAF and opt-in pause passed.");
}
try{
  const sizes=[[320,568],[390,844]];
  if(!safari)sizes.push([1366,850]);
  for(const size of sizes)await exercise(...size);
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
