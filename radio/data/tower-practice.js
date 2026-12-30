import {practice,item,runway,land,takeoff,moving,hold,position} from "./practice-kit.js?v=434d751079";
import {cherokee,skyhawk,bonanza,skyhawk512} from "./traffic.js?v=434d751079";
import {canAbbreviate,spellString} from "../js/callsign.js?v=434d751079";

const municipal="KSQM",regional="KSQR",international="KSQI";
const tower=(config,script)=>practice({station:"tower",airportId:municipal,established:true,...config},script);
const idRef="AIM 4-2-3 · AIM 4-2-4";
const surface="AIM 4-3-18 · AIM 4-4-7";
const takeoffRef="AIM 4-3-18 · JO 7110.65 3-9-10";
const optionRef="AIM 4-3-23 · JO 7110.65 3-10-5";
const takePath=["rwy_28r_lu","rwy_28r_md","rwy_28r_rot","upwind_28r"];
const landPath=["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"];
const fromDownwind=["dw_ext","base_28r","final_28r"];
const park=["twy_b_f","twy_b_w","ramp_edge","ramp"];
const ready=item("Ready for departure","ready|set for departure|ready to go");
const routing=item("Runway heading","runway heading|straight out","Confirm the heading Tower assigned before the turn.");
const unable=item("Unable","unable|negative|cannot|can t|need more time","If you can’t comply, tell the controller directly.");
const repeat=item("Say again","say again|repeat|missed|did not copy|didn t copy|say one more time");
const shortAtMike={holdShort:"28R",readyAt:"Mike",keywords:[ready],forbid:["not ready","unable","line up and wait"]};
const notCleared=["approved","cleared","rolling","taking the runway","taking runway","line up and wait"];
const noTakeoff=["cleared for takeoff","rolling","taking off","line up and wait","departing","crossing","entering"];
const atMike="holding short Runway 28R at Mike, ready for departure";
const avoidLanding=["cleared to land","continuing to land","cleared for the option","touch and go","full stop"];
const leaving=item("Frequency change","frequency change|change frequency|change approved|switching|change of frequency");

function trainingPass({id,title,action,grant,ref,description,why,touchdown}){
  return tower({id,title,topic:"Pattern",start:"dw_mid",ref,find:"request "+action+" "+grant+" pattern work downwind controller approval",levels:["medium"],why},
    ({update,reply})=>{
      update("You’re already talking to Tower on right downwind. "+description+" Ask for the "+action+".",
        "request "+action,{keywords:[item("Request "+action,touchdown?action:"low approach|low pass")],forbid:[...notCleared,"to land","full stop","option","unable","negative",touchdown?"low approach":"stop and go","touch and go"]},{
          goal:"On downwind. Your instructor wants a "+action+".",answer:"Runway 28R, "+grant,
          coach:"Tower already knows who you are and where you are. Request the operation before turning final."
        });
      reply("Read back the runway and the specific clearance.",
        "Runway 28R, "+grant,
        {...runway,keywords:[item("Cleared "+action,grant+"|cleared for "+action+"|cleared "+action)],
          forbid:["request","requesting","cleared to land","touch and go","option",touchdown?"low approach":"stop and go"]},{
          path:[...fromDownwind,"short_fin",...(touchdown?["rwy_28r_td","stop_28r","rwy_28r_rot"]:["low_28r"]),"upwind_28r"]
        });
    });
}

// Same point on the rollout, same taxiway and frequency. The verb in the
// handoff determines who speaks first on the next channel.
function exitToGround(monitor){
  const handoff=monitor?"monitor":"contact";
  return tower({id:handoff+"-ground",title:monitor?"Wait for Ground to call you":"Off at Foxtrot, call Ground",
    start:"rwy_28r_md",airportId:regional,topic:"Taxi",levels:monitor?["medium"]:["easy","medium"],
    ref:"AIM 4-3-21 · JO 7110.65 2-1-17, 3-10-9",
    find:"exit runway when able right Foxtrot "+handoff+" Ground point seven 121.7 after landing vacated FBO parking rollout",
    why:monitor?"“Monitor” means tune and listen. Ground already has your destination and will call you first. If you’re unsure or never hear from Ground, speak up before taxiing.":
      "“Contact” means you start the conversation on the new frequency. Give Ground your full ID, location and destination. “Point seven” here means 121.7."},
    ({hear,reply,tune,call})=>{
      hear(monitor?"You’re slowing through midfield. Tower knows you’re headed to the FBO.":"You’re slowing through midfield. The next right turn is Foxtrot.",
        "turn right at Foxtrot, "+handoff+" Ground point seven");
      reply("Confirm the exit and the handoff. Listen closely to the verb before Ground.",
        "right at Foxtrot, "+handoff+" Ground point seven",
        {freq:"121.7",taxiways:["F"],taxiCritical:true,keywords:[item("Right turn","right")],
          forbid:["left","cross","holding short",...(monitor?["contact","contacting","calling","call ground"]:["monitor","monitoring"])]},{
          path:["rwy_28r_ex","clear_f"],goal:"After landing, taxi to the FBO.",
          coach:monitor?"Switch to 121.7 when clear and wait for Ground to call you.":"Once clear, switch to 121.7 and check in with Ground."
        });
      tune("ground");
      const taxi="Squawk Ground, taxi to the FBO via Bravo";
      if(monitor){
        hear("You’re clear. Tune Ground and listen for your callsign.",taxi);
      }else{
        call("You’re completely clear on Foxtrot. Check in with Ground for the FBO.",
          "clear of Runway 28R at Foxtrot, taxi to the FBO",
          {...runway,runwayOptional:true,keywords:[item("On Foxtrot","foxtrot"),item("FBO","fbo|f b o")],
            forbid:["taxi back","still on","not clear","on mike","at mike","at bravo","on bravo","holding short"]},{
            goal:"Clear on Foxtrot. Request taxi to the FBO.",answer:taxi,
            coach:"Ground is a new controller. Switch back to your full callsign."
          });
      }
      reply("Read back the taxi route to parking.","FBO via Bravo",
        {taxiways:["B"],taxiCritical:true,forbid:["taxi back","cross","hold short","runway"]},{path:park,goal:"Taxi to the FBO."});
    });
}

