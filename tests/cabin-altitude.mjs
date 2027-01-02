import assert from "node:assert/strict";
import {airSample} from "../js/viz/hypoxia.js";
import {profile} from "../js/viz/pressurization.js";
import {diagramTest} from "./viz-driver.mjs";
let pressure=Infinity,molecules=72;
for(let a=0;a<=45000;a+=100){
  const {count,oxygen,inHg}=airSample(a);
  assert.ok(inHg<pressure&&count<=molecules);
  assert.ok(Math.abs(count*.21-oxygen)<=.501);
  pressure=inHg;
  molecules=count;
}
assert.equal(airSample(0).inHg.toFixed(2),"6.27");
assert.equal(airSample(13000).inHg.toFixed(2),"3.83");
assert.equal(airSample(45000).inHg.toFixed(2),"0.91");
for(let a=0;a<=30000;a+=100){
  let prev=0;
  for(let n=0;n<=50;n++){
    const p=profile(a,n/50);
    assert(p.alt>=prev-1e-6&&p.alt<=a+1e-6&&p.d<=6.1+1e-6&&p.d>=0);
    assert(Math.abs(p.inside-p.ambient-p.d)<1e-6);
    if(!n&&a>=8000&&a<=28000)assert(Math.abs(p.alt-8000)<1e-6);
    if(n===50||a<=8000)assert(Math.abs(p.alt-a)<1e-6);
    prev=p.alt;
  }
}
assert(Math.abs(profile(28000).inside-10.9)<1e-6);
assert(profile(30000).alt>8000);
await diagramTest(async({open,press,fit})=>{
  const v=await open("gl2/press",".press-section");
  const select=value=>press(v.locator('[data-v="'+value+'"]'));
  const set=a=>v.locator("input").evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event("input",{bubbles:true}));},a);
  const check=async value=>assert.match(await v.locator("svg").getAttribute("aria-label"),value);
  await set(28000);
  await check(/8,000 ft, differential 6.1/);
  for(const mode of ["slow","rapid","expl"]){
    await select(mode);
    if(!process.env.MOTION||mode==="expl"){
      await v.evaluate(el=>new Promise(resolve=>{
        const done=()=>el.dataset.state==="equal"?resolve():requestAnimationFrame(done);done();
      }));
      await check(/28,000 ft, differential 0.0/);
    }
    await fit(v);
    await set(5000);
    await check(/5,000 ft, differential 0.0/);
    assert(await v.locator("[data-v=rapid]").isDisabled());
    await set(28000);
    await check(/8,000 ft, differential 6.1/);
  }
  const o=await open("gl2/oxygen",".cabin-oxygen");
  for(const type of ["pulse","pressure","flow","air","cannula","diluter"]){
    await o.locator("select").selectOption(type);
    await fit(o);
  }
  // Both routes use the same card. Wait for the course-specific scene
  // before touching a slider during navigation.
  const hyp=await open("gl17/hyp",".cabin-oxygen:has(.oxygen-samples)");
  const change=async x=>hyp.locator("input").first().evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event("input",{bubbles:true}));},x);
  const samples=hyp.locator(".oxygen-samples");
  for(const feet of [0,5000,13000,45000]){
    await change(feet);
    const {oxygen,inHg}=airSample(feet);
    assert.equal(await samples.locator('circle[fill="#ffaf39"]').count(),15+oxygen+1);
    assert.ok((await samples.getAttribute("aria-label")).includes(inHg.toFixed(2)));
    await fit(hyp);
  }
  await change(18000);
  assert.match(await hyp.locator(".oxygen-hint").textContent(),/AIM 8-1-2.*20–30 min/);
  await change(20000);
  assert.match(await hyp.locator(".oxygen-hint").textContent(),/AIM 8-1-2.*5–12 min.*Act immediately/);
  assert.doesNotMatch(await hyp.locator(".oxygen-hint").textContent(),/30 min/);
  await fit(hyp);
  await change(21500);
  assert.doesNotMatch(await hyp.locator(".oxygen-hint").textContent(),/30 min/);
  assert.match(await hyp.locator(".oxygen-hint").textContent(),/Next higher table row · 22,000 ft.*no row for 21,500 ft.*5–10 min/);
  assert.equal(await hyp.locator(".oxygen-altitudes .on").count(),0);
  await press(hyp.locator('[data-v="25000"]'));
  assert.equal(await hyp.locator("input").first().inputValue(),"25000");
  assert.match(await hyp.locator(".oxygen-hint").textContent(),/3–5 min/);
  await press(hyp.locator('[data-v="13000"]'));
  await press(hyp.locator('[data-v="31"]'));
  assert.equal(await hyp.locator(".oxygen-time").textContent(),"Last 1 min");
  assert.equal(await hyp.locator('[data-v="31"]').getAttribute("aria-pressed"),"true");
});
