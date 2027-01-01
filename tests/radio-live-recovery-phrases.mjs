// Pilot requests use the same validation as transmitted readbacks. Exercise
// both text and speech and let the frequency run through each actual reply.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {lastInstruction} from "../radio-live/guidance.js";

const full="November Eight One Six Charlie Mike";
const id=phrase=>full+", "+phrase;
const sign=phrase=>phrase+", "+full;
function training(options={}){
  const s=pilot({field:"KSQX",mission:"taxi",seed:9,wind:320,tail:"N816CM",...options});
  s.air.duration=q=>recordedSeconds(s.w,q,1);
  return s;
}
function reply(s){
  s.until(()=>s.air.active?.own,80);
  const q=s.air.active;
  s.until(()=>!s.air.busy&&!s.w.pending);
  return q;
}
function preview(w,line,action,slow=false){
  for(const voice of [false,true]){
    const p=w.preview(line,voice);
    if(!action)assert.ok(p.issue,line+" gave "+p.act);
    else assert.equal(p.act,action,line+" / "+p.hint);
    if(action==="repeat")assert.equal(p.slow,slow,line);
  }
}
function repeat(s,line,key,slow=false){
  preview(s.w,line,"repeat",slow);
  assert.equal(s.send(line,{voice:true}).act,"repeat");
  const q=reply(s);
  assert.ok(q.repeat);
  assert.equal(q.slow,slow);
  assert.equal(q.key,key);
}
function variants(s,pause){
  const {w,flight}=s;
  for(const phrase of ["I didn't copy","unable to copy","did not catch that","I missed that last transmission","negative copy"]){
    preview(w,id(phrase),"repeat");
    preview(w,phrase+", "+w.cs.fullSpoken,"repeat");
  }
  for(const phrase of ["say again slowly","please speak slower","can you slow down","a little slower please","say that more slowly"])
    preview(w,sign(phrase),"repeat",true);
  for(const phrase of ["stand by","stand by one","give me a minute","need a minute to copy","one moment please","let us write that down","still copying"])
    preview(w,id(phrase),pause);
  for(const phrase of ["unable to copy","speak slower","give me a minute"]){
    preview(w,phrase);
    preview(w,"November Eight Two Six Charlie Mike, "+phrase);
    if(!w.air.short)preview(w,w.cs.abbrevSpoken+", "+phrase);
    preview(w,phrase+", "+flight.help().example);
  }
  preview(w,id("do not speak slower"));
  preview(w,id("I don't need a minute"));
}

