export default {
  sections: [
    { id: "wca", label: "Wind triangle · PHAK 16", title: "Wind correction angle and the wind triangle",
      body: `<p>Pick a lake and a bridge directly north of it. These landmarks are your <strong>checkpoints</strong>. You’ll use them to tell whether you’re holding your course. A wind from the right pushes you left. To fly a course through both points, aim a little right of north. The airplane’s <strong>heading</strong> is where the nose points. Its [[track]] shows where it actually goes over the ground.</p>
<p>The difference you plan between course and heading is the [[wind correction angle|WCA]]. In the triangle, the white line shows motion through the air and the amber line adds the wind. The blue result is your ground track and speed. With a direct headwind, subtract the wind from true airspeed to get groundspeed. With a direct tailwind, add it. <span class="src">PHAK 16</span></p>`,
      body2: `<p><strong>Estimating the correction.</strong> Take a northbound course, wind from 090° at 10 kt and a true airspeed of 100 kt. The wind carries you west at 10 kt. Point far enough east of north to cancel that drift.</p>
<p>For small angles, estimate the correction in degrees with <strong>60 × crosswind ÷ true airspeed ([[TAS]])</strong>. Here, 60 × 10 ÷ 100 gives 6°. Six degrees clockwise from 360° takes you past north to 006°. A flight computer gives about 5.7° of correction.</p>
<p>Slow from 100 to 80 kt with that 10 kt crosswind. Now 60 × 10 ÷ 80 gives about 7.5°. Flying more slowly calls for a bigger correction into the wind. Watch the landmarks to see whether your track holds and adjust for the wind you find. <span class="src">PHAK 16</span></p>`,
      viz: { type: "xwind", opts: { mode: "wca", rwy: 360, wind: 60, kt: 20 } },
      kdr: { k: "For small angles, estimate crab in degrees as 60 times crosswind divided by true airspeed, both in knots.", d: "For a northbound course with 10 kt from the east, predict the crab direction and how slowing down affects it.", r: "Pointing at the next landmark can still let you drift. Use two landmarks to check your track.", codes: ["PA.III.B.S3", "PA.I.C.K3b"] } },
    { id: "crab", label: "Crab vs slip · AFH 9", title: "Crab and sideslip in a crosswind",
      body: `<p>A good crosswind touchdown needs two things: <strong>no sideways drift</strong> and <strong>the wheels aligned with the runway</strong>. Touching down while drifting or angled puts a side load on the landing gear.</p>
<p>In a <strong>crab</strong>, you keep the wings level and point the nose into the wind. That holds the centerline, but the wheels are angled. In a wing-low <strong>[[sideslip]]</strong>, you lower the upwind wing to stop drift and use opposite rudder to keep the nose straight. With wind from the right, that’s right wing low and left rudder. <span class="src">AFH 9</span></p>`,
      body2: `<p>The FAA recommends the wing-low method in most cases, and the 172S handbook says it gives the best control. In a strong crosswind the handbook also calls for the minimum flap setting the field length requires. On a long final you can crab at first and transition smoothly to wing-low before the roundout. Holding the crab to the last moment demands precise timing. <span class="src">AFH 9 · C172S POH 4</span></p>
<p><strong>As speed drops,</strong> the controls weaken, so add aileron into the wind and rudder to hold alignment. The upwind main wheel touches first. Keep the correction in through the rollout. If full rudder can’t hold alignment, go around and find a better runway. <span class="src">AFH 9</span></p>`,
      viz: { type: "slip", opts: { mode: "crab" } },
      kdr: { k: "In a wing-low sideslip, bank into the wind stops drift and opposite rudder keeps the nose aligned.", d: "Compare Crab and Sideslip with wind from the right. Where does the nose point in each view?", r: "Touching down in a crab can load the landing gear sideways even with the airplane tracking the centerline.", codes: ["PA.IV.B.K3", "PA.IV.B.R1"] } },
    { id: "pat", label: "Drift in the pattern · AFH 7, 8", title: "Correcting for drift in the pattern",
      body: `<p>In the pattern, <strong>one steady wind</strong> can push you along one leg, slow you on another and blow you sideways on the next. On the practice rectangle, wind from 270° blows toward the east. Compare the two north–south legs. To keep from drifting east, point slightly west on both. That means pointing left of course flying north and right of course flying south.</p>
<p>For the same ground radius at the same airspeed, a faster groundspeed calls for more bank in a coordinated turn. Lower groundspeed needs less. Wider gaps between the five-second dots mark higher groundspeed. <span class="src">AFH 7</span></p>`,
      body2: `<p><strong>Turning onto final for Runway 36.</strong> You’re flying east on base for a left turn to the north. Your true airspeed is 75 kt and a 15 kt wind from the west pushes you along at 90 kt over the ground. With a tailwind on base, you reach the extended centerline sooner than in calm air. The wind keeps pushing you east as you turn.</p>
<p>In <strong>Turn to final</strong>, compare the gold path in a tailwind with the dashed blue path in calm air. Start the turn at the calm-air point and you can overshoot final. Start earlier and you can roll out tracking north with the nose pointed slightly west to offset the drift.</p>
<p>Keep the turn coordinated and avoid banking past 30° this low. If you overshoot final, go around. Forcing the nose around with extra inside rudder can lead to a skidding stall and spin close to the ground. <span class="src">AFH 5, 7, 8, 9</span></p>`,
      viz: [{ type: "groundref", opts: { mode: "rect" } }, { type: "final-turn" }],
      kdr: { k: "A tailwind on base carries you toward the centerline faster and keeps pushing you through the turn.", d: "Keep your usual turn point and switch from calm wind to a headwind on base. Where do you roll out relative to the extended runway centerline?", r: "Extra inside rudder after an overshoot can lead to a skidding stall and spin. A go-around is safer.", codes: ["PA.III.B.S3", "PA.III.B.R2"] } },
  ],
};

