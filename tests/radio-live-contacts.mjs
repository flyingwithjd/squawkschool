// Exercise the actual key-down path, including unmonitored channels.
// A script being queued, expired, substituted, replayed or tuned out
// must not let a pilot initiate a three-character callsign.
import assert from "node:assert/strict";
import {sector} from "../radio-live/routes.js";
import {Flight} from "../radio-live/flight.js";
import {crewFor,addressTraffic,registration} from "../radio-live/contacts.js";
import {airportById} from "../radio-live/fields.js";
import {radioFleet} from "../radio/data/frequency-calls.js";
import {spellString,validTail} from "../radio/js/callsign.js";
import {recordedSeconds} from "./radio-live-duration.mjs";

const traffic=new Set(),stations=new Set(),voices=new Set(),first=new Set();
let full=0,short=0,shortened=0,reentries=0,transfers=0,partial=0;
const sectors=new Set();
const roles=["tower","ground"];
for(const field of ["KSQM","KSQX"]){
  const counts={Nick:0,am_onyx:0};
  for(let seed=0;seed<2500;seed++){
    const crew=crewFor(airportById(field),seed);
    if(crew.tower==="Nick")counts.Nick++;
    if(crew.ground==="am_onyx")counts.am_onyx++;
    assert.ok(crew.tower==="Nick"||crew.ground==="am_onyx");
  }
  for(const n of Object.values(counts))assert.ok(n>1500&&n<1980,field+" "+JSON.stringify(counts));
  for(let seed=0;seed<+(process.env.CONTACT_SEEDS||10);seed++){
    const t=new Flight({field,mission:seed%2?"depart-ramp":"touch",seed},true);
    const w=t.world,air=w.air;
    if(process.env.CLOCK)air.duration=q=>recordedSeconds(w,q);
    const contacts=new WeakMap(),seen=new Set();
    const start=air.begin.bind(air);
    air.begin=q=>{
      start(q);
      if(q.own)return;
      const actor=q.who||q.addressee;
      assert.ok(actor,q.key);
      const plane=w.planes.get(actor.id);
      assert.ok(plane,q.key);
      assert.equal(plane.actor,actor,q.key);
      assert.ok(validTail(actor.tail),actor.tail);
      let state=contacts.get(plane);
      const initial=state?.station!==q.station;
      if(initial){
        if(state)transfers++;
        else if(seen.has(actor.id))reentries++;
        state={station:q.station};
        contacts.set(plane,state);
        seen.add(actor.id);
      }
      const label=[field,w.field.rw,seed,Math.round(w.now),q.key,q.text].join(" / ");
      const suffix=spellString(actor.tail.slice(-3)),all="November "+spellString(actor.tail);
      const reduced="November "+suffix;
      if(q.who){
        if(q.shortID){
          assert.ok(!initial&&state.permission,label);
          assert.ok(q.text.includes(actor.short+" "+suffix),label);
          short++;
        }else{
          assert.ok(q.text.includes(all),label);
          full++;
        }
        state.called=true;
        if(initial)first.add(q.station+"/"+q.key.split(".").at(-1));
        if(/\.toTower\.inbound/.test(q.key)){
          assert.ok(w.frame.outside(plane.p),label);
          assert.ok(Math.abs(w.frame.range(plane.p)-6)<.49,label);
          assert.ok(q.text.toLowerCase().includes("six miles "+sector(w,plane).toLowerCase()),label);
          assert.ok(q.text.endsWith("with "+w.weather.atisWord+"."),label);
          assert.equal(plane.p.ft,2000);
          sectors.add(sector(w,plane).toLowerCase());
        }
      }else{
        assert.equal(q.address,q.shortID?reduced:all,label);
        assert.ok(q.text.startsWith(q.address+", "),label);
        assert.ok(!q.text.startsWith(q.address+", November "),label);
        if(q.shortID){
          assert.ok(!initial&&state.established,label);
          shortened++;
        }
        state.permission=q.shortID;
        if(state.called)state.established=true;
        if(roles.includes(q.station))assert.equal(q.voice,w.field.crew[q.station],label);
        voices.add(q.voice);
      }
      stations.add(q.station);traffic.add(actor.tail);
    };
    // Keep uninterrupted feeds as well as listening sessions with
    // frequent retunes, including mid-transmission joins on Departure.
    const stationsToVisit=["departure","tower","ground"];
    let next=seed%3?Infinity:0,visit=0;
    while(w.now<960){
      if(w.now>=next){
        t.changeStation(stationsToVisit[visit++%stationsToVisit.length]);
        next=w.now+51.5;
      }
      t.tick(.5);
      if(air.active&&w.now-air.active.time>=air.duration(air.active))air.finish(air.active.serial);
      if(air.take()?.offset)partial++;
      assert.ok(!w.contact&&!air.short);
    }
  }
}
assert.ok(transfers>0&&reentries>0&&short>0&&shortened>0);
assert.ok([...first].some(k=>k.startsWith("tower/inbound")));
assert.ok([...first].some(k=>k==="ground/rampCall"));
assert.ok([...first].some(k=>k==="tower/intersection"));
assert.ok([...first].some(k=>k.startsWith("ground/clear")));
assert.ok(first.has("departure/level")&&partial>0);
for(const voice of ["Nick","James","af_kore","am_onyx"])assert.ok(voices.has(voice),voice);

