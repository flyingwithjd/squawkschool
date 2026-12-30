// node tests/radio-live-metro.mjs
// The public transmitter drives every movement. Sample the chart's path
// and all protected surfaces while the aircraft and radio clock advance.
import assert from "node:assert/strict";
import {sameSummitRequest} from "../radio-live/receiver.js";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {available,frequencyFields,locationOf} from "../radio-live/flight.js";
import {dispatch} from "../radio-live/runways.js";
import {crossingAxes,north,secondary,metro} from "../radio-live/fields.js";
import {taxiRoute,routes,limitName,clearance,taxiName} from "../radio-live/taxi-clearances.js";
import {clearedPath} from "../radio-live/metro.js";

// The three-crossing regression is specific to 32L with Victor open.
// Exercise independent dispatch seeds for this runway through the same
// wind selector as the UI. The other seven ends are covered separately.
const field="KSQX",mission="taxi",wind=320,runways=["5L","5R","32R"];
function* departures(){
  for(let seed=0;;seed++)if(dispatch(metro,{wind,seed}).rw==="32L")yield seed;
}
// Offline voice recognition can split “Summit” into “um at”. Only
// accept variants of the same first contact, never an uncertain hold.
{
  const s=pilot({field,mission,wind,seed:32}),{w}=s;
  const message="um ground skyhawk one seven two sierra papa at the north ramp with information bravo request taxi for departure";
  const split=message.replace("um","um at"),alt=message.replace("north","northwest");
  const parsed=w.preview(message,true),same=choices=>sameSummitRequest(w,parsed,message,choices);
  assert.equal(parsed.act,"groundStart");
  assert.ok(same([split,alt]));
  for(const change of ["information foxtrot","hold short of runway five right","request progressive taxi","squawk four five six two"])
    assert.equal(same([split,message.replace("information bravo",change)]),false);
  assert.equal(same([]),false);
  assert.equal(same([message.replace("one seven","one eight")]),false);
  s.drive(w=>w.need==="taxiRead");
  assert.equal(same([split,alt]),false);
}
{
  const {w}=pilot({field,mission:"departure",direction:"north",wind,seed:32});
  const text="um tower skyhawk one seven two sierra papa holding short of runway three two left at mike ready for departure northbound";
  const parsed=w.preview(text,true);
  assert.equal(parsed.act,"depart");
  assert.ok(sameSummitRequest(w,parsed,text,[text.replace("um","um at")]));
  for(const [word,alt] of [["tower","ground"],["left","right"],["northbound","eastbound"],["mike","golf"]])
    assert.equal(sameSummitRequest(w,parsed,text,[text.replace(word,alt)]),false);
}

// The saved microphone readings agreed on every movement and the
// registration. Only the facility token and “north ramp” diverged.
// An uncertainty in the readback itself must still open review.
{
  const s=pilot({field,mission:"taxi-in",seed:3,wind:140}),{w,flight}=s;
  const initial="um ground november one seven two sierra papa clear of runway one four right at hotel taxi to the north ramp";
  const parsed=w.preview(initial,true);
  assert.equal(parsed.act,"metroTaxi");
  const agrees=(text,choices)=>sameSummitRequest(w,w.preview(text,true),text,choices);
  const alias=initial.replace("north ramp","northwest ramp");
  assert.ok(agrees(initial,[initial.replace("um ","um at "),alias]));
  assert.ok(agrees(alias,[initial,alias.replace("northwest","north northwest")]));
  const guided=initial.replace("taxi to","guide me to");
  const double=guided.replace("north ramp","north northwest ramp");
  assert.ok(w.preview(double,true).progressive&&agrees(double,[guided]));
  assert.ok(w.preview(initial+" or the fbo",true).issue);
  assert.equal(agrees(initial,[double]),false);
  for(const [a,b] of [["um","liberty"],["right","left"],["hotel","echo"],["north","west"],
    ["two sierra","three sierra"],["clear","almost clear"],["taxi to","request progressive taxi to"]])
    assert.ok(!agrees(initial,[alias,initial.replace(a,b)]),a);
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued?.parking);
  const copy=flight.help().example.toLowerCase().replace(/[.,]/g,"");
  assert.match(copy,/cross runway two three right at charlie.*north ramp/);
  const variant=copy.replace("north","northwest");
  assert.ok(agrees(copy,[variant]));
  // The decoder can duplicate the compass word on either side.
  assert.ok(agrees(copy,[variant,copy.replace("north","northwest north")]));
  assert.ok(!agrees(copy,[copy.replace("north","northwest north").replace("right","left")]));
  for(const [a,b] of [["two three","one four"],["right","left"],["charlie","kilo"],
    ["cross","hold short of"],["charlie kilo","kilo charlie"],["alpha",""],["north","west"],["papa","tango"]]){
    assert.ok(copy.includes(a),copy);
    assert.ok(!agrees(copy,[variant,copy.replace(a,b)]),a);
  }
  assert.ok(!agrees(variant,[copy]));
}

