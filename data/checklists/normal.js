// 172SIM Rev 5 and 172SPHBUS-04 §4. Each edition has its own switch
// layout, numbers and ordering. AFH 2 supplies the taxi and ramp prompts.
// The sheet deliberately keeps short-field procedures out of a normal lap.
import { row as r, group, doIt, set, inspect, toggle, selector, switchOff,
  mixPower, beltCheck, noProp, flapsLimit } from "./items.js?v=d1044e3f4b";

const phase=(page,intro,...groups)=>({page,intro,groups});
const supply=(how="Read the pointer between the seats and confirm it sits in the BOTH detent.")=>
  r("both","selector","Fuel selector","Both",how,"BOTH supplies fuel from both wing tanks. The fuel shutoff is a separate control.",selector());
const parking = r("park","brake","Parking brake","Set",
  "Come to a complete stop. Hold both toe brakes and set the parking brake. Confirm the airplane stays put.",
  "The parking brake holds the stopped airplane. Use the toe brakes for braking while rolling.",set("Set","Released","Set"));
const seats=r("upright","seat","Seat backs","Upright","Check the applicable seat backs are fully upright and latched. Look back at the passengers.",
  "A tilted seat back can leave too little room for someone behind it or change how a harness fits.");
const belts=r("belts","seat","Seats & restraints","Locked",beltCheck,"A sliding seat can move the controls unexpectedly. Check each occupant, not just the front seats.",doIt("Check seats","Check restraints"));
const autopilot=r("ap","switch","Autopilot","Off if fitted","Verify the autopilot is disengaged on the annunciation, then confirm you have control.",
  "A button position alone does not prove the autopilot mode.",toggle(false));
const power12=switchOff("power12","Cabin power","Verify the 12 V cabin power switch is off, if installed.","Check the actual installed system. This item is specific to the NAV III example.");
const equipment=switchOff("elec","Electrical loads","Scan the switches. Turn off electrical equipment as called for in this phase.","Look at the switch labels. Don’t move a control by feel alone.");
const trim=r("trim","trim","Elevator trim","Takeoff","Align the trim indicator with the takeoff mark. Verify it again after any trim or autopilot test.",
  "A large error here changes the force needed at rotation.",set("Takeoff","Nose up","Takeoff","Nose down"));
const adjustTrim=r("adjust","trim","Elevator trim","Relieve pressure",
  "Establish the attitude and speed with the control wheel. Move trim in small increments until the steady force is relieved.",
  "Recheck the attitude and speed. Trim relieves pressure once the airplane is where you want it.",doIt("Hold attitude","Trim out pressure"));
const maxPower=r("max","throttle","Throttle","Full",
  "Advance smoothly to full power. Cross-check RPM and engine indications, keeping directional control outside.",
  "Know the performance you expect in these conditions. Resolve missing power or rough running before committing to takeoff.",set("Full","Idle","Partial","Full"));
const takeoffMix=r("mix","mixture","Mixture","Set for altitude",mixPower,
  "Use the pressure altitude and applicable procedure. A setting that works near sea level may cost power higher up.",set("Rich","Lean","Rich"));
const fullFlaps=r("fullflap","flaplever","Flaps","30°",
  flapsLimit+" For this example the airplane is at 70 KIAS. Select full flaps.",
  "The short-field performance example depends on the specified configuration.",set("30°","10°","20°","30°"));
const up=r("up","flaplever","Flaps","Up",
  "Identify the flap lever by sight and shape. Select UP and cross-check the indicator and both surfaces.",
  "Look at the control before moving it. The aircraft checklist determines when cleanup begins.",set("Up","Up","10°","30°"));
const navReview=r("fms","display","FMS / GPS","Review & brief",
  "Check the selected route, active leg and upcoming waypoints against the plan. Brief how the installed GPS will sequence them.",
  "A plausible-looking course may be for the wrong leg. Include relevant OBS or suspend behavior with your instructor.");
const cdi=r("cdi","display","CDI source","Select & verify",
  "Choose the intended navigation source. Verify GPS, NAV 1 or NAV 2 on the display, the correct course and a valid deviation bar.",
  "A missing bar can mean invalid guidance. Switching sources can change autopilot modes. Cross-check the heading bug, mode and actual track.");
const radio=r("com","radio","Radios","Set",
  "Tune and identify the needed frequencies. Check which radio is transmitting and which one you’re monitoring.",
  "A frequency sitting in standby won’t reach the controller. Verify the active side before the call.");
const av=(glass,on)=>r("av","switch",glass?"Avionics buses":"Avionics master",on?"On":"Off",
  (glass?"Identify BUS 1 and BUS 2. Switch both ":"Check the single avionics master is ")+(on?"on. Verify the equipment powers up.":"off."),
  "Avionics remain off during engine start. Switch them off again before shutdown.",
  glass?doIt("Bus 1 "+(on?"on":"off"),"Bus 2 "+(on?"on":"off")):toggle(on));
