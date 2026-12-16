// Verify the words behind the actual clip IDs, including the order of
// separate fragments. A successful lookup alone cannot prove that order.
import assert from "node:assert/strict";
import {marius} from "../radio/data/marius.js";
import {phrases} from "../radio/data/phrases.js";
import {controllers} from "../radio/js/controller-voices.js";
import {buildCallsign,speakRunway} from "../radio/js/callsign.js";
import {spokenPilotCall} from "../radio/js/phraseology.js";
import {spokenRadio,voiceParts} from "../radio/js/voice-pack.js";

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

for(const voice of Object.keys(controllers)){
  const full="Skyhawk one seven two Sierra Papa";
  const short="Skyhawk two Sierra Papa";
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

// Fallback voices must not pronounce a transponder code as an altitude
// or combine a heading, UTC time, altimeter setting or frequency.
assert.equal(spokenRadio("Fly heading 30, maintain 12000. Squawk 1200. Contact Approach 125.275.","approach"),
  "Fly heading zero three zero, maintain one two thousand. Squawk one two zero zero. Contact Approach one two five point two seven.");
assert.equal(spokenRadio("0100Z. Wind 0 1 0 at 12. Altimeter 29.92.","atis"),
  "zero one zero zero Zulu. Wind zero one zero at one two. Altimeter two niner niner two.");
assert.deepEqual(voiceParts("0100Z. Wind 010 at 12. Altimeter 29.92.","awos"),
  ["wx-0","wx-1","wx-0","wx-0","wx-zulu","wx-wind","wx-0","wx-1","wx-0","wx-at","wx-1","wx-2","wx-altimeter","wx-2","wx-9","wx-9","wx-2"]);
assert.equal(spokenPilotCall("Runway 28R, cleared to land, Skyhawk 28R",buildCallsign("N28R")),
  "Runway two eight right, cleared to land, Skyhawk Two Eight Romeo");
console.log("Audio order passed across 36 parallel runways and 14 controllers, plus traffic, weather and device speech.");
