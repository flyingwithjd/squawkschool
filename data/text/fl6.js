export default {
  sections: [
    { id: "point", label: "Turns around a point · AFH 7", title: "Turns around a point",
      body: `<p>Pick a point and fly a circle of constant radius around it at 600 to 1,000 ft AGL. Wind pushes you around the circle, so you change bank to hold the track: <strong>steepest headed downwind</strong>, where groundspeed is highest, and shallowest headed upwind. <span class="src">AFH 7</span></p>
<p>The real skill is division of attention: hold the track and altitude while you keep scanning for traffic, a place to land and the engine gauges. <span class="src">AFH 7</span></p>
<p>Change the wind and watch the bank on the track.</p>`,
      viz: { type: "groundref", opts: { mode: "point" } },
      body2: `<p><strong>Ground track is only one job.</strong> The exercise teaches wind correction and divided attention. Clear the area with your instructor, avoid people and obstacles and keep a way out. A drifting track is a cue to adjust or restart. Don’t salvage the circle with a skid, a steep pull or a descent toward terrain. <span class="src">AFH 7 · ACS PA.V.B</span></p>`,
      kdr: { k: "Wind effect on ground track; bank, groundspeed and radius.", d: "Hold altitude ±100 ft, airspeed ±10 kt.", r: "Division of attention; low-altitude maneuvering.", codes: ["PA.V.B.K2", "PA.V.B.K3", "PA.V.B.S7", "PA.V.B.R1", "PA.V.B.K1", "PA.V.B.R2", "PA.V.B.R3", "PA.V.B.R4"] } },
    { id: "rect", label: "Rectangular course · AFH 7", title: "Rectangular course",
      body: `<p>The rectangular course is a traffic pattern around a field. Enter at 45° to the downwind leg, at 600 to 1,000 ft AGL. Crab on each leg so the track stays parallel to the field's edges, and change bank in the corners for the groundspeed you have. <span class="src">ACS PA.V.B.S3a; AFH 7</span></p>`,
      viz: { type: "groundref", opts: { mode: "rect" } },
      body2: `<p>The same corrections fly the traffic pattern. <span class="src">ACS PA.V.B.K4</span></p>`,
      kdr: { k: "Relationship to the traffic pattern.", d: "Wind drift correction on each leg.", r: "Uncoordinated turns near the ground.", codes: ["PA.V.B.K4", "PA.V.B.S4", "PA.V.B.R5"] } },
    { id: "emer", label: "Simulated engine failure · POH 3", title: "Simulated engine failure: best glide",
      body: `<p>If the engine quits, the first job is the airspeed. The 172S maximum glide chart uses 68 KIAS at 2,550 lb with flaps up and the propeller windmilling. Best glide gives the greatest still-air distance. Minimum sink, a slower speed, gives the most time aloft. <span class="src">POH 3; AFH 3</span></p>
<p><strong>Compare the gold paths.</strong> Pick a height and change only the wind. The example uses a fixed descent rate and horizontal speed to isolate the effect of wind. It doesn’t predict a 172S’s actual performance.</p>
<p>Choose a reachable field early and keep checking it. A headwind reduces groundspeed, so you cover less ground before you run out of height. Allow for turns, obstacles and the approach. Favor a landing into the wind when practical. Run the restart checklist if there is time, then the emergency landing checklist. <span class="src">AFH 3; POH 3</span> Many instructors teach the mnemonic ABCDE: airspeed, best field, checklist, declare, execute. It is a memory aid, not an FAA procedure. <span class="dim">Confirm with your CFI and your aircraft's POH.</span></p>`,
      viz: { type: "gliderange", after: "p:nth-of-type(2)" },
      body2: `<p><strong>Try it without the drawing.</strong> Divide height above the field by the descent rate to find minutes remaining. Multiply those minutes by groundspeed in knots and divide by 60 for nautical miles. A six-mile glide on paper may leave too little room to land.</p>
<p><strong>What about a heavier load?</strong> With the same configuration in still air, the best glide angle is about the same if you use the correct speed for each weight. The heavier airplane flies that angle faster. Check the approved speeds for your airplane. On the practical test, aim for the recommended best glide speed. The ±10 kt tolerance is an evaluation standard. <span class="src">AFH 3 · ACS PA.IX.B.S1</span></p>`,
      kdr: { k: "Best glide vs minimum sink; wind effect on glide.", d: "Best glide ±10 kt; select a field.", r: "Glide distance; configuring the airplane.", codes: ["PA.IX.B.K2a", "PA.IX.B.K2b", "PA.IX.B.K2c", "PA.IX.B.S1", "PA.IX.B.R1"] } },
  ],
  prep: {
    expect: ["Rectangular course, S-turns and turns around a point at 600–1,000 ft AGL.", "A simulated engine failure: your instructor pulls the power and you fly best glide to a field.", "Pattern work may be included."],
    chairfly: ["Point at the wind and say where your steepest bank will be.", "Practice the engine-out flow with your hands: pitch, field, fuel, mixture, mags.", "Say \"68 knots\" out loud until it is automatic."],
    mistakes: ["Watching the point and losing altitude.", "Choosing a field too late or too far.", "Forgetting to look for traffic between maneuvers."],
    debrief: ["Where did your bank peak? Was it headed downwind?", "How long did it take to pitch for best glide after the power came out?", "Would you have made the field?"],
  },
};