const brakes=r("brakes","pedals","Wheel brakes","Hold",
  "Apply equal pressure at the tops of both rudder pedals. Check that the airplane stays stopped.",
  "Hold with the toe brakes for this short-field exercise. Verify the airplane isn’t creeping.",doIt("Hold both brakes"));
const mains=r("mains","landing","Touchdown","Mains first",
  "Look ahead down the runway. Round out and hold the nose off as the main wheels settle. Keep tracking the centerline.",
  "Avoid forcing the airplane down. Rehearse the decision to go around with your instructor well before an approach becomes unstable.",
  doIt("Round out","Settle on mains"));
const setAlt=(glass)=>r("alt","altimeter",glass?"PFD & standby":"Altimeter","Set",
  "Use the local setting. This example’s broadcast says 30.02. Match "+(glass?"both the PFD and standby altimeter.":"the pressure window, then cross-check the altitude."),
  "An old setting changes the altitude you think you’re flying. Use current local information.",set("30.02","29.92","30.02","30.20"));
const selectAltitude=r("altselect","display","ALT SEL","Set",
  "Select the intended altitude and read it back from the display. Compare it with the plan or clearance.",
  "A selected altitude alone does not ensure the airplane will capture it.");
const flapTakeoff=glass=>r("flaps","flaplever","Takeoff flaps","0–10°",
  (glass?"This NAV III example prefers 10°. ":"")+"The briefed setting is 10° for this run. Identify the lever and verify the actual position.",
  "Check the performance assumptions for the runway before choosing a setting.",set("10°","Up","10°","20°"));
const clear=r("clear","taxi","Runway exit","Clear & stopped",
  "Maintain control through the rollout. Clear the runway, including the tail. Stop beyond the holding position markings before starting cleanup.",
  "Look outside until clear. Never stop on the runway to work a checklist. Follow ATC instructions where applicable.",
  inspect("Check tail","The entire airplane is beyond the holding position marking.","The nose has crossed, but the tail is still on the runway side.",
    "The whole airplane has to be clear. Keep taxiing until clear, then stop somewhere safe.",true,["Clear","Still on runway"]));

function beforeStart(g){
  return phase(g?131:87,"Finish the physical inspection and resolve all open findings before reaching for the key. Use the installed equipment checklist.",
    group("People & airplane",
      r("pre","plane","Preflight","Complete","Check the walk-around and any discrepancies with your instructor before moving on.",
        "A checkmark here only rehearses the call. It cannot establish airworthiness."),
      r("brief","seat","Passenger briefing","Complete",
        "Demonstrate the restraints and door. Brief the propeller hazard, exits, when to keep quiet and how passengers can point out traffic.",
        "Ask a passenger to show you how to release the belt and open the door. Make sure everyone understands.",doIt("Brief belts & exits","Brief hazards & calls")),
      r("seats","seat","Seats & belts","Adjust & lock",beltCheck,"Verify the pilot can reach full rudder and brake travel without stretching.",doIt("Adjust seat","Check locks & belts")),
      r("brake","pedals","Brakes","Test & set",
        "Press the toe brakes for firm, even resistance. Set the parking brake and verify the airplane is secure.",
        "A soft pedal or a brake that won’t hold is a reason to stop before engine start.",
        inspect("Test pedals","Both pedals are firm. The brake holds.","The left pedal sinks under steady pressure.","Report the soft brake and have it checked before starting."))),
    group("Switches & fuel",
      r("breakers","breakers","Circuit breakers","Check in","Scan for a raised breaker or exposed collar. Compare against the aircraft equipment list.",
        "A tripped breaker is a symptom. Investigate the cause with your instructor rather than pushing it in.",
        inspect("Scan breakers","All required breakers are in.","The alternator breaker has a visible collar.","Stop. Don’t reset a tripped breaker as a routine step.")),
      equipment,av(g,false),supply(),
      r("shutoff","shutoff","Fuel shutoff","In · on","Verify the shutoff knob is fully in. Confirm the placard.",
        "Tank selection and shutoff are separate. Trace both.",set("In · on","Out · off","In · on")),
      !g&&r("avbreakers","breakers","Avionics breakers","Check in","Check the avionics breaker group separately. Investigate a tripped breaker before start.","The avionics master is still off during start.")));
}

