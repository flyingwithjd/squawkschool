export default {
  sections: [
    { id: "pre", label: "Preflight · AFH 2", title: "Preflight inspection: why you check",
      body: `<p>The checklist tells you what to look at. The ACS asks you to know <strong>why</strong>, how a defect would show up, and which rule applies. <span class="src">ACS PA.II.A.K3</span></p>
<p>Start inside: documents, master on for fuel quantity and lights, then off. Then walk around in the order your checklist gives. Drain every fuel sump and check for water, sediment and grade. Check oil (5 quarts minimum in the 172S). Look at control surfaces, hinges and hardware, the pitot tube and static port, tires and brakes, and the propeller. <span class="src">POH 4</span></p>`,
      viz: { type: "plane3d", opts: { mode: "explore" } },
      body2: `<p>Compare the fuel gauges with a visual check of the tanks. <span class="src">AFH 2</span> <span class="dim">Confirm with your CFI and your aircraft's POH.</span></p>
<p><strong>Check yourself first.</strong> Use IMSAFE for illness, medication, stress, alcohol, fatigue and emotion. Could one of those cost you attention today? Tell your instructor and postpone if you’re unfit. The airplane can pass inspection while the pilot needs a day off. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "What each preflight item checks and why.", d: "Complete the inspection with a checklist.", r: "Rushing or skipping items when you are late.", codes: ["PA.II.A.K3", "PA.II.A.S1"] } },
    { id: "crm", label: "Flight deck · AFH 1", title: "Who has the controls and passenger briefing",
      body: `<p>Before every flight, agree how controls change hands: "You have the flight controls." "I have the flight controls." "You have the flight controls." Then look to make sure. <span class="src">AFH 1</span></p>
<p>Brief your passengers on seat belts and shoulder harnesses (required by 14 CFR 91.107), doors, and what to do in an emergency. Secure loose items. <span class="src">ACS PA.II.B</span></p>`,
      body2: `<p><strong>Give passengers one job.</strong> Ask them to speak up about traffic or anything unsafe, but save sightseeing questions for cruise. Agree on a quiet cockpit during taxi, takeoff and landing. Stow bags and secure cargo so a sudden stop won’t put anything under the pedals. Recheck the load if someone changes seats. <span class="src">AFH 2 · ACS PA.II.B</span></p>`,
      viz: { type: "worked", opts: { example: "fl1/crm" } },
      kdr: { k: "Positive exchange of controls; passenger briefing.", d: "Brief and secure the cabin.", r: "Confusion over who is flying.", codes: ["PA.II.B.K1", "PA.II.B.S1", "PA.II.B.K4", "PA.II.B.R3"] } },
    { id: "taxi", label: "Taxi · AFH 2", title: "Taxiing: speed, brakes and wind",
      body: `<p>Use a speed that lets you stop well before an obstacle or hold line. Test the brakes as soon as you start moving. Keep your eyes outside. <span class="src">AFH 2</span></p>
<p>In a quartering <strong>headwind</strong>, turn the yoke toward the wind (upwind aileron up) so the wind cannot lift that wing. In a quartering <strong>tailwind</strong>, push the yoke forward and turn it away from the wind (upwind aileron down) so the wind cannot get under the tail and wing. Pilots remember it as "climb into, dive away from." <span class="src">AFH 2</span></p>`,
      viz: { type: "worked", opts: { example: "fl1/taxi" } },
      body2: `<p><strong>The route changes.</strong> At a towered airport, stop in a safe place clear of runways. Read back the new runway assignment, crossing and hold-short instructions with the runway numbers and your callsign. Trace the new route on the diagram. Ask for progressive taxi instructions if unsure. A taxi assignment alone never authorizes a runway crossing. <span class="src">AIM 4-3-18</span></p>
<p>Use the aircraft lighting checklist. Consider the taxi light when moving or about to move, and switch it off when yielding. Avoid dazzling others with strobes. Follow the position and anticollision light rules. <span class="src">AIM 4-3 · 14 CFR 91.209</span></p>`,
      kdr: { k: "Taxi control positions for wind.", d: "Brake check; control taxi speed; hold the centerline.", r: "Runway incursions; heads-down taxi.", codes: ["PA.II.D.S3", "PA.II.D.S5", "PA.II.D.R4", "PA.II.D.K2", "PA.II.D.K5", "PA.II.D.R3"] } },
    { id: "run", label: "Before takeoff · POH 4", title: "The run-up and departure briefing",
      body: `<p>At 1,800 RPM, check each magneto alone. A small drop is normal because one set of plugs is doing the work. Compare each drop from BOTH, then compare the two drops. If either test fails, stop and resolve the problem before flight. No drop at all can mean a magneto is not grounding, which is dangerous if someone moves the propeller. <span class="src">POH 4</span></p>
<p><strong>Same model, different limits.</strong> One 172S Nav III handbook (172SPHAUS) allows a drop of up to 150 RPM on either side. The 172SPHBUS-04 example allows 175 RPM. Both use a 50 RPM maximum difference. A 160 RPM drop could pass one limit and fail the other. Use the POH that applies to your airplane. <span class="src">C172S POH 4</span></p>
<p>Also check the engine and electrical indications, flight controls free and correct, trim set for takeoff, and brief the departure, including what you will do if the engine fails. Review takeoff performance. <span class="src">ACS PA.II.F</span> <span class="dim">Confirm with your CFI and your aircraft's POH.</span></p>`,
      body2: `<p><strong>Tower switches runways.</strong> Take time for a new briefing. Check wind components, usable length, surface, obstacles and climb performance for the new direction. Agree when to reject and where to land if power fails just after liftoff. If the new plan lacks margin, say “unable” or ask for time. <span class="src">AFH 6, 18 · ACS PA.II.F</span></p>`,
      viz: { type: "worked", opts: { example: "fl1/run" } },
      kdr: { k: "Reasons for each runup item; detecting malfunctions.", d: "Complete the before-takeoff checklist.", r: "Accepting a marginal runup result.", codes: ["PA.II.F.K1a", "PA.II.F.K1b", "PA.II.F.S1", "PA.II.F.R2", "PA.II.F.R4"] } },
    { id: "scn", label: "Flight decisions", title: "Before you reach the runway",
      body: `<p>Decide what the run-up is telling you or set the controls for the wind as you taxi.</p>`,
      viz: { type: "scenario", opts: { set: "fl1" } },
      kdr: { k: "Ground-operation decisions: a failed run-up and taxiing in wind.", d: "Apply run-up limits and wind-correct taxi control positions.", r: "Departing with a known defect; upsets while taxiing.", codes: ["PA.II.B.R2", "PA.II.A.R2", "PA.II.D.R1", "PA.II.A.R3"] } },
  ],
  prep: {
    expect: ["Your instructor will walk the preflight with you, then let you lead it.", "You will start the engine, taxi and do the runup with coaching.", "You may fly the airplane for part of the flight to feel the controls."],
    chairfly: ["Sit with the checklist and touch each control in order, saying each item out loud.", "Picture the taxi route from the ramp to the runway on the airport diagram.", "Say the exchange of controls out loud three times."],
    mistakes: ["Taxiing too fast and riding the brakes.", "Looking at the checklist while the airplane is moving.", "Forgetting to check the fuel sumps or the oil cap."],
    debrief: ["Which preflight items could you explain, and which ones could you only point at?", "How did the airplane respond to wind while taxiing?", "What would you do with a 200 RPM magneto drop?"],
    note: "Follow your school's checklist and your instructor's procedures. This briefing is a study aid.",
  },
};
