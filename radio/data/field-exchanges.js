// CTAF flights start at a decision point. The other airplane's position,
// rather than the presence or absence of a radio call, determines the gap.
import {practice,item,moving,position} from "./practice-kit.js?v=3f6b64518b";
import {spacingArrival,bonanza,cherokee,cirrus,cub,mooney,skyhawk} from "./traffic.js?v=3f6b64518b";

const county="KSQA",twin="KSQT";
const ref="AIM 4-1-9 · AC 90-66C, paragraphs 9–11";
const basic=["easy","medium"],busy=["medium","hard"];
const midfield=item("Midfield","midfield|mid field|abeam midfield");
const downwind=item("Right downwind","right downwind|right hand downwind");
const base=item("Right base","right base|right hand base");
const final=item("Final","final|short final");
const landing=item("Full stop","full stop|to a stop|landing to a stop");
const touch=item("Touch-and-go","touch and go|touch n go");
const clear=item("Runway clear","clear of|clear runway|off runway|off of runway|vacated|clear on|clear at");
const wait=item("Stay short","holding short|hold short|remaining short|staying short|waiting short");
const straight=item("Straight out","straight out|straight ahead|straight departure|departing straight");
const going=item("Go-around","go around|going around|on the go|going around again");
const closed={...item("Stay in the pattern","closed traffic|right traffic|staying in the pattern|remaining in the pattern|back around the pattern|back in the pattern"),stayingInPattern:true};
const roll=item("Departure","departing|taking off|taking runway|taking the runway|rolling|on the roll");
const noRoll=["entering","taking","rolling","crossing","line up","departing","taxiing onto","taking off"];
const noStop=["going around","touch and go","stop and go","low approach"];
const notClear=["still on","not clear","back taxi","taking","entering","crossing"];
const noLand=["landing","touch and go","full stop","stop and go"];
const noRunway={runway:null,runwayCritical:false};
const touchdown=["short_fin","rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"];
const takeoff=["rwy_30_lu","rwy_30_mid","rwy_30_rot","upwind_30","dep_axis","dep_straight"];
const visitors=[cherokee,skyhawk];

function field(id,title,airportId,start,topic,levels,find,why,script){
  return practice({id,title,airportId,start,topic,levels,find,why,ref},api=>{
    script(api);
    for(const s of api.run.steps)if(s.evalSpec){
      s.evalSpec.forbid=[...(s.evalSpec.forbid||[]),"cleared","approved","line up and wait","traffic please advise","traffic in the area please advise"];
    }
  });
}
function off(call,options={}){
  call("Your whole airplane is past the hold line on Alpha 2. Let the pilot waiting to depart know where you cleared.",
    "clear of Runway 30 on Alfa Two",{exitTaxiway:"A2",keywords:[clear],forbid:notClear},{
      study:["Across the line","Clear on A2"],path:["twy_a_mid"],goal:"Runway clear at Alpha 2.",
      coach:"Wait until the tail is past the runway holding position marking.",...options
    });
}
function depart(call,options={}){
  call("You’ve checked the runway, final and the pattern. There’s room to depart. Announce a straight-out departure.",
    "departing Runway 30, straight out",{keywords:[roll,straight],forbid:["holding short","back taxi","turnout","closed traffic","staying in the pattern"]},{
      study:["Ready to roll","Straight out"],path:takeoff,goal:"Depart straight out.",...options
    });
}
function fullBase(call,options={}){
  call("You’re turning right base. Give traffic your new leg, the runway and your full-stop plan.",
    "right base Runway 30, full stop",{keywords:[base,landing],forbid:[...noStop,"downwind","final"]},{
      study:["Turning base","Right base"],path:["final_30"],goal:"Right base for a full stop.",...options
    });
}
function fullFinal(call,options={}){
  call("You’ve turned final for a full stop. Make the call while you have time, then concentrate on the landing.",
    "final Runway 30, full stop",{keywords:[final,landing],forbid:[...noStop,"base","downwind","clear of"]},{
      study:["On final","Full stop"],path:touchdown,goal:"Final for a full stop.",...options
    });
}

