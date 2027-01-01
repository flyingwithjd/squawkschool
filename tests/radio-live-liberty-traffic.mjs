// Actual scheduled visitors use both runways. Check every transmission,
// including untuned stations, and follow the rollout through departure.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {locationOf} from "../radio-live/flight.js";
import {radioParts} from "../radio-live/channel.js";
import {continuous} from "../radio-live/crew.js";
import {pilotIDs,wholeKey} from "../radio-live/contacts.js";
import {libertyEnds} from "../radio-live/fields.js";
import {windTakes} from "../radio-live/wind-takes.js";
import {speakRunway} from "../radio/js/callsign.js";
import {runwayBlock} from "../radio/js/frequency-traffic.js";

const gap=(p,q)=>Math.hypot(p.u-q.u,p.v-q.v);
const ends=new Set(),origins=new Set();
const sector={"32L":"west","32R":"north","14L":"east","14R":"south"};
function track(wind,seed,idle=0){
  const s=pilot({field:"KSQM",mission:"free",start:"ramp",wind,seed},idle);
  const {flight,w,air}=s,f=w.frame;
  air.duration=q=>recordedSeconds(w,q);
  const {rw}=w.field.parallel,other=libertyEnds[rw];
  const log=[],seen=new Set(),begin=air.begin.bind(air),tick=flight.tick.bind(flight);
  let subject;
  air.begin=q=>{
    begin(q);
    const a=w.planes.get(q.who?.id||q.target);
    if(!a)return;
    const call=q.key.split(".").slice(1).join(".");
    if(call.startsWith("toTower.inbound")){
      const {x,z}=f.relative(a.p);
      const dir=(Math.atan2(x,-z)*180/Math.PI+360)%360;
      const cardinal=["north","east","south","west"][Math.round(dir/90)%4];
      assert.equal(cardinal,sector[w.field.rw]);
      assert.ok(Math.abs(dir-Math.round(dir/90)*90)<22.5);
      assert.ok(Math.abs(f.range(a.p)-6)<.5&&a.p.ft===2000);
      assert.ok(q.text.includes("six miles "+cardinal),q.text);
      origins.add(w.field.rw);
    }
    if(!a.gate?.liberty)return;
    subject??=a;
    if(subject!==a)return;
    const id=pilotIDs(a.actor);
    if(call==="toGround.taxiV"||call==="toTower.stripReady"){
      assert.ok(!q.shortID&&q.text.includes(id.full),q.text);
      assert.ok(q.text.startsWith("Liberty "+(q.station==="ground"?"Ground":"Tower")+", "));
    }
    if(call.endsWith(".stripBay")||call.endsWith(".stripEnd"))assert.ok(q.text.includes(a.gate.lane),q.text);
    if(/stripEnd|stripReady|queueStrip|launchStrip|cancelStrip/.test(call))
      assert.ok(q.text.includes(speakRunway(rw)),q.text);
    if(/stripReady|stripEnd/.test(call))assert.ok(q.text.includes(a.gate.via));
    if(q.station==="tower"&&!call.endsWith(".out")){
      assert.equal(a.phase,"atStrip");
      assert.ok(gap(f.toChart(a.p),other.hold)<.01);
      if(/\.(?:launch|cancel)Strip$/.test(call))assert.equal(w.stripTraffic,a);
    }
    if(call.endsWith(".out")){
      assert.equal(a.phase,"departStrip");
      assert.ok(f.outside(a.p));
      if(!q.who){
        const full=continuous(q.voice,q.text)||windTakes["whole/"+wholeKey(q)];
        assert.ok(full);
        assert.deepEqual(radioParts(w.field,q),{id:full});
      }
    }
    log.push(call);
  };
  flight.tick=dt=>{
    tick(dt);
    for(const a of w.planes.values()){
      if(!a.gate?.liberty)continue;
      const p=f.toChart(a.p);
      assert.equal(a.gate.rw,rw);
      assert.notEqual(w.slot,a.id);
      assert.notEqual(w.runway,a.id);
      if(a.p.ft<10&&w.own.phase!=="observer"&&w.own.p.ft<10)
        assert.ok(gap(a.p,w.own.p)>24,"Overlapping aprons");
      if(a.phase==="apron")assert.ok(gap(p,other.ramp)<.01);
      if(a.phase==="toStrip"){
        const label=locationOf(w,a);
        if(gap(p,other.ramp)<24)assert.equal(label,"Leaving FBO ramp");
        else if(gap(p,other.hold)<10)assert.equal(label,"Taxiing on "+a.gate.via);
        else if(Math.abs(p.u)<100)assert.equal(label,"Taxiing on "+a.gate.lane);
      }
      if(a.phase==="parallelBay"){
        assert.ok(gap(p,other.bay)<.01);
        assert.ok(locationOf(w,a).includes(a.gate.lane));
      }
      if(a.phase==="atStrip")assert.ok(locationOf(w,a).includes(rw));
      if(["ontoStrip","onStrip"].includes(a.phase)||a.phase==="departStrip"&&a.p.ft<700){
        assert.equal(w.stripTraffic,a);
        assert.equal(runwayBlock(w,w.own,true),"departing");
      }
      if(a.phase==="onStrip"||a.phase==="departStrip"){
        assert.ok(Math.abs(p.v-other.line.v)<.01);
        assert.ok(Math.abs(a.hdg-wind)<.1);
      }
      seen.add(a.phase);
    }
  };
  return {...s,log,seen};
}

