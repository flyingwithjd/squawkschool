// Tower can change sequencing, the clearance or the reporting point.
// Distinguish future reports, current position and permission to land.
import {practice,item,moving,runway,land,takeoff} from "./practice-kit.js?v=312a9326a0";
import {cherokee,skyhawk,bonanza,cirrus} from "./traffic.js?v=312a9326a0";

const municipal="KSQM",regional="KSQR",international="KSQI";
const sequence="JO 7110.65 3-8-1 · 3-10-1 · AIM 4-3-2";
const surface="AIM 4-3-18 · JO 7110.65 3-9";
const tower=(cfg,script)=>practice({airportId:municipal,station:"tower",established:true,levels:["medium","hard"],topic:"Tower",ref:sequence,...cfg},script);
const full=item("Full stop","full stop|to land|for landing|landing to a stop");
const straight=item("Runway heading","runway heading|fly straight ahead|straight out");
const around=item("Go around","go around|on the go");
const noDepart=["rolling","cleared","line up","entering","taking the runway","taking off","departing"];
const noLand=["cleared","touch and go","landing now","full stop","for the option"];
const noTakeoff=["holding short","hold short","line up","cleared to land","unable","negative","not ready"];
const landing=["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"];
const lift=["rwy_28r_md","rwy_28r_rot","upwind_28r"];
const towerReady="holding short Runway 28R at Mike, ready for departure";
const handoff={freq:"121.7",freqCritical:true};
const ready={holdShort:"28R",readyAt:"Mike",keywords:[item("Ready","ready|ready for departure")],forbid:["not ready","unable","cleared","line up"]};
const base=item("Right base","right base");
function landingClearance(reply,path=landing){
  reply("Read back the landing clearance with the runway.",
    "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["option","touch and go","go around","unable","request","hold short"]},
    {path,goal:"Full stop."});
}