for(const stage of ["first","cross","repeated","partial","prompt","wait"]){
  const s=training({seed:stage==="wait"?15:9}),{w,air,flight}=s;
  // Let the 5L departure call before our taxi request at both audio speeds.
  if(stage==="wait")s.advance(6);
  s.drive(w=>w.need==="taxiRead"&&(stage==="first"||(
    stage==="wait"?w.surfaceRoute.issued.wait:w.surfaceRoute.issued.cross)));
  const r=w.surfaceRoute,order=r.issued,here={...w.own.p},key=air.lastOwn.key;
  if(stage==="first")assert.ok(!air.short);
  if(stage==="partial"){
    const complete=flight.help().example;
    preview(w,sign("We'll hold short of Runway five right"));
    const missing=flight.help().example.replace(/, hold short of [^,]+/i,"");
    assert.equal(w.preview(missing).missingHold,order.key);
    s.send(missing,{issue:true});
    assert.equal(reply(s).key,"ground.repeatHold");
    assert.equal(r.holdDue,order);
    assert.equal(lastInstruction(w).key,key);
    preview(w,complete,"taxiCopy");
    for(const intro of ["We will hold","We'll hold","I’ll hold","We are holding","I'm holding","Roger, we'll hold"]){
      preview(w,sign(intro+" short of Runway five right"),"taxiCopy");
      preview(w,sign(intro+" short of Runway five left"));
      preview(w,sign(intro+" short of Runway five"));
    }
    for(const phrase of [
      "We'll hold short of Runway five right at Delta",
      "We'll hold short of Runway five right and cross five left",
      "We are holding short of Runway five right, taxi via Kilo",
      "I won't hold short of Runway five right",
      "We'll hold short of Runway five right, hold short of Runway five left",
      "Cross Runway five right at Delta, we'll hold short of Runway five right"
    ])preview(w,sign(phrase));
    preview(w,complete.replace("at Delta","at Kilo"));
  }
  if(stage==="prompt"){
    s.until(()=>air.active?.key==="ground.copyCross",80);
    s.until(()=>!air.busy&&!w.pending);
    assert.equal(r.queried,order);
    assert.equal(lastInstruction(w).serial,air.lastOwn.serial);
    preview(w,sign("negative"),"repeat");
    preview(w,sign("negative, via Kilo"));
  }
  if(stage==="repeated")repeat(s,id("say again slowly"),key,true);
  variants(s,"copyTime");
  for(const phrase of ["I missed the hold short instruction","didn't copy the hold short","I didn't catch the crossing","I missed the crossing"]){
    preview(w,id(phrase),"repeat");
    preview(w,sign(phrase),"repeat");
  }
  for(const split of ["Crossing","Hold short","I didn't copy the crossing","I missed the hold short"])
    preview(w,split+", "+full+", Runway five left at Delta");
  preview(w,sign("I didn't copy the crossing, cross Runway five right at Delta"));
  preview(w,sign("unable to copy, hold short of Runway five left"));
  preview(w,sign("give me a minute, taxi via Kilo"));
  preview(w,sign("do not request progressive taxi"));
  if(stage==="wait"){
    preview(w,sign("request progressive taxi"));
    preview(w,sign("holding short of Runway five right, request progressive taxi"));
    preview(w,sign("holding short of Runway five left, request progressive taxi"),"taxiCopy");
  }else preview(w,sign("request progressive taxi"),"taxiHelp");
  const request=stage==="partial"||stage==="wait"?"didn’t copy the hold short":stage==="first"?"unable to copy":"I didn’t copy the crossing";
  repeat(s,sign(request),order.wait?"ground.keep"+order.hold:key);
  assert.equal(s.send(id("give me a minute")).act,"copyTime");
  s.advance(4);
  assert.equal(w.need,"taxiRead");
  assert.equal(r.issued,order);
  assert.equal(r.copying,order);
  assert.equal(r.reserved,order.cross||"");
  assert.equal(r.holdDue===order,stage==="partial");
  assert.deepEqual(w.own.p,here);
  assert.ok(!r.moving&&!w.own.track&&!r.crossed.length);
  preview(w,flight.help().example,"taxiCopy");
  if(stage==="partial"){
    s.until(()=>!air.busy&&!w.pending);
    assert.equal(s.send(sign("We’ll hold short of Runway five right"),{voice:true}).act,"taxiCopy");
    assert.equal(r.copied.at(-1),order);
    assert.ok(!r.holdDue);
  }
}

// The original was cut off, and the traffic explanation is no longer
// accurate. Ground now repeats only the hold. Clip one repeat, then
// hear the next in full. Only the last may appear in Help.
{
  const s=training({seed:15}),{w,air,flight}=s;
  s.advance(6);
  s.drive(w=>w.need==="taxiRead");
  s.send();
  s.until(()=>air.active?.key==="ground.wait5L");
  const order=air.lastOwn;
  for(const away of [12,.23]){
    s.advance(.25);
    flight.changeStation("tower");
    flight.tick(away);
    flight.changeStation("ground");
    if(away<1){
      s.until(()=>air.active?.offset>0);
      s.until(()=>!air.busy);
    }
    assert.equal(lastInstruction(w),undefined);
    assert.equal(air.missed,order);
    assert.ok(!air.short);
    assert.equal(s.send().act,"repeat");
    s.until(()=>air.active?.own);
    assert.equal(air.active.key,"ground.keep5L");
    assert.equal(lastInstruction(w),undefined);
  }
  const heard=air.active;
  s.until(()=>!air.busy);
  assert.equal(air.lastOwn,order);
  assert.equal(lastInstruction(w).serial,heard.serial);
  assert.equal(lastInstruction(w).address,w.cs.abbrevSpoken);
  assert.equal(lastInstruction(w).key,"ground.keep5L");
  assert.ok(air.short&&!air.missed);
  flight.changeStation("tower");
  flight.changeStation("ground");
  assert.equal(lastInstruction(w),undefined);
}
// The recording can also remain identical while Ground shortens the
// callsign. Replay the corrected call, never the later “did you copy?”.
{
  const s=training({mission:"free",seed:249,start:"ramp"}),{w,air,flight}=s;
  s.drive(w=>w.need==="taxiRead");
  const order=air.lastOwn;
  assert.equal(lastInstruction(w).address,w.cs.fullSpoken);
  const wrong=flight.help().example.replace(/five left/i,"five right");
  s.send(wrong,{issue:true});
  // A single incorrect hold point gets a focused correction first.
  // It must not replace the full instruction available for a repeat.
  const fix=reply(s);
  assert.equal(fix.key,"ground.readStop5L");
  assert.match(fix.text,/negative, hold short of Runway five left/i);
  assert.equal(lastInstruction(w).serial,order.serial);
  assert.equal(w.need,"taxiRead");
  assert.ok(!w.surfaceRoute.moving);
  assert.equal(s.send(id("say again")).act,"repeat");
  s.until(()=>air.active?.repeat);
  const corrected=air.active;
  assert.equal(corrected.key,order.key);
  assert.equal(lastInstruction(w).serial,order.serial);
  s.until(()=>!air.busy);
  assert.equal(lastInstruction(w).serial,corrected.serial);
  assert.equal(lastInstruction(w).address,w.cs.abbrevSpoken);
  assert.equal(air.lastOwn,order);
  s.until(()=>air.active?.key==="ground.copyRoute",80);
  s.until(()=>!air.busy);
  assert.equal(lastInstruction(w).serial,corrected.serial);
}

