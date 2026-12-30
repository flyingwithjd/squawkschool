// 172SIM Rev 5 and 172SPHBUS-04 §4. Each edition has its own switch
// layout, numbers and ordering. AFH 2 supplies the taxi and ramp prompts.
// The sheet deliberately keeps short-field procedures out of a normal lap.
import { row as r, group, doIt, set, inspect, toggle, selector, switchOff,
  mixPower, beltCheck, noProp, flapsLimit } from "./items.js?v=352907c997";

const phase=(page,intro,...groups)=>({page,intro,groups});
const supply=(how="Read the pointer between the seats and confirm it sits in the BOTH detent.")=>
  r("both","selector","Fuel selector","Both",how,"BOTH supplies fuel from both wing tanks. The fuel shutoff is a separate control.",selector());
const parking = securing => r("park","brake","Parking brake","Set",
  (securing ? "Park into wind with the nosewheel straight. These brakes are cool and dry. " : "Stop in a clear run-up area facing into wind if possible. ") +
  "Hold both toe brakes, pull the parking brake handle aft and turn it 90° down. Verify the airplane stays put.",
  securing ? "Section 8 warns against setting the parking brake when the brakes are overheated or moisture could freeze them. Plan how to secure the airplane before stopping." :
    "Watch a fixed point outside between checks. The airplane can creep forward as you add power.",set("Set","Released","Set"));
const seats=r("upright","seat","Seat backs","Upright","Verify the seat backs are in their most upright position and latched. Look back at the passengers.",
  "A tilted seat back can leave too little room for someone behind it or change how a harness fits.");
const belts=r("belts","seat","Seats & restraints","Locked",beltCheck,"A seat sliding back can pull your feet off the pedals or cause an unintended pull on the yoke.",doIt("Check seats","Check restraints"));
const autopilot=r("ap","switch","Autopilot","Off if fitted","Take control and confirm the autopilot is disengaged. Check the mode indication and feel for any unexpected control force.",
  "Use the installed system’s disconnect procedure and limits. Pressing a button alone cannot confirm the autopilot is off.",toggle(false));
const power12=switchOff("power12","Cabin power","Verify the 12 V cabin power switch is off, if installed.","Check the actual installed system. This item is specific to the NAV III example.");
const equipment=switchOff("elec","Electrical loads","Scan the switches. Turn off electrical equipment as called for in this phase.","Look at the switch labels. Don’t move a control by feel alone.");
const trim=r("trim","trim","Elevator trim","Takeoff","Align the trim indicator with the takeoff mark. Verify it again after any trim or autopilot test.",
  "A large error here changes the force needed at rotation.",set("Takeoff","Nose up","Takeoff","Nose down"));
const adjustTrim=r("adjust","trim","Elevator trim","Relieve pressure",
  "Establish the attitude and speed with the control wheel. Move trim in small increments until the steady force is relieved.",
  "Recheck the attitude and speed. Trim relieves pressure once the airplane is where you want it.",doIt("Hold attitude","Trim out pressure"));
const maxPower=(how,why)=>r("max","throttle","Throttle","Full",how,why,set("Full","Idle","Partial","Full"));
// The older information manual says field elevation in the amplified
// power check (4-24). NAV III 4-31 specifies pressure altitude.
const mixtureForPower=(g,climbing=false)=>r("mix","mixture","Mixture","Set for altitude",
  mixPower+" "+(climbing ?
    "Above 3,000 ft"+(g?" pressure altitude":"")+", use this handbook’s climb procedure to lean for maximum RPM." :
    "For fields above 3,000 ft "+(g?"pressure altitude":"elevation")+", this handbook calls for leaning to maximum RPM at full throttle while stationary, before takeoff."),
  climbing ? "As you climb into thinner air, a mixture that worked down low can become too rich. Watch engine smoothness and temperature." :
    "Set up before the roll, especially if you leaned for taxi. Check the altitude reference in your aircraft’s handbook.",set("Rich","Lean","Rich"));
const fullFlaps=r("fullflap","flaplever","Flaps","30°",
  flapsLimit+" At 70 KIAS, extend to full flaps in stages.",
  "The short-field performance example depends on the specified configuration.",set("30°","10°","20°","30°"));
const up=r("up","flaplever","Flaps","Up",
  "Identify the flap lever by sight and shape. Select UP and cross-check the indicator and both surfaces.",
  "Look at the control before moving it. The aircraft checklist determines when cleanup begins.",set("Up","Up","10°","30°"));
const navReview=r("fms","display","FMS / GPS","Review & brief",
  "Check the selected route, active leg and upcoming waypoints against the plan. Brief how the installed GPS will sequence them.",
  "A plausible-looking course may be for the wrong leg. Include relevant OBS or suspend behavior with your instructor.");
