// Verify the words behind the actual clip IDs, including the order of
// separate fragments. A successful lookup alone cannot prove that order.
import assert from "node:assert/strict";
import {marius} from "../radio/data/marius.js";
import {phrases} from "../radio/data/phrases.js";
import {controllers} from "../radio/js/controller-voices.js";
import {buildCallsign,speakRunway} from "../radio/js/callsign.js";
import {spokenPilotCall} from "../radio/js/phraseology.js";
import {pilotVoices,spokenRadio,voiceParts} from "../radio/js/voice-pack.js";

const wordsById=new Map();
for(const bank of [marius, ...Object.values(phrases)]){
  for(const [words,id] of Object.entries(bank))wordsById.set(id,words);
}
function recorded(text,role,voice="marius"){
  const ids=voiceParts(text,role,"pilot",voice);
  assert.ok(ids?.length,text);
  const prefix=voice==="marius"?"":"c1-"+voice+"-";
  return ids.map(id=>{
    assert.ok(id.startsWith(prefix),text);
    const words=wordsById.get(id.slice(prefix.length));
    assert.ok(words,id);
    return words;
  }).join(" ");
}

const internationalCrossings=[
  ["Cross Runway 22R at Foxtrot, taxi via Alpha, Delta, hold short of Runway 22C.",
    "cross runway two two right at foxtrot taxi via alfa delta hold short of runway two two center"],
  ["Cross Runway 22 Center at Delta, Runway 22 Left, taxi via Sierra, Mike.",
    "cross runway two two center at delta runway two two left taxi via sierra mike"],
  ["Runway 13 Right, taxi via Bravo, Hotel, hold short of Runway 13 Left.",
    "runway one three right taxi via bravo hotel hold short of runway one three left"],
  ["Cross Runway 13L at Hotel, Runway 13R, taxi via November, Tango.",
    "cross runway one three left at hotel runway one three right taxi via november tango"]
];
for(const voice of Object.keys(controllers)){
  const full="Skyhawk one seven two Sierra Papa";
  const short="Skyhawk two Sierra Papa";
  assert.equal(recorded(full+", fly runway heading, Runway 22 Right, correction, Runway 22 Center, cleared for takeoff.","tower",voice),
    full.toLowerCase()+" fly runway heading runway two two right correction runway two two center cleared for takeoff");
  assert.equal(recorded(full+", International Ground, taxi to the Zulu ramp via Alfa, Delta, hold short of Runway 22 Center.","ground",voice),
    full.toLowerCase()+" international ground taxi to the zulu ramp via alfa delta hold short of runway two two center");
  // The first clearance is intentionally at the wrong intersection.
  assert.equal(recorded(full+", cross Runway 22 Left at Mike, taxi to the ramp via Zulu.","ground",voice),
    full.toLowerCase()+" cross runway two two left at mike taxi to the ramp via zulu");
  assert.equal(recorded(full+", correction, cross Runway 22 Left at Kilo, taxi to the ramp via Zulu.","ground",voice),
    full.toLowerCase()+" correction cross runway two two left at kilo taxi to the ramp via zulu");
  assert.equal(recorded(full+", verify you are aligned with Runway 22 Right.","tower",voice),
    full.toLowerCase()+" verify you are aligned with runway two two right");
  for(const [text,expected] of internationalCrossings){
    assert.equal(recorded(full+", "+text,"ground",voice),full.toLowerCase()+" "+expected);
  }
  // Check both the authored layout and the rotated International approach.
  for(const [departure,arrival] of [[28,19],[22,13]]){
    assert.equal(recorded(full+", International Tower, hold short of Runway "+departure+" Left, traffic landing Runway "+arrival+" Left.","tower",voice),
      full.toLowerCase()+" international tower hold short of runway "+speakRunway(departure)+" left traffic landing runway "+speakRunway(arrival)+" left");
    assert.equal(recorded(full+", Runway "+departure+" Left, line up and wait.","tower",voice),
      full.toLowerCase()+" runway "+speakRunway(departure)+" left line up and wait");
  }
  assert.equal(recorded(full+", International Ground, runway two two left, taxi via Bravo, Foxtrot, hold short of runway two two right. Landing traffic.","ground",voice),
    full.toLowerCase()+" international ground runway two two left taxi via bravo foxtrot hold short of runway two two right landing traffic");
  assert.equal(recorded(full+", Liberty Ground, Runway 32, taxi via Bravo.","ground",voice),
    full.toLowerCase()+" liberty ground runway three two taxi via bravo");
  assert.equal(recorded(full+", Liberty Tower, Runway 32, cleared to land.","tower",voice),
    full.toLowerCase()+" liberty tower runway three two cleared to land");
  assert.equal(recorded("Aircraft calling Liberty Tower, standby.","tower",voice),
    "aircraft calling liberty tower standby");
  for(let n=1;n<=36;n++){
    const num=speakRunway(n);
    assert.equal(recorded(full+", Runway "+n+"L, taxi via Bravo, Foxtrot, hold short of Runway "+n+"R.","ground",voice),
      full.toLowerCase()+" runway "+num+" left taxi via bravo foxtrot hold short of runway "+num+" right");
    assert.equal(recorded(short+", cross Runway "+n+"R at Foxtrot, continue via Alpha to Runway "+n+"L. Contact Tower 118.1.","ground",voice),
      short.toLowerCase()+" cross runway "+num+" right at foxtrot continue via alfa to runway "+num+" left contact tower one one eight point one");
  }
  assert.equal(recorded(full+", departure frequency 125.2, squawk 4263","ground",voice),
    full.toLowerCase()+" departure frequency one two five point two squawk four two six three");
  assert.equal(recorded(full+", fly heading 090, climb and maintain 5500.","approach",voice),
    full.toLowerCase()+" fly heading zero niner zero climb and maintain five thousand five hundred");
}
assert.equal(recorded("Squawk Field traffic, Bonanza four four Bravo clear of Runway 12 on Alpha, thanks for the spacing, Squawk Field.","traffic2"),
  "squawk field traffic bonanza four four bravo clear of runway one two on alfa thanks for the spacing squawk field");
