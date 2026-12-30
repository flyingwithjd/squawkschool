import {lastInstruction} from "./guidance.js?v=eec503802a";
import {startMetroTraffic,metroTrafficPosition} from "./metro-traffic.js?v=eec503802a";
import {draw} from "./channel.js?v=eec503802a";
import {metroHelp,metroPosition} from "./metro.js?v=eec503802a";
// A flight is a brief plus a record of what actually flew. The brief never
// sets a clearance, a route, the expected words or the student's intentions.
import {ComRadio,mhz} from "./com.js?v=eec503802a";
import {listenToWeather} from "./weather.js?v=eec503802a";
import {FlyingWorld} from "./operations.js?v=eec503802a";
import {distanceNM,sector} from "./routes.js?v=eec503802a";
import {liveCue} from "./cues.js?v=eec503802a";
import {crossingClear} from "./world.js?v=eec503802a";
import {forecasts,arrivalSector,taxiName,dispatch} from "./runways.js?v=eec503802a";
import {airportById,frequencyFields} from "./fields.js?v=eec503802a";
import {localRunway} from "../radio/data/frequency-calls.js?v=eec503802a";
import {intention} from "../radio/js/frequency-pilot.js?v=eec503802a";
import {objective,phaseLabels} from "../radio/js/frequency-guide.js?v=eec503802a";
import {inboundStart,flightPosition} from "../radio/js/frequency-arrivals.js?v=eec503802a";
import {validTail,sanitizeTail,AIRCRAFT_TYPES} from "../radio/js/callsign.js?v=eec503802a";
import {point} from "../radio/js/frequency-motion.js?v=eec503802a";

export {frequencyFields,airportById,phaseLabels,validTail,AIRCRAFT_TYPES};
export const directions=["north","northeast","east","southeast","south","southwest","west","northwest","straight"];
export const directionName=d=>d==="straight"?"straight out":d+"bound";
export const seedFromBrowser=()=>Math.floor(Math.random()*0x100000000);
export const missions=[
  {id:"free",label:"Free flight",free:true,start:"ramp",title:"Choose your route on the radio."},
  {id:"taxi",label:"Complex taxi",start:"ramp",title:"Taxi to the assigned runway and hold short.",metro:true},
  {id:"touch",label:"Touch and go",start:"hold",title:"Make one touch-and-go, then land.",plan:"tng",count:1},
  {id:"vectors",label:"Radar departure",start:"hold",away:true,tower:true,radar:true},
  {id:"transit",label:"Airspace transition",start:"inbound",title:"Fly through the Class D and report overhead.",tower:true,through:true},
  {id:"departure",label:"Local departure",start:"hold",away:true},
  {id:"depart-ramp",label:"Taxi and depart",start:"ramp",away:true},
  {id:"pattern",label:"One circuit",start:"ramp",title:"Fly one circuit, then taxi back to the ramp."},
  {id:"taxi-in",metro:true,start:"clear",label:"Taxi in",title:"Taxi from the runway exit to the north ramp."},
  {id:"arrival",label:"Full stop",start:"arrival",title:"Land and taxi to the FBO."},
  {id:"inbound",label:"Fly in",start:"inbound",title:"Join the pattern and land.",parity:0},
  {id:"straight",label:"Straight-in arrival",start:"inbound",title:"Fly a straight-in approach and land.",tower:true,parity:1},
  {id:"overfly",label:"Teardrop entry",start:"inbound",title:"Overfly midfield, return on the 45° and land.",tower:false,parity:1},
  {id:"midfield",label:"Direct midfield",start:"inbound",title:"Cross midfield at pattern altitude and land.",tower:false},
  {id:"return",label:"Inbound pattern work",start:"inbound",title:"Fly in for a touch-and-go, then land.",plan:"tng",count:1},
  {id:"laps",label:"Two touch-and-gos",start:"ramp",title:"Fly two touch-and-gos, then a full stop.",plan:"tng",count:2},
  {id:"low",label:"Low approach",start:"arrival",title:"Fly a low approach, then return to land.",plan:"low",count:1},
  {id:"stop",label:"Stop and go",start:"arrival",title:"Make a stop-and-go, then a full stop.",plan:"stopgo",count:1,tower:true},
  {id:"option",label:"The option",start:"arrival",title:"Request the option. Decide how to finish.",plan:"option",tower:true},
  {id:"around",label:"Go-around",start:"arrival",title:"Go around on final, then return to land.",around:true}
];
export const available=field=>missions.filter(m=>m.metro?airportById(field).metro:m.tower===undefined||m.tower===!!airportById(field).tower);
export function configuration(opts={}){
  const f=airportById(opts.field);
  const mission=available(f.id).find(m=>m.id===opts.mission)||missions[0];
  const start=mission.free&&["ramp","hold","arrival","inbound"].includes(opts.start)?opts.start:mission.start;
  const value=String(opts.seed??"");
  let seed=/^\d{1,10}$/.test(value)?Number(value)>>>0:seedFromBrowser();
  // The offered arrival sector is part of the briefing. Vary the rest
  // of the traffic/weather while preserving that side of the field.
  if(mission.parity!=null)seed=((seed&~1)|mission.parity)>>>0;
  const direction=directions.includes(opts.direction)?opts.direction:(f.tower?"north":"straight");
  const tail=validTail(opts.tail)?sanitizeTail(opts.tail):"N172SP";
  const type=AIRCRAFT_TYPES.find(t=>t.id===opts.type)?.id||"Skyhawk";
  const wind=forecasts(f.id).find(wx=>wx.wind===Number(opts.wind))?.wind;
  return {field:f.id,mission:mission.id,seed,type,tail,direction,start,density:f.density,...wind?{wind}:{}};
}

