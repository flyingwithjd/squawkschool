// Follow the first call through off-air practice, ATIS and a queued join.
// Do not scroll the page to make a control pass a visibility assertion.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const url=new URL("../radio-live/?field=KSQX&flight=taxi&wind=320&seed=52",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/");
const errors=[];
async function exercise(width,height){
  const mobile=width<=860;
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const press=id=>mobile?p.tap(id):p.click(id);
  p.setDefaultTimeout(8000);
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({tail:"N172SP",type:"Skyhawk",overlap:"off"}));
  });
  await p.route("**/radio-live/main.js*",async route=>{
    const r=await route.fetch();
    await route.fulfill({response:r,body:(await r.text()).replace("w=flight.world;","$&window.sim={rx,w,flight,changed,render};")});
  });
  async function visible(...selectors){
    const issues=await p.evaluate(items=>{
      const issues=[];
      if(document.documentElement.scrollWidth>innerWidth+1)issues.push("horizontal page scroll");
      for(const selector of items){
        const e=document.querySelector(selector);
        if(!e?.offsetWidth){issues.push("missing "+selector);continue;}
        const r=e.getBoundingClientRect();
        const bounds=e.closest("#sheet-body,#calls")?.getBoundingClientRect();
        if(r.top<Math.max(0,bounds?.top||0)-1||r.bottom>Math.min(innerHeight,bounds?.bottom??innerHeight)+1||
          r.left< -1||r.right>innerWidth+1||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
          issues.push("clipped "+selector+" at "+Math.round(r.top)+"–"+Math.round(r.bottom));
      }
      return issues;
    },selectors);
    assert.deepEqual(issues,[],width+"×"+height+" "+issues.join(", "));
  }
  async function load(target){
    await p.goto(target);
    await p.waitForFunction(()=>window.sim);
    await p.evaluate(async()=>{
      await document.fonts.ready;
      const tick=sim.rx.advance.bind(sim.rx);
      sim.rx.advance=()=>{};
      window.advance=steps=>{
        for(let i=0;i<steps;i++)tick(.2,"");
        sim.changed();sim.render();
      };
    });
    await press("#sound");
  }
  if(width===320||width===1366){
    // Enter a free physical position while another pilot is talking.
    // Joining must preserve the carrier, traffic and push-to-talk gate.
    await load(new URL("?field=KSQM&flight=departure&wind=320&seed=4",url).href);
    await press("#listen");
    await p.evaluate(()=>{
      sim.rx.mute(true);
      for(let i=0;i<80&&(!sim.w.air.active||!sim.flight.canJoin);i++)advance(1);
      window.beforeJoin=sim;
      window.carrier=sim.w.air.active;
    });
    assert.ok(await p.evaluate(()=>!!carrier&&sim.flight.canJoin));
    await press("#join-btn");
    assert.ok(await p.evaluate(()=>sim===beforeJoin&&!sim.flight.monitoring&&sim.w.air.active===carrier&&
      sim.w.own.phase==="hold"&&!sim.w.air.key()));
    // A direct midfield join with conflicting traffic must still
    // wait. Cancelling the join leaves the observed flight untouched.
    await load(new URL("?field=KSQA&flight=midfield&wind=240&seed=92",url).href);
    await press("#listen");
    await p.evaluate(()=>{sim.rx.mute(true);window.beforeJoin=sim;advance(240);});
    assert.ok(await p.evaluate(()=>sim.flight.monitoring&&!sim.flight.canJoin));
    await press("#join-btn");
    await p.waitForFunction(()=>document.getElementById("join-btn").innerText==="Cancel join");
    assert.ok(!await p.isVisible("#join-now"));
    await p.evaluate(()=>advance(55));
    await p.waitForSelector("#join-now");
    await press("#join-btn");
    assert.ok(await p.evaluate(()=>sim===beforeJoin&&sim.w.own.phase==="observer"));
    await p.waitForSelector("#join-now",{state:"hidden"});
    await press("#join-btn");
    await p.evaluate(()=>advance(55));
    await p.waitForSelector("#join-now");
    await p.locator("#controls").scrollIntoViewIfNeeded();
    await visible("#join-btn","#join-note","#join-now");
    await press("#join-now");
    assert.deepEqual(await p.evaluate(()=>[sim.flight!==beforeJoin.flight,sim.rx.flight===sim.flight,sim.flight.monitoring,
      sim.flight.mission.id,sim.w.tuned,sim.w.seed,sim.w.own.phase]),[true,true,false,"midfield","ctaf",92,"approaching"]);
  }
  // A phone user can also select weather on COM before starting.
  // The active bank starts monitoring. A standby change alone is quiet.
  if(width===320){
    for(const [field,station,method,back] of [
      ["KSQT","awos","quick","ctaf"],["KSQM","atis","swap","ground"],
      ["KSQM","atis","manual","tower"],["KSQT","awos","list","ctaf"]
    ]){
      await load(new URL("?field="+field+"&flight=free&seed=2",url).href);
      if(method==="swap"){
        await press("#standby-frequency");await press('[data-freq="atis"]');
        await p.evaluate(()=>advance(3));
        assert.equal(await p.innerText("#stby-freq"),"127.400");
        assert.ok(await p.evaluate(()=>sim.rx.paused&&!sim.flight.monitoring&&!sim.w.air.received.length));
        await press("#swap");
      }else if(method==="manual"){
        await press('[data-quick="tower"]');
        assert.ok(await p.isVisible("#start"));
        await press("#active-frequency");await p.fill("#dial-input","127400");await press("#dial-enter");
      }else if(method==="list"){
        await press("#frequencies");await press('[data-freq="awos"]');
      }else await press('[data-quick="awos"]');
      await p.evaluate(()=>advance(3));
      assert.ok(await p.evaluate(id=>sim.flight.monitoring&&!sim.rx.paused&&
        sim.w.air.active?.key==="weather."+id,station),field+" "+method);
      await visible("#calls .call:last-child p","#back-freq","#join-btn");
      await press("#back-freq");
      assert.equal(await p.evaluate(()=>sim.w.tuned),back);
      assert.ok(await p.isVisible("#join-btn"));
    }
    console.log("Preflight weather presets, swap, manual entry and station list passed.");
  }
  await load(url.href);
  await press("#preview-call");
  await press("#split-call");
  await press("#split-call");
  await press("#trial summary");
  if(await p.isVisible("#trial-type"))await press("#trial-type");
  await visible("#trial-entry textarea","#trial-entry button");
  await press("#help-wx");
  await p.evaluate(()=>advance(3));
  await visible("#calls .call:last-child p","#back-freq","#join-btn");
  assert.match(await p.innerText("#calls"),/information Bravo.*Wind 320/i);

  // The next weather cycle must not pull a student away from the map.
  const mapY=await p.evaluate(()=>{
    document.getElementById("map").scrollIntoView({block:"center"});
    return scrollY;
  });
  await p.evaluate(()=>advance(200));
  assert.equal(await p.evaluate(()=>scrollY),mapY);
  await visible("#map");
  await press("#back-freq");
  await press("#join-btn");
  await p.waitForFunction(()=>{if(sim.flight.monitoring)advance(1);return !sim.flight.monitoring;});
  await visible("#scratch","#next-step","#ptt","#keyboard");
  await press("#keyboard");
  await visible("#scratch","#next-step","#words","#send");

  // Switching stations should leave the quick-tune keys in place.
  const y=await p.evaluate(()=>{
    document.getElementById("quick-freq").scrollIntoView({block:"center"});
    return scrollY;
  });
  for(const id of ["tower","ground","atis","ground"]){
    await press('[data-quick="'+id+'"]');
    assert.equal(await p.evaluate(()=>scrollY),y);
    assert.equal(await p.evaluate(()=>sim.w.tuned),id);
  }
  await p.close();
  console.log(width+"×"+height+" off-air keyboard, ATIS, join and COM controls passed.");
}
try{
  for(const size of [[320,568],[375,667],[568,320],[667,375],[1366,850]])await exercise(...size);
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
