// node tests/radio-live-confirm.mjs
// The very same words can be either a readback or a question. Query
// even a plausible but *wrong* runway without changing our authority.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {recoveryCalls} from "../radio-live/guidance.js";
import {exampleParts} from "../radio-live/example.js";

function create(mission,seed=9,field="KSQM",wind=320){
  const s=pilot({field,mission,seed,wind,tail:"N172SP",direction:"north"});
  s.air.duration=q=>recordedSeconds(s.w,q);
  return s;
}
let checks=0;
const sideQuestions=["was that left or right","which side?","right or left","which parallel",
  "confirm the left please","verify the side","did you say right","did you want us on the left",
  "the left or the right","was that the right","was that three two left or three two right"];
function check(s,need,questions,act="repeat"){
  const {w,air,flight}=s;
  s.drive(w=>w.need===need);
  const prompt=air.lastOwn,phase=w.own.phase,here={...w.own.p},r=w.surfaceRoute;
  const stationary=w.own.p.ft===0;
  const expected=flight.help().example;
  const model=recoveryCalls(w,flight.help()).find(c=>c.title.startsWith("Check"));
  assert.ok(model&&exampleParts(model.text)?.length,need+" "+JSON.stringify(recoveryCalls(w,flight.help())));
  for(const voice of [true,false]){
    for(const body of [...questions,"was that for us","please clarify that","confirm the last instruction"]){
      const x=w.cs.fullSpoken+", "+body;
      const v=w.preview(x,voice);
      assert.equal(v.act,act,x+" "+JSON.stringify(v));
      checks++;
    }
    if(w.field.parallel){
      for(const query of sideQuestions){
        const x=query+", "+w.cs.fullSpoken;
        assert.equal(w.preview(x,voice).act,act,x+" / "+need);
        checks++;
      }
      // “Right or left” is unresolved even beside an otherwise good
      // readback. It can never trigger taxi, crossing, takeoff or landing.
      assert.ok(w.preview("Right or left, "+expected,voice).issue);
    }
    assert.equal(w.preview(model.text,voice).act,act);
    assert.ok(w.preview("Skyhawk Eight One Six Charlie Mike, "+questions[0],voice).issue);
    assert.ok(w.preview("Confirm the last instruction",voice).issue);
    if(stationary)assert.ok(w.preview(w.cs.fullSpoken+", confirm "+questions[0]+", rolling",voice).issue);
    assert.equal(w.preview("Verify "+expected,voice).act,act);
    assert.equal(w.preview(expected+" Are you sure?",voice).act,act);
  }
  const crossings=r?.crossed.length;
  assert.equal(s.send(w.cs.fullSpoken+", "+questions[0],{voice:true}).act,act);
  assert.equal(w.need,need);
  s.until(()=>air.active?.own);
  assert.ok(air.active.repeat);
  assert.equal(air.active.repeatOf,prompt.serial);
  assert.equal(air.active.instruction,prompt.instruction);
  s.until(()=>!air.busy&&!w.pending);
  assert.equal(w.need,need);
  assert.equal(air.lastOwn,prompt);
  if(stationary){
    assert.deepEqual(w.own.p,here);
    assert.equal(w.own.phase,phase);
    assert.equal(r?.crossed.length,crossings);
    assert.ok(!r?.moving&&!w.own.track);
  }
}
for(const wind of [50,230]){
  const s=create("exit-crossing",44,"KSQX",wind),{w}=s;
  const runway=wind===50?"five left":"two three right";
  const wrong=wind===50?"five right":"two three left";
  check(s,"exitHold",["are we cleared to cross Runway "+wrong+" at Bravo",
    "confirm holding short of Runway "+runway,"did you say cross the runway at Bravo"]);
  assert.match(s.heard.at(-1).text,new RegExp("hold short of Runway "+runway,"i"));
  s.send();
  check(s,"exitCross",["verify the crossing at Bravo","was that a clearance to cross",
    "confirm cross Runway "+wrong+" at Bravo","was that "+runway,
    "are we cleared to cross Runway "+runway+" or "+wrong.split(" ").at(-1)+" at Bravo?",
    "verify the crossing, "+runway+" or "+wrong.split(" ").at(-1)]);
  const request="Cross Runway "+runway+" at Bravo? "+w.cs.fullSpoken;
  assert.equal(w.preview(request).act,"repeat");
  assert.equal(s.send(request).act,"repeat");
  s.until(()=>s.air.active?.own);
  s.until(()=>!s.air.busy&&!w.pending);
  assert.ok(!w.surfaceRoute.moving&&!w.own.track);
  assert.equal(w.need,"exitCross");
  assert.ok(w.preview("Cross "+runway+" or "+wrong.split(" ").at(-1)+" at Bravo, "+w.cs.fullSpoken).issue);
  assert.match(s.heard.at(-1).text,new RegExp("cross Runway "+runway+" at Bravo","i"));
  assert.ok(!w.exitCrossing.crossed);
  assert.equal(w.surfaceRoute.reserved,w.exitCrossing.runway);
  s.send();
  check(s,"taxiRead",["confirm the hold short instruction","which taxiway did you say","verify the taxi route"]);
  s.complete();
}
{
  const s=create("taxi",17);
  check(s,"via",["left or right","confirm the right","say again which side"]);
  assert.match(s.heard.at(-1).text,/runway three two right/i);
  s.complete();
}
{
  const s=create("departure",9);
  check(s,"takeoff",["confirm Runway one four cleared for takeoff","are we cleared for takeoff",
    "was that a takeoff clearance","verify runway three two"],"checkDeparture");
  assert.match(s.heard.at(-1).text,/runway three two/i);
  assert.ok(!s.w.takingOff);
  assert.equal(s.w.preview(s.flight.help().example.replace(/\.$/,"?")).act,"checkDeparture");
  s.complete();
}
{
  const s=create("arrival",2);
  check(s,"land",["are we cleared to land Runway one four","verify landing clearance",
    "confirm Runway three two cleared to land"]);
  assert.ok(!s.w.accepted);
  s.complete();
}
{
  const s=create("delay",4);
  s.drive(w=>w.need==="sequenceQuery");
  assert.equal(s.send(s.w.cs.fullSpoken+", are we cleared for takeoff").act,"confirmHold");
  s.until(()=>s.w.need==="hold"&&!s.air.busy);
  assert.match(s.air.lastOwn.text,/negative, hold short/i);
  assert.equal(s.w.own.phase,"hold");
  s.drive(w=>w.need==="sequenceQuery");
  s.complete();
}
// A pilot can need more time before entering or when already lined up.
// Never accept the rest of an otherwise valid readback and start rolling.
for(const seed of [4,9]){
  const s=create("departure",seed),{w}=s;
  for(const need of seed===4?["lineup","takeoff"]:["takeoff"]){
    s.drive(w=>w.need===need);
    const h=s.flight.help().example;
    assert.equal(w.own.phase,need==="takeoff"&&seed===4?"lined":"hold");
    for(const voice of [true,false])for(const timing of ["we need a few more seconds",
      "we have to wait","we need to finish the run up","we need a little longer","not ready yet"]){
      const combined=h.replace(", Skyhawk",", but "+timing+", Skyhawk");
      assert.ok(w.preview(combined,voice).issue,combined);
      assert.ok(!w.own.track&&!w.takingOff);
    }
    assert.equal(s.send().act,need);
  }
}
for(const field of ["KSQA","KSQT"]){
  const {w}=create("departure",4,field,field==="KSQA"?240:300);
  assert.ok(w.preview(w.field.short+" traffic, "+w.cs.fullSpoken+", verify takeoff clearance, "+w.field.short).issue);
}
// A runway report is information only. Asking which runway was
// assigned is a different request, especially between parallel runways.
for(const [field,mission,wind] of [["KSQM","taxi",140],["KSQM","delay",320],
    ["KSQX","taxi",230],["KSQX","exit-crossing",50]]){
  const s=create(mission,17,field,wind),{w,air}=s;
  const name=w.field.short+" "+w.station+", "+w.cs.fullSpoken+", ";
  const requests=["which runway in use","which runway is in use","what's the active?",
    "say runway in use","which runway are you using","what runway are we using",
    "which runway are you landing","which runway are you departing","which runway for departures",
    "confirm the active runway","can you advise which runway you are using"];
  for(const voice of [true,false]){
    for(const words of requests){
      assert.deepEqual(w.preview(name+words,voice),{act:"service",line:"active"},name+words);
      checks++;
    }
    assert.ok(w.preview("Which runway in use",voice).issue);
    assert.ok(w.preview(name+"which runway were we cleared to cross?",voice).issue);
    assert.equal(w.preview(name+"good evening",voice).line,"hello2");
  }
  const need=w.need,here={...w.own.p};
  assert.equal(s.send(name+"which runway in use").line,"active");
  s.until(()=>air.active?.own);
  assert.equal(air.active.instruction,w.station+".active");
  s.until(()=>!air.busy);
  assert.equal(w.need,need);
  assert.deepEqual(w.own.p,here);
  assert.ok(!w.own.track&&!w.takingOff&&!air.lastOwn);
}
{
  const s=create("exit-crossing",44,"KSQX",230),{w,air}=s;
  s.drive(w=>w.need==="exitCross");
  const order=air.lastOwn,id=w.cs.fullSpoken+", ";
  for(const question of ["which runway?","what runway?","which runway did you say to cross","which runway are we cleared to cross",
      "what runway do we cross at Bravo","which runway are we holding short of"]){
    for(const voice of [true,false]){
      assert.equal(w.preview(id+question,voice).act,"repeat",question);
      checks++;
    }
  }
  assert.equal(s.send(id+"which runway is in use").line,"active");
  s.until(()=>air.active?.own);
  s.until(()=>!air.busy);
  assert.equal(air.lastOwn,order);
  assert.equal(w.need,"exitCross");
  assert.ok(!w.exitCrossing.crossed&&!w.surfaceRoute.moving);
  assert.equal(s.send().act,"exitCross");
}
console.log("Questions preserved the hold, crossing, taxi, departure and landing instructions,",checks,"spoken and typed checks.");
