export default {
  sections: [
    { id: "fit", label: "IMSAFE · PHAK Ch 2", title: "IMSAFE fitness check",
      body: `<p>You slept three hours last night. At breakfast you feel alert. Will you spot a wrong frequency two hours into a quiet flight? <strong>[[Fatigue|Acute fatigue]] can weaken the very judgment you need to notice your own mistakes.</strong> Postpone and get real rest.</p>
<p>Use [[IMSAFE]] before committing to a flight and again if anything changes. Give each answer some evidence. How much did you sleep? How often did you have to reread the same line of the weather briefing?</p>
<ul><li><strong>Illness and medication.</strong> Check both. The cold can block your ears. The [[cold medicine|Over-the-counter medication]] can slow your reactions even after the symptoms ease.</li>
<li><strong>Stress and emotion.</strong> A deadline can pull your attention away from the cockpit. Anger after an argument can change which risks you’ll accept. Settle the issue or postpone.</li>
<li><strong>Alcohol and fatigue.</strong> Last night’s drinks can still affect judgment and increase susceptibility to [[hypoxia|Hypoxia]]. Eight hours on the clock won’t erase a hangover or make up for lost sleep.</li></ul>
<p><strong>Know the floor.</strong> Under §91.17, no crew duty within eight hours of drinking, while under the influence, with a blood or breath alcohol concentration of 0.04 or higher, or while using a drug that impairs safety. Each restriction stands on its own. The AIM recommends allowing at least 12 to 24 hours depending on intake. If symptoms or treatment put your fitness in doubt, stay on the ground and consult an aviation medical examiner. <span class="src">PHAK 2 · AIM 8-1-1 · §§61.53, 91.17</span></p>`,
      viz: { type: "mnemo", opts: { set: "imsafe" } },
      kdr: { k: "Stress, fatigue and alcohol effects.", d: "Perform a self-assessment.", r: "Aeromedical issues.", codes: ["PA.I.H.K1g", "PA.I.H.K1h", "PA.I.H.S2", "PA.I.H.R1"] } },
    { id: "pave", label: "PAVE · PHAK Ch 2", title: "PAVE risk checklist",
      body: `<p>Your friend is already on the way to meet you. The tanks are low, fog threatens the route and you’ve barely slept. If the fuel truck arrives now, what has it fixed?</p>
<p>Use [[PAVE]] to separate the problems, then <strong>look for connections</strong>. A tired <strong>pilot</strong> can miss a weather change. Low fuel in the <strong>aircraft</strong> leaves fewer choices if the <strong>environment</strong> changes. A waiting friend adds <strong>external pressure</strong> to keep going when you still have options.</p>
<p>Try calling your friend first. If they arrange their own ride, you can wait for rest, fuel and weather without a deadline. Before any new departure, start a fresh assessment of all four.</p>
<p><strong>Set [[personal minimums|Personal minimums]] before you feel that pull.</strong> Suppose you’ve practiced up to a 10-knot crosswind and that’s your limit today. The POH shows 15 knots demonstrated. With 12 across the runway, choose another suitable runway or wait. A test pilot’s demonstration doesn’t extend your experience. Revisit your limit after training with an instructor. <span class="src">PHAK 2</span></p>`,
      viz: [{ type: "flight-ready" }, { type: "mnemo", opts: { set: "pave" } }],
      kdr: { k: "Pilot self-assessment and risk categories.", d: "Set personal minimums.", r: "Pilot, aircraft, environment and external pressures.", codes: ["PA.II.A.K1", "PA.II.A.R1", "PA.II.A.R3", "PA.II.A.R4"] } },
    { id: "att", label: "Attitudes · PHAK Ch 2, Fig 2-4", title: "Hazardous attitudes and antidotes",
      body: `<p>Two pilots are tempted to take the same gusty runway. One thinks, “I’ll show them.” The other thinks, “I’ll never lose control.” <strong>The same action can come from different [[hazardous attitudes|Hazardous attitudes]].</strong> Listen for the reason, name it and answer it with a safer action.</p>
<ul><li><strong>[[Macho]].</strong> If you want to prove yourself, ask which runway you’d choose with nobody watching. Stick to your limit.</li>
<li><strong>[[Invulnerability]].</strong> If you feel immune, imagine it happening to you. Brief an alternate and a point to turn back.</li>
<li><strong>[[Anti-authority]].</strong> If you resent a restriction, check what it protects. Follow the rule and clarify any instruction that seems unsafe.</li>
<li><strong>[[Impulsivity]].</strong> If you just want to move a switch, identify the problem first. Keep flying and take any trained immediate actions promptly.</li>
<li><strong>[[Resignation]].</strong> If you’ve given up, name one choice you still control. Ask ATC for help while you have time and fuel.</li></ul>
<p>Practice saying the antidote aloud. Add one thing you could actually do next in this airplane. <span class="src">PHAK 2 Fig 2-4</span></p>`,
      viz: { type: "attitude", opts: {counter:true} },
      kdr: { k: "Hazardous attitudes.", d: "Identify and counter hazardous attitudes.", r: "Hazardous attitudes.", codes: ["PA.I.H.K4", "PA.I.H.R2"] } },
    { id: "scn", label: "Flight decisions", title: "What’s influencing your decision?",
      body: `<p>Spot the pressure changing your thinking. Choose one action that gives you more options.</p>`,
      viz: { type: "scenario", opts: { set: "ad1" } },
      kdr: { k: "Hazardous attitudes and PAVE in practice.", d: "Name the attitude and reduce stacked risks.", r: "Small risks that add up.", codes: ["PA.I.H.R2", "PA.I.D.R1", "PA.I.D.R4"] } },
  ],
};

