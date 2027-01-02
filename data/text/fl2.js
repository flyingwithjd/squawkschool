export default {
  sections: [
    { id: "energy", label: "Energy management · AFH 4", title: "Energy management",
      body: `<p>An airplane stores energy in two forms: <strong>altitude</strong> and <strong>airspeed</strong>. Together they make up its total energy. Thrust adds energy and drag removes it. <span class="src">AFH 4</span></p>
<ul><li><strong>The throttle controls total energy.</strong> Set thrust above drag and the total grows. Set it below drag and the total shrinks.</li>
<li><strong>The elevator controls how that energy is split.</strong> Pull back to trade speed for altitude. Push forward to trade altitude for speed.</li></ul>
<p>Neither control owns altitude or airspeed by itself. You use them together: the throttle sets how much energy you have, and the elevator decides where it goes. <span class="src">AFH 4</span></p>
<h3>Diagnosing an error</h3>
<p>Read altitude and airspeed together and compare both with your targets.</p>
<ul><li><strong>Same direction means a total energy error.</strong> Fix it with the throttle.</li>
<li><strong>Opposite directions mean a distribution error.</strong> You have about the right total in the wrong split. Fix it with the elevator. <span class="src">AFH 4</span></li></ul>
<h3>Correcting each combination</h3>
<ul><li><strong>High and fast:</strong> reduce throttle. Ease back gradually to slow down, then descend.</li>
<li><strong>Low and slow:</strong> add throttle. Ease forward gradually to regain speed, then climb.</li>
<li><strong>High and slow:</strong> push forward and leave the throttle alone. You descend and accelerate together.</li>
<li><strong>Low and fast:</strong> pull back and leave the throttle alone. You climb and slow down together. <span class="src">AFH 4</span></li></ul>
<p>When only one reading is off, use both controls. Low but on speed, add throttle and ease back. Fast but on altitude, reduce throttle and ease back. Once you’re back on target, reset power and trim. <span class="src">AFH 4</span></p>
<h3>The usual mistakes</h3>
<p><strong>Fixing altitude without looking at speed.</strong> Pulling back when you’re low and slow buys a moment of height with speed you can’t spare. Pushing down when you’re high and fast only turns extra height into extra speed.</p>
<p><strong>Letting it get very slow.</strong> Deep in the <a href="/lesson/gl3/drag">region of reversed command</a>, induced drag can be so high that even full throttle leaves nothing to spare. The way out is to lower the nose to cut drag and gain speed, with full throttle in. Don’t pull up. Once speed builds, climb. Close to the ground there may not be room, so catch these errors early. <span class="src">AFH 4</span></p>`,
      viz: {"type":"skill","opts":{"id":"energy-map"}},
      kdr: {"k":"The throttle controls total energy. The elevator splits it between altitude and airspeed.","d":"You’re 100 ft low and 10 kt fast. Name the type of error and the control that fixes it.","r":"Pulling back when low and slow trades away the speed you need.","codes":["PA.I.F.K3","PA.IV.B.K1","PA.VII.A.R1"]} },


    { id: "att", label: "Attitude flying · AFH 3", title: "Attitude flying and straight-and-level flight",
      body: `<p>Straight-and-level flight, turns, climbs and descents are the four fundamentals. Your first job is to notice small changes before the airplane gets far from where you want it.</p>
<p><strong>Set the attitude</strong> using the outside picture. Compare the cowling with the natural horizon for pitch. Compare the wings with it for bank. Pick a distant point ahead as a heading reference, then keep scanning for traffic. A sloping ridge or a cloud bank can give you a false horizon. <span class="src">AFH 3</span></p>
<p>The FAA describes four parts of attitude control. Pitch and bank establish the picture, power changes the energy available and trim relieves steady pressure. Use the controls to hold the attitude while the speed settles. <span class="src">AFH 3</span></p>`,
      viz: [{ type: "controls", opts: { mode: "primary" } }, { type: "sight-picture" }, { type: "trim-pressure" }],
      body2: `<h3>Bring the view inside for a moment</h3>
<p>The attitude indicator should agree with the horizon. The altimeter, heading indicator, vertical speed and airspeed tell you what the airplane is doing. If the nose looks level but altitude is falling, confirm the descent, correct the attitude and check the trend again.</p>
<p>In good visual conditions the FAA suggests keeping about 90% of your attention outside. A quick glance inside answers a specific question, such as “Am I still at 3,500 feet?” Then get back to the horizon and traffic scan. This habit of using both outside and instrument references is called <strong>integrated flight instruction</strong>. <span class="src">AFH 3</span></p>
<h3>Hold the picture. Lighten the load.</h3>
<p>Imagine needing a steady pull to keep the cowling in place. Hold that picture while you add a little <strong>nose-up trim</strong>. The view should stay the same while the pull gets lighter. If you’re pushing, try nose-down trim instead. Ease your grip to check. Wait until speed settles before the final trim, or you’ll soon be holding pressure again. Retrim whenever speed, power or configuration changes. <span class="src">AFH 3 · PHAK 6</span></p>`,
      kdr: { k: "The cowling and wings show pitch and bank against the natural horizon. Instruments help confirm the flight path.", d: "In Pass B, the natural horizon rises to your left and vertical speed settles at −300 ft per minute. Which wing is low? Are you holding altitude?", r: "A sloping ridge can look like a level horizon and hide a bank.", codes: ["PA.I.F.K3"] } },
    { id: "turn", label: "Turns · AFH 3", title: "Flying coordinated turns",
      body: `<p>Banking tilts lift, and the horizontal part of lift turns the airplane. Add back pressure so the vertical part still supports the weight, as in <a href="/lesson/gl3/load">load factor in turns</a>.</p>
<h3>Flying a right turn</h3>
<ol><li><strong>Look first.</strong> Clear the area and pick a reference for the new heading. Check for traffic throughout the turn.</li>
<li><strong>Roll in.</strong> Apply right aileron and enough right rudder for coordination. The left aileron goes down. That wing makes more lift and drag, so the nose tends to yaw left. This is [[adverse yaw]].</li>
<li><strong>Hold the bank.</strong> Ease the roll input as you reach the bank you want. Adjust rudder for coordination, back pressure for altitude and power as needed for speed. Watch the horizon and the altitude trend. Keep the ball under the turn coordinator centered. If it slides to one side, press the rudder pedal on that side: “step on the ball.”</li>
<li><strong>Roll out.</strong> Start before you reach the desired heading. Half the bank angle is a starting estimate for lead. At 30° of bank, begin about 15° early. In a right turn to 090°, start near 075°. For a left turn to 090°, start near 105°. Coordinate with rudder and ease the added back pressure as the wings level. <span class="src">AFH 3 · PHAK 8</span></li></ol>`,
      viz: { type: "turn-space" },
      body2: `<p>A shallow turn under about 20° tends to roll out. At a medium bank of about 20–45°, many trainers tend to hold the bank. In a steep turn the outside wing travels farther each second and can develop more lift. This [[overbanking tendency]] may call for slight opposite aileron. <span class="src">AFH 3</span></p>
<h3>Turn radius and rate</h3>
<p>Hold the bank constant in a coordinated level turn. At a higher true airspeed you cover more distance each second <em>and</em> take longer to change heading. In still air at 30° of bank, a 90° turn takes about 13 seconds at 90 KTAS (knots true airspeed) and 17 seconds at 120 KTAS.</p>
<p>The [[turn radius]] grows with the square of true airspeed. Divide 120 by 90 and square the result. You get about 1.78, so the faster turn needs 78% more radius. At 30° of bank that’s roughly 2,210 ft instead of 1,240 ft. Double the speed and the [[rate of turn]] halves, so the radius grows to four times its original size.</p>
<p>Now hold speed constant and increase the bank. The sideways force increases, the turn tightens and the heading changes faster. Staying level takes more lift, which raises stall speed. <span class="src">PHAK 5-38–5-40</span></p>
<p>Wind carries the whole turn across the ground. A tailwind as you turn to line up with a runway can push you past the centerline, so start that turn earlier. <span class="src">AFH 5, 7</span></p>`,
      kdr: { k: "At a fixed bank in a coordinated level turn, radius grows with the square of true airspeed.", d: "At 30° of bank, compare 90 and 120 KTAS. Which turn takes longer to change heading by 90°?", r: "A faster turn at the same bank needs much more room. Plan for it before you need a steep correction.", codes: ["PA.V.B.K3", "PA.V.B.R5"] } },
    { id: "climb", label: "Climbs and descents · AFH 3", title: "Managing a climb, level-off and descent",
      body: `<p><strong>Climb.</strong> Clear the area. Raise the nose to the climb attitude and apply full power together, adding right rudder to stay coordinated. Adjust pitch to hold climb speed, then trim. Maintain a lookout around the nose.</p>
<p>Use the <a href="/lesson/vs1/unmarked">climb speeds</a> for the job: in the 172S at sea level, 74 KIAS for best rate (VY) or 62 KIAS for best angle (VX). <span class="src">172SPHAUS-04 p. 4-5</span></p>
<p><strong>Lead the level-off.</strong> Say you want to stop climbing at 3,500 ft. The airplane keeps climbing for a moment as the flight path curves back toward level. For a first estimate of how many feet to lead by, take 10% of the climb rate in feet per minute. At 500 fpm, start easing the nose down about 50 ft before the target. For 3,500 ft, that means about 3,450 ft. Hold altitude as you let the airplane accelerate, set cruise power as you reach the desired speed, check coordination and trim. <span class="src">AFH 3</span></p>
<p><strong>Descend.</strong> Clear the area below and ahead. For a normal constant-speed descent in the same configuration, ease the power back and adjust pitch to keep the speed you want. If you’re descending too rapidly at that speed, add a little power while adjusting pitch to hold speed. Then retrim. Begin leveling off <em>above</em> the target altitude, adding cruise power as you raise the nose to the level attitude. <span class="src">AFH 3, 4</span></p>
<p>Power and pitch work as a pair. <a href="/lesson/fl2/energy">Energy management</a> explains why and shows how to fix altitude and speed errors together.</p>`,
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
  "energy": {
  "question": "You’re below your target altitude and slower than your target speed. What happens if you just pull back?",
  "why": "You gain a little altitude and get even slower. Being low and slow means you’re short of total energy, and the elevator can only move energy around. Add throttle to replace what’s missing.",
  "change": "Now you’re just as low, but faster than your target speed. What changes?",
  "answer": "Pull back and leave the throttle set. Your total energy is about right, so trading the extra speed for altitude fixes both errors at once.",
  "find": "energy management,total energy,energy state,pitch and power,pitch for airspeed,power for altitude,high and fast,low and slow,high and slow,low and fast,throttle and elevator,trade speed for altitude,energy error",
  "source": "AFH 4"
},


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
    why: "It was holding the elevator against a steady force. Set the attitude and power you want, let the speed settle, then trim away that force while holding the picture steady.",
    change: "You increase power and the airplane speeds up. Should the same trim setting still feel right?",
    answer: "Expect the pressure to change. Airspeed and propeller slipstream affect the forces at the tail. Check attitude and speed, then trim for the new condition.",
    find: "trim pressure, holding back pressure, elevator trim, pitch power trim",
    source: "AFH 3 · PHAK 6",
  },
  "att/2": {
    question: "The nose sits slightly above the horizon. How do you know whether the airplane is holding altitude?",
    why: "Glance at the altimeter and vertical speed indicator. Pitch tells you only where the nose points, and a wing at a positive angle of attack can hold level flight with the nose slightly raised.",
    change: "The horizon slopes up to your right. Which wing is low if the horizon is reliable?",
    answer: "The right wing. Cross-check bank on the attitude indicator and the direction of the heading change in a coordinated turn.",
    find: "sight picture, visual references, horizon, inside outside scan, integrated flight instruction",
    source: "AFH 3 · PHAK 8",
  },
  "turn": {
    question: "You make a level turn at 90 knots, then repeat it at 120 knots with the same 30° bank. How much more room do you need, and why?",
    why: "About 78% more radius, from roughly 1,240 ft to 2,210 ft. You cover more ground each second, and at the same bank your heading also changes more slowly. Together those make radius grow with the square of speed.",
    change: "You start a turn toward the runway at your usual point, but today the wind is behind you. What happens to your path over the ground?",
    answer: "The wind carries you past the extended centerline. The turn through the air is the same size, but the air itself is moving. Start the turn earlier to allow for the drift.",
    find: "turn radius,turn rate,overbanking,rollout lead,base tailwind,speed squared,coordinated turn,turn coordination,turn with rudder",
    source: "PHAK 5 · AFH 3, 9",
  },
  "climb": {
    question: "You’re flying level at 78 knots. What happens to the flight path if you change power and adjust pitch to keep 78 knots?",
    why: "More power gives a climb and less power gives a descent. The extra power goes into gaining altitude. With less power, the airplane gives up altitude to hold the same speed. Airspeed alone can’t tell you which path you’re on.",
    change: "You’re descending toward 3,500 ft. Should you start leveling off above or below 3,500 ft?",
    answer: "Above 3,500 ft. You will keep losing height during the transition. Set the power and attitude needed to hold the altitude and check airspeed before trimming.",
    find: "level off lead,climb rate,descent rate,pitch and power,best angle vs best rate,VX vs VY",
    source: "AFH 3, 4",
  },
};
