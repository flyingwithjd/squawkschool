export default {
  sections: [
    { id: "types", label: "Runway types · AIM 2-3-3", title: "Visual, nonprecision and precision runway markings",
      body: `<p>Runway markings come in three layouts. All three use white paint and include a runway number and a dashed centerline. Each step up adds markings.</p>
<ul><li><strong>Visual.</strong> Meant for approaches flown by outside reference. The basic layout has just the number and centerline.</li>
<li><strong>Nonprecision instrument.</strong> Serves an instrument approach that gives left-right guidance without an electronic glidepath. It adds threshold stripes where the landing area begins and two broad aiming point blocks farther down.</li>
<li><strong>Precision instrument.</strong> Serves an approach with an electronic glidepath. It adds groups of narrower touchdown zone bars and a solid stripe along each edge. <span class="src">AIM 2-3-2, 2-3-3, TBL 2-3-1</span></li></ul>
<p>Some visual runways carry extra paint. The FAA table shows aiming point blocks on visual runways 4,000 ft or longer used by jets, and threshold stripes on those used or intended for international commercial transports. Paint alone doesn’t prove an instrument approach is available. The published procedures and current notices do.</p>`,
      viz: { type: "rwymarks", opts: { type: "visual" } },
      kdr: { k: "In all three layouts, the white runway designation gives the direction and the dashed centerline helps you judge alignment.", d: "A precision runway has white side stripes and groups of narrow white bars beside the centerline. Which mark the edges and which give distance cues?", r: "Even a visual runway can have aiming point blocks. Check published procedures and current notices before counting on instrument guidance.", codes: ["PA.II.D.K3", "PA.III.B.S1", "PA.II.D.R2"] } },
    { id: "elem", label: "Distance coding · AIM 2-3-3", title: "Aiming point and distance markings",
      body: `<p>The <strong>threshold</strong> is where the landing area begins. About 1,000 ft farther along sits the <strong>aiming point</strong>, two broad white rectangles, one on each side of the centerline.</p>
<p>On a long precision runway, the touchdown zone bars step off distance in 500 ft increments. Count the bars on one side: three at 500 ft, the aiming point at 1,000 ft, two at 1,500 and 2,000 ft, and one at 2,500 and 3,000 ft. Shorter runways leave out the groups nearest the middle. The diagram exaggerates runway width. <span class="src">AIM 2-3-3 · AC 150/5340-1M</span></p>
<p>The blocks are a place to aim. They don’t shorten the runway. For the distance you can land in, use the landing distance available ([[LDA]]) published in the Chart Supplement, or the runway’s physical length if none is published. <a href="/lesson/ap2/disp">Displaced thresholds</a> reduce that length. <span class="src">AIM 4-3-6</span></p>
<p><strong>Steady aim.</strong> On a straight approach with the horizon steady in your windshield, the point your flight path leads to grows larger but stays at the same height in the view. Pavement closer to you moves down, and pavement beyond it rises. As you round out for landing, you float past the point you aimed at before the wheels touch. <span class="src">AFH 9</span></p>
<p><strong>Threshold stripes</strong> can indicate runway width. Count them across both sides: 4 for 60 ft, 6 for 75 ft, 8 for 100 ft, 12 for 150 ft and 16 for 200 ft. Some runways use a fixed set of eight regardless of width. <span class="src">AIM 2-3-3</span></p>
<p>Beyond the pavement, a <strong>runway safety area</strong> limits damage if an airplane runs off the runway. Some airports put an [[EMAS]] bed there, a crushable material marked with yellow chevrons and designed to stop commercial aircraft. Never taxi onto it or count either area in your stopping distance. <span class="src">PHAK 14-6, 14-38–39 · AIM 2-3-14</span></p>`,
      viz: [{ type: "rwymarks", opts: { type: "prec" } }, { type: "final-view" }],
      kdr: { k: "On a steady, straight approach, your aim point stays the same distance below the horizon.", d: "On a steady approach aimed beyond the white rectangles, will the rectangles appear to rise or sink relative to the horizon?", r: "The roundout normally carries you beyond your aim point. Allow for that distance when planning where you’ll stop.", codes: ["PA.III.B.S1", "PA.IV.B.R1"] } },
    { id: "disp", label: "Displaced threshold · AIM 2-3-3", title: "Displaced thresholds",
      body: `<p>Behind a <strong>displaced threshold</strong>, white arrows lead to a white bar 10 ft wide. When you approach over the arrows, touch down beyond the bar. From the opposite end you can roll out on the arrowed pavement, and you can use it for takeoff in either direction. <span class="src">AIM 2-3-3</span></p>
<p><strong>Yellow chevrons</strong> mark a blast pad, stopway or other unusable pavement. Leave it out of taxi, takeoff and landing plans. In this example, a <strong>3-ft yellow demarcation bar</strong> separates the blast pad from the runway. Compare it with the wider white bar where the landing area begins. <span class="src">AIM 2-3-3, 2-3-6</span></p>
<p><strong>Usable runway.</strong> If the Chart Supplement lists a landing distance available ([[LDA]]) for your direction, use it. It can be less than the distance from the white bar to the far end. If no declared distances are published, subtract the displacement from the runway’s physical length. A 4,200 ft runway with a 600 ft displacement leaves 3,600 ft. Then apply any changes in current notices to airmen (NOTAMs). <span class="src">AIM 4-3-6</span></p>
<p><strong>“Runway Two Seven shortened.”</strong> A [[relocated threshold]] takes pavement out of service and shortens the runway in both directions. Old paint may still be visible. If work closes the first 900 ft of a 4,000 ft runway, only 3,100 ft of pavement remains. Take the available distances from the NOTAM and redo your performance numbers. <span class="src">PHAK 14-35 · AIM 2-3-3</span></p>
<p><strong>Closed runways.</strong> For a permanent closure, crews disconnect the lights, remove the threshold, runway number and touchdown markings and place yellow Xs at both ends and every 1,000 ft. A temporary closure may have yellow Xs only at the ends, raised lighted Xs or no visible X at all. If a current notice says the runway is closed, stay off it even if the paint looks normal. <span class="src">PHAK 14 · AIM 2-3</span></p>`,
      viz: [{ type: "rwymarks", opts: { type: "disp" } }, { type: "worked", opts: { example: "ap2/disp" } }],
      kdr: { k: "When you approach over white arrows, the landing area begins at the displaced threshold’s white bar.", d: "White arrows lead to Runway 9’s displaced threshold. Landing on Runway 27, can you slow down on the arrows at the far end if the pavement is open?", r: "Yellow chevrons can look like extra runway. Leave them out of taxi, takeoff and landing plans.", codes: ["PA.II.D.K3", "PA.II.D.R2", "PA.IV.B.R1"] } },
  ],
};

