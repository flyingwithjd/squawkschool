import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
const version=readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const load=p=>import("../"+p+".js?v="+version);
const { S,reset }=await load("js/core/store");
const { buildSession,sessionRows,currentSession,SESSION_REVIEW, SESSION_HEAVY, SESSION_REVIEW_ONLY, moreReviews, extendSession, skipReviews, nextLessons }=await load("js/core/study-session");
const { pagesOf,cpMark,nextStep }=await load("js/core/flow");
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
// A heavy backlog still leaves room for new lessons, and leftovers stay in the session.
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
backlog(2*SESSION_REVIEW+2);
const scheduled=buildSession(), extra=2*SESSION_REVIEW+2-SESSION_HEAVY;
assert.equal(scheduled.review.length,SESSION_HEAVY);
assert.ok(scheduled.stops.length>0 && scheduled.later===extra);
S().studySession=scheduled;
assert.deepEqual(currentSession(),scheduled);
assert.match(sessionRows(scheduled)[0].detail,/20 questions left · Most needed first/);
assert.deepEqual(moreReviews(scheduled),[]);
// The student may skip ahead; skipped reviews stay due.
review(scheduled.review[0][0],{ok:true,conf:"sure"});
const skipped=skipReviews(scheduled);
assert.equal(skipped.review.length,1);
assert.ok(sessionRows(skipped).find(r=>!r.done).lid);
assert.equal(dueIds().length,2*SESSION_REVIEW+1);
for(const [id] of scheduled.review.slice(1))review(id,{ok:true,conf:"sure"});
assert.equal(dueIds().length,extra);
assert.equal(sessionRows(scheduled)[0].done,true);
assert.equal(sessionRows(scheduled)[0].detail,"Review set complete");
S().studySession=extendSession(scheduled);
assert.equal(currentSession().review.length,2*SESSION_REVIEW+2);
assert.match(sessionRows(S().studySession)[0].detail,new RegExp(extra+" questions left"));
const onward=nextLessons(scheduled);
assert.ok(onward.stops.length && onward.review.length===SESSION_HEAVY);
// After the course, reviews fill the session.
backlog(40);
for(const lid of ORDER)S().lessons[lid]={read:pagesOf(lid).map(p=>p.id),fin:1};
assert.equal(buildSession().review.length,SESSION_REVIEW_ONLY);
assert.equal(nextLessons(scheduled),null);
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
console.log(checked+" page starts, course completion and invalid plan recovery passed.");
