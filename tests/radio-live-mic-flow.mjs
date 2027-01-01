// Isolated browser test. Replace only the speech device on this page.
// Live PTT, grading, timing, COM and transmission handling run.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT_PATH}):await chromium.launch({executablePath,args:["--mute-audio","--disable-webgl"]});
const correct="Liberty Tower, Skyhawk One Seven Two Sierra Papa, holding short of Runway three two right at Sierra, ready for departure, northbound.";
const wrong=correct.replace("three two right","three two left");
const twin="twin star traffic skyhawk one seven two sierra papa taxiing to runway one two via alpha from the ramp twin star";
const wrongTwin=twin.replace("one two","three zero");
const draft="My typed call, still unsent.";
const errors=[];

function pilotSpeech(){
  let active;
  return {supported:true,ready:true,phase:"ready",denied:false,
    watch(fn){fn();},warm(){},cool(){},download(){},isListening:()=>!!active,
    async start(options){active=options;options.onReady();},
    cancel(){if(active)window.cancelled=active;active=null;},
    stop(){
      const callback=active;
      active=null;
      callback.onRelease();
      const {text,other,confidence}=window.sample;
      if(text===null)callback.onError("no audio");
      else callback.onEnd(text,[other],{confidence,choices:[other]});
      window.sample.done=true;
    }};
}
try{
  const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
  p.setDefaultTimeout(13000);
  p.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
  p.on("request",r=>{if(r.method()==="POST"||/\/asr\/p1\/worker/.test(r.url()))errors.push(r.url());});
  await p.route("**/radio-live/main.js*",async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace("w=flight.world;","w=flight.world;window.sim={w,rx};")});
  });
  await p.route("**/radio/js/pilot-speech.js*",r=>r.fulfill({contentType:"text/javascript",body:"export "+pilotSpeech.toString()}));
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    // These recordings use the same registration even across restarts.
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({tail:"N172SP",type:"Skyhawk",rotate:false,overlap:"off"}));
    window.openedKeyboard=0;
    document.addEventListener("focusin",e=>{if(e.target.id==="words")window.openedKeyboard++;});
  });
  const gap=()=>p.waitForFunction(()=>window.sim?.rx.voice&&!sim.w.air.busy&&!sim.w.pending&&!sim.rx.state);
  async function begin(field="KSQM",flight="departure",wind=320,start="ramp"){
    await p.goto(home+"?"+new URLSearchParams({field,flight,wind,start,seed:4,direction:"north"}));
    await p.waitForFunction(()=>window.sim?.w.com);
    await p.evaluate(()=>document.fonts.ready);
    await p.click("#sound");
    await p.click("#start");
    await gap();
  }
  const calls=()=>p.evaluate(()=>sim.w.air.received.filter(q=>q.key==="pilot").map(q=>[q.text,q.act??null]));
  async function stillOnMic(value=""){
    await p.waitForSelector("#ptt:visible");
    assert.ok(!await p.isVisible("#type-row"));
    assert.equal(await p.inputValue("#words"),value);
    assert.equal(await p.locator("#mic-review,#send-heard,#edit-heard").count(),0);
    assert.equal(await p.evaluate(()=>window.openedKeyboard),value?1:0);
  }
  async function talk(text,other,mode,confidence=.32){
    await gap();
    await p.evaluate(sample=>{window.sample=sample;},{text,other,confidence});
    const mic=p.locator("#ptt:enabled[data-mode=talk]");
    if(mode==="space"){
      await mic.focus();
      await p.keyboard.down("Space");
      await p.waitForFunction(()=>sim.rx.state==="talking"&&sim.w.air.keyed);
      await p.keyboard.up("Space");
    }else if(mode==="touch")await mic.tap();
    else await mic.click();
    await p.waitForFunction(()=>window.sample.done&&!sim.rx.state&&!sim.w.air.keyed);
  }
  for(const [width,height,mode] of [[1280,800,"click"],[390,844,"touch"],[320,568,"touch"]]){
    await p.setViewportSize({width,height});
    await begin();
    // A deliberately weak score with a competing runway. Exactly one
    // transmission, matching the top transcript rather than a draft.
    await talk(correct,wrong,mode);
    await stillOnMic();
    assert.deepEqual(await calls(),[[correct,"depart"]]);
    assert.equal(await p.evaluate(()=>sim.w.calls),1);

    await begin("KSQT","free",120);
    assert.equal(await p.evaluate(()=>sim.w.field.rw),"12");
    await p.click("#keyboard");
    await p.fill("#words",draft);
    await p.click("#back-mic");
    await stillOnMic(draft);
    const retry=mode==="click"?"space":mode;
    // A capture error or empty top transcript must leave the mic in
    // place, even when the alternatives include a plausible call.
    for(const silent of [null,"  ","… , ?"]){
      await talk(silent,twin,retry);
      await stillOnMic(draft);
      assert.deepEqual(await calls(),[]);
      assert.match(await p.textContent("#notice"),/no clear audio/i);
    }
    // Even a correct alternative must not replace the actual words in
    // the log or give credit for the wrong runway. Retry normally.
    await talk(wrongTwin,twin,retry,width===320?.22:.98);
    await stillOnMic(draft);
    assert.deepEqual(await calls(),[[wrongTwin,null]]);
    assert.deepEqual(await p.evaluate(()=>[sim.w.calls,sim.w.retries,sim.w.own.phase]),[0,1,"ramp"]);
    await talk(twin,wrongTwin,retry);
    await stillOnMic(draft);
    assert.deepEqual(await calls(),[[wrongTwin,null],[twin,"via"]]);
    // In manual free flight, the accepted call gives us taxi instructions.
    // The pilot still has to choose where to move.
    assert.deepEqual(await p.evaluate(()=>[sim.w.calls,sim.w.retries,sim.w.own.phase,
      !!sim.w.pilot?.ground.permit,!!sim.w.pilot?.ground.motion]),[1,1,"ramp",true,false]);
  }
  // An incomplete position report must reach Tower exactly as heard,
  // even when a lower-ranked interpretation supplies the missing detail.
  // A follow-up answer must not bring up the keyboard either.
  await begin("KSQM","free",140,"hold");
  const id="Skyhawk One Seven Two Sierra Papa";
  const position="Liberty Tower, "+id+", holding short of Runway one four left";
  const ready="Ready for departure, "+id;
  await talk(position,position+", ready for departure","touch",.21);
  await stillOnMic();
  // The Mooney on 14L can receive and read back its own takeoff
  // clearance before Tower asks about our readiness.
  await p.waitForFunction(()=>sim.w.air.lastOwn?.instruction==="tower.checkReady"&&!sim.w.air.busy,null,{timeout:28000});
  await talk(ready,"Not ready, "+id,"touch",.24);
  await stillOnMic();
  await p.waitForFunction(()=>sim.w.need==="direction");
  assert.deepEqual(await calls(),[[position,"departureCheck"],[ready,"depart"]]);
  assert.equal(await p.evaluate(()=>sim.w.own.phase),"hold");
  // Retuning while the pilot is still holding Space cancels that mic
  // session. A stray final decoder result belongs to the old frequency.
  await p.setViewportSize({width:1280,height:800});
  await begin();
  await p.focus("#ptt:enabled");
  await p.keyboard.down("Space");
  await p.waitForFunction(()=>sim.rx.state==="talking"&&sim.w.air.keyed);
  await p.click("#swap");
  await p.keyboard.up("Space");
  await p.evaluate(text=>window.cancelled.onEnd(text,[],{confidence:.99}),correct);
  await stillOnMic();
  assert.deepEqual(await p.evaluate(()=>[sim.w.tuned,sim.rx.state,sim.w.air.keyed,sim.w.calls,sim.w.retries]),["ground","",false,0,0]);
  assert.deepEqual(await calls(),[]);
  await p.click("#swap");
  await talk(correct,wrong,"space");
  assert.deepEqual(await calls(),[[correct,"depart"]]);
  assert.deepEqual(errors,[]);
  console.log("Live PTT sends the best transcript once. Desktop, Space, 320/390px touch, retry, draft and retune checks passed.");
}finally{await browser.close();}
