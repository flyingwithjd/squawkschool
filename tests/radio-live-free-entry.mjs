// No scripted exercise, forced traffic or edited world state. The same
// quiet opening can lead to either the preferred entry or a direct join.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {exampleParts} from "../radio-live/example.js";
import {crossingClear} from "../radio-live/world.js";
import {nextStep} from "../radio-live/guidance.js";
import {sector} from "../radio-live/routes.js";
import {localRunway} from "../radio/data/frequency-calls.js";

function free(field,wind,seed,start="inbound"){
  const s=pilot({field,wind,seed,start,mission:"free"});
  s.air.duration=q=>recordedSeconds(s.w,q);
  return s;
}
function alternative(s){
  const h=s.flight.help();
  assert.match(h.example,/inbound to overfly midfield/);
  assert.match(h.alternative,/direct midfield entry/);
  assert.ok(exampleParts(h.alternative)?.every(Boolean));
  assert.ok(s.w.preview(h.alternative,true).direct);
  return h.alternative;
}
function throughMidfield(s,ft){
  const {w,flight,air}=s,f=w.frame,own=w.own;
  let prior=own.p,crossed=false;
  while((own.p.v-f.center)*f.side<=.12*f.nm){
    if(!air.busy&&w.need!=="listen")s.send();
    prior=own.p;
    s.advance();
    assert.ok(w.now<1000&&!w.done);
    const p=own.p;
    assert.ok(Math.hypot(prior.u-p.u,prior.v-p.v)<.05*f.nm,"Entry jumped");
    if(Math.abs(p.v-f.center)<.75*f.nm){
      assert.equal(p.ft,ft);
      if(ft===1000){
        assert.equal(own.phase,"entry");
        assert.equal(flight.help().title,"Direct midfield entry");
        assert.ok(![...w.planes.values()].some(a=>["arriving","downwind","base","final","crosswind","around"].includes(a.phase)));
      }
    }
    if((prior.v-f.center)*f.side<0&&(p.v-f.center)*f.side>=0){
      assert.ok(Math.abs(p.u)<.05*f.nm);
      crossed=true;
    }
  }
  assert.ok(crossed);
  s.drive(w=>w.need==="report");
  assert.equal(own.phase,"downwind");
  assert.equal(own.p.ft,1000);
  assert.ok(flight.help().example.includes(w.field.side+" downwind "+localRunway(w.field)));
  assert.equal(s.phases.has("teardrop"),ft===1500);
  assert.equal(s.seen.has("on45"),ft===1500);
  s.drive(w=>w.parkings===1);
  assert.ok(s.heard.every(q=>q.who&&!q.own&&q.station==="ctaf"));
  assert.equal(w.retries,0);
}

for(const [field,wind] of [["KSQA",240],["KSQA",60],["KSQT",120],["KSQT",300]]){
  const s=free(field,wind,13),{w}=s;
  const text=alternative(s);
  assert.ok(crossingClear(w));
  assert.ok([...w.planes.values()].some(a=>a.phase==="transit"));
  const other=w.field.side==="left"?"right":"left";
  for(const bad of [text.replace("ten miles","two miles"),text.replace(w.entry.sector,"north"),
    text.replace("two thousand five hundred","one thousand"),text.replace("two thousand five hundred, ",""),
    text.replace("entry","entry at fifteen hundred"),text.replace(w.field.side,other),
    text.replace("full stop",""),text.replace(localRunway(w.field),"Runway three six"),
    text.replace("entry","entry via the forty five"),text.replace("entry","entry, teardrop"),
    text.replace("making a direct","now crossing")])
    assert.ok(w.preview(bad).issue,bad);
  for(const phrase of ["entry at pattern altitude","entry at one thousand","entry at TPA"])
    assert.ok(w.preview(text.replace("entry",phrase),true).direct);
  assert.ok(!w.entry.direct&&w.entry.overhead,"Preview changed the flight");
  assert.ok(s.send(text).direct);
  assert.equal(w.need,"listen");
  assert.match(s.flight.help().detail,/1,000 ft/);
  throughMidfield(s,1000);
}

for(const [field,wind] of [["KSQA",240],["KSQT",120]]){
  // Choosing neither alternate nor amendment preserves the teardrop.
  const normal=free(field,wind,13);
  normal.send();
  throughMidfield(normal,1500);

  // A fresh report from five miles can change the entry. It must
  // describe the actual altitude, not the original 2,500-foot start.
  const update=free(field,wind,13),{w,air}=update;
  const alt=alternative(update),original=w.entry.sector;
  update.send();
  update.until(()=>!air.busy&&w.frame.range(w.own.p)<5.28);
  const nearer=alt.replace("ten miles "+w.entry.sector,"five miles "+sector(w));
  assert.ok(w.preview(nearer).issue);
  const amendment=nearer.replace("two thousand five hundred",String(Math.round(w.own.p.ft/100)*100));
  const reply=update.send(amendment);
  assert.ok(reply.direct&&reply.act==="inboundUpdate");
  throughMidfield(update,1000);

  for(const seed of [1,2]){
    const busy=free(field,wind,seed);
    const h=busy.flight.help();
    assert.doesNotMatch(h.alternative,/direct midfield/);
    const attempt=alt.replace(original,busy.w.entry.sector);
    assert.ok(busy.w.preview(attempt).issue);
    assert.equal(busy.w.need,"inbound");
  }

  // Another pilot is already on the 45 at the second traffic check.
  const changed=free(field,wind,5);
  changed.send(alternative(changed));
  changed.drive(w=>w.need==="reviseEntry");
  assert.ok([...changed.w.planes.values()].some(a=>a.phase==="arriving"));
  assert.ok(changed.w.entry.overhead&&!changed.w.entry.direct);
  const revision=changed.flight.help();
  assert.match(revision.example,/overfly midfield/);
  assert.ok(exampleParts(revision.example)?.every(Boolean));
  assert.deepEqual(nextStep(changed.flight),["Your turn","Announce the revised entry"]);
  assert.equal(changed.send().act,"inboundUpdate");
  throughMidfield(changed,1500);

  // Traffic can also join between PTT and release. The reported
  // position is anchored at key-down, but the conflict is live.
  const interrupted=free(field,wind,5);
  interrupted.advance(field==="KSQA"?30:38);
  const call=alternative(interrupted);
  assert.ok(interrupted.send(call,{issue:true}).issue);
  assert.ok(!crossingClear(interrupted.w)&&!interrupted.w.entry.direct);
  assert.equal(interrupted.w.need,"inbound");
}

// Returning from an actual departure, with the original traffic still
// running, also permits the alternate when the pattern has cleared.
{
  const s=free("KSQT",120,0,"ramp");
  s.drive(w=>w.need==="departure"&&!w.blocked&&!w.ahead);
  s.send(s.flight.help().alternative.replace("straight out","northeastbound"));
  s.drive(w=>w.need==="inbound");
  assert.ok(s.w.entry.returning&&s.w.entry.overhead&&s.phases.has("outbound"));
  s.send(alternative(s));
  throughMidfield(s,1000);
}
console.log("CTAF free entries passed on both ends of both runways, including a departure and return, live conflicts and revised calls.");
