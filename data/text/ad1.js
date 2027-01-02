export default {
  sections: [
    { id: "fit",
      label: "Fitness to fly · PHAK 2",
      title: "IMSAFE: are you fit to fly?",
      body: `<p>Before every flight, inspect yourself as carefully as you inspect the airplane. <strong>[[IMSAFE]]</strong> is a six-item checklist for that. Answer each item with facts, such as the hours you slept, because how you feel can mislead you.</p>
<ul><li><strong>Illness.</strong> Am I sick? A cold that seems minor on the ground can block your ears or sinuses and cause severe pain as the airplane climbs and descends.</li>
<li><strong>Medication.</strong> Am I taking anything that could affect my judgment or make me drowsy? That includes [[cold and allergy medicines|Over-the-counter medication]] sold without a prescription. The illness and its treatment are two separate questions.</li>
<li><strong>Stress.</strong> Is pressure from work, money, health or family on my mind? Stress pulls attention away from flying and hurts performance. No regulation grounds you for stress, so this call is yours.</li>
<li><strong>Alcohol.</strong> Have I been drinking in the last 8 hours, or the last 24? Even one drink can impair flying skills. Alcohol also makes you more vulnerable to [[hypoxia|Hypoxia]], a shortage of oxygen in the body.</li>
<li><strong>Fatigue.</strong> Am I tired? [[Fatigue|Acute fatigue]] weakens attention and coordination, and you may not notice it until you make a serious mistake. The cure is sleep.</li>
<li><strong>Emotion.</strong> Am I upset? Anger or worry can change which risks seem acceptable. Wait until you’ve calmed down. <span class="src">PHAK 2 · PHAK 17</span></li></ul>
<p><strong>The alcohol rule sets a floor.</strong> You may not act as a crewmember within 8 hours of drinking, while under the influence, with an alcohol concentration of 0.04 or more in your blood or breath, or while using any drug that affects you in a way contrary to safety. The FAA’s Aeronautical Information Manual (AIM) suggests waiting at least 12 to 24 hours, depending on how much you drank. <span class="src">14 CFR 91.17 · AIM 8-1-1</span></p>
<p>If any answer is in doubt, stay on the ground and tell your instructor. For questions about an illness or a medicine, ask an aviation medical examiner, a doctor the FAA authorizes to examine pilots. <span class="src">14 CFR 61.53</span></p>`,
      viz: {type: "mnemo", opts: {set: "imsafe"}},
      kdr: {k: "IMSAFE checks illness, medication, stress, alcohol, fatigue and emotion before every flight.", d: "After three hours of sleep you keep rereading the forecast. What would you change about today’s plans?", r: "Fatigue can hide itself until you make a mistake. Judge it by how much you slept.", codes: ["PA.I.H.K1g", "PA.I.H.K1h", "PA.I.H.S2", "PA.I.H.R1"]} },
    { id: "pave",
      label: "Risk checklist · PHAK 2",
      title: "PAVE and the 3P model",
      body: `<p>Use <strong>[[PAVE]]</strong> to separate the risks of a flight into four groups. On this trip, each group has one problem.</p>
<ul><li><strong>Pilot.</strong> Your experience, recent practice and fitness. Here, you barely slept.</li>
<li><strong>Aircraft.</strong> Whether the airplane is working, equipped for the trip and has enough fuel. Here, the tanks are low.</li>
<li><strong>enVironment.</strong> Weather, terrain, airports, airspace and darkness. Here, fog covers the route.</li>
<li><strong>External pressures.</strong> Anything that makes you feel you must complete the flight, such as someone waiting, a passenger you don’t want to disappoint or your own pride. Here, a friend is counting on the ride. <span class="src">PHAK 2</span></li></ul>
<p><strong>External pressure is the most dangerous of the four</strong> because it can make you ignore the other three. Remove it first by giving people another way to travel. Then look for connections. Low fuel leaves fewer choices if fog spreads, and a tired pilot is slower to notice.</p>
<h3>Act on what you find with the 3P model</h3>
<p>The <strong>[[3P]]</strong> model turns that list into a decision.</p>
<ol><li><strong>Perceive</strong> the hazards. Use PAVE to find them.</li>
<li><strong>Process</strong> what each one could do to this flight. Fog could hide the ground, and low fuel limits where else you could go.</li>
<li><strong>Perform</strong> the best action. Here, arrange another ride for your friend and postpone the flight. <span class="src">PHAK 2</span></li></ol>
<p>Every action creates a new situation, so run the three steps again. Tomorrow morning the fog may be gone, and you still need to confirm the fuel and the weather.</p>
<p><strong>Set [[personal minimums|Personal minimums]] ahead of time.</strong> These are your own limits for things like wind, cloud height and visibility, based on your current skill. They are usually stricter than the legal limits. Pilots measure wind in knots, and one knot is about 1.15 miles per hour. Suppose your limit for [[crosswind|Crosswind]], wind blowing across the runway, is 11 knots. After two months without flying, lower it. The FAA’s example adjustment subtracts at least 5 knots, which leaves 6. A 9-knot crosswind is then too much. Raise a limit only after more practice with an instructor. <span class="src">PHAK 2 · RMH 2</span></p>`,
      viz: [{type: "flight-ready"},{type: "mnemo", opts: {set: "pave"}}],
      kdr: {k: "PAVE sorts risks into pilot, aircraft, environment and external pressures. The 3P model then has you perceive, process and perform.", d: "You slept poorly, fuel is low and fog threatens the route. What does refueling leave unresolved?", r: "External pressure can make you ignore every other risk. Remove it before you decide.", codes: ["PA.II.A.K1", "PA.II.A.R1", "PA.II.A.R3", "PA.II.A.R4"]} },
    { id: "att",
      label: "Hazardous attitudes · PHAK 2 Fig 2-4",
      title: "Hazardous attitudes and antidotes",
      body: `<p>The FAA names five <strong>[[hazardous attitudes|Hazardous attitudes]]</strong> that lead pilots into poor decisions. Each has an <strong>antidote</strong>, a short reply you memorize so it comes to mind on its own. When you catch one of these thoughts, name the attitude, say the antidote and act on it.</p>
<ul><li><strong>[[Anti-authority]]: “Don’t tell me.”</strong> You resent being told what to do or see rules as pointless. Antidote: <em>“Follow the rules. They are usually right.”</em> You can still question an instruction you believe is wrong.</li>
<li><strong>[[Impulsivity]]: “Do it quickly.”</strong> You do the first thing that comes to mind. Antidote: <em>“Not so fast. Think first.”</em></li>
<li><strong>[[Invulnerability]]: “It won’t happen to me.”</strong> You know accidents happen but believe they happen to other people. Antidote: <em>“It could happen to me.”</em></li>
<li><strong>[[Macho]]: “I can do it.”</strong> You take risks to prove yourself or impress others. Pilots of any gender do this. Antidote: <em>“Taking chances is foolish.”</em></li>
<li><strong>[[Resignation]]: “What’s the use?”</strong> You credit luck for what happens, leave the action to others or go along with an unreasonable request to be nice. Antidote: <em>“I’m not helpless. I can make a difference.”</em> <span class="src">PHAK 2 Fig 2-4</span></li></ul>
<p><strong>The reason identifies the attitude.</strong> Two pilots may skip the same fuel check. One thinks running out of fuel happens to other people, which is invulnerability. The other thinks the checklist is for beginners, which is anti-authority.</p>`,
      viz: {type: "attitude", opts: {}},
      kdr: {k: "A useful antidote challenges the thought behind a risky choice and suggests a safer action.", d: "“Nobody can make me follow that checklist.” Name the attitude and answer it with a safer choice.", r: "Resignation can hide useful choices. Name one thing you can still do, such as asking ATC for help.", codes: ["PA.I.H.K4", "PA.I.H.R2"]} },
    { id: "scn",
      label: "Flight decisions",
      title: "Fitness and risk scenarios",
      body: `<p>Use the 3P steps on each scenario. Perceive what is happening, process what it means and choose what to perform.</p>`,
      viz: {type: "scenario", opts: {set: "ad1"}},
      kdr: {k: "When you catch yourself thinking it’s too late, name one decision you still control.", d: "The airport behind you is clear. What else would you check before choosing it for a diversion?", r: "A rush to turn anywhere can replace resignation with impulsivity. Check the escape route while there’s time.", codes: ["PA.I.H.R2", "PA.I.D.R1", "PA.I.D.R4"]} },
  ],
};

