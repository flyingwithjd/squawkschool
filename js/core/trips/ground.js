import { fmt, feet, zulu, angle, sheet, yes, no, calc, chart, courseOf, legs, at, step, trip } from "./brief.js?v=c2f8d58401";

export function lights(seed,paths={}) {
  const k=seed%3,r=chart(seed,36+4*k,48+4*k,22+k);
  const close=1455+5*k, arrival=1442+k*2;
  const strip=5200+k*200, offset=1400+100*k;
  const echo=paths.depart==="echo", via=echo?"Echo":"Delta";
  const available=strip-(echo?offset:0), call="November Seven Three One Sierra Quebec";
  const diagram=sheet("Diagram",r.home+" • tower open",[
    ["South ramp","On Charlie"],["Crossing","Runway 9/27"],["Departure","Runway 18"]
  ],"North up. Alpha and Bravo cross Runway 9/27 to the north. From Bravo, Delta leads to the end of Runway 18 and Echo to an intersection.",["taxiPlan","ramp"]);
  const closure=sheet("Notices","Current • "+r.home,[
    ["TWY A CLSD","12th 2350Z – 13th "+zulu(close)],["TWY B","Open"],["Time now","13th "+zulu(arrival)]
  ],"Practice notice in UTC. TWY means taxiway and CLSD means closed.");
  const entry=at("home",arrival,"South ramp");
  const north=at("home",arrival+4,"Bravo • stopped");
  const stopped={...diagram,picture:["taxiPlan","hold"]};
  const clear=sheet("Ground","Ground • 121.7",[],`“${call}, Runway One Eight, taxi via Charlie, Bravo, Delta, hold short of Runway Niner.”`,["radio",121.7]);
  const red=sheet("Outside","Bravo • facing north",[],
    "A row of red in-pavement lights beside the taxiway centerline leads onto Runway 9. You are still behind the solid yellow lines. The amber guard lights continue to flash.",["entrance",true]);
  const conflict=sheet("Ground","Ground • 121.7",[],`“${call}, cross Runway Niner at Bravo.” You are sure the instruction is for you.`);
  const dark=sheet("Outside","After the new hold instruction",[],"The red runway entrance lights have gone dark. The amber guard lights continue to flash. Ground’s last instruction was to hold short.",["entrance",false]);
  const perf=sheet("Lengths","Runway 18 • dry",[
    ["Delta • full length",feet(strip)],["Echo • distance from threshold",feet(offset)],["Minimum with margin","3,300 ft"]
  ],"No displaced threshold. All published takeoff distances equal the full runway length before subtracting any intersection offset. Both starts meet traffic and weather requirements.",["taxiPlan","north"]);
  const where=at("home",arrival+7,"Clear of Runway 9");
  return trip(r,[
    step("notice","notice","The overnight closure",
      "You’re on the south ramp at a towered field. Your usual route uses Alpha. Check the notice before calling Ground.",
      "Which taxi request fits the current notice?",[
        yes("Request Charlie to Bravo for Runway 18",`At ${zulu(arrival)} on the 13th, Alpha is still closed until ${zulu(close)}. Obtain an amended clearance if the assigned route conflicts.`),
        no("Request Charlie to Alpha for Runway 18","Check the ending day and time too."),
        no("Request a new route to 18 because Runway 9 is closed","This notice names a taxiway. It does not close the crossing runway.")
      ],[closure,{...diagram,picture:["taxiPlan"]}],entry,"gl4/kinds","91.103","closure"),
    step("read","verify","Get the runway right",
      "Ground assigns a route. Say your readback aloud before comparing it with the choices.",
      "Which readback matches this instruction?",[
        yes(`Runway 18 via Charlie, Bravo, Delta, hold short Runway 9, ${call}.`,"The readback includes the departure runway, assigned route, hold-short runway and aircraft identification."),
        no(`Runway 18 via Charlie, Bravo, Delta, cross Runway 9, ${call}.`,"Ground said to hold short. Read back the hold with the runway number and your call sign."),
        no(`Runway 18 via Charlie, Bravo, Delta, hold short Runway 18, ${call}.`,"Check which runway comes first on your taxi route.")
      ],[clear,diagram],entry,"ap7/twr","4-3-18","taxi"),
    step("red","decide","Cleared across. Red lights ahead.",
      "You stop at Bravo. Ground now issues a crossing clearance, but the red runway entrance lights are on.",
      "What do you do first?",[
        yes("Hold short and ask Ground to resolve the conflict","Stay behind the hold line. Report the red lights and ask ATC to clarify the clearance. Runway entrance lights work independently of the controller."),
        no("Read back and start across while checking for traffic","You are stopped safely. Do not cross illuminated red runway entrance lights."),
        no("Roll past the solid lines to see down the runway","The hold position protects the runway. Keep the whole airplane behind it.")
      ],[red,conflict,stopped],north,"ap5/rwy","2-1-6","taxi"),
    step("radio","verify","Make the conflict clear",
      "Ground cleared you to cross Runway 9 at Bravo, but the red entrance lights are on. You’ve stopped short. Ground may not see those lights.",
      "Which call reports the conflict and requests clarification?",[
        yes(`Ground, ${call}, holding short of Runway 9 at Bravo, red entrance lights. Verify crossing clearance.`,"You gave your location, reported the lights and asked for clarification. Stay put while Ground resolves the conflict."),
        no(`Ground, ${call}, holding short of Runway 9 at Bravo, flashing amber lights. Verify crossing clearance.`,"You have identified the wrong light system. The steady red entrance lights are what conflict with the clearance."),
        no(`Ground, ${call}, holding short of Runway 9 at Bravo. Confirm taxi via Delta to Runway 18.`,"That confirms the taxi route but omits the red lights. Ground needs to know why you stopped on a crossing clearance.")
      ],[red,conflict,stopped],north,"gl4/incursion","2-1-6","taxi"),
    step("release","decide","The lights go dark",
      "Ground cancels the crossing and instructs you to hold short. You read it back. An airplane passes on the runway.",
      "What lets you proceed?",[
        yes("Read back a new crossing clearance and check both ways","Lights out removes the warning. You still need clearance. Ground issues it, you read it back, check for traffic and cross. Clear the far marking with the whole airplane."),
        no("Check both ways and cross once the red lights go out","They can go out before traffic passes. You also have a hold-short instruction."),
        no("Use the original crossing clearance once traffic passes","The hold superseded that clearance. Obtain a new one.")
      ],[dark,stopped],at("home",arrival+5,"Holding short"),"gl4/incursion","2-1-6","taxi"),
    step("depart","decide","A choice of starts",
      "You’re clear on the north side. Ground offers a shorter taxi to Echo. The original route via Delta is still available.",
      "Which start would you request after checking the distances?",[
        yes("Request Delta and keep the full runway available","The full length preserves the most runway for acceleration or a rejected takeoff. Ground confirms Delta.","delta"),
        yes("Request the Echo intersection and an amended route","Your check shows enough distance. Ground confirms the runway length remaining and assigns Bravo, Echo. Check declared distances separately.","echo"),
        no("Turn at Echo on the original taxi instructions","The original route specified Delta. An offer by itself does not amend the taxi route.")
      ],[perf,{...diagram,picture:perf.picture}],where,"gl4/tower","4-3-10","available"),
    step("length","compute","Confirm the takeoff distance",
      `Ground assigned ${via}. You’re holding short of Runway 18. Double-check your numbers before calling Tower.`,
      "How much runway is available from your assigned start?",
      calc(available,"ft",echo?`${fmt(strip)} − ${fmt(offset)} = ${feet(available)}. ATC can confirm distance to the runway end. You must check how much of each published declared distance remains.`:
        `Delta reaches the full-length start. All ${feet(strip)} are available. The Echo offset doesn’t apply.`),
      [{...perf,picture:["taxiPlan",via]}],at("home",arrival+(echo?8:10),via+" • holding short"),"gl4/tower","4-3-10","available")
  ],"Ready at "+via,
    `You caught the overnight closure and held through the light conflict. From ${via} you have ${feet(available)}, or ${feet(available-3300)} beyond your minimum. You’re holding short of 18. Wait for takeoff clearance.`,
    {...at("home",arrival+(echo?8:10),"Holding short"),picture:["taxiPlan",via]});
}