{
  const s=pilot({field,mission:"taxi-in",seed:3,wind:140}),{w,flight}=s;
  s.drive(w=>w.need==="taxiRead",(_w,h)=>h.example.replace(/\.$/,", request progressive taxi."));
  const turn=flight.help().example.toLowerCase().replace(/[.,]/g,"");
  assert.match(turn,/^turn left on bravo hold short of echo/);
  const short=turn.replace(" on "," ");
  const agrees=(text,choices)=>sameSummitRequest(w,w.preview(text,true),text,choices);
  assert.ok(agrees(turn,[short]));
  assert.ok(agrees(short,[turn]));
  for(const [a,b] of [["left","right"],["bravo","kilo"],["echo","alpha"],["hold short","cross"],["papa","tango"]])
    assert.ok(!agrees(turn,[short,short.replace(a,b)]),a);
}
const diff=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
const seen=new Set(),waits=new Set(),crossed=new Set(),allKeys=new Set();
let frames=0,checks=0,flights=0;
const trials=+(process.env.METRO_SEEDS||36);
for(const tower of [true,false]){
  assert.deepEqual(frequencyFields.filter(f=>!!f.tower===tower).map(f=>f.density),["quiet","busy"]);
}
for(const f of frequencyFields)assert.equal(available(f.id).some(m=>m.id===mission&&m.metro),f.id===field);
for(const id of routes)for(const bay of [false,true]){
  const {legs}=taxiRoute(id,bay);
  assert.deepEqual(legs.filter(l=>l.cross).map(l=>l.cross),runways);
  assert.deepEqual(legs.map(l=>l.hold).filter(l=>runways.includes(l)),runways);
  assert.equal(legs.at(-1).hold,bay?"":"32L");
  for(let i=0;i<legs.length;i++){
    const a=clearance(legs,i,{progressive:true});
    assert.equal(a.until,i+1);
    if(!a.cross)assert.doesNotMatch(a.text,/\bcross\b/);
    if(a.cross)assert.equal(a.cross,legs[i-1].hold);
    for(const rw of crossingAxes){
      if(a.hold===rw.id)assert.equal(legs[i].stop[rw.axis],rw.value-secondary.stop);
      if(a.cross===rw.id)assert.ok(legs[i].stop[rw.axis]-rw.value>secondary.hold+5);
    }
  }
}
function setup(seed,extra={},idle=0){
  const s=pilot({field,mission,wind,seed,...extra},idle),{w,flight,air}=s;
  if(process.env.METRO_CLOCK!=="estimate")air.duration=q=>recordedSeconds(w,q,[1,.88,1.08][seed%3]);
  assert.equal(w.airport.runways.length,4);
  assert.equal(w.frame.hdg,320);
  assert.equal(w.field.rw,"32L");
  assert.ok(w.observation.text.includes("32L")&&w.observation.text.includes("5R"));
  const tick=flight.tick.bind(flight);
  flight.tick=dt=>{
    tick(dt);
    const r=w.surfaceRoute,a=w.own;
    if(!w.northRamp||a.phase==="observer")return;
    frames++;
    const guide=clearedPath(w);
    if(!r?.moving)assert.deepEqual(guide,[]);
    if(r?.moving){
      assert.equal(a.phase,"taxi");
      assert.equal(a.track!=null,true);
      assert.equal(guide[0],a.p);
      const end=r.legs[r.until-1];
      if(!end.bay)assert.ok(diff(guide.at(-1),end.stop)<.01);
      for(const b of w.planes.values())if(b.p.ft<8)assert.ok(diff(a.p,b.p)>14,`${seed} traffic conflict with ${b.id} at ${w.now}`);
    }
    assert.ok(a.p.v<w.frame.center-22);
    for(const {axis,id,value} of crossingAxes){
      if(r?.crossed.includes(id)){assert.ok(a.p[axis]-value>secondary.hold);continue;}
      if(r?.reserved!==id){
        assert.ok(a.p[axis]<value-secondary.hold);
        if(guide.length)assert.ok(guide.every(p=>p[axis]<value-secondary.hold));
        continue;
      }
      assert.notEqual(w.stripTraffic?.gate.rw,id);
      if(Math.abs(a.p[axis]-value)<=secondary.hold){
        assert.equal(r.copied.at(-1)?.cross,id);
        assert.ok(r.moving&&a.track);
        assert.match(locationOf(w),new RegExp("Crossing RWY "+id));
        crossed.add(id);
      }
    }
  };
  s.join();
  return s;
}
const ack=(w,t)=>t+", "+w.cs.fullSpoken;
function bad(w,t){
  for(const voice of [false,true]){
    const p=w.preview(ack(w,t),voice);
    assert.ok(p.issue,JSON.stringify([w.need,w.surfaceRoute?.issued?.key,t,p]));
    checks++;
  }
}
function good(w,t,act="taxiCopy"){
  for(const voice of [false,true]){
    const p=w.preview(ack(w,t),voice);
    assert.equal(p.act,act,JSON.stringify([w.need,w.surfaceRoute?.issued?.key,t,p]));
    checks++;
  }
}
function audit(w,h){
  const r=w.surfaceRoute,order=r.issued;
  assert.ok(!r.moving&&!w.own.track);
  assert.equal(w.air.lastOwn.key,"ground."+order.key);
  if(allKeys.has(order.key))return;
  allKeys.add(order.key);
  const phrase=h.example.split(/, (?:Skyhawk|Cherokee|November|Cirrus) /)[0].replace(/\.$/,"");
  assert.equal(w.preview(h.example,true).act,"taxiCopy",h.example);
  assert.ok(w.preview(phrase+", Skyhawk Eight One Niner Charlie Mike").issue);
  bad(w,phrase+" cleared for takeoff");
  // A question restates the order and never counts as a readback.
  good(w,"verify "+phrase,"repeat");
  if(order.hold){
    good(w,phrase+" for traffic");
    good(w,phrase+" for the departing traffic");
    bad(w,phrase+" departing");
    good(w,phrase.replace(/short of/i,"short at"));
    bad(w,phrase+" for traffic then cross runway five right");
    bad(w,phrase.replace(/hold(?:ing)? short.*/i,""));
    bad(w,phrase.replace(/(hold(?:ing)? short of ).*/i,"$1Runway one four left"));
    if(!taxiName[order.hold]){
      bad(w,phrase.replace(/ (left|right)$/i,""));
      bad(w,phrase.replace(/ (left|right)$/i,(_,s)=>s==="left"?" right":" left"));
    }
  }
  if(order.wait){bad(w,"cross "+limitName(order.hold)+" at "+taxiName[order.via]);return;}
  if(order.assign){
    good(w,"Could you slow it down please","repeat");
    good(w,"Say that again more slowly","repeat");
    good(w,"Confirm the taxi route","repeat");
    bad(w,phrase.replace(/three two left/i,"three two right"));
    bad(w,phrase.replace(/three two left/i,"three two"));
    bad(w,phrase.replace(/alpha/i,"bravo"));
    if(order.route.length>1){
      const swapped=order.route[0]+order.route[2]+order.route[1]+order.route[3];
      bad(w,`Runway 32L via ${swapped} hold short 5L`);
      good(w,`RWY 32L via ${order.route.split("").join(" ")} holding short of 5L at ${order.route.at(-1)}`);
      good(w,`Via ${order.route} hold short of 5L for runway 32L`);
      bad(w,`Via ${order.route} hold short of 5L for runway 32R`);
      bad(w,phrase.replace(/taxi via alpha/i,"right on Alpha"));
    }
  }
  if(order.turns[0]&&order.route.length===1)bad(w,phrase.replace(/(turn )(\w+)/i,(_,verb,s)=>verb+(s==="right"?"left":"right")));
  if(order.cross){
    const other=order.cross==="5L"?"five right":"five left";
    good(w,phrase.replace(/^Cross/i,"Cleared to cross"));
    good(w,phrase.replace(" at "," "));
    good(w,"Holding short of "+limitName(order.cross)+", unfamiliar, request progressive taxi","taxiHelp");
    bad(w,"Holding short of runway "+other+", unfamiliar, request progressive taxi");
    good(w,"Holding short of "+limitName(order.cross)+", request progressive taxi","taxiHelp");
    bad(w,"Holding short of runway "+other+", request progressive taxi");
    bad(w,phrase.replace(/cross runway (five|three two) (left|right)/i,"cross runway "+other));
    bad(w,phrase.replace(/cross runway (five|three two) (left|right)/i,"cross runway $1"));
    bad(w,phrase.replace(/at (\w+)/i,"at Kilo"));
    bad(w,phrase.replace(/^Cross Runway .+? at \w+,? ?/i,""));
    bad(w,phrase.replace(/^Cross/i,"Hold short of"));
    bad(w,phrase+" then cross Runway three two left");
    good(w,phrase.replace(/, then taxi via \w+/i,", then via").replace(/, continue on \w+/i,""));
  }
}
function finished(s){
  const {w,flight}=s,r=w.surfaceRoute;
  assert.equal(flight.goalResult,"met");
  assert.equal(w.own.phase,"hold");assert.equal(w.own.track,null);
  assert.ok(diff(w.own.p,w.frame.hold)<.02);
  assert.deepEqual(r.crossed,runways);
  assert.deepEqual(r.copied.map(l=>l.cross).filter(Boolean),runways);
  assert.equal(r.copied.at(-1).hold,"32L");
  assert.ok(!r.reserved);
  for(const l of r.copied)if(l.wait)waits.add(l.hold);
  seen.add(r.id);flights++;
}
const found=departures();
const seeds=Array.from({length:trials},()=>found.next().value);
for(const seed of seeds)for(const mode of ["copy","progressive","ask","bay","bayProgressive","spot"]){
  const s=setup(seed),{w,flight}=s;
  assert.equal(locationOf(w),"North ramp");
  assert.equal(w.station,"ground");
  let asked=false;
  s.drive(w=>w.done,(w,h)=>{
    if(w.need==="ramp"){
      if(mode==="spot")return "Summit Ground, "+w.cs.fullSpoken+", request taxi.";
      const call=mode==="progressive"||mode==="bayProgressive"?h.alternative:h.example;
      return /^bay/.test(mode)?call.replace(/\.$/,", request the run-up area."):call;
    }
    if(w.need!=="taxiRead")return h.example;
    const r=w.surfaceRoute;
    audit(w,h);
    if(mode==="ask"&&!asked&&r.issued.assign){
      asked=true;
      assert.ok(diff(w.own.p,north)<.02);
      return ack(w,seed%2?"unfamiliar, request progressive taxi":"can you give me one turn at a time");
    }
    if(w.progressive&&!r.issued.wait)assert.equal(r.until,r.at+1);
    return h.example;
  },900);
  assert.equal(w.retries,0);
  if(mode==="spot")assert.ok(s.seen.has("spot")&&s.seen.has("atis"));
  if(/^bay/.test(mode))assert.ok(s.phases.has("runup"));
  if(mode==="ask"||mode==="progressive")assert.ok(w.progressive&&w.surfaceRoute.copied.length>=10);
  finished(s);
}
// A new FBO visit during each progressive stop used to strand
// this pilot in the bay for over eight minutes behind other traffic.
{
  const s=setup(499),{w}=s;
  s.drive(w=>w.need==="runupReady",(w,h)=>w.need==="ramp"?
    h.alternative.replace(/\.$/,", request the run-up area."):h.example,700);
  const ready=w.now;
  s.complete();
  assert.ok(w.now-ready<180,"New traffic cut in line at the bay");
  assert.ok(w.progressive&&w.surfaceRoute.bayDone);
  finished(s);
}
if(trials>=30){
  assert.deepEqual([...crossed].sort(),[...runways].sort());
  assert.deepEqual([...waits].sort(),[...runways].sort());
  assert.ok(seen.size>=12);
}

