// Run against localhost:8765 with playwright-core. Recreate the Twin Star
// view with an arrival just outside the camera on right downwind.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try {
  const page=await browser.newPage({viewport:{width:1396,height:860}});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e));
  await page.addInitScript(()=>{
    const resume={id:"sqf-inbound",airportId:"KSQT",stepId:"ctaf-downwind",stepIdx:2,
      nodeId:"dw_30",activeFreq:"122.8",intents:[],attempts:[],radioLog:[],tips:[],incursions:0,kb:{}};
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N923EH",resume,mode:"practice"}));
  });
  await page.goto(process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html");
  await page.click("#launch");
  await page.waitForSelector("#fs-canvas canvas");
  await page.evaluate(()=>window.__rd.scene.setTraffic([
    {id:"arrival",nodeId:"short_fin",label:"Skyhawk 509K",role:"traffic3"}
  ]));
  const tag=page.getByRole("button",{name:/View Skyhawk 509K .*Short final 30/});
  await tag.waitFor();
  const mapSymbol=page.locator("#fs-gps-map .rd-traffic circle");
  await mapSymbol.waitFor();
  assert.ok((await mapSymbol.boundingBox()).width>=16);
  assert.ok((await tag.boundingBox()).x<20,"offscreen arrival marked on the correct edge");
  await tag.click();
  const back=page.getByRole("button",{name:"Return to my aircraft"});
  await back.waitFor();
  assert.equal(await page.evaluate(()=>window.__rd.scene.getSpeakerFocus().traffic.id),"arrival");
  assert.ok(await page.isHidden("#fs-spk-pill"),"looking at traffic is not a transmission");
  await back.click();
  assert.ok(await page.evaluate(()=>!window.__rd.scene.getSpeakerFocus()));

  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:320,height:568});
  // Several arrivals project onto the same edge from downwind. On a phone
  // they need more than one column, with space for the scan controls.
  await page.evaluate(()=>{
    const {scene}=window.__rd;
    scene.addTraffic({id:"cub",nodeId:"rwy_30_mid",label:"Yellow Cub"});
    scene.addTraffic({id:"bonanza",nodeId:"final_30",label:"Bonanza 88B"});
    scene.addTraffic({id:"cirrus",nodeId:"final_3mi",label:"Cirrus 62S"});
  });
  await page.getByRole("button",{name:/Yellow Cub .*Runway 30/}).waitFor();
  for(const [width,height,example] of [[390,844],[568,320],[320,568],[320,568,true]]){
    await page.setViewportSize({width,height});
    if(example)await page.click("#fs-hint-btn");
    // Let ResizeObserver update the camera and projected tag positions.
    await page.waitForFunction(()=>{
      const tags=Array.from(document.querySelectorAll(".fs-traffic"),el=>el.getBoundingClientRect());
      const frame=document.querySelector("#fs-canvas").getBoundingClientRect();
      return tags.length===4 && tags.every(a=>a.width>0 && a.left>=frame.left && a.top>=frame.top &&
        a.right<=frame.right && a.bottom<=frame.bottom-60 &&
        tags.every(b=>a===b || a.bottom<=b.top || b.bottom<=a.top || a.right<=b.left || b.right<=a.left));
    });
  }
  assert.deepEqual(await page.locator(".fs-traffic:visible span").allInnerTexts(),["509K","Cub","88B","62S"]);
  await tag.click();
  await back.waitFor();
  assert.equal(await page.locator(".fs-traffic:visible").count(),1);
  await page.evaluate(()=>{
    const {scene}=window.__rd;
    scene.animateTraffic([{id:"arrival",path:["rwy_30_td","rwy_30_mid"],removeOnDone:true}]);
    scene.skipAnimation();
  });
  assert.ok(await page.evaluate(()=>!window.__rd.scene.getSpeakerFocus()));
  await page.getByRole("button",{name:/Yellow Cub/}).waitFor();
  assert.equal(await page.locator(".fs-traffic:visible").count(),3);
  await page.evaluate(()=>window.__rd.scene.setTraffic([]));
  assert.equal(await page.locator(".fs-traffic").count(),0);

  await page.evaluate(()=>window.__rd.scene.setTraffic([
    {id:"fuel-truck",nodeId:"clear_mid",label:"Fuel truck",role:"vehicle",model:"fuelTruck"}
  ]));
  await page.getByRole("button",{name:/Fuel truck/}).click();
  assert.equal(await page.evaluate(()=>window.__rd.scene.getSpeakerFocus().traffic.kind),"fuelTruck");

  // The low-power map also has to keep the aircraft in frame after its call ends.
  assert.ok(await page.evaluate(async()=>{
    const {createMapScene}=await import("./js/map-scene.js");
    const {airport}=window.__rd;
    const box=document.createElement("div");
    box.style.cssText="position:fixed;top:0;left:0;width:300px;height:200px";
    document.body.append(box);
    const map=createMapScene(box,airport);
    map.placeAtNode("hs_30");
    map.setTraffic([{id:"final",label:"Cherokee 412M",nodeId:"final_3mi"}]);
    map.focusSpeaker({trafficId:"final"});
    map.clearSpeakerFocus();
    const view=box.querySelector("svg").viewBox.baseVal;
    const {x,z}=airport.nodes.final_3mi;
    const visible=x>=view.x && x<=view.x+view.width && z>=view.y && z<=view.y+view.height;
    map.destroy();
    box.remove();
    return visible;
  }));
  // Twin Star: the first pilot calls short final while we are holding at
  // A4. Control how long the radio stays keyed, including during Replay.
  await page.setViewportSize({width:1396,height:860});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
  await page.addInitScript(()=>{
    speechSynthesis.speak=u=>{
      u.onstart?.();
      if(!u.text.trim() || window.finishSpeech)u.onend?.();
      else window.utterance=u;
    };
  });
  await page.goto(new URL("?flight=radio-wait",page.url()).href);
  await page.waitForSelector("#fs-canvas canvas");
  const play=page.locator("#fs-listen-next").filter({hasText:"Play call"});
  if(await play.isVisible())await play.click();
  // Verify the rendered view as well as the speaker badge.
  await page.evaluate(async()=>{
    const {PerspectiveCamera}=await import("three");
    const original=PerspectiveCamera.prototype.lookAt;
    PerspectiveCamera.prototype.lookAt=function(...args){
      original.apply(this,args);
      window.cameraPosition=this.position;
    };
  });
  const checkCaller=async()=>{
    await page.waitForSelector("#fs-led.rx");
    await page.waitForFunction(()=>{
      const {scene,state,airport}=window.__rd;
      const focus=scene.getSpeakerFocus(),t=focus?.traffic;
      const {x,y,z}=airport.nodes.short_fin;
      return state.nodeId==="hs_30" && t && t.id===state.lastAtc.trafficId &&
        t.label===state.lastAtc.speaker && t.state.x===x && t.state.y===y && t.state.z===z &&
        window.cameraPosition?.distanceTo(t.wrap.position)<25;
    });
    await page.waitForSelector("[data-look=left]",{state:"hidden"});
    assert.match(await page.innerText("#fs-spk-pill"),/short final 30/i);
  };
  await checkCaller();
  await page.evaluate(()=>{window.finishSpeech=true;window.utterance.onend()});
  await page.waitForFunction(()=>{
    const {scene,step,airport}=window.__rd;
    const {x,z}=airport.nodes.hs_30;
    const p=window.cameraPosition;
    return step.kind==="transmit" && !scene.getSpeakerFocus() && Math.hypot(p.x-x,p.z-z)<20;
  });
  await page.waitForSelector("[data-look=left]");
  await page.evaluate(()=>{window.finishSpeech=false});
  await page.click("#fs-sayagain");
  await checkCaller();
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.click("#fs-spk-pill");
  await page.keyboard.press("r");
  await checkCaller();
  await page.click("[data-fkey=awos]");
  await page.waitForFunction(()=>!window.__rd.scene.getSpeakerFocus());
  assert.deepEqual(errors,[]);
  console.log("Radio traffic tags, inspection, skip, phone, map, short final and replay camera passed.");
}finally{
  await browser.close();
}
