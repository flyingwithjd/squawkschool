// Scenario cards, set 2 (same format as data/scenarios.js): ground lessons gl1, gl2, gl3, gl5, gl7, gl10, gl11, gl13, gl15.
export const SCEN2 = {
  gl1: [
    { id: "inop", t: "A light that doesn't work", reading: "gl1/papers", acs: ["PA.I.B.R1", "PA.I.B.K3c"], src: "14 CFR 91.205 · 14 CFR 91.209 · 14 CFR 91.213(d) · PHAK 9",
      set: "It’s noon. During preflight for a local flight, the landing light stays dark on your small piston trainer. There’s no approved minimum equipment list (MEL).",
      steps: [
        { q: "Your friend thinks a daylight flight settles it. What comes first?", o: [
          ["Check the rules and the aircraft records.", "best", "Pause with your instructor. Check certification requirements, the equipment list, operating rules and directives. Then address deactivation or removal, placarding, maintenance and the hazard assessment as applicable."],
          ["Check §91.205 and leave the switch off.", "poor", "§91.205 is only one part of the decision. The aircraft may have additional requirements."],
          ["Label the light and log it after the flight.", "poor", "A label alone cannot make required equipment optional. Resolve the defect or complete the applicable deferral process before takeoff."]] },
        { q: "The light is fixed. Now the strobes fail. This trainer’s approved equipment list requires them for day VFR. The beacon works. Can the local lesson go ahead?", o: [
          ["No, report the fault and get it fixed.", "best", "The specific equipment requirement stops a normal departure under §91.213(d). Tell the instructor what failed."],
          ["Yes, use the beacon in place of strobes.", "poor", "A working beacon doesn’t cancel a separate requirement for the strobes on this airplane."],
          ["Yes, placard the strobes for this trip.", "poor", "A placard identifies the defect. It doesn’t override a required equipment listing."]] }],
      deb: "A quick rule lookup is a start. The requirements for this aircraft and the way the defect is handled matter too." },
    { id: "docs", t: "Paperwork check", reading: "gl1/papers", acs: ["PA.I.B.K1a", "PA.II.A.R2"], src: "14 CFR 91.203 · 14 CFR 91.9 · PHAK 9",
      set: "You’re checking the paperwork in a U.S. trainer for a domestic solo flight. The airworthiness certificate is displayed, but there’s no registration certificate or valid temporary authority aboard.",
      steps: [
        { q: "What do you need before departure?", o: [
          ["Get valid registration evidence aboard.", "best", "The aircraft needs the effective registration certificate or a valid authorized alternative aboard. Resolve it with the operator before flight."],
          ["Look up the owner in the FAA registry.", "poor", "The registry may help identify the airplane. A search result doesn’t substitute for the required document."],
          ["Check the annual inspection signoff.", "poor", "A current inspection addresses maintenance status, a separate question."]] },
        { q: "The registration turns up. This aircraft requires its approved flight manual, but the limitations section is missing. What now?", o: [
          ["Obtain the complete current manual.", "best", "The required current approved manual must be available in the aircraft. Verify it applies to this aircraft and configuration."],
          ["Use a manual for the same model year.", "poor", "Even similar airplanes may have different limits and supplements. Check applicability and completeness."],
          ["Use the checklist’s list of speeds.", "poor", "A speed list won’t supply all the operating limitations or satisfy the manual requirement."]] }],
      deb: "Match the paperwork to this aircraft. Look for missing supplements and changes as well as missing certificates." },
  ],
  gl2: [
    { id: "carb", t: "Rough running in cruise", reading: "gl2/induct", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 7 · AFH 18 · Aircraft POH",
      set: "Today’s trainer has a carburetor and a fixed-pitch propeller. It’s 15 °C and humid. In steady cruise the RPM slowly falls and the engine begins running rough. The POH calls for full heat for suspected carburetor ice.",
      steps: [
        { q: "What do you try while keeping control and a landing option?", o: [
          ["Apply full carburetor heat.", "best", "A gradual power loss in these conditions points to possible carburetor ice. Use full heat as directed and monitor the response."],
          ["Add throttle to regain RPM.", "poor", "More throttle may hide a developing loss of power without removing the ice."],
          ["Select a little carburetor heat.", "poor", "Partial heat may be insufficient and can put the carburetor in an icing temperature range."]] },
        { q: "With full heat, the RPM falls further for a moment and the engine runs rougher. How do you interpret it?", o: [
          ["Keep full heat on to clear the ice.", "best", "Warmer air and melting ice can cause a temporary drop and roughness. Look for recovery. If power doesn’t recover, follow the appropriate emergency procedure."],
          ["Take the heat off to recover power.", "poor", "Cooling the carburetor again too soon can leave ice inside it."],
          ["Cycle heat to limit the RPM loss.", "poor", "Brief bursts of heat may never warm the carburetor enough to clear it."]] }],
      deb: "Moist air can cool enough to freeze inside a carburetor even on a mild day. Use the procedure for the installed engine." },
    { id: "vac", t: "The attitude indicator leans", reading: "gl2/gyro", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 8 · AFH 18 · Aircraft POH",
      set: "In clear daylight, the outside horizon shows level wings, but your attitude indicator is slowly tipping. Suction is low. In this airplane the attitude and heading indicators share a vacuum pump.",
      steps: [
        { q: "What will you use to keep the wings level?", o: [
          ["The horizon and independent instruments.", "best", "Use reliable visual references, confirm with an independently powered turn instrument and check the failure procedure. Disregard misleading indications."],
          ["The attitude and heading indicators.", "poor", "Both gyros depend on the weak vacuum supply. The heading indication may also become unreliable."],
          ["The attitude indicator after resetting it.", "poor", "A reset can make the display look right briefly without restoring suction."]] },
        { q: "A lowering cloud layer lies across your route. You have a nearby airport in clear weather. What’s the better plan?", o: [
          ["Divert in good visual conditions.", "best", "Keep dependable visual references and land at a suitable airport to resolve the failure."],
          ["Climb above the layer through a gap.", "poor", "A gap now doesn’t ensure a safe descent later. Losing the horizon with failed instruments adds danger."],
          ["Stay below it following the highway.", "poor", "Following a road under lowering clouds cuts down your room to turn and your obstacle clearance."]] }],
      deb: "One failed power source can make two instruments agree on the wrong picture. Know which indications are independent." },
    { id: "fuel", t: "Topped off?", reading: "gl2/fuel", acs: ["PA.II.A.R2", "PA.I.G.R1"], src: "PHAK 7 · AFH 2 · Aircraft POH",
      set: "The fuel truck is pulling away. The receipt says “topped off.” A passenger is already strapped in. Your flight relies on having both tanks full.",
      steps: [
        { q: "Which preflight check covers the fuel risks?", o: [
          ["Verify each tank and sample all required drains.", "best", "Use the airplane’s procedure to verify usable quantity, correct fuel and freedom from contamination. Secure the caps."],
          ["Match the receipt to the quantity on the gauges.", "poor", "The receipt and gauges help cross-check quantity. Neither identifies water or incorrect fuel reliably."],
          ["Sample the lowest drain and check both gauges.", "poor", "Water can collect in more than one low spot. Use all the points in this airplane’s checklist."]] },
        { q: "The first sample has a separate layer of water. What will settle whether you can depart?", o: [
          ["Follow the contamination checks in the POH.", "best", "Stop and resolve the contamination. Follow the full sampling and recheck procedure. If contamination remains or you’re unsure, get maintenance help before flying."],
          ["Drain until that one sample looks clear.", "poor", "A single clean sample can miss more water trapped elsewhere."],
          ["Let it settle and depart on the other tank.", "poor", "Changing tanks doesn’t remove the contamination or prove the rest of the system is clean."]] }],
      deb: "Confirm the quantity you can use as well as the grade and condition. Recheck weight and balance for the fuel actually aboard." },
  ],
  gl3: [
    { id: "base", t: "Overshooting final", reading: "gl3/load", acs: ["PA.IV.B.R5", "PA.VII.D.R1"], src: "AFH 5, 8, 9 · PHAK 5",
      set: "A tailwind on base carries you through the extended centerline. You’re low, still turning and would need a sharp correction to line up. The approach is unstable.",
      steps: [
        { q: "What’s the next move?", o: [
          ["Go around and set up again.", "best", "Use the normal go-around procedure. Stay coordinated, fly the airplane and account for traffic as you rejoin the pattern."],
          ["Bank harder to get lined up.", "poor", "A steep, tightening turn at low speed can quickly eat into stall margin."],
          ["Add inside rudder to finish the turn.", "poor", "Extra rudder toward the turn can produce a skid. Opposite aileron to hold the bank can make the situation worse."]] },
        { q: "Back on the ground, why was the extra rudder such a trap?", o: [
          ["A skid near a stall can lead to a spin.", "best", "At high angle of attack, yaw can make one wing stall more deeply than the other. There may be too little height to recover."],
          ["A skid raises the wing’s critical angle of attack.", "poor", "The wing may reach critical angle of attack sooner than you expect. Skidding doesn’t raise that limit."],
          ["A skid removes the sideways force of a slip.", "poor", "Crossing from a slip into a skid carries you past coordinated flight and into a different unbalanced condition."]] }],
      deb: "Next time, account for the higher groundspeed on base and start a coordinated turn earlier. Keep the go-around available." },
    { id: "turb", t: "Bumpy air, high speed", reading: "gl3/load", acs: ["PA.VII.A.R4", "PA.I.F.R2"], src: "PHAK 5 · AFH 5 · Aircraft POH",
      set: "You hit rough air while cruising in the yellow arc. You have plenty of terrain clearance and room to change course.",
      steps: [
        { q: "Which response reduces structural risk?", o: [
          ["Ease toward the POH rough-air speed.", "best", "Use smooth inputs, the applicable speed guidance and a route out of the turbulence. Avoid chasing every altitude change."],
          ["Hold altitude closely with pitch changes.", "poor", "Trying to cancel every gust adds control loads to the gust loads."],
          ["Maintain speed to clear the area sooner.", "poor", "The yellow arc is for smooth air with caution. High speed increases the loads a gust can impose."]] },
        { q: "Your handbook lists maneuvering speeds for several weights. You’re well below maximum weight. Which value applies?", o: [
          ["The lower speed for the lighter weight.", "best", "Use the value for the actual weight. At a lighter weight the airplane can reach the same load factor at a lower speed."],
          ["The highest published maneuvering speed.", "poor", "The maximum-weight value can be too fast for the same abrupt input at today’s weight."],
          ["The speed at the top of the green arc.", "poor", "The top of the green arc marks maximum structural cruising speed. It doesn’t track your current weight."]] }],
      deb: "A maneuvering speed is conditional. It doesn’t protect against every gust, repeated reversal or combined control input." },
  ],
  gl5: [
    { id: "over", t: "Three adults and full tanks", reading: "gl5/calc", acs: ["PA.I.F.R2", "PA.I.F.R3"], src: "14 CFR 91.9 · PHAK 10 · Aircraft POH",
      set: "Three adults, bags and full tanks put your trainer 120 lb over its takeoff limit. Full tanks give 53 usable gallons. You need 35 gallons including reserves. Use 6 lb per gallon.",
      steps: [
        { q: "A friend suggests removing 20 gallons. What would that solve?", o: [
          ["Only the weight. You’d be 2 gallons short.", "best", "Twenty gallons weigh 120 lb. You would be at the weight limit with only 33 usable gallons. Change the payload or the trip and redo the fuel plan."],
          ["Both problems. You’d have 35 gallons left.", "poor", "Subtract the full 20 from 53 usable gallons. That leaves 33, below the stated requirement."],
          ["Neither. You’d still be 20 lb overweight.", "poor", "Twenty gallons at 6 lb per gallon remove exactly 120 lb. The remaining fuel is the problem."]] },
        { q: "Instead, one passenger stays behind. With full tanks you’re below the weight limit. Which balance check is essential?", o: [
          ["Recheck CG through fuel burn and landing.", "best", "A seat just went from occupied to empty. Recalculate the moment, check each limit through fuel burn and update performance for the new loading."],
          ["Check takeoff weight by itself.", "poor", "A legal total can still put the center of gravity outside the envelope."],
          ["Use the empty CG on the data sheet.", "poor", "The empty CG omits the people, baggage and fuel actually aboard."]] }],
      deb: "Run the numbers again after changing a load. Both weight and center of gravity must stay within limits for the flight." },
    { id: "da", t: "Hot afternoon, high field", reading: "gl5/da", acs: ["PA.I.F.R1", "PA.I.F.R3"], src: "PHAK 11 · AFH 6 · Aircraft POH",
      set: "The field elevation is 5,000 feet and it’s 30 °C. You’re near maximum weight with a 4,000-foot runway and rising terrain beyond it.",
      steps: [
        { q: "What gives you a defensible departure plan?", o: [
          ["Compute takeoff and climb for today’s conditions.", "best", "Use actual pressure altitude, temperature, weight, wind and surface with the approved data. Allow margins for the obstacle and terrain."],
          ["Use runway length minus the sea-level ground roll.", "poor", "The ground roll alone omits climbing clear of obstacles. Hot, high conditions can make both parts much worse."],
          ["Use the last departure from the same airport.", "poor", "Weight and density altitude may differ substantially since the last flight."]] },
        { q: "The climb barely clears the terrain on paper. What would improve your margin?", o: [
          ["Wait for cooler air and reduce weight.", "best", "Cooler, denser air and less weight can improve performance. Recalculate the complete departure before deciding to go."],
          ["Hold it on the runway to gain speed.", "poor", "Using more runway changes the point where you start climbing and can leave less distance to the obstacle."],
          ["Climb steeply at a slower airspeed.", "poor", "Pulling below the appropriate climb speed can worsen the climb angle and reduce stall margin."]] }],
      deb: "Check the takeoff, the climb and the route beyond the runway separately. Good acceleration doesn’t guarantee enough climb." },
    { id: "grass", t: "A short grass strip", reading: "gl5/runway", acs: ["PA.I.F.R1", "PA.IV.C.R1"], src: "AFH 6 · PHAK 11 · Aircraft POH",
      set: "A 2,200 ft strip has short, dry grass. You need to clear a 50 ft obstacle. Your handbook gives 1,195 ft of roll and 2,035 ft total on level pavement. Its dry-grass note adds 15% of ground roll to both distances.",
      steps: [
        { q: "Before adding a margin, what does the level-runway calculation tell you?", o: [
          ["About 2,215 ft required. It falls short.", "best", "15% of 1,195 ft is 179.25 ft. Add that to 2,035 ft and round up. Even the book figure exceeds the available length."],
          ["About 1,375 ft required. It fits.", "poor", "That calculation covers the roll only. You still need to climb over the obstacle."],
          ["About 2,341 ft required. It falls short.", "poor", "You reached a conservative decision, but 15% belongs on the 1,195 ft roll. Use that correction for both distances."]] },
        { q: "You rule it out. A longer strip nearby slopes down toward trees with calm wind. What would you need before choosing a direction?", o: [
          ["Assess slope and obstacles in both directions.", "best", "Gravity helps acceleration downhill, but the trees still need clearance. Check uphill distance too. Get suitable data or choose another field."],
          ["Use the downhill direction for the shorter roll.", "poor", "A shorter roll doesn’t answer whether you can clear the trees."],
          ["Use the uphill direction to avoid the trees.", "poor", "Avoiding one obstacle doesn’t establish that you have enough runway going uphill."]] }],
      deb: "Match the surface, slope and obstacles to reliable performance data. Change the plan if you can’t establish a margin." },
  ],
  gl7: [
    { id: "front", t: "A cold front this afternoon", reading: "gl7/front", acs: ["PA.I.C.R1"], src: "PHAK 12 · AWH 10, 11 · PHAK 11",
      set: "You plan a 2 p.m. local flight. A cold front is approaching from the west and a line of rapidly growing cumulus is forecast near the airport by midafternoon.",
      steps: [
        { q: "Which plan gives you useful margin?", o: [
          ["Delay and reassess after the front passes.", "best", "Rapid growth near a front can bring gusts, shifts and storms. Reassess from the ground instead of racing the change."],
          ["Stay in the pattern until the wind changes.", "poor", "A wind shift or gust front can arrive before the rain and disrupt the landing."],
          ["Fly east until the first cells arrive.", "poor", "Going east may leave the front between you and the only runway you planned to use."]] },
        { q: "The front passes. The only runway runs east–west. Tower reports a direct crosswind at 9 kt, gusting to 17. Your personal limit is 12 kt including gusts. What now?", o: [
          ["Wait. The peak crosswind is 17 kt.", "best", "The wind is perpendicular to either runway direction. All 17 kt of that gust count. Recheck the trend and your limits before deciding again."],
          ["Go. The crosswind averages 9 kt.", "poor", "Your limit includes gusts. A gust can arrive in the flare when you need the control margin."],
          ["Go. The gust adds just 8 kt.", "poor", "Eight knots is the increase above 9. At the peak you may face the full 17 kt across the runway."]] }],
      deb: "Use the forecast to choose a window, then confirm it with observations. A line on a forecast map doesn’t set your departure time." },
    { id: "wave", t: "Strong wind over a ridge", reading: "gl7/local", acs: ["PA.I.C.R1", "PA.I.D.R3"], src: "PHAK 12 · AIM 7-6 · AWH 10, 19",
      set: "Winds at ridge height are 30 knots directly across the range. You see smooth, lens-shaped clouds downwind and ragged clouds below. You’re planning your first solo mountain crossing.",
      steps: [
        { q: "Which threat can hide under the smooth clouds?", o: [
          ["Severe rotor turbulence and sinking air.", "best", "Strong flow across a ridge can form standing waves and turbulent rotors below. Downdrafts can exceed a trainer’s climb performance."],
          ["Light chop confined to the cloud tops.", "poor", "The wave can extend well away from the cloud and affect air below it."],
          ["Mostly calm air sheltered by the ridge.", "poor", "On the lee side, the ridge can generate powerful descending and rotating flow."]] },
        { q: "The pass is clear of cloud. How should that change your plan?", o: [
          ["Postpone or reroute well away from the ridge.", "best", "Visibility through the pass doesn’t remove the wave. Choose a route that avoids the terrain and affected air or wait."],
          ["Cross near the pass where the gap narrows.", "poor", "Wind can accelerate through a gap. Narrowing terrain can leave no room to turn away."],
          ["Cross just below the smooth cloud layer.", "poor", "The air beneath the cloud can contain a rotor even where it looks clear."]] }],
      deb: "Smooth-looking clouds can mark powerful waves. Keep a way back toward open terrain long before the ridge." },
  ],
  gl10: [
    { id: "classb", t: "Talking to approach, near Class B", reading: "gl10/classes", acs: ["PA.I.D.R3", "PA.I.A.K2"], src: "14 CFR 91.131 · 14 CFR 61.95 · AIM 3-2-3",
      set: "You’re VFR just below a Class B shelf. Approach assigns a transponder code and says, “Remain clear of Bravo.” Your route ahead requires a climb into the shelf.",
      steps: [
        { q: "When can you climb into the shelf?", o: [
          ["Once ATC explicitly clears you into Bravo.", "best", "Stay clear until you receive and understand the Class B clearance. Reroute early if remaining below the shelf would be unsafe."],
          ["Once Approach says “radar contact.”", "poor", "Radar contact identifies your target. It doesn’t change the instruction to stay outside."],
          ["Once the assigned code is showing altitude.", "poor", "A transponder code supports identification. It grants no entry permission."]] },
        { q: "You’re planning to fly through this Bravo solo as a student. Which paperwork check is specific to that route?", o: [
          ["Training and a current endorsement for this Bravo.", "best", "§61.95 requires specific training and an endorsement for this area within the preceding 90 days. Airport operations can require more, and some airports exclude student pilots."],
          ["A solo endorsement for the airplane alone.", "poor", "An airplane solo endorsement alone doesn’t cover solo operations in a Class B area."],
          ["An endorsement for another Class B area.", "poor", "Each Class B area requires its own training and endorsement for student solo flight."]] }],
      deb: "Separate pilot eligibility from airspace authorization. A clearance solves only one of those questions." },
    { id: "classd", t: "Calling the tower", reading: "gl10/classes", acs: ["PA.I.D.R3", "PA.III.A.R1"], src: "14 CFR 91.129 · AIM 3-2-5",
      set: "You’re VFR outside Class D. The tower is open. After your call you hear, “Aircraft calling Tower, stand by.” You have room to remain clear.",
      steps: [
        { q: "May you enter yet?", o: [
          ["No, wait outside for two-way contact.", "best", "The response was generic. Tower hasn’t established two-way communication with your aircraft yet."],
          ["Yes, the reply acknowledged your call.", "poor", "Tower may have heard a transmission without knowing who called."],
          ["Yes, if you keep monitoring Tower.", "poor", "Listening alone doesn’t satisfy the normal two-way requirement."]] },
        { q: "Now Tower says, “Skyhawk One Seven Two Sierra Papa, stand by.” That’s your callsign. No instruction to remain outside. What has changed?", o: [
          ["You may enter and keep listening.", "best", "Two-way contact is established. Follow later instructions and keep watching for traffic."],
          ["You must wait for “cleared into Delta.”", "poor", "Class D normally requires two-way communication. A specific entry clearance is the Class B rule."],
          ["You may join final and land if clear.", "poor", "Communication establishes entry, but Tower still needs to clear you to land."]] }],
      deb: "Listen for your identification and any restriction before crossing a boundary. Landing still requires a separate clearance." },
    { id: "tfr", t: "A TFR on your route", reading: "gl10/other", acs: ["PA.I.D.R3", "PA.II.A.R5"], src: "14 CFR 91.103 · 14 CFR 91.141 · AIM 3-5",
      set: "You hear that a presidential visit is planned near tomorrow’s route. A screenshot in a group chat shows one circle west of the airport. Your planned route passes just south of that circle.",
      steps: [
        { q: "What should you base the plan on?", o: [
          ["The current TFR notice and your briefing.", "best", "Check the controlling NOTAM and match it to the chart. There may be multiple rings, locations and activation windows."],
          ["The shared map with a few extra miles.", "poor", "A screenshot can omit vertical limits or restrictions and may already be out of date."],
          ["The nearest airport’s weather broadcast.", "poor", "A local broadcast isn’t a comprehensive source of route restrictions."]] },
        { q: "The current notice has a second area active from 1600Z. A delay puts you inside it at 1610Z. You don’t meet its entry conditions. What now?", o: [
          ["Reroute clear or wait and check again.", "best", "Work out a route that stays clear for the entire time involved. Verify the latest notice before departure."],
          ["Request flight following and use the route.", "poor", "Traffic advisories by themselves don’t authorize entry into an active TFR. Check the specific restrictions and conditions in the notice."],
          ["Proceed if the chart still looks clear.", "poor", "An empty overlay can reflect a display, filter or data problem. The active notice still applies."]] }],
      deb: "Read the current notice for times, boundaries, altitudes and conditions. Recheck it after delays or route changes." },
  ],
  gl11: [
    { id: "cur", t: "Taking a friend up", reading: "gl11/current", acs: ["PA.I.A.R1"], src: "14 CFR 61.57",
      set: "You’re a private pilot with a current flight review. You haven’t flown in four months. A friend asks for a day flight in a 172 landplane. You schedule some practice with your instructor.",
      steps: [
        { q: "Which practice in the 172 would meet the daytime passenger requirement if you fly it this week?", o: [
          ["I fly three takeoffs and touch-and-goes.", "best", "Within the previous 90 days you need at least three takeoffs and three landings as sole manipulator in the same category and class. Use an instructor if rusty."],
          ["I land three times. My instructor flies the takeoffs.", "poor", "You must fly the takeoffs as well as the landings. Watching the other pilot doesn’t count."],
          ["My friend rides along for my three practice circuits.", "poor", "Your friend would already be aboard before you met the passenger requirement."]] },
        { q: "Your friend asks for 21:30 instead. Sunset is 19:30 and sunrise is 06:00. Which three sets today would cover that trip if you fly all the takeoffs and landings?", o: [
          ["Takeoffs and full stops from 20:45 to 21:15.", "best", "Make all three takeoffs and full-stop landings in the qualifying window, from one hour after sunset to one hour before sunrise, within the preceding 90 days."],
          ["Touch-and-goes from 20:45 to 21:15.", "poor", "For this night passenger rule the landings must be to a full stop."],
          ["Takeoffs and full stops from 19:35 to 20:15.", "poor", "The passenger window begins at 20:30 here, one hour after sunset. Civil twilight and lighting times answer other questions."]] }],
      deb: "The review and passenger recency rules answer different questions. Regaining currency is a good time to check proficiency too." },
    { id: "share", t: "Who pays?", reading: "gl11/priv", acs: ["PA.I.A.K2", "PA.II.A.R4"], src: "14 CFR 61.113(c) · AC 61-142",
      set: "You’re a private pilot already planning to fly to the coast for a race. A friend going to the same event offers to pay your $300 wet rental and $20 landing fee. It’s just the two of you.",
      steps: [
        { q: "Assuming a genuine shared purpose, what’s the most you can accept from your friend?", o: [
          ["$160, half the eligible expenses.", "best", "The wet rental already includes fuel. Add the airport charge to get $320. Pay at least $160 yourself."],
          ["$320, because we’re going to the same place.", "poor", "A common destination doesn’t let the passenger pay your share."],
          ["$180, including $20 toward my insurance.", "poor", "Your separate insurance premium isn’t eligible. Only fuel, oil, airport expenditures and rental fees qualify."]] },
        { q: "Someone suggests posting, “Pick your destination and split my costs,” on a public travel board. What should you do?", o: [
          ["Decline to advertise rides to strangers.", "best", "A public offer can amount to holding out transportation, and letting riders pick the trip undermines a shared purpose. Don’t offer this under ordinary private pilot privileges."],
          ["Post it if each rider pays half.", "poor", "A split bill alone doesn’t cure the public offer or supply a common purpose."],
          ["Offer the trips at cost on weekends.", "poor", "Profit isn’t the only test for compensation. Weekend scheduling changes neither concern."]] }],
      deb: "Ask why you’re making the flight, who’s paying and how they found you. Splitting a bill alone doesn’t resolve compensation rules." },
    { id: "rev", t: "When was your flight review?", reading: "gl11/current", acs: ["PA.I.A.R1"], src: "14 CFR 61.56",
      set: "You hold a private pilot certificate. The last flight review in your logbook was 25 calendar months ago. So far, you find no other qualifying event or exception.",
      steps: [
        { q: "May you act as PIC on a local solo flight this weekend?", o: [
          ["No, arrange a review with an instructor.", "best", "Arrange a flight review and the required endorsement before acting as PIC. Plan explicitly who will act as PIC for the review."],
          ["Yes, if there are no passengers.", "poor", "The general flight review requirement applies even when you’re alone."],
          ["Yes, if you’ve made three recent landings.", "poor", "Recent takeoffs and landings for passenger currency don’t substitute for a flight review."]] },
        { q: "You find another logbook page. Which event eight months ago could change the answer?", o: [
          ["Passing a practical test for a new pilot rating.", "best", "A qualifying practical test with an examiner can satisfy §61.56(d). Verify the date, record and applicability."],
          ["Passing the knowledge test for that rating.", "poor", "Passing a written exam alone isn’t one of the substitutes in §61.56."],
          ["Completing a routine aircraft rental checkout.", "poor", "A checkout alone doesn’t establish a flight review. Check for a qualifying event or actual review endorsement."]] }],
      deb: "Use calendar months for the flight review. Check separate recent experience rules before taking passengers." },
  ],
  gl13: [
    { id: "static", t: "Altimeter frozen after takeoff", reading: "gl13/block", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 8 · Aircraft POH",
      set: "You take off after a wet night. Well into the climb, the altimeter still reads the field elevation of 3,000 ft. Vertical speed reads zero and airspeed has fallen from 85 to 72 kt. The outside picture and power look normal. A cabin alternate static source is installed.",
      steps: [
        { q: "Which failure could explain all three readings?", o: [
          ["Blocked static pressure source.", "best", "The altimeter and VSI need changing static pressure. Airspeed also reads low above the blockage. Maintain control, follow the POH alternate static procedure and assess a return."],
          ["Blocked pitot inlet with an open drain.", "poor", "Pitot impact pressure affects airspeed. It doesn’t drive the altimeter and vertical speed indicator."],
          ["Loss of the attitude gyro’s power.", "poor", "None of these gauges relies on the attitude gyro. Which air pressure line do all three share?"]] },
        { q: "The alternate source is open. The cabin pressure is slightly lower than outside. What indication would fit?", o: [
          ["An altitude a little above the normal reading.", "best", "Lower pressure is interpreted as greater altitude. Use the corrections and cabin configuration in this airplane’s handbook."],
          ["An altitude a little below the normal reading.", "poor", "Higher pressure would produce the opposite indication. The alternate source here sees lower pressure."],
          ["An altimeter fixed at field elevation.", "poor", "If it remains stuck despite a working alternate source, reassess the failure. Don’t rely on it."]] }],
      deb: "Find the shared input. The same pressure problem can mislead the airspeed indicator as well as the two altitude instruments." },
    { id: "pitot", t: "Airspeed goes to zero", reading: "gl13/block", acs: ["PA.I.G.R1", "PA.I.G.R2"], src: "PHAK 8 · AFH 18 · Aircraft POH",
      set: "Near freezing in rain, you see ice forming on the wing. Airspeed falls toward zero despite steady power and attitude. Your trainer isn’t approved for flight in icing.",
      steps: [
        { q: "Which problem takes priority while you use the icing checklist and pitot heat as directed?", o: [
          ["Exit the icing immediately under control.", "best", "Maintain control with reliable cues and get out of the icing. Tell ATC and get emergency help as needed. Ice on the airframe can degrade lift rapidly."],
          ["Restore indicated speed by lowering the nose.", "poor", "Chasing an unreliable indication can lead to excessive speed or terrain conflict."],
          ["Wait at this altitude for the probe to warm.", "poor", "Restoring the indication won’t stop the airframe from collecting ice."]] },
        { q: "You’re clear of the icing and arranging a prompt landing, but the airspeed is still unreliable. What’s your reference?", o: [
          ["Reliable attitude, power and visual cues.", "best", "Use the unreliable airspeed procedure appropriate to the airplane, allowing for any remaining ice. Request assistance and a suitable runway."],
          ["GPS groundspeed in place of airspeed.", "poor", "Wind changes groundspeed without the same change in airflow over the wing. GPS can’t tell you stall margin."],
          ["The last airspeed displayed before failure.", "poor", "Conditions and configuration change during the approach. A past reading doesn’t show what the wing is doing now."]] }],
      deb: "A working pitot heater can help restore an indication. It can’t remove the ice accumulating elsewhere on the airplane." },
  ],
  gl15: [
    { id: "dark", t: "The panel goes dark", reading: "gl15/emerg", acs: ["PA.XI.A.R7", "PA.IX.C.R1"], src: "AFH 11, 18 · AIM 4-2-13, 4-3-13 · 14 CFR 91.125, 91.129(d)",
      set: "At night in clear weather, the panel lights and radios fail. You still see the horizon and the engine runs normally. A flashlight is within reach.",
      steps: [
        { q: "What comes first?", o: [
          ["Keep control and get backup light.", "best", "Establish reliable references, use your flashlight and follow the aircraft’s electrical failure procedure. Plan a prompt, safe landing."],
          ["Search the floor for a spare fuse.", "poor", "Searching in the dark diverts your eyes and hands from the airplane."],
          ["Turn toward the brightest lights.", "poor", "Lights can mark a road or town. Establish control and identify a suitable landing site before turning."]] },
        { q: "An operating Class D tower is your safest landing option. You’re in VFR weather, know the traffic flow and can see the tower. Both radios are out. What authorizes landing?", o: [
          ["A steady green light directed at you.", "best", "Remain in VFR conditions. Establish the traffic flow before entering and stay in visual contact with the tower. In flight, steady green directed at you clears you to land."],
          ["A flashing green light directed at you.", "poor", "In flight, flashing green tells you to return for landing. Watch for the subsequent clearance."],
          ["Steady white runway edge lights.", "poor", "Runway lighting identifies the pavement. It can’t convey a clearance."]] }],
      deb: "Brief a reachable landing option before night flight. Keep a light and the appropriate checklist within reach by feel." },
    { id: "hole", t: "A dark approach over water", reading: "gl15/illus", acs: ["PA.XI.A.R3"], src: "AIM 8-1-5 · AIM 2-1-2 · AFH 11",
      set: "You’re approaching a well-lit runway at night over dark water. There are no shoreline lights or other references before the threshold. You see two white and two red on the PAPI.",
      steps: [
        { q: "Which error can the dark foreground invite?", o: [
          ["Feeling too high and flying too low.", "best", "Without surface cues, the runway can appear farther below you than it is. A pilot who responds by descending may go dangerously low."],
          ["Feeling too low and flying too high.", "poor", "The usual black hole tendency is toward a low approach because the pilot feels high."],
          ["Mistaking a crosswind for a tailwind.", "poor", "The lack of foreground cues primarily distorts height and distance. Use wind information separately."]] },
        { q: "On short final your four-light PAPI is all red and the approach is unstable. What now?", o: [
          ["Go around and reestablish the path.", "best", "Four red lights indicate well below the visual path. Start the go-around with the correct procedure and maintain obstacle clearance."],
          ["Level off until the colors change.", "poor", "Waiting close to the surface for the lights to change gives away your remaining margin."],
          ["Follow the runway lights to the numbers.", "poor", "Edge lights show runway boundaries. A low, unstable approach calls for a go-around."]] }],
      deb: "On a featureless approach, cross-check the visual slope and altitude against distance while you can still make an early decision." },
    { id: "nightwx", t: "The town lights fade", reading: "gl15/illus", acs: ["PA.XI.A.R6", "PA.VIII.A.R1"], src: "AFH 11, 18 · PHAK 17 · AIM 6-2",
      set: "On a night VFR flight, town lights ahead blur and disappear. The horizon vanishes. Your attitude indicator shows a slight right bank. The instruments work, but you aren’t qualified for instrument flight.",
      steps: [
        { q: "Where should your attention go first?", o: [
          ["Control attitude using reliable instruments.", "best", "Keep the wings level and maintain safe pitch, power and altitude. Call ATC for emergency help promptly and work toward safe visual conditions."],
          ["Hold the last bank angle by feel.", "poor", "In darkness or cloud you can feel level while banking. Trust cross-checked instruments."],
          ["Look through the side window for lights.", "poor", "Searching for outside cues can allow a turn or descent to develop unnoticed."]] },
        { q: "With the wings level, you call ATC. There’s high terrain nearby and you don’t know how far the cloud extends. What help do you request?", o: [
          ["Declare the emergency and request vectors to VMC.", "best", "State that you’re VFR in cloud and lack an instrument rating. Give position, altitude and terrain concerns. Keep flying by the instruments. Say “unable” if an instruction is unsafe or beyond your ability."],
          ["Ask for the weather after trying a blind turn.", "poor", "A return toward known clear air may help if safe. Don’t delay help or assume a turn has terrain clearance."],
          ["Ask for a descent toward the lights below.", "poor", "A descent without verified clearance can take you into terrain before you find the lights."]] }],
      deb: "Set more conservative weather and escape limits for night. Surface lights can disappear long before you recognize cloud." },
  ],
};