function start(g,warm){
  return phase(g?132:88,"Battery start only. Set the engine condition before rehearsing. The warm-start example omits priming. Refer to §4 for starter duty cycles, external power, flooding and temperature limits.",
    group("Prepare",
      r("throttle","throttle","Throttle","Open ¼ in","Ease the black throttle knob in about a quarter inch. Keep one hand ready to control RPM.",
        "The engine needs some airflow to start without racing.",set("¼ in","Idle","¼ in","½ in")),
      r("cut","mixture","Mixture","Idle cutoff","Identify the red knob and pull it fully aft.","Fuel remains cut off until the appropriate point in the start.",set("Cutoff","Cutoff","Rich")),
      g&&r("standby","switch","Standby battery","Test & arm",
        "Hold TEST for 10 seconds on this edition. Check the green lamp stays on. Select ARM and verify the PFD powers up.",
        "This is an abbreviated simulation. The test duration depends on the installed system and handbook.",doIt("Test battery","Green light steady · arm")),
      g&&r("bus","display","Displays & buses","Verify readings",
        "Check the engine page for red Xs. BUS E must be at least 24 V, M BUS at most 1.5 V. Expect standby discharge and the STBY BATT annunciation.",
        "This tests standby power before the master takes over.",
        inspect("Read displays","BUS E 24.5 V · M BUS 0 V · standby amps negative. STBY BATT visible. No red Xs.",
          "BUS E 21 V · M BUS 0 V · standby amps negative. STBY BATT visible.","Essential bus voltage is below the minimum.")),
      r("prop","prop","Propeller area","Clear","Look outside and behind. Check people and equipment are well clear and assess the prop wash area.",
        noProp,doIt("Scan around airplane")),
      r("master","master","Master","On","Turn on both sides of the master switch.","The airplane battery powers the starter and electrical loads.",toggle(true)),
      r("beacon","switch","Beacon","On","Switch on the flashing beacon. Keep scanning outside.","Warn people nearby before the propeller moves. The beacon doesn’t replace a visual check.",toggle(true))),
    !warm ? group("Cold prime",
      r("pump","switch","Auxiliary pump","On","Turn on the electric fuel pump for this cold start.","Warm starts in this example skip the entire prime.",toggle(true)),
      r("prime","mixture","Mixture","Rich, then cutoff","Move smoothly to rich. Watch for steady fuel flow, typically 3–5 seconds, then return to cutoff.",
        "Watch the indication instead of guessing from elapsed time. Too much fuel can flood the engine.",doIt("Full rich","Flow steady · cutoff")),
      switchOff("pumpoff","Auxiliary pump","Turn the auxiliary fuel pump off. Recheck the mixture is at cutoff.","This completes the prime before cranking.")) : group("Warm engine",
      r("skip","mixture","Priming","Omit","This engine is warm. Verify the auxiliary pump is off and the mixture remains at idle cutoff.",
        "Adding a cold prime here could flood the warm engine. Follow the correct start procedure for the conditions.")),
    group("Start",
      r("crank","key",g?"Magnetos":"Ignition","Start → Both",
        "Hold the brakes and guard the throttle. Call “Clear prop!”, listen and check again. Turn to START, releasing the key as the engine fires.",
        "Stay within the aircraft’s cranking limits. Stop for people, obstacles or abnormal indications.",doIt("Call clear & scan","Start · release on firing")),
      r("rich","mixture","Mixture","Advance to rich",
        "As the engine starts, advance the mixture smoothly to rich. Manage the throttle to keep RPM under control.",
        "Coordinate the controls as it fires. Do not pause to read between these actions.",set("Rich","Cutoff","Rich")),
      r("oil","oil","Oil pressure","Check immediately",
        g?"Watch for pressure rising into the green band within the handbook’s 30–60 second window. Shut down and investigate a failed rise.":"Look for pressure starting to rise within 30 seconds in warm weather or about a minute in very cold weather. If it doesn’t, shut down and investigate.",
        "Lack of oil pressure can damage the engine quickly. Monitor it while controlling RPM.",
        inspect("Read pressure","Pressure rises promptly into the green.","Pressure remains at zero beyond the specified interval.","Shut down and investigate the missing indication.",false,["Pressure rising","Shut down"]))),
    group("After start",
      g&&r("charge","power","Battery charging","Check",
        "Verify positive charging on both battery indications and confirm LOW VOLTS has cleared.",
        "A discharge after start can indicate a supply problem. Resolve it before departure.",
        inspect("Read amps","Both batteries show charge. LOW VOLTS is out.","The main battery shows discharge and LOW VOLTS remains.","Check the electrical system with your instructor before taxi.")),
      r("nav","switch","Position lights","As required","Set the navigation lights for the conditions and applicable rules. This example is after sunset.",
        "Check actual light operation during preflight. Use the proper lighting for your operation.",toggle(true)),
      av(g,true), !g&&r("rad","radio","Radios","On","Power the radios. Check volume, squelch and the selected audio source.","Obtain the current information and plan the taxi route while stopped."),
      !g&&up));
}

