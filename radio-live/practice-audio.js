import {practiceFormat} from "./phonetics.js?v=6800e5bb3c";

// Both warmups are independent of the flight receiver and its network.
// Voice input and replay live in the currently open dialog only.
export class Take {
  constructor(rate){
    this.rate=rate;
    this.frames=[];
    this.samples=this.voiced=this.trailing=this.level=0;
    this.floor=.0006;
    this.peak=0;
    this.clipped=0;
  }
  push(pcm){
    let power=0,peak=0;
    for(const v of pcm){power+=v*v;peak=Math.max(peak,Math.abs(v));}
    const rms=Math.sqrt(power/pcm.length);
    this.level=Math.max(this.level*.78,Math.max(0,Math.min(1,(20*Math.log10(rms+.0001)+58)/48)));
    const duration=pcm.length/this.rate;
    const high=rms>Math.max(.0036,this.floor*2.85);
    this.frames.push(pcm);
    this.samples+=pcm.length;
    if(high){
      this.voiced+=duration;this.trailing=0;
      this.peak=Math.max(this.peak,peak);
      if(peak>=.996)this.clipped+=duration;
    }else if(this.voiced>0){
      this.trailing+=duration;
    }else this.floor=.92*this.floor+.08*Math.min(.008,rms);
    if(this.voiced<.1&&this.trailing>.23){
      this.voiced=this.trailing=this.clipped=this.peak=0;
    }
    if(!this.voiced){
      while(this.frames.length>1&&this.samples>this.rate*.32)this.samples-=this.frames.shift().length;
      return;
    }
    if(this.voiced>=.1&&this.trailing>=1.12 || this.samples>=this.rate*14)return this.finish();
  }
  finish(){
    if(this.voiced<.10)return;
    const n=this.samples-Math.max(0,Math.floor(this.rate*(this.trailing-.25)));
    const out=new Float32Array(n);
    let i=0;
    for(const block of this.frames){
      if(i>=n)break;
      out.set(block.subarray(0,n-i),i);
      i+=block.length;
    }
    return {source:out,rate:this.rate,clipped:this.clipped>.14,peak:this.peak,seconds:n/this.rate};
  }
}

// Each press owns a separate stream. If a permission prompt resolves
// after Stop, navigation or a second attempt, release it immediately.
export function microphone({onTake,onLevel,onPause,onReady}){
  let active=true,stream,node,source,context,mute,buffer,idle,opening,hold=false;
  function stop(){
    if(!active)return;
    active=false;
    clearTimeout(idle);clearTimeout(opening);
    if(node?.port){node.port.onmessage=null;node.port.close();}
    if(node)node.onaudioprocess=null;
    source?.disconnect();node?.disconnect();mute?.disconnect();
    stream?.getTracks().forEach(t=>t.stop());
    context?.close().catch(()=>{});
    buffer=null;
  }
  function finish(reason){
    if(active){stop();onPause(reason);}
  }
  function limit(){
    clearTimeout(idle);
    idle=setTimeout(()=>finish("quiet"),30000);
  }
  function listen(){
    if(!active||!context)return;
    buffer=new Take(context.sampleRate);
    hold=false;
    limit();
  }
  function deliver(take){
    if(!active||hold||!take)return;
    hold=true;clearTimeout(idle);
    buffer=null;
    onTake(take);
  }
  function frame(data){
    if(!active||hold||!buffer)return;
    const before=buffer.voiced;
    const take=buffer.push(data);
    if(!before&&buffer.voiced)limit();
    onLevel(buffer.level,buffer.voiced>.13);
    if(take)deliver(take);
  }
  async function open(){
    try{
      if(!navigator.mediaDevices?.getUserMedia||!globalThis.AudioContext)throw {name:"Unsupported"};
      opening=setTimeout(()=>finish("permission"),30000);
      context=new AudioContext();
      const resume=context.resume();
      const obtain=navigator.mediaDevices.getUserMedia({audio:{channelCount:1,noiseSuppression:true,echoCancellation:true}});
      obtain.then(s=>{if(!active)s.getTracks().forEach(t=>t.stop());else stream=s;},()=>{});
      await Promise.all([obtain,resume]);
      if(!active)return;
      const track=stream.getAudioTracks()[0];
      if(!track||track.readyState==="ended")return finish("ended");
      track.addEventListener("ended",()=>finish("ended"),{once:true});
      source=context.createMediaStreamSource(stream);
      mute=context.createGain();mute.gain.value=0;
      if(context.audioWorklet&&globalThis.AudioWorkletNode){
        try{
          await context.audioWorklet.addModule(new URL("./mic-frames.js",import.meta.url));
          if(!active)return;
          node=new AudioWorkletNode(context,"squawk-mic-frames");
          node.port.onmessage=e=>frame(e.data);
        }catch{ /* Older WebKit builds can still supply PCM through the legacy node. */ }
      }
      if(!active)return;
      if(!node){
        if(!context.createScriptProcessor)return finish("Unsupported");
        node=context.createScriptProcessor(2048,1,1);
        node.onaudioprocess=e=>frame(e.inputBuffer.getChannelData(0).slice());
      }
      source.connect(node);node.connect(mute);mute.connect(context.destination);
      clearTimeout(opening);
      listen();onReady();
    }catch(e){finish(e.name||"error");}
  }
  open();
  return {stop,listen,finish:()=>deliver(buffer?.finish())};
}

