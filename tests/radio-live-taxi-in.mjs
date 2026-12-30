// node tests/radio-live-taxi-in.mjs
// Exercise every Summit route on the painted network, then use the real
// transmitter and traffic schedule to drive a sample in both directions.
import assert from "node:assert/strict";
import {pilot} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {ends,dispatch,taxiName} from "../radio-live/runways.js";
import {north,metro,metroLanes,strips,runwayHolds,secondary} from "../radio-live/fields.js";
import {coordinates} from "../radio-live/pavement.js";
import {optionsFor,traceRoute,instruction,limitName,routePhrases} from "../radio-live/ground-routes.js";
import {checkTaxiReadback} from "../radio-live/taxi-readback.js";
import {clearedPath} from "../radio-live/metro.js";
import {locationOf,directions} from "../radio-live/flight.js";
import {speakRunway} from "../radio/js/callsign.js";

const diff=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
const otherSide=rw=>rw.slice(0,-1)+(rw.endsWith("L")?"R":"L");
const runwayName=(ops,s)=>[140,230].includes(ops.heading)?s.opposite:s.id;
const segment=(a,b,twy)=>metroLanes.some(([name,x,y,u,v])=>name===twy&&
  [a,b].every(p=>p.u>=x&&p.u<=u&&p.v>=y&&p.v<=v));
const tested=new Set(),samples=new Set(),observed=new Set(),routed=new Set();
let routes=0,checks=0,flights=0,frames=0,encounters=0,amended=0;

function checkWords(order){
  const {text,hold,cross,via,key}=order;
  if(tested.has(key))return;
  tested.add(key);
  function parse(phrase,accept=false){
    const words=phrase.toLowerCase().replace(/[,.]/g,"").replaceAll("-"," ");
    const reply=checkTaxiReadback(order,{words,deny:issue=>({issue})});
    assert.equal(reply.act==="taxiCopy",accept,JSON.stringify([key,phrase,reply]));
    checks++;
  }
  parse(text,true);
  parse(text+" Then cross Runway five left.");
  if(order.turns[0]&&order.route.length===1){
    parse(text.replace(/turn (left|right)/,"straight ahead"));
    parse(text.replace(/turn (left|right)/,(_,hand)=>"turn "+(hand==="left"?"right":"left")));
  }
  if(order.assign){
    const brief=text.replace(/^Runway [^,]+, /,"");
    parse(brief,order.hold===order.rw);
    parse(limitName(otherSide(order.rw))+", "+brief);
  }
  if(hold){
    const stop=limitName(hold);
    parse(text.replace(", hold short of "+stop,""));
    parse(text+" Then proceed straight ahead.");
    parse(text+" and continue.");
    parse(text+" for departing traffic.",true);
    if(!taxiName[hold]){
      parse(text.replace("short of "+stop,"short of "+limitName(otherSide(hold))));
      parse(text.replace("short of "+stop,"short of "+hold.slice(0,-1)));
      if(hold[0]==="5")parse(text.replace("short of "+stop,"short of 0"+hold),true);
    }
  }
  if(cross){
    const move="cross "+limitName(cross)+" at "+taxiName[via];
    assert.ok(text.includes(move));
    parse(text.replace(move,"at "+taxiName[via]+" cross "+limitName(cross)),true);
    parse(text.replace(move,"roger "+move),true);
    parse(text.replace(move,"we re crossing "+speakRunway(cross)+" on "+taxiName[via]),true);
    parse(text.replace(move,"at Alpha cross "+limitName(cross)));
    parse(text.replace(move,"at "+taxiName[via]+" cross "+limitName(otherSide(cross))));
    parse(text.replace(move,""));
    parse(text.replace(limitName(cross),limitName(otherSide(cross))));
    parse(text.replace("at "+taxiName[via],"at Alpha"));
    parse(text.replace(move,"cross "+cross.slice(0,-1)+" at "+taxiName[via]));
  }
}

