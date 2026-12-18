import {controllerScript} from "./controller-calls.js?v=85519fe9a0";
import {towerAtis,afterLanding} from "./regional.js?v=85519fe9a0";
// Airspace entry and surface movement exercises for the towered fields.
const keyword=(label,...any)=>({label,any,critical:true});
const runway={runway:"28R",runwayCritical:true};
const heard=(role,text)=>({role,speaker:role==="approach"?"Approach · 124.6":"Tower · 118.1",text});
function response(id,freqKey,prompt,phrase,cs,spec,atcReply,initial=false) {
  const who=cs.fullSpoken;
  const parts=phrase.split("|");
  const hint=parts.length===2?parts.join(", "+who+", "):phrase+", "+who;
  return {id,freqKey,prompt,hint,kind:initial?"transmit":"readback",evalSpec:{callsign:true,allowAbbrev:false,...spec},atcReply,ref:"AIM 3-2 · AIM 4-2"};
}
function maneuver(id,prompt,label,path,arrivalAtc,wrong,lesson,incursion=true) {
  return {id,prompt,kind:"taxi",arrivalAtc,routeHint:path,choices:[{label,correct:true,path},...(wrong?[{label:wrong,correct:false,lesson,incursion}]:[])]};
}
function arrival(cs,bravo,w,realism) {
  const name=bravo?"International":"Liberty";
  const tower=name+" Tower";
  const first=bravo?"International Approach":tower;
  const role=bravo?"approach":"tower";
  const full=cs.fullSpoken;
  const short=cs.fullSpoken;
  const verify=maneuver("verify","You’re on downwind. Has Tower cleared you to land?","Continue the approach and verify",["dw_ext","base_28r"],null,"Treat continue as cleared to land","Continue is not a landing clearance. Ask Tower and be prepared to go around.");
  verify.waitForTraffic=true;
  verify.trafficCue="Watch the departure lift off as you turn base. Tower said “continue.” You still need landing clearance.";
  const departure=[{id:"departure",nodeId:bravo?"rwy_28l_lu":"rwy_28r_lu",model:bravo?"airliner":"c172",
    role:"traffic1",label:bravo?"Express 412":"Skyhawk 94K"}];
  verify.choices[0].trafficMoves=[{id:"departure",path:bravo?["rwy_28l_md","upwind_28l"]:["rwy_28r_md","upwind_28r","dep_west"],
    durationMs:6500,removeOnDone:true}];
  const steps=[
    towerAtis(w,bravo?"Squawk International":"Liberty Municipal"),
    response("initial",role,"You are 12 miles east at 5,500 feet. Call "+first+" for a full-stop arrival with the ATIS letter.",first+"|12 miles east at 5,500 with information "+w.atisWord+", inbound full stop",cs,
      {facility:[first.toLowerCase()],atis:true,facilityCritical:true,altitude:5500,keywords:[keyword("Position","12 miles east","12 east"),keyword("Arrival","inbound","full stop","to land")]},
      heard(role,bravo?full+", International Approach, radar contact, standby. Expect clearance in two minutes.":"Aircraft calling Liberty Tower, standby."),true),
    maneuver("boundary","Turn away and remain outside the airspace while you wait.",
      bravo?"Remain outside Class B until Approach clears you in":"Remain outside Class D until Tower identifies you",["outside_turn","outside_hold"],
      heard(role,bravo?full+", cleared to enter Bravo airspace, proceed direct Squawk International, maintain five thousand five hundred.":full+", Liberty Tower, enter right downwind runway two eight right, report midfield."),
      "Enter now",bravo?"Radar contact alone does not clear you into Class B. Wait for an explicit clearance.":"Tower did not identify your aircraft. Stay outside Class D until two-way communication is established."),
  ];
  if(bravo) steps.push(
    response("bravo","approach","Read back the Bravo clearance, destination and altitude.","Cleared into the Bravo, direct Squawk International, maintain 5,500",cs,
      {altitude:5500,directTo:"Squawk International",keywords:[keyword("Bravo clearance","cleared into the bravo","cleared into bravo","cleared through the bravo","cleared into class bravo","cleared to enter bravo","cleared to enter class bravo")]}),
    maneuver("direct","Proceed direct Squawk International. Maintain 5,500 feet until Approach authorizes descent.","Fly direct",["inbound_10mi"],
      heard("approach",short+", descend at pilot’s discretion.")),
    response("descent","approach","You’re ready to descend. Advise Approach that you’re leaving 5,500 feet.","Leaving 5,500",cs,
      {altitude:5500,keywords:[keyword("Descent","leaving","descending","starting down","departing")]}),
    maneuver("inbound","Descend toward Squawk International. Stay on Approach until the handoff.","Continue inbound",["inbound_5mi"],
      heard("approach",short+", contact International Tower one one eight point one.")),
    response("handoff","approach","Read back the Tower frequency.","Tower 118.1",cs,{freq:"118.1",freqCritical:true}),
    response("tower","tower","First call to Tower after the handoff. Give your full callsign and full-stop intentions.",tower+"|inbound full stop",cs,
      {facility:["international tower"],facilityCritical:true,keywords:[keyword("Landing intentions","full stop","to land","landing")]},
      heard("tower",full+", enter right downwind runway two eight right, report midfield."),true)
  );
  steps.push(
    response("entry","tower","Read back the assigned downwind and the point where you’ll report. You’re still outside the pattern.","Right downwind runway 28 right, report midfield",cs,
      {...runway,keywords:[keyword("Right downwind","right downwind"),keyword("Reporting point","midfield")]}),
    maneuver("pattern","Join the assigned pattern at 1,000 feet.","Join right downwind",["dw_entry","dw_mid"]),
    {...response("report","tower","You’re now midfield on right downwind. Report your position and runway to Tower.",tower+"|midfield right downwind runway 28 right",cs,
      {...runway,keywords:[keyword("Midfield","midfield"),keyword("Right downwind","right downwind")]},
      heard("tower",short+", runway two eight right, continue. Traffic departing."),true),stageTraffic:departure},
    verify,
    response("check","tower","You’re on base. Tower said “continue.” Ask whether you’re cleared to land on your runway.",tower+"|verify cleared to land runway 28 right",cs,
      {...runway,keywords:[keyword("Clarification","verify","confirm","check landing clearance","request landing clearance")]},
      heard("tower",short+", runway two eight right, cleared to land."),true),
    response("land","tower","Read back the landing clearance.","Runway 28 right cleared to land",cs,{...runway,keywords:[keyword("Landing clearance","cleared to land")]}),
    maneuver("exit","After landing, clear the runway completely.","Land and exit on Foxtrot",["final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"])
  );
  return {startNode:"outside",startFreq:"127.4",initialTraffic:[],steps:afterLanding(steps,cs,name,realism)};
}
export const airspaceMissions=[false,true].map(bravo=>({
  id:bravo?"international-arrival":"municipal-arrival",airportId:bravo?"KSQI":"KSQM",kind:"towered",
  badge:bravo?"Class B":"Class D",level:bravo?"Class B":"Class D",order:bravo?11:5.5,
  title:bravo?"International · Beyond radar contact":"Liberty · Your first Tower arrival",
  short:bravo?"Secure a Bravo clearance, read back the altitude and change to Tower before joining the pattern.":"Call Tower directly, report midfield and verify your landing clearance on base.",
  duration:"5 min",skills:["Airspace entry","Tower","Landing clearance"],build:(cs,w,realism)=>arrival(cs,bravo,w,realism)
}));

