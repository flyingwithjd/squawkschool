// node tests/radio-live-free-exit.mjs
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedFlight,recordedSeconds} from "./radio-live-duration.mjs";
import {limitName} from "../radio-live/ground-routes.js";
import {secondary as strip,taxiGrid} from "../radio-live/fields.js";

// Fly the normal approach or leave the ramp, fly the circuit and land.
// Neither start supplies a preselected arrival route or a crossing slot.
let flights=0,holds=0,frames=0;
function session(wind,seed,start){
  const s=pilot({...recordedFlight(9),field:"KSQX",mission:"free",wind,seed,start});
  const {w,flight,air}=s;
  air.duration=q=>recordedSeconds(w,q);
  const tick=flight.tick.bind(flight);
  const rw=w.field.rw,across=w.field.parallel.rw;
  assert.equal(rw,wind===50?"5R":"23L");
  const log=s.log={rw,across,waiting:0};
  // Observe the runway at the instant of the decision. A departing
  // aircraft can clear its reservation later in the same clock step.
  const touchdown=w.touchdown.bind(w);
  w.touchdown=()=>{
    const occupied=w.stripTraffic?.gate.rw===across||[...w.planes.values()].some(b=>
      b.gate?.rw===across&&b.p.ft===0);
    touchdown();
    if(w.own.phase==="rollout")log.parallel=occupied;
  };
  flight.tick=dt=>{
    tick(dt);
    const a=w.own,x=w.exitCrossing,r=w.surfaceRoute;
    if(a.phase==="rollout"&&!log.landed){
      log.landed=true;
      assert.equal(w.stayWithTower,log.parallel);
      assert.ok(!x);
    }
    if(log.landed&&a.phase==="clear"&&log.busyExit===undefined)
      log.busyExit=!!(air.active?.who&&air.active.station==="tower"&&!air.active.own);
    if(!log.landed||!x)return;
    frames++;
    assert.equal(x.runway,across);
    assert.equal(r.kind,"home");
    assert.match(r.id,/^BK/);
    const p=w.frame.toChart(a.p);
    assert.equal(p.v,taxiGrid.B);
    assert.equal(p.ft,0);
    if(!x.crossed)assert.equal(w.station,"tower");
    if(x.waiting){
      log.waiting+=dt;
      assert.equal(p.u,strip.u+strip.stop);
      assert.equal(a.phase,"junction");
      assert.ok(!a.track&&!r.moving&&!r.reserved);
      if(w.stripTraffic?.gate.rw===across)log.blocker=w.stripTraffic.id;
    }
    if(r.reserved)assert.notEqual(w.stripTraffic?.gate.rw,across);
    if(Math.abs(p.u-strip.u)<=strip.hold){
      assert.equal(r.reserved,across);
      assert.equal(r.copied.at(-1).cross,across);
      assert.ok(r.moving&&flight.visits.some(v=>v.act==="exitCross"));
    }
    for(const b of w.planes.values())if(b.p.ft<100)
      assert.ok(Math.hypot(a.p.u-b.p.u,a.p.v-b.p.v)>=15,[seed,w.now,b.id,b.phase].join(" "));
  };
  flights++;
  return s;
}
const towerCalls=s=>s.heard.filter(q=>q.own&&q.station==="tower").map(q=>q.instruction);
function checkBack(w,prefix,runway,wrong){
  const text=target=>prefix+"request taxi back to "+target;
  for(const voice of [false,true]){
    for(const target of [runway,"runway "+runway,w.field.rw]){
      const q=w.preview(text(target),voice);
      assert.ok(q.back||q.bravoRequest?.back,[text(target),q.hint].join(" "));
    }
    for(const target of [wrong,"runway "+wrong,runway.split(" ").slice(0,-1).join(" "),
      "two seven",runway+" via Kilo",runway+" and cross "+wrong,runway+" and the north ramp"])
      assert.ok(w.preview(text(target),voice).issue,text(target));
  }
}

