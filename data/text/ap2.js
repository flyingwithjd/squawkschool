export default {
  sections: [
    { id: "types", label: "Runway types · AIM 2-3-3", title: "Runway marking types: visual to precision",
      body: `<p>Pick <strong>Visual</strong> first. Find the runway number and the white centerline. Now switch to <strong>Nonprecision</strong> to see the threshold stripes and aiming point. Selecting <strong>Precision</strong> adds touchdown zone bars and side stripes. <span class="src">AIM 2-3-2, 2-3-3, TBL 2-3-1</span></p>
<p>Some visual runways have extra markings too. Visual runways used or intended for international commercial transports require threshold markings. Those at least 4,000 ft long used by jets require aiming points. Check the published approaches before assuming what is available.</p>`,
      viz: { type: "rwymarks", opts: { type: "visual" } },
      kdr: { k: "Runway markings by type.", d: "Identify the runway and touchdown zone from the air.", r: "Landing long, or short of the usable runway.", codes: ["PA.II.D.K3", "PA.III.B.S1", "PA.II.D.R2"] } },
    { id: "elem", label: "Distance coding · AIM 2-3-3", title: "Aiming point and distance markings",
      body: `<p>Find the two broad <strong>aiming point</strong> rectangles about 1,000 ft from the threshold. The smaller touchdown zone bars come in groups of three, two and one. They give you distance cues in 500 ft increments. The drawing exaggerates runway width. <span class="src">AIM 2-3-3 · AC 150/5340-1M</span></p>
<p>Tap <strong>Threshold</strong> and change the stripe count. With width coding, 4 stripes mean 60 ft and 12 mean 150 ft. Eight can mean 100 ft, but the fixed eight-stripe layout also exists. Use the published dimensions to confirm. <span class="src">AIM 2-3-3, TBL 2-3-2</span></p>`,
      viz: { type: "rwymarks", opts: { type: "prec" } },
      kdr: { k: "Aiming point and touchdown zone markings.", d: "Select and hold a touchdown point.", r: "Fixating on the numbers; long landings.", codes: ["PA.III.B.S1", "PA.IV.B.R1"] } },
    { id: "disp", label: "Displaced threshold · AIM 2-3-3", title: "Displaced thresholds",
      body: `<p>Behind a <strong>displaced threshold</strong>, white arrows lead to a 10-ft white threshold bar. That pavement is usable for takeoff in either direction and for rollout from the other direction, but not for touching down from this side. <span class="src">AIM 2-3-3</span></p>
<p>Yellow <strong>chevrons</strong> mark a blast pad or stopway: not usable for landing, takeoff or taxiing. A yellow demarcation bar separates the runway from it. A <strong>relocated</strong> threshold closes the pavement behind it, usually by NOTAM. Closed runways get yellow crosses. <span class="src">AIM 2-3-3; AIM 2-3 FIG 2-3-22</span></p>`,
      viz: [{ type: "rwymarks", opts: { type: "disp" } }, { type: "worked", opts: { example: "ap2/disp" } }],
      kdr: { k: "Displaced thresholds, blast pads, closed runways.", d: "Use the correct runway length for takeoff and landing.", r: "Touching down before a displaced threshold.", codes: ["PA.II.D.K3", "PA.II.D.R2", "PA.IV.B.R1"] } },
  ],
};
