export default {
  sections: [
    { id: "comp", label: "Components · PHAK 11", title: "Headwind, tailwind and crosswind components",
      body: `<p><strong>Split the wind along and across the runway.</strong> At the same airspeed, a headwind slows your progress over the ground and a tailwind speeds you up. The part across the runway pushes you sideways unless you correct for it. A quartering wind has both components.</p>
<p>Set a wind of 20 kt from 300° on a runway pointing 270°. The wind comes from 30° to your right. Half its speed, 10 kt, acts across the runway and pushes you left. If the 20 kt wind comes from 240° instead, it’s 30° to your left. The same 10 kt across the runway now pushes you right.</p>
<p><strong>Use one north reference.</strong> The wind in a coded U.S. airport weather report (METAR) uses true north. Tower winds normally use magnetic north. Apply local variation as needed so the wind and runway use the same reference. Use the actual runway bearing when available because runway numbers are rounded. <span class="src">AIM 4-3-6 · AWH 24.4.3.5 · PHAK 16</span></p>`,
      viz: [{ type: "xwind", opts: { rwy: 270, wind: 300, kt: 20 } }, {type:"wind-chart"}],
      body2: `<p><strong>Read a component chart.</strong> Your runway points 270° and the wind is from 310° at 20 kt. That’s 40° from the right. Follow the 40° line from the corner to the curved 20 kt line. Read down for crosswind (about 13 kt) and left for headwind (about 15 kt). Keep track of the side yourself. The chart gives the same numbers for wind 40° from the left.</p>
<p><strong>Crossing north?</strong> Your runway points 350° and the wind is from 020° at 20 kt. Count 10° to north and 20° beyond it. That’s 30° from the right, giving you a 10 kt crosswind.</p>
<p><strong>A quick check with 20 kt of wind.</strong> At 30° off the nose, half blows across the runway. That’s 10 kt across and about 17 kt along. At 45°, each component is about 70% of the wind, or 14 kt. At 60°, half blows along the runway. Now you have about 17 kt across and 10 kt along.</p>
<p>For a precise calculation, multiply wind speed by the sine of the angle off the nose for crosswind and by the cosine for headwind. A negative headwind is a tailwind. To use this chart with wind 140° off the nose, read 40° off the tail and label the result a tailwind. <span class="src">PHAK 11 · FAA Figure 36</span></p>`,
      kdr: { k: "At 30° off the runway heading, half the wind acts across it. At 60°, half acts along it.", d: "Compare 20 kt winds from 300° and 240° on a 270° runway. Which component reverses direction?", r: "Mixing true METAR winds with a magnetic runway bearing can skew the angle. Use the same north reference for both.", codes: ["PA.IV.A.K1", "PA.IV.B.K3", "PA.IV.A.R2a"] } },
    { id: "lim", label: "Demonstrated crosswind · C172S POH 1, 4", title: "Demonstrated crosswind",
      body: `<p>You briefed a 12 kt crosswind limit. Runway 18 has wind from 240° at 18 kt. Before moving a slider, would you use this runway? <strong>Compare the crosswind component with your limit.</strong></p>
<p>The demonstrated value tells you the crosswind component in which a test pilot showed the airplane could be controlled during certification. Even two 172S handbooks can give different numbers.</p>
<ul><li>The Nav III example (172SIMAUS-03) gives 15 kt for takeoff and landing.</li>
<li>The GFC 700 example (172SPHBUS-04, Figure 5-4) gives 20 kt for takeoff with flaps up or at 10°. For landing it gives 20 kt with flaps at 10° and 15 kt with full flaps.</li></ul>
<p>Check the edition and configuration for the airplane you’re flying. <span class="src">C172S POH 1, 4, 5</span></p>`,
      viz: { type: "xwind", opts: { rwy: 180, wind: 240, kt: 18, personal: 12 } },
      body2: `<p>Facing 180° with wind from 240° at 18 kt, the wind is 60° to your right. About 87% of 18 kt, or 16 kt, blows across the runway. That exceeds your 12 kt limit. Changing flaps cannot change the wind or your limit. Look for a better runway, wait for conditions to improve or choose another airport.</p>
<p>The demonstrated crosswind in these 172S handbooks is a test result. It doesn’t set an operating limit. Observe the airplane’s operating limitations and any restrictions your instructor wrote in your logbook. Include gusts when you check your personal limit. A wind 30° off the runway at 12 kt gusting to 20 gives 6 kt across in the steady wind and 10 kt in the gust if direction holds. <span class="src">C172S POH 1, 4, 5 · 14 CFR 61.87, 61.89</span></p>`,
      kdr: { k: "A demonstrated crosswind records what a test pilot handled in that configuration. Your solo restrictions and personal limits still apply.", d: "Wind stays 30° off the runway at 12 kt gusting to 20. Compare the steady and peak crosswind components.", r: "Changing flaps may change the demonstrated value in the handbook. It can’t reduce the crosswind you face.", codes: ["PA.IV.A.R1", "PA.I.H.S2"] } },
    { id: "perf", label: "Wind and distance · C172S POH 5", title: "How wind changes takeoff and landing distance",
      body: `<p>Compare two takeoffs at the same airspeed, one into the wind and one with it. With a tailwind you must reach a higher <strong>groundspeed</strong> first. You also cover more ground during the climb to 50 ft. On landing, extra groundspeed means more energy for the brakes to absorb.</p>
<p>Start with the calm-air distance in the example 172S short-field tables. Use the component <strong>along</strong> the runway. Subtract 10% for each 9 kt of headwind. Add 10% for each 2 kt of tailwind, up to 10 kt. These corrections come from this airplane’s chart notes. Check the conditions and limits in your own handbook. <span class="src">C172S POH 5</span></p>`,
      body2: `<p><strong>Look past liftoff.</strong> At 2,550 lb, 3,000 ft pressure altitude and 20 °C on dry, level pavement, the 172S short-field takeoff chart gives 1,310 ft of ground roll and 2,240 ft to clear 50 ft in calm air. There’s a 50 ft tree at the end of your 3,000 ft runway. Try the same 9 kt wind both ways.</p>
<ul><li><strong>Headwind.</strong> Subtract 10% of 2,240 ft, or 224 ft. The total is 2,016 ft.</li>
<li><strong>Tailwind.</strong> Each knot adds 5% in this example. A 9 kt tailwind adds 45%, or 1,008 ft. The total is 3,248 ft.</li></ul>
<p>With a 9 kt tailwind the ground roll is 1,310 × 1.45, about 1,900 ft. The wheels leave the runway in time, but the 3,248 ft needed to clear the tree exceeds the 3,000 ft available by 248 ft. Choose a safer plan and recalculate with a margin for real conditions and technique.</p>`,
      viz: { type: "perf" },
      kdr: { k: "This 172S short-field chart adds 10% to calm-air distances per 2 kt of tailwind, up to 10 kt.", d: "Sketch a 3,000 ft runway. With a 9 kt tailwind, mark liftoff at 1,900 ft and the point where you reach 50 ft at 3,248 ft.", r: "Checking ground roll alone can make a takeoff look safe while a tree still blocks the climb.", codes: ["PA.I.F.K1", "PA.I.F.K2a"] } },
  ],
};

