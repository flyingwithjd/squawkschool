import {audioFile} from "../radio/js/voice-pack.js";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {RADIO_AIRCRAFT,radioAircraft,buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {controllers} from "../radio/js/controller-voices.js";
import {pilotVoices,voiceParts} from "../radio/js/voice-pack.js";
import {createAirport} from "../radio/data/airports.js";
import {existsSync} from "node:fs";

assert.equal(radioAircraft({}).model,"c172");
assert.equal(radioAircraft({type:"Warrior"}).model,"pa28");
assert.equal(radioAircraft({type:"November"}).model,"c172");
const airport=createAirport("KSQR");
const names=new Set();
for(const {names:prefixes} of RADIO_AIRCRAFT){
  for(const prefix of prefixes){
    for(const tail of ["N172SP","N576Y","N831FW","N409GG"]){
      const callsign=buildCallsign(tail,prefix);
      for(const id of Object.keys(controllers)){
        const ids=voiceParts(callsign.fullTts+", turn right base now, Runway three two, cleared to land.","tower",null,id);
        assert.ok(ids?.length,callsign.fullTts);
        ids.forEach(clip=>names.add(clip));
      }
      for(const id of Object.keys(pilotVoices)){
        const ids=voiceParts("Squawk Field traffic, "+callsign.fullTts+", right downwind runway two one, Squawk Field.","pilot",id);
        assert.ok(ids?.length,callsign.fullTts);
        ids.forEach(clip=>names.add(clip));
      }
      const ctx={callsign,airport,voice:true,weather:{}};
      const spec={callsign:true,allowAbbrev:false,runway:"21R",runwayCritical:true};
      assert.ok(evaluateTransmission("runway two one right "+callsign.fullTts,spec,ctx).passed,callsign.fullTts);
      assert.ok(!evaluateTransmission("runway two one left "+callsign.fullTts,spec,ctx).passed);
    }
  }
}
for(const id of names)assert.ok(existsSync(new URL("../radio/audio/"+audioFile(id),import.meta.url)),id);

const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
const base=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";
try{
  const p=await browser.newPage();
  p.setDefaultTimeout(12000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    if(!localStorage.getItem("sqs.radio.v1"))localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N576Y",light:false}));
  });
  let i=0;
  for(const {model,names:[type]} of RADIO_AIRCRAFT){
    const width=[1280,390,820,320,1366,360][i++];
    await p.setViewportSize({width,height:860});
    await p.goto(base);
    await p.click("#audio-open");
    assert.ok(await p.isVisible("#rd-aircraft"));
    if(i===1)assert.equal(await p.inputValue("#rd-aircraft"),"c172");
    await p.selectOption("#rd-aircraft",model);
    assert.equal(await p.inputValue("#rd-cs-tail"),"N576Y");
    assert.equal(await p.inputValue("#rd-cs-type"),type);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    await p.locator('.rd-airframe [data-aircraft="'+model+'"] canvas').waitFor();
    await p.goto(base+"?flight=radio-taxi");
    await p.click("[data-inmode=type]");
    await p.waitForSelector("#fs-type-in");
    const state=await p.evaluate(()=>({model:__rd.scene.getState().aircraft,hint:__rd.step.hint,reply:__rd.step.atcReply.text}));
    assert.equal(state.model,model);
    assert.equal(await p.innerText(".fs-radio-tail"),"N576Y");
    assert.ok(await p.isVisible(".fs-radio-tail"));
    const call=buildCallsign("N576Y",type).fullSpoken;
    assert.ok(state.hint.includes(call),state.hint);
    assert.match(state.reply,/^November Five Seven Six Yankee,/);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+"/"+model+".png"});
    await p.fill("#fs-type-in",state.hint);
    await p.click("#fs-type-form button");
    await p.waitForFunction(()=>__rd.state.lastAtc?.role==="ground");
    assert.equal(await p.evaluate(()=>__rd.state.lastAtc.text),state.reply);
    console.log(width,model,call);
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