// The same short suffix on a new aircraft must never authorize either
// participant. Full IDs are safe even if a similar tail joins mid-call.
{
  const w=new Flight({field:"KSQM",mission:"arrival",seed:2}).world;
  const a=registration(radioFleet[1]);
  const here={actor:a,radio:{station:"tower",short:true,called:true,established:true}};
  w.planes=new Map([[a.id,here],["similar",{actor:{tail:"9188B",call:"Skyhawk 9188B"}}]]);
  const pilot={...w.air.book.get(a.id+".toTower.downwind")};
  addressTraffic(w,pilot);
  assert.equal(pilot.shortID,false);
  assert.equal(here.radio.short,false);
  const atc={...w.air.book.get(a.id+".fromTower.land")};
  addressTraffic(w,atc);
  assert.equal(atc.shortID,false);
  assert.equal(atc.address,"November "+spellString(a.tail));
  w.planes.delete("similar");
  const after={...w.air.book.get(a.id+".toTower.downwind")};
  addressTraffic(w,after);
  assert.equal(after.shortID,false);
  const clear={...w.air.book.get(a.id+".fromTower.land")};
  addressTraffic(w,clear);
  assert.equal(clear.shortID,true);
  const readback={...w.air.book.get(a.id+".toTower.downwind")};
  addressTraffic(w,readback);
  assert.equal(readback.shortID,true);
}

// A student may use the aircraft type with every digit or the whole
// November registration. An early suffix prompts a retry on ATC, while
// CTAF remains tolerant. Help changes only after a received ATC call.
for(const [field,mission] of [["KSQM","inbound"],["KSQM","departure"],["KSQX","taxi"],["KSQX","taxi-in"],["KSQT","departure"]]){
  const t=new Flight({field,mission,seed:7,tail:"N816CM"});
  const w=t.world,h=t.help().example;
  assert.ok(h.includes(w.cs.fullSpoken),h);
  const tryID=id=>w.preview(h.replace(w.cs.fullSpoken,id));
  for(const id of [w.cs.fullSpoken,"November Eight One Six Charlie Mike"])assert.ok(!tryID(id).issue,h);
  for(const id of [w.cs.abbrevSpoken,"November Six Charlie Mike"]){
    const p=tryID(id);
    assert.equal(!!p.issue,!!w.field.tower,h);
    if(w.field.tower)assert.equal(p.reply,"sayFull");
  }
}
console.log({aircraft:traffic.size,first:first.size,full,short,shortened,transfers,reentries,partial,sectors:[...sectors],stations:[...stations],voices:[...voices]});
