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
  await page.goto(process.env.RADIO_URL || "http://127.0.0.1:8765/radio/");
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
  await page.evaluate(()=>window.__rd.scene.addTraffic({id:"cub",nodeId:"rwy_30_mid",label:"Yellow Cub"}));
  await page.getByRole("button",{name:/Yellow Cub .*Runway 30/}).waitFor();
  assert.ok(await page.evaluate(()=>{
    const [a,b]=Array.from(document.querySelectorAll(".fs-traffic"),el=>el.getBoundingClientRect());
    const frame=document.querySelector("#fs-canvas").getBoundingClientRect();
    return [a,b].every(r=>r.left>=frame.left && r.top>=frame.top && r.right<=frame.right && r.bottom<=frame.bottom)
      && (a.bottom<=b.top || b.bottom<=a.top || a.right<=b.left || b.right<=a.left);
  }),"phone traffic tags fit without overlap");
  await tag.click();
  await back.waitFor();
  await page.evaluate(()=>{
    const {scene}=window.__rd;
    scene.animateTraffic([{id:"arrival",path:["rwy_30_td","rwy_30_mid"],removeOnDone:true}]);
    scene.skipAnimation();
  });
  assert.ok(await page.evaluate(()=>!window.__rd.scene.getSpeakerFocus()));
  await page.getByRole("button",{name:/Yellow Cub/}).waitFor();
  assert.equal(await page.locator(".fs-traffic:visible").count(),1);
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
  assert.deepEqual(errors,[]);
  console.log("Radio traffic tags, camera inspection, skip, phone and map framing passed.");
}finally{
  await browser.close();
}
