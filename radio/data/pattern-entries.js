// CTAF practice. Positions use the right-traffic reference frame. runwayPlan
// mirrors the pattern and language together for Butler County.
import {practice,item,position,moving} from "./practice-kit.js?v=352907c997";
import {cherokee,skyhawk,bonanza,cirrus} from "./traffic.js?v=352907c997";

const county="KSQA",twin="KSQT";
const entryRef="AC 90-66C App. A · Airplane Flying Handbook 8, Fig. 8-3";
const advisory="AIM 4-1-9 · AC 90-66C §9";
const full=item("Full stop","full stop|full stop landing|to a stop");
const touch=item("Touch-and-go","touch and go|touch n go");
const midfield=item("Midfield","midfield|mid field");
const downwind=item("Right downwind","right downwind");
const final=item("Final","final|short final");
const around=item("Go around","going around|go around|on the go");
const noClearance=["cleared","cleared to land","option","request","approved"];
const holding=item("Stay short","holding short|hold short|remaining short|staying short");
const noEntry=["taking","taking off","rolling","entering","crossing","departing","cleared","taxiing onto"];
const instrument=item("Practice approach","practice approach|practice gps|practice rnav|practice instrument|rnav|gps approach|instrument approach");
const low=item("Low approach","low approach|low pass|low overflight");
const stop=item("Stop-and-go","stop and go|stop then go|stop n go");
const exit=item("Runway clear","clear of|clear runway|off runway|off of runway|vacated|clear on");
const birds=item("Birds","birds|flock|bird activity|geese|gulls");
const straight=item("Straight out","straight out|straight ahead|runway heading|straight departure");
const landing=["short_fin","rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"];
const depart=["rwy_30_lu","rwy_30_mid","rwy_30_rot","upwind_30"];
const fortyFive="on the forty-five for right downwind Runway 30";
const taking=item("Departing","departing|taking|taking off|rolling|on the roll");
const closed={...item("Staying in the pattern","remaining in the pattern|right traffic|right closed traffic|closed traffic|pattern work"),stayingInPattern:true};
const dontRoll=["holding short","back taxi","back taxiing","taxi back","cleared","line up and wait"];
const atA3={intersection:"A3"};

