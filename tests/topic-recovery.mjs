// Keep historical misses visible in the record, not in the current recommendation.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const v=readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const core=name=>import("../js/core/"+name+".js?v="+v);
let saved=null;
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>saved,setItem:(_,x)=>{saved=x}};
const {review,get,DAY}=await core("srs");
const {topicList,topicStanding}=await core("progress");
const {lessonState,exportJSON,importJSON}=await core("store");
const {conceptOf,standing}=await core("mastery");
const {QUESTIONS,secKey}=await import("../data/catalog.js?v="+v);
const topic=topicList().find(t=>t.ids.length>=4&&t.ids.length<=8&&!t.ids.some(conceptOf));
const [id,...others]=topic.ids;
for(const k of topic.ids){const [u,p]=secKey(QUESTIONS[k]).split("/");lessonState(u).read.push(p);}
let now=Date.now();
Date.now=()=>now;
const flag=t=>topicStanding(t,now).c;
const answer=(key,ok=true,conf="sure")=>review(key,{ok,conf,now});
assert.equal(flag(topic),"unseen");
answer(id,false,"unsure");
assert.equal(flag(topic),"weak","A single miss is worth a look");
others.forEach(key=>answer(key));
now=get(id).due;
answer(id,false);
assert.equal(flag(topic),"over");
now=get(id).due;
answer(id);
importJSON(exportJSON());
assert.equal(flag(topic),"over","Partial recovery remains visible");
for(let i=0;i<2;i++) {
  now=get(id).due;
  answer(id);
}
assert.equal(topicStanding(topic,now).st.readiness,1);
assert.equal(flag(topic),"building","Lifetime misses cannot make a topic permanently weak");
answer(id,false,"guess");
assert.equal(flag(topic),"weak");
// A topic with a core concept follows that concept's mastery.
const coreTopic=topicList().find(t=>t.ids.some(conceptOf));
const key=coreTopic.ids.find(conceptOf), c=conceptOf(key);
answer(key);
assert.equal(flag(coreTopic),"building");
for(let i=0;i<4;i++){ now=standing(c,now).due; answer(key); }
assert.equal(flag(coreTopic),"strong");
now=standing(c,now).due+200*DAY;
assert.equal(flag(coreTopic),"fading");
answer(key,false,"guess");
assert.equal(flag(coreTopic),"weak");
console.log("Topic flags follow current blind spots and spaced successes.");
