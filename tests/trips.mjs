// Follow every defensible path for each training flight, including save and
// restore on either side of a branch. No DOM, speech service or server.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { trips, loadTrip } from "../js/core/trips/catalog.js";
import { lookup, abilities } from "../data/investigations.js";
import pageIndex from "../data/pageindex.js";
import { geometry, routeImage } from "../js/viz/trip-chart.js";
import { picture, cover } from "../js/viz/trip-art.js";
import { retryHint } from "../js/core/trips/coaching.js";
import { reference } from "../js/core/trips/brief.js";
let disk;
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem(){return disk},setItem(k,v){disk=v}};
const storeUrl=readFileSync(new URL("../js/core/trips/progress.js",import.meta.url),"utf8").match(/from "\.\.\/(store\.js[^"]*)"/)[1];
const { S, reset, exportJSON, importJSON }=await import("../js/core/"+storeUrl);
const { submit, advance, newTrip, resumeTrip, results, independent, writeTrip, itinerary, tripStatus, tripQueue, isRight, markFor }=
  await import("../js/core/trips/progress.js");
const start=Date.UTC(2026,7,2),day=86400000;
const counts=new Map(),endings=new Set();
const only=new RegExp(process.env.ONLY||".");
const copy=t=>JSON.parse(JSON.stringify(t));
function safe(t,where){
  assert.doesNotMatch(JSON.stringify(t),/NaN|undefined|Infinity|<script|onload=|\\u0000/,where);
}
function inspect(p,id){
  const r=p.route,g=geometry(r);
  safe(p,id);
  assert.equal(new Set(p.steps.map(q=>q.key)).size,p.steps.length,id);
  assert.ok(p.steps.length>=6&&p.steps.length<=14,id);
  assert.deepEqual(new Set(p.steps.map(q=>q.ability)),new Set(Object.keys(abilities)),id);
  const length=(a,b)=>Math.hypot(g[a][0]-g[b][0],g[a][1]-g[b][1])/g.scale;
  assert.ok(Math.abs(length("home","gate")-r.first)<1e-8);
  assert.ok(Math.abs(length("gate","dest")-r.second)<1e-8);
  assert.ok(Math.abs(length("gate","alt")-r.alternate)<1e-8);
  for(const k of ["home","gate","dest","alt"]){
    const [x,y]=g[k];
    assert.ok(x>=20 && x<=340 && y>=20 && y<=208,id+" "+k+" off chart "+[x,y]);
  }
  safe(routeImage(r,p.end),id);
  if(p.end.picture)safe(picture(p.end.picture),id);
  if(id==="capstone") {
    const times = [...p.steps.map(s=>s.where.time),p.end.time];
    assert.ok(times.every((t,i)=>!i || times[i-1]<=t),"Course flight clock moved backwards");
    assert.equal(p.steps.length,14);
    const [ground,tower] = p.steps.filter(q=>q.key.endsWith("call"));
    assert.ok(ground.where.time<tower.where.time && tower.where.time<p.end.time);
    assert.equal(tower.where.fuel,ground.where.fuel-1);
  }
  for(const q of p.steps) {
    const which=id+"/"+q.key;
    assert.ok(q.title&&q.story&&q.ask?.length>10,which);
    const [l,s]=q.lesson.split("/");
    assert.ok(pageIndex.lessons[l]?.some(row=>row[0]===s),which+" "+q.lesson);
    assert.ok(lookup(q.practice),which);
    assert.ok(reference(q.ref)[1].startsWith("https://"),which);
    safe(reference(q.ref),which);
    assert.ok(r[q.where.position]&&q.where.phase&&Number.isInteger(q.where.time),which);
    assert.ok(q.evidence.length>0&&q.evidence.length<=3,which);
    const names=q.evidence.map(d=>d.tab).concat("Map");
    assert.equal(new Set(names).size,names.length,which);
    for(const d of q.evidence) {
      assert.ok(d.title&&d.tab,which);
      if(d.picture) {
        const svg=picture(d.picture);
        safe(svg,which);
        assert.ok(svg.length>250,which+" "+d.picture[0]);
      }
      assert.ok(d.text||d.rows.length,which);
      assert.ok(d.rows.every(row=>row.length===(d.columns?.length||2)),which);
    }
    if(q.options) {
      assert.ok(q.options.length>=3 && q.options.some(o=>o.ok) && q.options.some(o=>!o.ok),which);
      assert.ok(q.options.every(o=>o.text&&o.why?.length>10),which);
      assert.equal(new Set(q.options.map(o=>o.text)).size,q.options.length,which);
      assert.ok(q.options.every(o=>!o.branch||o.ok),which);
    } else {
      assert.ok(q.why&&Number.isFinite(q.answer)&&q.unit&&isRight(q,q.answer),which);
      assert.doesNotMatch(retryHint(id,q,123456),/which numbers belong/,which);
    }
  }
}
function pathsFor(make,id,seed) {
  let paths=0;
  function walk(s,branches={}) {
    const plan=make(seed,branches);
    if(s.finished){
      assert.equal(s.i,plan.steps.length,id);
      assert.equal(s.due,start+7*day);
      assert.ok(Object.values(results(s,plan)).every(([a,b])=>a===b));
      const restored=resumeTrip(id,make,start,{fieldTrips:{[id]:copy(s)}});
      assert.deepEqual(restored,s);
      assert.deepEqual(itinerary(make,restored),plan);
      endings.add(id+"/"+plan.outcome);
      if(seed<6) inspect(plan,id);
      paths++;
      return;
    }
    const q=plan.steps[s.i];
    const ok=q.options ? q.options.map((o,i)=>o.ok?i:-1).filter(x=>x!==-1) : [q.answer];
    for(const x of ok) {
      const a=copy(s);
      assert.ok(submit(a,q,x));
      assert.ok(!submit(a,q,x));
      const b=q.options?.[x]?.branch;
      const route=b ? {...branches,[q.key]:b} : branches;
      const after=make(seed,route);
      // The answer can change later questions. It must not change what
      // the learner just read, the interpretation of a saved pick or a
      // previous decision viewed from the debrief.
      if(b)assert.deepEqual(after.steps.slice(0,a.i+1),plan.steps.slice(0,a.i+1),id+" rewritten history at "+q.key);
      if(seed===0)assert.deepEqual(resumeTrip(id,make,start,{fieldTrips:{[id]:copy(a)}}),a);
      assert.ok(advance(a,after,start));
      walk(a,route);
    }
  }
  walk(newTrip(null,start,seed));
  return paths;
}
function checkRecovery(id,make) {
  let s=newTrip(null,start,0);
  const q=make(0).steps[0],bad=q.options?q.options.findIndex(o=>!o.ok):q.answer+17;
  assert.ok(!advance(s,make(0)));
  assert.ok(!submit(s,q,NaN));
  assert.ok(!submit(s,q,""));
  assert.ok(submit(s,q,bad));
  assert.ok(!advance(s,make(0)));
  writeTrip(id,s);
  s=resumeTrip(id,make,start);
  assert.equal(s.marks[0].pick,bad);
  const fly=(now)=>{
    while(!s.finished) {
      const p=itinerary(make,s),q=p.steps[s.i];
      if(s.i===1)markFor(s,q).help=true;
      const x=q.options?q.options.findIndex(o=>o.ok):q.answer;
      assert.ok(submit(s,q,x));
      const after=itinerary(make,s);
      assert.ok(advance(s,after,now));
      if(s.i<=2)assert.ok(!independent(q,s.marks[s.i-1])||s.i===1&&s.started!==start);
    }
    writeTrip(id,s);
    return s.due;
  };
  const due=fly(start);
  assert.equal(due,start+7*day);
  const snapshot=exportJSON();
  reset();
  importJSON(snapshot);
  assert.deepEqual(resumeTrip(id,make,start),s);
  assert.equal(tripStatus(id,S(),due-1).ready,false);
  assert.equal(tripQueue(due).due[0].id,id);
  s=newTrip(s,due-day);
  assert.equal(fly(due+500),due);
  assert.equal(s.previous,undefined);
  const prev=s.seed;
  s=newTrip(s,due+1000);
  assert.notEqual(s.seed%6,prev%6);
  assert.notEqual(s.seed%6,s.lastSeed%6);
  assert.notEqual(s.seed%3,s.lastSeed%3);
  for(let seed=0;seed<6;seed++) {
    const changed=newTrip({...s,seed},due);
    assert.notEqual(changed.seed%6,seed%6);
    assert.notEqual(changed.seed%3,s.lastSeed%3);
    assert.equal(changed.due,due);
  }
  assert.equal(fly(due+1200),due+1200+7*day);
  assert.ok(s.previous);
  const state={fieldTrips:{[id]:copy(s)}};
  state.fieldTrips[id].marks[1].pick="<script>";
  const resetToHere=resumeTrip(id,make,due,state);
  assert.equal(resetToHere.i,1);
  assert.equal(resetToHere.finished,undefined);
  for(const broken of [null,5,"loaded",{},[],{v:1,marks:[]},{...s,seed:-1},{...s,i:111}]) {
    state.fieldTrips[id]=broken;
    assert.equal(tripStatus(id,state),null);
    assert.equal(resumeTrip(id,make,due,state).i,0);
  }
  reset();
}

