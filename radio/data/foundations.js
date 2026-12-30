// Guided readings for the shorter simulator flights. Each caption names the
// decision at this point in the script. The actual spoken line, controller
// response, callsign, weather and position always come from the flight.
export const foundations=[
  ["First calls on CTAF","Non-towered",[
    ["ramp","Taxi from the FBO","At the ramp","A hangar can hide you from other pilots. Give your location and destination before moving, then keep looking and listening."],
    ["depart","Ready to depart","Southbound","A departure announcement tells others which runway you’re taking and where to look next. Check final, base and the runway yourself before entering."],
    ["local","Stay in the pattern","Left traffic","Closed traffic means you plan to fly another circuit. Include the direction so others can picture the pattern."],
    ["crosswind","Turn crosswind","Turn crosswind","Say which way you’re turning and whether you’re staying in the pattern. Keep the traffic ahead in sight."],
    ["circuit","Downwind for a touch-and-go","Touch-and-go","The pilot waiting on the ground needs to know if you’ll accelerate again after touching down. Include your plan on downwind."],
    ["inbound","Inbound from ten miles","10 NM inbound","Name the airport at both ends of your call. Between them, give your aircraft ID, distance, direction, altitude and intended entry."],
    ["distance","One mile from the runway","1 NM final","A distance helps a pilot at the hold line judge the gap. Keep the call short and identify the runway and your landing plan."],
    ["clear","Clear on Alpha 2","Clear of runway","Wait until the whole airplane has passed the hold markings before saying you’re clear. Include the taxiway when you know it."]
  ]],
  ["Departing the pattern","Non-towered",[
    ["taxi-runup","Taxi to the run-up area","Via Alpha"],
    ["straight-out","Straight out after an arrival","Hold short|Straight out"],
    ["forty-five-out","Left 45° departure","Left 45°"],
    ["right-forty-five","Right 45° departure","Right 45°"],
    ["crosswind-departure","Leave on left crosswind","Exit crosswind"],
    ["right-crosswind-departure","Leave on right crosswind","Exit crosswind"],
    ["downwind-departure","Leave on downwind","Exit downwind"],
    ["leave-downwind","One lap, then leave","Right traffic|Crosswind|Exit downwind"],
    ["out-after-traffic","From taxi to a 45° departure","Taxi via Alpha|Hold short|Right 45°"],
    ["practice-area","Go to the practice area","6 NM outbound"],
    ["midfield-transit","Overflight to the southeast","8 NM out|Over midfield"]
  ]],
  ["Finding a gap","Non-towered",[
    ["overfly","Approach from the far side","Overflight","This is the first inbound call. Say your present altitude and how you plan to join. Cross above the pattern, descend only when well clear and yield to traffic already established."],
    ["taking-the-45","From the 45° to downwind","On the 45°|Midfield"],
    ["merge","Wait outside the pattern","Wait to join","The airplane on downwind has priority over an arriving aircraft joining the pattern. Give it room and say how you’ll fit in behind it."],
    ["ask-final","Ask traffic for its distance","Ask distance|Extend"],
    ["answer-final","Answer a distance request","2 NM final"],
    ["spacing","Extend behind an arrival","Extend","You have the other airplane in sight and can follow it safely. Tell traffic your plan. Watch the gap before turning base."],
    ["spacing-call","From extension to a longer final","Extend|Turn base|2 NM final"],
    ["wait","Hold for landing traffic","Hold short","The approaching pilot may see you at the runway edge. Let them know you’ll wait, then stay clear until it is safe to enter."],
    ["short-final-update","Short final with traffic waiting","Short final|Clear on A2"]
  ]],
  ["Changing a landing plan","Non-towered",[
    ["short-approach","Practicing a short approach","Short approach|Short final|Clear on A2"],
    ["low-pass","Low approach, staying in the pattern","Low approach"],
    ["after-the-touch","Change plans after a touch-and-go","Left base|Touch-and-go|Exit crosswind"],
    ["change-full-stop","Make this one a full stop","Now full stop|Final|Clear on A3"],
    ["back-taxi","Back-taxi after landing","Back-taxi|Clear on A2"],
    ["occupied","Runway still occupied","Go around","Fly the airplane first. When able, announce the go-around with your runway and callsign. Keep the aircraft below in sight as conditions allow."],
    ["unstable","Unstable on final","Go around","Start the go-around when needed. Once you have the airplane under control, let traffic know. There is no need to explain the whole approach."],
    ["late-go-around","Go around and stay in the pattern","Go around|Crosswind"],
    ["occupied-on-final","After the go-around, leave straight out","Turn base|Go around|Straight out"]
  ]],
  ["First calls with Tower","Towered",[
    ["radio-check","Check the radio on the ground","Radio check"],
    ["student-pilot","Identify yourself as a student","Student pilot|Taxi route"],
    ["taxi","Call Ground from the ramp","Information|Bravo to Mike","Tell Ground where you are and which ATIS you have. Copy the runway and each taxiway in order. A taxi instruction to a runway ends at its hold line."],
    ["short","Ready with traffic on final","At Mike|Hold short","Ready describes your status. Hold short means stop behind the line and wait. Include the runway and callsign in the readback."],
    ["closed","Take off for closed traffic","Right traffic|Takeoff","Ask Tower for the kind of departure you want. Listen for the runway, a takeoff clearance and which way to fly the pattern."],
    ["touch","Ask for a touch-and-go","Downwind|Touch-and-go","A touch-and-go combines a landing and another takeoff. Tell Tower what you want and listen for the matching clearance."],
    ["finish","Full stop this time","Last circuit|Land","If you were doing pattern work, say when the plan changes to a full stop. Read back the runway with the landing clearance."],
    ["transfer","Switch from Tower to Ground","Contact Ground","When told to contact Ground, acknowledge the frequency and switch. Use your full callsign on first contact with the new controller."],
    ["parking","Taxi to the FBO","Clear on F|Via Bravo","Ground needs your exit and where you’re going. Write down a complicated route before reading it back."]
  ]],
  ["Ground and runway limits","Towered",[
    ["give-way","Wait for a vehicle","Fuel truck","Hold position means stop where you are. Acknowledge the vehicle you’ll wait for. Wait for Ground to tell you when to move again."],
    ["yield-mike","Stop before Mike","Before Mike","A taxiway can be a clearance limit. Stay on Bravo and stop before entering Mike."],
    ["yield-foxtrot","Stop before Foxtrot","Before Foxtrot","Read back the taxiway name. Stop short of the intersection and listen for the next instruction."],
    ["crossing","Wait, then cross a runway","Hold short|Cross at F","Holding and crossing are separate instructions. Wait for explicit authorization to cross this runway and say which runway you’ll cross."],
    ["intersection","Ask for full length","Full length","You’ve determined you need the whole runway. Say unable and ask for full length before accepting an intersection departure."],
    ["missed-turn","Missed a taxiway","Missed turn|Stop|Via Charlie|Cross at C|Via Alpha"],
    ["taxi-back","Return to the runway","Clear on F|Bravo to Mike"],
    ["say-parking","Tell Tower where you’re parking","FBO parking|Stay on Tower"],
    ["contact-ground","Contact Ground after landing","Exit right|Contact Ground|To the FBO"],
    ["monitor-ground","Monitor Ground after landing","Exit right|Listen first"]
  ]],
  ["Leaving with Tower","Towered",[
    ["straight","Fly runway heading","Runway heading","Include the heading instruction along with the runway and takeoff clearance. Fly the actual runway heading until ATC changes the instruction."],
    ["lineup","Line up and wait","Line up only","This authorizes you to enter the runway and line up. Wait for an explicit takeoff clearance before starting your roll."],
    ["say-direction","State your departure direction","Ready|Northeastbound|Turn approved"],
    ["turnout-request","Request a right turnout","Request right|Right approved"],
    ["crosswind-request","Ask to depart from crosswind","Request exit|Exit approved|Frequency"],
    ["delayed-turnout","Wait for the turn","Runway heading|On course"],
    ["left-turnout","Turn left and check in with Departure","Request left|Left approved|Frequency|Check in"],
    ["extend-upwind","Tower will call crosswind","Extend|Turn now"],
    ["takeoff-cancelled","Takeoff clearance canceled","Hold position|New clearance"],
    ["need-a-minute","Need another minute","Not ready|Hold short|Now ready|Takeoff"],
    ["wake-delay","Request time for wake turbulence","Request time|Hold short"],
    ["expedite-unable","Unable to accept an immediate departure","Unable|Hold short|Takeoff"],
    ["last-three","When Tower shortens your callsign","First contact|Full ID|Short ID"],
    ["similar-callsigns","Check who was cleared","Verify|Hold short|Your clearance"]
  ]],
  ["Reporting to Tower","Towered",[
    ["report-midfield","Report midfield downwind","Will report|Midfield|Land"],
    ["base-report","Report right base","Will report|Right base|Land","First acknowledge the reporting point. Make the actual position report only after reaching it. Listen for the landing clearance."],
    ["report-final","Report a two-mile final","Will report|2 NM final|Land"],
    ["option","Request the option","Request option|Option cleared","The option allows a touch-and-go, low approach, missed approach, stop-and-go or full-stop landing. Tell ATC if you’ll delay on the runway."],
    ["on-the-go","Request a turnout on the go","Ask for turn|Right on the go"],
    ["request-short","Ask for a short approach","Ask for short|Short approved"],
    ["request-low","Request a low approach","Request low|Low approach"],
    ["stop-and-go","Request a stop-and-go","Ask to stop|Stop-and-go"],
    ["full-stop-taxi-back","Full stop and taxi back","Full stop|Land|Exit right|Ground|Taxi back"],
    ["wind-check","Ask for a wind check","Continue|Wind check|Land"]
  ]],
  ["Traffic and spacing with Tower","Towered",[
    ["sighted","Traffic in sight","Traffic visible|Number two","Say traffic in sight only when you actually see it outside. Here you have the airplane in sight and can follow safely."],
    ["searching","Still looking for traffic","No contact|Extend","Report negative contact if you don’t see the aircraft. A target on a screen does not establish visual contact."],
    ["maintain-visual","Follow the aircraft ahead","In sight|Follow"],
    ["lost-traffic","Lose sight of the traffic","Lost sight|Extend|Turn base"],
    ["base","Tower will call your base","Extend|Turn base","Continue downwind while Tower sets the spacing. Wait for the turn instruction and listen for a landing clearance."],
    ["spacing-turn","One 360° for spacing","One left 360°|Land"],
    ["continue","Continue the approach","Continue|Land","Continue is an instruction to keep flying the approach. You still need landing clearance. Ask Tower if you have any doubt."],
    ["confirm-landing","Check the landing clearance","Continue|Verify|Land"],
    ["parallel-change","Change to the parallel runway","Left runway|Hold short"],
    ["around","Go around on runway heading","Runway heading","Start the go-around first. When able, acknowledge the go-around and assigned heading with your callsign."],
    ["go-pattern","Go around into right traffic","Right traffic","Fly the go-around first, then acknowledge the traffic direction. Listen for further instructions before landing again."]
  ]],
  ["Airspace and arrivals","Towered",[
    ["entry-ksqm","Class D arrival","First call|Entry|Report|Land","Call Tower before entering. Two-way communication is established when the controller responds with your callsign. Comply with any restriction to remain outside."],
    ["entry-ksqr","Class C arrival","First call|Stay outside","You’ve established two-way communication when Approach uses your callsign. A specific instruction to stay outside still applies."],
    ["entry-ksqi","Class B arrival","First call|Stay outside","You must hear an explicit clearance into Class Bravo before entering. Hearing your callsign or receiving a squawk code is not enough."],
    ["delta-transition","Request a Class D transition","Request|Over midfield|Report"],
    ["delta-outside","Go around the Delta airspace","Request|Stay outside|Frequency"],
    ["field-in-sight","Approach hands you to Tower","Will report|In sight|Frequency|Tower|Entry"]
  ]],
  ["Flight following and radar","Radar",[
    ["flight-following","Ask for flight following","First call|To Butler County|Squawk"],
    ["single-call-following","Request service in one call","To Butler County|Squawk"],
    ["following-unavailable","Radar service unavailable","VFR request|Unavailable"],
    ["cancel-following","End flight following","End service|Squawk VFR"],
    ["copy-code","Copy a frequency and code","Write it down"],
    ["squawk-ident","New code and IDENT","Code + IDENT|Altitude|Destination"],
    ["verify-altitude","Verify altitude","Level"],
    ["heading-check","Heading and own navigation","Present heading|Assigned|Own navigation"],
    ["vector","Heading and climb","Turn and climb","Read back the assigned heading using three digits and include the assigned altitude. A heading and a runway number serve different purposes."],
    ["traffic-advisory","A radar traffic call","No contact"],
    ["traffic-update","Find traffic after a second call","Still looking|In sight"],
    ["heading-help","Ask for help with navigation","Request help|Heading"]
  ]]
];
