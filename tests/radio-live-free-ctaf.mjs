// Ordinary free flights with recorded channel timing. The only inputs
// are transmissions and tuning. All visitors follow their own tracks.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {positionLine} from "../radio-live/transmission.js";
import {ctafUpdate} from "../radio-live/ctaf.js";

function start(start,seed,field="KSQA"){
  const s=pilot({field,wind:field==="KSQA"?240:120,mission:"free",start,seed});
  const {w,air}=s;
  air.duration=q=>recordedSeconds(w,q);
  s.tx=body=>w.field.short+" traffic, "+w.cs.fullSpoken+", "+body+", "+w.field.short+".";
  s.reject=body=>assert.ok(w.preview(s.tx(body)).issue,body);
  return s;
}

{
  const s=start("arrival",4),{w,air,tx}=s;
  const lead=w.ahead;
  assert.equal(lead.actor.short,"Mooney");
  for(const ask of ["how many miles out","say runway in use","are you landing runway two four","are you still on final",
    "can you go around","are you planning to go around","will you be going around","did you just go around"])
    assert.equal(w.preview(tx("Mooney on final, "+ask)).act,"query",ask);
  for(const ask of ["what are your plans","are you making a full stop or a touch and go"])
    assert.equal(w.preview(tx("Mooney on final, "+ask)).act,"askPilot",ask);
  for(const bad of ["are you going around","all traffic, are you on final","Mooney, are you landing runway zero six",
    "Mooney, taking off, how far off the runway"])s.reject(bad);
  const question=s.send(tx("Mooney on final, are you going around"));
  assert.equal(question.act,"query");
  assert.equal(question.recipient,lead.id);
  s.until(()=>air.active?.positionReply,20);
  assert.equal(air.active.who,lead.actor);
  assert.match(air.active.text,/final.*runway two four/i);
  s.until(()=>!air.busy);
  assert.equal(w.need,"report");
  assert.equal(s.send(tx("going around runway two four, staying in the pattern")).act,"go");
  assert.equal(w.own.phase,"around");
}

for(const field of ["KSQA","KSQT"]){
  const s=start("ramp",0,field),{w,air,tx}=s;
  const arriving=()=>[...w.planes.values()].find(a=>a.phase==="arriving"&&a.remaining>=13&&positionLine(w.frame,a));
  s.until(()=>arriving()&&!air.busy,300);
  const visitor=arriving();
  assert.equal(s.send(tx("aircraft on the forty five, say position")).recipient,visitor.id);
  s.until(()=>air.active?.positionReply,20);
  assert.equal(air.active.who,visitor.actor);
  assert.equal(w.need,"ramp");
}

for(const field of ["KSQA","KSQT"]){
  const s=start("inbound",2,field),{w,air}=s;
  s.send();
  s.until(()=>!air.busy&&Math.abs(w.frame.range(w.own.p)-4.5)<.25);
  const report=ctafUpdate(w);
  assert.equal(s.flight.help().example,report);
  const amended=report.replace(/(?:four|five) miles/,"four and a half miles").replace("full stop","change of plans, touch and go");
  assert.ok(w.preview(amended.replace("four and a half","two and a half")).issue);
  assert.ok(!w.preview(amended).issue);
  assert.equal(w.plan,"full");
  const path=w.own.track;
  assert.equal(s.send(amended).act,"inboundUpdate");
  assert.equal(w.own.track,path);
  assert.equal(w.plan,"tng");
  s.drive(w=>w.need==="report");
  assert.match(s.flight.help().example,/touch and go/);
  s.send(s.flight.help().example.replace("touch and go","full stop instead"));
  s.drive(w=>w.parkings===1);
}

{
  const s=start("arrival",4),{w,air,tx}=s;
  const down="left downwind runway two four, full stop, ";
  for(const tail of ["number two to the Mooney on final","extending to follow the Mooney on final",
    "will follow that Mooney on final","number two to the Mooney on two mile final"])
    assert.equal(w.preview(tx(down+tail)).act,"report",tail);
  for(const bad of ["number two to the Skyhawk","not number two","following the Mooney on base",
    "number three to the Mooney on final","number two to the Mooney on base","number two to the Mooney on short final",
    "extending for the Skyhawk on final","extending to follow the Mooney on downwind"])s.reject(down+bad);
  for(const leg of ["left base runway two four","right downwind runway two four","left downwind runway six","runway two four"])
    s.reject(leg+", full stop, number two to the Mooney on final");
  assert.equal(s.send(tx(down+"number two to the Mooney on final, extending downwind for spacing")).act,"report");
  assert.equal(w.extra,18);
  s.drive(w=>w.need==="base");
  s.reject("left base runway two four, touch and go then departing eastbound or westbound");
  const amended=leg=>tx(leg+" runway two four, touch and go then departing eastbound");
  assert.equal(s.send(amended("left base")).act,"base");
  assert.equal(w.afterTouch,"east");
  s.until(()=>!air.busy);
  for(const next of ["remaining in the pattern","staying in left traffic","left closed traffic"])
    assert.equal(w.preview(tx("left base runway two four, touch and go, "+next)).after,"closed");
  assert.equal(s.send(tx("left base runway two four, change of plans, full stop")).act,"answer");
  assert.equal(w.afterTouch,null);
  assert.equal(w.plan,"full");
  s.drive(w=>w.need==="final");
  assert.equal(s.send(amended("final")).act,"final");
  s.until(()=>w.need==="leaving"||w.own.phase==="outbound");
  assert.equal(w.depart,"east");
  s.drive(w=>w.parkings===1);
}

for(const give of [true,false]){
  const s=start("hold",5),{w,tx}=s;
  s.drive(w=>w.question?.kind==="space");
  const waiting=w.question.actor;
  assert.equal(waiting.phase,"hold");
  s.reject("are you asking us to extend");
  for(const no of ["we will not extend","unable to extend","we won't be able to extend"])
    assert.equal(w.preview(tx(no)).give,false,no);
  assert.equal(s.send(tx(give?"yes we can extend":"we will not extend")).give,give);
  assert.equal(!!(waiting.spacingUntil>w.now),give);
  s.drive(w=>w.parkings===1);
  assert.ok(s.heard.some(q=>q.who===waiting.actor&&q.key.endsWith(give?".thanks":".stayShort")));
}

// Leave a genuine reply window before the next leg, including when
// the pilot asking about spacing has only a few seconds left on the 45.
for(const seed of [3,8,14]){
  const s=start("inbound",seed);
  let replies=0;
  s.drive(w=>w.parkings===1,(w,h)=>{
    if(w.question?.kind==="merge")replies++;
    return h.example;
  });
  assert.equal(s.heard.filter(q=>q.key.endsWith(".spacingCheck")).length,replies);
  if(seed===3)assert.ok(replies>0);
}

{
  const s=start("arrival",4),{w,air,flight}=s;
  s.send();
  s.until(()=>air.active?.key.endsWith(".where"));
  assert.ok(flight.changeStation(w.observation.station));
  // The driver only plays pilot traffic. Let the weather channel run silently.
  for(let i=0;i<48;i++)flight.tick(.25);
  assert.ok(flight.changeStation("ctaf"));
  assert.ok(!w.question);
}
console.log("Free CTAF flights passed with targeted pilot replies, position updates, changed plans, spacing and retuning.");