export const reasoning = {
  "pave/2": {
    "question": "You haven’t flown in two months. Your usual crosswind limit is 11 knots and today’s crosswind is 9. How should the break affect your decision?",
    "why": "Lower your limit, which puts today’s wind over it. The wind is an environment risk and the layoff is a pilot risk, and together they shrink your margin. The FAA’s sample adjustment for a pilot who hasn’t flown in several weeks subtracts at least 5 knots, leaving 6.",
    "change": "You switch to a runway that points more into the wind. What else about that runway matters?",
    "answer": "Its length, its surface and any obstacles near it. A runway with less crosswind can still be too short. A flight with an instructor or a calmer day may be the better choice.",
    "find": "PAVE checklist,combined risks,crosswind proficiency,recency,personal minimums,runway change",
    "source": "PHAK 2 · RMH 2",
  },
  "fit": {
    "question": "You slept three hours and keep replaying the same part of a weather briefing, yet you feel awake. Which should you trust?",
    "why": "Trust the three hours of sleep and the repeated replays. Fatigue weakens the same judgment you use to rate yourself, so tired pilots often feel fine until they make a mistake. Reschedule the flight and get some sleep.",
    "change": "You slept three hours and keep losing your place in the briefing. What would make you fit to fly?",
    "answer": "Sleep. A passenger handling the radio or a cup of coffee leaves a tired pilot at the controls. Rest, then run the IMSAFE check again.",
    "find": "IMSAFE,sleep loss,fatigue,pilot fitness,distraction,self assessment,IMSAFE checklist,personal checklist",
    "source": "PHAK 2 · AIM 8-1-1",
  },
  "pave": {
    "question": "You’re tired, fuel is low, fog covers the route and a friend is counting on you for a ride. Which problem should you deal with first?",
    "why": "The friend’s ride. Pressure to keep a promise is the one risk that can make you overlook the others. Once your friend has another way to travel, you can wait for rest, fuel and better weather without a deadline.",
    "change": "Your friend found a ride and the fog lifted. You’re still short on sleep and the fuel truck is late. What now?",
    "answer": "Rest before flying. When you’re fit, check usable fuel against the route, alternatives and reserve. If you’re short, wait for fuel or replan. Recheck the weather too.",
    "find": "PAVE checklist, external pressure, stacked risks, personal minimums, flight planning, 3P model, perceive process perform",
    "source": "PHAK 2",
  },
  "att": {
    "question": "One pilot skips a fuel check because “that happens to other people.” Another skips it because “checklists are for beginners.” What is different about them?",
    "why": "Their reasons. The first pilot shows invulnerability and needs to hear “It could happen to me.” The second shows anti-authority and needs “Follow the rules. They are usually right.” Both should go back and check the fuel.",
    "change": "A third pilot says, “The club can’t tell me what wind I can handle.” Which attitude is that, and what is its antidote?",
    "answer": "Anti-authority. The antidote is “Follow the rules. They are usually right.” Respect the limit and raise any concern with the club before the flight.",
    "find": "hazardous attitudes, antidotes, anti authority, macho, invulnerability, resignation, impulsivity",
    "source": "PHAK 2 Fig 2-4",
  },
};
