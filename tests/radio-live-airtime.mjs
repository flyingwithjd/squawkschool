// The carrier keeps its voice, speed and elapsed position while the
// student is on another frequency. The test clock only advances by tick().
import assert from "node:assert/strict";
import {Flight} from "../radio-live/flight.js";
import {prefixFor,takeFor} from "../radio-live/channel.js";
import {transmissionSeconds} from "../radio-live/airtime.js";
import {clipMs} from "../radio-live/wind-takes.js";
import {onAirMs} from "../radio-live/clip-time.js";
import {crewMs,crewTakes} from "../radio-live/crew-takes.js";
import {buildCallsign,spellString} from "../radio/js/callsign.js";

const setup={field:"KSQX",mission:"departure",seed:7,wind:140};
const close=(a,b)=>assert.ok(Math.abs(a-b)<.005,JSON.stringify({a,b}));
let timings=0;
for(const seed of [7,3,1]){
  const w=new Flight({...setup,seed}).world;
  for(const key of ["tower.holdHeading","ground.routeAC","departure.contact",
      "tr-cherokee.fromTower.enter","tr-cherokee.fromGround.bayExit","tr-cherokee.toTower.base"]){
    const q=w.air.book.get(key);
    assert.ok(q,key);
    const cs=buildCallsign("N824XQ","Twin Star");
    const addresses=q.own?[cs.fullSpoken,cs.abbrevSpoken,w.cs.fullSpoken,w.cs.abbrevSpoken]:
      q.who?[undefined]:[q.addressee.tail,q.addressee.tail.slice(-3)].map(id=>"November "+spellString(id));
    for(const address of addresses){
      const line={...q,address};
      const file=takeFor(w.field,key,line);
      const seconds=transmissionSeconds(w,line);
      assert.ok(seconds>0&&Number.isFinite(seconds),JSON.stringify([seed,key,address]));
      for(const rate of [.8,.9,1,1.1]){
        close(transmissionSeconds(w,line,rate),seconds/rate);
        close(transmissionSeconds(w,{...line,slow:true},rate),seconds/.76);
      }
      if(q.addressee){
        const addressId=prefixFor(line);
        assert.ok(addressId,"An actor should have a continuous address");
        const take=crewTakes[line.voice+"|"+line.address+","];
        const gap=take?Math.max(0,65-take[3]):0;
        close(seconds,(onAirMs(file,clipMs[file])+onAirMs(addressId,crewMs[addressId]??clipMs[addressId])+gap)/1070);
      }
      if(q.who)close(seconds,onAirMs(file,clipMs[file])/1070);
      if(q.own)assert.ok(seconds>onAirMs(file,clipMs[file])/1070);
      timings++;
    }
  }
}

// The pilot misses key-up, catches the end, flips twice more, and
// misses the sign-off. Never start or end the original order twice.
for(const rate of [.8,1.1]){
  const f=new Flight(setup),w=f.world,a=w.air;
  a.receiverTime=(world,q)=>transmissionSeconds(world,q,rate);
  assert.ok(f.changeStation("123.025"));
  let began=0,ended=0;
  const q=a.put("tower.holdHeading",{delay:0,priority:9,begin:()=>++began,end:()=>++ended});
  f.tick(.08);
  assert.equal(a.inProgress.get("tower"),q);
  assert.equal(began,1);
  const seconds=transmissionSeconds(w,q,rate);
  close(q.seconds,seconds);
  for(const portion of [.43,.88]){
    f.tick(q.time+seconds*portion-w.now);
    assert.ok(f.changeStation("tower"));
    const joined=a.take();
    assert.equal(joined,q);
    close(joined.offset,seconds*portion);
    close(a.remaining(q),seconds*(1-portion));
    assert.equal(ended,0);
    assert.ok(f.changeStation("123.025"));
  }
  f.tick(q.time+seconds+.15-w.now);
  assert.equal(ended,1);
  assert.equal(began,1);
  assert.notEqual(a.inProgress.get("tower"),q);
  assert.ok(f.changeStation("KSQM.tower"));
  assert.equal(w.com.source.air.receiverTime,a.receiverTime);
}
console.log({timings,tuneIns:4});