// JO 7110.65 3-7-2 and AIM 4-3-18. Clearance delivery has already been
// completed. Every runway crossing needs a separate, explicit clearance.
// The authored 28/19 layout rotates to 22/13 in the course. Give the next
// crossing only at the hold line. No action authorizes two crossings.
function internationalTaxi(cs,w,pair=false) {
  const reply=(role,text)=>({role,speaker:role==="ground"?"International Ground · 121.7":"International Tower · 118.1",
    text:cs.fullSpoken+", "+text+"."});
  const call=(id,channel,prompt,message,spec,instruction,initial=false)=>{
    const step=response(id,channel,prompt,message,cs,spec,instruction&&reply(channel,instruction),initial);
    step.ref="AIM 4-3-18";
    return step;
  };
  const departure=pair?"19R":"28L", assigned=pair?"19 Right":"28 Left";
  const at=pair?"Tango":"Mike", first=pair?"19 Left":"28 Right";
  const route=pair?"Bravo, Hotel":"Bravo, Foxtrot";
  const handoff=reply("ground","contact Tower one one eight point one");
  const hold=maneuver(pair?"taxi-hotel":"taxi-foxtrot","An airliner is on final. Where does your taxi clearance end?",
    pair?"Stop on Hotel before Runway 19 Left":"Stop on Foxtrot before Runway 28 Right",
    pair?["ramp_edge","twy_b_w","twy_b_whiskey","bravo_west","bravo_bend","twy_b_h","hs_19l_h"]:
      ["ramp_edge","twy_b_w","twy_b_f","hs_28r_f"],
    null,
    pair?"Cross to November":"Cross to Alpha",
    "Your departure runway is beyond the arriving traffic. Stop before the two solid bars and wait for a crossing clearance.");
  // Foxtrot faces 130°, Hotel faces 220°. The respective arrivals
  // approach from opposite sides. The pilot stays on the solid side.
  const scan=maneuver("scan-final","Hold position. Look both ways or open the map. Which side is the airliner approaching from?",
    pair?"Hold · Traffic from the right":"Hold · Traffic from the left",hold.routeHint.slice(-1),
    reply("ground",pair?"cross Runway 19 Left at Hotel, Runway 19 Right, taxi via November, Tango":
      "cross Runway 28 Right at Foxtrot, taxi via Alfa, Delta, hold short of Runway 28 Center"),
    pair?"Hold · Traffic from the left":"Hold · Traffic from the right",
    pair?"At Hotel, look right along Runway 19 Left toward the arriving aircraft.":
      "At Foxtrot, the arrival on Runway 28 Right is coming from your left.");
  scan.choices[1].incursion=false;
  scan.choices.push({label:"Cross behind the airliner",correct:false,incursion:true,
    lesson:"Even after the airliner passes, stay behind the hold line until Ground clears you to cross."});
  scan.spotTraffic=true;
  scan.waitForTraffic=true;
  // Ground mentions landing traffic in the taxi clearance. Follow that same
  // jet from final to short final while the student approaches the hold line.
  const arrival=[{id:"arriving",nodeId:pair?"final_19l_long":"final_2mi",model:"airliner",role:"traffic1",label:"Express 412"}];
  hold.choices[0].trafficMoves=[{id:"arriving",path:pair?["final_19l","short_19l"]:["final_28r","short_fin"],durationMs:4800}];
  scan.choices[0].trafficMoves=[{id:"arriving",path:pair?["rwy_19l_td","rwy_19l_ex","clear_l"]:
    ["rwy_28r_td","rwy_28r_md","rwy_28r_w","twy_b_whiskey"],durationMs:6900}];
  const steps=[
    towerAtis(w,"Squawk International",pair),
    {...call("call-ground-hs","ground","You have your departure clearance. Call International Ground from the FBO ramp with the ATIS letter and request taxi.",
      "International Ground|FBO ramp with information "+w.atisWord+", request taxi",
      {facility:["international ground"],facilityCritical:true,atis:true,
        keywords:[keyword("FBO ramp","fbo","f b o","ramp"),keyword("Request taxi","taxi","taxiing")]},
      "International Ground, Runway "+assigned+", taxi via "+route+", hold short of Runway "+first+". Landing traffic",true),stageTraffic:arrival},
    call("taxi-limit","ground","Read back the assigned runway, route and holding instruction.",
      "Runway "+assigned+" via "+route+", hold short of Runway "+first,
      {runway:departure,runwayCritical:true,taxiways:["B",pair?"H":"F"],taxiCritical:true,holdShort:pair?"19L":"28R"}),
    hold,scan
  ];
  if(pair)steps.push(
    call("crossing-clearance","ground","Read back the crossing point, departure runway and onward route.",
      "Cross Runway 19 Left at Hotel, Runway 19 Right via November, Tango",
      {crossRunway:"19L",crossAt:"H",taxiways:["N","T"],taxiCritical:true,destination:"19R"}),
    maneuver("november-turn","Hotel ends at November. Check the diagram. Which way takes you to your assigned entry?",
      "Cross at Hotel, turn right on November",["cross_19l","twy_n_h","twy_n_t","hs_19r_t"],handoff,
      "Cross at Hotel, turn left toward Lima","Tango serves the approach end of Runway 19 Right. A left turn takes you toward Lima, an intersection departure.")
  );
  else steps.push(
    call("crossing-clearance","ground","Read back the crossing point, the next two taxiways and the new hold-short limit.",
      "Cross Runway 28 Right at Foxtrot, taxi via Alpha, Delta, hold short of Runway 28 Center",
      {crossRunway:"28R",crossAt:"F",taxiways:["A","D"],taxiCritical:true,holdShort:"28C"}),
    maneuver("clear-parallel","Check both ways before crossing. Where does this clearance end?",
      "Take Alpha to Delta and stop before Center",["cross_28r","twy_a_f","twy_a_c","twy_a_d","hs_28c_d"],
      reply("ground","cross Runway 28 Center at Delta, Runway 28 Left, taxi via Sierra, Mike"),
      "Cross both runways and turn onto Sierra",
      "Ground cleared only the crossing at Foxtrot. Follow Alpha past Charlie, turn onto Delta and stop short of Center."),
    call("center-clearance","ground","Read back the new crossing, departure runway and remaining taxi route.",
      "Cross Runway 28 Center at Delta, Runway 28 Left via Sierra, Mike",
      {crossRunway:"28C",crossAt:"D",taxiways:["S","M"],taxiCritical:true,destination:"28L"}),
    maneuver("kilo-decision","Two entries lead to the departure runway. Which route did you copy?",
      "Cross at Delta, take Sierra past Kilo to Mike",["cross_28c","twy_s_d","twy_s_k","twy_s_east","twy_s_m","hs_28l"],handoff,
      "Cross at Delta, take Sierra to Kilo","Kilo is an intersection entry. Stay on Sierra to Mike for the full length.",false)
  );
  const ready=call("tower-luaw-call","tower","You’re holding short at "+at+". Call International Tower with your full callsign, runway, holding point and readiness for departure.",
      "International Tower|holding short Runway "+assigned+" at "+at+", ready for departure",
      {facility:["international tower"],facilityCritical:true,holdShort:departure,readyAt:at,
        keywords:[keyword("Ready for departure","ready","departure")]},
      pair?"International Tower, Runway 19 Right, line up and wait":
        "International Tower, hold short of Runway 28 Left, traffic landing Runway 19 Left",true);
  steps.push(
    call("handoff","ground","Acknowledge the frequency before switching.",
      "Tower 118.1",{freq:"118.1",freqCritical:true}),
    ready
  );
  if(!pair){
    const wait=maneuver("wait-intersection","The other aircraft rolls through the intersection. When can you enter?",
      "Stay behind the lines until Tower authorizes entry",["hs_28l"],
      reply("tower","Runway 28 Left, line up and wait"),
      "Enter as soon as the traffic is clear","A clear intersection does not release a hold. Wait for Tower to issue a new instruction.");
    wait.waitForTraffic=true;
    wait.trafficCue="Watch the Cirrus roll through the intersection and exit. Wait for Tower.";
    wait.choices[0].trafficMoves=[{id:"crossing",path:["short_19l","rwy_19l_td","rwy_19l_through","rwy_19l_z","clear_z"],durationMs:7400}];
    const readback=call("readback-hold","tower","Read back the hold on your departure runway. The landing traffic is on the crossing runway.",
      "Hold short Runway 28 Left",{holdShort:"28L"});
    ready.stageTraffic=[{id:"crossing",nodeId:"final_19l",model:"sr22",role:"traffic2",label:"Cirrus 62S"}];
    steps.push(readback,wait);
  }
  steps.push(
    call("lineup-readback","tower","Read back the runway and line-up instruction. Wait for a separate takeoff clearance.",
      "Runway "+assigned+", line up and wait",
      {runway:departure,runwayCritical:true,forbid:["takeoff","take off","departing"],
        keywords:[keyword("Line up and wait","line up and wait","line up wait","lining up and waiting")]}),
    maneuver("lineup","The landing path is clear. What may you do now?",
      "Line up and hold in position",[pair?"rwy_19r_lu":"rwy_28l_lu"],null,
      "Line up and start the takeoff roll","Wait on the centerline until Tower specifically clears you for takeoff.")
  );
  return {startNode:"ramp",startFreq:"127.4",steps,initialTraffic:[]};
}
airspaceMissions.push({
  id:"international-hotel",airportId:"KSQI",kind:"towered",badge:"Class B",level:"Class B",order:11.25,
  title:"International · The crosswind pair",
  short:"Follow Bravo around the terminal, cross at Hotel and find the full-length departure point on the other side.",
  duration:"5 min",skills:["Taxi clearance","Runway crossing","Diagram reading","Tower handoff"],
  crosswindBank:true,build:(cs,w)=>internationalTaxi(cs,w,true)
},{
  id:"international-taxi",airportId:"KSQI",kind:"towered",badge:"Class B",level:"Class B",order:11.5,
  title:"International · Across three parallels",
  short:"Copy two separate crossing clearances, track a new hold-short point and find the assigned entry for departure.",
  duration:"6 min",skills:["Taxi clearance","Multiple crossings","Intersection check","Tower handoff"],
  build:(cs,w)=>internationalTaxi(cs,w)
});


