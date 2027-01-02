import { revealInPlace } from "./reveal-in-place.js?v=c2f8d58401";
import { frame, chips } from "./base.js?v=c2f8d58401";
import { h, esc, shuffle } from "../core/util.js?v=c2f8d58401";
import { addMemoryScene } from "./memory-scenes.js?v=c2f8d58401";
import { openingScene } from "./memory-cases.js?v=c2f8d58401";
// Each item pairs its letter or index, meaning and explanation with a practice situation.
export const SETS = {
  handprop: { list: true, name: "Propeller safety", what: "A starter won’t turn. What now?", src: "AFH 2", items: [
    ["1", "Stop the attempt",
      "Do not try another start until the cause and applicable procedure are clear.",
      "The starter clicks but the propeller stays still. What is the first priority before anyone troubleshoots?"],
    ["2", "Keep everyone clear",
      "Treat the ignition as live even if the switch reads OFF. Stay outside the propeller arc.",
      "A bystander walks toward the propeller to help. Which safeguard matters immediately?"],
    ["3", "Get qualified help",
      "Ask your instructor and maintenance personnel to address the problem. Never improvise a hand start.",
      "The starting attempt has stopped and everyone is clear. Who should resolve the fault?"]
  ] },
  atomato: { name: "ATOMATOFLAMES", what: "Day VFR equipment for a typical trainer", src: "14 CFR 91.205(b)", items: [
    ["A", "Airspeed indicator",
      "Compare indicated airspeed with the limit for the selected flap position and the units in your handbook.",
      "Which instrument lets you compare your approach speed with the flap limit in flight?"],
    ["T", "Tachometer for each engine",
      "The tachometer shows revolutions per minute. Check the expected RPM and its limits for this engine.",
      "The run-up procedure calls for a particular RPM. Which instrument do you read?"],
    ["O", "Oil pressure gauge (pressure systems)",
      "Check pressure immediately after start, using the airplane’s time and pressure limits. Lost pressure can mean lost lubrication.",
      "Right after start, which indication tells you the oil pump is delivering pressure?"],
    ["M", "Manifold pressure gauge (altitude engines)",
      "An altitude engine can deliver rated takeoff power from sea level up to an established higher altitude. The standard naturally aspirated 172S engine doesn’t qualify.",
      "An altitude engine has a gauge for the pressure of the air entering the cylinders. Which one?"],
    ["A", "Altimeter",
      "Set the local pressure and allow for instrument and temperature errors. Compare altitudes with the same reference.",
      "You need your height above mean sea level to compare with an airspace floor. Which instrument do you set and read?"],
    ["T", "Temperature gauge (liquid-cooled engines)",
      "Monitor coolant temperature on a liquid-cooled engine. The air-cooled 172S uses a different temperature check.",
      "This airplane has a liquid-cooled engine. Which item monitors its coolant?"],
    ["O", "Oil temperature gauge (air-cooled engines)",
      "The oil carries heat away. Compare temperature with the allowed range and check oil pressure too.",
      "In an air-cooled engine, which item shows how hot the circulating lubricant has become?"],
    ["F", "Fuel gauge for each tank",
      "Compare each indication with the usable fuel you verified during preflight.",
      "You verified both tanks visually. Which panel indication do you cross-check for each tank?"],
    ["L", "Landing gear position indicator (retractable gear)",
      "Verify the indicated position against the checklist. A down command alone doesn’t show the gear locked. A standard Skyhawk has fixed gear.",
      "You move the gear lever down in a retractable. Which required indication should confirm the result?"],
    ["A", "Anticollision lights when required",
      "§91.205(b)(11) covers small civil airplanes certificated under Part 23 after March 11, 1996. For an in-flight failure, if safe, that provision allows continuation to a stop for repair or replacement. Check §91.209 too.",
      "A wingtip strobe in a required collision-warning system fails. Which day equipment item needs attention?"],
    ["M", "Magnetic direction indicator",
      "A magnetic compass gives an independent heading reference. Read it in steady, unaccelerated flight.",
      "The heading gyro drifts. Which independent instrument uses Earth’s magnetic field?"],
    ["E", "ELT, if required by 91.207",
      "Review the inspection date and battery status. One exception covers training entirely within 50 NM of the starting airport. Check §91.207 before relying on an exception.",
      "Which item sends a distress signal to help searchers locate an airplane after an accident?"],
    ["S", "Safety belts and required restraints",
      "Check approved belts or restraints for occupants age two and up. For small civil airplanes check shoulder harnesses or approved restraints at front seats if made after July 18, 1978 and all seats after December 12, 1986.",
      "A passenger finds a frayed lap strap. Which equipment item does that affect?"]
  ] },
  flaps: { name: "FLAPS", what: "Equipment added for night VFR", src: "14 CFR 91.205(c)", items: [
    ["F", "Fuse spares",
      "For equipment using fuses, one spare set or three of each required kind must be accessible to the pilot in flight.",
      "The airplane uses replaceable fuses. Which part of the night equipment list requires the pilot to have spares within reach?"],
    ["L", "Landing light",
      "The night VFR equipment rule adds an electric landing light for hire. Always check the airplane’s requirements too.",
      "Which part of this night list specifically depends on whether the operation is for hire?"],
    ["A", "Anticollision light system",
      "Look for an approved aviation red or aviation white system. Check its operation before departure.",
      "The rotating red beacon and strobes belong to which system?"],
    ["P", "Position lights",
      "Steady red on the left, green on the right and white facing aft help you judge which way traffic is pointing.",
      "From behind another airplane you see a steady white light. Which set also includes steady red and green?"],
    ["S", "Source of electrical energy",
      "The power available must be adequate for all installed electrical and radio equipment.",
      "The lights work on the ramp, but can you support the installed radios and lights together? Which item addresses capacity?"]
  ] },
  arrow: { name: "ARROW", what: "Documents on board", src: "14 CFR 91.203, 91.9 · 47 CFR 87.18 · PHAK 9", items: [
    ["A", "Airworthiness certificate",
      "Displayed at the cabin or cockpit entrance, legible to passengers or crew. 91.203(a)(1), (b).",
      "Which document must be displayed at the cabin or cockpit entrance where passengers or crew can read it?"],
    ["R", "Registration certificate",
      "Check the N-number and registered owner. Initial registration normally runs seven years from the end of the issue month. An ownership transfer ends it sooner. 91.203(a)(2), 47.40, 47.41.",
      "Which document connects this N-number with the registered owner?"],
    ["R", "Radio station license (FCC)",
      "The U.S. station is generally licensed by rule when carriage is voluntary and both flights and communications are domestic. See 47 CFR 87.18(b).",
      "You plan an international flight using the airplane’s VHF equipment. Which document involves the FCC?"],
    ["O", "Operating limitations",
      "Check the approved manual and applicable supplements for this airplane. Look for required markings and readable placards too. 91.9.",
      "A placard sets a flap speed limit. Which ARROW item includes that placard?"],
    ["W", "Weight and balance data",
      "Use the current empty weight and moment for this particular airplane. Check for updates after equipment changes before working out loaded weight and CG.",
      "New avionics changed the empty weight and moment. What must you update before doing the loading calculation?"]
  ] },
  av1ate: { name: "AV1ATE", what: "Required inspections", src: "14 CFR 91.171, 91.207, 91.409, 91.411, 91.413", items: [
    ["A", "Annual inspection, within the preceding 12 calendar months",
      "Find the signed inspection entry and approval for return to service. Count to the end of the 12th calendar month. Check for alternative inspection programs under 91.409.",
      "Which normal inspection is due every 12 calendar months even on a seldom-flown private trainer and covers the entire airplane?"],
    ["V", "VOR check",
      "For IFR using VOR navigation, find the date, place, bearing error and signature for the check in the preceding 30 days. An approved procedure is another option under 91.171.",
      "This IFR flight relies on ground-based radials. Which 30-day receiver record might be needed?"],
    ["1", "100-hour inspection",
      "Typically required for passenger carriage for hire or paid instruction when the instructor or school supplies the airplane. An annual can satisfy this inspection. See §91.409(b).",
      "The school provides both the airplane and paid instruction. Which additional recurring airframe inspection do you check?"],
    ["A", "Altimeter, static and altitude reporting",
      "Check for testing within the preceding 24 calendar months for IFR in controlled airspace. See §91.411.",
      "Which 24-calendar-month requirement applies to the pressure instruments for IFR in controlled airspace?"],
    ["T", "Transponder, within 24 calendar months",
      "Check before using the transponder even on VFR flights. Look for any later work that could have affected altitude reporting. 91.413.",
      "You plan to squawk a discrete code on a VFR trip. Which 24-calendar-month inspection applies to that equipment?"],
    ["E", "ELT: inspect within 12 calendar months",
      "For an ordinary battery, replace or recharge after more than one cumulative hour of use or when half the useful life or charge life has elapsed. Check the recorded expiration too. 91.207.",
      "The emergency transmitter has accumulated more than an hour in use. Which item needs a battery check?"]
  ] },
  pilotdocs: { list: true, name: "Pilot papers", what: "Check the pilot’s documents for a typical student solo cross-country", src: "14 CFR 61.3(a), (c); 61.51(i); 61.87(n)", items: [
    ["1", "Pilot certificate",
      "Keep the certificate on you or readily accessible in the airplane. The instructor records your solo authorization in your logbook. 61.3(a)(1), 61.87(n).",
      "Which FAA document identifies you as a student pilot or shows the pilot privileges you hold?"],
    ["2", "Government-issued photo ID",
      "Bring acceptable photo identification, such as a valid U.S. driver’s license or passport. Check that the name matches your pilot certificate. 61.3(a)(2).",
      "An inspector wants to match your face to your name. Which form of identification do you show?"],
    ["3", "Medical certificate",
      "For the usual third-class medical, check the exam date, your age at the exam and any limitations. Have it on you or readily accessible. BasicMed has separate rules. 61.3(c), 61.23.",
      "You are using a third-class qualification for this flight. Which document records it?"],
    ["4", "Endorsed student logbook",
      "Carry the endorsed logbook and any other required records on every student solo cross-country. On every solo, local ones too, check the date: you need an endorsement for that make and model from an instructor who trained you within the preceding 90 days. 61.51(i)(2), 61.87(n).",
      "You are a student departing on a solo cross-country. Where do you carry your instructor’s route endorsement?"]
  ] },
  nwkraft: { name: "NWKRAFT", what: "Know before you go (a training aid for 14 CFR 91.103)", src: "14 CFR 91.103 · AIM 5-1-3 · training aid, not an FAA term", items: [
    ["N", "NOTAMs",
      "Check official NOTAMs for closures, outages and temporary flight restrictions. Compare each effective time with the time you’ll be there. See AIM 5-1-3.",
      "The runway will close for two hours for painting. Where do you check the temporary restriction?"],
    ["W", "Weather reports and forecasts",
      "Compare observations with forecasts for departure, en route, arrival and alternatives. Look for changes during the time you plan to fly. See §91.103(a).",
      "What tells you whether the ceiling is expected to fall before arrival?"],
    ["K", "Known ATC delays",
      "Check delays advised by ATC. Revisit fuel, weather windows and daylight if a wait changes your arrival time. See §91.103(a).",
      "Flow control may keep outbound flights on the ground for an hour. Which item covers that delay?"],
    ["R", "Runway lengths",
      "Check every airport you plan to use, even on a local flight. Compare current published lengths with temporary reductions. See §91.103(b).",
      "You check how much pavement is actually available at each airport. Which part of NWKRAFT is that?"],
    ["A", "Alternatives",
      "Pick usable options and a decision point. If weather changes, when would you turn back, divert or wait? See §91.103(a).",
      "If the destination drops below your minimums, which part asks where else you can go?"],
    ["F", "Fuel requirements",
      "Allow for wind and weather. For VFR in an airplane plan to the first intended landing, plus at least 30 minutes by day or 45 at night at normal cruise. See §91.151.",
      "A stronger headwind adds 25 minutes to the trip. What must you recalculate to protect the reserve?"],
    ["T", "Takeoff and landing distance",
      "Use the airplane’s performance data for today’s weight, wind, temperature, pressure altitude and runway. Check obstacle clearance separately from ground roll. See §91.103(b).",
      "Which item uses aircraft performance, weight and weather to work out how much pavement the airplane needs?"]
  ] },
  cigars: { name: "CIGARS", what: "Before takeoff", src: "AFH 2 (before-takeoff check) · AOPA Flight Training · training aid, not an FAA term", items: [
    ["C", "Controls free and correct",
      "Check full travel in each direction. Turn the 172S yoke left and look for the left aileron up and the right one down. A free control can still be rigged incorrectly.",
      "You turn the yoke left and have a clear view of the wing. Which check includes verifying the direction of aileron movement?"],
    ["I", "Instruments and avionics set",
      "Heading indicator matches the compass, altimeter set, radios and transponder set.",
      "ATIS gives a new pressure setting. Which group includes checking the altimeter?"],
    ["G", "Gas: fuel and mixture",
      "Verify usable fuel, the selector and the mixture. The 172S checklist calls for BOTH and mixture RICH before takeoff, leaned for maximum RPM above 3,000 feet.",
      "You find the selector still on a single tank. Which check would catch that?"],
    ["A", "Attitude: flaps and trim set",
      "Trim and flaps in the takeoff position your POH calls for.",
      "Your trainer was last configured for landing. Which check catches leftover flap and trim settings?"],
    ["R", "Run-up complete",
      "Compare each RPM drop and the difference between them with the POH limits. A 90 and a 110 RPM drop differ by 20 RPM. Check oil pressure, temperature and the other required indications.",
      "Which check includes reviewing the result of the magneto test?"],
    ["S", "Seat belts, harnesses and doors",
      "Everyone belted in, doors and windows latched.",
      "A passenger’s door is still ajar. Which part of the cabin check catches that?"]
  ] },
  lca: { list: true, name: "Lights-camera-action", what: "A final cross-check at the runway", src: "AIM 4-1-20, 4-3 · 14 CFR 91.129 · Training aid", items: [
    ["L", "Lights",
      "Check exterior lights as appropriate for the conditions and the aircraft. Avoid blinding others.",
      "You are about to enter a runway. Which reminder covers the airplane’s visibility to others?"],
    ["C", "Camera",
      "Confirm the assigned code and altitude reporting. Normally these are already active for movement on the surface.",
      "Which word reminds you to confirm the correct code and altitude reporting?"],
    ["A", "Action",
      "At a towered field, verify takeoff clearance. Line up and wait still means wait. Check for conflicts before applying power and verify normal indications on the roll.",
      "Takeoff is authorized and the runway is clear. Which word prompts the power and instrument checks during the roll?"]
  ] },
  gumps: { name: "GUMPS", what: "Before landing", src: "AFH 9 (before-landing checks) · AOPA Flight Training · training aid, not an FAA term", items: [
    ["G", "Gas: fuel selector and quantity",
      "Selector where your POH says, and enough fuel for a go-around.",
      "Before landing you verify that the selected tank has enough fuel for another circuit. Which item is this?"],
    ["U", "Undercarriage",
      "Retractable gear: down and locked. Fixed gear: say it anyway, so the habit is there for the next airplane.",
      "On a retractable, which check leads you to look for gear down and locked?"],
    ["M", "Mixture",
      "Check the mixture position specified by your POH for landing and a possible go-around. Airport elevation can matter.",
      "At a high airport you check the POH for the correct setting of the red engine control. Which item applies?"],
    ["P", "Propeller",
      "With a constant-speed propeller, set as your POH says. A fixed-pitch propeller has no control to set.",
      "In a fixed-pitch trainer you have no blue RPM lever. Which item do you still consider?"],
    ["S", "Seat belts and switches",
      "Verify belts and harnesses. Check lights, pumps and other switches as directed for this airplane.",
      "Your passenger has loosened a restraint on downwind. Which before-landing reminder catches that?"]
  ] },
  fivec: { list: true, name: "5 Cs", what: "Lost in flight · keep control first", src: "PHAK 16 · AIM 6-2, 6-3 · Training aid", items: [
    ["C", "Climb",
      "A safe climb can improve the view and radio or radar coverage. Check weather, terrain, traffic, airspace and aircraft performance. Ask for help right away, even if you can’t climb.",
      "Clear of clouds and airspace conflicts, what may improve line of sight to a ground radio and extend your view?"],
    ["C", "Communicate",
      "Ask ATC for help on the frequency in use. If you need emergency assistance and can’t make contact, try 121.5 MHz. Report your identity, situation, best position, altitude and fuel remaining.",
      "You are already monitoring approach. Which step means making contact early?"],
    ["C", "Confess",
      "Say you’re lost. Tell ATC where and when you were last sure of your position and what heading you’ve flown since. Include altitude and fuel remaining in minutes.",
      "You tell ATC plainly that you are lost and give your last known position. Which C means admitting the problem?"],
    ["C", "Comply",
      "Follow safe instructions. Say “unable” promptly if a heading or altitude would put you in cloud or create another hazard.",
      "ATC offers a heading that you have verified is safe to fly. Which part covers following that help?"],
    ["C", "Conserve",
      "Check fuel and daylight margins. Use aircraft-specific endurance guidance and divert or land before options run out.",
      "You review fuel remaining and choose an appropriate power setting to protect endurance. Which step is that?"]
  ] },
  tvmdc: { name: "TVMDC", what: "Apply wind first. Then take true heading to the compass.", src: "PHAK Ch 16 · training aid", items: [
    ["T", "True heading",
      "Measure true course on the chart, then correct for wind. The direction the nose needs to point, measured from true north, is true heading.",
      "You’ve just corrected your charted course for wind. Which heading do you have before applying variation?"],
    ["V", "Variation",
      "To go from true to magnetic, subtract east variation or add west. Reverse that rule if starting from magnetic.",
      "Which difference comes from true north and magnetic north being in different directions?"],
    ["M", "Magnetic",
      "Measure the nose direction from magnetic north. Variation changes the number even though the airplane still points the same way.",
      "After correcting true heading for local variation, which heading do you have?"],
    ["D", "Deviation",
      "Local magnetic fields in the airplane affect its compass. Use that airplane’s correction card, following the direction printed on it.",
      "Which error can differ from one airplane to the next because of the equipment near the compass?"],
    ["C", "Compass",
      "The heading you actually steer by the compass.",
      "You have applied the aircraft correction card. Which heading do you steer on the magnetic compass?"]
  ] },
  anc: { list: true, name: "Aviate-navigate-communicate", what: "Priorities when things go wrong (a training aid)", src: "AFH 5 · FAA Safety Briefing, May/Jun 2020", items: [
    ["A", "Aviate",
      "Keep the airplane under control. Check attitude and airspeed and keep flying while you handle the problem.",
      "You hear a warning tone and notice the nose dropping. Which priority means regaining control?"],
    ["N", "Navigate",
      "Locate yourself and choose a safe path. Consider terrain, weather, traffic and nearby landing options.",
      "The airplane is under control. Which priority covers choosing a path clear of rising terrain?"],
    ["C", "Communicate",
      "Tell ATC or nearby pilots what is happening and what you need. Ask for help early while keeping control.",
      "You are in control on a safe path. Which priority means telling approach what you need?"]
  ] },
  limits: { list: true, name: "61.89", what: "Student pilot restrictions", src: "14 CFR 61.89(a)", items: [
    ["1", "Carry a passenger",
      "A student pilot in command cannot take a passenger, even for free. See §61.89(a)(1).",
      "A student wants to bring a friend along for free on a solo practice flight. Which restriction applies?"],
    ["2", "Carry property for compensation or hire",
      "A student cannot carry property for compensation or hire. The prohibition applies even with no passenger on board.",
      "A neighbor offers a fee specifically for carrying a parcel. Which restriction names that cargo?"],
    ["3", "Fly for compensation or hire",
      "A student may not act as pilot in command for compensation or hire. The airplane can be empty of cargo and passengers.",
      "Someone offers to pay a student to fly an empty airplane to another airport. Which restriction covers being paid as the pilot?"],
    ["4", "Fly in furtherance of a business",
      "A flight to advance a business can be prohibited even if there is no extra pay for flying.",
      "A student wants to use a solo flight to inspect a work site for their company without extra pay. Which restriction applies?"],
    ["5", "Fly internationally",
      "A narrow training exception covers flights from Haines, Gustavus or Juneau in Alaska to Whitehorse, Canada, and return over British Columbia. See §61.89(a)(5).",
      "A solo student plans a flight from Arizona into Mexico. Which restriction applies to this route?"],
    ["6", "Fly below the student visibility minimum",
      "At least 3 statute miles by day and 5 at night. Neither flight nor surface visibility can fall below that floor. Apply any stricter airspace and endorsement limits.",
      "A student has 4 statute miles of visibility at night. Which limit alone stops the flight?"],
    ["7", "Fly without visual reference to the surface",
      "Being clear of clouds is insufficient if the flight cannot be made with the surface in sight.",
      "There is clear air above an unbroken cloud deck but the student would lose all sight of the ground. What is the issue?"],
    ["8", "Exceed an instructor’s written limitation",
      "An instructor can add limits. Do not exceed them even if another rule would allow the flight.",
      "Your instructor’s written limit is 5 kt of crosswind. The current component is 7 kt. Which restriction applies?"]
  ] },
  imsafe: { name: "IMSAFE", what: "Am I fit to fly?", src: "PHAK Ch 2", items: [
    ["I", "Illness",
      "Am I sick? A minor cold can block your ears or sinuses and cause severe pain as you climb or descend.",
      "You woke up with a fever and blocked sinuses. Which personal check starts here?"],
    ["M", "Medication",
      "Am I taking anything that could affect my judgment or make me drowsy? Nonprescription cold and allergy medicines count.",
      "You took a new allergy tablet. Where do you consider its side effects?"],
    ["S", "Stress",
      "Are worries about work, money, health or family on my mind? Stress leaves less attention for flying.",
      "Work deadlines and money worries keep interrupting your thoughts. Which item is that?"],
    ["A", "Alcohol",
      "No crew duty within eight hours of drinking, while under the influence or at a concentration of 0.04 or higher. Residual symptoms matter too. See §91.17.",
      "You still feel the effects of last night’s drinks. Which specific restriction needs attention?"],
    ["F", "Fatigue",
      "Am I tired? Short sleep slows your reactions and hides your own mistakes from you. Postpone and rest.",
      "You slept three hours after a long shift and are struggling to stay alert. Which check applies?"],
    ["E", "Emotion",
      "Am I upset? If an argument or bad news has hold of your attention, postpone the flight. Some versions use E for Eating.",
      "You are still furious after an argument at the airport. Which item catches that?"]
  ] },
  pave: { name: "PAVE", what: "Four risk categories", src: "PHAK Ch 2", items: [
    ["P", "Pilot in command",
      "Your experience, recent practice, and physical and emotional condition. Use IMSAFE here.",
      "You are legally current but have hardly flown in six months. Where does this risk belong?"],
    ["A", "Aircraft",
      "Whether the airplane is working properly, equipped for the trip and able to carry the fuel and load you plan.",
      "You find that the proposed loading puts the center of gravity outside limits. Where does that belong?"],
    ["V", "enVironment",
      "Weather, terrain, airports, airspace, day or night.",
      "There are towers near the runway and a crosswind is building. Which category fits both?"],
    ["E", "External pressures",
      "Anything that makes you feel you must go: a deadline, someone waiting, or your own pride.",
      "Friends are waiting at the destination and keep texting about the delay. Which category is that?"]
  ] },
  decide: { name: "DECIDE", what: "A decision loop", src: "PHAK Ch 2", items: [
    ["D", "Detect the problem",
      "Notice the loss of detail at the next landmark. A change you expected that never arrives can be a clue too.",
      "You notice that successive landmarks are getting harder to see. Which step is recognizing that change?"],
    ["E", "Estimate the need to react",
      "How much time do you have? A cloud base dropping toward higher ground can shut off an option quickly.",
      "How quickly will the falling ceiling take away a safe route? Which step asks how urgent this is?"],
    ["C", "Choose a safe outcome",
      "Set a goal. Get on the ground in good visibility while you still have safe routes available.",
      "You set the desired outcome of landing safely before visibility worsens. Which step sets that goal?"],
    ["I", "Identify solutions",
      "Which routes still lead to a suitable landing? Check weather, fuel, terrain and airspace.",
      "You compare turning back, landing nearby and taking a different clear route. What are you doing?"],
    ["D", "Do the necessary actions",
      "Put the choice into action. Fly the clear route you have checked and update your navigation and communications.",
      "Having selected a safe diversion, you turn toward the alternate. Which step is taking action?"],
    ["E", "Evaluate the effect",
      "Compare what you see with what you expected. If visibility keeps falling, recognize the new problem and reassess.",
      "You check whether clearance from the clouds is actually improving on the new route. Which step closes the loop?"]
  ] },
  p3: { name: "3P", what: "How to manage risk", src: "PHAK Ch 2", items: [
    ["P", "Perceive",
      "Notice the hazards, using PAVE. Holding short of Runway 9, you get wind from 360° at 13 knots. Your crosswind limit is 8.",
      "You notice the windsock now points straight across Runway 9. Which step starts when you recognize the wind shift?"],
    ["P", "Process",
      "Judge what the hazards mean, using CARE. All 13 knots are across Runway 9, and the runway into the wind is much shorter.",
      "You compare the new crosswind with your personal limit and weigh a shorter runway into the wind. Which step is that?"],
    ["P", "Perform",
      "Carry out the best action, using TEAM. If Runway 36 has enough length for your load, request it. Otherwise reduce weight, wait or cancel.",
      "You request the suitable runway into the wind and follow the new clearance. Which step is that?"]
  ] },
  attitudes: { list: true, name: "Five attitudes", what: "Spot the attitude and learn the antidote", src: "PHAK Ch 2, Fig 2-4", items: [
    ["A", "Anti-authority",
      "Counter it with “Follow the rules. They are usually right.”",
      "“I know the rule, but it just gets in my way.” Which attitude is showing?"],
    ["I", "Impulsivity",
      "Counter it with “Not so fast. Think first.”",
      "“Do anything right now. There’s no time to think.” Which attitude is showing?"],
    ["I", "Invulnerability",
      "Counter it with “It could happen to me.”",
      "“Accidents like that happen to other pilots.” Which attitude is showing?"],
    ["M", "Macho",
      "Counter it with “Taking chances is foolish.”",
      "“I’ll prove to the others I can handle this wind.” Which attitude is showing?"],
    ["R", "Resignation",
      "Counter it with “I'm not helpless. I can make a difference.”",
      "“The outcome is out of my hands anyway.” Which attitude is showing?"]
  ] },
  care: { name: "CARE", what: "Process the hazards (3P step 2)", src: "PHAK Ch 2", items: [
    ["C", "Consequences",
      "What could happen? A lowering cloud base over rising ground can leave very little room to stay clear of both.",
      "Low clouds hide a ridge. You consider what could happen if you continued. Which part examines the possible outcome?"],
    ["A", "Alternatives",
      "Compare the options still open. A short stop and a rental car could be a better way home.",
      "Could you drive, postpone or fly a shorter leg? Which part compares other choices?"],
    ["R", "Reality",
      "Compare your hopes with the evidence. If the ceiling keeps coming down, what supports a prediction that it will lift?",
      "You check the actual weather trend against your hope that it will improve. Which part is that?"],
    ["E", "External factors",
      "Imagine the client moves your meeting to tomorrow. Does that change what you’re willing to fly through?",
      "Would I still be going if the client were away? Which influence are you checking?"]
  ] },
  team: { name: "TEAM", what: "Perform risk management (3P step 3)", src: "PHAK Ch 2", items: [
    ["T", "Transfer",
      "Hand the risk decision to someone else, such as consulting the chief instructor or having a qualified, rested pilot act as pilot in command.",
      "You arrange for a qualified, rested pilot to fly the trip instead of you. Which strategy passes the task to someone else?"],
    ["E", "Eliminate",
      "Remove exposure to the hazard. Canceling today’s flight keeps you out of the storm.",
      "The storm covers every suitable route. You cancel today’s flight. Which strategy is that?"],
    ["A", "Accept",
      "Weigh the benefits and the remaining exposure. A light, steady crosswind on a suitable runway might be well within your capabilities.",
      "After checking your margins, you judge a small remaining risk tolerable with no further changes. Which strategy is that?"],
    ["M", "Mitigate",
      "Reduce the chance or severity of a bad outcome. An early fuel stop gives you a larger cushion if the headwind persists.",
      "You add an earlier fuel stop to reduce the effect of unexpected headwinds. Which strategy is that?"]
  ] },
  p5: { name: "5P", what: "Five things to revisit in flight", src: "PHAK Ch 2", items: [
    ["P", "Plan",
      "Route, weather, fuel, publications: updated throughout the flight.",
      "A closure forces you to revise your route and fuel stops. Which P gets another look?"],
    ["P", "Plane",
      "Mechanical condition, equipment, database currency, automation and backups.",
      "An alternator warning appears. Which P covers this change?"],
    ["P", "Pilot",
      "IMSAFE, proficiency, fatigue. Your guard is lowest at the end of a long day.",
      "You feel unusually tired after the first leg. Which P applies?"],
    ["P", "Passengers",
      "Their needs and pressures. Give them a factual picture and an alternative.",
      "A nervous traveler asks to stop early. Which P prompts you to assess their needs?"],
    ["P", "Programming",
      "Plan when (and when not) to program avionics, so it doesn't capture your attention.",
      "Entering a long new route into the navigator might distract you on final. Which P is about managing that input?"]
  ] },
  safety: { name: "SAFETY", what: "Passenger briefing", src: "PHAK Ch 2 · 14 CFR 91.107", items: [
    ["S", "Seat belts, shoulder harness, seat position",
      "Before taxi, show each passenger how to fasten and release the seat belt and any shoulder harness. Check the seat lock. Wear the restraints during taxi, takeoff and landing.",
      "What should you demonstrate so a passenger can secure and release a restraint and lock the seat?"],
    ["A", "Air vents and environmental controls",
      "Show how to open and aim the vent. Invite passengers to tell you early if they feel sick, cold or too warm.",
      "A passenger says they often feel queasy. Which briefing item covers fresh air and speaking up early?"],
    ["F", "Fire extinguisher",
      "Point out the extinguisher if installed. Explain how to release it from the mount and use it according to the label.",
      "Which part covers the location and use of the portable bottle for a cabin fire?"],
    ["E", "Exits, emergency evacuation, survival kit",
      "Show how to latch and open the doors, how to evacuate and where to meet clear of the propeller. Locate and explain any survival kit.",
      "A passenger needs to know how to open a door and where to meet after getting out. Which topic applies?"],
    ["T", "Traffic and talking",
      "Ask passengers to point out aircraft they see. Explain when to keep conversation to safety matters.",
      "You ask everyone to call out nearby aircraft and pause casual conversation near the runway. Which topic applies?"],
    ["Y", "Your questions?",
      "Leave time for the passenger to speak up. Ask them to show you how they would get out.",
      "Before starting, how do you check whether anyone is still unsure about the briefing?"]
  ] },
  pitfalls: { list: true, name: "Pitfalls", what: "Operational pitfalls (Fig 2-15)", src: "PHAK Ch 2, Fig 2-15", items: [
    ["1", "Peer pressure",
      "A friend’s confidence starts to outweigh your own limits. Ask what you’d decide if you were alone.",
      "Other pilots tease you for waiting out a crosswind and you feel tempted to launch. What is the trap?"],
    ["2", "Mindset",
      "The plan in your head survives a change outside. Say what changed, confirm the new assignment and reset your plan.",
      "You correctly read back the runway change, then keep lining up for the old runway. Which trap fits?"],
    ["3", "Get-there-itis",
      "You stop comparing options because only the original destination seems to count. Pick a diversion point while the choice is still easy.",
      "A pilot refuses every good diversion because only the original destination will do. Which trap fits?"],
    ["4", "Duck-under syndrome",
      "Descending below instrument approach minimums to hunt for the runway spends your obstacle margin. Follow the procedure and go missed when required.",
      "A pilot descends below the published approach minimum to look for the runway. Which trap is this?"],
    ["5", "Scud running",
      "Trying to keep the ground in sight by flying low in instrument conditions leaves little room for wires, terrain or a turn. Divert before the gap closes.",
      "Visibility is below VFR minimums. A pilot keeps descending to follow a road between hills. Which trap is this?"],
    ["6", "Continuing VFR into IMC",
      "Continuing a visual flight into instrument conditions can erase the horizon. Change course early while you have room and visibility. If caught, control by instruments and get help promptly.",
      "A visual pilot deliberately presses on into cloud and loses the horizon. Which trap is this?"],
    ["7", "Getting behind the aircraft",
      "Each new task comes as a surprise. Protect aircraft control, defer optional tasks and use a quiet stretch to get ready for the next change.",
      "Every new radio call and turn takes you by surprise. Which trap reflects falling behind the workload?"],
    ["8", "Loss of positional or situational awareness",
      "The flight no longer matches your mental picture. Keep flying the airplane, cross-check independent clues and ask for help early.",
      "You cannot place the airplane relative to the runway or nearby traffic. Which trap is that?"],
    ["9", "Operating without adequate fuel reserves",
      "Your revised arrival estimate eats into the cushion for delay. Compare fuel remaining with actual burn and take an earlier fuel stop.",
      "You skip a fuel stop even though your revised estimate consumes your reserve. Which trap fits?"],
    ["10", "Descent below the minimum en route altitude",
      "Dipping below the applicable IFR route minimum to get under weather can put terrain in your path. Seek a safe change to the clearance instead.",
      "To stay under weather on an IFR airway, a pilot descends below the applicable minimum en route altitude. Which trap fits?"],
    ["11", "Flying outside the envelope",
      "Confidence in your skills cannot add strength to the wings. Stay inside the airplane’s published operating limits.",
      "A pilot deliberately exceeds the airplane’s published speed limit to make up time. Which trap fits?"],
    ["12", "Neglect of planning, preflight and checklists",
      "Last flight’s inspection can’t catch a new leak. Repeat the preflight and use the checklist even on a familiar route.",
      "A pilot omits the walkaround because the previous flight went well. Which trap fits?"]
  ] },
  hypoxia: { list: true, name: "4 kinds", what: "Types of hypoxia, by cause", src: "PHAK Ch 17", items: [
    ["H", "Hypoxic",
      "Low oxygen pressure at altitude reduces how much oxygen enters the blood.",
      "At altitude, less oxygen pressure is available to move oxygen into the blood. Which kind is this?"],
    ["H", "Hypemic",
      "Blood carries too little oxygen. Examples include carbon monoxide poisoning, anemia and blood loss.",
      "Carbon monoxide has reduced the blood’s ability to carry oxygen. Which kind is this?"],
    ["S", "Stagnant",
      "Too little oxygen-rich blood reaches the tissue. Excessive G, cold or shock can reduce circulation.",
      "The blood contains oxygen but circulation to some tissues has slowed. Which kind is this?"],
    ["H", "Histotoxic",
      "Tissue receives oxygen but cannot use it effectively. Alcohol and certain other drugs can interfere.",
      "The cells receive oxygen but cannot use it because of a toxin. Which kind is this?"]
  ] },
  abcde: { name: "ABCDE", what: "Engine failure in flight", src: "C172S POH 3 · AFH 18 · AIM 6-3 · Training aid", items: [
    ["A", "Airspeed",
      "Establish the glide speed for the airplane and conditions. Protect control while planning a reachable landing.",
      "After a loss of power, which reminder comes first to protect the glide and prevent a stall?"],
    ["B", "Best place to land",
      "Choose a reachable site early. Consider terrain, wind, obstacles and the space needed to land.",
      "You compare reachable landing areas, obstacles and wind. Which reminder applies?"],
    ["C", "Checklist",
      "Use the appropriate aircraft checklist as altitude and time allow. Keep flying toward the landing area.",
      "With control and a landing area assured, you consult the airplane’s emergency procedure as time permits. Which reminder is that?"],
    ["D", "Declare",
      "Declare as soon as workload permits. You can call before finishing a checklist. With ATC, stay on the frequency and keep your code unless directed otherwise. If unable to make immediate contact, use 7700 with altitude reporting if equipped. Try 121.5 MHz as needed.",
      "With time available you report distress, position and intentions. Which reminder is that?"],
    ["E", "Execute",
      "Prioritize a controlled touchdown. Follow the aircraft’s emergency landing checklist as time permits.",
      "You commit to the landing and fly the chosen path through touchdown. Which reminder is that?"]
  ] },
};
export function isList(S) {
  if (!S) return true;
  if (S.list) return true;
  const keys = S.items.map((it) => it[0]);
  if (keys.every((k) => /^\d+$/.test(k))) return true;
  // A real acronym is a short all-caps name (IMSAFE, 3P, AV1ATE). "Hand propping" or "4 kinds" is just a list.
  return !/^[A-Z0-9][A-Z0-9 ]{1,16}$/.test(S.name);
}

