export default {
  sections: [
    { id: "wca", label: "Wind triangle · PHAK 16", title: "Wind correction angle and the wind triangle",
      body: `<p>Pick a lake and a bridge directly north of it. These landmarks are your <strong>checkpoints</strong>. You’ll use them to tell whether you’re holding your course. A wind from the right pushes you left. To fly a course through both points, aim a little right of north. The airplane’s <strong>heading</strong> is where the nose points. Its [[track]] shows where it actually goes over the ground.</p>
<p>The difference you plan between course and heading is the [[wind correction angle|WCA]]. In the triangle, the white line shows motion through the air and the amber line adds the wind. The blue result is your ground track and speed. Try a direct headwind. The amber wind arrow now points against the white one. Subtract the wind from true airspeed for groundspeed. With a direct tailwind, add it. <span class="src">PHAK 16</span></p>`,
      body2: `<p><strong>How much correction?</strong> Try a northbound course, wind from 090° at 10 kt and a true airspeed of 100 kt. The wind carries you west at 10 kt. Point far enough east of north to cancel that drift.</p>
<p>For small angles, estimate the correction in degrees with <strong>60 × crosswind ÷ [[TAS]]</strong>. Here, 60 × 10 ÷ 100 gives 6°. Six degrees clockwise from 360° takes you past north to 006°. A flight computer gives about 5.7° of correction.</p>
<p>Slow from 100 to 80 kt with that 10 kt crosswind. Now 60 × 10 ÷ 80 gives about 7.5°. Flying more slowly calls for a bigger correction into the wind. Watch the landmarks to see whether your track holds and adjust for the wind you find. <span class="src">PHAK 16</span></p>`,
      viz: { type: "xwind", opts: { mode: "wca", rwy: 360, wind: 60, kt: 20 } },
      kdr: { k: "For small angles, estimate crab in degrees as 60 times crosswind divided by true airspeed, both in knots.", d: "For a northbound course with 10 kt from the east, predict the crab direction and how slowing down affects it.", r: "Pointing at the next landmark can still let you drift. Use two landmarks to check your track.", codes: ["PA.III.B.S3", "PA.I.C.K3b"] } },
    { id: "crab", label: "Crab vs slip · AFH 9", title: "Tracking final and aligning the wheels",
      body: `<p>On final, look for two things. <strong>Are you drifting across the runway? Does the nose point down it?</strong> You can track the centerline in a crab while the wheels still point at an angle to the pavement.</p>
<p>With a crosswind from the right, you can track final with the wings level and the nose pointed right. To change to a wing-low [[sideslip]], use left rudder to align the nose with the runway as you lower the right wing enough to stop drift. <span class="src">AFH 9</span></p>`,
      body2: `<p>The FAA recommends the wing-low method in most cases. Follow the guidance for your airplane. One common technique is to crab on final and transition smoothly to wing-low before the roundout. Keeping a crab until the last moment demands precise timing to remove it before touchdown.</p>
<p><strong>As speed drops,</strong> control effectiveness decreases. Keep adjusting aileron into the wind and rudder for alignment. With the wing-low method the upwind main normally touches first. Maintain directional control and wind correction through rollout. If you can’t stop drift and stay aligned, go around and find a more favorable runway. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "crab" } },
      kdr: { k: "In a wing-low sideslip, bank into the wind stops drift and opposite rudder keeps the nose aligned.", d: "Compare Crab and Sideslip with wind from the right. Where does the nose point in each view?", r: "Touching down in a crab can load the landing gear sideways even with the airplane tracking the centerline.", codes: ["PA.IV.B.K3", "PA.IV.B.R1"] } },
    { id: "pat", label: "Drift in the pattern · AFH 7, 8", title: "Correcting for drift in the pattern",
      body: `<p>In the pattern, <strong>one steady wind</strong> can push you along one leg, slow you on another and blow you sideways on the next. On the practice rectangle, wind from 270° blows toward the east. Compare the two north–south legs. To keep from drifting east, point slightly west on both. That means pointing left of course flying north and right of course flying south.</p>
<p>For the same ground radius at the same airspeed, a faster groundspeed calls for more bank in a coordinated turn. Slow down over the ground and you need less bank. Look for the wider spacing of the five-second dots. <span class="src">AFH 7</span></p>`,
      body2: `<p><strong>Turning onto final for Runway 36.</strong> You’re flying east on base for a left turn to the north. Your true airspeed is 75 kt and a 15 kt wind from the west pushes you along at 90 kt over the ground. With a tailwind on base, you reach the extended centerline sooner than in calm air. The wind keeps pushing you east as you turn.</p>
<p>In <strong>Turn to final</strong>, compare the gold path in a tailwind with the dashed blue path in calm air. Start the turn at the calm-air point and you can overshoot final. Start earlier and you can roll out tracking north with the nose pointed slightly west to offset the drift.</p>
<p>Real turns take time to roll into and out of. Judge your ground track, allow for traffic and keep the turn coordinated. If you overshoot final, go around. Forcing the nose around with extra inside rudder can lead to a skidding stall and spin close to the ground. <span class="src">AFH 5, 7, 8, 9</span></p>`,
      viz: [{ type: "groundref", opts: { mode: "rect" } }, { type: "final-turn" }],
      kdr: { k: "A tailwind on base carries you toward the centerline faster and keeps pushing you through the turn.", d: "Keep your usual turn point and switch from calm wind to a headwind on base. Where do you roll out relative to the extended runway centerline?", r: "Extra inside rudder after an overshoot can lead to a skidding stall and spin. A go-around is safer.", codes: ["PA.III.B.S3", "PA.III.B.R2"] } },
  ],
};

export const reasoning = {
  "wca": {
    initial: {from:90},
    question: "You want to fly due north over the ground. If you point the nose north and the wind blows from the right, where will you end up?",
    why: "You’ll drift west. To keep your track over the ground going north, aim the nose a little east, into the wind. Part of your airspeed now carries you upwind. That leaves a little less speed along your route, even with a direct crosswind.",
    change: "At 100 kt TAS, how fast do you cover the ground while holding a course perpendicular to a 20 kt wind?",
    answer: "About 98 kt over the ground. Of your 100 kt through the air, 20 kt acts sideways to cancel drift. Those speeds form a right triangle, so the forward speed is the square root of 100² − 20². Check it in the wind triangle.",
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
  "pat/2": {
    question: "You start the turn to final at your usual spot, with your usual airspeed and bank. Why does a tailwind on base carry you past the centerline?",
    why: "The tailwind increases your groundspeed on base. As you turn, that same wind keeps carrying you across the ground toward final. Compare the two tracks where they reach the extended centerline.",
    change: "With wind from the west, you fly east on base, then turn left to track the centerline of Runway 36. Why is the nose still pointing left of the runway?",
    answer: "The wind from the west that helped you along on base now blows across final from your left. Pointing a little into it cancels drift. Your track can run straight north with a heading just west of north.",
    find: "turning final, overshooting final, tailwind on base, late turn, traffic pattern, extended centerline, wind correction on final, track vs heading",
    source: "AFH 5, 7, 9 · PHAK 5"
  },
  "pat": {
    question: "Why might a perfectly coordinated turn still take you past final?",
    why: "The ball can stay centered while a tailwind on base carries you toward the runway centerline faster than usual. If you start turning at your usual point, you may run out of room to finish the turn.",
    change: "You planned an early turn to final for a tailwind on base. What if it becomes a headwind and you still turn early?",
    answer: "A headwind on base slows progress toward final. Watch for an undershoot and plan the turn from your actual ground track. Keep it coordinated and go around if unstable.",
    find: "overshoot, base to final, traffic pattern, skidding turn, bank angle, wind",
    source: "AFH 7, 8, 9",
  },
};