function taxi(g){
  return phase(g?148:97,"This ground exercise combines the handbook taxi diagram with FAA ground operations guidance. Use local airport information, instructions and procedures.",
    group("Before moving",
      r("route","taxi","Taxi route","Brief",
        "Find your position on the airport diagram. Trace the taxi route, all runway crossings, hot spots and the first place to hold short.",
        "Keep the diagram available. Stop somewhere safe and ask if the route becomes uncertain."),
      r("radio","radio","Weather & clearance","Confirm","Get current airport information. At a towered airport, obtain the appropriate taxi clearance and read back runway assignments, crossings and hold-short instructions.",
        "A taxi clearance to a runway alone does not authorize crossing another runway."),
      r("setup","flaplever","Taxi configuration","Verify","Check flaps, mixture and lights against the aircraft and local procedure. Look ahead, to each side and behind before moving.",
        "Use the setting for the installed engine and conditions. Don’t direct prop wash at people or equipment."),
      r("wind","yoke","Wind controls","Position",
        "The wind in this example comes from ahead and left. Turn the yoke into the wind. Keep the elevator neutral on this tricycle-gear airplane.",
        "Reposition controls as you turn. For a quartering tailwind, turn away from the wind with the elevator down.",set("Left","Left","Center","Right"))),
    group("Rolling",
      r("test","pedals","Brakes","Test at a crawl","With the path clear, release the parking brake. Begin rolling slowly, then reduce power and test the wheel brakes together.",
        "Discover a weak brake while you still have room to stop.",
        inspect("Test toe brakes","The airplane slows straight ahead.","The airplane pulls hard right when both pedals are pressed.","Stop safely. Resolve the uneven braking before continuing.")),
      r("steer","plane","Steering & scan","Verify","Check steering and instrument response on gentle turns. Keep walking pace in close quarters and scan both wingtips.",
        "Manage speed with power. Riding the brakes can overheat them."),
      r("hold","taxi","Runway boundary","Hold short",
        "Look for the solid lines on the approach side. At this towered airport, keep the whole airplane short until specifically cleared to enter or cross.",
        "Even with clearance, check the runway and final approach visually.",
        inspect("Check clearance","Tower cleared you to cross this runway. Readback correct. Traffic checked clear.",
          "Tower gave you a taxi route to the departure runway but no crossing clearance for this one.",
          "Hold short and ask. A runway crossing requires explicit authorization here.",true,["Crossing authorized","Hold short"]))));
}

const rich = r("mixture","mixture","Mixture","Rich",
  "Find the red knob and confirm full rich for this low-elevation example. Review the actual conditions and handbook with your instructor.",
  "The mixture setting affects available engine power. Recheck it after any leaning for taxi.",set("Rich","Cutoff","Lean","Rich"));
const navSource=r("source","switch","NAV / GPS source","Verify if fitted",
  "Set the selector for the navigation equipment you intend to use. Confirm the source on the indicator.",
  "A course cue can come from a different source than the one you expected.");
const release=r("release","brake","Brakes","Release",
  "Verify the path is clear and you have the required clearance. Release the brakes and maintain directional control.",
  "Verify the parking brake is fully released. Keep your feet clear of the toe brakes on the takeoff roll.",doIt("Check clear","Release brakes"));
