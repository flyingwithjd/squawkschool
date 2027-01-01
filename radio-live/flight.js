import {readbackHelp} from "./readback-turn.js?v=557c2abf23";
import {PassengerTraffic,tripPosition} from "./airline-ops.js?v=557c2abf23";
import {standPosition} from "./visitor-ground.js?v=557c2abf23";
import {lastInstruction} from "./guidance.js?v=557c2abf23";
import {startMetroTraffic,metroTrafficPosition} from "./metro-traffic.js?v=557c2abf23";
import {draw} from "./channel.js?v=557c2abf23";
import {exitCrossingHelp,exitCrossingPosition,startExitCrossing} from "./exit-crossing.js?v=557c2abf23";
import {metroHelp,metroPosition} from "./metro.js?v=557c2abf23";
// A flight is a brief plus a record of what actually flew. The brief never
// sets a clearance, a route, the expected words or the student's intentions.
import {ComRadio,mhz} from "./com.js?v=557c2abf23";
import {listenToWeather} from "./weather.js?v=557c2abf23";
import {FlyingWorld} from "./operations.js?v=557c2abf23";
import {distanceNM,sector,canSteer,steer,compassName} from "./routes.js?v=557c2abf23";
import {liveCue} from "./cues.js?v=557c2abf23";
import {crossingClear} from "./world.js?v=557c2abf23";
import {taxiName} from "./runways.js?v=557c2abf23";
import {localRunway} from "../radio/data/frequency-calls.js?v=557c2abf23";
import {intention} from "../radio/js/frequency-pilot.js?v=557c2abf23";
import {downwindPoint} from "../radio/js/frequency-position.js?v=557c2abf23";
import {objective,phaseLabels} from "../radio/js/frequency-guide.js?v=557c2abf23";
import {inboundStart,flightPosition} from "../radio/js/frequency-arrivals.js?v=557c2abf23";
import {point} from "../radio/js/frequency-motion.js?v=557c2abf23";

