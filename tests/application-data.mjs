// The quiz's optional self-check is separate from the scored question. Test
// the same bank, reading and example selection used by Work it out.
import assert from "node:assert/strict";
import { ORDER, QUESTIONS, secKey } from "../data/index.js";
import { reviewSkill } from "../data/math-review.js";
import { mathIndex } from "../data/math-index.js";

globalThis.window={addEventListener(){},matchMedia(){return {matches:false};}};
const { loadLesson, loadPractice }=await import("../js/views/lesson-content.js");
const { parseSrc }=await import("../js/core/reading.js");

const situations=new Set(),guided=new Set(),math=new Set(),illustrated=new Set(),readings=new Map();
const prompts=new Map(),answers=new Map();
const textKey=s=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function unique(map,value,id){
  const k=textKey(value);
  assert.ok(!map.has(k),id+" duplicates "+map.get(k));
  map.set(k,id);
}
for(const unit of ORDER){
  const {sections}=await loadLesson(unit);
  for(const page of sections) readings.set(unit+"/"+page.id,page);
  const {comparisons,entries,situations:cases,diagrams}=await loadPractice(unit);
  const belongs=id=>assert.equal(QUESTIONS[id]?.lesson,unit,id);
  for(const id of Object.keys(entries)){
    belongs(id);
    assert.ok(comparisons[id]&&!comparisons[id][2],id+" has an input form without a typed comparison");
  }
  for(const [id,[prompt,correct,alternative,why,src]] of Object.entries(comparisons)){
    belongs(id);
    guided.add(id);
    assert.ok(prompt && correct && why,id);
    assert.equal(Boolean(alternative),!entries[id],id);
    assert.notEqual(textKey(correct),textKey(alternative||""),id);
    assert.ok(parseSrc(src||QUESTIONS[id].src).length,id+" missing guided reference");
  }
  for(const [id,row] of Object.entries(cases)){
    belongs(id);
    const [prompt,answer,src]=row;
    assert.equal(reviewSkill(id),undefined,id+" duplicates the calculation activity");
    assert.ok(!situations.has(id));
    situations.add(id);
    assert.ok([2,3].includes(row.length),id);
    assert.ok(prompt.endsWith("?") && prompt.length>=20 && prompt.length<310,id+" prompt");
    assert.ok(answer.length>31 && answer.length<460,id+" answer");
    for(const t of row){
      assert.equal(t,t.trim(),id);
      assert.doesNotMatch(t,/[\n<>]|\[\[|undefined|\bNaN\b/,id);
    }
    unique(prompts,prompt,id);
    unique(answers,answer,id);
    const item=QUESTIONS[id];
    assert.notEqual(textKey(prompt),textKey(item.q),id+" just repeats the original");
    assert.notEqual(textKey(answer),textKey(item.why||""),id+" reuses feedback");
    if(comparisons[id])assert.notEqual(textKey(prompt),textKey(comparisons[id][0]),id+" reuses guided example");
    assert.ok(parseSrc(src||item.src).length,id+" missing self-check reference");
  }
  for(const [page,type,label,ids] of diagrams){
    assert.ok(page && type && label && ids.length,unit+" incomplete figure");
    for(const id of ids){
      belongs(id);
      assert.ok(!illustrated.has(id),id+" duplicate figure");
      illustrated.add(id);
    }
  }
}
const gaps=[];
for(const [id,item] of Object.entries(QUESTIONS)){
  const skill=reviewSkill(id);
  if(skill){
    assert.ok(mathIndex.some(t=>t.id===skill),id+" unknown math technique");
    math.add(id);
  }else if(!situations.has(id))gaps.push(id);
  const page=readings.get(secKey(item));
  assert.ok(page?.body || page?.body2 || page?.first?.text,id+" no reading");
}
console.log(situations.size+" new situations,",math.size+" calculation links,",guided.size+" guided questions,",illustrated.size+" illustrations,",gaps.length+" without follow-up");
assert.equal(gaps.length,0,gaps.slice(0,10).join(", "));
