// Run before shipping changes to either the teaching pages or the review bank.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
globalThis.window = { addEventListener() {} };
globalThis.localStorage = { getItem(){return null;}, setItem(){} };
const version = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
const load = p => import("../" + p + ".js?v=" + version);
const { S, importJSON, exportJSON, reset } = await load("js/core/store");
const { isReached, reachedSet, dueIds } = await load("js/core/progress");
const { PATH, REVISIT } = await load("data/path");
const { MISSIONS } = await load("data/course");
const { CONCEPTS, conceptOf } = await load("js/core/mastery");
const { LESSONS, QUESTIONS, secKey, ORDER } = await load("data/index");
const { plan, pagesOf, pageIds, wrapPool, guidedSet, pendingCheck, trackCheck, cpMark, cpState } = await load("js/core/flow");
const { review, HOUR } = await load("js/core/srs");
assert.deepEqual(Object.keys(PATH),ORDER);
const routes=Object.values(REVISIT).flat();
assert.equal(new Set(routes).size,routes.length);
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
      if (s.kind==="cp") assert.ok(s.size<=s.pool);
      const pool=s.kind==="cp"?s.pages.flatMap(p=>pageIds(id,p)):wrapPool(id,pages,!L.includes);
      const ids=guidedSet(id,s,pool,now);
      // Every core concept taught in this stop is asked with its primary question.
      const here=CONCEPTS.filter(c=>s.pages.some(p=>id+"/"+p===c.page));
      assert.deepEqual(ids.slice(0,here.length), here.map(c=>c.qs[0]), id + "/" + s.key);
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
    total+=n;
  }
  assert.ok(mission.stage===4?total===0:total>0,mission.title);
  sizes[mission.stage-1]+=total;
}
for (const c of CONCEPTS) assert.ok(asked.has(c.qs[0]), "Guided path misses core concept "+c.id);
const {transfers} = await load("data/transfer");
for (const [id,row] of Object.entries(transfers)) {
  assert.ok(row && [0,1,3].every(j => row[j]?.trim()), "Missing follow-up for "+id);
  const {entries}=await load("data/application/"+QUESTIONS[id].lesson);
  if (entries[id]) assert.equal(row[2],null,"Do not offer a number bank for "+id);
  else assert.ok(row[2]?.trim(),"Missing alternative for "+id);
  assert.notEqual(row[0], QUESTIONS[id].q, "Repeat prompt for "+id);
  assert.notEqual(row[1],row[2], "Duplicate choices for "+id);
}
assert.equal(Object.keys(S().items).length,asked.size);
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
// An interrupted check survives an export and import.
{
  reset();
  const unit="gl1", stop=plan(unit,pagesOf(unit),false).find(s=>s.key==="check1");
  const pool=stop.pages.flatMap(sid=>pageIds(unit,sid));
  S().lessons.gl1={read:[...stop.pages]};
  const [id,next]=guidedSet(unit,stop,pool,now), result={id,ok:false,conf:"sure"};
  trackCheck(unit,stop,[id,next]).onRecord([result]);
  assert.equal(pendingCheck(unit,stop,pool,now),null,"no actual attempt");
  review(id,{ok:false,conf:"sure",now});
  importJSON(exportJSON());
  const resume=pendingCheck(unit,stop,pool,now);
  assert.deepEqual(resume,{previous:[result],left:[next]});
  assert.ok(!dueIds(now).includes(id) && dueIds(now+12*HOUR).includes(id));
  review(next,{ok:true,conf:"sure",now});
  trackCheck(unit,stop,resume.left,resume).onRecord([...resume.previous,{id:next,ok:true}]);
  assert.equal(cpState(unit,stop.key).ok,1);
}
console.log("Guided pass tested across",ORDER.length,"units. Stage totals:",sizes);
