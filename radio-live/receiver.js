import {createRadioAudio} from "../radio/js/audio.js?v=bd57d5d5b4";
import {pilotSpeech} from "../radio/js/pilot-speech.js?v=bd57d5d5b4";
import {takeFor} from "./channel.js?v=bd57d5d5b4";
import {decodeTake} from "./clip-time.js";
import {overlapGate} from "../radio/js/overlap.js?v=bd57d5d5b4";

// The offline decoder may split “Summit” into “um at”. Accept that
// variation on a request from the north ramp or the departure hold
// only when every other word agrees. Never bypass a readback review.
export function sameSummitRequest(w,parsed,text,choices){
  if(!w.field.metro||!w.com.onChannel||!choices?.length)return false;
  const ramp=w.northRamp&&w.need==="ramp"&&parsed.act==="groundStart"&&parsed.atRamp;
  const tower=w.own.phase==="hold"&&w.need==="departure"&&parsed.act==="depart";
  if(!ramp&&!tower)return false;
  const normalize=t=>t.trim().toLowerCase()
    .replace(/^(?:um(?: at)?|seven|summit(?: metro)?) (?=ground |tower )/,"")
    .replace(/\bnorthwest(?:bound)? ramp\b/g,"north ramp");
  const first=normalize(text);
  return (ramp?/^ground /.test(first)&&/\bnorth ramp\b/.test(first):/^tower /.test(first))&&
    choices.every(t=>normalize(t)===first);
}

// Only one live transmission, mic capture, stepped-on call or log replay
// owns the audio at a time. Late async completions have no authority.
export class Receiver {
  constructor(prefs,ui){
    this.prefs=prefs;
    this.ui=ui;
    this.audio=createRadioAudio();
    this.input=pilotSpeech();
    this.generation=0;
    this.paused=true;
    this.state="";
    this.fallback=0;
    this.lost=false;
    this.input.watch(()=>{ui.changed();this.onVoiceChange?.();});
  }
  setFlight(flight){
    this.pause();
    this.flight=flight;
    this.w=flight.world;
    this.gate=overlapGate(this.w.random);
    this.lost=false;
    this.audio.resetTrafficVoices(this.w.seed);
  }
  get voice(){return this.input.ready&&!this.input.denied;}
  get muted(){return this.audio.isMuted();}
  pause(){
    this.paused=true;
    this.generation++;
    this.audio.stop();
    this.input.cancel();
    this.audio.setMicActive(false);
    if(this.w?.air.keyed)this.w.air.unkey();
    this.state="";
    this.fallback=0;
  }
  resume(){
    this.paused=false;
    this.audio.unlock();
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
      clean:true,speed:Math.min(1,this.prefs.rate),frequencyTake:{example,decode:decodeTake}});
  }
  play(q,onStart){
    const w=this.w,source=q.origin||w.air.book.get(q.key);
    if(source?.station===this.w.observation.station&&!source.take&&!this.muted){
      return this.audio.speak({role:source.role,text:source.tts,recordingOnly:true,realism:"real",
        volume:this.prefs.volume,clean:this.prefs.clean,speed:this.prefs.rate});
    }
    const id=takeFor(q.remote?{id:q.remote}:w.field,source?.take||q.key);
    if(!source||!id||this.muted)return Promise.resolve({spoken:false});
    return this.audio.speak({role:source.role,text:q.text,recordingOnly:true,realism:"real",
      clean:this.prefs.clean,volume:this.prefs.volume*(source.who?.89:1),controllerVoice:"James",
      speed:q.slow?.76:this.prefs.rate,onStart,frequencyTake:{id,address:q.address,offset:q.offset}});
  }
  receive(q){
    const w=this.w,air=w.air,serial=++this.generation;
    this.fallback=0;
    const valid=()=>serial===this.generation&&!this.paused&&q===air.active;
    const fallback=()=>{
      if(!valid())return;
      if(!this.muted)this.lost=true;
      this.fallback=w.now+Math.max(.05,(q.seconds??air.duration(q))-(q.offset||0));
      this.ui.changed();
    };
    if(this.muted){fallback();return;}
    this.play(q,seconds=>{
      if(!valid()||!seconds)return;
      q.seconds=seconds;
      q.time=w.now-(q.offset||0);
      const source=w.com.remote?.world;
      if(q.remote&&source?.air.active){
        source.air.active.seconds=seconds;
        source.air.active.time=source.now-(q.offset||0);
      }
    }).then(res=>{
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
    const quiet=w.com.onChannel&&!air.busy&&!w.pending&&!w.question&&!w.canChoose&&w.need==="listen"&&!typing&&!w.repair;
    this.flight.tick(delta*(quiet&&this.prefs.fast&&!this.flight.monitoring?3:1));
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
    if(this.paused||this.w.receivingWeather||this.flight.monitoring||this.state||w.done)return false;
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
  send(words,voice=false){
    const text=words.trim();
    if(!text||!voice&&!this.key())return false;
    const result=this.flight.send(text,{voice});
    if(result.busy){this.w.air.unkey();return false;}
    if(result.wrongFrequency)this.ui.alert(result.hint,6);
    if(result.changed)this.ui.alert("The situation changed during your call. Check your position.",5);
    if(result.issue&&!this.w.field.tower)this.ui.alert("Check your transmission in Help.",5);
    this.ui.changed();
    return true;
  }
  // Use one confidence rule in the paused rehearsal and on COM. Preview
  // is read-only. Never choose a more convenient alternative transcript.
  assessVoice(text,meta){
    const w=this.w;
    const parsed=w.com.onChannel?w.preview(text,true):{};
    const uncertain=meta?.confidence<.79&&!sameSummitRequest(w,parsed,text,meta.choices)||
      parsed.issue&&meta?.choices?.some(t=>!w.preview(t,true).issue);
    return {parsed,uncertain};
  }
  start(meter){
    if(!this.voice||!this.key())return;
    const token=++this.generation,w=this.w;
    this.state="opening";this.released=false;
    this.audio.playKeyDown(this.prefs.volume);
    this.audio.setMicActive(true);
    this.ui.changed();
    const valid=()=>token===this.generation&&!this.paused&&!!this.state;
    const failure=()=>{
      if(!valid())return;
      this.cancel();
      if(this.input.denied)this.ui.edit("","Microphone unavailable. Type your call instead.");
      else this.ui.alert("No clear audio. Hold the mic while you speak or type your call.",6);
    };
    this.input.start({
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
      onEnd:(best,alternatives,meta)=>{
        if(!valid())return;
        const text=best?.trim();
        if(!text){failure();return;}
        this.state="";
        this.audio.setMicActive(false);
        const {uncertain}=this.assessVoice(text,meta);
        if(uncertain){
          w.air.unkey();
          this.ui.edit(text,"Check what the mic heard. Edit and send, or try the mic again.");
        }else this.send(text,true);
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
    this.input.cancel();
    this.audio.stop();
    this.audio.setMicActive(false);
    if(this.w.air.keyed)this.w.air.unkey();
    this.ui.changed();
  }
}
