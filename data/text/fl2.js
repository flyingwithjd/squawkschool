export default {
  sections: [
    { id: "att", label: "Attitude flying · AFH 3", title: "Reading the horizon",
      body: `<p>Straight-and-level flight, turns, climbs and descents are the four fundamentals. Your first job is to notice small changes before the airplane gets far from where you want it.</p>
<p><strong>Set the attitude</strong> using the outside picture. Compare the cowling with the natural horizon for pitch. Compare the wings with it for bank. Pick a distant point ahead as a heading reference, then keep scanning for traffic. A sloping ridge or a cloud bank can give you a false horizon. <span class="src">AFH 3</span></p>
<p>The FAA describes four parts of attitude control. Pitch and bank establish the picture, power changes the energy available and trim relieves steady pressure. Use the controls to hold the attitude while the speed settles. <span class="src">AFH 3</span></p>`,
      viz: [{ type: "controls", opts: { mode: "primary" } }, { type: "sight-picture" }, { type: "trim-pressure" }],
      body2: `<h3>Bring the view inside for a moment</h3>
<p>The attitude indicator should agree with the horizon. The altimeter, heading indicator, vertical speed and airspeed tell you what the airplane is doing. If the nose looks level but altitude is falling, confirm the descent, correct the attitude and check the trend again.</p>
<p>In good visual conditions the FAA suggests keeping about 90% of your attention outside. A quick glance inside answers a specific question, such as “Am I still at 3,500 feet?” Then get back to the horizon and traffic scan. This habit of using both outside and instrument references is called <strong>integrated flight instruction</strong>. <span class="src">AFH 3</span></p>
<h3>Hold the picture. Lighten the load.</h3>
<p>Imagine needing a steady pull to keep the cowling in place. Hold that picture while you add a little <strong>nose-up trim</strong>. The view should stay the same while the pull gets lighter. If you’re pushing, try nose-down trim instead. Ease your grip to check. Keep flying the airplane and trim again as speed, power or configuration changes. <span class="src">AFH 3 · PHAK 6</span></p>`,
      kdr: { k: "The cowling and wings show pitch and bank against the natural horizon. Instruments help confirm the flight path.", d: "In Pass B, the natural horizon rises to your left and vertical speed settles at −300 ft per minute. Which wing is low? Are you holding altitude?", r: "A sloping ridge can look like a level horizon and hide a bank.", codes: ["PA.I.F.K3"] } },
    { id: "turn", label: "Turns · AFH 3", title: "How much room will the turn take?",
      body: `<p>A turn needs a sideways force. Bank the airplane and lift tilts with the wings. The horizontal component bends your path. To stay level, increase total lift enough that the vertical component still supports the airplane.</p>
<h3>Try a right turn</h3>
<ol><li><strong>Look first.</strong> Clear the area and pick a reference for the new heading. Check for traffic throughout the turn.</li>
<li><strong>Roll in.</strong> Apply right aileron and enough right rudder for coordination. The left aileron goes down. That wing makes more lift and drag, so the nose tends to yaw left. This is [[adverse yaw]].</li>
<li><strong>Hold the bank.</strong> Ease the roll input as you reach the bank you want. Adjust rudder for coordination, back pressure for altitude and power as needed for speed. Check the horizon, the ball and the altitude trend.</li>
<li><strong>Roll out.</strong> Start before you reach the desired heading. Half the bank angle is a starting estimate for lead. At 30° of bank, begin about 15° early. In a right turn to 090°, start near 075°. For a left turn to 090°, start near 105°. Coordinate with rudder and ease the added back pressure as the wings level. <span class="src">AFH 3</span></li></ol>`,
      viz: { type: "turn-space" },
      body2: `<p>A shallow turn under about 20° tends to roll out. At a medium bank of about 20–45°, many trainers tend to hold the bank. In a steep turn the outside wing travels farther each second and can develop more lift. This [[overbanking tendency]] may call for slight opposite aileron. <span class="src">AFH 3</span></p>
<h3>Why does a faster airplane turn wider?</h3>
<p>Hold the bank constant in a coordinated level turn. At a higher true airspeed you cover more distance each second <em>and</em> take longer to change heading. In still air at 30° of bank, a 90° turn takes about 13 seconds at 90 KTAS (knots true airspeed) and 17 seconds at 120 KTAS. That’s with bank established, before allowing time to roll in or out.</p>
<p>The [[turn radius]] grows with the square of true airspeed. Divide 120 by 90 and square the result. You get about 1.78, so the faster turn needs 78% more radius. At 30° of bank that’s roughly 2,210 ft instead of 1,240 ft. Double the speed and the [[rate of turn]] halves, so the radius grows to four times its original size.</p>
<p>Now hold speed constant and increase the bank. The sideways force increases, the turn tightens and the heading changes faster. Staying level also takes more lift, which raises the stall speed. <span class="src">PHAK 5-38–5-40</span></p>
<p>Wind changes your path over the ground. On base you’re crossing toward the line that extends out from the runway. The turn onto final should leave you lined up with it. A tailwind on base can carry you past that line before you finish turning. Plan for it early. A steep, skidding correction near the ground risks a stall and spin. If the approach becomes unstable, go around. <span class="src">AFH 5, 9</span></p>`,
      kdr: { k: "At a fixed bank in a coordinated level turn, radius grows with the square of true airspeed.", d: "At 30° of bank, compare 90 and 120 KTAS. Which turn takes longer to change heading by 90°?", r: "A tailwind on base can carry you past final. Skidding to catch the centerline risks a stall and spin.", codes: ["PA.V.B.K3", "PA.V.B.R5"] } },
    { id: "climb", label: "Climbs and descents · AFH 3", title: "Managing a climb, level-off and descent",
      body: `<p><strong>Climb.</strong> Clear the area. Set the climb attitude and recommended power together, using rudder to stay coordinated. In a 172S, expect more right rudder with high power at low speed. Check the airspeed and adjust pitch, then trim as speed settles. Maintain a lookout around the nose.</p>
<p>For the most altitude per minute, use best rate of climb (VY). For the most height over a given horizontal distance in still air, use best angle (VX). At sea level and 2,550 lb with flaps up, the Nav III 172S uses 74 KIAS for VY and 62 KIAS for VX. Check your handbook for altitude and configuration changes. <span class="src">172SPHAUS-04 p. 4-5</span></p>
<p><strong>Lead the level-off.</strong> Say you want to stop climbing at 3,500 ft. The airplane keeps climbing for a moment as the flight path curves back toward level. If you wait for 3,500 ft to start lowering the nose, you’ll overshoot. For a first estimate of how many feet to lead by, take 10% of the climb rate in feet per minute. At 500 fpm, start easing the nose down about 50 ft before the target. For 3,500 ft, that means about 3,450 ft. Adjust for the airplane’s response. Hold altitude as you let the airplane accelerate, set cruise power as you reach the desired speed, check coordination and trim. <span class="src">AFH 3</span></p>
<p><strong>Descend.</strong> Check below and ahead. For a normal constant-speed descent in the same configuration, ease the power back and adjust pitch to keep the speed you want. If you’re descending too rapidly at that speed, add a little power while adjusting pitch to hold speed. Recheck and trim. Begin the return to level flight <em>above</em> the assigned altitude and restore the power needed for level flight. <span class="src">AFH 3, 4</span></p>`,
      viz: { type: "worked", opts: { example: "fl2/climb" } },
      kdr: { k: "For a first estimate of level-off lead in feet, divide the climb rate in feet per minute by ten.", d: "Sketch a 500 fpm climb to 3,500 ft. Mark where the level-off begins and explain why it starts early.", r: "A high nose can hide traffic ahead. Include the view around the nose in your climb scan.", codes: ["PA.I.F.K3"] } },
  ],
  prep: {
    expect: ["Straight-and-level flight using the horizon and a distant reference.", "Medium turns both ways to assigned headings.", "Climbs and descents to an altitude at a target speed."],
    chairfly: ["Talk through a coordinated right turn from 360° to 090°. At 30° of bank, when will you start rolling out?", "Picture the sight line over the nose in a climb. How will you keep checking for traffic?", "Plan a level-off at 3,500 ft from both directions. When will you change power?"],
    mistakes: ["Watching a needle so long that you miss a change outside.", "Holding roll-in pressure after reaching the target bank.", "Trimming again and again while the speed is still changing."],
    debrief: ["How much space was there between the cowling and the horizon?", "What happened to the nose just as you began to bank?", "How would you change the lead on your next level-off?"],
  },
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "att": {
    question: "You turn the yoke to the right. How can you check the roll before you look at the instruments?",
    why: "Compare each wingtip with the horizon. The right wing drops and the left wing rises. That tilt is bank. Look at the nose against a distant point to judge a change in heading.",
    change: "The right wing drops while the cowling rises against the horizon. Can both happen at once?",
    answer: "Yes. Roll and pitch can change together. Try moving the yoke right and back. Watch the wing for bank and the cowling for pitch.",
    find: "wingtip, outside references, roll and pitch, right aileron, cowling",
    source: "AFH 3 · PHAK 6",
  },
  "att/3": {
    question: "You ease a steady pull and the nose drops. What was your hand doing that trim could do for you?",
    why: "Your hand was holding the elevator against a steady force. Establish the attitude and power you want, let the speed settle, then trim away that force while holding the picture steady.",
    change: "You increase power and the airplane speeds up. Should the same trim setting still feel right?",
    answer: "Expect the pressure to change. Airspeed and propeller slipstream affect the forces at the tail. Check attitude and speed, then trim for the new condition.",
    find: "trim pressure, holding back pressure, elevator trim, pitch power trim",
    source: "AFH 3 · PHAK 6",
  },
  "att/2": {
    question: "Can the nose look high while the airplane holds altitude?",
    why: "Yes. Pitch tells you where the nose points. A wing at a positive angle of attack can support level flight with the nose slightly raised. Altitude and vertical speed help confirm the path.",
    change: "The horizon slopes up to your right. Which wing is low if the horizon is reliable?",
    answer: "The right wing. Cross-check bank on the attitude indicator and the direction of the heading change in a coordinated turn.",
    find: "sight picture, visual references, horizon, inside outside scan, integrated flight instruction",
    source: "AFH 3 · PHAK 8",
  },
  "turn": {
    question: "You’ve just made a level turn at 30° of bank in still air. Fly it faster with the same bank. Will you need more room?",
    why: "No. At 30° of bank the turn radius grows from about 1,240 ft to 2,210 ft. The sideways acceleration stays the same. More speed means more time to change heading and more distance covered each second. A small speed increase can use a surprising amount of room.",
    change: "You fly base at your usual airspeed and bank angle, but now you have a tailwind. What happens if you start turning toward final at your usual point?",
    answer: "You can overshoot the extended runway centerline. The turn through the air can stay the same size, but the wind carries you farther across the ground. Allow for the drift early and go around if the approach becomes unstable.",
    find: "turn radius,turn rate,overbanking,rollout lead,base tailwind,speed squared,coordinated turn,turn coordination,turn with rudder",
    source: "PHAK 5 · AFH 3, 9",
  },
  "climb": {
    question: "You’re flying level at 78 knots. Can you climb and descend at that same airspeed? Watch what happens to the flight path when you change power and adjust pitch together.",
    why: "In the first picture you’re using enough power to hold altitude. Add power and adjust pitch to keep 78 knots. The airplane can use the extra power to climb. With less power, keeping the same speed costs altitude. The nose alone won’t tell you which flight path you’re on.",
    change: "You’re descending toward 3,500 ft. Should you start leveling off above or below 3,500 ft?",
    answer: "Above 3,500 ft. You will keep losing height during the transition. Set the power and attitude needed to hold the altitude and check airspeed before trimming.",
    find: "level off lead,climb rate,descent rate,pitch and power,best angle vs best rate,VX vs VY",
    source: "AFH 3, 4",
  },
};
