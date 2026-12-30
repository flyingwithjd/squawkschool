// The student declaration is optional and belongs to one controller.
// Check the unedited registration first. It cannot fix a bad readback,
// advance a paused rehearsal or change another aircraft's radio speed.
import assert from "node:assert/strict";
import {Receiver} from "../radio-live/receiver.js";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {voiceSpeed} from "../radio-live/airtime.js";
import {exampleParts} from "../radio-live/example.js";
import {previousAttempt,recoveryCalls,incompleteCheckIn} from "../radio-live/guidance.js";
import {moreCalls} from "../radio-live/cues.js";

const ship="November Eight One Six Charlie Mike";
const identified=ship+", student pilot";
function create(opts={}){
  const s=pilot({field:"KSQX",mission:"free",wind:320,seed:9,tail:"N816CM",...opts});
  s.air.duration=q=>recordedSeconds(s.w,q);
  return s;
}
function checkIn(s){
  const {flight,w,air}=s;
  const h=flight.help().example;
  assert.ok(h);
  const reference=w.preview(h);
  assert.ok(!reference.issue,h);
  const example=h.replace(w.cs.fullSpoken,identified);
  for(const voice of [false,true]){
    for(const t of [
      h.replace(w.cs.fullSpoken,w.cs.fullSpoken+", student pilot"),
      h.replace(w.cs.fullSpoken,"student pilot, "+ship),
      h.replace(w.cs.fullSpoken,ship+", I’m a student pilot"),
      h.replace(/\.$/,", student pilot."),example
    ]){
      assert.ok(exampleParts(t)||t.includes("I’m"),"Missing student audio "+t);
      const {studentPilot,...other}=w.preview(t,voice);
      assert.ok(studentPilot,t+" / "+JSON.stringify(other));
      assert.deepEqual(other,reference,t);
    }
  }
  assert.ok(!air.studentPilot,"Preview should not change controller behavior");
  const answer=s.send(example);
  assert.ok(answer.studentPilot&&air.studentPilot);
  s.until(()=>air.active?.own);
  const q=air.active;
  assert.equal(q.studentPilot,true);
  assert.ok(voiceSpeed(q)<voiceSpeed({...q,studentPilot:false}));
  assert.equal(voiceSpeed(q,.8),.8*1.07,"Never speed up slow preferences");
  assert.equal(voiceSpeed({...q,slow:true}),.76*1.07,"Slow repeat wins");
  assert.equal(air.received.at(-1).studentPilot,true);
  s.until(()=>!air.busy);
  assert.ok(!air.reply||Math.abs(air.reply.until-w.now-10)<.26,"Extra time begins after the controller finishes");
  return q;
}
for(const mission of ["free","taxi","taxi-in","departure","inbound","vectors","arrival"]){
  const s=create({mission}),{w,air}=s;
  const q=checkIn(s);
  assert.ok(air.received.some(m=>m.key==="pilot"&&m.text.includes("student pilot")));
  assert.equal(q.station,w.station);
  const n=s.w.calls;
  s.advance(7);
  assert.equal(s.w.calls,n);
  assert.equal(air.active,null);
}
{
  const s=create(),{w,air,flight}=s;
  const introduction="Summit Ground, "+identified+".";
  assert.equal(w.preview(introduction).act,"service");
  s.send(introduction);
  s.until(()=>air.active?.own);
  assert.ok(air.active.key.startsWith("ground.goAhead"));
  s.until(()=>!air.busy);
  assert.equal(w.need,"ramp");
  assert.ok(!w.surfaceRoute,"A check-in must never start a taxi");
  assert.ok(flight.weather());
  assert.ok(flight.weather());
  assert.ok(air.studentPilot,"A brief ATIS check must not erase contact");
  s.drive(w=>w.station==="tower"&&w.need==="departure");
  assert.ok(!air.studentPilot&&!air.short);
  checkIn(s);
  assert.ok(s.heard.some(q=>q.who));
  assert.ok(s.heard.filter(q=>!q.own).every(q=>!q.studentPilot));
}
{
  const s=create({field:"KSQM",mission:"vectors",seed:7,wind:140});
  s.drive(w=>w.need==="radarContact");
  assert.equal(s.w.station,"departure");
  assert.ok(!s.air.studentPilot);
  checkIn(s);
}
{
  const {w,flight}=create({mission:"departure"});
  const t=flight.help().example.replace(w.cs.fullSpoken,ship);
  for(const voice of [false,true]){
    for(const wrong of [t.replace(ship,"November Eight One student pilot Six Charlie Mike"),
      t.replace("three two","three student pilot two"),t.replace("three two","three two student pilot"),
      t.replace(ship,"November Six Charlie Mike, student pilot"),t.replace(ship,"November Eight Two Six Charlie Mike, student pilot"),
      t.replace(ship,identified).replace("Tower","Ground"),t.replace(ship,identified).replace("three two left","three two right")]){
      assert.notEqual(wrong,t);
      assert.ok(w.preview(wrong,voice).issue,"Accepted bad call "+wrong);
    }
    for(const words of ["not, student pilot","negative, student pilot","student pilot, ahead","following a student pilot",
      "traffic, student pilot","we are behind a student pilot","student pilot, correction"]){
      assert.ok(!w.preview(t.replace(ship,ship+", "+words),voice).studentPilot,words);
    }
    assert.ok(!w.preview("student pilot, "+ship+", say again",voice).studentPilot);
  }
}
{
  const s=create({field:"KSQT",mission:"free",wind:120});
  const original=s.flight.help().example;
  assert.ok(!s.w.preview(original.replace(s.w.cs.fullSpoken,identified)).studentPilot);
}
{
  const s=create({field:"KSQM",mission:"departure",seed:1451,wind:140});
  s.send("Liberty Tower, Skyhawk Eight One Six Charlie Mike, Runway one four cleared for takeoff.",{issue:true});
  s.until(()=>s.w.need==="hold"&&!s.air.busy);
  const previous=previousAttempt(s.w);
  assert.match(previous.text,/cleared for takeoff/);
  assert.ok(previous.hint);
  s.send();
  assert.equal(previousAttempt(s.w),undefined);
}
{
  const s=create({field:"KSQM",mission:"vectors",seed:7,wind:140});
  s.drive(w=>w.need==="vector");
  const {w,flight,air}=s;
  const h=flight.help(),choices=recoveryCalls(w,h).map(r=>r.text);
  assert.ok(choices.length>0);
  assert.ok(moreCalls(flight,h,choices).every(t=>!choices.includes(t)));
  // Simulate the receiver's clipped-call marker. Do not suggest
  // acting on a vector that hasn't been received.
  air.missed=air.lastOwn;
  assert.deepEqual(moreCalls(flight,flight.help()),[]);
  assert.deepEqual(recoveryCalls(w,flight.help()),[]);
}
// Never reward a readback with two conflicting parallel runways.
// Repeating the correct number and side as a complete correction works.
for(const mission of ["departure","arrival","taxi-in"]){
  const {flight,w}=create({mission});
  const h=flight.help().example;
  assert.match(h,/three two left/);
  for(const voice of [false,true]){
    for(const change of ["left or right","left correction right","left I mean right","L correction R","left correction runway three two right"]){
      const text=h.replace("two left","two "+change);
      assert.ok(w.preview(text,voice).issue,text);
    }
    assert.ok(!w.preview(h.replace("three two left","three two right correction three two left"),voice).issue,h);
  }
}
{
  const {flight,w}=create();
  const h=flight.help().example;
  const incomplete=[
    [h.replace("north ramp","south ramp"),/north ramp/],
    [h.replace(w.weather.atisWord,"Zulu"),/ATIS/]
  ];
  for(const [text,expected] of incomplete){
    const parsed=w.preview(text);
    assert.equal(parsed.act,"groundStart");
    assert.match(incompleteCheckIn(w,parsed),expected);
    const check=Receiver.prototype.assessVoice.call({w},text,{confidence:.65,choices:[text.replace("Summit ","")]});
    assert.ok(check.uncertain);
  }
  assert.ok(!incompleteCheckIn(w,w.preview(h)));
  assert.ok(!w.calls);
}
// Low confidence in the airport name alone should not force students
// through the transcript editor. Every other word still has to agree.
for(const field of ["KSQX","KSQM"])for(const mission of ["free","inbound","arrival","departure"]){
  const {flight,w}=create({field,mission,seed:7,wind:140});
  const name=field==="KSQX"?"summit":"liberty";
  const best=flight.help().example.replace(w.cs.fullSpoken,identified).toLowerCase().replace(/[.,]/g,"");
  assert.ok(best.startsWith(name+" "+w.station+" "));
  const hello=best.split("student pilot")[0]+"student pilot";
  for(const call of [best,hello]){
    const bare=call.slice(name.length+1);
    const alternatives=[bare,...(field==="KSQX"?["um "+bare,"um at "+bare,"uh "+bare]:[])];
    for(const greeting of ["hello","good morning","morning","evening"]){
      const addressed=greeting+" "+call;
      for(const mic of [true,false]){
        const initial=w.preview(addressed,mic);
        assert.ok(initial.studentPilot&&!initial.issue,addressed);
        assert.ok(w.preview(greeting+" "+(field==="KSQX"?"liberty ":"summit ")+bare,mic).issue);
      }
    }
    assert.ok(w.preview("seven "+bare,true).issue);
    assert.ok(w.preview((field==="KSQX"?"liberty ":"summit ")+bare,true).issue);
    const assess=choices=>Receiver.prototype.assessVoice.call({w},call,{choices,confidence:.67});
    const {uncertain,parsed}=assess(alternatives);
    assert.ok(!uncertain&&parsed.studentPilot&&!parsed.issue,call);
    if(call===hello)assert.equal(parsed.line,"goAhead");
    for(const other of [
      "seven "+bare,bare.replace("six","five"),bare.replace("student pilot","").trim(),
      bare.replace(w.station,w.station==="ground"?"tower":"ground"),
      (field==="KSQX"?"liberty ":"summit ")+bare,bare+" hold short"
    ])assert.ok(assess([...alternatives,other]).uncertain,other);
    assert.ok(assess([]).uncertain);
    assert.ok(!w.contact&&!w.air.studentPilot);
  }
}
console.log("Student check-ins, controller handoffs, protected pauses, missed calls and safeguards passed.");
