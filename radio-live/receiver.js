import {advanceTravel} from "./travel-clock.js?v=90d7710226";
import {radioIDs,selectCall,disputedDigits} from "./identity.js?v=90d7710226";
import {warmLanguage,suspendLanguage,onlineRadio,classify} from "./service.js?v=90d7710226";
import {sameAnswer} from "./replies.js?v=90d7710226";
import {stationHesitation} from "../radio/js/radio-lexicon.js?v=90d7710226";
import {incompleteCheckIn} from "./guidance.js?v=90d7710226";
import {examplePauses} from "./example.js?v=90d7710226";
import {createRadioAudio} from "../radio/js/audio.js?v=90d7710226";
import {radioVoice} from "./voice-setup.js?v=90d7710226";
import {radioParts} from "./channel.js?v=90d7710226";
import {decodeTake} from "./clip-time.js?v=90d7710226";
import {transmissionSeconds,voiceSpeed} from "./airtime.js?v=90d7710226";
import {overlapGate} from "../radio/js/overlap.js?v=90d7710226";

function bareStation(words,metro){
  const name=metro?/^summit(?: metro)? (?=ground |tower )/:/^liberty (?=ground |tower )/;
  return words.replace(stationHesitation,"").replace(name,"");
}
function sameMeaning(w,parsed,choice){
  const other=w.preview(choice,true);
  return Object.keys(other).length===Object.keys(parsed).length&&
    Object.keys(parsed).every(k=>Object.hasOwn(other,k)&&other[k]===parsed[k]);
}

// A first call can start with "Summit Tower" or simply "Tower" in
// the recognizer's options. Keep the best reading verbatim. The
// controller name, full registration and entire rest of the call
// have to agree, including the student's self-identification.
function sameCheckIn(w,parsed,text,choices){
  if(!w.com.onChannel||!choices?.length||w.contact||w.pending||parsed.issue||
      !["ground","tower"].includes(w.station)||!["KSQM","KSQX"].includes(w.field.id))return false;
  const first={ramp:"groundStart",clear:"metroTaxi",exitReport:"exitReport",exitGround:"exitGround",departure:"depart",report:"report",inbound:"inbound"};
  if(!Object.hasOwn(first,w.need))return false;
  if(parsed.act!==first[w.need]&&!(parsed.act==="service"&&parsed.line==="goAhead"))return false;
  const clean=t=>bareStation(t.trim().toLowerCase(),w.field.metro);
  const whole=clean(text);
  return whole.startsWith(w.station+" ")&&choices.every(t=>clean(t)===whole&&sameMeaning(w,parsed,t));
}

// Four five and forty-five can describe the same 45° entry. Match
// only that phrase on a CTAF arrival. Even a one-word disagreement
// anywhere else (position, traffic side, runway, plan, ID) goes to review.
function samePatternEntry(w,parsed,text,choices){
  if(!w.com.onChannel||w.field.tower||w.need!=="inbound"||w.entry?.overhead||
      w.pending||parsed.act!=="inbound"||!choices?.length)return false;
  const entry=/\b(inbound for the )(?:four|forty) five( to (?:left|right) downwind)\b/;
  const normalize=s=>s.replace(entry,"$1forty five$2");
  return entry.test(text)&&choices.every(t=>normalize(t)===normalize(text)&&sameMeaning(w,parsed,t));
}