export function records(seed,paths={}) {
  const k=seed%3,r=chart(seed,48+6*k,60+k*3,22+2*k);
  const first="N731SQ", second="N284SQ", action=1223+12*k;
  const next=action+50, now=next-(1.5+.5*k), gap=next-now;
  const time=3+.5*k, base=885, same=paths.swap!=="spare";
  const tail=same?first:second, start=same?base+125:base+25;
  const position=at("home",base,"Club desk");
  const change={...at("home",start,"Replacement check"),tail};
  const sheet1=sheet("Records",first+" • inspection summary",[
    ["Annual approved","May 9, 2026"],
    ["Trip date","May 30, 2027"],
    ["Aircraft time in service",fmt(now)+" h"],
    ["Planned time in service",time.toFixed(1)+" h"]
  ],"Ordinary U.S. private personal flight in a standard-category trainer. No for-hire carriage or instruction. No alternative inspection program.",["record",first]);
  const ad=sheet("AD status","Recurring inspection • training extract",[
    ["Applies to",first],["Last complied at",fmt(action)+" h"],["Repeat every","50 h in service"],
    ["Current time",fmt(now)+" h"]
  ],"This airworthiness directive requires another inspection within 50 hours of the last one. Its terms allow no extension. Verify against the full record.");
  const desk=sheet("Desk","Today’s options",[
    ["Original airplane",first],["Similar airplane",second],
    ["Time to replace","25 min"],["Time for shop","2 h 5 min"]
  ],"An authorized shop can do the recurring inspection before the flight. The club has also offered a different airplane of the same model. Both options require fresh preflight checks.");
  const paperwork=sheet("Dispatch",tail+" • flight file",[
    ["Airframe",tail],["Annual","Current"],["AD status","Verified and current"],
    ["Weight records",tail],["Equipment","Two fuel tanks"]
  ],same?"The shop completed and signed the applicable inspection. You verified the entry and rechecked the time available.":"The replacement has different empty weight and equipment. Its serial number and aircraft records agree.",["record",tail]);
  const tank=seed%2?"Left":"Right";
  const gauge=sheet("Preflight","Fuel quantity check",[
    ["Left • verified","15 gal"],["Right • verified","15 gal"],["Observed fault",tank+" indicator stuck on empty"],
    ["Approved MEL","None"]
  ],"The aircraft has no other approved fuel quantity indication for that tank. The gauge has been confirmed inoperative. This is an ordinary day VFR departure.",["gauge",tank]);
  return trip(r,[
    step("annual","verify","The month on the annual",
      `The club is preparing ${first} for your personal trip. Check the date of the annual before you accept the airplane.`,
      "What does the signed inspection record tell you?",[
        yes("The annual is valid through May 31, 2027","Count 12 calendar months. This annual is current through the end of May, but that only settles one inspection."),
        no("The annual expired on May 9, 2027","The annual interval runs by calendar month."),
        no("The annual is valid through June 30, 2027","Count 12 calendar months from the month of the inspection. June would be a thirteenth month.")
      ],[sheet1,ad],position,"rg2/insp","91.409","directive"),
    step("due","compute","An entry with its own clock",
      "There is also a recurring inspection under an applicable airworthiness directive. The status sheet uses hours in service.",
      "How many aircraft hours remain before the next required action?",
      calc(gap,"h",`${fmt(action)} + 50 = ${fmt(next)} hours. Subtract the current ${fmt(now)} hours. That leaves ${gap} hours, less than the planned ${time}.`),
      [ad,sheet1],position,"gl11/ad","91.417","directive"),
    step("extra","notice","“Can’t we use the extra ten?”",
      `The trip needs ${time.toFixed(1)} hours. The recurring action comes due in ${gap.toFixed(1)} hours.`,
      "Which rule applies to this personal flight?",[
        yes("This directive has its own interval with no extension","The limited allowance for reaching a place of inspection under the 100-hour rule cannot be borrowed for this directive."),
        no("The annual gives this directive a fresh 50 hours","Only documented compliance with this action starts its clock in this case."),
        no("The 100-hour rule gives 10 extra hours for the trip","This personal flight is outside the 100-hour rule. Even where it applies, the limited 10-hour allowance is for reaching a place of inspection. It cannot extend this AD.")
      ],[ad,sheet1],position,"gl11/ad","39.7","directive"),
    step("swap","decide","Keep the airplane or change it?",
      `You need ${time.toFixed(1)} hours in service for the trip. The club can inspect ${first} before departure or offer another airplane.`,
      "Which plan covers the entire flight?",[
        yes("Wait for the inspection and verify approval for return to service","You wait on the ground until the work and entry are complete. Review the status and restart the preflight.","shop"),
        yes("Request the other trainer and verify its own records","You change aircraft. Its maintenance status, load and installed equipment need their own check.","spare"),
        no("Book the inspection for right after the return flight","You would operate beyond the applicable interval before the required inspection.")
      ],[desk,ad],position,"gl11/pic","91.7","logbook"),
    step("evidence","verify","Ready on paper?",
      `The desk puts the keys to ${tail} on the counter. It’s ${zulu(start)}. You have time to start again.`,
      same?"Which evidence closes the inspection issue?":"Which packet applies to your new airplane?",same?[
        yes("Signed maintenance entry and updated AD status","Match the AD number, revision date and method of compliance to this airplane. Check the signed work entry and when the next action is due."),
        no("Itemized shop invoice for the inspection","An invoice can document a cost without approving work for return to service."),
        no("The annual inspection summary by itself","The recurring requirement has a separate compliance record.")
      ]:[
        yes("The records and approved information for "+second,"Match the registration and serial number, including supplements and current empty-weight data. Recalculate today’s loading."),
        no("The first airplane’s sheet because the models match","Different equipment can change the empty weight, moment and limitations."),
        no("The standard equipment list in the sample handbook","You need the data and supplements applicable to this serial number.")
      ],[paperwork,desk],change,"gl11/maint","91.417","logbook"),
    step("gauge","decide","A needle that won’t move",
      "The records check out. At the airplane a fuel indication disagrees with the physically measured quantity. You confirm a faulty gauge.",
      "What does that mean for this flight?",[
        yes("Ground the airplane and arrange a repair","Day VFR requires an operating fuel quantity indicator for each tank here. With no approved minimum equipment list, § 91.213(d) cannot defer this required item. Verify repair and approval for return to service before flight."),
        no("Dip both tanks, placard the gauge and depart","Measuring actual fuel is valuable. It cannot replace a required, operative indication."),
        no("Use the fuel log and monitor the other gauge","A fuel log helps estimate fuel remaining. It cannot supply the required indication for the affected tank.")
      ],[gauge,paperwork],{...change,phase:"Walkaround",time:start+15},"gl11/inop","91.205","logbook")
  ], "Back to the club desk",
    `You resolved the inspection question ${same?"with the shop":"by changing airplanes"}. The ${tank.toLowerCase()} fuel gauge was a separate reason to stop. You wrote up the fault on ${tail} and made a new plan.`,
    {...at("home",start+20,"Flight postponed"),tail,picture:["gauge",tank]},first);
}


