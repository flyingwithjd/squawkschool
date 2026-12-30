import {endTurn,mayStart} from "./cadence.js";
import {resolveCall} from "./transmission.js?v=bd57d5d5b4";
import {AirChannel} from "../radio/js/frequency-channel.js?v=bd57d5d5b4";
import {frequencyTakes} from "../radio/data/frequency-audio.js?v=bd57d5d5b4";
import {liveTakes} from "./takes.js?v=bd57d5d5b4";
import {metro} from "./fields.js?v=bd57d5d5b4";
import {extraLines} from "./lines.js?v=bd57d5d5b4";

export function takeFor(field,key){
  const id=field.id+"/"+key;
  if(field.id===metro.id&&!liveTakes[id]){
    const common="KSQM/"+key;
    return liveTakes[common]??frequencyTakes[common];
  }
  return liveTakes[id]??frequencyTakes[id];
}

// Independent draws keep the forecast, runway sequence and control choices
// reproducible. Playing a repeat or asking for wind doesn't reroll traffic.
export function draw(w,name,index=0){
  let h=(w.seed^0x811c9dc5)>>>0;
  for(const c of name+"#"+index)h=Math.imul(h^c.charCodeAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
}

export class LiveChannel extends AirChannel{
  constructor(w){
    super(w);
    this.alts=new Map();
    this.inProgress=new Map();
    this.nextCarrier=new Map();
    this.missed=null;
    this.turns=new Map();
    const lines=w.field.metro?new Map([...extraLines({...w.field,metro:false}),...extraLines(w.field)]):extraLines(w.field);
    for(const line of lines.values()){
      this.book.set(line.key,line);
      if(!line.alternateFor)continue;
      const base=line.alternateFor;
      if(!this.alts.has(base))this.alts.set(base,[base]);
      this.alts.get(base).push(line.key);
    }
    if(w.field.tower){
      for(const [key,group] of [["clearStraight","Takeoff"],["land","Land"],["touch","Touch"]])
        this.alts.set("tower."+key,["tower."+key,"tower.wind"+group+w.info]);
    }
  }
  get tuned(){return this.offline?null:this.w.tuned;}
  canStart(q){return super.canStart(q)&&mayStart(this,q);}
  transmit(text){
    if(this.reply?.station===this.tuned)this.reply=null;
    return super.transmit(text);
  }
  begin(q){
    const replacement=resolveCall(this.w,q);
    if(replacement&&replacement!==q.key){
      const line=this.book.get(replacement);
      if(!line||q.station!==line.station||q.target!==line.target||q.who!==line.who)throw Error("Invalid radio substitution "+replacement);
      Object.assign(q,line,{instruction:line.alternateFor||line.key});
    }
    if(q.tag!=="courtesy"){
      super.begin(q);
      // A repeat may use a different recording as traffic changes.
      // Link it to this order without replacing the order or its ID.
      if(q.own&&q.repeat&&this.lastOwn?.station===q.station)q.repeatOf=this.lastOwn.serial;
      return;
    }
    // A radio check with someone else doesn't establish contact with
    // the controlling facility or authorize a shorter callsign there.
    q.time=this.w.now;
    if(q.own){
      q.address=this.w.cs.fullSpoken;
      q.text=q.address+", "+q.text;
    }
  }
  // The operational station changes only after a handoff. COM 1 can
  // already be on that station, including during another pilot's call.
  tune(station){
    if(station!==this.tuned)return super.tune(station);
    this.w.station=station;
    this.lastOwn=this.missed=null;
    this.short=false;
    this.w.changed();
    return true;
  }
  put(key,options={}){
    // Resolve ATIS aliases before choosing a voice take. Preserve the
    // original instruction, including wind, on "say again" and replay.
    const base=this.book.get(key)?.key||key,choices=this.alts.get(base);
    let selected=base;
    if(!options.repeat&&choices){
      const {count=0,last}=this.turns.get(base)||{};
      const pool=choices.filter(item=>item!==last);
      selected=pool[Math.floor(draw(this.w,base,count)*pool.length)];
      this.turns.set(base,{count:count+1,last:selected});
    }
    const q=super.put(selected,options);
    q.instruction=base;
    return q;
  }
  // On a receiver change the transmitter keeps talking. Keep its actual
  // clock, callbacks and readback intact, independent of the speaker.
  park(q){
    if(q===this.lastOwn)this.missed=q;
    this.inProgress.set(q.station,q);
  }
  remaining(q){
    return (q.seconds??this.duration(q))-(this.w.now-q.time);
  }
  disconnect(){
    const q=this.active;
    if(q){
      const log=this.received.findLast(e=>e.serial===q.serial);
      if(log){
        const portion=Math.max(0,(this.w.now-log.time)/Math.max(.1,(q.seconds??this.duration(q))-(q.offset||0)));
        log.cut=true;
        const words=log.text.split(/\s+/);
        log.text=words.slice(0,Math.floor(portion*words.length)).join(" ")+"…";
      }
      if(!q.remote&&q.tag!=="weather")this.park(q);
    }
    this.drop("weather");
    this.active=null;
    this.burst=this.gapUntil=this.window=0;
    this.w.changed();
  }
  sweep(){
    const w=this.w;
    for(const [station,q] of this.inProgress){
      if(this.remaining(q)>0)continue;
      this.inProgress.delete(station);
      // Leave the same mic-release gap on an unmonitored channel.
      // Otherwise a new pilot beats the readback by a single tick.
      this.nextCarrier.set(station,w.now+.32);
      if(!w.done)q.end?.();
    }
    const other=new Map();
    this.queue=this.queue.filter(q=>q.expires>=w.now&&(!q.valid||q.valid()));
    for(const q of this.queue){
      // Keep the end of the base report and the controller's answer
      // together. In particular, don't start a 15-second intersection
      // exchange in the fraction of a second before a landing clearance.
      // Pilot readbacks and urgent calls keep their normal priority.
      if(w.field.metro&&q.at<=w.now&&/\.(?:toTower\.(?:transit|fromNorth|windCheck|intersection)|fromTower\.launchStrip)$/.test(q.instruction)&&
        (w.own.phase==="final"&&!w.accepted||[...w.planes.values()].some(a=>
          a.phase==="base"&&!a.authorized||a.phase==="final"&&(!a.authorized||a.balk))))q.at=w.now+.45;
      if(q.station===this.tuned||q.at>w.now||this.inProgress.has(q.station)||w.now<this.nextCarrier.get(q.station))continue;
      const prior=other.get(q.station);
      if(!prior||q.priority>prior.priority||q.priority===prior.priority&&q.at<prior.at)other.set(q.station,q);
    }
    for(const q of other.values()){
      const index=this.queue.indexOf(q);
      if(index<0)continue;
      this.queue.splice(index,1);
      if(q.valid&&!q.valid())continue;
      this.begin(q);
      this.park(q);
    }
  }
  take(){
    const w=this.w;
    if(this.busy||w.done||w.now<this.gapUntil||w.now<this.nextCarrier.get(this.tuned))return null;
    const remote=w.com?.remote?.world;
    if(remote){
      const call=remote.air.take();
      if(!call)return null;
      const q={...call,serial:++this.serial,time:w.now-(call.offset||0),remote:remote.field.id,
        station:this.tuned,who:null,target:null,origin:remote.air.book.get(call.key),
        end:()=>remote.air.finish(call.serial)};
      this.active=q;
      this.log(q);
      return q;
    }
    const q=this.inProgress.get(this.tuned);
    if(!q)return super.take();
    if(this.remaining(q)<=0){this.sweep();return super.take();}
    this.inProgress.delete(this.tuned);
    q.offset=Math.max(0,w.now-q.time);
    q.serial=++this.serial;
    this.active=q;
    this.log(q);
    return q;
  }
  log(q){
    const entry=super.log(q);
    if(q.repeatOf!=null)entry.repeatOf=q.repeatOf;
    entry.visit=this.w.com?.visit||0;
    entry.frequency=this.w.freq;
    if(q.remote){entry.origin=q.origin;entry.remote=q.remote;}
    if(q.offset){
      entry.offset=q.offset;
      const words=q.text.split(/\s+/);
      const i=Math.ceil(q.offset/(q.seconds??this.duration(q))*words.length);
      entry.text="…"+words.slice(i).join(" ");
    }
    return entry;
  }
  finish(id){
    const active=this.active;
    // A late retune cuts the start of the log even for a short offset.
    if(active?.serial===id&&active.own&&!active.offset&&
        (active===this.lastOwn||active.repeatOf!=null&&active.repeatOf===this.lastOwn?.serial))this.missed=null;
    const serial=this.serial;
    super.finish(id);
    if(active?.serial===id)endTurn(this,active,serial,draw);
    // The old frequency needs the same release gap if the student
    // switches COM immediately. A queued pilot must get to read back
    // the clearance before an unrelated caller starts on that channel.
    if(active?.serial===id&&!active.remote)
      this.nextCarrier.set(active.station,Math.max(this.w.now+.3,this.gapUntil));
    // An extended CTAF exchange can cover the entire turn to final.
    // Give that report one usable gap before more routine traffic.
    if(active?.serial===id&&active.station==="ctaf"&&this.w.need==="final"&&!this.w.hadOpening)
      this.reserve(9.5);
  }
}
