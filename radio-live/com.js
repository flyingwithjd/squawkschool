// The receiver and the controller responsible for the aircraft are
// independent. Selecting a frequency cannot accept an ATC instruction.
import {frequencyFields,liveAirport} from "./fields.js?v=f7f5ec18ac";
import {radarName,radarFrequency} from "./radar-lines.js?v=f7f5ec18ac";

import {evaluateTransmission} from "../radio/js/evaluator.js?v=f7f5ec18ac";

const services={ground:"Ground",tower:"Tower",departure:"Departure",atis:"ATIS",ctaf:"CTAF",awos:"AWOS"};
const codes={ground:"GND",tower:"TWR",departure:"DEP",atis:"ATIS",ctaf:"CTAF",awos:"AWOS"};
const wx=new Set(["atis","awos"]);
const min=118000,max=136975;
export function parseMHz(frequency){
  // Accept a decimal MHz frequency or digits as entered on a COM keypad.
  const value=String(frequency).trim().replace(",",".");
  const parts=/^(\d{3})(?:\.?(\d{0,3}))?$/.exec(value);
  if(!parts)return null;
  const kHz=Number(parts[1]+(parts[2]||"").padEnd(3,"0"));
  return kHz>=min&&kHz<=max&&kHz%25===0?kHz:null;
}
export const mhz=kHz=>(kHz/1000).toFixed(3);
export function stepFrequency(kHz,outer,steps){
  const wrap=(n,b)=>((n%b)+b)%b;
  const major=Math.floor(kHz/1000),minor=kHz%1000;
  return outer?(118+wrap(major-118+steps,19))*1000+minor:major*1000+wrap(minor+steps*25,1000);
}
function stations(w){
  const result=[];
  for(const field of [w.field,...frequencyFields.filter(f=>f.id!==w.field.id)]){
    const local=field.id===w.field.id;
    const list=local?w.airport.freqs:liveAirport(field).freqs;
    for(const station of field.tower?["ground","tower","departure","atis"]:["ctaf","awos"]){
      // The non-towered exercises reuse one AWOS channel. Only the local
      // field's weather is relevant to that simulated flight.
      if(!local&&wx.has(station))continue;
      const freq=station==="departure"?radarFrequency:list[station].freq;
      if(station==="departure"&&result.some(s=>s.station==="departure"))continue;
      const label=station==="departure"?radarName:field.short+" "+services[station];
      const id=local?station:field.id+"."+station;
      result.push({id,field:field.id,station,label,short:codes[station],name:services[station],
        freq,kHz:parseMHz(freq),local,weather:wx.has(station)});
    }
  }
  return result;
}

