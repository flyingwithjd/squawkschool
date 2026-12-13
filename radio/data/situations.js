import {buildEncounter} from "./encounters.js?v=efd2956e7b";
// Short radio exchanges, in teaching order. All distances, positions and runway
// references use the same airport frame as the full flights (runwayPlan).
import {AIRPORTS} from "./airports.js?v=efd2956e7b";
import {bonanza,cherokee,arrivals,patternTraffic,pickTraffic,trafficAt} from "./traffic.js?v=efd2956e7b";
const pick=list=>list[Math.floor(Math.random()*list.length)];
const kw=(...items)=>items.map(item=>{
  const any=item.split("|");
  return {label:any[0],any,critical:true};
});
const rampPosition={
  label:"Starting position (FBO ramp)",any:["ramp","fbo","f b o","parking"],critical:true,
  hint:"Say where you’re parked after your callsign. In this exercise, you’re at the FBO ramp."
};
const rwy={runway:"28R",runwayCritical:true};
const takeoff="cleared for takeoff|cleared takeoff";
const go="going around|go around";
const wait="hold position|holding position|holding here";
const remain="remain outside|remaining outside|stay outside|staying outside|will remain outside";
const cases=[];
function situation(id,title,airportId,startNode,freqKey,script) {
  cases.push({id:"radio-"+id,title,airportId,situation:true,order:cases.length+1,
    badge:AIRPORTS[airportId].freqs[freqKey].short,build(cs,w,realism,{contact,visitor,excludeTraffic=[]}={}) {
      const ap=AIRPORTS[airportId], freq=ap.freqs[freqKey], field=freqKey==="ctaf";
      const call=cs.fullSpoken;
      const steps=[],initialTraffic=[],altitudeOverride={};
      function listen(prompt,text,actor) {
        const role=actor?.role||freqKey;
        const broadcast={role,speaker:actor?.call||freq.label,text:actor?text:call+", "+text+"."};
        if(actor) broadcast.trafficId="visitor";
        steps.push({kind:"listen",freqKey,prompt,broadcast});
      }
      function hear(node,phrase,prompt) {
        const actor=visitor||pickTraffic(node==="final_3mi"?arrivals:patternTraffic,[cs.displayFull,...excludeTraffic]);
        initialTraffic.push(trafficAt(actor,"visitor",node));
        listen(prompt,`Squawk Field traffic, ${actor.spoken}, ${phrase}, Squawk Field.`,actor);
      }
      function say(prompt,phrase,distractor,spec={},reply) {
        const readback=!field && steps.length>0;
        const chunks=field?["Squawk Field traffic",call,phrase,"Squawk Field"]:
          readback?[phrase,call]:[freq.label,call,phrase];
        const builder=chunks.map(part=>part===phrase?{label:readback?"Readback":"Message",opts:[part,distractor]}:
          part===call?{label:"Aircraft",opts:[call,cs.abbrevSpoken===call?"November five five Echo":cs.abbrevSpoken]}:
          {label:part==="Squawk Field"?"Close":"Station",opts:[part]});
        const step={kind:readback?"readback":"transmit",freqKey,prompt,hint:chunks.join(", ")+".",builder,
          evalSpec:{callsign:true,allowAbbrev:false,...(!readback && {facility:[field?"Squawk Field":freq.label],facilityCritical:true}),
            ...(field && {ctafClosing:true,runway:"30",runwayCritical:true}),...spec}};
        if(reply) step.atcReply={role:freqKey,speaker:freq.label,text:call+", "+reply+"."};
        steps.push(step);
        return step;
      }
      function level(values) {
        const ft=pick(values);
        altitudeOverride[startNode]=ft;
        return {ft,alt:ft.toLocaleString("en-US")};
      }
      const arrival=visitor||(id==="sighted"?bonanza:cherokee);
      if(id==="sighted" || id==="searching")initialTraffic.push(trafficAt(arrival,"on-final","final_2mi"));
      if(id==="short")initialTraffic.push(trafficAt(arrival,"arrival","final_28r"));
      script({hear,listen,say,level,info:w.atisWord,contact,arrival});
      steps.forEach((step,i)=>step.id=id+"-"+i);
      return {startNode,startFreq:freq.freq,initialTraffic,altitudeOverride,steps};
    }});
}
const field=(id,title,node,fn)=>situation(id,title,"KSQF",node,"ctaf",fn);
const tower=(id,title,node,fn)=>situation(id,title,"KSQR",node,"tower",fn);
const ground=(id,title,node,fn)=>situation(id,title,"KSQR",node,"ground",fn);

