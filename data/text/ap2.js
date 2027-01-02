export default {
  sections: [
    { id: "types", label: "Runway types · AIM 2-3-3", title: "From visual to precision markings",
      body: `<p>Picture a basic <strong>visual runway</strong> with a white runway number and a dashed white centerline. You’ll find both markings on nonprecision and precision instrument runways too.</p>
<p>In a <strong>nonprecision</strong> layout, stripes mark the threshold, where the landing area begins. The two broad white blocks farther down are the aiming point. A <strong>precision</strong> layout adds groups of narrower touchdown zone bars and a solid white stripe along each edge. <span class="src">AIM 2-3-2, 2-3-3, TBL 2-3-1</span></p>
<p>Could a visual runway have those aiming point blocks? Yes. The AIM table shows them on visual runways 4,000 ft or longer used by jets. It also shows threshold stripes on visual runways used or intended for international commercial transports. To find out which approaches you can fly, check the published procedures and current notices.</p>`,
      viz: { type: "rwymarks", opts: { type: "visual" } },
      kdr: { k: "In all three layouts, the white runway designation gives the direction and the dashed centerline helps you judge alignment.", d: "A precision runway has white side stripes and groups of narrow white bars beside the centerline. Which mark the edges and which give distance cues?", r: "Even a visual runway can have aiming point blocks. Check published procedures and current notices before counting on instrument guidance.", codes: ["PA.II.D.K3", "PA.III.B.S1", "PA.II.D.R2"] } },
    { id: "elem", label: "Distance coding · AIM 2-3-3", title: "Aiming point and distance markings",
      body: `<p>The <strong>threshold</strong> is where the landing area begins. Look about 1,000 ft farther along for the <strong>aiming point</strong>, two broad white rectangles, one on each side of the centerline.</p>
<p>On a long precision runway with full touchdown zone markings, count bars on just one side. Three narrow bars mark 500 ft from the threshold. The aiming point follows at about 1,000 ft. Then come two bars at 1,500 ft, two at 2,000 ft, one at 2,500 ft and one at 3,000 ft.</p>
<p>When both ends have touchdown zone markings, crews leave out groups within 900 ft of the midpoint between the thresholds. The diagram exaggerates runway width to make the markings easier to see. <span class="src">AIM 2-3-3 · AC 150/5340-1M</span></p>
<p><strong>How much room do you have?</strong> The blocks give you a place to aim. For the usable distance, look in the Chart Supplement for declared distances. If they’re published, use the landing distance available ([[LDA]]) for your direction. If none are published, use the runway’s physical length, minus any threshold displacement for your landing direction. Apply any changes in current NOTAMs. Compare it with the distance you need today, including a safety margin. <span class="src">AIM 4-3-6 · 5-1-1</span></p>
<p><strong>Steady aim.</strong> Picture the aiming point blocks on a straight approach with the horizon steady in your windshield. If your flight path leads right between them, they grow larger but stay at the same height in the view. Pavement closer to you moves down. Pavement beyond them appears to rise. As you round out for landing, you normally float past the point you aimed at before the wheels touch. <span class="src">AFH 9</span></p>
<p><strong>Threshold stripes</strong> can tell you runway width. Unlike the touchdown zone bars, count these stripes across both sides of the runway. Width coding uses 4 for 60 ft, 6 for 75 ft, 8 for 100 ft, 12 for 150 ft and 16 for 200 ft. A fixed eight-stripe layout also exists. Use the published dimensions to confirm. <span class="src">AIM 2-3-3</span></p>
<p>Beyond the pavement, a <strong>runway safety area</strong> helps limit damage if an airplane runs off the runway. At some airports you’ll see an [[EMAS]] bed beyond the end. Its material crushes under the wheels to slow an overrun. Leave both out of your planned stopping distance. <span class="src">PHAK 14-6, 14-38–39</span></p>`,
      viz: [{ type: "rwymarks", opts: { type: "prec" } }, { type: "final-view" }],
      kdr: { k: "On a steady, straight approach, your aim point stays the same distance below the horizon.", d: "On a steady approach aimed beyond the white rectangles, will the rectangles appear to rise or sink relative to the horizon?", r: "The roundout normally carries you beyond your aim point. Allow for that distance when planning where you’ll stop.", codes: ["PA.III.B.S1", "PA.IV.B.R1"] } },
    { id: "disp", label: "Displaced threshold · AIM 2-3-3", title: "Displaced thresholds",
      body: `<p>Behind a <strong>displaced threshold</strong>, white arrows lead to a white bar 10 ft wide. Landing over the arrows? Plan to touch down beyond the bar. Landing from the opposite end? You can normally roll out on the arrowed pavement. It’s also normally available for takeoff in either direction. <span class="src">AIM 2-3-3</span></p>
<p><strong>Yellow chevrons</strong> mark a blast pad, stopway or other unusable pavement. Leave it out of taxi, takeoff and landing plans. In this example, a <strong>3-ft yellow demarcation bar</strong> separates the blast pad from the runway. Compare it with the wider white bar where the landing area begins. <span class="src">AIM 2-3-3, 2-3-6</span></p>
<p><strong>How much runway can you use?</strong> Look up the landing distance available ([[LDA]]) for your direction in the Chart Supplement. Use the published value when listed. It can be less than the distance from the white bar to the far end. If no declared distances are published, subtract the displacement from the runway’s physical length. A 4,200 ft runway with a 600 ft displacement leaves 3,600 ft. Apply any changes in current NOTAMs. <span class="src">AIM 4-3-6</span></p>
<p><strong>“Runway Two Seven shortened.”</strong> A [[relocated threshold]] takes pavement out of service and shortens the runway in both directions. Old paint may still be visible. If work closes the first 900 ft of a 4,000 ft runway, only 3,100 ft of pavement remains. Check the NOTAM for available distances and redo your performance check before accepting. <span class="src">PHAK 14-35 · AIM 2-3-3</span></p>
<p><strong>What if the runway is closed?</strong> For a permanent closure, crews disconnect the lights, remove the threshold, runway number and touchdown markings and place yellow Xs at both ends and every 1,000 ft. A temporary closure may have yellow Xs only at the ends, raised lighted Xs or no visible X at all. If a current notice says the runway is closed, stay off it even if the paint looks normal. <span class="src">PHAK 14 · AIM 2-3</span></p>`,
      viz: [{ type: "rwymarks", opts: { type: "disp" } }, { type: "worked", opts: { example: "ap2/disp" } }],
      kdr: { k: "When you approach over white arrows, the landing area begins at the displaced threshold’s white bar.", d: "White arrows lead to Runway 9’s displaced threshold. Landing on Runway 27, can you slow down on the arrows at the far end if the pavement is open?", r: "Yellow chevrons can look like extra runway. Leave them out of taxi, takeoff and landing plans.", codes: ["PA.II.D.K3", "PA.II.D.R2", "PA.IV.B.R1"] } },
  ],
};

