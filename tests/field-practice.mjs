// Run with node tests/field-practice.mjs. Check eligibility, explanations,
// source resolution and preservation of a learner's existing review schedule.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const storage = new Map();
globalThis.window = {addEventListener(){}};
globalThis.localStorage = {getItem:k=>storage.get(k)??null, setItem:(k,v)=>storage.set(k,v)};
const v = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
const load = path => import(`../${path}.js?v=${v}`);
const { QUESTIONS, ORDER, secKey } = await load("data/index");
const field = Object.values((await load("data/lessons/field")).default).flat();
const { parseSrc } = await load("js/core/reading");
const { pagesOf, pageIds, pickDrill } = await load("js/core/flow");
const { reachedSet, isReached } = await load("js/core/progress");
const { review, canAsk } = await load("js/core/srs");
const { S, exportJSON, importJSON, reset } = await load("js/core/store");

const all = ORDER.flatMap(lid=>pagesOf(lid).map(page=>[lid,page.id]));
const entries = new Set(all.map(parts=>parts.join("/")));
const ids = field.map(q=>q.id);
const topics = new Set();
const stems = new Set();
const clean = text => text.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
for(const q of Object.values(QUESTIONS)) if(q.q&&!field.includes(q)&&!ids.includes(q.id)) stems.add(clean(q.q));
assert.equal(ids.length,170);
assert.equal(new Set(ids).size,ids.length);
assert.equal(field.filter(q=>q.c.length===4).length,17);
for(const q of field){
  const k=secKey(QUESTIONS[q.id]);
  assert.ok(entries.has(k), q.id);
  assert.ok(pageIds(...k.split("/")).includes(q.id), q.id);
  assert.equal(isReached(q.id),false,"hidden until covered "+q.id);
  assert.equal(isReached(q.id,new Set([k])),true,q.id);
  assert.ok(!stems.has(clean(q.q)),q.id);
  stems.add(clean(q.q));
  assert.ok(q.c.length===3||q.c.length===4,q.id);
  assert.equal(new Set(q.c.map(clean)).size,q.c.length,q.id);
  assert.equal(q.a,0,q.id);
  assert.ok(q.why.length>=50 && parseSrc(q.src).length,q.id);
  for (const part of q.src.split(" · ")) assert.ok(parseSrc(part).length,q.id+" "+part);
  topics.add(k);
}
assert.equal(topics.size,151);
for(const ps of all){
  // Introductions and ungraded wrap-ups deliberately have no bank.
  const n=pageIds(...ps).length;
  assert.ok(!n||n>=4,ps.join("/")+" has only "+n+" items");
}
assert.deepEqual(parseSrc("C172S POH §§ 2, 5")[0].secs,[2,5]);
assert.deepEqual(parseSrc("AWC GFA Help · AIM 7-1").map(r=>r.id),["aim7-1","gfa"]);
assert.ok(parseSrc("NASA ASRS")[0].url.includes("asrs.arc.nasa.gov/"));
assert.ok(parseSrc("AC 91-92")[0].url.includes("documentID/1036892"));
const now=Date.now(), [lid,page]=[...topics][0].split("/");
const sid=pageIds(lid,page).find(id=>!ids.includes(id));
S().lessons[lid]={read:[page]};
review(sid,{ok:true, conf:"sure", now});
const old=structuredClone(S().items[sid]);
const saved=exportJSON();
reset();
importJSON(saved);
assert.deepEqual(S().items[sid],old);
assert.deepEqual([...reachedSet()],[lid+"/"+page]);
const newHere=ids.filter(id=>secKey(QUESTIONS[id])===lid+"/"+page);
assert.deepEqual(pickDrill(ids,20,null,now).sort(),newHere.sort());
const id=newHere[0];
const failed=review(id,{ok:false,conf:"sure",now});
assert.ok(failed.due>now);
assert.equal(canAsk(id,failed.due-1),false);
assert.equal(canAsk(id,failed.due),true);
assert.deepEqual(S().items[sid],old);
console.log(`PASS · ${ids.length} new cases on ${topics.size} pages, all sources resolved, previous review preserved`);