// AIM 4-1-9, AC 90-66C. CTAF reports describe intentions, never grant permission.
field("ramp","Around a blind hangar","ramp",({hear,say})=>{
  hear("dw_30","right downwind Runway 30","You’re at the FBO. Listen before taxiing.");
  say("The taxiway is clear. Announce where you’re starting and which runway you’ll taxi to.",
    "FBO ramp, taxiing to Runway 30","ready for departure",{keywords:[rampPosition,...kw("taxiing|taxi")]});
});
field("wait","Traffic on short final","hs_30",({hear,say})=>{
  hear("short_fin","short final Runway 30","You’re ready to depart. Listen before the hold line.");
  say("Reassure the landing pilot you’ll stay behind the line at Runway 30.",
    "holding short Runway 30","taking Runway 30",{runway:null,holdShort:"30"});
});
for(const closed of [false,true]) field(closed?"local":"depart",closed?"Staying in the pattern":"Leaving the area","hs_30",({hear,say})=>{
  hear("clear_mid","clear of Runway 30 on Alfa","You’re holding short. Listen for the arrival to clear.");
  const intent=closed?"right closed traffic":"departure to the north";
  say("You’ve checked both ways. Final, base and Runway 30 are clear. Announce taking it for "+intent+".",
    "taking Runway 30, "+intent,"holding short Runway 30",
    {keywords:kw("taking|departing|entering|rolling",closed?"right closed traffic|right traffic|right pattern":"north|northbound")});
});
field("inbound","Joining from the pattern side","inbound_ne",({hear,say,level})=>{
  const {ft,alt}=level([2500,3000,3500,4200,4500]);
  hear("base_30","right base Runway 30","Weather checked. Listen for the runway in use.");
  say(`You’re 10 miles northeast at ${alt} ft. Announce your plan to join right downwind Runway 30.`,
    `ten miles northeast, ${alt}, inbound right downwind Runway 30`,"inbound for the active",
    {altitude:ft,keywords:kw("10 miles northeast","right downwind")});
});
field("overfly","Arriving from the far side","inbound_sw",({hear,say,level})=>{
  const {ft,alt}=level([3000,3500,4200,4500]);
  hear("dw_30","right downwind Runway 30","You’re on the opposite side of the field. Check the pattern.");
  say(`Eight miles southwest at ${alt} ft. Announce an overflight of midfield above the pattern for right downwind Runway 30.`,
    `eight miles southwest, ${alt}, crossing midfield above the pattern, right downwind Runway 30`,"straight in Runway 30",
    {altitude:ft,keywords:kw("8 miles southwest","midfield|overhead|overfly","right downwind")});
});
field("spacing","A faster arrival","dw_30",({hear,say})=>{
  hear("final_3mi","three mile straight in Runway 30, full stop","You’re abeam the numbers. Locate the arrival before turning.");
  say("You have the straight-in traffic in sight. Announce extending right downwind Runway 30 to follow.",
    "right downwind Runway 30, extending to follow","turning right base Runway 30",{keywords:kw("right downwind","extend|extending|follow|following")});
});
field("merge","Two joining downwind","entry_45",({hear,say})=>{
  hear("dw_30","right downwind Runway 30","You’re still outside the pattern on the 45. Spot the conflicting traffic.");
  say("You see the traffic. Announce you’ll stay outside the pattern and follow it onto right downwind Runway 30.",
    "staying outside the pattern, will follow on right downwind Runway 30","turning base Runway 30",{keywords:kw("right downwind","outside|remain clear|staying clear","follow|following|behind")});
});
field("occupied","Runway still occupied","final_30",({hear,say})=>{
  hear("rwy_30_mid","still on Runway 30","You’re on final. Listen for the aircraft ahead.");
  say("The runway is occupied and you’re going around on Runway 30. Fly first. When able, announce the go-around and identify yourself.",
    "going around Runway 30","landing Runway 30",{ctafGoAround:true,keywords:kw(go)});
});
field("clear","Tail past the line","clear_mid",({hear,say})=>{
  hear("final_3mi","three mile straight in Runway 30, full stop","You’ve turned onto Alfa. Check where the entire aircraft is.");
  say("Your tail has passed the hold line. Report clear of Runway 30 on Alfa.",
    "clear of Runway 30 on Alfa","still on Runway 30",{keywords:kw("clear|cleared|vacated","alfa|alpha")});
});

