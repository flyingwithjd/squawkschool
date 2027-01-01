import {dispatch,arrivalSector} from "./runways.js?v=3cd1d0f8c5";
import {registration,initialCall} from "./contacts.js?v=3cd1d0f8c5";
import {assigned} from "./roster.js?v=3cd1d0f8c5";
import {liveFrame} from "./pavement.js?v=3cd1d0f8c5";
import {airportById,liveAirport} from "./fields.js?v=3cd1d0f8c5";
import {LiveChannel} from "./channel.js?v=3cd1d0f8c5";
import {FrequencyWorld} from "../radio/js/frequency-world.js?v=3cd1d0f8c5";
import {positionCall} from "./ctaf.js?v=3cd1d0f8c5";
import {draw} from "./random.js?v=3cd1d0f8c5";
import {crossingClear,crossMidfield} from "./routes.js?v=3cd1d0f8c5";
import {libertyDeparture} from "./liberty-traffic.js?v=3cd1d0f8c5";
import {Visitors} from "./traffic.js?v=3cd1d0f8c5";
import {point} from "../radio/js/frequency-motion.js?v=3cd1d0f8c5";
import {entryLocation,entryMismatch} from "../radio/js/frequency-position.js?v=3cd1d0f8c5";
import {evaluateTransmission} from "../radio/js/evaluator.js?v=3cd1d0f8c5";
import {landingIntent} from "../radio/js/pilot-meaning.js?v=3cd1d0f8c5";
import {observation} from "./weather.js?v=3cd1d0f8c5";
import {radioFleet,localRunway} from "../radio/data/frequency-calls.js?v=3cd1d0f8c5";

// AIM 4-2-4. A student can identify on the initial call to each
// controller. Remove only the self-description, then run every normal
// identity, position, intention and runway check on the remaining words.
function studentCheckIn(w,text,voice){
  if(!initialCall(w)||!w.com?.onChannel)return;
  const phrase=/\b(?:(?:i(?:’|'| a)m|we(?:’|'| a)re) (?:a )?)?student[ -]+pilot\b/i;
  const match=text.match(phrase);
  if(!match||/\bcorrection\b/i.test(text.slice(match.index+match[0].length)))return;
  // The unedited call must already contain a complete registration.
  // Never mend a split callsign, altitude, runway or left/right pair
  // by joining words on opposite sides of the declaration.
  const id=evaluateTransmission(text,{callsign:true,requestRepeat:true},{
    airport:w.airport,callsign:w.cs,weather:w.weather,abbrevAllowed:false,liveID:true,voice,includeBody:true
  });
  if(!id.passed||!id.labeledID||id.earlyAbbrev)return;
  const digitPhrase=/\b(?:(?:i (?:m|am)|we (?:re|are)) (?:a )?)?student pilot\b/;
  const parts=id.digits.split(digitPhrase);
  if(parts.length!==2)return;
  const [left,right]=parts.map(s=>s.trim());
  const afterID=/\baircraftid$/.test(left);
  const beforeID=/^aircraftid\b/.test(right)&&(!left||/\b(?:ground|tower|departure)$/.test(left));
  if(!afterID&&!beforeID&&right)return;
  const otherPilot=/\b(?:traffic|following)$/.test(left)&&!/\b(?:flight following|(?:closed|left|right) traffic)$/.test(left);
  if(otherPilot||/\b(?:not|negative|other|another|no|for|behind|of|with|that|the|a)$/.test(left)||
    /^(?:ahead|traffic|in sight|on final|in the pattern)\b/.test(right))return;
  const rest=(text.slice(0,match.index).replace(/[ ,]+$/,"")+" "+text.slice(match.index+match[0].length).replace(/^[ ,]+/,"")).trim();
  if(!rest||phrase.test(rest))return;
  return rest;
}

export {crossingClear};
const directJoin=f=>"making a direct midfield entry for "+f.side+" downwind "+localRunway(f);

