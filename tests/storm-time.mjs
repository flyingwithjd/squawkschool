// Read the printed times and measure the cursor against the actual hour
// marks. Revising a plan must never advance the briefing clock.
import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
import {timing} from "../js/viz/storm-time.js";

for(const [eta,printed,gap] of [[885,"1445Z",-10],[895,"1455Z",0],[900,"1500Z",5]]){
  for(const updated of [false,true]){
    const t=timing(eta,updated);
    assert.deepEqual([t.issue,t.until,t.eta,t.gap],
      [updated?"1455Z":"1355Z",updated?"1555Z":"1455Z",printed,gap]);
  }
}

await diagramTest(async({p,open,press,fit})=>{
  const visual=await open("gl8/adv",".page-visual");
  const tab=name=>press(visual.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const figure=visual.locator(".storm-time");
  const chart=figure.getByRole("img");
  const button=name=>figure.getByRole("button",{name,exact:true});
  const tap=name=>press(button(name));
  const alt=()=>chart.getAttribute("aria-label");
  const map=()=>chart.locator(".storm-map").innerHTML();
  const note=()=>figure.locator(".explain").textContent();
  const check="Check 1455Z bulletin",back="Back to 1355Z";
  const ask=p.locator(".study-ask");
  const active=name=>button(name).getAttribute("aria-pressed");
  const clock=async(time,offset,updated=false)=>{
    const [a,b,c,x]=await chart.evaluate((svg,time)=>{
      const tags=[...svg.querySelectorAll("text")];
      const at=t=>tags.find(n=>n.textContent===t)?.x.baseVal[0].value;
      return ["1355Z","1455Z","1555Z","Direct ETA "+time].map(at);
    },time);
    assert.ok(b>a);
    assert.equal((x-b)*60/(b-a),offset);
    if(updated) assert.equal(c-b,b-a);
    else assert.equal(c,undefined);
    assert.ok((await chart.textContent()).includes("VALID UNTIL "+(updated?"1555Z":"1455Z")));
    assert.ok((await alt()).includes("Direct crossing ETA "+time));
    await fit(figure,44);
  };

  await visual.locator(".worked-example").waitFor();
  await tab("Convective SIGMET");
  await chart.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const smallest=await chart.locator("text").evaluateAll(tags=>Math.min(...tags.map(t=>{
    const m=t.getScreenCTM();
    return parseFloat(getComputedStyle(t).fontSize)*Math.hypot(m.a,m.b);
  })));
  assert.ok(smallest>=11,"Smallest map label is "+smallest+" px");
  await clock("1445Z",-10);
  assert.match(await alt(),/1355Z.*1455Z.*covers the river/);
  assert.match(await note(),/ten minutes after/);
  assert.ok(await button(check).isDisabled());
  const start=await map();
  await tap("1455Z");
  await clock("1455Z",0);
  assert.equal(await map(),start);
  assert.match(await note(),/just as you reach/);
  await tap("1500Z");
  await clock("1500Z",5);
  assert.equal(await map(),start);
  assert.match(await note(),/five minutes before.*120 kt.*10 NM/);
  await tap("Direct");
  assert.match(await note(),/20 NM.*detour or delay/);
  assert.ok(await button(check).isDisabled());
  assert.doesNotMatch(await alt(),/1555Z/);
  await fit(figure,44);

  await tap("Detour");
  assert.match(await alt(),/proposed detour.*lake/);
  assert.match(await note(),/growth and movement/);
  const detour=await map();
  assert.notEqual(detour,start);
  assert.ok(await button(check).isEnabled());
  await tap(check);
  assert.match(await alt(),/issued 1455Z, valid until 1555Z.*still covers the river/);
  assert.match(await note(),/closer to the lake/);
  assert.notEqual(await map(),detour);
  assert.ok(await button("1445Z").isDisabled());
  await clock("1500Z",5,true);
  await tab("G-AIRMET");
  assert.ok(await visual.locator(".worked-example").isVisible());
  assert.match(await ask.textContent(),/ridge/);
  await tab("Convective SIGMET");
  assert.equal(await active("Detour"),"true");
  await tap(back);
  assert.equal(await map(),detour);
  await tap("1445Z");
  assert.equal(await active("Detour"),"false");
  assert.ok(await button(check).isDisabled());
  await tap("1500Z");
  await tap("Delay");
  assert.match(await alt(),/delayed at home/);
  assert.match(await note(),/fresh briefing/);
  await fit(figure,44);
  await tap(check);
  assert.match(await note(),/outlast/);
  await fit(figure,44);

  // A visit to another page and Back restores the unscored attempt.
  await navigateSchool(p,"/lesson/gl8/brief");
  await p.locator('[data-reading-page="gl8/brief"]').waitFor();
  await p.goBack();
  await chart.waitFor();
  assert.equal(await active("Delay"),"true");
  assert.ok(await button(back).isVisible());
  await clock("1500Z",5,true);
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  assert.match(await ask.innerText(),/1455Z.*1500Z/);
  await press(ask.locator(".answer-toggle"));
  assert.match(await ask.locator(".why-change").innerText(),/pilot just reported a thunderstorm/);
  await press(ask.getByRole("button",{name:"Find in text"}));
  assert.match(await p.locator(".study-focus").innerText(),/Read the expiration/);
});
