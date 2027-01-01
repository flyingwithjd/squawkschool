import {spellString} from "../radio/js/callsign.js?v=54a36a9c61";
import {altitudeWords} from "../radio/js/altitude-coach.js?v=54a36a9c61";
import {radioFleet,callName} from "../radio/data/frequency-calls.js?v=54a36a9c61";

export const radarCodes=["4263","5312","2641","4516"];
export const vectorHeights=[2500,3000,3500];
export const firstHeadings=[280,290,300,340,350,360,10,20];
export const levels=[2000,2500,3000,3500,4000,4500];
export const turnAmounts={10:"ten",20:"twenty",30:"thirty",40:"forty",50:"fifty"};
export const radarFrequency="125.2";
export const headingText=h=>String(h||360).padStart(3,"0");
export const numberWords=n=>spellString(String(n)).toLowerCase();
export const headingWords=h=>numberWords(headingText(h));
export const radarName="Squawk Departure";
export const departingTraffic=[
  {alt:4500,from:"ten",direction:"left to right",delta:-60},
  {alt:4500,from:"two",direction:"right to left",delta:60},
  {alt:4500,from:"eleven",direction:"left to right",delta:-30},
  {alt:4500,from:"one",direction:"right to left",delta:30}
];

// At the two modeled crossing angles the clock position changes
// fastest inside one mile. Include every bearing for the close pass.
const clock=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
const updates=[
  {range:0,words:"less than a mile",hours:clock.slice(1).map((_,i)=>i+1)},
  {range:1,words:"one mile",hours:[10,11,12,1,2,4,8]},
  {range:2,words:"two miles",hours:[10,11,12,1,2]}
];
export function radarLines(add){
  function own(station,id,line,alternate){
    const key=station+"."+id;
    add(key,null,station,line,"own",true,alternate?station+"."+alternate:null);
  }
  const dep=(key,line,alt)=>own("departure",key,line,alt);
  const tw=(key,line,alt)=>own("tower",key,line,alt);
  for(const station of ["ground","tower"]){
    own(station,"radarOffer","would you like flight following today?");
    if(station==="ground")own(station,"radarOffer2","do you want radar advisories?","radarOffer");
    own(station,"radarDirection","say direction of flight for Departure.");
    for(const code of radarCodes){
      own(station,"radar"+code,"Departure frequency one two five point two, squawk "+numberWords(code)+".");
    }
    own(station,"repeatCode","verify the squawk code and Departure frequency.");
  }
  tw("radarRelease","contact Squawk Departure one two five point two.");
  tw("radarRelease2","over to Departure, one two five point two.","radarRelease");
  tw("radarClimb","fly runway heading, maintain V F R at or below two thousand. Runway three two, cleared for takeoff.");
  tw("radarClimb2","on departure fly runway heading. Maintain V F R at or below two thousand. Runway three two, cleared for takeoff.","radarClimb");
  tw("patternInstead","right closed traffic approved, squawk V F R. Runway three two, cleared for takeoff.");
  tw("verifyDeparture","verify Squawk Departure one two five point two.");
  tw("departureIntend","are you staying with me in the pattern, or going out to the practice area?","askLocal");
  tw("clrBack","contact Liberty Ground one two one point seven, advise taxi back.","backGround");
  tw("continueDelta","remain outside the Class Delta. Expect a short delay for traffic.");
  tw("trafficReady","traffic on downwind, are you ready for an immediate departure?");
  tw("turnOut","say direction after departure.","direction");
  tw("readyExit","turn right at Foxtrot, advise when clear.");
  tw("circleCheck","are you able a left three sixty for spacing?");
  tw("continueWide","continue right downwind, I’ll call your base.","extend");
  tw("patternReturn","right closed traffic approved. Report midfield downwind.","approved");
  tw("extendTraffic","extend upwind for traffic. I’ll call your crosswind.","extendUp");
  for(const [id,line] of Object.entries({
    again:"say again.",
    sayFull:"say full call sign.",
    goAhead:"Squawk Departure, go ahead.",
    standby:"stand by.",
    roger:"roger.",
    radio:"loud and clear.",
    altimeter:"altimeter three zero zero one.",
    active:"Liberty is using Runway three two.",
    contact:"Squawk Departure, radar contact. Altimeter three zero zero one.",
    ident:"Squawk Departure, ident.",
    altitude:"verify altitude.",
    desired:"say requested altitude.",
    desired2:"what altitude are you looking for today?",

    reportLevel:"advise when level.",
    requestLevel:"what’s your requested altitude?",
    verifyIdent:"verify transponder on, squawk ident.",
    sightAck:"roger, traffic in sight.",
    looking:"roger. Advise when you have the traffic.",
    trafficQuery:"do you have that traffic in sight?",
    confirm:"verify assigned altitude.",
    heading:"say heading.",
    incorrect:"negative, verify assigned heading and altitude.",
    repeatHeading:"negative, verify heading.",
    repeatAltitude:"negative, verify altitude.",

    able:"can you accept a vector for spacing?",
    level:"report reaching your assigned altitude.",
    unable:"unable, maintain present heading and altitude.",
    continueAssigned:"unable, continue as assigned.",
    unableVector:"roger, maintain V F R, fly present heading.",
    resume:"resume own navigation, resume appropriate V F R altitudes.",
    resume2:"proceed on course, resume appropriate V F R altitudes.",
    direct:"resume own navigation, direct Liberty. Resume appropriate V F R altitudes.",
    returnTower:"contact Liberty Tower one one eight point one.",
    terminate:"radar service terminated, squawk V F R. Frequency change approved.",
    terminate2:"radar service terminated, squawk one two zero zero, frequency change approved.",
    see:"report the traffic in sight.",
    noFactor:"traffic no factor.",
    passed:"traffic no longer observed.",
    look:"roger, keep looking for the traffic.",
    thanks:"roger, thanks.",
    ready:"advise when ready to copy.",
    ready2:"let me know when you’re ready for the next vector.",
    cancelRadar:"roger, radar service terminated. Squawk V F R, frequency change approved."
  }))dep(id,line,({resume2:"resume",terminate2:"terminate",desired2:"desired",requestLevel:"desired",reportLevel:"level",
    ready2:"ready",sightAck:"thanks",verifyIdent:"ident",looking:"look",passed:"noFactor"})[id]);
  for(const [i,wind] of ["three two zero at five","three one zero at seven","three three zero at six"].entries())
    dep("wind"+i,"Liberty wind "+wind+".");
  for(const h of firstHeadings){
    const turn=h<320&&h>=180?"left":"right";
    for(const alt of vectorHeights){
      const task=`turn ${turn} heading ${headingWords(h)}, climb and maintain ${altitudeWords(alt)}, maintain V F R.`;
      dep("initial"+h+"-"+alt,"vector for spacing, "+task);
    }
  }
  for(let h=10;h<=360;h+=10){
    dep("fly"+h,`fly heading ${headingWords(h)}.`);
    for(const side of ["left","right"])dep(side+h,`turn ${side} heading ${headingWords(h)}.`);
  }
  for(const [degrees,amount] of Object.entries(turnAmounts))
    for(const side of ["left","right"])dep("by"+side+degrees,`turn ${amount} degrees ${side}.`);
  for(const alt of levels){
    dep("up"+alt,`climb and maintain ${altitudeWords(alt)}, maintain V F R.`);
    if(alt!==4500)dep("down"+alt,`descend and maintain ${altitudeWords(alt)}, maintain V F R.`);
    dep("hold"+alt,`maintain ${altitudeWords(alt)}, maintain V F R.`);
  }
  for(const [index,t] of departingTraffic.entries()){
    dep("traffic"+index,`traffic ${t.from} o’clock, three miles, ${t.direction}, type unknown, ${altitudeWords(t.alt)}. Report in sight.`);
  }
  for(const {range,words,hours} of updates)for(const hour of hours){
    dep("update"+hour+"-"+range,`traffic now ${clock[hour]} o’clock, ${words}, crossing, four thousand five hundred. Report in sight.`);
  }
  // These aircraft check in on the radar frequency only while actually
  // on the outer track. Their type and ID are distinct from our traffic call.
  for(const a of radioFleet){
    const id=callName(a),n="November "+spellString(a.tail);
    const pilot=(key,text)=>add(a.id+".toDeparture."+key,a,"departure",text);
    const atc=(key,text)=>add(a.id+".fromDeparture."+key,null,"departure",n+", "+text,a.id);
    pilot("level",`Squawk Departure, ${id}, level five thousand five hundred.`);
    atc("radar","Squawk Departure, radar contact. Altimeter three zero zero one.");
    pilot("copy",`three zero zero one, ${id}.`);
    pilot("off",`Departure, ${id}, cancel flight following.`);
    atc("release","radar service terminated, squawk V F R, frequency change approved.");
    pilot("out",`squawk V F R, good day, ${id}.`);
  }
}
