// V-speeds: what each one means, why it exists, where it is on the dial, and the 172S number with its source.
// C172S NAV III 172SPHAUS §§2–5, including 172SPHAUS-03 pp. 4-5 and 4-19. Different operations use different
// speeds even with the same flap setting. Check the aircraft's actual POH.
const NOTE = `<div class="note cfi">The page numbers here refer to the Cessna 172S NAV III handbook, 172SPHAUS-04. Use the current approved handbook and supplements for your airplane.</div>`;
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
  [V("X"), "Best angle of climb (flaps up)", "62 KIAS at sea level<br>67 KIAS at 10,000 ft", "Not marked", "POH p. 4-5"],
  [V("Y"), "Best rate of climb (flaps up)", "74 KIAS at sea level<br>72 KIAS at 10,000 ft", "Not marked", "POH p. 4-5"],
  [V("R"), "Rotation cue, normal takeoff", "55 KIAS<br>Lift the nosewheel", "Not marked", "POH p. 4-19"],
  [V("G"), "Best glide, still air", "68 KIAS at 2,550 lb, flaps up, propeller windmilling", "Not marked", "POH p. 3-6, Fig 3-1"],
  ["Climb", "Short-field takeoff, flaps 10°", "56 KIAS at 50 ft<br>2,550 lb", "Not marked", "POH Fig 5-5"],
  ["Final", "Normal landing", "60–70 KIAS full flaps<br>65–75 KIAS flaps up", "Not marked", "POH p. 4-22"],
  ["Final", "Short field, full flaps", "61 KIAS at 50 ft<br>2,550 lb", "Not marked", "POH Fig 5-11"],
  ["Balked", "Go-around climb, flaps 20°, maximum power", "60 KIAS", "Not marked", "POH p. 4-23"],
];
const TABLE = `<div class="vsref" data-noterms role="table" aria-label="172S V-speeds"><div class="r h" role="row"><span role="columnheader">Speed</span><span role="columnheader">Meaning</span><span role="columnheader">172S value</span><span role="columnheader">On the dial · source</span></div>
${ROWS.map(([sym, mean, val, where, src]) => `<div class="r" role="row"><span class="sym" role="rowheader">${sym}</span><span class="mean" role="cell">${mean}</span><span class="val" role="cell">${val}</span><span class="where" role="cell">${where}<span class="src">C172S ${src}</span></span></div>`).join("")}</div>`;
export default {
  sections: [
    { id: "dial", label: "V-speeds · 14 CFR 1.2", title: "What can the airspeed dial tell you?",
      first: { more:"Airspeed units and panel differences", text: "The white arc ends at 85. The handbook also lists a flap limit of 110. Which number applies to the flap setting you want?" },
      body: `<p>Each V-speed has a job. ${V("FE")} sets a flap limit. ${V("Y")} tells you how to gain height in the least time. For the definitions, see 14 CFR 1.2. For the numbers, check the airplane’s operating handbook.</p>
<p>Some speeds have a permanent mark on this training dial. Others are performance targets you look up for the flight. Select one of each. The amber pointer is a study aid.</p>`,
      viz: { type: "vspeeds", after: "end", opts: {} },
      body2: `<p>Read the column heading first. <strong>Knots indicated airspeed</strong> (KIAS) is what you see on the dial. <strong>Knots calibrated airspeed</strong> (KCAS) corrects the indication for instrument and position error.</p>
<p>The difference matters at low speed. At maximum weight, wings level with power off and full flaps, the chart gives the same stall as about 40 KIAS and 48 KCAS. Use the indicated value, 40, to find the bottom of the white arc. The 48 on the green arc is a different number. It’s indicated speed with flaps up.</p>
<p>A glass panel can add speed bugs to a colored tape. On this NAV III the G1000 also shows a low-speed red band from 20 to 40 KIAS. <span class="src">C172S POH 1, Fig 2-2, 5-3</span></p>${NOTE}`,
      kdr: { k: "The 172S dial reads KIAS. KCAS corrects that reading for instrument and position errors.", d: "Point to the two stall references on the dial. What flap setting does each assume?", r: "Mistaking the full-flap stall speed in KCAS for a dial reading puts you on the wrong arc.", codes: ["PA.I.F.K1", "PA.I.G.K1h"] } },
    { id: "marked", label: "Markings · POH Fig 2-2", title: "The speeds painted on the dial",
      first: { more: "Arc limits, stall speeds and airspeed units", text: `Which flap setting could this example 172S use at 90 KIAS? The white arc shows one limit. The handbook lists another for 10°.` },
      body: `<p>Read the dial from slow to fast.</p>
<ul><li><strong>White begins at 40 KIAS.</strong> ${V("S0")} is the landing-configuration stall reference at maximum weight.</li>
<li><strong>Green begins at 48 KIAS.</strong> This is ${V("S1")} for this 172S with flaps up, maximum weight and forward CG.</li>
<li><strong>White ends at 85 KIAS.</strong> This ${V("FE")} applies beyond 10° of flap. The limit for 10° is 110 KIAS. At 90 KIAS you’re below the limit for 10°. Slow below 85 before adding more.</li>
<li><strong>Green ends at 129 KIAS.</strong> Above ${V("NO")}, maximum structural cruising speed, the yellow arc calls for smooth air and caution.</li>
<li><strong>Red line at 163 KIAS.</strong> ${V("NE")} is the never-exceed speed in any operation.</li></ul>
<p class="src">C172S POH Fig 2-1, 2-2, Sec 4 · PHAK 8</p>`,
      viz: [{ type: "vspeeds", opts: { focus: "vfe" } }, { type: "stall-arc" }],
      body2: `<h3>Can you stall inside the green arc?</h3><p>Yes. In a coordinated level turn at 60° of bank, the wing must produce twice the airplane’s weight in lift. That brings the wing to its critical angle of attack at a higher airspeed. Compare two columns in our example 172S stall chart at 2,550 lb with the CG at the forward limit, flaps up and power off. The stall speed rises from about <strong>48 KIAS</strong> wings level to <strong>68 KIAS</strong> at 60° of bank. The load matters. A bank angle alone won’t tell you the stall speed.</p>
<p>A gust can also add load abruptly. Even inside the green arc, the handbook may call for a lower speed in rough air. <span class="src">PHAK 5, 8 · 172SPHAUS-04 Fig 5-3, p. 4-5</span></p>`,
      kdr: { k: "On this 172S, the white arc ends at the full-flap limit. The first 10° has a higher limit.", d: "Select 83 kt on the dial. How many knots below each flap limit is that?", r: "A steep level turn can raise stall speed well into the green arc.", codes: ["PA.I.F.K1", "PA.I.F.R2", "PA.I.G.K1h"] } },
    { id: "unmarked", label: "Climb and glide · POH Sec 3, 4", title: "Higher at the fence or higher after a minute?",
      first: { more: "Climb, glide, rotation and maneuvering speeds", text: `Two airplanes start together. One is higher when it reaches the fence. The other is higher after a minute. How can both be true?` },
      body: `<p><strong>Best angle, ${V("X")}.</strong> In still air you gain the most height per horizontal mile. The steeper climb can take longer to reach the fence.</p>
<p><strong>Best rate, ${V("Y")}.</strong> You gain the most height per minute. You may cover more distance in that minute.</p>
<p>In the illustration, compare the airplanes first at the fence, then after one minute. The speeds are round numbers for practice. For a departure with an obstacle, use the actual procedure and performance chart. In this 172S the maximum-weight short-field takeoff chart assumes 10° of flap and 56 KIAS at 50 ft. That is a different configuration from the flaps-up climb below. <span class="src">PHAK 11 · AFH 6 · C172S POH 4, 5</span></p>`,
      viz: { type: "climbcompare", opts: {} },
      body2: `<h3>Where the numbers come from</h3>
<p>At 2,550 lb with flaps up, compare sea level with 10,000 ft. ${V("X")} rises from 62 to 67 KIAS while ${V("Y")} falls from 74 to 72. These are the best angle and best rate entries on page 4-5.</p>
<p><strong>Normal climb-out.</strong> In this 172S NAV III handbook (172SPHAUS), the normal takeoff checklist on page 4-19 gives 70–80 KIAS. The summary on page 4-5 lists 75–85 KIAS. If references differ, check the current approved handbook and supplements for your airplane and resolve the difference with your instructor before flight.</p>
<p><strong>Enroute climb.</strong> The checklist on page 4-19 gives 70–85 KIAS. The expanded procedure on page 4-32 describes 75–85 KIAS for a normal climb to balance performance, visibility and engine cooling.</p>
<p><strong>On the roll</strong>, the normal takeoff checklist calls for lifting the nosewheel at 55 KIAS. That’s the rotation cue. The main wheels may still be on the runway.</p>
<p><strong>Power lost just after takeoff?</strong> This example’s emergency checklist specifies 70 KIAS flaps up or 65 KIAS with flaps 10° through full. Use the checklist for that phase. For a power loss in cruise, the in-flight checklist calls for 68 KIAS. That’s the speed on the maximum-glide chart for still air, flaps up and propeller windmilling. [[VG]] is common shorthand for best glide.</p>
<p class="src">C172S POH pp. 3-5, 3-6, Fig 3-1, pp. 4-5, 4-19, 4-32 · 14 CFR 1.2</p>`,
      kdr: { k: "In still air, VX gives the most height per horizontal mile. VY gives the most height per minute.", d: "Compare the two climbs at the fence. How far apart are the crossing times and heights?", r: "The 172S short-field takeoff chart assumes 10° of flap. Substituting flaps-up VX can spoil the obstacle clearance estimate.", codes: ["PA.I.F.K1", "PA.IV.A.S9", "PA.IV.C.S10", "PA.IX.B.S1"] } },
    { id: "va", label: "Maneuvering speed · PHAK Ch 5", title: "Why maneuvering speed drops when you are lighter",
      body: `<p>You’ve burned fuel on a long trip and the ride becomes rough. Is the departure value for ${V("A")} still appropriate? <strong>The lighter airplane has a lower maneuvering speed.</strong> The top of the green arc stays put. It marks ${V("NO")}, the maximum structural cruising speed. Look up ${V("A")} for your weight.</p>
<p>Picture a single pull from level flight in smooth air. Divide lift by weight to find the load factor. With 5,100 lb of lift and 2,550 lb of weight, the load factor is 2 g. At 1,900 lb the same lift gives almost 2.7 g. The lighter airplane can reach its load limit at a lower speed.</p>
<p>Compare the 172S normal-category values at 2,550, 2,200 and 1,900 lb. This airplane’s maximum recommended speeds for turbulent air happen to match. Look up the turbulence guidance for your airplane and current weight. <span class="src">PHAK 5, 8 · C172S POH Fig 2-1, p. 4-5</span></p>`,
      viz: { type: "speeds", opts: { mode: "load" } },
      body2: `<p>Use smooth controls at all speeds. Full or abrupt inputs above ${V("A")} risk damage. Even below it, rapid reversals or combined full inputs can overload the structure. <span class="src">PHAK 5 · FAA SAIB CE-11-17 · C172S POH 2, 4</span></p>`,
      kdr: { k: "The same lift produces more g at a lighter weight, so maneuvering speed drops as fuel burns.", d: "Keep lift at 5,100 lb. Compare load factor and maneuvering speed at 2,550 and 1,900 lb.", r: "Even below maneuvering speed, rapid reversals or simultaneous full control inputs can overload the airplane.", codes: ["PA.I.F.K1", "PA.V.A.K2c"] } },
    { id: "approach", label: "Approach · AFH Ch 9", title: "Which speed belongs on final?",
      first: { more:"Approach targets, gusts and other airplanes", text: "You cross 50 feet at 69 knots indicated with full flaps. The normal range looks good. Can you count on the short-field landing distance?" },
      body: `<p>For a normal approach the example 172S handbook calls for <strong>60–70 KIAS</strong> with full flaps or <strong>65–75 KIAS</strong> with flaps up. For a short field, the maximum-weight chart assumes <strong>61 KIAS at 50 ft</strong> with full flaps.</p>
<p>At 69 KIAS you’re 8 knots fast for the short-field chart. You may float past the intended touchdown point. If the approach becomes unstable, go around. <span class="src">C172S POH p. 4-22, Fig 5-11 · AFH 9</span></p>
<p>Why does a little extra speed matter? At the same weight, 10% more <strong>groundspeed at touchdown</strong> means 21% more horizontal kinetic energy to lose. Square the speed ratio to see why (1.1 × 1.1 = 1.21). Use the handbook for landing distance. Braking and runway conditions matter too. <span class="src">PHAK 11 · AFH 9</span></p>`,
      viz: { type: "speeds", opts: { mode: "final" } },
      body2: `<h3>Choose a target before the turn</h3>
<p>In gusty air, follow aircraft guidance. A common technique in the AFH adds half the difference between gust and steady speed. With wind at 12 gusting 20 kt, the spread is 8 kt. Half is 4 kt. Account for the longer landing this may require.</p>
<p>The private pilot ACS evaluates the published approach speed with gust correction and a +10/−5 kt tolerance. The tolerance is an assessment standard. Aim for your briefed target. Only if the manufacturer supplies no approach speed does the ACS use a fallback of no more than 1.3 times ${V("S0")} before gust correction.</p>
<p>[[VREF]] means reference landing speed. This 172S gives speeds by procedure. For a balked landing its separate climb speed is 60 KIAS at maximum power with 20° of flap. Follow the full go-around sequence. <span class="src">C172S POH 4 · AFH 9 · ACS PA.IV.B.S7, PA.IV.D.S7</span></p>
<details><summary>What if the next airplane is a twin or a retractable?</summary>
<p>The blue line on a conventional light twin marks [[VYSE]], best rate with one engine inoperative. Even the best rate can be a descent. A lower red radial marks [[VMC|VMC (speed)]], the minimum speed for maintaining control after a sudden critical loss of thrust under specified conditions.</p>
<p>[[VLE]] limits speed with the gear extended. [[VLO]] limits speed while operating the gear. Check for separate extension and retraction values. <span class="src">14 CFR 1.2, 23.2135 · AFH 13 · PHAK 7, 8</span></p></details>`,
      kdr: { k: "At 2,550 lb with full flaps, this 172S short-field landing chart assumes 61 KIAS at 50 ft.", d: "Compare 69 KIAS with the normal full-flap range. How far above the short-field target is it?", r: "Extra speed can prolong the float and leave less runway to stop, even when the aiming point looks right.", codes: ["PA.IV.B.S7", "PA.IV.D.S7"] } },
    { id: "table", label: "Reference · C172S POH 2, 3, 4, 5", title: "V-speed reference table",
      body: `<p>Choose the procedure and check the flap setting. These examples use a 172S NAV III at 2,550 lb unless another weight is given. The best angle and best rate rows use flaps up. The short-field and go-around rows use different settings.</p>${TABLE}`,
      body2: `${NOTE}`,
      viz: { type: "worked", opts: { example: "vs1/table" } },
      kdr: { k: "The 172S short-field takeoff chart gives a speed at 50 ft. The normal rotation cue applies on the runway.", d: "Compare both short-field rows for this 2,550 lb 172S. Which uses more flap and a higher speed at 50 ft?", r: "A speed from another 172 model can look familiar. Match the handbook and supplements to your airplane.", codes: ["PA.I.F.K1"] } },
  ],
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "dial": {
    initial: {focus:"vs0"},
    question: "How can 40 and 48 knots describe the same wings-level stall?",
    why: "The example 172S stall chart gives both indicated and calibrated speed. With full flaps at maximum weight, the chart gives about 40 KIAS or 48 KCAS. Instrument and position errors account for the difference. The dial reads indicated speed.",
    change: "Now someone points to 48 on the green arc. Is that the same 48?",
    answer: "That 48 is indicated. It marks the flaps-up reference at maximum weight and forward CG. The 48 calibrated value in the example describes the landing configuration.",
    find: "kias vs kcas, airspeed markings, white arc, indicated versus calibrated",
    source: "C172S POH 1, 2, 5 · PHAK 8",
    // Specific questions can start on a particular part of the instrument.
    // Keep the prompt still while a student explores the other markings.
    topics: {
      yel: {
        question: "At 146 KIAS the needle is below the red line. What else matters?",
        why: "It’s in the yellow arc. A gust could raise the load on the wings very quickly at this speed. The 172S handbook allows this range only in smooth air and with caution.",
        change: "At 2,200 lb you slow to 110 KIAS, well inside the green arc. Are you below the recommended maximum for turbulent air?",
        answer: "No. Set 2,200 lb. The blue study marker moves to 98 KIAS, leaving 110 above the recommendation. Check the weight and the handbook as well as the color.",
        find: "yellow arc,yellow band,caution range,yellow airspeed markings,yellow airspeed indicator,turbulence speed",
        source: "C172S POH 2, 4 · PHAK 8",
      },
      vno: {
        question: "What changes when you lighten the 172S, the green arc or the blue marker?",
        why: "The top of the green arc stays at 129 KIAS. The blue study marker shows the handbook’s maximum recommended speed for turbulent air. At a lighter weight the same extra lift can produce a larger change in load factor.",
        change: "At 1,900 lb with 100 KIAS indicated, which side of the blue marker are you on?",
        answer: "You’re 10 knots above the 90 KIAS recommendation even though the needle is in the green. The marker is a study aid. Look up the recommendation for the airplane you fly.",
        find: "VNO,V NO,green arc,normal operating range,maximum structural cruising speed,green arc top,turbulent air penetration speed",
        source: "C172S POH 2, 4 · PHAK 5, 8",
      },
      vne: {
        question: "Can smooth air move the red line?",
        why: "No. Smooth air is a condition for using the yellow range with caution. The never-exceed speed still applies, including during a descent. Leave room to catch an increase in speed.",
        change: "The limitations table shows both 160 and 163 knots. Which number belongs on this dial?",
        answer: "163 KIAS. The other column is calibrated airspeed. Read the column heading before you compare the handbook with the instrument.",
        find: "VNE,V NE,red line,never exceed speed,red radial line,redline on airspeed",
        source: "C172S POH 2 · PHAK 8",
      },
      vfe: {
        question: "Why does the flap limit move beyond the white arc when you select 10°?",
        why: "The painted arc ends at the full-flap limit. This 172S permits the first 10° up to 110 KIAS. The smaller deflection puts a different load on the flap.",
        change: "You have 10° selected at 95 KIAS. Can you move to 20° at this speed?",
        answer: "No. Any setting past 10° uses the lower limit, 85 KIAS. A speed that permits the first notch can be too high for the next one.",
        find: "VFE,V FE,white arc,flap operating range,maximum flap extended speed,white arc top,flap limit",
        source: "C172S POH 2, 4 · PHAK 8",
      },
      vs0: {
        question: "Why does the white arc start below the green arc?",
        why: "With landing flaps, the wing can produce the required lift at a lower speed. Compare the lower ends of the arcs. This 172S marks 40 KIAS for the landing configuration and 48 KIAS with flaps up.",
        change: "With full flaps, does a reading just above 40 KIAS guarantee a margin against a stall in a turn?",
        answer: "No. The marking uses specified conditions. Increasing load factor raises stall speed. The wing can reach its critical angle of attack even with the needle in a colored arc.",
        find: "VS0,VSO,V S0,white arc bottom,stall speed landing configuration,full flap stall",
        source: "C172S POH 2, 5 · PHAK 5, 8",
      },
      vs1: {
        question: "Can this 172S stall above the start of its green arc?",
        why: "Yes. The 48 KIAS marking is a reference with flaps up under specific conditions. Pulling to hold altitude in a bank increases load factor and brings the wing to its critical angle of attack at a higher speed.",
        change: "Suppose you unload the wing while keeping the bank. Does bank angle alone set the stall speed?",
        answer: "No. The level-turn chart assumes the pilot is maintaining altitude. The load on the wing matters. Check the assumptions before carrying a chart value into a different maneuver.",
        find: "VS1,V S1,green arc bottom,flaps up stall,clean stall speed",
        source: "C172S POH 2, 5 · PHAK 5, 8",
      },
      vx: {
        question: "Would you pick a climb speed by the clock or by the fence ahead?",
        why: "For height in a given horizontal distance, compare where the airplane is at the fence. In still air, VX gives the best climb angle for that configuration. The flaps-up 172S example is 62 KIAS at sea level.",
        change: "Now set 10,000 ft. Why is a single permanent VX mark a poor fit?",
        answer: "The flaps-up value rises to 67 KIAS. For an actual obstacle, use the performance chart and the specified procedure, including flap setting. The obstacle procedure can use a different speed.",
        find: "VX,V X,best angle of climb,best climb angle,altitude per mile",
        source: "C172S POH 4, 5 · PHAK 11 · AFH 6",
      },
      vy: {
        question: "Which climb puts you higher after one minute?",
        why: "Best rate of climb, VY, gives the most altitude per unit of time. The 172S flaps-up example is 74 KIAS at sea level. Compare it with VX, which answers a distance question.",
        change: "Compare the two speeds again at 10,000 ft. Does the gap grow or shrink?",
        answer: "It shrinks. In this example VY falls to 72 KIAS while VX rises to 67 KIAS. The gap narrows from 12 knots to 5.",
        find: "VY,V Y,best rate of climb,best climb rate,altitude per minute",
        source: "C172S POH 4, 5 · PHAK 11 · AFH 6",
      },
      vr: {
        question: "At 55 KIAS on the normal takeoff roll, what should move first?",
        why: "The 172S normal takeoff checklist uses 55 KIAS as the cue to lift the nosewheel. As the nose rises, angle of attack and lift increase. The main wheels can still be on the surface.",
        change: "The short-field chart gives 56 KIAS at 50 ft. Could you use that as a new rotation cue?",
        answer: "No. That speed describes a later point in a different procedure. Check both the configuration and where on the flight path each number applies.",
        find: "VR,V R,rotation speed,lift nosewheel,takeoff rotation,rotate speed",
        source: "C172S POH 4, 5 · AFH 6",
      },
      vg: {
        question: "Does 68 KIAS buy the most time in the air?",
        why: "The maximum-glide chart answers a distance question. Use it to estimate how far the 172S can glide in still air with the propeller windmilling and flaps up. Minimum sink answers the time question.",
        change: "Power fails immediately after takeoff with the flaps up. Is 68 the speed on that checklist?",
        answer: "The example 172S checklist for that phase calls for 70 KIAS with flaps up. Use the procedure for the airplane and phase of flight.",
        find: "VG,V G,best glide speed,maximum glide,glide vs minimum sink,engine out glide speed",
        source: "C172S POH 3 · PHAK 5 · AFH 3",
      },
      va: {
        initial: {compareVA:100},
        question: "Why is 100 KIAS below maneuvering speed on one flight and above it on another?",
        why: "At 2,550 lb the normal-category value is 105 KIAS. At 1,900 lb it’s 90. The lighter airplane needs less lift to reach the same load factor. Check the weight before choosing the number.",
        change: "At 2,200 lb, does flying below 98 KIAS protect you during rapid full control reversals?",
        answer: "No. The design assumption for one abrupt input in one axis doesn’t cover rapid reversals or large combined inputs. Keep control movements smooth.",
        find: "VA,V A,design maneuvering speed,maneuvering speed at different weights,VA by weight",
        source: "C172S POH 2, 4 · PHAK 5",
      },
    },
  },
  "marked/2": {
    question: "How much margin does 68 KIAS give you with wings level and in a 60° bank?",
    why: "In the example chart, 68 KIAS is 20 knots above the wings-level stall speed at 1 G. Holding altitude in a coordinated 60° bank takes 2 G. At that load, the 68 KIAS reading matches the charted stall speed.",
    change: "The pilot eases the pull but keeps the same bank. Does the 2 G figure still apply?",
    answer: "No. Easing the pull reduces the load and angle of attack. With less lift acting upward, the airplane starts to accelerate downward. Bank alone can’t tell you how close the wing is to stalling.",
    find: "stall in the green arc, accelerated stall, stall margin, bank angle, load factor, VS1",
    source: "C172S POH Fig 2-2, 5-3 · PHAK 5, 8"
  },
  "marked": {
    initial: {speed:95},
    question: "At 95 KIAS, why can one flap setting be within limits while another is too fast?",
    why: "Extending the flap changes how the air loads it. The 172S maximum with 10° is 110 KIAS. Beyond 10° it is 85 KIAS. The white arc shows the full-flap limit.",
    change: "At 83 KIAS, do the numbers alone tell you to select full flaps?",
    answer: "83 is below the speed limit for additional flap. The limit says what the structure permits. Decide on the setting from the procedure, runway, wind and plan for the landing.",
    find: "flap speed, white arc, maximum flap extended speed, first notch, VFE",
    source: "C172S POH 2, 4 · PHAK 6, 8",
  },
  "unmarked": {
    question: "How can a slower climb be higher over the fence but lower after one minute?",
    why: "A steeper path gains more height per mile. The airplane may take longer to get to the fence. Best rate gains more height per minute and can cover more ground in that minute.",
    change: "Suppose the handbook lists an obstacle speed with flaps 10°. Can you substitute the flaps-up VX?",
    answer: "Use the specified configuration, procedure and speed. The chart assumes its stated flap setting and technique. Changing them changes both the ground roll and the climb.",
    find: "VX versus VY, best rate, best angle, obstacle clearance, climb gradient",
    source: "PHAK 11 · AFH 6 · C172S POH 4, 5",
  },
  "va": {
    question: "Why does burning fuel lower maneuvering speed if it has no effect on wing strength?",
    why: "For the same lift, less weight means more g. At 100 KIAS, a 2,550 lb 172S is 5 knots below its maneuvering speed. On another flight at 1,900 lb, the same indication puts it 10 knots above that limit.",
    change: "At 2,200 lb the handbook gives 98 KIAS. Does 95 make rapid full rudder reversals safe?",
    answer: "Reversals can build loads beyond those from a single input. Combined inputs can also overload the aircraft below VA. Use smooth inputs and the handbook’s turbulence guidance.",
    find: "maneuvering speed fuel burn, why VA decreases, lighter airplane, rough air",
    source: "PHAK 5 · C172S POH 2, 4 · FAA SAIB CE-11-17",
  },
  "approach": {
    question: "Why can 69 KIAS fit the full-flap range and still spoil the landing-distance calculation?",
    why: "The normal range covers 60–70 KIAS. The short-field distance example assumes 61 KIAS at 50 ft. Extra speed can carry you farther before touchdown and leave more energy to lose on the ground.",
    change: "If the airspeed stays the same and a headwind dies away, what changes over the runway?",
    answer: "In the new steady condition you have more groundspeed. Even at the same indicated airspeed, the airplane covers more pavement each second. Recheck wind and runway margin. Go around if the approach becomes unstable.",
    find: "short field, too fast on final, landing distance, float, VREF, normal approach speed",
    source: "AFH 9 · C172S POH 4, 5",
  },
  "table": {
    question: "Which two numbers in the table are most easily confused on a short-field takeoff?",
    why: "The normal takeoff cue is to raise the nose at 55 KIAS. At 2,550 lb with 10° of flap, the short-field chart uses 56 KIAS at 50 ft. One describes a control action and the other a condition in flight.",
    change: "You find 61 KIAS at 50 ft in another chart. Which phase does it describe?",
    answer: "That is the short-field landing example with full flaps. Read the chart heading, configuration, weight and point along the path before using any speed.",
    find: "speed lookup, takeoff vs landing, rotation speed, obstacle speed, at 50 feet",
    source: "C172S POH 4, 5",
  },
};