for(const ops of ends.KSQX){
  const phrases=routePhrases(ops);
  for(const kind of ["out","home","back"])for(const bay of kind==="out"?[true,false]:[false]){
    const choices=optionsFor(ops,kind,bay);
    assert.ok(choices.length&&new Set(choices).size===choices.length);
    if(kind==="home")assert.ok(choices.length>=6);
    for(const id of choices){
      routes++;
      const {legs}=traceRoute(ops,id,kind,bay);
      const [u,v]=coordinates[ops.rw][2];
      let from=kind==="out"?north:{u,v},prior=kind==="out"?"A":ops.off;
      for(let i=0;i<legs.length;i++){
        const {letter,stop,bend,hand,cross}=legs[i];
        const start=bend||from;
        if(bend){
          assert.ok(segment(from,bend,prior));
          const delta=(bend.u-from.u)*(stop.v-bend.v)-(bend.v-from.v)*(stop.u-bend.u);
          assert.equal(hand,delta<0?"left":"right");
        }
        assert.ok(segment(start,stop,letter),id+" "+letter);
        // Detect intersections independently of the generator, including
        // the finite ends of the strips and both directions of travel.
        const traversed=strips.filter(({axis,at,start:lo,end:hi})=>{
          const position=start[axis==="u"?"v":"u"];
          return position>=lo&&position<=hi&&(start[axis]-at)*(stop[axis]-at)<0;
        });
        assert.deepEqual(traversed.map(s=>runwayName(ops,s)),cross?[cross]:[]);
        if(cross){
          routed.add(cross);
          const strip=traversed[0];
          assert.equal(legs[i-1].hold,cross);
          const signed=from[strip.axis]-strip.at;
          assert.equal(Math.abs(signed),secondary.stop);
          assert.ok(runwayHolds.some(b=>b.twy===letter&&b.strip===strip&&b.side===Math.sign(signed)&&diff(from,b)>=9&&diff(from,b)<16));
          assert.ok(Math.abs(stop[strip.axis]-strip.at)>=secondary.hold+9);
        }
        for(const opts of [{},{busy:true},{queue:true},{busy:true,queue:true},{progressive:true}]){
          const q=instruction(legs,i,opts);
          assert.equal(phrases.get(q.key),q.text);
          if(opts.progressive)assert.equal(q.until,i+1);
          assert.equal(q.cross,cross);
          assert.equal(q.hold,legs[q.until-1].hold);
          assert.ok(!legs.slice(i+1,q.until).some(leg=>leg.cross));
          assert.equal((q.text.match(/\bcross\b/g)||[]).length,cross?1:0);
          assert.equal(q.parking,kind==="home"&&q.until===legs.length);
          if(q.parking)assert.match(q.text,/north ramp/);
          checkWords(q);
        }
        prior=letter;from=stop;
      }
      const [x,y]=coordinates[ops.rw][1];
      if(bay)assert.ok(legs.at(-1).bay);
      else assert.equal(diff(from,kind==="home"?north:{u:x,v:y}),0);
    }
  }
}
console.log({routes,instructions:tested.size,readbackChecks:checks});

// Speak compact readbacks on the way home. Omit "via" and avoid
// repeating the crossing intersection in the route. Keep the runway
// side, the next hold point and any additional taxiways unambiguous.
function compactReadback(w,q){
  const lead=q.cross?"we'll cross "+speakRunway(q.cross)+" on "+taxiName[q.via]:"we're taxiing";
  const route=[...q.route.slice(q.cross?1:0)].map(letter=>taxiName[letter]);
  const end=q.hold?"holding short "+limitName(q.hold).replace("Runway ",""):"back to the ramp";
  return [lead,...route,end,w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken].join(", ");
}

const gates=new Set(),checkedExits=new Set();
function checkSecondary(w,a){
  const {rw,hold,via,pad}=a.gate;
  const strip=strips.find(s=>s.id===rw||s.opposite===rw);
  const key=[rw,via,pad].join("/");
  if(!gates.has(key)){
    gates.add(key);
    const p=w.frame.toChart(hold);
    assert.ok(runwayHolds.some(b=>taxiName[b.twy]===via&&b.strip===strip&&diff(p,b)>=9&&diff(p,b)<16),key);
    const line=id=>w.air.book.get(a.id+"."+id).text;
    assert.ok(line("toGround.rampCall").includes(pad));
    assert.ok(line("fromGround.toStrip").includes(limitName(rw)+" at "+via));
    assert.ok(line("fromTower.launchStrip").includes(limitName(rw)+" at "+via));
    assert.ok(line("toTower.launchStrip").includes(limitName(rw)+" at "+via));
  }
  if(a.phase!=="departStrip")return;
  const along=w.frame.toChart(a.p)[strip.axis==="u"?"v":"u"];
  const past=rw===strip.id?along<strip.start-10:along>strip.end+10;
  if(!past||a.p.ft<180){
    assert.equal(w.stripTraffic,a,key);
    assert.notEqual(w.surfaceRoute?.reserved,rw,key);
  }
}

