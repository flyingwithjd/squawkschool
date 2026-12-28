// BASE=http://127.0.0.1:8765/ WIDTHS=320,390,960,1366 node tests/trips-ui.mjs
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { diagramTest } from "./viz-driver.mjs";
import { trips, loadTrip } from "../js/core/trips/catalog.js";
const selected=trips.filter(t=>new RegExp(process.env.ONLY||".").test(t.group+" "+t.id));
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const path=base+"/flight/trips";
const out=process.env.SHOTS;
if(out)mkdirSync(out,{recursive:true});
const seed=+(process.env.SEED||0);
const earlier=Date.now()-9*86400000;
const state={v:1,created:earlier,lab:{tag:"local untouched"},fieldTrips:{}};
for(const t of selected) state.fieldTrips[t.id]={v:1,seed,i:0,marks:[],started:earlier};
await diagramTest(async({p,press,fit,width})=>{
  const root=p.locator(".trip-lab");
  await p.addInitScript(s=>{
    if(!localStorage.getItem("ppg.v1"))localStorage.setItem("ppg.v1",JSON.stringify(s));
  },state);
  const get=key=>p.evaluate(k=>JSON.parse(localStorage.getItem("ppg.v1"))[k],key);
  await p.goto(path);
  await root.locator(".trip-cards").waitFor();
  assert.equal(await p.locator('link[rel="modulepreload"][href*="/js/core/flight-plan.js"]').count(),0,
    "Trips should not preload the separate flight simulator");
  await p.evaluate(()=>document.fonts.ready);
  await fit(root);
  assert.equal(await root.locator(".trip-card").count(),trips.length);
  if(out)await p.screenshot({path:out+"/trips-"+width+".png"});
  for(const {id} of selected) {
    console.log(width,id);
    const make=await loadTrip(id);
    await press(root.locator('a.trip-card[href="/flight/trips/'+id+'"]'));
    const branches={};
    const plan=()=>make(seed,branches);
    const steps=plan().steps.length;
    for(let i=0;i<steps;i++){
      const q=plan().steps[i];
      const stage=root.locator(".trip-stage");
      await stage.waitFor();
      assert.equal(await root.locator("h2").textContent(),q.title,id);
      await fit(root);
      const doc=root.locator("[data-doc]");
      for(let n=q.evidence.length;n>=0;n--){
        await press(doc.nth(n));
        assert.equal(await doc.nth(n).getAttribute("aria-pressed"),"true");
        await fit(root);
        if(out && (n===0||q.evidence[n]?.picture)) {
          const fig=root.locator(".trip-figure");
          if(await fig.count())await fig.screenshot({path:out+"/"+id+"-"+q.evidence[n].picture[0]+"-"+width+".png"});
        }
      }
      if(i===0) {
        // Use one wrong answer. No skip or automatic credit. Preserve
        // the student’s explanation as plain text in the debrief.
        await press(root.locator(".trip-thought summary"));
        await root.locator("textarea").fill('I would check <img src=no> & "weather".');
        if(q.options){
          await press(root.locator('[data-pick="'+q.options.findIndex(o=>!o.ok)+'"]'));
        } else {
          await root.locator("#trip-input").fill("abc");
          await press(root.locator(".trip-math button"));
          await root.locator("#trip-error").waitFor();
          assert.equal(await root.locator("#trip-input").getAttribute("aria-invalid"),"true");
          await root.locator("#trip-input").fill(q.answer+".");
          await root.locator("#trip-input").press("Enter");
          assert.equal(await root.locator("#trip-next").count(),0);
          assert.equal((await get("fieldTrips"))[id].marks[0]?.first,undefined);
          await root.locator("#trip-input").fill(String(q.answer+110));
          assert.equal(await root.locator("#trip-error").textContent(),"");
          await press(root.locator(".trip-math button"));
        }
        await root.locator(".trip-reply.retry").waitFor();
        assert.equal(await root.locator("#trip-next").count(),0);
        await p.reload();
        await root.locator(".trip-reply.retry").waitFor();
        assert.ok((await root.locator("textarea").inputValue()).includes("<img"));
      }
      if(i===1){
        if(!q.options)await root.locator("#trip-input").fill("12");
        await press(root.locator(".trip-hint"));
        if(!q.options)assert.equal(await root.locator("#trip-input").inputValue(),"12");
        else assert.equal(await root.locator(".trip-reply.worked b").count(),q.options.filter(o=>o.ok).length);
      }
      if(q.options) {
        let good=q.options.findIndex(o=>o.ok);
        if(width>700||process.env.LAST)good=q.options.findLastIndex(o=>o.ok);
        await press(root.locator('[data-pick="'+good+'"]'));
        const b=q.options[good].branch;
        if(b)branches[q.key]=b;
      } else {
        const answer=q.answer.toLocaleString("en-US");
        await root.locator("#trip-input").fill(width<=700&&q.tolerance?answer.replace(".",","):answer);
        await root.locator("#trip-input").press("Enter");
      }
      await root.locator("#trip-next").waitFor();
      assert.equal(await root.locator("img[src=no]").count(),0);
      assert.equal(await stage.locator(".trip-refs a").count(),2);
      await fit(root);
      await press(root.locator("#trip-next"));
    }
    const log=root.locator(".trip-log");
    await log.waitFor();
    assert.equal(await log.locator("details").count(),steps);
    assert.equal(await log.locator("summary b").first().textContent(),"Corrected");
    assert.equal(await log.locator("summary b").nth(1).textContent(),"With help");
    assert.equal(await root.locator(".trip-finish h2").textContent(),plan().outcome);
    await fit(root);
    await press(log.locator("summary").first());
    assert.ok((await log.locator("blockquote").first().textContent()).includes("<img"));
    const first=plan().steps[0];
    if(first.options)assert.ok((await log.locator("details").first().textContent()).includes(first.options.find(o=>!o.ok).why));
    await press(log.locator("summary").last());
    await press(log.locator("[data-review]").first());
    await root.locator("#trip-log").waitFor();
    await fit(root);
    await press(root.locator("#trip-return"));
    await root.locator(".trip-finish").waitFor();
    assert.equal(await log.locator("details[open]").count(),2);
    assert.equal(await log.locator("[data-review]").first().evaluate(el=>el===document.activeElement),true);
    await p.reload();
    await root.locator(".trip-finish").waitFor();
    await press(root.locator("#trip-restart"));
    await root.locator(".trip-stage").waitFor();
    const s=(await get("fieldTrips"))[id];
    assert.notEqual(s.seed%6,seed%6);
    assert.ok(s.baseline&&s.due>Date.now());
    assert.equal(s.marks.length,0);
    assert.equal((await get("lab")).tag,"local untouched");
    await press(root.locator(".trip-back"));
    await root.locator(".trip-cards").waitFor();
  assert.equal(await p.locator('link[rel="modulepreload"][href*="/js/core/flight-plan.js"]').count(),0,
    "Trips should not preload the separate flight simulator");
  }
  assert.deepEqual(await get("items"),{});
  assert.deepEqual(await get("lessons"),{});
});