function runup(g){
  const limit=g?175:150;
  return phase(g?135:91,"At the run-up area, position clear of traffic with room behind for prop wash. Keep looking outside during the checks. This example uses a low-elevation airport.",
    group("Cabin & controls",parking,seats,belts,
      r("doors","door","Cabin doors","Closed & locked","Check the latch on each door and verify there’s no gap. Ask the other occupant to cross-check.",
        "Don’t leave the far side of the cabin to chance.",doIt("Left door","Right door")),
      r("controls","yoke","Flight controls","Free & correct",
        "Move through full travel, checking clearances. With right yoke the right aileron rises and the left drops. Back pressure raises the elevator. Check rudder direction with pedal input.",
        "Look at each surface. Smooth travel alone won’t reveal a control connected backward.",
        inspect("Move controls","Right yoke raises the right aileron. The left drops. Elevator and rudder follow correctly, with no binding.",
          "Right yoke lowers the right aileron. Both surfaces move freely.","The ailerons move in reverse. Stop the departure and get the control system inspected.",false,["Correct travel","Stop departure"]))),
    group("Instruments & fuel",
      r("instruments",g?"display":"altimeter","Flight instruments",g?"Check PFD":"Check & set",
        g?"Scan the primary flight display for any red X. Compare attitude, heading and airspeed with what you see outside.":"Compare attitude, heading and speed with the airplane at rest. Check the altimeter against field elevation, set the heading indicator and verify the remaining instruments.",
        "An instrument can display a plausible value while the data source is wrong."),
      g&&setAlt(g),g&&selectAltitude,
      g&&r("backup","altimeter","Standby instruments","Verify",
        "Check the backup indications against the primary display. For the optional electronic standby unit, check its backup battery and for red Xs other than heading.",
        "Know which backup instruments are installed and how they get power."),
      r("quantity","gauges","Fuel quantity","Cross-check",
        "Compare both indications with the amount seen during the walk-around and the flight plan, including reserves."+(g?" The handbook advises against flight with both gauges in yellow.":""),
        "A selector on BOTH cannot fix a fuel shortage."),rich,supply()),
    ...(g?[group("GFC 700 check",
      r("engage","switch","Autopilot","Engage for test","For this installed system and ground test only, engage AP on either display and check the annunciation.",
        "Follow the installed supplement. Know where the disconnect is before engaging.",toggle(true)),
      r("override","yoke","Pitch & roll","Check override","Verify the pilot can overpower the engaged system in both axes. Stay ready to disconnect.",
        "Resolve unexpected resistance with your instructor before flight.",doIt("Check pitch","Check roll")),
      r("disconnect","yoke","A/P TRIM DISC","Press & confirm",
        "Press the disconnect on the control wheel. Check for the disconnect sound and confirm the autopilot disengages.",
        "Hearing the alert and seeing the correct mode are both part of the check.",doIt("Press disconnect","Verify alert & AP off")),
      switchOff("fd","Flight director","Turn the flight director off and verify its command bars are removed.","The flight director and autopilot are different modes."),trim)]:[]),
    group("Engine run-up",
      r("rpm","rpm","Throttle","1,800 RPM",
        "Keep the brakes held. Check the area again and smoothly increase power while watching the tachometer.",
        "Establish a steady starting RPM before comparing the magnetos.",set("1,800","1,000","1,800","2,400")),
      r("mags","mag","Magnetos","Check both sides",
        "Start at 1,800 RPM. Read R, return to BOTH, then read L and return to BOTH. Maximum drop on either side is "+limit+" RPM. The drops must be within 50 RPM of each other.",
        "Subtract each reading from 1,800 and compare the drops. No drop can also indicate a fault. Never turn through OFF during this test.",
        inspect(["Switch to R","Return to BOTH","Switch to L","Return to BOTH"],"R 1,700 · L 1,680 RPM. Both recover to 1,800. Running smooth.",
          "R 1,660 · L 1,740 RPM. Both recover to 1,800.",
          "The drops are 140 and 60 RPM. That’s an 80 RPM difference, beyond 50. Resolve it before departure.",false,["Within limits","Stop departure"])),
      r("vac","meter","Vacuum",g?"Check if fitted":"Check",
        "Find the vacuum indication and compare it with the aircraft’s normal range at run-up power.",
        "The instruments that depend on suction vary with the installation."),
      r("engine","oil","Engine indications","Normal","Scan oil pressure, oil temperature, fuel flow and the other engine indications. Look for trends as well as limits.",
        "A new leak, temperature rise or pressure loss warrants investigation before departure."),
      r("electric","power",g?"Amps & volts":"Ammeter","Check",
        g?"Check the ammeters and bus voltages at run-up power. Verify the alternator carries the load.":"Scan the ammeter at run-up power and check the electrical system under load per the handbook.",
        "An abnormal discharge on the ground is a reason to investigate before flight."),
      r("lights","alerts","Annunciators","Clear","Read the annunciator panel. Confirm no alerts remain.",
        "Investigate what triggered an alert even if the engine sounds normal.",
        inspect("Scan panel","No annunciations remain.","LOW VOLTS remains on at 1,800 RPM.","Resolve the power supply fault before flight.")),
      r("idle","throttle","Idle check","Smooth",
        "Bring the throttle smoothly back to the idle stop. Check for smooth idle and response as you bring power back.",
        "An engine that quits at idle here could also quit on final.",doIt("Check idle","Check response")),
      r("reset","rpm","Throttle","1,000 RPM or less","Set low power again and verify the airplane is stationary.",
        "Limit the blast behind you and keep the engine speed under control.",set("1,000","1,000","1,800")),
      r("friction","throttle","Friction lock","Adjust","Set enough friction to prevent the throttle creeping. Verify you can still move it freely.",
        "The throttle must stay where you put it while remaining available for a quick power change.")),
    group("Departure setup",
      !g&&r("strobe","switch","Strobes","As desired","Use the lighting appropriate for the operation. Consider nearby crews and visibility.",
        "A bright strobe on the ramp can dazzle another pilot."),
      radio,
      g&&r("nav","radio","NAV frequencies","Set","Tune and identify the needed navigation stations. Verify which frequency is active.",
        "Don’t rely on a signal that hasn’t been identified."),g&&navReview,
      g&&r("code","display","Transponder","Set","Confirm the assigned code and required operating mode on the display.",
        "Verify what is actually being sent, including altitude reporting where required."),
      g?cdi:navSource,g&&power12,!g&&autopilot,
      !g&&r("electrictrim","trim","Electric trim","Test if fitted","Use the installed equipment supplement to check electric trim direction, operation and disconnect.",
        "Recheck the actual trim position after this test."),!g&&trim,flapTakeoff(g),
      g&&r("windows","door","Windows","Closed & locked","Close both windows and verify the latches.","Check both sides before adding power."),
      r("brief","plane","Departure briefing","Say aloud",
        "Name the runway, expected roll and speeds, the stop plan and where you would land if power failed after liftoff. Check final and compare runway markings with the heading.",
        "This instructor prompt connects the run-up with the decisions waiting on the runway."),
      g&&r("strobe","switch","Strobes","On","For this takeoff, switch the strobes on. Consider the effect on other pilots and follow the aircraft procedure.",
        "Confirm the lighting as you transition from taxi to takeoff.",toggle(true)),release));
}

