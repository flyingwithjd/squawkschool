// Check the student's transmitted ID against the controller actually
// heard. A short address on standby, in the log or in a different
// airplane's exchange must never grant permission.
import assert from "node:assert/strict";
import {Flight,AIRCRAFT_TYPES} from "../radio-live/flight.js";
import {spellString,VALID_LETTERS} from "../radio/js/callsign.js";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

const tail="N816CM",full="November Eight One Six Charlie Mike",short="November Six Charlie Mike";
const summit={field:"KSQX",mission:"taxi",wind:140,seed:7,tail};
const liberty={field:"KSQM",mission:"departure",wind:140,seed:7,tail};
let initial=0,checked=0;
function accepted(w,text,voice=false){
  const result=w.preview(text,voice);
  assert.ok(result.act&&!result.issue,text+" / "+result.hint);
  return result.act;
}
function rejected(w,text,voice=false){
  const result=w.preview(text,voice);
  assert.equal(result.reply,"sayFull",text+" / "+JSON.stringify(result));
  assert.ok(result.issue);
}

// Spelled out, mixed speech/digits, and short legal registrations.
// Keep AT separate from "at the ramp", and K separate from thousands.
const tails=new Set([tail,"N1A","N2SP","N14R","N816","N1181","N12345","N1200","N738KT",
  "N914CA","N11XN","N816AT","N816WE","N816NM","N198TX","N509K"]);
if(process.env.ID_SWEEP){
  for(const a of VALID_LETTERS)for(const b of ["",...VALID_LETTERS])tails.add("N816"+a+b);
}
for(const registration of tails){
  const type=AIRCRAFT_TYPES[initial++%AIRCRAFT_TYPES.length].id;
  const flight=new Flight({...summit,type,tail:registration}),w=flight.world,h=flight.help().example;
  const cs=w.cs;
  assert.equal(cs.tail,registration);
  for(const id of new Set([cs.fullSpoken,registration,type+cs.body,"November "+spellString(cs.body),
    "N "+spellString(cs.body),"N "+cs.body.replace(/[A-Z]/g," $&")])){
    const text=h.replace(cs.fullSpoken,id);
    accepted(w,text);
    accepted(w,text.toLowerCase().replace(/[,.]/g,""),true);
  }
  for(const id of [cs.body,spellString(cs.body)])rejected(w,h.replace(cs.fullSpoken,id));
  if(cs.body.length>3)rejected(w,h.replace(cs.fullSpoken,cs.abbrevSpoken));
  else assert.ok(!w.air.canShort);
  assert.ok(!w.calls&&!w.retries&&!w.contact&&!w.air.short);
}
{
  const f=new Flight(summit),w=f.world,call=id=>f.help().example.replace(w.cs.fullSpoken,id);
  for(const id of ["N-816-CM","N 816 C M","November816CM","November 8 1 6 Charlie Mic",
    "Sky Hawk ate won six Charlie Mike","Cessna eight 16 C M","N826CM correction N816CM"]){
    accepted(w,call(id),true);
  }
  for(const id of ["",short,"6CM","N6CM","N1816CM","N826CM","N816CN","Cherokee 816CM",
    "N816CM correction N826CM","N816CM correction November one two three four five",
    "going around "+short,"not going around "+short])rejected(w,call(id),true);
  const approach=new Flight({...liberty,mission:"arrival"}).world;
  assert.equal(accepted(approach,short+", going around."),"go");
  rejected(approach,short+", not going around.");
  const inbound=new Flight({...summit,mission:"inbound",tail:"N816NM"});
  accepted(inbound.world,inbound.help().example.replace(inbound.world.cs.fullSpoken,"N816NM")
    .replace("ten miles northeast","10NM NE"));
}
for(const [registration,words] of [["N816AT","N816 at the ramp"],["N816WE","N816 we are at the ramp"],["N816A","N816 a student pilot"]]){
  const w=new Flight({...summit,tail:registration}).world;
  rejected(w,"Summit Ground, "+words+", on the north ramp, request taxi.");
}
for(const field of ["KSQA","KSQT"]){
  const f=new Flight({...liberty,field}),w=f.world;
  for(const id of [short,w.cs.abbrevSpoken,"6CM"])accepted(w,f.help().example.replace(w.cs.fullSpoken,id));
}

// Identifying yourself twice with different IDs is ambiguous, even
// if one has the expected suffix. A correction or a report about a
// second aircraft must never trigger this first-call check.
{
  const radar=pilot({...liberty,mission:"vectors"});
  radar.drive(w=>w.need==="radarContact");
  const flights=[new Flight(summit),new Flight(liberty),new Flight({...summit,mission:"taxi-in"}),
    new Flight({...summit,mission:"inbound"}),radar.flight];
  const other="November Eight Two Six Charlie Mike";
  for(const f of flights){
    const w=f.world,call=id=>f.help().example.replace(w.cs.fullSpoken,id);
    assert.ok(!w.contact&&!w.air.short);
    const count=w.calls,log=w.air.received.length;
    for(const voice of [false,true]){
      for(const id of [other,"N826CM","N 826 CM","Skyhawk Eight One Six Charlie November","N12345"]){
        rejected(w,call(full+", "+id),voice);
        rejected(w,call(id+", "+full),voice);
      }
      rejected(w,call(full+", student pilot, "+other),voice);
      rejected(w,call(other+", student pilot, "+full),voice);
      rejected(w,call(full+", "+other+", student pilot"),voice);
      accepted(w,call(other+", correction, "+full),voice);
      accepted(w,call("N826CM correction N816CM"),voice);
      if(w.need!=="clear"){
        accepted(w,call(full+", N816CM"),voice);
        accepted(w,call(full+", N826CM in sight"),voice);
        accepted(w,call(full+", following N826CM"),voice);
      }
    }
    assert.equal(w.calls,count);
    assert.equal(w.air.received.length,log);
    assert.ok(!w.contact&&!w.air.short);
  }
  const ground=flights[0].world;
  assert.equal(accepted(ground,"Summit Ground, "+full+", say again for "+other),"repeat");
  accepted(ground,"Summit Ground, "+full+", N826CM passing left to right, at the north ramp, request taxi.");
  accepted(ground,"Summit Ground, "+full+", N826CM is on final, at the north ramp, request taxi.");
}