export const reasoning = {
  "types": {
    question: "You see a pair of wide white blocks near the runway’s landing end. They’re the aiming point. Can you tell from those two blocks alone what kind of approach the runway has?",
    why: "The same white blocks can appear on several runway types, including a visual runway used by jets. They give a visual reference to a pilot landing there.",
    change: "You see touchdown zone bars and side stripes. Can you assume the precision approach is working today?",
    answer: "Those markings suggest a precision layout. Check the published procedure, current notices and equipment status before relying on any guidance.",
    find: "precision instrument, nonprecision, visual runway, paint vs approach availability",
    source: "AIM 2-3-3 · 14 CFR 91.103",
  },
  "elem": {
    initial: {count:"8",mark:"thresh"},
    question: "Two pilots count eight white threshold stripes in total. Why might they disagree about the runway width?",
    why: "In a width-coded pattern, eight stripes stand for 100 ft. A fixed eight-stripe pattern also exists. Both can look identical from the air.",
    change: "A width-coded threshold has six stripes on each side of the centerline. How wide is the runway?",
    answer: "Count both sides for a total of twelve, indicating 150 ft. Confirm the actual dimensions and distances in the Chart Supplement and current notices.",
    find: "piano keys, threshold markings, runway width, fixed stripes, twelve stripes",
    source: "AIM 2-3-3, Table 2-3-2",
  },
  "elem/2": {
    question: "On a steady final approach aimed between the white rectangles, why do the rectangles grow larger but stay the same distance below the horizon?",
    why: "Your straight path aims at a point between them. The angle down to that point stays the same. As you get closer, the blocks fill more of your view.",
    change: "You aim farther down the runway than the white rectangles. How will they move relative to the horizon as you approach?",
    answer: "Down toward the nose. The blocks are now closer than your projected aim point. The roundout will normally carry you farther down the runway still. Assess the whole approach and go around if it becomes unstable.",
    find: "aiming point vs touchdown, steady aim, point of no movement, optical flow, roundout, flare, short final",
    source: "AFH 9 · AIM 2-3-3",
  },
  "disp": {
    initial: {mark:"disp"},
    question: "You’re lined up to land. There’s pavement ahead with white arrows, then a wide white bar. Where can your wheels first touch down from this direction?",
    why: "Beyond the white bar. That bar marks the displaced threshold, where the landing area begins from this direction. The displacement can protect the approach path over an obstacle. The pavement behind it may still support ground operations.",
    change: "Instead you see yellow chevrons. Can you start the takeoff there?",
    answer: "No. Exclude that pavement from your taxi, takeoff and landing plans. Check published distances and current notices.",
    find: "displaced threshold, relocated threshold, white arrows, yellow chevrons, blast pad, stopway",
    source: "AIM 2-3-3",
  },
  "disp/2": {
    question: "White arrows lead to a displaced threshold on Runway 9. Why can a pilot landing on 27 normally use the arrowed pavement to slow down?",
    why: "Land from the opposite end and you reach the arrows late in your rollout. That pavement is normally available for slowing down. Approach over those same arrows and you must fly past them before touching down.",
    change: "Construction closes the first 900 ft of Runway 9 and relocates its threshold. Does that affect rollout on Runway 27?",
    answer: "Yes. The closed portion is unavailable for rollout too. Read the dates and the available distances for the direction you plan to use.",
    find: "opposite direction rollout, threshold relocation, runway shortened, landing distance available",
    source: "AIM 2-3-3 · PHAK 14",
  },
};
