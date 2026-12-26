import {practice,item,moving,position} from "./practice-kit.js?v=ca0d48736e";
import {skyhawk,cherokee,bonanza,cirrus,spacingArrival} from "./traffic.js?v=ca0d48736e";

// Positions, sides and directions use the master field frame. The same
// reflection/rotation applies to the map, synthesized speech and grading.
const ctaf="AIM 4-1-9 · AC 90-66C §10";
const pattern="AIM 4-3-3 · AC 90-66C §11.7–11.8";
const county="KSQA",twin="KSQT";
const climb=["rwy_30_lu","rwy_30_mid","rwy_30_rot","upwind_30"];
const landing=["rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"];
const parking=["twy_a_mid","twy_a_w","ramp"];
const full=item("Full stop","full stop|full stop landing|to a stop");
const go=item("Go around","go around|on the go","Tell the other pilots that you’re going around.");
const final=item("Final","final|short final");
const clear=item("Clear of the runway","clear|cleared off|off the runway|off runway|vacated|off of runway");
const take=item("Taking the runway","taking|taking off|departing|rolling|entering|on the roll|on runway","Say which runway you are taking for departure.");
const holding=item("Holding short","hold short|holding short|will hold short|remaining short");
const touch=item("Touch-and-go","touch and go|touch n go");
const circuit={...item("Staying in the pattern","remaining in the pattern|staying in the pattern|right traffic|right closed traffic|closed traffic|another lap|pattern work"),stayingInPattern:true};
const noEntry=["rolling","entering","taking the runway","taking runway","taking off","cleared for takeoff","line up and wait"];
const noLand=["to land","for landing","full stop","touch and go","stop and go","cleared for the option"];
const clearOf=(exit)=>({
  exitTaxiway:exit,keywords:[clear],forbid:["still on","not clear","not yet clear","cleared to land","crossing","entering"]
});

function patternExit({airportId,id,title,leg,direction,node,to,why}){
  return practice({id,title,airportId,start:node,topic:"Departures",ref:pattern,levels:["easy"],
    find:leg+" departure leaving the pattern "+direction+"bound exit intentions "+direction,why},
    ({call})=>{
      call("You’re already on right "+leg+" for Runway 30. The plan just changed. You’ve checked for traffic and will leave to the "+direction+". Update the other pilots.",
        "right "+leg+" Runway 30, departing the pattern "+direction,
        {runwayOptional:true,outbound:{leg:"right "+leg,direction}},{
          path:[to],goal:"Leave the pattern to the "+direction+". The way is clear.",
          coach:"Give the leg you’re on, then where you’re going. The other pilots may still expect you to turn.",
          also:"right "+leg+" departure, "+direction+"bound"
        });
    });
}

function exit45(airportId,id,title) {
  return practice({id,title,airportId,topic:"Departures",start:"hs_30",ref:pattern,levels:["easy","medium"],
    find:"45 45-degree right forty five exit north northbound traffic side pattern altitude",
    why:"For a planned 45° exit, continue beyond the departure end and reach pattern altitude before turning toward the pattern side. Look for traffic joining the pattern."},
    ({call})=>{
      call("The runway and approach are clear. Take Runway 30 for a northbound departure with a 45° exit on the traffic side.",
        "departing Runway 30, right forty-five departure to the north",
        {outbound:{direction:"north",route:"diagonal",turn:"right"},keywords:[take],forbid:["holding short","hold short"]},{
          goal:"Runway 30 is clear. Northbound via a 45° exit on the pattern side.",
          path:[...climb,"dep_axis","dep_diagonal"],
          coach:"“Right forty-five” describes the exit. “Northbound” gives your direction beyond the field.",
          also:"taking Runway 30, right forty-five, northbound"
        });
    });
}