{
  const s=training({field:"KSQM",mission:"vectors",wind:140,seed:7}),{w,air}=s;
  s.drive(w=>w.need==="vector");
  const key=air.lastOwn.key,order={...w.radar.order};
  variants(s,"copyLater");
  for(const phrase of ["unable","unable to comply","unable due to clouds, request three thousand"])
    preview(w,id(phrase),"declineVector");
  for(const phrase of ["unable to copy","give me a minute","stand by","speak slower"])
    preview(w,id(phrase+", turn left heading two one zero"));
  repeat(s,id("unable to copy"),key);
  assert.deepEqual(w.radar.order,order);
  assert.equal(s.send(sign("give me a minute")).act,"copyLater");
  assert.equal(reply(s).instruction,"departure.ready");
  assert.equal(w.need,"resumeCopy");
  assert.equal(s.send(id("ready to copy")).act,"readyToCopy");
  assert.equal(reply(s).key,key);
  assert.deepEqual(w.radar.order,order);
  assert.equal(w.need,"vector");
}
{
  const s=training({field:"KSQM",mission:"departure",wind:140,seed:1451}),{w,air}=s;
  s.drive(w=>w.need==="takeoff");
  variants(s,"more");
  repeat(s,sign("please speak slower"),air.lastOwn.key,true);
  assert.equal(w.need,"takeoff");
  assert.equal(s.send(id("give me a minute")).act,"more");
  assert.equal(reply(s).instruction,"tower.cancel");
  assert.equal(w.need,"hold");
  assert.ok(!w.own.track&&w.own.phase==="hold");
}

for(const field of ["KSQM","KSQX"]){
  const s=training({field,mission:"free",seed:field==="KSQX"?9:0,start:"ramp"}),{w}=s;
  s.drive(w=>w.need==="runupReady",(w,h)=>w.need==="ramp"?h.example.replace(/\.$/,", request the run-up area."):h.example);
  const here={...w.own.p};
  preview(w,id("ready to copy, request progressive taxi"),"bayVerify");
  preview(w,id("request progressive taxi when ready"),"bayVerify");
  preview(w,id("almost ready, request progressive taxi"),"bayWait");
  preview(w,id("checks complete, request progressive taxi"),"bayReady");
  preview(w,id("not ready, request progressive taxi"),"bayWait");
  preview(w,id("do not need progressive taxi"));
  preview(w,id("request progressive taxi, taxi via Alpha"));
  assert.equal(s.send(id("request progressive taxi")).act,"bayVerify");
  assert.equal(reply(s).instruction,"ground.verifyReady");
  assert.ok(w.verifyBay&&w.progressive);
  assert.equal(w.need,"runupReady");
  assert.equal(s.send(id("negative")).act,"bayWait");
  reply(s);
  assert.equal(w.need,"runupReady");
  assert.equal(s.send(id("run-up complete, ready to taxi")).act,"bayReady");
  s.drive(w=>w.need==="second");
  assert.deepEqual(w.own.p,here);
  assert.ok(!w.own.track&&w.own.phase==="runup"&&w.progressive);
}
console.log("Verified clarification, time to copy and run-up readiness on Ground, Tower and Departure.");