// The request and position are identical. The second call and the route
// depend on what Tower actually said. No ATIS or landing request here.
function throughDelta(approved){
  return tower({id:approved?"delta-transition":"delta-outside",
    title:approved?"Through the Delta over midfield":"When Tower needs you outside",
    topic:"Tower",start:"delta_in",established:false,levels:["medium"],
    ref:"AIM 3-2-5 · JO 7110.65 3-1-11",
    find:"class D delta transition through airspace fly through crossing overflight overfly midfield remain outside airspace unable request",
    why:approved?"For a transition, give Tower your route, altitude and direction. Hearing your callsign establishes two-way communication. Here Tower also gives you a specific crossing altitude and a reporting point.":
      "Tower used your callsign, so two-way communication is established. The instruction to remain outside still applies. Route around the surface area and watch for other traffic."},
    ({call,reply,update})=>{
      call("You’re eight miles south of Liberty at 2,000 feet. You want to fly north across midfield without landing. Request the transition.",
        "eight miles south, two thousand, northbound, request Delta transition over midfield",
        {altitude:2000,travel:"north",keywords:[position(8,"south"),
          item("Through flight","transition|transitioning|transit|through|cross midfield|overfly midfield|crossing midfield|over the field|across midfield")],
          forbid:["full stop","to land","for landing","cleared","transition approved","touch and go","remain outside","joining"]},{
          goal:"8 miles south, 2,000 feet MSL. Your northbound route crosses midfield.",
          answer:approved?"Squawk Tower, transition approved, cross midfield at two thousand, report midfield":
            "Squawk Tower, unable transition, remain outside the Class Delta airspace, traffic in the pattern",
          coach:"Start early enough to stay outside the Delta if you need to. Give your position, altitude and route."
        });
      if(!approved){
        reply("Acknowledge the restriction. There’s room to fly around the airspace.",
          "remaining outside the Delta",
          {keywords:[item("Remain outside","remain outside|remaining outside|stay outside|staying outside|stay clear|staying clear|remain clear|keeping clear|will remain outside")],
            forbid:["approved","cleared","cross midfield","will enter","entering","bravo","charlie","unable","not"]},{
            path:["delta_turn","delta_around"],answer:"frequency change approved",
            coach:"Even with radio contact you must honor the restriction. The map shows the route around the airport."
          });
        reply("Acknowledge before leaving Tower’s frequency.","frequency change approved",
          {keywords:[item("Frequency change","frequency change|change approved|switching|changing frequency|roger|good day|thanks")],
            forbid:["transition approved","entering","cleared","negative"]},{
            path:["delta_abeam","delta_bypass"],goal:"Continue around the outside of Class D."
          });
        return;
      }
      reply("Read back the crossing altitude and confirm where you’ll report.",
        "cross midfield at two thousand, will report midfield",
        {altitude:2000,keywords:[item("Midfield","midfield|middle of the field")],
          forbid:["above","below","outside","unable","negative","descending","climbing","not"]},{
          path:["delta_over"],also:"two thousand, will report midfield",
          coach:"You’re acknowledging a future report. You’ll call again at the actual crossing."
        });
      update("You’ve reached the reporting point. Make the report Tower asked for.",
        "over midfield",
        {keywords:[item("At midfield","midfield|over the field|overhead")],
          forbid:["will report","we ll report","approaching","inbound","to cross","will cross","downwind","for landing","not yet"]},{
          path:["delta_out"],goal:"Over the field, still level at 2,000 feet MSL.",
          coach:"One position and your callsign are enough here. Keep listening to Tower while in the Delta."
        });
    });
}

