import assert from "node:assert/strict";
import {buildScenario,findScenario,scenarioTopics,scenarios,radioLine} from "../radio/data/scenario-lessons.js";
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
assert.equal(scenarioTopics.length,8);
for(const meta of [...patternEntries,...advancedGround,...towerSequences,...radarSequences]){
  assert.equal(findScenario(meta.id)?.meta.id,meta.id);
}
for(const id of ["combined","departure-check","new-service","blocked","taxi-again","unfamiliar"]){
  assert.equal(findScenario(id)?.meta.id,"radio-"+id);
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
        if(item.group===0){
          const chart=entryGraphic(item,v,c);
          assert.ok(chart.includes(v.airport.activeRunway),name);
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
    for(const c of requests){
      const branch=buildScenario(item,store,c.step.evalSpec.progressiveInitial?"early":"after-"+c.step.id);
      const at=lesson.calls.indexOf(c);
      assert.equal(branch.calls[at].step.id,c.step.id);
      assert.ok(branch.calls[at].step.progressiveRequest,c.step.id);
      assert.equal(branch.calls[at+1].nodeId,c.nodeId,c.step.id);
      validate(branch);
      variations++;
    }
  }
  assert.equal(standard,127);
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
