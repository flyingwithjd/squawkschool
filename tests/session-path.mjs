import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
const version=readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const load=p=>import("../"+p+".js?v="+version);
const { S,reset }=await load("js/core/store");
const { buildSession,sessionRows,currentSession }=await load("js/core/study-session");
const { pagesOf,plan,cpMark,cpState,pageIds,nextStep }=await load("js/core/flow");
const { ORDER }=await load("data/catalog");
const { review }=await load("js/core/srs");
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
assert.equal(sessionRows(buildSession())[0].href,"#/lesson/gl2/check2");
cpMark(lid,key,{done:1,n:4,ok:3});
assert.equal(cpState(lid,key).end,"refuel");
assert.equal(plan(lid,pages).find(s=>s.key===key).size,4);
S().studySession={...buildSession(),stops:[{lid:"constructor",key:"wrap",minutes:1}]};
assert.equal(currentSession(),null);
console.log(checked+" page starts, one interrupted legacy check, course completion and invalid plan recovery passed.");
