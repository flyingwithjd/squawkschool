import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
const version=readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const load=p=>import("../"+p+".js?v="+version);
const { S,reset }=await load("js/core/store");
const { buildSession,sessionRows,currentSession,SESSION_REVIEW, SESSION_CATCH_UP, moreReviews, extendSession }=await load("js/core/study-session");
const { pagesOf,plan,cpMark,cpState,pageIds,nextStep }=await load("js/core/flow");
const { ORDER }=await load("data/catalog");
const { review, HOUR }=await load("js/core/srs");
const { dueIds }=await load("js/core/progress");
const { conceptOf }=await load("js/core/mastery");
const { byPage }=await load("js/core/flow");
let checked=0;
for(const lid of ORDER) {
  const ls=S().lessons[lid]={read:[]};
  for(const {id} of pagesOf(lid)) {
    const route=buildSession();
    const rows=sessionRows(route);
    assert.ok(rows.length && rows[0].lid===lid && !rows[0].done,lid+"/"+id);
    assert.ok(rows[0].href.endsWith("/"+id) || nextStep().kind==="cp");
    S().studySession=route;
    assert.deepEqual(currentSession(),route);
    assert.equal(new Set(rows.map(r=>r.href)).size,rows.length);
    ls.read.push(id);
    checked++;
  }
}
assert.equal(buildSession().stops.length,0);
// A heavy backlog turns the session into a catch-up, and leftovers stay in the session.
const backlog=n=>{
  reset();
  let k=0;
  for(const [key,list] of Object.entries(byPage())){
    const id=list.find(q=>!conceptOf(q)); if(!id||key.startsWith("gl1/"))continue;
    const [u,p]=key.split("/"); (S().lessons[u]||={read:[]}).read.push(p);
    review(id,{ok:false,conf:"unsure",now:Date.now()-13*HOUR});
    if(++k===n)break;
  }
};
backlog(SESSION_REVIEW);
assert.equal(buildSession().review.length,SESSION_REVIEW);
assert.ok(buildSession().stops.length>0);
backlog(SESSION_CATCH_UP+2);
const scheduled=buildSession();
assert.equal(scheduled.review.length,SESSION_CATCH_UP);
assert.ok(scheduled.catchUp && scheduled.held && !scheduled.stops.length);
S().studySession=scheduled;
assert.deepEqual(currentSession(),scheduled);
assert.match(sessionRows(scheduled)[0].detail,/30 questions left/);
assert.deepEqual(moreReviews(scheduled),[]);
for(const [id] of scheduled.review)review(id,{ok:true,conf:"sure"});
assert.equal(dueIds().length,2);
assert.equal(sessionRows(scheduled)[0].done,true);
assert.equal(sessionRows(scheduled)[0].detail,"Review set complete");
S().studySession=extendSession(scheduled);
assert.equal(currentSession().review.length,SESSION_CATCH_UP+2);
assert.match(sessionRows(S().studySession)[0].detail,/2 questions left/);
// The only trace of a former four-question check may be the draft itself.
reset();
const lid="gl2", key="check2";
const pages=pagesOf(lid);
const read=pages.slice(0,1+pages.findIndex(s=>s.id==="refuel")).map(s=>s.id);
const ls=S().lessons[lid]={read};
const [first,...left]=pageIds(lid,"refuel").slice(0,4);
review(first,{ok:true,conf:"sure"});
ls.checksInProgress={[key]:{end:"refuel",size:4,previous:[{id:first,ok:true}],left,time:Date.now()}};
assert.equal(nextStep().kind,"resume");
assert.equal(sessionRows(buildSession())[0].href,"/lesson/gl2/check2");
cpMark(lid,key,{done:1,n:4,ok:3});
assert.equal(cpState(lid,key).end,"refuel");
assert.ok(plan(lid,pages).find(s=>s.key===key).pages.includes("refuel"));
// A reopened check can still have a previous score or skip. Keep that
// record, but send the learner to their current answers until they finish.
for(const previous of [{skip:1},{done:1,n:3,ok:2}]) {
  reset();
  const unit="gl1", check="check1";
  const lesson=S().lessons[unit]={read:["parts","c172"]};
  cpMark(unit,check,previous);
  review("gl1-02",{ok:true,conf:"sure"});
  const draft={end:"c172",size:3,previous:[{id:"gl1-02",ok:true}],left:["gl1t-01","gl1-16"],time:Date.now()};
  lesson.checksInProgress={[check]:draft};
  const route=buildSession();
  assert.equal(nextStep().href,"/lesson/gl1/check1");
  const row=sessionRows(route)[0];
  assert.equal(row.href,nextStep().href);
  assert.equal(row.done,false);
  assert.match(row.detail,/2 questions left/);
  review("gl1t-01",{ok:true,conf:"sure"});
  assert.match(sessionRows(route)[0].detail,/1 question left/);
  draft.end="invalid";
  assert.equal(sessionRows(route)[0].done,true,"a stale draft cannot reopen a finished stop");
  assert.equal(sessionRows(route)[0].detail,previous.skip ? "Check skipped" : "Finished");
}
S().studySession={...buildSession(),stops:[{lid:"constructor",key:"wrap",minutes:1}]};
assert.equal(currentSession(),null);
console.log(checked+" page starts, one interrupted legacy check, course completion and invalid plan recovery passed.");