export const reasoning = {
  "types": {
    question: "Compare the three runway layouts. Which markings appear on every one of them?",
    why: "The white runway number and the dashed white centerline. Nonprecision and precision layouts add threshold stripes and aiming point blocks, and the precision layout adds touchdown zone bars and side stripes.",
    change: "You see aiming point blocks on a runway. Why doesn’t that prove it has an instrument approach?",
    answer: "The same blocks are painted on some visual runways, such as those 4,000 ft or longer used by jets. Only the published procedures tell you which approaches are available.",
    find: "precision instrument, nonprecision, visual runway, paint vs approach availability",
    source: "AIM 2-3-3 · 14 CFR 91.103",
  },
  "elem": {
    question: "On this precision runway, how far past the threshold are the two broad white blocks, and what spacing do the smaller groups of bars mark?",
    why: "The blocks are about 1,000 ft past the threshold, and the groups of bars are 500 ft apart. Together they let you judge how far down the runway you are.",
    change: "A width-coded threshold has six stripes on each side of the centerline. How wide is the runway?",
    answer: "150 ft. Count both sides for a total of twelve stripes.",
    find: "piano keys, threshold markings, runway width, fixed stripes, twelve stripes, touchdown zone markings, aiming point distance",
    source: "AIM 2-3-3, Table 2-3-2",
  },
  "elem/2": {
    question: "On a steady final approach aimed between the white rectangles, why do the rectangles grow larger but stay the same distance below the horizon?",
    why: "Because the angle down to your aim point never changes on a straight path. The blocks between which you aim grow larger as you close in, but they hold the same place below the horizon.",
    change: "You aim farther down the runway than the white rectangles. How will they move relative to the horizon as you approach?",
    answer: "Down toward the nose. The blocks are closer than your aim point, so they slide lower in the view as you approach.",
    find: "aiming point vs touchdown, steady aim, point of no movement, optical flow, roundout, flare, short final",
    source: "AFH 9 · AIM 2-3-3",
  },
  "disp": {
    initial: { mark: "disp" },
    question: "You’re lined up to land. There’s pavement ahead with white arrows, then a wide white bar. Where can your wheels first touch down from this direction?",
    why: "Beyond the white bar. That bar marks the displaced threshold, where the landing area begins from this direction. The pavement before it doesn’t count for landing in this direction.",
    change: "Instead you see yellow chevrons. What do they tell you about that pavement?",
    answer: "It’s unusable. Chevrons mark a blast pad, stopway or similar pavement that stays out of taxi, takeoff and landing plans.",
    find: "displaced threshold, relocated threshold, white arrows, yellow chevrons, blast pad, stopway",
    source: "AIM 2-3-3",
  },
  "disp/2": {
    question: "White arrows lead to a displaced threshold on Runway 9. Why can a pilot landing on 27 normally use the arrowed pavement to slow down?",
    why: "Because the displacement limits only where you may touch down from the Runway 9 end. Landing on 27, you reach the arrows late in the rollout, where that pavement is usable for slowing down.",
    change: "Construction closes the first 900 ft of Runway 9 and relocates its threshold. Does that affect rollout on Runway 27?",
    answer: "Yes. The closed portion is unavailable for rollout too. Read the dates and the available distances for the direction you plan to use.",
    find: "opposite direction rollout, threshold relocation, runway shortened, landing distance available",
    source: "AIM 2-3-3 · PHAK 14",
  },
};
