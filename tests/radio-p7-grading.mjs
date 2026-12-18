// Isolate grading from acoustics. A plausible wrong P7 reading must not
// earn credit just because the corresponding position detail is optional.
import assert from "node:assert/strict";
import {buildCallsign} from "../radio/js/callsign.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";
import {repairPilotSpeech} from "../radio/js/radio-lexicon.js";
import {collectP7Corpus,normalizeP7Text} from "./radio-p7-corpus.mjs";

const turns=collectP7Corpus();
let rejected=0;
for(const {id,spoken,spec,context} of turns) {
  const text=normalizeP7Text(spoken);
  function test(line,pass=true,ctx=context) {
    const res=evaluateTransmission(repairPilotSpeech(line,ctx.airborneCTAF),spec,ctx);
    assert.equal(res.passed,pass,[id,line,res.summary].join(" | "));
  }
  test(text);
  function change(pattern,other){
    for(const m of text.matchAll(pattern)){
      test(text.slice(0,m.index)+other(m[0])+text.slice(m.index+m[0].length),false);
      rejected++;
    }
  }
  change(/^(?:liberty|squawk|international)(?= (?:tower|ground|approach|departure)\b)/g,
    name=>name==="liberty"?"international":"liberty");
  change(/\b(?:butler county|twin star)(?= traffic\b|$)/g,name=>name==="twin star"?"butler county":"twin star");
  change(/\brunway (?:two four|three zero|three two|two eight|two two|one three)\b/g,()=>"runway two six");
  change(/(?<=runway (?:two eight|two two|one three) )(?:left|right|center)\b/g,side=>side==="right"?"left":"right");
  // Limit taxiway changes to route or location phrases. Phonetics in
  // callsigns and weather letters are independent of those slots.
  if(context.callsign.tail==="N172SP")change(/(?<=\b(?:on|at|via|of|and|bravo|foxtrot|alpha|delta|sierra|november) )(?:alpha|bravo|charlie|delta|foxtrot|hotel|kilo|mike|november|sierra|tango|zulu)\b/g,()=>"golf");

  if(id==="course/KSQR/sqr-arrival/report-midfield"){
    test(text.replace("squawk tower ","").replace(" runway two eight right",""));
    test(text.replace("squawk tower","liberty tower correction squawk regional tower"));
  }
  if(id==="course/KSQR/sqr-cold-dep/call-tower"){
    test(text.replace(" at mike",""));
    test(text.replace("at mike","at golf correction at mike"));
  }
  if(id==="course/KSQT/sqf-inbound/ctaf-clear"){
    assert.equal(spec.exitTaxiway,"A2");
    test(text.replace(" on alpha two",""),false);
    test(text.replace("on alpha two","on alpha"),false);
    test(text.replace("on alpha two","on alpha three"),false);
    test(text.replace("on alpha two","on november three"),false);
    test(text.replace("on alpha two","on november one two three following traffic"),false);
    for(const code of ["A2","A 2","taxiway Alfa 2","alpha two"])test(text.replace("alpha two",code));
    for(const holdLines of [[{twy:"A"},{twy:"G"}],[{}],[{twy:"G3"}]]){
      test(text.replace("on alpha","on golf"),false,{...context,airport:{...context.airport,holdLines}});
    }
  }
  if(id==="course/KSQR/field-to-regional/following"){
    const ctx={...context,callsign:buildCallsign("N123","Cessna")};
    const report=text.replace("skyhawk one seven two sierra papa","cessna one two three");
    test(report,true,ctx);
    test(report.replace("one two three","one two four"),false,ctx);
  }
}
assert.ok(rejected>400);
console.log(turns.length+" clean transcripts accepted, "+rejected+" single substitutions rejected.");
