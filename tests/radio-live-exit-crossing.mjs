// node tests/radio-live-exit-crossing.mjs
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {locationOf} from "../radio-live/flight.js";
import {ends,flightForecasts} from "../radio-live/runways.js";
import {taxiGrid as grid,secondary as strip} from "../radio-live/fields.js";
import {exampleParts} from "../radio-live/example.js";
import {optionsFor,traceRoute,limitName} from "../radio-live/ground-routes.js";

// Check the painted exits and both sides of the hold markings in chart
// coordinates, independently of the aircraft's heading on each approach.
const parallel={"5R":"5L","23L":"23R"};
const other={"5R":"32R","23L":"14L"};
for(const ops of ends.KSQX){
  const routes=optionsFor(ops,"tower");
  assert.equal(!!routes.length,!!parallel[ops.rw]);
  assert.equal(!!optionsFor(ops,"towerBack").length,!!parallel[ops.rw]);
  for(const id of routes){
    const {legs}=traceRoute(ops,id,"tower");
    const [approach,cross,turn]=legs;
    assert.deepEqual(legs.filter(l=>l.cross).map(l=>l.cross),[parallel[ops.rw],other[ops.rw]]);
    assert.equal(approach.letter,"B");
    assert.equal(approach.hold,cross.cross);
    assert.equal(approach.stop.v,grid.B);
    assert.ok(approach.stop.u>=strip.u+strip.hold+10);
    assert.equal(cross.letter,"B");
    assert.equal(cross.stop.v,grid.B);
    assert.ok(cross.stop.u<=strip.u-strip.hold-10&&cross.stop.u>grid.K);
    assert.equal(turn.letter,"K");
    assert.equal(turn.hand,"right");
    assert.equal(turn.bend.u,grid.K);
    assert.equal(turn.bend.v,grid.B);
    assert.equal(turn.hold,other[ops.rw]);
  }
}

