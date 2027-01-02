export default {
  sections: [
    { id: "p3", label: "3P · PHAK Ch 2", title: "The 3P model",
      body: `<p>You’re holding short of Runway 9 when the tower reports wind from 180° at 12 knots. You set a 10-knot crosswind limit before leaving home. Use three questions to decide what to do.</p>
<ol><li><strong>Perceive.</strong> What changed? Use [[PAVE]] to spot the wind now blowing straight across the runway from your right. Assume the runway points exactly 090° and both directions use the same reference.</li>
<li><strong>Process.</strong> Why does it matter? Use [[CARE]]. What are the <strong>consequences</strong> of losing directional control? What <strong>alternatives</strong> do you have? Check <strong>reality</strong>. All 12 knots are across the runway. Could <strong>external factors</strong>, such as a deadline, tempt you to exceed your limit?</li>
<li><strong>Perform.</strong> What will you do? Stay clear of Runway 9. Check Runway 18 for length, obstacles and performance. If it works, request it and confirm the new taxi clearance before moving. Otherwise, wait.</li></ol>
<p><strong>How does [[TEAM]] help you act?</strong> Switching to a suitable runway into the wind <strong>mitigates</strong> the crosswind risk. Canceling <strong>eliminates</strong> this flight’s exposure. You might <strong>accept</strong> a light crosswind after checking that it’s manageable and within limits.</p>
<p>To <strong>transfer</strong> responsibility for flying a trip, arrange in advance for another qualified pilot to act as PIC. Only your instructor can decide whether to issue a solo endorsement. When you’re PIC, the decision to fly safely within it is yours.</p>
<p>Run [[3P]] again after each change. A new taxi route could add a runway crossing. Brief any likely runway changes before starting the engine. You’ll have fewer decisions to make while taxiing. <span class="src">PHAK 2 Figs 2-10 to 2-13 · §§61.87, 91.3</span></p>`,
      viz: { type: "mnemo", opts: { set: "p3" } },
      kdr: { k: "A runway into the wind may be shorter. Run the three Ps again to catch new risks.", d: "The runway into the wind has 2,000 ft available. How would you check whether there’s room for takeoff and obstacle clearance?", r: "A new taxi route can add a runway crossing. At a towered field, verify explicit clearance for each crossing.", codes: ["PA.I.H.K4", "PA.II.B.S4", "PA.I.H.R3"] } },
    { id: "dec", label: "DECIDE · PHAK Ch 2", title: "The DECIDE model",
      body: `<p>Your destination’s only runway is closed. Someone on the radio thinks the disabled airplane will be clear soon. <strong>How long can you afford to count on “soon”?</strong></p>
<ol><li><strong>Detect.</strong> The runway you planned to use is unavailable.</li>
<li><strong>Estimate.</strong> How much time do you have? Subtract your personal landing goal of 45 minutes from 75 minutes of usable fuel. That leaves 30 minutes for <em>both</em> the delay and the diversion, assuming a constant burn.</li>
<li><strong>Choose an outcome.</strong> Land at a suitable open field with your fuel margin intact.</li>
<li><strong>Identify solutions.</strong> Alder takes 16 minutes to reach and land. Mill takes 26. That leaves 14 minutes of extra margin at Alder and only 4 at Mill. Check runway status, weather, terrain and fuel before committing.</li>
<li><strong>Do.</strong> Both fields check out, so choose the one with more margin. Divert to Alder, coordinate with ATC as appropriate and update the route and arrival time.</li>
<li><strong>Evaluate.</strong> Is the field still open? Did groundspeed and fuel burn match your assumptions? If your margin starts shrinking, decide again while you still have options.</li></ol>
<p>Watch for [[confirmation bias|Confirmation bias]]. When you want to get home, “soon” may sound like a reopening time. What would confirm the runway is actually available?</p>
<p>Now imagine you ask about reopening three times and miss a fuel check. That’s <strong>fixation</strong>. A useful question has crowded out another task that matters. Try [[DECIDE]] again with one change. Alder is now closed too. How long could you wait and still land at Mill with 45 minutes of fuel? <span class="src">PHAK 2 Fig 2-14 · RMH 6</span></p>`,
      viz: { type: "mnemo", opts: { set: "decide" } },
      kdr: { k: "Start with the result you need, such as reaching an open airport with your fuel margin intact.", d: "At constant burn, how many more minutes of fuel would you land with at Alder (16 minutes) than at Mill (26 minutes)?", r: "A guess that the runway will reopen soon can sound like a promise. Verify its status before counting on it.", codes: ["PA.I.H.K4", "PA.I.H.R4"] } },
    { id: "sbt", label: "Scenarios · PHAK 2 · RMH 4", title: "Decision-making scenario practice",
      body: `<p>Home’s only runway is closed. You have 75 minutes of usable fuel. Alder takes 16 minutes and Mill takes 26. <strong>Which field would still leave 45 minutes at landing if you waited ten minutes?</strong> Make a prediction, then try closing Alder.</p>
<p>On this practice map, both routes start at the same point. Assume day VFR, suitable weather, constant fuel burn and no other delays. The times include landing. In flight a change in wind, traffic or fuel burn can quickly use up a small margin.</p>
<p><strong>Why 45 minutes?</strong> It’s your personal arrival goal here. To begin a day VFR airplane flight, §91.151 requires enough fuel, considering winds and forecast weather, to reach the first intended landing point and then fly at least 30 minutes at normal cruise. A legal departure doesn’t tell you how much delay you can accept now.</p>
<p>If you’re unable to accept undue delay at your destination, advise ATC of <strong>[[minimum fuel|Minimum fuel]]</strong>. On initial contact, say “minimum fuel” after your call sign. That advisory gives no priority. If low fuel means you need priority to land safely, declare an emergency and give fuel remaining in minutes. <span class="src">§91.151 · AIM 5-5-15</span></p>
<details class="worked"><summary>At run-up, one magneto drop exceeds the handbook limit. A passenger says, “We’ll be late.” What do you do?</summary>
<p>Name the two hazards in [[PAVE]] before you decide.</p>
<ol><li><strong>Perceive.</strong> The ignition problem belongs under Aircraft. The deadline adds External pressures.</li>
<li><strong>Process.</strong> Would you accept that engine check if you had all day? Being late gives you a reason to hurry. The engine check still fails.</li>
<li><strong>Perform.</strong> Cancel this flight, arrange another ride and have maintenance investigate. In [[TEAM]], canceling eliminates exposure to the problem on this flight. You still need the airplane airworthy before flying it.</li></ol><p class="src">PHAK 2 · AFH 2</p></details>
<h3>Try another decision</h3>
<p>Pick a situation from these 66 two-step exercises. Name the clue that changed your plan and the first action you’d take. Ask your instructor to change one fact at your home airport and try again.</p>
<details class="scenario-shelf"><summary>Before starting the engine</summary><ul><li><a href="/lesson/fl1/scn">Preflight & Ground Ops</a></li><li><a href="/lesson/gl1/scn">Introduction to the Airplane</a></li><li><a href="/lesson/gl2/scn">Flight Controls, Systems & Limitations</a></li><li><a href="/lesson/gl5/scn">Weight & Balance and Performance</a></li><li><a href="/lesson/rg3/scn">Equipment, Fuel and Fitness</a></li></ul></details>
<details class="scenario-shelf"><summary>Takeoff, maneuvers and landing</summary><ul><li><a href="/lesson/gl3/scn">General Aerodynamics</a></li><li><a href="/lesson/fl3/scn">Slow Flight & Stalls</a></li><li><a href="/lesson/fl10/scn">Stalls & Spins in Depth</a></li><li><a href="/lesson/fl8/scn">Takeoffs & Landings</a></li><li><a href="/lesson/fl4/scn">Go-Around & Rejected Landing</a></li></ul></details>
<details class="scenario-shelf"><summary>Traffic, radio and rules</summary><ul><li><a href="/lesson/gl4/scn">Airport Operations & Traffic Patterns</a></li><li><a href="/lesson/ap6/scn">Wind Indicators & Light Signals</a></li><li><a href="/lesson/rc1/scn">Radio Communication</a></li><li><a href="/lesson/gl10/scn">Airspace</a></li><li><a href="/lesson/gl11/scn">Regulations</a></li><li><a href="/lesson/rg1/scn">Student Pilot Rules</a></li></ul></details>
<details class="scenario-shelf"><summary>Weather and the route</summary><ul><li><a href="/lesson/gl7/scn">Weather Theory</a></li><li><a href="/lesson/gl8/scn">Aviation Weather Services</a></li><li><a href="/lesson/wx3/scn">Shear, Turbulence & Wake</a></li><li><a href="/lesson/gl14/scn">Navigation</a></li><li><a href="/lesson/gl15/scn">Night Operations</a></li></ul></details>
<details class="scenario-shelf"><summary>Instruments and emergencies</summary><ul><li><a href="/lesson/gl13/scn">Flight Instruments</a></li><li><a href="/lesson/fl11/scn">Basic Attitude Instrument Flying</a></li><li><a href="/lesson/gl9/scn">Emergency Procedures</a></li></ul></details>
<details class="scenario-shelf"><summary>The pilot and the decision</summary><ul><li><a href="/lesson/gl17/scn">Aeromedical Factors</a></li><li><a href="/lesson/gl16/scn">Aeronautical Decision Making</a></li><li><a href="/lesson/ad1/scn">Fitness and Risk</a></li></ul></details>`,
      viz: { type:"diversion" },
      kdr: { k: "At constant burn, the time above your landing fuel goal has to cover both waiting and diverting.", d: "You have 75 minutes of fuel at a steady burn. After a five-minute delay, Alder takes 16 minutes and Mill takes 26. Where can you land with at least 45 minutes left?", r: "“Minimum fuel” gives no priority. If low fuel requires priority to land safely, declare an emergency and report fuel remaining in minutes.", codes: ["PA.II.A.R4", "PA.II.B.S4"] } },
  ],
};

