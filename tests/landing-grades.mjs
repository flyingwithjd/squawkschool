// Run actual flights through the idle transition, touchdown and rollout.
import assert from "node:assert/strict";
import L from "../landing/flight.js";

function fly(field,pilot=L.demo,directStrike){
  const f=L.initial("final",L.practice(field));
  f.directStrike=directStrike;
  while(!f.ended && f.time<80)L.advance(f,pilot(f),L.dt);
  assert.ok(f.ended,field);
  const report=L.report(f);
  if(f.reason || f.lightningHit){
    assert.deepEqual(Object.keys(report),["failure"]);
    assert.equal(report.failure.letter,f.lightningHit?"—":"F");
    assert.ok(report.failure.title);
    assert.ok(report.failure.text);
    return {f,...report};
  }
  const {approach,landing}=report;
  for(const phase of [approach,landing]){
    if(phase.letter==="—")assert.equal(phase.points,null);
    else {
      assert.ok(Number.isInteger(phase.points) && phase.points>=0 && phase.points<=1000);
      assert.equal(L.scoreLetter(phase.points),phase.letter);
      assert.ok(phase.title && phase.text);
    }
  }
  return {f,approach,landing};
}

const valley=fly("easy"), notch=fly("impossible");
for(const result of [valley,fly("medium"),fly("hard"),notch]){
  assert.match(result.approach.letter,/^A[+-]?$/,result.f.env.name);
  assert.equal(result.landing.letter,"A+");
  assert.equal(result.landing.points,L.score(result.f));
  // Reuse a clean touchdown to check the reference for a long landing.
  const f=result.f, env=f.env, hit={...f.contact,s:env.aim+600};
  const tip=L.grade({...f,contact:hit,impacts:[hit]}).text;
  if(env.cliff)assert.match(tip,/bar on the left, 650 ft/);
  else if(env.cloud)assert.match(tip,/wheel tracks.*hangar/);
  else assert.ok(tip.includes((env.aim+170).toLocaleString('en-US')+' ft'));
}

// Both corrections once capped the landing at B despite a precise touchdown.
for(const [field,seconds,pull] of [["easy",3.4,.2],["medium",5.6,.1]]){
  const {f,approach,landing}=fly(field,f=>f.time<seconds?{turn:0,pull}:L.demo(f));
  assert.ok(f.approach.outside>2 && f.contact.sink<40);
  assert.ok(approach.points<landing.points);
  assert.equal(landing.letter,"A+");
}

// Recover from a stall on final, then set down at about 60 ft/min.
const recovery=fly("easy",f=>{
  const stick=L.demo(f);
  if(!f.hadStall)stick.pull=1;
  else if(f.time>=7 && f.time<14)stick.pull=.45;
  if(f.idle && !f.contact)stick.pull+=.12;
  return stick;
});
assert.ok(recovery.f.approach.stall>0 && !recovery.f.contact.stalled);
assert.equal(recovery.f.landingStall,null);
assert.equal(Math.round(recovery.f.contact.sink),60);
assert.match(recovery.approach.letter,/^D[+-]?$/);
assert.equal(recovery.landing.letter,"A-");

// Only the completed rollout keeps both grades, even when a bounce earns an F.
for(const [pull,reason] of [[-1,"Excessive impact"],[0,""],[1,"Stall at impact"]]){
  const {f,failure,approach,landing}=fly("easy",f=>f.idle?{turn:0,pull}:L.demo(f));
  assert.equal(f.reason,reason);
  assert.equal(f.approach.stall,null);
  assert.equal(f.landingStall>0,reason==="Stall at impact");
  if(reason){
    assert.equal(failure.title,reason);
    continue;
  }
  assert.ok(f.bounces>0);
  assert.deepEqual(approach,valley.approach);
  assert.equal(landing.letter,"F");
  assert.match(landing.text,/severe bounce calls for a go-around/);
}

// An immediate turn catches the inner corner of the slab with the tread.
// Delaying it by an eighth of a second clears the slab but loses the cliff.
const slab=fly("impossible",f=>f.contact?{pull:.25,turn:1}:L.demo(f));
assert.equal(slab.f.impacts[0].sink,notch.f.impacts[0].sink);
assert.equal(slab.failure.title,"Right gear collapse");
const cliff=fly("impossible",f=>f.contact && f.rollTime>=.125?{pull:.25,turn:1}:L.demo(f));
assert.equal(cliff.f.reason,"Over the edge");
assert.equal(cliff.f.impacts[0].sink,notch.f.impacts[0].sink);
assert.equal(cliff.failure.title,"Over the edge");

const trees=fly("hard",()=>({turn:0,pull:0}));
assert.ok(trees.f.treeHit && !trees.f.idle);
assert.equal(trees.failure.title,"Tree strike");

const lightning=fly("hard",L.demo,{time:14,bearing:-.1});
assert.ok(lightning.f.lightningHit);
assert.equal(lightning.failure.title,"Lightning strike");
console.log("Split grades, single failure results, recoveries and unscored lightning passed");
