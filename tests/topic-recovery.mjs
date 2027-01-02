// Keep historical misses visible in the record, not in the current recommendation.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const v=readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const core=name=>import("../js/core/"+name+".js?v="+v);
let saved=null;
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>saved,setItem:(_,x)=>{saved=x}};
const {review,get,DAY}=await core("srs");
const {topicList,classify,stats}=await core("progress");
const {lessonState,exportJSON,importJSON}=await core("store");
const {conceptOf}=await core("mastery");
const {QUESTIONS,secKey}=await import("../data/catalog.js?v="+v);
const topic=topicList().find(t=>t.ids.length>=4&&t.ids.length<=8&&!t.ids.some(conceptOf));
const [id,...others]=topic.ids;
for(const k of topic.ids){const [u,p]=secKey(QUESTIONS[k]).split("/");lessonState(u).read.push(p);}
let now=Date.now();
Date.now=()=>now;
const answer=(key,ok=true,conf="sure")=>review(key,{ok,conf,now});
answer(id,false,"unsure");
assert.equal(classify(topic),"weak","A single miss is worth a look");
others.forEach(key=>answer(key));
now=get(id).due;
answer(id,false);
assert.equal(classify(topic),"over");
now=get(id).due;
answer(id);
importJSON(exportJSON());
assert.equal(classify(topic),"over","Partial recovery remains visible");
for(let i=0;i<2;i++) {
  now=get(id).due;
  answer(id);
}
assert.equal(stats(topic.ids).readiness,1);
assert.equal(classify(topic),"building","One success for the other questions isn't yet strong");
others.forEach(key=>answer(key));
assert.equal(classify(topic),"strong");
for(let i=0;i<6;i++) {
  now=Math.max(...topic.ids.map(key=>get(key).due));
  topic.ids.forEach(key=>answer(key));
}
assert.equal(stats(topic.ids).lapses,2);
assert.equal(stats(topic.ids).mastered,topic.ids.length);
assert.equal(classify(topic),"strong","Lifetime misses cannot make a topic permanently weak");
now=get(id).due+3*DAY;
assert.equal(classify(topic),"fading");
answer(id,false,"guess");
assert.equal(classify(topic),"weak");
console.log("Topic flags follow current blind spots and spaced successes.");