// AIM 4-3-18. Give the actual instruction after a request, including amendments.
ground("taxi","Taxi from the FBO","ramp",({say,info})=>{
  say(`You’re on the FBO ramp with information ${info}. Tell Ground where you are and request taxi.`,
    `FBO ramp, with information ${info}, request taxi`,"ready for departure",
    {atis:true,keywords:[
      {...rampPosition,hint:"Tell Ground where you’re parked. Add “at the FBO ramp” after your callsign."},
      {label:"Taxi request",any:["taxi"],critical:true,hint:"Tell Ground what you want to do. Ask to taxi from your parking spot."}
    ]},"Runway 28R, taxi via Bravo, Mike");
  say("Read back the assigned runway and taxi route in order.","Runway 28R, taxi via Bravo Mike","Runway 28L, taxi via Mike Bravo",
    {...rwy,taxiways:["B","M"],taxiCritical:true});
});
ground("unfamiliar","Lost on the taxi diagram","twy_b_f",({say})=>{
  say("Stopped at Bravo and Foxtrot, uncertain of the route. Tell Ground where you are and ask for progressive taxi.",
    "at Bravo and Foxtrot, request progressive taxi","taxiing to the ramp",{keywords:kw("bravo","foxtrot","progressive|directions|taxi instructions")},"hold position");
  say("Confirm you’ll stay put while Ground checks.","holding position","continuing taxi",{keywords:kw(wait)});
});
ground("give-way","An unexpected stop","twy_b_join",({listen,say})=>{
  listen("You’re on Bravo, taxiing for departure. Ground has a change.","hold position, give way to the fuel truck");
  say("Acknowledge the stop and the vehicle you’ll wait for.","holding position, giving way to the fuel truck","continuing taxi",{keywords:kw(wait,"truck|vehicle")});
});
ground("crossing","Across the near parallel","hs_28r_f",({listen,say})=>{
  listen("You’re at Foxtrot bound for the far runway. Listen for crossing authority.","hold short Runway 28R");
  say("Read back the restriction. Stay behind the line.","hold short Runway 28R","cross Runway 28R",{holdShort:"28R"},"cross Runway 28R at Foxtrot");
  say("The controller has amended the instruction. Read back the crossing and intersection.",
    "cross Runway 28R at Foxtrot","hold short Runway 28R",{crossRunway:"28R",crossAt:"F"});
});
ground("intersection","Full length needed","twy_b_f",({listen,say})=>{
  listen("Your performance calculation requires the full runway.","can you accept an intersection departure at Foxtrot");
  say("Decline the intersection and request the full runway.","unable, request full length","affirmative",{keywords:kw("unable|negative|cannot","full length|full runway")});
});
// Interruptions and amendments can also be flown individually from the library.
for(const [turn,node] of [["Foxtrot","twy_b_join"],["Mike","twy_b_d"]]){
  ground("yield-"+turn.toLowerCase(),"Stop before "+turn,node,({listen,say})=>{
    listen("Taxiing on Bravo. Ground changes your clearance.","hold short of "+turn);
    say("Acknowledge the new taxi limit.","hold short of "+turn,"cross "+turn,
      {keywords:kw("hold short|holding short",turn),forbid:["cross","crossing"]});
  });
}
tower("closed","A lap before departure","hs_28r",({say})=>{
  say("Ready at Mike. You’d like a lap of the pattern before leaving.",
    "holding short Runway 28R at Mike, ready for departure, request right closed traffic","request straight out",
    {holdShort:"28R",keywords:kw("ready","closed traffic|right traffic|pattern")},
    "right closed traffic approved, Runway 28R, cleared for takeoff");
  say("Read back the clearance and traffic direction.","right closed traffic, Runway 28R, cleared for takeoff",
    "straight out approved",{...rwy,keywords:kw("right closed traffic|right traffic",takeoff)});
});
tower("touch","One more landing","dw_mid",({say})=>{
  say("Midfield on right downwind. Tower requested a report. You want another circuit.",
    "midfield right downwind Runway 28R, touch and go","full stop",
    {...rwy,keywords:kw("right downwind","touch and go")},"Runway 28R, cleared touch and go, make right closed traffic");
  say("Acknowledge the clearance and pattern direction.","Runway 28R, cleared touch and go, right closed traffic",
    "cleared to land",{...rwy,keywords:kw("cleared touch and go|cleared for touch and go|cleared for the touch and go","right traffic|right closed traffic")});
});
tower("finish","Last lap of the day","dw_mid",({say})=>{
  say("Tower asked you to report midfield. This will be your last landing.",
    "midfield right downwind Runway 28R, full stop this time","touch and go",
    {...rwy,keywords:kw("right downwind","full stop|to land")},"Runway 28R, cleared to land");
  say("Read back your landing clearance.","Runway 28R, cleared to land","cleared touch and go",
    {...rwy,keywords:kw("cleared to land|cleared land")});
});
tower("base-report","A reporting point on base","dw_mid",({listen,say})=>{
  listen("You’re established on right downwind. Listen for your next report.","report right base");
  say("Confirm where you will report.","report right base","turning final",{keywords:kw("base")});
});
tower("go-pattern","A go-around into closed traffic","final_28r",({listen,say})=>{
  listen("You’re on final. Listen for a change of plan.","go around, make right traffic");
  say("Fly first, then acknowledge the go-around and traffic direction.","going around, making right traffic",
    "continuing to land",{keywords:kw(go,"right traffic|right closed traffic"),forbid:["cleared to land"]});
});
field("crosswind","Another pilot joins the circuit","upwind_30",({hear,say})=>{
  hear("dw_30","right downwind Runway 30, full stop","Climbing past the end of the runway. Check for traffic.");
  say("You see the aircraft ahead. Announce your turn to crosswind and your plan to stay in the pattern.",
    "turning right crosswind Runway 30, remaining in the pattern","departing the pattern",
    {keywords:[...kw("right crosswind"),{any:["in the pattern","closed traffic"],label:"Remaining in the pattern",stayingInPattern:true,critical:true}]});
});
field("distance","Someone is waiting to depart","final_30",({hear,say})=>{
  hear("hs_30","holding short Runway 30, how far out are you","One mile from the threshold. A pilot at the hold line calls you.");
  say("Give the pilot your distance on final and your landing plan. You intend to stop.",
    "one mile final Runway 30, for a full stop","taking Runway 30",
    {keywords:kw("one mile|1 mile","final","full stop")});
});
field("circuit","Another trip around","dw_30",({hear,say})=>{
  hear("upwind_30","on the go Runway 30","You’re abeam midfield. You’re planning a touch-and-go.");
  say("Announce your downwind position and intentions.",
    "right downwind Runway 30, for a touch and go","right base Runway 30",
    {keywords:kw("right downwind","touch and go")});
});
field("unstable","Too high on final","final_30",({say})=>{
  say("On final, your approach is unstable. You’ve started a go-around. Announce it when able.",
    "going around Runway 30","full stop",{ctafGoAround:true,keywords:kw(go)});
});
tower("short","Departure delayed","hs_28r",({say,arrival})=>{
  say("At Mike, ready to depart. Call Tower holding short of Runway 28R.",
    "holding short Runway 28R at Mike, ready for departure","lined up Runway 28R",{holdShort:"28R",keywords:kw("Ready for departure|ready|departure")},"hold short Runway 28R, "+arrival.short+" on final");
  say("Read back the hold instruction with the parallel designator.","hold short Runway 28R","cleared for takeoff Runway 28R",{holdShort:"28R"});
});
tower("lineup","One clearance at a time","hs_28r",({listen,say})=>{
  listen("At the full-length hold line. What exactly has Tower authorized?","Runway 28R, line up and wait");
  say("Read back the runway and instruction. You have no takeoff clearance.",
    "Runway 28R, line up and wait","Runway 28R, cleared for takeoff",{...rwy,keywords:kw("line up and wait|line up wait"),forbid:["takeoff","take off","departing"]});
});
tower("straight","Your turn is delayed","hs_28r",({listen,say})=>{
  listen("You requested a right turn after departure. Listen for an amendment.","fly runway heading, I’ll call your turn, Runway 28R, cleared for takeoff");
  say("Read back the clearance and initial heading instruction.","Runway 28R, cleared for takeoff, fly runway heading","turning right after departure",
    {...rwy,keywords:kw(takeoff,"runway heading"),forbid:["turning right","turning left"]});
});
tower("blocked","A blocked transmission","hs_28r",({listen,say})=>{
  listen("You’re holding short. A second transmission covers the end of Tower’s call.","Runway 28R");
  say("You missed the instruction. Ask for a repeat.","say again","cleared for takeoff Runway 28R",{requestRepeat:true,keywords:kw("say again|repeat|missed|blocked")},"hold short Runway 28R");
  say("Now read back the complete restriction.","hold short Runway 28R","cross Runway 28R",{holdShort:"28R"});
});
tower("option","Another circuit","dw_mid",({say})=>{
  say("Established on right downwind Runway 28R. Tower asked for a midfield report. Request the option.",
    "midfield right downwind Runway 28R, request the option","full stop",{...rwy,keywords:kw("right downwind","option")},"Runway 28R, cleared for the option");
  say("Read back the option clearance.","Runway 28R, cleared for the option","Runway 28L, cleared to land",
    {...rwy,keywords:kw("cleared for the option|cleared option|cleared for option")});
});
tower("base","Wait for the base call","dw_mid",({listen,say})=>{
  listen("You’re on right downwind. Listen for a sequencing instruction.","extend downwind, I will call your base");
  say("Acknowledge the extension and who will call the turn.","extending downwind, you’ll call my base","turning base now",
    {keywords:kw("extend|extending","base"),forbid:["turning base"]});
});
// The example shows one possible report. The pilot's report drives sequencing.
for(const exampleSeen of [false,true]) tower(exampleSeen?"sighted":"searching",exampleSeen?"Bonanza on final":"Cherokee on final","dw_mid",({listen,say,contact,arrival})=>{
  listen("You’re on downwind. Tower points out traffic on final.","traffic, "+arrival.short+" on a two mile final, report in sight");
  const prompt="Look for the aircraft on two-mile final. Report whether you can see it. A map symbol alone doesn’t count.";
  if(contact ? contact==="sighted" : exampleSeen) {
    say(prompt,"traffic in sight","traffic no factor",{trafficReport:"sequence"},
      "number two, follow the "+arrival.short+", Runway 28R, cleared to land");
    say("Read back the sequence, runway and landing clearance.","number two, Runway 28R, cleared to land","number one, Runway 28L",
      {...rwy,keywords:kw("number two|number 2|following|follow","cleared to land|cleared land")});
  } else {
    say(prompt,"negative contact","traffic no factor",{trafficReport:"sequence"},
      "extend downwind, I will call your base");
    say("Acknowledge the spacing instruction.","extending downwind, you’ll call my base","turning base now",{keywords:kw("extend|extending","base")});
  }
});
tower("continue","Still waiting to land","final_2mi",({listen,say})=>{
  listen("Two-mile final. Listen for what Tower authorizes.","Runway 28R, continue");
  const continuing=say("Acknowledge the runway and continue the approach. You still need landing clearance.",
    "continuing Runway 28R","cleared to land Runway 28R",{...rwy,keywords:kw("continue|continuing"),forbid:["cleared","landing"]},
    "Runway 28R, cleared to land");
  continuing.replyPath=["final_28r"];
  say("One mile final. Read back the landing clearance.","Runway 28R, cleared to land","Runway 28L, cleared to land",{...rwy,keywords:kw("cleared to land|cleared land")});
});
tower("around","A late change on final","final_28r",({listen,say})=>{
  listen("You were cleared to land. An aircraft is slow to exit.","go around, fly runway heading");
  say("Fly first. When able, acknowledge both parts of the instruction.","going around, runway heading","continuing to land",
    {keywords:kw(go,"runway heading"),forbid:["cleared to land","continuing to land"]});
});
tower("transfer","Leaving the runway","clear_f",({listen,say})=>{
  listen("You’ve fully cleared on Foxtrot. Listen for a frequency change.","contact ground one two one point seven");
  say("Read back the frequency before switching.","ground one two one point seven","ground one two one point niner",{freq:"121.7"});
});
tower("combined","Tower is working Ground","clear_f",({listen,say})=>{
  listen("Clear on Foxtrot with the FBO in sight. Listen for the frequency instruction.","taxi to the FBO via Bravo, stay with me");
  say("Confirm the taxi route and that you’ll stay on Tower.","FBO via Bravo, staying with you","switching to ground",
    {taxiways:["B"],taxiCritical:true,keywords:kw("staying|stay|remaining|remain|this frequency"),forbid:["switching","contact ground"]});
});
ground("parking","Back to parking","clear_f",({say})=>{
  say("You’re clear of Runway 28R on Foxtrot. Request taxi to the FBO.",
    "clear of Runway 28R on Foxtrot, request taxi to the FBO","holding short Runway 28L",
    {...rwy,keywords:kw("clear|vacated","foxtrot","taxi","fbo|parking")},"taxi to the FBO via Bravo");
  say("Read back the route to parking.","FBO via Bravo","FBO via Charlie",{taxiways:["B"],taxiCritical:true,keywords:kw("fbo|parking")});
});
for(const [id,name,station] of [["KSQM","Delta","tower"],["KSQR","Charlie","approach"],["KSQI","Bravo","approach"]]) {
  const bravo=id==="KSQI";
  situation("entry-"+id.toLowerCase(),name+" arrival",id,"outside",station,({say,info,level})=>{
    const {ft,alt}=level([2500,3000,3500,4500]);
    const airport=AIRPORTS[id].name;
    const request=bravo?"request Bravo clearance, full stop":"inbound full stop";
    say(`Outside Class ${name}, 12 miles east at ${alt} ft with ${info}. Contact ${AIRPORTS[id].freqs[station].label} for a full stop at ${airport}.${bravo?" Request Bravo entry.":""}`,
      `twelve miles east, ${alt}, with information ${info}, ${request}`, "inbound with the weather",
      {atis:true,altitude:ft,keywords:kw("12 miles east","full stop|to land|landing",...(bravo?["bravo|class b"]:[]))},
      bravo?"remain outside Bravo airspace":id==="KSQM"?"enter right downwind Runway 28R, report midfield":"remain outside Charlie airspace");
    if(id==="KSQM") say("Read back the assigned pattern entry and report point.",
      "right downwind Runway 28R, report midfield","left downwind Runway 28L",{...rwy,keywords:kw("right downwind","midfield")});
    else say("They used your callsign, but also gave a restriction. Acknowledge it.",
      "remaining outside "+name+" airspace","cleared into "+name,{keywords:kw(remain,name+"|class "+name[0]),forbid:["cleared","entering"]});
  });
}
situation("vector","A vector for traffic","KSQR","outside","approach",({listen,say,level})=>{
  const {alt,ft}=level([2500,3000,3500,4500]);
  const newAlt=ft+500;
  const height=newAlt.toLocaleString("en-US");
  const heading=pick(["zero niner zero","one eight zero","two seven zero","three six zero"]);
  listen(`You’re at ${alt} ft receiving flight following. Conditions permit the change. Copy both numbers.`,
    `fly heading ${heading}, climb and maintain ${height}`);
  say("Read back the heading and assigned altitude.",`heading ${heading}, climbing to ${height}`,"continuing on course",
    {altitude:newAlt,heading:{"zero niner zero":"090","one eight zero":"180","two seven zero":"270","three six zero":"360"}[heading]});
});
export const situations=cases;

