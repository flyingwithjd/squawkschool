// Exercise actual decodes without relying on system TTS, including a cold
// weather request from a non-weather step.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {ATIS_LETTERS,createAirport,randomWeather} from "../radio/data/airports.js";
import {towerAtis} from "../radio/data/regional.js";
import {buildAwosBroadcast} from "../radio/data/missions.js";
import {runwayPlan} from "../radio/data/runways.js";
import {voiceParts} from "../radio/js/voice-pack.js";
import {existsSync} from "node:fs";
import {weatherVoice} from "../radio/data/weather-voice.js";

for(const file of Object.values(weatherVoice))assert.ok(existsSync(new URL("../radio/audio/"+file+".mp3",import.meta.url)),file);
for(const id of ["KSQR","KSQI","KSQM","KSQF"]){
  for(let n=1;n<=36;n++){
    const settings={tower:n,field:n},ap=createAirport(id,settings),plan=runwayPlan(id,settings);
    for(const {word} of ATIS_LETTERS){
      const w={...randomWeather(id,ap),atisWord:word};
      const msg=id==="KSQF"?buildAwosBroadcast(ap,w):plan.scenario(towerAtis(w,ap.name)).broadcast;
      const voice=voiceParts(msg.tts,msg.role);
      assert.ok(voice?.length,msg.tts);
      if(id!=="KSQF"){
        const digits=String(n).split("").map(d=>"wx-"+d);
        assert.equal(voice[1],"wx-"+word.toLowerCase());
        assert.equal(voice.at(-1),voice[1]);
        assert.deepEqual(voice.slice(voice.indexOf("wx-runways")+1,-2),[...digits,"wx-right",...digits,"wx-left"]);
      }
      const at=voice.indexOf("wx-altimeter")+1;
      assert.equal(voice.slice(at,at+4).map(x=>x.slice(3)).join(""),w.altimeter.replace(".",""));
    }
  }
}
const {chromium,webkit,devices}=createRequire(import.meta.url)("playwright-core");
const base=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/";
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try{
  for(const [profile,id,station] of [["iPhone 14","radio-taxi","atis"],["iPad (gen 7)","radio-ramp","awos"],[null,"sqr-cold-dep","atis"],[null,"sqf-dep","awos"]]){
    const p=await browser.newPage(profile?devices[profile]:{});
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.addInitScript(()=>{
      localStorage.setItem("sqs.access","1");
      localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",light:true,inputMode:"type",runways:{tower:9,field:31}}));
      window.fallback=[];
      speechSynthesis.speak=u=>{if(u.text.trim())window.fallback.push(u.text)};
      window.reports=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.context instanceof AudioContext && this.buffer?.duration>8 && !this.loop){
          const src=this.buffer.getChannelData(0);
          let power=0;
          for(const x of src)power+=x*x;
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
    else if(await p.isVisible("#fs-listen-next:text('Play call')"))await p.click("#fs-listen-next");
    await p.waitForFunction(()=>window.reports.length>0);
    const [report,voice,fail,index]=await p.evaluate(()=>[__rd.state.lastAtc,window.reports[0],window.fallback,__rd.state.stepIdx]);
    assert.equal(report.role,station);
    assert.equal(index,initial[0]);
    assert.ok(voice.power>.00001);
    assert.deepEqual(fail,[]);
    if(station==="atis")assert.match(report.text,/9 Right and 9 Left/);
    if(profile){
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
