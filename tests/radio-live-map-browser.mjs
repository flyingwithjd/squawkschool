// Mouse, keyboard and real Chrome touch input, plus WebKit layout and taps.
// Serve the site locally and set RADIO_URL to the /radio/ path.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const safari=!!process.env.WEBKIT;
const b=safari?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const errors=[];
async function pageFor(phone){
  const page=await b.newPage({viewport:phone?{width:390,height:844}:{width:1330,height:840},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1});
  page.setDefaultTimeout(9000);
  page.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
  page.on("response",r=>{if(r.status()>=400)errors.push(r.url()+" "+r.status());});
  await page.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.live.v1",JSON.stringify({tail:"N172SP",type:"Skyhawk",overlap:"off"}));
  });
  // Only the isolated test page has these inspection hooks.
  for(const [module,anchor,snippet] of [
    ["main","w=flight.world;","window.sim={w,rx,flight,render,changed,get chart(){return chart;}};"],
    ["metro-chart","layout.tools.push(b);","window.activeEnd=id;window.trackUnderTag=window.renderedTrack;"],
    ["chart","compass(c,w,W,compact);","window.scene={cam,hits,all,W,H,edge,markers,tools:obstacles,avoid:layout.avoid};"]
  ])await page.route("**/radio-live/"+module+".js*",async route=>{
    const r=await route.fetch();
    let body=(await r.text()).replace(anchor,anchor+snippet);
    if(module==="chart")body=body.replace("if(samples.length<2)return;","$&if(own)window.renderedTrack=true;");
    await route.fulfill({response:r,body});
  });
  await page.goto(home+"?field=KSQM&flight=vectors&seed=32&direction=north&wind=110");
  await page.waitForFunction(()=>window.sim&&window.scene);
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
const camera=p=>p.evaluate(()=>({...scene.cam,mode:sim.chart.view}));
const settled=p=>p.waitForFunction(()=>!sim.chart.moving);
const choose=async(p,id)=>{await p.click(id);await settled(p);};
const tick=(p,t,until)=>p.evaluate(({t,until})=>{
  const {w,rx,flight,changed,render,chart}=sim;
  rx.pause();
  const air=w.air;
  let end=air.active?air.active.time+air.duration(air.active):0;
  // Stop at the actual position. Call duration varies by pilot and controller.
  while(w.now<t){
    const b=chart.tracked;
    if(until==="midfield"&&b?.phase==="overhead"&&w.frame.range(b.p)<.3)break;
    if(until==="clear"&&b?.phase==="overhead"&&w.frame.outside(b.p))break;
    if(until==="handoff"&&b?.phase==="leaving")break;
    flight.tick(.125);
    if(air.active&&w.now>=end)air.finish(air.active.serial);
    const next=air.take();if(next)end=w.now+air.duration(next);
  }
  changed();render();chart.draw(.28,true);
},{t,until});
const checkLayout=async(p,allVisible=false)=>{
  const {gap,missed,edge,height,controls,screen,tools}=await p.evaluate(()=>{
    const map=document.getElementById("map").getBoundingClientRect();
    const {hits,all,edge,tools}=scene;
    return {gap:document.documentElement.scrollWidth-window.innerWidth,
      missed:all.filter(a=>!hits.some(h=>h.a===a)).map(a=>a.id),edge:edge.map(b=>b.label),
      tools:tools.every(b=>b.x>=-3&&b.x+b.w<map.width+5&&b.y+b.h<map.height+5),
      controls:document.getElementById("controls").getBoundingClientRect().bottom,screen:window.innerHeight,height:map.height};
  });
  assert.ok(gap<=1,"Horizontal overflow "+gap);
  assert.ok(tools&&height>=115,"Map controls out of range "+height);
  assert.deepEqual(missed,[]);
  if(allVisible)assert.deepEqual(edge,[]);
  if(await p.locator("body.map-open").count())assert.ok(controls<=screen+2,"Radio offscreen "+controls+" "+screen);
};
// Read the label actually drawn on this frame, even after a viewport resize.
const checkRunway=async(p,airborne=false)=>{
  const [displayed,assigned,trackUnderTag]=await p.evaluate(()=>{
    window.activeEnd="";window.renderedTrack=window.trackUnderTag=false;
    sim.chart.draw(0,true);
    return [window.activeEnd,sim.w.field.rw,window.trackUnderTag];
  });
  assert.equal(displayed,assigned);
  if(airborne)assert.ok(trackUnderTag,"The aircraft track obscures the runway tag");
  assert.ok((await p.getAttribute("#map","aria-label")).includes("Runway "+assigned+"."));
};
// Check the departing lead and the hold-short sign at Summit and
// both mirrored Liberty taxiways at the initial and airport zooms.
const checkDeparture=async(page,seed,sizes,field="KSQX",wind=320)=>{
  await page.goto(home+"?field="+field+"&flight=departure&wind="+wind+"&seed="+seed);
  await page.waitForFunction(()=>window.sim&&window.scene);
  await page.evaluate(()=>document.fonts.ready);
  await page.click("#sound");await page.click("#start");
  await page.evaluate(()=>sim.rx.pause());
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>scene.W===document.getElementById("map").clientWidth);
    await settled(page);
    const result=await page.evaluate(()=>{
      sim.chart.draw(0,true);
      const {w}=sim,lead=w.planes.get(w.runway);
      if(w.own.phase!=="hold"||lead?.phase!=="lined")return "Expected an aircraft ahead";
      for(const a of [w.own,lead]){
        const name=a===lead?a.actor.tail:"YOU";
        const tag=scene.hits.find(h=>h.a===a&&h.str?.includes(name));
        if(!tag)return "Missing "+name;
        if(scene.avoid.some(q=>q.str!==tag.str&&q.x<tag.x+tag.w&&tag.x<q.x+q.w&&
            q.y<tag.y+tag.h&&tag.y<q.y+q.h))return name+" obscures traffic, signs or pavement";
      }
    });
    assert.equal(result,undefined,`${field} ${width}px seed ${seed}: ${result}`);
  }
  if(field==="KSQM"){
    await page.evaluate(()=>sim.chart.setView("field"));
    await settled(page);await checkRunway(page);
    const pair=await page.evaluate(()=>{
      const {w}=sim;
      return scene.markers.filter(m=>m.own||m.a.id===w.runway).map(m=>{
        const tag=scene.hits.find(h=>h.a===m.a&&h.str);
        return {x:m.x,y:m.y,r:m.pin?m.r:m.own?m.r+1:m.span*.525,label:tag?.str};
      });
    });
    assert.equal(pair.length,2);
    assert.ok(pair.every(m=>m.label),"Both adjacent flights need a tag");
    const [a,b]=pair;
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r,"A wing or halo covers a neighboring plane");
    return page.evaluate(()=>sim.w.field.rw);
  }
};
const checkNewFlight=async m=>{
  await m.tap("#new");
  await m.tap('[data-start="arrival"]');
  await m.tap('[data-flight="taxi-in"]');
  await m.selectOption("#wind","140");
  for(const [width,height] of [[390,844],[320,568],[375,667],[568,320],[667,375],[740,360],[844,390],[768,1024],[390,844]]){
    await m.setViewportSize({width,height});
    await m.waitForFunction(w=>innerWidth===w,width);
    const issues=await m.evaluate(()=>{
      const problems=[];
      const el=s=>document.querySelector(s),list=el("#flight-options"),box=list.getBoundingClientRect();
      if(list.scrollWidth>list.clientWidth+1)problems.push("horizontal overflow");
      if(el("#wind").getBoundingClientRect().height<44)problems.push("wind selector too short");
      if(box.bottom>el("#new-go").getBoundingClientRect().top)problems.push("action overlaps choices");
      function reachable(sel,bounds={left:0,top:0,right:innerWidth,bottom:innerHeight}){
        const e=el(sel),r=e.getBoundingClientRect();
        if(r.top<bounds.top-1||r.bottom>bounds.bottom+1||r.left<bounds.left-1||r.right>bounds.right+1||
          !e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))problems.push(sel);
      }
      for(const choice of ["#wind","[data-flight=taxi-in]","[data-flight=around]"]){
        el(choice).scrollIntoView({block:"center"});
        reachable(choice,box);
        for(const s of ["#close","#new-go","#random","#sheet-body>.fine"])reachable(s);
      }
      return problems;
    });
    assert.deepEqual(issues,[],`New flight ${width}×${height}: ${issues.join(", ")}`);
  }
  await m.tap("#new-go");
  await m.waitForFunction(()=>sim.flight.mission.id==="taxi-in"&&!document.getElementById("sheet").open);
  const rw=await m.evaluate(()=>sim.w.field.rw);
  assert.match(rw,/^14[LR]$/);
  assert.equal(await m.innerText("#goal"),"Taxi from "+(rw==="14R"?"Hotel":"Echo")+" to the north ramp.");
  assert.match(await m.innerText("#weather"),/140°/);
  await m.tap("#view");await m.tap('[data-view="field"]');await settled(m);await checkRunway(m);
  await m.tap("#new");
  assert.equal(await m.evaluate(()=>document.getElementById("flight-options").scrollTop),0);
  assert.equal(await m.getAttribute('[data-flight="taxi-in"]',"aria-pressed"),"true");
  assert.equal(await m.inputValue("#wind"),"140");
  assert.equal(await m.locator("#sheet-body>.fine").count(),0);
  await m.tap("#close");await m.tap("#start");
  assert.equal(await m.inputValue("#scratch"),"");
  assert.equal(await m.getAttribute("#cc","aria-pressed"),"false");
};
// Freeze an actual long crossing clearance, then check the live receiver and
// the finished caption with Notes open and closed on both phone sizes.
const checkClearance=async m=>{
  await m.setViewportSize({width:320,height:568});
  await m.goto(home+"?field=KSQX&flight=taxi-in&seed=3&wind=140");
  await m.waitForFunction(()=>window.sim&&window.scene);
  await m.evaluate(()=>document.fonts.ready);
  await m.tap("#sound");await m.tap("#start");
  await m.evaluate(()=>{
    const {flight,w,rx,changed,render}=sim;
    while(w.now<120&&!w.done){
      rx.advance(.2,"");
      if(w.air.active?.own&&/cross Runway one four left/i.test(w.air.active.text))break;
      if(!w.air.busy&&!w.pending&&w.need!=="listen")rx.send(flight.help().example);
    }
    rx.pause();changed();render();
  });
  assert.match(await m.innerText("#calls .call:last-child[data-live][data-own] p"),/cross Runway one four left.*hold short/i);
  for(const [width,height] of [[320,568],[390,844]]){
    await m.setViewportSize({width,height});
    await m.waitForFunction(w=>innerWidth===w,width);
    for(const notes of [true,false]){
      if(await m.isVisible("#scratch")!==notes)await m.tap("#pad-toggle");
      const fits=await m.evaluate(()=>{
        const controls=document.getElementById("controls");
        controls.scrollIntoView({block:"nearest"});
        const box=document.getElementById("calls").getBoundingClientRect();
        const row=document.querySelector("#calls .call:last-child").getBoundingClientRect();
        return row.top>=Math.max(0,box.top)-1&&row.bottom<=box.bottom+1&&controls.getBoundingClientRect().bottom<=innerHeight+1;
      });
      assert.ok(fits,`${width}px crossing clearance or controls cut off with Notes ${notes?"open":"closed"}`);
    }
    if(width===320){
      await m.evaluate(()=>{sim.w.air.finish(sim.w.air.active.serial);sim.changed();sim.render();});
      if(await m.isVisible("#keyboard"))await m.tap("#keyboard");
    }
  }
};
try {
  const p=await pageFor(false);
  const map=p.locator("#map");
  const r=await map.boundingBox(),pt={x:Math.round(r.width*.66),y:Math.round(r.height*.58)};
  const start=await camera(p);
  const world=c=>[c.u+(pt.x-r.width/2)/c.k,c.v+(pt.y-r.height/2)/(.9*c.k)];
  await p.mouse.move(r.x+pt.x,r.y+pt.y);await p.mouse.wheel(0,-220);
  await p.waitForFunction(k=>sim.chart.view==="manual"&&scene.cam.k>k,start.k);
  const next=await camera(p);
  assert.ok(next.k>start.k);
  const d=world(start).map((x,i)=>x-world(next)[i]);
  assert.ok(Math.hypot(...d)<1,"Zoom anchor moved "+d);
  await p.mouse.down();await p.mouse.move(r.x+pt.x-170,r.y+pt.y+34,{steps:9});await p.mouse.up();
  // WebKit may coalesce pointer moves into the next animation frame.
  // Wait for the full drag to be painted before measuring its endpoint.
  await p.waitForFunction(({u,k})=>Math.abs((scene.cam.u-u)*k-170)<2,next);
  assert.ok(Math.abs(((await camera(p)).u-next.u)*next.k-170)<2);
  await map.focus();
  await p.keyboard.press("ArrowLeft");
  await p.keyboard.press("Equal");await settled(p);
  assert.ok((await camera(p)).k>next.k);
  await p.keyboard.press("f");await settled(p);
  assert.equal((await camera(p)).mode,"traffic");
  await p.keyboard.press("Home");await settled(p);
  assert.equal((await camera(p)).mode,"follow");
  await choose(p,"#expand");
  assert.ok(await p.isVisible("#sound"));
  await choose(p,"#zoom-in");
  assert.equal((await camera(p)).mode,"follow");
  await p.waitForFunction(()=>document.getElementById("overview").offsetWidth>0);
  await p.locator("#overview").click({position:{x:20,y:34}});
  assert.equal((await camera(p)).mode,"manual");
  await p.keyboard.press("Escape");
  assert.equal(await p.getAttribute("#expand","aria-pressed"),"false");
  await choose(p,"#recenter");
  // On the quiet schedule this pilot calls in at 24 s, then transits.
  await p.click("#sound");await p.click("#listen");await tick(p,27);
  assert.equal(await p.evaluate(()=>sim.chart.tracked),null);
  assert.match(await p.innerText("#callsign"),/Bonanza/i);
  assert.match(await p.innerText("#position"),/south/i);
  assert.equal(await p.locator(".ident.speaking").evaluate(el=>getComputedStyle(el).flexDirection),"row");
  await tick(p,29);
  await choose(p,'#calls [data-follow="tr-bonanza"]');
  assert.equal(await p.evaluate(()=>sim.chart.tracked?.id),"tr-bonanza");
  const initial=await camera(p);
  await tick(p,102,"midfield");
  assert.ok(Math.abs((await camera(p)).u-initial.u)>200,"Camera did not follow the Bonanza");
  assert.match(await p.innerText("#position"),/midfield/i);
  await tick(p,148,"clear");
  assert.match(await p.innerText("#position"),/clear of class D/i);
  assert.match(await p.innerText("#callsign"),/Bonanza/i);
  await tick(p,170,"handoff");
  assert.equal(await p.evaluate(()=>sim.chart.tracked?.phase),"leaving");
  await tick(p,214);await settled(p);
  assert.equal((await camera(p)).mode,"pattern");
  await checkDeparture(p,4,[[986,740]]);
  await p.close();
  console.log("Cursor anchor, keyboard, overview, radio link, follow and handoff passed.");

  const m=await pageFor(true);
  await m.tap("#sound");await m.tap("#listen");await tick(m,29);
  const edge=await m.evaluate(()=>{
    const r=document.getElementById("map").getBoundingClientRect();
    const hit=scene.edge.find(b=>b.a.id==="tr-bonanza");
    return {x:r.left+hit.x+hit.w/2,y:r.top+hit.y+hit.h/2};
  });
  await m.touchscreen.tap(edge.x,edge.y);await settled(m);
  assert.equal((await camera(m)).mode,"track");
  assert.match(await m.innerText("#callsign"),/Bonanza/i);
  await m.tap("#expand");
  await m.waitForFunction(()=>scene.H>400);
  assert.ok(await m.isVisible("#sound"));
  await m.tap("#sound");
  await m.waitForFunction(()=>document.getElementById("sound").getAttribute("aria-pressed")==="false");
  await m.tap("#sound");
  await m.waitForFunction(()=>document.getElementById("sound").getAttribute("aria-pressed")==="true");
  await checkLayout(m);
  if(!safari){
    const cdp=await m.context().newCDPSession(m);
    const box=await m.locator("#map").boundingBox();
    const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2);
    const a=await camera(m);
    const touch=(type,...points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points.map(([x,y],id)=>({x,y,id:id+1}))});
    await touch("touchStart",[x-35,y],[x+35,y]);
    for(let i=1;i<=8;i++)await touch("touchMove",[x-35-i*5,y+i*2],[x+35+i*5,y+i*2]);
    await touch("touchEnd");
    await m.waitForFunction(k=>scene.cam.k>k*1.9,a.k);
    const zoomed=await camera(m);
    assert.equal(zoomed.mode,"manual");assert.ok(Math.abs(zoomed.k/a.k-150/70)<.04);
    assert.ok(Math.abs((a.v-zoomed.v)*zoomed.k*.9-16)<2);
    await touch("touchStart",[x,y]);
    await touch("touchMove",[x+44,y+20]);await touch("touchMove",[x+98,y+25]);await touch("touchEnd");
    await m.waitForFunction(n=>scene.cam.u<n-10,zoomed.u);
    assert.ok(Math.abs(((await camera(m)).u-zoomed.u)*zoomed.k+98)<3);
    assert.equal(await m.evaluate(()=>visualViewport.scale),1);
    console.log("Pinch, two-finger translation and single-finger drag passed.");
  }
  await m.tap("#view");await m.tap('[data-view="traffic"]');await settled(m);
  for(const [width,height] of [[390,844],[320,568],[430,932],[768,1024],[844,390],[740,360],[667,375],[390,844]]){
    await m.setViewportSize({width,height});
    await m.waitForFunction(()=>scene.W===document.getElementById("map").clientWidth);
    await m.evaluate(()=>sim.chart.reset());
    await checkLayout(m,true);
  }
  await m.tap("#expand");await m.tap("#view");
  await m.tap('[data-aircraft="tr-bonanza"]');await settled(m);
  assert.equal((await camera(m)).mode,"track");
  await choose(m,"#zoom-in");assert.equal((await camera(m)).mode,"track");
  await choose(m,"#recenter");await tick(m,46);
  await m.evaluate(()=>{sim.rx.resume();});
  await m.tap("#join-btn");
  await m.waitForFunction(()=>!sim.flight.monitoring);
  await settled(m);await checkLayout(m);
  assert.equal((await camera(m)).mode,"follow");
  // A four-runway layout and the longest ATIS name have to fit with
  // the expand button, wind and runway number on a narrow phone.
  await m.goto(home+"?field=KSQX&flight=taxi&seed=23&wind=310");
  await m.waitForFunction(()=>window.sim&&window.scene);
  await m.evaluate(()=>document.fonts.ready);
  assert.match(await m.innerText("#wx-tune"),/Foxtrot/i);
  assert.match(await m.innerText("#weather"),/32L\s+310°/);
  for(const [width,height] of [[320,568],[360,780],[374,812],[375,667],[390,844],[412,915],[514,820],[515,900],[768,1024],[1024,768],[390,844]]){
    await m.setViewportSize({width,height});
    await m.waitForFunction(()=>scene.W===document.getElementById("map").clientWidth);
    await settled(m);
    await checkLayout(m);
    await checkRunway(m);
    const issues=await m.evaluate(()=>{
      const problems=[];
      const bounds=sel=>document.querySelector(sel).getBoundingClientRect();
      const wx=bounds("#wx-tune");
      for(const sel of [".fieldline h2",".wx>span:nth-child(1)",".wx>span:nth-child(2)","#expand"]){
        const range=document.createRange();
        range.selectNodeContents(document.querySelector(sel));
        const r=sel===".fieldline h2"?range.getBoundingClientRect():bounds(sel);
        if(r.top<wx.bottom&&r.bottom>wx.top&&r.left<wx.right&&r.right>wx.left)
          problems.push(sel+" overlaps ATIS by "+Math.min(wx.right-r.left,r.right-wx.left));
      }
      for(const id of ["start","listen","wx-tune"]){
        const btn=document.getElementById(id);
        if(btn.scrollWidth>btn.clientWidth+1||btn.scrollHeight>btn.clientHeight+1)
          problems.push("cropped "+id);
      }
      return problems;
    });
    assert.deepEqual(issues,[],"Summit Metro "+width+"px "+issues.join(", "));
  }
  await m.tap("#start");
  await m.waitForFunction(()=>!document.getElementById("notepad").hidden);
  await m.locator("#scratch").fill("32L / A C L D / HS 5L");
  await m.tap("#pad-toggle");await m.tap("#pad-toggle");
  assert.equal(await m.inputValue("#scratch"),"32L / A C L D / HS 5L");
  await checkLayout(m);
  await checkNewFlight(m);
  await checkClearance(m);
  console.log("Wind, runway labels, flight choices, Taxi in and mobile crossing captions passed.");
  // The same traffic ID uses the full registration at Liberty and the
  // short one on Butler's CTAF. Pin both traffic draws to that aircraft.
  await m.goto(home+"?field=KSQM&flight=inbound&seed=2&wind=110");
  await m.waitForFunction(()=>window.sim&&window.scene);
  const diamond=m.locator('#contacts [data-aircraft="tr-diamond"]');
  await m.tap("#view");
  assert.equal(await diamond.locator("span").innerText(),"Diamond 2536D");
  await m.tap("#new");await m.tap('[data-field="KSQA"]');await m.selectOption("#wind","60");
  await m.evaluate(()=>{
    const random=Math.random;
    try{Math.random=()=>2/0x100000000;document.getElementById("new-go").click();}
    finally{Math.random=random;}
  });
  await m.tap("#view");
  assert.match(await diamond.getAttribute("aria-label"),/Follow Diamond 36D,/);
  assert.equal(await diamond.locator("span").innerText(),"Diamond 36D");
  // The amber track must pass behind the parallel suffix. On mobile
  // the 23R arrow fits between the Airport button and the Zulu hold.
  await m.goto(home+"?field=KSQX&flight=transit&seed=3&wind=230");
  await m.waitForFunction(()=>window.sim&&window.scene);
  await m.evaluate(()=>document.fonts.ready);
  await m.tap("#sound");await m.tap("#start");
  await m.tap("#view");await m.tap('[data-view="field"]');await settled(m);
  await tick(m,3);
  assert.equal(await m.evaluate(()=>sim.w.field.rw),"23R");
  await checkRunway(m,true);
  await checkDeparture(m,12,[[390,844],[320,568]]);
  const liberty=[];
  for(const wind of [320,140])for(const seed of [4,12])
    liberty.push(await checkDeparture(m,seed,[[390,844],[320,568]],"KSQM",wind));
  assert.deepEqual(liberty.sort(),["14L","14R","32L","32R"]);
  await m.close();
  assert.deepEqual(errors,[]);
  console.log("Phone hit targets, camera presets, eight sizes and joining live traffic passed.");
}finally{await b.close();}