const indexes=(key,token)=>{
  const [letter,order]=token;
  const hits=SETS[key].items.flatMap(([code],i)=>code.toLowerCase()===letter?[i]:[]);
  return order?hits.slice(+order-1,+order):hits;
};
function sequence(set,hits){
  const marked=hits.map(i=>set.items[i][0]+", item "+(i+1)+" of "+set.items.length);
  return h("div",{class:"mn-sequence",role:"img","aria-label":[set.name,...marked].join(" · ")},
    set.items.map(([code],i)=>h(hits.includes(i)?"mark":"span",{},code)));
}

// Link a letter to its actual explanation and practice situation. Use the
// same content as the list, including both meanings when a letter repeats.
export function letterCase(reason,token) {
  const key=reason.focus;
  const hits=indexes(key,token);
  if(!hits.length)return reason;
  const {name,items}=SETS[key];
  const ordinal=["","first ","second ","third ","fourth ","fifth "][Number(token[1]||0)];
  const letter=items[hits[0]][0];
  const meaning=hits.map(i=>items[i][2]).join(" ");
  const [,answer,,change]=items[hits.at(-1)];
  return {...reason,letter:token,focus:key+"-"+token,cue:[key,hits[0]],
    question:hits.length>1?"What does each "+letter+" in "+name+" remind you to check?":
      "What does the "+ordinal+letter+" in "+name+" remind you to check?",
    why:meaning, change, answer};
}