const cdi=r("cdi","display","CDI source","Select & verify",
  "Choose the intended navigation source. Verify GPS, NAV 1 or NAV 2 on the display, the correct course and a valid deviation bar.",
  "A missing bar warns of invalid guidance. On this GFC 700, a source change in NAV, APR or BC can silently switch to ROL. The autopilot stops tracking the course. Set the heading bug and check the source, mode and track.");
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
  "Look ahead down the runway. Round out and keep the nosewheel off as the mains settle with power at idle. Stay aligned and track the centerline.",
  "An unstable approach or a long float can use up the runway. Go around promptly if a safe landing is in doubt. Never force the airplane down.",
  doIt("Round out","Settle on mains"));
const setAlt=(glass)=>r("alt","altimeter",glass?"PFD & standby":"Altimeter","Set",
  "Use the local setting. This example’s broadcast says 30.02. Match "+(glass?"both the PFD and standby altimeter.":"the pressure window, then cross-check the altitude."),
  "An old setting changes the altitude you think you’re flying. Use current local information.",set("30.02","29.92","30.02","30.20"));
const selectAltitude=r("altselect","display","ALT SEL","Set",
  "Select the intended altitude and read it back from the display. Compare it with the plan or clearance.",
  "A selected altitude alone does not ensure the airplane will capture it.");
const flapTakeoff=glass=>r("flaps","flaplever","Takeoff flaps","0–10°",
  (glass?"This NAV III example prefers 10°. ":"")+"The briefed setting is 10° for this run. Identify the lever and verify the actual position.",
  "Match the flap setting to runway, wind and performance assumptions. More than 10° is not approved for takeoff on this airplane.",set("10°","Up","10°","20°"));
// AIM 4-3-21 distinguishes clearing the runway edge from the pilot’s
// obligation to continue past the marking when no further ATC instructions apply.
const clear=r("clear","taxi","Runway exit","Check the tail",
  "At this towered airport you’re exiting on a taxiway with no further instructions. Keep looking outside. Has the entire airplane passed the runway holding position marking?",
  "Leave by the first available taxiway or as directed. Exiting onto another runway requires ATC authorization. Without further instructions, taxi past the marking, then hold. Do the checklist once safely stopped.",
  inspect("Check tail","The nose, both wings and tail have passed the marking.","The nose and both wings have passed the marking. The tail is still on the runway side.",
    "Keep rolling until the tail passes the marking too. Then hold for instructions. A nose past the line leaves part of the airplane behind.",true,["Hold here","Keep rolling"]));

