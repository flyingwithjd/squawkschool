export default {
  sections: [
    { id: "comp", label: "Components · PHAK 11", title: "Headwind, tailwind and crosswind components",
      body: `<p>At the same airspeed, a headwind slows your progress over the ground. A crosswind moves you sideways unless you correct for it. A quartering wind does both. <strong>Split the wind along and across the runway.</strong></p>
<p>Set a wind of 20 kt from 300° on a runway pointing 270°. The wind is 30° to your right. Half of it blows across the runway. Change the wind to 240° and predict which way you’ll drift.</p>
<p><strong>Use one north reference.</strong> U.S. coded METAR winds use true north. Tower winds normally use magnetic north. Apply local variation to put both directions on the same reference. Use the actual runway bearing when available. Runway numbers are rounded. <span class="src">AIM 4-3 · PHAK 11, 12, 16</span></p>`,
      viz: [{ type: "xwind", opts: { rwy: 270, wind: 300, kt: 20 } }, {type:"wind-chart"}],
      body2: `<p><strong>Read a component chart.</strong> Suppose the wind shifts to 310° at 20 kt. The difference from 270° is 40°. Follow the 40° ray from the corner to the curved 20 kt line. Go straight down for crosswind (about 13 kt) and left for headwind (about 15 kt). Decide the side from the original directions. Here the wind comes from your right.</p>
<p>For a quick check, 30°, 45° and 60° give about 50%, 71% and 87% of the wind across the runway. For an exact calculation, multiply wind speed by the sine of the angle for crosswind or by the cosine for the component along the runway. A negative result along the runway means tailwind. For a wind 140° off the nose, read 40° off the tail and label that component a tailwind. <span class="src">PHAK 11 · FAA Figure 36</span></p>`,
      kdr: { k: "Wind effects on takeoff and landing.", d: "Compute the crosswind before every takeoff and landing.", r: "Crosswind beyond your ability.", codes: ["PA.IV.A.K1", "PA.IV.B.K3", "PA.IV.A.R2a"] } },
    { id: "lim", label: "Demonstrated crosswind · C172S POH 1, 4", title: "Demonstrated crosswind",
      body: `<p>You briefed a 12 kt crosswind limit. Runway 18 has wind from 240° at 18 kt. Before moving a slider, would you use this runway? <strong>Compare the crosswind component with your limit.</strong></p>
<p>The demonstrated value records a flight test. In the 172S Nav III example (172SIMAUS-03), the handbook gives 15 kt. The GFC 700 example (172SPHBUS-04, Figure 5-4) gives 20 kt for takeoff with flaps up or 10°, 20 kt for landing at 10°, and 15 kt for landing with full flaps. <span class="src">C172S POH 1, 4, 5</span></p>`,
      viz: { type: "xwind", opts: { rwy: 180, wind: 240, kt: 18, personal: 12 } },
      body2: `<p>At 60° off the runway, about 16 kt is blowing across it. That exceeds the 12 kt you briefed. Changing flaps cannot change the wind or your limit. Look for a better runway, wait for conditions to improve or choose another airport.</p>
<p>Check the handbook for your own airplane. Neither of these handbooks makes that value an operating limitation. Respect all actual limits, including solo endorsement restrictions, and leave room for gusts. <span class="src">C172S POH 1, 4, 5 · 14 CFR 61.87, 61.89</span></p>`,
      kdr: { k: "Airplane limitations and personal minimums.", d: "Compare available runways against wind and pilot limits.", r: "Selecting a runway beyond the airplane's or pilot's capability.", codes: ["PA.IV.A.R1", "PA.I.H.S2"] } },
    { id: "perf", label: "Wind and distance · C172S POH 5", title: "How wind changes takeoff and landing distance",
      body: `<p>Imagine lifting off at the same airspeed both ways. With a tailwind you must reach a higher <strong>groundspeed</strong> first. You also cover more ground during the climb to 50 ft. On landing, extra groundspeed means more energy for the brakes to absorb.</p>
<p>The example 172S short-field tables start in calm air. Use the component <strong>along</strong> the runway. Subtract 10% for each 9 kt of headwind. Add 10% for each 2 kt of tailwind, up to 10 kt. Stay inside the chart conditions. <span class="src">C172S POH 5</span></p>`,
      body2: `<p><strong>Look past liftoff.</strong> Hold the calm case at 3,000 ft pressure altitude and 20 °C. Set a 9 kt tailwind. The ground roll still fits, but reaching 50 ft takes 3,248 ft. A 50 ft tree at the end of a 3,000 ft runway is a problem even before you allow for technique, changing wind or other margins. Check the actual obstacles, runway available, aircraft handbook and conditions before taking off.</p>`,
      viz: { type: "perf" },
      kdr: { k: "Using performance charts with wind.", d: "Apply the wind corrections.", r: "Tailwind takeoffs on short runways.", codes: ["PA.I.F.K1", "PA.I.F.K2a"] } },
  ],
};

export const reasoning = {
  "comp": {
    question: "A crosswind is too strong. Would switching to the opposite end solve it?",
    why: "Look along the same strip from the other end. The wind crosses exactly as much pavement per second as before. It now comes from the opposite side and any headwind becomes tailwind.",
    change: "A second strip points directly into the same wind. How do the components change?",
    answer: "The crosswind falls to zero and all the wind becomes headwind. Now check the other strip’s surface, length, traffic and availability.",
    find: "reciprocal runway, direction, crosswind component, sine, headwind",
    source: "PHAK 11",
  },
  "comp/2": {
    question: "Why can two winds with different directions give the same point on this chart?",
    why: "The chart uses the angle off the runway. A 40° angle on the left and the same angle on the right project to the same two distances. Keep track of the side separately.",
    change: "The wind moves from 40° off the nose to 40° off the tail on that same side. What changes?",
    answer: "The component across the runway stays the same. The other reading becomes a tailwind, so the performance correction changes.",
    find: "figure 36, wind component chart, crosswind graph, tailwind, angle",
    source: "PHAK 11",
  },
  "lim": {
    question: "Could a wind below the handbook’s demonstrated value still be too much?",
    why: "The pilots who demonstrated it did so in a particular airplane and configuration. They didn’t test your skill, today’s surface or the variation in today’s wind. A solo endorsement can restrict you further.",
    change: "You have an 8 kt limit. Wind is 30° off the runway at 12 gusting to 20. How does the gust affect your plan?",
    answer: "The steady crosswind is 6 kt and the gust could give 10 kt. Pick an alternative while you have room to do so.",
    find: "demonstrated crosswind, personal minimums, gusts, solo restrictions, POH crosswind value, crosswind number",
    source: "PHAK 2, 11 · 14 CFR 61.89",
  },
  "perf": {
    question: "Can a takeoff fit on the pavement and still put you into a tree?",
    why: "Ground roll ends when the wheels leave the surface. The airplane needs more horizontal distance to gain height. Compare the obstacle with the climb path, including the part beyond the runway.",
    change: "The 50 ft distance is 3,248 ft. A 50 ft obstacle is 3,300 ft from the start of the roll. Is 52 ft your height above the tree?",
    answer: "No. That is only 52 ft of horizontal distance beyond the charted point. It tells you neither your actual vertical clearance nor whether you have an adequate safety margin.",
    find: "50 ft obstacle, short field, ground roll, margin, takeoff distance",
    source: "C172S POH 5 · PHAK 11",
  },
};