// Lose the first abbreviated address. Rejoining mid-sentence and a
// stale audio completion cannot unlock a short readback. Say-full
// must clear contact before listening to another complete exchange.
{
  const f=new Flight(liberty),w=f.world,a=w.air;
  if(process.env.CLOCK)a.duration=q=>recordedSeconds(w,q);
  const radio=id=>"Liberty Tower, "+id+", radio check.";
  function reply(id,issue=false){
    assert.ok(a.key());
    const response=f.send(radio(id));
    assert.equal(!!response.issue,issue);
    const until=w.now+65;
    while(w.now<until){
      f.tick(.1);
      if(a.active&&a.remaining(a.active)<=0)a.finish(a.active.serial);
      const q=a.take();
      if(q?.own)return q;
    }
    assert.fail("Missing reply to "+id);
  }
  function finish(q){
    f.tick(a.remaining(q)+.01);
    a.finish(q.serial);
  }
  const first=reply(full);
  assert.equal(first.address,w.cs.fullSpoken);
  finish(first);
  const next=reply(full);
  assert.equal(next.address,w.cs.abbrevSpoken);
  const serial=next.serial;
  assert.ok(!a.short);
  f.tick(.5);
  assert.ok(f.changeStation("ground"));
  f.tick(.2);
  assert.ok(f.changeStation("tower"));
  const tailEnd=a.take();
  assert.ok(tailEnd.offset>.6&&tailEnd.serial!==serial);
  a.finish(serial);
  assert.equal(a.active,tailEnd);
  finish(tailEnd);
  assert.ok(!a.short);
  const correction=reply(short,true);
  assert.equal(correction.key,"tower.sayFull");
  finish(correction);
  assert.ok(!w.contact&&!a.short);
  finish(reply(full));
  assert.ok(!a.short);
  finish(reply(full));
  assert.ok(a.short);
  assert.equal(accepted(w,radio(short)),"radioCheck");
  // A brief weather detour isn't a handoff to a new controller.
  assert.ok(f.changeStation("atis")&&f.changeStation("tower"));
  assert.ok(a.short);
}

// Fly complete exchanges, including the return to a previously visited
// controller. Always transmit the full November ID until that controller
// explicitly shortens it. Check both forms on every subsequent readback.
for(const [field,mission,seed,visits,registration=tail] of [
  ["KSQX","pattern",7,"ground tower ground"],["KSQX","taxi-in",3,"ground"],
  ["KSQM","vectors",7,"tower departure"],["KSQX","vectors",11,"tower departure"],
  ["KSQM","inbound",3,"tower ground"],["KSQX","straight",7,"tower ground"],
  ["KSQM","transit",2,"tower"],["KSQM","vectors",7,"tower departure","N4263"],
  ["KSQM","pattern",7,"ground tower ground","N816NM"]
]){
  const s=pilot({field,mission,seed,tail:registration,wind:140}),{w,air}=s,cs=w.cs;
  const fullID="November "+spellString(cs.body),shortID="November "+cs.slangSpoken;
  if(process.env.CLOCK)air.duration=q=>recordedSeconds(w,q);
  const stations=[];
  s.drive(w=>!!w.done,(w,h)=>{
    const expected=h.example.includes(cs.fullSpoken)?cs.fullSpoken:cs.abbrevSpoken;
    assert.ok(h.example.includes(expected),h.example);
    if(w.station!==stations.at(-1)){
      stations.push(w.station);
      assert.ok(!w.contact&&!air.short);
    }
    assert.ok(air.short||expected===cs.fullSpoken,h.example);
    const call=id=>h.example.replace(expected,id);
    for(const id of [fullID,cs.fullSpoken,registration])accepted(w,call(id),true);
    for(const id of [shortID,cs.abbrevSpoken,cs.shortChars,cs.slangSpoken]){
      if(air.short)accepted(w,call(id),true);
      else rejected(w,call(id),true);
    }
    checked++;
    return call(air.short?shortID:fullID);
  });
  assert.ok(!w.done.incomplete&&!w.retries);
  assert.equal(stations.join(" "),visits);
  let previous;
  for(const q of s.heard.filter(q=>q.own)){
    assert.equal(q.address,q.station===previous?cs.abbrevSpoken:cs.fullSpoken,q.key);
    previous=q.station;
  }
}
console.log({registrations:initial,studentCalls:checked});
