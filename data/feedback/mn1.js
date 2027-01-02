import rev from "../lessons/rev/mn1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "mn1-01": {
    "A magnetic direction indicator": "Save magnetic direction for the second M, near the end of FLAMES. The first M sits among the engine instruments. Check manifold pressure for each altitude engine.",
    "A mixture position indicator": "The mixture control changes the fuel and air mix. The gauge you need for an altitude engine measures pressure in the intake manifold. That’s the first M.",
    "A magneto timing indicator": "Magneto timing concerns when the spark plugs fire. For an altitude engine, §91.205 calls for a gauge showing the pressure in the intake manifold."
  },
  "mn1-02": {
    "Engine hour meter": "An hour meter helps track engine use. Think of the E as a way for searchers to find you after an accident. Check whether §91.207 requires an emergency locator transmitter.",
    "Elevator trim indicator": "You might check elevator trim before takeoff. For this equipment list, E points to the emergency locator transmitter. Look up its requirements and exceptions in §91.207.",
    "Exhaust gas temperature gauge": "Exhaust gas temperature can help you lean the mixture. The E in this list is for emergency location. Check whether you need an ELT for this flight under §91.207."
  },
  "mn1-03": {
    "Airspeed, altitude and magnetic direction": "All three flight indications stay on the list. Cross off the gauges tied to designs this Skyhawk lacks. It has no altitude engine, liquid cooling or retractable gear.",
    "Engine RPM, oil pressure and oil temperature": "The 172S needs a tachometer and both oil indications. Air cooling lets you drop the coolant gauge. Normal aspiration and fixed gear also let you drop manifold pressure and gear position from this list.",
    "Fuel quantity, oil temperature and engine RPM": "Keep the tachometer, oil temperature gauge and fuel quantity indication for each tank. This fixed-gear 172S with its normally aspirated, air-cooled engine skips manifold pressure, coolant temperature and gear position on this list."
  },
  "mn1-04": {
    "Spare batteries for the navigation lights": "Spare batteries are handy for your flashlight. The S asks whether the aircraft can supply enough power to run all the installed electrical equipment, including the radios.",
    "A strobe on the top of the vertical fin": "Strobes belong with the anticollision system. Even when every light works, check whether the power source can carry the load from the lights, radios and other installed equipment.",
    "A separate power supply for every radio": "A single adequate source can meet this part of the rule. Think about everything drawing power together, including the radios. Counting separate supplies won’t tell you their capacity."
  },
  "mn1-05": {
    "You use the same rented airplane for solo night practice": "Switching to night changes your lighting checks. It’s still a solo rental. The 100-hour rule comes into play here when the school supplies the airplane and gives paid instruction in it.",
    "You practice solo at several nearby airports": "Three airports or one, you’re still renting the airplane to fly solo. If the school also gives paid instruction in that airplane, check for a qualifying inspection within 100 hours in service.",
    "You rent the same airplane for a longer cross-country": "A longer trip adds time in service. Distance by itself leaves the rental arrangement unchanged. Check the 100-hour requirement when the school provides both the airplane and instruction for hire."
  },
  "mn1-06": {
    "The latest annual inspection entry": "The annual entry goes in the maintenance records. ARROW covers aircraft documents. For an international flight, check the aircraft’s radio station license. The U.S. licensing exception for a voluntary station requires domestic flights and domestic communications.",
    "The pilot’s radio operator permit": "The operator permit belongs to the person using the radio. ARROW follows the airplane, so check its radio station license. Even a voluntarily equipped U.S. station loses the domestic exception on an international flight."
  },
  "mn1-07": {
    "S": "The argument can create stress. The clue here is the anger that remains afterward. E for emotion asks whether that feeling could interfere with your judgment. Wait until you’ve recovered before flying.",
    "I": "The I in IMSAFE prompts you to check for illness. Anger can distract you even when you feel physically well. Check E for emotion and postpone the flight until you can give it your full attention.",
    "F": "F checks for fatigue, such as after a short night. Even a well-rested pilot can be distracted by anger. E for emotion catches that risk. Give yourself time to recover before flying."
  },
  "mn1-08": {
    "A replacement for the aircraft checklist": "ABCDE can cue glide speed and a reachable landing area. The aircraft checklist supplies the actual settings and actions. Keep flying the landing path, use the checklist as time allows and declare distress as soon as workload permits.",
    "A separate FAA-required sequence": "The letters are a training aid. Establish the glide, choose a reachable site and follow your airplane’s emergency procedure. Declare distress as soon as workload allows, even if you’re still working through the checklist."
  },
  "mn1-09": {
    "PAVE": "PAVE helps you spot the weather and terrain hazards. CARE takes you further. What happens if the gap closes, and where could you turn while you still have room?",
    "TEAM": "TEAM helps you act on the risk. Use CARE to weigh it first. Is there evidence the ceiling will lift before you reach the ridge? What other routes are still open?",
    "IMSAFE": "IMSAFE checks your fitness to fly. Even a rested pilot can run out of room between clouds and terrain. Use CARE to test your assumptions, consider other routes and weigh the pressure to arrive."
  },
  "mn1-10": {
    "“If we hurry we can beat the weather.”": "Racing the weather adds pressure. To counter resignation, name a safe action still in your control. You can turn back while the route behind you remains clear.",
    "“I’ve done this before. We’ll be fine.”": "Past success says little about today’s escape route. The student feels powerless. Point to a choice still available, such as turning back now if conditions allow."
  },
  "mn1-11": {
    "Coolant temperature gauge": "The second T covers coolant temperature on a liquid-cooled engine. This trainer is air-cooled. Keep the first T for the tachometer that shows engine RPM.",
    "Transponder": "A transponder answers radar interrogations and has its own equipment rules. For the first T, picture checking engine speed during run-up. You read RPM on the tachometer."
  },
  "mn1-12": {
    "Outside air temperature and oil pressure": "Both Os refer to oil. The first checks pressure for this lubrication system. The second tells you how hot the oil is in this air-cooled engine, even on a cold day.",
    "Oil level and oil temperature": "The dipstick tells you how much oil is in the engine. Even with the right amount, you still need to see oil pressure after start and monitor oil temperature.",
    "Oil pressure and oxygen pressure": "Oxygen pressure would tell you about a separate supply. Stay with the lubrication system for both Os. Check the pressure of the circulating oil and how hot it gets."
  },
  "mn1-13": {
    "A standby attitude indicator with backup power": "A backup attitude indicator can help you keep the wings level after a display failure. This rule covers equipment that helps other pilots see you. The last A means an approved aviation red or white anticollision light system.",
    "An altitude-reporting transponder": "Check transponder and altitude reporting requirements for the airspace separately under §91.215. The certification date in this day VFR question points to the last A, the approved anticollision light system that helps other pilots see you."
  },
  "mn1-14": {
    "A private flight to an unlit airport": "Dark surroundings make the light valuable, but the rule here turns on operating for hire. On a private flight, check aircraft requirements, any failed equipment under §91.213 and whether you can land safely.",
    "A private flight in a retractable airplane": "Retractable gear brings a gear position indicator into the day VFR list. For the night landing light, ask whether the airplane is operated for hire. Check the airplane’s own requirements too.",
    "A private flight carrying a passenger": "The trigger here is operating for hire. Taking a friend along on a private trip doesn’t by itself meet that test. Check the airplane’s own landing light requirements too."
  },
  "mn1-15": {
    "A full set in a compartment you can open only on the ground": "A full spare set meets the quantity requirement. Move it out of that compartment before takeoff. The pilot must be able to reach the fuses during the flight.",
    "Three spares in all, within reach in the pilot’s flight bag": "With four kinds, three spares total leave at least one kind missing. Three of each means 4 × 3 = 12 spares. A complete spare set also works. Keep either supply within reach in flight."
  },
  "mn1-16": {
    "Transponder and emergency transmitter checks": "Transponder and ELT inspections can apply on VFR flights too. Under IFR, using VOR for navigation triggers the VOR check. Controlled airspace brings in the altimeter, static and altitude reporting tests.",
    "Annual and 100-hour airframe inspections": "An annual or 100-hour inspection can come due in ordinary VFR training. For the two IFR checks here, ask whether you’ll navigate by VOR and whether you’ll fly in controlled airspace."
  },
  "mn1-17": {
    "Tachometer calibration": "Tachometer is the first T in the day equipment reminder. Here you’re checking inspection records. Look for a transponder test within the preceding 24 calendar months.",
    "Time since overhaul": "Time since overhaul usually counts operating hours. For T in AV1ATE, check that the transponder passed its inspection within the preceding 24 calendar months, even for VFR use."
  },
  "mn1-18": {
    "P for Pilot": "Your night proficiency goes under Pilot. How much daylight remains and which runways are open describe the conditions you’ll face. Put both under V for enVironment.",
    "A for Aircraft": "Whether the landing light works belongs under Aircraft. The available runways and daylight would be the same if you switched airplanes. Those go under enVironment.",
    "E for External pressures": "Feeling rushed to beat sunset is an external pressure. Sunset itself and a closed runway are conditions at the destination. Use V for enVironment."
  },
  "mn1-19": {
    "CARE": "CARE helps you compare flying with driving. Once you cancel, you’ve acted on that comparison. TEAM calls this elimination because you’ve removed your exposure to that weather in flight.",
    "PAVE": "PAVE helps you identify the weather hazard. Canceling is how you handle it. That’s the E in TEAM. The weather is still there, but you’ve eliminated the flight through it.",
    "IMSAFE": "IMSAFE asks whether you’re fit to fly. A perfectly rested pilot can still cancel for weather. TEAM covers that decision under Eliminate because you’re leaving the airplane on the ground."
  },
  "mn1-20": {
    "Evaluate the results of the diversion": "Evaluation comes at the last E, after you act. At the first E, ask how much time the runway blockage leaves you. Short final demands a faster response than downwind.",
    "Execute the new traffic pattern entry": "Flying a new entry comes under Do, the second D in DECIDE. The first E asks how urgently you must act. If the blocked runway is just ahead on final, go around promptly.",
    "Establish your desired outcome": "Choosing the outcome is the C in DECIDE. First estimate how soon you need to act on the blockage. On short final, go around without delaying to work through the letters."
  },
  "mn1-21": {
    "Battery position": "Leave switch positions to your airplane’s emergency procedure. With glide speed set, use B to choose the best landing area you can reach and start toward it while you have height.",
    "Bank angle": "The turn you need depends on where you’re going. Choose a suitable landing area within gliding range, allowing for wind, turns and obstacles. Keep the glide under control as you turn toward it."
  },
  "mn1-22": {
    "Airport forecasts": "A forecast can show clear skies over a closed runway. Check current NOTAMs for the runway number and closure times, then compare those times with your planned arrival.",
    "Known ATC delays": "You might have no reported ATC delay and still find the runway closed. Look for the closure in the airport’s current NOTAMs and check when it takes effect.",
    "Landing distance tables": "A landing table tells you how much runway you need. Today’s NOTAMs can tell you whether there’s any available. Check for closures before relying on the published length."
  },
  "mn1-23": {
    "As the complete list of legal duties for a PIC": "The letters can remind you to check runway length, but they can’t anticipate every flight. Section 91.103 calls for all available information concerning your flight. Use NWKRAFT as a starting point.",
    "As the sequence for filing a VFR flight plan": "You need runway and performance information even when you won’t file a VFR flight plan. Use NWKRAFT to organize that preflight work. Filing has its own information requirements."
  },
  "mn1-24": {
    "The registration certificate": "Registration connects the airplane to its registered owner. You might be flying a rental. Your acceptable photo ID goes with your own pilot certificate.",
    "Weight and balance data": "The airplane’s weight and balance data help you check the loading. For your personal documents, pair your pilot certificate with acceptable photo ID, such as a valid U.S. driver’s license.",
    "The airworthiness certificate": "Look for the airworthiness certificate in the airplane. Keep your pilot certificate and acceptable photo ID on you or readily accessible in the aircraft. Check your medical qualifications separately."
  },
  "mn1-25": {
    "A for attitude and trim": "In this version, A prompts a check of flaps and trim. Use S to check each seat belt and shoulder harness. Have the passenger secure both before moving and keep them fastened during taxi, takeoff and landing.",
    "C for controls and movement": "C checks that the flight controls move freely and correctly. S covers restraints. A fastened lap belt still leaves this passenger’s upper body unrestrained. Secure the installed harness before moving and use it for takeoff and landing."
  },
  "mn1-26": {
    "G for gas supply": "Gas and gear start with the same letter. This version saves G for gas. Use U for undercarriage and verify the down-and-locked indications specified for your airplane.",
    "P for propeller setting": "P sends you to the propeller setting if adjustable. For the wheels, use U for undercarriage. A handle in the down position alone can’t confirm the gear locked."
  },
  "mn1-27": {
    "The landing light and the rotating beacon": "The first word, lights, covers exterior lighting. Camera prompts a second look at the transponder. Verify the appropriate code and altitude reporting. Normally altitude reporting should already be active on the taxiway.",
    "The approach frequency for a return to the airport": "A return frequency can be part of the departure briefing. Camera checks what the transponder sends. Confirm the code and altitude reporting, which should normally be active throughout the airport movement area, including taxiways."
  },
  "mn1-28": {
    "While rolling from base to final": "Rolling onto final takes attention for traffic, airspeed, bank and alignment. Finish the before-landing check on downwind so your eyes can stay outside more during that turn.",
    "After crossing the runway threshold": "The threshold leaves very little time to resolve an unexpected gear indication. In a normal pattern, use the airplane’s checklist on downwind and finish before turning base."
  },
  "mn1-29": {
    "105°": "Adding 8° would fit west variation when going from true to magnetic. Here magnetic north is 8° east of true north, so the clockwise angle shrinks. Subtract 8° from 097° to get 089° magnetic.",
    "097°": "097° measures from true north. Move the starting line 8° east to magnetic north and the same course measures 089°. The route stays put. The airplane’s compass correction comes later."
  },
  "mn1-30": {
    "On the sectional chart’s isogonic lines": "Isogonic lines gave you the local variation. Applying it again would count it twice. Look up your magnetic heading on this airplane’s compass card to account for deviation.",
    "In the winds aloft forecast": "Wind correction points the nose where it needs to face to hold your track. Now you need the compass reading for that heading. Use the airplane’s correction card.",
    "In the airport’s runway data": "Two airplanes lined up on the same runway can have different compass errors. Use the card in yours. If it says “for 084, steer 086,” the correction is already included in 086°."
  },
  "mn1-31": {
    "“Request a climb for a better view.”": "Asking to climb names a maneuver and leaves the problem unstated. Say you’re unsure of position and request help now. Give your last reliable fix, the time there and the heading flown since. Climb only if safe and permitted.",
    "“We’ll report the next town in sight.”": "Promising a later report could leave ATC thinking you know where you are. State the uncertainty now and request position assistance. Your last confirmed fix, time there and heading since give the controller a starting point."
  },
  "mn1-32": {
    "Find a place to climb before making the call": "A climb can help reception when there’s room. Here you can already reach ATC. Maintain control, terrain clearance and VFR weather minimums. Request position assistance now and tell ATC the ceiling limits your climb.",
    "Find a new landmark before reporting your position": "ATC can start with your last known position, the time you were there and the heading flown since. Keep clear of terrain and clouds, maintain VFR minimums and ask for help now while you have contact."
  },
  "mn1-33": {
    "Have the passenger reopen the moving map": "The map can wait. A falling airspeed in the climb needs your attention now. Restore pitch and airspeed, check the flight path and leave the tablet alone until it’s safe to retrieve.",
    "Report the interruption to the tower": "A radio call won’t arrest the airspeed loss. Fly the airplane first. Recover the intended climb attitude and airspeed, verify a safe path, then talk to the tower as needed."
  }
};

export default applyFeedback(notes, rev);