// Higher levels can use familiar starting points. In encounters.js they
// lead into a second problem (e.g. sequencing behind a straight-in arrival).
// Guidance mode never changes the deck or the seeded build.
const topics={
  easy:"ramp depart local inbound clear crosswind circuit taxi short straight finish transfer parking touch entry-ksqm",
  medium:"ramp local inbound wait crosswind distance circuit overfly spacing merge unstable give-way unfamiliar yield-mike lineup closed touch base-report option sighted base combined entry-ksqm around",
  hard:"ramp local wait inbound overfly crosswind circuit distance spacing merge unstable occupied intersection yield-foxtrot crossing blocked searching continue around go-pattern vector entry-ksqi entry-ksqr"
};
// Several different drills can feel identical when flown end to end. Keep
// the first radio task and the decision the pilot has to make separate.
const families={
  ramp:"ramp taxi straight",
  taxi:"give-way unfamiliar yield-mike yield-foxtrot intersection crossing",
  hold:"short wait local depart lineup closed blocked",
  entry:"inbound overfly merge entry-ksqm entry-ksqi entry-ksqr",
  circuit:"crosswind distance circuit touch finish transfer base-report option go-pattern clear",
  sequence:"spacing occupied sighted searching base continue",
  final:"parking combined around unstable",
  enroute:"vector"
};
const family=new Map(Object.entries(families).flatMap(([name,list])=>list.split(" ").map(k=>["radio-"+k,name])));
const goAround=new Set(["radio-unstable","radio-occupied","radio-around","radio-go-pattern"]);
const trafficReport=m=>m?.id==="radio-sighted" || m?.id==="radio-searching";
// A change of difficulty can give a familiar series of calls a new title.
function exercise(m){
  if(goAround.has(m.id))return "go-around";
  if(trafficReport(m))return "traffic";
  if(m.id==="radio-continue")return "radio-base";
  if(m.id==="radio-transfer")return "radio-base-report";
  return m.id;
}
const isField=m=>m.airportId==="KSQF";
const byId=new Map(cases.map(m=>[m.id,m]));