export function normalPattern(cs,realism) {
  const extended=maneuver("normal-base","Stay on downwind until Tower calls your base.","Extend downwind",["dw_ext","extend_28r"],
    heard("tower",cs.abbrevSpoken+", turn right base, runway two eight right cleared to land."),"Turn short base","Tower instructed you to extend. If you cannot, advise Tower.",false);
  extended.waitForTraffic=true;
  extended.trafficCue="Watch the Skyhawk turn off at Foxtrot before Tower calls your base.";
  extended.choices[0].trafficMoves=[{id:"c172-94k",path:["rwy_28r_md","rwy_28r_ex","clear_f","twy_b_f","twy_b_w","ramp_edge","ramp"],durationMs:6800,removeOnDone:true}];
  return afterLanding([
    response("normal-readback","tower","Acknowledge the extension and who will call the base turn.","Extend downwind, Tower will call base",cs,{keywords:[keyword("Extend downwind","extend downwind","extending downwind")]}),
    extended,
    response("normal-landing","tower","Acknowledge the base turn and clearance.","Right base runway 28 right cleared to land",cs,{...runway,keywords:[keyword("Base","right base"),keyword("Landing clearance","cleared to land")]}),
    maneuver("normal-exit","Fly a normal base and final. Clear the runway on Foxtrot.","Land and clear",["wide_base","final_2mi","final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"])
  ],cs,"Squawk",realism);
}