let flights=0,frames=0,held=0;
function start(wind,seed=0,{idle=0,rate=1,mission="exit-crossing"}={}){
  const s=pilot({field:"KSQX",mission,wind,seed,...(mission==="free"&&{start:"arrival"})},idle);
  const {flight,w,air}=s;
  air.duration=q=>recordedSeconds(w,q,rate);
  const tick=flight.tick.bind(flight);
  flight.tick=dt=>{
    tick(dt);
    if(flight.monitoring||w.done||!w.exitCrossing)return;
    const {runway,crossed,waiting}=w.exitCrossing,p=w.frame.toChart(w.own.p),r=w.surfaceRoute;
    frames++;
    assert.equal(p.v,grid.B);
    assert.equal(p.ft,0);
    assert.equal(w.own.hdg,320);
    if(waiting){
      held++;
      assert.equal(w.need,"listen");
      assert.equal(w.own.phase,"junction");
      assert.ok(!r.reserved);
    }
    if(r?.reserved){
      assert.equal(r.reserved,runway);
      assert.notEqual(w.stripTraffic?.gate.rw,runway);
    }
    if(!crossed){
      // The active runway’s run-up bay is well away from Bravo.
      // Taxiing to or through this hold must not cancel Ground's
      // clearance for a visitor already reading back a bay exit.
      assert.ok(w.traffic.bayExitOpen());
      assert.equal(w.station,"tower");
      assert.ok(!w.crossedAfterLanding);
      if(p.u<=strip.u+strip.hold){
        assert.equal(r.reserved,runway);
        assert.equal(r.copied.at(-1).cross,runway);
        if(p.u>=strip.u-strip.hold)assert.ok(locationOf(w).includes("Crossing RWY "+runway));
        assert.ok(flight.visits.some(v=>v.act==="exitCross"));
      }
    }else{
      assert.ok(!r.reserved);
      assert.equal(w.crossedAfterLanding,runway);
      assert.ok(p.u<=strip.u-strip.hold-10);
    }
    for(const a of w.planes.values())if(a.p.ft<100)
      assert.ok(Math.hypot(w.own.p.u-a.p.u,w.own.p.v-a.p.v)>=15,[wind,seed,w.now,a.id].join(" "));
  };
  s.join();
  flights++;
  return s;
}
const onBravo=(w,u)=>assert.equal(w.frame.toChart(w.own.p).u,u);
function reject(w,...choices){
  for(const phrase of choices){
    const text=phrase+", "+w.cs.fullSpoken;
    assert.ok(w.preview(text).issue,text);
  }
}
function accepts(w,act,...phrases){
  for(const phrase of phrases)for(const voice of [false,true]){
    const text=phrase+", "+w.cs.fullSpoken;
    assert.equal(w.preview(text,voice).act,act,text);
  }
}
function model(w,h){
  for(const text of [h.example,h.alternative].filter(Boolean)){
    assert.ok(exampleParts(text)?.length,text);
    assert.ok(!w.preview(text,true).issue,text);
  }
}
const weather=flightForecasts("KSQX","exit-crossing");
assert.deepEqual(weather.map(f=>f.wind).sort((a,b)=>a-b),[30,50,80,200,230,250]);
for(const [index,{wind}] of weather.entries()){
  const progressive=index%2===1;
  const s=start(wind,index),{w,flight}=s;
  const rw=wind<100?"5R":"23L",cross=parallel[rw];
  assert.equal(w.field.rw,rw);
  assert.equal(w.need,"exitReport");
  assert.equal(w.station,"tower");
  onBravo(w,-117);
  reject(w,"Summit Tower, clear of "+cross+" at Bravo, north ramp",
    "Summit Tower, clear of "+rw+" at Charlie, north ramp",
    "Summit Tower, clear of "+rw+" at Bravo, cross "+cross+" to the north ramp");
  s.drive(w=>w.done,(w,h)=>{
    model(w,h);
    if(w.need==="exitHold"){
      onBravo(w,-117);
      assert.equal(w.air.lastOwn.key,"tower.exitHold");
      assert.ok(w.air.lastOwn.text.includes("Bravo, hold short of "+limitName(cross)));
      assert.ok(!w.surfaceRoute.reserved);
      accepts(w,"exitHold","Continue on Bravo, hold short of "+limitName(cross)+", we'll stay with you",
        "We'll stay on Bravo and hold short of "+cross+", remaining on Tower",
        "Holding short of "+cross+" at Bravo, I'll remain on this frequency");
      reject(w,"Bravo","Hold short "+cross,"Bravo hold short "+rw,"Bravo hold short "+parseInt(cross),
        "Cross "+cross+" at Bravo","Hold short "+cross+" at Charlie","Bravo hold short "+cross+" then cross",
        "Bravo hold short "+cross+", we'll stay with Ground","Bravo hold short "+cross+", switch to Tower",
        "Still holding short of "+cross+" at Bravo, ready to cross");
      return "Holding short of "+cross+" at Bravo, "+w.cs.fullSpoken;
    }
    if(w.need==="exitCross"){
      onBravo(w,-181);
      assert.equal(w.air.lastOwn.key,"tower.exitCross");
      assert.ok(w.air.lastOwn.text.includes("cross "+limitName(cross)+" at Bravo"));
      assert.equal(locationOf(w),"Holding short of "+cross+" at Bravo");
      assert.equal(w.surfaceRoute.reserved,cross);
      accepts(w,"exitCross","Roger, cleared to cross "+limitName(cross)+" at Bravo",
        "At Bravo, we're cleared to cross "+limitName(cross),"Okay, crossing "+cross+" on Bravo now");
      reject(w,"Cross "+cross,"Cross "+rw+" at Bravo","Cross "+parseInt(cross)+" at Bravo",
        "Cross "+cross+" at Kilo","Cross "+cross+" at Bravo then turn right on Kilo",
        "Cross "+cross+" at Bravo then continue taxi","Cross "+cross+" at Bravo and proceed",
        "At Bravo, cleared to cross "+rw,"At Bravo, cross "+cross+" then continue",
        "Cross "+cross+" at Bravo then taxi via Bravo","At Bravo, cleared to cross "+cross+" at Kilo",
        "Ready to cross "+cross+" at Bravo","We'll be cleared to cross "+cross+" at Bravo",
        "Hold short "+cross+" at Bravo","Ground one two one point niner");
      return "At Bravo, cross "+cross+", "+w.cs.fullSpoken;
    }
    if(w.need==="exit"){
      onBravo(w,-258);
      assert.equal(w.air.lastOwn.key,"tower.parkGround");
      assert.equal(locationOf(w),"Clear of "+cross+" at Bravo");
      reject(w,"Ground 121.8","Ground 121.9 via Kilo","Clear of "+rw+" at Bravo, ground 121.9");
      return "Clear of "+cross+" at Bravo, ground 121.9, "+w.cs.fullSpoken;
    }
    if(w.need==="exitGround"){
      onBravo(w,-258);
      assert.equal(w.station,"ground");
      assert.ok(!w.air.short);
      assert.ok(h.example.includes(w.cs.fullSpoken));
      reject(w,"Summit Ground, clear of "+rw+" at Bravo, north ramp",
        "Summit Ground, clear of "+cross+" at Kilo, north ramp",
        "Summit Ground, clear of "+cross+" at Bravo, request taxi back for departure",
        "Summit Ground, clear of "+cross+" at Bravo, taxi via Kilo to parking");
      return progressive?h.alternative:h.example;
    }
    return h.example;
  });
  const instructions=s.heard.filter(q=>q.own);
  assert.deepEqual(instructions.slice(0,3).map(q=>q.key),["tower.exitHold","tower.exitCross","tower.parkGround"]);
  assert.ok(instructions.slice(3).every(q=>q.station==="ground"));
  assert.equal(w.progressive,progressive);
  assert.deepEqual(w.surfaceRoute.crossed,[cross,other[rw]]);
  if(progressive)assert.ok(w.surfaceRoute.copied.every(q=>q.route.length<=1));
  assert.equal(w.own.phase,"parked");
  assert.equal(flight.goalResult,"met");
}

