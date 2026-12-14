import assert from "node:assert/strict";
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem(){return null},setItem(){}};
const { MISSIONS, STAGE_CHECK }=await import("../data/course.js");
const { QUESTIONS, LESSONS, ORDER }=await import("../data/index.js");
const { drawCheck }=await import("../js/core/check-draw.js");
const { pagesOf }=await import("../js/core/flow.js");
const { reachedSet }=await import("../js/core/progress.js");
const { readFileSync }=await import("node:fs");
const version=readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const { S }=await import("../js/core/store.js?v="+version);
const { buildCoverage }=await import("../data/coverage-src.js");
assert.deepEqual(ORDER.slice().sort(),Object.keys(LESSONS).sort());
const missionOf=new Map();
for (const m of MISSIONS) for (const id of m.units) {
  assert.equal(LESSONS[id].stage,m.stage,id);
  missionOf.set(id,m);
}
const cv=await buildCoverage();
assert.deepEqual(cv.lessons.map(l=>l.lesson),ORDER);
assert.equal(cv.totals.questions,Object.keys(QUESTIONS).length);
for(const read of [[],["parts"],pagesOf("gl1").map(p=>p.id)]) {
  S().lessons.gl1={read};
  assert.equal(reachedSet().size,read.length);
  for(const [k,c] of Object.entries(STAGE_CHECK))for(let trial=0;trial<20;trial++){
    const ids=drawCheck(c);
    assert.equal(new Set(ids).size,c.n);
    assert.equal(ids.length,c.n);
    const counts=new Map();
    for (const id of ids) {
      const u=QUESTIONS[id].lesson;
      assert.ok(c.pool.includes(u));
      const m=missionOf.get(u);
      counts.set(m,(counts.get(m)||0)+1);
    }
    assert.equal(counts.size,k==="s4"?19:6);
    for (const [m,n] of counts) {
      if(k==="s4")assert.equal(n,m.stage===4?6:3);
      else assert.ok(n===6||n===7);
    }
  }
}
console.log("All units reachable once, goals linked and 240 complete exam draws passed");
