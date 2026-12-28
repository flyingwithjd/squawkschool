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
      body2: `<p>You can add at most 15 lb before reaching the takeoff limit. Where you put it matters. Moving the bag farther back shifts the center of gravity aft. Check the baggage area limits and the CG through landing. Removing 2.5 gallons of avgas would save 15 lb, but would you still have enough fuel for the trip and your reserve?</p><p><a href="/lesson/gl5/calc">Check weight and balance →</a></p>`,
      kdr: {"k": "Moving a bag forward shifts the center of gravity forward without changing total weight.", "d": "Add the whole 30 lb bag to 2,535 lb. How far over the 2,550 lb takeoff limit are you?", "r": "Less fuel to carry more luggage can erase a reserve.", "codes": ["PA.I.F.K1", "PA.I.F.K2", "PA.I.F.R2"]} },
    { id: "how", label: "One change · PHAK 11", title: "What if the wind changes?",
      body: `<p>You leave 15 lb of baggage behind and verify the new loading and balance. A line of 50 ft trees stands 2,000 ft from the start of the takeoff roll. You planned for calm air. A wind shift gives you a tailwind. How much runway margin do you lose, and will you clear the trees?</p>`,
      viz: { type: "worked", opts: { example: "gl6/how" } },
      body2: `<p>With the tailwind, the airplane needs 2,160 ft to reach 50 ft. That puts the 50 ft point <strong>160 ft beyond the trees</strong>. Change the departure plan. If the wind changes again during taxi, stop somewhere safe and recheck the numbers before taking the runway.</p><p>The sketch exaggerates height. The distances are for practice. Use the performance data for your airplane and conditions.</p><p><a href="/lesson/gl5/tochart">Read a takeoff chart →</a></p>`,
      kdr: {"k": "Total takeoff distance over a 50 ft obstacle includes both the ground roll and the climb.", "d": "In the tailwind example, how much horizontal distance does the climb from liftoff to 50 ft take?", "r": "The 200 ft margin in calm air runs along the ground. It doesn’t put you 200 ft above the trees.", "codes": ["PA.I.F.K2", "PA.I.F.R3"]} },
  ],
};

export const reasoning = {
  "what": {
    initial: 2,
    question: "Why does moving a bag forward help with balance but leave an overweight airplane overweight?",
    why: "Moving the same bag reduces its arm and moment. The scale would still show exactly the same number of pounds.",
    change: "At 2,565 lb your instructor suggests taking out 2.5 gallons of avgas at 6 lb per gallon. Which check did that solve?",
    answer: "Only takeoff weight. The 15 lb reduction brings you to 2,550 lb. Rework fuel needs, reserves, CG, baggage limits, landing weight and performance before accepting that plan.",
    find: "takeoff weight,baggage limits,weight vs balance,fuel for baggage,excess baggage,overweight with baggage,too much baggage,over gross weight",
    source: "PHAK 10 · PHAK 11",
  },
  "how": {
    initial: 1,
    question: "How can you lift off with 740 ft of runway left and still lack room to climb clear of the trees?",
    why: "With the tailwind, you lift off at 1,260 ft and need 2,160 ft to reach tree height. The climb alone takes 900 ft of horizontal distance. With only 740 ft to the trees, you’re 160 ft short.",
    change: "The windsock goes limp again. Is 200 ft of horizontal distance the same as 200 ft above the trees?",
    answer: "No. In the calm example the airplane reaches 50 ft with 200 ft of horizontal distance left. Check the actual conditions, climb performance, terrain and your margin before choosing a runway.",
    find: "trees at runway end,ground roll,obstacle clearance,takeoff margin,tailwind",
    source: "PHAK 11 · AFH 6",
  },
};