export const fieldExchanges=[
  field("first-circuit","From downwind to clear",county,"dw_30","Pattern",basic,
    "first solo normal pattern left traffic midfield base final landing full stop exit clear Alpha 2",
    "A pilot at the hold line can build a picture from four short reports. Give the leg you’re actually flying, and wait until the whole airplane is clear to make the last call.",
    ({call,track})=>{
      track("hs_30",visitors);
      call("The airplane at the hold line is waiting for you. You’re midfield on right downwind for a full stop. Make your position report.",
        "midfield right downwind Runway 30, full stop",{keywords:[midfield,downwind,landing],forbid:[...noStop,"base","final"]},{
          study:["Beside midfield","Right downwind"],path:["dw_30_ext","base_30"],goal:"Midfield right downwind, full stop."});
      fullBase(call);
      fullFinal(call);
      off(call);
    }),
  field("shared-frequency","Same frequency, different field",twin,"approaching_45","Arrivals",basic,
    "shared CTAF Lakeside listen airport name forty five entry traffic other airport collision",
    "Several airports can share a frequency and even a runway number. Listen for the airport at both ends of each call. Keep looking for local traffic, including airplanes you never hear.",
    ({call,hear,run,cs})=>{
      // This voice is at a different airport. Do not place it on our field.
      const other=cs.body==="77X"?skyhawk:mooney;
      hear("You’re inbound to Squawk Field. Listen for the airport name.","").broadcast={
        role:other.role,speaker:other.call,remote:{airport:"Lakeside",model:other.model,label:other.call,role:other.role},text:`Lakeside traffic, ${other.spoken}, turning final runway three zero, Lakeside.`};
      run.altitudeOverride.approaching_45=1000;
      call("The final call was for Lakeside. You’re on the 45° at Squawk Field with room to join right downwind. Announce the entry and your full stop.",
        "on the forty-five for right downwind Runway 30, full stop",{patternEntry:"diagonal",keywords:[downwind,landing],forbid:["lakeside","final",...noStop]},{
          study:["Check the airport","45° to downwind"],path:["dw_30"],goal:"Your airport. 45° to right downwind, full stop.",
          coach:"Listen for the airport name before matching a runway number to your own field."});
      call("You’re now beside the middle of the runway. Give local pilots an update on right downwind.",
        "midfield right downwind Runway 30, full stop",{patternEntry:"established",keywords:[midfield,downwind,landing],forbid:["lakeside","final",...noStop]},{
          study:["Local traffic","Right downwind"],path:["dw_30_ext","base_30"],goal:"Midfield right downwind, full stop."});
      fullBase(call);
    }),
  field("silent-arrival","An airplane you never heard",county,"hs_30","Traffic",basic,
    "NORDO no radio silent traffic landing airplane on final holding short look before departure",
    "You can’t tell from silence whether a pilot has a radio. This pilot has made no calls. Tell other traffic you’re holding, watch the airplane exit and check both directions again before departing.",
    ({track,call})=>{
      track("final_30",[cub,cherokee]);
      call("You’ve seen an airplane on final that made no radio call. Another pilot is taxiing up behind you. Announce that you’re holding short for the arrival.",
        "holding short Runway 30 for traffic on final",{keywords:[wait,item("Why you’re waiting","traffic on final|traffic on short final|landing traffic|airplane on final|aircraft on final|inbound traffic|for the arrival|for traffic")],forbid:noRoll},{
          study:["No radio call","Traffic on final"],goal:"Stay behind the hold line for landing traffic.",
          moves:[moving("visitor",touchdown,7600)],cue:"Look for the airplane to turn off. You may never hear a clear call."});
      call("You’ve checked both approaches and the runway. The airplane is clear. Announce a departure to stay in right traffic.",
        "departing Runway 30, right closed traffic",{keywords:[roll,closed],forbid:["straight out","left traffic","leaving","holding short"]},{
          study:["Ready to roll","Right traffic"],goal:"Depart for right closed traffic.",path:[...takeoff.slice(0,4),"cross_30"],
          moves:[moving("visitor",["twy_a_mid","twy_a_w","ramp"])],cue:"Check the approach again before entering."});
      call("You’re on right crosswind. Announce your position to anyone who may be listening.",
        "right crosswind Runway 30",{keywords:[item("Right crosswind","right crosswind|right hand crosswind")],forbid:["leaving","downwind","base","departing"]},{
          study:["After departure","Right crosswind"],path:["early_dw_30","dw_30"],goal:"Report right crosswind."});
    }),
  field("extend-for-final","Make space for a straight-in",twin,"dw_30","Traffic",busy,
    "long straight in spacing extending downwind sequence follow visual traffic base two mile final",
    "A straight-in has no special priority. You have the traffic in sight and can safely make space. Announce your own extension and give other pilots a new distance when you turn final.",
    ({traffic,call})=>{
      const ahead=traffic("final_3mi",[bonanza,cirrus]);
      ahead("You’re midfield on right downwind. Listen to the faster airplane on final.","three mile final Runway 30, full stop");
      call("You have the arrival in sight. You’ve decided to extend right downwind to follow. Tell traffic how you’ll make space.",
        "extending right downwind Runway 30 for traffic on final",
        {keywords:[item("Extend","extending|extend|lengthening"),downwind,item("Sequence","for traffic|for the traffic|following|to follow|behind|for the airplane|for the aircraft|for the bonanza|for the cirrus")],forbid:["turning base","turning final","ahead of","number one"]},{
          study:["Open the gap","Extend downwind"],goal:"Extend right downwind behind the arrival.",
          path:["dw_30_ext","extend_30"],moves:[spacingArrival("visitor","rwy_30_mid","rwy_30_ex","clear_mid")],
          cue:"Keep the traffic in sight. Watch the spacing before turning base."});
      ahead("Listen for the airplane ahead to clear.","clear of Runway 30 on Alfa Two");
      call("With spacing restored, you’re starting your turn from the extended downwind. Report turning right base for a full stop.",
        "turning right base Runway 30, full stop",{keywords:[base,landing],forbid:[...noStop,"downwind","final"]},{
          study:["Turning base","Right base"],path:["wide_base_30","final_30_2mi"],goal:"Turning right base, full stop.",
          moves:[moving("visitor",["twy_a_mid","twy_a_w","ramp"])],cue:"Check the runway as you turn."});
      call("You’ve turned a longer final than usual. Give the distance of two miles and your plan to land full stop.",
        "two mile final Runway 30, full stop",{reportFinal:2,keywords:[landing],forbid:[...noStop,"turning base"]},{
          study:["Longer final","2 NM · full stop"],path:["final_30",...touchdown],goal:"Two-mile final, full stop."});
    }),
  field("reject-on-roll","Stop the takeoff roll",twin,"hs_30","Departures",busy,
    "aborted takeoff reject stop runway occupied still on runway departure cancel roll",
    "Fly the airplane first. Here you’ve already rejected the takeoff and brought the airplane under control. Let traffic know the runway is occupied, then report clear only after you’ve exited.",
    ({call})=>{
      depart(call,{path:["rwy_30_lu","rwy_30_td","stop_30"]});
      call("The airspeed indication looked wrong. You’ve already rejected the takeoff. The airplane is under control and still on the runway. Warn traffic.",
        "still on Runway 30, will exit at Alfa Two",
        {exitTaxiway:"A2",exitOptional:true,keywords:[item("Runway occupied","still on|stopping on|on the runway|aborted takeoff|aborting takeoff|abort takeoff|rejected takeoff|rejecting takeoff|stopped on|stopping on|takeoff aborted|takeoff rejected")],forbid:["clear of","clear runway","off runway","rolling","departing"]},{
          study:["Roll stopped","Runway occupied"],goal:"Rejected takeoff. Still on the runway.",
          path:["rwy_30_mid","rwy_30_ex","clear_mid"],coach:"If you’re busy stopping the airplane, make the call when you can."});
      off(call,{study:["Exit after stopping","Clear on A2","You can taxi safely. The airplane is now completely past the markings on Alpha 2. Report clear." ]});
    }),
  field("bounce-go","A bounce on touchdown",county,"final_30","Pattern",busy,
    "bounce bounced landing balked go around rejoin pattern closed traffic crosswind",
    "Make the go-around decision with your instructor. In this exercise you are already climbing safely after the bounce. Update the full-stop plan, then tell other pilots when you turn crosswind.",
    ({call})=>{
      fullFinal(call,{path:["short_fin","rwy_30_td","rwy_30_mid","rwy_30_rot","upwind_30"]});
      call("You bounced and went around. The climb is established and you’re staying in the pattern. Update everyone who expected you to land.",
        "going around Runway 30, remaining in the pattern",{keywords:[going,closed],forbid:[...noLand,"departing straight out","leaving the pattern","left traffic"]},{
          study:["Back in the climb","Go around"],path:["cross_30"],goal:"Go around and remain in the pattern."});
      call("You’ve checked for traffic and are now on right crosswind. Report the leg you’re on.",
        "right crosswind Runway 30",{keywords:[item("Right crosswind","right crosswind|right hand crosswind")],forbid:["leaving","downwind","base","departing"]},{
          study:["Back in sequence","Right crosswind"],path:["early_dw_30","dw_30"],goal:"Report right crosswind."});
    }),
  field("continue-rollout","The first exit goes by",twin,"final_30","Traffic",busy,
    "missed exit rolling long still on runway occupied next exit Alpha 2 landing traffic behind",
    "The pilot holding short expected an early exit. Keep the airplane under control. A brief update is useful here because someone is waiting to enter and you need more runway.",
    ({call,track})=>{
      track("hs_30",visitors);
      fullFinal(call,{path:["short_fin","rwy_30_td","rwy_30_a3"]});
      call("You’re too fast for Alpha 3. A pilot is waiting to depart. When workload allows, say you’re still on the runway and taking the next exit at Alpha 2.",
        "still on Runway 30, exiting at Alfa Two",{exitTaxiway:"A2",keywords:[item("Still rolling","still on|still rolling|rolling out|rolling long|continuing on|on the roll|remaining on|on runway|still occupying|continuing down")],forbid:["clear of","clear runway","off runway","vacated"]},{
          study:["Past the first exit","Rolling to A2"],goal:"Runway occupied. Next exit Alpha 2.",path:["rwy_30_mid","rwy_30_ex","clear_mid"]});
      off(call);
    }),
  field("leave-on-crosswind","Change the plan on climbout",county,"hs_30","Departures",busy,
    "departure closed traffic unexpected change leave pattern on crosswind direction practice area",
    "If the plan changes, update pilots who expected you to turn downwind. Here you’re already in the pattern, at pattern altitude on crosswind, with the route clear.",
    ({call})=>{
      call("You’ve checked the pattern and runway. Announce a departure to stay in right traffic for pattern work.",
        "departing Runway 30, right closed traffic",{keywords:[roll,closed],forbid:["straight out","left traffic","leaving","holding short"]},{
          study:["At the hold line","Right traffic"],path:takeoff.slice(0,4).concat("cross_30"),goal:"Depart and stay in right traffic."});
      call("Your instructor changes the plan. You’re established on right crosswind at pattern altitude. The way out is clear. Tell pilots you’ll leave the pattern to the northeast on this leg.",
        "leaving the pattern on right crosswind Runway 30, northeastbound",
        {keywords:[item("Leaving","leaving|departing|exiting|leaving the pattern|departing the pattern"),item("Right crosswind","right crosswind|right hand crosswind")],travel:"northeast",forbid:["remaining","closed traffic","turning downwind","straight out"]},{
          study:["New destination","Leave crosswind"],goal:"Leave on right crosswind to the northeast.",path:["dep_cross"]});
    }),
  field("transit-only","Cross high without joining",twin,"inbound_sw","Traffic",busy,
    "transiting overflight across overhead above through midfield northeastbound altitude no landing",
    "You’re crossing a busy training area well above the traffic pattern. Distinguish an overflight from an entry by saying where you are, how high you are and which way you’ll continue.",
    ({call})=>{
      const over=item("Overflight","overflying|overflight|overfly|transiting|transitioning|crossing overhead|crossing midfield|crossing the field|over the field");
      const noEntry=["entering","joining","landing","inbound to land","descending","downwind"];
      call("Eight miles southwest at 4,500 feet, you’ll fly over the field and continue northeast. Give position, altitude and overflight direction.",
        "eight miles southwest, four thousand five hundred, overflying the field heading northeast",
        {...noRunway,altitude:4500,keywords:[position(8,"southwest"),over],travel:"northeast",forbid:noEntry},{
          study:["Passing through","8 NM southwest"],goal:"8 miles southwest, 4,500 feet. Overfly to the northeast.",path:["transit_over"]});
      call("There’s training traffic nearby. You’re now over midfield, still level at 4,500. Update your position and direction of travel.",
        "crossing midfield, four thousand five hundred, heading northeast",{...noRunway,altitude:4500,keywords:[item("Over the field","over midfield|crossing midfield|overhead|midfield|over the airport|over the field|overflying midfield")],travel:"northeast",forbid:noEntry},{
          study:["Above midfield","Northeastbound"],goal:"Over midfield at 4,500, northeastbound.",path:["transit_out"]});
    }),
  field("break-off-inbound","Divert before joining",twin,"inbound_ne","Arrivals",busy,
    "ten miles out divert weather changing plans not landing anymore turning away leaving area northeast",
    "A cloud bank near the airport changes your plan while you are still well clear of the pattern. Give the pilots who heard your first call a useful update once the turn is safely underway.",
    ({call,run})=>{
      run.altitudeOverride.practice_out=4500;
      call("You’re ten miles northeast at 4,500 feet. Announce your position and plan to join right downwind for a full stop.",
        "ten miles northeast, four thousand five hundred, inbound for right downwind Runway 30, full stop",
        {keywords:[position(10,"northeast"),downwind,landing],altitude:4500,forbid:["departing","leaving","outbound",...noStop]},{
          study:["Inbound","10 NM northeast"],path:["divert_turn"],goal:"10 miles northeast at 4,500. Right downwind, full stop."});
      call("You chose to divert before descending. Now six miles northeast at 4,500 and heading away, update local traffic.",
        "six miles northeast, four thousand five hundred, leaving the area northeastbound",
        {...noRunway,departureDirection:"northeast",keywords:[position(6,"northeast"),item("Leaving the area","leaving|departing the area|diverting|outbound|turning away|departing to|heading away|departing northeast")],altitude:4500,forbid:["entering","joining","inbound","full stop"]},{
          study:["Plans changed","6 NM · outbound"],path:["practice_out"],goal:"6 miles northeast at 4,500. Leaving to the northeast."});
    }),
  field("late-runway-traffic","Traffic enters during final",county,"base_30","Traffic",busy,
    "go around vehicle airplane runway incursion occupied traffic entering final runway blocked heading straight out",
    "An airplane starts to enter as you turn final. Fly the go-around first. Then announce it and make clear whether you will come back around. No pilot on CTAF can clear another to land.",
    ({track,call})=>{
      track("hs_30",visitors);
      fullBase(call,{path:["final_30","short_fin","low_30","upwind_30"],moves:[moving("visitor",["rwy_30_lu"],3600)],cue:"An airplane enters on short final. Your instructor flies the go-around."});
      call("You’re safely climbing after going around for the airplane on the runway. Update traffic. You’re leaving straight out.",
        "going around Runway 30, departing straight out",{keywords:[going,straight],forbid:[...noLand,"closed traffic","remaining in the pattern"]},{
          study:["Runway occupied","Go around · out"],path:["dep_axis","dep_straight"],goal:"Go around and depart straight out."});
    }),
  field("training-to-stop","End the lesson early",twin,"dw_30","Pattern",basic,
    "touch and go last circuit change intentions on base full stop lesson training update",
    "The first call sets an expectation. Your instructor ends the lesson early, so make the change clear on base and repeat your landing plan on final.",
    ({call})=>{
      call("You’re midfield right downwind. Announce your position and a touch-and-go.",
        "midfield right downwind Runway 30, touch and go",{keywords:[midfield,downwind,touch],forbid:["full stop","base","final","going around"]},{
          study:["Pattern practice","Touch-and-go"],goal:"Midfield right downwind, touch-and-go.",path:["dw_30_ext","base_30"]});
      call("Your instructor wants this one to be a full stop instead. Tell the pattern what changed as you turn right base.",
        "right base Runway 30, now full stop",{keywords:[base,landing],forbid:[...noStop,"final","downwind"]},{
          study:["Change on base","Now a full stop"],goal:"Right base, now full stop.",path:["final_30"]});
      fullFinal(call);
    }),
  field("runup-to-ramp","Return from the run-up area",county,"ramp","Taxi",busy,
    "taxi ramp run up check rough engine mag cancel departure taxi back ramp do not enter runway",
    "You planned to depart but the run-up was unsatisfactory. You can safely taxi back. Tell the other pilots where you are and where you’re going without implying a runway crossing.",
    ({call})=>{
      call("At the ramp, you’ve checked that Alpha is clear. Announce your taxi to the run-up area for Runway 30 via Alpha.",
        "taxiing from the ramp to the run up area for Runway 30 via Alfa",
        {taxiways:["A"],taxiCritical:true,keywords:[item("Ramp","ramp|parking|fbo"),item("Taxi","taxi|taxiing"),item("Run-up area","run up|runup|run up area")],forbid:[...noRoll,"holding short"]},{
          study:["Before taxi","Alpha to run-up"],path:["twy_a_w","twy_a_mid","twy_a_a3","runup"],goal:"Ramp to run-up via Alpha for Runway 30."});
      call("A rough engine check ends the flight. You’re able to taxi back and Alpha is clear. Announce the taxi from run-up to the ramp via Alpha.",
        "taxiing from the run up area back to the ramp via Alfa",
        {...noRunway,taxiways:["A"],taxiCritical:true,keywords:[item("Taxi back","taxiing|taxi|returning|heading back|going back"),item("Starting point","run up|runup"),item("Ramp","to the ramp|to parking|to ramp|to the fbo|to the parking")],forbid:[...noRoll,"ready for departure"]},{
          study:["No departure","Return to ramp"],path:["twy_a_a3","twy_a_mid","twy_a_w","ramp"],goal:"Run-up to ramp via Alpha."});
    }),
  field("second-in-line","Two departures in line",twin,"hs_30","Departures",busy,
    "waiting previous departure takeoff in front frequency hold same runway departure straight out in trail",
    "The pilot behind you cannot see around your airplane. Acknowledge the occupied runway with a short position report. Wait for a safe interval and account for wake turbulence before your own departure.",
    ({traffic,call})=>{
      const first=traffic("rwy_30_lu",visitors);
      first("You’re behind the hold line. Listen to the airplane ahead.","departing Runway 30, straight out");
      call("A third pilot is approaching the line and asks whether you’re rolling. Tell traffic you’re holding short behind the departure.",
        "holding short Runway 30 for departing traffic",{keywords:[wait,item("Who’s ahead","departing traffic|traffic departing|for traffic|for the departure|for departure traffic|behind the departure|for the airplane|for the aircraft|for the skyhawk|for the cherokee|traffic ahead")],forbid:["entering","taking runway","taking off","rolling","crossing"]},{
          study:["Wait your turn","Departure ahead"],goal:"Hold short for the departing airplane.",moves:[moving("visitor",takeoff.slice(1,4),6900)],cue:"Allow time for spacing before your own departure."});
      depart(call,{moves:[{...moving("visitor",["dep_axis","dep_straight"]),removeOnDone:true}],cue:"Recheck the runway and departure path."});
    }),
  field("practice-conflict","Separate in the practice area",twin,"practice_area","Traffic",["hard"],
    "practice area maneuvers altitude traffic nearby student position report leaving climbing northeast training area",
    "Another training flight is nearby. Give distance, direction and altitude instead of a local nickname. You’ve found the traffic visually and agreed with your instructor to move farther away. Keep looking outside.",
    ({traffic,call})=>{
      const other=traffic("practice_high",[cherokee,skyhawk]);
      other("Another training flight reports near the same part of the practice area.","six miles northeast, three thousand five hundred, maneuvering");
      call("You are six miles northeast at 2,500 feet. You see the higher airplane and will leave the area to the northeast. Report your position, altitude and plan.",
        "six miles northeast, two thousand five hundred, leaving the area northeastbound",
        {...noRunway,departureDirection:"northeast",altitude:2500,keywords:[position(6,"northeast"),item("Leaving","leaving|departing|outbound|moving away|heading northeast|exiting")],forbid:["inbound","descending","turning back"]},{
          study:["Look outside","6 NM · leaving"],goal:"6 miles northeast, 2,500. Leaving to the northeast.",
          path:["practice_out"],moves:[moving("visitor",["practice_away"])],cue:"You’re clear of the other airplane. Continue outbound."});
      call("A pilot asks for your current position. You are now eight miles northeast at 3,000 feet, continuing northeast. Give the update.",
        "eight miles northeast, three thousand, continuing northeast",
        {...noRunway,departureDirection:"northeast",altitude:3000,keywords:[position(8,"northeast"),item("Direction","northeastbound|to the northeast|heading northeast|outbound|continuing northeast")],forbid:["inbound","returning","southwestbound"]},{
          study:["Position update","8 NM · outbound"],goal:"8 miles northeast, 3,000. Northeastbound.",path:["practice_leave"]});
    })
];