export function enroute(cs) {
  const id=cs.fullSpoken;
  return [
    response("following","approach","Time jump · 25 miles east of Squawk Regional at 5,500. Ask Approach for VFR flight following to Regional.","Squawk Approach|25 miles east of Squawk Regional at 5,500, request flight following to Squawk Regional",cs,
      {facility:["squawk approach"],facilityCritical:true,altitude:5500,keywords:[keyword("Position","25 miles east","25 east"),keyword("Request","flight following","traffic advisories")]},
      heard("approach",id+", squawk four two six three."),true),
    response("transponder","approach","Read back the assigned transponder code.","Squawk 4263",cs,{keywords:[keyword("Assigned code","squawk 4263")]},
      heard("approach",id+", radar contact. Traffic eleven o’clock, two miles, opposite direction, altitude unknown.")),
    response("traffic","approach","You have looked for traffic but cannot locate it. Tell Approach.","Negative contact, looking",cs,
      {trafficReport:"unseen"},
      heard("approach",id+", traffic no factor. Radar service terminated, squawk V F R, frequency change approved.")),
    response("release","approach","Acknowledge the transponder change before monitoring ATIS.","Squawk VFR, frequency change approved",cs,
      {keywords:[keyword("VFR code","squawk vfr","squawk v f r","squawk 1200")]})
  ];
}

