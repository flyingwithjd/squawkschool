// node tests/radio-live-runways.mjs
// The published airport geometry is the reference here. A controller and
// pilot can agree with one another and still be wrong about the pavement.
import assert from "node:assert/strict";
import {Flight,frequencyFields,configuration,newFlight} from "../radio-live/flight.js";
import {dispatch,forecasts,inUse,ends,taxiName,degrees} from "../radio-live/runways.js";
import {liveAirport} from "../radio-live/fields.js";
import {speakRunway} from "../radio/js/callsign.js";

const bearing=(dx,dz)=>(Math.atan2(dx,-dz)*180/Math.PI+360)%360;
const error=(a,b)=>Math.abs(Math.atan2(Math.sin((a-b)*Math.PI/180),Math.cos((a-b)*Math.PI/180))*180/Math.PI);
const close=(a,b,tolerance=.02)=>assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b}`);
const contains=(text,phrase)=>assert.ok(text?.toLowerCase().includes(phrase.toLowerCase()),`${phrase} missing from "${text}"`);
let trials=0,directions=0,exits=0;
const covered=new Set();

function verifyLayout(w){
  const {field:f,frame,airport:ap}=w;
  const {rw,ops}=f;
  const strip=ap.runways.find(r=>r.ends.includes(rw));
  const sign=strip.ends[0]===rw?1:-1;
  const heading=bearing(sign*(strip.x2-strip.x1),sign*(strip.z2-strip.z1));
  close(error(frame.hdg,heading),0);
  const rot=ap.rotDeg*Math.PI/180;
  function world(p){
    const {u,v}=frame.toChart(p);
    return {x:u*Math.cos(rot)-v*Math.sin(rot),z:u*Math.sin(rot)+v*Math.cos(rot)};
  }
  const center=world({u:0,v:frame.center});
  const ahead=world({u:-100,v:frame.center});
  close(center.x,(strip.x1+strip.x2)/2);
  close(center.z,(strip.z1+strip.z2)/2);
  close(error(bearing(ahead.x-center.x,ahead.z-center.z),heading),0);
  const pavement=new Set(ap.taxiways.map(t=>t.id));
  assert.ok(pavement.has(ops.via));
  for(const [name,p] of [[ops.entry,frame.hold],[ops.off,frame.exit],[ops.early,frame.golf]]){
    if(!name)continue;
    assert.ok(pavement.has(name),rw+" "+name);
    const {x,z}=world(p);
    // Measure both the along-runway position and which side of the
    // painted line this aircraft occupies. At a crossing, both sides
    // can have a sign with the same runway and taxiway names.
    const bars=ap.holdLines.filter(b=>b.twy===name&&b.rwy.split("-").includes(rw));
    const sin=Math.sin(heading*Math.PI/180),cos=Math.cos(heading*Math.PI/180);
    const offset=(x-center.x)*cos+(z-center.z)*sin;
    const actual=bars.map(b=>({
      along:(b.x-x)*sin-(b.z-z)*cos,
      across:(b.x-center.x)*cos+(b.z-center.z)*sin
    }));
    assert.ok(actual.some(b=>Math.abs(b.along)<.02&&offset*b.across>0&&
      Math.abs(offset)-Math.abs(b.across)>=8.9&&Math.abs(offset)-Math.abs(b.across)<16),JSON.stringify({rw,name,actual}));
    const back=frame.fromChart(frame.toChart(p));
    close(back.u,p.u);close(back.v,p.v);
  }
  const turn=(a,b,c)=>(b.u-a.u)*(c.v-b.v)-(b.v-a.v)*(c.u-b.u)<0?"left":"right";
  assert.equal(f.apronHand,turn(frame.ramp,frame.turn,frame.bayPath[0]));
  assert.equal(f.entryHand,turn(frame.bayPath.at(-1),...frame.toHold));
  assert.ok(frame.hold.u>frame.exit.u);
  assert.equal(ops.hand,frame.exit.v<frame.center?"right":"left");
  assert.equal(f.hold,taxiName[ops.entry]);assert.equal(f.exit,taxiName[ops.off]);
}

function verifySpeech(w){
  const {field:f,weather:wx,observation:o}=w;
  const line=key=>w.air.book.get(key)?.text;
  const rw=speakRunway(f.rw),wind=f.report.report;
  contains(o.text,"wind "+degrees(wx.windDir)+" at "+wx.windSpeed);
  contains(o.tts,wind);
  if(!f.tower){
    assert.doesNotMatch(o.text,/\brunways?\b/i);
    for(const a of w.fleet){
      for(const key of ["taxi","ready","final","clear","taxiV","readyV","finalV","clearV"])
        contains(line(a.id+"."+key),"runway "+rw);
      contains(line(a.id+".readyV"),"at "+f.hold);
      for(const key of ["clear","clearV"])contains(line(a.id+"."+key),f.exit);
    }
    return;
  }
  contains(o.text,"information "+wx.atisWord);
  contains(o.text,"runway "+f.rw);contains(o.tts,"runway "+rw);
  if(f.parallel){
    contains(o.text,"Runways "+f.rw+" and "+f.parallel.rw);
    contains(o.tts,"Runways "+rw+" and "+speakRunway(f.parallel.rw));
    contains(line("ground.active"),"expect Runway "+rw+" for departure");
    contains(line("tower.active"),"Runway "+rw+" for arrivals, "+f.side+" traffic");
    contains(line("tower.active"),"parallel departures");
    contains(line("departure.active"),f.short+" is landing Runway "+rw);
    assert.equal(/\bintersection departures at victor\b/i.test(o.text),!!f.metro&&f.rw==="32L"&&[320,330].includes(wx.windDir));
  }
  for(const key of ["ground.code","tower.check"])contains(line(key+w.info),"information "+wx.atisWord);
  for(const key of ["ground.wind","tower.wind","tower.windLand","tower.windTakeoff","tower.windTouch"])
    contains(line(key+w.info),wind);
  for(const key of ["ground.active","ground.taxi","ground.last","tower.active","tower.lineup","tower.clearStraight","tower.land","tower.touch"])
    contains(line(key),"runway "+rw);
  if(f.id==="KSQM"){
    assert.equal(f.side,f.rw.endsWith("L")?"left":"right");
    contains(line("ground.taxi"),"via "+f.taxiway+", "+f.hold);
    contains(line("ground.park"),"via "+f.taxiway);
    for(const key of ["ground.parkFirst","ground.parkFirst_v0"]){
      contains(line(key),f.apronHand+" on "+f.taxiway);
      assert.doesNotMatch(line(key),/straight ahead/i);
    }
    contains(line("ground.backFirst"),f.entryHand+" on "+f.taxiway+", hold short of "+f.hold);
    contains(line("ground.bayFromF"),"on "+f.taxiway);
    contains(line("ground.taxiBack"),"via "+f.taxiway+", "+f.hold);
    contains(line("tower.leftOrbit"),(f.side==="left"?"right":"left")+" three sixty");
    for(const key of ["tower.afterClosed","tower.askRight","tower.clearClosed","tower.goAck","tower.goSpacing"])
      contains(line(key),f.side+" closed traffic");
  }
  contains(line("tower.exit"),f.ops.hand+" at "+f.exit);
  contains(line("ground.exitHold"),"hold position on "+f.exit+", traffic on "+f.taxiway);
  for(const key of ["ground.last","ground.last_v0"])contains(line(key),f.entryHand+" on "+f.hold);
  for(const a of w.fleet){
    const actor=key=>line(a.id+"."+key);
    contains(actor("toTower.ready"),rw+" at "+f.hold);
    contains(actor("toGround.clear"),rw+" at "+f.exit);
    contains(actor("fromTower.wind"+w.info),wind);
    for(const key of ["fromTower.clear","fromTower.clearV"]){
      contains(actor(key),f.ops.hand+" at "+f.exit);exits++;
    }
    if(f.ops.early){
      for(const key of ["fromTower.golf","toTower.golf"]){
        contains(actor(key),f.ops.hand+" at "+taxiName[f.ops.early]);exits++;
      }
      contains(actor("toGround.clearGolf"),rw+" at "+taxiName[f.ops.early]);
    }
  }
}

for(const base of frequencyFields){
  const id=base.id,ap=liveAirport(base);
  const paved=ap.runways.flatMap(s=>s.ends);
  assert.deepEqual(ends[id].map(e=>e.rw).sort(),paved.sort());
  // Include the 359/000 wrap and every intermediate quartering angle,
  // independently of which observations have broadcast recordings.
  for(let wind=1;wind<=360;wind++)for(let parallel=0;parallel<2;parallel++){
    const best=Math.min(...paved.map(rw=>error(parseInt(rw)*10,wind)));
    const active=inUse(id,wind,5,parallel);
    close(error(parseInt(active.rw)*10,wind),best);
    assert.equal(inUse(id,wind,4,parallel).rw,ends[id][0].rw);
    directions++;
  }
  const generated=new Set();
  for(let seed=0;seed<512;seed++)generated.add(dispatch(base,{seed}).rw);
  assert.deepEqual([...generated].sort(),paved);
  for(const wx of forecasts(id)){
    const assigned=new Set();
    for(let seed=0;seed<64;seed++){
      const cfg=configuration({field:id,mission:"pattern",wind:wx.wind,seed});
      const f=dispatch(base,cfg);
      if(assigned.has(f.rw))continue;
      assigned.add(f.rw);covered.add(id+"/"+f.rw);trials++;
      const flight=new Flight(cfg),w=flight.world;
      assert.equal(w.field.rw,f.rw);
      assert.equal(w.weather.windDir,wx.wind);assert.equal(w.weather.windSpeed,wx.speed);
      assert.equal(w.info,wx.info);
      verifyLayout(w);verifySpeech(w);
      // Neither a request for help nor retuning weather is a new flight.
      const prior=w.field;
      flight.help();assert.ok(flight.weather());flight.tick(.8);assert.ok(flight.weather());
      assert.equal(w.field,prior);assert.deepEqual(w.field.report,wx);
      const again=dispatch(base,newFlight({field:id,mission:"pattern"},f));
      assert.notEqual(again.rw,f.rw);assert.notEqual(again.report.wind,wx.wind);
      const same=dispatch(base,newFlight(cfg,f));
      assert.equal(same.report.wind,wx.wind);
      if(f.parallel)assert.equal(same.rw,f.parallel.rw);
      else assert.equal(same.rw,f.rw);
      if(assigned.size===(base.tower?2:1))break;
    }
    assert.equal(assigned.size,base.tower?2:1);
  }
}
assert.equal(covered.size,16);
console.log({ends:covered.size,observations:trials,windDirectionsChecked:directions,turnoffCalls:exits});