function exercise(ops,seed,mission,mode="",{delay=0,wind=ops.heading,rate=[1,.88,1.08][seed%3],start}={}){
  const {rw}=ops;
  const direction=start?directions[seed%directions.length]:undefined;
  const s=pilot({field:metro.id,mission,wind,seed,start,direction}),{w,flight,air}=s;
  assert.equal(w.field.rw,rw);
  if(process.env.METRO_CLOCK!=="estimate")air.duration=q=>recordedSeconds(w,q,rate);
  const tick=flight.tick.bind(flight),landing=mission==="taxi-in";
  const label=[rw,seed,mission,mode,delay].join(" ");
  let switched=false,encounter=false,verifiedExit=false,touch=false;
  flight.tick=dt=>{
    tick(dt);
    const a=w.own,r=w.surfaceRoute,p=w.frame.toChart(a.p);
    for(const b of w.planes.values())if(b.gate)checkSecondary(w,b);
    // A parallel intersection departure can still converge on the
    // same crosswind as a touch-and-go on the primary runway.
    if(a.p.ft>100)for(const b of w.planes.values()){
      if(!b.gate||b.p.ft<=100||Math.abs(a.p.ft-b.p.ft)>125)continue;
      assert.ok(diff(a.p,b.p)>=.068*w.frame.nm,[label,w.now,a.phase,b.id,b.phase].join(" / "));
    }
    if(w.northRamp||a.phase==="clear"){
      for(const b of w.planes.values())if(b.p.ft<10){
        if(b.golf)encounter=true;
        const distance=diff(a.p,b.p);
        assert.ok(distance>=15,[label,w.now,b.id,a.phase,b.phase,distance].join(" / "));
      }
    }
    if(!w.northRamp)return;
    frames++;
    for(const strip of strips){
      const along=p[strip.axis==="u"?"v":"u"];
      if(along<strip.start||along>strip.end||Math.abs(p[strip.axis]-strip.at)>secondary.hold)continue;
      const runway=runwayName(ops,strip);
      assert.ok(r?.moving&&a.track,label);
      assert.equal(r.copied.at(-1).cross,runway,label);
      assert.equal(r.reserved,runway,label);
      assert.notEqual(w.stripTraffic?.gate.rw,runway,label);
      assert.ok(locationOf(w).includes("Crossing RWY "+runway));
      observed.add(runway);
    }
    if(!r?.moving)assert.equal(clearedPath(w).length,0);
    else{
      const target=r.legs[r.until-1],guide=clearedPath(w);
      assert.equal(guide[0],a.p);
      if(!target.bay)assert.ok(diff(guide.at(-1),target.stop)<.01);
    }
  };
  if(landing){
    assert.equal(w.station,"ground");assert.equal(w.need,"clear");
    assert.ok(diff(w.frame.exit,w.own.p)<.01);
    if(delay)s.advance(delay);
  }
  const done=w=>mode==="back"?w.legs>0&&w.own.phase==="hold":w.done&&!w.done.incomplete;
  s.drive(done,(w,h)=>{
    if(mission==="free"){
      // Tower can take us across the parallel to reach the north ramp.
      // Request taxi-back before accepting a parking route on that side.
      if(w.need==="parkWithTower"&&mode==="back")return h.alternative;
      if(["immediate","radarOffer","shortQuestion","orbitQuestion","fullQuestion"].includes(w.need))return h.alternative;
      if(w.need==="report"&&!touch&&seed%3===1){
        touch=true;
        return h.example.replace("full stop","touch and go");
      }
    }
    if(w.need==="clear"){
      const spoken=speakRunway(rw);
      // Help promotes the taxi-back request after an explicit answer
      // to Tower. Exercise both calls below regardless of display order.
      if(w.requestedBack){
        assert.match(h.example,/request taxi back/);
        h={example:h.alternative,alternative:h.example};
      }
      assert.equal(w.station,"ground");
      assert.ok(h.example.includes(spoken+" at "+w.field.exit),h.example);
      for(const voice of [false,true]){
        assert.equal(w.preview(h.example,voice).act,"metroTaxi");
        assert.equal(w.preview(h.example.replace("clear of Runway","clear"),voice).act,"metroTaxi");
        assert.ok(w.preview(h.example.replace(spoken,speakRunway(otherSide(rw))),voice).issue);
        if(!checkedExits.has(rw)){
          for(const valid of ["we're clear of","we've vacated","just off","off of"])
            assert.equal(w.preview(h.example.replace("clear of",valid),voice).act,"metroTaxi",valid);
          for(const request of ["we'd like progressive taxi","request one taxiway at a time","request one taxi instruction at a time"]){
            const call=h.example.replace("taxi to",request+" to");
            assert.equal(w.preview(call,voice).progressive,true,call);
          }
          const alternate=h.example.replace("at "+w.field.exit,w.field.exit);
          assert.equal(w.preview(alternate,voice).act,"metroTaxi",alternate);
          for(const uncertain of ["not clear of","when clear of","turning off","are we clear of","we'll be clear of",
            "almost clear of","getting clear of","once we're clear of","we're about to be clear of"])
            assert.ok(w.preview(h.example.replace("clear of",uncertain),voice).issue,uncertain);
          for(const extra of ["actually at Lima","on Lima","holding short of Lima","taxiing on Lima","taxiing to the ramp",
            "still on the runway","going across the active","via Lima"])
            assert.ok(w.preview(h.example.replace("taxi to",extra+", taxi to"),voice).issue,extra);
        }
        assert.ok(w.preview(h.example.replace(spoken,spoken.split(" ").slice(0,-1).join(" ")),voice).issue);
        assert.ok(w.preview(h.example.replace("at "+w.field.exit,"at Lima"),voice).issue);
        assert.ok(w.preview(h.example.replace("taxi to","cross Runway "+spoken+" and taxi to"),voice).issue);
      }
      checkedExits.add(rw);verifiedExit=true;
      if(mode==="back")return h.alternative;
      if(mode==="progressive")return h.example.replace("taxi to","request progressive taxi to");
    }
    if(w.need==="ramp"&&mode==="bay")return h.alternative.replace(/\.$/,", request the run-up area.");
    if(w.need!=="taxiRead")return h.example;
    const r=w.surfaceRoute,q=r.issued;
    assert.ok(!r.moving&&!w.own.track);
    assert.equal(w.air.lastOwn.key,"ground."+q.key);
    if(q.wait||q.cross){
      const limit=q.wait?q.hold:q.cross;
      for(const request of ["we'd like progressive taxi","could you give us one taxi instruction at a time"]){
        const response="Holding short "+speakRunway(limit)+", "+request+", "+w.cs.fullSpoken;
        for(const voice of [false,true]){
          const reply=w.preview(response,voice);
          assert.equal(reply.act,q.wait?"taxiCopy":"taxiHelp",response);
          if(q.wait)assert.ok(reply.progressive);
          assert.ok(w.preview(response.replace(speakRunway(limit),speakRunway(otherSide(limit))),voice).issue);
          assert.ok(w.preview(response.replace(request,"we'll cross "+speakRunway(limit)+" and "+request),voice).issue);
        }
      }
    }
    if(q.wait)return h.example;
    if(q.kind==="home"){
      const brief=compactReadback(w,q);
      for(const voice of [false,true]){
        assert.equal(w.preview(brief,voice).act,"taxiCopy",brief);
        if(q.parking){
          assert.equal(w.preview(brief.replace("back to the ramp","to parking"),voice).act,"taxiCopy",brief);
          assert.ok(w.preview(brief.replace("back to the ramp","to the south ramp"),voice).issue);
        }
        if(q.cross){
          const wrong=brief.replace(speakRunway(q.cross),speakRunway(otherSide(q.cross)));
          assert.ok(w.preview(wrong,voice).issue);
          assert.ok(w.preview(brief.replace("on "+taxiName[q.via],q.via==="L"?"on Kilo":"on Lima"),voice).issue);
          assert.ok(w.preview(brief.replace("we'll cross ",""),voice).issue);
          // An explicit restart corrects the whole readback. A bare
          // amendment to the final limit cannot repair a bad crossing.
          const restart="Cross "+speakRunway(otherSide(q.cross))+" at "+taxiName[q.via]+", correction, ";
          assert.equal(w.preview(restart+brief,voice).act,"taxiCopy",restart+brief);
          assert.ok(w.preview(restart+wrong,voice).issue);
          if(q.hold)assert.ok(w.preview(restart+"hold short "+limitName(q.hold)+", "+w.cs.fullSpoken,voice).issue);
        }
      }
      if(mode==="brief")return brief;
    }
    if(w.progressive)assert.equal(r.until,r.at+1);
    assert.equal(w.preview(h.example,true).act,"taxiCopy",h.example);
    if(q.cross){
      assert.equal(r.reserved,q.cross);
      const wrong=h.example.replace(limitName(q.cross),limitName(otherSide(q.cross)));
      for(const voice of [false,true])assert.ok(w.preview(wrong,voice).issue,wrong);
    }
    if(q.hold){
      const more=h.example.replace(", "+w.cs.fullSpoken," then proceed straight ahead, "+w.cs.fullSpoken)
        .replace(", "+w.cs.abbrevSpoken," then proceed straight ahead, "+w.cs.abbrevSpoken);
      assert.ok(w.preview(more,true).issue,more);
    }
    if(mode==="change"&&r.kind==="home"&&!switched&&q.cross){
      switched=true;
      return w.cs.fullSpoken+", unfamiliar, request progressive taxi";
    }
    return h.example;
  },2000);
  const r=w.surfaceRoute,chart=w.frame.toChart(w.own.p);
  assert.equal(w.retries,0,label);
  assert.ok(!r.reserved&&!r.moving&&!w.own.track,label);
  assert.equal(verifiedExit,mission!=="taxi");
  assert.deepEqual(r.crossed,r.legs.filter(l=>l.cross).map(l=>l.cross));
  assert.deepEqual(r.crossed,r.copied.filter(q=>q.cross).map(q=>q.cross));
  assert.equal(r.kind,mission==="taxi"?"out":mode==="back"?"back":"home");
  if(r.kind==="home"){
    assert.ok(diff(chart,north)<.01,label);
    assert.ok(r.copied.at(-1).parking);
    assert.equal(w.own.phase,"parked");
    if(mode==="progressive"||switched)assert.ok(w.progressive);
    if(mission==="pattern")assert.ok(w.surfaceHistory.some(route=>route.kind==="out"));
  }else{
    assert.ok(diff(w.own.p,w.frame.hold)<.01);
    assert.equal(r.copied.at(-1).hold,rw);
    if(mode==="bay")assert.ok(s.phases.has("runup"));
  }
  if(mode!=="back")assert.equal(flight.goalResult,"met");
  samples.add(rw+"/"+r.kind);
  if(encounter)encounters++;
  if(switched)amended++;
  flights++;
}

