// Run with node tests/radio-live-short-taxi.mjs. Drive actual readbacks
// and CTAF self-announcements through the receiver and movement clock.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {available,locationOf} from "../radio-live/flight.js";
import {ends} from "../radio-live/runways.js";
import {localRunway} from "../radio/data/frequency-calls.js";
import {callParts} from "../radio-live/call-parts.js";
import {exampleParts} from "../radio-live/example.js";
import {nextStep} from "../radio-live/guidance.js";

const distance=(p,q)=>Math.hypot(p.u-q.u,p.v-q.v);
let flights=0;
const flown=new Set(),continued=new Set();
function fly(field,wind,mission,{seed=0,idle=0,delay=0,alternate=false,weather=false}={}){
  const s=pilot({field,mission,seed,wind},idle);
  const {flight,w,air}=s,f=w.field,parking=mission==="taxi-in";
  const start=parking?"clear":"ramp",station=f.tower?"ground":"ctaf";
  const here=parking?w.frame.exit:w.frame.ramp,end=parking?w.frame.ramp:w.frame.hold;
  const tag=[field,f.rw,mission,seed,idle,delay].join(" ");
  air.duration=q=>recordedSeconds(w,q);
  let yielded=false;
  const tick=flight.tick.bind(flight);
  flight.tick=dt=>{
    tick(dt);
    if(flight.monitoring)return;
    yielded||=!!w.taxiQueue;
    assert.equal(w.own.p.ft,0,tag);
    assert.ok(Math.abs(w.own.p.v-w.frame.center)>27,tag);
    assert.notEqual(w.runway,"own",tag);
    assert.notEqual(w.slot,"own",tag);
    for(const a of w.planes.values())if(a.p.ft<10)
      assert.ok(distance(a.p,w.own.p)>=15,[tag,w.now,w.own.phase,a.id,a.phase].join(" "));
  };
  s.join();
  assert.equal(f.ops.heading,wind);
  assert.equal(flight.mission,available(field).find(m=>m.id===mission));
  assert.equal(w.taxiPractice,false); // Keep normal captions and notepad choices.
  assert.equal(w.taxiOnly,!parking);
  assert.equal(w.own.phase,start);
  assert.equal(w.need,start);
  assert.equal(w.tuned,station);
  assert.equal(w.own.hdg,parking?(wind+(f.ops.hand==="right"?90:270))%360:here.hdg);
  assert.ok(distance(w.own.p,here)<.01);
  assert.ok(locationOf(w).includes(parking?f.exit:"ramp"));
  assert.ok(flight.title.includes(parking?f.exit:f.rw));
  assert.doesNotMatch(flight.title+" "+flight.situation,/north ramp|cross|takeoff/i);
  if(weather){
    assert.equal(nextStep(flight)[0],"Weather");
    assert.ok(flight.weather());
    flight.tick(.5);
    const q=air.take();
    assert.equal(q?.key,f.tower?"weather.atis":"weather.awos");
    air.finish(q.serial);
    assert.ok(w.observation.received);
    assert.ok(flight.weather());
    assert.equal(w.tuned,station);
  }
  s.advance(delay);
  assert.ok(distance(w.own.p,here)<.01);
  const h=flight.help(),text=h.example;
  assert.ok(exampleParts(text)?.length,text);
  const parts=callParts(w,text);
  assert.ok(parts?.length,text);
  for(const [,words] of parts)assert.ok(exampleParts(words)?.length,words);
  for(const voice of [true,false])
    assert.equal(w.preview(text,voice).act,parking?"clear":f.tower?"groundStart":"via",text);
  if(parking||!f.tower)assert.ok(w.preview(text.replace(localRunway(f),"Runway one eight")).issue);
  if(parking){
    assert.ok(text.includes(f.exit)&&text.includes("ramp"));
    assert.ok(w.preview(text.replace(f.exit,f.tower?"Charlie":"Alpha One")).issue);
    assert.ok(!h.alternative?.includes("departure"));
    if(f.tower){
      assert.equal(w.preview(h.alternative).act,"progressive");
      assert.ok(exampleParts(h.alternative)?.length);
    }
  }
  if(!f.tower){
    assert.match(text,/via Alpha,/);
    for(const route of ["Bravo","B2",parking?"Alpha Four":"Alpha Three","Alpha crossing "+f.rw])
      assert.ok(w.preview(text.replace("via Alpha","via "+route)).issue,text+" / "+route);
    if(!parking)assert.equal(w.preview(text.replace("via Alpha","via Alpha, "+f.hold)).act,"via");
    assert.ok(!w.preview(text.replace(" via Alpha","")).issue);
  }
  s.drive(w=>w.done&&!w.done.incomplete,(w,h)=>{
    if(w.need==="second"){
      continued.add(f.rw);
      assert.match(nextStep(flight)[1],/route and hold point/i);
      const route=f.taxiway+", hold short of "+f.hold+", "+w.cs.fullSpoken;
      for(const spoken of [true,false]){
        assert.equal(w.preview("Continue on "+route,spoken).act,"second");
        for(const verb of ["turn left on","right onto","turning onto"]){
          const call=verb+" "+route;
          assert.ok(w.preview(call,spoken).issue,call);
        }
      }
    }
    if(w.need==="groundPlan")assert.match(h.detail,/ends at the hold line/);
    if(alternate&&!w.progressive&&/progressive taxi|via Alpha to the run-up area/.test(h.alternative))return h.alternative;
    return h.example;
  },450);
  assert.equal(flight.goalResult,"met",tag);
  assert.equal(w.retries,0);
  assert.equal(w.own.phase,parking?"parked":"hold");
  assert.ok(distance(w.own.p,end)<.01);
  assert.equal(flight.outcome,parking?(f.tower?"Parked at the FBO ramp":"Parked at the ramp"):"Holding short of "+f.rw+" at "+f.hold);
  assert.deepEqual([...s.stations],[station]);
  assert.equal(s.heard.some(q=>q.own),!!f.tower);
  if(alternate)assert.ok(f.tower?w.progressive:s.phases.has("runup"),tag);
  flown.add(field+"/"+f.rw+"/"+mission);
  flights++;
  return yielded;
}