export const reasoning = {
  "comp": {
    question: "Picture a wind blowing partly across the runway and partly down it. If you turn around and use the other end, will the push from the side get any smaller?",
    why: "No. Turn around on the same strip and a 10 kt crosswind from the right becomes 10 kt from the left. Any headwind becomes a tailwind.",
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
    question: "A test pilot demonstrated a 15 kt crosswind landing. You and your instructor agreed on a 12 kt limit. Which number should you use to plan your flight?",
    why: "Use your 12 kt limit, or a lower one if conditions or an aircraft limitation call for it. A demonstrated value records what test pilots showed with that airplane. It doesn’t tell you what you can handle on this runway today.",
    change: "You have an 8 kt limit. Wind is 30° off the runway at 12 gusting to 20. How does the gust affect your plan?",
    answer: "Half the wind blows across the runway. That gives 6 kt steady and up to 10 kt in a gust, above your 8 kt limit. Choose another runway, wait or divert.",
    find: "demonstrated crosswind, personal minimums, gusts, solo restrictions, POH crosswind value, crosswind number",
    source: "PHAK 2, 11 · 14 CFR 61.89",
  },
  "perf": {
    question: "Can a takeoff fit on the pavement and still put you into a tree?",
    why: "Ground roll ends when the wheels leave the surface. The airplane needs more horizontal distance to gain height. Compare the obstacle with the climb path, including the part beyond the runway.",
    change: "Your takeoff chart gives 3,248 ft to reach 50 ft. A 50 ft tree stands 3,300 ft from the start of the roll. Is the 52 ft difference your height above the tree?",
    answer: "No. That is only 52 ft of horizontal distance beyond the charted point. It tells you neither your actual vertical clearance nor whether you have an adequate safety margin.",
    find: "50 ft obstacle, short field, ground roll, margin, takeoff distance",
    source: "C172S POH 5 · PHAK 11",
  },
};
