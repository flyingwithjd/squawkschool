export default {
  sections: [
    { id: "p3",
      label: "3P practice · PHAK 2",
      title: "3P practice: choosing a runway",
      body: `<p>Work this departure with the <a href="/lesson/gl16/three">3P model, CARE and TEAM</a>, and repeat the loop after any change. Decide each step before you open it.</p>
<p><strong>The situation.</strong> You’re holding short of Runway 9, which has 3,600 ft. Tower reports wind from 360° at 13 knots. Your personal crosswind limit is 8 knots. Runway 36 has 2,000 ft. Your 172S is at 2,550 lb, pressure altitude is 4,000 ft and the temperature is 20 °C. Your rental is due back this afternoon.</p>
<details class="worked"><summary>Perceive and process</summary>
<p><strong>Perceive.</strong> All 13 knots blow across Runway 9 from your left. The heavy airplane and the short crossing runway add performance concerns, and the rental deadline adds pressure.</p>
<p><strong>Process.</strong> The consequence of using Runway 9 is a takeoff 5 knots over your limit. The alternatives are Runway 36, a lighter load or waiting. The reality check is the handbook: 2,480 ft to clear a 50 ft obstacle. The headwind credit is 13 ÷ 9 × 10%, about 14%, which leaves about 2,120 ft, still longer than Runway 36. The external factor is the rental clock. <span class="src">PHAK 2 · C172S POH 5</span></p></details>
<details class="worked"><summary>Perform, then run the loop again</summary>
<p>Neither runway works as loaded. <strong>Eliminate</strong> the risk by canceling, or <strong>mitigate</strong> it by offloading weight and recomputing the distance for Runway 36. <strong>Accepting</strong> 13 knots of crosswind would break your own limit. <strong>Transferring</strong> could mean asking the chief instructor to make the call, or having a more experienced pilot fly as pilot in command. <span class="src">PHAK 2</span></p>
<p>If a lighter load makes Runway 36 work, perceive the new hazards. The taxi route may cross a runway, and you need an explicit clearance for each crossing. <span class="src">AIM 4-3-18</span></p></details>`,
      viz: {type: "mnemo", opts: {set: "p3"}},
      kdr: {k: "A fix for one hazard can create another. Run the 3P loop again after every change.", d: "Runway 36 is into the wind but 2,000 ft long. What would you compute before requesting it?", r: "A new taxi route can add a runway crossing. At a towered field, verify explicit clearance for each crossing.", codes: ["PA.I.H.K4", "PA.II.B.S4", "PA.I.H.R3"]} },
    { id: "dec",
      label: "DECIDE practice · PHAK 2",
      title: "DECIDE practice: a blocked route home",
      body: `<p>Apply the <a href="/lesson/gl16/decide">DECIDE model</a> to this flight. Settle the outcome you need before listing ways to get it, and commit to each step before opening it.</p>
<p><strong>The situation.</strong> Low cloud has closed off your route home. You have 80 minutes of fuel and want 50 left at landing. Pine, 12 minutes away, has just closed its runway for an accident. Quarry is 22 minutes away, open and clear. A pilot on the radio says Pine will “probably reopen soon.”</p>
<details class="worked"><summary>Detect, estimate, choose</summary>
<p><strong>Detect</strong> two changes: the way home is blocked and the nearest field is closed. <strong>Estimate</strong> your time. 80 − 50 leaves 30 minutes to reach a runway. <strong>Choose</strong> the outcome: on the ground at an open airport, in clear weather, with at least 50 minutes of fuel.</p></details>
<details class="worked"><summary>Identify, do, evaluate</summary>
<p><strong>Identify</strong> the options. Waiting for Pine depends on a guess. Going to Quarry now leaves 58 minutes, 8 above your goal. <strong>Do</strong> it: turn toward Quarry and tell ATC. <strong>Evaluate</strong> a few minutes later. If a headwind adds 6 minutes, you’d land with 52. That still works, with little room for another delay. <span class="src">PHAK 2 Fig 2-14</span></p></details>
<p><strong>Two traps in this scenario.</strong> Believing “probably soon” because you want it to be true is [[confirmation bias|Confirmation bias]]. Calling about Pine again and again while you skip fuel checks is [[fixation|Fixation]]. <span class="src">RMH 6 · PHAK 2</span></p>`,
      viz: {type: "mnemo", opts: {set: "decide"}},
      kdr: {k: "Name the outcome first. It rules out options that only look convenient, such as waiting on a closed runway.", d: "With 80 minutes of fuel and a 50-minute goal, how much delay can a 22-minute diversion absorb?", r: "A guess that the runway will reopen soon can sound like a promise. Verify its status before counting on it.", codes: ["PA.I.H.K4", "PA.I.H.R4"]} },
    { id: "sbt",
      label: "Fuel decisions · PHAK 2 · RMH 4",
      title: "Diversion practice: fuel against delay",
      body: `<p>Time available for delay and diversion equals fuel on board minus the fuel you want at landing. Here that’s 75 − 45 = <strong>30 minutes</strong>. Every minute spent waiting comes out of the same 30. The map assumes day VFR, good weather and a constant burn, and the times include landing.</p>
<p>The 45 minutes is a personal goal. The legal minimum for starting a day VFR airplane flight is enough fuel to reach the first intended landing point and then fly 30 minutes at normal cruise. Meeting that at takeoff doesn’t measure how much delay you can afford now. <span class="src">14 CFR 91.151</span></p>
<p>When you’re unable to accept undue delay at your destination, tell ATC you have <strong>[[minimum fuel|Minimum fuel]]</strong>, right after your call sign. It is an advisory and gives no priority. If you need priority to land safely, declare an emergency and report fuel remaining in minutes. <span class="src">AIM 5-5-15</span></p>
<details class="worked"><summary>Another case: a rough magneto and a passenger in a hurry</summary>
<p>During run-up in a 172S, one magneto drops 200 RPM and stays there. The limit is 150. Your passenger says you’ll be late. The ignition fault is an aircraft hazard and the deadline is external pressure. Taxi back and have maintenance find the cause. Canceling eliminates the exposure on this flight. <span class="src">C172S POH 4 · PHAK 2</span></p></details>
<h3>Try another decision</h3>
<p>These two-step scenarios from across the course are good practice. For each, name the clue that changed your plan and your first action.</p>
<details class="scenario-shelf"><summary>Before starting the engine</summary><ul><li><a href="/lesson/fl1/scn">Preflight & Ground Ops</a></li><li><a href="/lesson/gl1/scn">Introduction to the Airplane</a></li><li><a href="/lesson/gl2/scn">Flight Controls, Systems & Limitations</a></li><li><a href="/lesson/gl5/scn">Weight & Balance and Performance</a></li><li><a href="/lesson/rg3/scn">Equipment, Fuel and Fitness</a></li></ul></details>
<details class="scenario-shelf"><summary>Takeoff, maneuvers and landing</summary><ul><li><a href="/lesson/gl3/scn">General Aerodynamics</a></li><li><a href="/lesson/fl3/scn">Slow Flight & Stalls</a></li><li><a href="/lesson/fl10/scn">Stalls & Spins in Depth</a></li><li><a href="/lesson/fl8/scn">Takeoffs & Landings</a></li><li><a href="/lesson/fl4/scn">Go-Around & Rejected Landing</a></li></ul></details>
<details class="scenario-shelf"><summary>Traffic, radio and rules</summary><ul><li><a href="/lesson/gl4/scn">Airport Operations & Traffic Patterns</a></li><li><a href="/lesson/ap6/scn">Wind Indicators & Light Signals</a></li><li><a href="/lesson/rc1/scn">Radio Communication</a></li><li><a href="/lesson/gl10/scn">Airspace</a></li><li><a href="/lesson/gl11/scn">Regulations</a></li><li><a href="/lesson/rg1/scn">Student Pilot Rules</a></li></ul></details>
<details class="scenario-shelf"><summary>Weather and the route</summary><ul><li><a href="/lesson/gl7/scn">Weather Theory</a></li><li><a href="/lesson/gl8/scn">Aviation Weather Services</a></li><li><a href="/lesson/wx3/scn">Shear, Turbulence & Wake</a></li><li><a href="/lesson/gl14/scn">Navigation</a></li><li><a href="/lesson/gl15/scn">Night Operations</a></li></ul></details>
<details class="scenario-shelf"><summary>Instruments and emergencies</summary><ul><li><a href="/lesson/gl13/scn">Flight Instruments</a></li><li><a href="/lesson/fl11/scn">Basic Attitude Instrument Flying</a></li><li><a href="/lesson/gl9/scn">Emergency Procedures</a></li></ul></details>
<details class="scenario-shelf"><summary>The pilot and the decision</summary><ul><li><a href="/lesson/gl17/scn">Aeromedical Factors</a></li><li><a href="/lesson/gl16/scn">Aeronautical Decision Making</a></li><li><a href="/lesson/ad1/scn">Fitness and Risk</a></li></ul></details>`,
      viz: {type: "diversion"},
      kdr: {k: "At constant burn, the time above your landing fuel goal has to cover both waiting and diverting.", d: "You have 75 minutes of fuel at a steady burn. After a five-minute delay, Alder takes 16 minutes and Mill takes 26. Where can you land with at least 45 minutes left?", r: "“Minimum fuel” gives no priority. If low fuel requires priority to land safely, declare an emergency and report fuel remaining in minutes.", codes: ["PA.II.A.R4", "PA.II.B.S4"]} },
  ],
};

