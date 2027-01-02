export default {
  sections: [
    { id: "comp", label: "Components · PHAK 11", title: "Headwind, tailwind and crosswind components",
      body: `<p><strong>Split the wind along and across the runway.</strong> At the same airspeed, a headwind slows your progress over the ground and a tailwind speeds you up. The part across the runway pushes you sideways unless you correct for it. A quartering wind has both components.</p>
<p>Set a wind of 20 kt from 300° on a runway pointing 270°. The wind comes from 30° to your right. Half its speed, 10 kt, acts across the runway and pushes you left. If the 20 kt wind comes from 240° instead, it’s 30° to your left. The same 10 kt across the runway now pushes you right.</p>
<p><strong>Use one north reference.</strong> Runways and spoken winds from the tower, ATIS or an automated station are magnetic. Written reports ([[METAR]]) and forecasts ([[TAF]]) use true north. Convert those with local magnetic variation: subtract east, add west. With 10° east variation, 220° true is 210° magnetic. Use the runway’s actual bearing when you have it, since runway numbers are rounded. <span class="src">AIM 4-3-6, 7-1-10 · AWH 24.4.3.5 · PHAK 16</span></p>`,
      viz: [{ type: "xwind", opts: { rwy: 270, wind: 300, kt: 20 } }, { type: "wind-chart" }],
      body2: `<p><strong>Read a component chart.</strong> Your runway points 270° and the wind is from 310° at 20 kt. That’s 40° from the right. Follow the 40° line from the corner to the curved 20 kt line. Read down for crosswind (about 13 kt) and left for headwind (about 15 kt). Keep track of the side yourself. The chart gives the same numbers for wind 40° from the left.</p>
<p><strong>Crossing north.</strong> Your runway points 350° and the wind is from 020° at 20 kt. Count 10° to north and 20° beyond it. That’s 30° from the right, giving you a 10 kt crosswind.</p>
<p><strong>A quick check with 20 kt of wind.</strong> At 30° off the nose, half blows across the runway. That’s 10 kt across and about 17 kt along. At 45°, each component is about 70% of the wind, or 14 kt. At 60°, half blows along the runway. Now you have about 17 kt across and 10 kt along.</p>
<p>For a precise calculation, multiply wind speed by the sine of the angle off the nose for crosswind and by the cosine for headwind. A negative headwind is a tailwind. To use this chart with wind 140° off the nose, read 40° off the tail and label the result a tailwind. <span class="src">PHAK 11 · FAA Figure 36</span></p>`,
      kdr: { k: "At 30° off the runway heading, half the wind acts across it. At 60°, half acts along it.", d: "Compare 20 kt winds from 300° and 240° on a 270° runway. Which component reverses direction?", r: "Mixing true METAR winds with a magnetic runway bearing can skew the angle. Use the same north reference for both.", codes: ["PA.IV.A.K1", "PA.IV.B.K3", "PA.IV.A.R2a"] } },
    { id: "lim", label: "Demonstrated crosswind · C172S POH 1, 4", title: "Demonstrated crosswind",
      body: `<p>The <strong>demonstrated crosswind</strong> is the crosswind component in which a test pilot showed the airplane could be controlled during certification. In the 172S handbook it’s a test result, not an operating limit.</p>
<p>Editions differ. An earlier 172S handbook gives 15 kt for takeoff and landing. A later one gives 20 kt for takeoff, 20 kt for landing with 10° of flaps and 15 kt with full flaps. Use the figure in the handbook for the airplane you fly. <span class="src">172SIMAUS-03 p. 4-5 · 172SPHBUS-04 Fig 5-4</span></p>`,
      viz: { type: "xwind", opts: { rwy: 180, wind: 240, kt: 18, personal: 12 } },
      body2: `<p><strong>Compare the crosswind with your own limit.</strong> On Runway 18 with wind from 240° at 18 kt, the wind is 60° off the nose. About 87% of it, 16 kt, blows across the runway. That exceeds a 12 kt personal limit, and no flap setting changes the wind. Pick a better runway, wait or go elsewhere.</p>
<p>Obey any limit your instructor wrote in your logbook, and count gusts. Wind 30° off the runway at 12 kt gusting 20 gives 6 kt of crosswind steady and 10 kt in the gusts. <span class="src">C172S POH 4 · 14 CFR 61.87, 61.89</span></p>`,
      kdr: { k: "A demonstrated crosswind records what a test pilot handled in that configuration. Your solo restrictions and personal limits still apply.", d: "Wind stays 30° off the runway at 12 kt gusting to 20. Compare the steady and peak crosswind components.", r: "Changing flaps may change the demonstrated value in the handbook. It can’t reduce the crosswind you face.", codes: ["PA.IV.A.R1", "PA.I.H.S2"] } },
    { id: "perf", label: "Wind and distance · C172S POH 5", title: "How wind changes takeoff and landing distance",
      body: `<p>Compare two takeoffs at the same airspeed, one into the wind and one with it. With a tailwind you must reach a higher <strong>groundspeed</strong> first. You also cover more ground during the climb to 50 ft. On landing, extra groundspeed means more energy for the brakes to absorb.</p>
<p>Start with the calm-air distance in the 172S short-field tables. Use the component <strong>along</strong> the runway. Subtract 10% for each 9 kt of headwind. Add 10% for each 2 kt of tailwind, up to 10 kt. A tailwind costs four and a half times what the same headwind saves, and the chart gives no data beyond 10 kt of tailwind. <span class="src">C172S POH 5</span></p>`,
      body2: `<p><strong>Look past liftoff.</strong> At 2,550 lb, 3,000 ft pressure altitude and 20 °C on dry, level pavement, the 172S short-field takeoff chart gives 1,310 ft of ground roll and 2,240 ft to clear 50 ft in calm air. There’s a 50 ft tree at the end of your 3,000 ft runway. Try the same 9 kt wind both ways.</p>
<ul><li><strong>Headwind.</strong> Subtract 10% of 2,240 ft, or 224 ft. The total is 2,016 ft.</li>
<li><strong>Tailwind.</strong> Each knot adds 5% in this example. A 9 kt tailwind adds 45%, or 1,008 ft. The total is 3,248 ft.</li></ul>
<p>With a 9 kt tailwind the ground roll is 1,310 × 1.45, about 1,900 ft. The wheels leave the runway in time, but the 3,248 ft needed to clear the tree exceeds the 3,000 ft available by 248 ft. Take off into the wind instead, and add a margin to the book figure.</p>`,
      viz: { type: "perf" },
      kdr: { k: "This 172S short-field chart adds 10% to calm-air distances per 2 kt of tailwind, up to 10 kt.", d: "Sketch a 3,000 ft runway. With a 9 kt tailwind, mark liftoff at 1,900 ft and the point where you reach 50 ft at 3,248 ft.", r: "Checking ground roll alone can make a takeoff look safe while a tree still blocks the climb.", codes: ["PA.I.F.K1", "PA.I.F.K2a"] } },
  ],
};

