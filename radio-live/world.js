import {airportById,liveAirport,north,secondary} from "./fields.js?v=bd57d5d5b4";
import {LiveChannel} from "./channel.js?v=bd57d5d5b4";
import {FrequencyWorld} from "../radio/js/frequency-world.js?v=bd57d5d5b4";
import {Visitors} from "./traffic.js?v=bd57d5d5b4";
import {point} from "../radio/js/frequency-motion.js?v=bd57d5d5b4";
import {entryMismatch} from "../radio/js/frequency-position.js?v=bd57d5d5b4";
import {evaluateTransmission} from "../radio/js/evaluator.js?v=bd57d5d5b4";
import {landingIntent} from "../radio/js/pilot-meaning.js?v=bd57d5d5b4";
import {observation} from "./weather.js?v=bd57d5d5b4";
import {localRunway} from "../radio/data/frequency-calls.js?v=bd57d5d5b4";

// Alternate midfield entry is a *quiet field* exercise. Cross at pattern
// altitude, give the pattern and any arrival on the 45 priority. Never
// turn the far-side overflight into a descending join (AC 90-66C App A).
export function crossingClear(w){
  return !w.field.tower&&!w.runway&&!w.slot&&![...w.planes.values()].some(a=>
    ["arriving","crosswind","around","joiningDownwind","downwind","base","final",
     "climb","entering","rolling","ready","hold"].includes(a.phase));
}

class AirfieldTraffic extends Visitors {
  constructor(w,options){
    super(w);
    this.quietEntry=options.mission==="midfield"&&!w.field.tower;
  }
  start(){
    const w=this.w;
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
    if(w.density==="quiet"&&w.now>=80&&["arriving","ramp","transit","request"].includes(phase))
      this.nextLocal=w.now+90+Math.floor((w.seed%9+Math.floor(w.now))%27);
    return a;
  }
  fromRamp(actor){
    if(this.sparse())return;
    super.fromRamp(actor);
  }
  crossField(actor){
    if(this.sparse())return;
    super.crossField(actor);
  }
  arrive(actor){
    const w=this.w;
    if(this.sparse())return;
    if(this.quietEntry&&w.own.phase!=="observer"&&!w.laps)return;
    return super.arrive(actor);
  }

}

export class LiveWorld extends FrequencyWorld {
  constructor(config){
    const field=airportById(config.field);
    super({...config,fieldSpec:field,airfield:liveAirport(field)},AirfieldTraffic,LiveChannel);
    if(field.metro)this.frame.secondary=secondary;
    if(field.metro&&this.start==="ramp"){
      this.northRamp=true;
      this.own.p={...north};this.own.hdg=north.hdg;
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
  directCue(){
    const f=this.field;
    return {title:"Direct midfield entry",detail:"Use this alternate entry only with a quiet pattern. Stay level at 1,000 ft and yield to pattern traffic and arrivals on the 45°.",
      example:`${f.short} traffic, ${this.cs.fullSpoken}, making a direct midfield entry for ${f.side} downwind ${localRunway(f)}, ${f.short}.`};
  }
  preview(text,voice=false){
    const base=super.preview(text,voice);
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
    const f=this.frame;
    this.own.move("entry",[point(0,f.center,1000),point(0,f.down,1000),point(55,f.down,1000)],59,()=>{
      this.note("Direct midfield","You crossed level at pattern altitude with no conflicting traffic on the 45° or in the pattern.");
      this.beginDownwind(true);
    });
    return result;
  }
}