function beforeStart(g){
  return phase(g?131:87,"Finish the physical inspection and resolve all open findings before reaching for the key. Use the installed equipment checklist.",
    group("People & airplane",
      r("pre","plane","Preflight","Complete","Review the inspection and any discrepancies with your instructor. Account for the tow bar, chocks, tie-downs, covers and locks before start.",
        "The pilot in command must determine that the airplane is safe to fly. A checkmark in a rehearsal can’t make that decision."),
      r("brief","seat","Passenger briefing","Complete",
        "Show how to fasten and release the lap belt and shoulder harness. Demonstrate the exits. Brief the propeller hazard, when to keep quiet and how to call out traffic.",
        "Ask passengers to show you how to get out. Tell everyone to buckle up before movement, takeoff and landing. Check that they do.",doIt("Brief belts & exits","Brief hazards & calls")),
      r("seats","seat","Seats & belts","Adjust & lock",beltCheck,"Verify the pilot can reach full rudder and brake travel without stretching.",doIt("Adjust seat","Check locks & belts")),
      r("brake","pedals","Brakes","Test & set",
        "Press the toe brakes for firm, even resistance. Set the parking brake and verify the airplane is secure.",
        "A soft pedal or a brake that won’t hold is a reason to stop before engine start.",
        inspect("Test pedals","Both pedals are firm. The brake holds.","The left pedal sinks under steady pressure.","Report the soft brake and have it checked before starting."))),
    group("Switches & fuel",
      r("breakers","breakers","Circuit breakers","Check in","Look for a raised breaker or exposed collar. Compare each position with the aircraft checklist and any maintenance placards.",
        "A tripped breaker can be protecting a damaged circuit. Leave it out and investigate with your instructor.",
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
        "Check for no red Xs on the ENGINE page. BUS E must show at least 24 V and M BUS at most 1.5 V. Look for negative standby amps and the STBY BATT message.",
        "Before master ON, the standby battery should power the essential bus while the main bus stays nearly dead. Discharge is expected here. Recheck for charging after start.",
        inspect("Read displays","BUS E 24.5 V · M BUS 0 V · standby amps negative. STBY BATT visible. No red Xs.",
          "BUS E 21 V · M BUS 0 V · standby amps negative. STBY BATT visible. No red Xs.","The essential bus is 3 V below the 24 V minimum. Stop the start and investigate the standby supply.")),
      r("prop","prop","Propeller area","Clear","Look outside and behind. Check people and equipment are well clear and assess the prop wash area.",
        noProp,doIt("Scan around airplane")),
      r("master","master","Master","On","Turn on both sides of the master switch.","The airplane battery powers the starter and electrical loads.",toggle(true)),
      r("beacon","switch","Beacon","On","Switch on the flashing beacon. For this night start, turn on the position lights now too. Keep scanning outside.","Warn people nearby before the propeller moves. They may miss the lights or walk into the area after you look.",toggle(true))),
    !warm ? group("Cold prime",
      r("pump","switch","Auxiliary pump","On","Turn on the electric fuel pump for this cold start.","Warm starts in this example skip the entire prime.",toggle(true)),
      r("prime","mixture","Mixture","Rich, then cutoff","Move smoothly to rich. Watch for steady fuel flow, typically 3–5 seconds, then return to cutoff.",
        "Watch the indication instead of guessing from elapsed time. Too much fuel can flood the engine.",doIt("Full rich","Flow steady · cutoff")),
      switchOff("pumpoff","Auxiliary pump","Turn the auxiliary fuel pump off. Recheck the mixture is at cutoff.","This completes the prime before cranking.")) : group("Warm engine",
      r("skip","mixture","Priming","Omit","This engine is warm. Verify the auxiliary pump is off and the mixture remains at idle cutoff.",
        "A cold prime here could flood this warm engine. Time since shutdown and temperature matter. Check the amplified hot-start guidance for your airplane.")),
    group("Start",
      r("crank","key",g?"Magnetos":"Ignition","Start → Both",
        "Hold the brakes and guard the throttle. Call “Clear prop!” out the window, wait and scan again. If clear, turn to START. Release as it fires. Shut down immediately if the starter stays engaged.",
        "Limit each attempt to 10 seconds, then cool for 20 seconds. After three unsuccessful cycles allow 10 minutes to cool. If a second set of three fails, stop and investigate.",doIt("Call clear & scan","Start · release on firing")),
      r("rich","mixture","Mixture","Advance to rich",
        "As the engine starts, advance the mixture smoothly to rich. Manage the throttle to keep RPM under control.",
        "Coordinate the controls as it fires. Do not pause to read between these actions.",set("Rich","Cutoff","Rich")),
      r("oil","oil","Oil pressure","Check immediately",
        "Look for pressure to start rising within 30 seconds in warm weather or about a minute in very cold weather."+
        (g?" Also check that it reaches the green band in 30–60 seconds. If either check fails, shut down and investigate.":" If it doesn’t, shut down and investigate."),
        "Lack of oil pressure can damage the engine quickly. Monitor it while controlling RPM.",
        inspect("Read pressure","In warm weather pressure rises promptly and reaches the green band by 30 seconds.","In warm weather the gauge still reads zero 30 seconds after start.","Shut down and investigate. In warm weather, 30 seconds without any pressure indication is already too long.",false,["Pressure rising","Shut down"]))),
    group("After start",
      g&&r("charge","power","Battery charging","Check",
        "Verify positive charging on both battery indications and confirm LOW VOLTS has cleared.",
        "A discharge after start can indicate a supply problem. Resolve it before departure.",
        inspect("Read amps","Both batteries show charge. LOW VOLTS is out.","The main battery shows discharge and LOW VOLTS remains.","Check the electrical system with your instructor before taxi.")),
      r("nav","switch","Position lights","As required","For this night example, verify the position lights were on before engine start and are still on.",
        "Check actual light operation during preflight. Use the proper lighting for your operation.",toggle(true)),
      av(g,true), !g&&r("rad","radio","Radios","On","Power the radios. Check volume, squelch and the selected audio source.","Obtain the current information and plan the taxi route while stopped."),
      !g&&up));
}

function taxi(g){
  return phase(g?148:97,"This exercise uses a towered airport. See Section 4 for ground leaning and Figure 4-2 for wind controls. Review the airport diagram and FAA AIM 4-1-20 and 4-3-18 before taxi.",
    group("Before moving",
      r("route","taxi","Taxi route","Brief",
        "Locate yourself on the airport diagram. Trace the expected route, runway crossings and hot spots. Match the actual clearance to the diagram before moving.",
        "Keep the diagram handy. If unsure of the route, stop somewhere safe and ask for clarification or step-by-step taxi instructions."),
      r("radio","radio","Weather & clearance","Confirm","Get current airport information and taxi clearance. Read back the runway assignment, runway entries, crossings and hold-short instructions with your call sign.",
        "Check airport notes and ATIS. For taxi out, select the transponder mode that allows altitude reporting and enable ADS-B Out if equipped. Verify the assigned code or the appropriate VFR code."),
      r("setup","flaplever","Taxi configuration","Verify",
        "Check flaps up, lights set and the area clear all around. Once the engine runs smoothly, set 1,200 RPM. Lean for maximum RPM, then reset power for taxi.",
        "Both handbooks recommend 800–1,000 RPM for ground operation. Leaning helps prevent plug fouling. Keep prop wash clear of people and equipment. Recheck mixture before run-up and takeoff."),
      r("wind","yoke","Wind controls","Position",
        "The wind in this example comes from ahead and left. Turn the yoke into the wind. Keep the elevator neutral on this tricycle-gear airplane.",
        "Into a quartering headwind, away from a quartering tailwind. With a tailwind, push the yoke forward too. Recheck after every turn.",set("Left","Left","Center","Right"))),
    group("Rolling",
      r("test","pedals","Brakes","Test at a crawl","With the path clear, release the parking brake. Start rolling slowly, bring the throttle to idle and test both wheel brakes together.",
        "Discover a weak brake while you still have room to stop.",
        inspect("Test toe brakes","The airplane slows straight ahead.","The airplane pulls hard right when both pedals are pressed.","Stop safely. Resolve the uneven braking before continuing.")),
      r("steer","plane","Steering & scan","Verify","Check steering and instrument response on gentle turns. Keep walking pace in close quarters and scan both wingtips.",
        "Manage speed with power. Riding the brakes can overheat them."),
      r("hold","taxi","Runway boundary","Check clearance",
        "You’re on Alpha at the 9–27 sign. Keep the whole airplane short of the first solid line. Does the clearance you heard authorize this crossing?",
        "A runway assignment tells you where to go. Listen for explicit authority to cross this runway at this location. Read it back and check the runway and both approaches for traffic.",
        inspect("Check clearance","You hear “Runway One Eight, taxi via Alpha, cross Runway Niner at Alpha.” The runway looks empty.",
          "You hear “Runway One Eight, taxi via Alpha.” The rest cuts out. The runway looks empty.",
          "Hold short and ask. Runway 18 is your departure runway. You heard no clearance to cross Runway 9 at Alpha.",true,["Crossing authorized","Hold short"]))));
}