// Additional advanced flights based on real transmission patterns. Only
// spoken calls use authored runway numbers. Paths refer to stable nodes.
function internationalCalls(cs){
  const message=(role,text)=>({role,speaker:role==="tower"?"International Tower · 118.1":"International Ground · 121.7",
    text:cs.fullSpoken+", "+text+"."});
  function listen(prompt,text){
    return {id:"listen",kind:"listen",prompt,freqKey:"tower",broadcast:message("tower",text)};
  }
  function call(id,role,prompt,hint,spec,reply,initial=false){
    return response(id,role,prompt,hint,cs,spec,reply&&message(role,reply),initial);
  }
  return {listen,call,message};
}

function declineRestriction(cs){
  const {listen,call}=internationalCalls(cs);
  const decline=call("decline-lahso","tower","You’re a student pilot and need the entire runway. Decline the hold-short restriction and request full length.",
    "Unable to hold short, request full length",{declineLAHSO:true},"Roger, go around, fly runway heading");
  decline.ref="AIM 4-3-11";
  // Keep descending until Tower replies. A refusal does not authorize a climb.
  decline.approachPath=["final_19l"];
  const climb=maneuver("climb","Tower has answered your request. Follow the new instruction.",
    "Go around on runway heading",["climb_19l","upwind_19l"],null,"Land using the full runway",
    "Requesting the full length did not clear you to land. Tower instructed a go-around.");
  climb.choices[0].trafficMoves=[{id:"depart-center",path:["rwy_28c_md","upwind_28c"],durationMs:6500,removeOnDone:true}];
  return {startNode:"final_19l_long",startFreq:"118.1",initialTraffic:[
    {id:"depart-center",nodeId:"rwy_28c_lu",model:"airliner",role:"traffic1",label:"Express 741"}
  ],steps:[
    listen("ATIS announced land and hold short operations. You’re on final and haven’t told Tower you’re a student pilot yet. Listen for the restriction.",
      "Runway 19 Left, cleared to land, hold short of Runway 28 Center, traffic, a jet departing Runway 28 Center"),
    decline,
    call("missed","tower","Acknowledge the go-around and the assigned direction.",
      "Going around, runway heading",{keywords:[keyword("Go around","going around","go around"),keyword("Runway heading","runway heading")]}),
    climb
  ]};
}