export const reasoning = {
  "comp": {
    question: "A 20 kt wind blows 30° right of Runway 27. If you switch to Runway 9, what happens to the headwind and the crosswind?",
    why: "The 17 kt headwind becomes a 17 kt tailwind, and the 10 kt crosswind moves from your right to your left. Turning around on the same strip reverses both directions but leaves their sizes unchanged.",
    change: "A second strip points directly into the same wind. How do the components change?",
    answer: "The crosswind falls to zero and all the wind becomes headwind. Now check the other strip’s surface, length, traffic and availability.",
    find: "reciprocal runway, direction, crosswind component, sine, headwind",
    source: "PHAK 11",
  },
  "comp/2": {
    question: "On a wind component chart, why do winds of 20 kt from 40° left and 40° right of the nose give the same readings?",
    why: "The chart uses only the size of the angle between wind and runway. At 40° on either side, the same share of the wind acts across the runway and the same share along it. Compare the wind direction with the runway heading to find which side it comes from.",
    change: "A steady 20 kt wind shifts from 40° right of the nose to 40° right of the tail. What changes?",
    answer: "The component across the runway stays the same. The other reading becomes a tailwind, so the performance correction changes.",
    find: "figure 36, wind component chart, crosswind graph, tailwind, angle",
    source: "PHAK 11",
  },
  "lim": {
    question: "Your crosswind limit is 12 kt. Runway 18 has wind from 240° at 18 kt. What do you decide?",
    why: "Don’t use Runway 18. The wind is 60° off the nose, so about 16 kt blows across it. Choose another runway, wait for lighter wind or divert.",
    change: "You have an 8 kt limit. Wind is 30° off the runway at 12 gusting to 20. How does the gust affect your plan?",
    answer: "Half the wind blows across the runway. That gives 6 kt steady and up to 10 kt in a gust, above your 8 kt limit. Choose another runway, wait or divert.",
    find: "demonstrated crosswind, personal minimums, gusts, solo restrictions, POH crosswind value, crosswind number",
    source: "PHAK 2, 11 · 14 CFR 61.89",
  },
  "perf": {
    initial: {wind:-9}, lessonStart: true,
    question: "With a 9 kt tailwind, the wheels leave the ground well before the end of this 3,000 ft runway. Why is the takeoff still unsafe?",
    why: "The airplane can’t climb over the 50 ft tree at the end. Ground roll is about 1,900 ft, but reaching 50 ft takes 3,248 ft, which is 248 ft more than you have.",
    change: "Your takeoff chart gives 3,248 ft to reach 50 ft. A 50 ft tree stands 3,300 ft from the start of the roll. Is the 52 ft difference your height above the tree?",
    answer: "No. That is only 52 ft of horizontal distance beyond the charted point. It tells you neither your actual vertical clearance nor whether you have an adequate safety margin.",
    find: "50 ft obstacle, short field, ground roll, margin, takeoff distance",
    source: "C172S POH 5 · PHAK 11",
  },
};
