// V-speeds: what each one means, why it exists, where it is on the dial, and the 172S number with its source.
// C172S NAV III 172SPHAUS §§2–5, including 172SPHAUS-03 pp. 4-5 and 4-19. Different operations use different
// speeds even with the same flap setting. Check the aircraft's actual POH.
const NOTE = `<div class="note cfi">These numbers come from the G1000 version of the 172S handbook. Use the handbook for the airplane you fly.</div>`;
const V = (sub) => `V<sub>${sub}</sub>`;
// [symbol html, meaning, 172S value, where on the dial, source]
const ROWS = [
  [V("S0"), "Stall speed, full flaps, power off, wings level", "40 KIAS at 2,550 lb", "White arc, bottom", "POH Fig 2-2, 5-3"],
  [V("S1"), "Stall speed, flaps up, power off, wings level", "48 KIAS at 2,550 lb, forward CG", "Green arc, bottom", "POH Fig 2-2, 5-3"],
  [V("FE"), "Maximum flap extended speed", "110 KIAS at 10°<br>85 KIAS beyond 10°", "White arc, top (85)", "POH Fig 2-1, 2-2"],
  [V("NO"), "Maximum structural cruising speed", "129 KIAS", "Green to yellow", "POH Fig 2-1, 2-2"],
  ["Yellow", "Smooth air only, with caution", "129–163 KIAS", "Yellow arc", "POH Fig 2-2"],
  [V("NE"), "Never-exceed speed", "163 KIAS", "Red line", "POH Fig 2-1, 2-2"],
  [V("A"), "Design maneuvering speed, normal category", "105 KIAS at 2,550 lb<br>98 KIAS at 2,200 lb<br>90 KIAS at 1,900 lb", "Not marked", "POH Fig 2-1"],
  ["Rough air", "Maximum recommended speed in turbulence", "Same as V<sub>A</sub>:<br>105, 98 or 90 KIAS", "Not marked", "POH p. 4-5"],
  [V("X"), "Best angle of climb (flaps up)", "62 KIAS at sea level<br>67 KIAS at 10,000 ft", "Not marked", "POH p. 4-5"],
  [V("Y"), "Best rate of climb (flaps up)", "74 KIAS at sea level<br>72 KIAS at 10,000 ft", "Not marked", "POH p. 4-5"],
  [V("R"), "Rotation cue, normal takeoff", "55 KIAS<br>Lift the nosewheel", "Not marked", "POH p. 4-19"],
  [V("G"), "Best glide, still air", "68 KIAS, flaps up, propeller windmilling", "Not marked", "POH p. 3-6, Fig 3-1"],
  ["Engine out", "Engine failure just after takeoff", "70 KIAS flaps up<br>65 KIAS flaps 10°–full", "Not marked", "POH p. 3-5"],
  ["Climb", "Short-field takeoff, flaps 10°", "56 KIAS at 50 ft<br>2,550 lb", "Not marked", "POH Fig 5-5"],
  ["Final", "Normal landing", "60–70 KIAS full flaps<br>65–75 KIAS flaps up", "Not marked", "POH p. 4-22"],
  ["Final", "Short field, full flaps", "61 KIAS at 50 ft<br>2,550 lb", "Not marked", "POH Fig 5-11"],
  ["Balked", "Go-around climb, flaps 20°, maximum power", "60 KIAS", "Not marked", "POH p. 4-23"],
];
const TABLE = `<div class="vsref" data-noterms role="table" aria-label="172S V-speeds"><div class="r h" role="row"><span role="columnheader">Speed</span><span role="columnheader">Meaning</span><span role="columnheader">172S value</span><span role="columnheader">On the dial · source</span></div>
${ROWS.map(([sym, mean, val, where, src]) => `<div class="r" role="row"><span class="sym" role="rowheader">${sym}</span><span class="mean" role="cell">${mean}</span><span class="val" role="cell">${val}</span><span class="where" role="cell">${where}<span class="src">172SPHAUS-04 ${src}</span></span></div>`).join("")}</div>`;
export default {
  sections: [
    { id: "dial", label: "V-speeds · 14 CFR 1.2", title: "Reading V-speeds",
      first: { more:"Airspeed units and panel differences", text: "You’re slowing through 95 KIAS in a 172S. The white arc ends at 85 KIAS, but the handbook also lists a flap limit of 110 KIAS. Could you select 10°? What about 20°?" },
      body: `<p>A V-speed is a named airspeed with a job. ${V("FE")} sets a flap limit, and ${V("Y")} is the speed that gains height fastest. The regulations define the names. The airplane’s handbook gives the numbers.</p>
<p>Some speeds have a permanent mark on the dial, like the red line for never-exceed speed. Others change with altitude, weight or configuration, so you look them up. The amber pointer in the exercise marks those for study only.</p>`,
      viz: { type: "vspeeds", after: "end", opts: {} },
      body2: `<p>The handbook gives speeds in two units. <strong>Knots indicated airspeed</strong> (KIAS) is what you see on the dial. <strong>Knots calibrated airspeed</strong> (KCAS) corrects the indication for instrument and position error.</p>
<p>The difference is largest at low speed. With full flaps at 2,550 lb, the same stall is 40 KIAS and 48 KCAS. The dial is marked in indicated knots, so the white arc starts at 40. The green arc starts at <strong>48 KIAS</strong>, a different stall with the flaps up.</p>
<p>A glass panel can add speed bugs to a colored tape. The 172S G1000 also shows a low-speed red band from 20 to 40 KIAS. <span class="src">172SPHAUS-04 p. 1-9, Figs 2-2, 5-3</span></p>${NOTE}`,
      kdr: { k: "The 172S dial reads KIAS. KCAS corrects that reading for instrument and position errors.", d: "The 172S white arc starts at 40 KIAS and the green arc at 48 KIAS. What flap setting does each assume?", r: "Mistaking the full-flap stall speed in KCAS for a dial reading puts you on the wrong arc.", codes: ["PA.I.F.K1", "PA.I.G.K1h"] } },
    { id: "marked", label: "Markings · C172S POH 2", title: "Airspeed indicator markings",
      body: `<p>From slow to fast, the 172S dial shows five limits.</p>
<ul><li><strong>White begins at 40 KIAS.</strong> ${V("S0")} is the landing-configuration stall reference at maximum weight.</li>
<li><strong>Green begins at 48 KIAS.</strong> This is ${V("S1")} for this 172S with flaps up, maximum weight and forward CG.</li>
<li><strong>White ends at 85 KIAS.</strong> ${V("FE")}, the maximum flap extended speed, has two values. Up to 10° of flap you may fly as fast as 110 KIAS. Beyond 10° the limit is 85 KIAS, because a flap hanging farther into the airflow takes more load. The white arc shows only the lower limit.</li>
<li><strong>Green ends at 129 KIAS.</strong> Above ${V("NO")}, maximum structural cruising speed, the yellow arc calls for smooth air and caution.</li>
<li><strong>Red line at 163 KIAS.</strong> ${V("NE")} is the never-exceed speed in any operation.</li></ul>
<p class="src">172SPHAUS-04 Figs 2-1, 2-2, p. 4-22 · PHAK 8</p>`,
      viz: [{ type: "vspeeds", opts: { focus: "vfe" } }, { type: "stall-arc" }],
      body2: `<h3>Stalling inside the green arc</h3><p>The bottom of the green arc assumes wings-level flight at 1 g. In a coordinated level turn the load factor rises, and so does stall speed, as you saw in <a href="/lesson/gl3/load">Load factor and stall speed in turns</a>. At 60° of bank the 172S flaps-up stall speed climbs from <strong>53 KCAS</strong> to <strong>75 KCAS</strong>. Do that math in calibrated knots, and read the indicated speed for a steep turn from the stall chart in your own handbook.</p>
<p>A gust adds load the same way. For rough air the handbook recommends a speed well inside the green arc, covered under <a href="/lesson/vs1/va">maneuvering speed</a>. <span class="src">PHAK 5, 8 · 172SPHAUS-04 Fig 5-3, p. 4-5</span></p>`,
      kdr: { k: "On this 172S, the white arc ends at the full-flap limit. The first 10° has a higher limit.", d: "At 83 KIAS, how many knots are you below the 110 KIAS limit for 10° of flap and the 85 KIAS limit beyond 10°?", r: "A steep level turn can raise stall speed well into the green arc.", codes: ["PA.I.F.K1", "PA.I.F.R2", "PA.I.G.K1h"] } },
    { id: "unmarked", label: "Climb and glide · C172S POH 3, 4", title: "Climb and glide speeds",
      body: `<p><strong>Best angle, ${V("X")}.</strong> The most height per mile over the ground in still air. Use it to clear an obstacle.</p>
<p><strong>Best rate, ${V("Y")}.</strong> The most height per minute. Use it once obstacles are behind you.</p>
<p>Take two climbs toward a fence <strong>one nautical mile</strong> away, with round numbers for practice.</p>
<ul><li><strong>Best angle.</strong> At 60 knots you cover one nautical mile in a minute. Climbing at 600 ft per minute, you gain 600 ft by the fence.</li><li><strong>Best rate.</strong> At 80 knots you reach the fence in 45 seconds, or three quarters of a minute. At 700 ft per minute you gain only ¾ × 700 = 525 ft by the fence.</li></ul>
<p>The slower airplane crosses 15 seconds later and 75 ft higher. Compare them at the same <em>time</em> and the result reverses. After one minute the faster airplane has gained 700 ft, a 100 ft advantage.</p>
<p>For an obstacle off the end of the runway, fly the short-field procedure. In the 172S that’s 10° of flap and 56 KIAS at 50 ft. The flaps-up ${V("X")} of 62 KIAS is for a different configuration. <span class="src">PHAK 11 · AFH 6 · 172SPHAUS-04 p. 4-5, Fig 5-5</span></p>`,
      viz: { type: "climbcompare", opts: {} },
      body2: `<h3>The 172S numbers</h3>
<p>With flaps up, ${V("X")} is 62 KIAS and ${V("Y")} is 74 KIAS at sea level. As you climb they move toward each other: at 10,000 ft, ${V("X")} is 67 and ${V("Y")} is 72.</p>
<p><strong>Normal climb.</strong> Day to day, climb at 75–85 KIAS near sea level, easing to 70–80 KIAS by 10,000 ft. Flying a little faster than ${V("Y")} improves the view ahead and engine cooling.</p>
<p><strong>Rotation.</strong> On a normal takeoff, lift the nosewheel at 55 KIAS.</p>
<p><strong>Engine failure.</strong> Just after takeoff, lower the nose for 70 KIAS with flaps up or 65 KIAS with flaps down. In cruise, glide at 68 KIAS, the best glide speed with flaps up and the propeller windmilling. [[VG]] is common shorthand for best glide.</p>
<p class="src">172SPHAUS-04 pp. 3-5, 3-6, Fig 3-1, pp. 4-5, 4-19, 4-32 · 14 CFR 1.2</p>`,
      kdr: { k: "In still air, VX gives the most height per horizontal mile. VY gives the most height per minute.", d: "One airplane gains 600 ft by a fence in 60 seconds, the other 525 ft in 45 seconds. Which crosses higher? Which climbs faster in feet per minute?", r: "The 172S short-field takeoff chart assumes 10° of flap. Substituting flaps-up VX can spoil the obstacle clearance estimate.", codes: ["PA.I.F.K1", "PA.IV.A.S9", "PA.IV.C.S10", "PA.IX.B.S1"] } },
    { id: "va", label: "Maneuvering speed · PHAK 5", title: "Maneuvering speed and weight",
      body: `<p>Design maneuvering speed, ${V("A")}, is roughly where <a href="/lesson/gl3/load">the stall curve meets the limit load</a>. Below it, one abrupt pull stalls the wing before it overloads the structure. <strong>The lighter the airplane, the lower ${V("A")} is.</strong> It isn’t painted on the dial. The top of the green arc is ${V("NO")} and never moves.</p>
<p>Picture a single pull from level flight. With 5,100 lb of lift, a 2,550 lb airplane feels 2 g. At 1,900 lb that same lift is almost 2.7 g. The lighter airplane reaches its load limit with less lift, and so at a lower speed.</p>
<p>For this 172S in the normal category, maneuvering speed is <strong>105 KIAS at 2,550 lb</strong>, 98 KIAS at 2,200 lb and 90 KIAS at 1,900 lb. The handbook gives the same three numbers as the maximum recommended speeds in turbulent air. <span class="src">PHAK 5, 8 · 172SPHAUS-04 Fig 2-1, p. 4-5</span></p>`,
      viz: { type: "speeds", opts: { mode: "load" } },
      body2: `<p>Full or abrupt inputs above ${V("A")} risk damage. Even below it, rapid reversals or combined full inputs can overload the structure. <span class="src">PHAK 5 · FAA SAIB CE-11-17 · 172SPHAUS-04 Fig 2-1, p. 4-5</span></p>`,
      kdr: { k: "The same lift produces more g at a lighter weight, so maneuvering speed drops as fuel burns.", d: "Two 172S airplanes each produce 5,100 lb of lift. One weighs 2,550 lb, the other 1,900 lb. Which has the higher load factor? Which has the lower maneuvering speed?", r: "Even below maneuvering speed, rapid reversals or simultaneous full control inputs can overload the airplane.", codes: ["PA.I.F.K1", "PA.V.A.K2c"] } },
    { id: "approach", label: "Approach · AFH 9", title: "Approach speeds",
      first: { more:"Approach targets, gusts and other airplanes", text: "The 172S normal approach range with full flaps is 60–70 KIAS. The short-field chart uses 61 KIAS at 50 ft. Can you count on that distance if you cross 50 ft at 69 KIAS?" },
      body: `<p>For a normal approach the 172S handbook calls for <strong>60–70 KIAS</strong> with full flaps or <strong>65–75 KIAS</strong> with flaps up. For a short field, the maximum-weight chart assumes <strong>61 KIAS at 50 ft</strong> with full flaps.</p>
<p>Carry extra speed over a short field and you’ll float past your touchdown point. If the approach becomes unstable, go around: full power, flaps to 20° and climb at 60 KIAS. <span class="src">172SPHAUS-04 p. 4-22, Fig 5-11 · AFH 9</span></p>
<p>A little extra speed costs a lot. At the same weight, 10% more <strong>groundspeed at touchdown</strong> means 21% more horizontal kinetic energy to lose. Square the speed ratio to see why (1.1 × 1.1 = 1.21). <span class="src">PHAK 11 · AFH 9</span></p>`,
      viz: { type: "speeds", opts: { mode: "final" } },
      body2: `<h3>Gusts and standards</h3>
<p>In gusty air, a common technique adds half the gust spread to your approach speed. With wind at 12 gusting 20 kt, the spread is 8 kt. Half is 4 kt. Account for the longer landing this may require.</p>
<p>On the checkride you hold the target, gust correction included, within +10/−5 knots. If a manufacturer publishes no approach speed, the standard is no more than 1.3 times ${V("S0")} before gust correction.</p>
<p>[[VREF]] means reference landing speed. The 172S handbook lists approach speeds by procedure instead. <span class="src">172SPHAUS-04 p. 4-23 · AFH 9 · ACS PA.IV.B.S7, PA.IV.D.S7</span></p>
<details><summary>Speeds on twins and retractables</summary>
<p>The blue line on a conventional light twin marks [[VYSE]], best rate with one engine inoperative. Even the best rate can be a descent. A lower red radial marks [[VMC|VMC (speed)]], the minimum speed for maintaining control after a sudden critical loss of thrust under specified conditions. <span class="src">AFH 13 · PHAK 8</span></p>
<p>[[VLE]] limits speed with the gear extended. [[VLO]] limits speed while operating the gear. <span class="src">14 CFR 1.2, 23.2135 · PHAK 7, 8</span></p></details>`,
      kdr: { k: "At 2,550 lb with full flaps, this 172S short-field landing chart assumes 61 KIAS at 50 ft.", d: "At 50 ft, 69 KIAS fits the normal full-flap range of 60–70 KIAS. How far above the 61 KIAS short-field target is it?", r: "Extra speed can prolong the float and leave less runway to stop, even when the aiming point looks right.", codes: ["PA.IV.B.S7", "PA.IV.D.S7"] } },
    { id: "table", label: "Reference · C172S POH 2–5", title: "V-speed reference table",
      body: `<p>Match each speed to its procedure and flap setting. Weights are 2,550 lb where a weight applies and none is shown.</p>${TABLE}`,
      
      viz: { type: "worked", opts: { example: "vs1/table" } },
      kdr: { k: "The 172S short-field takeoff chart gives a speed at 50 ft. The normal rotation cue applies on the runway.", d: "A 2,550 lb 172S crosses 50 ft at 56 KIAS with 10° flaps or 61 KIAS with full flaps. Which short-field example is the departure? Which is the arrival?", r: "A speed from another 172 model can look familiar. Match the handbook and supplements to your airplane.", codes: ["PA.I.F.K1"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "dial": {
    lessonStart: true,
    initial: {focus:"vs0"},
    question: "At the same stall, one chart lists 40 knots indicated and 48 knots calibrated. Which number should match the needle in this 172S?",
    why: "40 knots, the indicated speed. The dial reads indicated airspeed. The calibrated figure corrects that reading for instrument and position error.",
    change: "The green arc begins at 48 on the 172S dial. Does it mark the full-flap stall at 48 KCAS?",
    answer: "That 48 is indicated. It marks the flaps-up reference at maximum weight and forward CG. The 48 calibrated value in the example describes the landing configuration.",
    find: "kias vs kcas, airspeed markings, white arc, indicated versus calibrated",
    source: "172SPHAUS-04 p. 1-9, Figs 2-2, 5-3 · PHAK 8",
    // Specific questions can start on a particular part of the instrument.
    // Keep the prompt still while a student explores the other markings.
    topics: {
      yel: {
        task: "Compare the needle in the yellow arc with the blue marker for turbulent air. Then try a lighter weight.",
        question: "At 146 KIAS you’re between the 172S green arc’s upper end at 129 and the red line at 163. What air conditions matter?",
        why: "Smooth air. You’re in the yellow arc, which the 172S handbook allows only in smooth air and with caution. A gust could raise the load on the wings very quickly at this speed.",
        change: "At 2,200 lb you slow to 110 KIAS, well inside the green arc. The 172S handbook recommends no more than 98 KIAS in turbulent air at that weight. Have you slowed enough?",
        answer: "No. At 110 KIAS you’re 12 knots above the recommendation for 2,200 lb. Check the weight and the handbook as well as the color.",
        find: "yellow arc,yellow band,caution range,yellow airspeed markings,yellow airspeed indicator,turbulence speed",
        source: "172SPHAUS-04 Fig 2-2, p. 4-5 · PHAK 8",
      },
      vno: {
        task: "Switch from 2,550 lb to 1,900 lb. Watch the blue marker and the top of the green arc.",
        question: "A blue study marker shows the 172S maximum recommended speed for turbulent air. As weight falls, does the green arc change, the marker or both?",
        why: "Only the blue marker moves. The top of the green arc stays at 129 KIAS. The marker shows the handbook’s maximum recommended speed for turbulent air, which drops because at a lighter weight the same extra lift can produce a larger change in load factor.",
        change: "At 1,900 lb the turbulence marker is at 90 KIAS. If you’re flying at 100 KIAS, how much margin do you have?",
        answer: "You’re 10 knots above the 90 KIAS recommendation even though the needle is in the green. The marker is a study aid. Look up the recommendation for the airplane you fly.",
        find: "VNO,V NO,green arc,normal operating range,maximum structural cruising speed,green arc top,turbulent air penetration speed",
        source: "172SPHAUS-04 Fig 2-2, p. 4-5 · PHAK 5, 8",
      },
      vne: {
        task: "Find the red line at the top of the yellow arc. How far above the green arc is it?",
        question: "The 172S red line marks 163 KIAS. Does smooth air permit a faster descent?",
        why: "No. Smooth air is a condition for using the yellow range with caution. The never-exceed speed still applies, including during a descent. Leave room to catch an increase in speed.",
        change: "The handbook lists the never-exceed speed as 160 KCAS and 163 KIAS. Which number should match the red line on the airspeed indicator?",
        answer: "163 KIAS. The other column is calibrated airspeed. Read the column heading before you compare the handbook with the instrument.",
        find: "VNE,V NE,red line,never exceed speed,red radial line,redline on airspeed",
        source: "172SPHAUS-04 Figs 2-1, 2-2 · PHAK 8",
      },
      vfe: {
        task: "Select 95 kt. Change the flaps from 10° to Past 10° to full. Watch the margin change.",
        question: "The 172S white arc ends at 85 KIAS. Why does the handbook allow 110 KIAS at 10° of flap?",
        why: "The painted arc ends at the full-flap limit. This 172S permits the first 10° up to 110 KIAS. The smaller deflection puts a different load on the flap.",
        change: "You have 10° selected at 95 KIAS. Can you move to 20° at this speed?",
        answer: "No. Any setting past 10° uses the lower limit, 85 KIAS. A speed that permits the first notch can be too high for the next one.",
        find: "VFE,V FE,white arc,flap operating range,maximum flap extended speed,white arc top,flap limit",
        source: "172SPHAUS-04 Figs 2-1, 2-2, p. 4-22 · PHAK 8",
      },
      vs0: {
        task: "Compare VS1 and VS0. Which flap setting puts the needle at the start of the green arc?",
        question: "On a 172S the white arc starts at 40 KIAS and the green at 48. What difference in flap setting explains the gap?",
        why: "With landing flaps, the wing can produce the required lift at a lower speed. Compare the lower ends of the arcs. This 172S marks 40 KIAS for the landing configuration and 48 KIAS with flaps up.",
        change: "With full flaps, does a reading just above 40 KIAS guarantee a margin against a stall in a turn?",
        answer: "No. The marking uses specified conditions. Increasing load factor raises stall speed. The wing can reach its critical angle of attack even with the needle in a colored arc.",
        find: "VS0,VSO,V S0,white arc bottom,stall speed landing configuration,full flap stall",
        source: "172SPHAUS-04 Figs 2-2, 5-3 · PHAK 5, 8",
      },
      vs1: {
        task: "Find the flaps-up reference on the green arc. What does the dial tell you about bank angle?",
        question: "The 172S green arc starts at 48 KIAS. Can it stall at a higher speed with the flaps still up?",
        why: "Yes. The 48 KIAS marking is a reference with flaps up under specific conditions. Pulling to hold altitude in a bank increases load factor and brings the wing to its critical angle of attack at a higher speed.",
        change: "Suppose you unload the wing while keeping the bank. Does bank angle alone set the stall speed?",
        answer: "No. The level-turn chart assumes the pilot is maintaining altitude. The load on the wing matters. Check the assumptions before carrying a chart value into a different maneuver.",
        find: "VS1,V S1,green arc bottom,flaps up stall,clean stall speed",
        source: "172SPHAUS-04 Figs 2-2, 5-3 · PHAK 5, 8",
      },
      vx: {
        task: "Compare VX and VY at sea level. Which would you look up for a close obstacle?",
        question: "In still air you want the most height by a fence one nautical mile ahead. Do you compare height gained per mile or per minute?",
        why: "Height gained per mile. Compare where the airplane is at the fence. In still air, VX gives the best climb angle for that configuration. The flaps-up 172S example is 62 KIAS at sea level.",
        change: "The 172S flaps-up VX is 62 KIAS at sea level and 67 KIAS at 10,000 ft. Why would a single fixed mark be misleading?",
        answer: "The flaps-up value rises to 67 KIAS. For an actual obstacle, use the performance chart and the specified procedure, including flap setting. The obstacle procedure can use a different speed.",
        find: "VX,V X,best angle of climb,best climb angle,altitude per mile",
        source: "172SPHAUS-04 p. 4-5, Fig 5-6 · PHAK 11 · AFH 6",
      },
      vy: {
        task: "Compare VY with VX at the same altitude. Which gives you more feet per minute?",
        question: "Two identical airplanes climb from the same altitude, one at best angle and one at best rate. Which is higher after a minute?",
        why: "The one at best rate. Best rate of climb, VY, gives the most altitude per unit of time. The 172S flaps-up example is 74 KIAS at sea level. Compare it with VX, which answers a distance question.",
        change: "At sea level the 172S flaps-up VX and VY are 62 and 74 KIAS. At 10,000 ft they’re 67 and 72 KIAS. How does the gap change?",
        answer: "It shrinks. In this example VY falls to 72 KIAS while VX rises to 67 KIAS. The gap narrows from 12 knots to 5.",
        find: "VY,V Y,best rate of climb,best climb rate,altitude per minute",
        source: "172SPHAUS-04 p. 4-5, Fig 5-6 · PHAK 11 · AFH 6",
      },
      vr: {
        task: "Note where the needle sits for rotation. Switch to VY and compare what each speed is for.",
        question: "At 55 KIAS on the normal takeoff roll, what should move first?",
        why: "The nosewheel lifts off. The 172S normal takeoff checklist uses 55 KIAS as that cue. As the nose rises, angle of attack and lift increase. The main wheels can still be on the surface.",
        change: "The short-field chart gives 56 KIAS at 50 ft. Could you use that as a new rotation cue?",
        answer: "No. That speed describes a later point in a different procedure. Check both the configuration and where on the flight path each number applies.",
        find: "VR,V R,rotation speed,lift nosewheel,takeoff rotation,rotate speed",
        source: "172SPHAUS-04 p. 4-19, Fig 5-5 · AFH 6",
      },
      vg: {
        task: "Select Best glide and note the indicated speed. Compare its purpose with that of best angle of climb (VX).",
        question: "With flaps up and the propeller windmilling, the 172S maximum-glide chart gives 68 KIAS. Does it promise the longest time aloft?",
        why: "No. The maximum-glide chart answers a distance question. Use it to estimate how far the 172S can glide in still air with the propeller windmilling and flaps up. Minimum sink answers the time question.",
        change: "Power fails immediately after takeoff with the flaps up. Is 68 the speed on that checklist?",
        answer: "The example 172S checklist for that phase calls for 70 KIAS with flaps up. Use the procedure for the airplane and phase of flight.",
        find: "VG,V G,best glide speed,maximum glide,glide vs minimum sink,engine out glide speed",
        source: "172SPHAUS-04 p. 3-6, Fig 3-1 · PHAK 5 · AFH 3",
      },
      va: {
        task: "Select Hold 100 kt, then change the weight from 2,550 lb to 1,900 lb. Watch the margin.",
        initial: {compareVA:100},
        question: "One 172S flight weighs 2,550 lb and another 1,900 lb. How can 100 KIAS be below maneuvering speed on one flight and above it on the other?",
        why: "At 2,550 lb the normal-category value is 105 KIAS. At 1,900 lb it’s 90. The lighter airplane needs less lift to reach the same load factor. Check the weight before choosing the number.",
        change: "At 2,200 lb, does flying below 98 KIAS protect you during rapid full control reversals?",
        answer: "No. The design assumption for one abrupt input in one axis doesn’t cover rapid reversals or large combined inputs. Keep control movements smooth.",
        find: "VA,V A,design maneuvering speed,maneuvering speed at different weights,VA by weight",
        source: "172SPHAUS-04 Fig 2-1, p. 4-5 · PHAK 5",
      },
    },
  },
  "marked/2": {
    question: "A 172S with flaps up stalls at 53 KCAS wings level and 75 KCAS in a coordinated level turn at 60°. Flying at 75 KCAS, how much margin remains in each case?",
    why: "22 knots with wings level and none in the turn. Holding altitude in a coordinated 60° bank takes 2 g, which raises calibrated stall speed by about 41%. The painted arcs don’t move, so the stall now happens well inside the green arc.",
    change: "A pilot holding altitude at 60° of bank eases the pull but keeps the same bank. Does the 2 g load still apply?",
    answer: "No. Easing the pull reduces the load and angle of attack. With less lift acting upward, the airplane starts to accelerate downward. Bank alone can’t tell you how close the wing is to stalling.",
    find: "stall in the green arc, accelerated stall, stall margin, bank angle, load factor, VS1",
    source: "172SPHAUS-04 Figs 2-2, 5-3 · PHAK 5, 8"
  },
  "marked": {
    lessonStart: true,
    initial: {speed:95},
    question: "You’re slowing through 95 KIAS in a 172S. How much flap can you extend?",
    why: "Up to 10°. The limit for the first 10° is 110 KIAS. Anything beyond 10° is limited to 85 KIAS, the top of the white arc, because a deeper flap takes more air load.",
    change: "At 83 KIAS, do the numbers alone tell you to select full flaps?",
    answer: "83 is below the speed limit for additional flap. The limit says what the structure permits. Decide on the setting from the procedure, runway, wind and plan for the landing.",
    find: "flap speed, white arc, maximum flap extended speed, first notch, VFE",
    source: "172SPHAUS-04 Fig 2-1, p. 4-22 · PHAK 6, 8",
  },
  "unmarked": {
    question: "One airplane gains 600 ft per minute at 60 knots groundspeed. Another gains 700 at 80 knots. Starting together, how can the slower one cross a fence one nautical mile ahead higher?",
    why: "It has more time to climb before it gets there. At 60 knots the airplane takes a full minute and gains 600 ft. At 80 knots it takes only 45 seconds and gains 525 ft. After a full minute, though, the faster airplane is higher at 700 ft.",
    change: "Suppose the handbook lists an obstacle speed with flaps 10°. Can you substitute the flaps-up VX?",
    answer: "Use the specified configuration, procedure and speed. The chart assumes its stated flap setting and technique. Changing them changes both the ground roll and the climb.",
    find: "VX versus VY, best rate, best angle, obstacle clearance, climb gradient",
    source: "PHAK 11 · AFH 6 · 172SPHAUS-04 pp. 4-5, 4-19, Fig 5-5",
  },
  "va": {
    question: "Why does burning fuel lower maneuvering speed if it has no effect on wing strength?",
    why: "For the same lift, less weight means more g. A lighter airplane reaches its limit load at a lower speed, so 100 KIAS is below maneuvering speed at 2,550 lb (105) and above it at 1,900 lb (90).",
    change: "At 2,200 lb the 172S maneuvering speed is 98 KIAS. Does flying at 95 KIAS make rapid full rudder reversals safe?",
    answer: "Reversals can build loads beyond those from a single input. Combined inputs can also overload the aircraft below VA. Use smooth inputs and the handbook’s turbulence guidance.",
    find: "maneuvering speed fuel burn, why VA decreases, lighter airplane, rough air",
    source: "PHAK 5 · 172SPHAUS-04 Fig 2-1, p. 4-5 · FAA SAIB CE-11-17",
  },
  "approach": {
    question: "You’re 50 ft above a short runway at 69 KIAS with full flaps in a 2,550 lb 172S. What will that do to your landing distance?",
    why: "It will stretch it. 69 KIAS is fine for a normal approach, but the short-field chart assumes 61 KIAS at 50 ft. The extra 8 knots carry you farther before touchdown and leave more energy to lose on the ground.",
    change: "If the airspeed stays the same and a headwind dies away, what changes over the runway?",
    answer: "In the new steady condition you have more groundspeed. Even at the same indicated airspeed, the airplane covers more pavement each second. Recheck wind and runway margin. Go around if the approach becomes unstable.",
    find: "short field, too fast on final, landing distance, float, VREF, normal approach speed",
    source: "AFH 9 · 172SPHAUS-04 p. 4-22, Fig 5-11",
  },
  "table": {
    question: "One 172S card says “Normal takeoff, lift nosewheel at 55 KIAS.” Another says “Short field, 56 KIAS at 50 ft.” Why can’t you use the second speed as the cue to lift the nosewheel?",
    why: "The two speeds apply at different points. 55 KIAS is the cue to raise the nose on the runway. 56 KIAS is the speed you should already have at 50 ft on a short-field takeoff with 10° of flap.",
    change: "A 2,550 lb 172S short-field chart gives 61 KIAS at 50 ft with full flaps. Does it describe takeoff or landing?",
    answer: "That is the short-field landing example with full flaps. Read the chart heading, configuration, weight and point along the path before using any speed.",
    find: "speed lookup, takeoff vs landing, rotation speed, obstacle speed, at 50 feet",
    source: "172SPHAUS-04 p. 4-19, Figs 5-5, 5-11",
  },
};
