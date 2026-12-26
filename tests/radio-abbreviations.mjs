import assert from "node:assert/strict";
import {course,practiceCases,withFlightSeed} from "../radio/data/school.js";
import {createAirport} from "../radio/data/airports.js";
import {runwayPlan} from "../radio/data/runways.js";
import {controllerDelivery} from "../radio/data/controller-calls.js";
import {buildCallsign,canAbbreviate,RANDOM_TAILS,validTail} from "../radio/js/callsign.js";
import {identificationRound} from "../radio/js/drills.js";
import {evaluateTransmission} from "../radio/js/evaluator.js";

const airport=createAirport("KSQI");
const weather={atisCode:"M",atisWord:"Mike",windDir:220,windSpd:6,
  observedUTC:"1853",altimeter:"30.02",temp:18,dew:8};
const callsign=buildCallsign("N172SP");
const mission=course.find(m=>m.id==="international-arrival");
const {steps}=runwayPlan(airport.id).scenario(mission.build(callsign,weather,"real",{}));
const step=id=>steps.find(s=>s.id===id);
const ctx={airport,weather,callsign};
const grade=(text,spec={},extra={})=>evaluateTransmission(text,spec,{...ctx,abbrevAllowed:true,...extra});

// Listening all the way through matters. Include shared endings as well
// as a call that differs only in the last digit or letter.
for(const tail of [...RANDOM_TAILS,"N9Z","N1A","N99999","N91J","N123HQ"]){
  const round=identificationRound({tail,type:"Skyhawk"});
  const own=buildCallsign(tail,"November").fullSpoken;
  const others=round.filter(q=>q.answer==="Keep listening");
  assert.equal(round.length,5);
  assert.equal(new Set(others.map(q=>q.text)).size,3);
  const changed=new Set();
  for(const q of round){
    assert.equal(q.role,"approach");
    assert.equal(q.text.startsWith(own+","),q.answer==="Acknowledge the handoff");
    if(q.answer==="Keep listening"){
      const other=q.why.match(/\bN[A-Z0-9]+\b/)[0];
      assert.ok(validTail(other),other);
      assert.equal(other.length,tail.length);
      assert.ok(q.text.startsWith(buildCallsign(other,"November").fullSpoken+","));
      const positions=Array.from(tail,(_,i)=>i).filter(i=>tail[i]!==other[i]);
      assert.equal(positions.length,1);
      changed.add(positions[0]);
    }
  }
  assert.ok(changed.has(1) && changed.has(tail.length-1));
  assert.equal(changed.size,Math.min(3,tail.length-1));
}