// A missing limit can be supplied separately only after the pilot
// correctly transmits the complete route and any runway crossing.
for(const cross of ["","5L","5R","32R"]){
  const s=setup(9),{w,flight,air}=s;
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued?.cross===cross);
  const r=w.surfaceRoute,item=r.issued,before=r.copied.length;
  const phrase=flight.help().example;
  const omitted=phrase.replace(/, hold short of [^,]+/i,"");
  assert.equal(w.preview(omitted).missingHold,item.key);
  assert.ok(!r.holdDue);
  bad(w,"Hold short of "+limitName(item.hold));
  const stopped={...w.own.p};
  s.send(omitted,{issue:true});
  s.until(()=>air.active?.key==="ground.repeatHold");
  s.until(()=>!air.busy&&!w.pending);
  assert.equal(r.copied.length,before);
  assert.equal(r.holdDue,item);
  assert.ok(!w.own.track);
  assert.ok(diff(stopped,w.own.p)<.01);
  bad(w,"Hold short of runway two two");
  bad(w,"Hold short of "+limitName(item.hold)+" and cross runway five left");
  assert.match(flight.help().example,/^Hold short/);
  good(w,"Hold short of "+limitName(item.hold));
  assert.equal(s.send().act,"taxiCopy");
  assert.equal(r.copied.at(-1),item);
  assert.ok(!r.holdDue);
  s.complete();finished(s);
}
{
  const s=setup(32),{w,flight,air}=s;
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued?.cross==="5L");
  const r=w.surfaceRoute;
  const incorrect=flight.help().example.replace(/, hold short of [^,]+/i,"").replace(/five left/i,"five right");
  s.send(incorrect,{issue:true});
  s.until(()=>!air.busy&&!w.pending);
  assert.ok(!r.holdDue&&!r.moving);
  bad(w,"Hold short of "+limitName(r.issued.hold));
  s.complete();finished(s);
}

