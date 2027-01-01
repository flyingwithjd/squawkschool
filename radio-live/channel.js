import {correctTransmission,correctionTake} from "./self-correction.js?v=557c2abf23";
import {endTurn,mayStart} from "./cadence.js?v=557c2abf23";
import {resolveCall} from "./transmission.js?v=557c2abf23";
import {AirChannel} from "../radio/js/frequency-channel.js?v=557c2abf23";
import {frequencyTakes} from "../radio/data/frequency-audio.js?v=557c2abf23";
import {liveTakes} from "./takes.js?v=557c2abf23";
import {metro} from "./fields.js?v=557c2abf23";
import {addressTraffic,wholeKey} from "./contacts.js?v=557c2abf23";
import {pilotTrack,voiceAddress,addressPause,continuous,castBook} from "./crew.js?v=557c2abf23";
import {flightBook,scriptFor} from "./runway-lines.js?v=557c2abf23";
import {windTakes} from "./wind-takes.js?v=557c2abf23";
import {airlineTakes} from "./airline-takes.js?v=557c2abf23";
import {wakeLines} from "./airline-lines.js?v=557c2abf23";
import {pilotTakes} from "./pilot-takes.js?v=557c2abf23";
import {returnTakes} from "./return-takes.js?v=557c2abf23";
import {groundSafetyTakes} from "./ground-safety-takes.js?v=557c2abf23";
import {deviationTakes} from "./deviation-takes.js?v=557c2abf23";

export function prefixFor({address,voice}){
  return address&&(voiceAddress(voice,address)||windTakes["address/"+voice+"/"+address]);
}

export function takeFor(field,key,call){
  const corrected=correctionTake(call);
  if(corrected)return corrected;
  const safety=call&&(airlineTakes[call.voice+"/"+key]||groundSafetyTakes[call.voice+"/"+key]||pilotTakes[call.voice+"/"+key]||returnTakes[call.voice+"/"+key]);
  if(safety)return safety;
  // A voice, runway or callsign variant must never play the generic
  // recording if the specific take is missing. Weather also passes
  // an explicit take, including legacy ATIS keys without slashes.
  const take=call?call.take:field.ops?scriptFor(field,key)?.take:null;
  const id=field.id+"/"+(take||key);
  if((take||key).includes("/"))return windTakes[id];
  if(field.id===metro.id&&!liveTakes[id]){
    const common="KSQM/"+(take||key);
    return liveTakes[common]??frequencyTakes[common];
  }
  return liveTakes[id]??frequencyTakes[id];
}

// Use one decision for playback, log replay and the silent receiver
// clock. A whole recording already contains the exact spoken ID.
export function radioParts(field,q){
  const parts=spokenParts(field,q);
  if(parts.prefix)parts.pauses=[addressPause(q.voice,parts.address)];
  if(q.lead)parts.lead=q.lead;
  if(q.trail)parts.trail=q.trail;
  return parts;
}
function spokenParts(field,q){
  if(q.phrasing)return pilotTrack(q.voice,q.phrasing)||{};
  if(q.voiceClip)return {id:q.voiceClip,address:q.address,prefix:prefixFor(q)};
  const complete=!q.lead&&!q.trail&&q.address&&continuous(q.voice,q.text);
  if(complete)return {id:complete};
  if(q.wakeBase)return {id:q.wakeBase,address:q.address,prefix:prefixFor(q)};
  const airline=airlineTakes[q.voice+"/"+q.key];
  if(airline)return {id:airline,address:q.address,prefix:prefixFor(q)};
  const safety=groundSafetyTakes[q.voice+"/"+q.key]||pilotTakes[q.voice+"/"+q.key]||returnTakes[q.voice+"/"+q.key];
  if(safety){
    const whole=q.address&&groundSafetyTakes[q.voice+"/"+q.key+"/"+q.address];
    return whole?{id:whole}:{id:safety,address:q.address,prefix:prefixFor(q)};
  }
  if(q.key==="tower.deviation"){
    const base=field.id+"/"+q.voice;
    const whole=q.address&&deviationTakes[base+"/"+q.address];
    return whole?{id:whole}:{id:deviationTakes[base],address:q.address,prefix:prefixFor(q)};
  }
  const whole=!q.lead&&q.address&&windTakes["whole/"+wholeKey(q)];
  if(whole)return {id:whole};
  return {id:takeFor(q.remote?{id:q.remote}:field,q.key,q),address:q.address,prefix:prefixFor(q)};
}

