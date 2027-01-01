// Run with REALISM_SEEDS=80 REALISM_SECONDS=1800 for longer sweeps.
// Set REALISM_REPEAT=1 to ask for each new Tower/Ground/Departure
// instruction again, while other aircraft continue their flights.
// Sample the aircraft when the mic opens, including stations the student
// isn't listening to. A transcript by itself can't expose a late report.
import assert from "node:assert/strict";
import {secondary,strips} from "../radio-live/fields.js";
import {taxiName} from "../radio-live/runways.js";
import {speakRunway} from "../radio/js/callsign.js";
import {pilot,readbacks} from "./radio-live-driver.mjs";
import {recordedSeconds} from "./radio-live-duration.mjs";
import {frequencyFields,available,directions,locationOf} from "../radio-live/flight.js";

const yaw=(h,b)=>(b-h+540)%360-180;
const exitPause=Number(process.env.REALISM_EXIT_PAUSE||0);
const repeat=process.env.REALISM_REPEAT==="1",waiting=new WeakMap();
const total={flights:0,readbacks:0,actions:0,free:0,listens:0,radio:0,student:0,midfield:0,final:0,foxtrot:0,releases:0,advisories:0,positions:0,departures:0,returnVisits:0};
const keys=new Set(),channels=new Set(),extensions=new WeakSet();
function auditCall(w,q){
  const {frame:f,own}=w;
  const id=q.target||q.who?.id;
  const a=q.own?own:w.planes.get(id);
  assert.ok(a,"Missing aircraft for "+q.key);
  if(q.who)assert.equal(a.actor,q.who);
  if(!w.field.tower)assert.ok(q.who&&q.station==="ctaf");
  const key=q.key.replace(/^tr-\w+\./,"");
  const other=[own,...w.planes.values()].filter(b=>b!==a&&b.phase!=="observer");
  const inPhase=(...phases)=>other.some(b=>phases.includes(b.phase));
  const {p,phase}=a,text=q.text;
  const range=f.range(p),miles=(p.u-f.end)/f.nm;
  const tag=()=>[key,phase,Math.round(w.now)+"s",range.toFixed(2)+" NM",Math.round(p.ft)+" ft",text].join(" / ");
  function check(ok){if(!ok)assert.fail(tag());}
  function at(...phases){check(phases.includes(phase));}
  keys.add(w.field.id+"/"+q.key);
  channels.add(q.station);
  total.radio++;

  // Follow both halves of an exchange even when another station is
  // tuned. A go-around supersedes a pending landing readback.
  const call=(q.instruction||q.key).replace(/^tr-\w+\./,"");
  const expected=waiting.get(a);
  if(q.target&&!q.own){
    const [station,order]=call.split(".");
    check(!expected);
    if(order!=="roger"){
      const reply={key:station.replace(/^from/,"to")+"."+(readbacks[order]||order)};
      waiting.set(a,reply);
      // A full N-number, altitude restriction and reporting point take
      // up to 14s at the slow setting. Start the pilot timer on key-up,
      // leaving room for a higher-priority go-around and its answer.
      const end=q.end;
      q.end=()=>{
        end?.();
        w.after(12,()=>check(waiting.get(a)!==reply||w.planes.get(a.id)!==a));
      };
      w.after(30,()=>check(waiting.get(a)!==reply||w.planes.get(a.id)!==a));
    }
  }
  if(q.who&&expected){
    check(call===expected.key||call==="toTower.around");
    waiting.delete(a);
    total.readbacks++;
  }

  // Check the subsequent action, not just the pilot's words. Leave
  // time for the audio to finish and the aircraft to start moving.
  function later(seconds,verify){
    w.after(seconds,()=>{
      if(w.planes.get(a.id)!==a)return;
      check(verify());
      total.actions++;
    });
  }
  if(call==="toGround.runup"){at("ramp");later(14,()=>a.phase==="taxi");}
  if(call==="toGround.bayExit"){at("runup");later(16,()=>["joining","hold","ready","entering"].includes(a.phase));}
  if(call==="toGround.park"||call==="toGround.parkGolf"){at("clear");later(14,()=>a.phase==="parking"||a.phase==="parked");}
  if(call==="fromTower.extend"){at("downwind");check(!extensions.has(a));}
  if(call==="toTower.extend"){at("downwind");extensions.add(a);}
  if(call==="fromTower.turn"||call==="fromTower.turnTouch"||call==="fromTower.turnContinue"){
    if(call==="fromTower.turnContinue"){
      check(!a.authorized&&w.slot!==a.id);
      total.lateClearance=(total.lateClearance||0)+1;
    }
    at("downwind");
    check(extensions.delete(a));
  }
  if(call==="toTower.turn"||call==="toTower.turnTouch"||call==="toTower.turnContinue")later(16,()=>["base","final","around"].includes(a.phase));
  if(call==="fromTower.continue")check(w.runway&&w.runway!==a.id);
  if(call==="fromTower.contact")at("clear");
  if(call==="fromTower.clear"){at("rollout");check(!a.golf);}
  if(call==="fromTower.golf"){
    at("rollout");check(a.golf&&p.u>f.golf.u+10&&Math.abs(p.v-f.center)<1);
  }
  if(call==="toGround.clearGolf"){
    at("clear");check(a.golf&&locationOf(w,a)==="Clear at "+taxiName[w.field.ops.early]);
    total.golf=(total.golf||0)+1;
  }
  if(call==="tower.reportAbeam"){at("downwind");check(p.u<f.end);}
  if(call==="tower.reportBase"||call==="tower.askShort"||call==="tower.leftOrbit")at("downwind");
  if(call==="tower.holdOnRunway"||call==="tower.waitInPosition")at("lined");
  if(call==="tower.aheadAround")check(inPhase("around"));
  if(call==="tower.outboundCheck"||call==="tower.crossingContinue")check(!f.outside(p));
  if(call==="tower.crossingDelay")check(other.some(b=>f.range(b.p)<.57&&b.p.ft===2500));
  if(call==="departure.look"||call==="departure.trafficQuery"){
    check(w.radar.past>w.now&&w.planes.has(w.radar.target.id));
  }
  if(call==="tower.airborne"||call==="tower.radarRelease")at("initialClimb");
  if(call==="tower.go"||call==="tower.goSpacing")at("around","final");
  if(call==="ground.bayMike"||call==="ground.bayExit"||call==="ground.delayBay")at("runup");
  if(call==="ground.bayFromF"||call==="ground.second"||call==="ground.hold"||call==="ground.proceed")at("foxtrot");
  if(call==="ground.exitHold"||call==="ground.taxiBack"||call==="ground.park")at("clear");
  if(q.station==="ctaf"){
    if(["ready","holding","patternCheck","where","howFar","wait"].includes(call))at("hold","ready");
    if(["extendReady","patternCheck","where","spacingCheck"].includes(call))check(own.phase==="downwind");
    if(call==="howFar")check(own.phase==="final");
    if(call==="taxi"){at("ramp");later(16,()=>a.phase==="taxi");}
    if(call==="stay"||call==="depart"||call==="thanks")check(!!a.closed===(call==="stay"));
    if(call==="away"||call==="leaving")at("outbound");
    if(call==="rollingAfter")at("climb");
    if(call==="spacing")check(inPhase("final","straightIn"));
    if(/wait for you to land|until you’re down/i.test(text))check(w.plan==="full"&&["base","downwind","final"].includes(own.phase));
  }

  if(/frequency change approved/i.test(text)){
    check(range>w.field.delta.radius||p.ft>w.field.delta.top);
    if(phase==="overhead")check((f.relative(p).z>0)===a.southbound);
    total.releases++;
  }
  if(/past midfield/i.test(text)){
    at("overhead");
    check(range>=.48&&p.ft===2500&&(f.relative(p).z>0)===a.southbound);
  }
  if(call.startsWith("toTower.inbound")){
    const {x,z}=f.relative(p),direction=Math.atan2(x,-z)*180/Math.PI;
    const sector=Math.round(direction/90);
    const word=["north","east","south","west"][(sector+4)%4];
    check(Math.abs(range-6)<.5&&p.ft===2000&&!a.joinedPattern);
    check(Math.abs(direction-sector*90)<22.5&&text.includes("six miles "+word));
    check(text.includes("inbound with "+w.weather.atisWord)&&/^\w+ Tower, November /.test(text));
  }else if(/six miles (north|south)/i.test(text)){
    const fromNorth=/six miles north/i.test(text);
    check(Math.abs(range-6)<.5&&fromNorth===(f.relative(p).z<0)&&p.ft===2500);
    check(text.includes(fromNorth?"southbound":"northbound")&&a.southbound===fromNorth);
  }
  if(/five miles (north|south)\b/i.test(text)){
    const south=/five miles south/i.test(text);
    check(Math.abs(range-5)<.5&&south===(f.relative(p).z>0));
    check(Math.abs(yaw(south?180:0,a.hdg))<2);
  }
  if(/\b(?:crossing|over) midfield/i.test(text)){
    check(range<.5&&p.ft===2500&&Math.abs(yaw(a.southbound?180:0,a.hdg))<15);
    total.midfield++;
  }
  if(q.who&&/\bmidfield (?:left |right )?downwind/i.test(text)){
    at("downwind");
    check(Math.abs(p.u)<.44*f.end&&Math.abs(p.ft-1000)<25);
    total.midfield++;
  }
  if(q.who&&/on the forty[- ]five/i.test(text)){
    at("arriving");
    check(Math.abs(yaw(f.hdg+180-45*f.side,a.hdg))<18&&p.ft===1000);
  }
  if(q.who&&/turning (?:left|right) base/i.test(text)){at("base");check(a.age<10);}
  if(q.who&&/turning (?:left|right) crosswind/i.test(text))at("crosswind");
  if(q.who&&/going around/i.test(text))at("around");
  if(q.who&&/rolling out|turning off/i.test(text))at("rollout");
  if(q.who&&/turning off/i.test(text))check(p.u<(a.golf?f.golf:f.exit).u+.1*f.nm);
  // Check against the actual extended centerline, independently of
  // the simulator's phase. A plane finishing base can be 90 degrees off.
  if(q.who&&phase==="final"&&/\bfinal\b/i.test(text)){
    check(Math.abs(p.v-f.center)<1&&Math.abs(yaw(f.hdg,a.hdg))<8);
  }
  if(q.who&&/, on final for Runway/i.test(text))at("final");
  if(q.who&&/\b(?:one mile|two mile|short) final/i.test(text)){
    at("final");
    if(/one mile final/i.test(text))check(Math.abs(miles-1)<=.5);
    if(/two mile final/i.test(text))check(Math.abs(miles-2)<=.5);
    if(/short final/i.test(text))check(miles>=0&&miles<=.61);
    total.final++;
  }
  if(q.who&&/touch and go/i.test(text)&&!/after the/i.test(text))check(a.touch);
  if(q.who&&/full stop/i.test(text)&&!/are you full/i.test(text))check(!a.touch);
  if(q.who&&/level five thousand five hundred/i.test(text)){at("radarTransit");check(p.ft===5500);}

  // A slot is not occupancy. Hold-short, lineup, turnoff and handoff
  // each describe a different physical location.
  if(a.gate){
    const {hold,rw}=a.gate;
    if(/cleared for takeoff|holding short|contact Summit Tower/i.test(text)||call==="fromTower.queueStrip"){
      at("atStrip");
      check(Math.hypot(p.u-hold.u,p.v-hold.v)<.05);
    }
    if(/cleared for takeoff/i.test(text)){
      check(w.stripTraffic===a&&w.surfaceRoute?.reserved!==rw);
      if(q.who){
        const end=q.end;
        q.end=()=>{end?.();check(a.phase==="ontoStrip"&&!!a.track);total.departures++;};
      }
    }
    if(call==="toGround.stripBay"||call==="toGround.stripEnd"){
      const bay=call==="toGround.stripBay";
      at(bay?"apron":"parallelBay");
      const end=q.end;
      q.end=()=>{end?.();check(a.phase==="toStrip"&&!!a.track);};
    }
    if(call==="toGround.toStrip"){
      at("apron");
      const end=q.end;
      q.end=()=>{end?.();check(a.phase==="toStrip"&&!!a.track);};
    }
  }else if(/cleared for takeoff/i.test(text)){
    at("ready","lined","hold");
    check(w.slot===a.id&&(!w.runway||w.runway===a.id));
  }
  if(!a.gate&&q.station!=="ground"&&/\b(?:hold|holding) short (?:of )?(?:Runway|at Alpha)/i.test(text)){
    if(q.own&&w.exitCrossing&&call==="tower.exitHold"){
      at("clear");
      check(q.station==="tower"&&w.field.exit==="Bravo"&&w.exitCrossing.runway===w.field.parallel.rw);
      check(Math.hypot(p.u-f.exit.u,p.v-f.exit.v)<1);
    }else{
      at("hold","ready");
      check(Math.hypot(p.u-f.hold.u,p.v-f.hold.v)<1);
    }
  }
  if(!a.gate&&q.who&&(/cleared for takeoff/i.test(text)||q.station==="ctaf"&&
      /(?:taking|departing) runway/i.test(text)&&!/after the touch/i.test(text))){
    // The reason for a pilot remaining at the hold line must be audible.
    // Once the pilot finishes a normal readback the plane has to move.
    // The one late CTAF departure enters as it starts transmitting.
    // Match both the specific aircraft and the actual conflict call.
    if(q.station==="ctaf"&&w.runwayConflict?.serial===q.serial){
      at("entering");
      check(w.runwayConflict.trafficId===a.id&&w.runway===a.id&&w.slot===a.id);
      check(own.phase==="final"&&own.remaining>=8.5+w.air.duration(q));
    }else at("ready","lined");
    const end=q.end;
    q.end=()=>{
      end?.();
      if(w.planes.get(a.id)!==a)return;
      if(phase==="ready"&&a.phase==="hold"){
        check(w.air.queue.some(next=>w.field.tower?
          next.target===a.id&&next.key.endsWith(".fromTower.cancel"):
          next.who===a.actor&&next.key.endsWith(".holding")));
      }else{
        check(["entering","rolling"].includes(a.phase)&&w.runway===a.id);
        // Check the heading after a real departure. A pilot ordered to
        // cancel and hold must stay put until issued a new clearance.
        if(call==="toTower.northRead"||call==="toTower.southRead"){
          const heading=call==="toTower.northRead"?0:180;
          later(64,()=>Math.abs(yaw(a.hdg,heading))<25);
        }
      }
      total.departures++;
    };
  }
  if(/line up and wait/i.test(text)){at("hold");check(!w.runway);}
  if(/cleared (?:to land|(?:for )?(?:the option|touch and go|stop and go|low approach))/i.test(text)){
    at("base","downwind","final");
    check(w.slot===a.id);
  }
  if(!a.golf&&/(?:^|, |turn )(?:left|right)(?: turn)? at (?:Foxtrot|Hotel|Echo|Bravo|Delta|Papa)\b/i.test(text)){
    at("rollout");check(p.u>f.exit.u+10&&Math.abs(p.v-f.center)<1);
    check(new RegExp("\\b"+w.field.ops.hand+"(?: turn)? at "+w.field.exit+"\\b","i").test(text));
    total.foxtrot++;
  }
  if(q.who&&!/stay clear/i.test(text)&&/(?:clear of (?:Runway )?|off Runway )(?:one|two|three|five|six)/i.test(text)){
    const exit=a.golf?f.golf:f.exit;
    at("clear");check(!p.ft&&w.runway!==a.id&&Math.hypot(p.u-exit.u,p.v-exit.v)<1);
    check(text.toLowerCase().includes(speakRunway(w.field.rw).toLowerCase()));
    if(w.field.metro)check(text.includes("at "+(a.golf?taxiName[w.field.ops.early]:w.field.exit)));
  }
  if(q.who&&/\b(?:at|from) the ramp/i.test(text))at("ramp");
  if(q.who&&/run-up complete|in the run-up area/i.test(text))at(a.gate?.liberty?"parallelBay":"runup");
  if(/(?:traffic on the runway|runway occupied)/i.test(text))check(w.runway&&w.runway!==a.id);
  if(/traffic turning off/i.test(text)){
    const b=w.planes.get(w.runway);
    check(b?.phase==="rollout"&&b.p.u<(b.golf?f.golf:f.exit).u+.1*f.nm);
  }
  if(text.includes("traffic on "+w.field.taxiway))check(other.some(b=>!b.p.ft&&Math.abs(b.p.v-f.lane)<6));
  if(text.includes("traffic at "+w.field.hold))check(inPhase("hold","ready","joining","entering","taxi"));
  if(/landing traffic/i.test(text))check(inPhase("arriving","entry","downwind","base","final","straightIn"));
  if(/traffic on short final/i.test(text))check(other.some(b=>b.phase==="final"&&f.finalMiles(b.p)>=0&&f.finalMiles(b.p)<.65));
  if(q.station==="ctaf"&&/number two|for the traffic ahead/i.test(text))
    check(other.some(b=>["base","final"].includes(b.phase)||b.phase==="downwind"&&b.p.u>p.u));
  if(/traffic on downwind/i.test(text))check(inPhase("downwind"));
  if(/traffic (?:on|for the traffic on) final/i.test(text))check(inPhase("final"));
  if(/^ground\.wait\d+[LR]$/.test(key)){
    check(w.stripTraffic&&key==="ground.wait"+w.stripTraffic.gate.rw);
  }else if(/departing traffic|traffic departing/i.test(text)){
    const parallel=w.stripTraffic;
    check(inPhase("hold","ready","lined","entering","rolling","climb","outbound")||
      parallel?.gate.parallel&&["atStrip","ontoStrip","onStrip","departStrip"].includes(parallel.phase));
  }
  if(q.key.includes("-tr-")){
    const lead=w.planes.get(q.key.slice(q.key.indexOf("tr-")));
    check(lead);
    if(/^tower\.(?:traffic|follow)-/.test(key))check(lead.phase==="final");
    if(/^tower\.(?:trafficBase|onBase|followingBase)-/.test(key))check(lead.phase==="base");
    if(/^ground\.yield-/.test(key))check(lead.phase==="rollout"&&w.runway===lead.id);
  }

  // Recover the clock position from the map in world coordinates.
  const update=key.match(/^departure\.update(\d+)-(\d)$/);
  if(update||/^departure\.traffic\d$/.test(key)){
    const b=w.radar.target;
    check(b&&w.planes.get(b.id)===b&&b.p.ft===4500);
    const origin=f.world(p),target=f.world(b.p);
    const dx=target.x-origin.x,dz=target.z-origin.z;
    const bearing=Math.atan2(dx,-dz)*180/Math.PI;
    const rel=yaw(a.hdg,bearing);
    const range=Math.hypot(dx,dz)/f.nm;
    if(update){
      const hour=+update[1],miles=+update[2];
      check(Math.abs(yaw(rel,hour*30))<=15.01);
      check(miles?Math.abs(range-miles)<=.5:range<1);
      check(text.includes(["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"][hour]+" o"));
      check(text.includes(["less than a mile","one mile","two miles"][miles]));
    }else{
      const delta={ten:-60,two:60,eleven:-30,one:30}[text.match(/traffic (\w+) o/i)?.[1]];
      check(Math.abs(range-3)<.01&&Math.abs(rel-delta)<1);
      check(Math.abs(yaw(a.hdg,b.hdg)+(delta<0?-90:90))<1);
      check(text.includes(delta<0?"left to right":"right to left"));
    }
    total.advisories++;
  }
  const turn=key.match(/^departure\.(left|right)(\d+)$/);
  if(turn)check(yaw(a.hdg,+turn[2])*(turn[1]==="left"?-1:1)>0);
  const level=key.match(/^departure\.(up|down)(\d+)$/);
  if(level)check((+level[2]-p.ft)*(level[1]==="up"?1:-1)>0);
}

