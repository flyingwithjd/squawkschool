// Speak the guided example locally in the same Heart pilot voice as
// the reusable name and digit recordings. One clause can be used on
// several runways without synthesizing speech on the student's device.
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {recordingKey} from "../radio/js/voice-info.js";
import {trafficName} from "../radio-live/ctaf.js";
import {radioFleet} from "../radio/data/frequency-calls.js";
import {routePhrases,limitName} from "../radio-live/ground-routes.js";
import {ends,taxiName} from "../radio-live/runways.js";
import {installTakes} from "./install-live-audio.mjs";

const lines=JSON.parse(readFileSync(new URL("./radio-help-lines.json",import.meta.url)));
// Keep each long readback in one breath. Custom registrations are
// attached separately by the same pilot. Exclude controller-only text.
const clauses=new Set(lines.map(recordingKey));
function add(text){
  const k=recordingKey(text);
  if(clauses.has(k))return;
  clauses.add(k);
  lines.push(text[0].toUpperCase()+text.slice(1));
}
for(const end of ends.KSQX){
  for(const [key,text] of routePhrases(end)){
    if(!/^(keep|wait)/.test(key))add(text);
  }
}
for(const field of ["KSQM","KSQX"]){
  const ramp=field==="KSQX"?"north ramp":"FBO ramp";
  for(const code of ["Bravo","Foxtrot","Hotel"]){
    const at="at the "+ramp+" with information "+code+", ";
    add(at+"request taxi for departure.");
    add(at+"request progressive taxi.");
    if(field==="KSQM")add("at the FBO ramp with "+code+", request progressive taxi.");
  }
  for(const {rw,entry,off} of ends[field]){
    const exit="clear of "+limitName(rw)+" at "+taxiName[off]+", ";
    add(exit+"taxi to the "+ramp+".");
    add(exit+"request taxi back for departure.");
    const report="holding short of "+limitName(rw)+" at "+taxiName[entry]+", ready for departure";
    add(report+".");
    const pattern=field==="KSQM"&&rw.endsWith("L")?"left":"right";
    add(report+", request "+pattern+" closed traffic.");
    for(const heading of ["north","east","south","west"]){
      add(report+", "+heading+"bound.");
      add(report+", "+heading+"bound, request flight following.");
    }
  }
}
// Preserve the runway designator in the same breath as its number.
// The side of a pattern, an exit turn and a suffix are independent.
for(const {rw,entry,off,hand,via} of ends.KSQM){
  const runway=limitName(rw),lane=taxiName[via],exit=taxiName[off],hold=taxiName[entry];
  const pattern=rw.endsWith("L")?"left":"right",fromRamp=hand==="left"?"right":"left";
  for(const text of [
    "Holding short of "+runway+" at "+hold+".", "Holding short of "+runway+".",
    "Clear of "+runway+" at "+exit+".","Clear of "+runway+" at "+exit+", request progressive taxi to the FBO ramp.",
    runway+", taxi via "+lane+", "+hold+".", runway+", taxi back via "+lane+", "+hold+".",
    runway+", via "+lane+", hold short of "+exit+".",
    "Taxi via "+lane+", "+hold+".", "Via "+lane+".", "Continue on "+lane+".",
    "Hold short of "+exit+".","Hold short of "+hold+".","Holding position on "+exit+".",
    fromRamp+" on "+lane+".", fromRamp+" on "+lane+" to the FBO ramp.",
    hand+" on "+lane+", hold short of "+hold+".",
    hand+" on "+hold+".", "To the FBO ramp via "+lane+".", lane+" to the run-up area.",
    hand+" at "+exit+".","Enter "+pattern+" downwind "+runway+".",
    "Midfield "+pattern+" downwind "+runway+".",pattern+" downwind "+runway+".",
    "Back on "+pattern+" downwind "+runway+".","Turning "+pattern+" base "+runway+".",
    pattern+" base "+runway+"."
  ])add(text);
}
for(const phrase of ["Left closed traffic after the touch and go.",
  "Extending left downwind, you'll call my base.","Will report turning left base.",
  "Left crosswind, will report midfield downwind.","Will report midfield left downwind.",
  "Left traffic, will report midfield downwind.","Going around, left traffic.",
  "Request left closed traffic.","Left closed traffic.","Left downwind past the numbers.",
  "One right three sixty, will report back on downwind."])add(phrase);
// The optional study view separates the starting point from the
// intended taxi route. Keep the uninterrupted full call as well.
add("Say again the runway.");
for(const phrase of ["In position.","Request cancel flight following.","Request higher.",
  "We'll make this a full stop.","We'll make this a touch and go.",
  "We'll make this a low approach.","We'll make this a stop and go.",
  "Request southbound transition over the field.",
  "Request westbound transition over the field.","Request lower.",
  "Request northbound transition over the field.","Request eastbound transition over the field.",
  "Still holding short of.","Ready to continue.","Extending left downwind."])add(phrase);
