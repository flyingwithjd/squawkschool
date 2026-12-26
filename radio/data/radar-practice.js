import {practice,item,moving,position} from "./practice-kit.js?v=87a5d70b4a";
import {cherokee,skyhawk} from "./traffic.js?v=87a5d70b4a";
import {departureAssignment} from "./regional.js?v=87a5d70b4a";

const service="AIM 4-1-15 · AIM 4-1-18";
const contact="AIM 4-2-3 · AIM 4-2-4";
const beacon="AIM 4-1-20 · JO 7110.65 5-2";
const radar=(config,script)=>practice({topic:"Radar",airportId:"KSQR",station:"approach",start:"radar_east",established:true,ref:service,...config},script);
const request=item("Flight following","flight following|radar service|traffic advisories|radar advisories|vfr advisories","Ask for VFR flight following so the controller knows what service you want.");
const destination=item("Destination","butler county|butler|kilo sierra quebec alpha|ksqa","Say where you’re going. Your destination is Butler County.");
const squawkVfr=item("VFR code","squawk vfr|squawk v f r|squawk 1200","Confirm you’re going back to the standard VFR code for this flight.");
const code=n=>item("Squawk "+n,"squawk "+n+"|"+n,"Read back the four digits in the order issued.");
const noCancel=["cancel","negative","unable","not requesting","no flight following","terminate","terminating"];
const affirmative=item("Acknowledge","roger|wilco|affirm|affirmative|understand|copy|copied|thanks|thank you");
const resume=item("Own navigation","own navigation|on course|resume navigation|resuming navigation|direct butler|wilco|roger","Acknowledge that the radar vector has ended.");
const release="radar service terminated, squawk VFR, frequency change approved";
const resumeCourse="resume own navigation";
const trafficPath=[moving("visitor",["traffic_abeam","traffic_past"],6200)];

function assignCode({reply},n) {
  reply("Read back your assigned transponder code.",
    "squawk "+n,{keywords:[code(n)],forbid:["ident","cancel","unable","not changing"]},{
      path:["radar_fix"],answer:"radar contact, one five miles east of Squawk Regional",
      coach:"Repeat the code digit by digit. Use IDENT only if ATC asks."
    });
}

