// Keep speech, the value read back, and suggested phrasing independent.
import assert from "node:assert/strict";
import {altitudeCoach} from "../radio/js/altitude-coach.js";
import {altitudeWords, spokenExample, spokenPilotCall} from "../radio/js/phraseology.js";
import {evaluateTransmission, normalizeAviationText} from "../radio/js/evaluator.js";
import {buildCallsign} from "../radio/js/callsign.js";
import {AIRPORTS} from "../radio/data/airports.js";

const callsign = buildCallsign("N172SP");
const tail = "one seven two sierra papa";
const grade = (text, altitude, voice) => evaluateTransmission(text, {altitude},
  {voice, callsign, airport:AIRPORTS.KSQR, abbrevAllowed:true});

assert.equal(altitudeWords(12000), "one two thousand");
assert.equal(altitudeWords(12500), "one two thousand five hundred");
assert.equal(altitudeWords(17900), "one seven thousand niner hundred");
assert.equal(altitudeWords(18000), "flight level one eight zero");
assert.equal(spokenExample("12,500"), "one two thousand five hundred");
assert.equal(spokenPilotCall("12500",callsign), "one two thousand five hundred");
assert.equal(spokenPilotCall("twelve thousand",callsign), "twelve thousand");
assert.equal(spokenPilotCall("squawk 1200",callsign).toLowerCase(), "squawk one two zero zero");

const groups = ["ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen"];
let checks = 0;
for (const voice of [true,false]) {
  for (const [index,group] of groups.entries()) {
    for (const [suffix,add] of [["",0],[" five hundred",500],[" and nine hundred",900]]) {
      const feet = (10+index)*1000+add;
      const standard = altitudeWords(feet);
      for (const text of [group+" thousand"+suffix+" "+tail,tail+", "+group+" thousands"+suffix+" feet"]) {
        const result = grade(text, feet, voice);
        assert.equal(normalizeAviationText(text,callsign).raw,text);
        assert.deepEqual(result.altitudes,[feet],text);
        assert.equal(result.score,100,text);
        assert.ok(result.passed,text);
        assert.deepEqual(result.polishTips,[altitudeCoach(text)],text);
        assert.ok(result.polishTips[0].includes("“"+standard+"”"),text);
        assert.equal(grade(text,feet-1000,voice).passed,false,text);
        checks++;
      }
      const correct = grade(standard+" "+tail,feet,voice);
      assert.ok(correct.passed, standard);
      assert.deepEqual(correct.polishTips,[],standard);
    }
  }
  for (const text of ["twelve two thousand", "one twelve thousand", "three zero zero", "twelve hundred",
    "one zero thousand five hundred", "negative twelve thousand", "squawking twelve thousand",
    "twelve thousand correction thirteen thousand","twelve thousand five hundred"]) {
    const result = grade(text+" "+tail,12000,voice);
    assert.equal(result.passed,false,text);
    assert.deepEqual(result.polishTips,[],text);
  }
  for (const denied of ["unable to maintain", "cannot maintain", "can't maintain", "unable to climb to", "no", "not at"]) {
    const text=denied+" twelve thousand "+tail;
    assert.equal(grade(text,12000,voice).passed,false,text);
    assert.equal(altitudeCoach(text,12000),null,text);
  }
  for (const [text,feet] of [
    ["three thousand zero feet",30000],["three hundred zero feet",3000],["twelve hundred zero feet",12000],
    ["twelve thousand correction negative twelve thousand",12000],["twelve thousand and fifty feet",12000],
    ["unable flight level three zero zero",30000],["FL 300",300],
  ]) assert.equal(grade(text+" "+tail,feet,voice).passed,false,text);
  assert.ok(grade("FL300 "+tail,30000,voice).passed);
  assert.ok(grade("FL 300 "+tail,30000,voice).passed);
  assert.ok(grade(altitudeWords(12050)+" "+tail,12050,voice).passed);
  assert.equal(grade("twelve thousand "+tail+" correction one eight two sierra papa",12000,voice).passed,false);
  assert.ok(grade("twelve thousand one eight two sierra papa correction "+tail,12000,voice).passed);
  assert.ok(grade("three thousand "+tail,3000,voice).passed);
  const context = {callsign,voice,airport:AIRPORTS.KSQR};
  assert.ok(evaluateTransmission("right three six zero climbing to three thousand "+tail,{heading:"360",altitude:3000},context).passed);
  assert.ok(evaluateTransmission("heading one hundred twenty four "+tail,{heading:"124"},context).passed);
  for (const id of ["N742NA","N12345","N3000"]) {
    const cs=buildCallsign(id);
    const spec={altitude:3000};
    assert.ok(evaluateTransmission("three thousand "+cs.fullSpoken,spec,{...context,callsign:cs}).passed,id);
    assert.equal(evaluateTransmission(cs.fullSpoken,spec,{...context,callsign:cs}).passed,false,id);
  }
  assert.ok(grade("one two zero zero zero "+tail,12000,voice).passed);
  assert.equal(grade("one two zero zero zero "+tail,1200,voice).passed,false);
  assert.equal(grade("twelve thousand one eight two sierra papa",12000,voice).polishTips.length,0);
  assert.equal(grade("three zero zero "+tail,3000,voice).passed,false);
  assert.equal(grade("twelve thousand one eight two sierra papa",12000,voice).passed,false);
  assert.equal(grade("one zero thousand five hundred "+tail,1500,voice).passed,false);
  assert.ok(grade("flight level three zero zero "+tail,30000,voice).passed);
  assert.equal(grade("flight level three zero zero "+tail,300,voice).passed,false);
  assert.deepEqual(grade("thirty thousand "+tail,30000,voice).polishTips,[altitudeCoach("thirty thousand")]);
  assert.deepEqual(grade("12,000 "+tail,12000,voice).polishTips,[]);
}
assert.match(altitudeCoach("thirty thousand"),/FL 300.*flight level three zero zero/);
for (const text of ["one two thousand","one twelve thousand","twelve two thousand","twelve thousand five",
  "twelve thousand five hundred fifty feet","twelve thousand five feet","twelve thousand two thousand",
  "twelve miles east","one hundred twenty four","twelve thousand pounds","negative twelve thousand",
  "flight level three zero zero","twelve thousand correction thirteen thousand"]) {
  assert.equal(altitudeCoach(text),null,text);
}
console.log(checks+" conversational altitude reports, standard readbacks and negative controls passed.");
