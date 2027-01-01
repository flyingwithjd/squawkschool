// Observe the Web Audio graph during actual traffic calls, including the
// device speech fallback, without requesting access to a microphone.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
});
try{
  const p=await browser.newPage();
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    Object.defineProperty(window,"speechSynthesis",{value:{
      getVoices:()=>["Samantha","Daniel"].map(name=>({name,lang:"en-US"})),
      addEventListener(){},cancel(){},
      speak(u){if(u.text.trim())window.voice=u.voice?.name;u.onstart?.();u.onend?.()}
    }});
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
  });
  await p.goto(process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html");
  const result=await p.evaluate(async()=>{
    const {createRadioAudio}=await import("./js/audio.js");
    const effects=createRadioAudio();
    effects.unlock();
    const ramps=new WeakMap(),output=new WeakMap(),beds=[];
    const ramp=AudioParam.prototype.linearRampToValueAtTime;
    AudioParam.prototype.linearRampToValueAtTime=function(level,at){
      if(!ramps.has(this))ramps.set(this,[]);
      ramps.get(this).push([level,at]);
      return ramp.call(this,level,at);
    };
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(to,...args){
      output.set(this,to);
      return connect.call(this,to,...args);
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.loop){
        const filter=output.get(this);
        const bed={hz:filter.frequency.value,points:ramps.get(output.get(filter).gain),ended:false};
        beds.push(bed);
        this.addEventListener("ended",()=>bed.ended=true);
      }
      return start.apply(this,args);
    };
    const text="Butler County traffic, Cherokee four one two mike, still on Runway 24, Butler County.";
    const cherokee={model:"pa28",call:"Cherokee 412M"};
    const call={text,role:"traffic1",transmitter:cherokee};
    // Stop during playback, then compare a second plane using the same voice.
    let started;
    const ready=new Promise(resolve=>started=resolve);
    const playing=effects.speak({...call,onStart:started});
    await Promise.race([ready,playing]);
    effects.stop();
    const stopped=await playing;
    for(const transmitter of [cherokee,{model:"sf50",call:"Vision Jet 82V"},{model:"pa28",call:"Cherokee 52D"}]){
      await effects.speak({...call,transmitter,audioUrl:false});
    }
    await effects.speak({...call,audioUrl:false,clean:true});
    await effects.speak({...call,audioUrl:false,volume:0});
    await effects.speak({role:"awos",text:"Wind calm.",audioUrl:false,clean:true});
    await new Promise(done=>setTimeout(done,240));
    return {beds,stopped,station:window.voice};
  });
  assert.equal(result.station,"Daniel");
  assert.ok(result.stopped.cancelled,"cancelled the recorded call");
  assert.equal(result.beds.length,4,"clean and muted calls never open the static channel");
  const [recorded,device,jet,other]=result.beds;
  assert.equal(recorded.hz,device.hz);
  assert.equal(recorded.points[0][0],device.points[0][0]);
  assert.ok(jet.points[0][0]<recorded.points[0][0]);
  assert.notEqual(recorded.hz,other.hz);
  for(const {points,ended} of result.beds){
    assert.ok(ended,"static released after cancellation or end");
    assert.ok(points.length>5 && new Set(points.map(([gain])=>gain)).size>3);
    assert.ok(points.every(([g,t],i)=>g>0 && g<.066 && (!i || t>points[i-1][1])));
  }
  // Start offline with two voices. Both aircraft share the same traffic
  // role. Neither can change speaker when its next MP3 becomes available.
  await p.route("**/*.{mp3,ogg}",r=>r.abort());
  const first=await p.evaluate(async()=>{
    const {createRadioAudio}=await import("./js/audio.js");
    const player=createRadioAudio();
    player.unlock();
    window.callPilot=async text=>{
      window.voice=null;
      const result=await player.speak({text:"Twin Star traffic, "+text+", Twin Star.",role:"traffic2",clean:true});
      return [result.spoken,window.voice];
    };
    return [
      await callPilot("Bonanza eight eight bravo, right base Runway three zero"),
      await callPilot("Cirrus six two sierra, right base Runway three zero"),
      await callPilot("Bonanza four four bravo, final Runway three zero")
    ];
  });
  assert.ok(first[0][0] && first[1][0]);
  assert.notEqual(first[0][1],first[1][1]);
  assert.deepEqual(first[2],[false,null],"never reuse a voice for a third aircraft");
  await p.unroute("**/*.{mp3,ogg}");
  const next=await p.evaluate(async()=>[
    await callPilot("Cirrus six two sierra, on the go Runway three zero"),
    await callPilot("Bonanza eight eight bravo, on the go Runway three zero")
  ]);
  assert.deepEqual(next,[first[1],first[0]]);
  console.log("Aircraft-specific static, gain variation, clean audio, distinct fallback pilots and cancellation passed");
}finally{await browser.close()}