for(const ops of ends.KSQX){
  let n=0;
  for(let seed=0;n<+(process.env.TAXI_IN_SEEDS||2);seed++){
    if(dispatch(metro,{wind:ops.heading,seed}).rw!==ops.rw)continue;
    n++;
    for(const mode of ["copy","brief","progressive","back"])exercise(ops,seed,"taxi-in",mode);
    exercise(ops,seed,"taxi","bay");
    exercise(ops,seed,"arrival","change");
    exercise(ops,seed,"pattern");
  }
}
// Time the taxi request around the visitor's early turnoff. A clearance
// queued before our call reserves the parking driveway through readback.
// The reverse order leaves the visitor clear of the runway at the exit.
for(const [rw,seed] of [["14R",3],["32L",7],["32R",0]]){
  const ops=ends.KSQX.find(r=>r.rw===rw);
  for(const delay of [35,66,78,90])for(const mode of ["copy","back"])
    exercise(ops,seed,"taxi-in",mode,{delay});
}
// A returning pilot and the launch at Victor used to meet on the 23L
// crosswind. Keep this trajectory in addition to the seed sweeps.
exercise(ends.KSQX.find(r=>r.rw==="23L"),34,"return","",{wind:dispatch(metro,{seed:34}).report.wind,rate:.9});
exercise(ends.KSQX.find(r=>r.rw==="5R"),21,"taxi","",{wind:dispatch(metro,{seed:21}).report.wind,rate:.8});
// Returning to the hold while a visitor is ready at the run-up bay
// must never put both aircraft on the last taxiway.
for(const [seed,start] of [[27,"hold"],[37,"inbound"],[97,"arrival"]]){
  const f=dispatch(metro,{seed});
  exercise(f.ops,seed,"free","back",{wind:f.report.wind,rate:1.1,start});
}
// Check the launch again at key-up, even after a long wait. Listening
// to Ground leaves actual Tower calls and crosswind traffic running.
{
  const s=pilot({field:metro.id,mission:"depart-ramp",seed:79},1),{flight,w,air}=s;
  if(process.env.METRO_CLOCK!=="estimate")air.duration=q=>recordedSeconds(w,q,.9);
  const begin=air.begin.bind(air),tick=flight.tick.bind(flight);
  let launches=0;
  air.begin=q=>{
    if(q.key.endsWith(".fromTower.launchStrip")){
      for(const a of w.planes.values())assert.ok(!["base","final"].includes(a.phase),a.id+" "+a.phase);
      launches++;
    }
    begin(q);
  };
  flight.tick=dt=>{
    tick(dt);
    for(const a of w.planes.values())if(a.phase==="departStrip"){
      for(const b of w.planes.values())if(b.phase==="crosswind"&&Math.abs(a.p.ft-b.p.ft)<=125)
        assert.ok(diff(a.p,b.p)>=.068*w.frame.nm,a.id+" "+b.id);
    }
  };
  s.advance(1050);
  assert.ok(launches>0);
}
assert.equal(checkedExits.size,8);
assert.equal(samples.size,24);
assert.equal(new Set([...gates].map(key=>key.split("/")[0])).size,8);
assert.ok(encounters>0&&amended>0);
// On 14/23 operations, 14R is a departure destination only. Crossing
// the same pavement to reach the 5s uses its 32L designator.
assert.deepEqual([...routed].sort(),["14L","23L","23R","32L","32R","5L","5R"]);
assert.deepEqual([...observed].sort(),[...routed].sort());
console.log({flights,frames,secondaryStands:gates.size,earlyExitEncounters:encounters,progressiveChanges:amended,crossed:[...observed]});
// Liberty has no authorized runway crossings along its taxi route.
// Follow normal and progressive clearances from the ramp to Tower,
// fly the pattern, re-establish contact on Ground and taxi to parking.
for(const wind of [320,140]){
  const visited=new Map();
  for(const [seed,mode] of [[0,"limit"],[1,"direct"],[1,"bay"],[1,"progressive"],
    [5,"limit"],[3,"direct"],[3,"bay"],[3,"progressive"]]){
    const s=pilot({field:"KSQM",mission:"pattern",wind,seed}),{w,air}=s;
    if(process.env.METRO_CLOCK!=="estimate")air.duration=q=>recordedSeconds(w,q);
    const {rw,exit,hold,taxiway,parallel,apronHand,entryHand}=w.field;
    const other=parallel.rw,bare=String(wind/10),wrongLane=taxiway==="Alpha"?"Bravo":"Alpha";
    assert.equal(rw.slice(0,-1),bare);
    assert.notEqual(rw,other);
    if(!visited.has(rw))visited.set(rw,new Set());
    const needs=visited.get(rw);
    s.drive(w=>w.done,(w,h)=>{
      if(w.station!=="ground")return h.example;
      const id=w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;
      const check=(call,act)=>{
        for(const voice of [false,true]){
          const reply=w.preview(call,voice);
          if(act)assert.equal(reply.act,act,call+" / "+reply.hint);
          else assert.ok(reply.issue,call);
        }
      };
      needs.add(w.need);
      for(const action of ["crossing "+other,"across the active","enter "+rw])
        check(h.example.replace(/\.$/,"")+", "+action);
      if(["first","second","last","switch","bayHold","surfaceHold"].includes(w.need)){
        for(const extra of [other,"Runway "+speakRunway(other),"Runway "+bare])
          check(extra+", "+h.example);
        check("Runway "+speakRunway(rw)+", "+h.example,w.preview(h.example).act);
      }
      if(w.need==="ramp"&&mode==="progressive")return h.example.replace("request taxi","request progressive taxi");
      if(w.need==="bayQuery")return mode==="bay"?h.example:h.alternative;
      if(["bayExit","taxiLimit","via"].includes(w.need)){
        const required=w.need!=="via",act=w.need==="bayExit"?"leaveBay":"via";
        const route=taxiway+", "+hold;
        const compact=(required?route+", hold short "+rw:"Runway "+rw+", "+route)+", "+id;
        check(compact,act);
        check(compact.replace(route,hold+", "+taxiway));
        check(compact.replace(taxiway,wrongLane));
        check(compact.replace(hold,"Lima"));
        check(compact.replace(rw,other));
        check(compact.replace(rw,bare));
        check(compact.replace(rw,speakRunway(rw)+" or "+speakRunway(other).split(" ").at(-1)));
        if(required){
          check(route+", "+id);
          check("Runway "+other+", "+compact);
          check("We'll taxi "+route+" and hold short "+speakRunway(rw)+", "+id,act);
        }else{
          check("Runway "+rw+" "+apronHand+" on "+taxiway+", "+entryHand+" on "+hold+", "+id,act);
          check("Runway "+rw+" "+entryHand+" on "+taxiway+", "+entryHand+" on "+hold+", "+id);
        }
        return compact;
      }
      if(w.need==="last"){
        const turn=entryHand+" on "+hold+", hold short of Runway "+speakRunway(rw)+", "+id;
        check(turn,"last");
        check(turn.replace(entryHand,apronHand));
        check(turn.replace(speakRunway(rw),speakRunway(other)));
        check(turn.replace(speakRunway(rw),bare));
      }
      if(w.need==="switch"){
        check(h.example,"switch");
        check(h.example+", holding short of "+other);
        check(h.example+", holding short of "+bare);
      }
      if(w.need==="clear"){
        const call="Liberty Ground, "+w.cs.fullSpoken+", clear "+rw+" at "+exit+", taxi to the FBO ramp";
        check(call,"clear");
        check(call.replace("taxi to the FBO ramp","for FBO parking"),"clear");
        check(call.replace(exit,exit+" Four"));
        check(call.replace(rw,other));
        check(call.replace(rw,bare));
        check(call.replace("clear ","almost clear "));
        check(call.replace("clear ","we'll be clear "));
        check(call.replace(exit,exit+", actually at Lima"));
        check(call.replace("taxi to","taxiing on "+taxiway+" to"));
        return call;
      }
      if(w.need==="park"){
        for(const phrase of ["via "+taxiway,taxiway+" to the ramp","taxi via "+taxiway,"to FBO via "+taxiway])
          check(phrase+", "+id,"park");
        for(const phrase of ["taxi via "+wrongLane,taxiway+" then Delta to the ramp","via "+taxiway+" and enter "+rw,
          "taxi via "+taxiway+" after crossing "+other,"via "+taxiway+" across runway "+rw,"via "+taxiway+" and hold short of "+rw])
          check(phrase+", "+id);
        return "Taxi via "+taxiway+", "+id;
      }
      return h.example;
    });
    assert.equal(w.retries,0);
    assert.equal(w.own.phase,"parked");
    assert.ok(s.stations.has("ground")&&s.stations.has("tower"));
  }
  assert.equal(visited.size,2);
  for(const [rw,needs] of visited)for(const need of ["taxiLimit","via","bayExit","first","second","last","switch","clear","park"])
    assert.ok(needs.has(need),rw+" "+need);
}
console.log("Liberty 32L/R and 14L/R taxi, hold, progressive, handoff and parking readbacks passed");