// The student can ask for time. Ground prompts once, without changing
// the clearance. A negative answer replays the same route.
for(const [cross,request] of [["","Stand by one"],["5L","Give me a moment to write that down"]]){
  const s=setup(9),{w,flight,air}=s;
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued?.cross===cross);
  const r=w.surfaceRoute,item=r.issued,original=air.lastOwn;
  const check="ground."+(cross?"copyCross":"copyRoute");
  assert.equal(s.send(ack(w,request)).act,"copyTime");
  const copying=w.now;
  s.advance(20);
  assert.equal(r.queried,undefined);
  s.until(()=>air.active?.key===check,65);
  assert.ok(w.now-copying>=32,"Ground cut the requested writing time short");
  assert.ok(w.quiet>=4.5,"No chance to read back before the reminder");
  assert.equal(air.lastOwn,original);
  assert.equal(r.issued,item);
  assert.ok(!w.own.track&&!r.moving);
  if(cross)assert.equal(r.reserved,cross);
  s.until(()=>!air.busy);
  assert.equal(s.send(ack(w,"Negative")).act,"repeat");
  s.until(()=>air.active?.repeat);
  assert.equal(air.active.key,original.key);
  s.advance(62);
  s.until(()=>!air.busy);
  assert.equal(s.heard.filter(q=>q.key===check).length,1);
  assert.ok(!w.own.track&&!r.moving);
  if(cross)assert.equal(r.reserved,cross);
  s.complete();finished(s);assert.equal(w.retries,0);
}

