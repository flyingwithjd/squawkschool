// Numeric fields remain separate even when a pilot signs off without a pause.
// A number heard as part of an ID must not also count as a readback.
import assert from "node:assert/strict";
import {buildCallsign,spellString,speakRunway} from "../radio/js/callsign.js";
import {altitudeWords} from "../radio/js/phraseology.js";
import {evaluateTransmission,normalizeAviationText} from "../radio/js/evaluator.js";
import {AIRPORTS} from "../radio/data/airports.js";

let count=0;
const errors=[];
function check(text,spec,pass=true,tail="N172SP"){
  for(const voice of [true,false]){
    const callsign=buildCallsign(tail);
    const result=evaluateTransmission(text,spec,{voice,callsign,airport:AIRPORTS.KSQR,abbrevAllowed:true});
    count++;
    if(result.passed!==pass)errors.push({text,spec,voice,heard:normalizeAviationText(text,callsign).digitText,summary:result.summary});
  }
}
const id="one seven two sierra papa";
const alt={altitude:3000};
check("one eight two sierra papa",{callsign:true},false);
check("four thousand one eight two sierra papa",{altitude:4000},false);
check(id,{callsign:true});
check("two sierra papa",{callsign:true,allowAbbrev:true});
for(const name of ["N172SP","N831FW","N576Y","N5241G","N914CA","N758AV","N642BD","N530WP"]){
  const cs=buildCallsign(name);
  for(const altitude of [700,1500,2500,3000,3500,4500,5000,5500]){
    const phrase=altitudeWords(altitude);
    const spec={altitude};
    const tail=spellString(cs.body);
    for(const callsign of [tail,cs.fullSpoken,cs.body,cs.tail,cs.slangSpoken,"November "+tail]){
      check(phrase+" "+callsign,spec,true,name);
      check(callsign+", "+phrase,spec,true,name);
      check(altitude.toLocaleString("en-US")+", "+callsign,spec,true,name);
    }
    check(altitudeWords(altitude+500)+" "+tail,spec,false,name);
    check(phrase+" "+spellString("9"+cs.body.slice(1)),spec,cs.body.startsWith("9"),name);
  }
}
for(const phrase of ["three thousand","at three thousand","three zero zero zero","three thousand feet",
  "four thousand correction three thousand","currently level at three thousand","thirty hundred","3,000"]){
  check(phrase+" "+id,alt);
}
for(const phrase of ["three thousand one hundred","three thousand and five hundred","three thousand correction four thousand",
  "three thousand four thousand","three thousand five hundred","thirty five hundred","squawking three zero zero zero",
  "not at three thousand","negative three thousand","altimeter three zero zero zero","heading three zero zero zero",
  "two thousand climbing to three thousand","three thousand feet correction three thousand five hundred"]){
  check(phrase+" "+id,alt,false);
}
for(const tail of ["one eight two sierra papa","one seven two sierra tango","sierra papa","one one seven two sierra papa",""]){
  check("three thousand "+tail,alt,false);
}
for(const phrase of ["three thousand five hundred","three thousand and five hundred","thirty five hundred","three five hundred","three point five thousand"]){
  check(phrase+" "+id,{altitude:3500});
}
for(const p of ["out of seven hundred for three thousand","climbing through seven hundred feet to three thousand"]){
  check(p+" "+id,{altitude:700});
  check(p+" "+id,{altitude:3000},false);
}
for(const p of ["heading one eight zero","one eight zero","right to one eight zero","turning one eighty",
                "heading two seven zero correction one eight zero"]){
  check(p+" "+id,{heading:"180"});
}
for(const p of ["heading 180 heading 270","heading one eight zero correction two seven zero","turning zero eight zero","heading 181"]){
  check(p+" "+id,{heading:"180"},false);
}
for(const p of ["tower one one eight point one","one one eight point one","tower eighteen one","eighteen one","one eighteen one",
                "over to tower one one eight point one","tower 118.10","118.2 correction 118.1"]){
  check(p+" "+id,{freq:"118.1"});
}
for(const p of ["tower one one eight point two","tower 118.1 correction 118.2","118.1 and 118.2","ground point one"]){
  check(p+" "+id,{freq:"118.1"},false);
}
check("ground point seven two sierra papa",{freq:"121.7"});
check("tower 118.1 two sierra papa",{freq:"118.1"});
check("Skyhawk one eight one sierra papa",{freq:"118.1"},false,"N181SP");
check("one eight zero sierra papa",{heading:"180"},false,"N180SP");
check("three thousand one seven two sierra papa",{altitude:3000,heading:"172"},false);
for(let n=1;n<=36;n++){
  const spec={runway:String(n),runwayCritical:true};
  const digits=speakRunway(n);
  check("cleared to land "+digits+" "+id,spec);
  check("runway "+digits+" "+id,spec);
  check("runway "+digits+" one eight two sierra papa",spec,false);
  check("runway "+speakRunway(n%36+1)+" "+id,spec,false);
}
for(const p of ["squawk","squawking"]){
  check(p+" four two six three "+id,{keywords:[{label:"Code",any:["squawk 4263"],critical:true}]});
}
console.log(count+" numeric readbacks, "+errors.length+" unexpected grades");
if(errors.length)console.error(errors.slice(0,15));
assert.equal(errors.length,0);
