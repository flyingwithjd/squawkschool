// A flight is a brief plus a record of what actually flew. The brief never
// sets a clearance, a route, the expected words or the student's intentions.
import {listenToWeather} from "./weather.js?v=33d76644fd";
import {LiveWorld,crossingClear} from "./world.js?v=33d76644fd";
import {airportById,frequencyFields,localRunway} from "../radio/data/frequency-calls.js?v=33d76644fd";
import {intention} from "../radio/js/frequency-pilot.js?v=33d76644fd";
import {objective,phaseLabels} from "../radio/js/frequency-guide.js?v=33d76644fd";
import {inboundStart,flightPosition} from "../radio/js/frequency-arrivals.js?v=33d76644fd";
import {validTail,sanitizeTail,AIRCRAFT_TYPES} from "../radio/js/callsign.js?v=33d76644fd";
import {point} from "../radio/js/frequency-motion.js?v=33d76644fd";

export {frequencyFields,airportById,phaseLabels,validTail,AIRCRAFT_TYPES};
export const directions=["north","northeast","east","southeast","south","southwest","west","northwest","straight"];
export const directionName=d=>d==="straight"?"straight out":d+"bound";
export const seedFromBrowser=()=>Math.floor(Math.random()*0x100000000);
export const missions=[
  {id:"touch",label:"Touch and go",start:"hold",title:"Make one touch-and-go, then land.",plan:"tng",count:1},
  {id:"departure",label:"Local departure",start:"hold",away:true},
  {id:"depart-ramp",label:"Taxi and depart",start:"ramp",away:true},
  {id:"pattern",label:"One circuit",start:"ramp",title:"Fly one circuit, then taxi back to the ramp."},
  {id:"arrival",label:"Full stop",start:"arrival",title:"Land and taxi to the FBO."},
  {id:"inbound",label:"Fly in",start:"inbound",title:"Join the pattern and land.",parity:0},
  {id:"straight",label:"Straight-in arrival",start:"inbound",title:"Fly in from the southeast and land.",tower:true,parity:1},
  {id:"overfly",label:"Teardrop entry",start:"inbound",title:"Overfly midfield, return on the 45° and land.",tower:false,parity:1},
  {id:"midfield",label:"Direct midfield",start:"inbound",title:"Cross midfield at pattern altitude and land.",tower:false},
  {id:"return",label:"Inbound pattern work",start:"inbound",title:"Fly in for a touch-and-go, then land.",plan:"tng",count:1},
  {id:"laps",label:"Two touch-and-gos",start:"ramp",title:"Fly two touch-and-gos, then a full stop.",plan:"tng",count:2},
  {id:"low",label:"Low approach",start:"arrival",title:"Fly a low approach, then return to land.",plan:"low",count:1},
  {id:"stop",label:"Stop and go",start:"arrival",title:"Make a stop-and-go, then a full stop.",plan:"stopgo",count:1,tower:true},
  {id:"option",label:"The option",start:"arrival",title:"Request the option. Decide how to finish.",plan:"option",tower:true},
  {id:"around",label:"Go-around",start:"arrival",title:"Go around on final, then return to land.",around:true}
];
export const available=field=>missions.filter(m=>m.tower===undefined||m.tower===!!airportById(field).tower);
export function configuration(opts={}){
  const f=airportById(opts.field);
  const mission=available(f.id).find(m=>m.id===opts.mission)||missions[0];
  const value=String(opts.seed??"");
  let seed=/^\d{1,10}$/.test(value)?Number(value)>>>0:seedFromBrowser();
  // The offered arrival sector is part of the briefing. Vary the rest
  // of the traffic/weather while preserving that side of the field.
  if(mission.parity!=null)seed=((seed&~1)|mission.parity)>>>0;
  const direction=directions.includes(opts.direction)?opts.direction:(f.tower?"north":"straight");
  const tail=validTail(opts.tail)?sanitizeTail(opts.tail):"N172SP";
  const type=AIRCRAFT_TYPES.find(t=>t.id===opts.type)?.id||"Skyhawk";
  return {field:f.id,mission:mission.id,seed,type,tail,direction,start:mission.start,density:"busy"};
}