// No advance on a partial readback. A cut-off crossing instruction
// stays reserved through an excursion to Ground and a repeat on Tower.
{
  const s=start(50),{w,air,flight}=s;
  const idle=()=>!w.pending&&!air.busy&&!air.pendingCorrection();
  s.drive(w=>w.need==="exitHold");
  s.send("Hold short of five left, Skyhawk 172SP",{issue:true});
  s.until(idle);
  onBravo(w,-117);
  assert.equal(w.need,"exitHold");
  s.send();
  s.until(()=>air.active?.key==="tower.exitCross");
  assert.ok(flight.changeStation("ground"));
  s.advance(35);
  assert.ok(flight.changeStation("tower"));
  s.until(idle);
  onBravo(w,-181);
  assert.equal(w.surfaceRoute.reserved,"5L");
  reject(w,"Cross 5L at Bravo");
  assert.match(flight.help().example,/say again/i);
  s.send();
  s.until(idle);
  assert.equal(w.need,"exitCross");
  s.send("Cross 5R at Bravo, Skyhawk 172SP",{issue:true});
  s.until(idle);
  onBravo(w,-181);
  assert.equal(w.surfaceRoute.reserved,"5L");
  s.complete();
  assert.equal(flight.goalResult,"met");
}

// Joining after listening can put a departing airplane on the parallel.
// Give its existing runway reservation priority, even at a slow rate.
{
  const s=start(230,4,{idle:10,rate:.8}),{w,air}=s;
  assert.equal(s.w.need,"exitReport");
  s.drive(w=>w.need==="exitHold");
  s.until(()=>!air.busy&&w.stripTraffic?.gate.rw==="23R");
  s.send();
  s.until(()=>w.own.phase==="junction");
  assert.ok(w.exitCrossing.waiting);
  accepts(w,"exitWaiting","Still holding short of Runway two three right at Bravo",
    "At Bravo, we're still holding short of 23R, waiting for clearance to cross");
  reject(w,"Cross 23R at Bravo","Still holding short 23L at Bravo","Still holding short 23R at Kilo",
    "Still holding short of 23R at Bravo, crossing now","Holding short of 23R at Bravo, ready to cross 23L");
  s.until(()=>!air.busy);
  s.send("We're still holding short of Runway two three right at Bravo, ready to cross, "+w.cs.fullSpoken);
  s.until(()=>s.heard.some(q=>q.own&&q.key==="tower.standby"));
  onBravo(w,-181);
  assert.ok(w.exitCrossing.waiting&&!w.surfaceRoute.reserved);
  s.complete();
  assert.equal(s.flight.goalResult,"met");
}

for(const wind of [50,230]){
  const s=start(wind,2,{mission:"free"});
  s.drive(w=>w.parkings===1,(w,h)=>{
    if(w.need==="parkWithTower"){
      reject(w,"South ramp","Via November to the north ramp");
      return h.example+" Request progressive taxi.";
    }
    return h.example;
  });
  assert.ok(s.seen.has("clearTower")&&s.seen.has("exitCross")&&s.seen.has("exitGround"));
  const home=s.w.surfaceHistory.at(-1);
  assert.deepEqual(home.crossed,[parallel[s.w.field.rw],other[s.w.field.rw]]);
  assert.ok(home.copied.every(q=>q.route.length<=1));

  // Asking for another departure or choosing the ordinary taxi-in
  // exercise still uses the original route via November on Ground.
  const back=start(wind,0,{mission:"free"});
  back.drive(w=>w.need==="taxiRead",(w,h)=>w.need==="parkWithTower"?h.alternative:h.example);
  assert.equal(back.w.surfaceRoute.kind,"back");
  assert.ok(!back.seen.has("exitCross"));
  const normal=start(wind,0,{mission:"taxi-in"});
  assert.equal(normal.w.station,"ground");
  assert.equal(normal.w.need,"clear");
  normal.complete();
  assert.ok(normal.w.surfaceRoute.id.startsWith("N"));
  assert.equal(normal.flight.goalResult,"met");
}

