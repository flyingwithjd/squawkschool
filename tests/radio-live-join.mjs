// node tests/radio-live-join.mjs
// Queue a join at the aircraft's actual position, including while the
// receiver is playing an unrelated transmission. Keep the live actors.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";

let joined=0,onAir=0,positions=0;
function monitor(opts,at,rate=1){
  const s=pilot({field:"KSQX",...opts},1);
  s.air.duration=q=>recordedSeconds(s.w,q,rate);
  s.advance(at);
  assert.ok(s.flight.monitoring);
  return s;
}
function blocked({flight,w,air}){
  const call=air.active;
  assert.ok(!flight.canJoin);
  assert.ok(!flight.join());
  assert.equal(air.active,call);
  assert.equal(w.own.phase,"observer");
}
function fly(s,hesitate=0){
  const {flight,w,air}=s;
  const call=air.active,traffic=[...w.planes.values()];
  assert.ok(flight.canJoin&&flight.join());
  assert.equal(air.active,call);
  if(call){
    assert.ok(!call.own);
    onAir++;
  }
  assert.deepEqual([...w.planes.values()],traffic);
  assert.equal(w.own.phase,w.direct?"approaching":w.start==="arrival"?"downwind":w.start);
  const tick=flight.tick.bind(flight);
  function check(){
    const p=w.own.p;
    for(const a of w.planes.values()){
      if(Math.abs(p.ft-a.p.ft)>125)continue;
      const d=Math.hypot(p.u-a.p.u,p.v-a.p.v);
      // Match the simulator's existing motion regression tolerances.
      assert.ok(d>=(p.ft>100&&a.p.ft>100?.068*w.frame.nm:15),
        [w.field.id,w.seed,w.now,w.own.phase,a.id,a.phase,d].join(" / "));
      positions++;
    }
  }
  check();
  flight.tick=t=>{tick(t);check();};
  s.advance(hesitate);
  s.drive(w=>w.parkings===1||w.done);
  assert.ok(!w.done?.incomplete);
  if(!w.free)assert.equal(flight.goalResult,"met");
  assert.equal(w.retries,0);
  joined++;
}

const arrival={seed:338,mission:"free",start:"arrival",wind:50};
// Locate the six-mile check-in before the entry clearance. Different
// voices and radio pauses change the exact time of that transmission.
function beforeEntry(){
  const s=monitor(arrival,270,.9),{w}=s;
  s.until(()=>[...w.planes.values()].some(a=>a.phase==="arriving"&&!a.joinedPattern&&w.frame.outside(a.p)),245);
  return s;
}
{
  const s=beforeEntry(),{w}=s;
  const inbound=[...w.planes.values()].find(a=>a.phase==="arriving");
  assert.ok(inbound&&!inbound.joinedPattern&&w.frame.outside(inbound.p));
  fly(s,9);
}
// The same pilot receiving entry instructions can still be well out
// of the pattern. Protect its actual merge and first 20s on downwind.
for(const waitForMerge of [false,true]){
  const s=beforeEntry(),{w,flight}=s;
  const a=[...w.planes.values()].find(a=>a.phase==="arriving");
  s.until(()=>a.joinedPattern&&a.remaining>=45&&w.frame.outside(a.p));
  assert.ok(flight.canJoin);
  if(waitForMerge){
    s.until(()=>a.remaining<12);
    blocked(s);
    s.until(()=>a.phase==="downwind");
    blocked(s);
    s.advance(19);
    blocked(s);
    s.until(()=>flight.canJoin);
    assert.ok(w.now-a.arrivalOrder>=20);
  }
  fly(s);
}
// Every new extension starts a fresh movement segment, but the pilot
// is already beyond the normal turn to base and remains in sequence.
{
  const s=monitor({mission:"option",seed:109},210,.9),{w}=s;
  s.until(()=>[...w.planes.values()].some(a=>a.phase==="downwind"&&a.age<20&&
    a.p.u>=w.frame.turnAt&&w.now-a.arrivalOrder>=20),735);
  fly(s);
}
// A succession of closed-traffic departures used to block this start
// for over four minutes. Join behind the lead, ahead of the next lap.
{
  const s=monitor({mission:"arrival",seed:160},377,.8);
  s.until(()=>!s.flight.canJoin,45);
  blocked(s);
  s.until(()=>s.flight.canJoin,150);
  fly(s,9);
}

// The only hold point, the runway exit, and a direct midfield crossing
// still require the existing occupants to clear. No time-based override.
for(const [opts,rate,at] of [
  [{mission:"delay",seed:262},1.1,291],
  [{mission:"exit-crossing",seed:41},.9,291],
  [{mission:"midfield",field:"KSQA",seed:92},.8,45]
]){
  const s=monitor(opts,at,rate);
  blocked(s);
  s.until(()=>s.flight.canJoin,650);
  fly(s);
}
assert.ok(onAir>0);
console.log("Observer joins · "+joined+" flights · "+onAir+" during active calls · "+positions+" traffic position checks");