export const reasoning = {
  "wca": {
    initial: { from: 90 },
    lessonStart: true,
    question: "You want to fly due north over the ground. If you point the nose north and the wind blows from the right, where will you end up?",
    why: "West of course. To hold a northbound track, aim a little east, into the wind. Part of your airspeed now cancels the drift, which leaves slightly less speed along the route.",
    change: "At 100 kt TAS, how fast do you cover the ground while holding a course perpendicular to a 20 kt wind?",
    answer: "About 98 kt over the ground. Of your 100 kt through the air, 20 kt acts sideways to cancel drift. Those speeds form a right triangle, so the forward speed is the square root of 100² − 20². Check it in the wind triangle.",
    find: "crab angle, drift, heading, track, wind triangle, WCA, groundspeed",
    source: "PHAK 16",
  },
  "crab": {
    question: "How could the tires scrub sideways even with the airplane exactly over the centerline?",
    why: "The airplane touched down in a crab or while drifting. In a crab it moves along the centerline with the wheels pointed off to one side, so the tires are dragged sideways.",
    change: "You lower the left wing for a left crosswind and the nose starts turning left. Which control does which job?",
    answer: "Use right rudder as needed to keep the nose aligned. Use bank to stop drift. If the airplane can’t do both, go around and choose a more favorable runway.",
    find: "crosswind landing, crab, wing low, opposite rudder, upwind main wheel",
    source: "AFH 9",
  },
  "pat/2": {
    question: "You start the turn to final at your usual spot, with your usual airspeed and bank. Why does a tailwind on base carry you past the centerline?",
    why: "The tailwind raises your groundspeed and keeps pushing you east through the turn, so the same bank traces a wider path over the ground.",
    change: "With wind from the west, you fly east on base, then turn left to track the centerline of Runway 36. Why is the nose still pointing left of the runway?",
    answer: "The wind from the west that helped you along on base now blows across final from your left. Pointing a little into it cancels drift. Your track can run straight north with a heading just west of north.",
    find: "turning final, overshooting final, tailwind on base, late turn, traffic pattern, extended centerline, wind correction on final, track vs heading",
    source: "AFH 5, 7, 9 · PHAK 5",
  },
  "pat": {
    question: "Wind blows from the west across this rectangle. Which way do you point the nose on the northbound and southbound legs?",
    why: "Slightly west on both. That means left of course flying north and right of course flying south. The eastbound and westbound legs need no correction.",
    change: "You planned an early turn to final for a tailwind on base. What if it becomes a headwind and you still turn early?",
    answer: "A headwind on base slows progress toward final. Watch for an undershoot and plan the turn from your actual ground track. Keep it coordinated and go around if unstable.",
    find: "overshoot, base to final, traffic pattern, skidding turn, bank angle, wind, rectangular course crab",
    source: "AFH 7, 8, 9",
  },
};