function joined(call,training=false){
  const intent=training?"touch and go":"full stop";
  call("You’re now abeam midfield on right downwind. Report your leg and plan for a "+intent+".",
    "midfield right downwind Runway 30, "+intent,
    {patternEntry:"established",keywords:[midfield,downwind,training?touch:full],forbid:[...noClearance,training?"full stop":"touch and go","base","final"]},{
      path:["dw_30_ext","base_30"],goal:"Midfield right downwind. Plan a "+intent+".",
      coach:"Once you’ve joined, report the leg you’re flying now."
    });
}
function direct(id,airportId,title,training){
  return practice({id,airportId,title,start:"direct_in",topic:"Pattern",levels:["medium","hard"],ref:entryRef,
    ...(airportId===county && {runways:{field:12}}),
    find:"making a direct midfield entry for the downwind for runway 30 right downwind alternate crossing midfield crosswind pattern altitude upwind side join",
    why:"This is the alternate entry from the opposite side at a quiet field. Stay level at pattern altitude. Yield to aircraft in the pattern and on the 45°. Avoid this entry when the pattern is busy."},
    ({call})=>{
      call("The pattern and the 45° are clear. You’re level at 1,000 feet on the opposite side. Announce a direct midfield entry to right downwind for Runway 30.",
        "making a direct midfield entry for right downwind Runway 30",
        {patternEntry:"direct",keywords:[downwind],forbid:[...noClearance,"base","final",training?"full stop":"touch and go"]},{
          goal:"Quiet field. Cross midfield at pattern altitude to join right downwind, Runway 30.",
          path:["direct_over","direct_turn","dw_30"],also:"crossing midfield to join right downwind Runway 30",
          coach:"Describe the crossing and the leg you’ll join. Keep scanning both directions and yield to aircraft established or joining on the 45°."
        });
      joined(call,training);
    });
}
function teardrop(id,airportId,title,training){
  return practice({id,airportId,title,topic:"Arrivals",start:"midfield_over",levels:["medium","hard"],ref:entryRef,
    find:"teardrop tear drop to 45 forty five entry into pattern overflying midfield overhead crossing opposite side right downwind above TPA descent",
    why:"Here the light-aircraft pattern is at 1,000 feet. Cross above it at 1,500, scan again well clear of the pattern, then descend outside. Level off before turning back to join on the 45°. Look for traffic at higher pattern altitudes too."},
    ({call})=>{
      call("You’re overhead at 1,500 feet, 500 feet above the light-aircraft pattern. Report your crossing altitude and plan to teardrop back for right downwind, Runway 30.",
        "crossing midfield at one thousand five hundred, teardrop for right downwind Runway 30",
        {patternEntry:"overhead",altitude:1500,keywords:[downwind],forbid:noClearance},{
          path:["beyond_pattern","tear_level","tear_return","entry_45"],
          goal:"Crossing midfield at 1,500. Teardrop back to the 45° for right downwind.",
          also:"over midfield at fifteen hundred for the forty-five to right downwind Runway 30",
          coach:"Keep the crossing and the entry separate. Fly clear of the pattern before descending. In this exercise the airspace beyond the pattern is clear."
        });
      call("You descended outside the pattern. You’re now level at 1,000 feet on the 45°. Announce where you are and which downwind you’re joining.",
        fortyFive,{patternEntry:"diagonal",keywords:[downwind],forbid:noClearance},{
          path:["dw_30"],goal:"Level on the 45° for right downwind, Runway 30.",
          also:"entering right downwind Runway 30 on the forty-five"
        });
      joined(call,training);
    });
}
export const patternEntries=[
  direct("direct-midfield",county,"Direct midfield entry to left downwind",false),
  direct("midfield-right",twin,"Direct midfield entry to right downwind",true),
  teardrop("teardrop-45",county,"Teardrop to the 45° for left downwind",true),
  teardrop("teardrop-right",twin,"Teardrop to the 45° for right downwind",false),
  practice({id:"busy-overhead",title:"Arriving from the far side with traffic",airportId:twin,start:"far_side",topic:"Arrivals",
    ref:entryRef,levels:["hard"],find:"8 miles southwest opposite side inbound cross overhead midfield above the pattern teardrop to 45 traffic in the pattern full stop",
    why:"With an airplane already on downwind, plan the overhead route. Give your location and intentions early. Cross level above the pattern in this example and descend only after checking for traffic well clear of it."},
    ({traffic,call})=>{
      const other=traffic("dw_30",[skyhawk,cherokee]);
      other("Eight miles out on the side opposite the pattern. Listen to traffic before you call.",
        "midfield right downwind Runway 30, full stop");
      call("You’re eight miles southwest at 2,500 feet. Announce your position, altitude and plan to cross above midfield for a full stop on Runway 30.",
        "eight miles southwest, two thousand five hundred, inbound to overfly midfield Runway 30, full stop",
        {altitude:2500,keywords:[position(8,"southwest"),item("Plan to cross above","overfly midfield|overfly the field|cross above|cross midfield above|overhead entry|overfly|over midfield|cross overhead"),full],
          forbid:[...noClearance,"direct midfield","crossing now","on the forty five","on final","touch and go","at pattern altitude"]},{
          path:["approach_high","midfield_over"],goal:"8 miles southwest, 2,500 feet. Overhead entry, full stop.",
          moves:[moving("visitor",["dw_30_ext","base_30","final_30",...landing],8700)],cue:"Watch the other airplane turn base and land.",
          coach:"Make it clear you’re still inbound. Give the altitude you’re flying now."
        });
      call("Now overhead at 1,500 feet. Update traffic on your altitude and teardrop to the 45° for right downwind.",
        "over midfield at one thousand five hundred, teardrop to the forty-five for right downwind Runway 30",
        {altitude:1500,patternEntry:"overhead",keywords:[downwind],forbid:noClearance},{
          path:["beyond_pattern","tear_level","tear_return","entry_45"],goal:"Overhead at 1,500 feet. Return on the 45°.",
          moves:[moving("visitor",["twy_a_mid","twy_a_w","ramp"])],cue:"Check for traffic before descending outside the pattern."
        });
      call("You’ve leveled off outside the pattern at 1,000 feet and turned back. Announce your 45° entry for a full stop.",
        fortyFive+", full stop",{patternEntry:"diagonal",keywords:[downwind,full],forbid:[...noClearance,"touch and go"]},{
          path:["dw_30"],goal:"Level on the 45° for right downwind. Full stop."
        });
      joined(call);
    }),
  practice({id:"opposite-final",title:"An arrival on the opposite runway",airportId:twin,start:"hs_30",topic:"Traffic",levels:["medium","hard"],
    ref:"AIM 4-1-9 · AC 90-66C §9.11",find:"opposite direction reciprocal runway 12 final holding short 30 inbound conflicting traffic departure",
    why:"The numbers at the two ends name the same pavement. Listen in both directions. Say where you’re holding, watch the other aircraft clear, then recheck the wind, runway and approaches before taking the runway."},
    ({traffic,call})=>{
      const other=traffic("reciprocal_in",[skyhawk,cherokee]);
      other("Winds are calm. You’re holding short of Runway 30. Listen to the arriving pilot.","two mile final Runway 12, full stop");
      call("That airplane is coming toward you. Announce where you’ll hold for the landing traffic.",
        "holding short Runway 30 for landing traffic",{keywords:[holding],forbid:[...noEntry,"line up","back taxiing","on final now"]},{
          goal:"At Alpha 4. Stay short of Runway 30 for the opposite-direction arrival.",
          moves:[moving("visitor",["reciprocal_td","rwy_30_ex","clear_mid"],7200)],
          cue:"Watch the aircraft land from the other end and turn off at Alpha 2."
        });
      other("The aircraft is completely past the hold line. Listen to the update.","clear of Runway 12 on Alfa Two");
      call("You’ve checked both approaches, the wind and the runway. Nobody else is in the pattern. Announce a straight-out departure on Runway 30.",
        "departing Runway 30, straight out",{keywords:[taking,straight],forbid:[...dontRoll,"traffic pattern","closed traffic","turnout","base"]},{
          path:[...depart,"dep_axis","dep_straight"],goal:"Runway 30, straight out. Both ends clear.",
          moves:[moving("visitor",["twy_a_mid","twy_a_w","ramp"])],cue:"Scan again before rolling."
        });
    }),
  practice({id:"backtaxi-full",title:"Back-taxi for full length",airportId:county,start:"hs_a3",topic:"Taxi",levels:["medium","hard"],
    ref:"AIM 4-1-9 · Pilot/Controller Glossary, BACK-TAXI",
    find:"back taxi runway backtaxi to the end departure full length from Alpha 3 intersection taxiway closed turn around",
    why:"The last part of the parallel taxiway is closed in this exercise. Back-taxiing puts you on the runway moving opposite the departure direction. Give traffic your point of entry and plan, then update everyone before takeoff."},
    ({call})=>{
      call("You’re short at Alpha 3. Alpha is closed beyond here. You’ve checked both ways and the runway is clear. Announce your back-taxi from Alpha 3 for full length.",
        "back taxiing Runway 30 from Alfa Three for full length",
        {...atA3,keywords:[item("Back-taxi","back taxi|backtaxi|back taxiing|backtaxiing|taxiing back on"),item("To the end","full length|to the end|to the numbers|to the departure point|to the threshold")],
          forbid:["rolling","taking off","clear of","still holding","cleared","intersection departure"]},{
          path:["back_a3","back_end","back_ready"],goal:"Alpha 3 to the approach end. Need full length.",
          coach:"Tell other pilots which runway you’ll occupy. “Taxi back” usually means returning via the taxiways."
        });
      call("You’ve turned around and completed your checks. Announce a straight-out departure.",
        "taking Runway 30, straight out",{keywords:[taking,straight],forbid:[...dontRoll,"closed traffic","turnout","intersection"]},{
          path:depart.slice(1).concat("dep_axis","dep_straight"),goal:"At the end, ready to roll. Straight out."
        });
    }),
  practice({id:"intersection-ctaf",title:"Departing at Alpha 3",airportId:twin,start:"hs_a3",topic:"Departures",
    ref:"AIM 4-1-9 · AIM 4-3-10",levels:["medium","hard"],find:"intersection departure entering from alpha three short runway traffic pattern right crosswind",
    why:"You’re entering partway down the runway. Announce the intersection so other pilots know where to look. In this exercise you’ve verified that the available runway is adequate with a safety margin."},
    ({call})=>{
      call("You’ve verified departure performance, traffic and runway length. Announce departure from Alpha 3, staying in right traffic.",
        "departing Runway 30 from Alfa Three, right closed traffic",
        {...atA3,keywords:[taking,closed],forbid:[...dontRoll,"full length","straight out","left traffic","left closed traffic"]},{
          path:["line_a3",...depart.slice(1),"cross_30"],goal:"Intersection departure at Alpha 3. Right traffic."
        });
      call("You’ve turned right crosswind. Report your position for the airplane approaching the pattern.",
        "right crosswind Runway 30, right closed traffic",
        {keywords:[item("Right crosswind","right crosswind"),closed],
          forbid:["departing the pattern","straight out","downwind","base","left traffic","left closed traffic"]},{
          path:["dw_30"],goal:"Right crosswind. Staying in the pattern."
        });
    }),
  practice({id:"runway-alert",title:"Unable to clear the runway",airportId:county,start:"rwy_30_mid",topic:"Help",ref:"AIM 4-1-9 · AIM 6-1-1",
    find:"disabled airplane stopped runway blocked unable to exit flat tire on runway warning safety alert midfield",
    why:"Tell other aircraft immediately when you cannot clear the runway. Give your exact location and the runway. This drill ends with the warning. Get airport or emergency assistance as needed."},
    ({track,call})=>{
      track("final_30_2mi",[skyhawk,cherokee]);
      call("A flat tire has left you stopped at midfield on the runway. Everyone is safe. Warn traffic where you are and that you can’t exit.",
        "on Runway 30 at midfield, unable to exit",
        {runwayAlert:true,keywords:[midfield,item("Runway blocked","unable to exit|unable to clear|cannot exit|cannot clear|disabled|blocked|blocking|unable to move|cannot move|stuck|flat tire")],
          forbid:["clear of","off the runway","taxiing","rolling","departing","on downwind","on final","holding short","will exit","not blocked","runway clear"]},{
          goal:"Stationary on the runway at midfield. Unable to move.",
          moves:[moving("visitor",["final_30","upwind_30","dep_axis"],6200)],cue:"Watch the inbound airplane go around. Your airplane remains stopped.",
          coach:"Lead with the runway and location. Warn traffic promptly. Don’t issue a clearance or tell anyone you’re clear."
        });
    }),
  practice({id:"practice-return",title:"Back from the practice area",airportId:county,start:"practice_back",topic:"Arrivals",
    ref:advisory,levels:["easy","medium"],find:"inbound from practice area six miles northeast altitude descent join 45 full stop",
    why:"Use a distance and direction that a visiting pilot can understand. Listen to the frequency early, check the wind and pattern, then update traffic when you reach the entry."},
    ({call})=>{
      call("You’ve been monitoring CTAF. You’re six miles northeast at 2,500 feet, coming home for a full stop. Announce your position, altitude and plan to join right downwind.",
        "six miles northeast at two thousand five hundred, inbound right downwind Runway 30, full stop",
        {altitude:2500,keywords:[position(6,"northeast"),downwind,full],forbid:["departing","leaving","outbound","touch and go","straight in"]},{
          path:["outer_45","approaching_45","entry_45"],goal:"Six miles northeast, 2,500 feet. Right downwind, full stop."
        });
      call("You’ve leveled off and turned onto the 45°. Report your entry for a full stop.",
        fortyFive+", full stop",{patternEntry:"diagonal",keywords:[downwind,full],forbid:["touch and go","straight in"]},{
          path:["dw_30"],goal:"45° entry for right downwind. Full stop."
        });
      joined(call);
    }),
  practice({id:"defer-entry",title:"Give way before the 45°",airportId:twin,start:"approaching_45",topic:"Traffic",
    ref:entryRef,levels:["medium","hard"],find:"break off outside traffic ahead 45 right downwind avoid conflict yield delay joining pattern",
    why:"If the spacing stops working, stay outside the pattern. Tell the other pilot where you’ll wait and recheck for traffic before joining."},
    ({traffic,call})=>{
      const other=traffic("entry_45",[cherokee,skyhawk]);
      other("You’re still well outside the pattern. An airplane you see ahead reports in.","on the forty-five for right downwind Runway 30, full stop");
      call("The gap is too small. Tell the other pilot you’ll stay outside the pattern and follow.",
        "remaining outside the pattern Runway 30, will follow traffic",
        {runwayOptional:true,keywords:[item("Stay outside","remain outside|remaining outside|staying outside|stay outside|remain clear of the pattern|holding outside"),
          item("Give way","follow|following|behind|yield|give way|give way to")],forbid:["ahead of","number one","entering","joining now","not following","turning base"]},{
          goal:"Stay outside for spacing. Follow the airplane ahead.",
          path:["space_out","space_back","entry_45"],moves:[moving("visitor",["dw_30","dw_30_ext","base_30"],7200)],
          cue:"Watch the other airplane clear the entry before rejoining.",coach:"Announce what you will do. The other pilot makes their own decisions."
        });
      call("The other airplane has turned base. You checked again and have room to join. Announce the 45° entry for a full stop.",
        fortyFive+", full stop",{patternEntry:"diagonal",keywords:[downwind,full],forbid:["touch and go","remain outside"]},{
          path:["dw_30"],goal:"Room to join right downwind on the 45°. Full stop.",
          moves:[moving("visitor",["final_30",...landing])],cue:"Check the turn onto downwind while the airplane ahead lands."
        });
    }),
  practice({id:"practice-approach",title:"Practice approach with a low pass",airportId:twin,start:"final_6mi",topic:"Arrivals",
    ref:"AC 90-66C §9.11.4 · AIM 4-1-9",levels:["hard"],
    find:"VFR simulated instrument practice GPS RNAV approach straight in final low approach straight out intentions six miles distance",
    why:"Here you’re flying with an instructor in visual conditions and the pattern is empty. Make your position clear to pilots unfamiliar with approach fixes. A practice approach gives you no priority. Fit in with traffic and describe what you’ll do after the pass."},
    ({call})=>{
      call("You’re six miles out on final with your instructor. The pattern is clear. Report a practice approach to Runway 30 for a low approach, then straight out.",
        "six mile final Runway 30, practice approach, low approach, straight out",
        {reportFinal:6,keywords:[instrument,low,straight],forbid:[...noClearance,"full stop","touch and go","closed traffic","circling"]},{
          goal:"Practice approach. Six-mile final, low pass, then straight out.",
          path:["final_4mi","final_3mi","final_30_2mi"],
          coach:"Give the distance, runway and plan after the pass. A fix name alone may mean very little to the pilot at the hold line."
        });
      call("You’re two miles out. The approach and runway are clear. Update your distance and low approach plan.",
        "two mile final Runway 30, low approach",
        {reportFinal:2,keywords:[low],forbid:[...noClearance,"full stop","touch and go","turning base"]},{
          path:["final_30","low_30","upwind_30","dep_axis"],goal:"Two-mile final. Low approach."
        });
      call("The low pass is complete. You’re climbing away. Tell traffic you’re leaving straight out.",
        "departing Runway 30, straight out",{outbound:{route:"straight"},keywords:[item("Leaving","leaving|departing|departure|climbing out")],
          forbid:["landing","closed traffic","final","turning"]},{path:["dep_straight"],goal:"Leave straight out."});
    }),
  practice({id:"long-final",title:"A long final at a quiet field",airportId:county,start:"final_4mi",topic:"Arrivals",
    ref:"AC 90-66C §8.2.1 · AIM 4-1-9",levels:["medium"],
    find:"quiet field straight in approach inbound long final four mile short final full stop landing clear exit alpha two",
    why:"You’re already established well outside an empty pattern. A straight-in gives you no priority. Monitor early, announce your distance and keep scanning. When other aircraft are in the pattern, plan to join the flow."},
    ({call})=>{
      call("You’ve been monitoring an empty pattern. You’re established on a four-mile straight-in for a full stop. Announce distance, runway and intentions.",
        "four mile final Runway 30, full stop",
        {reportFinal:4,keywords:[full],forbid:[...noClearance,"touch and go","downwind","base","going around"]},{
          goal:"Four-mile final. Full stop.",path:["final_3mi","final_30_2mi","final_30"]});
      call("You’re a mile out now. Make a brief update for traffic near the runway.",
        "one mile final Runway 30, full stop",
        {reportFinal:1,keywords:[full],forbid:[...noClearance,"touch and go","downwind","base"]},{
          path:landing,goal:"One-mile final. Full stop."});
      call("The entire airplane is beyond the line at Alpha 2. Report the runway clear and give the exit.",
        "clear of Runway 30 on Alfa Two",
        {exitTaxiway:"A2",keywords:[exit],forbid:["still on","not clear","entering","crossing"]},{
          path:["twy_a_mid","twy_a_w","ramp"],goal:"Clear on Alpha 2."});
    }),
  practice({id:"stop-go-ctaf",title:"Stopping briefly before takeoff",airportId:twin,start:"base_30",topic:"Pattern",
    ref:advisory,levels:["medium","hard"],find:"non towered stop and go runway delay pattern base final staying right traffic",
    why:"A stop-and-go occupies the runway longer than a touch-and-go. Tell following pilots before landing. Only do this where permitted, with adequate runway, spacing and performance."},
    ({call})=>{
      call("You’re on right base. Your instructor has checked performance, local rules and spacing for a stop-and-go. Tell traffic what to expect.",
        "right base Runway 30, stop and go",
        {keywords:[item("Right base","right base"),stop],forbid:[...noClearance,"full stop","touch and go","final","downwind"]},{
          goal:"Right base. Stop-and-go.",path:["final_30"]});
      call("You’re on final. Confirm you plan to stop briefly and depart again.",
        "final Runway 30, stop and go",{keywords:[final,stop],forbid:[...noClearance,"full stop","touch and go","base"]},{
          path:["short_fin","rwy_30_td","stop_30"],goal:"Final for a stop-and-go."});
      call("You’ve stopped. The runway, final and performance checks are clear. Announce the departure and that you’ll stay in right traffic.",
        "departing Runway 30, remaining in the pattern",
        {keywords:[item("Departing","departing|taking off|rolling"),{...item("Staying in the pattern","remaining in the pattern|right traffic|closed traffic|another lap"),stayingInPattern:true}],
          forbid:["leaving","straight out","holding short","left traffic","full stop"]},{
          path:["rwy_30_mid","rwy_30_rot","upwind_30","cross_30"],goal:"Take off again and stay in right traffic."});
    }),
  practice({id:"taxi-back-ctaf",title:"Another departure after landing",airportId:county,start:"final_30",topic:"Taxi",
    ref:advisory,levels:["easy","medium"],find:"clear of runway alpha 2 taxi back on parallel taxiway run up pad another departure stay in pattern",
    why:"Taxi back along the parallel taxiway after you exit. A back-taxi would put you on the runway itself. Check final again before making a separate departure call."},
    ({call})=>{
      call("You’re on final for a full stop. You’ll exit before taxiing back for another takeoff. Announce this landing.",
        "final Runway 30, full stop",{keywords:[final,full],forbid:[...noClearance,"touch and go","stop and go","going around","clear of","base"]},{
          path:landing,goal:"Final for a full stop. Exit on Alpha 2.",
          coach:"You plan to leave the runway. A stop-and-go would keep you on it for the next takeoff."});
      call("You’ve cleared the runway on Alpha 2. You want another takeoff. Announce your exit and plan to taxi back on the parallel taxiway.",
        "clear of Runway 30 on Alfa Two, taxiing back",
        {exitTaxiway:"A2",keywords:[exit,item("Taxi back","taxi back|taxiing back|taxi for departure|taxiing for departure")],
          forbid:["back taxi","back taxiing","crossing","taking","not clear","still on"]},{
          goal:"Clear at Alpha 2. Taxi back on the parallel taxiway.",
          path:["twy_a_mid","twy_a_a3","runup","twy_a_e","hs_30"]});
      call("Your checks are complete. The runway and final are clear. Announce you’re taking Runway 30 to stay in the pattern.",
        "taking Runway 30, remaining in the pattern",
        {keywords:[item("Taking the runway","taking|departing|rolling|entering|taking off"),{...item("Staying in the pattern","remaining in the pattern|right traffic|closed traffic"),stayingInPattern:true}],
          forbid:["straight out","holding short","leaving","left traffic","cleared"]},{
          goal:"Pattern work on Runway 30.",path:[...depart,"cross_30"]});
    }),
  practice({id:"birds-hold",title:"Birds on the runway",airportId:county,start:"ramp",topic:"Traffic",
    ref:"AIM 7-5-4 · AIM 4-1-9",levels:["easy","medium"],find:"birds wildlife hazard runway flock holding short delay takeoff departure",
    why:"Stay clear and warn nearby pilots. Request wildlife dispersal from airport management and report the activity to the appropriate FAA facility. Make your own runway check before departure."},
    ({call})=>{
      call("You’re at the FBO ramp. Announce your position and the runway you’re taxiing to.",
        "FBO ramp, taxiing to Runway 30",
        {keywords:[item("Starting position","fbo|f b o|ramp|parking"),item("Taxiing","taxi|taxiing")],forbid:[...noEntry,"holding short","on the runway"]},{
          goal:"FBO ramp. Taxi to Runway 30.",path:["twy_a_w","twy_a_mid","twy_a_a3","twy_a_e","hs_30"]});
      call("At the hold line you see birds on the runway. Warn other pilots and tell them you’re holding short.",
        "holding short Runway 30, birds on the runway",
        {keywords:[holding,birds],forbid:[...noEntry,"clear of birds","no birds"]},{
          goal:"Birds on the runway. Stay short and warn traffic.",coach:"Give the affected runway and explain the hazard. Stay off the runway."});
      call("Later, after airport staff dispersed the birds, you’ve checked the runway and final again. Announce your straight-out departure.",
        "departing Runway 30, straight out",
        {keywords:[item("Departure","departing|taking|taking off|rolling")],outbound:{route:"straight"},forbid:["holding short","closed traffic","birds on"]},{
          goal:"Runway and final clear. Depart straight out.",path:[...depart,"dep_axis","dep_straight"]});
    }),
  practice({id:"birds-final",title:"Go around for wildlife",airportId:twin,start:"short_fin",topic:"Traffic",
    ref:"AIM 7-5-4 · AIM 4-1-9",levels:["medium","hard"],find:"go around on final wildlife birds runway hazard warn others avoid leaving straight out",
    why:"Fly the airplane first. Once able, let others know about the go-around and hazard. After you’re clear, report the wildlife to airport management and the appropriate FAA facility."},
    ({call})=>{
      call("Your instructor spots a flock on the runway. You’ve initiated a go-around. When able, tell traffic about the maneuver and the birds.",
        "going around Runway 30, birds on the runway",
        {keywords:[around,birds],forbid:["landing","full stop","touch and go","no birds","holding short"]},{
          path:["low_30","upwind_30","dep_axis"],goal:"Go-around underway. Warn traffic about the birds."});
      call("You’re climbing beyond the departure end. You decide to leave straight out while the hazard is addressed. Update traffic.",
        "leaving the pattern Runway 30, straight out",
        {keywords:[item("Leave the pattern","departing|leaving|departure|climbing out")],outbound:{route:"straight"},
          forbid:["closed traffic","crosswind","remaining in the pattern","returning"]},{
          path:["dep_straight"],goal:"Leave straight out."});
    }),
  practice({id:"base-extended",title:"Base after an extended downwind",airportId:twin,start:"extend_30",topic:"Traffic",
    ref:advisory,levels:["medium","hard"],find:"extended right downwind following landing traffic wide base two mile final full stop",
    why:"After a long downwind, pilots may look for you closer to the field. A distance on final tells the pilot waiting to depart how much space there is."},
    ({traffic,call})=>{
      const ahead=traffic("short_fin",[bonanza,cirrus]);
      ahead("You’ve extended downwind and see the airplane ahead approaching the threshold.","short final Runway 30, full stop");
      call("You have room to turn. Tell traffic you’re turning right base for a full stop.",
        "turning right base Runway 30, full stop",
        {keywords:[item("Right base","right base"),full],forbid:["touch and go","extend","final","go around"]},{
          path:["wide_base_30","final_30_2mi"],moves:[moving("visitor",landing,6200)],cue:"Keep the airplane ahead in sight through the turn.",
          goal:"Turn right base from extended downwind. Full stop."});
      ahead("Listen for the pilot ahead to report clear.","clear of Runway 30 on Alfa Two");
      call("You’re established two miles out. Report your distance on final and full stop.",
        "two mile final Runway 30, full stop",{reportFinal:2,keywords:[full],forbid:["touch and go","base","downwind","go around"]},{
          path:["final_30",...landing],goal:"Two-mile final. Full stop.",
          moves:[moving("visitor",["twy_a_mid","twy_a_w","ramp"],4600)],cue:"The other airplane taxis to parking as you land."});
    }),
];