// These are voluntary calls while the pilot is waiting. Keep the runway
// side with its number and the entire request in the same recording.
for(const {rw} of ends.KSQX){
  const runway=limitName(rw);
  add("In position "+runway+", verify takeoff clearance.");
  add("In position "+runway+", ready for departure.");
  add("Still holding short of "+runway+", ready to continue.");
}
for(const field of ["KSQA","KSQT"])for(const {rw} of ends[field]){
  const leg=field==="KSQA"?"left":"right";
  for(const reason of ["traffic","spacing"])add("Extending "+leg+" downwind "+limitName(rw)+" for "+reason+".");
}
add("Taxiing from the ramp.");
add("Taxiing to the ramp via Alpha.");
add("Request progressive taxi to the FBO ramp.");
for(const text of [
  "What number are we for departure?", "How long is the delay?",
  "Affirmative, ready when you are.", "Negative, we need a little more time.",
  "About two minutes, we'll advise when ready.", "Ready now.",
  "Request progressive taxi to the north ramp.", "North ramp."
])add(text);
for(const {rw} of ends.KSQX){
  if(!["5R","23L","5L","23R"].includes(rw))continue;
  const where="clear of "+limitName(rw)+" at Bravo";
  if(["5R","23L"].includes(rw))add(where+", north ramp.");
  else{
    add("Bravo, hold short of "+limitName(rw)+".");
    add(where+", taxi to the north ramp.");
    add(where+", request progressive taxi to the north ramp.");
    add("Cross "+limitName(rw)+" at Bravo.");
  }
  add(where+".");
}
// Twin Star traffic is the airport. A DA42 at this particular field
// identifies as Diamond to keep the pilot and station unmistakable.
for(const text of ["Diamond.","Say altimeter.","Then departing eastbound.",
  "Request return to Liberty for landing.","Request return to Summit for landing."])add(text);
for(const field of ["KSQT","KSQA"])for(const {rw} of ends[field]){
  const side=field==="KSQT"?"right":"left";
  add("Extending "+side+" downwind "+limitName(rw)+" for spacing.");
}
for(const actor of radioFleet){
  const type=actor.short;
  for(const leg of ["downwind","base","final"])for(const topic of ["position","intentions"])
    add(type+" on "+leg+", say "+topic+".");
  for(const leg of ["downwind","base","final"]){
    if(type!=="Diamond")add("Number two behind the "+type+" on "+leg+".");
    add(trafficName({actor})+" on "+leg+", which runway are you landing on?");
  }
}
add("On base.");
add("Say intentions.");
for(const field of ["KSQM","KSQX"])for(const {rw} of ends[field]){
  add("Confirm hold short of "+limitName(rw)+".");
  add(limitName(rw)+".");
}
add("Inbound to overfly midfield.");
add("Which runway are you landing on?");
add("Say runway in use.");
add("Which runway should I expect for departure?");
add("Which runway should I expect for landing?");
add("Staying outside the pattern for traffic joining downwind.");
// Record the position in a single breath. A 10-mile inbound may have
// moved closer by the time the student is ready to make the first call.
for(const sector of ["northwest","southeast","northeast","southwest"]){
  for(const d of ["ten","niner","eight","seven","six"])add(d+" miles "+sector+", two thousand five hundred.");
  for(const d of ["six","five","four","three"])add(d+" miles "+sector+".");
}
for(const sector of ["north","south"])for(const d of ["five","four"])add(d+" miles "+sector+".");
for(const field of ["KSQT","KSQA"])for(const {rw} of ends[field]){
  const side=field==="KSQT"?"right":"left";
  add("Inbound for the forty-five to "+side+" downwind, "+limitName(rw)+".");
  for(const where of ["approaching","abeam","past"])
    add(side+" downwind "+limitName(rw)+", "+where+" the numbers.");
}
for(const question of ["Verify hold short instructions.","Verify the runway crossing.",
  "Verify takeoff clearance.","Verify line up and wait.","Verify landing clearance."])add(question);
// Keep the most common first-contact introductions at a natural cadence.
// Other registrations still use their own complete type and number.
for(const station of ["Liberty Ground","Summit Ground","Liberty Tower","Summit Tower",
  "Squawk Departure","Butler County traffic","Twin Star traffic"]){
  for(const type of ["Skyhawk","November"]){
    add(station+", "+type+" One Seven Two Sierra Papa.");
  }
}
const keys=new Set();
const jobs=lines.map(text=>{
  const key=recordingKey(text);
  if(!key||keys.has(key))throw Error("Duplicate pilot example "+key);
  keys.add(key);
  const pronunciation=text.replace(/\bFBO\b/g,"F B O")
    .replace(/\bLima\b/g,"Lee mah");
  const id="help"+createHash("sha256").update("Heart|"+pronunciation).digest("hex").slice(0,14);
  return {id,voice:"pilot",role:"squawk",text,pronunciation,key,seed:7};
});
if(process.argv[2]==="--install"){
  const {records}=installTakes(jobs,process.argv[3]);
  writeFileSync("radio-live/help-takes.js","// Generated by tools/radio-help-calls.mjs\nexport const examples = "+JSON.stringify(records,Object.keys(records).sort(),2)+";\n");
  console.log(jobs.length,"pilot examples installed");
}else console.log(JSON.stringify(jobs));
