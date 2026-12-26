import { fmt, feet, zulu, angle, sheet, yes, no, calc, chart, legs, at, step, trip } from "./brief.js?v=ca0d48736e";

export function lights(seed,paths={}) {
  const k=seed%3,r=chart(seed,36+4*k,48+4*k,22+k);
  const close=1455+5*k, arrival=1442+k*2;
  const strip=5200+k*200, offset=1400+100*k;
  const echo=paths.depart==="echo", via=echo?"Echo":"Delta";
  const available=strip-(echo?offset:0), call="November Seven Three One Sierra Quebec";
  const diagram=sheet("Diagram",r.home+" • tower open",[
    ["South ramp","On Charlie"],["Crossing","Runway 9/27"],["Departure","Runway 18"]
  ],"North up. Taxiways A and B connect Charlie to the north side. A route on your diagram never authorizes movement.",["taxiPlan"]);
  const closure=sheet("Notices","Current • "+r.home,[
    ["TWY A CLSD","12th 2350Z – 13th "+zulu(close)],["TWY B","Open"],["Time now","13th "+zulu(arrival)]
  ],"Practice notice extract in UTC. The closure starts late on the 12th and continues into the following day.");
  const entry=at("home",arrival,"South ramp");
  const north=at("home",arrival+4,"Bravo • stopped");
  const clear=sheet("Ground","Ground • 121.7",[],`“${call}, Runway One Eight, taxi via Charlie, Bravo, Delta, hold short of Runway Niner.”`,["radio",121.7]);
  const red=sheet("Outside","Bravo • facing north",[],
    "A row of red in-pavement lights beside the taxiway centerline leads onto Runway 9. You are still behind the solid yellow lines. The amber guard lights continue to flash.",["entrance",true]);
  const conflict=sheet("Ground","Ground • 121.7",[],`“${call}, cross Runway Niner at Bravo.” You are sure the instruction is for you.`);
  const dark=sheet("Outside","A few seconds later",[],"The red runway entrance lights have gone dark. The amber guard lights continue to flash. Ground’s last instruction was to hold short.",["entrance",false]);
  const perf=sheet("Lengths","Runway 18 • dry",[
    ["Delta • full length",feet(strip)],["Echo • distance from threshold",feet(offset)],["Minimum with margin","3,300 ft"]
  ],"No further reductions. Both starts meet all aircraft, traffic and weather requirements. The controller offers either start after you clear Runway 9.",["taxiPlan","north"]);
  const where=at("home",arrival+7,"Clear of Runway 9");
  return trip(r,[
    step("notice","notice","The overnight closure",
      "You’re ready to taxi at a towered field. The usual route from the south ramp uses Alpha. Check the date on the notice.",
      "What needs to change before brake release?",[
        yes("Request an open route via Bravo",`At ${zulu(arrival)} on the 13th, Alpha is still closed until ${zulu(close)}. Obtain an amended clearance if the assigned route conflicts.`),
        no("Use Alpha because the start date was yesterday","Check the ending day and time too."),
        no("Assume Runway 9 is closed along with Alpha","This notice names a taxiway. It does not close the crossing runway.")
      ],[closure,diagram],entry,"gl4/kinds","91.103","closure"),
    step("read","verify","Get the runway right",
      "Ground sends you along the open route. The departure runway and the runway you must stop before are different.",
      "Which readback matches this instruction?",[
        yes(`Runway 18 via Charlie, Bravo, Delta, hold short Runway 9, ${call}.`,"The readback includes the departure runway, assigned route, hold-short runway and aircraft identification."),
        no(`Runway 18 via Charlie, Bravo, Delta, ${call}.`,"The runway hold-short instruction needs a readback with the runway number and call sign."),
        no(`Runway 9 via Charlie, Bravo, hold short Runway 18, ${call}.`,"Check which runway comes first on your taxi route.")
      ],[clear,diagram],entry,"ap3/hold","4-3","taxi"),
    step("red","decide","Cleared across. Red lights ahead.",
      "You stop at Bravo. Ground now issues a crossing clearance, but the red runway entrance lights are on.",
      "What do you do first?",[
        yes("Stay put. Report red lights to Ground.","Resolve the conflict with ATC from behind the hold line. The runway status system is independent of the clearance."),
        no("Read back and start across while checking for traffic","You are stopped safely. Do not cross illuminated red runway entrance lights."),
        no("Roll past the solid lines to see down the runway","The hold position protects the runway. Keep the whole airplane behind it.")
      ],[red,conflict,diagram],north,"ap3/hold","2-1","taxi"),
    step("radio","verify","Make the conflict clear",
      "Ground can’t necessarily see the runway entrance lights. You are stopped on Bravo.",
      "Which call gives the controller what matters now?",[
        yes(`Ground, ${call}, holding short of Runway 9 at Bravo, red runway lights.`,"That identifies you, your position, what you are doing and the reason for the hold."),
        no(`Ground, ${call}, holding at Bravo for the flashing amber guard lights to extinguish.`,"You have identified the wrong light system. The steady red entrance lights are what conflict with the clearance."),
        no(`Ground, ${call}, clear of Runway 9.`,"You have not crossed. Reporting clear could create a dangerous picture for the controller.")
      ],[red,diagram],north,"gl4/incursion","2-1","taxi"),
    step("release","decide","The lights go dark",
      "Ground cancels the crossing and instructs you to hold short. You read it back. An airplane passes on the runway.",
      "What lets you proceed?",[
        yes("Fresh clearance, lights out, traffic checked","Dark lights grant no clearance. You stay short. Ground resolves the conflict and issues a fresh clearance. You read it back, check both ways and cross."),
        no("The red lights going out","They can go out before traffic passes. You also have a hold-short instruction."),
        no("The first crossing clearance once the traffic passes","The hold superseded that clearance. Obtain a new one.")
      ],[dark,diagram],at("home",arrival+5,"Holding short"),"gl4/incursion","2-1","taxi"),
    step("depart","decide","A choice of starts",
      "You’re clear on the north side. Ground offers a shorter taxi to Echo. The original route via Delta is still available.",
      "Which start will you request? Both fit today.",[
        yes("Keep Delta for the full runway","The full length preserves the most runway for acceleration or a rejected takeoff. Ground confirms Delta.","delta"),
        yes("Accept the intersection at Echo after checking the distance","Both distances meet your requirement in this case. You verify the usable distance with ATC and receive an amended taxi clearance via Bravo, Echo.","echo"),
        no("Choose Echo and turn there on the original clearance","The original route specified Delta. An offer by itself does not amend the taxi route.")
      ],[perf,diagram],where,"gl4/tower","4-3","available"),
    step("length","compute","Confirm the takeoff distance",
      `You are cleared to taxi to Runway 18 via ${via}. You’re still outside the runway.`,
      "How much runway will you have from that start?",
      calc(available,"ft",echo?`${fmt(strip)} − ${fmt(offset)} = ${feet(available)}. The controller confirms the intersection distance.`:
        `Delta reaches the full-length start. All ${feet(strip)} are available. The Echo offset doesn’t apply.`),
      [{...perf,picture:["taxiPlan",via]}],at("home",arrival+(echo?8:10),via+" • holding short"),"gl4/tower","4-3","available")
  ],"Ready at "+via,
    `You caught the overnight closure and held through the light conflict. ${feet(available)} of runway are available. You’re still short of 18 and need a takeoff clearance.`,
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
    ["Annual signed off","May 9, 2026"],
    ["Trip date","May 30, 2027"],
    ["Aircraft time in service",fmt(now)+" h"],
    ["Planned time in service",time.toFixed(1)+" h"]
  ],"Ordinary U.S. private personal flight in a standard-category trainer. No for-hire carriage or instruction. No alternative inspection program.",["record",first]);
  const ad=sheet("AD status","Recurring inspection • training extract",[
    ["Applies to",first],["Last complied at",fmt(action)+" h"],["Repeat every","50 h in service"],
    ["Current time",fmt(now)+" h"]
  ],"The applicable airworthiness directive requires inspection at intervals of no more than 50 hours. No extension or special allowance applies. Verify against the full record.");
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
      `The club is preparing ${first} for your personal trip. Someone at the desk says the annual ran out on May 9.`,
      "What does the signed inspection record tell you?",[
        yes("The annual is current through May 31, 2027","Count 12 calendar months. This annual is current through the end of May, but that only settles one inspection."),
        no("The annual expired on the anniversary date","The annual interval runs by calendar month."),
        no("The annual is current until the end of June","Count to the end of the corresponding month, not through a thirteenth month.")
      ],[sheet1,ad],position,"rg2/insp","91.409","directive"),
    step("due","compute","An entry with its own clock",
      "There is also a recurring inspection under an applicable airworthiness directive. The status sheet uses hours in service.",
      "How many aircraft hours remain before the next required action?",
      calc(gap,"h",`${fmt(action)} + 50 = ${fmt(next)} hours. Subtract the current ${fmt(now)} hours. That leaves ${gap} hours, less than the planned ${time}.`),
      [ad,sheet1],position,"gl11/ad","91.417","directive"),
    step("extra","notice","“Can’t we use the extra ten?”",
      `The trip needs ${time.toFixed(1)} hours. The recurring action comes due in ${gap.toFixed(1)} hours.`,
      "What makes the desk’s proposed extension a problem?",[
        yes("This directive has its own interval with no extension","The limited allowance for reaching a place of inspection under the 100-hour rule cannot be borrowed for this directive."),
        no("An annual inspection resets the interval","Only documented compliance with this action starts its clock in this case."),
        no("The directive only applies when flying for hire","Applicability comes from the directive. This airplane is covered.")
      ],[ad,sheet1],position,"gl11/ad","39.7","directive"),
    step("swap","decide","Keep the airplane or change it?",
      "You need the whole trip. The club has two ways to resolve the inspection conflict before your flight.",
      "Which route do you want to take? Two choices work.",[
        yes("Wait for the inspection and verify approval for return to service","You wait on the ground until the work and entry are complete. Review the status and restart the preflight.","shop"),
        yes("Request the other trainer and verify its own records","You change aircraft. Its maintenance status, load and installed equipment need their own check.","spare"),
        no("Depart and ask the shop to finish the paperwork later","You would operate beyond the applicable interval before the required inspection.")
      ],[desk,ad],position,"gl11/pic","91.7","logbook"),
    step("evidence","verify","Ready on paper?",
      `The desk puts the keys to ${tail} on the counter. It’s ${zulu(start)}. You have time to start again.`,
      same?"Which evidence closes the inspection issue?":"Which packet applies to your new airplane?",same?[
        yes("Signed method and current AD record","Match the action and revision to the actual aircraft, check the work and signoff, and verify the next due entry."),
        no("The invoice showing what was billed","An invoice can document a cost without approving work for return to service."),
        no("The annual inspection summary by itself","The recurring requirement has a separate compliance record.")
      ]:[
        yes("The records and approved information for "+second,"Match the registration and serial number, including supplements and current empty-weight data. Recalculate today’s loading."),
        no("The first airplane’s sheet because the models match","Different equipment can change the empty weight, moment and limitations."),
        no("Only the sample in the pilot’s handbook","You need the data and supplements applicable to this serial number.")
      ],[paperwork,desk],change,"gl11/maint","91.417","logbook"),
    step("gauge","decide","A needle that won’t move",
      "The records check out. At the airplane a fuel indication disagrees with the physically measured quantity. You confirm a faulty gauge.",
      "What does that mean for this flight?",[
        yes("Stop and get the gauge repaired","Day VFR requires fuel quantity indication for each tank in this airplane. This airplane has no approved minimum equipment list. Deferring the repair under § 91.213(d) cannot override that requirement. Verify repair and return to service before reconsidering."),
        no("Dip both tanks, placard the gauge and depart","Measuring actual fuel is valuable. It cannot replace a required, operative indication."),
        no("Use the time remaining on the other tank","The other indication cannot tell you the required quantity for this tank.")
      ],[gauge,paperwork],{...change,phase:"Walkaround",time:start+15},"gl11/inop","91.205","logbook")
  ], "Back to the club desk",
    `You resolved the inspection question ${same?"with the shop":"by changing airplanes"}. The ${tank.toLowerCase()} fuel gauge was a separate reason to stop. You wrote up the fault on ${tail} and made a new plan.`,
    {...at("home",start+20,"Flight postponed"),tail,picture:["gauge",tank]},first);
}


