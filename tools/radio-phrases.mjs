// Offline inventory for the local Kokoro voice pack. One speaker throughout a call.
import {createHash} from "node:crypto";
import {writeFileSync,existsSync} from "node:fs";
import {speakRunway,buildCallsign,PHONETIC,DIGITS_TTS,AIRCRAFT_TYPES,RADIO_AIRCRAFT} from "../radio/js/callsign.js";
import {altitudeWords} from "../radio/js/phraseology.js";
import {ATIS_LETTERS,AIRPORTS} from "../radio/data/airports.js";

import {visitors,trafficBanks,arrivals} from "../radio/data/traffic.js";

import {reports} from "../js/viz/call-map.js";
import {examples,callParts} from "../js/viz/radio-examples.js";

// Render complete teaching calls for natural pauses. Keep separate position
// fragments too, so a custom identifier can use the same local voice.
const teaching = new Map([
  ...reports.map(t=>t.text),
  ...examples.flatMap(([id])=>[callParts(id)[2],callParts(id).join(", ")])
].map(line=>[line.toLowerCase().replace(/[,.!?:]/g," ").replace(/\s+/g," ").trim(),line.toLowerCase().replace(/\.$/,"")]));
const parts={}, jobs=[];
const heights=new Set([0,400,600,650,750,2000,2500,3000,3500,4000,4200,4500,4800,5000,5200,5500,6000]);
for(const ap of Object.values(AIRPORTS))for(const n of Object.values(ap.nodes))heights.add(n.altFt);
const directions="north northeast east southeast south southwest west northwest".split(" ");
const runways=Array.from({length:36},(_,i)=>"runway "+speakRunway(i+1));
const common=[...runways,...[...heights].map(altitudeWords),"right","left","center"];
const positions=[...directions,"six miles","eight miles","ten miles","twelve miles","inbound right downwind","Squawk Field traffic","Squawk Field","Butler County traffic","Butler County","Twin Star traffic","Twin Star","full stop","right downwind","right base","final","clear of","on alfa"];
const tails=[
  ...RADIO_AIRCRAFT.flatMap(a=>["N172SP","N831FW"].flatMap(t=>{
    const cs=buildCallsign(t,a.names[0]);
    return [cs.fullTts,cs.abbrevTts];
  })),
  ...AIRCRAFT_TYPES.map(t=>t.short),...DIGITS_TTS,...Object.values(PHONETIC)
];
function add(speaker,voice,phrases) {
  const dict=parts[speaker]??={};
  for (let text of phrases) {
    text=text.toLowerCase();
    if (dict[text]) continue;
    const spoken = teaching.get(text) ?? text;
    const file="v"+createHash("sha256").update(voice+"|"+spoken).digest("hex").slice(0,12);
    dict[text]=file;
    if(!existsSync("radio/audio/"+file+".ogg")&&!existsSync("radio/audio/"+file+".mp3")) jobs.push([file,voice,spoken]);
  }
}
// Mirror complete pattern groups at Butler County for the same cadence.
const leftTraffic=["inbound left downwind","left downwind","left base","left crosswind","turning left base","turning left crosswind","turning left downwind"];
positions.push(...leftTraffic,"on alfa two","on alfa three");
add("pilot","af_heart",[...common,...positions,...tails,...ATIS_LETTERS.flatMap(a=>["with information "+a.word,"information "+a.word])]);
add("control","am_fenrir",[...common,...tails]);
for(const [role,voice,ids] of [
  ["bonanza","am_michael",["Bonanza four four bravo","Bonanza eight eight bravo","three mile straight in","on alfa thanks for the spacing","thanks for the spacing",
    ...AIRCRAFT_TYPES.map(t=>"Appreciate that "+t.short+" Bonanza four four bravo over")]],
  ["skyhawk","af_kore",["Skyhawk five one two kilo","Skyhawk five zero niner kilo","yellow cub"]],
  ["cherokee","am_echo",["Cherokee four one two mike","Mooney seven seven x-ray"]]
]) add(role,voice,[...common,...positions,...ids,
  ...visitors.filter(a=>trafficBanks[a.role]===role).map(a=>a.spoken),"holding short","how far out are you","turning right base","on the go","touch and go","turning final","three mile straight in","short final","still on","turning right crosswind","departing","three mile straight in final","thanks","at"]);