const rich = landing => r("mixture","mixture","Mixture","Rich",
  "Identify the red knob and confirm full rich for this low-elevation example.",
  landing ? "You may need full power for a go-around. Brief the mixture setting for the destination altitude before you reach the pattern." :
    "Return to rich after leaning for taxi. If ground operations continue after the run-up, repeat the ground leaning procedure until ready for the takeoff checklist.",set("Rich","Cutoff","Lean","Rich"));
const navSource=r("source","switch","NAV / GPS source","Verify if fitted",
  "Set the selector for the navigation equipment you intend to use. Confirm the source on the indicator.",
  "A course cue can come from a different source than the one you expected.");
const release=short=>r("release","brake","Brakes","Release",
  short ? "With takeoff clearance, normal power and a clear runway, release both toe brakes together. Keep straight and verify acceleration and airspeed." :
    "Check the path and taxi clearance. Release the parking brake fully before moving. Keep the entire airplane behind the runway holding position marking until authorized to enter.",
  short ? "Keep your toes clear of the brakes during the roll. Dragging even one brake can lengthen the roll and pull the airplane off centerline." :
    "Line up and wait authorizes entry and alignment only. Wait for takeoff clearance before starting the roll.",doIt("Check clear","Release brakes"));
function runup(g){
  const limit=g?175:150;
  return phase(g?135:91,"At the run-up area, position clear of traffic with room behind for prop wash. Keep looking outside during the checks. This example uses a low-elevation airport.",
    group("Cabin & controls",parking(false),seats,belts,
      r("doors","door","Cabin doors","Closed & locked","Check the latch on each door and verify there’s no gap. Ask the other occupant to cross-check.",
        "Don’t leave the far side of the cabin to chance.",doIt("Left door","Right door")),
      r("controls","yoke","Flight controls","Free & correct",
        "Check full travel in both directions. Right yoke raises the right aileron and lowers the left. Pulling raises the elevator. Right pedal moves the rudder right.",
        "Look at each surface. Smooth travel alone won’t reveal a control connected backward.",
        inspect("Move controls","Right yoke raises the right aileron. The left drops. Elevator and rudder follow correctly, with no binding.",
          "Right yoke lowers the right aileron. Both surfaces move freely.","The ailerons move in reverse. Stop the departure and get the control system inspected.",false,["Correct travel","Stop departure"]))),
    group("Instruments & fuel",
      r("instruments",g?"display":"altimeter","Flight instruments",g?"Check PFD":"Check & set",
        g?"Look for any red X on the primary flight display. Compare attitude, heading and airspeed with the airplane at rest.":"Check attitude and airspeed at rest. Set the current local pressure and compare altitude with field elevation. Align the heading indicator with the compass. Scan the other instruments.",
        "An instrument can display a plausible value while the data source is wrong."),
      g&&setAlt(g),g&&selectAltitude,
      g&&r("backup","altimeter","Standby instruments","Verify",
        "Compare standby instruments with the primary display and altitude with field elevation. On the optional electronic standby unit, check the backup battery and look for red Xs other than heading.",
        "Know which backup instruments are installed and how they get power."),
      r("quantity","gauges","Fuel quantity","Cross-check",
        "Compare both indications with the visual check and the flight plan, including reserves."+(g?" This handbook advises against takeoff with both pointers in yellow or either LOW FUEL alert.":""),
        "Account for fuel used during start and taxi. A selector on BOTH cannot fix a shortage."),rich(false),supply()),
    ...(g?[group("GFC 700 check",
      r("engage","switch","Autopilot","Engage for test","For this installed system and ground test only, engage AP on either display and check the annunciation.",
        "Follow the installed supplement. Know where the disconnect is before engaging.",toggle(true)),
      r("override","yoke","Pitch & roll","Check override","For this ground test only, verify you can overpower the engaged system in both pitch and roll. Be ready to disconnect.",
        "In flight, disconnect the autopilot before hand-flying. Fighting it can load up the trim and leave you with a large control force when it disengages.",doIt("Check pitch","Check roll")),
      r("disconnect","yoke","A/P TRIM DISC","Press & confirm",
        "Press the disconnect on the control wheel. Check for the disconnect sound and confirm the autopilot disengages.",
        "Hearing the alert and seeing the correct mode are both part of the check.",doIt("Press disconnect","Verify alert & AP off")),
      switchOff("fd","Flight director","Turn the flight director off and verify its command bars are removed.","The flight director and autopilot are different modes."),trim)]:[]),
    group("Engine run-up",
      r("rpm","rpm","Throttle","1,800 RPM",
        "Verify the engine is warm enough and the area behind is clear. Hold the brakes. Smoothly increase power and check the tachometer. Look outside for movement.",
        "Establish a steady starting RPM before comparing the magnetos.",set("1,800","1,000","1,800","2,400")),
      r("mags","mag","Magnetos","Check both sides",
        "Start at 1,800 RPM. Read R, return to BOTH, then read L and return to BOTH. Maximum drop on either side is "+limit+" RPM. The drops must be within 50 RPM of each other.",
        "Check each drop against "+limit+" RPM and the difference against 50 RPM. A zero drop can mean a faulty ground or incorrect timing. Stop for roughness or suspect readings. Keep the key away from OFF during this test.",
        inspect(["Switch to R","Return to BOTH","Switch to L","Return to BOTH"],"R 1,700 · L 1,680 RPM. Both recover to 1,800. Running smooth.",
          "R 1,660 · L 1,740 RPM. Both recover to 1,800.",
          "The drops are 140 and 60 RPM. That’s an 80 RPM difference, beyond 50. Resolve it before departure.",false,["Within limits","Stop departure"])),
      r("vac","meter","Vacuum",g?"Check if fitted":"Check",
        (g?"If installed, check VAC on the ENGINE page.":"Check the vacuum gauge.")+" The normal range here is 4.5–5.5 inches of mercury.",
        g?"On a vacuum-equipped NAV III, suction drives the standby attitude indicator. A working primary screen can hide a lost backup." :
          "Suction drives the attitude and heading indicators. Check the gauge and the left and right pump warnings. One pump can keep the reading normal after the other fails."),
      r("engine","oil","Engine indications","Normal","Scan oil pressure, oil temperature, fuel flow and the other engine indications. Look for trends as well as limits.",
        "A new leak, temperature rise or pressure loss warrants investigation before departure."),
      r("electric","power",g?"Amps & volts":"Ammeter","Check",
        g?"With the electrical equipment needed for flight on at 1,800 RPM, check for zero or positive amps, 27–29 volts and no electrical alerts. Reduce the load before idle." :
          "For this night flight, check the ammeter at 1,800 RPM. Add the landing light for 3–5 seconds. The needle should stay within one needle width of its starting position. Remove the test load.",
        "A battery can power the panel even if the alternator is failing. Adding a load at run-up speed tests whether the alternator can keep up."),
      r("lights","alerts","Annunciators","Clear","Read the annunciator panel. Confirm no alerts remain.",
        "Investigate what triggered an alert even if the engine sounds normal.",
        inspect("Scan panel","No annunciations remain.",(g?"LOW VOLTS":"VOLTS")+" remains on at 1,800 RPM.","A warning that persists at run-up speed needs investigation before flight. Don’t dismiss it as a low-idle effect.")),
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
        "Name the runway, expected roll and speeds, reasons to stop and landing options after liftoff. Check final before entering. Once lined up, match the runway number and heading.",
        "Choose a point to check acceleration while there’s still room to stop. Reject promptly for low power or airspeed that fails to build."),
      g&&r("strobe","switch","Strobes","On","For this takeoff, switch the strobes on. Consider the effect on other pilots and follow the aircraft procedure.",
        "Confirm the lighting as you transition from taxi to takeoff.",toggle(true)),release(false)));
}