// Preserve shared seeds. When a student asks for fresh conditions,
// avoid an immediate repeat of the last runway. A selected observation
// stays in force and can still use the other equal-heading parallel.
export function newFlight(options,previous){
  const base=airportById(options.field);
  const first=seedFromBrowser();
  for(let i=0;;i++){
    const c=configuration({...options,seed:(first+2*i)>>>0});
    if(!previous||previous.id!==base.id||c.wind&&!base.metro||i===48)return c;
    const next=dispatch(base,c);
    if(next.rw!==previous.rw&&(c.wind||next.report.wind!==previous.report.wind))return c;
  }
}
export function missionTitle(m,d,f){
  if(m.id==="taxi"&&f?.ops)return "Taxi to Runway "+f.rw+" and hold short.";
  if(m.id==="taxi-in"&&f?.ops)return "Taxi from "+f.exit+" to the north ramp.";
  if(m.id==="straight"&&f?.ops)return "Fly in from the "+arrivalSector(f,true,false)+" and land.";
  if(m.id==="arrival"&&f?.metro)return "Land and taxi to the north ramp.";
  if(m.radar)return "Depart "+directionName(d)+" with flight following.";
  return m.away?(m.start==="ramp"?"Taxi out and depart ":"Depart ")+directionName(d)+".":m.title;
}
export function locationOf(w,a=w.own){
  const p=a.phase,f=w.field;
  if(a.gate&&a.phase!=="leaving")return metroTrafficPosition(a);
  if(a===w.own&&w.northRamp&&p!=="observer")return metroPosition(w);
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
    returning:"Returning to "+f.short,reposition:"Inbound • "+f.short,vectors:distanceNM(a).toFixed(1)+" NM "+sector(w,a),
    foxtrot:"Short of "+f.exit,mike:"Short of "+f.hold,
    hold:"Holding short at "+f.hold,ready:"Holding short at "+f.hold,clear:"Clear at "+(a.golf?taxiName[f.ops.early]:f.exit),
    entering:(a===w.own&&!w.takingOff?"Lining up":"Entering")+" • RWY "+f.rw,lined:"Lined up • RWY "+f.rw,downwind:f.side+" downwind",crosswind:f.side+" crosswind",
    base:f.side+" base",outbound:a===w.own?"Departing "+directionName(w.depart):"Departing",
    taxi:Math.abs(a.p.u-w.frame.hold.u)<7?"Taxiing on "+f.hold:Math.abs(a.p.v-w.frame.lane)<7?"Taxiing on "+f.taxiway:"Taxiing",
    final:"Final • RWY "+f.rw,observer:"Monitoring",crossing:"Over midfield"
  }[p]||phaseLabels[p]||"In flight";
  if(a===w.own&&w.transition&&p==="outbound")return distanceNM(a)<.5?"Over "+f.short:distanceNM(a).toFixed(1)+" NM "+sector(w,a);
  if(p==="downwind"){
    if(w.frame.abeam(a.p))return "Abeam RWY "+f.rw;
    if(w.frame.midfield(a.p))return "Midfield "+f.side+" downwind";
    if(a.p.u>w.frame.turnAt+25)return "Extended "+f.side+" downwind";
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
      }else if(free.length && now-lastCross>(quiet?182:72) && now>90 && planes.length<4){
        w.traffic.crossField(free[0]);lastCross=now;
      }else if(free.length && now-lastArrival>(quiet?132:48) && planes.filter(a=>airborne.has(a.phase)).length<2 &&
              !planes.some(nearJoin) && !nearJoin(w.own) && !["approaching","teardrop","outside"].includes(w.own.phase) &&
              !(w.own.phase==="climb"&&w.depart==="closed")){
        w.traffic.arrive(free.at(-1));lastArrival=now;
      }
    }
    w.after(5,update);
  };
  w.after(4,update);
}