export const reasoning = {
  "pave/2": {
    question: "A gusty crosswind is below your usual limit, but you haven’t flown in two months. Where does that show up in PAVE?",
    why: "The 9-knot crosswind belongs under environment. Two months without practice belongs under pilot. A limit you set when you were flying every week can leave too little margin today.",
    change: "You switch to a runway more closely aligned with the wind. What still needs a second look?",
    answer: "You reduced the crosswind. Check the new runway’s length, surface, obstacles and aircraft performance, then reconsider your own proficiency. A dual flight or a calmer day may still be the better choice.",
    find: "PAVE checklist,combined risks,crosswind proficiency,recency,personal minimums,runway change",
    source: "PHAK 2",
  },
  "fit": {
    question: "You keep restarting the same part of a weather briefing. Why might that matter more than how awake you feel?",
    why: "Repeated slips give you evidence about your attention. Fatigue and stress can both disrupt concentration, and fatigue can make your own assessment less reliable.",
    change: "A passenger offers to handle the radio. Would that solve the effects of a three-hour night?",
    answer: "No. Extra help might reduce workload, but you still have to fly and make decisions. Rest and reassess before committing.",
    find: "IMSAFE,sleep loss,fatigue,pilot fitness,distraction,self assessment,IMSAFE checklist,personal checklist",
    source: "PHAK 2 · AIM 8-1-1",
  },
  "pave": {
    question: "Why might calling your friend help you deal with a fuel or weather problem?",
    why: "It makes waiting possible without feeling you’ve let someone down. Removing pressure can give you time to fix other problems that still need separate checks.",
    change: "The friend has a ride and the fog has lifted. The fuel truck is delayed. What now?",
    answer: "You still need to verify enough usable fuel for the flight, alternatives and reserve. Wait or change the plan. Two improvements can’t pay for a shortfall in a third area.",
    find: "PAVE checklist, external pressure, stacked risks, personal minimums, flight planning",
    source: "PHAK 2",
  },
  "att": {
    question: "Two pilots ignore a wind limit. Why ask each what they’re thinking?",
    why: "Trying to impress a friend and believing you can’t lose control are different traps. A useful antidote answers the thought that led to the choice.",
    change: "A third pilot says the club has no business setting a limit. What’s the trap now?",
    answer: "Anti-authority. The objection is to being told what to do. Follow the restriction and discuss any concerns with the club before the flight.",
    find: "hazardous attitudes, antidotes, anti authority, macho, invulnerability, resignation, impulsivity",
    source: "PHAK 2 Fig 2-4",
  },
};
