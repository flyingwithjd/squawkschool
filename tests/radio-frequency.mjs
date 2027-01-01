// Drive the same half-duplex channel as the browser with a deterministic
// clock. Nobody gets an instantaneous reply. Ground, Tower and CTAF
// traffic continue to move through every readback and every extra pause.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createFrequency} from "../radio/js/frequency-world.js";
import {objective,phaseLabels} from "../radio/js/frequency-guide.js";
import {frequencyFields,channelBook} from "../radio/data/frequency-calls.js";
import {frequencyTakes} from "../radio/data/frequency-audio.js";
import {buildCallsign,AIRCRAFT_TYPES,RANDOM_TAILS} from "../radio/js/callsign.js";
import {recordings} from "../radio/data/recordings.js";
import {indexFor,prepareBank,recordedLine} from "../radio/js/recordings.js";

const read=file=>readFileSync(new URL("../radio/audio/"+file,import.meta.url));
import {audioFile} from "../radio/js/voice-pack.js";
import {checkCompressed} from "./radio-compact-bank.mjs";
checkCompressed();
const seen=new Set();
for(const field of frequencyFields){
  for(const line of channelBook(field).values()){
    const key=field.id+"/"+line.key,ref=frequencyTakes[key];
    assert.match(ref,/^takes\/rt[a-f0-9]{16}$/,key);
    const filename=audioFile(ref),data=read(filename);
    assert.ok(data.byteLength>900,key);
    if(filename.endsWith(".mp3"))assert.equal(ref.slice(-16),createHash("sha256").update(data).digest("hex").slice(0,16),key);
    if(!line.who)assert.equal(line.voice,line.station==="tower"?"James":"af_kore");
    if(!field.tower){
      assert.equal(line.station,"ctaf");
      assert.ok(line.who&&!line.own);
      assert.doesNotMatch(line.text,/\b(?:cleared|clearance|line up and wait)\b/i);
    }
    seen.add(key);
  }
}
assert.equal(seen.size,Object.keys(frequencyTakes).length);
for(const role of ["tower","ground"]){
  const name=indexFor(role,null,"James");
  const bank=prepareBank(name,JSON.parse(read(recordings[name]+".json")));
  for(const type of AIRCRAFT_TYPES)for(const tail of [...RANDOM_TAILS,"N3","N938","N3024Z","N812AB","N39021"]){
    const cs=buildCallsign(tail,type.id,"KSQM");
    for(const addr of [cs.fullSpoken,cs.abbrevSpoken])assert.ok(recordedLine(bank,addr,role),addr+" / "+role);
  }
}