// The offline vocabulary can split “Summit” into “um at” and
// “north ramp” into “north northwest ramp”. Compare the complete
// readings. Never choose a different transcript or repair a runway,
// taxiway, callsign, crossing, hold, or direction of flight.
export function sameSummitRequest(w,parsed,text,choices){
  if(!w.field.metro||!w.com.onChannel||!choices?.length||parsed.issue)return false;
  const ramp=w.northRamp&&w.need==="ramp"&&parsed.act==="groundStart"&&parsed.atRamp;
  const tower=w.own.phase==="hold"&&w.need==="departure"&&parsed.act==="depart";
  const bravo=w.need==="exitReport"&&parsed.act==="exitReport"||w.need==="exitGround"&&parsed.act==="exitGround";
  const parking=w.need==="clear"&&parsed.act==="metroTaxi"&&!parsed.back||bravo;
  const order=w.surfaceRoute?.issued;
  const home=w.need==="taxiRead"&&parsed.act==="taxiCopy"&&order?.parking&&
    w.surfaceRoute.kind==="home"&&order.key===parsed.key&&!order.hold;
  // “Turn right Mike” and “turn right on Mike” are the same
  // single turn. Keep every taxiway, hold and runway word intact.
  const turn=w.need==="taxiRead"&&parsed.act==="taxiCopy"&&order?.route?.length===1&&
    order.key===parsed.key&&order.turns?.[0]&&!order.cross&&/^turn (?:right|left) /i.test(text);
  if(!ramp&&!tower&&!parking&&!home&&!turn)return false;
  const north=/\bnorth ramp\b/;
  const first=text.trim().toLowerCase();
  // Only a fully correct last leg whose best reading names the actual
  // destination can pass. There is no “northwest ramp” at Summit.
  if((home||bravo)&&!north.test(first))return false;
  if(parking&&![first,...choices].some(t=>north.test(t)))return false;
  const normalize=t=>{
    let words=t.trim().toLowerCase();
    if(turn)words=words.replace(/^(turn (?:left|right)) on /,"$1 ");
    if(!home&&!turn)words=bareStation(words,true);
    if(!tower&&(!turn||home))words=words.replace(/\b(?:(?:north )?northwest(?:bound)?|northwest north) ramp\b/g,"north ramp");
    return words;
  };
  const clean=normalize(first);
  if(ramp||parking){
    if(!(w.need==="exitReport"?/^tower /:/^ground /).test(clean)||!north.test(clean))return false;
  }else if(tower&&!/^tower /.test(clean))return false;
  return choices.every(t=>{
    if(normalize(t)!==clean)return false;
    // Even a seemingly minor extra “north” can change a parsed
    // departure request. Require the same intent and all its fields.
    return sameMeaning(w,parsed,t);
  });
}

// Shared by the receiver and offline simulator replay. Include longer
// apparent agreements so a hesitant answer can be questioned in time.
export function inspectCall(w,call,voice){
  let sentence,review=false;
  const local=w.preview(call,voice,{inspect:(text,check)=>{sentence=text;review=check;}});
  const use=!!(sentence&&(local.issue||local.understood||local.act==="departureCheck"||
      local.act==="groundStart"||local.act==="released"||review==="clarify"||review&&local.act!=="repeat"));
  return {sentence,local,use};
}

