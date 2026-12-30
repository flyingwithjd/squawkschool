import assert from "node:assert/strict";
import {locationOf} from "../radio-live/flight.js";
import {nextStep} from "../radio-live/guidance.js";
import {Receiver} from "../radio-live/receiver.js";
import {pilot} from "./radio-live-driver.mjs";
import {ctafSpacing,ctafUpdate} from "../radio-live/ctaf.js";
import {moreCalls} from "../radio-live/cues.js";
import {localRunway} from "../radio/data/frequency-calls.js";
import {exampleParts} from "../radio-live/example.js";
import {sector} from "../radio-live/routes.js";

const options={field:"KSQA",mission:"free",start:"ramp"};
const closer=q=>q?.key.endsWith(".close45");
const rejects=(w,...calls)=>{
  for(const call of calls)for(const voice of [false,true])assert.ok(w.preview(call,voice).issue,call);
};

// The same visitor on the same visit is still approaching downwind.
// Check opposite runways, a full stop and a touch and go.
for(const [wind,seed,join,bearing] of [[60,7,61,"north"],[240,9,70,"south"]]){
  const config={...options,wind,seed};
  const s=pilot(config,125),{w,air}=s;
  s.until(()=>closer(air.active),110);
  const q=air.active,a=w.planes.get(q.who.id);
  assert.equal(a.phase,"arriving");
  assert.equal(sector(w,a),bearing);
  assert.ok(Math.abs(w.frame.range(a.p)-1)<.3);
  assert.equal(q.station,"ctaf");
  assert.equal(q.take,w.field.rw+"/"+q.key);
  assert.equal(q.text,"Butler County traffic, "+a.actor.displaySpoken+", one mile "+bearing+
    ", approaching left downwind "+localRunway(w.field)+", Butler County.");
  const prior=s.heard.filter(e=>e.who===q.who).at(-2);
  assert.match(prior.key,/\.inbound(?:Touch|V)?$/);
  assert.ok(q.time-prior.time>=15);
  s.advance(32);
  assert.equal(s.heard.filter(closer).length,1);
  assert.equal(a.phase,"downwind");

  // Join just after that first announcement. The optional follow-up
  // must leave an opening for the student's first call.
  const joined=pilot(config,join);
  joined.join();
  assert.equal(joined.w.need,"ramp");
  assert.ok(joined.heard.some(e=>e.key===prior.key));
  joined.advance(25);
  assert.ok(!joined.heard.some(closer));
}
{
  const s=pilot({...options,field:"KSQT",seed:7},240);
  s.advance(240);
  assert.ok(!s.heard.some(closer));
  assert.ok(![...s.air.book.values()].some(closer));
}

// “At pattern altitude” would describe the alternate direct entry.
// A 500-foot offset is equivalent to 1,500 at these sea-level fields.
{
  const s=pilot({...options,start:"inbound",seed:1,wind:60}),{w,flight}=s;
  for(const step of ["inbound","inboundUpdate"]){
    const text=flight.help().example;
    const crossing=height=>text.replace("overfly midfield","cross midfield "+height);
    for(const phrase of ["at pattern altitude","at traffic pattern altitude","at TPA","at one thousand",
        "two hundred above the pattern","at one point zero"])
      rejects(w,crossing(phrase));
    for(const phrase of ["at fifteen hundred","at one point five","five hundred feet above traffic pattern altitude"]){
      const r=w.preview(crossing(phrase),true);
      assert.equal(r.act,step,phrase+" "+r.hint);
    }
    if(step==="inbound"){
      s.send();
      s.until(()=>!s.air.busy&&!!ctafUpdate(w));
    }
  }
}

// Alternate speech recognizer readings can agree on the angle but
// must also agree on each word of the rest of the report.
for(const field of ["KSQA","KSQT"]){
  const {w,flight}=pilot({...options,field,start:"inbound",seed:2,wind:field==="KSQA"?240:300});
  const text=flight.help().example.toLowerCase().replaceAll("-"," ").replace(/[.,]/g,"");
  const alt=text.replace("forty five","four five");
  const review=(x,choices)=>!!Receiver.prototype.assessVoice.call({w},x,{confidence:.5,choices}).uncertain;
  assert.notEqual(alt,text);
  assert.ok(!review(text,[alt])&&!review(alt,[text]));
  const wrongSide=w.field.side==="left"?"right":"left";
  for(const t of [alt.replace(w.field.side+" downwind",wrongSide+" downwind"),
    alt.replace("runway ","runway one "),alt.replace("papa","mike"),alt.replace("ten miles","six miles"),
    alt.replace("full stop","touch and go"),alt.replace("four five","forty four five")]){
    assert.notEqual(alt,t);
    assert.ok(review(text,[alt,t]),t);
  }
}

