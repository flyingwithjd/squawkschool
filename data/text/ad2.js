export default {
  sections: [
    { id: "p3", label: "3P · PHAK Ch 2", title: "The 3P model",
      body: `<p>You’re ready for Runway 9 when the wind swings around to 180° at 12 knots. Use three questions to turn that new information into a decision. <span class="src">PHAK 2 Fig 2-10</span></p>
<ol><li><strong>Perceive.</strong> What changed? Use [[PAVE]] to spot the wind now blowing straight across the runway from your right. Assume the runway points exactly 090° and both directions use the same reference.</li>
<li><strong>Process.</strong> Why does it matter? With [[CARE]], weigh the <strong>consequences</strong> of losing directional control, compare <strong>alternatives</strong>, check <strong>reality</strong> against your 10-knot limit and look for <strong>external factors</strong> such as a passenger’s deadline.</li>
<li><strong>Perform.</strong> Act on the risk. Request Runway 18 if suitable, check the revised taxi route and performance, and verify the new clearance. What does the wind look like now?</li></ol>
<p><strong>In [[TEAM]], choose a response for each risk.</strong> <strong>Transfer</strong> an authorization decision to the person who can make it, such as your instructor for a solo endorsement. <strong>Eliminate</strong> exposure by canceling the trip. <strong>Accept</strong> a remaining risk you’ve assessed as manageable and within limits. <strong>Mitigate</strong> risk by reducing it, for example with a runway into the wind. As PIC, you still own the safe operation of the flight.</p>
<p>Each action changes the facts. Run [[3P]] again, especially if the new runway is shorter or requires crossing another runway. <span class="src">PHAK 2 · §91.3</span></p>`,
      viz: { type: "mnemo", opts: { set: "p3" } },
      kdr: { k: "ADM and single-pilot resource management.", d: "Manage risk with ADM.", r: "Distractions and loss of situational awareness.", codes: ["PA.I.H.K4", "PA.II.B.S4", "PA.I.H.R3"] } },
    { id: "dec", label: "DECIDE · PHAK Ch 2", title: "The DECIDE model",
      body: `<p>Your destination’s only runway is closed. Someone on the radio thinks the disabled airplane will be clear soon. <strong>How long can you afford to count on “soon”?</strong></p>
<ol><li><strong>Detect.</strong> The runway you planned to use is unavailable.</li>
<li><strong>Estimate.</strong> You have 75 minutes of fuel. Your personal goal is 45 minutes left at landing. That gives you 30 minutes for any delay <em>and</em> the flight to another airport.</li>
<li><strong>Choose an outcome.</strong> Land at a suitable open field with your fuel margin intact.</li>
<li><strong>Identify solutions.</strong> Alder is 16 minutes away and Mill is 26. Verify runway status, weather, terrain and usable fuel before committing.</li>
<li><strong>Do.</strong> Turn toward the suitable field you chose. Update the route and time estimate. Coordinate with ATC as appropriate.</li>
<li><strong>Evaluate.</strong> Is the field still open? Did groundspeed and fuel burn match your assumptions? If you lose the margin, decide again while there’s time to change the outcome.</li></ol>
<p>Try [[DECIDE]] on the weather example, then test the closure on the next page. Watch for [[confirmation bias|Confirmation bias]]. Hearing “soon” can be very appealing when you want to get home. Check for evidence the runway is actually available. <span class="src">PHAK 2 Fig 2-14 · RMH 6</span></p>`,
      viz: { type: "mnemo", opts: { set: "decide" } },
      kdr: { k: "ADM models.", d: "Use a structured decision process.", r: "Confirmation and expectation bias.", codes: ["PA.I.H.K4", "PA.I.H.R4"] } },
    { id: "sbt", label: "Scenarios · PHAK 2 · RMH 4", title: "Decision-making scenario practice",
      body: `<p>Home’s only runway is closed. You have 75 minutes of fuel. Alder takes 16 minutes and Mill takes 26. <strong>Before you choose, predict which field would still leave your 45-minute cushion if you waited ten minutes.</strong> Then try closing Alder.</p>
<p>Recheck the plan when the facts change. A runway closure can wipe out your best option. An early diversion keeps more alternatives within reach. The map is fictional, both routes start at the same point, and the estimates include the time to land at a constant fuel burn. Assume day VFR with suitable weather and no other delays.</p>
<p><strong>Why 45 minutes?</strong> It’s your personal arrival goal here. To begin a day VFR airplane flight, §91.151 requires enough fuel, considering winds and forecast weather, to reach the first intended landing point and then fly at least 30 minutes at normal cruise. A legal departure doesn’t tell you how much delay you can accept now.</p>
<p>If you can’t accept undue delay on reaching your destination, advise ATC of <strong>[[minimum fuel|Minimum fuel]]</strong>. That advisory gives no priority. If low fuel means you need priority to land safely, declare an emergency and give fuel remaining in minutes. <span class="src">§91.151 · AIM 5-5-15</span></p>
<h3>Try another decision</h3>
<p>Pick a situation from these 66 two-step exercises. Name the clue that changed your plan and the first action you’d take. Ask your instructor to change one fact at your home airport and try again.</p>
<details class="scenario-shelf"><summary>Before starting the engine</summary><ul><li><a href="#/lesson/fl1/scn">Preflight & Ground Ops</a></li><li><a href="#/lesson/gl1/scn">Introduction to the Airplane</a></li><li><a href="#/lesson/gl2/scn">Flight Controls, Systems & Limitations</a></li><li><a href="#/lesson/gl5/scn">Weight & Balance and Performance</a></li><li><a href="#/lesson/rg3/scn">Equipment, Fuel and Fitness</a></li></ul></details>
<details class="scenario-shelf"><summary>Takeoff, maneuvers and landing</summary><ul><li><a href="#/lesson/gl3/scn">General Aerodynamics</a></li><li><a href="#/lesson/fl3/scn">Slow Flight & Stalls</a></li><li><a href="#/lesson/fl10/scn">Stalls & Spins in Depth</a></li><li><a href="#/lesson/fl8/scn">Takeoffs & Landings</a></li><li><a href="#/lesson/fl4/scn">Go-Around & Rejected Landing</a></li></ul></details>
<details class="scenario-shelf"><summary>Traffic, radio and rules</summary><ul><li><a href="#/lesson/gl4/scn">Airport Operations & Traffic Patterns</a></li><li><a href="#/lesson/ap6/scn">Wind Indicators & Light Signals</a></li><li><a href="#/lesson/rc1/scn">Radio Communication</a></li><li><a href="#/lesson/gl10/scn">Airspace</a></li><li><a href="#/lesson/gl11/scn">Regulations</a></li><li><a href="#/lesson/rg1/scn">Student Pilot Rules</a></li></ul></details>
<details class="scenario-shelf"><summary>Weather and the route</summary><ul><li><a href="#/lesson/gl7/scn">Weather Theory</a></li><li><a href="#/lesson/gl8/scn">Aviation Weather Services</a></li><li><a href="#/lesson/wx3/scn">Shear, Turbulence & Wake</a></li><li><a href="#/lesson/gl14/scn">Navigation</a></li><li><a href="#/lesson/gl15/scn">Night Operations</a></li></ul></details>
<details class="scenario-shelf"><summary>Instruments and emergencies</summary><ul><li><a href="#/lesson/gl13/scn">Flight Instruments</a></li><li><a href="#/lesson/fl11/scn">Basic Attitude Instrument Flying</a></li><li><a href="#/lesson/gl9/scn">Emergency Procedures</a></li></ul></details>
<details class="scenario-shelf"><summary>The pilot and the decision</summary><ul><li><a href="#/lesson/gl17/scn">Aeromedical Factors</a></li><li><a href="#/lesson/gl16/scn">Aeronautical Decision Making</a></li><li><a href="#/lesson/ad1/scn">Fitness and Risk</a></li></ul></details>`,
      viz: { type:"diversion" },
      kdr: { k: "Scenario-based decisions.", d: "Explain each decision.", r: "External pressures.", codes: ["PA.II.A.R4", "PA.II.B.S4"] } },
  ],
};