export const radarPractice=[
  radar({id:"copy-code",title:"Copy the departure frequency and squawk",station:"ground",
    start:"ramp",topic:"Departures",ref:"AIM 3-2-4 · AIM 4-2-3 · AIM 4-1-20",
    find:"repeat say again squawk code transponder departure frequency missed number ground ready flight following",
    why:"You’re still on Ground. Set the transponder code and put Departure in standby. Wait for the handoff before switching."},
    ({hear,reply})=>{
      hear("You’re parked on the ramp. Ground has your taxi request and will give you two numbers for the flight.",departureAssignment.line);
      reply("Read back both numbers. If you missed one, ask Ground to repeat that part.",departureAssignment.response,departureAssignment.spec,{
        goal:"Copy the departure frequency and code. Stay on Ground.",
        coach:"Try “say again squawk” or “say again departure frequency” with your ID. The frequency is for later."
      });
    }),
  radar({id:"new-service",title:"Leaving Tower for flight following",airportId:"KSQM",station:"tower",
    start:"delta_out",levels:["medium","hard"],ref:"AIM 4-1-15 · AIM 4-2-3 · AIM 4-2-4",
    find:"frequency change approved leaving class D delta transition new service handoff flight following request traffic advisories squawk code",
    why:"Tower released you from its frequency. Nobody arranged flight following. Use the published Approach frequency, make a fresh call with your full ID and ask for the service."},
    ({hear,reply,tune,call})=>{
      hear("You’ve flown through the Delta. You’d like VFR flight following to Butler County. Your chart shows Liberty Approach on 124.6.",
        "frequency change approved");
      reply("Acknowledge Tower’s release before changing frequency.",
        "frequency change approved",
        {keywords:[item("Acknowledge release","frequency change|change approved|switching|changing frequency|roger|thank you|thanks|good day|see ya")],
          forbid:["squawking","radar contact","negative","unable","remaining with you","request flight following"]},{
          goal:"You’re clear of the Delta. You’d like radar advisories to Butler County.",
          coach:"You’re free to change frequencies. Your next call will be a new request."
        });
      tune("approach");
      call("Tune Liberty Approach on 124.6. Ask for VFR flight following to Butler County. You’re six miles north of Liberty Municipal at 2,000 feet.",
        "six miles north of Squawk Regional, two thousand, VFR to Butler County, request flight following",
        {altitude:2000,keywords:[position(6,"north"),destination,request],forbid:[...noCancel,"radar contact"]},{
          goal:"Liberty Approach 124.6. Six miles north of Liberty Municipal at 2,000 feet MSL. Request advisories to Butler County.",
          answer:"Squawk Approach, squawk five one four two",
          coach:"Start again with the new facility and full callsign, even if Tower used the last three."
        });
      reply("Confirm your new transponder code.","squawk five one four two",
        {keywords:[code("5142")],forbid:["ident","cancel","negative","unable"]},{
          path:["delta_away"],answer:"radar contact, eight miles north of Squawk Regional"
        });
    }),
  radar({id:"departure-check",title:"Check in while climbing",station:"tower",start:"upwind_28r",topic:"Departures",
    levels:["medium","hard"],ref:"AIM 4-2-4 · AIM 5-3-1",
    find:"contact departure leaving climbing to passing through for altitude check in handoff westbound radar service",
    why:"State the altitude you’re passing and where you’ll level off. “Climbing to” separates the two numbers and lets Departure check what the radar shows. Check in with your full ID on the new frequency."},
    ({hear,reply,tune,call})=>{
      hear("You’ve just departed Runway 28R. You have a discrete code and an assigned altitude of 4,500 feet.",
        "contact Squawk Departure one two five point two");
      reply("Acknowledge the frequency before switching.","Departure, 125.2",
        {freq:"125.2",forbid:["ground","approach","monitor","negative"]},{
          path:["dep_ahead"],goal:"Westbound. Assigned 4,500 feet MSL."
        });
      tune("departure");
      call("Check in with Departure. You’re leaving 1,200 feet for your assigned 4,500 feet. Report both.",
        "leaving one thousand two hundred, climbing to four thousand five hundred",
        {climbReport:{leaving:1200,target:4500}},{
          goal:"Climbing through 1,200 feet MSL. Assigned 4,500 feet.",
          coach:"Say the altitude you’re leaving first, then the altitude you’re climbing to.",
          answer:"Squawk Departure, radar contact, proceed on course",path:["dep_west"]
        });
      reply("Acknowledge the routing instruction.","on course",
        {keywords:[resume],forbid:["unable","negative","not proceeding","holding"]},{
          goal:"Westbound departure.",path:["departing_west"]
        });
    }),
  radar({id:"squawk-ident",title:"A corrected code and IDENT",levels:["medium"],ref:"AIM 4-1-20 · JO 7110.65 5-3-3",
    find:"squawk code ident transponder correction verify altitude radar contact check altitude read back say destination flight following",
    why:"“Correction” replaces the first code. Repeat the four digits of the new code. Press IDENT only when asked. The next check compares your altitude report with the controller’s readout."},
    ({hear,reply})=>{
      hear("You’re en route to Butler County and requested flight following. Listen all the way through the assignment.",
        "squawk four one seven two, correction, four one two seven and IDENT");
      reply("Read back the assigned code. The simulator handles the transponder.",
        "squawk 4127 and ident",{keywords:[code("4127")],forbid:["negative","unable","not changing","cancel","no ident"]},{
          path:["radar_fix"],answer:"radar contact, one five miles east of Squawk Regional, verify altitude",
          coach:"The correction replaces the earlier digits. ATC asked for IDENT, so you’d press it after setting the code."
        });
      reply("Your altimeter reads 4,500 feet. Answer the controller’s question.",
        "four thousand five hundred",{altitude:4500,forbid:["leaving","climbing","descending","request","negative"]},{
          goal:"Level at 4,500 feet MSL.",answer:"say destination"
        });
      reply("You’re flying to Butler County. Give just the information requested and your ID.",
        "Butler County",{keywords:[destination],forbid:["twin star","international","regional","negative"]},{
          goal:"VFR to Butler County.",answer:"roger",
          coach:"You’ve already established contact. There’s no need to repeat the entire request."
        });
    }),
  radar({id:"traffic-update",title:"From looking to traffic in sight",topic:"Traffic",levels:["easy","medium"],
    ref:"AIM 4-1-15 · PCG Negative Contact, Traffic in Sight",
    find:"no joy negative contact looking for traffic traffic in sight visual traffic advisory ADS B spotted opposite direction follow up",
    why:"The traffic symbol gave you somewhere to look. Only the second report tells ATC you’ve seen the aircraft outside. Keep tracking it until it’s clear."},
    ({hear,track,reply,update})=>{
      const aircraft=track("traffic_high",[cherokee,skyhawk]);
      hear("You’re talking to Approach. Your traffic display shows a target to the left.",
        "traffic eleven o’clock, six miles, eastbound, "+aircraft.short+", five thousand five hundred, report in sight");
      reply("You’ve looked outside and haven’t spotted the aircraft yet. Answer Approach.",
        "negative contact",{trafficReport:"unseen",trafficType:aircraft.short},{
          goal:"Target on your display. No visual contact.",
          also:"looking for traffic",path:["radar_scan"],moves:[moving("visitor",["traffic_closer"],3200)],
          cue:"Look left and above you for the approaching aircraft."
        });
      update("You’ve now positively identified the reported aircraft through the windshield. Update Approach.",
        "traffic in sight",{trafficReport:"sighted",trafficType:aircraft.short},{
          goal:"You can now see the reported aircraft outside.",answer:"roger",
          path:["radar_fix"],moves:trafficPath,cue:"Keep the aircraft in sight as it passes to your left.",
          coach:"You can call back as soon as you see the aircraft. There’s no need to wait for a second advisory."
        });
    }),
  radar({id:"flight-following",title:"Pick up VFR flight following",start:"radar_east",established:false,
    levels:["easy","medium"],find:"request flight following services VFR advisories call up first call position altitude destination code squawk radar contact",
    why:"When the frequency is busy, a short call-up gives the controller time to respond. Then give your type, position, altitude, destination and request. Flight following depends on workload. Keep scanning."},
    kit=>{
      const {call,reply}=kit;
      call("You’re westbound for Butler County. The frequency is busy. Make a short first call to request VFR flight following.",
        "VFR request",{keywords:[item("Open the request","vfr request|request|requesting|flight following|traffic advisories|radar advisories")],forbid:noCancel},{
          goal:"VFR to Butler County. Request flight following on a busy frequency.",
          answer:"Squawk Approach, go ahead",
          also:"request flight following",coach:"Lead with the facility and full callsign. A short “VFR request” gives the controller room to respond."
        });
      reply("Give your position 20 miles east of Squawk Regional, 4,500 feet, destination Butler County and the service you want.",
        "twenty miles east of Squawk Regional, four thousand five hundred, VFR to Butler County, request flight following",
        {altitude:4500,keywords:[position(20,"east"),destination,request],forbid:noCancel},{
          goal:"20 miles east of Squawk Regional, 4,500 feet MSL. VFR to Butler County. You want flight following.",
          answer:"squawk four two six three",
          coach:"Your aircraft name supplies the type here. If ATC asks for the exact model, include it."
        });
      assignCode(kit,"4263");
    }),
  radar({id:"single-call-following",title:"A quiet frequency, one call",established:false,levels:["medium"],
    find:"flight following one call VFR to Butler County traffic advisories radar squawk",
    why:"With room on the frequency, put the request in one call. Include enough information for ATC to find your target and know where you’re going."},
    kit=>{
      kit.call("Make one call for flight following to Butler County. You’re 20 miles east of Squawk Regional at 4,500 feet.",
        "twenty miles east of Squawk Regional, four thousand five hundred, VFR to Butler County, request flight following",
        {altitude:4500,keywords:[position(20,"east"),destination,request],forbid:noCancel},{
          goal:"20 miles east of Squawk Regional, 4,500 feet MSL. VFR flight following to Butler County.",
          answer:"Squawk Approach, squawk five one four two"
        });
      assignCode(kit,"5142");
    }),
  radar({id:"following-unavailable",title:"Too busy for flight following",established:false,levels:["easy","medium"],
    find:"workload unable advisory service flight following denied no radar service request busy try again",
    why:"ATC may be too busy to provide VFR advisories. Plan around that possibility. You’re still responsible for navigation, traffic and staying clear of airspace that requires communication or clearance."},
    ({call,reply})=>{
      call("Make a brief call to ask for flight following. You’re outside the Class C and can continue VFR without it.",
        "request VFR flight following",{keywords:[request],forbid:noCancel},{
          goal:"VFR, outside Class C. Ask for flight following.",
          answer:"Squawk Approach, unable flight following due to workload"
        });
      reply("Acknowledge that the service isn’t available.",
        "roger, thanks",{keywords:[affirmative],forbid:["radar contact","squawking","cleared","requesting","negative"]},{
          path:["radar_north"],coach:"There’s no code assignment or radar service to read back. A short acknowledgment with your ID is enough."
        });
    }),
  radar({id:"cancel-following",title:"Cancel flight following",levels:["easy","medium"],
    find:"radar service terminated request cancel flight following squawk 1200 VFR code frequency change drop advisories",
    why:"Tell ATC before leaving the frequency. A release from radar service ends the advisories. It doesn’t close a VFR flight plan you filed separately."},
    ({update,reply})=>{
      update("You’re clear of the Class C. Tell Approach you’d like to end flight following and change frequencies.",
        "request to cancel flight following",
        {keywords:[item("End flight following","cancel flight following|cancel radar|cancel advisories|terminate flight following|terminate radar|cancel traffic advisories|frequency change|change frequency")],
          forbid:["flight plan","switching now","squawking","negative","not ready"]},{
          goal:"Outside Class C. End flight following to change frequencies.",answer:release,
          also:"request frequency change",coach:"Ask before you switch. “Cancel flight following” makes your intention clear."
        });
      reply("Acknowledge the release and code change.",
        "squawk VFR, frequency change approved",{keywords:[squawkVfr],forbid:["remaining with you","stay with you","ident"]},{
          path:["radar_south"],coach:"Here “squawk VFR” means the normal U.S. VFR code, one two zero zero.",
          also:"squawk one two zero zero, thanks"
        });
    }),
  radar({id:"verify-altitude",title:"Verify your altitude",ref:beacon,levels:["easy"],
    find:"confirm altitude altitude verification Mode C transponder altimeter indicate level maintaining altitude radar",
    why:"ATC compares your report to the altitude readout. Give the actual altitude on your altimeter in this scenario. Acknowledging with just “roger” gives them no number to check."},
    ({hear,reply})=>{
      hear("Your altimeter reads 4,500 feet. Approach wants to check the readout.","verify altitude");
      reply("Report your current altitude.","level four thousand five hundred",{altitude:4500,forbid:["climb","climbing","descending","leaving","passing","request"]},{
        goal:"Level at 4,500 feet MSL.",path:["radar_fix"],answer:"roger"
      });
    }),
  radar({id:"heading-check",title:"Say heading, then turn",levels:["medium"],ref:"AIM 4-2-9 · AIM 4-4-7",
    find:"say heading present heading heading vector turn right three six zero 360 resume own navigation on course magnetic heading",
    why:"“Say heading” asks for your current heading. A vector assigns a new one. Once ATC returns navigation to you, choose your own course again while respecting any other restrictions."},
    ({hear,reply})=>{
      hear("Your heading indicator shows 270°. Listen to Approach.","say heading");
      reply("Report the heading you’re flying.","heading two seven zero",
        {heading:"270",forbid:["turn","turning","changing","will fly","request","unable"]},{
          goal:"Present heading 270°.",answer:"turn right heading three six zero for spacing",
          coach:"Give all three digits. The controller is asking for information."
        });
      reply("Confirm your new vector.","right heading three six zero",
        {heading:"360",forbid:["left","unable","negative","not turning","request"]},{
          path:["radar_north"],answer:resumeCourse,
          coach:"“Turn right” gives the direction. “Three six zero” is the heading to roll out on."
        });
      reply("Acknowledge the end of the vector.","resuming own navigation",
        {keywords:[resume],forbid:["unable","negative","maintaining heading","hold heading","not resuming"]},{
          path:["radar_west"]
        });
    }),
  radar({id:"traffic-advisory",title:"What’s at eleven o’clock?",topic:"Traffic",levels:["easy","medium"],
    find:"negative contact looking traffic in sight aircraft opposite direction clock code traffic advisory radar twelve o'clock",
    why:"A clock call is relative to your aircraft’s track. Scan the reported sector, range and altitude. “Traffic in sight” means you actually saw the aircraft. An icon alone is a reason to keep looking."},
    ({track,hear,reply,options})=>{
      const aircraft=track("traffic_high",[cherokee,skyhawk]);
      const seen=options.contact==="sighted";
      hear("Approach has traffic for you. Scan to your left.",
        "traffic eleven o’clock, six miles, eastbound, "+aircraft.short+", five thousand five hundred");
      reply("Look for the aircraft. Report whether you can see it outside.",
        seen?"traffic in sight":"negative contact",{trafficReport:"sequence",trafficType:aircraft.short},{
          goal:"Look outside for the reported traffic.",path:["radar_fix"],moves:trafficPath,
          cue:"Watch the opposite-direction traffic pass to your left.",
          answer:seen?"roger, traffic no factor":"traffic no factor",
          coach:"Report what you really see. “Looking” also tells Approach you haven’t spotted it yet.",
          also:seen?{when:"If you’re still looking",line:"negative contact"}:{when:"If you spot it outside",line:"traffic in sight"}
        });
    }),
  radar({id:"field-in-sight",title:"Airport in sight",topic:"Arrivals",start:"inbound_10mi",levels:["medium"],
    find:"airport in sight field in sight visual report runway negative contact approach contact tower switch frequency",
    why:"“Report the airport in sight” asks about the airport itself. Reporting the airport doesn’t clear you to land. Listen for the handoff, then use your full ID with Tower."},
    ({hear,reply,tune,call,update})=>{
      hear("Approach is already providing service. You haven’t found the airport yet.","report Squawk Regional in sight");
      reply("Acknowledge that you’ll report the airport when you see it.",
        "will report the field in sight",
        {keywords:[item("Will report","will report|we ll report|i ll report|wilco|looking|negative contact|report the field|report airport|report the airport|roger")],
          forbid:["traffic in sight","have the field","have the airport","airport is in sight","airport in sight now","cleared to land"]},{
          goal:"You haven’t spotted the airport yet.",
          path:["inbound_5mi"],coach:"If you haven’t found it yet, “wilco” tells ATC you’ll make the report later."
        });
      update("You’ve identified the airport visually. Make the report now.",
        "airport in sight",{keywords:[item("Airport in sight","airport in sight|field in sight|airport is in sight|field is in sight|have the field|have the airport|regional in sight|visual on the field|see the field|see the airport")],
          forbid:["negative","looking","will report","not","don t","cannot","traffic in sight","cleared to land"]},{
          goal:"Airport now in sight.",answer:"contact Squawk Tower one one eight point one"
        });
      reply("Acknowledge the handoff.","Tower, 118.1",{freq:"118.1",forbid:["departure","ground"]});
      tune("tower");
      call("Approach handed you off. Check in briefly with Tower for a full stop.",
        "inbound full stop",{keywords:[item("Full stop","full stop|to land|landing")]},{
          goal:"Handed off by Approach. Full stop.",
          answer:"Squawk Tower, enter right downwind Runway 28R",
          coach:"Your position is coordinated. Start with Tower and your full ID. Keep the rest brief."
        });
      reply("Acknowledge the pattern entry and runway.",
        "enter right downwind Runway 28R",{...{runway:"28R",runwayCritical:true},keywords:[item("Right downwind","right downwind")],
          forbid:["cleared to land","base","final"]},{path:["dw_entry","dw_mid"]});
    }),
  radar({id:"heading-help",title:"Ask for help finding the airport",topic:"Help",ref:"AIM 4-1-15 · AIM 6-2-1",levels:["medium"],
    find:"lost unsure position help student pilot VFR request vector heading direction assistance to airport navigation",
    why:"If you’re unsure of your position, say so early. Here you’re radar identified, in good weather and want a heading to the airport. Tell ATC right away if the situation becomes urgent."},
    ({hear,reply})=>{
      hear("In clear weather you’ve lost your bearings. Approach already has radar contact.","say intentions");
      reply("Tell Approach you’re unsure of your position and ask for a heading to Squawk Regional.",
        "I am lost, request heading to Squawk Regional",
        {keywords:[item("Unsure of position","lost|uncertain|unsure|not sure|need help|don t know|don t have|disoriented"),
          item("Ask for guidance","heading|vectors|vector|direction|which way|course to"),
          item("Destination","squawk regional|regional|airport|field")],forbid:["negative assistance","not lost","cancel","airport in sight"]},{
          goal:"Unsure of your position in good weather. You need a heading to Squawk Regional.",
          answer:"turn left heading two six zero, vectors Squawk Regional",
          coach:"Plain language works. Tell ATC what’s wrong and what help you need."
        });
      reply("Confirm the assigned heading.","left heading two six zero",
        {heading:"260",forbid:["right","unable","not turning","negative","cancel"]},{path:["radar_260"]});
    })
];
