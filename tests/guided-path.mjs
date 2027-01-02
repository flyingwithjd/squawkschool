// Run before shipping changes to either the teaching pages or the review bank.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
globalThis.window = { addEventListener() {} };
globalThis.localStorage = { getItem(){return null;}, setItem(){} };
const version = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
const load = p => import("../" + p + ".js?v=" + version);
const { S, importJSON, exportJSON, reset } = await load("js/core/store");
const { stageQIds, stageProgress, practiceHome, isReached, reachedSet, dueIds } = await load("js/core/progress");
const { PATH, REVISIT, FIRST_LOOK, PREVIOUS_PAGES } = await load("data/path");
const { MISSIONS } = await load("data/course");
const { FIGS } = await load("data/figures");
const { LESSONS, QUESTIONS, secKey, ORDER } = await load("data/index");
const { plan, pagesOf, pageIds, wrapPool, guidedSet, pendingCheck, trackCheck, cpMark, cpState } = await load("js/core/flow");
const { review, HOUR } = await load("js/core/srs");
assert.deepEqual(Object.keys(PATH),ORDER);
const routes=Object.values(REVISIT).flat();
assert.equal(new Set(routes).size,155);
assert.equal(routes.length,155);
for(const [home, ids] of Object.entries(REVISIT))for(const id of ids) {
  assert.equal(LESSONS[QUESTIONS[id].lesson].stage,1);
  assert.ok(LESSONS[home].stage>1 || home==="fl4" && secKey(QUESTIONS[id])==="fl4/exec");
  assert.equal(practiceHome(id),home);
}
const stages = [1,2,3,4];
const freshStageOne = stageQIds(1).length;
assert.deepEqual(stages.map(n=>stageQIds(n).length),[985,705,631,18]);
assert.equal(new Set(stages.flatMap(stageQIds)).size,Object.keys(QUESTIONS).length);
// A fresh student takes each teaching step once. Make a deliberate error
// on each stop so any early blind-spot repeat is caught across unit boundaries.
const asked = new Set(), now = Date.now();
const sizes = [0,0,0,0];
for(const mission of MISSIONS) {
  let total = 0;
  for(const id of mission.units) {
    const L = LESSONS[id];
    const pages = pagesOf(id);
    const steps = plan(id,pages,!!L.prep);
    const read = [];
    S().lessons[id]={ read, total:pages.length };
    assert.deepEqual(steps.filter(s=>s.kind==="sec").map(s=>s.si),pages.map((_,i)=>i));
    let n=0;
    for (const s of steps) {
      if (s.kind==="prep") continue;
      if (s.kind==="sec") { read.push(pages[s.si].id); continue; }
      if (s.kind==="cp") assert.ok(s.size>0 && s.size<=s.pool);
      const pool=s.kind==="cp"?s.pages.flatMap(p=>pageIds(id,p)):wrapPool(id,pages,!L.includes);
      const ids=guidedSet(id,s,pool,now);
      // Every guided check has a teaching sequence. A skipped unit or a
      // different review history may substitute eligible questions below.
      assert.deepEqual(ids, FIRST_LOOK[id]?.[s.key] || [], id + "/" + s.key);
      assert.equal(ids.length,s.size,id+"/"+s.key+" ("+ids.join(", ")+")");
      for(const [i,q] of ids.entries()){
        assert.ok(isReached(q,reachedSet()),q);
        assert.ok(!asked.has(q),"Early repeat "+q);
        if(s.kind==="cp") assert.ok(s.pages.some(p=>id+"/"+p===secKey(QUESTIONS[q])));
        asked.add(q);
        review(q,{ok:i!==0,conf:"sure",now});
      }
      assert.ok(guidedSet(id,s,pool,now+11*HOUR).every(q=>!asked.has(q)),id);
      if(s.kind==="cp"){
        cpMark(id,s.key,{done:1,n:ids.length,ok:ids.length-1});
        assert.equal(cpState(id,s.key).n,ids.length);
      }
      n+=ids.length;
    }
    assert.equal(n,PATH[id].count);
    total+=n;
  }
  assert.equal(total,mission.stage===4?0:20,mission.title);
  sizes[mission.stage-1]+=total;
}
assert.deepEqual(sizes,[120,120,120,0]);
assert.equal(asked.size,360);
const {transfers} = await load("data/transfer");
for (const id of asked) {
  const row = transfers[id];
  assert.ok(row && [0,1,3].every(j => row[j]?.trim()), "Missing follow-up for "+id);
  const {entries}=await load("data/application/"+QUESTIONS[id].lesson);
  if (entries[id]) assert.equal(row[2],null,"Do not offer a number bank for "+id);
  else assert.ok(row[2]?.trim(),"Missing alternative for "+id);
  assert.notEqual(row[0], QUESTIONS[id].q, "Repeat prompt for "+id);
  assert.notEqual(row[1],row[2], "Duplicate choices for "+id);
}
const figures = new Set([...asked].flatMap(id=>QUESTIONS[id].fig || []));
// The expanded set (fx IDs) is extra practice. Every original figure stays on the guided path.
const original = new Set(Object.values(QUESTIONS).filter(q=>!/^fx\d/.test(q.id)).flatMap(q=>q.fig || []));
assert.deepEqual(figures,new Set(Object.keys(FIGS).map(Number).filter(n=>original.has(n))));
assert.equal([...asked].filter(id=>QUESTIONS[id].fig).length,20);
assert.equal(stages.reduce((sum,n)=>sum+stageProgress(n).answered,0),360);
// Someone who starts with a later lesson must only get questions on
// their own reading, even when that lesson normally recalls prior pages.
for (const id of ORDER) {
  reset();
  const pages=pagesOf(id);
  const read=[];
  S().lessons[id]={read,total:pages.length};
  for (const step of plan(id,pages,!!LESSONS[id].prep)) {
    if (step.kind==="sec") { read.push(pages[step.si].id); continue; }
    if (step.kind==="prep") continue;
    const pool=step.kind==="cp" ? step.pages.flatMap(p=>pageIds(id,p)) : wrapPool(id,pages,!LESSONS[id].includes);
    const ids=guidedSet(id,step,pool,now);
    assert(ids.length<=step.size);
    for (const question of ids) {
      const [unit,sid]=secKey(QUESTIONS[question]).split("/");
      assert.equal(unit,id,question);
      assert(read.includes(sid),question);
      review(question,{ok:false,conf:"sure",now});
    }
    const repeat=guidedSet(id,step,pool,now+11*HOUR);
    assert(repeat.every(q=>!ids.includes(q)));
  }
}
reset();
S().lessons.gl1={read:["parts"]};
const first=plan("gl1",pagesOf("gl1"),false).find(s=>s.kind==="cp");
const samples=guidedSet("gl1",first,first.pages.flatMap(sid=>pageIds("gl1",sid)));
assert.ok(samples.every(q=>secKey(QUESTIONS[q])==="gl1/parts"));
// A student from the previous release keeps an answered item home,
// retains an open blind spot and doesn't inherit credit for a changed check.
const q=REVISIT.fl8[0];
const before={n:1,ok:0,last:now,due:now+12*HOUR,h:[{ok:false,c:"sure"}]};
const old={v:1,items:{[q]:before},blind:{[q]:{conf:"sure",k:0}},blindInit:1,lessons:{gl1:{read:["parts"],cp:{check1:{done:1,n:3,ok:3}}}}};
importJSON(JSON.stringify(old));
assert.equal(practiceHome(q),QUESTIONS[q].lesson);
assert.deepEqual(S().items[q],before);
assert.equal(S().blind[q].k,0);
assert.equal(cpState("gl1","check1"),null);
cpMark("gl1","check1",{skip:1});
assert.equal(S().lessons.gl1.priorChecks.check1.ok,3);
const fresh=REVISIT.fl8[1];
const home=practiceHome(fresh);
review(fresh,{ok:true,conf:"sure",now});
importJSON(exportJSON());
assert.equal(practiceHome(fresh),home);
assert.equal(stageQIds(1).length,freshStageOne+1);
// A page correction must not silently lose a blind spot, unlock unrelated
// items, bring a review forward or mark its new page read. Exercise both
// generations of exported progress and a round-trip through current storage.
for (const [id, prior] of Object.entries(PREVIOUS_PAGES)) {
  const [unit,page] = prior.split("/");
  const key = secKey(QUESTIONS[id]);
  assert.ok(key && key !== prior, id);
  assert.ok(pagesOf(unit).some(p => p.id === page), prior);
  for (const recorded of [false,true]) {
    importJSON(JSON.stringify({v:1,items:{[id]:before},blind:{[id]:{conf:"sure",k:0}},blindInit:1,
      ...(recorded ? {reachInit:1, lessons:{[unit]:{read:[page]}}} : {})}));
    const R = reachedSet();
    assert.equal(R.has(key),false,id);
    assert.ok(isReached(id,R),id);
    for (const peer of pageIds(...key.split("/"))) if (peer !== id) assert.equal(isReached(peer,R),false,peer);
    assert.ok(!dueIds(before.due - 1).includes(id));
    assert.ok(dueIds(before.due).includes(id));
    importJSON(exportJSON());
    assert.ok(isReached(id));
    assert.deepEqual(S().items[id],before);
    assert.equal(S().blind[id].k,0);
  }
}
// A fresh test attempt after reading the old page cannot inherit that review.
for (const [id, prior] of Object.entries(PREVIOUS_PAGES)) {
  reset();
  const [unit,page] = prior.split("/");
  S().lessons[unit]={read:[page]};
  review(id,{ok:false,conf:"sure",now,source:"exam"});
  importJSON(exportJSON());
  const due=now+13*HOUR;
  assert.ok(!isReached(id) && !dueIds(due).includes(id),id);
  const [lid,sid] = secKey(QUESTIONS[id]).split("/");
  (S().lessons[lid] ||= {read:[]}).read.push(sid);
  assert.ok(isReached(id) && dueIds(due).includes(id),id);
}
// A student answered the ground question in Check 4 before it moved
// to the run-up page in Check 5. Only the already recorded answer follows.
{
  reset();
  const unit="gl1", stop=plan(unit,pagesOf(unit),false).find(s=>s.key==="check4");
  const pool=stop.pages.flatMap(sid=>pageIds(unit,sid));
  const id="gl1x-25", next="gl1c-13", result={id,ok:true,conf:"sure"};
  assert.ok(!pool.includes(id)&&pool.includes(next));
  S().lessons.gl1={read:[...stop.pages]};
  trackCheck(unit,stop,[id,next]).onRecord([result]);
  assert.equal(pendingCheck(unit,stop,pool,now),null,"no actual attempt");
  review(id,{ok:true,conf:"sure",now});
  // Simulate the earlier export, made before this question moved.
  const oldSave=JSON.parse(exportJSON());
  delete oldSave.state.priorReviews;
  importJSON(JSON.stringify(oldSave));
  const resume=pendingCheck(unit,stop,pool,now);
  assert.deepEqual(resume,{previous:[result],left:[next]});
  assert.ok(!reachedSet().has("gl1/runup"));
  review(next,{ok:true,conf:"sure",now});
  trackCheck(unit,stop,resume.left,resume).onRecord([...resume.previous,{id:next,ok:true}]);
  assert.equal(cpState(unit,stop.key).ok,2);
  assert.equal(S().items[id].n,1);
  assert.ok(!reachedSet().has("gl1/runup"));
}
reset();
review(fresh,{ok:true,conf:"sure",now});
importJSON(exportJSON());
assert.equal(practiceHome(fresh),home);
assert.ok(!reachedSet().has(PREVIOUS_PAGES[fresh]));
console.log("Guided pass tested across 52 units. Stage totals:",sizes,"· all practice IDs unique · timed reviews and saved progress preserved.");