// Copy errors, radio tuning and requests for help are part of the
// exercise. None of these may advance the aircraft through a runway.
{
  const s=setup(32),{w,flight,air}=s;
  s.drive(w=>w.need==="taxiRead");
  const item=w.surfaceRoute.issued,example=flight.help().example;
  assert.match(example,/hold short of Runway five left/i);
  s.send(example.replace("five left","five right"),{issue:true});
  s.until(()=>!air.busy&&!w.pending);
  assert.equal(w.surfaceRoute.copied.length,0);
  assert.ok(!w.own.track&&diff(north,w.own.p)<.01);
  assert.equal(s.send(w.cs.fullSpoken+", say again slowly").act,"repeat");
  s.until(()=>air.active?.repeat);
  assert.ok(air.active.slow);
  assert.equal(air.active.key,"ground."+item.key);
  s.complete();finished(s);
  assert.equal(w.retries,1);
}
{
  const s=setup(32,{tail:"N418TX"}),{w,flight,air}=s;
  s.send();
  s.until(()=>air.active?.own&&w.need==="taxiRead");
  const key=air.active.key;
  s.advance(.6);
  assert.ok(flight.changeStation("tower"));
  assert.equal(air.missed.key,key);
  s.advance(15);
  assert.equal(w.tuned,"tower");
  assert.ok(!w.own.track&&diff(north,w.own.p)<.01);
  assert.ok(flight.changeStation("ground"));
  s.until(()=>!air.busy);
  assert.match(flight.help().example,/say again/i);
  assert.equal(s.send().act,"repeat");
  s.until(()=>air.active?.repeat);
  assert.equal(air.active.key,key);
  s.complete();finished(s);
}
{
  const s=setup(32),{w,flight,air}=s;
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued?.cross==="5L");
  s.send();
  const r=w.surfaceRoute;
  assert.ok(r.until>r.at+1);
  assert.ok(air.key());
  s.advance(5);
  assert.ok(Math.abs(w.own.p.u-secondary.u)<secondary.hold);
  assert.equal(flight.send(w.cs.fullSpoken+", request progressive taxi").act,"taxiHelp");
  assert.ok(w.progressive&&r.moving);
  assert.equal(r.until,r.at+1);
  s.until(()=>!r.moving);
  assert.ok(w.own.p.u>secondary.u+secondary.hold);
  assert.deepEqual(r.crossed,["5L"]);
  s.complete();finished(s);
}
{
  const s=setup(15),{w,flight}=s;
  // Time the arrival at 5L during the departure even with a slow receiver.
  s.advance(6);
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued?.wait);
  const hold=w.surfaceRoute.issued.hold,example=flight.help().alternative;
  assert.match(example,/request progressive taxi/);
  assert.ok(w.preview(w.cs.fullSpoken+" request progressive taxi").issue);
  assert.ok(w.preview(example.replace("five left","five right")).issue);
  assert.equal(s.send(example).act,"taxiCopy");
  assert.ok(!w.own.track&&w.progressive);
  assert.equal(w.surfaceRoute.waiting,hold);
  good(w,"Still holding short of "+limitName(hold)+", ready to cross","taxiCheck");
  good(w,"Ready to continue taxi","taxiCheck");
  good(w,"Holding short of "+limitName(hold)+" at "+taxiName[w.surfaceRoute.legs[w.surfaceRoute.at].letter],"taxiCheck");
  bad(w,"Holding short of Runway five right, ready to cross");
  bad(w,"Holding short of Runway five, ready to cross");
  bad(w,"Cross Runway five left");
  bad(w,"Holding short of Runway five left at Sierra, ready to cross");
  assert.ok(!w.surfaceRoute.reserved);
  s.complete();finished(s);
}
{
  const s=setup(15),{w,flight}=s;
  // Time the arrival at 5L during the departure even with a slow receiver.
  s.advance(6);
  s.drive(w=>!!w.surfaceRoute?.waiting);
  const before=w.surfaceRoute.copied.length;
  const {alternative}=flight.help();
  assert.ok(alternative);
  assert.equal(s.send(alternative).act,"taxiCheck");
  assert.equal(w.surfaceRoute.copied.length,before);
  assert.ok(!w.own.track);
  s.complete();finished(s);
  assert.equal(w.retries,0);
}