// Approach may shorten the ID. That permission ends on changing to Tower,
// even though the pilot just read back the Tower frequency in short form.
assert.ok(step("initial").atcReply.text.startsWith(callsign.fullSpoken));
assert.equal(step("inbound").arrivalAtc.setsAbbrev,true);
assert.ok(step("tower").atcReply.text.startsWith(callsign.fullSpoken));
assert.equal(step("report").atcReply.setsAbbrev,true);
// The same pilot can identify by model while ATC uses November. The
// first abbreviated address is station-specific, including after a handoff.
for(const guided of [false,true]){
  const run=controllerDelivery(structuredClone({steps}),callsign,{guided,seed:7});
  const delivered=id=>run.steps.find(s=>s.id===id);
  const registration=buildCallsign(callsign.tail,"November");
  const firstShort=guided?registration.abbrevSpoken:registration.slangSpoken;
  for(const [id,field,name] of [
    ["initial","atcReply",registration.fullSpoken],
    ["boundary","arrivalAtc",firstShort],
    ["direct","arrivalAtc",registration.slangSpoken],
    ["inbound","arrivalAtc",registration.abbrevSpoken],
    ["tower","atcReply",registration.fullSpoken],
    ["report","atcReply",firstShort],
    ["call-ground-ramp","atcReply",registration.fullSpoken]
  ]){
    const heard=delivered(id)[field].text;
    assert.equal(heard,name+step(id)[field].text.slice(step(id)[field].text.indexOf(",")),id);
    assert.equal(delivered(id).hint,step(id).hint,id);
  }
  const replay=controllerDelivery(structuredClone(run),callsign,{guided,seed:7});
  assert.deepEqual(replay,run);
}
for(const [id,allowed] of [["initial",false],["bravo",true],["handoff",true],
  ["tower",false],["entry",false],["report",false],["check",true],
  ["land",true],["readback-point-seven",true],["call-ground-ramp",false]]){
  const {hint,evalSpec}=step(id);
  const example=allowed?callsign.abbrevSpoken:callsign.fullSpoken;
  assert.ok(hint.includes(example),hint);
  for(const voice of [false,true]){
    const score=who=>grade(hint.replace(example,who),evalSpec,{voice,abbrevAllowed:allowed});
    assert.equal(score(callsign.fullSpoken).score,100,hint);
    for(const registration of ["November One Seven Two Sierra Papa","N172SP"]){
      const full=score(registration);
      assert.equal(full.score,100,id+" "+registration);
      assert.ok(full.checklist.some(c=>c.ok && c.label==="Callsign (N172SP)"),id+" "+registration);
    }
    if(evalSpec.facility && !allowed){
      for(const prefix of ["Skyhawk November","November Skyhawk"]){
        const both=score(prefix+" One Seven Two Sierra Papa");
        assert.ok(both.passed && both.polishTips.some(t=>t.includes("one prefix")),id);
      }
      assert.equal(score("Cherokee November One Seven Two Sierra Papa").passed,false,id);
      assert.equal(score("November Cherokee One Seven Two Sierra Papa").passed,false,id);
    }
    for(const who of [callsign.abbrevSpoken,callsign.slangSpoken,"November two Sierra Papa","2SP"]){
      const result=score(who);
      assert.equal(result.passed,true,id+" "+who);
      assert.equal(result.score,allowed?100:92,id+" "+who);
      assert.equal(result.needsReadback,false);
      assert.equal(result.polishTips.filter(t=>t.includes("cost points")).length,allowed?0:1);
      if(!allowed)assert.match(result.polishTips[0],/cost points.+handoff.+AIM 4-2-4/);
    }
    for(const wrong of ["Skyhawk one eight two Sierra Papa","three Sierra Papa",""]){
      assert.ok(score(wrong).missingCritical.includes("Callsign (Skyhawk 172SP)"),id+" "+wrong);
    }
  }
}

// If the last three also start the registration, a full contact must
// not grow when the same script is processed for a channel change.
for(const tail of ["N12121","N99999","N4444"]){
  const cs=buildCallsign(tail);
  const arrival=runwayPlan(airport.id).scenario(mission.build(cs,weather,"real",{}));
  for(const id of ["initial","tower","call-ground-ramp","land"]){
    const s=arrival.steps.find(step=>step.id===id);
    const name=id==="land"?cs.abbrevSpoken:cs.fullSpoken;
    assert.equal(s.hint.split(name)[1].match(/^[, .]*(?:one|two|four|niner)\b/i),null,s.hint);
    assert.equal(grade(s.hint,s.evalSpec,{callsign:cs,abbrevAllowed:s.evalSpec.allowAbbrev}).score,100,s.hint);
    if(s.atcReply)assert.ok(s.atcReply.text.startsWith(cs.fullSpoken+","),s.atcReply.text);
  }
}

// Ensure a user's own registration cannot defeat the point of either
// exercise. The first two overlap the two possible arrivals' endings.
for(const tail of ["N112M","N288B","N128R","N12121","N2SP","N3A"]){
  const cs=buildCallsign(tail);
  const drill=id=>practiceCases.find(m=>m.id==="radio-"+id);
  for(const seed of [1,351,92521]){
    const build=id=>withFlightSeed(seed,()=>runwayPlan("KSQM").scenario(drill(id).build(cs,weather,"real")));
    const clear=build("last-three");
    const short=cs.body.length>3;
    assert.equal(!!clear.steps[2].evalSpec.allowAbbrev,short,tail);
    assert.equal(canAbbreviate(cs,clear.initialTraffic),short,tail);
    const verify=build("similar-callsigns");
    assert.ok(verify.steps[0].prompt.includes(cs.slangSpoken),tail);
    assert.ok(verify.initialTraffic[0].label.endsWith(cs.shortChars));
    assert.ok(verify.steps.every(s=>!s.evalSpec?.allowAbbrev));
  }
}

// "November" in the ID isn't evidence that the pilot heard ATIS November.
for(const voice of [false,true]){
  const {evalSpec,hint}=step("initial");
  const first=hint.replace(callsign.fullSpoken,"November One Seven Two Sierra Papa");
  const check=text=>grade(text,evalSpec,{voice,abbrevAllowed:false,positionReport:true,
    weather:{...weather,atisCode:"N",atisWord:"November"}});
  assert.equal(check(first.replace("information Mike","information November")).score,100);
  assert.equal(check(first).passed,false);
  assert.equal(check(first.replace("with information Mike","")).passed,false);
}

