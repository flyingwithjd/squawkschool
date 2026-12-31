export default {
  sections: [
    { id: "point", label: "Turns around a point · AFH 7", title: "Turns around a point",
      body: `<p>Imagine a steady 15 kt wind from the west. At 90 kt true airspeed your groundspeed is 105 kt when heading due east and just 75 kt going west. You need more bank to hold the same radius on the faster, downwind side. <strong>Change the wind</strong> and watch the white dots. Each gap represents five seconds. Where do you cover the most ground in that time?</p>
<p>With your instructor, choose a safe reference point and clear the area. For the private pilot exercise, enter at the planned radius, normally downwind, 600–1,000 ft [[AGL]]. That puts the highest groundspeed and steepest bank first. Reduce bank as groundspeed falls, then increase it as you come back downwind. Keep the turn coordinated. <span class="src">AFH 7 · ACS PA.V.B.S3</span></p>`,
      viz: { type: "groundref", opts: { mode: "point" } },
      body2: `<p><strong>Try Hold bank.</strong> Imagine circling a barn. Keep the steep bank you needed flying downwind as you turn into the wind. With less groundspeed, the turn tightens and the airplane gets too close to the barn. The gold track cuts inside the dashed circle.</p>
<p>In flight, scan for traffic, wires, towers and a place to land. Check altitude, airspeed and engine indications. Observe minimum safe altitudes and distances. The FAA cautions against exceeding 45° of bank or maneuvering speed in this exercise. If you need too much bank, leave and restart with a wider circle. <span class="src">AFH 7 · 14 CFR 91.119</span></p>
<p>The private pilot standard is ±100 ft and ±10 kt. Aim for the chosen altitude and airspeed. A tolerance never makes it safe to descend toward an obstacle. <span class="src">ACS PA.V.B.S7</span></p>`,
      kdr: { k: "At steady airspeed, circling a point takes more bank downwind because you cover more ground each second.", d: "With wind from 270°, where will you cover the most ground in five seconds as you circle a point? What happens to bank there?", r: "Staring at the barn can make you miss crossing traffic or a loss of altitude.", codes: ["PA.V.B.K2", "PA.V.B.K3", "PA.V.B.S7", "PA.V.B.R1", "PA.V.B.K1", "PA.V.B.R2", "PA.V.B.R3", "PA.V.B.R4"] } },
    { id: "rect", label: "Rectangular course · AFH 7", title: "Rectangular course and S-turns",
      body: `<p><strong>Use the field edges.</strong> Plan a rectangular course at 600–1,000 ft AGL with a 45° entry to the downwind leg and enough room to keep the reference in sight. Check that your track stays parallel to each side. A steady wind won’t call for the same correction on every leg.</p>
<p>On straight legs, point into the crosswind enough to stop drift. If the wind pushes you toward the field on downwind, angle the nose slightly away from the field. Watch whether the gap stays the same. Anticipate the corners. Plan a coordinated turn with more bank where groundspeed is high and less where it’s low. A tailwind on base in the traffic pattern also leaves less time to turn. <span class="src">AFH 7, 8 · ACS PA.V.B.S3a</span></p>`,
      viz: { type: "groundref", opts: { mode: "rect" } },
      body2: `<p><strong>Try S-turns.</strong> Picture a long north–south road with a steady wind from the west. Choose a reference clear of hazards. In the diagram, choose S-turns and set the wind <em>from</em> 270°. Start eastbound, directly downwind. For the private pilot exercise, enter at 600–1,000 ft AGL. Cross the road at right angles with wings level. Fly equal half-circles on opposite sides. Reverse bank as you cross the road again.</p>
<p>In the first arc you turn from downwind toward upwind. After rolling in, reduce bank as groundspeed falls. Roll level at the line. Now reverse direction of turn and increase bank as you gain groundspeed, allowing time to roll level for the next crossing. Keep scanning and maintain altitude. <span class="src">AFH 7 · ACS PA.V.B.S3b</span></p>`,
      kdr: { k: "On a straight leg, a steady gap from the field edge shows you’re tracking parallel despite the wind.", d: "Sketch an S across a road. Mark where the wings pass through level and label the crossing angle.", r: "A tailwind on base leaves less time to turn. A late turn can carry you past the extended centerline.", codes: ["PA.V.B.K4", "PA.V.B.S4", "PA.V.B.R5"] } },
    { id: "emer", label: "Simulated engine failure · POH 3", title: "Best glide after a simulated engine failure",
      body: `<p>After a loss of power, keep control and set the recommended glide speed for your airplane and situation. The 172S maximum glide chart uses 68 KIAS at 2,550 lb with flaps up and the propeller windmilling. Best glide gives the greatest still-air distance. Minimum sink, a slower speed, gives the most time aloft. <span class="src">C172S POH 3 · AFH 3</span></p>
<p><strong>Compare the gold paths.</strong> Pick a height and change only the wind. This example holds the descent rate at 600 ft/min and horizontal airspeed at 72 kt to show what wind changes. Use the glide chart for your airplane to plan an actual flight.</p>
<p>Choose a reachable field early and keep checking it. A headwind reduces groundspeed, so you cover less ground before you run out of height. Allow for turns, obstacles and the approach. Favor a landing into the wind when practical. Use the applicable emergency checklist. Attempt a restart only if appropriate and time permits. Protect time for the forced landing. <span class="src">AFH 18 · C172S POH 3</span></p>
<p>Some instructors use <strong>ABCDE</strong> to recall airspeed, best field, checklist, declare and execute. Your airplane’s procedures govern. Follow the specific response to signs of fire. In a simulation brief who controls power, the recovery point and the minimum altitude with your instructor.</p>`,
      viz: { type: "gliderange", after: "p:nth-of-type(2)" },
      body2: `<p><strong>Can you make the field 6 NM ahead?</strong> Start 3,000 ft above the field with a steady sink rate of 600 ft/min. You have 3,000 ÷ 600 = 5 minutes. At 72 kt over the ground in calm air, 72 × 5 ÷ 60 gives 6 NM. You’d reach the field at ground level with no height left to turn or line up.</p>
<p>With a 12 kt headwind, 72 kt of horizontal airspeed gives 60 kt over the ground, or 1 NM per minute. A five-minute glide covers only 5 NM. You’d be 1 NM short of a field 6 NM away even flying straight. Trying to stretch the glide by pulling back below best glide speed adds induced drag and cuts your range further. Choose a closer suitable field early. <span class="src">AFH 9 · PHAK 5</span></p>
<p><strong>What about a heavier load?</strong> With the same configuration in still air, the best glide angle is about the same if you use the correct speed for each weight. The heavier airplane flies that angle faster. Check the approved speeds for your airplane. On the practical test, aim for the recommended best glide speed. The ±10 kt tolerance is an evaluation standard. <span class="src">AFH 3 · ACS PA.IX.B.S1</span></p>`,
      kdr: { k: "In still air, best glide gives the most distance. Minimum sink gives the most time aloft.", d: "At 60 kt groundspeed and 600 ft/min down, predict straight-line range from 2,400 ft above the field. Check with Headwind.", r: "A field at the edge of your range leaves no height to clear obstacles or line up for landing.", codes: ["PA.IX.B.K2a", "PA.IX.B.K2b", "PA.IX.B.K2c", "PA.IX.B.S1", "PA.IX.B.R1"] } },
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
    question: "You’re trying to stay the same distance from a barn as you circle it. If you hold the bank you used with the wind behind you, what happens as you turn into the wind?",
    why: "You turn too tightly and move closer to the barn. Your airspeed stays about the same, but your groundspeed falls. To keep the same distance from the barn, gradually shallow the bank as you turn into the wind.",
    change: "Your first turn would already require excessive bank. What can you change before trying again?",
    answer: "Exit safely and choose a larger radius. At the same speed a wider path takes less bank. Clear the area again, confirm a safe altitude and keep the scan going.",
    find: "turns around a point, ground reference, bank, wind drift, downwind entry, steeper turns with a tailwind, wind and bank angle",
    source: "AFH 7 · ACS PA.V.B",
  },
  "rect": {
    initial: {mode:"s"},
    question: "Your airplane crosses a road at right angles. You turn back and cross it at right angles again. Does that prove your two half-circles on either side of the road matched?",
    why: "The crossing direction only tells you what happened at the road. If the bank stays fixed while groundspeed changes, one part of the path can grow much wider than the other. Watch the distance from the road as well as the crossing.",
    change: "You’re flying S-turns across a north–south road in a west wind. You cross heading east first, then west. How does bank change after the second crossing?",
    answer: "You start the second arc going west, into the wind. Reverse smoothly through wings level at the road, then use increasing bank as groundspeed rises. Roll out in time for the next crossing.",
    find: "S-turns across a road, wings level, wind correction, rectangular course, ground reference",
    source: "AFH 7 · ACS PA.V.B",
  },
  "emer": {
    question: "In a glide, a field looks just close enough to reach if you fly straight to it. How much height will you have left to turn and line up for landing?",
    why: "The line on paper can use all the height just getting there. Turning, maneuvering around obstacles and arranging a landing also use height. A headwind or sinking air can erase the remaining margin.",
    change: "You start 3,000 ft above a field and glide at 60 kt over the ground. How far can you glide if the sink rate rises from 600 to 750 ft/min?",
    answer: "The glide now lasts 4 minutes instead of 5. At 1 NM per minute the straight-line range falls from 5 to 4 NM. Recheck the field early and keep flying the airplane.",
    find: "glide range, best glide speed, minimum sink, engine failure, sink rate, field selection, engine out, stretch the glide",
    source: "AFH 3, 18 · C172S POH 3",
  },
};
