import {practiceCases} from "../radio/data/school.js";
import {exchangeGraphic} from "../radio/js/exchange-art.js";
import {fieldExchanges} from "../radio/data/field-exchanges.js";
import {groundExchanges,towerExchanges} from "../radio/data/tower-exchanges.js";
import {serviceExchanges} from "../radio/data/service-exchanges.js";
import assert from "node:assert/strict";
import {exchangeStart,callNavigation} from "../radio/js/call-navigation.js";
import {buildScenario,findScenario,scenarioTopics,guideTopics,scenarios,radioLine} from "../radio/data/scenario-lessons.js";
import {markedCall} from "../radio/js/study-guide.js";
import {guideSteps} from "../radio/data/call-guide.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {entryGraphic} from "../radio/js/entry-illustrations.js";
import {taxiGraphic} from "../radio/js/taxi-illustrations.js";
import {esc} from "../js/core/util.js";
function grade(v,c,text,voice=false){
  return evaluateTransmission(text,c.step.evalSpec,{
    airport:v.airport,callsign:v.callsign,weather:v.weather,voice,
    positionReport:c.step.kind==="transmit",abbrevAllowed:c.abbrevAllowed
  });
}
import {patternEntries} from "../radio/data/pattern-entries.js";
import {advancedGround} from "../radio/data/advanced-ground.js";
import {towerSequences} from "../radio/data/tower-sequences.js";
import {radarSequences} from "../radio/data/radar-sequences.js";