const speed=(id,title,target,how,why,choice,...options)=>
  r(id,"speed",title,target,how,why,set(String(choice),...options.map(String)));
const approachSpeed=speed("initial","Flaps-up approach","65–75 KIAS",
  "This approach begins with flaps up. Pick an airspeed inside the handbook’s range in knots indicated.",
  "Allow time to stabilize before changing configuration. Recheck airspeed after each change.",70,55,70,85);
const configureFlaps=r("configure","flaplever","Flaps","As required",
  flapsLimit+" At 95 KIAS in this example, select the first increment.",
  "The speed limit changes with flap position. Slow before selecting the next increment.",set("10°","10°","20°","30°"));
function takeoff(g,short){
  return phase(g?138:short?92:91,(short?"Short-field example with an obstacle. ":"Normal departure. ")+
    "Low field elevation. Check performance, runway, wind and obstacle margins before the exercise. Use your instructor’s briefing for a rejected takeoff.",
    group("Takeoff roll",
      short?r("flaps","flaplever","Takeoff flaps","10°","Select 10° before the roll. Verify the flap indicator and both surfaces.",
        "Use the configuration that matches the short-field chart.",set("10°","Up","10°","20°")):flapTakeoff(g),
      short&&brakes,maxPower,takeoffMix,short&&release,
      short?r("rotate","yoke","Elevator","Slightly tail low",
        "Use the control wheel to establish the briefed slightly tail-low attitude, watching the runway and keeping straight.",
        "A premature, steep pitch-up can leave the airplane without enough speed to climb.",doIt("Set attitude")):
        speed("rotate","Lift nosewheel","55 KIAS",
          "Check that airspeed is increasing normally. At the target, use smooth back pressure to lift the nosewheel.",
          "The speed cues a pitch change. Let the airplane fly off as it accelerates.",55,45,55,70)),
    group("Climb-out",
      short?speed("speed","Obstacle climb","56 KIAS",
        "In the short-field configuration, pitch for the specified indicated airspeed until all obstacles are clear.",
        "The obstacle speed belongs to this configuration. It’s different from the normal departure climb.",56,50,56,75):
        speed("speed","Initial climb","70–80 KIAS",
          "Establish climb attitude with outside references. Cross-check airspeed, track and positive climb.",
          "Pitch, speed and climb performance all need checking. Keep the outside scan going.",75,55,65,75),
      short?r("retract","flaplever","Flap retraction",g?"Slowly above 60":"Slowly after 60",
        "Clear the obstacles first. Accelerate "+(g?"above":"to at least")+" 60 KIAS, then retract gradually. Check continued climb.",
        "Removing flap changes lift and pitch. Avoid trading your obstacle clearance for a hasty cleanup.",
        doIt("Obstacles clear","Check 65 KIAS","Retract slowly")):
        r("retract","flaplever","Flaps","Up when safe","Once safely established in the climb at a safe altitude, retract any takeoff flaps. Recheck the climb and airspeed.",
          "Anticipate the change in forces and keep the nose attitude under control.",doIt("Confirm climb & height","Retract flaps"))));
}

function climb(g){
  return phase(g?139:92,"Normal en route climb at low altitude. For maximum performance, use the appropriate chart for the airplane, weight and conditions.",
    group("Climb",
      speed("speed","Climb speed","70–85 KIAS","Set the attitude outside and check your speed. Scan for traffic above and ahead.",
        "This range is for a normal en route climb. Check a performance chart for a different objective.",80,60,80,95),
      maxPower,takeoffMix));
}

function cruise(g){
  return phase(g?139:92,"Level off and let the airplane accelerate. Use the cruise performance chart for the actual altitude and temperature before picking an RPM.",
    group("Level flight",
      r("power","rpm","Cruise power","2,100–2,700 RPM",
        "Use the performance table. No more than 75% power is recommended. This example’s plan calls for 2,400 RPM.",
        "RPM alone doesn’t tell you percent power. Check altitude, temperature and engine limits.",set("2,400","1,800","2,400","2,800")),
      adjustTrim,
      r("lean","mixture","Mixture","Lean",
        "Once power and speed stabilize, use the aircraft’s leaning procedure for the desired performance or economy. Monitor smoothness and engine indications.",
        "Mixture affects fuel flow and engine performance. Recheck after a change in altitude or power.",doIt("Review leaning method","Check engine & fuel flow")),
      g&&navReview),
    group("En route scan",
      r("review","gauges","Fuel & position","Compare to plan",
        "Read elapsed time and compare estimated fuel used with the tank indications. Check position and time to the next point, destination weather and options.",
        "An unexpected trend is a cue to reassess early. This is an instructor prompt to repeat throughout cruise.",
        inspect("Compare fuel","The plan calls for 14 usable gallons per side at this point. Both gauges read about 14. The updated estimate still meets your planned reserve.",
          "You expected 14 usable gallons per side. Both gauges read about 8 and the gap keeps growing.","Resolve the discrepancy and reassess landing options promptly with your instructor. Don’t assume the gauges are wrong.",
          false,["As planned","Reassess"]))));
}
function descent(g){
  return phase(g?140:92,"Brief arrival weather, traffic, runway, expected pattern entry and the go-around plan before workload increases.",
    group("Descent setup",
      r("power","throttle","Power","As required","Choose the descent profile, reduce power smoothly as needed and check the trend in speed and descent rate.",
        "Use pitch and power together. Monitor engine temperature and keep scanning outside."),
      r("mixture","mixture","Mixture","Adjust for smoothness",
        "Adjust for smooth operation as the air becomes denser."+(g?"":" Use full rich for an idle-power descent in this example."),
        "A cruise setting may no longer suit the lower altitude."),
      setAlt(g),g&&selectAltitude,g?cdi:navSource,g&&navReview),
    group("Arrival",supply(),configureFlaps));
}