// Tower can either hand the pilot off directly or ask for a report
// first. Neither instruction authorizes another movement after the exit.
for(const [field,wind,last,other] of [["KSQX",230,"niner","23R"],["KSQM",320,"seven","14"]]){
  for(const seed of [0,2]){
    const s=pilot({field,mission:"arrival",wind,seed}),{w,air,flight}=s;
    s.drive(w=>w.need==="exit"||w.need==="exitOnly");
    const {exit,rw,ops}=w.field,turn=ops.hand+" at "+exit,ground="Ground point "+last;
    const check=(words,act)=>{
      const phrase=words+", "+(air.short?w.cs.abbrevSpoken:w.cs.fullSpoken);
      for(const voice of [false,true]){
        const result=w.preview(phrase,voice);
        if(act)assert.equal(result.act,act,phrase+" / "+result.hint);
        else assert.ok(result.issue,phrase);
      }
    };
    assert.equal(w.own.phase,"rollout");
    const instruction=turn+(seed?", will report clear":", "+ground);
    check(instruction,seed?"stayTower":"exit");
    check(instruction+", cross Runway "+speakRunway(rw));
    check(instruction+", taxi via Alpha");
    if(!seed){
      check(turn+", one two one point "+last,"exit");
      check(turn+", "+w.airport.freqs.ground.freq,"exit");
      check(turn+" Two, "+ground);
      check(turn+", hold short, "+ground,"exit");
      check(turn+", without crossing another runway, "+ground,"exit");
      check(turn+", when clear of the runway, "+ground,"exit");
      check(turn+", Ground point five");
      s.until(()=>w.own.phase==="clear"&&!air.busy);
      check("Clear of the runway at "+exit+", "+ground,"exit");
      check("Clear of "+speakRunway(other)+" at "+exit+", "+ground);
    }else{
      check(turn+", "+ground);
      s.drive(w=>w.need==="clearTower");
      assert.equal(w.preview(flight.help().example).act,"clearTower");
      check("Clear at "+exit,"clearTower");
      check("Tower, we're clear of Runway "+speakRunway(rw)+" at "+exit,"clearTower");
      check("We've vacated "+speakRunway(rw)+" on "+exit,"clearTower");
      check("Clear of Runway "+speakRunway(other)+" at "+exit);
      for(const report of ["almost clear","when I am clear","we'll report off","turning off","clear at Lima and now"])
        check(report+" at "+exit);
    }
    s.drive(w=>w.need==="clear",(w,h)=>w.need==="parkWithTower"?h.alternative:h.example);
    const h=flight.help();
    if(seed){
      assert.match(h.title,/taxi back/i);
      assert.match(h.detail,/taxi back/i);
      assert.match(h.example,/request taxi back/);
      assert.equal(w.preview(h.example).act,field==="KSQX"?"metroTaxi":"taxiBack");
      s.send(h.alternative);
    }else assert.match(h.title,/parking/i);
    s.complete();
    assert.equal(w.own.phase,"parked");
  }
}