import {configuration,available,missionTitle,directionName} from "./plans.js?v=557c2abf23";
export * from "./plans.js?v=557c2abf23";
export {phaseLabels};
export function locationOf(w,a=w.own){
  const p=a.phase,f=w.field;
  if(a===w.own&&a.phase==="incursion"&&w.done?.safety?.trafficId)return "Touchdown • RWY "+f.rw;
  if(a===w.own&&w.incursion){
    const event=w.incursion;
    const label=event.stopped!=null&&!a.p.ft?"Stopped":event.position||"Crossing hold line";
    return label+" • RWY "+event.runway;
  }
  if(a===w.own&&w.pilot?.ground.position)return w.pilot.ground.position;
  if(a.trip&&a.phase!=="leaving")return tripPosition(a);
  if(a.gate&&a.phase!=="leaving")return metroTrafficPosition(a);
  if(a.fromMetro){
    const position=standPosition(a);
    if(position)return position;
  }
  if(a===w.own&&w.exitCrossing&&p!=="observer"){
    const here=exitCrossingPosition(w);
    if(here)return here;
  }
  if(a===w.own&&w.northRamp&&p!=="observer")return metroPosition(w);
  if(a===w.own&&p==="approaching"&&!f.tower&&(!w.entry?.direct||w.free))
    return w.frame.range(a.p).toFixed(1)+" NM "+sector(w,a);
  if(a===w.own&&w.upwind&&p==="climb")return "Extending upwind";
  if(f.delta&&(p==="overhead"||p==="outbound"&&a===w.own&&(w.transition||w.leavingAsked||w.need==="released"))&&w.frame.outside(a.p))
    return distanceNM(a).toFixed(1)+" NM "+sector(w,a)+" · Clear of Class D";
  const here=a===w.own&&w.entry?.direct&&["entry","approaching"].includes(p)?(p==="entry"?"Direct midfield":"Outside pattern"):{
    orbit:"360 for spacing",runup:"Run-up area",initialClimb:"Runway heading",radarTransit:"Radar traffic",radarCrossing:"Crossing traffic",
    leaving:"Leaving · "+distanceNM(a).toFixed(1)+" NM "+sector(w,a),
    arriving:distanceNM(a).toFixed(1)+" NM "+sector(w,a)+" · Inbound",
    request:(a.southbound?"North of ":"South of ")+f.short,transit:distanceNM(a).toFixed(1)+" NM "+sector(w,a),
    overhead:distanceNM(a)<.48?"Over midfield":distanceNM(a).toFixed(1)+" NM "+sector(w,a),
    transition:distanceNM(a)<.5?"Over "+f.short:distanceNM(a).toFixed(1)+" NM "+sector(w,a),
    returning:distanceNM(a).toFixed(1)+" NM "+sector(w,a),reposition:"Inbound • "+f.short,vectors:distanceNM(a).toFixed(1)+" NM "+sector(w,a),
    foxtrot:"Short of "+f.exit,mike:"Short of "+f.hold,
    hold:"Holding short at "+f.hold,ready:"Holding short at "+f.hold,clear:"Clear at "+(a.golf?taxiName[f.ops.early]:f.exit),
    entering:(a===w.own&&!w.takingOff?"Lining up":"Entering")+" • RWY "+f.rw,lined:"Lined up • RWY "+f.rw,downwind:f.side+" downwind",crosswind:f.side+" crosswind",
    base:f.side+" base",outbound:a===w.own?"Departing "+directionName(w.depart):"Departing",
    taxi:Math.abs(a.p.u-w.frame.hold.u)<7?"Taxiing on "+f.hold:Math.abs(a.p.v-w.frame.lane)<7?"Taxiing on "+f.taxiway:"Taxiing",
    final:"Final • RWY "+f.rw,observer:"Monitoring",crossing:"Over midfield"
  }[p]||phaseLabels[p]||"In flight";
  if(a===w.own&&w.transition&&p==="outbound")return distanceNM(a)<.5?"Over "+f.short:distanceNM(a).toFixed(1)+" NM "+sector(w,a);
  if(p==="downwind"){
    const fix=downwindPoint(w.frame,a.p);
    if(fix==="midfield")return "Midfield "+f.side+" downwind";
    if(a.p.u>w.frame.turnAt+25)return "Extended "+f.side+" downwind";
    if(!f.tower&&fix&&a===w.own)
      return (f.side==="left"?"Left":"Right")+" downwind · "+fix+" the numbers";
    if(fix==="abeam")return "Abeam RWY "+f.rw;
  }
  if(p==="final"&&!(a===w.own&&w.straightFinal)){
    const nm=w.frame.finalMiles(a.p);
    if(nm<.6)return nm<0?"Over RWY "+f.rw:"Short final • RWY "+f.rw;
    return nm.toFixed(1)+" NM final • RWY "+f.rw;
  }
  const s=a===w.own?flightPosition(w,here):here;
  return s[0].toUpperCase()+s.slice(1);
}

const completion={rolling:"tng",braking:"stopgo",low:"low",rollout:"full",around:"go"};
const airborne=new Set(["crosswind","arriving","joiningDownwind","base","downwind","final","around","entry"]);
const surface=new Set(["taxi","hold","ready","joining","ramp","runup","parking","clear"]);
// A stopped taxi segment is still part of the student's taxi. Don't
// launch a return visitor from the FBO into the same single-space
// run-up queue each time the pilot pauses for the next instruction.
const groundStop=new Set(["runup","ramp","hold","foxtrot","mike","clear","taxi","junction","parking"]);
const isDownwindEntry=a=>["arriving","entry","joiningDownwind","crosswind","around"].includes(a.phase);
const nearJoin=a=>isDownwindEntry(a)||a.phase==="downwind"&&a.age<20||a.phase==="climb"&&a.closed;

// An observer joining at midfield needs a gap in this part of the
// circuit. Keep the more conservative visitor scheduler above unchanged.
function blocksDownwindStart(w,a){
  if(!nearJoin(a))return false;
  if(!w.field.tower)return true;
  const f=w.frame;
  // An inbound pilot circling outside the Delta is still waiting for
  // entry. Once cleared, use the time to midfield, not the orbit timer.
  if(a.phase==="arriving"&&a.p.ft>=1500&&f.outside(a.p)&&
      (a.joinedPattern===false||a.joinedPattern===true&&a.remaining>=45))return false;
  // On this clock a closed-traffic departure still has a full crosswind
  // and pattern join (at least 17 + 27 seconds) after the initial climb.
  if(a.phase==="climb"&&a.p.ft<300&&a.remaining>=6&&Math.abs(a.p.v-f.center)<1)return false;
  // Extending the downwind resets the segment age, not the time since
  // that airplane passed midfield. Keep the original 20-second buffer.
  if(a.phase==="downwind"&&a.p.u>=f.turnAt&&w.now-a.arrivalOrder>=20)return false;
  return true;
}