function flight(options){
  const w=createFrequency({seed:101,...options});
  const {air}=w,heard=[],phases=new Set();
  let checkTime=0;
  function check(){
    assert.ok(phaseLabels[w.own.phase],w.own.phase);
    const all=[w.own,...w.planes.values()];
    for(const a of all){
      assert.ok(phaseLabels[a.phase],a.phase);
      assert.ok(Number.isFinite(a.p.u+a.p.v+a.p.ft+a.hdg));
    }
    // Animation sanity in the compressed model, not an operational
    // separation rule. One aircraft must not fly through another.
    for(let i=0;i<all.length;i++)for(const b of all.slice(i+1)){
      const a=all[i];
      if(a.p.ft<10||b.p.ft<10||Math.abs(a.p.ft-b.p.ft)>250)continue;
      const d=Math.hypot(a.p.u-b.p.u,a.p.v-b.p.v);
      assert.ok(d>45,[options.field,options.seed,w.now,a.phase,b.phase,d].join(" / "));
    }
    if(w.runway){
      assert.ok(all.some(p=>p.id===w.runway));
      assert.ok(!w.slot||w.slot===w.runway,"two aircraft assigned a runway");
    }
    const using=all.filter(a=>["entering","lined","rolling","braking","stopped","rollout"].includes(a.phase));
    assert.ok(using.length<2,"simultaneous runway use");
    if(using.length)assert.equal(w.runway,using[0].id);
    if(w.own.phase==="lined"){
      assert.equal(w.own.p.ft,0);
      assert.ok(Math.abs(w.own.p.v-w.frame.center)<.02);
      assert.equal(w.own.hdg,w.frame.hdg);
      assert.equal(w.own.track,null);
    }
  }
  function advance(seconds=.2){
    while(seconds>1e-6&&!w.done){
      const dt=Math.min(.25,seconds);
      seconds-=dt;
      w.tick(dt);
      if(!phases.has(w.own.phase)||w.now>=checkTime){check();checkTime=w.now+1;}
      phases.add(w.own.phase);
      if(air.active&&air.active.endTime<=w.now)air.finish(air.active.serial);
      const q=air.take();
      if(!q)continue;
      assert.equal(q.station,w.station);
      assert.ok(!air.key(),"keyed over an active call");
      assert.ok(!air.take(),"two simultaneous calls");
      if(q.own)assert.ok(q.address);
      if(q.key.includes("lineup-"))assert.equal(w.runway,null);
      if(q.own&&/cleared for takeoff/.test(q.text))assert.equal(w.slot,"own");
      if(q.who)assert.strictEqual(w.planes.get(q.who.id)?.actor,q.who);
      heard.push(q);
      q.endTime=w.now+air.duration(q);
    }
  }
  function until(condition,limit=160){
    const end=w.now+limit;
    while(!w.done&&w.now<end&&!condition())advance(.25);
    assert.ok(condition(),[options.field,options.mix,w.now,w.own.phase,w.need,w.pending?.key,w.repair,condition].join(" / "));
  }
  function waitFor(need){until(()=>!air.busy&&!w.pending&&w.need===need);}
  function tx(text=objective(w).example,{seconds,issue=false,voice=false}={}){
    assert.ok(text,"No transmission for "+w.need);
    assert.ok(air.key(),text+" while busy");
    assert.ok(!air.key(),"double key");
    advance(seconds??Math.min(4.7,text.split(" ").length*.22));
    const reply=w.send(text,{voice});
    assert.equal(!!reply.issue,issue,[options.field,w.need,w.own.phase,text,reply.hint].join(" / "));
    assert.ok(!air.keyed);
    return reply;
  }
  function complete({alternate=false,firstPlan,choice}={}){
    let picked=false,goAfter=1;
    while(!w.done&&w.now<1120){
      advance(.25);
      if(w.canChoose&&choice&&!picked){assert.ok(w.chooseOption(choice));picked=true;}
      if(air.busy||w.pending||w.done||w.now<goAfter)continue;
      if(w.need==="tune"){assert.ok(w.tune());continue;}
      if(w.need==="listen"&&!w.question)continue;
      if(w.need==="departure"&&!w.field.tower&&(w.ahead||w.blocked))continue;
      const goal=objective(w);
      const vary=alternate&&w.laps<=1&&!w.touches&&["inbound","ramp","departure","direction","traffic","report"].includes(w.need);
      let text=vary&&goal.alternative||goal.example;
      if(w.need==="report"&&w.laps===1&&firstPlan)text=text.replace("full stop",firstPlan);
      tx(text);goAfter=w.now+.8;
    }
    const reason=JSON.stringify([options,firstPlan,choice,w.own.phase,w.need,w.notes.slice(-2)]);
    assert.ok(w.done&&!w.done.incomplete,reason);
    assert.equal(w.retries,0,reason);
    assert.equal(w.passes,0,reason);
    return w;
  }
  return {w,heard,phases,advance,until,waitFor,tx,complete};
}

// Distances on the map agree with the first spoken position report.
{
  const {w,heard,advance}=flight({start:"arrival",mix:"final"});
  const mile=2*w.frame.end*1852/.3048/w.airport.runways[0].footLength;
  assert.ok(Math.abs(w.ahead.p.u-w.frame.end-mile)<.01);
  advance(1);
  assert.match(heard[0].text,/one mile final/i);
  advance(3);
  const cross=[...w.planes.values()].find(a=>a.phase==="request");
  const range=()=>Math.hypot(cross.p.u,cross.p.v-w.frame.center)/mile;
  const from=range();
  assert.equal(Math.round(from),6);
  advance(8);
  assert.ok(Math.abs((from-range())*3600/8-90)<1);
}

// No room for the one-mile report. The first arrival still needs a
// clearance and readback. It must not claim to be a mile out later.
{
  const {w,heard,advance,until}=flight({start:"arrival",mix:"final"});
  const a=w.ahead;
  assert.ok(w.air.key());
  advance(23);
  assert.ok(!a.authorized&&w.frame.finalMiles(a.p)<.61);
  w.air.unkey();
  until(()=>a.phase==="rollout",45);
  const radio=heard.filter(q=>q.target===a.id||q.who===a.actor);
  assert.deepEqual(radio.map(q=>q.key),[a.id+".fromTower.land",a.id+".toTower.land"]);
  assert.equal(w.runway,a.id);
}

