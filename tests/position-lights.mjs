import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {positionView} from "../js/viz/poslights.js";
import {lamps,profileProject,trafficProfile} from "../js/viz/traffic-profile.js";

for(let hdg=0;hdg<360;hdg++){
  const {lights}=positionView(hdg);
  const expected=hdg===180?["green","red"]:hdg<=70||hdg>=290?["white"]:[hdg<180?"green":"red"];
  assert.deepEqual(lights,expected);
  const outline=trafficProfile(hdg);
  assert.doesNotMatch(outline,/NaN|Infinity|undefined/);
  // The recessed hubs face us in profile and disappear behind the tread end-on.
  if(hdg%90===0)assert.equal((outline.match(/<ellipse /g)||[]).length,hdg%180?3:0);
  const p=profileProject(hdg);
  if(hdg===180)assert(p(lamps.green)[0]<0&&p(lamps.red)[0]>0);
  if(hdg===0)assert(p(lamps.white)[0]===0);
}
console.log("360 observer aspects passed");
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const f=await open("gl15/poslights",".aspect-lights");
  const svg=f.locator("svg");
  await p.evaluate(()=>document.fonts.ready);
  // The lesson opens on the lights alone and keeps the answer hidden.
  assert.equal(await f.locator(".light-mode").textContent(),"Explore");
  assert.deepEqual((await svg.locator("text").allTextContents()).filter(n=>/^(RED|GREEN|WHITE)$/.test(n)),["GREEN","RED"]);
  assert.equal((await svg.innerHTML()).includes("skyhawk-overhead.webp"),false);
  assert.equal(await f.locator("input").isVisible(),false);
  await press(f.locator(".light-reveal"));
  assert.equal(await f.locator(".caption .big").textContent(),"Toward you");
  await press(f.locator(".light-mode"));
  assert.equal(await f.locator("[data-v=lamps]").textContent(),"Lights only");
  const start=p.url();
  await press(p.locator("[data-nav=tools]").first());
  await p.waitForSelector("main[data-page=tools]");
  await press(p.locator("#page-back"));
  await p.waitForURL(start);
  await f.waitFor();
  assert.equal(await f.locator(".light-mode").textContent(),"Test yourself","A detour keeps the explored view");
  for(const i of ["frame","lamps"]){
    await press(f.locator("[data-v="+i+"]"));
    for(let hdg=0;hdg<360;hdg+=15){
      await f.locator("input").fill(String(hdg));
      assert.deepEqual((await svg.locator("text").allTextContents()).filter(n=>/^(RED|GREEN|WHITE)$/.test(n)),
        positionView(hdg).lights.map(k=>k.toUpperCase()));
      const art=await svg.innerHTML();
      assert.equal(/NaN|Infinity/.test(art),false);
      assert.equal(art.includes("skyhawk-overhead.webp"),true);
      await fit(f);
    }
  }
});