assert.equal(new Set(scenarios.map(c=>c.id)).size,scenarios.length);
assert.deepEqual(scenarios.map(s=>s.meta.id).sort(),practiceCases.map(m=>m.id).sort());
assert.deepEqual(guideTopics.map(t=>t.group).sort((a,b)=>a-b),scenarioTopics.map(t=>t.group));
assert.deepEqual(guideTopics[0].items.map(t=>t.id),["county-solo","liberty-solo"]);
for(const meta of [...patternEntries,...advancedGround,...towerSequences,...radarSequences,...fieldExchanges,...groundExchanges,...towerExchanges,...serviceExchanges]){
  assert.equal(findScenario(meta.id)?.meta.id,meta.id);
}
for(const id of ["combined","departure-check","new-service","blocked","taxi-again","unfamiliar"]){
  assert.equal(findScenario(id)?.meta.id,"radio-"+id);
}
{
  const {run,calls}=buildScenario(findScenario("local-or-lakeside"),{tail:"N509K",type:"Skyhawk"});
  assert.equal(calls[0].incoming.length,2);
  assert.equal(callNavigation(run.steps,0).target,2);
  assert.equal(exchangeStart(run.steps,2),0);
  assert.match(calls[0].incoming[0].text,/^Twin Star traffic/);
  assert.match(calls[0].incoming[1].text,/^Lakeside traffic, Mooney/);
}
let total=0,variations=0;
for(const store of [
  {type:"Skyhawk",tail:"N172SP",realism:"guided"},
  {type:"November",tail:"N198TX",realism:"real"},
  {type:"Archer",tail:"N4849E",realism:"real"}
]){
  let standard=0;
  for(const item of scenarios){
    const lesson=buildScenario(item,store);
    assert.ok(lesson.run.why,item.id);
    assert.equal(lesson.callsign.tail,store.tail);
    standard+=lesson.calls.length;
    function validate(v){
      const rows=guideSteps(item,v);
      assert.equal(rows.length,v.calls.length);
      for(const [index,c] of v.calls.entries()){
        const name=[item.id,c.step.id,store.tail].join(" ");
        assert.ok(c.channel?.freq && rows[index].name && rows[index].when && c.example && c.spoken,name);
        assert.ok(Number.isFinite(c.node?.hdg) && Number.isFinite(c.node?.altFt),name);
        assert.equal(grade(v,c,c.example).score,100,name);
        assert.equal(grade(v,c,c.spoken,true).score,100,name);
        assert.equal(grade(v,c,"uh").passed,false,name);
        // Formatting must leave the exact words of the recording intact.
        const marked=markedCall(c);
        assert.equal(marked.replace(/<[^>]+>/g,""),esc(c.spoken.charAt(0).toUpperCase()+c.spoken.slice(1)),name);
        assert.ok(marked.includes("<span"),name);
        if(item.group>=8){
          const chart=exchangeGraphic(item,v,c,index);
          assert.match(chart,/aria-label=/,name);
          assert.doesNotMatch(chart,/undefined|NaN|Infinity|<title>/,name);
          if(!c.step.progressiveLeg && !c.step.progressiveRequest)assert.ok(c.step.study?.focus,name);
        }
        if(item.group===0){
          const chart=entryGraphic(item,v,c);
          assert.ok(chart.includes(v.airport.activeRunway),name);
          assert.doesNotMatch(chart,/<title>/,name+" native tooltip can cover the altitude");
          if(["teardrop-45","teardrop-right","busy-overhead"].includes(item.id) && ["midfield_over","entry_45"].includes(c.nodeId)){
            const downwind=chart.indexOf("M362 110L282 190");
            const separation=chart.indexOf("M270 216V178");
            const outbound=chart.indexOf("M270 361V87");
            assert.ok(downwind>=0 && downwind<separation && separation<outbound,name+" upper crossing paints last");
            assert.match(chart,/1,500 ft AGL/);
            assert.match(chart,/1,000 ft AGL/);
          }
          assert.ok(chart.includes(c.node.altFt.toLocaleString("en-US")+" ft"),name);
          assert.equal(v.airport.elevation,0);
          assert.equal(v.airport.tpa,1000);
        }
        if((item.group===3||item.id==="combined")&&!/^Tower/i.test(c.example)){
          const chart=taxiGraphic(item,v,c,index);
          assert.doesNotMatch(chart,/NaN|undefined|Infinity/);
          const spec=c.step.evalSpec;
          if(c.step.progressiveRequest)assert.doesNotMatch(chart,/Cross [0-9]|Via [A-Z]/);
          else{
            if(spec.crossRunway)assert.ok(chart.includes("Cross "+spec.crossRunway),name);
            if(spec.holdShort||spec.holdTaxiway)assert.ok(chart.includes("Hold short "+(spec.holdShort||spec.holdTaxiway)),name);
            for(const id of spec.taxiways||[])assert.ok(chart.includes(">"+id+"<"),name+" taxiway "+id);
          }
        }
        total++;
      }
    }
    validate(lesson);
    const requests=lesson.calls.filter(c=>c.step.evalSpec.canProgressive||c.step.evalSpec.progressiveInitial);
    assert.deepEqual(lesson.taxiOptions.map(o=>o.id),requests.map(c=>c.step.id));
    for(const c of requests){
      const branch=buildScenario(item,store,c.step.evalSpec.progressiveInitial?"early":"after-"+c.step.id);
      const at=lesson.calls.indexOf(c);
      assert.equal(branch.requestIndex,at);
      assert.equal(branch.taxiOptions.find(option=>option.id===c.step.id)?.value,branch.method);
      assert.equal(branch.calls[at].step.id,c.step.id);
      assert.ok(branch.calls[at].step.progressiveRequest,c.step.id);
      assert.equal(branch.calls[at+1].nodeId,c.nodeId,c.step.id);
      validate(branch);
      variations++;
    }
  }
  assert.equal(standard,647);
  for(const id of ["blocked","taxi-again","say-again-code"]){
    const v=buildScenario(findScenario(id),store);
    const [first,second]=v.calls;
    assert.ok(first.incoming[0].breakup,id);
    assert.match(radioLine(first.incoming[0]).transcript,/\[static\]/);
    assert.ok(!second.incoming[0].breakup);
    assert.equal(grade(v,first,second.example).passed,false,id);
  }
}
console.log(scenarios.length,"study guide examples,",total,"graded calls across",variations,"taxi variations and three aircraft identifiers.");
