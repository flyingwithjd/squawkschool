// A pilot cannot infer that Tower is closed from a quiet frequency. The
// training chart and the scenario must explicitly agree on which service
// operates. Both conditions use exactly the same runway and hold lines.
import assert from "node:assert/strict";
import {buildScenario,findScenario} from "../radio/data/scenario-lessons.js";
import {afterHours} from "../radio/data/after-hours.js";
import {createAirport} from "../radio/data/airports.js";
import {towerAtis} from "../radio/data/regional.js";
import {runwayPlan} from "../radio/data/runways.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {exchangeGraphic} from "../radio/js/exchange-art.js";
import {voiceParts} from "../radio/js/voice-pack.js";
const id={type:"Skyhawk",tail:"N816CM"};
const open=createAirport("KSQM");
assert.equal(open.type,"towered");
assert.equal(open.airspace,"Class D");
const grade=(text,c,v,voice)=>evaluateTransmission(text,c.step.evalSpec,{
  voice,callsign:v.callsign,airport:v.airport,weather:v.weather,
  airborneCTAF:!c.node.ground,positionReport:true,abbrevAllowed:c.abbrevAllowed
});
for(const m of afterHours){
  const item=findScenario(m.id);
  const scene=buildScenario(item,id);
  const {airport,calls,run}=scene;
  assert.equal(airport.type,"nontowered");
  assert.equal(airport.towerClosed,true);
  assert.equal(airport.airspace,"Class E");
  assert.equal(airport.freqs.ctaf.freq,open.freqs.tower.freq);
  assert.equal(airport.freqs.awos.freq,open.freqs.atis.freq);
  assert.ok(!airport.freqs.tower&&!airport.freqs.ground&&!airport.freqs.atis);
  assert.equal(airport.activeRunway,"32");
  for(const key of ["runways","holdLines","taxiways","signs","patternLoop"])
    assert.deepEqual(airport[key],open[key],key);
  assert.match(run.steps[0].prompt,/published hours.*Tower is closed.*118\.1/);
  for(const [i,c] of calls.entries()){
    assert.equal(c.channel.short,"CTAF");
    assert.equal(c.channel.freq,"118.1");
    assert.match(c.example,/^Liberty traffic, .*Liberty\.$/);
    assert.doesNotMatch(c.example,/\b(?:Tower|Ground|cleared|request)\b/);
    assert.ok(!c.step.atcReply&&!c.step.evalSpec.canProgressive);
    const chart=exchangeGraphic(item,scene,c,i);
    assert.doesNotMatch(chart,/undefined|NaN|28R|<title>|>A2</);
    for(const voice of [true,false]){
      for(const text of [c.example,c.example.replaceAll("Liberty","Liberty Municipal"),c.example.replace(scene.callsign.fullSpoken,scene.callsign.abbrevSpoken)]){
        const g=grade(text,c,scene,voice);
        assert.equal(g.score,100,text+" "+g.missingCritical);
      }
      for(const text of [c.example.replace("Liberty traffic","Liberty Tower"),c.example.replace("Liberty traffic","Twin Star traffic"),c.example.replace(/, Liberty\.$/,", Twin Star.")]){
        assert.equal(grade(text,c,scene,voice).passed,false,text);
      }
    }
  }
  const gap=m.id==="radio-closed-tower-gap";
  const visitors=run.steps.filter(s=>s.broadcast);
  assert.equal(visitors.length,gap?2:0);
  for(const {broadcast:b} of visitors){
    assert.match(b.text,/^Liberty traffic, .*Liberty\.$/);
    assert.equal(b.speaker,run.initialTraffic[0].label);
  }
  if(gap){
    assert.equal(calls[0].traffic[0].nodeId,"final_28r");
    assert.equal(calls[1].traffic[0].nodeId,"clear_f");
    assert.equal(calls[0].nodeId,calls[1].nodeId);
    assert.equal(calls[1].step.replyPath[0],"rwy_28r_lu");
  }
}
assert.deepEqual(createAirport("KSQM"),open);
for(const key of ["bravo-sixteen","ask-distance","liberty-away","decline-short-landing"]){
  const item=findScenario(key);
  const {airport,weather}=buildScenario(item,id);
  const plan=runwayPlan(airport.id,item.meta.runways);
  const wx=plan.scenario(towerAtis(weather,airport.name,item.meta.runways?.crosswindBank)).broadcast;
  if(key==="decline-short-landing"){
    assert.equal(airport.activeRunway,"13L");
    assert.ok(airport.lahso && weather.lahso);
    assert.match(wx.text,/Landing runway 13 Left, departing runway 22 Center. LAHSO in effect/);
    assert.ok(voiceParts(wx.tts,wx.role).includes("wx4-tower-lahso"));
  }else{
    const r=key==="liberty-away"?"32":"21";
    assert.equal(airport.activeRunway,r);
    assert.ok(wx.text.includes("Landing and departing runway "+r+"."));
    assert.ok(voiceParts(wx.tts,wx.role).includes("wx4-tower-single"+r),wx.tts);
  }
}
console.log("Tower hours, CTAF calls, physical runway, weather and controller assignments agree.");