add("pilot","af_heart",[
 "direct Squawk International","proceed direct Squawk International",
 "will follow on left downwind","entering left downwind","for left downwind","left downwind for",
 "midfield left downwind","report left base","Ground point seven","Extend downwind Tower will call base","left traffic","request left closed traffic","left closed traffic",
 "Squawk Ground","Squawk Tower","Municipal Tower","Liberty Tower","Liberty Municipal Tower","Squawk Approach","International Approach",
 "FBO ramp","taxiing to","holding short","taking","right closed traffic","departure to the",
 "crossing midfield above the pattern","extending to follow","staying outside the pattern","will follow on right downwind",
 "going around","request taxi","taxi via Bravo Mike","at Bravo and Foxtrot","request progressive taxi","holding position",
 "giving way to the fuel truck","hold short","cross","at Foxtrot","unable","request full length","at Mike","ready for departure",
 "line up and wait","cleared for takeoff","fly runway heading","say again","midfield right downwind","request the option",
 "cleared for the option","extending downwind","you’ll call my base","you will call my base","traffic in sight","number two","cleared to land",
 "negative contact","continuing","runway heading","ground one two one point seven","FBO via Bravo","staying with you",
 "on Foxtrot","request taxi to the FBO","inbound full stop","request Bravo clearance","remaining outside Bravo airspace",
 "remaining outside Charlie airspace","report midfield","climbing to","at","inbound","Squawk Field traffic","touch and go",
 "turning right base","turning final","turning right crosswind","turning right downwind","for a full stop","for a touch and go"
]);
add("control","am_fenrir",[
 "taxi via Bravo","Mike","hold position","give way to the fuel truck","hold short","cross","at Foxtrot",
 "can you accept an intersection departure at Foxtrot","landing traffic","line up and wait","cleared for takeoff",
 "fly runway heading","I will call your turn","cleared for the option","extend downwind","I will call your base",
 "traffic on a two mile final","report in sight","follow that traffic","number two","cleared to land","continue",
 "go around","contact ground one two one point seven","taxi to the FBO via Bravo","stay with me","remain outside Bravo airspace",
 "enter right downwind","report midfield","remain outside Charlie airspace","climb and maintain",
 "Squawk Tower","Squawk Ground","cleared touch and go",...visitors.map(a=>a.spoken)
]);
add("control","am_fenrir",[
 "turn right base now","resume taxi","contact tower one one eight point one","taxi to","taxi via Alfa Mike",
 "turn right at Foxtrot","make right traffic","report midfield","taxi via Bravo Mike"
]);
add("pilot","af_heart",[
 "turning right base now","resuming taxi","tower one one eight point one","taxi to","taxi via Alfa Mike",
 "right at Foxtrot","making right traffic","overflying midfield","teardrop for right downwind",
 "inbound for landing","right crosswind","remaining in the pattern","staying outside the pattern",
 "climbing straight ahead","right closed traffic","contact tower one one eight point one"
]);
for(const [name,voice] of [["pilot","af_heart"],["control","am_fenrir"]]) add(name,voice,[
  "cleared into Bravo airspace","proceed direct","International Tower","contact International Tower one one eight point one",
  "traffic no factor","resume own navigation","resuming own navigation","frequency change approved","squawk VFR",
  "radar service terminated","twelve miles","inbound full stop","enter right downwind","right downwind","report midfield",
  "negative contact","traffic twelve o’clock two miles same altitude"
]);
for (const heading of ["zero niner zero","one eight zero","two seven zero","three six zero"]) {
 add("pilot","af_heart",["heading "+heading]);
 add("control","am_fenrir",["fly heading "+heading]);
}
add("pilot","af_heart",[
  "ready to go","request right closed traffic","right closed traffic approved","cleared touch and go",
  "looking","one mile final","on the go","turning right base","holding short of","stopping on Bravo",
  "request full stop","turning right crosswind","straight out approved","request straight out",
  "hold short of Foxtrot","hold short of Mike","traffic in sight","following","request the option",
  "report right base","turning final","Squawk Departure","leaving","taxi via Bravo","on the ramp",
  "with you","contact departure one two five point two","full stop this time","request taxi back"
]);
// Ordered lessons and common variations in manual transmissions.
add("pilot","af_heart",[
  "taxiing from the FBO ramp to","via Alpha","on Alpha","taxiing to the FBO","taxiing to the FBO ramp",
  "Municipal Ground","Liberty Ground","Liberty Municipal Ground","International Ground","verify cleared to land","taxi to the FBO","taxi to the FBO via Bravo",
  "at the FBO","ready to taxi","VFR","Squawk Regional","departure one two five point two","squawk","passing",
  "climbing VFR","straight out","cleared into the Bravo","maintain","Alpha to","tower one one eight point one",
  "looking for the Mooney","looking for the Cherokee","extend downwind","right traffic","make short approach",
  "via Bravo","hold short of","turn base","entering right downwind","inbound to overfly midfield","for right downwind",
  "to follow the Bonanza on final","extending to follow the Bonanza","departing",...directions.map(d=>d+"bound departure"),
  "for departure to the","for departure","for","to","the","on","continue","taxi","requesting taxi","right downwind for",
  "left downwind","left base","left crosswind","turning","turning right","remaining in the pattern","full length"
]);
// Group the runway number with its side. In "22 Right at Foxtrot", the
// word "right" belongs to the runway and isn't a turn at the intersection.
add("pilot","af_heart",[
  ...["22R","22C","22L","13L","13R"].map(rwy=>"runway "+speakRunway(rwy)),
  "at Delta","at Hotel","at Kilo","Sierra Kilo","ramp","taxi to the Zulu ramp","via Zulu",
  "unable to hold short","left at Charlie","on Charlie","verify crossing",
  ...["Alfa Delta","Sierra Mike","Bravo Hotel","November Tango"].flatMap(route=>["via "+route,"taxi via "+route])
]);
add("pilot","af_heart",[
  ...directions.map(d=>"departing the pattern "+d+"bound"),"unable short approach","request normal pattern",
  "low approach","stop and go","twenty five miles east of Squawk Regional",
  "request flight following to Squawk Regional",
  // Keep "to" joined to the number. An isolated clip sounds like "two".
  "Alfa to two eight left","climbing to three thousand",
  // Keep the runway number with the position so "four, on Alfa" is
  // distinguishable from another digit when monitoring the field.
  "left downwind runway two four","final runway two four full stop",
  "clear of runway two four on Alfa","taking runway three zero"
]);
add("pilot","af_heart",arrivals.flatMap(a=>["looking for the "+a.short,"extending to follow the "+a.short]));
// Pieces for the short, searchable pilot exchanges. Keep both prefix and
// suffix available when someone flies with their own registration.
add("pilot","af_heart",[
  "departing the pattern","left forty-five","right forty-five","on the forty-five",
  "for landing traffic","outbound","to the practice area","over midfield","southeastbound",
  "now full stop","taxiing via","run-up area","short final","traffic on final","two mile final",
  "request","right turnout","left turnout","right turn approved","left turn approved",
  "northeastbound departure approved","right turn on course","radio check","student pilot",
  "with","closed traffic","negative need a minute","cleared low approach","cleared for stop and go",
  "say again taxi instructions","twenty miles east of Squawk Regional",
  "request flight following","request VFR flight following","roger thanks","request to cancel flight following",
  "will report midfield downwind","right at foxtrot","contact ground point seven","monitor ground point seven",
  "short approach","back taxiing","northeastbound","request delta transition over midfield","transition",
  "midfield","cross midfield","will report midfield","over midfield","remaining outside the delta","remaining outside",
  "verify clearance for","right turn on the go","on the go","turn","wind check","taxi back","back",
  "extending upwind, you’ll call my crosswind","extending upwind","turning right crosswind","straight in",
  "report two-mile final","two-mile final","going to the FBO","staying with you","we have information","negative",
  "aircraft on final how far out are you","extending right downwind","to follow traffic on final",
  "unable lost sight of the traffic","following traffic","one left three sixty for spacing",
  "request additional time for wake turbulence",
  "holding on Bravo short of Charlie","missed Foxtrot","unable runway change",
  "Liberty Approach","six miles northeast of Liberty Municipal","on course",
  "twenty","miles","you’ll call my crosswind","FBO","southbound","twenty miles",
  "on final","verify cleared to land","full stop this time","and ident","will","downwind","contact","monitor",
  "level","will report the field in sight","airport in sight","I am lost request heading to","heading"
]);
add("pilot","af_heart",[
  "making a direct midfield entry for left downwind","making a direct midfield entry for right downwind",
  "crossing midfield at one thousand five hundred","teardrop for left downwind","teardrop for right downwind",
  "four mile final","six mile final","practice approach","taxiing back","birds on the runway",
  "remaining outside the pattern","will follow traffic","leaving the pattern",
  "taxi via","taxi to the cargo ramp via Zulu","taxi to the FBO via Bravo","via Tango","at Tango","via",
  "taxi via Sierra Delta","taxi via Alfa Foxtrot","taxi via Alfa","taxi via November",
  "taxi via Sierra","taxi via Yankee","taxi via Mike","taxi via Tango","taxi via Foxtrot"
]);
add("pilot","af_heart",[
  "enter right base","will report base","number three","unable short approach","request normal approach",
  "you’ll call my turn","need additional time on the runway","will report one mile final",
  "holding in position","verify takeoff clearance"
]);
add("pilot","af_heart",[
  "westbound","at or below","request heading for traffic","unable right turn due to weather","request left turn",
  "twenty miles northeast","request southwestbound Bravo transition","cleared through Bravo airspace",
  "due to clouds","descending to"
]);
add("pilot","af_heart",[
  "at Bravo one six","northbound",
  "from Alfa Three","for full length","at midfield","unable to exit","teardrop to the forty-five"
]);
// Keep a preposition with its number, especially for a custom tail where
// the pilot recording is assembled from parts instead of a single take.
teaching.set("extending downwind you will call my base","extending downwind, you will call my base");
teaching.set("six miles south outbound to the south","six miles south, outbound to the south");
add("pilot","af_heart",[
  "climbing to four thousand five hundred","descending to three thousand five hundred",
  "at or below two thousand five hundred",
  "clear of runway two four on alfa two","back taxiing runway two four to alfa two"
]);
// Short reusable phrases for a change of plan on CTAF.
add("pilot","af_heart",[
  "taxiing from the ramp to the run up area for runway two four via alfa",
  "taxiing from the run up area back to the ramp via alfa",
  "will exit at alfa two","still on runway three zero","exiting at alfa two",
  "overflying the field heading northeast","heading northeast","continuing northeast","crossing midfield","holding short runway three zero for departing traffic",
  "leaving the area northeastbound"
]);
// The aircraft, station and ATIS are composed independently so a custom
// registration never forces a change of speaker.
add("pilot","af_heart",[
  "fbo ramp","request taxi for closed traffic","ten miles southeast","inbound full stop",
  "six miles northwest of twin star","request flight following to butler county",
  "five mile final runway two eight right","at the run up area","request taxi back to the fbo",
  "request change of destination to butler county","negative","will advise when ready","northwestbound",
  "number one","request base turn now","request descent to two thousand five hundred",
  "request to come back for a full stop","request the run up area","run up area","ready to taxi",
  "run up area via bravo","say runway length available at bravo one six",
  "holding on bravo short of foxtrot","verify the turn","straight in runway three two",
  "will report two mile final","say again squawk code","slow please","unable intersection","request full length"
]);
add("pilot","af_heart",[
  "left downwind abeam the numbers runway two four","making short approach","request touch and go instead","turning base"
]);
add("pilot","af_heart",[
  "extending upwind runway two four for spacing","inbound runway three zero","traffic on the forty-five","say position","traffic still on runway three zero"
]);
add("pilot","af_heart",[
  "request frequency change","will report back","request off frequency for atis","request frequency change for atis",
  "unable to contact departure","verify frequency"
]);
add("pilot","af_heart",[
  "liberty traffic","liberty","taxiing to runway three two via bravo mike","six miles northwest","departing to the northwest",
  "ten miles north","inbound for right downwind runway three two","on the forty-five for right downwind runway three two",
  "holding short of runway three two at mike for landing traffic","right crosswind runway three two"
]);
add("pilot","af_heart",teaching.keys());
for (const voice of ["am_eric","af_bella","am_onyx"]) add(voice,voice,Object.keys(parts.pilot));
writeFileSync("radio/data/phrases.js","// Generated by tools/radio-phrases.mjs\nexport const phrases="+JSON.stringify(parts,null,2)+";\n");
console.log(JSON.stringify(jobs));