// A type, a tail and the requested position are independent. An
// unaddressed aircraft on the very same leg must never answer for it.
for(const [line,responds] of [
  ["Cirrus on final how far out are you",true],
  ["Cirrus six two sierra say position",true],
  ["Cirrus 62S where are you",true],
  ["Butler County traffic traffic on final say position",true],
  ["Cherokee on final how far out are you",false],
  ["Cirrus 63S say position",false],
  ["Mooney six two sierra say position",false],
  ["Butler County traffic aircraft on base say your position",false]
]){
  const {w,tx}=flight({field:"KSQA",start:"hold",mix:"final"});
  assert.equal(w.ahead.actor.tail,"62S");
  assert.equal(tx(line+", Skyhawk 8TX").act,"query");
  const reply=w.air.queue.find(q=>q.tag==="position-tr-cirrus");
  assert.equal(!!reply,responds,line);
  if(!responds)assert.equal(w.notes.at(-1).title,"No reply");
  assert.equal(w.own.phase,"hold");
}
{
  const {w,tx,waitFor}=flight({start:"hold",mix:"open"});
  tx("Liberty Tower Skyhawk 198TX cleared for takeoff runway three two",{issue:true});
  waitFor("hold");
  assert.equal(w.runway,null);
  tx("Holding short three two Skyhawk 198TX");
  waitFor("departure");
  assert.equal(w.own.phase,"hold");
  assert.equal(w.slot,null,"no clearance on a missing departure request");
}
// Identical starts, different calls. The order depends on the contact
// report, and a lost visual is allowed even after reading back "follow".
for(const see of [true,false]){
  const {w,tx,waitFor,heard}=flight({start:"arrival",mix:"final"});
  tx();
  waitFor("traffic");
  assert.ok(w.lead);
  tx(see?objective(w).example:objective(w).alternative);
  if(see){
    waitFor("follow");tx();
    assert.equal(w.following,true);
    tx(objective(w).example);
  }
  waitFor("extend");
  assert.equal(w.accepted,false);
  tx();
  waitFor("land");
  assert.ok(heard.at(-1).key.includes("baseFull"));
  assert.equal(w.callBase,true);
  tx();
  assert.ok(w.accepted);
}
{
  const {w,tx,waitFor,heard,until,advance}=flight({start:"hold",mix:"departing",seed:100});
  advance(1);
  until(()=>!w.air.busy);
  tx();
  waitFor("hold");
  const before={...w.own.p};
  tx("cleared for takeoff runway 32 Skyhawk 198TX",{issue:true});
  assert.deepEqual(w.own.p,before);
  until(()=>!w.air.busy&&w.air.queue.every(q=>q.tag!=="correction"));
  tx();
  waitFor("lineup");
  assert.equal(w.runway,null);
  tx("Runway three two, cleared for takeoff, Skyhawk 198TX",{issue:true});
  assert.deepEqual(w.own.p,before);
  until(()=>!w.air.busy&&w.air.queue.every(q=>q.tag!=="correction"));
  tx();
  assert.equal(w.own.phase,"entering");
  until(()=>w.own.phase==="lined"&&!w.air.busy);
  assert.equal(w.runway,"own");
  if(w.need==="listen"&&!w.pending)tx("Skyhawk 198TX, in position verify takeoff clearance");
  waitFor("takeoff");
  const position=w.own.p;
  assert.equal(w.own.phase,"lined");
  tx("unable, need a minute Skyhawk 198TX");
  waitFor("inPosition");
  tx();
  assert.equal(w.own.phase,"lined");
  assert.equal(w.own.p,position);
  tx();
  waitFor("takeoff");
  tx();
  assert.equal(w.own.phase,"rolling");
  assert.equal(heard.filter(q=>q.own&&/cleared for takeoff/.test(q.text)).length,2);
}
{
  const {w,tx,waitFor}=flight({start:"hold",mix:"open"});
  tx("Liberty Tower Skyhawk 198TX holding short 32 at Mike ready to go");
  waitFor("takeoff");assert.ok(w.askDeparture);
  tx("cleared for takeoff 32 we'll be northbound Skyhawk 198TX");
  assert.equal(w.depart,"north");
}
{
  const {w,tx,waitFor}=flight({start:"arrival",mix:"open"});
  tx(undefined,{seconds:.65});waitFor("land");tx();
  tx("request touch and go instead of a full stop Skyhawk 198TX");
  waitFor("land");assert.equal(w.plan,"tng");
  tx();
  tx("Skyhawk 198TX going around");
  assert.equal(w.own.phase,"around");
  assert.ok(!w.runway&&w.slot!=="own"&&!w.accepted);
}
{
  const {w,tx,waitFor,heard,until}=flight({start:"ramp",mix:"open"});
  tx("Liberty ground Skyhawk 198TX at the ramp request taxi");
  waitFor("atis");tx();
  waitFor("via");
  const original=heard.at(-1);
  tx("Skyhawk 198TX say again slower");
  until(()=>heard.at(-1).repeat&&!w.air.busy);
  assert.equal(heard.at(-1).key,original.key);
  assert.ok(heard.at(-1).slow);
  tx("Skyhawk 198TX request progressive taxi");
  waitFor("first");tx();
  waitFor("second");tx();
  waitFor("last");tx();
  waitFor("switch");tx();
  assert.equal(w.need,"tune");
  assert.ok(w.tune());
  assert.equal(w.station,"tower");
  assert.equal(w.air.short,false);
  assert.equal(w.contact,false);
}
{
  const {w,tx,until,heard}=flight({field:"KSQA",start:"hold",mix:"final"});
  const lead=w.ahead;
  tx(objective(w).alternative);
  until(()=>heard.some(q=>q.tag==="position-"+lead.id));
  assert.equal(heard.at(-1).who.id,lead.id);
  until(()=>!w.air.busy);
  tx("Butler County traffic Skyhawk Eight Tango X-ray departing Runway 24 straight out Butler County",{issue:true});
  assert.equal(w.own.phase,"hold");
  assert.ok(!w.runway||w.runway!==w.own.id);
  assert.ok(heard.every(line=>line.who&&!line.own));
}
{
  // The aircraft ahead goes around while the student is transmitting.
  // No false retry and no stale "follow" after that call finally arrives.
  const {w,tx,waitFor,until,heard}=flight({start:"arrival",mix:"around"});
  tx();waitFor("traffic");
  until(()=>w.lead?.remaining<12&&!w.air.busy);
  const answer=tx(objective(w).example,{seconds:7});
  assert.ok(answer.changed);
  assert.equal(w.retries,0);
  assert.ok(!w.following);
  waitFor("continue");
  assert.equal(heard.at(-1).key,"tower.aheadAround");
}
{
  const {w,tx,waitFor,until}=flight({start:"ramp",seed:103,mix:"final"});
  tx();waitFor("via");tx();
  waitFor("switch");tx();
  assert.equal(w.code,"4263");
  assert.ok(w.tune());
  tx();until(()=>!w.air.busy&&!w.pending&&w.need!=="listen");
  if(w.need==="hold"){tx();waitFor("takeoff");}
  tx();
  waitFor("vfr");tx();
  assert.equal(w.code,"1200");
  assert.equal(w.station,"tower");
}
// The first controller call may ask for the missing ATIS. A negative
// answer asks for time, and does not confirm receipt of the code.
for(const [start,need,first] of [
  ["inbound","entryWeather","Liberty Tower Skyhawk 198TX ten southeast twenty five hundred inbound to land"],
  ["ramp","atis","Liberty Ground Skyhawk 198TX at the FBO ramp request taxi"]
]){
  const {w,tx,heard,waitFor,until}=flight({start});
  tx(first);
  waitFor(need);
  assert.match(heard.at(-1).text,/information Foxtrot/);
  tx("Negative Skyhawk 198TX");
  waitFor(need);
  assert.ok(w.gettingWeather);
  assert.equal(w.own.phase,start);
  assert.ok(w.preview("affirmative Skyhawk 198TX").issue);
  assert.ok(w.preview("information Tango Skyhawk 198TX").issue);
  tx();
  assert.ok(!w.gettingWeather);
  if(start==="ramp")continue;
  waitFor("entryInstruction");
  const assignment=heard.at(-1).key;
  assert.equal(assignment,"tower.enterStraight");
  assert.ok(w.preview("straight in 32 cleared to land will report 3 mile final Skyhawk 8TX").issue);
  tx("Skyhawk 8TX say again");
  // A clearance to traffic on final can precede the repeat. Wait for
  // the actual reply to this pilot, not just a break in the frequency.
  until(()=>heard.at(-1)?.own&&heard.at(-1).repeat&&!w.air.busy,36);
  assert.equal(w.need,"entryInstruction");
  assert.equal(heard.at(-1).key,assignment);
  tx();
  assert.equal(w.own.phase,"straightIn");
  assert.ok(!w.accepted);
  assert.notEqual(w.slot,"own");
  waitFor("threeFinal");
  assert.ok(w.preview("Skyhawk 8TX 3 mile final runway 23").issue);
  tx("Skyhawk 8TX going around");
  assert.equal(w.own.phase,"around");
  assert.ok(!w.straightFinal);
}
{
  const {w,advance}=flight({start:"inbound"});
  advance(170);
  assert.ok(w.done?.incomplete);
  assert.equal(w.own.phase,"inbound");
}
// An extended downwind is still a valid flight when Tower holds the
// turn through several other arrivals. End only for an unanswered call.
{
  const {w,tx,waitFor,until}=flight({start:"arrival",mix:"final",density:"steady"});
  tx();waitFor("traffic");tx("Negative contact Skyhawk 198TX");
  waitFor("extend");tx();
  w.turnAfter=w.now+235;
  until(()=>w.need==="land"&&!w.air.busy,360);
  assert.equal(w.own.phase,"downwind");
  assert.ok(w.own.p.u>w.frame.end+830);
  tx();
  until(()=>w.own.phase==="base");
  assert.ok(!w.done);
}
// Passing a reporting point without a transmission must not leave a
// "three mile final" cue active at the threshold.
{
  const {w,tx,waitFor,until}=flight({start:"inbound",mix:"open"});
  tx();waitFor("entryInstruction");tx();waitFor("threeFinal");
  until(()=>w.need==="continueOne"&&!w.air.busy);
  assert.equal(w.passes,1);
  tx();waitFor("oneFinal");
  assert.ok(Math.abs(w.own.p.u-w.frame.end-w.frame.nm)<.1*w.frame.nm);
  until(()=>w.own.phase==="around");
  assert.equal(w.passes,2);
  assert.notEqual(w.runway,"own");
}
for(const field of ["KSQT","KSQA"]){
  const {w,tx,waitFor,phases,advance,until}=flight({field,start:"inbound",mix:"final"});
  tx();
  waitFor("overhead");
  assert.equal(w.own.p.ft,1500);
  tx();
  until(()=>w.own.phase==="teardrop");
  while(Math.abs(w.own.p.v)<Math.abs(w.frame.down)+160){
    assert.equal(w.own.p.ft,1500);
    advance(.2);
  }
  until(()=>w.own.phase==="outside"||w.own.phase==="entry");
  assert.equal(w.own.p.ft,1000);
  if(w.own.phase==="outside"){
    assert.equal(w.need,"giveSpace");waitFor("giveSpace");tx();
  }
  waitFor("on45");
  assert.equal(w.own.p.ft,1000);
  tx();
  waitFor("report");
  assert.ok(phases.has("entry"));
  assert.equal(w.own.phase,"downwind");
  assert.equal(w.own.p.ft,1000);
}
let total=0;
for(const field of frequencyFields){
  for(const start of ["arrival","hold","ramp","inbound"]){
    for(const mix of ["final","slow","around","open","rollout"]){
      for(const alternate of [false,true]){
        const f=flight({field:field.id,start,mix,seed:alternate?(start==="inbound"?102:103):101,density:alternate?"steady":"busy"});
        f.complete({alternate});
        if(!field.tower)assert.ok(f.heard.every(q=>q.who));
        if(field.tower&&start==="ramp")assert.ok(f.phases.has("hold"));
        total++;
      }
    }
  }
}
// A crosswind after a go-around, a departure joining the circuit
// and an extended downwind can compete for the same stretch of sky.
for(const [field,start,mix,seed] of [
  ["KSQM","hold","final",164],["KSQM","ramp","final",143],
  ["KSQM","inbound","around",108],["KSQM","inbound","open",143],
  ["KSQT","inbound","rollout",157],["KSQA","inbound","slow",1187]
]){
  flight({field,start,mix,seed}).complete({alternate:true});
  total++;
}
for(const op of ["low approach","stop and go","touch and go","the option"]){
  for(const choice of op==="the option"?["low","stopgo","tng","full"]:[null]){
    const f=flight({start:"arrival",mix:"final"});
    const w=f.complete({firstPlan:op,choice});
    assert.equal(f.phases.has("low"),choice==="low"||op==="low approach");
    assert.equal(f.phases.has("stopped"),choice==="stopgo"||op==="stop and go");
    assert.equal(w.touches,Number(["tng","stopgo"].includes(choice)||["stop and go","touch and go"].includes(op)));
    total++;
  }
}
console.log(seen.size+" recordings and "+total+" full flights, clearances, cancellations, changing plans, spacing and CTAF coordination passed.");