function beforeLanding(g){
  return phase(g?141:92,"GUMPS is an additional cross-check. Use the written list for this fixed-gear, fixed-pitch Skyhawk. This is a low-elevation example.",
    group("Cabin",seats,belts),
    group("Fuel & engine",supply("Verify BOTH and confirm sufficient fuel for the landing and a go-around. Point at the selector and say its position."),rich),
    group("Lights & systems",
      r("light","switch","Landing & taxi lights","On",
        "Identify both switches by their labels and verify each one is on.",
        "Lights make you easier to see. Continue scanning for traffic.",doIt("Landing light on","Taxi light on")),autopilot,g&&power12));
}
function landing(g,short){
  return phase(g?141:93,
    (short?"Short-field example in smooth air with an obstacle. Check the conditions and the landing performance chart. ":"This example uses full flaps in smooth air. ")+
    "Review your instructor’s stabilization criteria. Rehearse a go-around if the approach or landing becomes unsafe.",
    group("Final approach",approachSpeed,short?fullFlaps:
      r("flaps","flaplever","Wing flaps","As required",
        flapsLimit+" This approach calls for full flaps in stages. Current airspeed is 70 KIAS.",
        "As drag changes, adjust pitch and power to stay on the intended flight path. Go around if unstable.",
        doIt("10°","20°","30°")),
      short?speed("speed","Full-flap final","61 KIAS",
        "In these conditions, stabilize at the handbook speed until the flare. Monitor the touchdown point and obstacle clearance.",
        "Extra speed can use up runway in the float. Never force an airplane onto a short runway.",61,50,61,75):
        speed("speed","Full-flap final","60–70 KIAS",
          "Confirm full flap position and stabilize within the range. Look outside for drift, alignment and how the runway is changing in the windshield.",
          "The flaps-up target is different. Use the correct configuration for the conditions and be ready to go around.",65,55,65,80),
      g&&adjustTrim,
      short&&r("idle","throttle","Power","Idle",
        "Reduce to idle "+(g?"as the obstacle is cleared.":"after clearing the obstacle.")+" Keep flying the airplane into the flare.",
        "Don’t let the obstacle or the throttle distract you from speed and touchdown point.",set("Idle","Idle","Cruise","Full"))),
    group("Touchdown & rollout",mains,
      !short&&r("nose","landing","Nosewheel","Lower gently",
        "Keep directional control with the rudder. Ease the nosewheel onto the runway as speed decays. Maintain appropriate wind corrections.",
        "Avoid dropping the nose onto the runway. Keep flying the airplane through the rollout.",doIt("Ease nose down")),
      r("braking","pedals","Wheel brakes",short?"Firm braking":"Minimum needed",
        "With the wheels down, use the tops of both rudder pedals. "+(short?"Apply heavy braking without locking the wheels.":"Use only the braking needed.")+" Maintain directional control.",
        "The parking brake is for holding a stopped airplane. Watch for skidding and adjust toe pressure as needed.",doIt(short?"Apply firm toe pressure":"Brake as needed")),
      short&&r("up","flaplever","Wing flaps","Retract",
        "For this short-field procedure, positively identify the flap lever before retracting. Continue to maintain directional control.",
        "Follow the procedure for this airplane and the technique briefed by your instructor. Ordinary landing cleanup waits until clear.",set("Up","Up","10°","30°"))));
}

