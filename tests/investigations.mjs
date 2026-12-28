import assert from "node:assert/strict";
import { investigations, subjects, abilities, lookup } from "../data/investigations.js";
import { ACTIVITIES } from "../data/activities.js";
import { ACCIDENTS, ACC_AT } from "../data/accidents.js";
import { LESSONS } from "../data/index.js";
import { mergeSections } from "../js/views/merge-sections.js";
import { PAGE_ORDER } from "../data/order.js";

import { readFileSync } from "node:fs";
const storePath = readFileSync(new URL("../js/core/transfer.js",import.meta.url),"utf8").match(/from "\.\/(store\.js[^"]*)"/)[1];
let disk;
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem(){return disk},setItem(k,v){disk=v}};
const { S, importJSON, exportJSON, reset }=await import("../js/core/"+storePath);
const { history, assess, ready, nextCase, recordCheck }=await import("../js/core/transfer.js");
const { loadModel }=await import("../js/viz/experiment.js");
const { rayHeight }=await import("../js/viz/models-weather.js");

// Each report pauses after the two opening facts. Its exercise must
// select the right lesson pane even if the reader visited another one.
for(const field of ["id","ntsb","url"])assert.equal(new Set(ACCIDENTS.map(a=>a[field])).size,ACCIDENTS.length);
for(const a of ACCIDENTS){
  assert.ok(a.story.length>2 && a.ask.endsWith("?") && a.cause && a.breaks.length, a.id);
  assert.equal(new URL(a.url).hostname,"data.ntsb.gov");
  assert.ok(a.src.includes(a.ntsb),a.id);
  const [page,pane]=a.practice[0].split("/view/");
  assert.ok(a.at.includes(page) && a.practice[1].endsWith("?"),a.id);
  for(const key of a.at){
    assert.ok(ACTIVITIES[key] && ACC_AT[key].includes(a),key);
  }
  if(ACTIVITIES[page].length>1)assert.ok(pane,page);
  assert.ok(ACTIVITIES[page][(pane||1)-1],page);
}

// Keep learners reading the posted times and the entry itself.
const closure=await loadModel("closure"), logbook=await loadModel("logbook");
assert.match(closure.check(0).answer,/before/);
assert.match(closure.check(1).answer,/after/);
assert.match(closure.check(2).answer,/during/);
for(let k=0;k<3;k++){
  assert.doesNotMatch(logbook.check(k).art,/>(SIGNATURE|DATE|CERTIFICATE|—)</);
  assert.doesNotMatch(logbook.check(k).desc,/blank|missing/i);
}

// Neither the smallest nor the middle number should be a shortcut.
for(const id of ["available","directive","escape"]){
  const model=await loadModel(id);
  const value=s=>parseFloat(s.replaceAll(",",""))*(s.includes("overdue")?-1:1);
  const ranks=new Set();
  for(let n=0;n<120;n++){
    const {answer,wrong}=model.check(n);
    ranks.add(wrong.filter(([opt])=>value(opt)<value(answer)).length);
  }
  assert.equal(ranks.size,3,id+" needs plausible answers on both sides");
}

