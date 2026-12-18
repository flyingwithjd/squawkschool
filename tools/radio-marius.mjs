// Offline script. Never ship the model to clients. Keep the audio IDs tied
// to the recording recipe so older cached packs keep working.
import {createHash} from "node:crypto";
import {writeFileSync} from "node:fs";
import {clipsByText} from "../radio/data/natural.js";
import {phrases} from "../radio/data/phrases.js";

import {arrivals} from "../radio/data/traffic.js";

const lines=[
  "Traffic on a two mile final, report in sight.",
  "Expect clearance in two minutes.", "Expect further instructions in two minutes.",
  "Cleared to enter Bravo airspace.", "Proceed direct Squawk International.",
  "Proceed direct Squawk Regional.", "Descend at pilot’s discretion.", "Maintain five thousand five hundred.",
  "Follow that traffic, number two",
  "Extend downwind, I will call your base.",
  "Extend downwind, I'll call your base.",
  "Line up and wait. Caution wake turbulence.",
  "Cleared for takeoff, fly runway heading.",
  "Cleared for takeoff, straight out approved.",
  "Fly runway heading, I will call your turn.",
  "Cleared touch and go, make right closed traffic.",
  "Cleared touch and go, right closed traffic.",
  "Taxi via Bravo, Foxtrot, hold short of",
  "Runway two two center", "at Delta", "at Hotel",
  "Taxi via Alfa, Delta, hold short of", "Taxi via Sierra, Mike.",
  "Taxi via Bravo, Hotel, hold short of", "Taxi via November, Tango.",
  "International Tower, hold short of", "Traffic landing",
  "Can you make short approach?", "Traffic exiting the runway.",
  "Cleared to land, hold short of", "Traffic, a jet departing",
  "Roger", "Correction", "Turn left at Charlie",
  "Taxi to the Zulu ramp via Alfa, Delta, hold short of",
  "Taxi via Sierra, Kilo, hold short of", "At Kilo, taxi to the ramp via Zulu.",
  "At Mike, taxi to the ramp via Zulu.", "Verify you are aligned with",
  "Taxi via Bravo, Mike.",
  "On Foxtrot", "at Foxtrot, continue via Alfa to", "at Foxtrot, no delay, continue via Alfa to",
  "Traffic Express jet on final", "Express is clear, cross", "contact tower eighteen one at the end",
  "verify", "via Bravo", "read back hold short", "confirm crossing", "readback correct",
  "confirm cleared for takeoff", "contact tower eighteen one", "Alfa to", "at Foxtrot, Alfa to",
  "wind", "at", "straight out approved", "on final", "number two following a",
  "number two following a Cherokee on two mile final", "Mooney", "Bonanza",
  "Cherokee is clear, turn right base now", "Mooney is clear", "Skyhawk is clear",
  "Nice go around, Skyhawk is clear", "make short approach", "jet on six mile final",
  "go around, traffic still on", "climb straight ahead, right traffic", "right closed traffic",
  "traffic Mooney midfield downwind", "traffic departing", "stay with me, taxi to the FBO via Bravo.",
  "Departure frequency one two five point two, squawk four two six three.",
  "Contact Squawk Departure one two five point two.",
  "Squawk Departure, radar contact.",
  "Squawk Approach, squawk four two six three.",
  "Radar contact, contact Squawk Tower one one eight point one.",
  "contact Squawk Tower one one eight point one",
  "contact Squawk Ground one two one point seven", "contact ground point seven",
  "International Ground", "Liberty Ground", "Liberty Tower",
  "contact Liberty Ground one two one point seven", "Liberty Ground, taxi to the FBO via Bravo.",
  "contact International Ground one two one point seven", "contact Municipal Ground one two one point seven",
  "Squawk Ground, taxi to the FBO via Bravo.", "Municipal Ground, taxi to the FBO via Bravo.",
  "International Ground, taxi to the FBO via Bravo.", "Municipal Tower", "International Approach",
  "enter right downwind", "Squawk Tower, enter right downwind", "radar contact, standby",
  "cleared into the Bravo, maintain five thousand five hundred",
  "descend at pilot’s discretion, contact International Tower one one eight point one.",
  "squawk four two six three", "radar contact", "traffic eleven o’clock, two miles, opposite direction, altitude unknown",
  "traffic no factor, radar service terminated, squawk V F R, frequency change approved",
  "say altitude", "Aircraft calling, standby.", "continue, traffic departing",
  "roger, cancel option clearance, extend downwind, I will call your base.",
  "two Sierra Papa", "one Foxtrot Whiskey",
  "Number two, follow that traffic","Number two, follow the Cherokee","Number two, follow the Bonanza",
  ...arrivals.flatMap(({short})=>[
    "Traffic, "+short+" on a two mile final. Report in sight.",
    "Number two, follow the "+short,
    short+" on final",
    "number two following a "+short+" on final",
  ]),
  "Continue, traffic holding in position","Continue, traffic rolling out",
  "Right closed traffic approved","Make right closed traffic","Cleared touch and go",
  "Report right base","Turn right base now","Number one","Straight out approved",
  "Hold short of Foxtrot","Hold short of Mike","Taxi via Bravo, hold short of Foxtrot",
  "Taxi via Bravo, hold short of Mike","Resume taxi","Traffic no factor",
  "Hold position, traffic passing left to right","Hold position, landing traffic",
  "Line up and wait","Fly runway heading","Fly runway heading, I’ll call your turn",
  "Go around, fly runway heading","Go around, make right traffic",
  "Extend downwind, I’ll call your base","Right closed traffic approved, report midfield",
  "Make right traffic, report midfield","Contact Departure one two five point two",
  "Squawk Departure, radar contact, proceed on course","Contact Ground one two one point seven",
  ...Object.keys(clipsByText).filter(t=>/^(Skyhawk|Aircraft calling|Runway|November)/.test(t)),
  ...Object.keys(phrases.control),
  ...Object.keys(phrases.control).filter(line=>line.startsWith("runway ")).flatMap(line=>[line+" right",line+" left"]),
  "stop immediately, you are not cleared across","stay on Bravo","hold position, you entered","without clearance",
  "stop, hold position, you were instructed to hold short of",
  "cancel takeoff, hold position, you were only cleared to line up and wait",
  "roll back out on downwind, I instructed you to extend downwind",
  "go around immediately","is occupied","traffic is clear","turn right base","runway is clear","Cub",
  "Unidentified aircraft","north","south","west","east","northeast","northwest","southeast","southwest",
  "of Squawk Regional, turn away immediately. You entered Class Charlie without two way communications.",
  "cleared for takeoff, fly runway heading, I will call your turn",
  "wind zero","wind one","wind two","wind three",
  "right, cleared to land", "right, cleared for the option",
  "Squawk Tower, wind","contact Ground point seven","readback correct",
  "traffic no factor, resume own navigation","hold position, give way to the fuel truck",
  "number two following a Cub on final", "number two following a Skyhawk on final",
  "number two following a Mooney on final", "number two following a Bonanza on final",
  "number two following a Cherokee on final",
  ...Object.keys(phrases.control).filter(line=>line.startsWith("runway ")).map(line=>line+" right, cleared to land."),

  "radar service terminated, squawk VFR, frequency change approved"
];
const bank={},jobs=[];
for (const line of lines) {
  const key=line.toLowerCase().replace(/[,.!?:]/g," ").replace(/\s+/g," ").trim();
  if(Object.hasOwn(bank,key))continue;
  const text=line.replace(/hold position/gi,"Hold, position").replace(/^resume taxi$/i,"Resume, taxi.").replace(/\bfbo\b/gi,"F B O").replace(/\bvfr\b/gi,"V F R").replace(/\bifr\b/gi,"I F R").replace(/\balfa\b/gi,"Alpha");
  const id="m"+createHash("sha256").update("marius-1|"+text).digest("hex").slice(0,12);
  bank[key]=id;
  jobs.push([id,text]);
}
writeFileSync("radio/data/marius.js","// Generated by tools/radio-marius.mjs\nexport const marius="+JSON.stringify(bank,null,2)+";\n");
console.log(JSON.stringify(jobs));