// Measure a fresh airport-relative bearing. On the near-side route it
// changes between the initial call and the closer update.
for(const wind of [60,240])for(const seed of [1,2]){
  const s=pilot({...options,start:"inbound",seed,wind}),{w,air,flight}=s;
  assert.equal(ctafUpdate(w),undefined);
  s.send();
  s.until(()=>!air.busy&&w.frame.range(w.own.p)<4.43);
  const d=w.frame.range(w.own.p),bearing=sector(w),track=w.own.track;
  const call=ctafUpdate(w);
  assert.ok(call.includes("four miles "+bearing));
  if(!w.entry.overhead)assert.notEqual(w.entry.sector,bearing);
  assert.equal(locationOf(w),d.toFixed(1)+" NM "+bearing);
  assert.equal(flight.help().example,call);
  assert.match(flight.help().title,/optional/i);
  assert.ok(!moreCalls(flight,flight.help()).includes(call));
  if(w.now>=air.gapUntil)assert.equal(nextStep(flight)[0],"Optional");
  assert.equal(w.preview(call).act,"inboundUpdate");
  assert.equal(w.preview(call.replace(w.cs.fullSpoken,w.cs.abbrevSpoken),true).act,"inboundUpdate");
  const wrongPlan=w.entry.overhead?call.replace("to overfly midfield","for the forty-five"):
    call.replace("for left downwind","to overfly midfield");
  if(!w.entry.overhead){
    assert.match(call,/inbound for left downwind/);
    const detailed=call.replace("for left downwind","for the forty-five to left downwind");
    assert.equal(w.preview(detailed,true).act,"inboundUpdate");
  }
  rejects(w,wrongPlan,call.replace("four miles","eight miles"),call.replace(bearing,"east"),
    call.replace("inbound","on final, inbound"),call.replace("inbound","at five thousand inbound"),
    call.replace("inbound","entering left downwind, inbound"),call.replace("full stop","touch and go"),
    call.replace("inbound","going around, inbound"),call.replace("inbound","holding short, inbound"),
    call.replace(localRunway(w.field),wind===60?"Runway two four":"Runway six"));
  assert.ok(!w.entry.closerReported);
  const precise=call.replace("four miles",d.toFixed(1)+" miles");
  assert.equal(s.send(precise,{voice:true}).act,"inboundUpdate");
  assert.ok(w.frame.range(w.own.p)<d-.5);
  assert.equal(w.own.track,track);
  assert.equal(w.need,"listen");
  assert.equal(w.plan,"full");
  assert.equal(ctafUpdate(w),undefined);
  s.until(()=>w.need!=="listen");
  assert.equal(w.need,w.entry.overhead?"overhead":"on45");
}

{
  const s=pilot({...options,start:"arrival",seed:4,wind:240}),{w,flight}=s;
  const call=ctafSpacing(w);
  assert.match(call,/number two behind the Mooney on final/);
  rejects(w,call.replace("the Mooney","the"));
  assert.ok(moreCalls(flight,flight.help()).includes(call));
  assert.equal(w.preview(flight.help().example).act,"report");
  const variant=words=>call.replace("number two behind the Mooney on final",words);
  for(const words of ["number two","following the Mooney seven seven X-ray","landing traffic in sight",
    "we’ll remain behind the Mooney","following traffic ahead of us"]){
    assert.equal(w.preview(variant(words),true).act,"report",words);
  }
  rejects(w,variant("number three"),variant("number six"),variant("behind the helicopter"),variant("behind a Skyhawk"),
    variant("number two, taking off"),variant("number two, crossing runway two four"),
    variant("following Mooney seven two X-ray"),variant("following the Mooney on base"),
    call.replace("two four","six"),call.replace("full stop, ",""),call.replace("left downwind","left base"));
  assert.equal(s.send(call).act,"report");
  assert.equal(w.need,"listen");
  assert.equal(w.preview(variant("number two, going around")).act,"go");
  assert.equal(ctafSpacing(w),undefined);
  s.until(()=>!s.air.busy);
  assert.equal(s.send(variant("following the Mooney")).act,"answer");
  assert.equal(w.own.phase,"downwind");
  assert.ok(!w.accepted&&!w.question);
}