export const reasoning = {
  "p3": {
    question: "You’re getting ready for takeoff. The wind is from the north. Runway 9 has 3,600 ft available and Runway 36 has 2,000 ft. What would you gain and lose by switching to 36?",
    why: "Runway 36 points into the wind, so the crosswind drops. You also lose 1,600 ft of runway. Run the 3Ps again and check takeoff distance, obstacles and margins before you commit.",
    change: "Runway 36 points into the wind, but you need 2,200 ft for takeoff with your planned margin. It has 2,000 ft available. How does that affect your choice?",
    answer: "Runway 36 falls 200 ft short of your target. Check whether the longer runway works for the wind, airplane and pilot. If neither runway meets your limits, wait or change the plan.",
    find: "3P, PAVE CARE TEAM, mitigate, eliminate, risk management, runway change",
    source: "PHAK 2",
  },
  "dec": {
    question: "Low clouds block your route home. The nearest airport is closed and a more distant runway is open. Why choose a safe outcome before picking a route?",
    why: "So the outcome guides which route you pick. If your goal is to land in clear weather with fuel to spare, an open runway is only the first test. Check the route, weather, performance and fuel before you choose it.",
    change: "Your new route avoids the clouds, but you now expect to land with less fuel than you planned. Which step of DECIDE asks you to check whether the diversion is working?",
    answer: "Evaluate the result against the whole goal. Reassess the time and remaining fuel, verify a suitable closer field and act while you have options.",
    find: "DECIDE steps, worked example, real life example, diversion, verification, time pressure, plan continuation, safe outcome",
    source: "PHAK 2 Fig 2-14",
  },
  "sbt": {
    question: "At constant burn you have 75 minutes of fuel and want 45 left at landing. Alder takes 16 minutes and Mill takes 26. How would a ten-minute wait change your options?",
    why: "Only Alder still meets your goal. Subtract your 45-minute goal from 75 minutes of fuel, then subtract the ten-minute wait. You have 20 minutes for the diversion. Alder takes 16 and leaves 49 at landing. Mill takes 26 and leaves just 39.",
    change: "You have 75 minutes of fuel and leave now for Mill, 26 minutes away. At constant burn, how much extra time can the trip take and still leave 45 minutes at landing?",
    answer: "Four minutes. The 26-minute estimate leaves 49 at arrival. An increase to 30 uses up the extra margin. Recheck conditions early and avoid counting on the whole cushion.",
    find: "minimum fuel, diversion fuel, day VFR reserve, fuel remaining in minutes, airport closure",
    source: "§91.151 · AIM 5-5-15 · PHAK 2",
  },
};
