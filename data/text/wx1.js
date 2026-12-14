export default {
  sections: [
    { id: "comp", label: "Components · PHAK 16", title: "Headwind, tailwind and crosswind components",
      body: `<p>Split the wind into two parts. The part along the runway is <strong>headwind</strong> (or tailwind): wind × cos(angle). The part across it is <strong>crosswind</strong>: wind × sin(angle). At 30° off, the crosswind is half the wind; at 45°, about 0.7; at 60°, about 0.9. <span class="src">PHAK Ch 16</span></p>
<p>Set a wind of 20 knots from 300° for Runway 27. It is 30° from the right, so expect 10 knots of crosswind from the right. Now change the wind to 240°. Which number stays the same? Which side changes?</p>`,
      viz: { type: "xwind", opts: { rwy: 270, wind: 300, kt: 20 } },
      body2: `<p><strong>Use one north reference.</strong> In the U.S., a coded METAR reports wind direction relative to true north. Tower winds are normally magnetic. Apply local variation to put the wind and the runway direction on the same reference before finding the angle. Use the actual runway bearing when available since runway numbers are rounded. <span class="src">AIM 4-3 · PHAK 12, 16</span></p>`,
      kdr: { k: "Wind effects on takeoff and landing.", d: "Compute the crosswind before every takeoff and landing.", r: "Crosswind beyond your ability.", codes: ["PA.IV.A.K1", "PA.IV.B.K3", "PA.IV.A.R2a"] } },
    { id: "lim", label: "Demonstrated crosswind · C172S POH 1, 4", title: "Demonstrated crosswind",
      body: `<p>You briefed a 12 kt crosswind limit. Runway 18 has wind from 240° at 18 kt. Before moving a slider, would you use this runway? <strong>Compare the crosswind component with your limit.</strong></p>
<p>The demonstrated value records a flight test. In the 172S Nav III example (172SIMAUS-03), the handbook gives 15 kt. The GFC 700 example (172SPHBUS-04, Figure 5-4) gives 20 kt for takeoff with flaps up or 10°, 20 kt for landing at 10°, and 15 kt for landing with full flaps. <span class="src">C172S POH 1, 4, 5</span></p>`,
      viz: { type: "xwind", opts: { rwy: 180, wind: 240, kt: 18, personal: 12 } },
      body2: `<p>At 60° off the runway, about 16 kt is blowing across it. That exceeds the 12 kt you briefed. Changing flaps cannot change the wind or your limit. Look for a better runway, wait for conditions to improve or choose another airport.</p>
<p>Check the handbook for your own airplane. In these two examples the demonstrated value is information, not an operating limitation. Respect all actual limits, including solo endorsement restrictions, and leave room for gusts. <span class="src">C172S POH 1, 4, 5 · 14 CFR 61.87, 61.89</span></p>`,
      kdr: { k: "Airplane limitations and personal minimums.", d: "Compare available runways against wind and pilot limits.", r: "Selecting a runway beyond the airplane's or pilot's capability.", codes: ["PA.IV.A.R1", "PA.I.H.S2"] } },
    { id: "perf", label: "Wind and distance · C172S POH 5", title: "Wind and takeoff and landing distance",
      body: `<p>The C172S takeoff and landing charts say: decrease distances 10% for each 9 kt of headwind; with tailwinds up to 10 kt, increase distances 10% for each 2 kt. A small tailwind costs much more than the same headwind saves. <span class="src">C172S POH 5</span></p>`,
      viz: { type: "perf" },
      kdr: { k: "Using performance charts with wind.", d: "Apply the wind corrections.", r: "Tailwind takeoffs on short runways.", codes: ["PA.I.F.K1", "PA.I.F.K2a"] } },
  ],
};