// In free flight the pilot can change plans after crossing. At this
// point the return route must start at Kilo. It requires a clearance
// across the intersecting runway, then a new one back across the
// parallel at Romeo or Zulu, and a new handoff to Tower.
for(const wind of [50,230])for(const progressive of [false,true]){
  const seed=progressive?2:wind===50?61:41;
  const s=start(wind,seed,{mission:"free",rate:progressive?1:1.1}),{w,flight,air}=s;
  s.drive(w=>w.need==="exitGround");
  const rw=w.field.rw,across=parallel[rw],intersect=rw==="5R"?"32L":"14L";
  const h=flight.help();
  model(w,h);
  assert.match(h.alternative,/request taxi back for departure/);
  const named=h.alternative.replace("for departure","to "+limitName(rw));
  for(const voice of [false,true]){
    assert.ok(w.preview(named,voice).afterTower);
    assert.ok(w.preview(h.alternative.replace("taxi back","taxi back one turn at a time"),voice).progressive);
    assert.ok(w.preview(h.example.replace("taxi to","taxi one instruction at a time to"),voice).progressive);
    assert.ok(w.preview(named.replace(limitName(rw),limitName(across)),voice).issue);
    assert.ok(w.preview(named.replace(limitName(across),limitName(rw)),voice).issue);
    assert.ok(w.preview(h.alternative.replace("at Bravo","at Kilo"),voice).issue);
    assert.ok(w.preview(h.alternative.replace("for departure","via November"),voice).issue);
    assert.ok(w.preview(h.alternative.replace("for departure","and cross "+intersect),voice).issue);
    assert.ok(w.preview(h.alternative.replace("for departure","for departure and parking"),voice).issue);
  }
  if(!progressive){
    // A visitor may be joining the hold from the November run-up bay.
    s.advance(6);
    s.until(()=>!air.busy&&!w.pending);
  }
  s.send(progressive?named.replace("request taxi","request progressive taxi"):h.alternative);
  onBravo(w,-258);
  assert.deepEqual(w.surfaceHistory.at(-1).crossed,[across]);
  const r=w.surfaceRoute;
  assert.equal(r.kind,"back");
  assert.equal(r.id,rw==="5R"?"KR":"KZ");
  assert.equal(r.legs[0].hand,rw==="5R"?"left":"right");
  assert.equal(w.progressive,progressive);
  const tick=flight.tick.bind(flight);
  flight.tick=dt=>{
    tick(dt);
    const p=w.frame.toChart(w.own.p);
    const distance=p.v-(rw==="5R"?-42:strip.parallel);
    for(const [runway,d] of [[intersect,distance],[across,p.u-strip.u]]){
      if(Math.abs(d)>strip.hold)continue;
      assert.equal(r.reserved,runway);
      assert.equal(r.copied.at(-1).cross,runway);
      assert.notEqual(w.stripTraffic?.gate.rw,runway);
      assert.ok(locationOf(w).includes("Crossing RWY "+runway));
    }
  };
  s.drive(w=>w.need==="departure",(w,h)=>{
    model(w,h);
    if(w.need==="taxiRead"&&r.at===0){
      assert.ok(h.example.includes(limitName(rw)));
      assert.ok(h.example.includes("hold short of "+limitName(intersect)));
      assert.ok(w.preview(h.example.replace(limitName(rw),limitName(across))).issue);
      assert.ok(w.preview(h.example.replace("Kilo","November")).issue);
    }
    return h.example;
  });
  assert.deepEqual(r.crossed,[intersect,across]);
  assert.equal(r.copied.at(-1).hold,rw);
  if(progressive)assert.ok(r.copied.every(q=>q.route.length<=1));
  assert.equal(w.own.phase,"hold");
  assert.equal(w.station,"tower");
  assert.equal(w.legs,1);
  assert.equal(w.parkings,0);
}
console.log("Summit after landing · "+flights+" flights · "+frames+" Bravo position checks · "+held+" frames waiting for traffic");