export const fieldPractice=[
  practice({id:"ask-final",title:"How far out on final?",airportId:twin,topic:"Traffic",start:"early_dw_30",
    levels:["medium"],ref:ctaf,
    find:"CTAF aircraft on final ask position distance how far out straight in traffic clarify intentions extend downwind spacing",
    why:"The word “final” could mean a few seconds or several miles. A short question to the pilot you heard is useful here. Use the reply along with what you see outside to decide on spacing."},
    ({traffic,call})=>{
      const inbound=traffic("final_4mi",[bonanza,cirrus]);
      inbound("You’re on right downwind. Listen for the arrival’s distance.","straight in final Runway 30, full stop");
      call("You’re unsure where that arrival is. Give your leg and ask the pilot on final how far out they are.",
        "right downwind Runway 30, aircraft on final, how far out are you",
        {runwayOptional:true,askFinal:true,trafficType:inbound.type,keywords:[item("Right downwind","right downwind")],
          forbid:["turning base","turning final","number one","departing"]},{
          goal:"Find the inbound pilot before turning base. Full stop.",
          path:["dw_30"],moves:[moving("visitor",["final_3mi"],2700)],
          cue:"Keep flying downwind while you look for the arrival.",
          coach:"Direct your question to a specific aircraft. Keep listening for a reply."
        });
      inbound("Listen for the position update.","three mile final Runway 30");
      call("You’ve spotted the faster aircraft and decide to follow. Tell traffic you’ll keep going downwind.",
        "extending right downwind Runway 30 to follow traffic on final",
        {runwayOptional:true,trafficType:inbound.type,keywords:[item("Extend downwind","extend downwind|extend right downwind|long downwind"),item("Follow","follow|following|behind|number two|number 2|for traffic|for the traffic")],
          forbid:["turning base","number one","ahead of","negative contact","not following"]},{
          goal:"Arrival in sight. Extend to follow.",path:["extend_30"],
          moves:[spacingArrival("visitor","rwy_30_mid","rwy_30_ex","clear_mid")],
          cue:"Watch where the arrival is when you pass your normal base turn."
        });
    }),
  practice({id:"answer-final",title:"A waiting pilot asks your distance",airportId:twin,topic:"Traffic",
    start:"final_30_2mi",levels:["easy"],ref:ctaf,
    find:"CTAF how far out are you on final report position distance two miles full stop waiting holding short",
    why:"A pilot at the hold line needs a useful picture of your approach. Give your distance, runway and plan. Let the other pilot make their own departure decision."},
    ({traffic,call})=>{
      const waiting=traffic("hs_30",[cherokee,skyhawk]);
      waiting("You’re two miles out for a full stop. Listen to the pilot at Alpha 4.",
        "holding short Runway 30, traffic on final, how far out are you");
      call("Answer the pilot at the hold line. You’re on a two-mile final to a full stop.",
        "two mile final Runway 30, full stop",
        {reportFinal:2,keywords:[full],forbid:["short final","holding short","touch and go","cleared for takeoff","go ahead","you can go"]},{
          path:["final_30","short_fin",...landing],goal:"Two miles out on final. Full stop.",
          coach:"Keep flying the approach. Report your own position and plan without directing the other pilot."
        });
    }),
  patternExit({airportId:county,id:"crosswind-departure",title:"Crosswind departure to the southeast",leg:"crosswind",
    direction:"northeast",node:"cross_30",to:"dep_cross",
    why:"You were already on crosswind. Your call tells traffic you won’t turn downwind. For a planned departure from takeoff, normally continue straight out or make a 45° exit on the pattern side beyond the end at pattern altitude."}),
  patternExit({airportId:twin,id:"right-crosswind-departure",title:"Leaving on right crosswind",leg:"crosswind",
    direction:"northeast",node:"cross_30",to:"dep_cross",
    why:"The crosswind leg is where you are. Northeast is where you’re going. A pilot entering downwind needs to know you’ll continue through. Check the entry path before proceeding."}),
  patternExit({airportId:twin,id:"downwind-departure",title:"Leaving from downwind",leg:"downwind",
    direction:"southeast",node:"dw_30",to:"dep_downwind",
    why:"The pilot behind you expects a base turn. A downwind departure call tells them you’ll continue away from the field. Look for inbound traffic near the approach end."}),
  exit45(county,"forty-five-out","The 45° exit in left traffic"),
  exit45(twin,"right-forty-five","The 45° exit in right traffic"),
  practice({id:"short-approach",title:"A short approach from downwind",airportId:county,start:"dw_30",topic:"Pattern",
    ref:ctaf,levels:["medium"],find:"midfield right downwind short approach close base simulated engine out practice power off 180 full stop",
    why:"Pilots may expect you to fly farther downwind. Announce the short approach so they’ll look for you on final sooner. If you describe a practice engine failure, make the word “simulated” unmistakable."},
    ({call})=>{
      call("You’re midfield on right downwind. Your instructor has checked the pattern and plans a short approach to a full stop. Tell traffic you’ll turn in early.",
        "midfield right downwind Runway 30, short approach, full stop",
        {keywords:[item("Right downwind","right downwind"),item("Short approach","short approach|short base|tight base"),full],
          practiceApproach:true,forbid:["departing","extending","touch and go","cleared to land","request","stop and go"]},{
          path:["close_abeam","close_base","short_fin"],goal:"Short approach, full stop. Pattern clear.",
          coach:"Start with the leg you’re on so others can find you. A short approach means you’ll turn base sooner than usual."
        });
      call("The runway is clear and you have time for a brief final call.",
        "short final Runway 30, full stop",
        {keywords:[final,full],forbid:["downwind","base","cleared to land","touch and go","go around"]},{
          path:landing,goal:"Short final, full stop."
        });
      call("Your tail is past the line. Report clear on Alpha 2.",
        "clear of Runway 30 on Alfa Two",clearOf("A2"),{path:parking,goal:"Clear on Alpha 2."});
    }),
  practice({id:"back-taxi",title:"Back-taxi to the last exit",airportId:county,start:"back_30",topic:"Taxi",
    ref:"AIM 4-1-9 · Pilot/Controller Glossary, Back-taxi",levels:["medium"],
    find:"back taxi backtaxi back taxiing reverse direction still on runway exit alpha two A2 runway occupied vacating",
    why:"A back-taxi puts you on the runway facing the arriving traffic. Say which runway you’re on and where you’ll exit. Save “clear” until the entire aircraft has passed the hold line."},
    ({call})=>{
      call("You rolled past the last exit and turned around on Runway 30. The way is clear. Announce that you’ll back-taxi to Alpha 2.",
        "back taxiing Runway 30 to Alfa Two",
        {targetExit:"A2",keywords:[item("Back-taxi on the runway","back taxi|back taxiing|backtaxi|backtaxiing|taxiing back on|taxi back on")],
          forbid:["clear of","off the runway","vacated","departing","holding short","exited","on final"]},{
          path:["rwy_30_ex","clear_mid"],goal:"Still on Runway 30. Back-taxi to Alpha 2.",
          coach:"Back-taxi tells other pilots you’ll be moving against the traffic flow on the runway."
        });
      call("You’ve now crossed the line completely on Alpha 2. Update the pilots in the pattern.",
        "clear of Runway 30 on Alfa Two",clearOf("A2"),{path:parking,goal:"Clear on Alpha 2."});
    }),
  practice({id:"straight-out",title:"Straight out after a landing",airportId:county,start:"hs_30",topic:"Departures",
    ref:pattern,levels:["easy","medium"],find:"take off straight ahead straight out runway heading northwest leaving pattern climb",
    why:"A straight-out call helps traffic picture your track beyond the runway. Wait until the landing aircraft and the entire approach are clear before entering."},
    ({traffic,call})=>{
      const report=traffic("short_fin",[skyhawk,cherokee]);
      report("Look down final before you enter.","short final Runway 30, full stop");
      call("Tell the arriving pilot you’ll wait short of Runway 30.",
        "holding short Runway 30 for landing traffic",{keywords:[holding],forbid:noEntry},{
          goal:"Wait for the arriving aircraft.",moves:[moving("visitor",landing,6600)],cue:"Wait for the aircraft to land and clear."
        });
      report("The landing aircraft is past the hold line.","clear of Runway 30 on Alfa Two");
      call("Final and the runway are clear. You’re leaving straight out on Runway 30. Announce your departure.",
        "departing Runway 30, straight out",{keywords:[take],outbound:{route:"straight"},forbid:["holding short","hold short"]},{
          path:[...climb,"dep_axis","dep_straight"],goal:"Runway 30, straight out. No further traffic.",
          coach:"You can say “departing” or “taking the runway.” There’s no takeoff clearance on this frequency.",
          also:"taking Runway 30 for a straight-out departure"
        });
    }),
  practice({id:"practice-area",title:"Outbound to the practice area",airportId:county,start:"practice_area",topic:"Departures",
    ref:ctaf,levels:["easy"],find:"leaving area position northeast practice area climbing altitude outbound departing",
    why:"Traffic flying toward the airport needs your distance, side of the field, altitude and direction of travel. “Six miles northeast” alone could describe two aircraft flying toward each other."},
    ({call})=>{
      call("You’re six miles northeast at 2,500 feet, heading farther out to the practice area. Give inbound traffic a position update.",
        "six miles northeast, two thousand five hundred, outbound to the practice area",
        {runway:null,altitude:2500,keywords:[position(6,"northeast"),item("Outbound","outbound|departing|leaving|northeastbound|heading out|out to the practice area")],
          forbid:["inbound","returning","for landing","joining"]},{
          path:["practice_out"],goal:"2,500 feet MSL. Outbound to the practice area.",
          coach:"“Outbound” makes it clear the distance is increasing."
        });
    }),
  practice({id:"taxi-runup",title:"A stop at the run-up area",airportId:twin,start:"ramp",topic:"Taxi",
    ref:ctaf,levels:["easy"],find:"FBO taxiway alpha ramp run up runup hold short pre departure",
    why:"A pilot coming off the runway wants to know where to watch for you. Give your starting point, route and where you’ll stop. Check the taxiway visually, even if no one replies."},
    ({call})=>{
      call("You’re at the FBO. Announce your taxi on Alpha to the Runway 30 run-up area.",
        "FBO ramp, taxiing via Alpha to the Runway 30 run-up area",
        {taxiways:["A"],taxiCritical:true,announceTaxi:true,keywords:[item("Taxi","taxi|taxiing"),item("Run-up area","run up|runup")],forbid:noEntry},{
          goal:"From the FBO to the Runway 30 run-up area via Alpha.",
          path:["twy_a_w","twy_a_mid","twy_a_a3","runup"],coach:"Name the intermediate stop so others know you won’t go straight to the hold line."
        });
    }),
  practice({id:"midfield-transit",title:"Just passing overhead",airportId:county,start:"inbound_sw",topic:"Arrivals",ref:ctaf,
    levels:["medium"],find:"transition overflight overfly midfield overhead transit position above pattern not landing",
    why:"On the way in, say where you intend to cross. Once overhead, use the present tense. An altitude lets pilots in the circuit judge vertical separation."},
    ({call})=>{
      call("You’re eight miles southwest at 4,500 feet. You’ll pass over midfield at that altitude and keep going. Advise traffic.",
        "eight miles southwest, four thousand five hundred, inbound to overfly midfield",
        {runway:null,altitude:4500,keywords:[position(8,"southwest"),item("Plan to overfly","to overfly|will overfly|to cross midfield|will cross midfield|for an overflight|overflight|to pass over")],forbid:[...noLand,"joining","downwind","base"]},{
          path:["transit_over"],goal:"4,500 feet MSL. Overfly midfield and continue across.",
          coach:"Tell traffic where you’ll be in a few minutes. Save “over midfield” for when you get there."
        });
      call("You’ve reached midfield. Update your position, altitude and direction as you continue northeast.",
        "over midfield, four thousand five hundred, northeastbound",
        {runway:null,altitude:4500,keywords:[item("Overhead","over midfield|overhead|crossing midfield|over the field|overflying midfield|midfield")],
          travel:"northeast",forbid:[...noLand,"joining","downwind","inbound","will cross","to overfly","approaching midfield","to cross midfield","will overfly"]},{
          goal:"4,500 feet MSL. Continuing northeast.",path:["transit_out"]
        });
    }),
  practice({id:"taking-the-45",title:"From the 45 to midfield",airportId:county,start:"entry_45",topic:"Pattern",ref:"AC 90-66C §10–11",
    levels:["easy","medium"],find:"entering joining flying on the forty five forty-five 45 entry left downwind full stop position",
    why:"“On the 45” tells another pilot you’re still converging with downwind traffic. When you reach midfield, update the leg. Make space for aircraft already established."},
    ({call})=>{
      call("You’re on the 45 to join right downwind for Runway 30. Tell traffic where to look and that you plan a full stop.",
        "on the forty-five for right downwind Runway 30, full stop",
        {keywords:[item("45° entry","forty five|four five|45","Give your entry angle so pilots know you’re still joining."),item("Right downwind","right downwind"),full],forbid:["departing","crosswind","turning base"]},{
          path:["dw_30"],goal:"45° entry for right downwind, Runway 30. Full stop.",
          also:"entering right downwind on the forty-five, Runway 30, full stop"
        });
      call("You’ve joined the pattern. Report midfield right downwind for a full stop.",
        "midfield right downwind Runway 30, full stop",
        {keywords:[item("Midfield","midfield|mid field|abeam midfield"),item("Right downwind","right downwind"),full],forbid:["joining","on the 45","on the forty five"]},{
          goal:"Full stop, Runway 30.",path:["dw_30_ext","base_30"]
        });
    }),
  practice({id:"short-final-update",title:"Short final with traffic holding",airportId:twin,start:"short_fin",topic:"Arrivals",
    ref:ctaf,levels:["easy","medium"],find:"short final holding short landing full stop update clear runway exit alpha two a2",
    why:"A nearby pilot deciding whether to enter needs a useful distance or “short final.” Wait until your entire aircraft is past the holding position marking before announcing clear."},
    ({traffic,call})=>{
      traffic("hs_30",[cherokee,skyhawk])("A pilot has reached the hold line.","holding short Runway 30, looking for traffic on final");
      call("Let the waiting pilot know you’re less than half a mile out on final for a full stop.",
        "short final Runway 30, full stop",
        {keywords:[item("Short final","short final|short final approach|half mile final|inside a mile|half mile out|over the numbers","Give the other pilot a sense of how close you are."),full],forbid:["holding short","cleared to land"]},{
          path:landing,goal:"Short final. Full stop, Runway 30.",coach:"Keep it brief. Keep flying the airplane."
        });
      call("Your tail has cleared the line on Alpha 2. Give the waiting pilot the update.",
        "clear of Runway 30 on Alfa Two",clearOf("A2"),{path:parking,goal:"Your entire airplane is clear on Alpha 2."});
    }),
  practice({id:"change-full-stop",title:"Change of plans on base",airportId:county,start:"base_30",topic:"Pattern",
    ref:ctaf,levels:["medium"],find:"base turn change intentions full stop touch and go last lap runway exit alpha three a3",
    why:"An aircraft waiting to depart has been planning around your touch-and-go. A full stop changes how long you’ll occupy the runway. Update the plan while you still have time."},
    ({traffic,call})=>{
      traffic("hs_30",[skyhawk,cherokee])("Another pilot is waiting for your touch-and-go.","holding short Runway 30 for the traffic on base");
      call("Your instructor wants to make this one a full stop. Update traffic from right base, Runway 30.",
        "right base Runway 30, now full stop",
        {keywords:[item("Right base","right base"),full],forbid:["turning downwind","cleared to land"]},{
          path:["final_30"],goal:"New plan from base. Full stop, Runway 30.",coach:"A simple “now full stop” updates the pilot waiting to depart."
        });
      call("Report final for the full stop.",
        "final Runway 30, full stop",{keywords:[final,full],forbid:["cleared to land"]},{
          path:["short_fin","rwy_30_td","rwy_30_a3","clear_a3"],goal:"Full stop, Runway 30."
        });
      call("You’ve cleared the hold line on Alpha 3. Report clear.",
        "clear of Runway 30 on Alfa Three",clearOf("A3"),{path:["twy_a_a3",...parking],goal:"Your tail is clear on Alpha 3."});
    }),
  practice({id:"low-pass",title:"A planned low approach",airportId:twin,start:"final_30",topic:"Pattern",
    ref:"AIM 4-3-12 · AIM 4-1-9",levels:["medium"],find:"low approach low pass planned go around remain in pattern no landing missed",
    why:"“Low approach” tells pilots you plan to pass over the runway without touching down. Say what comes next. At a towered field you’d need ATC approval."},
    ({call})=>{
      call("You’re on final for a planned low approach over Runway 30. You’ll stay in right traffic. Tell the other pilots.",
        "final Runway 30, low approach, remaining in the pattern",
        {keywords:[final,item("Low approach","low approach|low pass"),item("Staying in the pattern","remaining in the pattern|closed traffic|right traffic|staying in the pattern|right closed traffic")],
          forbid:[...noLand,"cleared","left traffic","departing","leaving the pattern"]},{
          path:["short_fin","low_30","upwind_30","cross_30"],goal:"Low approach, then another circuit in right traffic.",
          coach:"This pass was planned. A touch-and-go would put the wheels on the runway."
        });
    }),
  practice({id:"late-go-around",title:"The runway is still occupied",airportId:county,start:"short_fin",topic:"Pattern",
    ref:"AIM 4-1-9 · AC 90-66C §10",levels:["medium"],find:"go around overshoot occupied short final conflict safety after go around pattern crosswind",
    why:"A short go-around call gets the important change out quickly. Once you’re climbing safely, report your new position for anyone joining the circuit."},
    ({traffic,call})=>{
      traffic("rwy_30_mid",[cherokee,skyhawk])("An aircraft is still rolling. You have started a go-around.","still on Runway 30, exiting at Alfa Two");
      call("Fly first. When able, tell traffic you’re going around.",
        "going around Runway 30",
        {ctafGoAround:true,keywords:[go]},{
          goal:"Go-around in progress.",path:["low_30","upwind_30","cross_30"],
          moves:[moving("visitor",["rwy_30_ex","clear_mid"],3200)],cue:"The aircraft is exiting while you climb away."
        });
      call("You’re back at pattern altitude on right crosswind. Tell traffic you’ll stay in the pattern.",
        "right crosswind Runway 30, remaining in the pattern",
        {keywords:[item("Right crosswind","right crosswind"),circuit],
          forbid:["departing","leaving","left traffic","left closed traffic"]},{
          goal:"Stay in the pattern for Runway 30.",path:["dw_30"]
        });
    }),
  practice({id:"spacing-call",title:"Spacing behind a straight-in",airportId:twin,start:"dw_30",topic:"Traffic",ref:"AC 90-66C §11 · AIM 4-1-9",
    levels:["medium"],find:"extend downwind follow straight in three mile final traffic sequencing report base late turn spacing",
    why:"You saw the other aircraft and chose to give it space. A straight-in radio call alone gives no special priority. Keep scanning, wait for safe spacing, and update traffic when you turn."},
    ({traffic,call})=>{
      const inbound=traffic("final_3mi",[bonanza,cirrus]);
      inbound("You see a faster arrival. Listen for its distance.","three mile straight-in final Runway 30, full stop");
      call("Report right downwind, your extension and who you’ll follow. You have the arrival in sight.",
        "right downwind Runway 30, extending to follow traffic on final",
        {trafficType:inbound.type,keywords:[item("Right downwind","right downwind"),item("Extend","extend|extending|staying on downwind|long downwind"),item("Follow the arrival","follow|following|number two|number 2|behind|for the traffic|for traffic")],
          forbid:["turning base","number one","ahead of","negative contact"]},{
          goal:"Arrival in sight. Extend to follow. Full stop.",
          path:["extend_30"],moves:[spacingArrival("visitor","rwy_30_mid","rwy_30_ex","clear_mid")],
          cue:"Fly past your usual base turn while the arrival lands."
        });
      inbound("Watch the exit and recheck final.","clear of Runway 30 on Alfa Two");
      call("There’s now room. Announce the turn to right base for a full stop.",
        "turning right base Runway 30, full stop",
        {keywords:[item("Right base","right base"),full],forbid:["extending","downwind departure"]},{
          path:["wide_base_30","final_30_2mi"],goal:"Final is clear. Turn base for a full stop.",
          moves:[moving("visitor",parking)],cue:"The other aircraft is taxiing to parking."
        });
      call("Report your distance on the longer final so departing pilots can judge the gap.",
        "two mile final Runway 30, full stop",
        {keywords:[item("Two-mile final","two mile final|2 mile final|2 miles final|two miles out|2 miles out|2 miles on final|two miles on final"),final,full],forbid:["short final","over the numbers"]},{
          path:["final_30","short_fin",...landing],goal:"Two miles out on final for a full stop."
        });
    }),
  practice({id:"after-the-touch",title:"A new plan after the touch-and-go",airportId:county,start:"base_30",topic:"Departures",
    ref:pattern,levels:["medium"],find:"report turning right base final touch and go followed by right crosswind departure leg leaving pattern climb out to the northeast",
    why:"“Touch-and-go” tells traffic what to expect on the runway. It doesn’t tell a pilot entering on the 45 whether you’ll turn downwind. Once you know you’ll leave, update them."},
    ({call})=>{
      call("You’re on right base for a touch-and-go. The plan is another lap.",
        "right base Runway 30, touch and go",{keywords:[item("Right base","right base"),touch],forbid:["full stop","departing","low approach"]},{
          goal:"Touch-and-go, then stay in the pattern.",path:["final_30"]
        });
      call("Report final. You still plan a touch-and-go.",
        "final Runway 30, touch and go",{keywords:[final,touch],forbid:["full stop","low approach","stop and go"]},{
          goal:"Touch-and-go, Runway 30.",path:["short_fin","rwy_30_td","rwy_30_mid","rwy_30_rot","upwind_30","cross_30"]
        });
      call("You’ve turned crosswind. Your instructor now wants to leave the pattern to the northeast. You’ve checked for traffic. Update everyone.",
        "right crosswind Runway 30, departing the pattern northeast",
        {runwayOptional:true,outbound:{leg:"right crosswind",direction:"northeast"}},{
          goal:"Leave from right crosswind to the northeast.",change:"Depart northeast",path:["dep_cross"],
          also:"right crosswind on Runway 30, departing to the northeast",
          coach:"Report your position before the change of plan. Don’t keep announcing closed traffic."
        });
    }),
  practice({id:"leave-downwind",title:"One lap cut short",airportId:twin,start:"hs_30",topic:"Departures",
    ref:pattern,levels:["easy","medium"],find:"right closed traffic departing downwind exit to the southeast pattern change departure leg",
    why:"On the first call you said you’d stay. Now an arriving pilot might be planning to follow you to base. Give that pilot a fresh position and the new plan."},
    ({call})=>{
      call("The runway and approach are clear. You’re taking Runway 30 for right closed traffic.",
        "departing Runway 30, right closed traffic",{keywords:[take,circuit],forbid:["straight out","holding short","left traffic","left closed traffic","departing the pattern"]},{
          goal:"Take Runway 30 for right closed traffic.",path:[...climb,"cross_30"]
        });
      call("Report right crosswind and your plan to stay in the pattern.",
        "right crosswind Runway 30, remaining in the pattern",
        {keywords:[item("Right crosswind","right crosswind"),circuit],forbid:["leaving","departing","left closed traffic"]},{
          goal:"Stay in the right pattern.",path:["dw_30"]
        });
      call("Now you’re on downwind. You’ve decided to skip the landing and continue southeast. There’s no conflicting traffic. Update the pattern.",
        "right downwind Runway 30, departing the pattern southeast",
        {runwayOptional:true,outbound:{leg:"right downwind",direction:"southeast"}},{
          goal:"Leave from right downwind to the southeast.",change:"Depart southeast",path:["dw_30_ext","dep_downwind"]
        });
    }),
  practice({id:"out-after-traffic",title:"From the ramp to a 45° departure",airportId:twin,start:"ramp",topic:"Departures",
    ref:pattern,levels:["easy","medium"],find:"taxi alpha four hold short landing traffic 45 right departure northbound departing wait",
    why:"The arrival’s clear call accounts for one aircraft. Check final, the runway and the departure path yourself. Tell pilots which direction you intend to fly after takeoff."},
    ({call,traffic})=>{
      const arriving=traffic("final_30_2mi",[skyhawk,cherokee]);
      call("Your checks are complete. Announce your taxi from the FBO via Alpha to the Runway 30 hold line at Alpha 4.",
        "FBO ramp, taxiing to Runway 30 via Alpha",
        {taxiways:["A"],taxiCritical:true,announceTaxi:true,keywords:[item("Taxi","taxi|taxiing")],forbid:noEntry},{
          goal:"Taxi from the FBO via Alpha to Runway 30.",path:["twy_a_w","twy_a_mid","twy_a_a3","twy_a_e","hs_30"],
          moves:[moving("visitor",["final_30","short_fin"],6100)],cue:"Watch the airplane on final as you taxi."
        });
      arriving("An arrival is close to the runway.","short final Runway 30, full stop");
      call("Let the arrival know where you’ll wait.",
        "holding short Runway 30 for landing traffic",{keywords:[holding],forbid:noEntry},{
          goal:"Stay short of Runway 30.",moves:[moving("visitor",landing,6600)],cue:"Wait for the entire aircraft to clear."
        });
      arriving("The arrival is on the taxiway.","clear of Runway 30 on Alfa Two");
      call("You’ve checked final and the runway. Both are clear. Announce a northbound departure on the right 45.",
        "departing Runway 30, right forty-five departure to the north",
        {outbound:{direction:"north",route:"diagonal",turn:"right"},keywords:[take],forbid:["holding short","hold short"]},{
          goal:"Northbound on the right 45 from Runway 30.",path:[...climb,"dep_axis","dep_diagonal"]
        });
    }),
  practice({id:"occupied-on-final",title:"The arrival misses its exit",airportId:county,start:"dw_30_ext",topic:"Traffic",
    ref:ctaf,levels:["medium"],find:"depart straight out go around missed exit occupied traffic runway in use sequencing",
    why:"The aircraft ahead missed its exit. Your decision changed twice. First announce the go-around when able, then clarify your departure so no one expects a turn back into the pattern."},
    ({call,traffic})=>{
      const arrival=traffic("short_fin",[cherokee,skyhawk]);
      arrival("You have the landing aircraft in sight. There’s room to turn base.","short final Runway 30, full stop");
      call("Report the turn to base for a full stop.",
        "turning right base Runway 30, full stop",
        {keywords:[item("Right base","right base"),full],forbid:["departing","touch and go"]},{
          goal:"Full stop behind the landing aircraft.",path:["base_30","final_30","short_fin"],
          moves:[moving("visitor",["rwy_30_td","rwy_30_a3","rwy_30_mid"],6900)],cue:"Watch the aircraft ahead roll past Alpha 3 as you turn final."
        });
      arrival("Spacing has closed up. You’re already initiating the go-around.","still on Runway 30");
      call("Fly the airplane first. Once able, announce the go-around.",
        "going around Runway 30",{ctafGoAround:true,keywords:[go]},{
          goal:"Go-around in progress.",change:"Go around",path:["low_30","upwind_30","dep_axis"],
          moves:[moving("visitor",["rwy_30_ex","clear_mid"],3200)],cue:"The aircraft is exiting while you climb away."
        });
      call("You’re beyond the departure end at pattern altitude. You’ll leave straight out. Let traffic know you won’t turn back.",
        "departing Runway 30, straight out",{runwayOptional:true,outbound:{route:"straight"},forbid:["hold short","full stop"]},{
          goal:"Continue straight out from Runway 30.",change:"Straight out",path:["dep_straight"]
        });
    })
];
