// A stop can sound like an extra taxiway when "hold" is clipped. Check
// the route independently, then require the actual stop before moving.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {nextStep} from "../radio-live/guidance.js";

const student="skyhawk nine four eight four tango",short="skyhawk eight four tango";
const screenshot="one four left taxi via alpha short of hotel "+student;
function setup(wind=140,seed=0,controls="pilot"){
  const s=pilot({field:"KSQM",mission:"free",controls,tail:"N9484T",wind,seed});
  const {air,w}=s;
  air.duration=q=>recordedSeconds(w,q,1);
  if(seed===3)s.advance(27);
  s.drive(w=>w.need==="limit");
  assert.equal(w.station,"ground");
  assert.equal(w.own.phase,"ramp");
  assert.equal(air.lastOwn.key,"ground.limit");
  assert.equal(air.short,true);
  return s;
}
function issue(s,text,voice){
  const {w,air}=s;
  const n=s.heard.length;
  const p=s.send(text,{issue:true,voice});
  s.until(()=>s.heard.slice(n).some(q=>q.own)&&!air.busy&&!w.pending);
  assert(!w.own.track);
  return p;
}
{
  const s=setup(),{w,flight,air}=s;
  assert.equal(air.lastOwn.text,"Skyhawk Eight Four Tango, Runway one four left, taxi via Alpha, hold short of Hotel.");
  const result=evaluateTransmission(screenshot,{callsign:true,requestRepeat:true,runway:"14L",runwayCritical:true,
    taxiways:["A"],taxiCritical:true,holdTaxiway:"H"},{airport:w.airport,callsign:w.cs,weather:w.weather,voice:true,abbrevAllowed:true,liveID:true});
  assert.deepEqual(result.missingCritical,["Hold short of H"]);
  assert.equal(w.preview(screenshot.replace("short","hold short"),true).act,"limit");
  assert.equal(w.preview(screenshot.replace("alpha short","bravo hold short"),true).reply,"repeatRoute");
  for(const variant of ["alpha and bravo short of hotel","alpha hold short of hotel short of mike",
    "alpha cross runway one four left short of hotel","bravo short of hotel","alpha now onto the grass",
    "alpha hold short of hotel then keep going short of kilo","alpha not holding short of hotel"]){
    const text=screenshot.replace("alpha short of hotel",variant);
    assert(!w.preview(text,true).focus,text);
  }
  for(const text of [screenshot.replace("left","right"),screenshot.replace("one four left ",""),
      screenshot.replace(student,"skyhawk one two three tango"),screenshot.replace(student,"")]){
    const r=w.preview(text,true);
    assert(r.issue&&!r.focus,text);
  }
  assert(!w.readbackTurn);
  assert(w.preview("hold short of Hotel "+short,true).issue);
  const p=issue(s,screenshot,true);
  assert.equal(air.received.at(-1).key,"ground.repeatHold");
  assert.match(p.hint,/Ground copied your route.*Hold short of Hotel/);
  assert.equal(flight.situation,"Taxi instructions");
  assert(!/alfa|alpha/i.test(p.hint));
  assert.match(flight.help().example,/^Hold short of Hotel, Skyhawk Eight Four Tango/);
  assert(/hold/i.test(nextStep(flight).join(" ")));
  assert.equal(w.readbackTurn.keep,"14 left taxi via alpha");
  for(const bad of ["short of hotel","hold short of kilo","holding short of runway 14L","negative","roger",
    "hold short of hotel and cross runway one four left","hold short of hotel then take off","verify hold short of hotel"])
    assert.notEqual(w.preview(bad+" "+short,true).act,"limit",bad);
  assert(w.preview("hold short of hotel",true).issue);
  assert(w.preview("hold short of hotel skyhawk three two echo",true).issue);
  assert.equal(s.send("hold short of hotel "+short,{voice:true}).act,"limit");
  assert(!w.readbackTurn);
}
for(const [wind,seed] of [[140,0],[140,3],[320,0],[320,3]])for(const voice of [true,false]){
  const s=setup(wind,seed,voice?"pilot":"auto"),{w,flight}=s;
  const ok=flight.help().example;
  const utterance=ok.replace("hold short","short");
  assert.equal(w.preview(ok,voice).act,"limit");
  const p=issue(s,utterance,voice);
  assert.equal(w.readbackTurn?.part,"hold",w.field.rw+" "+p.hint);
  const follow="Holding short at "+w.field.exit+", "+short;
  assert.equal(w.preview(follow,voice).act,"limit",follow);
  assert.equal(s.send(flight.help().example,{voice}).act,"limit");
}
{
  const s=setup(),{w,flight,air}=s;
  issue(s,screenshot,true);
  assert(flight.changeStation("tower"));
  assert(flight.changeStation("ground"));
  s.until(()=>!air.busy&&!w.pending);
  assert(w.preview("hold short of hotel "+short,true).issue);
}
console.log("PASS Liberty 14L screenshot, 4 runway ends, voice and typed repairs, no implicit hold or stale carryover");
