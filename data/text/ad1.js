export default {
  sections: [
    { id: "fit", label: "IMSAFE · PHAK Ch 2", title: "IMSAFE fitness check",
      body: `<p>You slept three hours last night. At breakfast you feel alert. Will you spot a wrong frequency two hours into a quiet flight? <strong>[[Fatigue|Acute fatigue]] can weaken the very judgment you need to notice your own mistakes.</strong> Reschedule the flight and get enough sleep.</p>
<p>Use [[IMSAFE]] before committing to a flight and again if anything changes. Use specific facts. How much did you sleep? How often did you have to reread the same line of the weather briefing?</p>
<ul><li><strong>Illness and medication.</strong> Check both. A cold can block your ears. Some [[cold medicines|Over-the-counter medication]] can slow your reactions even after symptoms ease.</li>
<li><strong>Stress and emotion.</strong> A deadline can pull your attention away from the cockpit. Anger after an argument can change which risks you’ll accept. Settle the issue or postpone.</li>
<li><strong>Alcohol and fatigue.</strong> Last night’s drinks can still affect judgment and increase susceptibility to [[hypoxia|Hypoxia]]. Eight hours on the clock won’t erase a hangover or make up for lost sleep.</li></ul>
<p><strong>What does the eight-hour rule settle?</strong> Section 91.17 bars acting or attempting to act as a crewmember within eight hours of drinking. Even after eight hours, you can’t serve if you’re under the influence, your blood or breath alcohol concentration is 0.04 or higher, or you’re using a drug that impairs safe performance.</p>
<p>The AIM recommends allowing at least 12 to 24 hours depending on how much you drank. If symptoms or treatment put your fitness in doubt, stay on the ground and consult an aviation medical examiner. <span class="src">PHAK 2 · AIM 8-1-1 · §§61.53, 91.17</span></p>`,
      viz: { type: "mnemo", opts: { set: "imsafe" } },
      kdr: { k: "Use facts for IMSAFE. Compare how alert you feel with how much you slept and any mistakes you’ve noticed.", d: "After three hours of sleep you keep rereading the forecast. What would you change about today’s plans?", r: "Cold medicine can slow your reactions even after symptoms ease. Check both the illness and its treatment.", codes: ["PA.I.H.K1g", "PA.I.H.K1h", "PA.I.H.S2", "PA.I.H.R1"] } },
    { id: "pave", label: "PAVE · PHAK Ch 2", title: "PAVE risk checklist",
      body: `<p>Your friend is already on the way to meet you. The tanks are low, fog threatens the route and you’ve barely slept. Suppose the fuel truck arrives. How many reasons to wait remain?</p>
<p>Use [[PAVE]] to separate the problems, then <strong>look for connections</strong>. A tired <strong>pilot</strong> can miss a weather change. Low fuel in the <strong>aircraft</strong> leaves fewer choices if the <strong>environment</strong> changes. A waiting friend adds <strong>external pressure</strong> to keep going when you still have options.</p>
<p>Try calling your friend first. If they arrange their own ride, you can wait for rest, fuel and weather without a deadline. Before you go, reassess all four.</p>
<p><strong>Set [[personal minimums|Personal minimums]] before you feel that pull.</strong> Suppose you’ve practiced up to a 10-knot crosswind and that’s your personal limit. The round-gauge 172S handbook lists 15 knots demonstrated. With 12 knots across the runway, choose a more suitable runway or wait. The demonstration tells you what a test pilot handled. Your own limit may need to drop after a break from flying. Build experience with an instructor before raising it. <span class="src">PHAK 2 · 172SIM p. 4-5, Fig 5-4</span></p>`,
      viz: [{ type: "flight-ready" }, { type: "mnemo", opts: { set: "pave" } }],
      kdr: { k: "PAVE helps you spot risks that make each other worse. Low fuel leaves fewer choices if fog spreads.", d: "You slept poorly, fuel is low and fog threatens the route. What does refueling leave unresolved?", r: "A friend waiting at the airport can make a marginal flight feel urgent. Arrange a backup ride first.", codes: ["PA.II.A.K1", "PA.II.A.R1", "PA.II.A.R3", "PA.II.A.R4"] } },
    { id: "att", label: "Attitudes · PHAK Ch 2, Fig 2-4", title: "Hazardous attitudes and antidotes",
      body: `<p>Two pilots are tempted to take the same gusty runway. One thinks, “I’ll show them.” The other thinks, “I’ll never lose control.” <strong>The same action can come from different [[hazardous attitudes|Hazardous attitudes]].</strong> Listen for the reason, name it and answer it with a safer action.</p>
<ul><li><strong>[[Macho]].</strong> If you want to prove yourself, ask which runway you’d choose with nobody watching. Stick to your limit.</li>
<li><strong>[[Invulnerability]].</strong> If you feel immune, imagine it happening to you. Brief an alternate and a point to turn back.</li>
<li><strong>[[Anti-authority]].</strong> If you resent a restriction, check what it protects. Follow the rule and clarify any instruction that seems unsafe.</li>
<li><strong>[[Impulsivity]].</strong> If you just want to move a switch, identify the problem first. Keep flying and take any trained immediate actions promptly.</li>
<li><strong>[[Resignation]].</strong> If you’ve given up, name one choice you still control. Ask ATC for help while you have time and fuel.</li></ul>
<p>Say the antidote aloud, then give your next action. For example, “I don’t have to prove anything. I’ll ask for the runway into the wind.” <span class="src">PHAK 2 Fig 2-4</span></p>`,
      viz: { type: "attitude", opts: {counter:true} },
      kdr: { k: "A useful antidote challenges the thought behind a risky choice and suggests a safer action.", d: "“Nobody can make me follow that checklist.” Name the attitude and answer it with a safer choice.", r: "Resignation can hide useful choices. Name one thing you can still do, such as asking ATC for help.", codes: ["PA.I.H.K4", "PA.I.H.R2"] } },
    { id: "scn", label: "Flight decisions", title: "What’s influencing your decision?",
      body: `<p>Listen for what the pilot is telling themselves. What would you say to interrupt that thought, and what would you do next?</p>`,
      viz: { type: "scenario", opts: { set: "ad1" } },
      kdr: { k: "When you catch yourself thinking it’s too late, name one decision you still control.", d: "The airport behind you is clear. What else would you check before choosing it for a diversion?", r: "A rush to turn anywhere can replace resignation with impulsivity. Check the escape route while there’s time.", codes: ["PA.I.H.R2", "PA.I.D.R1", "PA.I.D.R4"] } },
  ],
};