for(const [wind,seed,start,offer,lateExit] of [
  [50,240,"ramp","clearTower"],[50,16,"arrival","exitOnly"],
  [230,16,"arrival","clearTower"],[230,2,"ramp","exitOnly"],
  [50,22,"ramp","clearTower"],
  // A departure occupies the parallel as we approach the Bravo crossing.
  [230,1,"ramp","exitOnly"],
  // Two real traffic schedules, with Tower free before the turn
  // and with another aircraft still transmitting as we exit.
  [50,18,"ramp","parkWithTower",false],
  [50,37,"ramp","parkWithTower",true]
]){
  const s=session(wind,seed,start),{w,log}=s;
  const {rw,across}=log;
  const slow=seed===16||seed===240;
  s.drive(w=>w.parkings===1,(w,h)=>{
    if(w.need===offer){
      assert.ok(!w.exitCrossing&&!w.bravoRequest);
      const prefix=w.need==="parkWithTower"?w.cs.fullSpoken+", ":h.example.slice(0,-1)+", ";
      for(const bad of ["south ramp","north ramp then cross "+across,"taxi via November to the north ramp",
        "taxi to the north ramp for another departure"])assert.ok(w.preview(prefix+bad).issue,bad);
      const line=prefix+"heading to the north ramp"+(slow?", request progressive taxi":"");
      assert.ok(!w.preview(line,true).issue,line);
      assert.ok(!w.exitCrossing&&!w.bravoRequest,"Preview must not store an intention");
      return line;
    }
    if(w.need==="clearTower"&&offer==="exitOnly")assert.equal(w.bravoRequest?.back,false);
    if(w.need==="exitHold"){
      assert.equal(w.own.phase,"clear");
      assert.ok(Math.abs(w.frame.toChart(w.own.p).u+117)<.01);
      assert.ok(w.preview("Cross "+across+" at Bravo, "+w.cs.fullSpoken).issue);
      return "Continue on Bravo, hold short of "+limitName(across)+", we'll stay with you, "+w.cs.fullSpoken;
    }
    if(w.need==="exitCross"){
      assert.equal(w.surfaceRoute.reserved,across);
      assert.ok(w.preview("Cross "+rw+" at Bravo, "+w.cs.fullSpoken).issue);
      return "At Bravo, cleared to cross "+limitName(across)+", "+w.cs.fullSpoken;
    }
    if(w.need==="exitGround"){
      assert.ok(w.exitCrossing.crossed&&!w.air.short);
      assert.equal(w.station,"ground");
      assert.ok(h.example.includes(w.cs.fullSpoken));
      assert.ok(w.preview(h.example.replace(limitName(across),limitName(rw))).issue);
      const request=h.example.replace("taxi to the north ramp","request progressive taxi");
      assert.equal(w.preview(request,true).act,"exitGround");
      if(slow)return request;
    }
    return h.example;
  });
  assert.ok(log.parallel&&s.seen.has(offer));
  if(log.waiting){assert.ok(log.blocker);holds++;}
  const calls=towerCalls(s);
  assert.equal(calls.filter(key=>key==="tower.parkQuery").length,Number(offer==="parkWithTower"));
  if(offer==="parkWithTower"){
    if(lateExit){
      assert.ok(log.busyExit);
      assert.ok(!calls.includes("tower.readyExit")&&!calls.includes("tower.exitOnly"));
    }else{
      assert.ok(calls.indexOf("tower.readyExit")>=0);
      assert.ok(calls.indexOf("tower.readyExit")<calls.indexOf("tower.parkQuery"));
    }
  }
  assert.deepEqual(calls.slice(-3),["tower.exitHold","tower.exitCross","tower.parkGround"]);
  const home=w.surfaceHistory.at(-1);
  assert.deepEqual(home.crossed,[across,wind===50?"32R":"14L"]);
  if(slow)assert.ok(home.copied.every(item=>item.route.length===1));
  if(start==="ramp")assert.equal(w.surfaceHistory[0].kind,"out");
  assert.ok(!w.bravoRequest&&!w.exitCrossing);
  assert.equal(w.retries,0);
}
assert.ok(holds>0,"Exercise an actual departure blocking the student's crossing");

// Volunteering another departure keeps us on the near side of the
// parallel. We still report clear and wait for a separate Ground route.
for(const [wind,start] of [[50,"arrival"],[230,"ramp"]]){
  const s=session(wind,2,start),{w,log}=s;
  const rw=limitName(log.rw).slice(7),wrong=limitName(log.across).slice(7);
  const atExit=start==="arrival";
  s.drive(w=>w.legs===1&&w.need==="departure",(w,h)=>{
    if(w.need==="exitOnly"&&atExit)return h.example.slice(0,-1)+", request progressive taxi back for departure";
    if(w.need==="clearTower"){
      const prefix=h.example.slice(0,-1)+", ";
      checkBack(w,prefix,rw,wrong);
      if(!atExit)return prefix+"request taxi back to "+rw;
    }
    if(w.need==="clear"){
      assert.ok(w.requestedBack&&!w.exitCrossing&&!w.air.short);
      const prefix="Summit Ground, "+w.cs.fullSpoken+", clear of runway "+rw+" on Bravo, ";
      checkBack(w,prefix,rw,wrong);
      assert.equal(w.preview(prefix+"taxi to the north ramp").back,false);
      return prefix+(atExit?"request progressive taxi":"request taxi back to "+rw);
    }
    return h.example;
  });
  assert.ok(!s.seen.has("exitHold")&&!s.seen.has("parkWithTower"));
  assert.ok(towerCalls(s).includes("tower.backGround"));
  assert.equal(w.surfaceRoute.id,wind===50?"NR":"NZ");
  assert.deepEqual(w.surfaceRoute.crossed,[wind===50?"32L":"14L"]);
  assert.equal(w.progressive,atExit);
  assert.equal(w.own.phase,"hold");
  assert.equal(w.retries,0);
}

// No second-runway traffic when Tower assigns the exit. The normal
// route turns onto November. Ground still protects both crossings.
{
  const s=session(50,1,"arrival"),{w}=s;
  s.drive(w=>w.parkings===1);
  assert.equal(s.log.parallel,false);
  assert.ok(!s.seen.has("exitCross")&&s.seen.has("clear"));
  const home=w.surfaceHistory.at(-1);
  assert.match(home.id,/^N/);
  assert.deepEqual(home.crossed,["32R","5L"]);
}
console.log("Summit free flight · "+flights+" landings · "+frames+" Bravo checks · "+holds+" traffic holds");
