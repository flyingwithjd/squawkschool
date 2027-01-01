// A single half-duplex receiver. Transmissions are *intentions* until they
// win the frequency. Re-check the aircraft, runway and receiver at key-up.
// Never deliver a delayed clearance from a previous channel or an old lap.
import {channelBook} from "../data/frequency-calls.js?v=54a36a9c61";
import {canAbbreviate} from "./callsign.js?v=54a36a9c61";

export class AirChannel{
  constructor(w){
    this.w=w;
    this.book=channelBook(w.field);
    this.queue=[];
    this.serial=0;
    this.gapUntil=0;
    this.window=0;
    this.active=null;
    this.keyed=false;
    this.lastOwn=null;
    this.received=[];
    this.burst=0;
    this.short=false;
    this.canShort=canAbbreviate(w.cs,w.fleet);
  }
  tune(station){
    if(this.active || this.keyed)return false;
    this.w.station=station;
    this.lastOwn=null;
    this.short=false;
    this.gapUntil=this.w.now+.45;
    this.window=0;
    this.w.changed();
    return true;
  }
  put(key,{delay=.2,priority=2,valid,begin,end,tag,life=15,repeat=false}={}){
    const line=this.book.get(key);
    if(!line)throw Error("Unknown frequency recording "+key);
    if(tag)this.drop(tag);
    const at=this.w.now+delay;
    const offer={...line,at,priority,valid,begin,end,tag,expires:at+life,serial:++this.serial,repeat};
    // Leave room for the answer to the call that just ended. A fresh
    // low-priority request must not slip into the fraction of a second
    // between the receiver opening and Tower's scheduled response.
    if(line.own && priority>=6 && line.station===this.tuned)
      this.reserve(Math.min(delay,.85));
    this.queue.push(offer);
    return offer;
  }
  drop(tag){this.queue=this.queue.filter(q=>q.tag!==tag);}
  reserve(seconds){this.window=Math.max(this.window,this.w.now+seconds);}
  get busy(){return !!this.active || this.keyed;}
  get tuned(){return this.w.station;}
  canStart(q){return q.priority>=5||this.w.now>=this.window;}
  get due(){
    const w=this.w;
    // A routine release shouldn't start a whole exchange in the half
    // second before the answer to a pilot on short final. Keep existing
    // readbacks and urgent safety calls ahead of the landing clearance.
    const answering=w.own.phase==="final"&&w.pending?.station===this.tuned&&
      w.pending.priority>=8&&w.pending.at-w.now<=.85;
    return this.queue.filter(q=>q.station===this.tuned && q.at<=w.now && (!answering||q.priority>=8)&&this.canStart(q))
      .sort((a,b)=>b.priority-a.priority || a.at-b.at || a.serial-b.serial)[0];
  }
  sweep(){
    const w=this.w;
    this.queue=this.queue.filter(q=>q.expires>=w.now && (!q.valid || q.valid()));
    // Other channels exist even with the receiver tuned elsewhere.
    // Their actors must make progress, without leaking to the speaker.
    for(const q of this.queue.filter(q=>q.at<=w.now && q.station!==w.station)){
      const index=this.queue.indexOf(q);
      if(index<0)continue;
      this.queue.splice(index,1);
      if(q.own || q.valid&&!q.valid())continue;
      q.begin?.();
      if(q.end)w.after(this.duration(q),()=>q.end());
    }
  }
  duration(line){return Math.max(1.45,line.text.split(/\s+/).length*.315+.4);}
  // The caller owns playback and calls finish() on audio completion. This
  // keeps a slow decode, muted mode, fast voice or pause from talking over
  // the next pilot. The test driver uses the same start/finish interface.
  take(){
    const w=this.w;
    if(this.busy || w.done || w.now<this.gapUntil)return null;
    this.sweep();
    const q=this.due;
    if(!q)return null;
    this.queue.splice(this.queue.indexOf(q),1);
    this.active=q;
    this.begin(q);
    this.log(q);
    return q;
  }
  begin(q){
    const w=this.w;
    if(q.own){
      const cs=w.cs;
      const compact=this.canShort && w.contact && !q.key.endsWith(".sayFull");
      q.address=compact?cs.abbrevSpoken:cs.fullSpoken;
      if(compact)this.short=true;
      q.text=q.address+", "+q.text;
      w.contact=true;
    }
    q.time=w.now;
    q.begin?.();
    if(q.own && !q.repeat && q.tag==="order")this.lastOwn=q;
  }
  finish(id){
    const q=this.active;
    if(!q || q.serial!==id)return;
    this.active=null;
    this.gapUntil=this.w.now+.3+this.w.random()*.42;
    if(!this.w.done)q.end?.();
    if(q.own){
      this.burst=0;
      this.reserve(q.priority>=6?3.5:3.9);
    }else if(++this.burst>=2 || this.w.need!=="listen" && !this.w.pending){
      // Yield space between exchanges. A busy channel should teach timing,
      // not make a three-way exchange impossible for a new student.
      this.reserve(this.w.need==="listen"?1.25:2.65);
      this.burst=0;
    }
    this.w.changed();
  }
  log(q){
    const {text,key,speaker,station,own,target,address,serial,slow}=q;
    const entry={time:this.w.now,text,key,speaker,station,own,target,address,serial,slow,actor:q.who?.id};
    this.received.push(entry);
    if(this.received.length>180)this.received.shift();
    this.w.changed();
    return entry;
  }
  key(){
    if(this.busy || this.w.done)return false;
    this.keyed=true;
    this.atKey=this.w.snapshot();
    return true;
  }
  unkey(gap=.38){
    this.keyed=false;
    this.atKey=null;
    this.gapUntil=Math.max(this.gapUntil,this.w.now+gap);
  }
  transmit(text){
    this.unkey();
    this.window=0;
    return this.log({speaker:"You",text,key:"pilot",station:this.tuned,serial:++this.serial});
  }
}
