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
import { reference, courseOf, zulu } from "../js/core/trips/brief.js";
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
  const times = [...p.steps.map(s=>s.where.time),p.end.time];
  assert.ok(times.every((t,i)=>!i || times[i-1]<=t),id+" clock moved backwards");
  const bearing=Math.atan2(g.dest[0]-g.gate[0],g.gate[1]-g.dest[1])*180/Math.PI;
  assert.equal(Math.round((bearing+360)%360),courseOf(r),id+" map course");
  if(id==="capstone") {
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
    const link=new URL(reference(q.ref)[1]);
    assert.ok(["https://www.faa.gov","https://www.ecfr.gov"].includes(link.origin),which);
    if(link.pathname.includes("aim_html"))assert.ok(link.hash,which+" should point to the AIM paragraph");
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
// Reconstruct the arithmetic from the evidence a pilot can actually see.
// This catches a bad figure even if the grader and the saved pick agree.
function flightChecks(p,id) {
  const q=Object.fromEntries(p.steps.map(s=>[s.key,s]));
  const {first,second,alternate}=p.route, end=p.end;
  const leg=end.position==="home"?first:end.position==="alt"?alternate:second;
  const num=v=>Number(String(v).replaceAll(",","").match(/\d+(?:\.\d+)?/)[0]);
  const row=(step,i,j=0)=>num(step.evidence[j].rows[i][1]);
  const minutes=v=>Math.floor(num(v)/100)*60+num(v)%100;
  const expected={};
  if(id==="payload"||id==="capstone") {
    const load=step=>step.evidence[0].rows.reduce(([w,m],[,lb,arm,moment])=>{
      assert.equal(num(lb)*arm,num(moment));
      return [w+num(lb),m+num(moment)];
    },[0,0]);
    expected.weight=load(q.weight)[0];
    const [weight,moment]=load(q.balance),cg=moment/weight;
    expected.balance=Number(cg.toFixed(1));
    assert.ok(expected.weight>2550&&weight<=2550&&cg>=40&&cg<=47);
    assert.ok(q.balance.why.includes(cg.toFixed(1)+" in"),"Show CG rounded once to tenths");
    if(weight===2395)assert.equal(expected.balance,42.6,"42.64509 rounds directly to 42.6");
    const distance=num(q.roll.evidence[0].rows.find(([max])=>num(max)>=weight)[2]);
    assert.equal(num(q.roll.options.find(o=>o.ok).text),distance);
    expected.margin=distance*1.5;
    assert.equal(q.wind.options[0].ok,expected.margin<=row(q.margin,0));
    const ceiling=q.ceiling.evidence[0].rows;
    expected.ceiling=Number(ceiling[0][1].match(/BKN(\d{3})/)[1])*100+num(ceiling[3][1]);
    expected.landing=40-(first+leg)/10;
    assert.equal(end.fuel,q.landing.answer);
    assert.equal(end.time,q.ceiling.where.time+leg/2);
    if(id==="capstone") {
      const correction=q.heading.evidence[0].rows[1][1];
      expected.heading=courseOf(p.route)+(correction.includes("right")?1:-1)*num(correction);
      expected.tripfuel=40-(first+second)/10;
      assert.equal(q.tripfuel.evidence[1].rows[0][1],zulu(q.ceiling.where.time-first/2));
    }
  } else if(id==="headwind") {
    const rate=row(q.reserve,2);
    expected.reserve=rate/2;
    expected.speed=60*first/(q.speed.where.time-q.reserve.where.time);
    const current=q.reserve.where.fuel-rate*first/expected.speed;
    expected.estimate=current-rate*second/row(q.estimate,2);
    const speed=num(q.time.evidence[0].rows.find(([name])=>name===p.route[end.position])[2]);
    expected.time=60*leg/speed;
    assert.ok(Math.abs(end.fuel-(current-rate*leg/speed))<1e-8);
    assert.ok(expected.estimate<12&&end.fuel>12);
  } else if(id==="lights") {
    const via=end.picture[1];
    expected.length=row(q.length,0)-(via==="Echo"?row(q.length,1):0);
    assert.ok(expected.length>=row(q.length,2));
    assert.equal(q.red.evidence[2].picture[1],"hold");
    assert.equal(q.release.evidence[0].picture[1],false);
  } else if(id==="bridge") {
    for(const s of [q.eyes,q.check,q.alert])assert.ok(s.where.unconfirmed,"Map disclosed an unverified fix");
    assert.ok(!q.speed.where.unconfirmed);
    const [depart,now]=q.speed.evidence[0].rows.map(([,v])=>v);
    expected.speed=first*60/(minutes(now)-minutes(depart));
    expected.elapsed=leg*60/expected.speed;
  } else if(id==="weather") {
    const [scan,issued,now]=q.scan.evidence[0].rows.map(([,v])=>minutes(v));
    const radar=picture(q.age.evidence[0].picture);
    assert.doesNotMatch(radar,/AGE \d+/);
    assert.ok(radar.includes(zulu(issued)));
    expected.age=now-issued;
    expected.scan=now-scan;
    expected.use=leg*row(q.use,3)/row(q.use,1);
  } else if(id==="records") {
    expected.due=row(q.due,1)+row(q.due,2)-row(q.due,3);
    assert.ok(expected.due<row(q.annual,3));
    assert.equal(end.tail,q.gauge.where.tail);
  } else if(id==="ridge") {
    expected.da=row(q.da,0)+(row(q.da,1)-row(q.da,2))*row(q.da,3);
    expected.gain=row(q.gain,3)+row(q.gain,4)-row(q.gain,0);
    expected.recheck=row(q.recheck,2)*(row(q.recheck,3)+row(q.recheck,4));
    assert.ok(expected.recheck>=expected.gain);
    expected.eta=60*leg/row(q.eta,end.position==="home"?2:3);
    assert.equal(end.time,q.turn.where.time+expected.eta);
  } else if(id==="airspace") {
    expected.edge=(first+p.route.rim)/2;
    expected.arrival=leg/2;
    const released=q.scope.where.released;
    assert.equal(q.exit.options[0].branch,released?"dest":"home");
    assert.equal(picture(q.scope.evidence[2].picture).includes("TFR"),!released);
    if(end.position==="dest")assert.ok(released);
  } else if(id==="panel") {
    assert.equal(q.control.evidence[0].picture[0],"altitudePanel");
    assert.equal(q.port.evidence[0].picture[0],"pressureLines");
    expected.correct=row(q.correct,2)-row(q.correct,1,1);
    expected.eta=60*leg/row(q.eta,2);
  } else if(id==="night") {
    expected.gate=row(q.gate,0)+row(q.gate,2);
    assert.equal(row(q.go,0),expected.gate);
    assert.equal(q.go.evidence[0].picture[1],4);
    assert.equal(q.path.evidence[0].picture[1],2);
  } else if(id==="forecast") {
    const [,field,top]=q.depth.evidence[0].picture;
    assert.equal(field,row(q.depth,3,1));
    expected.depth=top-field;
    assert.equal(q.melt.evidence[0].picture[0],"temperatures");
    assert.equal(q.lesson.evidence[0].picture[0],"melting");
  } else if(id==="modes") {
    assert.equal(q.ann.where.heading,row(q.turn,0));
    assert.equal(row(q.turn,1),courseOf(p.route));
    expected.turn=Math.abs(row(q.turn,1)-row(q.turn,0));
    expected.clock=row(q.clock,0)*60/row(q.clock,1);
  }
  for(const s of p.steps.filter(s=>!s.options)) {
    assert.ok(Math.abs(s.answer-expected[s.key])<1e-8,`${id}/${s.key} expected ${expected[s.key]}, got ${s.answer}`);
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
      flightChecks(plan,id);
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