for(const {id,group,practice} of trips) {
  if(!only.test(id+" "+group))continue;
  assert.ok(lookup(practice));
  const make=await loadTrip(id);
  assert.equal(typeof make,"function",id);
  safe(cover(id),id);
  let total=0;
  for(let seed=0;seed<12;seed++){
    const paths=pathsFor(make,id,seed);
    assert.ok(paths>=2,id+" needs a genuine choice");
    total+=paths;
  }
  counts.set(id,total);
  checkRecovery(id,make);
}
assert.ok(counts.size>0);
// Prioritize failed skills when follow-ups coincide, then protect
// in-progress work. A first attempt with help stays distinct from a hit.
{
  const before={v:1,i:2,marks:[{},{}],seed:0,lastSeed:0,started:start,finished:start+day,due:start+7*day};
  const baseline={verify:[2,2],compute:[2,2],notice:[1,1],decide:[1,1]};
  const state={fieldTrips:{
    payload:{...before,baseline},
    night:{...before,baseline:{...baseline,decide:[0,1]}},
    weather:{...before,baseline:{...baseline,compute:[1,2]}}
  }};
  const later=start+8*day;
  assert.deepEqual(tripQueue(later,state).due.map(t=>t.id),["night","weather","payload"]);
  state.fieldTrips.payload=newTrip(state.fieldTrips.payload,later);
  assert.equal(tripQueue(later,state).due[0].id,"payload");
}
assert.equal(await loadTrip("__proto__"),undefined);
assert.deepEqual(S().lessons,{});
assert.deepEqual(S().items,{});
assert.equal(S().lab,undefined);
console.log("Validated",counts.size,"trips across",[...counts.values()].reduce((a,b)=>a+b,0),
  "paths over twelve starts each. Checked first attempts, saved branches, clean restarts, chart distances and weekly reviews.");