export const reasoning = {
  "p3": {
    question: "How can a runway change solve a crosswind problem and create a new hazard?",
    why: "Runway 36 points into the north wind. Switching from 9 to 36 costs you 1,600 feet of pavement. Run the 3Ps again. Check takeoff distance, obstacles and margins before you commit.",
    change: "The into-wind runway has just reopened after work but is shorter than your takeoff distance with a safety margin. What now?",
    answer: "Stop and review performance with the current conditions and usable length. Keep the margin. Wait for a suitable runway or change the plan.",
    find: "3P, PAVE CARE TEAM, mitigate, eliminate, risk management, runway change",
    source: "PHAK 2",
  },
  "dec": {
    question: "Why choose an outcome before identifying a route?",
    why: "The closest field is closed. If your goal is to land in clear weather with fuel to spare, an open runway is only the first test. Check the route, weather, performance and fuel before you choose it.",
    change: "Your new route avoids the weather, but the next fuel check predicts less than your planned landing reserve. Which step catches that?",
    answer: "Evaluate the result against the whole goal. Reassess the time and remaining fuel, verify a suitable closer field and act while you have options.",
    find: "DECIDE steps, diversion, verification, time pressure, plan continuation, safe outcome",
    source: "PHAK 2 Fig 2-14",
  },
  "sbt": {
    question: "How could ten minutes of waiting change which airport you can choose?",
    why: "With 75 minutes of fuel and a goal of 45 at landing, only 30 remain for travel and delay. Waiting ten leaves 20. Alder needs 16 and Mill needs 26.",
    change: "If you leave immediately for Mill, how much can the trip estimate increase before you start using your personal cushion?",
    answer: "Four minutes. The 26-minute estimate leaves 49 at arrival. An increase to 30 uses up the extra margin. Recheck conditions early and avoid counting on the whole cushion.",
    find: "minimum fuel, diversion fuel, day VFR reserve, fuel remaining in minutes, airport closure",
    source: "§91.151 · AIM 5-5-15 · PHAK 2",
  },
};
