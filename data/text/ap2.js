export default {
  sections: [
    { id: "types", label: "Runway types · AIM 2-3-3", title: "From visual to precision markings",
      body: `<p>Pick <strong>Visual</strong> first. Find the runway number and the centerline. Both are white. Now switch to <strong>Nonprecision</strong> to see the white threshold stripes and aiming point. Selecting <strong>Precision</strong> adds touchdown zone bars and side stripes. <span class="src">AIM 2-3-2, 2-3-3, TBL 2-3-1</span></p>
<p>Some visual runways have extra markings too. Visual runways used or intended for international commercial transports require threshold markings. Those at least 4,000 ft long used by jets require aiming points. Check the published approaches before assuming what is available.</p>`,
      viz: { type: "rwymarks", opts: { type: "visual" } },
      kdr: { k: "Runway markings by type.", d: "Identify the runway and touchdown zone from the air.", r: "Landing long, or short of the usable runway.", codes: ["PA.II.D.K3", "PA.III.B.S1", "PA.II.D.R2"] } },
    { id: "elem", label: "Distance coding · AIM 2-3-3", title: "Aiming point and distance markings",
      body: `<p>Find the two broad <strong>aiming point</strong> rectangles about 1,000 ft from the threshold. The smaller touchdown zone bars come in groups of three, two and one. They give you distance cues in 500 ft increments. In this full pattern the aiming point comes after the first group of three. Next come two groups of two and two groups of one on each side. With markings at both ends, groups within 900 ft of the midpoint are left out. The plan view exaggerates width. <span class="src">AIM 2-3-3 · AC 150/5340-1M</span></p>
<p><strong>Steady aim.</strong> On a straight, steady approach the place where your flight path would meet the runway stays at the same height in a fixed view. Look around it. Nearby pavement moves down and farther pavement appears to rise. You normally touch down beyond your aim point because you round out. <span class="src">AFH 9</span></p>
<p>Tap <strong>Threshold</strong> and change the stripe count. Count both sides. Width coding uses 4 for 60 ft, 6 for 75 ft, 8 for 100 ft, 12 for 150 ft and 16 for 200 ft. A fixed eight-stripe layout also exists. Use the published dimensions to confirm. <span class="src">AIM 2-3-3</span></p>
<p>Beyond the pavement, a <strong>runway safety area</strong> helps limit damage if an airplane runs off the runway. At some airports you’ll see an [[EMAS]] bed beyond the end. Its material crushes under the wheels to slow an overrun. Leave both out of your planned stopping distance. <span class="src">PHAK 14-6, 14-38–39</span></p>`,
      viz: [{ type: "rwymarks", opts: { type: "prec" } }, { type: "final-view" }],
      kdr: { k: "Aiming point and touchdown zone markings.", d: "Identify a steady aim point and explain where touchdown will follow.", r: "Fixating on the numbers and landing long.", codes: ["PA.III.B.S1", "PA.IV.B.R1"] } },
    { id: "disp", label: "Displaced threshold · AIM 2-3-3", title: "Displaced thresholds",
      body: `<p>Behind a <strong>displaced threshold</strong>, white arrows lead to a 10-ft white threshold bar. That pavement is usable for takeoff in either direction and for rollout from the other direction, but not for touching down from this side. <span class="src">AIM 2-3-3</span></p>
<p><strong>Yellow chevrons</strong> mark a blast pad, stopway or other unusable pavement. Leave it out of taxi, takeoff and landing plans. The <strong>3-ft yellow demarcation bar</strong> separates it from the runway. Compare that with the wider white bar farther along. <span class="src">AIM 2-3-3, 2-3-6</span></p>
<p><strong>“Runway Two Seven shortened.”</strong> A [[relocated threshold]] takes pavement out of service and shortens the runway in both directions. Old paint may still be visible. If work closes the first 900 ft of a 4,000 ft runway, only 3,100 ft of pavement remains. Check the NOTAM for available distances and redo your performance check before accepting. <span class="src">PHAK 14-35 · AIM 2-3-3</span></p>
<p><strong>An X and arrows mean very different things.</strong> On a permanently closed runway the lighting is disconnected, runway markings are removed and yellow X marks go at both ends and every 1,000 ft. A temporary closure may use an X at each end, a raised lighted X or other markings. A missing X is never evidence a published closure has ended. Check the notice and resolve a conflict before using the surface. <span class="src">PHAK 14 · AIM 2-3</span></p>`,
      viz: [{ type: "rwymarks", opts: { type: "disp" } }, { type: "worked", opts: { example: "ap2/disp" } }],
      kdr: { k: "Displaced thresholds, blast pads, closed runways.", d: "Use the correct runway length for takeoff and landing.", r: "Touching down before a displaced threshold.", codes: ["PA.II.D.K3", "PA.II.D.R2", "PA.IV.B.R1"] } },
  ],
};