export const reasoning = {
  "pave/2": {
    question: "On a different flight, you haven’t flown for two months. The crosswind peaks at 9 knots, below your usual 12-knot limit. Where do those facts fit in PAVE?",
    why: "The wind belongs under environment. Your recent practice belongs under pilot. A limit you set when you were flying every week can leave too little margin today.",
    change: "You switch to a runway more closely aligned with the wind. What still needs a second look?",
    answer: "You reduced the crosswind. Check the new runway’s length, surface, obstacles and aircraft performance, then reconsider your own proficiency. A dual flight or a calmer day may still be the better choice.",
    find: "PAVE checklist,combined risks,crosswind proficiency,recency,personal minimums,runway change",
    source: "PHAK 2",
  },
  "fit": {
    question: "You keep restarting the same part of a weather briefing. Why might that matter more than how awake you feel?",
    why: "Repeated slips give you evidence about your attention. Fatigue and stress can both disrupt concentration, and fatigue can make your own assessment less reliable.",
    change: "You slept three hours and keep losing your place in the briefing. Would a passenger handling the radio make you fit to fly?",
    answer: "No. Extra help might reduce workload, but you still have to fly and make decisions. Rest and reassess before committing.",
    find: "IMSAFE,sleep loss,fatigue,pilot fitness,distraction,self assessment,IMSAFE checklist,personal checklist",
    source: "PHAK 2 · AIM 8-1-1",
  },
  "pave": {
    question: "You promised a friend a ride. Fuel is low and fog threatens the route. How could a phone call make the decision easier?",
    why: "It makes waiting possible without feeling you’ve let someone down. Removing pressure can give you time to fix other problems that still need separate checks.",
    change: "Your friend found a ride and the fog lifted. You’re still short on sleep and the fuel truck is late. What now?",
    answer: "Rest before flying. When you’re fit, check usable fuel against the route, alternatives and reserve. If you’re short, wait for fuel or replan. Recheck the weather too.",
    find: "PAVE checklist, external pressure, stacked risks, personal minimums, flight planning",
    source: "PHAK 2",
  },
  "att": {
    question: "Two pilots want to land above their crosswind limit. One says, “I’ll impress my friends.” The other says, “I’ll never lose control.” Which pilot needs to hear “It could happen to me”?",
    why: "The second pilot is counting on being immune to the risk. “It could happen to me” counters invulnerability. The first wants to show off. “I have nothing to prove” can break that train of thought. Both can wait for less wind.",
    change: "A third pilot says, “The club can’t tell me what wind I can handle.” Which hazardous attitude do you hear?",
    answer: "Anti-authority. The pilot objects to being told what to do. Follow the restriction and discuss any concerns with the club before the flight.",
    find: "hazardous attitudes, antidotes, anti authority, macho, invulnerability, resignation, impulsivity",
    source: "PHAK 2 Fig 2-4",
  },
};
