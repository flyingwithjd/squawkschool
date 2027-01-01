import {audioFile} from "../radio/js/voice-pack.js";
// Exercise actual decodes without relying on system TTS, including a cold
// weather request from a non-weather step.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {ATIS_LETTERS,createAirport,randomWeather} from "../radio/data/airports.js";
import {towerAtis} from "../radio/data/regional.js";
import {buildAwosBroadcast} from "../radio/data/missions.js";
import {runwayPlan} from "../radio/data/runways.js";
import {voiceParts} from "../radio/js/voice-pack.js";
import {existsSync,statSync} from "node:fs";
import {weatherVoice} from "../radio/data/weather-voice.js";

// Verify both spoken inputs and the actual recording inventory, including
// pressure rollovers, single runways, parallel designators and tower closures.
const canonical=s=>s.toLowerCase().replace(/[,.!?:]/g," ").replace(/\s+/g," ").trim();
const wordsByFile=new Map();
for(const bank of Object.values(weatherVoice)){
  for(const [words,file] of Object.entries(bank)){
    const src=new URL("../radio/audio/"+audioFile(file),import.meta.url);
    assert.ok(existsSync(src) && statSync(src).size>500,file);
    assert.ok(!wordsByFile.has(file),file);
    wordsByFile.set(file,words);
  }
}
const expected={
  KSQA:"Butler County",KSQT:"Twin Star",KSQF:"Squawk Field",KSQM:"Liberty Municipal",
  KSQR:"Squawk Regional",KSQI:"Squawk International"
};
const active={
  KSQM:"Landing and departing runway 32.",
  KSQR:"Landing and departing runways 28 Right and 28 Left.",
  KSQI:"Landing runway 22 Right, departing runway 22 Left."
};
const hotelAtis="Landing runway 13 Left, departing runway 13 Right.";
const centerAtis="Landing runway 22 Right, departing runway 22 Center.";
const lahsoAtis="Landing runway 13 Left, departing runway 22 Center. LAHSO in effect.";
for(const [id,station,crosswindBank=false,overrides={},operations=active[id],config={crosswindBank}] of [
  ...Object.entries(expected),
  ["KSQR",expected.KSQR,false,{},"Landing and departing runways 10 Right and 10 Left.",{tower:10}],
  ["KSQM",expected.KSQM,false,{},"Landing and departing runway 21.",{tower:21,intersection:"B16"}],
  ["KSQM",expected.KSQM,false,{},null,{towerClosed:true}],
  ["KSQI",expected.KSQI,true,{},hotelAtis],
  ["KSQI",expected.KSQI,false,{departureRunway:"22C"},centerAtis],
  ["KSQI",expected.KSQI,true,{departureRunway:"22C",lahso:true},lahsoAtis]
]){
  const ap=createAirport(id,config),plan=runwayPlan(id,config);
  assert.equal(ap.name,station);
  if(crosswindBank)assert.equal(ap.defaultWind.dir,130);
  for(let i=0;i<120;i++){
    const {word,code}=ATIS_LETTERS[i%ATIS_LETTERS.length];
    const w={...randomWeather(id,ap),...overrides,atisWord:word,atisCode:code,
      altimeter:((2992+i%28)/100).toFixed(2),windDir:ap.defaultWind.dir+(i%3-1)*10,
      windSpd:ap.defaultWind.speed+i%5,temp:16+i%8,dew:4+i%6};
    const msg=ap.type==="nontowered"?buildAwosBroadcast(ap,w):plan.scenario(towerAtis(w,ap.name,crosswindBank)).broadcast;
    const voice=voiceParts(msg.tts,msg.role);
    assert.ok(voice?.length,msg.tts);
    assert.ok(voice.length<=12,msg.tts);
    assert.deepEqual(voiceParts(msg.text,msg.role),voice,msg.text);
    assert.equal(voice.map(key=>wordsByFile.get(key)).join(" "),canonical(msg.tts),msg.tts);
    assert.ok(voice.some(k=>k.endsWith("pressure"+w.altimeter.replace(".",""))));
    assert.ok(voice.some(k=>k.endsWith("wind"+w.windDir+"-"+w.windSpd)));
    assert.ok(msg.speaker.includes(ap.freqs[msg.role].freq));
    if(msg.role==="atis"){
      assert.ok(msg.text.startsWith(station+" information "+word+"."));
      assert.ok(msg.text.includes(operations),msg.text);
      assert.equal(msg.text.includes("LAHSO"),!!overrides.lahso);
      assert.equal(voice.includes("wx4-tower-lahso"),!!overrides.lahso);
      assert.ok(msg.text.endsWith("information "+word+"."));
    }else{
      assert.ok(msg.text.startsWith(station+" automated weather observation."));
      assert.ok(msg.text.includes("Clear below 12,000."));
      assert.doesNotMatch(msg.text,/runway|information|sky clear/i);
    }
  }
}
for(const [runway,arrive,depart] of [[13,"Left","Right"],[22,"Right","Left"]]){
  const assignment="Landing runway "+runway+" "+arrive+", departing runway "+runway+" "+depart+".";
  assert.deepEqual(voiceParts(assignment,"atis"),["wx4-tower-split"+runway]);
  for(const dir of [runway*10-10,runway*10,runway*10+10]){
    for(let speed=9;speed<=13;speed++){
      const group="Wind "+dir+" at "+speed+".";
      assert.deepEqual(voiceParts(group,"atis"),["wx4-tower-wind"+dir+"-"+speed],group);
    }
  }
}
// Legacy exercises may rotate Regional away from the three main recordings.
for(let n=1;n<=36;n++){
  const msg=runwayPlan("KSQR",{tower:n}).scenario(towerAtis(randomWeather("KSQR"))).broadcast;
  assert.ok(msg.text.includes(n+" Right and "+n+" Left"));
  assert.equal(voiceParts(msg.tts,msg.role).map(key=>wordsByFile.get(key)).join(" "),canonical(msg.tts));
}
const {chromium,webkit,devices}=createRequire(import.meta.url)("playwright-core");
const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try{
  const fallback=await browser.newPage();
  await fallback.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    window.utterances=[];
    window.speechSynthesis.speak=u=>{
      if(u.text.trim())window.utterances.push([u.text.toLowerCase(),performance.now()]);
      u.onstart?.();
      u.onend?.();
    };
  });
  await fallback.goto(base);
  const reports=await fallback.evaluate(async()=>{
    const {createRadioAudio}=await import("./js/audio.js");
    const player=createRadioAudio(), samples=[];
    for(const role of ["awos","atis"]){
      window.utterances=[];
      await player.speak({role,text:"Wind 110 at 11. Altimeter 30.11.",audioUrl:false,clean:true});
      samples.push(window.utterances);
    }
    window.utterances=[];
    const call=player.speak({role:"awos",text:"Wind 110 at 11.",audioUrl:false,clean:true});
    player.stop();
    await call;
    await new Promise(r=>setTimeout(r,220));
    return {samples,interrupted:window.utterances};
  });
  for(const report of reports.samples){
    assert.deepEqual(report.map(([text])=>text),["wind one","one","zero at one","one.","altimeter three","zero","one","one."]);
    for(const i of [1,2,3,5,6,7])assert.ok(report[i][1]-report[i-1][1]>=120,JSON.stringify(report));
  }
  assert.equal(reports.interrupted.length,1,"no queued digits after cancellation");
  await fallback.close();
  for(const [profile,id,station,airport,operations=active[airport]] of [
      ["iPhone 14","radio-taxi","atis","KSQM"],["iPad (gen 7)","radio-ramp","awos","KSQA"],
      [null,"sqr-cold-dep","atis","KSQR"],[null,"international-arrival","atis","KSQI"],
      [null,"international-taxi","atis","KSQI"],[null,"international-hotel","atis","KSQI",hotelAtis],
      [null,"international-correction","atis","KSQI",centerAtis],[null,"international-lahso","atis","KSQI",lahsoAtis],
      [null,"sqf-inbound","awos","KSQT"],["iPhone 14","sqf-first-flight","awos","KSQA"]]){
    const p=await browser.newPage(profile?devices[profile]:{});
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.addInitScript(()=>{
      localStorage.setItem("sqs.access","1");
      localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",light:true}));
      window.fallback=[];
      speechSynthesis.speak=u=>{if(u.text.trim())window.fallback.push(u.text)};
      window.reports=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.context instanceof AudioContext && this.buffer?.duration>8 && !this.loop){
          const src=this.buffer.getChannelData(0);
          let power=0;
          for(const x of src)power+=x*x;
          window.weatherSource=this;
          window.reports.push({seconds:this.buffer.duration,power:power/src.length});
        }
        return start.apply(this,args);
      };
    });
    await p.goto(base+"?flight="+id);
    const selector='[data-fkey="'+station+'"]';
    await p.waitForSelector(selector);
    const initial=await p.evaluate(()=>[__rd.state.stepIdx,__rd.state.activeFreq,__rd.state.lastAtc?.text ?? __rd.step.broadcast?.text]);
    if(profile)await p.tap(selector);
    else if(initial[1]===await p.getAttribute(selector,"data-freq") &&
      await p.isVisible("#fs-listen-next:text('Play call')"))await p.click("#fs-listen-next");
    else await p.click(selector);
    await p.waitForFunction(()=>window.reports.length>0);
    const [report,voice,fail,index]=await p.evaluate(()=>[__rd.state.lastAtc,window.reports[0],window.fallback,__rd.state.stepIdx]);
    assert.equal(report.role,station);
    assert.equal(index,initial[0]);
    assert.ok(voice.power>.00001);
    assert.deepEqual(fail,[]);
    assert.ok(report.text.startsWith(expected[airport]+" "),report.text);
    if(station==="atis"){
      assert.ok(report.text.includes(operations),report.text);
      assert.equal(report.text.includes("LAHSO"),id==="international-lahso");
    }
    if(await p.evaluate(()=>__rd.step.kind==="listen" && __rd.step.freqKey===__rd.state.lastAtc.role)){
      // Copy the weather while the decoded clip is still playing. The source
      // must actually stop as well as moving the lesson on to the next call.
      if(station==="atis")assert.equal(await p.innerText("#fs-listen-next"),"ATIS copied");
      if(id==="international-taxi"){
        await p.click("#fs-listen-replay");
        await p.waitForFunction(()=>window.reports.length===2);
      }
      await p.evaluate(()=>window.weatherSource.addEventListener("ended",()=>window.weatherStopped=true));
      assert.equal(await p.locator("#fs-led.rx").count(),1);
      if(profile)await p.tap("#fs-listen-next");
      else await p.click("#fs-listen-next");
      await p.waitForFunction(i=>window.weatherStopped && __rd.state.stepIdx===i+1,index,{timeout:1500});
      assert.equal(await p.locator("#fs-led.rx").count(),0);
      const nextFreq=station==="awos"?await p.getAttribute("[data-fkey=ctaf]","data-freq"):initial[1];
      assert.equal(await p.evaluate(()=>__rd.state.activeFreq),nextFreq);
    }else if(profile){
      const back='[data-freq="'+initial[1]+'"]';
      await p.tap(back);
      assert.equal(await p.evaluate(()=>__rd.state.activeFreq),initial[1]);
      assert.equal(await p.evaluate(()=>__rd.state.lastAtc?.text),initial[2]);
      await p.tap(selector);
      await p.waitForFunction(()=>window.reports.length===2);
      assert.equal(await p.evaluate(()=>__rd.state.lastAtc.text),report.text);
    }
    assert.deepEqual(errors,[]);
    console.log(profile||'desktop',id,report.speaker,voice.seconds.toFixed(1),'s');
    await p.close();
  }
}finally{await browser.close()}