// Nav III CRG Fig 6-23 places white armed GPS to the left of
// green active HDG. Heading, bug and desired track are distinct.
const modes=await loadModel("modes");
const [hold,armed,capture,track]=[0,1,2,3].map(k=>modes.scene({k}));
assert.ok(!hold.art.includes(">GPS<"));
assert.ok(armed.art.includes(">GPS<")&&armed.art.indexOf(">GPS<")<armed.art.indexOf(">HDG<"));
assert.match(armed.art,/fill="#eef2f5"[^>]*>GPS</);
assert.match(armed.art,/fill="#8fe3bf"[^>]*>HDG</);
assert.match(capture.art,/fill="#8fe3bf"[^>]*>GPS</);
assert.ok(!capture.art.includes(">HDG<"));
assert.match(capture.desc,/Heading 090°, heading bug 090°/);
assert.match(track.desc,/Heading 120°, heading bug 090°/);
assert.ok(track.art.includes("rotate(-30)"));
const day=86400000,start=Date.UTC(2026,9,4);
const first=assess(null,1,true,start);
assert.equal(first.due,start+7*day);
const early=assess(first,2,true,start+6*day);
assert.equal(early.due,first.due);
assert.equal(early.delayed,0);
const same=assess(first,1,true,start+7*day);
assert.equal(same.delayed,0);
const fresh=assess(early,3,true,start+7*day);
assert.equal(fresh.delayed,1);
assert.equal(fresh.due,start+28*day);
const helped=assess(first,2,true,start+7*day,true);
assert.equal(helped.delayed,0);
assert.equal(helped.due,start+8*day);
assert.equal(helped.reason,"help");
const miss=assess(first,3,false,first.due-3600000);
assert.equal(miss.due,first.due,"a missed early practice must not delay a scheduled check");
assert.equal(miss.reason,"miss");
const correction=assess(miss,4,true,first.due-3000000);
assert.equal(correction.reason,"miss");
assert.equal(correction.stage,0);
assert.equal(assess(correction,5,true,first.due).reason,"");
recordCheck("keel",13,false,start);
assert.equal(history("keel").misses,1);
assert.deepEqual(ready(start),[]);
assert.deepEqual(ready(start+day),["keel"]);
assert.equal(nextCase("keel"),14);
recordCheck("keel",14,true,start+day);
assert.equal(history("keel").stage,1);
assert.equal(history("keel").delayed,0);
recordCheck("keel",15,true,start+8*day);
assert.equal(history("keel").delayed,1);
const copy=exportJSON();
reset();
assert.equal(history("keel"),null);
importJSON(copy);
assert.equal(history("keel").delayed,1);
for(const broken of [null,12,["keel"],{keel:{due:"x",attempts:4}},{keel:{due:1,variant:-5,attempts:1}}]){
  S().skillChecks=broken;
  assert.equal(history("keel"),null);
  assert.deepEqual(ready(),[]);
}
assert.equal(lookup("constructor"),null);
assert.equal(lookup("__proto__"),null);
assert.equal(recordCheck("__proto__",0,true),undefined);
assert.deepEqual(S().items,{});
assert.deepEqual(S().lessons,{});
assert.ok(Math.abs(rayHeight(90,0)-5363)<25);

let figures=0, questions=0;
for(const {id,name,page,group,ability,pane,lesson} of Object.values(investigations)) {
  assert.ok(subjects[group]&&abilities[ability]&&name);
  const [unit,section]=page.split("/");
  const base=(await import("../data/text/"+unit+".js")).default.sections;
  const extra=LESSONS[unit].textx?(await import("../data/text/x/"+unit+".js")).default.sections:[];
  const text=mergeSections(base,extra,PAGE_ORDER[unit]).find(p=>p.id===section);
  const parts=[].concat(text.viz);
  const slot = parts.findIndex(p=>p.type==="experiment"&&p.opts.id===id);
  assert.ok(slot>=0,page);
  assert.equal(pane,parts.length>1?slot+1:undefined,page);
  assert.equal(lesson,page+(parts.length>1?"/view/"+(slot+1):""),id);
  assert.equal(ACTIVITIES[page].length,parts.length);
  const m=await loadModel(id);
  assert.ok(m.source.length>20);
  const exercise = s=>{
    assert.ok(s.art.length>200 && s.desc.length>10 && s.why.length>25,id);
    assert.ok(!/undefined|NaN|Infinity|<script|onload=/.test(JSON.stringify(s)),id+" invalid data");
    assert.ok(!/width="-|height="-/.test(s.art),id+" bad sizes");
  };
  function enumerate(i,values) {
    if(i===m.controls.length){
      const s=m.scene(values);
      exercise(s);
      assert.ok(s.title?.length,id);
      figures++;
      return;
    }
    const c=m.controls[i];
    const domain=c.values?.map((v,j)=>j) || Array.from({length:1+Math.round((c.max-c.min)/c.step)},(_,j)=>c.min+c.step*j);
    assert.ok(domain.includes(c.start),id+" invalid initial state");
    for(const v of domain)enumerate(i+1,{...values,[c.key]:v});
  }
  enumerate(0,{});
  let previous;
  for(let v=0;v<120;v++) {
    const t=m.check(v);
    exercise(t);
    assert.equal(t.wrong.length,2,id);
    assert.equal(new Set([t.answer,...t.wrong.map(([opt])=>opt)]).size,3,id+" duplicated choices");
    assert.ok(t.wrong.every(([text,why])=>text.length && why.length>10));
    assert.ok(t.ask.length>=20);
    assert.ok(previous!==t.art+t.ask,id+" repeated case");
    previous=t.art+t.ask;
    questions++;
  }
}
assert.equal(Object.keys(investigations).length,28);
console.log("Validated",figures,"control settings and",questions,"generated checks, including delayed practice and backup restoration.");
