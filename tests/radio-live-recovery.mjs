// Exercise pilot corrections on a moving frequency. Use RECOVERY_SEEDS=165
// for longer runs, including all greetings, weather checks and reply delays.
import assert from "node:assert/strict";
import {frequencyFields,available,directions} from "../radio-live/flight.js";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

const seeds=Number(process.env.RECOVERY_SEEDS||10);
const services=["radio check","say altimeter","wind check","which runway in use","good evening","good morning","good afternoon"];
const alternatives=["shortQuestion","fullQuestion","orbitQuestion","immediate","radarOffer","afterTouch","radarTraffic","vectorReady"];
const repeatable=["exit","exitOnly","traffic","follow","continue","land","lineup","takeoff","hold"];
const stats={flights:0,incorrect:0,otherReplies:0,normal:0};

function fly(field,mission,seed){
  const s=pilot({field:field.id,mission:mission.id,seed,direction:directions[seed%directions.length]});
  const {air,w,flight}=s;
  air.duration=q=>recordedSeconds(w,q,[1,1.1,.8][seed%3]);
  const seen=new Set(),asked=new Set(),mode=seed%5;
  const say=words=>w.cs.fullSpoken+", "+words;
  function variation(text,issue=false){
    const p=w.preview(text);
    assert.equal(!!p.issue,issue,[w.need,w.own.phase,text,p.hint].join(" / "));
    s.send(text,{issue});
    stats[issue?"incorrect":"otherReplies"]++;
    // Leave time for ATC to respond before transmitting a correction.
    s.advance(2.5+seed%4);
    return true;
  }
  function vary(n,h){
    const words=h.example;
    if(mode<2){
      const wrong=words.replace(/runway (?:three two|two four|three zero)/i,"runway one eight");
      if(wrong!==words)return variation(wrong,true);
      if(mode===1){
        const err=words.replace(/(heading|squawk) (?:zero|one|two|three|four|five|six|seven|eight|nine)/i,"$1 nine").replace(/point \w+/i,"point four");
        if(err!==words&&/(?:heading|squawk|point)/i.test(words))return variation(err,true);
      }
      const omitted=words.replace(w.cs.fullSpoken,"").replace(w.cs.abbrevSpoken,"");
      if(field.tower&&omitted!==words)return variation(omitted,true);
    }
    if(!field.tower)return false;
    if(mode===2){
      if(!asked.has(w.station)){
        asked.add(w.station);
        const unit=w.station==="departure"?"Squawk Departure":field.short+" "+w.station;
        return variation(unit+", "+say(services[Math.floor(seed/5)%services.length]));
      }
      if(["hold","lineup","takeoff"].includes(n))return variation(say("verify our takeoff clearance"));
    }
    if(mode===3){
      if(["takeoff","lineup"].includes(n))return variation(say("not ready, need a minute"));
      if(h.alternative&&alternatives.includes(n)&&!/going around/i.test(h.alternative))
        return variation(h.alternative);
    }
    if(mode===4){
      if(["vector","altitudeRequest","reportReaching"].includes(n))return variation(say("stand by"));
      if(repeatable.includes(n)){
        s.advance(7+seed%13);
        // The instruction or even the phase of flight may have changed.
        if(!w.done&&w.need===n&&!w.pending&&!air.busy)return variation(say("say again slowly"));
        return true;
      }
    }
    return false;
  }
  try{
    while(!w.done&&w.now<2250){
      s.advance(.5);
      if(w.done||air.busy||w.pending)continue;
      const n=w.need;
      if(n==="tune"){assert.ok(flight.changeStation(w.handoff));continue;}
      const go=flight.mission.around&&!flight.pilotFinalGo&&w.own.phase==="final";
      if(n==="listen"&&!w.question&&!go)continue;
      if(n==="departure"&&!field.tower&&(w.blocked||w.ahead))continue;
      const h=flight.help(),label=w.station+"."+n;
      assert.ok(h.example,h.title);
      if(!seen.has(label)&&!go){
        seen.add(label);
        if(vary(n,h))continue;
      }
      s.send(h.example);
      stats.normal++;
    }
    assert.ok(w.done&&!w.done.incomplete,w.notes.at(-1)?.text);
    stats.flights++;
  }catch(cause){
    throw Error([field.id,mission.id,seed,w.now,w.own.phase,w.need].join(" / "),{cause});
  }
}
for(const f of frequencyFields)for(let seed=0;seed<seeds;seed++)
  for(const m of available(f.id))if(!m.free)fly(f,m,seed);
console.log(stats);