class AirfieldTraffic extends Visitors {
  constructor(w,options){
    super(w);
    // Some delay drills start with another pilot already lined up,
    // waiting for a departure gap. Keep that airplane physically on
    // the runway until the clearance and readback have both aired.
    if(options.mission==="delay")this.lineWait=22+(w.seed%9);
    this.quietEntry=options.mission==="midfield"&&!w.field.tower;
    this.freeArrival=options.mission==="free"&&w.start==="arrival"&&!w.field.tower;
    this.lull=options.mission==="free"&&w.start==="inbound"&&!w.field.tower&&
      draw(w,"arrival-lull")<(w.density==="quiet"?.45:.18);
  }
  start(){
    const w=this.w;
    if(this.lull){
      // A gap between movements can occur at either airport. The next
      // pilot's arrival time is set before the student makes a call.
      const [transit,next,departure,local]=w.fleet,quiet=w.density==="quiet";
      w.mix="open";
      this.crossField(transit);
      w.after(19+draw(w,"next-visit")*(quiet?120:76),()=>this.arrive(next));
      w.after((quiet?148:106)+draw(w,"taxi-out")*45,()=>this.fromRamp(departure));
      w.after(quiet?236:165,()=>this.arrive(local));
      return;
    }
    if(!this.quietEntry){
      super.start();
      // An independent FBO departure shares the Ground channel. The
      // assigned north-ramp route stops before the two paths merge.
      if(w.field.metro&&w.start==="ramp")w.after(1.4,()=>this.fromRamp(w.fleet[4]));
      if(w.field.tower&&w.density==="quiet"&&w.start==="hold")
        w.after(33,()=>{if(w.own.phase==="observer")this.fromRamp(w.fleet[1]);});
      return;
    }
    // Don't preload inbound or departing traffic at this particular
    // entry. It can start returning as soon as the student is established.
    const [first,second,third]=w.fleet;
    const afterJoin=()=>{
      if(w.own.phase!=="downwind"){w.after(6,afterJoin);return;}
      this.fromRamp(first);
      w.after(12,()=>this.arrive(second));
      w.after(42,()=>this.crossField(third));
    };
    w.after(20,afterJoin);
  }
  // On the quieter fields, stagger the return visits as well as the
  // initial contacts. Never silence an exchange or remove an airplane
  // that has already joined the circuit.
  sparse(){
    const w=this.w;
    if(this.quietEntry||w.density!=="quiet"||w.now<80)return false;
    return w.now<(this.nextLocal||0)||w.planes.size>=2;
  }
  spawn(actor,p,phase){
    const a=super.spawn(actor,p,phase);
    const w=this.w;
    if(w.density==="quiet"&&w.now>=80&&["arriving","ramp","apron","transit","request"].includes(phase))
      this.nextLocal=w.now+90+Math.floor((w.seed%9+Math.floor(w.now))%27);
    return a;
  }
  waitForDeparture(actor,closed,delay,plane){
    const w=this.w;
    // In a Free ramp start the scheduled first visitor can depart
    // the other strip. In that case follow it from the FBO as well.
    if(!plane&&!closed&&w.free&&w.start==="ramp"&&w.now<30&&libertyDeparture(this,actor))return;
    super.waitForDeparture(actor,closed,delay,plane);
  }
  // One pilot must stay available for through flights. A student can
  // stop on the shared apron while the last arrival is still landing.
  // Count a transit already underway and its time away on the return leg.
  holdForTransit(actor){
    const w=this.w;
    if(!w.free)return false;
    return !w.fleet.some(b=>{
      if(b.id===actor.id)return false;
      const last=this.visits.get(b.id);
      return !last||last.parked===false||
        ["request","transit","overhead","radarTransit"].includes(w.planes.get(b.id)?.phase);
    });
  }
  fromRamp(actor,local=false){
    if(!local&&this.sparse()||!this.visits.has(actor.id)&&this.holdForTransit(actor))return;
    if(libertyDeparture(this,actor))return;
    super.fromRamp(actor);
    if(local){
      const a=this.w.planes.get(actor.id);
      if(a?.phase==="ramp")a.closed=false;
    }
  }
  crossField(actor){
    if(this.sparse())return;
    super.crossField(actor);
  }
  arrive(actor){
    const w=this.w;
    if(this.sparse()||this.holdForTransit(actor))return;
    if(this.quietEntry&&w.own.phase!=="observer"&&!w.laps)return;
    return super.arrive(actor);
  }

}