export const reasoning = {
  "types": {
    question: "Why can’t you identify an instrument approach by looking for aiming point blocks?",
    why: "The same white blocks can appear on several runway types, including a visual runway used by jets. They give a visual reference to a pilot landing there.",
    change: "You see touchdown zone bars and side stripes. Can you assume the precision approach is working today?",
    answer: "Those markings suggest a precision layout. Check the published procedure, current notices and equipment status before relying on any guidance.",
    find: "precision instrument, nonprecision, visual runway, paint vs approach availability",
    source: "AIM 2-3-3 · 14 CFR 91.103",
  },
  "elem": {
    initial: {count:"8",mark:"thresh"},
    question: "Why do two pilots count eight stripes and disagree about runway width?",
    why: "In a width-coded pattern, eight stripes stand for 100 ft. A fixed eight-stripe pattern also exists. Both can look identical from the air.",
    change: "You count six on each side. How wide is that in the width-coded system?",
    answer: "Count both sides for a total of twelve, indicating 150 ft. Confirm the actual dimensions and distances in the Chart Supplement and current notices.",
    find: "piano keys, threshold markings, runway width, fixed stripes, twelve stripes",
    source: "AIM 2-3-3, Table 2-3-2",
  },
  "elem/2": {
    question: "Why do the blocks grow but stay at the same height in the middle setting?",
    why: "Your straight path aims at a point between them. The angle down to that point stays constant, while the angular separation of the two markings grows as you get closer.",
    change: "Your path now aims beyond the blocks. Where will they go in the fixed view?",
    answer: "Down toward the nose. The blocks are now closer than your projected aim point. The roundout will normally carry you farther down the runway still. Assess the whole approach and go around if it becomes unstable.",
    find: "aiming point vs touchdown, steady aim, point of no movement, optical flow, roundout, flare, short final",
    source: "AFH 9 · AIM 2-3-3",
  },
  "disp": {
    initial: {mark:"disp"},
    question: "Why can the same pavement support a takeoff but be unavailable for touchdown?",
    why: "A displaced threshold can protect the approach path over an obstacle. The white arrows lead to the start of the available landing area from that direction. The pavement behind it may still support ground operations.",
    change: "Instead you see yellow chevrons. Can you start the takeoff there?",
    answer: "No. Exclude that pavement from your taxi, takeoff and landing plans. Check published distances and current notices.",
    find: "displaced threshold, relocated threshold, white arrows, yellow chevrons, blast pad, stopway",
    source: "AIM 2-3-3",
  },
  "disp/2": {
    question: "Why does landing from the other direction change your use of the arrowed area?",
    why: "Landing toward the arrows from the opposite end, you can ordinarily use the displaced portion for rollout. Approaching over the arrows, touchdown must wait until the displaced threshold.",
    change: "A construction notice relocates the threshold and closes that pavement. Is the opposite direction affected?",
    answer: "Yes. The closed portion is unavailable for rollout too. Read the dates and the available distances for the direction you plan to use.",
    find: "opposite direction rollout, threshold relocation, runway shortened, landing distance available",
    source: "AIM 2-3-3 · PHAK 14",
  },
};