for(const field of ["KSQM","KSQA","KSQT"]){
  const local=available(field);
  assert.equal(local.find(m=>m.id==="taxi").label,"Taxi to the runway");
  assert.equal(local.find(m=>m.id==="taxi-in").label,"Taxi to parking");
  for(const heading of new Set(ends[field].map(end=>end.heading)))for(const mission of ["taxi","taxi-in"]){
    fly(field,heading,mission,{weather:mission==="taxi"});
    fly(field,heading,mission,{seed:3,idle:25,alternate:field==="KSQM"||mission==="taxi"});
    // Seed 1060 normally starts with a landing roll. Share neither the
    // single exit with another airplane nor the apron during a long pause.
    fly(field,heading,mission,{seed:1060,delay:105});
    if(field==="KSQM"){
      // Both physical strips see direct routes and progressive taxi.
      fly(field,heading,mission,{seed:1,alternate:true});
      fly(field,heading,mission,{seed:5,weather:mission==="taxi"});
    }
  }
  for(const {rw} of ends[field])for(const mission of ["taxi","taxi-in"])
    assert.ok(flown.has(field+"/"+rw+"/"+mission),rw+" "+mission);
}
// A pilot can join mid-exchange and make the correct call immediately.
// Wait for the active taxiway, single run-up bay and apron entrance.
assert.ok(fly("KSQA",240,"taxi-in",{idle:20}));
assert.ok(fly("KSQA",240,"taxi",{idle:130,alternate:true}));
assert.ok(fly("KSQA",240,"taxi",{seed:5,idle:60,delay:8}));
fly("KSQT",120,"taxi",{seed:3,delay:105});
fly("KSQM",320,"taxi",{seed:14}); // Ground asks for departure intentions.
assert.deepEqual(continued,new Set(["14L","14R","32L","32R"]));
assert.equal(available("KSQX").find(m=>m.id==="taxi").label,"Complex taxi");
for(const mission of ["taxi","taxi-in"])assert.ok(pilot({field:"KSQX",mission,seed:0}).w.taxiPractice);
console.log(flights,"local taxi exercises passed on all eight runway ends.");