function positions(w){
  // A pilot who has changed frequencies still occupies the sky.
  const all=[w.own,...w.planes.values(),...w.traffic.offFrequency.values()].filter(a=>a.phase!=="observer");
  const f=w.frame;
  for(const [i,a] of all.entries()){
    const {phase,p}=a;
    if(phase==="final"&&p.u<=f.end){
      if(w.field.tower)assert.ok(a===w.own?w.accepted:a.authorized,"Crossed threshold without clearance");
      assert.ok(!w.runway||w.runway===a.id);
    }
    if(phase==="request"||phase==="inbound")assert.ok(f.outside(p));
    if(a.gate&&["onStrip","ontoStrip"].includes(phase)){
      assert.equal(a,w.stripTraffic);
      assert.notEqual(w.surfaceRoute?.reserved,a.gate.rw);
    }
    if(w.northRamp&&a===w.own){
      const chart=f.toChart(p);
      for(const {id:base,opposite,axis,at,start,end} of strips){
        const along=chart[axis==="u"?"v":"u"];
        if(Math.abs(chart[axis]-at)>secondary.hold||along<start||along>end)continue;
        const id=[140,230].includes(w.field.ops.heading)?opposite:base;
        assert.equal(w.surfaceRoute?.reserved,id,"Entering "+id+" without permission");
        assert.equal(w.surfaceRoute.copied.at(-1)?.cross,id,"Entering "+id+" before readback");
        assert.notEqual(w.stripTraffic?.gate.rw,id,"Entering an occupied runway");
      }
    }
    if(phase==="transition")assert.ok(p.ft>=2500);
    if(phase==="entry")assert.equal(p.ft,1000);
    if(phase==="crossing")assert.equal(p.ft,1500);
    if(phase==="lined")assert.ok(!a.track&&Math.abs(p.v-f.center)<1&&Math.abs(yaw(f.hdg,a.hdg))<1);
    if(phase==="rolling")assert.ok(Math.abs(p.v-f.center)<1&&Math.abs(yaw(f.hdg,a.hdg))<1);
    if(w.field.tower&&phase==="arriving"&&a.joinedPattern!=null){
      if(!a.joinedPattern)assert.ok(f.outside(p)&&p.ft===2000,"Inbound before Tower response");
      else if(f.range(p)<1.5)assert.equal(p.ft,1000);
    }else if(w.field.tower&&["downwind","base","final","crosswind","arriving","joiningDownwind"].includes(phase))assert.ok(!f.outside(p),[a.id,phase,Math.round(a.p.u),Math.round(a.p.v),a.age,w.now].join(" / "));
    // Detect stacked tracks and overlapping ground traffic in the model.
    // These thresholds are regression tolerances, not separation minima.
    for(let j=i+1;j<all.length;j++){
      const b=all[j];
      if(Math.abs(p.ft-b.p.ft)>125)continue;
      const d=Math.hypot(p.u-b.p.u,p.v-b.p.v);
      if(d<(p.ft>100&&b.p.ft>100?.068*f.nm:15))
        assert.fail([w.now,a.id,phase,b.id,b.phase,d+" units apart"].join(" / "));
    }
    total.positions++;
  }
}
// Exercise branches a pilot can choose while other aircraft are moving.
// Continue through the return leg and taxi all the way to parking.
function freeFlight(s,seed){
  let changed=false,lap=false,departed=false,back=false;
  s.drive(w=>w.parkings>0,(w,h)=>{
    const {need}=w;
    if(need==="ramp"&&seed%4===1||need==="bayQuery"&&seed%3===0)return h.alternative;
    if(["bay","bayExit","via","limit","taxiLimit"].includes(need)&&seed%5===0&&!w.progressive)
      return w.cs.fullSpoken+", request progressive taxi";
    if(need==="departure"&&!departed){
      departed=true;
      if(seed%2===0||w.radar){
        const dir=directions[seed%directions.length];
        const request=h.alternative?.includes("closed traffic")?h.example:h.alternative||h.example;
        return request.replace(/northbound|straight out/g,dir==="straight"?"straight out":dir+"bound");
      }
    }
    if(["immediate","radarOffer","shortQuestion","orbitQuestion","fullQuestion"].includes(need)&&seed%2)return h.alternative;
    if(need==="vector"&&w.radar.started&&!changed&&seed%7===0){
      changed=true;
      return w.cs.fullSpoken+", request return to "+w.field.short+" for landing";
    }
    if(need==="report"&&!lap&&seed%3===1){lap=true;return h.example.replace("full stop","touch and go");}
    if(need==="clear"&&!back&&seed%5===2){back=true;return h.alternative;}
    if(w.question?.kind==="space"&&seed%2)return h.alternative;
  },2600);
  total.free++;
}
function fly(field,mission,seed,listen,rate,start){
  const s=pilot({field,mission,seed,start,direction:directions[seed%directions.length]},listen?1:0);
  const {air,w,flight}=s;
  if(rate)air.duration=q=>recordedSeconds(w,q,rate);
  const last=new Map(),traffic=w.traffic,spawn=traffic.spawn.bind(traffic),leave=traffic.leave.bind(traffic);
  traffic.leave=(a,...args)=>{
    if(w.planes.get(a.id)===a){
      assert.notEqual(a.phase,"ramp",a.id+" disappeared waiting for a taxi clearance");
      last.set(a.id,{p:a.p,time:w.now});
    }
    return leave(a,...args);
  };
  traffic.spawn=(actor,p,phase)=>{
    const prior=last.get(actor.id);
    assert.ok(!w.planes.has(actor.id)&&!traffic.offFrequency.has(actor.id),actor.id);
    if(prior){
      assert.ok(w.now>prior.time+55,actor.id);
      assert.equal(p.ft===0,prior.p.ft===0,actor.id+" returned at "+phase);
      if(phase==="transit")assert.equal(w.frame.relative(p).z<0,w.frame.relative(prior.p).z<0);
      total.returnVisits++;
    }
    const a=spawn(actor,p,phase);
    assert.ok(Number.isInteger(a.visit)&&a.visit>0);
    return a;
  };
  const begin=air.begin.bind(air),tick=flight.tick.bind(flight),transmit=air.transmit.bind(air);
  const pendingGo=new Set(),goAround=traffic.around.bind(traffic);
  traffic.around=a=>{
    if(w.field.tower){
      pendingGo.add(a.id);
      w.after(32,()=>assert.ok(!pendingGo.has(a.id),a.id+" missed go-around report"));
    }
    return goAround(a);
  };
  air.begin=q=>{
    begin(q);
    if(q.instruction?.endsWith(".toTower.around"))pendingGo.delete(q.who.id);
    auditCall(w,q);
  };
  air.transmit=text=>{
    const {own:{p,phase},need}=air.atKey;
    const f=w.frame,miles=(p.u-f.end)/f.nm;
    if(phase==="downwind"&&/midfield/i.test(text))assert.ok(Math.abs(p.u)<f.end*.44,text);
    if(need==="markAbeam")assert.ok(Math.abs(p.u-f.end)<f.end*.26,text);
    if(phase==="final"&&/\bfinal\b/i.test(text))
      assert.ok(Math.abs(p.v-f.center)<1&&Math.abs(yaw(f.hdg,air.atKey.own.hdg))<8,text);
    if(need==="threeFinal")assert.ok(Math.abs(miles-3)<.59,text);
    if(need==="oneFinal")assert.ok(Math.abs(miles-1)<.59,text);
    if(need==="clearDelta")assert.ok(f.outside(p),text);
    if(need==="crossReport"&&/overhead/i.test(text))assert.ok(f.range(p)<.5,text);
    if(need==="overhead")assert.ok(f.range(p)<.3&&p.ft===1500,text);
    if(need==="on45")assert.ok(phase==="entry"&&p.ft===1000,text);
    if(need==="clear")assert.ok(phase==="clear"&&p.ft===0,text);
    total.student++;
    return transmit(text);
  };
  let next=0;
  flight.tick=t=>{
    tick(t);
    if(w.now>=next){positions(w);next=w.now+.5;}
  };
  try{
    if(listen){s.advance(Number(process.env.REALISM_SECONDS||780));total.listens++;}
    else if(exitPause&&w.field.metro&&start==="arrival"){
      // Wait clear of the assigned runway. If Golf is used, ask for a taxi-back
      // either just before or just after Ground starts the visitor.
      // Tower may retain this aircraft for the Bravo crossing. In
      // that case the first Ground call is at the far junction.
      s.drive(w=>w.need==="clear"||w.need==="exitGround");
      const crossed=w.need==="exitGround",stop={...w.own.p};
      assert.equal(w.station,"ground");
      if(crossed)assert.equal(w.crossedAfterLanding,w.field.parallel.rw);
      const until=w.now+exitPause;
      const wantBack=seed%3!==0;
      while(w.now<until){
        s.advance(.5);
        if(wantBack&&[...w.planes.values()].some(a=>a.golf&&
          (seed%3===1?a.phase==="rollout":a.golfToRamp)))break;
      }
      assert.equal(w.own.phase,crossed?"junction":"clear");
      assert.deepEqual(w.own.p,stop);
      if(wantBack){
        s.until(()=>!air.busy&&!w.pending);
        s.send(flight.help().alternative);
        if(seed%3===1){
          // Delay *after* receiving the first taxi segment, including
          // cases with a visitor waiting to use the same pavement.
          s.drive(w=>w.need==="taxiRead");
          s.advance(exitPause*.65);
        }
        s.drive(w=>w.own.phase==="hold");
      }else s.drive(w=>w.parkings>0);
      total.free++;
    }else if(start)freeFlight(s,seed);
    else{
      if(repeat&&w.field.tower){
        const asked=new Set();
        s.drive(w=>w.done&&!w.done.incomplete,(w,h)=>{
          const q=air.lastOwn;
          if(q&&q.station===w.station&&w.need!=="listen"&&!asked.has(q.instruction)){
            asked.add(q.instruction);
            return w.cs.fullSpoken+(seed%3?", say again":", say again slowly");
          }
          return h.example;
        },2650);
      }else s.complete();
      assert.equal(flight.goalResult,"met",flight.outcome);
      if(!w.field.tower)for(const note of w.notes)assert.doesNotMatch(note.text,/landing clearance/i);
      total.flights++;
    }
  }catch(e){
    const context=[field,mission,start,seed,listen?"monitor":"fly",rate,w.now,w.need,locationOf(w)].join(" ");
    throw Error(context,{cause:e});
  }
}

const seeds=Array.from({length:Number(process.env.REALISM_SEEDS||6)},(_,i)=>i+Number(process.env.REALISM_START||0));
for(const f of frequencyFields.filter(f=>!process.env.REALISM_FIELD||f.id===process.env.REALISM_FIELD))for(const seed of seeds){
  // Vary workload and queue delays without slowing down the real tests.
  const rate=[1,.8,1.1,0,.9][seed%5];
  if(exitPause&&f.metro){fly(f.id,"free",seed,false,rate,"arrival");continue;}
  for(const m of available(f.id))if(!m.free)fly(f.id,m.id,seed,false,rate);
  for(const start of ["ramp","hold","arrival","inbound"])fly(f.id,"free",seed,false,rate,start);
  for(const m of f.tower?["touch","vectors","arrival","depart-ramp"]:["touch","inbound","arrival"])
    fly(f.id,m,seed,true,rate);
}
if(!process.env.REALISM_FIELD)assert.deepEqual([...channels].sort(),["ctaf","departure","ground","tower"]);
if(!process.env.REALISM_FIELD)for(const [key,value] of Object.entries(total))if(key!=="advisories"||seeds.length>5)assert.ok(value>0,key);
console.log({...total,distinctRecordings:keys.size});