export class ComRadio{
  constructor(w,startFeed){
    this.w=w;
    this.presets=stations(w);
    this.active=this.find(w.station);
    this.standby=this.find(w.field.tower?w.handoff:"awos");
    this.sources=new Map();
    this.startFeed=startFeed;
    this.remote=null;
    this.visit=0;
  }
  find(value){
    const kHz=parseMHz(value);
    if(!kHz)return this.presets.find(s=>s.id===value);
    return this.presets.find(s=>s.kHz===kHz)||{id:mhz(kHz),station:null,local:false,
      name:"Unassigned",short:"COM",label:"No local station",freq:mhz(kHz),kHz};
  }
  preset(value){
    const s=this.find(value);
    if(!s)return false;
    this.standby=s;
    this.w.changed();
    return true;
  }
  get expected(){return this.w.need==="tune"?this.w.handoff:this.w.station;}
  get onChannel(){return this.active.id===this.w.station;}
  get source(){return this.remote?.world||this.w;}
  tune(value){
    const next=this.find(value),w=this.w,air=w.air;
    if(!next||next.id===this.active.id||w.done)return false;
    if(air.keyed)air.unkey(0);
    air.disconnect();
    if(this.remote){
      this.remote.world.air.disconnect();
      this.remote.world.air.offline=true;
      this.remote=null;
    }
    this.standby=this.active;
    this.active=next;
    this.visit++;
    // Don't splice a partial readback from an earlier visit into the
    // next call. The actual clearance and any hold remain in force.
    w.readbackTurn=null;
    w.taxiRetry=null;
    if(w.surfaceRoute)w.surfaceRoute.holdDue=null;
    if(next.field&&!next.local){
      // Lazily start a second, independent traffic pattern. A call at
      // another airport must never move a same-named local aircraft.
      if(!this.sources.has(next.field))this.sources.set(next.field,this.startFeed(next.field));
      this.remote=this.sources.get(next.field);
      const feed=this.remote.world;
      feed.air.receiverTime=air.receiverTime;
      feed.air.offline=false;
      if(next.station!==feed.tuned)this.remote.changeStation(next.station);
    }
    this.handoff();
    w.changed();
    return true;
  }
  handoff(){
    const w=this.w;
    if(w.need==="tune"&&w.handoff===w.tuned&&!w.air.keyed)w.tune();
  }
  advance(dt){
    this.handoff();
    for(const other of this.sources.values())other.tick(dt);
  }
  // Non-operational requests can still be heard by another station.
  // A readback on the wrong frequency cannot clear the aircraft to move.
  transmit(text,voice=false){
    const w=this.w,source=this.source,s=this.active;
    const entry=w.air.transmit(text.slice(0,490));
    entry.act="otherFrequency";
    const words=text.toLowerCase();
    const check=/\b(?:radio|comm?|mic|transmission) check\b|\bhow (?:do you|are you) (?:hear|read|copy)\b/.test(words);
    let response,valid;
    const operational=/\b(?:taxi|climb|ready|descending|descend|cleared|line up|hold(?:ing)? short|takeoff|land|maintain|squawk)\b/.test(words);
    if(!operational&&s.station&&s.station!=="ctaf"){
      const one=/\baltimeter\b/.test(words)?"altimeter":
        /\bwind(?:s| check)?\b/.test(words)?"wind"+source.info:
        /\b(?:runway in use|active runway|which runway)\b/.test(words)?"active":
        check?"radio":/\b(?:good morning|hello|good evening|good afternoon|with a request)\b/.test(words)?"goAhead":null;
      if(one)response=s.station+"."+one;
    }else if(check&&s.station==="ctaf"){
      const pilot=[...source.planes.values()].find(a=>!["entering","rolling","rollout","final"].includes(a.phase));
      if(pilot){
        response=pilot.id+".radio";
        valid=()=>source.planes.get(pilot.id)===pilot&&!["entering","rolling","rollout","final"].includes(pilot.phase);
      }
    }
    if(response&&source.air.book.has(response)){
      source.air.put(response,{delay:.7,priority:5,tag:"courtesy",life:6,valid});
      return {act:entry.act};
    }
    // If a pilot calls Tower on Ground (or vice versa), the controller
    // actually monitoring the channel can flag the mix-up. A courtesy
    // reply never acknowledges a clearance or acts as a handoff.
    const called=/^(?:(liberty|summit(?: metro)?|squawk) )?(ground|tower|departure|approach)\b/.exec(words);
    if(s.local&&w.field.tower&&called&&["ground","tower","departure"].includes(s.station)&&
       (called[2]!==s.station||s.station!=="departure"&&called[1]&&called[1].split(" ")[0]!==w.field.short.toLowerCase())&&
       (called[2]!=="departure"||called[1])&&!/\b(?:emergency|mayday|pan pan)\b/.test(words)){
      const id=evaluateTransmission(text,{callsign:true,requestRepeat:true},{
        airport:w.airport,callsign:w.cs,weather:w.weather,liveID:true,voice,includeBody:true});
      const key=s.station+(called[2]===s.station&&s.station!=="departure"?".readField":".readStation");
      if(id.passed&&id.labeledID&&!id.earlyAbbrev&&source.air.book.has(key)){
        const visit=this.visit;
        source.air.put(key,{delay:.65,priority:6,tag:"courtesy",life:10,
          valid:()=>this.visit===visit&&this.active===s&&!this.onChannel&&!w.done});
      }
    }
    const target=this.find(this.expected);
    const hint=w.free&&w.navigation&&w.need==="listen"&&!w.returnHandoff?
      "You’re monitoring "+s.label+". No call is due. Choose Return when you’re ready to call "+w.field.short+(w.field.tower?" Tower.":" traffic."):
      "You transmitted on "+s.label+". Your flight is with "+target.label+" "+mhz(target.kHz)+".";
    entry.hint=hint;
    w.note("Check COM 1",hint);
    return {act:entry.act,wrongFrequency:true,hint};
  }
}