const leaveRamp=["twy_a_w","twy_a_mid","twy_a_a3","twy_a_e","hs_30"];
const lap=[...takeoff.slice(0,4),"cross_30"];
const toBase=["dw_30_ext","base_30"];
const westRamp=["twy_a_mid","twy_a_w","ramp"];
const startLap=(call,options={})=>call("The run-up is complete. You’ve checked both approaches, the runway and the pattern. Announce a departure for right traffic.",
  "departing Runway 30, right closed traffic",{keywords:[roll,closed],forbid:["straight out","left traffic","leaving","holding short"]},{
    study:["Ready at Alpha 4","Right traffic"],goal:"Depart and stay in right traffic.",path:lap,...options});
const crosswind=call=>call("You’ve turned crosswind and are staying in the pattern. Update anyone who just tuned in.",
  "right crosswind Runway 30",{keywords:[item("Right crosswind","right crosswind|right hand crosswind")],forbid:["leaving","downwind","base","departing"]},{
    study:["Crosswind","Right crosswind"],path:["early_dw_30","dw_30"],goal:"On right crosswind, staying in the pattern."});
const midfieldStop=(call,options={})=>call("Beside the middle of the runway, announce downwind and your plan to stop after landing.",
  "midfield right downwind Runway 30, full stop",{keywords:[midfield,downwind,landing],forbid:[...noStop,"base","final","leaving"]},{
    study:["Beside midfield","Right downwind"],path:toBase,goal:"Midfield right downwind, full stop.",...options});