function correction(cs){
  const {listen,call,message}=internationalCalls(cs);
  return {startNode:"hs_28c_m",startFreq:"118.1",initialTraffic:[],steps:[
    listen("Ground assigned Runway 28 Center. You’re holding short at Mike. Listen through the entire call.",
      "Fly runway heading, Runway 28 Right, correction, Runway 28 Center, cleared for takeoff"),
    call("corrected","tower","Compare the corrected runway with the sign, then read back the clearance and departure instruction.",
      "Runway 28 Center, runway heading, cleared for takeoff",{runway:"28C",runwayCritical:true,
        keywords:[keyword("Runway heading","runway heading"),keyword("Takeoff clearance","cleared for takeoff","cleared takeoff")]}),
    maneuver("depart-center","Check the approach and the runway before entering. What did Tower clear you to do?",
      "Depart Center on runway heading",["rwy_28c_lu","rwy_28c_md","upwind_28c"],
      message("tower","contact departure one two five point two"),
      "Turn onto Right for departure","Tower corrected the runway to Center. If a clearance and your position disagree, remain clear and ask."),
    call("contact-departure","tower","Read the new frequency back to Tower.","Departure 125.2",{freq:"125.2",freqCritical:true})
  ]};
}

function cargo(cs){
  const {listen,call,message}=internationalCalls(cs);
  const wrongRamp=["terminal","west ramp","fbo","f b o"];
  return {startNode:"rwy_28r_md",startFreq:"118.1",initialTraffic:[],steps:[
    listen("You just landed on Runway 28 Right. Listen for the exit and next frequency.",
      "Turn left at Charlie, contact Ground point seven"),
    call("exit-readback","tower","You’re still on the runway. Read back the turn, exit and Ground frequency to Tower.",
      "Left at Charlie, Ground point seven",{freq:"121.7",freqCritical:true,taxiways:["C"],taxiCritical:true,
        keywords:[keyword("Left turn","left")],forbid:["right at","turn right"]}),
    maneuver("exit-charlie","Clear the landing runway before changing frequency.",
      "Left on Charlie, past the hold line",["rwy_28r_c","clear_c_s"],null,
      "Exit right toward the terminal","Take the assigned exit on the correct side. If you cannot make it, tell Tower.",false),
    call("ground-cargo","ground","You’re now clear of Runway 28 Right on Charlie. Give International Ground your position and request taxi to the Zulu cargo ramp.",
      "International Ground|clear of Runway 28 Right on Charlie, taxi to the Zulu ramp",
      {facility:["international ground"],facilityCritical:true,forbid:wrongRamp,runway:"28R",runwayCritical:true,
        keywords:[keyword("Runway vacated","clear","vacated","off"),keyword("Exit","charlie","on c","at c"),keyword("Cargo ramp","cargo","zulu","z ramp")]},
      "International Ground, taxi to the Zulu ramp via Alfa, Delta, hold short of Runway 28 Center",true),
    call("route-cargo","ground","Read back the ground route and its first limit.",
      "Ramp via Alpha, Delta, hold short of Runway 28 Center",
      {taxiways:["A","D"],taxiCritical:true,holdShort:"28C",forbid:wrongRamp}),
    maneuver("hold-center","Follow the clearance to your first stop.",
      "Alpha to Delta, stop before Center",["taxi_c_a","twy_a_d","hs_28c_d"],
      message("ground","cross Runway 28 Center at Delta, taxi via Sierra, Kilo, hold short of Runway 28 Left"),
      "Stay on Charlie to Center","The assigned crossing is at Delta. Turn onto Alpha first.",false),
    call("center-to-kilo","ground","Read back the crossing point, onward route and new hold.",
      "Cross Runway 28 Center at Delta, Sierra, Kilo, hold short of Runway 28 Left",
      {crossRunway:"28C",crossAt:"D",taxiways:["S","K"],taxiCritical:true,holdShort:"28L"}),
    maneuver("hold-left","Check for traffic. Which turn follows the crossing?",
      "Sierra to Kilo, stop short of Left",["cross_28c","twy_s_d","twy_s_k","hs_28l_k"],
      message("ground","cross Runway 28 Left at Kilo, taxi to the ramp via Zulu"),
      "Take Sierra to Mike","Mike leads to the departure queue. Your route leaves Sierra at Kilo.",false),
    call("kilo-to-zulu","ground","Confirm the final crossing and taxiway to the ramp.",
      "Cross Runway 28 Left at Kilo, ramp via Zulu",
      {crossRunway:"28L",crossAt:"K",taxiways:["Z"],taxiCritical:true,forbid:wrongRamp}),
    maneuver("park-cargo","Find the cargo entrance on the diagram before you move.",
      "Cross on Kilo, turn right on Zulu",["cross_28l","twy_z_k","twy_z_j","cargo_in","cargo"],null,
      "Cross on Kilo, turn left on Zulu","The cargo ramp is past Juliet. Turn right on Zulu after clearing the runway.",false)
  ]};
}

