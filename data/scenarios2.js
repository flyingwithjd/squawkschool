// Scenario cards, set 2 (same format as data/scenarios.js): ground lessons gl1, gl2, gl3, gl5, gl7, gl10, gl11, gl13, gl15.
export const SCEN2 = {
  gl1: [
    { id: "inop", t: "A light that doesn't work", reading: "gl1/papers", acs: ["PA.I.B.R1", "PA.I.B.K3c"], src: "14 CFR 91.205 · 14 CFR 91.209 · 14 CFR 91.213(d) · AC 91-67A · PHAK 9",
      set: "At noon the landing light on your small piston trainer stays dark. You and your instructor are planning a local day VFR lesson. The airplane has no approved minimum equipment list (MEL).",
      steps: [
        { q: "How do you find out whether the light has to work for this lesson?", o: [
          ["Check the aircraft requirements and the rules.", "best", "Start with day VFR certification requirements, equipment lists, operating rules and airworthiness directives. If the light is optional, you still need to deal with the defect before takeoff."],
          ["Check the day VFR list in §91.205 alone.", "poor", "That list doesn’t require a landing light for day VFR. The airplane’s own requirements and any applicable directives still matter."],
          ["Check whether the annual inspection is current.", "poor", "The annual records the airplane’s condition at inspection. It can’t tell you whether today’s fault may be deferred."]] },
        { q: "The light is fixed. Now the strobes fail. The beacon works, but the equipment list requires strobes for day VFR. With no approved MEL, what’s the plan?", o: [
          ["Wait for repair or use another airplane.", "best", "An item listed as required for this operation can’t be deferred under §91.213(d). Report it and keep this airplane on the ground."],
          ["Use the beacon as the anticollision light.", "poor", "A working beacon can’t cancel the separate strobe requirement on this airplane."],
          ["Deactivate the strobes and placard the switch.", "poor", "Those steps may apply to optional equipment. They can’t make a required item optional."]] }],
      deb: "Is the item required? If it can be deferred, check removal or deactivation, placarding, any required records and a qualified person’s determination that it’s safe." },
    { id: "docs", t: "Paperwork check", reading: "gl1/papers", acs: ["PA.I.B.K1a", "PA.II.A.R2"], src: "14 CFR 91.203 · 14 CFR 91.9 · PHAK 9",
      set: "You’re checking the paperwork in a U.S. trainer for a domestic solo flight. The airworthiness certificate is displayed, but there’s no registration certificate or valid temporary authority aboard.",
      steps: [
        { q: "Which step resolves the missing paperwork for this flight?", o: [
          ["Put the effective registration certificate aboard.", "best", "Verify that the registration applies to this airplane. For a domestic flight, a valid alternative specifically allowed by §91.203 can also qualify."],
          ["Print the matching FAA aircraft registry entry.", "poor", "The database can confirm the N-number and owner. A printout of the search isn’t an authorized substitute for the document."],
          ["Bring the signed bill of sale from the owner.", "poor", "A bill of sale helps document ownership. It doesn’t serve as registration authority for this flight."]] },
        { q: "The registration turns up. This airplane must carry its approved flight manual, but the limitations pages are missing. What will you use?", o: [
          ["The complete approved manual for this airplane.", "best", "Verify that the manual and any required supplements are current and cover this airplane and its installed equipment. Have them available aboard."],
          ["A generic information manual for the same model.", "poor", "It can help you study, but it may lack this airplane’s approved limitations, revisions or supplements."],
          ["The cockpit placards and the school’s checklist.", "poor", "Those are useful cross-checks. They don’t replace the complete flight manual required here."]] }],
      deb: "Match the paperwork to this aircraft. Look for missing supplements and changes as well as missing certificates." },
  ],
  gl2: [
    { id: "carb", t: "Rough running in cruise", reading: "gl2/induct", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 7 · AFH 18 · Aircraft POH",
      set: "Today you’re flying a carbureted trainer with a fixed-pitch propeller. It’s 15 °C and humid. In steady cruise with the throttle untouched, RPM slowly falls and the engine starts running rough.",
      steps: [
        { q: "You have control and a landing option. Which response fits this pattern?", o: [
          ["Apply full carburetor heat.", "best", "The venturi and evaporating fuel cool the air inside the carburetor. Ice can form even on a mild day. For suspected ice in this trainer, use full heat as the handbook directs."],
          ["Add throttle to restore RPM.", "poor", "More throttle can hide a developing power loss without removing the ice restricting airflow."],
          ["Lean the mixture for best RPM.", "poor", "Mixture can affect smoothness. A gradual drop in moist air at a steady setting calls for checking for carburetor ice promptly."]] },
        { q: "With full carburetor heat the RPM drops a little more and the engine briefly runs rougher. How do you respond?", o: [
          ["Keep full heat on and watch for recovery.", "best", "Warmer air is less dense. Melting ice can send water through the engine. Both can make it sound worse at first. If power fails to recover, follow the emergency procedure and protect your landing option."],
          ["Turn the heat off to regain the lost RPM.", "poor", "You may get an immediate increase from cooler, denser air. Shutting the heat off too soon can leave ice behind."],
          ["Use partial heat to cut the power loss.", "poor", "Less heat may leave the carburetor cold enough for more ice to form. Use the full-heat procedure for this trainer."]] }],
      deb: "On a fixed-pitch trainer, watch the trend after heat goes on. A dip followed by a gradual RPM recovery can be evidence that ice is clearing." },
    { id: "vac", t: "A tilted instrument", reading: "gl2/gyro", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 8 · AFH 18 · Aircraft POH",
      set: "In clear daylight, the horizon shows level wings, but your attitude indicator is tipping. Suction is low. The attitude and heading indicators share a vacuum pump. The turn coordinator is electric.",
      steps: [
        { q: "Which pair gives you an independent check on that apparent bank?", o: [
          ["The horizon and the turn coordinator.", "best", "Use the natural horizon. A working electric turn coordinator can help confirm whether you’re rolling or turning while you check the failure procedure."],
          ["The heading indicator and the compass.", "poor", "A steady heading can help, but the heading gyro uses the same low suction. It may drift even when the airplane is flying straight."],
          ["The attitude and heading indicators.", "poor", "Low suction can slow both gyros. Agreement between them gives little assurance that either one is reliable."]] },
        { q: "Suction is still low. Clouds are lowering over the highway ahead. A suitable airport is close by in clear weather. What’s your plan?", o: [
          ["Divert in good visual conditions.", "best", "Keep dependable visual references and land at a suitable airport to resolve the failure."],
          ["Climb above the layer through a gap.", "poor", "A gap now doesn’t ensure a safe descent later. Losing the horizon with failed instruments adds danger."],
          ["Stay below it following the highway.", "poor", "Following a road under lowering clouds cuts down your room to turn and your obstacle clearance."]] }],
      deb: "Trace the power source. A pair of instruments on one pump can fail together, even if one looks normal at first." },
    { id: "fuel", t: "Topped off?", reading: "gl2/fuel", acs: ["PA.II.A.R2", "PA.I.G.R1"], src: "PHAK 7 · AFH 2 · Aircraft POH",
      set: "The fuel truck is pulling away. The receipt says “topped off.” Your passenger, who waited clear of the airplane during fueling, is eager to board. Your flight relies on having both tanks full.",
      steps: [
        { q: "After refueling, what will you check before starting?", o: [
          ["Look in both tanks and sample every listed drain.", "best", "Follow the checklist for quantity, grade and contamination. Verify usable fuel in each tank, cross-check the gauges and secure the caps."],
          ["Match the receipt to the quantity on the gauges.", "poor", "The receipt and gauges help cross-check quantity. Neither identifies water or incorrect fuel reliably."],
          ["Sample the lowest drain and check both gauges.", "poor", "Water can collect in more than one low spot. Use all the points in this airplane’s checklist."]] },
        { q: "The first sample has a layer of water at the bottom. What would you do before considering departure?", o: [
          ["Use the full contamination procedure and recheck.", "best", "Follow the handbook at every required drain. Water can stay trapped elsewhere. If contamination persists or you’re unsure, stay down and get maintenance help."],
          ["Repeat that drain until one sample looks clear.", "poor", "Water can collect in several low points. A clean second sample from one drain leaves the others unchecked."],
          ["Draw just from the fuel strainer after settling.", "poor", "Water can still be sitting in a tank sump. The strainer sample alone won’t tell you what’s in either tank."]] }],
      deb: "Confirm the quantity you can use as well as the grade and condition. Recheck weight and balance for the fuel actually aboard." },
  ],
  gl3: [
    { id: "base", t: "Overshooting final", reading: "gl3/load", acs: ["PA.IV.B.R5", "PA.VII.D.R1"], src: "AFH 5, 8, 9 · PHAK 5",
      set: "Trace the blue turn. From base you turn onto final, lined up with the runway. Now follow the gold path. A tailwind on base has carried you past the extended centerline. You’re low, slow and still turning. It would take a sharp correction to line up.",
      steps: [
        { q: "What’s the next move?", o: [
          ["Go around and climb away.", "best", "Break off the landing and climb away using the airplane’s go-around procedure. Stay coordinated and watch for traffic as you rejoin the pattern."],
          ["Tighten the bank and pull.", "poor", "Pulling to tighten the turn at low speed can put the wing at its critical angle of attack."],
          ["Use rudder to finish the turn.", "poor", "Extra inside rudder yaws the nose toward the runway faster than the airplane turns. That’s a skid."]] },
        { q: "In the debrief, imagine using inside rudder and opposite aileron to hold the bank. What could happen if you stall in that skid?", o: [
          ["The airplane can spin toward the inside.", "best", "The extra rudder yaws the airplane into the turn. With a stall, one wing can drop and the airplane can start spinning with too little height to recover."],
          ["The high wing will stall first and level you.", "poor", "The outside wing can keep flying while the inside wing drops. Never count on a stall to level the airplane."],
          ["The nose will drop straight along the runway.", "poor", "The nose may point toward the runway, but the airplane is yawing. A stall with yaw can start a spin."]] }],
      deb: "Watch how quickly the centerline is coming up on base. With a tailwind, start the turn earlier. Go around if you can’t line up smoothly." },
    { id: "turb", t: "Bumpy air, high speed", reading: "gl3/load", acs: ["PA.VII.A.R4", "PA.I.F.R2"], src: "PHAK 5 · AFH 5 · 172SIM Rev. 5 §2 Fig 2-1 · FAA SAIB CE-11-17",
      set: "You hit rough air while cruising in the yellow arc. You have plenty of terrain clearance and room to change course.",
      steps: [
        { q: "How will you handle the first few bumps while you look for a way out?", o: [
          ["Ease back to the handbook’s rough-air speed.", "best", "Use smooth control inputs and follow the speed guidance for your airplane and weight. Allow small altitude changes as safety and any clearance permit."],
          ["Use pitch to cancel each altitude change.", "poor", "Trying to cancel every gust adds control loads to the gust loads. Hold a steady attitude and avoid abrupt corrections."],
          ["Hold cruise speed until you’re clear of it.", "poor", "The yellow arc is for smooth air with caution. High speed increases the loads a gust can impose."]] },
        { q: "The 172S handbook lists maneuvering speeds of 105 KIAS at 2,550 lb and 90 KIAS at 1,900 lb. Your airplane weighs 2,200 lb. Which maneuvering speed fits your weight?", o: [
          ["98 KIAS", "best", "Look for a lower number as weight comes down. The 172S table gives 98 KIAS at 2,200 lb. A lighter airplane can reach the same load factor at a lower speed."],
          ["105 KIAS", "poor", "That’s the maximum-weight entry. The lighter airplane can reach its load limit at a lower speed."],
          ["112 KIAS", "poor", "A lighter airplane can reach the same load factor with less lift. Look for a lower maneuvering speed at the lighter weight."]] }],
      deb: "Check the airplane’s rough-air guidance separately. Even below maneuvering speed, strong gusts, repeated reversals or combined control inputs can cause damage." },
  ],
  gl5: [
    { id: "over", t: "Three aboard, full tanks", reading: "gl5/calc", acs: ["PA.I.F.R2", "PA.I.F.R3"], src: "14 CFR 91.9 · PHAK 10 · Aircraft POH",
      set: "Your takeoff plan with three adults, bags and full tanks is 120 lb over the limit. At takeoff you’d have 53 usable gallons and you need 35 including reserves. Use 6 lb per gallon.",
      steps: [
        { q: "If you remove 20 gallons, how will you compare with the two limits?", o: [
          ["At the weight limit, 2 gallons short.", "best", "Twenty gallons weigh 120 lb. Subtract 20 from 53 usable gallons and you have 33. You need 35, so change the load or trip."],
          ["At the weight limit, with fuel to spare.", "poor", "Subtract the fuel removed from the usable amount. The 33 gallons left won’t cover the 35 gallons you need."],
          ["Still 12 lb heavy, with enough fuel.", "poor", "You could remove 18 gallons and keep the required 35. That saves only 108 lb. The proposed 20 gallons solve the weight problem but cut into required fuel."]] },
        { q: "Instead, the rear passenger stays behind. With full tanks you’re below the takeoff weight limit. What will you check next?", o: [
          ["Recalculate balance through landing.", "best", "Removing weight behind the center of gravity moves it forward. Recalculate the loading and check weight and center of gravity through fuel burn. Update performance too."],
          ["Check only the heaviest point at takeoff.", "poor", "Burning fuel changes the moment as well as weight. The center of gravity may move closer to a limit later."],
          ["Use the original center of gravity again.", "poor", "A rear seat just went from occupied to empty. Both total weight and total moment changed."]] }],
      deb: "Start with the fuel you can spare. Here that’s 18 gallons, or 108 lb. You can see the 12 lb problem before you touch a fuel cap." },
    { id: "da", t: "Hot afternoon, high field", reading: "gl5/da", acs: ["PA.I.F.R1", "PA.I.F.R3"], src: "14 CFR 91.103 · PHAK 11 · AFH 6 · Aircraft POH §5",
      set: "The airport is 5,000 ft above sea level and it’s 30 °C. You’re near maximum weight. A 4,000 ft runway points toward rising terrain.",
      steps: [
        { q: "Which comparison tells you whether you have room to depart?", o: [
          ["Today’s takeoff and climb path against the terrain.", "best", "Use the aircraft data for pressure altitude, temperature, weight, wind and runway conditions. Then compare the climb you can expect over the ground with the terrain ahead."],
          ["Today’s distance over 50 ft against runway length.", "poor", "That checks one height. Terrain can rise faster than your airplane climbs after the end of the runway."],
          ["Today’s ground roll against the full runway length.", "poor", "Getting airborne is only the first part. In hot, thin air, the airplane can take much longer to climb past the terrain."]] },
        { q: "Your best planned climb barely clears the terrain on paper. What change is most likely to give you more room?", o: [
          ["Wait for cooler air and take less weight.", "best", "Cooler, denser air and a lighter load can improve the takeoff and climb. Redo the full calculation and stay down unless you have enough margin."],
          ["Stay on the ground longer to build speed.", "poor", "A longer roll moves the start of your climb closer to the terrain. Use the technique behind the published numbers."],
          ["Climb slower than the best-angle speed.", "poor", "Pulling below the proper speed can reduce the height you gain per mile and eat into stall margin."]] }],
      deb: "Give the runway and the hill separate checks. Can you get airborne in time? Can you climb faster than the ground rises?" },
    { id: "grass", t: "A short grass strip", reading: "gl5/runway", acs: ["PA.I.F.R1", "PA.IV.C.R1"], src: "AFH 6 · PHAK 11 · 172SPHBUS-04 §5 Fig 5-5 · 14 CFR 91.103",
      set: "A level 2,200 ft grass strip ends at 50 ft trees. For today’s 172S short-field takeoff in calm wind, the paved chart gives 1,195 ft of roll and 2,035 ft to clear 50 ft. For short, dry grass, add 15% of ground roll to both distances.",
      steps: [
        { q: "The grass is short and dry. Rounding up to the next foot, how much distance do you need to clear the trees before adding a safety margin?", o: [
          ["About 2,215 ft.", "best", "15% of 1,195 ft is 179.25 ft. Add it to 2,035 ft and round up. The result already exceeds the 2,200 ft available."],
          ["About 1,375 ft.", "poor", "That’s the adjusted ground roll. You still need enough distance to climb to 50 ft."],
          ["About 2,341 ft.", "poor", "That adds 15% of the total distance. The note uses 15% of the ground roll, even for the correction to the total."]] },
        { q: "You rule it out. A longer strip nearby slopes down toward trees. Wind is calm. How would you choose a departure direction?", o: [
          ["Compare slope and obstacles both ways.", "best", "Gravity helps acceleration downhill, but the trees still need clearance. Check the uphill distance too. Get suitable data or choose another field."],
          ["Use the downhill end to shorten the roll.", "poor", "A shorter roll doesn’t show whether the climb will clear those trees."],
          ["Use the uphill end to avoid the trees.", "poor", "Avoiding the trees doesn’t tell you how much runway you need uphill."]] }],
      deb: "Try a quick check. Ten percent of the roll is about 120 ft. Add half of that for 15%, about 180 ft. Use the chart and exact numbers for the decision." },
  ],
  gl7: [
    { id: "front", t: "A cold front moves in", reading: "gl7/front", acs: ["PA.I.C.R1"], src: "PHAK 12 · AWH 10, 11 · PHAK 11",
      set: "It’s 2 p.m. and you’re planning an hour of local practice. A cold front is moving in from the west. A line of rapidly growing cumulus should reach the airport by midafternoon.",
      steps: [
        { q: "How will you plan for the trip back to the runway?", o: [
          ["Wait on the ground and reassess after passage.", "best", "Your return could coincide with gusts, wind shifts and storms. A fresh briefing after the front passes lets you check what moved in behind it too."],
          ["Fly the pattern until the surface wind shifts.", "poor", "The first shift could come with a gust front while you’re already on final. Being near the runway won’t guarantee you can land."],
          ["Practice to the east until rain reaches home.", "poor", "Outflow can arrive before the rain. You risk putting the front between you and the runway on the way back."]] },
        { q: "After the front, Tower reports a direct crosswind at 9 kt gusting to 17. Which figure do you compare with your 12 kt limit, including gusts?", o: [
          ["17 kt", "best", "Wait. The wind is perpendicular to the runway, so all 17 kt count. Using the opposite runway end just moves the wind to your other side."],
          ["9 kt", "poor", "Nine is the steady wind. Your limit includes gusts and one could arrive in the flare."],
          ["8 kt", "poor", "Eight knots is the gust spread, the increase from 9 to 17. You could face the full 17 kt across the runway."]] }],
      deb: "After a front, clear skies can come with gusty winds. Recheck the crosswind before you move the airplane." },
    { id: "wave", t: "Strong wind over a ridge", reading: "gl7/local", acs: ["PA.I.C.R1", "PA.I.D.R3"], src: "PHAK 12 · AIM 7-6-7 · AWH 10, 16, 19",
      set: "Winds at ridge height are 30 knots directly across the range. You see smooth, lens-shaped clouds downwind and ragged clouds below. You’re planning your first solo mountain crossing.",
      steps: [
        { q: "What can the ragged clouds beneath the smooth ones be marking?", o: [
          ["Rotating air below a mountain wave.", "best", "The smooth lens marks wave flow. The ragged cloud below can mark a rotor with severe turbulence. Nearby sinking air can exceed a trainer’s climb capability."],
          ["Rising thermals from sunlit slopes.", "poor", "Surface heating can produce thermals. The strongest clues here are wind across the ridge and lens-shaped clouds standing downwind."],
          ["Moist air spilling up the windward slope.", "poor", "These clouds are downwind of the ridge. Strong flow across it can set up waves and violent rolling air below them."]] },
        { q: "You can see through a clear pass, but the wind is still 30 kt across the ridge. What’s your plan?", o: [
          ["Wait or take a route well clear of the ridge.", "best", "The pass can be cloud-free and still have powerful downdrafts or turbulence. Avoid the affected air and terrain."],
          ["Use the narrow pass to shorten the crossing.", "poor", "Wind can accelerate through a gap. Narrowing terrain can leave too little room to turn away."],
          ["Cross just below the smooth cloud layer.", "poor", "The air beneath the cloud can contain a rotor even where it looks clear."]] }],
      deb: "Smooth-looking clouds can mark powerful waves. Keep a way back toward open terrain long before the ridge." },
  ],
  gl10: [
    { id: "classb", t: "Under a Bravo shelf", reading: "gl10/classes", acs: ["PA.I.D.R3", "PA.I.A.K2"], src: "14 CFR 91.131 · 14 CFR 61.95 · AIM 3-2-3",
      set: "You’re VFR below a Class B shelf. Approach assigns a transponder code and says, “Remain clear of Bravo.” You want to climb through the shelf and have room to stay outside.",
      steps: [
        { q: "Which reply from Approach lets you climb into Class B?", o: [
          ["“Cleared into the Bravo, maintain VFR.”", "best", "Wait for an explicit Class B clearance and follow any restrictions. If a clearance doesn’t come, change course early enough to stay safe and clear."],
          ["“Radar contact, say requested altitude.”", "poor", "Radar contact means ATC has identified your target. The instruction to remain clear still stands."],
          ["“Squawk altitude and maintain VFR.”", "poor", "The controller is asking for information. An assigned code, altitude reporting and even a request for your plans fall short of an entry clearance."]] },
        { q: "You’re a student training for a private certificate. You have a current general solo endorsement and plan to fly solo through Class B. Which additional endorsement covers this area?", o: [
          ["One for this Bravo dated 60 days ago.", "best", "You need ground and flight training for this area, including flight training in it. The instructor who gave the flight training must endorse you for this area within the preceding 90 days. Airport operations can require more."],
          ["One for this Bravo dated 100 days ago.", "poor", "The training covers the right area, but this endorsement is outside the 90-day window. Check it with your instructor before planning a solo transit."],
          ["One for a nearby Bravo dated 30 days ago.", "poor", "The date works, but the area doesn’t. Each Class B area requires specific training and an endorsement."]] }],
      deb: "Check your logbook before departure and listen for the clearance before entry. A student solo through Bravo needs both." },
    { id: "classd", t: "Calling the tower", reading: "gl10/classes", acs: ["PA.I.D.R3", "PA.III.A.R1"], src: "14 CFR 91.129 · AIM 3-2-5",
      set: "You’re Skyhawk 172SP, VFR outside Class D. The tower is open. After you call, Tower says, “Aircraft calling Tower, stand by.” You have room to stay clear.",
      steps: [
        { q: "How do you handle the boundary?", o: [
          ["Stay outside until Tower identifies you.", "best", "The reply could be for any caller. Tower hasn’t established two-way communication with your airplane."],
          ["Enter the Delta and wait for instructions.", "poor", "Hearing a reply doesn’t settle who Tower is talking to. A generic response leaves you outside."],
          ["Enter after repeating your call sign.", "poor", "Giving your call sign again may help Tower identify you. You still need the controller’s response using your identification."]] },
        { q: "You’re Skyhawk 172SP outside an active Class D. Tower replies, “Skyhawk One Seven Two Sierra Papa, stand by.” There’s no instruction to stay out. What does that allow?", o: [
          ["Enter Class D and stay on frequency.", "best", "Tower used your call sign. Two-way communication is established. Maintain contact, follow later instructions and keep looking for traffic."],
          ["Enter once Tower clears you into Delta.", "poor", "Class D normally requires two-way communication. An explicit entry clearance is the Class B rule."],
          ["Enter and land when the runway clears.", "poor", "Tower still needs to clear you to land. A call sign and “stand by” establish contact only."]] }],
      deb: "Listen for your identification and any restriction before crossing a boundary. Landing still requires a separate clearance." },
    { id: "tfr", t: "A TFR on your route", reading: "gl10/other", acs: ["PA.I.D.R3", "PA.II.A.R5"], src: "14 CFR 91.103 · 14 CFR 91.141 · AIM 3-5 · FAA NOTAM program",
      set: "You hear that a presidential visit is planned near tomorrow’s route. A screenshot in a group chat shows one circle west of the airport. Your planned route passes just south of that circle.",
      steps: [
        { q: "Which source tells you where and when the restriction applies?", o: [
          ["The current TFR NOTAM for the route.", "best", "Read the controlling notice and match it to the chart. It may list several areas, heights, activation times and conditions for entry."],
          ["The circle on the shared map, plus a buffer.", "poor", "A buffer around one circle won’t catch a second area or a change in times. Check the current notice."],
          ["The destination’s current weather broadcast.", "poor", "A broadcast may alert you to a restriction. It doesn’t give you all the boundaries and conditions along the route."]] },
        { q: "Before departure you find a second area active from 1600Z to 1800Z. A delay moves your planned crossing to 1610Z. You don’t meet its entry conditions. What now?", o: [
          ["Plan around it or wait and recheck the notice.", "best", "Your original crossing time no longer works. Recheck the route, altitudes and timing of the whole flight against the latest notice."],
          ["Keep the route and request flight following.", "poor", "Traffic advisories alone don’t meet the entry conditions in this notice."],
          ["Keep the route if the map overlay is clear.", "poor", "A missing overlay could be a display filter or a data problem. The current notice still applies."]] }],
      deb: "Read the current notice for times, boundaries, altitudes and conditions. Recheck it after delays or route changes." },
  ],
  gl11: [
    { id: "cur", t: "Taking a friend up", reading: "gl11/current", acs: ["PA.I.A.R1"], src: "14 CFR 61.57",
      set: "You’re a private pilot with a current flight review, but you haven’t flown in four months. A friend wants a daytime ride in a tricycle-gear 172 landplane. You book time with a current instructor to regain passenger currency.",
      steps: [
        { q: "You haven’t flown in four months. Today it’s just you and an instructor in a nosewheel 172. Which log entry would qualify you to take a friend for a daytime ride this week?", o: [
          ["I flew three takeoffs and three touch-and-go landings.", "best", "In this trainer, touch-and-go landings can count by day. Within the preceding 90 days you need at least three takeoffs and three landings as sole manipulator in the same category and class."],
          ["I flew three takeoffs and the instructor landed each time.", "poor", "You need to be the sole person on the controls for the landings too. Watching or sharing the controls doesn’t count."],
          ["I made three full stops and the instructor took off each time.", "poor", "Full stops count here. You also need to make three takeoffs yourself."]] },
        { q: "Your friend now wants a 21:30 flight. Sunset is 19:30 and sunrise is 06:00. Which practice in the 172 today would qualify if you flew all three takeoffs and landings?", o: [
          ["Three full stops between 20:45 and 21:15.", "best", "Here the window runs from 20:30 to 05:00. You need three takeoffs and three full-stop landings in that window as sole manipulator within the preceding 90 days."],
          ["Three touch-and-goes from 20:45 to 21:15.", "poor", "The timing works, but the landings must be to a full stop for this night passenger flight."],
          ["Three full stops between 19:35 and 20:15.", "poor", "You’d finish before the window starts at 20:30. For carrying people at night, count one hour after sunset to one hour before sunrise."]] }],
      deb: "Ask who flew each takeoff and landing, what they flew and when. For a night trip, check the clock and the full stops too." },
    { id: "share", t: "Who pays?", reading: "gl11/priv", acs: ["PA.I.A.K2", "PA.II.A.R4"], src: "14 CFR 61.113(c) · AC 61-142",
      set: "You’re a private pilot already planning to fly to the coast for a race. A friend going to the same event offers to pay your $300 wet rental and $20 landing fee. It’s just the two of you.",
      steps: [
        { q: "You and one friend share a trip to a race. The wet rental is $300 and the landing fee is $20. What’s the most your friend may pay?", o: [
          ["$160", "best", "The wet rental already includes fuel. Add the $20 landing fee to $300 and split the $320 equally. You must pay at least $160 yourself."],
          ["$150", "poor", "That splits the rental alone. The landing fee is an eligible airport expense too, so your friend can also pay half of it."],
          ["$170", "poor", "That splits the rental but puts the whole landing fee on your friend. You’d pay only $150 of the $320, less than your share."]] },
        { q: "A friend suggests a public travel-board post offering flights at half cost to any destination a rider picks. What’s the issue?", o: [
          ["Offering rides to the public on demand.", "best", "A public offer can be holding out transportation. If a rider picks the trip, you may also lack your own reason to go. Don’t post that offer under private pilot privileges."],
          ["Charging half instead of less than half.", "poor", "With two people and eligible expenses, half can be fine. Charging less still leaves the public offer and the question of common purpose."],
          ["Using a rental instead of an airplane you own.", "poor", "Rental fees are eligible. Ownership wouldn’t fix the public offer or give you an independent reason to make the trip."]] }],
      deb: "Would you still make the trip without that passenger? Check your purpose, who heard the offer and how you’re splitting eligible costs." },
    { id: "rev", t: "Your last flight review", reading: "gl11/current", acs: ["PA.I.A.R1"], src: "14 CFR 61.56",
      set: "Your logbook shows a flight review 25 calendar months ago. You hold a private pilot certificate and want to fly solo this weekend. You find no qualifying substitute or exception.",
      steps: [
        { q: "What will you do before acting as pilot in command?", o: [
          ["Arrange a flight review and get the endorsement.", "best", "Your 24-calendar-month window has passed. Arrange the review with an authorized instructor and agree in advance who will act as pilot in command during it."],
          ["Check that your three recent landings are logged.", "poor", "Recent experience for carrying passengers is a separate requirement. It doesn’t take the place of a flight review."],
          ["Get the rental desk to approve a local solo flight.", "poor", "Permission to rent the airplane can’t extend your flight review. The rule applies even on a short flight alone."]] },
        { q: "Your last flight review was 25 calendar months ago. Which logbook entry from eight months ago could satisfy the review rule?", o: [
          ["Passed the practical test for an instrument rating.", "best", "A practical test for a pilot rating with an examiner qualifies under §61.56(d). Check the date and use that event for the 24-calendar-month calculation."],
          ["Passed the knowledge test for an instrument rating.", "poor", "The written test checks knowledge. It doesn’t satisfy the flight review requirement."],
          ["Completed a routine instrument rental checkout.", "poor", "A checkout alone doesn’t qualify. Look for an actual review endorsement or a qualifying check or test."]] }],
      deb: "A review in June normally covers you through the last day of June two years later. Count calendar months for the review and days for passenger currency." },
  ],
  gl13: [
    { id: "static", t: "A frozen altimeter", reading: "gl13/block", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 8 · Aircraft POH",
      set: "You lift off from a 3,000 ft field after a wet night. You hold steady pitch and power for an 85 kt climb. About 100 ft up, the altimeter still reads 3,000 ft, vertical speed stays at zero and indicated airspeed has fallen to 72 kt.",
      steps: [
        { q: "Which fault could account for all three readings?", o: [
          ["A blocked external static port.", "best", "The altimeter and vertical speed indicator need changing static pressure. Above the blockage, trapped pressure is too high, so indicated airspeed reads low. Maintain control and follow the handbook procedure."],
          ["A blockage at the pitot inlet.", "poor", "That can affect airspeed, but the altimeter and vertical speed indicator don’t use pitot pressure."],
          ["An incorrect altimeter setting.", "poor", "A setting error can shift the displayed altitude. It wouldn’t stop the hands from moving in a climb or change the other two indications."]] },
        { q: "You use the cabin alternate static source as directed. Cabin pressure is slightly lower than outside. How should the altimeter compare with a normal outside source?", o: [
          ["A little higher than normal.", "best", "The altimeter interprets lower pressure as greater altitude. Airspeed can also read high. Use the cabin setup and corrections in this airplane’s handbook."],
          ["A little lower than normal.", "poor", "Lower pressure normally means you’ve climbed. The altimeter can’t tell whether you climbed or changed pressure sources."],
          ["The same as the outside source.", "poor", "Both sources feed the same instrument, but here they supply different pressures. Check the corrections for the alternate source."]] }],
      deb: "Trace the pressure line. A static problem can mislead all three instruments, and switching to cabin air can introduce a different error." },
    { id: "pitot", t: "Airspeed goes to zero", reading: "gl13/block", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 8 · AFH 18 · AC 91-74B · Aircraft POH §3",
      set: "Near freezing in rain, you see ice forming on the wing. Airspeed falls toward zero despite steady power and attitude. Your trainer isn’t approved for flight in icing.",
      steps: [
        { q: "You’re using the icing checklist and pitot heat as directed. What will you do about your flight path?", o: [
          ["Leave the icing now using reliable cues.", "best", "Keep control and exit the icing promptly. Get emergency help from ATC. Ice can increase drag and reduce lift even if the airspeed indication comes back."],
          ["Lower the nose until the needle comes up.", "poor", "If the indication has failed, chasing it could lead to excessive speed or a conflict with terrain."],
          ["Hold your course while the probe warms.", "poor", "Pitot heat may help the indication. It can’t stop the wings from collecting ice while you wait."]] },
        { q: "You’re out of icing in clear air and arranging a prompt landing. The airspeed reading is still unreliable. What will you use to fly the approach?", o: [
          ["Known pitch and power, checked against the view.", "best", "Follow the airplane’s procedure and use reliable attitude, power and outside cues. Remaining ice can change the speed and configuration you need. Ask for assistance and a suitable runway."],
          ["GPS groundspeed matched to your approach speed.", "poor", "A tailwind can give you the expected groundspeed while the wing is moving through the air too slowly. GPS can’t show your stall margin."],
          ["The usual descent rate on the vertical speed indicator.", "poor", "The same descent rate can occur at very different airspeeds. Use pitch, power and reliable cues together."]] }],
      deb: "A working pitot heater can help restore an indication. It can’t remove the ice accumulating elsewhere on the airplane." },
  ],
  gl15: [
    { id: "dark", t: "The panel goes dark", reading: "gl15/emerg", acs: ["PA.XI.A.R7", "PA.IX.C.R1"], src: "AFH 11, 18 · AIM 4-2-13 · AIM 4-3-13 · 14 CFR 91.125, 91.129(d)",
      set: "At night in clear weather, the panel lights and radios fail. You still see the horizon and the engine runs normally. A flashlight is within reach.",
      steps: [
        { q: "What will you do in the first few seconds?", o: [
          ["Hold attitude and light the instruments.", "best", "Use the visible horizon and your flashlight. Keep flying, follow the electrical failure procedure and plan a prompt landing."],
          ["Check the breakers with the flashlight.", "poor", "Electrical checks come after you have dependable references. Looking down at breakers in the dark could let an unnoticed bank develop."],
          ["Turn toward the nearest cluster of lights.", "poor", "A cluster of lights could be a town. Establish control and identify a suitable landing site before turning."]] },
        { q: "Both radios failed in flight. At a Class D airport you know the traffic flow, have basic VFR weather and see the tower. Which signal clears you to land?", o: [
          ["Steady green directed at you.", "best", "In the air, steady green clears you to land. Stay in basic VFR weather, fit into the flow and keep the tower in sight."],
          ["Flashing green directed at you.", "poor", "Flashing green in flight means return for landing. Watch for a steady green landing clearance."],
          ["Flashing white directed at you.", "poor", "Flashing white is for traffic on the ground returning to its starting point. It has no assigned meaning in flight."]] }],
      deb: "Find the flashlight by touch before you start. At night you may need it before you can read even the first checklist item." },
    { id: "hole", t: "Over water at night", reading: "gl15/illus", acs: ["PA.XI.A.R3"], src: "AIM 8-1-5 · AIM 2-1-2 · AFH 11",
      set: "You’re approaching a lighted runway at night over dark water. There are no shoreline lights or other references before the threshold. You see two white and two red on the PAPI.",
      steps: [
        { q: "What can the dark water make you want to do even with two white and two red lights?", o: [
          ["Descend because you feel too high.", "best", "Two white and two red show you’re on the visual path. With no foreground cues you can feel much higher than you are and fly dangerously low."],
          ["Climb because you feel too low.", "poor", "Over featureless terrain the usual illusion is that you’re too high. The two white and two red lights confirm you’re on path."],
          ["Flare because you feel too close.", "poor", "The missing foreground mainly distorts your sense of height on approach. Feeling high can tempt you below a perfectly good path."]] },
        { q: "On short final, all four PAPI lights turn red. Your sink rate is increasing. What now?", o: [
          ["Go around and reestablish the path.", "best", "Four red lights indicate well below the visual path. Start the go-around with the correct procedure and maintain obstacle clearance."],
          ["Hold level until two whites return.", "poor", "Waiting for a color change with increasing sink close to the water leaves little room for error. Go around."],
          ["Aim farther down the lit runway.", "poor", "Moving your aiming point doesn’t arrest the sink. Four red lights and a worsening descent call for a go-around."]] }],
      deb: "Over dark water, compare the lights with your altitude and distance from the runway while there’s still room to act." },
    { id: "nightwx", t: "The town lights fade", reading: "gl15/illus", acs: ["PA.XI.A.R6", "PA.VIII.A.R1"], src: "AFH 11, 18 · PHAK 17 · AIM 6-1-2 · AIM 6-2-1 · AIM 6-3-2",
      set: "On a night VFR flight, town lights ahead blur and disappear. The horizon vanishes. Your attitude indicator shows a slight right bank. The instruments work, but you aren’t qualified for instrument flight.",
      steps: [
        { q: "What will you use first to stop the bank from increasing?", o: [
          ["Cross-check the attitude and turn instruments.", "best", "Level the wings with reliable instruments and maintain safe pitch, power and altitude. Declare an emergency promptly and ask for help reaching visual conditions."],
          ["Use the direction you feel yourself leaning.", "poor", "Your inner ear can say you’re level while the bank increases. Correcting by feel can make the turn steeper."],
          ["Use the slope of the last row of town lights.", "poor", "A road or a line of lights can look like a horizon even when it slopes. Searching outside can let the turn develop unnoticed."]] },
        { q: "Wings level, you realize you’re in cloud near high terrain. You don’t have an instrument rating. What do you tell ATC?", o: [
          ["“Mayday, in cloud, no instrument rating, need terrain clearance.”", "best", "Lead with Mayday, preferably three times. Identify yourself, give position and altitude and ask for help reaching visual conditions. Keep flying by instruments and say “unable” if you can’t safely comply."],
          ["“Request a descent to pick up the town lights.”", "poor", "A descent without verified clearance can take you into terrain before you find the lights. Make the emergency clear."],
          ["“Request flight following to the nearest airport.”", "poor", "That sounds like a routine VFR request. ATC needs to know you’re in cloud, need terrain clearance and lack an instrument rating."]] }],
      deb: "At night, disappearing lights can be your first warning. Turn toward known clear conditions while you still have a horizon and a safe way out." },
  ],
};
