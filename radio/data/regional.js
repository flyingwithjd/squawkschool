import {speakAltimeter,speakRunway,spellString} from "../js/callsign.js?v=ca0d48736e";
// Squawk Regional's fictional Class C procedures. Ground also handles VFR
// departure information here. A frequency assignment isn't a handoff.
// AIM 3-2-4, 4-2-3, 4-3-14, 4-3-18 and 4-3-20.
const station={
  approach:["Squawk Approach","124.6"],
  departure:["Squawk Departure","125.2"],
  tower:["Squawk Tower","118.1"],
  ground:["Squawk Ground","121.7"]
};
function message(role,cs,text) {
  const [name,freq]=station[role];
  return {role,speaker:name+" · "+freq,text:cs.fullSpoken+", "+text+"."};
}
function readback(id,freqKey,prompt,line,cs,spec,atcReply){
  return {id,freqKey,prompt,kind:"readback",hint:line+", "+cs.fullSpoken+".",
    evalSpec:{callsign:true,allowAbbrev:false,...spec},atcReply,ref:"AIM 4-2-3"};
}
const code={keywords:[{label:"Squawk 4263",any:["squawk 4263","4263"],critical:true}]};
export const departureAssignment={
  line:"departure frequency one two five point two, squawk four two six three",
  response:"Departure 125.2, squawk 4263",
  spec:{...code,freq:"125.2",forbid:["switching","changing now","going to departure","contacting departure","ident"]}
};
export function departureInfo(cs) {
  return [
    {id:"departure-info",kind:"listen",freqKey:"ground",
      prompt:"Ground also handles VFR departure information here. Copy the code and frequency. Stay on Ground for taxi.",
      broadcast:message("ground",cs,departureAssignment.line)},
    readback("copy-departure","ground","Read back the frequency and code. Wait for Tower to tell you when to switch.",
      departureAssignment.response,cs,departureAssignment.spec)
  ];
}
export function departureHandoff(cs){
  return [
    {id:"tower-transfer",kind:"listen",freqKey:"tower",prompt:"Airborne. Stay with Tower until instructed to change frequency.",
      broadcast:message("tower",cs,"contact Squawk Departure one two five point two")},
    readback("ack-departure","tower","Acknowledge the handoff on Tower before changing COM1.",
      "Departure 125.2",cs,{freq:"125.2"}),
    {id:"check-in-departure",kind:"transmit",freqKey:"departure",
      prompt:"Check in with Departure. You’re climbing through 700 feet VFR.",
      hint:"Squawk Departure, "+cs.fullSpoken+", passing 700, climbing VFR.",
      evalSpec:{facility:["squawk departure","departure"],callsign:true,allowAbbrev:false,altitude:700,keywords:[{label:"Climb",any:["climbing","climb","passing","through"],critical:true}],forbid:["descending","level"]},
      atcReply:message("departure",cs,"Squawk Departure, radar contact"),ref:"AIM 3-2-4 · AIM 4-2-3"}
  ];
}
export function approachCode(cs) {
  return message("approach",cs,"Squawk Approach, squawk four two six three");
}
export function approachTransfer(cs){
  return [
    readback("approach-code","approach","Read back your assigned transponder code.",
      "Squawk 4263",cs,code,message("approach",cs,"radar contact")),
    {id:"approach-inbound",kind:"taxi",prompt:"Continue toward Squawk Regional. Stay with Approach until the handoff.",
      routeHint:["inbound_5mi"],choices:[{label:"Continue inbound",correct:true,path:["inbound_5mi"]}],
      arrivalAtc:message("approach",cs,"contact Squawk Tower one one eight point one")},
    readback("readback-tower-ho","approach","Acknowledge the handoff on Approach before switching to Tower.",
      "Tower 118.1",cs,{freq:"118.1"})
  ];
}
export function approachCheckIn(cs,w,altitude,intent) {
  const alt=altitude.toLocaleString("en-US");
  return {id:"approach-initial",kind:"transmit",freqKey:"approach",
    prompt:"Call Approach for "+intent+" at Regional. You’re 12 miles east at "+alt+" feet. Include the current ATIS letter.",
    hint:"Squawk Approach, "+cs.fullSpoken+", 12 miles east at "+alt+" with information "+w.atisWord+", inbound "+intent+".",
    evalSpec:{facility:["squawk approach","approach"],callsign:true,allowAbbrev:false,altitude,atis:true,
      keywords:[{label:"Position",any:["12 miles east"],critical:true},{label:"Landing intentions",intent:true,critical:true}]},
    atcReply:approachCode(cs)};
}
function parkingReadback(cs){
  return readback("ack-parking","ground","Acknowledge the assigned route to parking before taxiing.",
    "Taxi to the FBO via Bravo",cs,{taxiways:["B"],taxiCritical:true,
      keywords:[{label:"Parking",any:["fbo","ramp","parking"],critical:true}]});
}