const holdingForArrival=(call,options)=>call("You see an arrival. Stay behind the markings and let the other pilot know.",
  "holding short Runway 30 for traffic on final",{keywords:[wait],forbid:[...noRoll,"clear for"]},{
    study:["Arrival ahead","Hold short"],goal:"Wait behind the hold line.",...options});
const thirdExit=call=>call("The tail is past the markings at Alpha 3. Tell other pilots which exit you used.",
  "clear of Runway 30 on Alfa Three",{keywords:[clear],exitTaxiway:"A3",forbid:notClear},{
    study:["Clear on Alpha 3","Clear on A3"],path:["twy_a_a3",...westRamp],goal:"The entire airplane is clear on Alpha 3."});

// Longer practices put the same calls in a changing situation. The pilot
// can keep an ordinary call short, even when the preceding call was complex.
export const fieldFlights=[
  field("county-solo","One lap from taxi to parking",county,"ramp","Pattern",basic,
    "first solo normal traffic circuit taxi from FBO departure crosswind downwind base final land clear of runway parking",
    "You can fly a complete pattern with short position reports. Listen before each call. If the frequency is busy, keep flying and give your current position when there’s room.",
    ({call})=>{
      call("You have the local weather. Announce a taxi from the FBO ramp via Alpha to the departure runway.",
        "FBO ramp, taxiing to Runway 30 via Alfa",{taxiways:["A"],taxiCritical:true,keywords:[item("From the ramp","fbo|ramp|parking"),item("Taxi","taxi|taxiing")],forbid:noRoll},{
          study:["At the ramp","Ramp via Alpha"],goal:"FBO ramp to Runway 30 via Alpha.",path:leaveRamp});
      startLap(call);
      crosswind(call);
      midfieldStop(call);
      fullBase(call);
      fullFinal(call);
      off(call);
    }),
  field("local-or-lakeside","Whose runway is clear?",twin,"hs_30","Traffic",busy,
    "same radio frequency shared CTAF lakeside other airport runway clear similar local traffic final holding short listen",
    "Two towns use this frequency. The first clear report came from the other airport. The local pilot was still on final. Look for the airplane yourself, including the tail passing the line.",
    ({traffic,call,hear,cs})=>{
      const local=traffic("final_30",[cherokee,cirrus]);
      local("You’re stopped at Alpha 4. Listen for both airport names.","final Runway 30, full stop");
      const remote=cs.body==="509K"?mooney:skyhawk;
      hear("A different pilot reports clear. Is that your runway?","").broadcast={
        role:remote.role,speaker:remote.call,remote:{airport:"Lakeside",model:remote.model,label:remote.call,role:remote.role},
        text:"Lakeside traffic, "+remote.spoken+", clear of Runway 30, Lakeside."};
      holdingForArrival(call,{moves:[moving("visitor",touchdown,7300)],cue:"Watch the local arrival land and taxi clear."});
      local("The airplane you watched has cleared. Listen for its airport name.","clear of Runway 30 on Alfa Two");
      depart(call,{moves:[moving("visitor",westRamp)],cue:"Check both approaches and the runway before departure."});
    }),
  field("where-on-downwind","A pilot asks where you are",county,"dw_30","Traffic",busy,
    "position request say position where are you downwind abeam numbers short report ready aircraft runway",
    "Another pilot needs a more precise location. Say where you are now, even if it changed while they were speaking. Leave the decision to take off to that pilot.",
    ({traffic,call})=>{
      const other=traffic("hs_30",visitors);
      midfieldStop(call,{path:["close_abeam"]});
      other("Now you’re abeam the approach end. A pilot at the hold line asks for your position.","holding short Runway 30, aircraft on downwind, say position");
      call("Update your position abeam the numbers on right downwind. The airplane at the hold line will wait.",
        "right downwind abeam the numbers Runway 30, full stop",
        {keywords:[downwind,item("Abeam","abeam|beside the numbers|by the numbers|next to the numbers"),landing],forbid:[...noStop,"midfield","base","final","go ahead"]},{
          study:["Abeam the numbers","Abeam numbers"],goal:"Right downwind abeam the numbers, full stop.",path:toBase});
      fullBase(call);
      fullFinal(call);
    }),
  field("waiting-backtaxi","Wait while a pilot back-taxis",twin,"hs_30","Traffic",busy,
    "back taxi runway occupied holding short alpha two runway landing rolling back departure",
    "A pilot moving back along the runway still occupies it. Stay behind the hold line until the airplane is clear. Check for arrivals again before taking the runway.",
    ({traffic,call})=>{
      const back=traffic("back_30",visitors);
      back("You’re at the hold line. Listen to the airplane on the runway.","back taxiing Runway 30 to Alfa Two");
      call("The other airplane needs the runway to taxi back. Let the pilot know you’ll wait.",
        "holding short Runway 30",{keywords:[wait],forbid:noRoll},{
          study:["Runway occupied","Back-taxi ahead"],goal:"Hold short while the runway is occupied.",
          moves:[moving("visitor",["rwy_30_ex","clear_mid"])],cue:"Keep the returning airplane in view."});
      back("Listen for the exit and verify the runway is clear.","clear of Runway 30 on Alfa Two");
      depart(call,{moves:[moving("visitor",westRamp)],cue:"Look both ways before entering."});
    }),
  field("one-more-circuit","A departure becomes a return",county,"hs_30","Departures",busy,
    "departure instructor changed plan return pattern crosswind rejoin landing precautionary full stop straight out",
    "You told traffic you were leaving. Tell them when the plan changes. Include the leg you’re turning onto so pilots know where to look for you.",
    ({call})=>{
      depart(call,{path:takeoff.slice(0,4)});
      call("In the climb your instructor cancels the trip. The pattern is clear. You’ve started a right crosswind turn to come back and land.",
        "turning right crosswind Runway 30, full stop",
        {keywords:[item("Right crosswind","right crosswind|right hand crosswind"),landing],forbid:["departing","leaving","straight out","downwind",...noStop]},{
          study:["Plans changed","Return to land"],goal:"Returning on right crosswind for a full stop.",path:["cross_30","early_dw_30","dw_30"]});
      midfieldStop(call);
      fullBase(call);
      fullFinal(call);
    }),
  field("back-in-the-air","Touch-and-go ahead of you",county,"hs_30","Traffic",busy,
    "holding short watching traffic touch and go plane taking off on the go separate wake departure",
    "A touch-and-go can put an airplane directly ahead of you after it lands. Wait for safe spacing, consider wake turbulence and check for other arrivals before departing.",
    ({traffic,call})=>{
      const ahead=traffic("short_fin",visitors);
      ahead("You’re holding for a landing. Listen for what the other pilot will do next.","short final Runway 30, touch and go");
      holdingForArrival(call,{moves:[moving("visitor",["rwy_30_td","rwy_30_mid","rwy_30_rot","upwind_30"],7800)],
        cue:"The airplane touches down and takes off again. Allow room for the climb."});
      ahead("The airplane ahead is airborne. Listen for the pilot’s departure plan.","on the go Runway 30, departing straight out");
      startLap(call,{moves:[moving("visitor",["dep_axis","dep_straight"],5000)],cue:"You’ve verified adequate spacing and checked final."});
      crosswind(call);
    }),
  field("vacate-before-message","No gap until you’ve cleared",twin,"base_30","Pattern",busy,
    "blocked frequency busy missed final cannot talk call late report current position after landing clear taxiway alpha three",
    "If you cannot fit in a call, keep flying. A belated final call from a taxiway would give other pilots the wrong picture. Report your current position as soon as practical.",
    ({traffic,call})=>{
      const other=traffic("hs_30",visitors);
      fullBase(call,{path:["final_30","short_fin","rwy_30_td","rwy_30_a3","clear_a3"],study:["Before the landing","Right base","You’re on right base for a full stop. Make your report while there’s a gap."]});
      other("The frequency stayed busy through final. You’ve landed and turned off. Listen to the pilot waiting at the runway.","holding short Runway 30");
      thirdExit(call);
    }),
  field("leave-practice","Coming home from maneuvers",county,"practice_back","Arrivals",basic,
    "student practice area six miles inbound returning join forty five to downwind left traffic touch and go",
    "After training nearby, you may already be inside ten miles. Give your actual position and altitude as soon as practical. Update your entry and landing plan as you join.",
    ({call,run})=>{
      run.altitudeOverride.approaching_45=1000;
      call("You’re already six miles northeast at 2,500 feet after practice. Announce your return for a touch-and-go on right traffic.",
        "six miles northeast, two thousand five hundred, inbound for right downwind Runway 30, touch and go",
        {keywords:[position(6,"northeast"),downwind,touch],altitude:2500,forbid:["full stop","departing","outbound"]},{
          study:["Returning","6 NM inbound"],goal:"6 miles northeast, 2,500 feet. Right downwind, touch-and-go.",path:["outer_45","approaching_45"]});
      call("Now level at pattern altitude, announce the 45° entry and touch-and-go.",
        "on the forty-five for right downwind Runway 30, touch and go",{patternEntry:"diagonal",keywords:[downwind,touch],forbid:["full stop","base","final"]},{
          study:["At the 45°","45° to downwind"],path:["entry_45","dw_30"],goal:"On the 45° for right downwind. Touch-and-go."});
      call("You’ve joined the pattern. Announce where you are now, beside midfield.",
        "midfield right downwind Runway 30, touch and go",{keywords:[midfield,downwind,touch],forbid:["full stop","entering","base","final"]},{
          study:["Established","Touch-and-go"],path:toBase,goal:"Midfield right downwind. Touch-and-go."});
    }),
  field("missed-approach-ahead","A practice approach goes missed",twin,"dw_30","Traffic",busy,
    "instrument approach practice missed traffic on short final going around low approach spacing sequence",
    "An airplane on an instrument approach can climb out without landing. Use the position you see and the latest call to decide when you have room to turn base.",
    ({traffic,call})=>{
      const other=traffic("short_fin",[bonanza,cirrus]);
      other("You have the practice traffic in sight. Listen for the pilot’s plan.","short final Runway 30, low approach");
      call("You’ll extend right downwind to follow the airplane on short final. Announce the extra spacing.",
        "extending right downwind Runway 30 for traffic on final",
        {keywords:[downwind,item("Extend","extending|extend|lengthening"),item("Traffic","traffic|following|to follow|behind|for the airplane|for the aircraft|for the bonanza|for the cirrus")],forbid:["base","number one"]},{
          study:["Give room","Extend downwind"],path:["dw_30_ext","extend_30"],goal:"Extend right downwind for the other airplane.",
          moves:[moving("visitor",["low_30","upwind_30"],6900)],cue:"Watch for the climb. The airplane will not stop on the runway."});
      other("The practice flight is climbing straight ahead. You have room to turn.","going around Runway 30, straight out");
      fullBase(call,{path:["wide_base_30","final_30_2mi"],moves:[moving("visitor",["dep_axis","dep_straight"])],cue:"Follow the departing airplane with your eyes."});
      call("You’re on a two-mile final. Report the distance and a full stop.",
        "two mile final Runway 30, full stop",{reportFinal:2,keywords:[landing],forbid:[...noStop,"turning base"]},{
          study:["Long final","2 NM · full stop"],path:["final_30",...touchdown],goal:"Two-mile final, full stop."});
    }),
  field("practice-stop","Make a full stop after a low approach",county,"final_30","Pattern",busy,
    "low approach low pass right closed traffic another circuit next landing full stop practice",
    "A low approach keeps you airborne. Make that plan clear before passing over the runway. Tell the next arrival that you’re staying in the pattern and then update your landing plan.",
    ({call})=>{
      call("You’ve checked for other traffic. Announce final for a low approach, then another circuit.",
        "final Runway 30, low approach, remaining in the pattern",{keywords:[final,item("Low approach","low approach|low pass"),closed],forbid:["touch and go","full stop","stop and go","departing"]},{
          study:["This pass","Low approach"],path:["short_fin","low_30","upwind_30","cross_30"],goal:"Low approach, staying in the pattern."});
      crosswind(call);
      midfieldStop(call);
      fullBase(call);
      fullFinal(call);
      off(call);
    })
];