function goAround(g){
  return phase(g?142:93,"Balked landing starting with full flaps. This study breaks a coordinated maneuver into parts. Review the transition, traffic, radio call and climb path with an instructor.",
    group("Stop the descent",maxPower,
      r("first","flaplever","Flaps","20°",
        "With power coming in, manage the nose-up tendency and rudder pressure. From full flaps, select 20° and confirm the position.",
        "Taking all the flap out at once can cause a loss of lift close to the ground.",set("20°","Up","10°","20°")),
      speed("speed","Climb","60 KIAS","Establish climb attitude. Cross-check the indication, flight path, traffic and any obstacles.",
        "Avoid pitching up excessively while low and slow.",60,50,60,75)),
    group("Climb & clean up",
      r("second","flaplever","Flaps","10°",
        g?"The short list ties 10° to obstacle clearance. Section 4’s amplified procedure describes 10° and safe airspeed until clear. Review both with your instructor.":"Select 10° for obstacle clearance. Hold it until obstacles are clear. Verify climb and speed.",
        "The timing is specific to this aircraft and handbook.",set("10°","Up","10°","20°")),
      r("retract","flaplever","Final retraction","Safe height & 65+",
        "Wait for both a safe altitude and at least 65 KIAS before selecting UP. Verify continued climb and retrim.",
        "Airspeed alone isn’t enough. Clear the obstacles and verify the climb before the final retraction.",doIt("Check safe height","Check 65 KIAS or more","Select up"))));
}

function afterLanding(g){
  return phase(g?142:93,"Clear of the runway and stopped in a safe place. Follow the local procedures and taxi clearance. Never start a head-down flow on the runway.",
    group("Runway clear",clear,up,
      g&&switchOff("strobe","Strobes","Switch off the strobe lights.","Avoid dazzling other pilots on the ground."),
      g&&switchOff("land","Landing light","Turn off the landing light for taxi in this exercise.","Use the lighting appropriate to the movement area and conditions."),
      g&&r("taxi","switch","Taxi light","As desired","Select lighting for the taxi route and nearby people.","Avoid shining lights at other crews.")),
    group("Taxi in",
      r("in","taxi","Taxi route","Brief & confirm",
        "Review the route to parking. Contact the appropriate controller as directed, confirm hold-short points and scan for traffic before moving.",
        "A landing clearance is not a clearance to cross a second runway.",doIt("Trace route","Confirm instructions")),
      r("wind","yoke","Wind correction","Reposition",
        "Wind is now from behind and right. Turn the yoke away from the wind and hold the elevator down in this quartering tailwind.",
        "Reassess after every turn. A control position that protected the airplane before the turn may be wrong afterward.",
        doIt("Yoke left","Elevator down"))));
}

function secure(g){
  return phase(g?142:93,"Park in the designated position. Keep people and equipment clear until the engine and propeller have stopped. Include the local shutdown and tie-down procedures.",
    group("At parking",parking,
      g&&switchOff("taxi","Taxi light","Switch off the taxi light. Check for ramp personnel.","Keep the light out of other people’s eyes."),
      g&&r("idle","throttle","Throttle","Idle","Bring the throttle back to idle and check RPM.","Use the shutdown sequence for the installed equipment.",set("Idle","Idle","1,800")),
      equipment,!g&&autopilot,av(g,false)),
    group("Stop & isolate",
      r("cut","mixture","Mixture","Idle cutoff","Pull the red mixture knob fully out. Wait for the engine and propeller to stop.",
        "Verify shutdown by looking and listening. Keep everyone clear of the propeller.",doIt("Pull to cutoff","Verify engine stopped")),
      r("ign","key",g?"Magnetos":"Ignition","Off",
        "Confirm the propeller has stopped. Turn the key to OFF, remove it and keep it in sight.",noProp,set("Off","Off","Both")),
      r("master","master","Master","Off","Move both ALT and BAT to off and check the electrical loads are off.",
        "A switch left on can drain a battery.",toggle(false)),
      g&&switchOff("standby","Standby battery","Set STBY BATT to OFF. Check the displays go dark.","The standby battery can power essential equipment with the master off.")),
    group("Secure the airplane",
      r("lock","lock","Control lock","Install","Center the controls and install the approved lock. Check the warning flag is visible.",
        "It protects the controls while parked and needs to be obvious to the next pilot.",doIt("Install lock")),
      r("tank","selector","Fuel selector","Left or right","For parking, select one tank to reduce crossflow between tanks. This example chooses LEFT.",
        "The parking position is different from the takeoff setting. Confirm BOTH in the next departure checks.",set("Left","Left","Both")),
      r("outside","tie","Postflight","Secure & report",
        "Follow the approved parking procedure for wind, slope and conditions. Check chocks, tie-downs, covers, doors and baggage. Report any defects to your instructor or operator.",
        "Check that the airplane is secure before walking away. Record open issues for the next crew.",doIt("Check tie-downs & covers","Report discrepancies"))));
}

export function normal(id,glass=false,warm=false){
  const build={bstart:beforeStart,start,taxi,runup,climb,cruise,descent,preland:beforeLanding,
    takeoff:g=>takeoff(g,false),shortto:g=>takeoff(g,true),
    landing:g=>landing(g,false),shortland:g=>landing(g,true),
    goaround:goAround,afterland:afterLanding,secure};
  return build[id](glass,warm);
}