export class Flight {
  constructor(options={},monitor=false){
    this.config=configuration(options);
    const c=this.config;
    this.mission=missions.find(m=>m.id===c.mission);
    this.monitoring=monitor;
    const w=this.world=new FlyingWorld(c);
    this.title=missionTitle(this.mission,c.direction,w.field);
    this.com=w.com=new ComRadio(w,field=>new Flight({field,mission:"touch",tail:c.tail,type:c.type,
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
    if(w.start==="clear")return !planes.some(a=>["rollout","clear","parking"].includes(a.phase)||
      a.phase==="final"&&a.remaining<21);
    if(w.start==="hold")return !planes.some(a=>["hold","ready","joining","entering"].includes(a.phase)||a.phase==="rolling"&&a.age<5);
    if(w.start==="ramp")return w.northRamp||!planes.some(a=>a.phase==="ramp"||a.phase==="parking"||a.phase==="taxi"&&a.age<10);
    if(w.start==="arrival")return !planes.some(nearJoin);
    return true;
  }
  join(){
    const w=this.world;
    if(!this.monitoring||!this.canJoin||w.done)return false;
    if(w.receivingWeather)this.weather();
    const target=w.field.tower?["ramp","clear"].includes(w.start)?"ground":"tower":"ctaf";
    if(w.station!==target&&!this.changeStation(target))return false;
    if(w.field.metro)startMetroTraffic(w,draw,true);
    w.own.trail=[];
    if(w.direct)w.startMidfield();
    else if(w.start==="inbound")inboundStart(w);
    else if(w.start==="clear"){
      w.own.p={...w.frame.exit};
      w.own.hdg=w.frame.exit.hdg;
      w.own.place("clear");
      w.expect("clear");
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
  changeStation(next){
    const w=this.world,previous=w.tuned;
    if(!this.com.tune(next))return false;
    if(w.receivingWeather){
      this.returnStation=previous;
      listenToWeather(w);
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
        // On the practice go-around, a CTAF exchange can span the
        // entire compressed final. Fly this approach closer to real
        // time without changing the pilot's plan or the safety checks.
        if(!w.field.tower&&this.goAroundDue){
          w.easeFinal(50);
          w.air.awaitGoGap=true;
        }
        if(p==="around")this.goFromFinal=this.previous==="final";
        if(action&&(p==="around"||this.previous==="final")){
          this.maneuvers.push({plan:action,at:w.now,option:this.wasOption,voluntary:action==="go"&&!!w.goReported});
        }
        if(p==="downwind")this.wasOption=false;
        this.previous=p;
      }
      // End the protected gap after one opening, a report or a new plan.
      if(w.air.awaitGoGap&&(p!=="final"||w.need!=="final"||w.quiet>=11))w.air.awaitGoGap=false;
      if(w.accepted&&w.plan==="option")this.wasOption=true;
    }
  }
  send(text,options={}){
    const w=this.world;
    if(this.monitoring||w.receivingWeather||w.done||w.air.active||!String(text).trim())return {busy:true};
    if(!this.com.onChannel)return this.com.transmit(String(text).trim());
    const phase=w.air.atKey?.own.phase??w.own.phase;
    // A retry can change the instruction or shorten the address. Save
    // only the example that actually applied when the call was made.
    // The temporary radio log already owns the student's transcript.
    const example=!w.pending&&w.need!=="listen"&&w.need!=="tune"&&
      (!w.air.atKey||w.need===w.air.atKey.need)&&this.help().example;
    const instruction=example&&w.air.lastOwn&&lastInstruction(w)?.serial;
    const answer=w.send(text,options);
    if(answer.issue&&!answer.changed&&example){
      const q=w.air.received.at(-1);
      if(q?.key==="pilot"&&q.hint)q.revisit={example,instruction};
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
    if(w.receivingWeather)return "Copy the "+(field.tower?"ATIS":"AWOS")+".";
    if(w.transition)return w.transition.direction?"Transition "+directionName(w.transition.direction):"Overflight request";
    if(w.returning)return "Returning to "+field.short;
    if(w.station==="departure")return w.need==="tune"?"Returning to "+field.short:"Radar advisories";
    if(w.northRamp){
      const target=w.surfaceRoute?.kind==="home"?"North ramp":"Runway "+field.rw;
      return w.progressive?"Progressive taxi · "+target:w.taxiPlan?.home?"Taxi to the north ramp":"Taxi to "+target;
    }
    if(a.phase==="ramp")return w.parkings?"Back at the ramp":"Choose your route on the radio.";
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
    if(w.taxiOnly)return w.surfaceRoute&&w.surfaceRoute.at===w.surfaceRoute.legs.length&&w.own.phase==="hold"?"met":"incomplete";
    const parked=w.own.phase==="parked";
    if(m.id==="taxi-in")return parked&&w.surfaceRoute?.kind==="home"?"met":"changed";
    if(m.through)return w.crossings?"met":"changed";
    if(m.radar&&!w.notes.some(n=>n.title==="Radar service ended"))return "changed";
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
      const crossed=w.surfaceRoute.crossed;
      return (crossed.length?"Crossed "+crossed.join(", ")+" · ":"")+"Holding short of "+w.field.rw+" at "+w.field.hold;
    }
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
  // Contextual examples are only for the Help sheet. The receiver and
  // recognizer don't see this text, even if the brief has changed.
  help(){
    const w=this.world,f=w.field,n=w.need,m=this.mission;
    const target=this.com.find(this.com.expected);
    if(w.receivingWeather)return {title:"Copy the weather",detail:"Check the wind and altimeter"+(w.field.tower?" and note the information letter":"")+". Tune "+target.label+" "+mhz(target.kHz)+" before you transmit."};
    if(!this.com.onChannel)return {title:"Check your frequency",detail:"COM 1 is on "+this.com.active.label+". Tune "+target.label+" "+mhz(target.kHz)+" for your flight. You can tap the active frequency or swap with standby."};
    if(w.air.missed&&w.air.missed===w.air.lastOwn&&n!=="tune")return {title:"You missed part of a call",detail:"Ask for the instruction again before acting on it.",example:`${target.label}, ${w.cs.fullSpoken}, say again.`};
    if(n==="direct")return w.directCue();
    const rw=localRunway(f);
    if(this.goAroundDue&&!w.pending)return {title:"Go around on final",
      detail:"Fly the airplane first. Let "+(f.tower?"Tower":"traffic")+" know you’re going around.",
      example:f.tower?(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+", going around.":
        f.short+" traffic, "+w.cs.fullSpoken+", going around "+rw+", staying in the pattern, "+f.short+"."};
    // "Lost sight" on downwind lets Tower extend that leg. Once the
    // airplane has turned base, that instruction no longer applies.
    if(n==="listen"&&!w.pending&&w.following&&["base","final"].includes(w.own.phase))
      return {title:"Listen for landing clearance",detail:"Watch the traffic ahead. If you can’t maintain safe spacing, go around."};
    const extra=metroHelp(w)||liveCue(this);
    if(extra)return extra;
    const h={...objective(w)};
    if(!f.tower&&n==="departure"&&h.alternative)
      h.alternative=h.alternative.replace("say your position","say position");
    if(w.gettingWeather&&this.weatherAvailable&&!w.pending){
      if(w.observation.received){
        h.title="Confirm the ATIS letter";
        h.detail="Tell "+w.label+" you have information "+w.weather.atisWord+".";
      }else return {title:"Check the ATIS",detail:"Select ATIS on the airport panel, listen for the information letter, then return to "+w.label+" and check in."};
    }
    const swap=()=>{[h.example,h.alternative]=[h.alternative,h.example];};
    if(n==="inbound"&&f.tower&&w.free)h.detail+=" For a through flight, request a transition and give your direction instead.";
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
    const requested=m.away?directionName(this.config.direction):"request right closed traffic";
    if(n==="departure"||n==="direction"||n==="takeoff"&&w.askDeparture){
      if(f.tower){
        if(m.free&&w.taxiPlan?.advised&&w.taxiPlan.advised!=="closed"&&h.example){
          h.example=h.example.replace(/northbound/,directionName(w.taxiPlan.advised));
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