// Capture lead position and phase at PTT. The same words would be
// inaccurate if the student keyed just a few seconds later.
{
  const s=pilot({field:"KSQA",mission:"arrival",seed:11,wind:240}),{air,w,flight}=s;
  s.drive(w=>w.need==="base");
  const lead=w.ahead,range=w.frame.finalMiles(lead.p);
  const call=flight.help().example.replace("full stop","full stop, following the Bonanza on short final");
  assert.ok(air.key());
  s.advance(5);
  assert.equal(lead.phase,"rollout");
  const saved=air.atKey.addressees.get(lead.id);
  assert.equal(saved.phase,"final");
  assert.equal(w.frame.finalMiles(saved.p),range);
  assert.equal(flight.send(call,{voice:true}).act,"base");
  rejects(w,call);
}
// A waiting pilot asked where we are on downwind. The instrument
// strip, spoken example and evaluation must all use this runway end.
for(const [field,wind] of [["KSQA",60],["KSQA",240],["KSQT",120],["KSQT",300]]){
  const s=pilot({field,wind,mission:"arrival",seed:0}),{w,air,flight}=s;
  s.send();
  const waiting=[...w.planes.values()].find(a=>a.phase==="hold")||w.ahead;
  assert.ok(waiting);
  w.questionFrom(waiting,"downwind","position");
  const point=w.own.p;
  const reportAt=ratio=>{
    w.own.p={...point,u:w.frame.end*ratio};
    return flight.help().example;
  };
  const past=reportAt(1.55),abeam=reportAt(1),approach=reportAt(.58),mid=reportAt(0);
  for(const [ratio,example,mark,invalid] of [
    [0,mid,"midfield",[past,past.replace("past","pass"),abeam,abeam.replace("abeam","a beam")]],
    [.58,approach,"approaching",[past,abeam,mid]],
    [1,abeam,"abeam",[mid]],
    [1.55,past,"past",[mid,approach,abeam]]
  ]){
    assert.equal(reportAt(ratio),example);
    assert.ok(locationOf(w).toLowerCase().includes(mark));
    assert.ok(example.includes(mark)&&example.includes(w.field.side+" downwind"));
    assert.ok(exampleParts(example)?.length);
    for(const voice of [false,true])assert.equal(w.preview(example,voice).act,"answer",example);
    rejects(w,...invalid,example.replace(w.field.side+" downwind",w.field.side==="left"?"right downwind":"left downwind"));
    w.question.kind="intent";
    const h=flight.help();
    for(const answer of [h.example,h.alternative]){
      assert.ok(exampleParts(answer)?.length);
      assert.equal(w.preview(answer).act,"answer");
    }
    w.question.kind="position";
  }
  reportAt(1);
  assert.ok(air.key());
  reportAt(1.55);
  assert.equal(flight.send(abeam,{voice:true}).act,"answer");
  assert.equal(w.retries,0);
}
// A single pilot can report the runway they are using on CTAF.
// Silence or that report leave our own taxi/entry decision unchanged.
for(const [field,wind] of [["KSQA",60],["KSQA",240],["KSQT",120],["KSQT",300]]){
  const s=pilot({field,wind,seed:0,mission:"free",start:"ramp"}),{flight,w,air}=s;
  const calls=()=>moreCalls(flight,flight.help()).find(t=>t.includes("which runway are you landing on"));
  const ask=calls(),a=[...w.planes.values()].find(a=>a.phase==="final");
  assert.ok(a&&ask&&exampleParts(ask)?.length);
  const target=a.actor.short+" on final";
  rejects(w,ask.replace(target,"any traffic"),ask.replace(target,"all traffic"),
    ask.replace(target+", ",""),ask.replace("which runway","cleared for takeoff, which runway"));
  for(const words of [ask,ask.replace("which runway are you landing on","what runway are you using"),ask.replace("landing on","landing")]){
    for(const voice of [true,false])assert.equal(w.preview(words,voice).act,"query");
  }
  const initial=w.need;
  assert.equal(s.send(ask).recipient,a.id);
  s.until(()=>air.active?.positionReply,20);
  assert.equal(air.active.who,a.actor);
  assert.ok(air.active.text.includes(localRunway(w.field)));
  s.until(()=>!air.busy);
  assert.equal(calls(),undefined);
  assert.equal(w.need,initial);
  assert.ok(!w.own.track&&!w.takingOff&&!w.accepted);
}
console.log("CTAF closer reports, optional spacing, reciprocal runways and key-up traffic passed.");
