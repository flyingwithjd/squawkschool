// The search close-ups share the walkaround geometry. A quick inspection
// must not move a reading bookmark or require the aircraft renderer.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const cases=[
  ["tyre","tread","gl1/walk/view/2/cords","gl1/walk/2"],
  ["brake pads","disc","gl1/subs","gl1/subs/1/wheel"],
  ["brake line","leak","fl1/pre/view/1/gear","fl1/pre"]
];
await diagramTest(async({p,press,fit,width})=>{
  const requested=[];
  p.on("request",r=>requested.push(new URL(r.url()).pathname));
  const record=()=>p.evaluate(()=>localStorage.getItem("ppg.v1"));
  await p.goto(base+"/course");
  const input=p.locator("#cq"),show=p.locator("#clist .concept-show");
  const dialog=p.locator("dialog.concept-dialog"),probe=dialog.locator(".wheel-probe");
  const pic=probe.locator("svg");
  await input.waitFor();
  const before=await record();
  for(const [q,id,page,teach] of cases){
    await input.fill(q);
    await show.waitFor();
    if(q==="tyre") assert.ok(!requested.some(s=>s.endsWith("/wheel-probe.js")));
    await press(show);
    await pic.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await probe.getAttribute("data-check"),id);
    assert.equal(await dialog.locator('a[href^="/lesson"]').getAttribute("href"),"/lesson/"+page);
    assert.equal(await dialog.locator('a[href^="/teach"]').getAttribute("href"),"/teach/"+teach);
    await fit(dialog);
    const alt=()=>pic.getAttribute("aria-label");
    if(id==="leak"){
      assert.match(await alt(),/wet streak/);
      await press(probe.locator('[data-v="dry"]'));
      assert.match(await alt(),/dry/);
      await fit(dialog);
      await press(probe.locator('[data-v="wet"]'));
      assert.match(await probe.innerText(),/before taxi/);
    }else{
      const angle=probe.getByRole("slider");
      const top=async()=>Math.round((await angle.boundingBox()).y);
      const y=await top(),start=await alt();
      const turn=async v=>angle.evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event("input"));},v);
      const hub=pic.locator("[data-bolts]");
      const first=await hub.getAttribute("transform");
      for(const v of [8,21,22,45,90]){
        await turn(v);
        await fit(dialog);
        assert.equal(await angle.getAttribute("aria-valuetext"),v+" degrees");
        assert.ok(Math.abs(await top()-y)<2,"slider moved as the text changed at "+width);
        if(id==="tread"&&v>=22)assert.match(await alt(),/cords/);
      }
      assert.notEqual(await hub.getAttribute("transform"),first);
      if(id==="tread"){
        assert.equal(await pic.locator("[data-patch]").getAttribute("opacity"),"1");
        assert.match(await probe.innerText(),/unairworthy/);
      }else assert.match(await alt(),/caliper stays/);
      await turn(0);
      assert.equal(await alt(),start);
    }
    await p.keyboard.press("Escape");
    await dialog.waitFor({state:"detached"});
    assert.ok(await show.evaluate(el=>el===document.activeElement));
  }
  assert.ok(!requested.some(s=>/\/(three|c172-model|systems3d)\b/.test(s)));
  assert.ok(!requested.some(s=>s.endsWith("/nose-gear.js")));
  const nose=dialog.locator(".viz.nose-gear");
  for(const [term,mode,caption] of [
    ["oleo strut","bump",/links fold/],
    ["nose wheel steering","steer",/Right pedal/],
    ["nose gear shimmy","shimmy",/side to side/]
  ]){
    await input.fill(term);
    await press(show);
    await nose.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await nose.locator('.chip[aria-pressed="true"]').getAttribute("data-v"),mode);
    assert.match(await nose.locator("svg.full").getAttribute("aria-label"),caption);
    assert.equal(await dialog.locator('a[href^="/lesson"]').getAttribute("href"),"/lesson/gl2/airframe/view/2");
    assert.equal(await dialog.locator('a[href^="/teach"]').getAttribute("href"),"/teach/gl2/airframe/2");
    await fit(dialog,44);
    if(width>=768)assert.ok(await dialog.evaluate(el=>el.scrollHeight<=el.clientHeight+1));
    await press(nose.locator(".motion-play button"));
    await p.keyboard.press("Escape");
    await dialog.waitFor({state:"detached"});
    assert.ok(await show.evaluate(el=>el===document.activeElement));
  }
  for(const [term,id] of [["Caliper","disc"],["Tire","tread"],["Brake%20line","leak"]]){
    await p.goto(base+"/glossary?term="+term);
    const btn=p.locator(".grow.hit .concept-show");
    await press(btn);
    await pic.waitFor();
    assert.equal(await probe.getAttribute("data-check"),id);
    await press(dialog.getByRole("button",{name:"Close"}));
    await dialog.waitFor({state:"detached"});
    assert.ok(await btn.evaluate(el=>el===document.activeElement));
  }
  assert.equal(await record(),before);
});
console.log("Tread, brake disc, leak, nose gear and glossary close-ups passed");