const speed=(id,title,target,how,why,choice,...options)=>
  r(id,"speed",title,target,how,why,set(String(choice),...options.map(String)));
const approachSpeed=speed("initial","Flaps-up approach","65–75 KIAS",
  "Start this separate approach example with flaps already up. Choose a speed inside the handbook range in knots indicated.",
  "The descent exercise practiced a flap limit. If flaps are already extended, use the guidance for the actual configuration. Never retract just to match a practice example.",70,55,70,85);
const configureFlaps=r("configure","flaplever","Flaps","As required",
  "You’re at 95 KIAS with flaps up. Which setting can you select at this speed? "+flapsLimit,
  "The white arc ends at 85 KIAS. This 172S permits the first 10° at a higher speed. Slow below 85 KIAS before adding more flap.",set("10°","10°","20°","30°"));
function takeoff(g,short){
  return phase(g?138:short?92:91,(short?"Short field with an obstacle, 2,550 lb, dry level pavement and calm wind. ":"Normal departure. ")+
    "Low field elevation. Check performance, runway, wind and obstacle margins before the exercise. Use your instructor’s briefing for a rejected takeoff.",
    group("Takeoff roll",
      short?r("flaps","flaplever","Takeoff flaps","10°","Use 10° for this 2,550 lb short-field exercise. Verify the flap indicator and both surfaces before the roll.",
        "Check the weight and conditions in Figure 5-5. Speeds and distances change across the different weight charts.",set("10°","Up","10°","20°")):flapTakeoff(g),
      short&&brakes,
      maxPower(short ?
        "Hold the brakes and advance smoothly to full throttle. Verify expected power, smooth running and normal engine indications before brake release." :
        "On the correct runway with takeoff authorized, advance smoothly to full throttle. Check power, engine indications and acceleration early. Steer with rudder.",
        "Reject the takeoff for rough running, poor acceleration, abnormal engine indications or missing airspeed as speed builds. Keep straight, reduce power to idle and brake as needed."),
      mixtureForPower(g),short&&release(true),
      short?r("rotate","yoke","Elevator","Slightly tail low",
        "Keep straight and establish the briefed slightly tail-low attitude. Let the airplane lift off as it accelerates.",
        "At 2,550 lb the short-field chart shows 51 KIAS at liftoff and 56 KIAS at 50 ft. These are two different points. A steep pull can cost you the speed needed to climb.",doIt("Set attitude")):
        speed("rotate","Lift nosewheel","55 KIAS",
          "Check that airspeed is increasing normally. At the target, use smooth back pressure to lift the nosewheel.",
          "The speed cues a pitch change. Let the airplane fly off as it accelerates.",55,45,55,70)),
    group("Climb-out",
      short?speed("speed","Obstacle climb","56 KIAS",
        "With 10° of flap at 2,550 lb, hold the specified indicated airspeed until all obstacles are clear.",
        "Using the flaps-up best-angle speed here would change the flight path the short-field chart assumes.",56,50,56,75):
        speed("speed","Initial climb","70–80 KIAS",
          "Use the normal takeoff checklist range for this exercise. Set attitude visually and cross-check airspeed, track and climb.",
          "The checklist on page "+(g?"4-18":"4-15")+" gives 70–80 KIAS. The table on page "+(g?"4-3":"4-5")+" gives 75–85. This example uses 75. Resolve the difference with your instructor and your airplane’s current approved handbook before flight.",75,55,65,75),
      short?r("retract","flaplever","Flap retraction",g?"Slowly above 60":"Slowly after 60",
        "Clear all obstacles. Accelerate "+(g?"above":"to at least")+" 60 KIAS, then retract slowly. Verify continued climb.",
        "Removing flap changes lift and pitch. At 56 KIAS you’re still below the retraction speed, even if the obstacle is behind you.",
        doIt("Obstacles clear",g?"Above 60 KIAS":"At least 60 KIAS","Retract slowly")):
        r("retract","flaplever","Flaps","Up when safe","Keep 10° until all obstacles are clear, you’re at a safe altitude and you have at least 60 KIAS. Retract and verify continued climb.",
          "Reaching the speed alone doesn’t guarantee clearance. Control the pitch change and watch airspeed as the flaps come up.",doIt("Clear, safe height & speed","Retract flaps"))));
}