// The first report is about the aircraft's present position. A later
// report can name a runway or a pattern leg that was uncertain at first.
const fromTen=["practice_back","outer_45","approaching_45"];
const localFull=["touch and go","stop and go","departing","outbound","low approach"];
const joining=(call,path=["entry_45","dw_30"],options={})=>call(
  "You’re level at pattern altitude. You’ve checked for traffic on both sides. Report the 45° entry and full stop.",
  "on the forty-five for right downwind Runway 30, full stop",
  {patternEntry:"diagonal",keywords:[downwind,landing],forbid:[...localFull,"base","final","midfield"]},{
    study:["Join the 45°","45° entry"],path,goal:"Join right downwind on the 45° for a full stop.",...options});
function toParking(call){
  midfieldStop(call);
  fullBase(call);
  fullFinal(call);
  off(call,{path:westRamp,study:["To parking","Clear on A2"]});
}
const onTheGo=item("On the go","on the go|on departure|after the touch and go|departing|climbing out|upwind");
const directionOut=item("Straight out","straight out|straight ahead|straight departure");
export const fieldJourneys=[
  field("county-home","Ten miles out to the FBO",county,"inbound_ne","Arrivals",basic,
    "inbound first call outside pattern southeast 10 miles at altitude 45 to left downwind base final full stop taxi clear to parking",
    "Start with a position other pilots can picture. Update it as you enter the pattern. Keep the landing and the exit separate. Your last report comes after the entire airplane has crossed the hold marking.",
    ({call,run})=>{
      run.altitudeOverride.inbound_ne=2500;
      run.altitudeOverride.approaching_45=1000;
      call("You’ve listened to the weather and traffic. You’re ten miles northeast at 2,500 feet. Announce a full stop using right downwind.",
        "ten miles northeast, two thousand five hundred, inbound for right downwind Runway 30, full stop",
        {keywords:[position(10,"northeast"),downwind,landing],altitude:2500,forbid:localFull},{
          study:["First report","10 NM northeast"],path:fromTen,goal:"10 miles northeast, 2,500 feet. Right downwind for a full stop."});
      joining(call);
      toParking(call);
    }),
  field("twin-overhead","Across midfield to parking",twin,"far_side","Arrivals",busy,
    "arrival from opposite side southwest crossing midfield turn teardrop to the 45 right traffic through full stop and parking",
    "On this flight the light-aircraft pattern is at 1,000 feet. Cross at 1,500 feet, look for higher traffic and fly well beyond the pattern. Descend clear of the pattern, level off and check the 45° again before turning in.",
    ({call,traffic,options})=>{
      const returning=options.returning;
      const miles=returning?10:8;
      const distance=returning?"ten":"eight";
      if(returning){
        const other=traffic("dw_30",[skyhawk,cherokee]);
        other("You’re ten miles southwest. Listen for pattern traffic on Twin Star CTAF.",
          "midfield right downwind Runway 30, full stop");
      }
      call(`You’re ${miles} miles southwest at 2,500 feet. Announce your position and plan to overfly midfield for a full stop.`,
        `${distance} miles southwest, two thousand five hundred, inbound to overfly midfield Runway 30, full stop`,
        {altitude:2500,keywords:[position(miles,"southwest"),item("Overhead plan","overfly|overhead|cross above|cross midfield|teardrop"),landing],
          forbid:[...localFull,"direct midfield","at pattern altitude","on final"]},{
          study:["Opposite side",miles+" NM southwest"],path:["approach_high","midfield_over"],
          goal:miles+" miles southwest at 2,500. Overhead entry, full stop.",
          ...(returning&&{moves:[moving("visitor",["dw_30_ext","base_30","final_30",...touchdown],8700)],
            cue:"Watch the airplane on downwind turn base and clear the runway."})});
      call("You’re crossing above midfield at 1,500 feet. Tell the pattern how you’ll come back to join right downwind.",
        "crossing midfield at one thousand five hundred, teardrop for right downwind Runway 30",
        {patternEntry:"overhead",altitude:1500,keywords:[downwind],forbid:["direct midfield","touch and go","left traffic"]},{
          study:["Over midfield","Above traffic"],path:["beyond_pattern","tear_level","tear_return","entry_45"],
          ...(returning&&{moves:[{...moving("visitor",westRamp),removeOnDone:true}],cue:"Check for traffic before descending outside the pattern."}),
          goal:"Overhead at 1,500. Teardrop for right downwind."});
      joining(call,["dw_30"]);
      toParking(call);
    }),
  field("runway-undecided","No runway selected yet",twin,"inbound_ne","Arrivals",basic,
    "light variable wind no runway in use quiet CTAF no traffic inbound ten miles no reply listen windsock landing",
    "When you haven’t selected a runway, you can still announce your position, altitude and intention to land. Listen for specific traffic, check the wind and look outside. A quiet frequency doesn’t tell you the runway is clear.",
    ({call,run,traffic})=>{
      run.altitudeOverride.inbound_ne=2500;
      run.altitudeOverride.approaching_45=1000;
      call("The wind is light and variable. You haven’t chosen a runway. Report ten miles northeast, 2,500 feet, inbound to land.",
        "ten miles northeast, two thousand five hundred, inbound for landing",
        {...noRunway,altitude:2500,keywords:[position(10,"northeast"),item("Landing","inbound for landing|inbound to land|landing|full stop|to land")],
          forbid:["runway","downwind","base","final","departing","outbound"]},{
          study:["First report","10 NM northeast"],goal:"Give your position, altitude and intent to land.",path:["practice_back"]});
      const other=traffic("upwind_30",visitors);
      const heard=other("A pilot has just departed. Check the runway number against the wind and what you see.","on the go Runway 30, departing straight out");
      heard.stageTraffic=run.initialTraffic.splice(0);
      call("Runway 30 fits the wind and the observed flow. You’re six miles northeast at 2,500 feet. Update your entry plan.",
        "six miles northeast, two thousand five hundred, inbound for right downwind Runway 30, full stop",
        {altitude:2500,keywords:[position(6,"northeast"),downwind,landing],forbid:localFull},{
          study:["Choose the runway","6 NM northeast"],goal:"6 miles northeast at 2,500. Right downwind and full stop.",
          moves:[moving("visitor",["dep_axis","dep_straight"])],cue:"Find the traffic leaving straight out.",path:["outer_45","approaching_45"]});
      joining(call);
      midfieldStop(call);
    }),
  field("ask-on-entry","Another airplane on the 45°",twin,"practice_back","Traffic",busy,
    "two arrivals same entry inbound 45 how far out say position traffic on diagonal ask distance wait outside",
    "A specific question helps two airplanes sort out their spacing. Name the traffic you need to locate, include your own position and listen for the answer. Keep looking for aircraft that never make a call.",
    ({call,traffic,run})=>{
      run.altitudeOverride.approaching_45=1000;
      const lead=traffic("entry_45",visitors);
      lead("You are inbound from the northeast. Another pilot mentions the same entry without a distance.","on the forty-five for right downwind Runway 30, full stop");
      call("You’re six miles northeast at 2,500 feet. Tell the other arrival where you are and ask the pilot on the 45° for a position.",
        "six miles northeast, two thousand five hundred, inbound Runway 30, traffic on the forty-five, say position",
        {altitude:2500,keywords:[position(6,"northeast"),item("Which traffic","45|forty five"),item("Position request","say position|how far|what s your position|say distance|where are you")],
          forbid:["departing","clear of","cleared to land"]},{
          study:["Who’s ahead?","6 NM northeast"],goal:"6 miles northeast at 2,500. Ask the pilot on the 45° where they are.",path:["outer_45"],
          moves:[moving("visitor",["dw_30"])],cue:"Watch for the airplane joining ahead of you."});
      lead("The other pilot reports midfield. You see the airplane and have room to follow.","midfield right downwind Runway 30, full stop");
      call("You see the airplane ahead. Announce that you’ll follow it onto right downwind for a full stop.",
        "traffic in sight, following for right downwind Runway 30, full stop",
        {keywords:[item("Visual contact","traffic in sight|have the traffic|traffic in view|traffic is in sight"),item("Follow","follow|following|behind"),downwind,landing],
          forbid:[...localFull,"negative","not in sight","looking"]},{
          study:["Follow visually","Traffic ahead"],goal:"Traffic in sight. Follow for right downwind and a full stop.",
          path:["approaching_45"],moves:[moving("visitor",["dw_30_ext","base_30","final_30",...touchdown],8800)],cue:"Give the airplane ahead room to land."});
      joining(call,["entry_45","dw_30"],{moves:[moving("visitor",westRamp)],cue:"Look for other traffic on downwind."});
    }),
  field("late-base","No gap until base",county,"base_30","Pattern",basic,
    "missed downwind blocked busy shared frequency delayed position report only now on base short compact radio calls",
    "Give the position you’re in now. A late downwind call can make someone search the wrong part of the pattern. Fly the airplane and wait for a gap before speaking.",
    ({traffic,call})=>{
      const other=traffic("hs_30",visitors);
      other("A long exchange kept you from making your downwind call. Traffic is waiting at the hold line.","holding short Runway 30 for landing traffic");
      fullBase(call,{study:["First gap","On base now"],goal:"Your first chance to speak is on right base. Full stop."});
      fullFinal(call);
      off(call,{path:westRamp,goal:"Past the line at Alpha 2. Tell traffic you’re clear."});
    }),
  field("touch-and-depart","Straight out after a touch-and-go",twin,"base_30","Departures",busy,
    "leave the pattern depart after landing touch and go straight out on the go final intentions crosswind",
    "The aircraft waiting to depart needs to know whether you’ll stop or climb again. Say touch-and-go on base and final. If it helps the traffic picture, make a short update on the climb.",
    ({call,traffic})=>{
      const other=traffic("hs_30",visitors);
      other("The pilot at the hold line asks about your plans.","holding short Runway 30, traffic on base, say intentions");
      call("You’re on right base for a touch-and-go and plan to leave straight out. Answer the waiting pilot.",
        "right base Runway 30, touch and go, departing straight out",
        {keywords:[base,touch,directionOut],forbid:["full stop","closed traffic","staying in the pattern"]},{
          study:["Intentions","Touch-and-go"],goal:"Right base. Touch-and-go, then straight out.",path:["final_30"]});
      call("You’re established on final. Repeat that this is a touch-and-go.",
        "final Runway 30, touch and go",{keywords:[final,touch],forbid:["full stop","going around","closed traffic"]},{
          study:["On final","Touch-and-go"],goal:"Final for a touch-and-go.",path:["short_fin","rwy_30_td","rwy_30_mid","rwy_30_rot","upwind_30"]});
      call("You’re climbing safely. Update the pilot who asked about your departure.",
        "on the go Runway 30, departing straight out",{keywords:[onTheGo,directionOut],forbid:["closed traffic","crosswind","staying in the pattern","going around"]},{
          study:["On the go","Leaving straight"],goal:"On the go, straight out.",path:["dep_axis","dep_straight"]});
    }),
  field("room-on-upwind","Leave space before crosswind",county,"upwind_30","Traffic",busy,
    "departure extend upwind runway heading pattern spacing behind traffic climbing out delay crosswind",
    "The airplane ahead turns crosswind before you do. Keep it in sight. A short update explains why you’re still flying straight. Report the actual turn when there’s room.",
    ({traffic,call})=>{
      const other=traffic("cross_30",visitors);
      other("You are climbing straight ahead. The airplane you are following has turned crosswind.","right crosswind Runway 30, staying in the pattern");
      call("You see the traffic ahead. You have room to extend the departure leg briefly for spacing. Announce the extension.",
        "extending upwind Runway 30 for spacing",
        {keywords:[item("Extend upwind","extending upwind|extend upwind|extending the upwind|extending departure|extending the departure|continuing upwind|longer upwind")],
          forbid:["leaving","departing straight out","turning","base","downwind"]},{
          study:["Climbing","Extend upwind"],goal:"Extend upwind for spacing. Stay in the pattern.",path:["long_upwind","late_cross_30"],
          moves:[moving("visitor",["early_dw_30","dw_30"])],cue:"Watch the airplane ahead turn downwind."});
      other("You’ve now turned crosswind with comfortable spacing. The airplane ahead is midfield.","midfield right downwind Runway 30, full stop");
      call("Announce your current leg and full-stop plan.",
        "right crosswind Runway 30, full stop",{keywords:[item("Right crosswind","right crosswind|right hand crosswind"),landing],forbid:[...noStop,"departing","base"]},{
          study:["Turn made","Right crosswind"],goal:"Right crosswind for a full stop.",path:["early_dw_30","dw_30"],
          moves:[moving("visitor",["dw_30_ext","base_30","final_30",...touchdown],8200)],cue:"Keep the aircraft ahead in sight as it lands."});
      midfieldStop(call,{moves:[moving("visitor",westRamp)],cue:"Check for traffic on final before the base turn."});
    }),
  field("full-stop-return","Full stop and taxi back",county,"final_30","Taxi",basic,
    "full stop landing taxi back for another departure return to runway via alpha parallel taxiway instead of backtaxi",
    "Once clear of the runway, you’re taxiing back on Alpha. The word back-taxi would put you on the runway in other pilots’ minds. Check both directions again before the next departure.",
    ({call})=>{
      fullFinal(call);
      off(call,{path:["twy_a_mid"],goal:"Report clear on Alpha 2 before turning onto Alpha."});
      call("You’ve turned onto Alpha for another departure. Tell traffic you’ll stay on the parallel taxiway.",
        "taxiing back to Runway 30 via Alfa",
        {taxiways:["A"],taxiCritical:true,keywords:[item("Taxi back","taxi back|taxiing back|taxi to|taxiing to|returning to")],forbid:["back taxi","backtaxi",...noRoll]},{
          study:["On Alpha","Taxi back"],goal:"Taxi back to Runway 30 via Alpha.",path:["twy_a_a3","twy_a_e","hs_30"]});
      depart(call);
    }),
  field("go-around-plan","A go-around becomes a full stop",twin,"final_30","Pattern",busy,
    "go around unstable approach gust full stop return to downwind final pattern intent touch and go training",
    "When an approach becomes unstable, fly the go-around. Make a brief call when workload allows. Once established in the pattern again, update the landing plan for anyone who heard the original touch-and-go.",
    ({call})=>{
      call("You’re turning final for a touch-and-go. Make your position report.",
        "final Runway 30, touch and go",{keywords:[final,touch],forbid:["full stop","go around","going around","base"]},{
          study:["Original plan","Touch-and-go"],goal:"Final for a touch-and-go.",path:["short_fin"]});
      call("A gust unsettles the approach. You’ve started a go-around. Fly first, then make a short call.",
        "going around Runway 30",{ctafGoAround:true,keywords:[going],forbid:[...noLand,"departing straight out"]},{
          study:["Unstable","Go around"],goal:"Go around. Keep it brief.",path:["low_30","upwind_30","cross_30"]});
      call("You’re back on right crosswind. The next landing will be a full stop. Update the pattern.",
        "right crosswind Runway 30, full stop",{keywords:[item("Right crosswind","right crosswind|right hand crosswind"),landing],forbid:[...noStop,"departing","base"]},{
          study:["Returning","Right crosswind"],goal:"Right crosswind, now full stop.",path:["early_dw_30","dw_30"]});
      toParking(call);
    }),
  field("occupied-warning","Warn an arrival about the runway",twin,"hs_30","Traffic",["hard"],
    "runway occupied warn traffic on final safety alert factual warning report still on runway aircraft holding short",
    "State what you can see, including the runway number. The arriving pilot decides how to fly the approach. Stay behind the hold line while the runway is occupied and check the entire traffic picture again before moving.",
    ({call,track,traffic})=>{
      track("rwy_30_mid",[bonanza,cirrus],"rolling");
      const inbound=traffic("final_30",visitors);
      inbound("You’re holding short. You see an airplane still on the runway as another pilot calls final.","final Runway 30, full stop");
      call("Warn the arrival that Runway 30 is occupied. Keep your own airplane behind the line.",
        "traffic still on Runway 30",
        {keywords:[item("Hazard","occupied|traffic on the runway|traffic on runway|aircraft on runway|aircraft on the runway|plane on the runway|still on")],
          forbid:["unoccupied","not occupied","clear of","runway clear","taking","entering","landing clearance"]},{
          study:["Still occupied","Warn traffic"],goal:"Report the occupied runway.",
          moves:[moving("rolling",["rwy_30_ex","clear_mid"],5100),moving("visitor",["short_fin","low_30","upwind_30"],6100)],
          cue:"The arrival goes around. Stay clear of the runway."});
      inbound("The arrival is climbing back into the pattern. The other aircraft is clear.","going around Runway 30, staying in the pattern");
      call("You’ve decided to wait for more spacing. Let the pilot going around know you’ll stay short.",
        "holding short Runway 30",{keywords:[wait],forbid:noRoll},{
          study:["Give it room","Stay short"],goal:"Hold short while the aircraft climbs away.",
          moves:[moving("rolling",westRamp),moving("visitor",["cross_30","early_dw_30","dw_30"])],cue:"Keep the aircraft on downwind in sight."});
    })
];