// A spoken N-number starts with the same word as Taxiway November.
// The hold limit must survive a compact registration, but the prefix
// alone cannot supply the missing taxiway or move it across the ID.
for(const mission of ["taxi-in","taxi"]){
  const s=pilot({field:"KSQX",mission,wind:320,seed:0,type:"November",tail:"N816CM"});
  const {w,air,flight}=s;
  s.drive(w=>w.need==="taxiRead"&&w.surfaceRoute.issued.hold==="N",(w,h)=>
    ["clear","ramp"].includes(w.need)?h.example.replace(/taxi (to|for)/,"progressive taxi $1"):h.example);
  const item=w.surfaceRoute.issued;
  assert.ok(air.short&&item.cross);
  const check=(phrase,good=true)=>{
    for(const voice of [false,true])for(const call of [phrase,phrase.replaceAll(",","")]){
      const parsed=w.preview(call,voice);
      if(good)assert.equal(parsed.act,"taxiCopy",call+" / "+parsed.hint);
      else assert.ok(parsed.issue,call);
    }
  };
  const route=item.text.replace(/, hold short of November\.$/,"");
  assert.notEqual(route,item.text);
  for(const instruction of [route+", hold short of ","hold short of "]){
    if(instruction.startsWith("hold")){
      s.send(route+", "+w.cs.fullSpoken,{issue:true});
      s.until(()=>air.active?.key==="ground.repeatHold");
      s.until(()=>!air.busy&&!w.pending);
      assert.equal(w.surfaceRoute.holdDue,item);
      assert.ok(!w.own.track);
    }
    check(flight.help().example);
    for(const id of [w.cs.fullSpoken,w.cs.abbrevSpoken,"Skyhawk Eight One Six Charlie Mike","N816CM","N6CM","N 816 C M"]){
      check(instruction+"November, "+id);
      check(id+", "+instruction+"November");
      check(instruction+id,false);
      check(instruction+id+", November",false);
      check(instruction+"Lima, "+id,false);
      check(instruction+"November, November, "+id,false);
    }
    check(instruction+"the "+w.cs.abbrevSpoken,false);
    check(instruction+"November, "+w.cs.fullSpoken+", November",false);
    check(instruction+"November, November Eight One Six Charlie November",false);
  }
  s.send(w.cs.fullSpoken+", holding short of November");
  assert.equal(w.surfaceRoute.copied.at(-1),item);
  s.complete();
}

