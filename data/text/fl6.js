export default {
  sections: [
    { id: "point", label: "Turns around a point · AFH 7", title: "Turns around a point",
      body: `<p>Imagine a steady 15 kt wind from the west. At 90 kt true airspeed your groundspeed is 105 kt when heading due east and just 75 kt going west. To bend the faster ground track around the same barn, you need more turning force. <strong>Change the wind</strong> and watch where the dots spread out.</p>
<p>For the private pilot exercise, plan a safe point, clear the area and enter at the chosen radius, normally downwind, 600–1,000 ft [[AGL]]. That puts the highest groundspeed and steepest bank first. Reduce bank as groundspeed falls, then increase it as you come back downwind. Keep the turn coordinated. <span class="src">AFH 7 · ACS PA.V.B.S3</span></p>`,
      viz: { type: "groundref", opts: { mode: "point" } },
      body2: `<p><strong>Ground track is only one job.</strong> Scan for traffic, wires, towers and a place to land. Keep checking altitude, airspeed and engine indications. Respect minimum safe altitudes and distances. If the point demands too much bank, leave and restart wider. The FAA cautions against exceeding 45° or maneuvering speed here. <span class="src">AFH 7 · 14 CFR 91.119</span></p>
<p>The private pilot standard is ±100 ft and ±10 kt. Aim for the chosen altitude and airspeed. A tolerance never makes it safe to descend toward an obstacle. <span class="src">ACS PA.V.B.S7</span></p>`,
      kdr: { k: "Wind effect on ground track; bank, groundspeed and radius.", d: "Hold altitude ±100 ft, airspeed ±10 kt.", r: "Division of attention; low-altitude maneuvering.", codes: ["PA.V.B.K2", "PA.V.B.K3", "PA.V.B.S7", "PA.V.B.R1", "PA.V.B.K1", "PA.V.B.R2", "PA.V.B.R3", "PA.V.B.R4"] } },
    { id: "rect", label: "Rectangular course · AFH 7", title: "Rectangular course and S-turns",
      body: `<p><strong>Use the field edges.</strong> Plan a rectangular course at 600–1,000 ft AGL with a 45° entry to the downwind leg and enough room to keep the reference in sight. Check that your track stays parallel to each side. A steady wind won’t call for the same correction on every leg.</p>
<p>On the straights, angle into any crosswind enough to stop drift. Anticipate the corners. Plan a coordinated turn with more bank where groundspeed is high and less where it’s low. A tailwind on base in the traffic pattern also leaves less time to turn. <span class="src">AFH 7, 8 · ACS PA.V.B.S3a</span></p>`,
      viz: { type: "groundref", opts: { mode: "rect" } },
      body2: `<p><strong>Try S-turns.</strong> Pick a long straight reference perpendicular to the wind, clear of hazards. In the exercise, set 270° and start eastbound at 600–1,000 ft AGL. Cross the road at right angles with wings level. Fly equal half-circles on opposite sides. Reverse bank as you cross the road again.</p>
<p>In the first arc you turn from downwind toward upwind. After rolling in, reduce bank as groundspeed falls. Roll level at the line. Now reverse direction of turn and increase bank as you gain groundspeed, allowing time to roll level for the next crossing. Keep scanning and maintain altitude. <span class="src">AFH 7 · ACS PA.V.B.S3b</span></p>`,
      kdr: { k: "Relationship to the traffic pattern.", d: "Wind drift correction on each leg.", r: "Uncoordinated turns near the ground.", codes: ["PA.V.B.K4", "PA.V.B.S4", "PA.V.B.R5"] } },
    { id: "emer", label: "Simulated engine failure · POH 3", title: "Best glide after a simulated engine failure",
      body: `<p>After a loss of power, keep control and set the recommended glide speed for your airplane and situation. The 172S maximum glide chart uses 68 KIAS at 2,550 lb with flaps up and the propeller windmilling. Best glide gives the greatest still-air distance. Minimum sink, a slower speed, gives the most time aloft. <span class="src">C172S POH 3 · AFH 3</span></p>
<p><strong>Compare the gold paths.</strong> Pick a height and change only the wind. The example uses a fixed descent rate and horizontal speed to isolate the effect of wind. It doesn’t predict a 172S’s actual performance.</p>
<p>Choose a reachable field early and keep checking it. A headwind reduces groundspeed, so you cover less ground before you run out of height. Allow for turns, obstacles and the approach. Favor a landing into the wind when practical. Use the applicable emergency checklist. Attempt a restart only if appropriate and time permits. Protect time for the forced landing. <span class="src">AFH 18 · C172S POH 3</span></p>
<p>Some instructors use <strong>ABCDE</strong> to recall airspeed, best field, checklist, declare and execute. Your airplane’s procedures govern. Follow the specific response to signs of fire. In a simulation brief who controls power, the recovery point and the minimum altitude with your instructor.</p>`,
      viz: { type: "gliderange", after: "p:nth-of-type(2)" },
      body2: `<p><strong>Try it without the drawing.</strong> Divide height above the field by the descent rate to find minutes remaining. Multiply those minutes by groundspeed in knots and divide by 60 for nautical miles. A six-mile glide on paper may leave too little room to land.</p>
<p><strong>What about a heavier load?</strong> With the same configuration in still air, the best glide angle is about the same if you use the correct speed for each weight. The heavier airplane flies that angle faster. Check the approved speeds for your airplane. On the practical test, aim for the recommended best glide speed. The ±10 kt tolerance is an evaluation standard. <span class="src">AFH 3 · ACS PA.IX.B.S1</span></p>`,
      kdr: { k: "Best glide vs minimum sink; wind effect on glide.", d: "Best glide ±10 kt; select a field.", r: "Glide distance; configuring the airplane.", codes: ["PA.IX.B.K2a", "PA.IX.B.K2b", "PA.IX.B.K2c", "PA.IX.B.S1", "PA.IX.B.R1"] } },
  ],
  prep: {
    expect: ["Brief the practice area, traffic scan and recovery altitude with your instructor.", "Rectangular course, S-turns and turns around a point at 600–1,000 ft AGL.", "A simulated power loss with a field selection and a planned recovery."],
    chairfly: ["Face downwind and predict where to start easing the bank.", "Trace two half-circles. Pass through wings level over the line.", "Look up the glide speed for your airplane and configuration. Point out a field and rehearse the applicable checklist with your instructor."],
    mistakes: ["Watching the point and losing altitude.", "Choosing a field too late or too far.", "Forgetting to look for traffic between maneuvers."],
    debrief: ["Where did your bank peak? Was it headed downwind?", "How long did it take to pitch for best glide after the power came out?", "Would you have made the field?"],
  },
};