// Schedule more genuine visits as the initial rush thins. An airplane
// keeps its voice, track, parking slot and runway checks. A background
// call can only be sent by a pilot actually doing that on this field.
function replenish(w){
  const quiet=w.density==="quiet";
  let lastCross=0,lastDeparture=0,lastArrival=0;
  const update=()=>{
    const planes=[...w.planes.values()],now=w.now;
    if(planes.some(a=>["overhead","request","transit"].includes(a.phase)))lastCross=now;
    if(planes.some(a=>surface.has(a.phase)))lastDeparture=now;
    if(planes.some(a=>a.phase==="arriving"))lastArrival=now;
    // Keep a deliberate previous-departure gap for a possible line-up.
    if(now>16 && !w.traffic.sparse() && !(w.departingLead && (!w.departureUntil||now<w.departureUntil))){
      const free=w.fleet.filter(a=>w.traffic.canVisit(a));
      const dep=w.fleet.find(a=>w.traffic.visits.has(a.id)&&w.traffic.canVisit(a,true));
      if(dep && !groundStop.has(w.own.phase) && now-lastDeparture>(quiet?106:22) && !planes.some(a=>a.phase==="rollout"||a.phase==="final"&&a.remaining<25)){
        w.traffic.fromRamp(dep);lastDeparture=now;
      }else if(dep&&now-lastDeparture>(quiet?155:90)&&w.traffic.taxiWhileParked(planes)){
        lastDeparture=now;
      }else if(free.length && now-lastCross>(quiet?182:72) && now>90 && planes.length<4){
        w.traffic.crossField(free[0]);lastCross=now;
      }else if(free.length && !w.passengers?.queued && now-lastArrival>(quiet?132:48) && planes.filter(a=>airborne.has(a.phase)).length<2 &&
              !planes.some(nearJoin) && !nearJoin(w.own) && !["approaching","teardrop","outside"].includes(w.own.phase) &&
              !(w.own.phase==="climb"&&w.depart==="closed")&&!w.traffic.holdForTransit(free.at(-1))){
        w.traffic.arrive(free.at(-1));lastArrival=now;
      }
    }
    w.after(5,update);
  };
  w.after(4,update);
}