// A clearance at another intersection is unusable here. Give the pilot
// a chance to catch the mismatch before speaking or crossing a hold line.
function verifyCrossing(cs){
  const {call,message}=internationalCalls(cs);
  const hold=maneuver("check-sign","Compare your position on the sign or map with the crossing you just heard.",
    "Stay behind the line and verify",["hs_28l_k"],null,
    "Cross here because the runway number matches","Ground said Mike. You’re at Kilo. Stay stopped and tell Ground your actual position.");
  const verify=call("verify-position","ground","Give your actual holding point and ask Ground to verify the crossing.",
    "Holding short Runway 28 Left at Kilo, verify crossing",
    {runway:"28L",runwayCritical:true,verifyAt:"K",keywords:[keyword("Verify the crossing","verify","confirm","say again","check crossing")],
      forbid:["crossing now","taxiing","rolling","entering","cleared to cross"]},
    "Correction, cross Runway 28 Left at Kilo, taxi to the ramp via Zulu");
  verify.ref="AIM 4-3-18";
  // Reuse the route from the cargo arrival, including the same incursion checks.
  const onward=cargo(cs).steps.slice(-2);
  return {startNode:"hs_28l_k",startFreq:"121.7",initialTraffic:[],steps:[
    {id:"listen",kind:"listen",prompt:"You’re stopped on your way to the cargo ramp. Check the sign as you listen to Ground.",
      freqKey:"ground",broadcast:message("ground","cross Runway 28 Left at Mike, taxi to the ramp via Zulu")},
    hold,verify,...onward
  ]};
}

