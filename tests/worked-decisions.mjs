// Test what a pilot sees before and after “Show reasoning”. A different
// accessible name alone must not make two drawings count as different.
import assert from "node:assert/strict";
import {CASES} from "../data/worked.js";
import {picture} from "../js/viz/worked-art.js";

let count=0;
for(const [key,{art,states}] of Object.entries(CASES)){
  const drawings=new Map();
  for(const [i,s] of states.entries()) for(const reveal of [false,true]){
    const name=key+" · "+s.label+(reveal?" (answer)":" (prompt)");
    const body=picture(art,i,s,reveal).replace(/^<svg [^>]+>/,"");
    assert.ok(!drawings.has(body),name+" repeats "+drawings.get(body));
    drawings.set(body,name);
    ++count;
  }
}

function compare(key,i) {
  const {art,states}=CASES[key],s=states[i];
  const labels=show=>[...picture(art,i,s,show).matchAll(/<text\b[^>]*>(.*?)<\/text>/g)].map(m=>m[1]).join(" ");
  const prompt=labels(false), answer=labels(true);
  return {prompt,answer,before:[prompt,s.alt,s.cue,s.ask].join(" "),after:s.afterAlt};
}

// The two Class D replies differ by who the controller addresses.
const [general,specific]=[0,1].map(i=>compare("gl10/classes",i));
assert.match(general.prompt,/Tower to Aircraft/);
assert.match(specific.prompt,/Tower to N831FW/);
assert.match(general.answer,/Stay outside/);
assert.match(specific.answer,/Two-way contact/);

for(const [i,path] of [8,-4].entries()){
  const {before,answer,after}=compare("fl10/poweron",i);
  const angle=12-path;
  assert.doesNotMatch(before,new RegExp("\\b"+angle+"°"));
  assert.ok(answer.includes("AOA "+angle+"°"));
  assert.ok(after.includes(angle+" degrees"));
}
const stall=compare("fl10/poweroff",1);
assert.match(stall.prompt,/1,500 ft AGL.*1,300 ft MSL/);
assert.doesNotMatch(stall.before,/2,?800/);
assert.match(stall.answer,/2,800 ft MSL/);

// In the tailwind case the roll is given. Apply the same 20% to the total.
const trees=compare("gl6/how",1);
assert.doesNotMatch(trees.before,/2,?160|160 ft/);
const total=1800*1.2;
assert.ok(trees.answer.includes(total.toLocaleString("en-US")+" ft"));
assert.ok(trees.answer.includes((total-2000)+" ft short"));

// Airplane VFR flight to the first landing plus time at normal cruise.
for(const [i,[usable,trip,night]] of [[67,30,false],[55,30,false],[67,30,true],[67,40,false]].entries()){
  const {prompt,before,answer}=compare("rg3/fuel",i);
  const reserve=night?45:30, remaining=usable-trip, extra=remaining-reserve;
  assert.ok(prompt.includes(usable+" min usable") && prompt.includes(trip+" min trip"));
  assert.doesNotMatch(before,/\d+ min(?:utes?)? (?:reserve|short|extra)/);
  assert.ok(answer.includes(remaining+" min left") && answer.includes(reserve+" min reserve"));
  assert.ok(answer.includes(Math.abs(extra)+" min "+(extra<0?"short":"extra")));
}
console.log("PASS ·",count,"worked drawings, radio replies and calculations before and after reveal");