// Runtime tuning state takes precedence over static readback defaults.
assert.equal(grade("2SP",{allowAbbrev:false}).score,100);
assert.equal(grade("2SP",{allowAbbrev:true},{abbrevAllowed:false}).score,92);
const arrival=course.find(m=>m.id==="sqr-arrival");
const landing=arrival.build(callsign,weather,"real",{intents:["tng","full"]}).steps.find(s=>s.id==="arr-l1-rb-clr");
const regional=createAirport("KSQR");
for(const voice of [false,true]){
  const readback=text=>grade(text,landing.evalSpec,{airport:regional,voice});
  for(const id of ["2SP","two sierra papa","for two sierra papa","for 2SP","Skyhawk 2SP","N172SP"]){
    const res=readback("cleared to land two eight right "+id);
    assert.equal(res.score,100,id);
    if(id==="two sierra papa")assert.ok(res.checklist.some(c=>c.label==="Callsign (2SP)" && c.ok));
  }
  for (const id of ["four two sierra papa","42SP","skyhawk four two sierra papa","one eight two sierra papa","two sierra tango",""]) {
    assert.equal(readback("cleared to land two eight right "+id).passed,false,id);
  }
  assert.match(readback("cleared to land two eight right").retryHint,/just “Two Sierra Papa”/);
  for(const id of ["172SP","2SP","Skyhawk Two Sierra Papa","Skyhawk 172SP","Cessna 172SP","November one seven two Sierra Papa","N172SP"]){
    const res=grade("International Tower "+id,{facility:["International Tower"]},{voice,abbrevAllowed:false});
    assert.equal(res.score,/^(?:172SP|2SP|Skyhawk Two)/.test(id)?92:100,id);
  }
}
// Fast readbacks heard on tower frequencies. After a runway number the
// next digit may be the first character of a short registration.
for (const [number,tail,spec,correct,wrong] of [
  [28,"N15274",{runway:"28",runwayCritical:true,keywords:[{label:"Land",any:["cleared to land"],critical:true}]},
    "cleared to land on two eight two seven four",["cleared to land on two seven two seven four","cleared to land on two eight two seven five"]],
  [28,"N3842L",{runway:"28",runwayCritical:true,keywords:[
      {label:"Option",any:["cleared for the option"],critical:true},{label:"Sequence",any:["number two"],critical:true}]},
    "two eight clear for the option number two four two lima",["two eight clear for the option number three four two lima","two eight clear for the option number two five two lima"]],
  [31,"N163T",{runway:"31",runwayCritical:true,keywords:[{label:"Takeoff",any:["cleared for takeoff"],critical:true}]},
    "cleared for takeoff three one six three tango",["cleared for takeoff three two six three tango","cleared for takeoff three one seven three tango"]],
  [10,"N62KY",{holdShort:"10"},
    "right turn charlie hold short of one zero two kilo yankee",["hold short of one one two kilo yankee","hold short of one zero two kilo tango"]]
]){
  for(const voice of [false,true]){
    const check=text=>grade(text,spec,{voice,callsign:buildCallsign(tail),airport:createAirport("KSQM",{tower:number})});
    assert.equal(check(correct).score,100,correct);
    for (const text of wrong)assert.equal(check(text).passed,false,text);
  }
}
assert.equal(canAbbreviate(buildCallsign("N2SP")),false);
assert.equal(canAbbreviate(callsign,[{label:"Express 412"}]),true);
for(const label of ["Skyhawk 982SP","Bonanza 2PS","Cherokee 3SP"]){
  const traffic=[{label}];
  assert.equal(canAbbreviate(callsign,traffic),false,label);
  const short=grade("Skyhawk 2SP",{},{traffic});
  assert.equal(short.needsReadback,true,label);
  assert.match(short.retryHint,/similar callsign/);
  assert.equal(grade("Skyhawk 172SP",{},{traffic}).score,100,label);
}