// ATIS and AWOS report the same simulated observation. Time, wind,
// temperatures and altimeter setting are read digit by digit (JO 7110.65 2-9-3).
export function weatherReport(w,station="atis") {
  const time=w.observedUTC ? w.observedUTC+" Zulu. " : "";
  const dir=String(w.windDir).padStart(3,"0");
  const temperatures=w.temp==null || w.dew==null ? "" :
    ` Temperature ${String(w.temp).padStart(2,"0")}, dew point ${String(w.dew).padStart(2,"0")}.`;
  // AIM 7-1-10. An automated ceilometer only reports to its sensor limit.
  const sky=station==="awos"?"Clear below 12,000":"Sky clear";
  const conditions=`${time}Wind ${dir} at ${w.windSpd}. Visibility 10. ${sky}.${temperatures}`;
  return {
    text:conditions+" Altimeter "+w.altimeter+".",
    tts:conditions.replace("12,000","one two thousand").replace(/\d+/g,n=>spellString(n))+" Altimeter "+speakAltimeter(w.altimeter)+"."
  };
}

export function towerAtis(w,name="Squawk Regional",crosswindBank=false) {
  const weather=weatherReport(w);
  // Use the same full facility name whether launched from a mission or COM1.
  const municipal=name.endsWith("Municipal"),international=name.endsWith("International");
  name=municipal?"Liberty Municipal":international?"Squawk International":"Squawk Regional";
  let operations=municipal?"Landing and departing runway 32":"Landing and departing runways 28 Right and 28 Left";
  if(international){
    const arrival=crosswindBank || w.lahso?"13 Left":"22 Right";
    const departure=w.departureRunway==="22C" || w.lahso?"22 Center":crosswindBank?"13 Right":"22 Left";
    operations=`Landing runway ${arrival}, departing runway ${departure}`;
    // JO 7110.118B calls for advance notice on ATIS when LAHSO is expected.
    if(w.lahso)operations+=". LAHSO in effect";
  }
  const text=`${name} information ${w.atisWord}. ${weather.text} Visual approaches in use. ${operations}. Read back all runway hold short instructions. Advise on initial contact you have information ${w.atisWord}.`;
  const spoken=operations.toLowerCase().replace(/\d+/g,n=>speakRunway(n)).replace("lahso","land and hold short operations");
  const tts=text.replace(weather.text,weather.tts).replace(operations,spoken);
  return {id:"atis",kind:"listen",freqKey:"atis",nextLabel:"ATIS copied",
    prompt:"Copy the information letter, wind, altimeter and runways in use. Then select the next station on COM1.",
    broadcast:{role:"atis",speaker:name+" ATIS · 127.4",text,tts}};
}

// Acknowledge on Tower after clearing the runway. Ground is a new contact.
export function afterLanding(steps,cs,name,realism,handoffId="readback-point-seven",callId="call-ground-ramp") {
  const ground=name+" Ground",tower=name+" Tower";
  const short=realism==="real";
  const exit=steps.at(-1);
  exit.arrivalAtc={role:"tower",speaker:tower+" · 118.1",
    text:cs.fullSpoken+", contact "+(short?"ground point seven":ground+" one two one point seven")+"."};
  steps.push(
    readback(handoffId,"tower","Acknowledge the Ground handoff on Tower before changing frequency.",
      short?"Ground point seven":"Ground 121.7",cs,{freq:"121.7",allowAbbrev:true}),
    {id:callId,kind:"transmit",freqKey:"ground",ref:"AIM 4-3-20",
      prompt:"You’re clear of Runway 28R on Foxtrot. Call Ground with your location and request taxi to the FBO.",
      hint:ground+", "+cs.fullSpoken+", clear of Runway 28 Right on Foxtrot, taxi to the FBO.",
      evalSpec:{facility:[ground,"ground"],callsign:true,allowAbbrev:false,runway:"28R",runwayCritical:true,
        keywords:[{any:["clear","vacated"],label:"Clear of runway",critical:true},
          {any:["on foxtrot","at foxtrot","on f","at f"],label:"Exit (Foxtrot)",critical:true},
          {any:["fbo","ramp","parking"],label:"Destination",critical:true}]},
      atcReply:{role:"ground",speaker:ground+" · 121.7",text:cs.fullSpoken+", "+ground+", taxi to the FBO via Bravo."}},
    parkingReadback(cs),
    {id:"taxi-to-fbo",kind:"taxi",routeHint:["clear_f","twy_b_f","twy_b_w","ramp_edge","ramp"],
      prompt:"Follow the assigned route to parking.",
      choices:[{label:"Taxi via Bravo to the FBO",correct:true,path:["twy_b_f","twy_b_w","ramp_edge","ramp"]},
        {label:"Cross the runway to Alfa",correct:false,incursion:true,
          lesson:"Ground assigned Bravo. Crossing a runway requires explicit authorization."}]}
  );
  return steps;
}