export function missionTitle(m,d){
  return m.away?(m.start==="ramp"?"Taxi out and depart ":"Depart ")+directionName(d)+".":m.title;
}
export function locationOf(w,a=w.own){
  const p=a.phase,f=w.field;
  const here=a===w.own&&w.entry?.direct&&["entry","approaching"].includes(p)?(p==="entry"?"Direct midfield":"Outside pattern"):{
    hold:"Holding short at "+f.hold,ready:"Holding short at "+f.hold,clear:"Clear at "+f.exit,
    entering:(a===w.own&&!w.takingOff?"Lining up":"Entering")+" • RWY "+f.rw,lined:"Lined up • RWY "+f.rw,downwind:f.side+" downwind",crosswind:f.side+" crosswind",
    base:f.side+" base",outbound:a===w.own?"Departing "+directionName(w.depart):"Departing",
    taxi:Math.abs(a.p.u-w.frame.hold.u)<7?"Taxiing on "+f.hold:Math.abs(a.p.v-w.frame.lane)<7?"Taxiing on "+(f.tower?"Bravo":"Alpha"):"Taxiing",
    final:"Final • RWY "+f.rw,observer:"Monitoring",crossing:"Over midfield"
  }[p]||phaseLabels[p]||"In flight";
  const s=a===w.own?flightPosition(w,here):here;
  return s[0].toUpperCase()+s.slice(1);
}

const completion={rolling:"tng",braking:"stopgo",low:"low",rollout:"full",around:"go"};
const airborne=new Set(["crosswind","arriving","joiningDownwind","base","downwind","final","around","entry"]);
const surface=new Set(["taxi","hold","ready","joining","ramp","runup","parking","clear"]);
const groundStop=new Set(["ramp","hold","foxtrot","mike","clear","taxi","parking"]);
const isDownwindEntry=a=>["arriving","entry","joiningDownwind","crosswind","around"].includes(a.phase);
const nearJoin=a=>isDownwindEntry(a)||a.phase==="downwind"&&a.age<20||a.phase==="climb"&&a.closed;