// Dusk approach with a parallel taxiway in the windscreen. The pilot
// has already read back the landing clearance when Tower queries alignment.
function alignment(cs){
  const {listen,call}=internationalCalls(cs);
  const query=listen("You were cleared to land on Runway 28 Right. Compare the lights straight ahead with the runway on your map.",
    "Verify you are aligned with Runway 28 Right");
  query.approachPath=["bravo_short"];
  const climb=maneuver("check-alignment","Blue edge lights and two aircraft are straight ahead. You can’t make a stable landing from here.",
    "Start a go-around",["bravo_climb"],null,
    "Continue toward the lights","You were lined up with Bravo. Start the go-around and tell Tower when able.");
  climb.approachPath=query.approachPath;
  const report=call("alignment-report","tower","You’ve started climbing. Tell Tower what you’re doing.",
    "Going around",{keywords:[keyword("Go around","going around","go around")],
      forbid:["cleared to land","continuing","negative go around","not going around"]},
    "Roger, fly runway heading");
  report.ref="AIM 4-3 · JO 7110.65 3-10-5";
  return {startNode:"bravo_final",startFreq:"118.1",initialTraffic:[
    {id:"holding-jet",model:"airliner",role:"traffic1",nodeId:"twy_b_d",label:"Express 741"},
    {id:"following-jet",model:"airliner",role:"traffic2",nodeId:"twy_b_c",label:"Express 318"}
  ],steps:[query,climb,report,
    call("go-heading","tower","Acknowledge the heading for the climb.","Runway heading",
      {keywords:[keyword("Runway heading","runway heading")]}),
    maneuver("climb-out","Continue on the assigned heading and wait for the next instruction.",
      "Climb on runway heading",["bravo_upwind"],null,"Turn immediately toward the runway",
      "Tower assigned a heading. Confirm any change with Tower.",false)
  ]};
}


export const internationalFlights=[
  {id:"international-verify",title:"Check the sign",duration:"2 min",
    short:"Compare your holding point with Ground’s instruction before you cross.",skills:["Position awareness","Clarification"],build:verifyCrossing},
  {id:"international-alignment",title:"Which lights are you following?",duration:"2 min",
    short:"On final at dusk, check the surface ahead and resolve a question from Tower.",skills:["Runway recognition","Go-around"],build:alignment},
  {id:"international-correction",title:"A correction before takeoff",departureRunway:"22C",duration:"2 min",
    short:"Catch a last-second change from Tower and check the runway sign before moving.",skills:["Corrections","Runway heading"],build:correction},
  {id:"international-lahso",title:"When you need the whole runway",departureRunway:"22C",lahso:true,duration:"2 min",
    short:"Respond to a land and hold short instruction as a student pilot on final.",skills:["LAHSO","Unable","Go-around"],crosswindBank:true,build:declineRestriction},
  {id:"international-cargo",title:"From touchdown to cargo",duration:"5 min",
    short:"Exit on the assigned side, change frequency and work across two runways to the cargo ramp.",skills:["Taxi after landing","Crossings","Hold short"],build:cargo}
].map((flight,i)=>({...flight,airportId:"KSQI",kind:"towered",badge:"Class B",level:"Class B",order:11.6+i/10})).map(controllerScript);