export const reasoning = {
  "p3": {
    "question": "Wind is from the north at 13 knots, over your 8-knot crosswind limit. Runway 9 has 3,600 ft and Runway 36 has 2,000 ft. What do you gain and lose by switching to 36?",
    "why": "You gain a runway with no crosswind and lose 1,600 ft of pavement. The switch trades a wind problem for a performance problem, so the next pass through the 3P loop compares your takeoff distance with those 2,000 ft.",
    "change": "Your loaded 172S needs about 2,120 ft to clear a 50 ft obstacle, even with headwind credit. What are your options on this departure?",
    "answer": "Neither runway works as loaded. Runway 36 is about 120 ft short before any margin, and Runway 9 is 5 knots over your crosswind limit. Reduce the weight and recompute, wait for lighter wind, or cancel.",
    "find": "3P, PAVE CARE TEAM, mitigate, eliminate, risk management, runway change",
    "source": "PHAK 2",
  },
  "dec": {
    "question": "Low cloud blocks your route home. The nearer airport is closed and a farther one is open. What outcome should you settle on before choosing where to go?",
    "why": "Land at an open airport in clear weather with your fuel margin intact. Stating that first rules out waiting on the closed field and gives you a test for every other option.",
    "change": "On the way to the open airport, a headwind cuts into your expected landing fuel. Which DECIDE step catches that, and what follows?",
    "answer": "Evaluate. Compare the new estimate with the outcome you chose. If the margin is gone, start the loop again while other options remain.",
    "find": "DECIDE steps, worked example, real life example, diversion, verification, time pressure, plan continuation, safe outcome",
    "source": "PHAK 2 Fig 2-14",
  },
  "sbt": {
    "question": "At constant burn you have 75 minutes of fuel and want 45 left at landing. Alder takes 16 minutes and Mill takes 26. How would a ten-minute wait change your options?",
    "why": "Only Alder still meets your goal. Subtract your 45-minute goal from 75 minutes of fuel, then subtract the ten-minute wait. You have 20 minutes for the diversion. Alder takes 16 and leaves 49 at landing. Mill takes 26 and leaves just 39.",
    "change": "You have 75 minutes of fuel and leave now for Mill, 26 minutes away. At constant burn, how much extra time can the trip take and still leave 45 minutes at landing?",
    "answer": "Four minutes. The 26-minute estimate leaves 49 at arrival. An increase to 30 uses up the extra margin. Recheck conditions early and avoid counting on the whole cushion.",
    "find": "minimum fuel, diversion fuel, day VFR reserve, fuel remaining in minutes, airport closure",
    "source": "§91.151 · AIM 5-5-15 · PHAK 2",
  },
};
