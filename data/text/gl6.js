// Original practice decisions. No test score is required to continue.
export default {
  goals: [
    ["gl5/calc","Change the load","Compare Sample with Extra bag in the worksheet. Explain which limit you hit first. Try Fuel burn and compare takeoff with landing."],
    ["gl5/tochart","Check the trees","Use a takeoff chart to compare ground roll with distance over a 50 ft obstacle. Change the wind and explain when I’d pick a different runway."],
    ["gl5/shift","Move a bag","Predict how moving a bag forward will change the balance. Check my prediction with moments and explain why total weight stays the same."],
  ],
  sections: [
    { id: "what", label: "Stage 1 review · PHAK 10, 11", title: "There’s one more bag",
      body: `<p>You and your instructor have planned a takeoff at 2,535 lb, including fuel. The airplane’s limit is 2,550 lb. Your instructor brings a 30 lb bag. Before you look at the load sheet, how much of that bag could you take without removing anything else?</p>`,
      viz: { type: "worked", opts: { example: "gl6/what" } },
      body2: `<p>You have room for 2,550 − 2,535 = 15 lb before reaching the takeoff limit. Where you put it matters. Moving the bag farther back shifts the center of gravity aft. Check the baggage area limits and the CG through landing. Taking the whole 30 lb bag would put you 15 lb over the limit. At 6 lb per gallon, removing 2.5 gallons of avgas would save 15 lb. Would you still have enough fuel for the trip and your reserve?</p><p><a href="/lesson/gl5/calc">Check weight and balance →</a></p>`,
      kdr: {"k": "Moving a bag forward shifts the center of gravity forward without changing total weight.", "d": "Add the whole 30 lb bag to 2,535 lb. How far over the 2,550 lb takeoff limit are you?", "r": "Less fuel to carry more luggage can erase a reserve.", "codes": ["PA.I.F.K1", "PA.I.F.K2", "PA.I.F.R2"]} },
    { id: "how", label: "One change · PHAK 11", title: "What if the wind changes?",
      body: `<p>A row of 50 ft trees stands 2,000 ft from the start of your takeoff roll. For this practice problem, your airplane needs 1,050 ft to lift off and 1,800 ft total to reach 50 ft in calm air. A tailwind adds 20% to both distances. How much margin do you lose, and will you clear the trees?</p>`,
      viz: { type: "worked", opts: { example: "gl6/how" } },
      body2: `<p>In calm air you reach 50 ft with 2,000 − 1,800 = 200 ft of horizontal distance left. The tailwind increases ground roll to 1,050 × 1.20 = 1,260 ft. That leaves 740 ft between liftoff and the trees.</p><p>Apply the same 20% increase to the total distance. You need 1,800 × 1.20 = 2,160 ft to reach 50 ft, <strong>160 ft beyond the trees</strong>. You’ve lost 360 ft of margin. Change the departure plan. If the wind changes again during taxi, stop somewhere safe and recheck the numbers before taking the runway.</p><p>The sketch exaggerates height. The distances are for practice. Use the performance data for your airplane and conditions.</p><p><a href="/lesson/gl5/tochart">Read a takeoff chart →</a></p>`,
      kdr: {"k": "Total takeoff distance over a 50 ft obstacle includes both the ground roll and the climb.", "d": "You lift off at 1,260 ft and reach 50 ft at 2,160 ft from the start of the roll. How much horizontal distance does the climb take?", "r": "The 200 ft margin in calm air runs along the ground. It doesn’t put you 200 ft above the trees.", "codes": ["PA.I.F.K2", "PA.I.F.R3"]} },
  ],
};

export const reasoning = {
  "what": {
    initial: 2,
    question: "You’re within 15 lb of the takeoff limit. Your passenger brings a 30 lb bag. Could you solve the problem by putting it in the front seat?",
    why: "The 30 lb bag puts you 15 lb over the 2,550 lb limit. Moving it forward changes the arm, moment and balance point. It still weighs 30 lb. Reduce the load, then check the balance and the remaining fuel for the trip.",
    change: "Your takeoff weight is 2,565 lb against a 2,550 lb limit. You remove 2.5 gallons of avgas at 6 lb per gallon. Which check does that solve?",
    answer: "Only takeoff weight. The 15 lb reduction brings you to 2,550 lb. Rework fuel needs, reserves, CG, baggage limits, landing weight and performance before accepting that plan.",
    find: "takeoff weight,baggage limits,weight vs balance,fuel for baggage,excess baggage,overweight with baggage,too much baggage,over gross weight",
    source: "PHAK 10 · PHAK 11",
  },
  "how": {
    initial: 1,
    question: "With a tailwind you can lift off in 1,260 ft, but you need 2,160 ft to climb to 50 ft. The runway is 2,000 ft long with 50 ft trees at the far end. Will you clear them?",
    why: "With the tailwind, you lift off at 1,260 ft and need 2,160 ft to reach tree height. The climb alone takes 900 ft of horizontal distance. With only 740 ft to the trees, you’re 160 ft short.",
    change: "In calm air you reach 50 ft after 1,800 ft. Trees 50 ft tall stand 2,000 ft from the start of the roll. Does that give you 200 ft of height above them?",
    answer: "No. In the calm example the airplane reaches 50 ft with 200 ft of horizontal distance left. Check the actual conditions, climb performance, terrain and your margin before choosing a runway.",
    find: "trees at runway end,ground roll,obstacle clearance,takeoff margin,tailwind,wind shift,runway margin",
    source: "PHAK 11 · AFH 6",
  },
};