export class LiveWorld extends FrequencyWorld {
  constructor(config){
    const field=dispatch(airportById(config.field),config),airfield=liveAirport(field);
    field.arrivalSector=(straight,overhead)=>arrivalSector(field,straight,overhead);
    const {frame,chart,extent}=liveFrame(field,airfield);
    const fleet=radioFleet.map(actor=>assigned(field.tower?registration(actor):actor,field));
    super({...config,fieldSpec:field,airfield,fleet,flightFrame:frame},AirfieldTraffic,LiveChannel);
    this.chartFrame=chart;
    this.patternExtent=extent;
    if(field.metro&&this.start==="ramp"){
      this.northRamp=true;
      this.own.p={...frame.north};this.own.hdg=frame.north.hdg;
    }
    this.observation=observation(this);
    this.direct=config.mission==="midfield"&&!this.field.tower;
    if(this.direct)this.startMidfield();
  }
  get tuned(){return this.com?.active.id??this.station;}
  get receivingWeather(){return this.observation&&this.tuned===this.observation.station;}
  get freq(){return this.receivingWeather?this.observation.freq:super.freq;}
  get label(){return this.receivingWeather?this.observation.role.toUpperCase():super.label;}
  startMidfield(){
    const {frame:f,own:a}=this;
    this.entry={direct:true};
    a.trail=[];
    a.p=point(0,f.center-f.side*1.8*f.nm,1000);
    this.expect("direct");
    a.move("approaching",[point(0,f.center-f.side*1.13*f.nm,1000)],68,()=>{
      this.note("Outside the pattern","You stayed outside without announcing the crossing. Reassess traffic before entering.");
      this.finish("Entry incomplete",true);
    });
  }
  entryOptions(h){
    const {entry:e,field:f,own:a}=this;
    if(!this.free||f.tower||!e)return;
    if(this.need==="inbound"&&e.overhead&&h.example&&crossingClear(this)){
      h.alternative=h.example.replace("inbound to overfly midfield, "+localRunway(f),directJoin(f));
      h.detail+=" A direct midfield entry is also possible while the pattern and 45° are clear. Cross level at 1,000 ft and yield to other traffic.";
    }
    if(this.need==="reviseEntry"){
      h.title="Announce the revised entry";
      h.detail="Yield to traffic. Announce the higher crossing at 1,500 ft and return on the 45°.";
      h.example=positionCall(this);
      return;
    }
    if(this.need!=="listen"||!e.direct)return;
    if(a.phase==="approaching"){
      h.title="Approach for direct midfield";
      h.detail="Reach 1,000 ft before crossing. Keep checking the pattern and the 45°. If traffic develops, stay outside and revise the entry.";
    }else if(a.phase==="entry"){
      h.title="Direct midfield entry";
      h.detail="Stay level at 1,000 ft. Yield to pattern traffic and arrivals on the 45°. Report when established on "+f.side+" downwind.";
    }
  }
  directCue(){
    const f=this.field;
    return {title:"Direct midfield entry",detail:entryLocation(this)+". Use this entry only in a quiet pattern. Stay level and yield to pattern traffic and arrivals on the 45°.",
      example:`${f.short} traffic, ${this.cs.fullSpoken}, ${directJoin(f)}, ${f.short}.`};
  }
  preview(text,voice=false){
    // A typed call copied from Help can include its quotation marks.
    // Remove only the outer punctuation so the station still comes first.
    if(!voice)text=String(text??"").trim().replace(/^[“"‘'](.+)[”"’']$/s,"$1").trim();
    const declared=studentCheckIn(this,text,voice);
    const base=super.preview(declared||text,voice);
    // The PTT snapshot validates the reported position. Check live
    // traffic too, in case another pilot joined during a long call.
    if(base.direct&&["inbound","inboundUpdate"].includes(base.act)&&(!crossingClear(this)||this.frame.range(this.own.p)<3.4))
      return {issue:true,hint:"Recheck traffic and distance. Keep the higher crossing and return on the 45°."};
    if(declared&&!base.issue&&base.act!=="repeat")return {...base,studentPilot:true};
    if(this.need!=="direct"||base.act==="query")return base;
    const f=this.field;
    const leg=f.side+" downwind";
    const graded=evaluateTransmission(text,{
      callsign:true,facility:[f.short+" traffic"],facilityCritical:true,ctafClosing:true,
      runway:f.rw,runwayCritical:true,patternEntry:"direct",
      keywords:[{label:leg,any:[leg],critical:true}],forbid:["cleared","takeoff","line up","base","final","the option"]
    },{airport:this.airport,callsign:this.cs,weather:this.weather,airborneCTAF:true,voice,includeBody:true});
    const plan=landingIntent(graded.spoken||"");
    if(/\b(?:overhead|over (?:the )?(?:field|airport|midfield)|crossing midfield now)\b/.test(graded.spoken||""))
      return {issue:true,hint:"You’re still approaching midfield. Announce the direct entry you intend to make."};
    if(!graded.passed||plan==="conflict"||plan==="option")return {issue:true,hint:graded.retryHint||"State one intention, your entry and the downwind you’re joining."};
    const hint=entryMismatch(this.air.atKey||this,graded.spoken,graded.digits);
    if(hint)return {issue:true,hint};
    if(!crossingClear(this))return {issue:true,hint:"Stay outside. Recheck the pattern and traffic on the 45°."};
    return {act:"direct",plan:plan||null};
  }
  send(text,options={}){
    if(this.need!=="direct"||this.done||this.air.active||!String(text).trim())return super.send(text,options);
    const result=this.preview(text,options.voice);
    if(result.act!=="direct")return super.send(text,options);
    const tx=this.air.transmit(String(text).trim().slice(0,490));
    tx.act="direct";
    this.calls++;
    this.plan=result.plan;
    this.expect("listen");
    crossMidfield(this);
    return result;
  }
}