// Practice is deliberately local. Recognizing a cue with a short list of options
// should never advance an independently scheduled knowledge question.
export function mount(host, opts = {}) {
  const cue = opts.teaching && opts.cue;
  const keys = cue ? [cue[0]] : opts.sets || [opts.set || "imsafe"];
  const draft = opts.draft || {};
  const first=opts.focus || opts.memory?.cue[0];
  let {key = keys.includes(first) ? first : keys[0], practice = false} = draft;
  // A student can consult the list or switch aids midway through a round.
  // Remember each aid independently for this visit, including option order.
  const sessions = draft.bySet ||= {};
  let session, remaining, round, missed, at, retry;
  function restore(k) {
    key = k;
    session = sessions[key] ||= {open:[]};
    ({remaining, round, missed, at, retry} = session);
  }
  restore(key);
  // A letter link can name an occurrence (“second R”) or ask about
  // both at once. Keep each item's position in the original sequence.
  if (opts.letter && key===opts.focus && !("lookup" in session)) {
    const hits=indexes(key,opts.letter);
    if(hits.length){
      session.lookup=hits;
      hits.forEach(i=>session.open[i]=true);
    }
  }
  // A quiz can point straight to one or two relevant parts of a checklist.
  // The full lesson's opening scene may describe an unrelated decision.
  const focused=opts.embedded && session.open.some(Boolean);
  if(focused && !("lookup" in session)){
    session.lookup=session.open.flatMap((shown,i)=>shown?[i]:[]);
  }
  const F = frame(host, { cls: "capin ctrl-top mnemo" });
  F.root.insertBefore(F.ctrl, F.stage);
  const wrap = h("div", { class: "mn-wrap" });
  F.stage.append(wrap);
  const brief=!focused && opts.brief && openingScene(opts.brief);
  if (cue || (opts.teaching && brief)) {
    // Keep an illustrated clue beside the decision. A long list of
    // definitions can distract from it and give away the follow-up.
    const name=keys.map(k=>SETS[k].name).join(" and ");
    const sketch=h("div",{class:"mn-cue"});
    if(brief) sketch.append(brief);
    else if(opts.letter) {
      const hits=indexes(key,opts.letter);
      sketch.append(sequence(SETS[key],hits));
    } else addMemoryScene(sketch,key,cue[1]);
    const list=h("details",{class:"mn-shelf"},
      h("summary",{},"Review "+name),F.ctrl,F.stage,F.explainEl);
    F.root.prepend(sketch,list);
  }
  const all = () => SETS[key].items.map((_, i) => i);
  const button = (label, onclick, cls = "btn") => h("button", {type:"button", class:cls, onclick}, label);
  const eyebrow = text => h("span", {class:"mn-stat"}, text);
  function reference(s) {
    // In the course, put the situation in view before the answers. Keep
    // the practice round independent, with only its own question visible.
    let picture=brief;
    if (opts.memory && !session.lookup) {
      // The course's mnemonic reference has several different decisions
      // behind one selector. Show the clue for the aid actually in view.
      const cue=key===opts.memory.cue[0] && !opts.focus ? opts.memory.cue : opts.memory.topics[key]?.cue;
      if (cue) {
        picture=h("div");
        addMemoryScene(picture,key,cue[1]);
      }
    }
    const heading=picture && !opts.teaching ? h("div",{class:"mn-case-start"}) : wrap;
    if (heading!==wrap) wrap.append(h("div",{class:"mn-case-head"},picture,heading));
    if (keys.length===1 && (isList(s) || s.name.length < 4)) heading.append(eyebrow(s.name));
    if (keys.length === 1 && !isList(s) && s.name.length >= 4) {
      heading.append(h("div", {class:"mn-word", "aria-hidden":"true"}, s.name));
    }
    const match=session.lookup;
    heading.append(h("p", {class:"mn-ask"}, match || picture ? s.what :
      s.what + (/[.?!]$/.test(s.what) ? " " : ". ") + "Open an item to see why it matters."));
    const ol = h("ol", {class:"mn-list"});
    for (const [index, [letter, item, why]] of s.items.entries()) {
      if(match&&!match.includes(index))continue;
      const summary = h("summary", {},
        h("span", {class:"mn-k"}, letter),
        h("span", {class:"mn-t"}, item));
      const details=h("details", {class:"mn-item"}, summary, h("p", {class:"mn-w"}, why));
      if(match)details.querySelector(".mn-t").prepend(eyebrow("Item "+(index+1)+" of "+s.items.length));
      const active=key, opened=session.open;
      if (opened[index]) {
        details.open=true;
        addMemoryScene(details,active,index);
      }
      details.addEventListener("toggle",()=>{
        opened[index]=details.open;
        if(details.open)addMemoryScene(details,active,index);
      });
      ol.append(h("li", {}, details));
    }
    wrap.append(ol);
    if(match){
      wrap.append(button("Show all "+s.items.length+" items",()=>{
        session.lookup=null;
        draw();
        revealInPlace(wrap.querySelectorAll("summary")[match[0]]);
      }));
      return;
    }
    const action = !round ? "Try 3 situations" : at < round.length ? "Resume practice" : "Review results";
    wrap.append(button(action, () => {
      mode.set("practice");
      start(true);
      revealInPlace(wrap.querySelector(".mn-ask"));
    }));
  }
  function batch(again = false) {
    session.choices = null;
    session.pick = null;
    retry = again;
    round = retry ? missed : remaining.splice(0, 3);
    if (retry) missed = [];
    at = 0;
    draw();
  }
  function start(on) {
    practice = on;
    if (!practice || round) return draw();
    remaining = shuffle(all());
    missed = [];
    batch();
  }
  function another(fn) {
    return () => { fn(); revealInPlace(wrap.querySelector(".mn-ask")); };
  }
  function situation(s) {
    const answer = round[at];
    const [, title, why, cue] = s.items[answer];
    const status = (retry ? "Retry " : "Situation ") + (at+1) + " of " + round.length;
    const ask = h("p", {class:"mn-ask", tabindex:"-1"}, cue);
    const choices = h("div", {class:"mn-pool", role:"group", "aria-label":cue});
    const feedback = h("div", {class:"mn-feedback", tabindex:"-1", role:"status"});
    const options = session.choices ||= shuffle([...shuffle(all().filter(i => i !== answer)).slice(0, 2), answer]);
    function show(i) {
      const ok = i === answer;
      [...choices.children].forEach((b,j) => {
        b.disabled = true;
        if (options[j] === answer) b.classList.add("right");
        else if (options[j] === i) b.classList.add("wrong");
      });
      feedback.append(h("strong", {}, (ok ? "Correct. " : "Look for ") + title));
      // Repeated letters stand for different checks. Reveal the exact
      // position only after the student has committed to a choice.
      if(!isList(s) || key==="fivec"){
        feedback.append(sequence(s,[answer]));
      }
      feedback.append(h("p", {}, why));
      addMemoryScene(feedback,key,answer);
      const last = at === round.length-1;
      wrap.append(button(last ? "Finish" : "Next", another(() => {
        session.choices = null;
        session.pick = null;
        at++;
        draw();
      }), "btn pri arrow"));
    }
    for (const i of options) choices.append(button(s.items[i][1], () => {
      if (session.pick != null) return;
      session.pick = i;
      if (i !== answer) missed.push(answer);
      show(i);
      revealInPlace(feedback, { preview:true });
    }, "mn-pick"));
    wrap.append(eyebrow(status + " · Unscored"), ask, choices, feedback);
    if (session.pick != null) show(session.pick);
  }
  function recap() {
    const n = missed.length;
    const title = n ? (n === 1 ? "One to revisit" : n+" to revisit") :
      retry ? "All clear on the retry." : round.length === 1 ? "That’s right." : "You got all "+round.length+" right.";
    wrap.append(eyebrow("Round complete · Unscored"), h("p", {class:"mn-ask", tabindex:"-1"}, title));
    if (n) {
      const names = h("ul", {class:"mn-review"});
      missed.forEach(i => names.append(h("li", {}, SETS[key].items[i][1])));
      wrap.append(names, button("Retry missed", another(() => batch(true)), "btn pri"));
    }
    const count = Math.min(3, remaining.length);
    wrap.append(button(count ? "Try "+count+" more" : "Practice again",
      another(() => {
        if (count) return batch();
        round = null;
        start(true);
      }), n ? "btn" : "btn pri"));
    wrap.append(button("Review the list", () => {
      mode.set("learn");
      start(false);
      revealInPlace(wrap.querySelector("summary"));
    }, "btn ghost"));
  }
  function draw() {
    if (opts.memory) host.dispatchEvent(new CustomEvent("memory-aid",{bubbles:true,detail:key}));
    Object.assign(draft,{key,practice});
    Object.assign(session,{remaining,round,missed,at,retry});
    const s = SETS[key];
    wrap.replaceChildren();
    wrap.classList.toggle("practicing", practice);
    if (practice) {
      if (keys.length===1) wrap.append(eyebrow(s.name));
      if (at < round.length) situation(s);
      else recap();
    } else reference(s);
    F.explain(`<span class="src">${esc(s.src)}</span>`);
  }
  if (keys.length > 1) {
    const select = h("select", {"aria-label":"Memory aid"},
      keys.map(k => h("option", {value:k}, SETS[k].name)));
    select.value = key;
    select.onchange = () => {
      restore(select.value);
      start(practice);
    };
    F.ctrl.append(select);
  }
  const mode = chips(F.ctrl, [["learn","Learn"], ["practice","Practice"]], practice ? "practice" : "learn",
    v => start(v === "practice"), {label:"Study mode"});
  draw();
  return { destroy: () => F.destroy() };
}