export const reasoning = {
  "point": {
    question: "Why does the circle tighten if you leave downwind bank in as you turn upwind?",
    why: "Your speed through the air stays about the same but you cover less ground each second. The turning force that bent the fast downwind path now bends the slower ground path too sharply.",
    change: "Your first turn would already require excessive bank. What can you change before trying again?",
    answer: "Exit safely and choose a larger radius. At the same speed a wider path takes less bank. Clear the area again, confirm a safe altitude and keep the scan going.",
    find: "turns around a point, ground reference, bank, wind drift, downwind entry, steeper turns with a tailwind, wind and bank angle",
    source: "AFH 7 · ACS PA.V.B",
  },
  "rect": {
    initial: {mode:"s"},
    question: "How can you cross the road at right angles twice and still draw a lopsided S?",
    why: "The crossing direction only tells you what happened at the road. If the bank stays fixed while groundspeed changes, one part of the path can grow much wider than the other. Watch the distance from the road as well as the crossing.",
    change: "Wind from the west, first crossing to the east. What happens to bank after the second crossing?",
    answer: "You start the second arc going west, into the wind. Reverse smoothly through wings level at the road, then use increasing bank as groundspeed rises. Roll out in time for the next crossing.",
    find: "S-turns across a road, wings level, wind correction, rectangular course, ground reference",
    source: "AFH 7 · ACS PA.V.B",
  },
  "emer": {
    question: "Why might a field at the very edge of the glide circle be a poor first choice?",
    why: "The line on paper can use all the height just getting there. Turning, maneuvering around obstacles and arranging a landing also use height. A headwind or sinking air can erase the remaining margin.",
    change: "From 3,000 ft, the modeled sink increases from 600 to 750 ft/min at 60 kt groundspeed. What happens to range?",
    answer: "The glide now lasts 4 minutes instead of 5. At a mile per minute the straight-line range falls from 5 to 4 NM. Recheck the field early and keep flying the airplane.",
    find: "glide range, best glide, minimum sink, engine failure, sink rate, field selection",
    source: "AFH 3, 18 · C172S POH 3",
  },
};