export function modes(seed,paths={}) {
  const k=seed%3,r=chart(seed,38+4*k,54+k*6,18+4*k);
  const desired=[81,262,93,276,86,260][r.layout];
  const side=seed%2?1:-1;
  const turn=20+5*k, hdg=desired-side*turn;
  const manual=paths.control!=="heading", start=1030+k*10;
  const now=at("gate",start,"Traffic vector");
  const box=sheet("Modes","Flight mode annunciator",[
    ["Green","Active"],["White","Armed"],["BUG","Selected heading"],["DTK","Desired track"]
  ],"Training installation. AP and ALT are active. After mode capture, verify what the airplane actually does.",["annunciator",hdg,desired,false,true]);
  const atc=sheet("Approach","Approach • traffic advisory",[],`“November Seven Three One Sierra Quebec, fly heading ${angle(hdg)} for traffic.” You accepted this vector while receiving VFR radar service.`,["radio",124.6]);
  const settings=sheet("Route","After the vector",[
    ["Current heading",angle(hdg)],["Desired course",angle(desired)],["Wind","Calm"],["Variation","0°"]
  ],"A nearby boundary stays outside the planned course. Stay in good visual conditions and keep up the traffic scan. This is a simplified, no-drift intercept.");
  const amended=sheet("Update","Approach • "+zulu(start+1),[],`“November Seven Three One Sierra Quebec, traffic no factor, resume own navigation.” The airplane has not turned. You’re at the route intersection now.`);
  const separation=6+2*k;
  const map=sheet("Watch","Time remaining on present heading",[
    ["Distance to buffer",separation+" NM"],["Groundspeed","120 kt"],["Entry permission","None"]
  ],"This is a personal turn-away line outside controlled airspace that would require clearance. Stay on the safe side and act early. Your planned course runs away from the boundary.");
  const monitor=sheet("Check",manual?"Flying by hand":"Heading selected",[
    ["Autopilot",manual?"Disconnected":"HDG • ALT"],["New heading",angle(desired)],
    ["Independent check","Highway on course"],["Route ahead",r.dest+" • clear"]
  ],"The airplane is on the verified route. The new heading agrees with the expected course in calm wind.",manual?["handFly",desired]:["annunciator",desired,desired,false,false]);
  return trip(r,[
    step("ann","verify","Green or white?",
      `Approach is keeping you clear of traffic near ${r.gate}. Your passenger asks why the airplane hasn’t turned onto the magenta course.`,
      "Which lateral mode is actually steering?",[
        yes("Heading mode is active. GPS is armed.","Green HDG holds the selected heading. White GPS means it can capture if the engagement criteria are met. Armed mode can still surprise you during a vector."),
        no("GPS is active because a course appears","A displayed course does not tell you what is steering."),
        no("Altitude hold is steering toward the route","ALT is a vertical mode. Check the lateral annunciation.")
      ],[box,atc],now,"gl16/auto",2,"modes"),
    step("vector","notice","Don’t let it turn yet",
      "The route intercept is coming up. You’re still flying the assigned heading. You have no instruction to resume your route yet.",
      "What needs your attention?",[
        yes("GPS could capture during the vector","Cancel the pending capture per the installed system or simplify to hand flying. Maintain the assigned heading and verify the response."),
        no("The flight plan needs a new destination","The destination is fine. The pending mode change can create an unexpected turn."),
        no("The GPS should already be turning the airplane","The vector still applies. Don’t leave it for the planned track.")
      ],[atc,box,settings],now,"gl16/auto","91.123","modes"),
    step("turn","compute","Back to your own navigation",
      "You canceled the armed mode and verified the assigned heading. Now you’re released to follow your own route.",
      `How many degrees of ${side>0?"right":"left"} turn take you from the present heading to the desired course?`,
      calc(turn,"°",`From ${angle(hdg)} to ${angle(desired)} is ${turn}° ${side>0?"right":"left"}. Check your actual track after the turn.`),
      [settings,amended],at("gate",start+1,"Released"),"gl16/auto",2,"modes"),
    step("clock","compute","Time to the buffer",
      "Before the turn, look at how quickly you would reach your personal turn-away line if you kept flying straight.",
      "At the present speed, how many minutes would that take?",
      calc(separation/2,"min",`120 kt is 2 NM per minute. ${separation} ÷ 2 = ${separation/2} minutes. Use that time to preserve separation, not to program through an approaching boundary.`),
      [map,settings],at("gate",start+1,"Released"),"gl16/sa",16,"avoid"),
    step("control","decide","Fly the airplane first",
      "Your passenger points out a message on the tablet. The verified route turns away from the boundary. There’s no equipment fault and you know the controls.",
      "Choose a way to make the turn now. Two choices work.",[
        yes("Disconnect, verify and fly the desired heading by hand","You verify the disconnect, hold altitude, trim and make a controlled turn while keeping your eyes outside.","manual"),
        yes("Select the new heading in HDG and monitor the turn","You’re proficient with this heading mode. You set the new heading, confirm the active modes and verify the airplane actually turns.","heading"),
        no("Go heads-down to rebuild the entire flight plan","Put the airplane on the safe course before working on secondary tasks.")
      ],[settings,amended,map],at("gate",start+1,"Turn required"),"gl16/work",2,"modes"),
    step("check","verify","Trust the turn?",
      manual?"The autopilot is disconnected. You rolled out on the planned heading.":"The bug is set. HDG remains active. You see the nose settle on the new heading.",
      "Which check tells you the flight path actually matches the plan?",[
        yes("Check heading, actual track and highway","Verify the airplane’s response and use independent outside references. Keep checking traffic and altitude."),
        no("Check only the selected heading","A selection is a command. It does not establish the aircraft’s position."),
        no("Read the destination name on the tablet","A correct name tells you nothing about whether you are on course.")
      ],[monitor,legs(r,120)],{...at("gate",start+2,"On course"),headingTo:"dest"},"gl16/sa",2,"fix")
  ],"Back on course",
    `You caught an armed mode during a vector. After the release you ${manual?"hand-flew the turn":"used heading mode and verified the turn"} and checked the highway. The rest of the flight to ${r.dest} was uneventful.`,
    at("dest",start+2+r.second/2,"Arrived"));
}