export const towerSequences=[
  // In this rotated practice layout, the source runway and northeast
  // destination become Runway 21 and north. Stay on Tower after liftoff.
  tower({id:"bravo-sixteen",title:"Departure from Bravo 16",topic:"Departures",start:"hs_b16",
    established:false,runways:{tower:21,intersection:"B16"},ref:"AIM 4-3-10 · 4-1-20 · JO 7110.65 3-9-10",
    find:"tower holding short ready to go ready for departure intersection Bravo sixteen Bravo one six B16 runway 21 cleared for takeoff state direction of departure northeastbound squawk vfr when able after liftoff 1200",
    why:"An intersection departure starts partway down the runway. You’ve checked that the remaining length is sufficient. Listen past “cleared for takeoff” for the question. Your direction of flight is your plan, not an assigned heading."},
    ({call,reply})=>{
      call("Ground brought you to Bravo 16 for an intersection departure. You’ve checked the available runway and are ready. Call Tower.",
        "holding short Runway 28R at Bravo one six, ready for departure",
        {...ready,readyAt:"Bravo",departurePoint:"B16",outbound:{ifGiven:"northeast",readback:true}},{
          goal:"At Bravo 16. Depart to the northeast. A local transponder code is set.",
          answer:"Squawk Tower, Runway 28R at Bravo one six, cleared for takeoff, state direction of departure",
          also:"holding short of Runway 28R at Bravo sixteen, ready to go",
          coach:"Include the intersection. Tower needs to know which part of the runway you’ll use."
        });
      const liftoff=reply("Read back the clearance and answer Tower’s question. Your destination is northeast of the airport.",
        "Runway 28R at Bravo one six, cleared for takeoff, northeastbound",
        {...runway,departurePoint:"B16",keywords:[takeoff],travel:"northeast",
          forbid:[...noTakeoff,"turn approved","runway heading","closed traffic","touch and go","frequency change approved"]},{
          goal:"Depart to the northeast.",
          path:["b16_lu",...lift],
          also:"cleared for takeoff Runway 28R, we’ll be northeastbound",
          coach:"Give the runway, clearance and direction together. If you hear an intersection, include it in your readback.",
          answer:"when able, squawk VFR"
        });
      liftoff.atcReply.preferPrefix=true;
      reply("You’re climbing out on a local code. Acknowledge Tower’s transponder instruction.",
        "squawk VFR",{keywords:[item("VFR code","squawk vfr|squawk v f r|squawk 1200","Confirm VFR or one two zero zero.")],
          forbid:["ident","standby","frequency change","changing frequency","switching","contact departure","radar service terminated"]},{
          goal:"Climbing out. Stay on Tower.",
          also:"squawk one two zero zero",
          coach:"Fly the aircraft first. When able, set 1200 with altitude reporting on. Tower hasn’t told you to change frequency."
        });
    }),
  tower({id:"base-entry",title:"Enter directly on right base",topic:"Arrivals",start:"base_gate",
    find:"tower arrival assigned right base enter report base position call straight in runway landing clearance",
    why:"Tower can assign a base entry. Read back the assignment now and make the position report once you’re actually established on base. Wait for a separate landing clearance."},
    ({hear,reply,update})=>{
      hear("Tower has your inbound call and full-stop request. Listen for your entry and reporting point.",
        "enter right base Runway 28R, report right base");
      reply("You’re still outside. Confirm the entry, runway and future report.",
        "enter right base Runway 28R, will report base",
        {...runway,keywords:[base,item("Future report","report base|report right base|call base|call right base|will report|wilco")],
          forbid:["on right base","turning right base","downwind","straight in","cleared","now on"]},{
          path:["base_28r"],goal:"Inbound for a full stop. Still outside the pattern.",
          coach:"You can say “will report” to separate the instruction from the position report."
        });
      update("You’ve reached right base. Report your position and runway.",
        "right base Runway 28R",{...runway,runwayOptional:true,positionNow:true,keywords:[base],
          forbid:["will report","enter right base","downwind","final","cleared"]},{
          goal:"Now established on right base. Full stop.",answer:"Runway 28R, cleared to land"
        });
      landingClearance(reply,["final_28r",...landing]);
    }),
  tower({id:"number-three",title:"Number three in the sequence",airportId:regional,topic:"Traffic",levels:["hard"],start:"dw_mid",
    find:"sequence number three traffic follow right base final in sight number 3 cleared to land third",
    why:"Tower counts all arrivals ahead of you. Find the aircraft you’re assigned to follow. Keep it in sight and tell Tower promptly if you lose it or spacing becomes unsafe."},
    ({track,hear,reply})=>{
      const lead=track("base_28r",[cherokee,skyhawk]);
      track("short_fin",[bonanza,cirrus],"first");
      hear("Two aircraft are ahead. Tower points out the one you must follow.",
        "traffic on right base, report in sight");
      reply("You have positively identified the aircraft on base. Report visual contact.",
        "traffic in sight",{trafficReport:"sighted",trafficType:lead.short,forbid:["on final","number one","cleared"]},{
          goal:"Aircraft on right base in sight. Adequate spacing.",
          answer:"number three, follow that traffic, Runway 28R, cleared to land",
          moves:[moving("first",landing.slice(1),4700),moving("visitor",["final_28r"],4500)],
          cue:"Keep the airplane turning final in sight."
        });
      reply("Read back your sequence number, the aircraft to follow and the clearance.",
        "number three, following traffic, Runway 28R, cleared to land",
        {...runway,trafficType:lead.short,sequenceNumber:3,keywords:[item("Follow the traffic","follow|following|behind"),land],
          forbid:["negative","unable","lost","ahead of","not following","number two","number one","option","touch and go"]},{
          path:["dw_ext","base_28r","final_28r",...landing],
          moves:[moving("first",["twy_b_f","twy_b_w","ramp_edge","ramp"],5500),moving("visitor",[...landing,"twy_b_f","twy_b_w"],8900)],
          cue:"Maintain spacing through the base turn. Watch the lead airplane exit.",goal:"The aircraft you’re following is in sight. Full stop."
        });
    }),
  tower({id:"unable-short",title:"Too high for a short approach",start:"dw_mid",airportId:regional,
    find:"decline unable short approach request normal pattern extend downwind tower calls base full stop high",
    why:"Tell Tower right away if you cannot accept a short approach. The revised instruction controls the turn. Keep going downwind until Tower gives you the base turn."},
    ({hear,reply})=>{
      hear("You’re high on downwind. A normal approach is safe. A short approach isn’t.",
        "can you make short approach");
      reply("Decline the short approach and ask for a normal pattern.",
        "unable short approach, request normal approach",
        {keywords:[item("Decline the short approach","unable|negative|cannot|can t")],
          forbid:["affirmative","we can","able to make","turning","cleared","request short approach"]},{
          goal:"Too high for a safe short approach. Need a normal pattern.",
          answer:"roger, extend downwind, I will call your base"
        });
      reply("Confirm the extension and leave the base turn with Tower.",
        "extending downwind, you will call my base",
        {towerCallsBase:true,keywords:[item("Extend downwind","extend downwind|extend right downwind|extend"),item("Tower calls base","base")],
          forbid:["cleared","turning","short approach","i will call","we will call"]},{
          path:["extend_28r"],answer:"turn right base now, Runway 28R, cleared to land",
          goal:"Full stop. Maintain spacing."
        });
      reply("Read back the turn and the landing clearance.",
        "turning right base now, Runway 28R, cleared to land",
        {...runway,keywords:[base,land],forbid:["extend","touch and go","short approach","unable"]},{
          path:["wide_base","final_2mi","final_28r",...landing],goal:"Stable approach now. Full stop."
        });
    }),
  tower({id:"continue-one",title:"Continue and report a mile out",start:"final_2mi",airportId:international,
    find:"continue approach report one mile final landing clearance pending tower follow up position",
    why:"A reporting instruction can come with “continue.” The controller still owes you a landing clearance. If one doesn’t come in time, ask or go around as appropriate."},
    ({hear,reply,update})=>{
      hear("You’re two miles out. Listen for a reporting point.","Runway 28R, continue, report one mile final");
      reply("Acknowledge the approach instruction and the distance you’ll report.",
        "continuing Runway 28R, will report one mile final",
        {...runway,runwayOptional:true,reportFinal:1,keywords:[item("Acknowledge","continue|continuing|report|call|wilco")],
          forbid:[...noLand,"go around","on short final","now on","already on","not reporting"]},{
          path:["final_28r"],goal:"Two miles out. Full stop."
        });
      update("You’re a mile out. Make the requested report.",
        "one mile final Runway 28R",{...runway,runwayOptional:true,reportFinal:1,forbid:["will report","will call","report one","report a","almost","approaching","not yet","cleared","two mile","go around"]},{
          goal:"One mile out on final. Full stop.",answer:"Runway 28R, cleared to land"
        });
      landingClearance(reply);
    }),
  tower({id:"pilot-around",title:"Your decision to go around",start:"short_fin",airportId:regional,topic:"Pattern",
    find:"pilot initiated go around unstable long landing discontinue approach climb right closed traffic intentions",
    why:"A landing clearance does not oblige you to land. Fly the go-around first. When able, tell Tower and listen for any heading or pattern restriction."},
    ({update,reply})=>{
      update("You were cleared to land, but the approach became unstable. You’ve initiated a go-around. Advise Tower when able.",
        "going around Runway 28R",{...runway,runwayOptional:true,keywords:[around],forbid:[...noLand,"request","asking"]},{
          path:["go_around"],goal:"Unstable approach. Go-around underway.",
          answer:"fly runway heading, I will call your turn",coach:"Announce the decision. You don’t need permission to start a go-around."
        });
      reply("Confirm the heading and wait for Tower to release the turn.",
        "runway heading, you’ll call my turn",{keywords:[straight],forbid:["turning","cleared","on course","crosswind"]},{
          path:["upwind_28r","extended_upwind"],goal:"You’d like another circuit.",answer:"make right closed traffic"
        });
      reply("Acknowledge the new pattern instruction.",
        "right closed traffic",{keywords:[item("Right traffic","right closed traffic|right traffic|right crosswind")],
          forbid:["left turn","left traffic","left closed traffic","departing","cleared"]},{
          path:["late_cross","late_downwind","dw_mid"],goal:"Another circuit."
        });
    }),
  tower({id:"exit-unable",title:"Unable to make the assigned exit",start:"rwy_28r_md",airportId:regional,topic:"Taxi",
    ref:"AIM 4-3-21 · AIM 4-2-3",find:"landing rollout too fast unable turn exit charlie request foxtrot next taxiway contact ground parking",
    why:"Tell Tower promptly when you cannot make a turn safely. Keep control, use the revised exit, and remain on Tower until instructed to switch."},
    ({hear,reply})=>{
      hear("You’ve landed and still have too much speed to turn at Charlie.","turn right at Charlie");
      reply("You can’t make Charlie. Tell Tower and request Foxtrot instead.",
        "unable Charlie, request Foxtrot",
        {keywords:[item("Unable","unable|cannot|can t|negative|missed"),item("Request Foxtrot","request foxtrot|requesting foxtrot|take foxtrot|need foxtrot|next at foxtrot")],
          forbid:["turning right at charlie","exiting charlie","left","clear of","ground"]},{
          goal:"Too fast for Charlie. Foxtrot is available farther ahead.",answer:"turn right at Foxtrot, contact Ground point seven"
        });
      reply("Confirm the new exit, turn direction and Ground frequency.",
        "right at Foxtrot, Ground point seven",
        {...handoff,taxiways:["F"],taxiCritical:true,keywords:[item("Right turn","right")],forbid:["left","monitor","unable"]},{
          goal:"Exit safely for the FBO.",path:["rwy_28r_ex","clear_f"]
        });
    }),
  tower({id:"lineup-check",title:"Silence after line up and wait",start:"hs_28r",airportId:international,topic:"Departures",
    ref:"AIM 4-3-18 · JO 7110.65 3-9-4",levels:["hard"],
    find:"LUAW line up wait silence delay verify takeoff clearance runway occupied holding in position",
    why:"Line up and wait lets you enter and line up. Remain in position until you receive a takeoff clearance. If the wait is unexpected or you are uncertain, query Tower promptly."},
    ({hear,reply,update})=>{
      hear("You’re ready at Mike. Listen carefully for the type of clearance.","Runway 28R, line up and wait");
      reply("Read back the runway and what you may do.",
        "Runway 28R, line up and wait",{...runway,keywords:[item("Line up and wait","line up and wait")],
          forbid:["cleared","takeoff","rolling","hold short","cross"]},{
          goal:"Ready for departure at Mike.",path:["rwy_28r_lu"]
        });
      update("You’ve been waiting in position longer than expected. You haven’t heard a takeoff clearance. Check with Tower.",
        "holding in position Runway 28R, verify takeoff clearance",
        {...runway,runwayOptional:true,queryTakeoff:true,
          forbid:["rolling","departing now","taking off","holding short","line up and wait"]},{
          goal:"On the runway. Unexpected delay, no takeoff clearance heard.",
          answer:"Runway 28R, cleared for takeoff",coach:"Make it clear that you’re waiting. A question is different from reading back a clearance."
        });
      reply("Now read back the takeoff clearance.","Runway 28R, cleared for takeoff",
        {...runway,keywords:[takeoff],forbid:[...noTakeoff,"verify","confirm"]},{path:lift,goal:"Ready to go."});
    }),
  tower({id:"delayed-ready",title:"Hold for a runway inspection",start:"hs_28r",topic:"Departures",ref:surface,
    levels:["easy","medium"],find:"ready departure hold short vehicle runway inspection delay until cleared takeoff",
    why:"Report ready from the hold line. Read back a hold with the runway number even when you can see the cause of the delay. A vehicle leaving does not release you."},
    ({call,reply})=>{
      call("Call Tower at Mike for departure. Your run-up is complete.",
        towerReady,ready,{goal:"Holding short at Mike. Ready for departure.",answer:"Squawk Tower, hold short of Runway 28R, vehicle on the runway"});
      reply("Confirm the restriction while airport staff inspect the runway.",
        "holding short Runway 28R",{holdShort:"28R",forbid:noDepart},{
          goal:"Ready to depart. Vehicle on the runway.",answer:"Runway 28R, cleared for takeoff"
        });
      reply("The inspection is finished. Read back Tower’s new clearance.",
        "Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff],forbid:noTakeoff},{
          path:["rwy_28r_lu",...lift],goal:"Runway clear. Ready to depart."});
    }),
  tower({id:"wildlife-tower",title:"Report a flock to Tower",start:"hs_28r",topic:"Traffic",airportId:regional,
    ref:"AIM 7-5-4 · AIM 4-3-18",find:"bird activity flock birds runway wildlife hazard report holding short delay departure",
    why:"Pass the location of wildlife to Tower and stay clear. Request dispersal before takeoff. Report ready only after you’ve checked that you can depart safely."},
    ({update,reply})=>{
      update("You’re stopped at Mike. You spot a flock on the departure runway. Report the hazard and your position to Tower.",
        "holding short Runway 28R at Mike, birds on the runway",
        {holdShort:"28R",readyAt:"Mike",keywords:[item("Wildlife","birds|flock|geese|bird activity|gulls")],
          forbid:[...noDepart,"no birds","clear of birds","on final"]},{
          goal:"Stopped short at Mike. Birds on the runway.",answer:"roger, hold short of Runway 28R"
        });
      reply("Acknowledge Tower’s hold.",
        "hold short Runway 28R",{holdShort:"28R",forbid:noDepart},{
          goal:"Remain at Mike.",answer:"birds are clear, say intentions"
        });
      reply("Airport staff have dispersed the birds. You checked the runway and are ready. Tell Tower.",
        "ready for departure",{keywords:[item("Ready","ready|ready for departure")],forbid:[...noDepart,"not ready","unable"]},{
          goal:"Hazard cleared. Ready to depart.",answer:"Runway 28R, cleared for takeoff"
        });
      reply("Read back the clearance.","Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff],forbid:noTakeoff},{
        path:["rwy_28r_lu",...lift],goal:"Ready for takeoff."});
    }),
  tower({id:"option-delay",title:"You need time on the runway",topic:"Pattern",airportId:regional,start:"dw_mid",
    ref:"JO 7110.65 3-8-1 · AIM 4-3-23",
    find:"cleared option stop and go delay additional time advise tower full stop change plan",
    why:"If you expect a delay during a stop-and-go or full stop after an option clearance, tell Tower promptly. Be ready for a different clearance when another aircraft is following."},
    ({hear,reply,update})=>{
      hear("You requested the option on downwind. Listen for the clearance.","Runway 28R, cleared for the option");
      reply("Read back the runway and the option clearance.",
        "Runway 28R, cleared for the option",{...runway,keywords:[item("Cleared for the option","cleared for the option")],
          forbid:["cleared to land","request","unable","touch and go"]},{
          goal:"Training circuit. Option requested.",path:["dw_ext"]
        });
      update("Your instructor wants a stop-and-go with extra time on the runway. Tell Tower now.",
        "request stop and go, need additional time on the runway",
        {keywords:[item("Stop-and-go","stop and go|stop n go"),item("Extra time","delay|additional time|extra time|more time|a minute|a few seconds")],
          forbid:["touch and go","full stop","no delay","without delay","cleared"]},{
          goal:"Stop-and-go with a delay on the runway. Full stop if unavailable.",
          answer:"unable stop and go, Runway 28R, cleared to land"
        });
      reply("You can accept a full stop. Read back the revised clearance.",
        "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["option","stop and go","touch and go","unable","negative"]},{
          path:["base_28r","final_28r",...landing],goal:"A full stop works.",change:"Full stop"
        });
    }),
  tower({id:"tower-departure-vector",title:"Heading on departure and a handoff",start:"hs_28r",airportId:regional,topic:"Departures",levels:["hard"],
    ref:"JO 7110.65 3-9-10 · AIM 4-2-3",
    find:"takeoff turn right heading vector contact departure handoff climbing through altitude check in",
    why:"Copy the direction of the turn and the three heading digits with the takeoff clearance. Wait for the frequency change and use your full ID when checking in with Departure."},
    ({hear,reply,tune,call})=>{
      hear("You’re ready at Mike. ATC has assigned 3,000 feet. Listen for a turn after departure.",
        "on departure turn right heading three six zero, Runway 28R, cleared for takeoff");
      reply("Read back the departure turn, heading, runway and takeoff clearance.",
        "right heading three six zero, Runway 28R, cleared for takeoff",
        {...runway,heading:"360",keywords:[takeoff,item("Right turn","right heading|turn right|right to|right three six zero|right 360")],
          forbid:[...noTakeoff,"left heading","turn left","runway heading","left turn"]},{
          path:["rwy_28r_lu",...lift,"dep_ahead","vector_north"],goal:"Ready for departure. Assigned altitude 3,000 feet.",
          answer:"contact Departure 125.2"
        });
      reply("Read back the new frequency before switching.","Departure 125.2",{freq:"125.2",freqCritical:true,forbid:["monitor","unable"]},{
        goal:"Climbing to 3,000 feet."});
      tune("departure");
      call("Contact Departure with your full ID. You’re passing 1,900 feet for 3,000.",
        "passing one thousand niner hundred, climbing to three thousand",
        {climbReport:{leaving:1900,target:3000},forbid:["descending","level","maintaining"]},{
          path:["vector_climb"],goal:"Passing 1,900 feet for 3,000.",answer:"Squawk Departure, radar contact"
        });
    }),
];