export async function resample({source,rate}){
  if(rate===16000)return source.slice();
  const ctx=new OfflineAudioContext(1,Math.ceil(source.length*16000/rate),16000);
  const clip=ctx.createBuffer(1,source.length,rate);
  clip.copyToChannel(source,0);
  const play=ctx.createBufferSource();play.buffer=clip;
  play.connect(ctx.destination);play.start();
  return (await ctx.startRendering()).getChannelData(0).slice();
}

export function playback(take,done){
  const ctx=new AudioContext();
  let cancelled=false;
  const clip=ctx.createBuffer(1,take.source.length,take.rate);
  clip.copyToChannel(take.source,0);
  const p=ctx.createBufferSource();p.buffer=clip;
  const stop=()=>{if(!cancelled){cancelled=true;p.disconnect();ctx.close().catch(()=>{});}};
  p.onended=()=>{if(!cancelled){stop();done();}};
  p.connect(ctx.destination);
  ctx.resume().then(()=>{if(!cancelled)p.start();}).catch(()=>{if(!cancelled){stop();done(true);}});
  return stop;
}

// Reuse the school's existing cache and recognizer. It receives PCM,
// never the callsign, a hint, an airport, or simulator state.
export function localWords(onProgress){
  let worker,init,timer,pending,serial=0;
  function shutdown(){
    clearTimeout(timer);
    worker?.terminate();worker=null;
    pending?.reject(new Error("Speech check stopped"));
    pending=init=null;
  }
  function request(payload,limit){
    return new Promise((resolve,reject)=>{
      clearTimeout(timer);
      const id=++serial;
      pending={id,resolve,reject};
      timer=setTimeout(shutdown,limit);
      worker.postMessage({id,...payload},payload.pcm?[payload.pcm.buffer]:[]);
    });
  }
  async function start(){
    if(!worker){
      worker=new Worker(new URL("../radio/asr/p1/worker.mjs?setup=14",import.meta.url),{type:"module",name:"Phonetic alphabet"});
      worker.onerror=()=>shutdown();
      worker.onmessage=({data})=>{
        if(!pending)return;
        if(data.progress!=null){
          clearTimeout(timer);timer=setTimeout(shutdown,90000);
          onProgress(data.progress);
          return;
        }
        if(data.error){shutdown();return;}
        if(!data.ready&&data.id!==pending.id)return;
        clearTimeout(timer);
        const p=pending;pending=null;p.resolve(data);
      };
      init=request({init:true,cachedOnly:false},90000);
    }
    await init;
  }
  async function check(take,kind){
    await start();
    const pcm=await resample(take);
    if(!worker)throw Error("Speech check stopped");
    const then=performance.now();
    const first=await request({pcm:pcm.slice()},15000);
    const valid=practiceFormat(first,kind);
    if(valid)return valid;
    if(!worker||!first.text||pcm.length>128000||performance.now()-then>950)return first;
    // Some voices merge two syllables at the encoder's frame boundaries.
    // Allow a single short re-read with slightly different timing, never
    // an answer hint. Keep the original if neither has the right format.
    const ratio=1.05;
    const adjusted=new Float32Array(Math.floor(pcm.length/ratio));
    for(let i=0;i<adjusted.length;i++){
      const pos=i*ratio,k=Math.floor(pos),weight=pos-k;
      adjusted[i]=pcm[k]*(1-weight)+(pcm[k+1]||0)*weight;
    }
    const second=await request({pcm:adjusted},15000);
    return practiceFormat(second,kind)||first;
  }
  return {start,check,shutdown};
}