// Join after listening at the north ramp. Later flights must be real
// aircraft, with a ramp request on this frequency, not replayed audio.
for(const idle of [185,770,1800]){
  const s=setup(15,{tail:"N532JF"},idle);
  const calls=s.heard.filter(q=>q.key.endsWith(".toGround.rampCall"));
  assert.equal(new Set(calls.map(q=>q.who.id)).size,calls.length);
  if(idle>=770)assert.ok(calls.some(q=>q.time>idle-240));
  if(idle>=1800)assert.ok(calls.length>=12);
  assert.ok(diff(north,s.w.own.p)<.01);
  s.complete();finished(s);
}
// Once Tower is working the flight, 32R is no longer an intervening
// crossing. Switching its side or omitting the side must not release a
// takeoff, landing, circuit, hold or taxi-back readback for 32L.
let parallelChecks=0;
for(const goal of ["depart-ramp","touch","pattern","arrival","departure","straight"]){
  for(const seed of [3,25,32]){
    const s=pilot({field,mission:goal,wind,seed,direction:"north"});
    s.drive(w=>w.done,(w,h)=>{
      if(w.need==="taxiRead"||!/\b(?:three two left|32L)\b/i.test(h.example))return h.example;
      for(const runway of ["three two right","32R","three two","five left"]){
        const wrong=h.example.replace(/\b(?:three two left|32L)\b/gi,runway);
        for(const voice of [true,false]){
          assert.ok(w.preview(wrong,voice).issue,[goal,w.need,wrong].join(" / "));
          parallelChecks++;
        }
      }
      return h.example;
    });
    assert.equal(s.flight.goalResult,"met");
  }
}
assert.ok(parallelChecks>80);
console.log({flights,routes:seen.size,readbackChecks:checks,parallelChecks,orders:allKeys.size,trafficHolds:[...waits],frames});