import {returnHelp} from "./return-taxi.js?v=557c2abf23";
export class Flight {
  constructor(options={},monitor=false){
    this.config=configuration(options);
    const c=this.config;
    this.mission=available(c.field).find(m=>m.id===c.mission);
    this.monitoring=monitor;
    const w=this.world=new FlyingWorld(c);
    if(c.mission==="exit-crossing"){
      w.station="tower";
      if(!monitor)startExitCrossing(w);
    }
    this.title=missionTitle(this.mission,c.direction,w.field);
    this.com=w.com=new ComRadio(w,field=>new Flight({field,mission:"touch",tail:c.tail,type:c.type,cast:c.cast,
      seed:(c.seed^Math.imul(field.charCodeAt(3),27983))>>>0},true));
    this.maneuvers=[];
    this.began=0;
    this.previous=w.own.phase;
    this.wasOption=false;
    this.visits=[];
    if(monitor){
      // Listen from the field, without keeping a student aloft or
      // occupying the only departure point.
      w.own.place("observer");
      w.own.p=point(w.frame.ramp.u-32,w.frame.ramp.v);
      w.laps=0;
      w.expect("listen");
      this.previous="observer";
    }
    if(w.free&&c.controls&&w.field.tower)w.passengers=new PassengerTraffic(w);
    if(w.field.metro)startMetroTraffic(w,draw);
    if(!w.direct)replenish(w);
    else if(monitor){
      // A sparse overflight stream leaves genuine gaps in the pattern.
      // Do not keep filling every possible alternate-entry window.
      for(const [index,a] of w.fleet.slice(-2).entries())w.after(1+index*109,()=>{
        if(this.monitoring)w.traffic.crossField(a);
      });
      w.after(38,()=>{if(this.monitoring)w.traffic.arrive(w.fleet[3]);});
    }
  }
  get traffic(){
    const w=this.world;
    return w.traffic.offFrequency.size?new Map([...w.traffic.offFrequency,...w.planes]):w.planes;
  }
  get canJoin(){
    const w=this.world,planes=[...w.planes.values()];
    if(!this.monitoring)return true;
    if(w.direct)return crossingClear(w);
    if(["hold","clear"].includes(w.start)&&planes.some(a=>a.fromMetro&&["ramp","taxi","joining"].includes(a.phase)))return false;
    if(w.start==="clear")return !planes.some(a=>["rollout","clear","parking"].includes(a.phase)||
      a.phase==="final"&&a.remaining<21);
    if(w.start==="hold")return !w.passengers?.departureAhead()&&!planes.some(a=>["hold","ready","joining","entering"].includes(a.phase)||a.phase==="rolling"&&a.age<5);
    if(w.start==="ramp")return w.northRamp||!planes.some(a=>a.phase==="ramp"||a.phase==="parking"||a.phase==="taxi"&&a.age<10);
    if(w.start==="arrival")return !planes.some(a=>blocksDownwindStart(w,a));
    return true;
  }
  join(){
    const w=this.world;
    if(!this.monitoring||!this.canJoin||w.done)return false;
    if(w.receivingWeather)this.weather();
    const target=w.field.tower?["ramp","clear"].includes(w.start)&&this.mission.id!=="exit-crossing"?"ground":"tower":"ctaf";
    // A listener may have tuned another frequency before taking over.
    // Start the exercise with the right local station on the active COM.
    if(w.tuned!==target&&!this.changeStation(target))return false;
    if(w.field.metro)startMetroTraffic(w,draw,true);
    w.own.trail=[];
    if(w.direct)w.startMidfield();
    else if(w.start==="inbound")inboundStart(w);
    else if(w.start==="clear"){
      w.own.p={...w.frame.exit};
      w.own.hdg=w.frame.exit.hdg;
      w.own.place("clear");
      if(this.mission.id==="exit-crossing")startExitCrossing(w);
      else w.expect("clear");
    }else if(w.start==="arrival"){
      w.own.p=point(-65,w.frame.down,1000);
      w.beginDownwind();
    }else{
      const start=w.northRamp?w.frame.north:w.frame[w.start];
      w.own.p={...start};
      w.own.hdg=start.hdg;
      w.own.place(w.start);
      w.expect(w.start==="hold"?"departure":"ramp");
    }
    this.monitoring=false;
    this.began=w.now;
    this.previous=w.own.phase;
    this.visits=[];
    return true;
  }
  get weatherAvailable(){return !this.world.done;}
  weather(){
    const w=this.world;
    return this.changeStation(w.receivingWeather?this.returnStation:w.observation.station);
  }
  get canSteer(){return !this.monitoring&&!this.world.incursion&&canSteer(this.world);}
  steer(command){
    const w=this.world;
    return this.canSteer&&!w.air.keyed&&steer(w,command);
  }
  changeStation(next){
    const w=this.world,previous=w.tuned;
    if(!this.com.tune(next))return false;
    if(w.receivingWeather){
      this.returnStation=previous;
      listenToWeather(w);
    }else if(previous===w.observation.station){
      // A retune is a decision to leave the broadcast, not evidence
      // that the student copied the report. Never require a full play.
      w.observation.leftEarly=!w.observation.received;
    }
    return true;
  }
  tick(seconds){
    const w=this.world;
    // Observe the aircraft, not the words in the last transmission.
    while(seconds>1e-6 && !w.done){
      const t=Math.min(.25,seconds);seconds-=t;
      w.tick(t);
      this.com.advance(t);
      if(this.monitoring)continue;
      const p=w.own.phase;
      if(this.previous!==p){
        const action=completion[p];
        // A position report followed by a runway exit can span the
        // entire compressed final. Fly this leg nearer to real time
        // and keep all runway occupancy and go-around checks active.
        if(!w.field.tower&&p==="final"){
          w.finalCount=(w.finalCount||0)+1;
          w.lateDepartureOffered=false;
          const go=this.goAroundDue;
          w.easeFinal(go?50:37);
          if(go)w.air.awaitGoGap=true;
        }
        if(p==="around"){
          this.goFromFinal=this.previous==="final";
          w.lastGoAround=w.finalCount||0;
        }
        if(action&&(p==="around"||this.previous==="final")){
          this.maneuvers.push({plan:action,at:w.now,option:this.wasOption,voluntary:action==="go"&&!!w.goReported});
        }
        if(p==="downwind")this.wasOption=false;
        if(w.free&&!w.hadTowerGo&&!w.hadRunwayConflict&&this.previous!=="around"){
          if(w.field.tower&&(p==="approaching"||p==="climb"))w.traffic.straightArrival();
          if(!w.field.tower&&p==="downwind")w.traffic.patternDeparture();
        }
        this.previous=p;
      }
      // End the protected gap after one opening, a report or a new plan.
      if(w.air.awaitGoGap&&(p!=="final"||w.need!=="final"||w.quiet>=11))w.air.awaitGoGap=false;
      if(w.accepted&&w.plan==="option")this.wasOption=true;
    }
  }
  send(text,options={}){
    const w=this.world;
    // A transmission started on final can end after touchdown. Release
    // the carrier even when it is too late to change the maneuver.
    if(w.radioLocked&&w.air.keyed)w.air.unkey();
    if(this.monitoring||w.radioLocked||w.receivingWeather||w.done||w.air.active||!String(text).trim())return {busy:true};
    if(!this.com.onChannel)return this.com.transmit(String(text).trim(),options?.voice);
    const phase=w.air.atKey?.own.phase??w.own.phase;
    // A retry can change the instruction or shorten the address. Save
    // only the example that actually applied when the call was made.
    // The temporary radio log already owns the student's transcript.
    const example=!w.pending&&w.need!=="listen"&&w.need!=="tune"&&
      (!w.air.atKey||w.need===w.air.atKey.need)&&this.help().example;
    const instruction=example&&w.air.lastOwn&&lastInstruction(w)?.serial;
    const answer=w.send(text,options);
    if(answer.issue&&!answer.changed&&example&&w.incursion?.kind!=="ctaf"){
      const q=w.air.received.at(-1);
      if(q?.key==="pilot"&&q.hint)q.revisit={example,instruction,voice:!!options.voice};
    }
    if(!answer.busy){
      this.visits.push({phase,act:answer.act,plan:answer.plan,depart:answer.depart,at:w.now,issue:!!answer.issue});
      // The runway can become unavailable while another aircraft is
      // transmitting. Count the pilot's actual report of that go-around
      // even if the airplane started climbing before the mic was free.
      if(answer.act==="go"&&(phase==="final"||phase==="around"&&this.goFromFinal))this.pilotFinalGo=true;
    }
    return answer;
  }
  get situation(){
    const w=this.world,a=w.own,field=w.field;
    if(w.runwayConflict)return w.runwayConflict.call+(w.planes.get(w.runway)?.phase==="entering"?" entering":" rolling on")+" Runway "+w.field.rw;
    if(w.canRecoverLanding)return (w.incursion.instruction?"Tower says go around":"No landing clearance")+" · "+w.incursion.runway;
    if(w.incursion)return w.incursion.title+" · "+w.incursion.runway;
    if(w.receivingWeather)return "Copy the "+(field.tower?"ATIS":"AWOS")+".";
    if(w.transition)return w.transition.direction?"Transition "+directionName(w.transition.direction):"Overflight request";
    if(w.returning){
      if(w.navigation?.mode==="manual"){
        const heading=w.navigation.heading;
        return (Math.abs((heading-a.hdg+540)%360-180)<1?"Flying heading ":"Turning to ")+compassName(heading)+"°";
      }
      if(w.navigation?.mode==="boundary")return "Circling outside "+field.short;
      if(w.navigation?.mode==="outbound")return "Outbound to the practice area";
      if(w.navigation?.mode==="exit")return "Extending before the return turn";
      return "Returning to "+field.short;
    }
    if(w.station==="departure")return w.need==="tune"?"Returning to "+field.short:"Radar advisories";
    if(a.phase==="ramp"&&w.station==="ground"&&!w.pilot?.ground.permit&&
       ["limit","first","second","via","taxiLimit","taxiRead","bay"].includes(w.need))
      return "Taxi instructions";
    if(w.northRamp){
      if(a.phase==="ramp"&&!w.surfaceRoute?.issued)return "At the north ramp";
      const target=w.surfaceRoute?.kind==="home"?"North ramp":"Runway "+(w.surfaceRoute?.assignedRunway||field.rw);
      return w.progressive?"Progressive taxi · "+target:w.taxiPlan?.home?"Taxi to the north ramp":"Taxi to "+target;
    }
    if(!field.metro&&w.taxiOnly&&a.phase!=="runup")return "Taxi to Runway "+field.rw;
    if(!field.metro&&w.start==="clear"&&!w.legs&&!w.taxiPlan?.back)return field.tower?"Taxi to the FBO ramp":"Taxi to the ramp";
    if(w.pilot?.ground.alert)return w.pilot.ground.motion?"Stop immediately":"Report your position";
    if(w.pilot?.ground.permit)return w.pilot.ground.permit.phase==="parking"?"Taxi to parking":"Taxi to your next stop";
    if(a.phase==="ramp")return w.parkings?"Back at the ramp":w.pilot?(field.tower?"Request taxi from Ground":"Announce your taxi"):"Choose your route on the radio.";
    if(a.phase==="runup")return "Run-up area";
    if(w.radar?.set)return "Departure with flight following";
    if(["taxi","foxtrot","mike","hold","entering","lined","ready","rolling"].includes(a.phase))
      return (w.taxiPlan?.needsBay&&a.phase==="taxi"&&a.p.u<w.frame.bayPath[24].u?"Taxi to the run-up area":"Runway "+field.rw+" departure");
    if(["clear","parking","rollout"].includes(a.phase))return w.requestedBack||w.taxiPlan?.back?"Taxi back for departure":"After landing";
    if(a.phase==="around")return "Going around";
    if(a.phase==="inbound"||a.phase==="reposition")return "Inbound to "+field.short;
    if(w.depart&&w.depart!=="closed"&&["climb","outbound"].includes(a.phase))return "Departing "+directionName(w.depart);
    if(w.plan&&["downwind","final","base","orbit"].includes(a.phase)){
      const action=intention(w.finishPlan||w.plan);
      return action[0].toUpperCase()+action.slice(1)+" · Runway "+field.rw;
    }
    return (field.side==="left"?"Left":"Right")+" traffic · Runway "+field.rw;
  }
  get intended(){
    const m=this.mission;
    // An approach can be discontinued before Tower ever grants the
    // option. A request by itself does not complete that objective.
    if(m.plan==="option")return this.maneuvers.some(a=>a.option)?"full":"option";
    if(!m.count)return "full";
    return this.maneuvers.filter(a=>a.plan===m.plan).length<m.count?m.plan:"full";
  }
  get goalResult(){
    const w=this.world,m=this.mission;
    if(!w.done||w.done.incomplete)return "incomplete";
    if(m.free)return "free";
    if(w.taxiOnly){
      const complete=!w.field.metro||w.surfaceRoute&&w.surfaceRoute.at===w.surfaceRoute.legs.length;
      return complete&&w.own.phase==="hold"?"met":"incomplete";
    }
    const parked=w.own.phase==="parked";
    if(m.id==="exit-crossing")return parked&&w.surfaceRoute?.kind==="home"&&w.crossedAfterLanding===w.field.parallel?.rw?"met":"changed";
    if(m.id==="taxi-in")return parked&&(w.field.metro?w.surfaceRoute?.kind==="home":!w.legs)?"met":"changed";
    if(m.through)return w.crossings?"met":"changed";
    if(m.radar&&!w.notes.some(n=>n.title==="Radar service ended"))return "changed";
    if(m.id==="delay"&&!w.departureQuery)return "changed";
    if(m.away)return !parked&&w.depart===this.config.direction?"met":"changed";
    if(m.around)return parked&&this.pilotFinalGo?"met":"changed";
    if(m.plan==="option")return this.maneuvers.some(a=>a.option)?"met":"changed";
    const flying=this.maneuvers.filter(a=>a.plan!=="full"&&a.plan!=="go");
    return parked&&flying.length===(m.count||0)&&flying.every(a=>a.plan===m.plan)?"met":"changed";
  }
  get outcome(){
    const w=this.world;
    const counts=id=>this.maneuvers.filter(a=>a.plan===id).length;
    const legs=[];
    if(w.taxiOnly&&w.own.phase==="hold"){
      const crossed=w.surfaceRoute?.crossed||[];
      return (crossed.length?"Crossed "+crossed.join(", ")+" · ":"")+"Holding short of "+w.field.rw+" at "+w.field.hold;
    }
    if(w.crossedAfterLanding&&w.own.phase==="parked")
      return "Crossed "+w.crossedAfterLanding+" on Bravo · North ramp";
    if(w.start==="clear"&&!w.legs&&!w.field.metro&&w.own.phase==="parked")
      return w.field.tower?"Parked at the FBO ramp":"Parked at the ramp";
    for(const [id,name] of [["tng","touch-and-go"],["stopgo","stop-and-go"],["go","go-around"],["low","low approach"]]){
      const n=counts(id);
      if(n)legs.push(n+" "+name+(n===1?"":id==="low"?"es":"s"));
    }
    if(w.crossings)legs.push(w.crossings+" airspace transition"+(w.crossings===1?"":"s"));
    if(w.free&&counts("full"))legs.push(counts("full")+" full stop"+(counts("full")===1?"":"s"));
    if(w.own.phase==="parked"||w.parkings&&w.own.phase==="ramp")legs.push("Full stop • "+(w.surfaceRoute?.kind==="home"||w.northRamp?"North":"FBO")+" ramp");
    else if(w.outbound)legs.push("Departed "+directionName(w.depart));
    return legs.join(" · ")||w.done?.title||"In progress";
  }
  get goAroundDue(){
    return this.mission.around&&!this.pilotFinalGo&&this.world.own.phase==="final"&&this.world.need!=="go";
  }
  // Help and the inline example share the current situation. The
  // example is never supplied to the receiver or speech recognizer.
  help(){
    const w=this.world,f=w.field,n=w.need,m=this.mission;
    if(w.runwayConflict)return {title:"Runway occupied",
      detail:w.runwayConflict.call+" is using Runway "+f.rw+". In the trainer, transmit “going around” to start the climb. Include your call sign when able.",
      example:f.short+" traffic, "+w.cs.fullSpoken+", going around "+localRunway(f)+", "+f.short+"."};
    if(w.canRecoverLanding&&w.incursion.instruction)return {title:"Tower says go around",
      detail:"Traffic is still on Runway "+f.rw+". Transmit “going around” and follow Tower’s "+f.side+" traffic instruction.",
      example:"Going around, "+f.side+" closed traffic, "+(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+"."};
    if(w.canRecoverLanding)return {title:"Go around",detail:"You have no landing clearance. Transmit “going around” with your call sign to start the climb.",example:"Going around, "+(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+"."};
    if(w.incursion)return {title:w.incursion.title,detail:w.incursion.advice};
    const target=this.com.find(this.com.expected);
    if(w.receivingWeather)return {title:"Copy the weather",detail:"Check the wind and altimeter"+(w.field.tower?" and note the information letter":"")+". Tune "+target.label+" "+mhz(target.kHz)+" before you transmit."};
    if(this.canSteer)return w.pilot?.sky.help()||liveCue(this);
    if(!this.com.onChannel)return {title:"Check your frequency",detail:"COM 1 is on "+this.com.active.label+". Tune "+target.label+" "+mhz(target.kHz)+" for your flight. You can tap the active frequency or swap with standby."};
    if(w.air.missed&&w.air.missed===w.air.lastOwn&&n!=="tune")return {title:"You missed part of a call",detail:"Ask for the instruction again before acting on it.",example:`${target.label}, ${w.cs.fullSpoken}, say again.`};
    const correction=readbackHelp(w);
    if(correction)return correction;
    if(w.pilot?.ground.available){const h=w.pilot.ground.help();if(h)return h;}
    if(w.returnTaxi){const h=returnHelp(w);if(h)return h;}
    if(n==="direct")return w.directCue();
    if(n==="hold"&&w.cancelledFor&&w.air.lastOwn?.instruction==="tower.cancelHold"){
      const h=objective(w);
      return {...h,title:"Takeoff clearance cancelled",detail:"Stay behind the hold line. Read back the runway hold and wait for a new takeoff clearance."};
    }
    if(w.encounter?.kind==="block"&&w.own.phase==="foxtrot"&&n==="listen"&&w.taxiWait)
      return {title:"Hold short of "+f.exit,detail:"Traffic needs the intersection. Stay stopped until Ground gives you further taxi instructions."};
    const rw=localRunway(f);
    if(this.goAroundDue&&!w.pending)return {title:"Go around on final",
      detail:"Fly the airplane first. Let "+(f.tower?"Tower":"traffic")+" know you’re going around.",
      example:f.tower?(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+", going around.":
        f.short+" traffic, "+w.cs.fullSpoken+", going around "+rw+", staying in the pattern, "+f.short+"."};
    // "Lost sight" on downwind lets Tower extend that leg. Once the
    // airplane has turned base, that instruction no longer applies.
    if(n==="listen"&&!w.pending&&w.following&&["base","final"].includes(w.own.phase))
      return {title:"Listen for landing clearance",detail:"Watch the traffic ahead. If you can’t maintain safe spacing, go around."};
    const extra=w.pilot?.sky.help()||exitCrossingHelp(w)||metroHelp(w)||liveCue(this);
    if(extra)return extra;
    const h={...objective(w)};
    if(w.free&&!f.tower)w.entryOptions(h);
    if(!f.tower&&n==="departure"&&h.alternative)
      h.alternative=h.alternative.replace("say your position","say position");
    if(w.gettingWeather&&this.weatherAvailable&&!w.pending){
      if(w.observation.received){
        h.title="Confirm the ATIS letter";
        h.detail="Tell "+w.label+" you have information "+w.weather.atisWord+".";
      }else if(w.observation.leftEarly){
        h.title="Check back with "+w.label;
        h.detail="If you have the current report, give the ATIS letter. You can tune back to ATIS if you missed anything.";
      }else return {title:"Check the ATIS",detail:"Select ATIS on the airport panel, listen for the information letter, then return to "+w.label+" and check in."};
    }
    const swap=()=>{[h.example,h.alternative]=[h.alternative,h.example];};
    if(n==="inbound"&&f.tower&&w.free)h.detail+=" For a through flight, request a transition and give your direction instead.";
    if(n==="clear"&&!f.metro&&w.start==="clear"&&!w.legs){
      if(f.tower){
        h.alternative=`${f.short} Ground, ${w.cs.fullSpoken}, clear of ${rw} at ${f.exit}, request progressive taxi to the FBO ramp.`;
      }else{
        h.detail="You’re past the hold line. Tell traffic where you exited and how you’ll taxi to the ramp.";
        h.example=`${f.short} traffic, ${w.cs.fullSpoken}, clear of ${rw} on ${f.exit}, taxiing to the ramp via Alpha, ${f.short}.`;
      }
      return h;
    }
    if(n==="clear"){
      h.alternative=f.tower?`${f.short} Ground, ${w.cs.fullSpoken}, clear of ${rw} at ${f.exit}, request taxi back for departure.`:
        `${f.short} traffic, ${w.cs.fullSpoken}, clear of ${rw} at ${f.exit}, taxiing back via Alpha for departure, ${f.short}.`;
      if(w.requestedBack){
        swap();
        h.title="Call Ground for taxi back";
        h.detail="Tell Ground which runway you cleared and where you exited. Request taxi back for another departure.";
      }
      if(f.metro)h.detail+=" Use the notepad or request progressive taxi.";
      if(!w.requestedBack)h.detail+=" You can taxi back for another departure.";
    }
    if(n==="ramp"&&!f.tower)h.alternative=`${f.short} traffic, ${w.cs.fullSpoken}, taxiing from the ramp via Alpha to the run-up area for ${rw}, ${f.short}.`;
    const requested=m.away?directionName(this.config.direction):"request "+f.side+" closed traffic";
    if(n==="departure"||n==="direction"||n==="takeoff"&&w.askDeparture){
      if(f.tower){
        const prior=w.heldPlan||(m.free&&w.taxiPlan?.advised);
        if(prior&&prior!=="closed"&&h.example){
          h.example=h.example.replace(/northbound/,directionName(prior));
        }else if(prior==="closed"&&h.alternative&&n!=="takeoff"){
          swap();
        }else if(!m.away&&h.alternative&&n!=="takeoff")swap();
        else if(h.example)h.example=h.example.replace(/we’ll be northbound|northbound/,requested);
      }else if(n==="departure"&&!w.blocked&&!w.ahead){
        if(!m.away)swap();
        else h.example=h.example.replace("straight out",requested);
      }
    }
    if(n==="departure"&&f.tower&&!w.radar){
      if(m.radar&&h.example)h.example=h.example.replace(/\.$/,", request flight following.");
      else if(w.free&&h.alternative&&!h.alternative.includes("closed traffic"))h.alternative=h.alternative.replace(/\.$/,", request flight following.");
      if(w.free||m.radar)h.detail+=" Add “request flight following” for a handoff to Departure.";
    }
    if(n==="ramp"&&f.tower&&w.free){
      h.detail+=" You can ask for a run-up or request flight following with your direction.";
      h.alternative=h.example?.replace(/\.$/,", northbound, request flight following.");
    }
    const intended=w.plan||this.intended;
    if(["inbound","report","intend"].includes(n)&&intended!=="full"&&h.example){
      const full=h.example.replace(/touch and go|stop and go|the option|low approach/,"full stop");
      h.example=full.replace("full stop",intention(intended));
      h.alternative=full;
    }
    return h;
  }
}