// Schedule more genuine visits as the initial rush thins. An airplane
// keeps its voice, track, parking slot and runway checks. A background
// call can only be sent by a pilot actually doing that on this field.
function replenish(w){
  const retired=new Map();
  let prior=new Set(),lastCross=-Infinity,lastDeparture=0,lastArrival=0;
  const update=()=>{
    const planes=[...w.planes.values()],now=w.now;
    for(const id of prior)if(!w.planes.has(id))retired.set(id,now);
    prior=new Set(w.planes.keys());
    if(planes.some(a=>["overhead","request","transit"].includes(a.phase)))lastCross=now;
    if(planes.some(a=>surface.has(a.phase)))lastDeparture=now;
    if(planes.some(a=>a.phase==="arriving"))lastArrival=now;
    // Keep a deliberate previous-departure gap for a possible line-up.
    if(now>16 && !(w.departingLead && (!w.departureUntil||now<w.departureUntil))){
      const free=w.fleet.filter(a=>!w.planes.has(a.id)&&now-(retired.get(a.id)??-Infinity)>76);
      const dep=free.find(a=>retired.has(a.id));
      if(dep && !groundStop.has(w.own.phase) && now-lastDeparture>22 && !planes.some(a=>a.phase==="rollout"||a.phase==="final"&&a.remaining<25)){
        w.traffic.fromRamp(dep);lastDeparture=now;
      }else if(free.length && now-lastCross>72 && now>90 && planes.length<4){
        w.traffic.crossField(free[0]);lastCross=now;
      }else if(free.length && now-lastArrival>48 && planes.filter(a=>airborne.has(a.phase)).length<2 &&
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
    this.title=missionTitle(this.mission,c.direction);
    this.monitoring=monitor;
    const w=this.world=new LiveWorld(c);
    this.maneuvers=[];
    this.requestedOption=false;
    this.began=0;
    this.previous=w.own.phase;
    this.wasOption=false;
    this.visits=[];
    this.stationSince=0;
    this.tuneTo=null;
    if(monitor){
      // Listen from the field, without keeping a student aloft or
      // occupying the only departure point.
      w.own.place("observer");
      w.own.p=point(w.frame.ramp.u-32,w.frame.ramp.v);
      w.laps=0;
      w.expect("listen");
      this.previous="observer";
    }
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
  get canJoin(){
    const w=this.world,planes=[...w.planes.values()];
    if(!this.monitoring)return true;
    if(w.direct)return crossingClear(w);
    if(w.start==="hold")return !planes.some(a=>["hold","ready","joining","entering"].includes(a.phase)||a.phase==="rolling"&&a.age<5);
    if(w.start==="ramp")return !planes.some(a=>a.phase==="ramp"||a.phase==="parking"||a.phase==="taxi"&&a.age<10);
    if(w.start==="arrival")return !planes.some(nearJoin);
    return true;
  }
  join(){
    const w=this.world;
    if(!this.monitoring||!this.canJoin||w.done)return false;
    if(w.receivingWeather)this.weather();
    const target=w.field.tower?w.start==="ramp"?"ground":"tower":"ctaf";
    if(w.station!==target&&!this.changeStation(target))return false;
    w.own.trail=[];
    if(w.direct)w.startMidfield();
    else if(w.start==="inbound")inboundStart(w);
    else if(w.start==="arrival"){
      w.own.p=point(-65,w.frame.down,1000);
      w.beginDownwind();
    }else{
      const start=w.frame[w.start];
      w.own.p={...start};
      w.own.hdg=start.hdg;
      w.own.place(w.start);
      w.expect(w.start==="hold"?"departure":"ramp");
    }
    this.monitoring=false;
    this.began=w.now;
    this.previous=w.own.phase;
    this.visits=[];
    this.tuneTo=null;
    return true;
  }
  get weatherAvailable(){
    const w=this.world;
    if(w.receivingWeather||this.monitoring)return true;
    if(w.done||w.pending||w.air.active?.own)return false;
    // A negative reply to the controller's ATIS check opens a real
    // chance to copy the broadcast before checking back in.
    return !!w.gettingWeather||!w.calls&&["ramp","departure","inbound"].includes(w.need);
  }
  weather(){
    const w=this.world,a=w.air;
    if(!this.weatherAvailable||a.keyed||w.done||a.active?.own)return false;
    // Changing channels doesn't move an airplane instantly. A controller
    // or another pilot still finishes the transmission on the old COM.
    const active=a.active;
    if(active){
      a.active=null;
      if(active.end&&!w.receivingWeather)w.after(Math.max(.01,active.time+a.duration(active)-w.now),active.end);
    }
    const leaving=w.receivingWeather;
    if(!leaving)this.returnStation=w.station;
    a.drop("weather");
    a.tune(leaving?this.returnStation:w.observation.station);
    this.stationSince=a.serial;
    if(!leaving)listenToWeather(w);
    return true;
  }
  changeStation(next){
    const w=this.world;
    if(!w.field.tower||!["tower","ground"].includes(next)||w.station===next||w.air.busy)return false;
    if(this.monitoring?!w.air.tune(next):!w.tune())return false;
    this.stationSince=w.air.serial;
    this.tuneTo=null;
    return true;
  }
  tick(seconds){
    const w=this.world;
    // Observe the aircraft, not the words in the last transmission.
    while(seconds>1e-6 && !w.done){
      const t=Math.min(.25,seconds);seconds-=t;
      w.tick(t);
      if(this.monitoring)continue;
      const p=w.own.phase;
      if(this.previous!==p){
        const action=completion[p];
        if(action&&(p==="around"||this.previous==="final")){
          this.maneuvers.push({plan:action,at:w.now,option:this.wasOption,voluntary:action==="go"&&!!w.goReported});
        }
        if(p==="downwind")this.wasOption=false;
        this.previous=p;
      }
      if(w.accepted&&w.plan==="option")this.wasOption=true;
    }
  }
  send(text,options={}){
    const w=this.world;
    if(this.monitoring||w.receivingWeather||w.done||!String(text).trim())return {busy:true};
    const phase=w.own.phase;
    const answer=w.send(text,options);
    if(!answer.busy){
      this.visits.push({phase,act:answer.act,plan:answer.plan,depart:answer.depart,at:w.now,issue:!!answer.issue});
      if(answer.plan==="option"&&!answer.issue)this.requestedOption=true;
      if(answer.act==="go" && phase==="final")this.pilotFinalGo=true;
    }
    return answer;
  }
  get intended(){
    const m=this.mission;
    if(m.plan==="option")return this.requestedOption?"full":"option";
    if(!m.count)return "full";
    return this.maneuvers.filter(a=>a.plan===m.plan).length<m.count?m.plan:"full";
  }
  get goalResult(){
    const w=this.world,m=this.mission;
    if(!w.done||w.done.incomplete)return "incomplete";
    const parked=w.own.phase==="parked";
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
    for(const [id,name] of [["tng","touch-and-go"],["stopgo","stop-and-go"],["go","go-around"],["low","low approach"]]){
      const n=counts(id);
      if(n)legs.push(n+" "+name+(n===1?"":id==="low"?"es":"s"));
    }
    if(w.own.phase==="parked")legs.push("Full stop • FBO ramp");
    else if(w.outbound)legs.push("Departed "+directionName(w.depart));
    return legs.join(" · ")||w.done?.title||"In progress";
  }
  // Contextual examples are only for the Help sheet. The receiver and
  // recognizer don't see this text, even if the brief has changed.
  help(){
    const w=this.world,f=w.field,n=w.need,m=this.mission;
    if(w.receivingWeather)return {title:"Copy the weather",detail:"Check the wind and altimeter"+(w.field.tower?" and note the information letter":"")+". Return to "+this.returnStation.toUpperCase()+" before you transmit."};
    if(n==="direct")return w.directCue();
    const h={...objective(w)};
    if(w.gettingWeather&&this.weatherAvailable)
      h.detail="Select ATIS on the airport panel, listen for the information letter, then return to "+w.label+" and check in.";
    const swap=()=>{[h.example,h.alternative]=[h.alternative,h.example];};
    const rw=localRunway(f);
    const requested=m.away?directionName(this.config.direction):"request right closed traffic";
    if(n==="departure"||n==="direction"||n==="takeoff"&&w.askDeparture){
      if(f.tower){
        if(!m.away&&h.alternative&&n!=="takeoff")swap();
        else if(h.example)h.example=h.example.replace(/we’ll be northbound|northbound/,requested);
      }else if(n==="departure"&&!w.blocked&&!w.ahead){
        if(!m.away)swap();
        else h.example=h.example.replace("straight out",requested);
      }
    }
    const intended=w.plan||this.intended;
    if(["inbound","report","intend"].includes(n)&&intended!=="full"&&h.example){
      const full=h.example.replace(/touch and go|stop and go|the option|low approach/,"full stop");
      h.example=full.replace("full stop",intention(intended));
      h.alternative=full;
    }
    if(m.around&&w.own.phase==="final"&&!this.pilotFinalGo&&n!=="go"){
      h.title="Go around on final";
      h.detail="Fly the airplane first. Let "+(f.tower?"Tower":"traffic")+" know you’re going around.";
      h.example=f.tower?(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+", going around.":
        f.short+" traffic, "+w.cs.fullSpoken+", going around "+rw+", staying in the pattern, "+f.short+".";
      h.alternative=null;
    }
    return h;
  }
}