// Attach the advisory only when the controller actually starts speaking.
// A landing clearance can be queued for some time. Taxi, LUAW, option,
// missed approaches and simple parallel traffic never create advisories.
export function attachWake(w,q){
  if(q.station!=="tower"||q.lead||q.trail||q.remote||q.airline||q.who||!w.passengers)return;
  // A listener should hear the same protection for a light airplane
  // ahead of them. A parallel departure has its own runway history.
  const target=q.own?w.own:q.addressee&&w.planes.get(q.addressee.id);
  if(!target||target.actor?.airline)return;
  if(/\b(?:not|never|negative|cancel(?:ed|led)?|disregard|unable|no (?:clearance|takeoff|landing)|isn't|aren't|don't)\b/i.test(q.text))return;
  const takeoff=/\bcleared for takeoff\b/i.test(q.text);
  if(!takeoff&&!/\bcleared to land\b/i.test(q.text))return;
  const event=w.passengers.recent(target.gate?.rw||w.field.rw);
  if(!event)return;
  const first=takeoff&&q.text.startsWith("Summit Tower, ");
  const key="tower.wake"+event.model+event.move+(first?".summit":"");
  const clip=airlineTakes[q.voice+"/"+key],line=wakeLines.get(key);
  if(!line||!clip)return;
  if(takeoff){
    if(first){
      const clearance=q.text.slice("Summit Tower, ".length);
      const take=airlineTakes[q.voice+"/tower.strip."+clearance];
      if(!take)return;
      q.wakeBase=take;q.text=clearance;
    }
    q.lead=clip;
    q.text=line+" "+q.text[0].toUpperCase()+q.text.slice(1);
  }else{
    q.trail=clip;
    q.text+=" "+line;
  }
  q.wake=event;
}

import {draw} from "./random.js?v=557c2abf23";
export {draw};

export class LiveChannel extends AirChannel{
  constructor(w){
    super(w);
    this.alts=new Map();
    this.inProgress=new Map();
    this.nextCarrier=new Map();
    this.breathe=new Map();
    this.missed=null;
    this.turns=new Map();
    this.book=castBook(flightBook(w.field),w.field);
    for(const line of this.book.values()){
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
  pendingCorrection(station=this.tuned){
    // Protect the controller’s answer during the key-up delay. Urgent
    // traffic and readbacks can still finish their exchange first.
    return this.queue.find(q=>q.station===station&&q.own&&q.at<=this.w.now+.85&&
      (q.repeat||q.answer||this.w.repair&&q.tag==="correction")&&(!q.valid||q.valid()));
  }
  repeatDue(station){return !!this.pendingCorrection(station)?.repeat;}
  key(){
    return !this.w.radioLocked&&super.key();
  }
  canStart(q){
    if(q.station==="ctaf"&&q.priority<7){
      if(this.w.runwayConflict)return false;
      // Don't start a routine call that would cover an imminent departure.
      if(this.queue.some(next=>next.tag==="late-departure"&&next.at<this.w.now+this.duration(q)+.8&&next.valid()))return false;
    }
    const event=this.w.incursion;
    if(q.station===event?.station){
      if(event.kind==="ctaf")return event.warning==null&&q.who?.id===event.trafficId&&
        (event.inbound?q.instruction===event.trafficId+".around":q.positionReply);
      return q===this.w.pending&&q.tag==="order";
    }
    // Don't fill the first gap with a routine call or a courtesy
    // "we'll wait". Runway exit and urgent calls retain priority.
    if(this.awaitGoGap&&q.station==="ctaf"&&
       (q.priority<5||q.priority===5&&/\.(?:wait|waitingFor)$/.test(q.instruction)))return false;
    return super.canStart(q)&&mayStart(this,q);
  }
  reserveReport(){
    // The next report can become due during a quiet turn to base
    // or while the pilot is still answering another aircraft. Start
    // the gap from the later of that turn and releasing the mic.
    const w=this.w;
    if(!w.field.tower&&w.now>0&&["on45","giveSpace","overhead","direct","report","base","final","crosswind"].includes(w.need))
      this.reserve(6.5);
  }
  transmit(text){
    if(this.reply?.station===this.tuned)this.reply=null;
    const turned=this.atKey&&this.atKey.need!==this.w.need;
    const entry=super.transmit(text);
    if(turned)this.reserveReport();
    return entry;
  }
  begin(q){
    const replacement=resolveCall(this.w,q);
    if(replacement&&replacement!==q.key){
      const line=this.book.get(replacement);
      if(!line||q.station!==line.station||q.target!==line.target||q.who!==line.who)throw Error("Invalid radio substitution "+replacement);
      Object.assign(q,line,{take:line.take,instruction:line.alternateFor||line.key});
    }
    correctTransmission(this,q);
    attachWake(this.w,q);
    if(!q.airline)addressTraffic(this.w,q);
    // Keep the rest of the frequency at its usual pace. Freeze this
    // choice on the actual transmission, including retunes and replays.
    if(q.own&&this.studentPilot&&q.station===this.w.station&&q.priority<9)q.studentPilot=true;
    if(q.station==="ctaf"&&q.who){
      const a=this.w.planes.get(q.who.id);
      if(a?.phase==="final"){
        a.lastFinal=this.w.now;
        if(this.w.frame.finalMiles(a.p)<=.6)a.mile=true;
      }
    }
    if(q.tag!=="courtesy"){
      const previous=this.short;
      super.begin(q);
      if(q.own){
        // A repeat may use a different recording as traffic changes.
        // Link it to this order without replacing the order or its ID.
        if(q.repeat&&!q.partial&&this.lastOwn?.station===q.station)q.repeatOf=this.lastOwn.serial;
        // Starting an unmonitored transmission must not unlock the
        // short form in Help, the evaluator or the next readback.
        q.shortID=this.short&&q.address===this.w.cs.abbrevSpoken;
        this.short=previous;
        if(q.key.endsWith(".sayFull"))this.short=this.w.contact=false;
      }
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
    if(station!==this.tuned){
      if(!super.tune(station))return false;
      this.studentPilot=false;
      return true;
    }
    this.studentPilot=false;
    this.w.station=station;
    this.lastOwn=this.missed=null;
    this.short=false;
    this.w.changed();
    return true;
  }
  put(key,options={}){
    // Keep the original instruction, including the wind observation,
    // on "say again" and replay.
    const base=this.book.get(key)?.key||key,choices=this.alts.get(base);
    let selected=base;
    // When the pilot already gave a bearing, ask about staying vs.
    // leaving. A suggested destination (the practice area) is a new plan.
    const clarifyPlan=base==="tower.askLocal"&&this.w.departureCheck?.ask==="askLocal";
    if(!options.repeat&&choices&&!clarifyPlan){
      const {count=0,last}=this.turns.get(base)||{};
      // “In the pattern” only makes sense on a pattern leg. A pilot
      // holding short or crossing the field can still be asked where.
      const inPattern=base==="tower.position"&&this.w.own.p.ft>0&&
        ["upwind","crosswind","downwind","base","final"].includes(this.w.own.phase);
      const pool=choices.filter(item=>item!==last&&(item!=="tower.sayLeg"||inPattern));
      selected=pool[Math.floor(draw(this.w,base,count)*pool.length)];
      this.turns.set(base,{count:count+1,last:selected});
    }
    const q=super.put(selected,options);
    // At a busy airport a single route and readback can take longer
    // than the default 12 seconds. Keep an answer through that gap.
    // The next student transmission, a new instruction, a change of
    // need or a retune cancels it. Never revive it on a later visit.
    if(q.tag==="correction"&&!q.repeat&&/\.(?:active|radio|wind[012]|altimeter|goAhead|hello[012])$/.test(base)){
      const visit=this.w.com?.visit,valid=q.valid;
      q.answer=true;
      q.expires=Infinity;
      q.valid=()=>this.w.com?.visit===visit&&(!valid||valid());
    }
    // A pilot asks for the wording they just heard. Replay the same
    // recording while retaining the underlying instruction, even when
    // the first call used an alternate phrase.
    q.instruction=options.repeat&&q.alternateFor||base;
    return q;
  }
  // On a receiver change the transmitter keeps talking. Keep its actual
  // clock, callbacks and readback intact, independent of the speaker.
  duration(q){
    return this.receiverTime?.(this.w,q)??super.duration(q);
  }
  park(q){
    q.seconds??=this.duration(q);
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
      const serial=this.serial;
      if(!w.done)q.end?.();
      // Frequency selection changes the speaker, not the controller’s
      // turn or the pause between exchanges on the other channel.
      endTurn(this,q,serial,draw);
    }
    const other=new Map();
    this.queue=this.queue.filter(q=>q.expires>=w.now&&(!q.valid||q.valid()));
    for(const q of this.queue){
      // The satellite ramps generate several staggered departures.
      // After waiting through a normal exchange, the local pilot
      // competes by request time with those departures. Readbacks,
      // runway exits and handoffs still take precedence.
      if(w.field.metro&&q.station==="ground"&&q.who&&q.priority===2&&w.now-q.at>=28)
        q.priority=3;
      // At a non-towered field the ramp and the runway exit share a
      // taxiway. A ramp call may have waited a long time for a gap.
      // A student waiting at the exit for this pilot to pass must
      // leave room on frequency for the pilot to announce the taxi.
      if(q.at<=w.now&&q.station==="ctaf"&&q.who&&/\.taxiV?$/.test(q.instruction)&&
         [w.own,...w.planes.values()].some(a=>a.phase==="final"&&a.remaining<22||
           a.phase==="clear"&&!(a===w.own&&w.taxiQueue)||
           a.phase==="rollout"||a.phase==="parking"))q.at=w.now+.8;
      // Keep the end of the base report and the controller's answer
      // together. In particular, don't start a 15-second intersection
      // exchange in the fraction of a second before a landing clearance.
      // Pilot readbacks and urgent calls keep their normal priority.
      // Protect the final even when the inbound or transition request
      // is finished and only Tower's answer is queued. Both airports
      // can keep these pilots circling outside the Delta.
      if(q.at<=w.now&&q.station==="tower"&&
          (/\.(?:toTower\.(?:inbound\w+|transit|fromNorth)|fromTower\.(?:joinPattern|enter(?:South)?))$/.test(q.instruction)||
           w.field.metro&&/\.(?:toTower\.(?:windCheck|intersection)|fromTower\.launchStrip)$/.test(q.instruction))&&
          ((w.own.phase==="base"||w.own.phase==="final")&&!w.accepted||
            [...w.planes.values()].some(a=>a.phase==="base"&&!a.authorized||a.phase==="final"&&(!a.authorized||a.balk))))
        q.at=w.now+.45;
      if(q.station===this.tuned||q.at>w.now||this.inProgress.has(q.station)||w.now<this.nextCarrier.get(q.station))continue;
      if(!mayStart(this,q))continue;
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
    if(q.own&&q.station==="ground"&&q.tag==="order")entry.groundOrder=true;
    if(q.studentPilot)entry.studentPilot=true;
    entry.take=q.take;entry.voice=q.voice;
    if(q.phrasing)entry.phrasing=q.phrasing;
    if(q.voiceClip)entry.voiceClip=q.voiceClip;
    if(q.wake)Object.assign(entry,{wake:q.wake,lead:q.lead,trail:q.trail,wakeBase:q.wakeBase});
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
    const active=this.active,event=this.w.incursion;
    if(event?.kind==="ctaf"&&active?.serial===id&&active.station==="ctaf"&&
       active.who?.id===event.trafficId&&!active.offset&&!active.remote){
      event.reactionSerial=id;
      event.warning=this.w.now;
    }
    // The log clips the opening for any nonzero offset. Only hearing
    // the complete call can resolve a missed order or authorize a new ID.
    if(active?.own&&active.serial===id&&!active.offset){
      const repeated=active.repeatOf!=null&&active.repeatOf===this.lastOwn?.serial;
      if(active===this.lastOwn||repeated)this.missed=null;
      // Once the student hears the clearance again, use the normal
      // response window for this order. Keep any previous reminder.
      const route=this.w.surfaceRoute;
      if(repeated&&this.w.need==="taxiRead"&&route?.copying&&route.copying===route.issued)
        route.copying=null;
      if(active.station===this.w.station&&active.shortID)this.short=true;
    }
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
