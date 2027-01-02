// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl5/calc","Change the load","Compare Sample with Extra bag in the worksheet. Explain which limit you hit first. Try Fuel burn and compare takeoff with landing."],
    ["gl5/tochart","Check the trees","Use a takeoff chart to compare ground roll with distance over a 50 ft obstacle. Change the wind and explain when I’d pick a different runway."],
    ["gl5/shift","Move a bag","Predict how moving a bag forward will change the balance. Check my prediction with moments and explain why total weight stays the same."],
  ],
  sections: [
    { id: "what", label: "Stage 1 review · PHAK 10, 11", title: "Deciding whether an extra bag fits",
      body: `<p>This review puts the Stage 1 pieces into one departure decision. You’ve already confirmed that <a href="/lesson/ad1/fit">you’re fit to fly</a> and that the <a href="/lesson/fl1/pre">preflight inspection</a> found nothing wrong. Now the load changes. You and your instructor planned a takeoff at 2,535 lb, including fuel, against a 2,550 lb limit. Your instructor brings a 30 lb bag.</p>`,
      viz: { type: "worked", opts: { example: "gl6/what" } },
      body2: `<p>You have room for 2,550 − 2,535 = 15 lb before reaching the takeoff limit. The whole bag puts you 15 lb over, wherever you stow it. At 6 lb per gallon, removing 2.5 gallons of avgas saves those 15 lb, but only if the fuel left still covers the trip and your reserve.</p>
<p>Moving the bag forward or aft changes the balance and leaves total weight alone. Trading fuel for a bag in the back moves the center of gravity (CG) aft, which <a href="/lesson/gl5/effects">reduces pitch stability</a>. Rework the CG for takeoff and landing and stay within each baggage area’s limit.</p><p><a href="/lesson/gl5/calc">Check weight and balance →</a></p>`,
      kdr: {"k": "An overweight airplane has to shed weight. Removing fuel to carry baggage works only if the reserve remains.", "d": "Add the whole 30 lb bag to 2,535 lb. How far over the 2,550 lb takeoff limit are you?", "r": "Less fuel to carry more luggage can erase a reserve.", "codes": ["PA.I.F.K1", "PA.I.F.K2", "PA.I.F.R2"]} },
    { id: "how", label: "Wind change · PHAK 11", title: "Rechecking takeoff margin after a wind shift",
      body: `<p>A row of 50 ft trees stands 2,000 ft from the start of your takeoff roll. In this practice problem, your airplane needs 1,050 ft to lift off and 1,800 ft in total to reach 50 ft in calm air. A tailwind adds 20% to both distances.</p>`,
      viz: { type: "worked", opts: { example: "gl6/how" } },
      body2: `<p>In calm air you reach 50 ft with 2,000 − 1,800 = 200 ft of horizontal distance left. The tailwind increases ground roll to 1,050 × 1.20 = 1,260 ft. That leaves 740 ft between liftoff and the trees.</p><p>Apply the same 20% increase to the total distance. You need 1,800 × 1.20 = 2,160 ft to reach 50 ft, <strong>160 ft beyond the trees</strong>. You’ve lost 360 ft of margin.</p><p>Change the departure plan. Take off in the opposite direction, carry less weight or wait for cooler air, then rerun the numbers. If the wind shifts again while you taxi, stop clear of the runway and recheck before taking it. After liftoff, a tailwind also <a href="/lesson/wx4/eff">flattens your climb over the ground</a>.</p><p>The sketch exaggerates height. Use your own airplane’s performance data for a real flight.</p><p><a href="/lesson/gl5/perf">Review takeoff distance →</a></p>`,
      kdr: {"k": "Total takeoff distance over a 50 ft obstacle includes both the ground roll and the climb.", "d": "You lift off at 1,260 ft and reach 50 ft at 2,160 ft from the start of the roll. How much horizontal distance does the climb take?", "r": "The 200 ft margin in calm air runs along the ground. It doesn’t put you 200 ft above the trees.", "codes": ["PA.I.F.K2", "PA.I.F.R3"]} },
  ],
};

export const reasoning = {
  "what": {
    initial: 2,
    question: "Your passenger brings a 30 lb bag and you’re only 15 lb under the takeoff limit. What would moving the bag to the front seat change?",
    why: "It would change only the balance. The airplane stays 15 lb over the 2,550 lb limit, at 2,565 lb. Moving the bag forward shortens its arm and shifts the center of gravity forward. To fix the weight, remove 15 lb and then recheck balance and fuel.",
    change: "Your takeoff weight is 2,565 lb against a 2,550 lb limit. You remove 2.5 gallons of avgas at 6 lb per gallon. Which check does that solve?",
    answer: "Only takeoff weight. The 15 lb reduction brings you to 2,550 lb. Rework fuel needs, reserves, CG, baggage limits, landing weight and performance before accepting that plan.",
    find: "takeoff weight,baggage limits,weight vs balance,fuel for baggage,excess baggage,overweight with baggage,too much baggage,over gross weight,extra passenger bag",
    source: "PHAK 10 · PHAK 11",
  },
  "how": {
    initial: 1,
    question: "Trees 50 ft tall stand 2,000 ft from your start. In calm air you need 1,800 ft to reach that height. What happens to your margin if a tailwind adds 20%?",
    why: "The margin disappears. You now need 2,160 ft to reach tree height, 160 ft beyond the trees. Liftoff at 1,260 ft looks comfortable, but the climb takes 900 ft and only 740 ft remain.",
    change: "In calm air you reach 50 ft after 1,800 ft. Trees 50 ft tall stand 2,000 ft from the start of the roll. What does that 200 ft margin measure?",
    answer: "Horizontal distance. The airplane reaches 50 ft with 200 ft of ground left before the trees. How far above them you pass depends on how much you climb in those 200 ft.",
    find: "trees at runway end,ground roll,obstacle clearance,takeoff margin,tailwind,wind shift,runway margin",
    source: "PHAK 11 · AFH 6",
  },
};