// Only one live transmission, mic capture, stepped-on call or log replay
// owns the audio at a time. Late async completions have no authority.
export class Receiver {
  constructor(prefs,ui){
    this.prefs=prefs;
    this.ui=ui;
    this.audio=createRadioAudio();
    this.input=radioVoice();
    this.input.activate?.();
    this.generation=0;
    this.paused=true;
    this.state="";
    this.fallback=0;
    this.lost=false;
    this.input.watch(()=>{ui.changed();this.onVoiceChange?.();});
  }
  setFlight(flight){
    this.pause();
    this.playhead=null;
    this.flight=flight;
    this.w=flight.world;
    this.w.air.receiverTime=(w,q)=>transmissionSeconds(w,q,this.prefs.rate);
    this.gate=overlapGate(this.w.random);
    this.lost=false;
    this.audio.resetTrafficVoices(this.w.seed);
  }
  get voice(){return this.input.ready&&!this.input.denied;}
  get waiting(){return !!this.reading&&performance.now()-this.readStarted>=1500;}
  get muted(){return this.audio.isMuted();}
  pause(){
    suspendLanguage();
    this.paused=true;
    this.generation++;
    this.audio.stop();
    this.reading?.abort();
    this.reading=null;
    this.input.cancel();
    this.audio.setMicActive(false);
    if(this.w?.air.keyed)this.w.air.unkey();
    this.state="";
    this.fallback=0;
  }
  resume(){
    this.paused=false;
    this.audio.unlock();
    if(!this.flight.monitoring)warmLanguage();
    if(this.prefs.overlap!=="off"&&!this.muted)this.audio.prepareOverlap()?.catch(()=>{});
    if(this.w.air.active)this.receive(this.w.air.active);
  }
  mute(next){
    this.audio.setMuted(next);
    if(!next)this.audio.unlock();
    if(!this.paused&&this.w.air.active)this.receive(this.w.air.active);
    this.ui.changed();
  }
  tune(id){
    const station=this.flight.com.find(id);
    if(!station||station.id===this.w.tuned||this.w.done)return false;
    // Cancel the old mic/decoder before switching. Its final transcript or
    // playback promise cannot transmit or finish a call on a new channel.
    const speaking=!!this.state;
    if(speaking)this.cancel();
    ++this.generation;
    this.fallback=0;this.lost=false;
    this.audio.stop();
    if(!this.paused)this.audio.unlock();
    if(!this.flight.changeStation(id))return false;
    if(speaking)this.ui.alert("Frequency changed. Your transmission stopped.",4);
    this.ui.changed();
    return true;
  }
  playExample(text,example){
    // Only the paused help sheet can demonstrate a pilot reply. Don't
    // key the mic, log a transmission or run a clearance callback.
    if(!this.paused||!example?.length)return Promise.resolve({spoken:false});
    return this.audio.speak({text,role:"pilot",recordingOnly:true,volume:this.prefs.volume,
      clean:true,speed:Math.min(1,this.prefs.rate),frequencyTake:{example,pauses:examplePauses(text,example),decode:decodeTake}});
  }
  play(q,onStart,offset=q.offset,rate=this.prefs.rate){
    const w=this.w,source=q.origin||w.air.book.get(q.key);
    if(source?.station===this.w.observation.station&&!source.take&&!q.voiceClip&&!this.muted){
      return this.audio.speak({role:source.role,text:source.tts,recordingOnly:true,realism:"real",
        volume:this.prefs.volume,clean:this.prefs.clean,speed:rate,onStart,playbackOffset:offset});
    }
    const parts=radioParts(w.field,q);
    if(!source||!parts.id||this.muted)return Promise.resolve({spoken:false});
    return this.audio.speak({role:source.role,text:q.text,recordingOnly:true,realism:"live",
      clean:this.prefs.clean,volume:this.prefs.volume*(source.who?.89:1),
      controllerVoice:q.voice||source.voice,transmitter:source.who||null,
      speed:voiceSpeed(q,rate),onStart,frequencyTake:{...parts,offset,decode:decodeTake}});
  }
  receive(q){
    const w=this.w,air=w.air,serial=++this.generation;
    this.fallback=0;
    const valid=()=>serial===this.generation&&!this.paused&&q===air.active;
    // Help freezes the simulation clock. A mute switch keeps it running.
    // Resume from the last audible position in both cases, without
    // changing q.offset (the part missed by tuning in late). A retune
    // gives even the same transmission a new serial and a fresh offset.
    const prev=this.playhead;
    const same=prev?.call===q&&prev.serial===q.serial;
    const offset=same?(prev.started?Math.max(prev.offset,w.now-q.time):prev.offset):q.offset||0;
    const rate=same?prev.rate:this.prefs.rate;
    const head=this.playhead={call:q,serial:q.serial,offset,rate,started:false};
    const start=seconds=>{
      if(!valid()||!seconds)return;
      head.started=true;
      q.seconds=seconds;
      q.time=w.now-offset;
      const source=w.com.remote?.world;
      if(q.remote&&source?.air.active){
        source.air.active.seconds=seconds;
        source.air.active.time=source.now-offset;
      }
    };
    const fallback=()=>{
      if(!valid())return;
      if(!this.muted)this.lost=true;
      if(!head.started)start(q.seconds??air.duration(q));
      this.fallback=w.now+Math.max(.05,air.remaining(q));
      this.ui.changed();
    };
    if(this.muted){fallback();return;}
    this.play(q,start,offset,rate).then(res=>{
      if(!valid())return;
      if(!res?.spoken){fallback();return;}
      this.lost=false;
      air.finish(q.serial);
      this.ui.changed();
    },fallback);
    this.ui.changed();
  }
  advance(delta,typing){
    if(this.paused)return;
    const w=this.w,air=w.air;
    // Listening, transmitting and readbacks always run at real speed.
    // Compress only an empty stretch of travel, if explicitly requested.
    // A released PTT should be evaluated at the point the student
    // spoke, without charging the pilot for speech recognition latency.
    if(this.waiting||(w.runwayConflict||w.canRecoverLanding)&&this.state==="reading")return;
    advanceTravel(this.flight,delta,this.state||typing,this.prefs.fast);
    if(w.done)return;
    if(air.active&&this.fallback&&w.now>=this.fallback){
      air.finish(air.active.serial);
      this.fallback=0;
    }
    const next=air.take();
    if(next)this.receive(next);
  }
  key(){
    const w=this.w,air=w.air;
    if(this.paused||this.w.receivingWeather||this.flight.monitoring||this.state||w.done||w.radioLocked)return false;
    this.audio.unlock();
    if(!air.key()){
      this.ui.alert("Frequency busy. Wait for a gap.",2.4);return false;
    }
    // There must actually be a second pilot trying to get on this
    // channel. Calling late or asking a question is never itself an error.
    const source=w.com.source;
    const rival=source.air.queue.find(q=>q.station===source.tuned&&q.who&&!q.own&&source.air.canStart(q)&&q.at<=source.now+.87&&q.expires>source.now&&(!q.valid||q.valid()));
    if(!this.muted&&rival&&this.gate(this.prefs.overlap,rival.serial,w.calls)){
      const playback=this.audio.playOverlap(this.prefs.volume*.74);
      if(playback){
        const token=++this.generation;
        this.state="blocked";
        w.note("Blocked transmission","Another pilot keyed up at the same time. Your call didn’t get through.");
        this.ui.changed();
        const release=()=>{
          if(token!==this.generation)return;
          this.state="";air.unkey();
          this.ui.alert("Blocked transmission. Listen, then try again.",5);
          this.ui.changed();
        };
        playback.then(release,release);
        return false;
      }
    }
    this.ui.alert("");
    return true;
  }
  // Only a keyed, on-frequency flight transmission is eligible. The mic
  // test, phonetics and private Help rehearsal all stay on the device.
  secondReading(call,voice){
    if(this.paused||!this.w.air.keyed||!this.w.com.onChannel||!onlineRadio)return;
    const {sentence,use}=inspectCall(this.w,call,voice);
    if(!use)return;
    const controller=this.reading=new AbortController();
    this.readStarted=performance.now();
    const showWait=setTimeout(()=>{if(this.reading===controller)this.ui.changed();},1510);
    const answer=classify(sentence,controller.signal).finally(()=>{
      clearTimeout(showWait);
      if(this.reading===controller)this.reading=null;
    });
    return {sentence,answer};
  }
  send(words,voice=false,onSent){
    const text=words.trim();
    if(!text||!voice&&!this.key())return false;
    return this.processCall(text,voice,onSent);
  }
  processCall(text,voice,onSent){
    // Keep the PTT snapshot until dispatch. Changing frequency, pausing
    // or starting a different flight invalidates any outstanding answer.
    const call=text.slice(0,490),reading=this.secondReading(call,voice);
    if(reading){
      const token=this.generation,world=this.w,visit=world.com.visit;
      this.state="reading";
      this.ui.changed();
      reading.answer.then(result=>{
        if(this.generation!==token||world!==this.w||this.state!=="reading"||this.paused)return;
        this.state="";
        if(world.done||visit!==world.com.visit||!world.air.keyed){
          if(world.air.keyed)world.air.unkey();
          this.ui.changed();return;
        }
        if(!result){
          const snapshot=world.air.atKey;
          world.air.unkey(0);
          // Never substitute the basic parser on a failed online check.
          // Keep this text only in the open prompt. An explicit retry uses
          // the same press-to-talk snapshot, with no new microphone capture.
          this.ui.notRead?.(()=>{
            if(this.w!==world||world.done||world.com.visit!==visit||this.paused||
               this.state||!world.air.key())return false;
            world.air.atKey=snapshot;
            return this.processCall(call,voice,onSent);
          });
          this.ui.changed();
          return;
        }
        if(this.transmit(call,voice,{sentence:reading.sentence,result}))onSent?.();
      });
      return true;
    }
    const sent=this.transmit(text,voice);
    if(sent)onSent?.();
    return sent;
  }
  transmit(text,voice,model){
    const result=this.flight.send(text,{voice,model});
    if(result.busy){this.w.air.unkey();return false;}
    if(result.wrongFrequency)this.ui.alert(result.hint,6);
    if(result.changed)this.ui.alert("The situation changed during your call. Check your position.",5);
    // CTAF has no controller. A short training note belongs off frequency.
    if(result.issue&&!result.changed&&!this.w.incursion&&!this.w.field.tower&&!this.w.runwayConflict){
      const hint=result.hint?.trim();
      this.ui.alert(hint&&hint.length<=148?hint:"Check your last call in Help.",6);
    }
    this.ui.changed();
    return true;
  }
  // The optional, paused rehearsal can flag uncertain words for practice.
  // This never intercepts, replaces or delays a live transmission.
  assessVoice(text,meta,model){
    const w=this.w;
    const parsed=w.com.onChannel?w.preview(text,true,model):{};
    const uncertain=meta?.confidence<.79&&(!!incompleteCheckIn(w,parsed)||
      !sameCheckIn(w,parsed,text,meta.choices)&&!sameSummitRequest(w,parsed,text,meta.choices)&&
      !samePatternEntry(w,parsed,text,meta.choices)&&!sameAnswer(w,parsed,text,meta.choices))||
      parsed.issue&&meta?.choices?.some(t=>!w.preview(t,true).issue);
    return {parsed,uncertain:!!uncertain};
  }
  start(meter){
    if(!this.voice||!this.key())return;
    const token=++this.generation,w=this.w;
    const ids=w.com.onChannel?radioIDs(w):null;
    this.state="opening";this.released=false;
    this.audio.playKeyDown(this.prefs.volume);
    this.audio.setMicActive(true);
    this.ui.changed();
    const valid=()=>token===this.generation&&!this.paused&&!!this.state;
    const failure=reason=>{
      if(!valid())return;
      this.cancel();
      if(this.input.denied)this.ui.alert("Microphone unavailable. You can type your call.",6);
      else{
        w.air.reserve(4);
        this.ui.alert("No clear audio. Hold the mic to try again.",5);
      }
    };
    this.input.start({
      contextual:!!ids,
      airborneCTAF:w.com.active.station==="ctaf"&&w.own.p.ft>5,meter,
      onReady:()=>{
        if(!valid())return;
        this.state="talking";
        if(this.released)this.input.stop();
        this.ui.changed();
      },
      onRelease:()=>{
        if(!valid())return;
        this.state="reading";
        this.audio.setMicActive(false);
        this.audio.playSquelchTail(.09*this.prefs.volume);
        this.ui.changed();
      },
      onError:failure,
      onEnd:(best,_,meta)=>{
        if(!valid())return;
        const text=selectCall(best,meta?.beams,ids)?.trim();
        if(!text||!/[a-z0-9]/i.test(text)){failure();return;}
        // Keep only the uncertainty on this one press of the mic. The
        // release/retune path discards the snapshot and all alternatives
        // stay on the device. CTAF has no controller to ask for an ID.
        const atKey=w.air.atKey;
        if(ids&&atKey&&w.field.tower&&meta?.beams){
          const own=new Set([w.cs.body]);
          if(atKey.air.short)own.add(w.cs.shortChars);
          if(disputedDigits(text,meta.beams,own,meta.groups,meta.endings))atKey.disputedID=text;
        }
        this.state="";
        this.audio.setMicActive(false);
        // PTT release is the send action. Let the station respond to
        // the first transcript, even when the call is incomplete or
        // incorrect. Keep any private keyboard draft out of this call.
        this.send(text,true);
        this.ui.changed();
      }
    }).catch(failure);
  }
  release(){
    if(!["opening","talking"].includes(this.state)||this.released)return;
    this.released=true;
    if(this.state==="talking")this.input.stop();
  }
  cancel(){
    if(!this.state)return;
    this.generation++;
    this.state="";
    this.reading?.abort();
    this.reading=null;
    this.input.cancel();
    this.audio.stop();
    this.audio.setMicActive(false);
    if(this.w.air.keyed)this.w.air.unkey();
    this.ui.changed();
  }
}