function chooseFlight(pool,recent) {
  // Keep the bag intact when there is a choice. Avoid leaving all the
  // go-arounds or all the towered flights for the end of the cycle.
  function prefer(test){
    const candidates=pool.filter(test);
    if(candidates.length)pool=candidates;
  }
  const last=recent.at(-1);
  const conflicts=pool.filter(m=>goAround.has(m.id)).length;
  if(recent.slice(-2).some(m=>goAround.has(m.id)))prefer(m=>!goAround.has(m.id));
  else if(conflicts*3>=pool.length)prefer(m=>goAround.has(m.id));
  else if(recent.some(m=>goAround.has(m.id)))prefer(m=>!goAround.has(m.id));
  const fields=pool.filter(isField).length;
  const towers=pool.length-fields;
  if(last && recent.length>1 && isField(last)===isField(recent.at(-2)))prefer(m=>isField(m)!==isField(last));
  else if(last && Math.abs(fields-towers)>1)prefer(m=>isField(m)===(fields>towers));
  else if(last)prefer(m=>isField(m)!==isField(last));
  for(const prev of recent.slice().reverse()){
    prefer(m=>m.id!==prev.id);
    prefer(m=>family.get(m.id)!==family.get(prev.id));
  }
  return pick(pool);
}

export function drawSituation(store,scope="any") {
  const level=store.level;
  const keys=topics[level]?.split(" ");
  const deck=cases.filter(m=>(!keys||keys.includes(m.id.slice(6))) &&
    (scope==="any" || (scope==="nontowered")===isField(m)));
  const id=level||"all";
  const bags=store.situationDecks ??= {};
  // Accept saved decks from before per-level tracking was introduced.
  const prior=bags[id]??(Object.keys(bags).length?[]:store.situationHistory);
  const seen=new Set(Array.isArray(prior)?prior.filter(k=>byId.has(k)):[]);
  const history=store.recentFlights?.length?store.recentFlights:[...seen].slice(-1);
  const recent=history.map(k=>byId.get(k)).filter(Boolean).slice(-4);
  let pool=deck.filter(m=>!seen.has(m.id));
  if(!pool.length) {
    pool=deck;
    for(const m of deck)seen.delete(m.id);
  }
  // Switching filters or levels can strand one incompatible card. Fill
  // the gap from the same requested deck, leaving the skipped card due.
  const last=recent.at(-1);
  const different=m=>!last || exercise(m)!==exercise(last);
  // If one exercise occupies over half the remaining slots, use one
  // now while there's still another exercise available to separate them.
  const counts=new Map();
  for(const m of pool)counts.set(exercise(m),(counts.get(exercise(m))||0)+1);
  const urgent=pool.filter(m=>different(m) && counts.get(exercise(m))*2>pool.length);
  if(urgent.length)pool=urgent;
  pool=(pool.some(different)?pool:deck).filter(different);
  const meta=chooseFlight(pool,recent);
  seen.delete(meta.id);
  bags[id]=store.situationHistory=[...seen,meta.id];
  store.recentFlights=[...recent.slice(-3).map(m=>m.id),meta.id];
  const runway=pick(Array.from({length:36},(_,i)=>i+1).filter(n=>n!==store.lastRandomRunway));
  store.lastRandomRunway=runway;
  const title=trafficReport(meta)?"Traffic on final":meta.title;
  return {...meta,title,isRandom:true,randomScope:scope,level,runway,
    build:(cs,w,realism,opts)=>buildEncounter(meta,cases,cs,w,{...opts,level,variedTraffic:true})};
}