export const towerPractice=[
  tower({id:"parallel-change",title:"A runway change on base",airportId:regional,topic:"Arrivals",start:"base_28r",
    levels:["medium","hard"],ref:"JO 7110.65 3-10-5 · AIM 4-4-7",
    find:"change to runway switch parallel base left right unable revised landing clearance hold short exit Foxtrot",
    why:"Tower repeats the new runway to draw your attention to the change. If you can accept, read back that runway with the clearance. If you can’t, say “unable” and get a new instruction. The old plan alone never authorizes a landing."},
    ({hear,reply,options})=>{
      hear("You’re on right base expecting Runway 28R. You can see both runways. Listen closely.",
        "change to Runway 28L, Runway 28L, cleared to land");
      reply("You have room to adjust. Accept the clearance, or tell Tower if you want to stay with the original runway.",
        "Runway 28L, cleared to land",
        {runwayChange:"28R",runway:"28L",runwayCritical:true,keywords:[land],
          forbid:["negative","unable","not cleared","cannot","request","going around","touch and go","cleared for the option"]},{
          goal:"Full stop. You expected Runway 28R and have both runways in sight.",
          coach:"Confirm the new runway, including the side. If you can’t make the change, tell Tower right away.",
          also:{when:"If you can’t make the change",line:"unable runway change, request Runway 28R"},
          ...(options.unable?{answer:"roger, Runway 28R, cleared to land"}:{
            path:["final_28l","short_28l","rwy_28l_td","rwy_28l_roll"],
            answer:"turn right at Foxtrot, hold short of Runway 28R"
          })
        });
      if(options.unable){
        reply("You declined the change. Read back Tower’s new clearance.",
          "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["unable","cannot","touch and go"]},{
            path:["final_28r",...landPath],goal:"Full stop. Listen for the revised runway."
          });
      }else{
        reply("The other parallel is still active. Confirm the exit and where to stop.",
          "right at Foxtrot, hold short of Runway 28R",
          {holdShort:"28R",taxiways:["F"],taxiCritical:true,forbid:["left at","left turn","turning left","turn left","left foxtrot"]},{
            path:["rwy_28l_ex","hs_28r_south"],route:["rwy_28l_roll","rwy_28l_ex","hs_28r_south"],
            goal:"On rollout. Exit toward the ramp.",
            coach:"The runway you just landed on and the runway you must stop short of have different suffixes."
          });
      }
    }),
  tower({id:"missed-turn",title:"You missed the taxiway",airportId:regional,station:"ground",topic:"Taxi",
    start:"before_c",levels:["medium","hard"],ref:"AIM 4-3-18 · JO 7110.65 3-7-2",
    find:"missed turn passed taxiway lost unsure ground unfamiliar progressive taxi step by step instructions wrong way hold short crossing",
    why:"On a taxiway with the route in doubt, stop and tell Ground where you are. Ask for progressive taxi instructions. Wait for an explicit runway crossing clearance, even when you can see the rest of the route."},
    ({update,reply})=>{
      update("You missed the turn at Foxtrot. You’ve stopped on Bravo just before Charlie. Report your position and ask Ground to guide you step by step.",
        "holding on Bravo short of Charlie, missed Foxtrot, request progressive taxi",
        {missedTurn:true,forbid:["cross runway","crossing","rolling","entering","back taxi","turning around","taxiing now"]},{
          goal:"Stopped on Bravo before Charlie. Missed Foxtrot. You need directions to Runway 28L.",
          answer:"hold position",coach:"Start with the sign you can see now. “Request progressive” asks for one part of the route at a time."
        });
      reply("Acknowledge while Ground checks the route.","holding position",
        {keywords:[hold],forbid:["crossing","turning","taxiing","ready for departure"]},{
          answer:"turn right on Charlie, hold short of Runway 28R"
        });
      reply("Read back your turn and limit. You’re still on the near side of both runways.",
        "right on Charlie, hold short of Runway 28R",
        {taxiways:["C"],taxiCritical:true,holdShort:"28R",forbid:["left on","left turn","turn left","turning left","left charlie"]},{
          path:["twy_b_c","hs_28r_c"],route:["before_c","twy_b_c","hs_28r_c"],
          answer:"cross Runway 28R at Charlie"
        });
      reply("You’ve reached the hold line. Confirm the crossing and intersection.",
        "cross Runway 28R at Charlie",
        {crossRunway:"28R",crossAt:"C",forbid:["via","turning","continue","line up"]},{
          path:["rwy_28r_c","clear_c_s"],route:["hs_28r_c","rwy_28r_c","clear_c_s"],
          answer:"Runway 28L, taxi via Alfa, Mike"
        });
      reply("You’re between the parallels. Read back the next route and assigned runway.",
        "Runway 28L, taxi via Alfa Mike",
        {runway:"28L",runwayCritical:true,taxiways:["A","M"],taxiCritical:true,forbid:["cross","crossing","line up","taking the runway"]},{
          path:["twy_a_c","twy_a_d","twy_a_m","hs_28l"],route:["clear_c_s","twy_a_c","twy_a_d","twy_a_m","hs_28l"],
          coach:"The taxi instruction gets you to the hold line. Wait there for Tower."
        });
    }),
  tower({id:"spacing-turn",title:"One turn for spacing",airportId:regional,topic:"Pattern",start:"dw_mid",
    levels:["medium"],ref:"AIM 4-3-5 · JO 7110.65 3-8-1",
    find:"make one left three sixty 360 orbit full circle spacing rejoin right downwind heading three six zero",
    why:"Tower asked you to make one complete circle, then continue downwind. A heading of three six zero would have you roll out pointing north. Never surprise the controller with an unannounced orbit."},
    ({hear,reply,track})=>{
      track("final_2mi",[cherokee,bonanza]);
      hear("You’re midfield on right downwind for a full stop. There’s another arrival on final.",
        "make one left three sixty for spacing, rejoin right downwind");
      reply("Tell Tower which way you’ll turn and what maneuver you’ll fly.",
        "one left three sixty for spacing",{orbit:"left"},{
          goal:"Follow Tower’s spacing instruction. Full stop.",path:["after_orbit"],
          moves:[moving("visitor",["final_28r",...landPath],9000)],
          cue:"One orbit away from the runway while the arrival lands.",
          answer:"Runway 28R, cleared to land",
          coach:"Say “left three-sixty.” Listen for “heading” when ATC wants a direction instead of a circle."
        });
      reply("You’ve rejoined downwind. Acknowledge the next clearance.",
        "Runway 28R, cleared to land",{...runway,keywords:[land]},{path:[...fromDownwind,...landPath]});
    }),
  tower({id:"maintain-visual",title:"Follow the aircraft on final",airportId:regional,topic:"Traffic",start:"dw_mid",
    levels:["medium"],ref:"AIM 4-4-14 · JO 7110.65 7-2-1",
    find:"maintain visual separation traffic in sight follow number two clearance in trail spacing",
    why:"Keeping the traffic in sight and keeping enough room are your job once you accept visual separation. Tell ATC promptly if you lose it or can’t keep the spacing."},
    ({hear,reply,track})=>{
      const lead=track("final_2mi",[cherokee,bonanza]);
      hear("You’re on right downwind. Look along the extended runway centerline.",
        "traffic, "+lead.short+" on a two mile final Runway 28R, do you have it in sight?");
      reply("Your instructor points out the aircraft and you identify it out the window. Answer Tower.",
        "traffic in sight",{trafficReport:"sighted",trafficType:lead.short},{
          goal:"You’ve spotted the arrival outside. Full stop.",
          answer:"follow that traffic, maintain visual separation, number two, Runway 28R, cleared to land"
        });
      reply("You can keep the aircraft in sight and allow plenty of room. Acknowledge your sequence and clearance.",
        "following traffic, number two, Runway 28R, cleared to land",
        {...runway,keywords:[land],followTraffic:true,trafficType:lead.short},{
          path:[...fromDownwind,...landPath],moves:[moving("visitor",["final_28r",...landPath],7700)],
          cue:"Keep the lead aircraft in sight through the base turn.",
          goal:"Accept the spacing. Full stop.",coach:"Listen for a landing clearance as well as your place in line."
        });
    }),
  tower({id:"lost-traffic",title:"Lost sight on downwind",topic:"Traffic",start:"dw_mid",
    levels:["medium"],ref:"AIM 4-4-14",
    find:"lost visual lost contact traffic in sight negative contact unable maintain visual separation following extend downwind",
    why:"Once you’re following traffic, a change in what you can see matters to Tower. Say “lost sight” promptly, even if you can still see a symbol on your display."},
    ({hear,reply,track})=>{
      track("final_2mi",[bonanza,skyhawk]);
      hear("Tower has you following the arrival on final. You had it in sight a moment ago.",
        "maintain visual separation from that traffic");
      reply("Glare hides the aircraft. You can still see its symbol on the map. Tell Tower what changed.",
        "unable, lost sight of the traffic",{lostVisual:true},{
          goal:"Visual contact lost in glare.",also:"negative contact, lost the traffic",
          answer:"roger, extend downwind, I’ll call your base",
          coach:"Say what changed right away. A traffic symbol can’t replace visual contact."
        });
      reply("Confirm the extension and who will call the turn.",
        "extending downwind, you will call my base",
        {towerCallsBase:true,keywords:[item("Extend downwind","extend downwind"),item("Tower calls base","base","Confirm you’ll wait for Tower to call the turn.")],
          forbid:["turning base","i ll call","we ll call","my own base","cleared to land"]},{
          path:["extend_28r"],moves:[moving("visitor",["final_28r",...landPath],9000)],
          cue:"Stay on downwind until Tower calls the turn.",goal:"Continue downwind. Full stop.",
          answer:"turn right base now, Runway 28R, cleared to land"
        });
      reply("The first aircraft is clear. Read back the turn and clearance.",
        "right base, Runway 28R, cleared to land",
        {...runway,keywords:[item("Base turn","right base|turning base|turn base"),land],forbid:["left base","extend"]},{
          path:["wide_base","final_2mi","final_28r",...landPath]
        });
    }),
  tower({id:"wake-delay",title:"More time behind a jet",airportId:international,topic:"Departures",start:"hs_28r",
    levels:["medium"],ref:"AIM 7-4-6 · JO 7110.65 2-1-20",
    find:"caution wake turbulence jet departing additional time extra delay request minutes not ready hold short",
    why:"A wake caution tells you about a hazard. If you want extra time, ask for it. Keep holding and check the departure path and wind before calling ready. You still need a takeoff clearance."},
    ({hear,reply,run})=>{
      run.initialTraffic.push({id:"outbound",nodeId:"rwy_28r_lu",label:"Express 412",model:"airliner",role:"traffic2"});
      hear("You’re at Mike. A jet on your runway is starting its takeoff roll.",
        "caution wake turbulence, jet departing Runway 28R, advise when ready");
      reply("You want more time because of the jet. Tell Tower you’ll wait and why.",
        "request additional time for wake turbulence",
        {wakeDelay:true,forbid:["rolling","taking off","cleared for takeoff","line up and wait"]},{
          goal:"Wait for the wake to dissipate.",answer:"roger, hold short of Runway 28R",
          moves:[{...moving("outbound",["rwy_28r_md","rwy_28r_rot","upwind_28r","dep_oncourse"],7900),removeOnDone:true}],
          cue:"Stay behind the line while the jet departs.",
          coach:"Ask for as much time as you need. The jet leaving the screen doesn’t mean its wake is gone."
        });
      reply("Confirm the hold instruction with the runway and your callsign.",
        "holding short Runway 28R",{holdShort:"28R",forbid:noTakeoff},{goal:"Remain at Mike."});
    }),
  tower({id:"say-direction",title:"A question after the takeoff clearance",topic:"Departures",
    start:"hs_28r",established:false,levels:["medium"],ref:"AIM 4-2-3, 4-2-4, 4-3-18",
    find:"say direction of flight after cleared for takeoff right turn turnout departure heading northbound",
    why:"Listen through the end of the clearance. Tower needs both the runway readback and where you’re headed. Saying your direction of flight doesn’t authorize a turn."},
    ({call,reply})=>{
      call("You’re holding short at Mike, ready to depart. Your instructor is taking you north. Check in with Tower.",
        atMike,{...shortAtMike,outbound:{ifGiven:"north",readback:true}},{
          goal:"Ready at Mike. Depart to the north.",answer:"Squawk Tower, Runway 28R, cleared for takeoff, say direction of flight"
        });
      reply("Read back the clearance and answer Tower. The practice area is north of the field.",
        "Runway 28R, cleared for takeoff, northbound",
        {...runway,keywords:[takeoff],travel:"north",forbid:["left turn","left turnout","turn approved","runway heading","closed traffic","touch and go"]},{
          goal:"The practice area is to the north.",answer:"right turn approved",
          coach:"“Say direction of flight” asks where you’re going. A compass direction works here.",
          also:"cleared for takeoff Runway 28R, departing to the north"
        });
      reply("Acknowledge the turn. Listen to how Tower addressed you.","right turn approved",
        {outbound:{turn:"right",ifGiven:"north",readback:true},forbid:["unable","negative","hold short"]},{
          goal:"Leave the pattern for the practice area.",path:[...takePath,"dep_right"]
        });
    }),
  tower({id:"say-parking",title:"Where are you parking?",topic:"Taxi",
    start:"rwy_28r_md",airportId:regional,levels:["easy","medium"],ref:"AIM 4-3-18, 4-3-21",
    find:"exit right turn off runway say parking where going which ramp FBO fixed base operator stay with me remain this frequency",
    why:"“Say parking” asks where you want to end up. Give the ramp or business name so the controller can plan your route. “Remain this frequency” means stay with this controller."},
    ({hear,reply})=>{
      hear("You’re slowing on the runway. You’ve arranged fuel at the FBO. Listen for two things from Tower.",
        "turn right at Foxtrot, say parking");
      reply("Confirm your exit and tell Tower where you want to park.","right at Foxtrot, going to the FBO",
        {taxiways:["F"],taxiCritical:true,keywords:[item("Right turn","right"),item("Parking at the FBO","fbo|f b o|fixed base operator")],
          forbid:["left","cross","contact ground","monitor ground","taxi back","negative","unable"]},{
          goal:"Taxi to the FBO for fuel.",path:["rwy_28r_ex","clear_f"],answer:"taxi to the FBO via Bravo, remain this frequency",
          coach:"This is asking for your destination on the airport. Tower will tell you which taxiways to use.",
          also:"right Foxtrot, FBO"
        });
      reply("You’re clear. Confirm the taxi route without changing frequencies.","Bravo to the FBO, staying with you",
        {taxiways:["B"],taxiCritical:true,forbid:["contact","monitor","over to","switch","switching","ground","cross","hold short","runway","taxi back","changing frequency","leaving this frequency","not staying","not with you","won t stay","negative","unable"]},{
          goal:"Taxi to the FBO.",path:park,also:"taxi via Bravo"
        });
    }),
  tower({id:"extend-upwind",title:"Tower will call your crosswind",start:"upwind_28r",topic:"Pattern",
    levels:["medium"],ref:"AIM 4-3-3 · JO 7110.65 3-8-1",
    find:"extend upwind climb out departure leg delay turn right closed traffic turning crosswind downwind spacing",
    why:"Pilots and controllers often say “extend upwind” on the climb after takeoff. The diagram calls this the departure leg. Here Tower keeps you straight ahead a little longer so the Cherokee can get ahead on downwind."},
    ({hear,reply,track})=>{
      track("crosswind",[cherokee]);
      hear("You’re climbing away after a touch-and-go. The Cherokee ahead is turning crosswind.",
        "extend upwind, I’ll call your crosswind");
      reply("Acknowledge the spacing instruction.","extending upwind, you’ll call my crosswind",
        {keywords:[item("Extend upwind","extend upwind|extending upwind|straight ahead|extend departure|extending the departure|continue upwind|continuing upwind|call my crosswind|call our crosswind")],
          forbid:["downwind","base","turning","turn now","negative","unable","leaving","departure approved"]},{
          goal:"Another circuit. Keep spacing behind the Cherokee.",also:"extending upwind",
          path:["extended_upwind"],moves:[moving("visitor",["dw_mid"],4500)],answer:"turn right crosswind now",
          coach:"Stay on the departure leg. Wait for the controller to call the turn."
        });
      reply("Acknowledge the turn and rejoin the pattern.","turning right crosswind",
        {keywords:[item("Turn right crosswind","right crosswind|turning right|right turn|turn right")],
          forbid:["left","base","downwind","extending","unable","negative","departing"]},{
          goal:"Rejoin right traffic.",path:["late_cross","late_downwind","dw_mid"],
          moves:[moving("visitor",["dw_ext","base_28r","final_28r"],7100)]
        });
    }),
  tower({id:"report-final",title:"Report a two-mile final",start:"straight_5mi",topic:"Arrivals",
    levels:["easy","medium"],ref:"AIM 4-2-3 · JO 7110.65 3-10-5",
    find:"straight in report two mile 2 mile final distance call back make report runway landing clearance",
    why:"“Report a two-mile final” sets a reporting point. Acknowledge first. When you get there, give your position and listen for landing clearance."},
    ({hear,reply,update})=>{
      hear("You’re five miles out, already talking to Tower. This will be a full stop.",
        "make straight in Runway 28R, report a two-mile final");
      reply("Confirm the straight-in and the reporting point. You’re still five miles out.",
        "straight in Runway 28R, will report two-mile final",
        {...runway,runwayOptional:true,reportFinal:2,keywords:[item("Straight in","straight in|straight ahead")],
          forbid:["cleared","base","downwind","negative","unable"]},{
          goal:"Straight in for a full stop.",path:["final_2mi"],
          coach:"The report comes later. Tower hasn’t cleared you to land."
        });
      update("You’ve reached the point Tower asked for. Make the report.","two-mile final Runway 28R",
        {...runway,runwayOptional:true,reportFinal:2,forbid:["cleared","will report","we ll report","i ll report","going around","touch and go","downwind","base"]},{
          goal:"Full stop. Report at two miles.",answer:"Runway 28R, cleared to land",
          also:"two miles out on final"
        });
      reply("Read back the landing clearance.","Runway 28R, cleared to land",
        {...runway,keywords:[land],forbid:["cleared for the option","touch and go","go around"]},{
          goal:"Full stop.",path:["final_28r",...landPath]
        });
    }),
  throughDelta(true),throughDelta(false),
  tower({id:"similar-callsigns",title:"Was that clearance for us?",topic:"Tower",start:"hs_28r",
    ref:"AIM 4-2-4 · JO 7110.65 2-4-15",levels:["medium"],
    find:"similar sounding callsigns last three verify clearance for call sign unclear blocked full tail number confirm takeoff",
    why:"The callsigns on this frequency end the same way. Verify who the clearance was for using your full ID. Stay put until you hear the instruction for your airplane."},
    ({cs,hear,run,reply})=>{
      // The airplane on the runway is the intended recipient. The first
      // part of the transmission was covered, so no ID is audible.
      const tail=(cs.body==="64"+cs.shortChars?"75":"64")+cs.shortChars;
      run.initialTraffic.push({id:"visitor",model:"c172",label:"Skyhawk "+tail,nodeId:"rwy_28r_lu"});
      const clipped=hear(`You’re holding short. Both callsigns end in “${cs.slangSpoken}.” The start of Tower’s transmission was blocked.`,"");
      clipped.broadcast.text="Runway 28R, cleared for takeoff.";
      const verify=reply("You missed the ID. Ask Tower to verify who the clearance was for.",
        "verify clearance for",{requestRepeat:true,keywords:[item("Check who was cleared","verify clearance|confirm clearance|verify that was for|was that for|confirm that was for|was that clearance for|verify takeoff clearance|say again for|confirm takeoff clearance")],
          forbid:["rolling","cleared for takeoff","line up","taking off","taking runway","entering"]},{
          goal:"Holding short. Similar IDs on frequency. You missed the callsign.",
          answer:"negative, hold short of Runway 28R, traffic departing",
          coach:"Give your complete callsign so the controller can tell exactly which airplane is asking."
        });
      verify.hint="Verify clearance for "+cs.fullSpoken+".";
      reply("Read back the restriction. Listen for your entire callsign on the next transmission.",
        "holding short Runway 28R",{holdShort:"28R",forbid:noTakeoff},{
          moves:[moving("visitor",["rwy_28r_md","rwy_28r_rot","upwind_28r","dep_west"],5900)],
          cue:"Watch the other Skyhawk take off. You’re still holding short.",answer:"Runway 28R, cleared for takeoff"
        });
      reply("Now read back your own clearance. The other pilot is still on this frequency.",
        "Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff],forbid:["verify","confirm","holding short","hold short"]},{
          path:[...takePath,"dep_ahead"],goal:"Similar callsigns on frequency."
        });
    }),
  tower({id:"on-the-go",title:"Leave the pattern after a touch-and-go",topic:"Departures",start:"dw_mid",
    ref:"AIM 4-2-3 · JO 7110.65 3-8-1, 3-10-5",levels:["medium"],
    find:"on the go after touch and go request right turnout northbound departure leaving closed traffic upwind",
    why:"“On the go” explains when you want the departure. Tower needs to know you want a touch-and-go first, then a turn away from the pattern instead of another lap."},
    ({hear,reply})=>{
      hear("You’re on downwind in right closed traffic. Plan one touch-and-go, then a right turn north to the practice area.","say intentions this time");
      reply("Request a touch-and-go followed by a right turn to the north.",
        "request touch and go, right turnout to the north on the go",
        {keywords:[item("Touch-and-go","touch and go")],outbound:{turn:"right",direction:"north",request:true,afterTouch:true},
          forbid:["full stop","stop and go","option","low approach"]},{
          goal:"Touch-and-go, then right turn north.",change:"Touch-and-go · Depart north",
          answer:"after the touch and go, right turn approved, Runway 28R, cleared touch and go",
          also:"request touch and go, then a right turn northbound"
        });
      reply("Read back the runway, clearance and turn afterward.",
        "Runway 28R, cleared touch and go, right turn on the go",
        {...runway,keywords:[item("Touch-and-go clearance","cleared touch and go|cleared for the touch and go|cleared for touch and go")],
          outbound:{turn:"right",ifGiven:"north",readback:true},forbid:["full stop","cleared to land","stop and go","extend","left traffic"]},{
          path:[...fromDownwind,"short_fin","rwy_28r_td","rwy_28r_rot","upwind_28r","dep_right"]
        });
    }),
  tower({id:"wind-check",title:"Ask for the current wind",topic:"Tower",start:"final_2mi",
    ref:"AIM 4-2-3 · JO 7110.65 3-10-1",levels:["easy"],
    find:"wind check request current wind winds surface gusts tower on final continue",
    why:"A wind check asks Tower for current surface wind. The wind report by itself never clears you to land. Listen for the runway and clearance too."},
    ({hear,reply,update,weather})=>{
      const dir=String(weather.windDir).padStart(3,"0");
      hear("You’re on final. You’ll want a fresh wind check before landing.","continue");
      reply("Acknowledge the instruction.","continuing",
        {keywords:[item("Continue","continuing|continue|roger|wilco")],forbid:["cleared","go around","unable","negative"]},{
          path:["final_28r"],goal:"Landing. You want a wind check before touchdown."
        });
      update("The windsock has shifted. Ask Tower for the current surface wind.","wind check",
        {keywords:[item("Ask for wind","wind check|winds check|check wind|check the wind|current wind|current winds|request wind|request winds|say wind|say winds|are the winds|surface wind|surface winds")],
          forbid:["cleared","unable","negative","go around"]},{
          goal:"Get an updated wind report.",also:"request current winds",
          answer:"wind "+spellString(dir)+" at "+spellString(weather.windSpd)+", Runway 28R, cleared to land"
        });
      reply("Read back the clearance. You can leave the wind out.","Runway 28R, cleared to land",
        {...runway,keywords:[land],forbid:["continue","continuing","go around","wind check"]},{path:landPath});
    }),
  tower({id:"request-short",title:"Ask Tower for a short approach",start:"dw_mid",topic:"Pattern",
    ref:"JO 7110.65 3-8-1, 3-10-5",levels:["easy","medium"],
    find:"make short approach approved downwind close in base turn request full stop",
    why:"A short approach changes where you turn base. The landing clearance is separate. If the tighter turn won’t work, say “unable” and ask for a normal pattern."},
    ({hear,reply})=>{
      hear("You’re on downwind with Tower. Your instructor wants a short approach to a full stop. Conditions allow it.","say intentions");
      reply("Tell Tower you want a short approach and a full stop.",
        "request short approach, full stop",
        {keywords:[item("Short approach","short approach"),item("Full stop","full stop|to land|for landing")],
          forbid:["cleared","approved","unable","negative","touch and go","low approach","stop and go"]},{
          goal:"Short approach to a full stop.",answer:"make short approach, Runway 28R, cleared to land",
          coach:"Make the request while you still have time to fly the normal pattern."
        });
      reply("Read back the shorter pattern and landing clearance.","short approach, Runway 28R, cleared to land",
        {...runway,keywords:[item("Short approach","short approach|short base|keep it tight"),land],
          forbid:["unable","negative","normal approach","touch and go","extending"]},{
          path:["short_abeam","short_base",...landPath],goal:"Full stop."
        });
    }),
  tower({id:"full-stop-taxi-back",title:"Full stop and taxi back this time",start:"dw_mid",topic:"Pattern",
    ref:"AIM 4-3-18, 4-3-21",levels:["medium"],find:"after touch and go downwind another departure request full stop taxi back to runway return for takeoff",
    why:"Tower needs to know you’ll stop this time. Asking for a taxi back tells the controller you want another departure. You still need the landing clearance and taxi instructions."},
    ({hear,reply,call,tune})=>{
      hear("You’ve been doing touch-and-goes. You want to land, taxi back and take off again.","say intentions this time");
      reply("Tell Tower what you want on this lap.","request full stop, taxi back",
        {keywords:[item("Full stop","full stop|to a stop"),item("Taxi back","taxi back|taxi for departure|taxi for another")],
          forbid:["touch and go","stop and go","back taxi","backtaxi","parking","cleared","negative"]},{
          goal:"Full stop, then taxi back for departure.",answer:"Runway 28R, cleared to land",
          also:"full stop and taxi back this time",change:"Full stop · Taxi back"
        });
      reply("Read back the clearance. You’ll have time to stop and exit at Foxtrot.",
        "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["touch and go","stop and go","cleared for takeoff"]},{
          path:[...fromDownwind,"short_fin","rwy_28r_td","rwy_28r_md"],answer:"turn right at Foxtrot, contact Ground point seven"
        });
      reply("Confirm the exit and frequency.","right at Foxtrot, Ground point seven",
        {freq:"121.7",taxiways:["F"],taxiCritical:true,keywords:[item("Right turn","right")],forbid:["left","cross","monitor"]},{
          path:["rwy_28r_ex","clear_f"]
        });
      tune("ground");
      requestTaxiBack(call,reply);
    }),
  exitToGround(false),exitToGround(true),
  tower({id:"report-midfield",title:"Tower wants a midfield report",start:"upwind_28r",topic:"Pattern",
    levels:["easy","medium"],ref:"JO 7110.65 3-10-11 · AIM 4-2-4",
    find:"right closed traffic report midfield downwind full stop this time option request last lap",
    why:"“Report midfield” gives you two tasks. Acknowledge now, then call again abeam the middle of the runway. If you’ve finished your practice landings, “full stop this time” lets Tower plan for your exit."},
    ({hear,reply,update})=>{
      hear("You’re climbing away after a touch-and-go. Listen for a reporting point.",
        "right closed traffic approved, report midfield downwind");
      reply("Acknowledge the pattern and reporting point.",
        "right closed traffic, will report midfield downwind",
        {keywords:[item("Right closed traffic","right closed traffic|right traffic|right pattern"),item("Report midfield","midfield|mid field")],
          forbid:["left closed traffic","left traffic","departing","cleared to land","report base"]},{
          path:["crosswind","dw_mid"],coach:"You’re still climbing. Acknowledge the instruction now. Make the position report when you get there."
        });
      update("You’ve reached midfield. You’re done with practice landings. Report your position and the new plan.",
        "midfield right downwind Runway 28R, full stop this time",
        {...runway,runwayOptional:true,keywords:[item("Right downwind","right downwind"),item("Full stop","full stop|to a stop")],
          forbid:["touch and go","option","low approach","stop and go","will report","reporting base"]},{
          goal:"Midfield on the last circuit. Full stop.",change:"Full stop",answer:"Runway 28R, cleared to land",
          coach:"After Tower assigns the pattern, “downwind, full stop” is also understood. Include midfield for a more precise report."
        });
      reply("Read back the landing clearance.","Runway 28R, cleared to land",{...runway,keywords:[land]},{path:[...fromDownwind,...landPath]});
    }),
  tower({id:"confirm-landing",title:"Did we get a landing clearance?",airportId:regional,start:"final_2mi",topic:"Help",
    levels:["medium"],ref:"AIM 4-4-7 · JO 7110.65 3-10-5",
    find:"verify confirm check landing clearance continue final cleared to land unclear blocked missed call unsure",
    why:"If your clearance is uncertain, ask while there’s still time to sort it out. “Continue” by itself doesn’t authorize a landing. Be ready to go around without a confirmed landing clearance."},
    ({hear,reply,update})=>{
      hear("You’re two miles out for a full stop.","Runway 28R, continue");
      reply("Acknowledge what you heard.","continuing Runway 28R",
        {...runway,keywords:[item("Continue","continue|continuing")],forbid:["cleared","cleared to land","cleared land","go around"]},{
          goal:"Two-mile final for a full stop.",path:["final_28r"]
        });
      update("You’re now a mile out. You haven’t heard a landing clearance. Check with Tower while you still have time.",
        "on final Runway 28R, verify cleared to land",
        {...runway,runwayOptional:true,keywords:[item("Ask Tower to confirm","verify|confirm|check|are we|am i|do we have|do i have|request|say again"),
          item("Landing clearance","landing clearance|cleared to land|cleared land|clear to land|clearance to land|landing instructions")],
          forbid:["for takeoff","touch and go","go around","cleared for the option"]},{
          goal:"One-mile final. Unsure of landing clearance.",answer:"Runway 28R, cleared to land",
          also:"confirm landing clearance Runway 28R",coach:"Make this a clear question. Avoid a readback that could sound as though you already have a clearance."
        });
      reply("Now read back the clearance.","Runway 28R, cleared to land",
        {...runway,keywords:[land],forbid:["verify","confirm","are we","am i"]},{path:landPath});
    }),
  tower({id:"last-three",title:"When Tower shortens your callsign",start:"hs_28r",established:false,
    topic:"Tower",ref:idRef,levels:["easy","medium"],find:"last three 3 letters numbers abbreviated callsign tail number november prefix omit skyhawk short call sign initial contact first tower hold short",
    why:"On first contact use November or the make or model, then the whole registration. Wait for ATC to shorten it. The FAA example keeps the prefix and last three. You’ll also hear the last three alone. Use the full ID if callsigns sound alike."},
    ({cs,track,call,reply})=>{
      // The paired exercise deliberately uses similar registrations. Here
      // the arrival must leave Tower free to demonstrate shortening the ID.
      const arrivals=[cherokee,bonanza];
      const longer=cs.body.length>3;
      track("final_28r",longer?arrivals.filter(actor=>canAbbreviate(cs,[actor])):arrivals);
      call("First call to Tower. You’re at Mike, ready for departure on Runway 28R. You already gave Ground your plan.",
        atMike,shortAtMike,{
          goal:"At Mike. Ready for departure on Runway 28R.",
          answer:"hold short of Runway 28R, traffic on final",
          coach:"Changing to Tower? Use your full ID again."
        });
      reply("Read back the hold instruction. Listen for how Tower addresses you.",
        "holding short Runway 28R",{holdShort:"28R"},{
          moves:[moving("visitor",landPath,7200)],cue:"Stay at Mike while the arrival lands and exits.",
          answer:"Runway 28R, cleared for takeoff",
          coach:"Tower said November and the whole registration. Keep your full ID for this readback."
        });
      reply("Read back your clearance. Use the callsign you just heard.",
        "Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff]},{
          path:[...takePath,"dep_west"],coach:longer?"You can always use your full callsign.":
            "This registration is already short. Keep your full ID. To hear Tower shorten one, try a longer tail number."
        });
    }),
  tower({id:"turnout-request",title:"Request a right turnout",start:"hs_28r",established:false,
    topic:"Departures",ref:takeoffRef,levels:["easy","medium"],find:"right crosswind departure turnout request on course north departure ready",
    why:"Tell Tower which direction you’d like to go. Listen for the turn and the runway clearance separately. A departure request alone doesn’t authorize either."},
    ({call,reply})=>{
      call("First call to Tower. Report ready at Mike for Runway 28R and request a right turn to the north.",
        atMike+", request right turnout to the north",{...shortAtMike,outbound:{direction:"north",turn:"right",request:true}},{
          goal:"Ready at Mike for Runway 28R. You want a right turnout to the north.",
          answer:"right turn approved, Runway 28R, cleared for takeoff",
          coach:"A turnout is a turn after departure. Give the direction you want Tower to plan for.",
          also:"at Mike, Runway 28R, ready for departure, request right crosswind departure northbound"
        });
      reply("Read back the turn, runway and takeoff clearance.",
        "right turn approved, Runway 28R, cleared for takeoff",
        {...runway,outbound:{turn:"right",ifGiven:"north",readback:true},keywords:[takeoff]},{
          path:[...takePath,"dep_right"]
        });
    }),
  tower({id:"crosswind-request",title:"Leave closed traffic on crosswind",start:"crosswind",established:true,
    topic:"Departures",ref:idRef,levels:["medium"],find:"request crosswind departure north on course leave closed traffic right downwind crosswind exit frequency change",
    why:"Tower expected you to turn downwind. State the leg and the change you want before leaving the circuit. Wait for Tower’s response and listen for any restriction."},
    ({update,reply})=>{
      update("You’re in right closed traffic, already on crosswind. Ask Tower to leave on this leg to the north instead of making another circuit.",
        "right crosswind, request departure to the north",
        {outbound:{leg:"right crosswind",direction:"north",request:true}},{
          goal:"Change from closed traffic to a northbound departure on crosswind.",
          answer:"northbound departure approved",
          coach:"Tell the controller which leg you’re on and which direction you’re requesting."
        });
      reply("Acknowledge the direction of departure.",
        "northbound departure approved",{outbound:{direction:"north",readback:true},forbid:["closed traffic","request","requesting","inbound"]},{
          path:["dep_right"],answer:"frequency change approved"
        });
      reply("Acknowledge the release before changing frequencies.",
        "frequency change approved",{keywords:[item("Acknowledge","frequency change|approved|changing|switching|roger|wilco|good day|thanks")],forbid:["unable","negative","not changing"]},{
          coach:"A frequency change approval releases you to change frequencies. There’s no new assigned frequency to repeat."
        });
    }),
  tower({id:"delayed-turnout",title:"Tower will call your turn",start:"hs_28r",
    topic:"Departures",ref:takeoffRef,levels:["medium"],find:"runway heading i will call your turn delay turn right turn approved after departure fly straight",
    why:"Tower held you on runway heading to control when the turn began. When a controller says they’ll call the turn, wait for that next transmission."},
    ({hear,reply})=>{
      hear("You asked for a right turnout to the north. Listen for what you may do now.",
        "fly runway heading, I’ll call your turn, Runway 28R, cleared for takeoff");
      reply("Read back the takeoff clearance and initial heading instruction.",
        "runway heading, Runway 28R, cleared for takeoff",
        {...runway,straightOut:true,keywords:[routing,takeoff],forbid:["right turn approved","turning","left turn approved"]},{
          path:[...takePath,"dep_ahead"],goal:"You requested a right turnout to the north.",
          answer:"right turn approved, proceed on course"
        });
      reply("Confirm the turn Tower now approved.",
        "right turn on course",{outbound:{turn:"right",ifGiven:"north",readback:true},forbid:["request","requesting","holding","left turn","unable"]},{
          path:["dep_turn"],coach:"The turn is released now. Keep the readback short."
        });
    }),
  tower({id:"left-turnout",title:"Left departure off the parallel",airportId:regional,start:"hs_28l",established:false,
    topic:"Departures",ref:takeoffRef,levels:["medium"],find:"left crosswind south departure left turnout parallel runways ready at mike handoff departure frequency",
    why:"Say the side of the runway and the direction of the turn separately. Read back the new frequency before switching. Give the next controller your full ID."},
    ({call,reply,tune})=>{
      call("Ground has already issued your code. Call Tower ready at Mike on Runway 28L. Request a left turnout to the south.",
        "holding short Runway 28L at Mike, ready for departure, request left turnout to the south",
        {...shortAtMike,holdShort:"28L",outbound:{turn:"left",direction:"south",request:true}},{
          goal:"At Mike for Runway 28L. Ready for a left turnout to the south.",
          answer:"left turn approved, Runway 28L, cleared for takeoff"
        });
      reply("Read back the turnout and the takeoff clearance.",
        "left turn approved, Runway 28L, cleared for takeoff",
        {...runway,runway:"28L",outbound:{turn:"left",readback:true,ifGiven:"south"},keywords:[takeoff]},{
          path:["rwy_28l_lu","rwy_28l_md","upwind_28l","dep_left"],
          answer:"contact Squawk Departure one two five point two"
        });
      reply("Read back the new frequency.","Departure, 125.2",{freq:"125.2",forbid:["tower","ground","approach"]});
      tune("departure");
      call("Check in with Departure. You’re climbing through 1,900 feet.",
        "leaving one thousand niner hundred",{altitude:1900,keywords:[item("Climbing","climbing|leaving|passing|through")],forbid:["descending"]},{
          goal:"Climbing through 1,900 feet MSL.",answer:"radar contact",path:["dep_south"],
          coach:"The new controller needs your full ID and current altitude. No need to repeat your request to Tower."
        });
    }),
  tower({id:"radio-check",title:"Is this mic working?",station:"ground",topic:"Help",ref:"AIM 4-2-3",start:"ramp",established:false,
    find:"radio check can you hear me how do you hear loud and clear mic test ground FBO ramp",levels:["easy"],
    why:"Call the station, identify yourself and ask for the radio check. “Loud and clear” answers the question. Wait for an actual taxi instruction before moving."},
    ({call})=>{
      call("You’re parked on the FBO ramp and want to check your transmission with Ground.",
        "at the FBO, radio check",
        {keywords:[item("Radio check","radio check|check my radio|check our radio|how do you hear|how do you read|can you hear|can you read|mic check")],forbid:["ready for departure","taxiing","rolling"]},{
          goal:"Check the radio from the FBO ramp.",answer:"Squawk Ground, loud and clear",
          coach:"Keep a radio check short. Listen first so you don’t step on a taxi clearance."
        });
    }),
  tower({id:"student-pilot",title:"First solo call to Ground",station:"ground",topic:"Help",ref:"AIM 4-2-4 · AIM 4-3-18",
    start:"ramp",established:false,levels:["easy","medium"],find:"student pilot solo first time tower delta ground request taxi pattern work closed traffic information atis",
    why:"“Student pilot” gives ATC a reason to slow down or offer extra help. It’s useful on a first call, especially somewhere busy. Ground’s route ends at the runway holding point."},
    ({weather,call,reply})=>{
      call("Tell Ground you’re a student pilot at the FBO. You have information "+weather.atisWord+". Request taxi for closed traffic.",
        "student pilot, FBO ramp, with "+weather.atisWord+", request taxi for closed traffic",
        {atis:true,keywords:[item("Student pilot","student pilot|student solo|solo student","Include “student pilot” this time. It lets ATC know you may need more help."),
          item("FBO ramp","ramp|fbo|parking"),item("Taxi request","taxi|taxiing"),item("Closed traffic","closed traffic|pattern work|stay in the pattern|remaining in the pattern")],forbid:notCleared},{
          goal:"Student pilot at the FBO with "+weather.atisWord+". Taxi for pattern work.",
          answer:"Squawk Ground, Runway 28R, taxi via Bravo, Mike",
          coach:"A student pilot ID is encouraged. This drill lets you practice using it."
        });
      reply("Read back the runway and taxi route.",
        "Runway 28R via Bravo, Mike",{...runway,taxiways:["B","M"],taxiCritical:true,forbid:noTakeoff},{
          path:["ramp_edge","twy_b_w","twy_b_f","twy_b_c","twy_b_d","twy_b_m","hs_28r"]
        });
    }),
  tower({id:"taxi-again",title:"Say again the taxi route",station:"ground",topic:"Help",ref:"AIM 4-2-3 · AIM 4-3-18",
    airportId:regional,start:"ramp_edge",levels:["easy","medium"],find:"student pilot say again repeat taxi instructions slower missed taxiways clarify readback unclear",
    why:"Ask specifically for the part you missed. Stay stopped until the route is clear. Reading back the route gives Ground a chance to catch a misunderstanding."},
    ({hear,reply})=>{
      const first=hear("You’ve requested taxi. Listen for the runway and the entire route before moving.",
        "Runway 28R, taxi via Bravo, Mike");
      first.broadcast.breakup="taxiway";
      reply("You heard Mike but missed the first taxiway. Stay stopped and ask for the taxi instructions again with your callsign.",
        "say again taxi instructions",
        {requestRepeat:true,keywords:[repeat],forbid:["taxiing","rolling","cleared","wilco"]},{
          goal:"Ground cut out. Stay stopped and ask for the route again.",
          answer:"Runway 28R, taxi via Bravo, Mike",also:"student pilot, say again",
          coach:"“Say again” works on its own. Naming the missing part helps on a busy frequency."
        });
      reply("Now read back the runway and route in order.",
        "Runway 28R via Bravo, Mike",{...runway,taxiways:["B","M"],taxiCritical:true,forbid:noTakeoff},{
          path:["twy_b_w","twy_b_f","twy_b_c","twy_b_d","twy_b_m","hs_28r"]
        });
    }),
  tower({id:"taxi-back",title:"Taxi back for another departure",airportId:regional,station:"ground",start:"clear_f",established:false,
    topic:"Taxi",ref:surface,levels:["easy","medium"],find:"back taxi taxi back to runway instead of parking foxtrot clear request closed traffic full stop taxi back",
    why:"After a full stop, “taxi back” tells Ground you want another departure. It doesn’t authorize using the runway as a taxiway. Follow the assigned route and stop at the line."},
    ({call,reply})=>requestTaxiBack(call,reply)),
  tower({id:"need-a-minute",title:"Not ready when Tower calls",start:"hs_28r",topic:"Departures",ref:takeoffRef,
    levels:["easy","medium"],find:"unable not ready need another minute wait delay departure ready immediate takeoff advise when ready",
    why:"“Unable” lets Tower plan around you. When you’re ready, say so. A readiness report still leaves you short of the runway until Tower sends a clearance."},
    ({hear,reply,update})=>{
      hear("The checklist isn’t finished. You cannot leave immediately.","can you accept an immediate departure?");
      reply("Tell Tower you aren’t ready and need a minute.",
        "negative, need a minute",
        {declineImmediate:true,keywords:[{...unable,any:[...unable.any,"not ready","need a minute","another minute","standby","stand by"]}],forbid:["affirmative","affirm","we can","i can","cleared for takeoff","rolling","accepting"]},{
          goal:"Your checklist needs another minute.",answer:"hold short of Runway 28R, advise when ready"
        });
      reply("Confirm where you’ll wait.","holding short Runway 28R",{holdShort:"28R"},{
        coach:"“Wilco” alone doesn’t confirm the runway you’ll stay clear of."
      });
      // The checklist finishes as a cockpit event. No fake controller call.
      update("Checklist complete. Tower asked you to advise when ready. Give that update.",
        "ready for departure",{keywords:[ready],forbid:notCleared},{
          goal:"Your checklist is complete. Ready at Mike.",answer:"Runway 28R, cleared for takeoff"
        }).event="Checklist complete";
      reply("Read back the clearance.","Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff]},{path:takePath});
    }),
  tower({id:"takeoff-cancelled",title:"Tower cancels before you roll",start:"rwy_28r_lu",topic:"Tower",ref:"JO 7110.65 3-9-11",
    airportId:regional,levels:["medium"],find:"abort canceled cancelled cancel takeoff clearance stop immediately hold position line up and wait birds emergency",
    why:"The original takeoff clearance is gone. You’re already lined up, so hold position where you are. A new clearance must come before the takeoff roll."},
    ({hear,reply})=>{
      hear("You’re lined up with a takeoff clearance. The brakes are still set.",
        "cancel takeoff clearance, hold position, birds over the runway");
      reply("Confirm the stop. You’re already on the runway.",
        "holding position",
        {keywords:[hold],forbid:["rolling","holding short","hold short","takeoff approved","departing","cleared for takeoff","takeoff roll","not holding","taking off"]},{
          goal:"Stationary on the centerline.",coach:"“Holding short” would put you outside the runway. Say “holding position” here.",
          answer:"birds clear, Runway 28R, cleared for takeoff"
        });
      reply("Read back the new clearance.","Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff]},{path:takePath.slice(1)});
    }),
  tower({id:"expedite-unable",title:"Unable to expedite",start:"hs_28r",topic:"Help",ref:"AIM 4-4-7 · AIM 4-3-18",
    airportId:international,levels:["medium"],find:"unable expedite immediate traffic on final negative decline departure hold short",
    why:"If you can’t safely meet an immediate-departure request, say so promptly. Tower can resequence you. Listen for the new clearance after the traffic lands."},
    ({hear,reply,track})=>{
      track("final_2mi",[bonanza,cherokee]);
      hear("Your passenger needs a moment. You can’t accept a tight gap.",
        "traffic two mile final, can you take an immediate departure?");
      reply("Decline the immediate departure.",
        "unable",{declineImmediate:true,keywords:[{...unable,any:[...unable.any,"not ready","need a minute"]}],forbid:[...notCleared,"affirm","affirmative","we can","i can","accepting"]},{
          goal:"You cannot take the gap.",answer:"hold short of Runway 28R, landing traffic"
        });
      reply("Confirm the hold instruction before the arrival reaches the threshold.",
        "hold short Runway 28R",{holdShort:"28R"},{
          moves:[moving("visitor",["final_28r",...landPath],8200)],cue:"The inbound aircraft lands and exits on Foxtrot.",
          answer:"Runway 28R, cleared for takeoff"
        });
      reply("You’re ready now. Read back the new clearance.",
        "Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff]},{
          goal:"Ready for departure.",path:takePath
        });
    }),
  trainingPass({id:"request-low",title:"Request a low approach",action:"low approach",grant:"cleared low approach",ref:"AIM 4-3-12",
    description:"You plan to fly over the runway without touching down.",
    why:"Ask before turning final. A low approach takes you over the runway without touching down. Listen for any altitude restriction or instructions for the climb-out."}),
  trainingPass({id:"stop-and-go",title:"A stop-and-go instead of a roll",action:"stop and go",grant:"cleared for stop and go",ref:optionRef,touchdown:true,
    description:"There’s enough runway for a complete stop and a new takeoff.",
    why:"A stop-and-go needs more runway time and distance than a touch-and-go. Check performance and request the operation specifically so Tower can plan the spacing."}),
];

function requestTaxiBack(call,reply){
  call("Tower sent you to Ground. Report clear of Runway 28R on Foxtrot and ask to taxi back for another departure.",
    "clear of Runway 28R on Foxtrot, request taxi back",
    {...runway,keywords:[item("Clear","clear|vacated|exited|off runway"),item("On Foxtrot","on foxtrot|at foxtrot|foxtrot"),
      item("Taxi back","taxi back|taxi for departure|taxi to runway|taxi for another|taxi for takeoff")],forbid:["back taxi","backtaxi","parking","to the ramp","to the fbo"]},{
      goal:"Clear on Foxtrot. Return to the departure end for another takeoff.",
      answer:"Squawk Ground, Runway 28R, taxi via Bravo, Mike"
    });
  reply("Read back the runway and the route.",
    "Runway 28R, taxi via Bravo, Mike",{...runway,taxiways:["B","M"],taxiCritical:true,forbid:noTakeoff},{
      path:["twy_b_f","twy_b_c","twy_b_d","twy_b_m","hs_28r"]
    });
}