// Hear the pilot on Ground, request departure as Tower starts to issue
// their clearance, then check the student's runway remains protected.
for(const wind of [320,140])for(const seed of [1,3]){
  const s=track(wind,seed),{air,w,log,seen}=s;
  ends.add(w.field.parallel.rw);
  s.drive(w=>w.need==="departure",(w,h)=>w.need==="bayQuery"?h.alternative:h.example);
  s.until(()=>w.stripTraffic&&!air.busy,200);
  assert.equal(w.stripTraffic.phase,"atStrip");
  s.send();
  s.drive(w=>w.need==="hold");
  assert.equal(air.lastOwn.instruction,"tower.shortDepart");
  assert.equal(w.own.phase,"hold");
  s.drive(w=>w.need==="takeoff");
  assert.ok(!w.stripTraffic);
  s.send();
  s.until(()=>log.includes("toTower.out"),120);
  assert.deepEqual(log.slice(0,3),["toGround.taxiV","fromGround.stripBay","toGround.stripBay"]);
  assert.match(log[3],/^toGround\.checkedV?$/);
  assert.deepEqual(log.slice(4),["fromGround.stripEnd","toGround.stripEnd","toTower.stripReady",
    "fromTower.launchStrip","toTower.launchStrip","fromTower.out","toTower.out"]);
  for(const phase of ["apron","toStrip","parallelBay","atStrip","ontoStrip","onStrip","departStrip"])
    assert.ok(seen.has(phase),phase);
  // A departure heading across the inbound sector can delay the next
  // arrival. Check its actual approach on a listening-only run then.
  if(!origins.has(w.field.rw))
    track(wind,seed,1).until(()=>origins.has(w.field.rw),620);
}
assert.equal(ends.size,4);
assert.equal(origins.size,4);

// Put an aircraft on a one-mile final as the other pilot checks in.
// Tower must hear a hold-short readback and wait for the actual exit.
{
  const s=track(140,3,1),{w,air,flight,log}=s,f=w.frame;
  s.until(()=>log.includes("toTower.stripReady"),220);
  const actor=w.fleet.find(p=>w.traffic.available(p));
  const arrival=w.traffic.spawn(actor,{u:f.end+f.nm,v:f.center,ft:365,hdg:f.hdg},"final");
  w.slot=arrival.id;
  w.traffic.final(arrival,48,true);
  s.until(()=>log.includes("toTower.queueStrip"),34);
  assert.ok(!w.stripTraffic);
  s.until(()=>log.includes("fromTower.launchStrip"),210);
  assert.ok(!w.runway&&!w.slot&&arrival.p.ft===0);
  // Catch part of the departure clearance, leave and tune back in.
  // Receiver changes cannot release the pilot or start the call twice.
  const departure=w.stripTraffic;
  assert.ok(flight.changeStation("tower"));
  s.advance(.5);
  const opening=air.active,serial=opening.serial;
  assert.ok(opening.key.endsWith(".fromTower.launchStrip"));
  assert.ok(flight.changeStation("ground"));
  s.advance(.5);
  assert.equal(air.inProgress.get("tower"),opening);
  assert.equal(departure.phase,"atStrip");
  assert.ok(flight.changeStation("tower"));
  s.advance(.25);
  assert.equal(air.active,opening);
  assert.ok(opening.offset>=1&&opening.serial!==serial);
  assert.equal(w.stripTraffic,departure);
  s.until(()=>log.includes("toTower.out"),145);
  assert.deepEqual(log.slice(6),["toTower.stripReady","fromTower.queueStrip","toTower.queueStrip",
    "fromTower.launchStrip","toTower.launchStrip","fromTower.out","toTower.out"]);
}

// A go-around during a clearance readback closes the departure gap.
// The pilot acknowledges cancellation and waits for a fresh clearance.
{
  const s=track(320,1,1),{w,flight,air,log}=s;
  assert.ok(flight.changeStation("tower"));
  s.until(()=>air.active?.key.endsWith(".toTower.launchStrip"),235);
  const a=w.stripTraffic;
  const actor=w.fleet.find(p=>w.traffic.available(p));
  const conflict=w.traffic.spawn(actor,{...w.frame.climbOut},"around");
  s.until(()=>log.includes("toTower.cancelStrip"),30);
  s.advance(8);
  assert.equal(a.phase,"atStrip");
  assert.ok(!w.stripTraffic&&!a.track);
  w.traffic.leave(conflict,false);
  s.until(()=>a.phase==="onStrip",265);
  assert.equal(log.filter(c=>c==="toTower.launchStrip").length,2);
  assert.equal(log.filter(c=>c==="toTower.stripReady").length,1);
}
console.log("Liberty parallel traffic passed at all four ends, including actual approach sectors, interlocks, cancellation and release.");