// The same boundary matters when turning onto November and when
// naming the intersection in a runway crossing clearance.
{
  const s=pilot({field:"KSQX",mission:"taxi-in",wind:50,seed:0,type:"November",tail:"N816CM"});
  const checked=[];
  s.drive(w=>w.done,(w,h)=>{
    if(w.need==="clear")return h.example.replace("taxi to","request progressive taxi to");
    if(w.need!=="taxiRead")return;
    const q=w.surfaceRoute.issued;
    if(q.via!=="N"||q.wait)return;
    const phrase=q.text.replace(", continue on November","").slice(0,-1);
    for(const id of [w.cs.fullSpoken,w.cs.tail])for(const voice of [true,false]){
      const forms=[phrase,phrase.replace(/ (at|on) November/," via November")];
      if(q.cross){
        forms.push(phrase.replace(" at "," "));
        assert.ok(w.preview(phrase.replace("two right","two "+id+" right"),voice).issue);
        assert.ok(w.preview(phrase.replace("three two","three "+id+" two"),voice).issue);
      }else forms.push(phrase.replace(" on "," "),phrase.replace(" on "," onto the "));
      for(const via of forms){
        assert.equal(w.preview(id+", "+via,voice).act,"taxiCopy",via);
        assert.equal(w.preview(via+", "+id,voice).act,"taxiCopy",via);
        assert.ok(w.preview(via.replace("November",id+" November"),voice).issue,via);
        assert.ok(w.preview(via.replace("November",id),voice).issue,via);
      }
    }
    checked.push(q.cross||"turn");
  });
  assert.deepEqual(checked,["turn","32R"]);
}