function climb(g){
  return phase(g?139:92,"Normal en route climb at low altitude. For maximum performance, use the appropriate chart for the airplane, weight and conditions.",
    group("Climb",
      speed("speed","Climb speed","70–85 KIAS","With flaps up, establish a normal en route climb near sea level. Choose a speed in the 75–85 KIAS sea-level range. Scan for traffic above and ahead.",
        "The checklist gives 70–85 KIAS overall. The Section 4 table gives 75–85 at sea level and 70–80 at 10,000 ft. A little speed above best rate helps cooling and the view ahead.",80,60,80,95),
      maxPower("Verify full throttle and normal engine indications. Hold the climb attitude with the controls, then trim away steady pressure.",
        "Power and airspeed both affect engine cooling. Monitor temperatures and keep checking the flight path and traffic."),mixtureForPower(g,true)));
}

function cruise(g){
  return phase(g?139:92,"Level off and let the airplane accelerate. Use the cruise performance chart for the actual altitude and temperature before picking an RPM.",
    group("Level flight",
      r("power","rpm","Cruise power","2,100–2,700 RPM",
        "At 4,000 ft pressure altitude and standard temperature, the plan calls for 2,400 RPM. Check Figure 5-8 before setting power. Stay at or below 75% for this cruise.",
        "At 2,550 lb with the recommended lean mixture, that gives 61% power and 8.5 gallons per hour. At 2,000 ft on a standard day the same RPM gives 64% and 9.0 gallons per hour.",set("2,400","1,800","2,400","2,800")),
      adjustTrim,
      r("lean","mixture","Mixture","Lean",
        "Once level and stable at 75% power or less, follow the handbook’s exhaust gas temperature (EGT) procedure. For the chart’s fuel burn, set 50°F rich of peak EGT.",
        (g?"A negative ΔPEAK can appear on either side of peak. Track fuel flow and which way you moved the mixture." :
          "Make small changes and let the gauge catch up. This handbook prohibits continuous operation lean of peak.")+" Check smoothness. Recheck the mixture after power or altitude changes.",doIt("Review leaning method","Check engine & fuel flow")),
      g&&navReview),
    group("En route scan",
      r("review","gauges","Fuel & position","Compare to plan",
        "Read elapsed time and compare estimated fuel used with the tank indications. Check position and time to the next point, destination weather and options.",
        g?"The G1000 fuel remaining calculation starts from the quantity entered and subtracts fuel flow. It can miss a tank leak. Compare it with both tank indications and elapsed time." :
          "Check both tanks in level, coordinated flight. Even on BOTH they can feed unevenly. Compare the total with your plan and look for an unexpected change on either side.",
        inspect("Compare fuel","You planned on 14 usable gallons per tank here, including reserve. Both gauges read about 14.",
          "You planned on 14 usable gallons per tank here, including reserve. Both gauges read about 8.",
          "You’re seeing about 16 gallons total instead of 28. Treat the shortfall as real. Reassess landing options now, allow for a possible leak and get help as needed.",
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
    group("Fuel & engine",supply("Verify BOTH and confirm sufficient fuel for the landing and a go-around. Point at the selector and say its position."),rich(true)),
    group("Lights & systems",
      r("light","switch","Landing & taxi lights","On",
        "Identify both switches by their labels and verify each one is on.",
        "Lights help others see you. Keep scanning for traffic. At a towered airport, confirm landing clearance for the correct runway.",doIt("Landing light on","Taxi light on")),autopilot,g&&power12));
}
function landing(g,short){
  return phase(g?141:93,
    (short?"Short field with an obstacle, 2,550 lb, dry level pavement and calm wind. Check the landing performance chart. ":"This example uses full flaps in smooth air. ")+
    "Review your instructor’s stabilization criteria. Rehearse a go-around if the approach or landing becomes unsafe.",
    group("Final approach",approachSpeed,short?fullFlaps:
      r("flaps","flaplever","Wing flaps","As required",
        flapsLimit+" This approach calls for full flaps in stages. Current airspeed is 70 KIAS.",
        "As drag changes, adjust pitch and power to stay on the intended flight path. Go around if unstable.",
        doIt("10°","20°","30°")),
      short?speed("speed","Full-flap final","61 KIAS",
        "In smooth air at 2,550 lb, hold 61 KIAS with full flaps until the flare. Use power to control the glidepath. Monitor obstacle clearance and the touchdown point.",
        "Figure 5-11 assumes 61 KIAS at 50 ft. Extra speed means extra float. If the touchdown point or stopping margin is slipping away, go around.",61,50,61,75):
        speed("speed","Full-flap final","60–70 KIAS",
          "Confirm full flap position and stabilize within the range. Look outside for drift, alignment and how the runway is changing in the windshield.",
          "The flaps-up target is different. Use the correct configuration for the conditions and be ready to go around.",65,55,65,80),
      g&&adjustTrim,
      short&&r("idle","throttle","Power","Idle",
        "Reduce power smoothly to idle "+(g?"as the last obstacle is cleared.":"after clearing the last obstacle.")+" Adjust pitch to hold approach speed until the flare.",
        "As power comes out, the nose may need to come down to maintain speed. Keep watching the touchdown point.",set("Idle","Idle","Cruise","Full"))),
    group("Touchdown & rollout",mains,
      !short&&r("nose","landing","Nosewheel","Lower gently",
        "Keep directional control with the rudder. Ease the nosewheel onto the runway as speed decays. Maintain appropriate wind corrections.",
        "Avoid dropping the nose onto the runway. Keep flying the airplane through the rollout.",doIt("Ease nose down")),
      r("braking","pedals","Wheel brakes",short?"Heavy as needed":"Minimum needed",
        (short?"Immediately after the mains touch, lower the nosewheel carefully. Apply heavy toe braking as needed without skidding." :
          "With the wheels down, use the tops of both rudder pedals. Apply only the braking needed.")+" Maintain directional control.",
        "Braking depends on tire grip. Watch for skidding and adjust toe pressure as needed. The parking brake is for a stopped airplane.",doIt(short?"Lower nosewheel & brake":"Brake as needed")),
      short&&r("up","flaplever","Wing flaps","Retract",
        "For maximum braking in this 172S, identify the flap lever, retract the flaps and hold the yoke full back. Maintain direction and brake without skidding.",
        "Reducing lift puts more weight on the wheels. Practice this short-field technique with your instructor. On an ordinary landing, wait until safely clear for cleanup.",set("Up","Up","10°","30°"))));
}

function goAround(g){
  return phase(g?142:93,"Low-elevation go-around from full flaps with an obstacle ahead. Coordinate power, attitude and configuration. Keep traffic in sight and tell ATC when workload permits. Brief the climb path with an instructor.",
    group("Stop the descent",
      maxPower("Apply full power smoothly without delay. Control pitch and use rudder to stay aligned. Watch the flight path and traffic.",
        "Approach trim and added power can pitch the nose up sharply. Brief mixture before landing. Above 3,000 ft"+(g?" pressure altitude":"")+", this go-around procedure calls for leaning for maximum RPM."),
      r("first","flaplever","Flaps","20°",
        "Immediately after applying full power, reduce flaps from 30° to 20°. Verify the position while controlling pitch and direction.",
        "Taking all the flap out at once can cause a loss of lift close to the ground.",set("20°","Up","10°","20°")),
      speed("speed","Climb","60 KIAS","Establish the climb attitude with 20° of flap. Cross-check airspeed, flight path, traffic and obstacles.",
        "A nose-high attitude can hide a continuing descent. Check that you’re climbing and keep the airplane coordinated.",60,50,60,75)),
    group("Climb & clean up",
      r("second","flaplever","Flaps","10°",
        g?"Page 4-22 lists 10° as the obstacle is cleared. Page 4-44 describes 10° and safe airspeed until clear. Resolve the timing with your instructor and the airplane’s approved handbook before flight." :
          "For this obstacle, reduce to 10° and maintain a safe airspeed until clear. Monitor the climb and flight path.",
        "Flap retraction reduces drag but also changes lift and pitch. Stay ahead of the control forces and check the actual flap position.",set("10°","Up","10°","20°")),
      r("retract","flaplever","Final retraction","Safe height & 65+",
        "Once clear of all obstacles, check for a safe altitude and at least 65 KIAS before selecting UP. Verify continued climb and retrim.",
        "Count three checks before the last 10° comes out. Obstacles clear, safe height, enough airspeed.",doIt("Clear & at safe height","Check 65 KIAS or more","Select up"))));
}

function afterLanding(g){
  return phase(g?142:93,"This example starts as you exit the landing runway. Stay heads-up until clear and safely stopped. Follow tower instructions and review FAA AIM 4-3-21.",
    group("Runway clear",clear,up,
      g&&switchOff("strobe","Strobes","Switch off the strobe lights.","Avoid dazzling other pilots on the ground."),
      g&&switchOff("land","Landing light","Turn off the landing light for taxi in this exercise.","Use the lighting appropriate to the movement area and conditions."),
      g&&r("taxi","switch","Taxi light","As desired","Select lighting for the taxi route and nearby people.","Avoid shining lights at other crews.")),
    group("Taxi in",
      r("in","taxi","Taxi route","Brief & confirm",
        "Switch to Ground when Tower directs. Obtain taxi clearance, trace the route to parking and confirm hold-short points. Check lights, ground mixture and traffic before moving.",
        "Ask before crossing another runway unless explicitly cleared. Keep altitude reporting and ADS-B Out enabled as equipped until parked. Follow local instructions.",doIt("Trace route","Confirm instructions")),
      r("wind","yoke","Wind correction","Reposition",
        "Wind is now from behind and right. Turn the yoke away from the wind and hold the elevator down in this quartering tailwind.",
        "Reassess after every turn. A control position that protected the airplane before the turn may be wrong afterward.",
        doIt("Yoke left","Elevator down"))));
}

function secure(g){
  return phase(g?142:93,"Park in the designated position. Keep people and equipment clear until the engine and propeller have stopped. Include the local shutdown and tie-down procedures.",
    group("At parking",parking(true),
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
      g&&r("standby","switch","Standby battery","Off","Set STBY BATT to OFF. Check the displays go dark.",
        "The standby battery can power essential equipment with the master off.",set("Off","Off","Arm"))),
    group("Secure the airplane",
      r("lock","lock","Control lock","Install","Align the holes on top of the pilot’s control wheel shaft and collar. Insert the approved lock with its flag covering the ignition switch.",
        "The lock holds the ailerons neutral and the elevator slightly down. The flag reminds the next pilot to remove it before starting.",doIt("Install lock")),
      r("tank","selector","Fuel selector","Left or right","For parking, select one tank to reduce crossflow between tanks. This example chooses LEFT.",
        "The parking position is different from the takeoff setting. Confirm BOTH in the next departure checks.",set("Left","Left","Both")),
      r("outside","tie","Postflight","Secure & report",
        "Chock the wheels. Follow Section 8 for gust locks, wing, tail and nose tie-downs and the pitot cover. Secure the doors and baggage. Walk around and report defects.",
        "Check for fresh oil or fuel stains, damaged tires and brake leaks. A new streak may be the first warning the next crew gets. Record it for the operator.",doIt("Check tie-downs & covers","Report discrepancies"))));
}

export function normal(id,glass=false,warm=false){
  const build={bstart:beforeStart,start,taxi,runup,climb,cruise,descent,preland:beforeLanding,
    takeoff:g=>takeoff(g,false),shortto:g=>takeoff(g,true),
    landing:g=>landing(g,false),shortland:g=>landing(g,true),
    goaround:goAround,afterland:afterLanding,secure};
  return build[id](glass,warm);
}