// Skipping the type is different from positively identifying yourself as
// another aircraft. A make or model is fine. Preserve traffic references.
for(const voice of [false,true]){
  for(const [type,make,other] of [
    ["Skyhawk","Cessna","Cherokee"],["Cherokee","Piper","Cessna"],
    ["Twin Star","Diamond","Cirrus"],["Vision Jet","Cirrus","Piper"],
    ["Cirrus","Cirrus","Vision Jet"],["Pitts","Pitts","Bonanza"]
  ]){
    const check=(text,spec={})=>grade(text,spec,{callsign:buildCallsign("N172SP",type),voice});
    for(const prefix of [type,make,"November",""]){
      assert.equal(check(prefix+" Two Sierra Papa").score,100,prefix+" "+type);
      assert.equal(check(prefix+" One Seven Two Sierra Papa").score,100);
    }
    for(const id of ["Two Sierra Papa","172SP"]){
      const wrong=check(other+" "+id);
      assert.equal(wrong.passed,false,other+" "+type);
      assert.match(wrong.retryHint,/aircraft name/);
    }
    assert.equal(check("Following the "+other+", Two Sierra Papa").score,100);
  }
  const takeoff={runway:"32",runwayCritical:true,keywords:[{label:"Takeoff",any:["cleared for takeoff"],critical:true}]};
  for(const runway of ["three two","thirty two","32"]){
    const read=(id,rwy=runway)=>grade("cleared for takeoff runway "+rwy+" "+id,takeoff,{voice});
    // Only typed compound numbers receive the digit-by-digit deduction.
    const expected=!voice && runway==="thirty two"?92:100;
    assert.equal(read("two sierra papa").score,expected);
    assert.equal(read("one seven two sierra papa").score,expected);
    assert.equal(read("three sierra papa").passed,false);
    assert.equal(read("two sierra papa","thirty one").passed,false);
  }
}

// With no pauses, adjacent numeric reports still need independent IDs.
for(const [tail,text,spec] of [
  ["N576Y","hold short runway three two seven six Yankee",{holdShort:"32"}],
  ["N12345","Tower one one eight point one three four five",{freq:"118.1"}],
  ["N172SP","ground point seven for two sierra papa",{freq:"121.7"}],
  ["N172SP","hold short runway three two uh two sierra papa good day",{holdShort:"32"}],
  ["N172SP","heading three six zero for 2SP",{heading:"360"}],
  ["N172SP","hold short runway three two for two sierra papa",{holdShort:"32"}],
  ["N12345","roger three four five four thousand five hundred",{altitude:4500}],
  ["N12345","three four five four thousand five hundred",{altitude:4500}],
  ["N12345","Skyhawk one two three four five four thousand five hundred",{altitude:4500}],
  ["N1181","Tower 1181 Skyhawk one eight one",{freq:"118.1"}],
  ["N12345","squawk four two six three three four five",
    {keywords:[{label:"Code",any:["squawk 4263"],critical:true}]}],
  ["N7392K","Skyhawk 92K",{}]
]){
  assert.equal(grade(text,spec,{callsign:buildCallsign(tail)}).score,100,text);
}
for(const text of ["ground point seven four two sierra papa","ground point seven for two sierra tango",
  "ground point seven Skyhawk for two Sierra Papa","ground point six for two Sierra Papa"]){
  assert.equal(grade(text,{freq:"121.7"}).passed,false,text);
}
for(const text of ["heading three four five","Tower point three four five","Skyhawk 92345"]){
  assert.equal(grade(text,{},{callsign:buildCallsign("N12345")}).passed,false,text);
}
for(const text of ["three four six four thousand five hundred","three four five five thousand five hundred","3454 thousand five hundred","four thousand five hundred"]){
  assert.equal(grade(text,{altitude:4500},{callsign:buildCallsign("N12345")}).passed,false,text);
}
// The route can start immediately after an abbreviated callsign, even
// when the registration has room for another phonetic letter.
for(const [tail,id] of [["N51877","eight seven seven"],["N3467K","six seven Kilo"],["N172SP","Two Sierra Papa"]]){
  for(const voice of [true,false]){
    const taxi=text=>grade(text,{taxiways:["B"],taxiCritical:true},{voice,callsign:buildCallsign(tail)});
    assert.equal(taxi(id+" Bravo to the FBO staying with you").score,100,id);
    assert.equal(taxi(id+" Delta to the FBO staying with you").passed,false);
    assert.equal(taxi(id+" Bravo to the F B O").score,100);
    assert.equal(taxi(id+" Delta Bravo to the FBO").passed,false);
    assert.equal(taxi(id+" to the ramp").passed,false);
    assert.equal(taxi("one eight zero Bravo to the ramp").passed,false);
  }
}
console.log("ATC abbreviations, handoffs, similar callsigns and numeric sign-offs passed.");
