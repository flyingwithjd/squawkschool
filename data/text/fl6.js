export default {
  sections: [
    { id: "point", label: "Turns around a point · AFH 7", title: "Turns around a point",
      body: `<p>Ground reference maneuvers teach you to <strong>divide your attention</strong>: hold altitude and airspeed, follow a path over the ground and scan for traffic at the same time. <span class="src">AFH 7</span></p>
<p>Imagine a steady 15 kt wind from the west. At 90 kt true airspeed your groundspeed is 105 kt heading east and 75 kt heading west. Holding the same radius takes more bank where groundspeed is higher.</p>
<p>Enter at the planned radius, normally downwind, at 600–1,000 ft [[AGL]]. That puts the highest groundspeed and steepest bank first. Reduce bank as groundspeed falls, reach the shallowest bank upwind, then increase it again. Keep the turn coordinated. <span class="src">AFH 7 · ACS PA.V.B.S3</span></p>`,
      viz: { type: "groundref", opts: { mode: "point" } },
      body2: `<p>Hold the steep downwind bank all the way around and the turn tightens as groundspeed falls, pulling you toward the barn.</p>
<p>Pick a point with an emergency landing area nearby, clear of wires and towers, and respect minimum safe altitudes. Stay at or below 45° of bank and maneuvering speed. If you need more bank, leave and restart with a wider circle. <span class="src">AFH 7 · 14 CFR 91.119</span></p>
<p>The private pilot standard is ±100 ft and ±10 kt. <span class="src">ACS PA.V.B.S7</span></p>`,
      kdr: { k: "At steady airspeed, circling a point takes more bank downwind because you cover more ground each second.", d: "With wind from 270°, where will you cover the most ground in five seconds as you circle a point? What happens to bank there?", r: "Staring at the barn can make you miss crossing traffic or a loss of altitude.", codes: ["PA.V.B.K2", "PA.V.B.K3", "PA.V.B.S7", "PA.V.B.R1", "PA.V.B.K1", "PA.V.B.R2", "PA.V.B.R3", "PA.V.B.R4"] } },
    { id: "rect", label: "Rectangular course · AFH 7", title: "Rectangular course and S-turns",
      body: `<p>The rectangular course rehearses the airport traffic pattern. Enter at 600–1,000 ft AGL on a 45° angle to the downwind leg, and fly one-half to three-fourths of a mile outside the field boundaries. <span class="src">AFH 7 · ACS PA.V.B.S3a</span></p>
<p>On straight legs, crab into the crosswind enough to hold a constant gap from the field. If the wind pushes you toward the field, angle the nose away from it.</p>
<p>In the corners, use more bank where groundspeed is high and less where it’s low. With wind straight down the long side:</p>
<ul><li>Downwind to base: start steep and turn more than 90°, rolling out crabbed toward the field.</li>
<li>Base to upwind: turn less than 90°.</li>
<li>Upwind to crosswind: start shallow and turn less than 90°, crabbed away from the field.</li>
<li>Crosswind to downwind: increase bank and turn more than 90°. <span class="src">AFH 7</span></li></ul>`,
      viz: { type: "groundref", opts: { mode: "rect" } },
      body2: `<p><strong>S-turns</strong> are two equal half-circles on opposite sides of a straight road lying across the wind. Enter downwind at 600–1,000 ft AGL, crossing the road at 90°.</p>
<p>Roll promptly into the steepest bank, then reduce it as groundspeed falls. Cross the road again wings level at 90° and reverse the turn. On the second half, start shallow and increase bank as groundspeed builds, then roll level for the final crossing. <span class="src">AFH 7 · ACS PA.V.B.S3b</span></p>`,
      kdr: { k: "On a straight leg, a steady gap from the field edge shows you’re tracking parallel despite the wind.", d: "Sketch an S across a road. Mark where the wings pass through level and label the crossing angle.", r: "A tailwind on base leaves less time to turn. A late turn can carry you past the extended centerline.", codes: ["PA.V.B.K4", "PA.V.B.S4", "PA.V.B.R5"] } },
    { id: "emer", label: "Simulated engine failure · POH 3", title: "Best glide and glide distance",
      body: `<p>After a loss of power, pitch for best glide at once. In the 172S that’s 68 KIAS with flaps up. Best glide gives the most distance in still air. The slower minimum sink speed gives the most time aloft. <span class="src">C172S POH 3 · AFH 3</span></p>
<p><strong>Glide distance.</strong> [[Glide ratio]] compares the distance you travel forward with the height you lose. The 172S chart gives about 1.5 NM per 1,000 ft in still air, a glide ratio of about 9 to 1. The model uses that ratio at 70 kt, about 780 ft/min down. <span class="src">AFH 3 · C172S POH 3</span></p>
<p>Choose a reachable field early and keep checking it. A headwind reduces groundspeed, so you cover less ground before you run out of height. Allow for turns, obstacles and the approach. Favor a landing into the wind when practical. If time permits and there are no signs of fire, try the 172S restart flow: fuel shutoff on, selector on BOTH, fuel pump on, mixture rich, magnetos on BOTH. Low on altitude, skip it and fly the landing. <span class="src">AFH 18 · C172S POH 3</span></p>
<p>Some instructors use <strong>ABCDE</strong> to recall airspeed, best field, checklist, declare and execute. In practice, agree with your instructor beforehand on the altitude where the simulation ends.</p>`,
      viz: { type: "gliderange", after: "p:nth-of-type(2)" },
      body2: `<p><strong>Reaching a field 4.5 NM ahead.</strong> Start 3,000 ft above the field in calm air. Multiply 3 × 1.5 NM to get 4.5 NM. At 70 kt that trip takes just under 4 minutes. You’d reach the field at ground level with no height left to turn or line up.</p>
<p>A 14 kt headwind leaves 70 − 14 = 56 kt over the ground. The time aloft stays the same, but you cover one fifth less ground: 4.5 × 0.8 = 3.6 NM. You’d be 0.9 NM short even flying straight. Trying to stretch the glide by pulling back below best glide speed adds induced drag and cuts your range further. Choose a closer suitable field early. <span class="src">AFH 9 · PHAK 5</span></p>
<p><strong>Weight.</strong> With the same configuration in still air, the best glide angle is about the same if you use the correct speed for each weight. The heavier airplane flies that angle faster. On the practical test, hold best glide within ±10 kt. <span class="src">AFH 3 · ACS PA.IX.B.S1</span></p>`,
      kdr: { k: "In still air, best glide gives the most distance. Minimum sink gives the most time aloft.", d: "Predict the 172S straight-line glide range from 2,000 ft in still air. Then predict it with a 14 kt headwind and 70 kt airspeed, and check with Headwind.", r: "A field at the edge of your range leaves no height to clear obstacles or line up for landing.", codes: ["PA.IX.B.K2a", "PA.IX.B.K2b", "PA.IX.B.K2c", "PA.IX.B.S1", "PA.IX.B.R1"] } },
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
    question: "Flying a rectangular course with the wind straight down the long side, why do you turn more than 90° from downwind onto base?",
    why: "To roll out already crabbed into the wind. On base the crosswind pushes you away from the field, so the nose has to point slightly toward it. The next turn, onto upwind, is then less than 90°.",
    change: "You’re flying S-turns across a north–south road in a west wind. You cross heading east first, then west. How does bank change after the second crossing?",
    answer: "You start the second arc going west, into the wind. Reverse smoothly through wings level at the road, then use increasing bank as groundspeed rises. Roll out in time for the next crossing.",
    find: "S-turns across a road, wings level, wind correction, rectangular course, ground reference",
    source: "AFH 7 · ACS PA.V.B",
  },
  "emer": {
    question: "In a glide, a field looks just close enough to reach if you fly straight to it. How much height will you have left to turn and line up for landing?",
    why: "None. Reaching a field at the edge of your range uses every foot of height. Turns, obstacles and lining up all cost more, and a headwind takes range away, so choose a closer field.",
    change: "You’re 4,000 ft above a field in still air and want 1,000 ft left over it to set up the landing. How far away can that field be in a 172S?",
    answer: "About 4.5 NM. You have 3,000 ft to spend, and each 1,000 ft buys about 1.5 NM. A field 6 NM away would use every foot just getting there.",
    find: "glide range, glide ratio, best glide speed, minimum sink, engine failure, sink rate, field selection, engine out, stretch the glide",
    source: "AFH 3, 18 · C172S POH 3",
  },
};