// The DA42 at Twin Star uses the same name for both aircraft and airport.
for(const [station,runway] of [["Twin Star",30],["Butler County",24]]){
  const traffic=station+" traffic, Twin Star three six delta, final, Runway "+runway+", "+station+".";
  assert.equal(recorded(traffic,"traffic1"),
    (station+" traffic twin star three six delta final runway "+speakRunway(runway)+" "+station).toLowerCase());
  for(const voice of Object.keys(pilotVoices)){
    const cs=buildCallsign("N739VK","Twin Star");
    const call=spokenPilotCall(station+" traffic, Twin Star 739VK, final Runway "+runway+", full stop, "+station+".",cs);
    const ids=voiceParts(call,"pilot",voice);
    assert.ok(ids?.length,call);
    assert.equal(ids.map(id=>wordsById.get(id)).join(" "),
      (station+" traffic twin star seven three niner victor kilo final runway "+speakRunway(runway)+" full stop "+station).toLowerCase());
  }
}
for(const voice of Object.keys(pilotVoices)){
  const cs=buildCallsign("N22C");
  for(const [text,expected] of [...internationalCrossings,
    ["Hold short Runway 22 Left.","hold short runway two two left"],
    ["Holding short Runway 22 Left at Kilo, verify crossing.","holding short runway two two left at kilo verify crossing"]]){
    const spoken=spokenPilotCall(text.slice(0,-1)+", Skyhawk 22C.",cs);
    const ids=voiceParts(spoken,"pilot",voice);
    assert.ok(ids?.length,spoken);
    assert.equal(ids.map(id=>wordsById.get(id)).join(" "),expected+" skyhawk two two charlie");
    if(text.includes("22R"))assert.ok(ids.includes(phrases[voice]["runway two two right"]));
  }
  for(const prefix of ["Liberty","Liberty Municipal","Municipal"]){
    for(const unit of ["Tower","Ground"]){
      const name=prefix+" "+unit;
      assert.deepEqual(voiceParts(name,"pilot",voice),[phrases[voice][name.toLowerCase()]],name);
    }
  }
}

// Fallback voices must not pronounce a transponder code as an altitude
// or combine a heading, UTC time, altimeter setting or frequency.
assert.equal(spokenRadio("Fly heading 30, maintain 12000. Squawk 1200. Contact Approach 125.275.","approach"),
  "Fly heading zero three zero, maintain one two thousand. Squawk one two zero zero. Contact Approach one two five point two seven.");
assert.equal(spokenRadio("0100Z. Wind 0 1 0 at 12. Altimeter 29.92.","atis"),
  "zero one zero zero Zulu. Wind zero one zero at one two. Altimeter two niner niner two.");
assert.deepEqual(voiceParts("0100Z. Wind 010 at 12. Altimeter 29.92.","awos"),
  ["0","1","0","0","zulu","wind","0","1","0","at","1","2","pressure2992"].map(part=>"wx2-field-"+part));
assert.equal(spokenPilotCall("Runway 28R, cleared to land, Skyhawk 28R",buildCallsign("N28R")),
  "Runway two eight right, cleared to land, Skyhawk Two Eight Romeo");
assert.equal(spokenPilotCall("Hold short of RWY 22C, Skyhawk 22C",buildCallsign("N22C")),
  "Hold short of Runway two two center, Skyhawk Two Two Charlie");
console.log("Audio order passed across 36 parallel runways and 14 controllers, plus traffic, weather and device speech.");
