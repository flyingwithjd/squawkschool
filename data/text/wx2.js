export default {
  sections: [
    { id: "wca", label: "Wind triangle · PHAK 16", title: "Wind correction angle and the wind triangle",
      body: `<p>Pick two landmarks on a northbound line. A wind from the right pushes you left. To fly a course through both points, aim a little right of north. The airplane’s <strong>heading</strong> is where the nose points. Its [[track]] shows where it actually goes over the ground.</p>
<p>The difference you plan between course and heading is the [[wind correction angle|WCA]]. In the triangle, the white line shows motion through the air and the amber line adds the wind. The blue result is your ground track and speed. <span class="src">PHAK 16</span></p>`,
      body2: `<p><strong>How much correction?</strong> At 100 kt true airspeed in a direct crosswind of 10 kt, the nose must point far enough into the wind to move through the air at 10 kt sideways across your intended course. For small angles, estimate 60 × crosswind ÷ [[TAS]] in degrees. Here that gives 6°. For the exact angle use inverse sine of the ratio (about 5.7°), or solve the wind triangle on your flight computer.</p>
<p>Slow down and the same wind takes a bigger bite out of your airspeed. You need more crab. Compare actual landmarks or ground track against your plan and adjust for the wind you find. <span class="src">PHAK 16</span></p>`,
      viz: { type: "xwind", opts: { mode: "wca", rwy: 360, wind: 60, kt: 20 } },
      kdr: { k: "Wind correction and groundspeed.", d: "Hold a ground track by crabbing.", r: "Drifting off course.", codes: ["PA.III.B.S3", "PA.I.C.K3b"] } },
    { id: "crab", label: "Crab vs slip · AFH 9", title: "Tracking final and aligning the wheels",
      body: `<p>On final, look for two things. <strong>Are you drifting across the runway? Do the wheels point down it?</strong> A steady crab can solve the first problem while leaving the second one for touchdown.</p>
<p>With a crosswind from the right, you can track final with the wings level and the nose pointed right. In a wing-low [[sideslip]], lower the right wing enough to stop drift. Use left rudder as needed to align the nose with the runway. <span class="src">AFH 9</span></p>`,
      body2: `<p>The FAA recommends wing-low in most cases. One common technique is to crab on final and transition smoothly to wing-low before the roundout. Keeping a crab until the last moment demands precise timing to remove it before touchdown.</p>
<p><strong>As speed drops,</strong> control effectiveness decreases. Keep adjusting aileron into the wind and rudder for alignment. With the wing-low method the upwind main normally touches first. Maintain directional control and wind correction through rollout. If you can’t stop drift and stay aligned, go around and find a more favorable runway. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "crab" } },
      kdr: { k: "Crosswind approach techniques.", d: "Touch down aligned with no drift.", r: "Side loads on touchdown; loss of control.", codes: ["PA.IV.B.K3", "PA.IV.B.R1"] } },
    { id: "pat", label: "Drift in the pattern · AFH 7, 8", title: "Correcting for drift in the pattern",
      body: `<p>In the pattern, <strong>one steady wind</strong> can push you along one leg, slow you on another and blow you sideways on the next. On the practice rectangle, wind from 270° blows toward the east. Compare the two north–south legs. Crab toward the west on both. Which turn of the nose is that when you’re southbound?</p>
<p>For the same ground radius at the same airspeed, a faster groundspeed calls for more bank in a coordinated turn. Slow down over the ground and you need less bank. Look for the wider spacing of the five-second dots. <span class="src">AFH 7</span></p>`,
      body2: `<p><strong>Carry that picture into the pattern.</strong> With a tailwind on base you’ll reach the final approach course sooner. Plan an earlier turn, keep it coordinated and allow for traffic. If you would have to force the turn or can’t stabilize on final, go around. Skidding around the corner with extra inside rudder risks a stall and spin close to the ground. <span class="src">AFH 5, 8, 9</span></p>`,
      viz: { type: "groundref", opts: { mode: "rect" } },
      kdr: { k: "Wind drift correction in the pattern.", d: "Fly a rectangular track around the runway.", r: "Overshooting final; steep turns low.", codes: ["PA.III.B.S3", "PA.III.B.R2"] } },
  ],
};

export const reasoning = {
  "wca": {
    initial: {from:90},
    question: "Why can a direct crosswind make the trip take a little longer even after you cancel all the drift?",
    why: "Some of your motion through the air has to carry you upwind. That leaves a little less forward speed along the course. Check the blue side of the wind triangle against the white one.",
    change: "At 100 kt TAS, how fast are you tracking directly across a 20 kt wind?",
    answer: "About 98 kt over the ground. The right triangle has a 100 kt hypotenuse, a 20 kt crosswind side and a forward side just under 100 kt.",
    find: "crab angle, drift, heading, track, wind triangle, WCA, groundspeed",
    source: "PHAK 16",
  },
  "crab": {
    question: "How could the tires scrub sideways even with the airplane exactly over the centerline?",
    why: "Position is only one clue. The airplane can be moving sideways across the line or moving along it with the wheels pointed elsewhere. Check both drift and alignment.",
    change: "You lower the left wing for a left crosswind and the nose starts turning left. Which control does which job?",
    answer: "Use right rudder as needed to keep the nose aligned. Use bank to stop drift. If the airplane can’t do both, go around and choose a more favorable runway.",
    find: "crosswind landing, crab, wing low, opposite rudder, upwind main wheel",
    source: "AFH 9",
  },
  "pat": {
    question: "Why might a perfectly coordinated turn still take you past final?",
    why: "Coordination describes motion through the air. A tailwind on base carries the whole airplane toward the centerline faster, so your usual turning point can come too late.",
    change: "What if the wind reverses and you keep the earlier turn point?",
    answer: "A headwind on base slows progress toward final. Watch for an undershoot and plan the turn from your actual ground track. Keep it coordinated and go around if unstable.",
    find: "overshoot, base to final, traffic pattern, skidding turn, bank angle, wind",
    source: "AFH 7, 8, 9",
  },
};
