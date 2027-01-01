import {storedModels,files,modelURL,downloadSize} from "./pilot-pack.mjs?pack=13";

// P9 changes the word recognizer while keeping the encoder and phrase data.
// The worker receives the waveform, never the lesson or the expected answer.
export function pilotSpeech({defer=false}={}) {
  const supported=!!(globalThis.DecompressionStream && globalThis.Worker && globalThis.WebAssembly && globalThis.MediaRecorder &&
    globalThis.OfflineAudioContext && navigator.mediaDevices?.getUserMedia && globalThis.crypto?.subtle);
  const dir=new URL("../asr/p1/",import.meta.url);
  let worker, loading, blocked=false, call, serial=0, progress=0;
  let standby,practice,active=!defer,saved=false;
  let missingBytes=downloadSize;
  const observers=new Set();
  function emit(){
    notify();
    for(const fn of observers)fn();
  }
  let phase=supported?"checking":"unavailable", notify=()=>{};
  function update(next){phase=next;emit()}
  async function restore(){
    // Probe using metadata only. A missing or evicted model needs a fresh user click.
    try {
      const present=await storedModels();
      const has=file=>present.has(modelURL(file));
      missingBytes=Object.entries(files).reduce((n,[name,asset])=>n+(has(name)?0:asset.size),0);
      const base=has("runtime.bin")&&has("pilot.bin");
      if(active&&base)return load(true);
      // The airport chooser never instantiates a model or requests a mic.
      // A missing patch is downloaded only after the student opts in.
      if(!active&&Object.keys(files).every(f=>f==="mel.bin"||has(f))){
        saved=true;
        return update("cached");
      }
    }catch{} // Private sessions can still use an in-memory model.
    update("needed");
  }
  function activate(){
    active=true;
    if(phase==="cached")load(true);
  }
  function subscribe(fn){
    observers.add(fn);
    return ()=>observers.delete(fn);
  }
  // Phonetic practice uses raw hypotheses. It shares the verified engine
  // with the radio, but has no access to a flight or the active recorder.
  function read(pcm,signal){
    if(!worker||phase!=="ready"||call||practice||signal.aborted)
      return Promise.reject(Error("Speech check unavailable"));
    return new Promise((resolve,reject)=>{
      const id=++serial;
      function finish(result){
        if(practice?.id!==id)return;
        clearTimeout(timer);
        signal.removeEventListener("abort",stop);
        practice=null;
        if(!result||result.error)reject(Error("Speech check stopped"));
        else resolve(result);
      }
      const stop=()=>finish();
      const timer=setTimeout(stop,15000);
      practice={id,finish};
      signal.addEventListener("abort",stop,{once:true});
      try{worker.postMessage({id,pcm},[pcm.buffer]);}catch{stop();}
    });
  }
  // A lesson can open a previously authorized input while the talk button
  // is available. No recorder, analyser or audio buffer exists until key-down.
  function closeDevice(device){
    if(device.closed)return;
    device.closed=true;
    clearTimeout(device.idle);
    device.permission?.removeEventListener?.("change",device.revoked);
    device.stream?.getTracks().forEach(t=>t.stop());
  }
  function cool(){
    if(!standby)return;
    const device=standby;
    standby=null;
    closeDevice(device);
    device.status(false);
  }
  function interrupted(device){
    if(device.closed)return;
    if(standby===device)cool();
    else if(call?.device===device)fail("interrupted");
  }
  function openDevice(device){
    return device.opening??=navigator.mediaDevices.getUserMedia({audio:{channelCount:1}}).then(stream=>{
      // Permission dialogs and device startup can outlive the entire flight.
      if(device.closed){stream.getTracks().forEach(t=>t.stop());return}
      device.stream=stream;
      const track=stream.getAudioTracks()[0];
      if(!track || track.readyState==="ended"){interrupted(device);return}
      track.addEventListener("ended",()=>interrupted(device),{once:true});
      return stream;
    });
  }
  async function warm(status){
    cool();
    if(call || blocked || phase!=="ready" || document.hidden || !document.hasFocus() || !navigator.permissions?.query)return;
    const device=standby={status};
    try{
      const permission=await navigator.permissions.query({name:"microphone"});
      if(standby!==device)return;
      if(permission.state!=="granted"){cool();return}
      device.permission=permission;
      device.revoked=()=>{if(permission.state!=="granted")interrupted(device)};
      permission.addEventListener?.("change",device.revoked);
      device.idle=setTimeout(cool,30000);
      await openDevice(device);
      if(standby===device)status(true);
    }catch{
      // Unsupported permission checks or a busy device fall back to a
      // normal, user-initiated request. Never prompt from standby.
      if(standby===device)cool();
    }
  }

  // Use the recorder's existing stream for the optional level meter.
  function monitor(c){
    if(!c.meter)return;
    try{
      const context=c.context=new AudioContext();
      const analyser=context.createAnalyser();
      context.createMediaStreamSource(c.stream).connect(analyser);
      const samples=new Uint8Array(256);
      function tick(){
        analyser.getByteTimeDomainData(samples);
        const peak=samples.reduce((v,s)=>Math.max(v,Math.abs(s-128)),0);
        c.meter.style.setProperty("--level",Math.min(100,peak*2)+"%");
        c.frame=requestAnimationFrame(tick);
      }
      tick();
    }catch{} // A missing level meter must never prevent a call.
  }
  function release(c){
    cancelAnimationFrame(c.frame);
    c.context?.close().catch(()=>{});
    c.context=null;
    clearTimeout(c.timer);
    clearTimeout(c.tail);
    if(c.recorder?.state==="recording") c.recorder.stop();
    closeDevice(c.device);
  }
  function cancel(){
    cool();
    const c=call;
    call=null;
    if(c) release(c);
  }
  function fail(err){
    const c=call;
    cancel();
    c?.onError?.(err);
  }
  function broken(){
    practice?.finish();
    saved=false;
    cool();
    clearTimeout(loading);
    worker?.terminate();
    worker=null;
    update("error");
    if(call) fail("model");
  }
  function load(cachedOnly){
    progress=0;
    update(cachedOnly?"restoring":"loading");
    try {
      const instance=new Worker(new URL("worker.mjs?setup=20",dir),{type:"module"});
      worker=instance;
      // Fetch the vocabulary in parallel with the voice model, only on
      // devices that actually use local speech recognition.
      let repairPilotSpeech, modelReady=false;
      const ready=()=>{
        if (worker!==instance || !modelReady || !repairPilotSpeech) return;
        clearTimeout(loading);
        update("ready");
      };
      import("./radio-lexicon.js?v=3cd1d0f8c5").then(vocabulary=>{
        repairPilotSpeech=vocabulary.repairPilotSpeech;
        ready();
      },()=>{if(worker===instance)broken()});
      loading=setTimeout(broken,180000);
      instance.onerror=()=>{if(instance===worker)broken()};
      instance.onmessage=({data})=>{
        if(instance!==worker)return;
        if(data.progress!=null){
          // Slow connections may take several minutes. Time out a stall only.
          clearTimeout(loading);
          loading=setTimeout(broken,180000);
          progress=data.progress;
          if(!cachedOnly)emit();
          return;
        }
        if(data.ready){
          saved=data.saved!==false;
          modelReady=true;
          ready();
          return;
        }
        if(phase!=="ready"){broken();return}
        if(practice&&practice.id===data.id)return practice.finish(data);
        if(!call || call.id!==data.id)return;
        if(data.error){fail("audio");return}
        const c=call;
        call=null;
        release(c);
        // The mic test and the editable pre-score transcript use the same wording.
        const clean=text=>repairPilotSpeech(text,c.airborneCTAF);
        const best=clean(data.text);
        // Editable practice choices and live acoustic evidence are distinct.
        const choices=[...new Set((data.alternatives || []).map(clean))].filter(t=>t && t!==best);
        const beams=data.beams?.map(({text,scores})=>({text:clean(text),scores}));
        c.onEnd(best,[],{confidence:data.confidence,choices,clip:c.clip,beams,groups:data.groups,endings:data.endings});
      };
      instance.postMessage({init:true,cachedOnly});
    }catch{broken()}
  }
  async function start(opts){
    practice?.finish();
    if(phase!=="ready"){opts.onError("model");return}
    // Take ownership even if getUserMedia is still pending. A warm press
    // reaches MediaRecorder.start() synchronously, with no permission wait.
    const device=standby || {};
    standby=null;
    clearTimeout(device.idle);
    device.status?.(false);
    cancel();
    const c=call={...opts,id:++serial,device};
    c.timer=setTimeout(()=>{if(c===call)fail("startup")},30000);
    try{
      const stream=device.stream || await openDevice(device);
      if(c!==call)return;
      clearTimeout(c.timer);
      blocked=false;
      c.stream=stream;
      const rec=c.recorder=new MediaRecorder(stream);
      const parts=[];
      rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      rec.onerror=()=>{if(call===c)fail("audio")};
      rec.onstop=async()=>{
        if(call!==c)return;
        if(!c.ending){fail("interrupted");return}
        release(c);
        c.onRelease?.();
        c.timer=setTimeout(()=>{if(call===c)fail("timeout")},15000);
        try {
          if(!parts.length){fail("short");return}
          const blob=new Blob(parts,{type:rec.mimeType});
          if(opts.keepClip)c.clip=blob;
          const ctx=new OfflineAudioContext(1,1,16000);
          const audio=await ctx.decodeAudioData(await blob.arrayBuffer());
          if(call!==c)return;
          const pcm=audio.getChannelData(0).slice();
          if(pcm.length<2240){fail("short");return}
          if(!pcm.some(v=>Math.abs(v)>.0001)){fail("silent");return}
          if(pcm.length>480000){fail("long");return}
          worker.postMessage({id:c.id,pcm,contextual:!!opts.contextual},[pcm.buffer]);
        }catch{if(call===c)fail("audio")}
      };
      rec.start();
      c.started=performance.now();
      c.timer=setTimeout(()=>{if(c===call)fail("long")},30000);
      c.onReady?.();
      monitor(c);
    }catch(err){
      if(call!==c)return;
      blocked=err.name==="NotAllowedError";
      fail(({NotFoundError:"missing",NotReadableError:"busy",AbortError:"interrupted"})[err.name] || "audio");
    }
  }
  function stop(){
    const c=call;
    if(!c || c.ending)return;
    if(!c.recorder){fail("early");return}
    c.ending=true;
    clearTimeout(c.timer);
    // Let the last input packets reach the codec before adding the radio
    // squelch. Keep the track alive until the final data event has arrived.
    const tail=Math.max(0,Math.min(100,30000-(performance.now()-c.started)));
    c.tail=setTimeout(()=>{
      if(c!==call)return;
      if(c.recorder.state==="recording")c.recorder.stop();
    },tail);
    c.timer=setTimeout(()=>{if(call===c)fail("timeout")},15000);
  }
  function suspend(){
    cool();
    if(call && !call.device.closed)fail("interrupted");
  }
  window.addEventListener("blur",suspend);
  window.addEventListener("pagehide",suspend);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend()});
  if(supported)restore();
  return {start,stop,cancel,warm,cool,supported,activate,subscribe,read,
    get saved(){return saved},
    // The hub and current flight share one recognizer and one active view.
    watch(fn){notify=fn;notify()},
    download(){if(phase==="needed" || phase==="error")load(false);else activate()},
    get phase(){return phase},
    get missingBytes(){return missingBytes},
    get progress(){return progress},
    get ready(){return phase==="ready"},
    get denied(){return blocked},
    isListening:()=>!!call,
  };
}
