// Test switching the actual audio source, including a very fast switch
// during a Tower transmission and a late recognition callback.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const errors=[];
try{
  const p=await b.newPage({viewport:{width:1280,height:800},hasTouch:true});
  p.setDefaultTimeout(13000);
  p.on("pageerror",e=>{errors.push(e.message);console.log(e.message);});
  p.on("response",r=>{if(r.status()>=400)errors.push(r.url()+" "+r.status());});
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({tail:"N172SP",type:"Skyhawk",overlap:"off"}));
    window.played=[];
    const play=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!this.loop&&args.length===2&&this.buffer?.duration>1&&window.sim?.w.air.active){
        const {w}=sim,q=w.air.active;
        this.event={key:q.key,offset:args[1]||0,duration:this.buffer.duration,id:q.serial,
          at:w.now,station:w.tuned,from:q.station,remote:q.remote,stopped:false};
        played.push(this.event);
      }
      return play.apply(this,args);
    };
    AudioBufferSourceNode.prototype.stop=function(...args){
      if(this.event)this.event.stopped=true;
      return stop.apply(this,args);
    };
  });
  await p.route("**/radio-live/main.js*",async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace("w=flight.world;","w=flight.world;window.sim={w,rx,flight,render};")});
  });
  const go=async (field="KSQM",seed=32)=>{
    await p.goto(home+"?field="+field+"&flight=departure&direction=north&seed="+seed);
    await p.waitForFunction(()=>window.sim?.w.com);
    await p.evaluate(()=>document.fonts.ready);
  };
  const bank=async (active,standby)=>{
    await p.waitForFunction(([a,s])=>document.getElementById("freq").textContent===a&&document.getElementById("stby-freq").textContent===s,[active,standby]);
    assert.equal(await p.evaluate(()=>sim.w.air.active?.station===sim.w.tuned||!sim.w.air.active),true);
  };
  await go();
  await bank("118.100","121.700");
  await p.click("#standby-frequency");await p.click('[data-freq="departure"]');
  await bank("118.100","125.200");
  await p.click("#listen");
  await p.waitForFunction(()=>played.length&&sim.w.air.active?.seconds>2);
  const first=await p.evaluate(()=>played.at(-1));
  assert.equal(first.station,"tower");
  await p.waitForFunction(()=>sim.w.now-played[0].at>.32);
  await p.click("#swap");
  await bank("125.200","118.100");
  assert.ok(await p.evaluate(()=>played[0].stopped));
  await p.click("#swap");
  await p.waitForFunction(()=>played.length>=2);
  const back=await p.evaluate(()=>played[1]);
  assert.equal(first.key,back.key);
  assert.notEqual(first.id,back.id);
  assert.ok(back.offset>=.25&&back.offset<back.duration,JSON.stringify(back));
  // An ended callback for the previous frequency cannot kill this playback.
  assert.equal(await p.evaluate(id=>{sim.w.air.finish(id);return sim.w.air.active?.serial;},first.id),back.id);
  await p.click('[data-quick="atis"]');
  await p.waitForFunction(()=>played.some(a=>a.key==="weather.atis"));
  await p.click('[data-quick="ground"]');
  await bank("121.700","127.400");
  assert.ok(await p.evaluate(()=>played.at(-1).stopped));
  await p.click('[data-quick="departure"]');
  await bank("125.200","121.700");
  await p.waitForFunction(()=>played.some(a=>a.station==="departure"));
  await p.click("#frequencies");await p.click('[data-freq="KSQA.ctaf"]');
  await bank("122.700","125.200");
  await p.waitForFunction(()=>played.some(a=>a.remote==="KSQA"));
  assert.equal(await p.locator("#calls [data-follow]").count(),0);
  assert.ok(await p.evaluate(()=>played.every(a=>a.station===a.from)));
  await p.click("#swap");await bank("125.200","122.700");
  assert.ok(await p.evaluate(()=>played.find(a=>a.remote==="KSQA").stopped));
  console.log("Audio stops immediately. Tuned back",back.offset.toFixed(2),"s into",first.key+". Ground, Tower, Departure, weather and CTAF passed.");
  await p.click("#active-frequency");
  await p.fill("#dial-input","117.999");await p.click("#dial-enter");
  assert.ok(await p.isVisible("#dial-error"));
  await p.fill("#dial-input","123025");await p.click("#dial-enter");
  await bank("123.025","125.200");
  assert.equal(await p.locator("#dial").count(),0);
  await p.click("#standby-frequency");await p.click('[data-adjust="1"]');
  assert.equal(await p.inputValue("#dial-input"),"125.225");
  await p.focus("#dial-input");await p.keyboard.press("Shift+ArrowDown");
  assert.equal(await p.inputValue("#dial-input"),"124.225");
  await p.fill("#dial-input","118.1");
  await p.keyboard.press("Enter");
  await bank("123.025","118.100");
  await p.click("#swap");
  await bank("118.100","123.025");
  assert.equal(await p.evaluate(()=>sim.w.air.received.some(q=>q.station==="123.025")),false);
  await go();
  await p.click("#start");
  await p.waitForFunction(()=>played.length>0);
  await p.click("#keyboard");await p.fill("#words","Skyhawk 172SP");
  await p.click('[data-quick="ground"]');
  assert.equal(await p.inputValue("#words"),"");
  await p.click("#swap");await bank("118.100","121.700");
  assert.equal(await p.inputValue("#words"),"Skyhawk 172SP");
  await p.click("#active-frequency");await p.fill("#dial-input","123.1");await p.click("#dial-enter");
  // A stub mic capture (no device permissions) mimics the recognizer
  // returning late, after the user changed COM during push to talk.
  await p.evaluate(()=>{
    const {rx}=sim;
    rx.input={ready:true,supported:true,start:async x=>{window.capture=x;x.onReady();},cancel:()=>{window.wasCancelled=true;}};
    rx.start(document.getElementById("ptt"));
  });
  await p.waitForFunction(()=>sim.rx.state==="talking"&&sim.w.air.keyed);
  await p.click("#swap");
  assert.deepEqual(await p.evaluate(()=>{
    capture.onEnd("Liberty Tower, Skyhawk 172SP ready for departure",[],{confidence:1});
    return [wasCancelled,sim.w.air.keyed,sim.rx.state,sim.w.calls,sim.w.tuned];
  }),[true,false,"",0,"tower"]);
  console.log("Manual tuning, standby, per-frequency drafts and cancelling a mic transmission passed.");
  await go("KSQA");await p.click("#sound");await p.click("#start");
  await p.tap("#swap");await bank("118.325","122.700");
  await p.tap("#swap");await bank("122.700","118.325");
  await p.tap("#frequencies");await p.tap('[data-freq="KSQM.ground"]');
  await bank("121.700","122.700");
  await p.tap("#expand");await p.tap("#keyboard");
  for(const [width,height] of [[390,844],[320,568],[430,932],[667,375],[568,320],[740,360],[844,390],[1440,850]]){
    await p.setViewportSize({width,height});
    await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const layout=await p.evaluate(()=>{
      const box=id=>document.getElementById(id).getBoundingClientRect();
      const radio=document.getElementById("radio");
      return [box("freq").right<=box("swap").left,box("swap").right<=box("stby-freq").left,
        box("log").right<=innerWidth,radio.scrollWidth<=radio.clientWidth+1,box("send").bottom<=innerHeight+1,
        box("controls").bottom<=innerHeight+1,box("map").height>=114];
    });
    assert.ok(layout.every(Boolean),width+" × "+height+" "+layout);
  }
  assert.deepEqual(errors,[]);
  console.log("Phone tap, standby, volume, manual entry and fit at eight sizes passed.");
}finally{await b.close();}