export function modes(seed,paths={}) {
  const k=seed%3,r=chart(seed,38+4*k,54+k*6,18+4*k);
  const desired=courseOf(r);
  const side=seed%2?1:-1;
  const turn=20+5*k, hdg=desired-side*turn;
  const manual=paths.control!=="heading", start=1030+k*10;
  const now={...at("gate",start,"Traffic vector"),heading:hdg};
  const box=sheet("Modes","Flight mode annunciator",[
    ["Green","HDG • AP • ALT"],["White","GPS"],["Heading bug",angle(hdg)],["Desired track",angle(desired)]
  ],"AP is the autopilot, ALT holds altitude, HDG tracks the selected heading and GPS follows the route. Use the annunciator at the top of the display.",["annunciator",hdg,desired,false,true]);
  const atc=sheet("Approach","Approach • traffic advisory",[],`“November Seven Three One Sierra Quebec, fly heading ${angle(hdg)} for traffic.” You accepted this vector while receiving VFR radar service.`,["radio",124.6]);
  const settings=sheet("Route","After the vector",[
    ["Current heading",angle(hdg)],["Desired course",angle(desired)],["Wind","Calm"],["Variation","0°"]
  ],"A nearby boundary stays outside the planned course. Stay in good visual conditions and keep up the traffic scan. This is a simplified, no-drift intercept.");
  const amended=sheet("Update","Approach • "+zulu(start+1),[],`“November Seven Three One Sierra Quebec, traffic no factor, resume own navigation.” The airplane has not turned. You’re at the route intersection now.`);
  const separation=6+2*k;
  const map=sheet("Watch","Time remaining on present heading",[
    ["Distance to buffer",separation+" NM"],["Groundspeed","120 kt"],["Entry permission","None"]
  ],"Your personal turn-away line is outside Class B. The planned course leads away from it. You have no clearance to enter Bravo.");
  const monitor=sheet("Check",manual?"Flying by hand":"Heading selected",[
    ["Autopilot",manual?"Disconnected":"HDG • ALT"],["New heading",angle(desired)],
    ["Ground track",angle(desired)],["Outside","Highway parallel to track"]
  ],"In calm wind the heading and track should match. The charted route runs along the highway toward "+r.dest+".",manual?["handFly",desired]:["annunciator",desired,desired,false,false]);
  return trip(r,[
    step("ann","verify","The magenta course",
      `Approach is keeping you clear of traffic near ${r.gate}. Your passenger asks why the airplane hasn’t turned onto the magenta course.`,
      "Which mode is steering, and what could change?",[
        yes("Heading mode is active. GPS is armed.","Green HDG holds the selected heading. White GPS means it can capture if the engagement criteria are met. Armed mode can still surprise you during a vector."),
        no("GPS is active. Heading mode is armed.","A displayed course does not tell you what is steering."),
        no("Heading mode is active. GPS is off.","White GPS means the mode is armed. It can capture at the intercept. Green HDG shows which mode is steering now.")
      ],[box,atc],now,"gl16/auto",2,"modes"),
    step("vector","notice","Approaching the intercept",
      "The route intercept is coming up. You’re still flying the assigned heading. You have no instruction to resume your route yet.",
      "What should you do before reaching the route?",[
        yes("Cancel GPS capture and verify the assigned heading","The assigned vector still applies. Cancel the armed mode using the installed system’s procedure or hand-fly the assigned heading. Check the airplane’s response."),
        no("Set the heading bug to the new course for capture","HDG is active. Moving the bug now would command a turn away from the vector."),
        no("Let GPS capture the course at the intersection","An armed mode can take you off the assigned heading. Wait for ATC to release you from the vector.")
      ],[atc,box,settings],now,"gl16/auto","91.123","modes"),
    step("turn","compute","Back to your own navigation",
      "You canceled the armed mode and verified the assigned heading. Now you’re released to follow your own route.",
      `How many degrees of ${side>0?"right":"left"} turn take you from the present heading to the desired course?`,
      calc(turn,"°",`From ${angle(hdg)} to ${angle(desired)} is ${turn}° ${side>0?"right":"left"}. Check your actual track after the turn.`),
      [settings,amended],{...at("gate",start+1,"Released"),heading:hdg},"gl16/auto",2,"modes"),
    step("clock","compute","Time to the buffer",
      "Imagine the airplane stayed on this heading after the release. Check how quickly it would reach your personal turn-away line.",
      "At the present speed, how many minutes would that take?",
      calc(separation/2,"min",`120 kt is 2 NM per minute. ${separation} ÷ 2 = ${separation/2} minutes. Turn promptly. A few minutes of programming could use up that buffer.`),
      [map,settings],{...at("gate",start+1,"Released"),heading:hdg},"gl16/sa",16,"avoid"),
    step("control","decide","A message on the tablet",
      "The autopilot is holding the assigned heading in HDG. You’ve canceled GPS capture. Approach now says to resume your route away from the boundary. A passenger points to a message on the tablet. You know the controls and the equipment works normally.",
      "How will you handle the turn and the message?",[
        yes("Disconnect, verify and fly the desired heading by hand","You verify the disconnect, hold altitude, trim and make a controlled turn while keeping your eyes outside.","manual"),
        yes("Select the new heading in HDG and monitor the turn","You’re proficient with this heading mode. You set the new heading, confirm the active modes and verify the airplane actually turns.","heading"),
        no("Review the message before changing the heading","Put the airplane on the safe course before working on secondary tasks.")
      ],[settings,amended,map],{...at("gate",start+1,"Turn required"),heading:hdg},"gl16/work",2,"modes"),
    step("check","verify","Trust the turn?",
      manual?"The autopilot is disconnected. You rolled out on the planned heading.":"The bug is set. HDG remains active. You see the nose settle on the new heading.",
      "Which check tells you the flight path actually matches the plan?",[
        yes("Compare actual track with the highway and chart","Verify the airplane’s response and use independent outside references. Keep checking traffic and altitude."),
        no("Compare the heading with the desired track","Even in calm wind a matching heading can leave you flying parallel to the planned course. Check your position too."),
        no("Confirm the destination and active route leg","The correct leg can be selected even when the airplane is off course. Check where the airplane actually is.")
      ],[monitor,legs(r,120)],{...at("gate",start+2,"On course"),headingTo:"dest"},"gl16/sa",2,"fix")
  ],"Back on course",
    `You caught an armed mode during a vector. After the release you ${manual?"hand-flew the turn":"used heading mode and verified the turn"} and checked the highway. The rest of the flight to ${r.dest} was uneventful.`,
    at("dest",start+2+r.second/2,"Arrived"));
}
