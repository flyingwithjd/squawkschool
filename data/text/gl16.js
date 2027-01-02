// GL16 lesson text · Aeronautical Decision Making. Sources: PHAK (FAA-H-8083-25C) Ch 2; Risk Management Handbook
// (FAA-H-8083-2A) Ch 4 and 6; AC 60-22. The ADM module units (AD1 IMSAFE/PAVE/attitudes, AD2 3P/DECIDE/scenarios) are part of this lesson.
export default {
  sections: [
    { id: "why", label: "What ADM is · PHAK 2 · AC 60-22", title: "Set a limit while you have options",
      first: {more:"A decision you can rehearse",text:`You set a 17:30 daylight cutoff. A stronger headwind pushes your destination ETA from 17:15 to 17:45. A nearer airport would put you on the ground by 17:05, but your friend is already driving to the destination. What would you do? <strong>Choose the limit, the place to check it and a second option before the promise starts to matter.</strong>`},
      body: `<p>[[Aeronautical decision-making|ADM]] gives you a repeatable way to spot a change, judge what it could cost and choose what to do while you still have options.</p>
<h3>Decide what you’ll do at the river</h3>
<p>“At the river I’ll recheck the wind and arrival time. If we can’t make our 17:30 daylight cutoff, we’ll stop at the nearer field.” This is one pilot’s plan for these unfamiliar fields. Set your own limits with your instructor and check the applicable rules.</p>
<ul><li><strong>Recognize pressure.</strong> Tell your friend before you leave how to reach the other airport. Now landing there feels like following the plan.</li>
<li><strong>Protect your attention.</strong> Check fuel and frequencies before takeoff. At the river, your [[decision point|Decision point]], you still have time to set up navigation and brief the arrival. Near the pattern you’ll need that attention for traffic. If ATC calls while you’re heads down, keep flying and ask for time.</li>
<li><strong>Rehearse and review.</strong> Cover up the outcome. Tell your instructor what you knew at the river, what you could still do and what made you choose. Would you make the same call if nobody were waiting?</li></ul>
<p><strong>Can you teach [[judgment|Judgment]]?</strong> The PHAK estimates that human factors play a role in about 80% of aviation accidents. It also describes studies in which pilots trained in decision-making made fewer judgment errors. Practice the choice and review it with an instructor even when the flight goes well.</p>
<p>Airlines developed [[crew resource management|CRM]] after accidents exposed gaps in teamwork. Bring that habit to a solo flight. Ask another pilot to challenge your plan before departure. You’re still responsible for deciding. <span class="src">PHAK 2 · Risk Management Handbook · AC 60-22</span></p>`,
      viz: { type: "worked", opts: { example: "gl16/why" } },
      kdr: { k: "Choose a checkpoint where you can still reach a suitable backup airport before your daylight cutoff.", d: "Rehearse what you’d tell a friend before takeoff about when and where you might stop short.", r: "Landing safely after pushing past a limit can make the same gamble feel safer next time.", codes: ["PA.I.H.K4"] } },
    { id: "risk", label: "Hazard, risk and the risk matrix · PHAK 2 · RMH 4 Fig 4-1", title: "Using a risk matrix",
      first: { more: "One hazard at a time", text: `A short, wet runway is a [[hazard|Hazard]]. You could run off the end. How <strong>likely</strong> is that, and how <strong>severe</strong> could the damage be? Those two judgments give you the [[risk|Risk]].</p><p>See which part changes when you pick a longer, dry runway. The ratings here are examples to discuss with an instructor.` },
      body: `<p><strong>Separate the condition from its consequences.</strong> A wet runway can reduce braking. Trees close to the far end can make an overrun more damaging. Name the event you’re rating so you and your instructor are judging the same thing. <span class="src">PHAK 2</span></p>
<p>To read the [[risk matrix|Risk matrix]], pick a row for how likely the event is and a column for how bad it could be. Their intersection gives a risk rating for that hazard. For example, read the occasional row from catastrophic to negligible. Its ratings are high, serious, medium and low. <span class="src">RMH 4 Fig 4-1</span></p>
<ul><li><strong>Likelihood</strong> runs from probable (could happen several times) through occasional (could happen sometime) and remote (unlikely but possible) to improbable (highly unlikely).</li>
<li><strong>Severity</strong> runs from catastrophic (fatalities or total loss) through critical (severe injury or major damage) and marginal (minor injury or damage) to negligible (less than minor).</li></ul>`,
      viz: { type: "riskmatrix" },
      body2: `<p><strong>Read the result.</strong> The FAA’s Risk Management Handbook recommends changing the plan before going if a risk rates high or serious. After making a change, rate the risk that remains. That’s the [[residual risk|Residual risk]]. At medium or low, still look for ways to reduce it. You’ve assessed just one hazard. Check the rest of the flight too. <span class="src">RMH 4</span></p>
<p><strong>More stopping room</strong> can lower the chance of an overrun. Suppose you rate an overrun on the short, wet runway as <strong>occasional</strong> with <strong>critical</strong> consequences. That combination rates <strong>serious</strong>. On a longer, dry runway, you judge the likelihood <strong>remote</strong>. Trees still stand just beyond the end, so the consequences remain critical. Remote and critical gives <strong>medium</strong> on this matrix.</p>
<p><strong>When two risk ratings seem equally plausible, use the more conservative one.</strong> A meeting at the destination can tempt you to call something remote without any new evidence. Ask what actually changed. <span class="src">RMH 4</span></p>
<p>Run the six steps of [[risk management|Risk management]] on the wet runway. <span class="src">PHAK 2 Fig 2-3</span></p>
<ol><li><strong>Identify</strong> the short, wet surface.</li>
<li><strong>Assess</strong> the chance and consequences of an overrun.</li>
<li><strong>Analyze controls.</strong> Compare delaying with using a different airport.</li>
<li><strong>Decide.</strong> Pick the longer, dry field after checking performance, weather and fuel.</li>
<li><strong>Act.</strong> Change course and brief the new arrival.</li>
<li><strong>Monitor.</strong> Rain reaches the new field. Recheck the plan while you still have options.</li></ol>
<p>Four principles apply throughout the flight. Avoid unnecessary risk, make decisions at the appropriate level, weigh the benefits against the costs and keep managing risk as conditions change. As PIC, listen to others and own the decision. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Rate how likely a specific event is and how much harm it could cause. Recheck both after changing plans.", d: "Your tablet still overheats, but you have a current paper chart open. Which part of the risk changes?", r: "A backup chart buried under luggage may be out of reach when the screen goes dark.", codes: ["PA.I.H.K4", "PA.II.B.S4", "PA.I.D.R4"] } },
    { id: "pave", label: "PAVE, personal minimums, external pressures · PHAK 2", title: "PAVE and the wedding flight",
      first: { more: "The pilot, the airplane and the promise", text: `Your passenger needs to make a wedding. Your personal crosswind limit is 10 kt. Your 172S handbook lists 15 kt demonstrated. Today the wind from 270° at 12 kt blows directly across Runway 36. What changes if another airport offers a runway aligned with 300°? Use magnetic directions throughout.</p><p>Try a different runway. Then use [[PAVE]] to find what else needs checking.` },
      body: `<p><strong>Decide how much margin you need before anyone is waiting.</strong> Set [[personal minimums|Personal minimums]] with an instructor. Your airplane’s [[demonstrated crosswind|Demonstrated crosswind]] describes a certification test. That test cannot tell you how well you’ll land on a narrow runway in gusts. Check actual aircraft limitations separately. The 15 kt example comes from one 172S handbook. Other versions can give different values by flap setting. <span class="src">PHAK 2 · 172SPHAUS p. 4-5 · 172SPHBUS-04 p. 4-3</span></p>
<p><strong>Use PAVE on this flight.</strong> The <strong>pilot</strong> has a 10 kt limit. For the <strong>aircraft</strong>, check the handbook, load and performance. Use the V in <strong>environment</strong> to remember wind, gusts, runway heading and surface. The wedding adds [[external pressure|External pressures]]. How might that promise change your judgment of the first three?</p>`,
      viz: [{ type: "worked", opts: { example: "gl16/pave" } }, { type: "mnemo", opts: { set: "pave" } }],
      body2: `<p><strong>Give the passenger a real backup plan.</strong> The four PAVE categories interact. You may talk yourself into accepting a stronger crosswind once it’s too late to drive. Agree on a standard operating procedure ([[SOP]]) for trips with a deadline. <span class="src">PHAK 2</span></p>
<ul><li>Set the latest time you can still make the trip by car.</li>
<li>Leave room for a fuel or weather stop.</li>
<li>Tell the people meeting you how you’ll handle a delay.</li>
<li>Bring what you need for an overnight stay.</li></ul>
<p>One good landing at your limit says little about the next one. Build proficiency with an instructor before raising that limit. Try sorting the risks on a different trip in <a href="/lesson/ad1/pave">Fitness and Risk</a>.</p>`,
      kdr: { k: "A passenger’s deadline can make yesterday’s firm crosswind limit feel negotiable today.", d: "Tell a wedding guest when you’ll switch to driving if the wind exceeds your limit.", r: "A demonstrated crosswind tells you what a test pilot handled. Your own limit depends on recent practice.", codes: ["PA.II.A.R4", "PA.I.D.R4", "PA.I.H.S2"] } },
    { id: "three", label: "3P: Perceive, Process, Perform · PHAK 2", title: "Use the 3Ps when the ceiling falls",
      first: { more: "One decision changes the next", text: `You’re still in clear air. The clouds ahead are starting to hide the ridge and you have a meeting at five. Would you fly this route if the meeting were tomorrow? Try CARE, then switch to TEAM and choose a way to handle the risk.` },
      body: `<p>The [[3P]] model gives you three questions to ask whenever something changes. <span class="src">PHAK 2</span></p>
<ol><li><strong>Perceive with [[PAVE]]. What’s changed?</strong> The ridge is disappearing. You also notice yourself checking the time.</li>
<li><strong>Process with [[CARE]]. What could that mean?</strong> Start with the <strong>consequences</strong>. You could lose sight of terrain. Look for <strong>alternatives</strong>. The airport behind you is still clear. Check your hope for better weather against <strong>reality</strong>. The last three reports show lower ceilings. Then name the <strong>external factor</strong> pushing you to continue. It’s the meeting.</li>
<li><strong>Perform with TEAM. What will you do?</strong> Turn away from the ridge while you still have room in clear air. Check fuel, terrain, traffic and weather before committing to a diversion. Keep monitoring those conditions on the new route. <span class="src">PHAK 2 · RMH 4</span></li></ol>
<p><strong>Listen for “probably.”</strong> If you hear yourself say the weather will probably improve, name the evidence. What observation would make you change course?</p>`,
      viz: { type: "mnemo", opts: { sets: ["care", "team"] } },
      body2: `<p><strong>Which [[TEAM]] strategy did you use?</strong> Before departure you might <strong>transfer</strong> a task to someone qualified, <strong>eliminate</strong> the exposure by canceling or <strong>accept</strong> a small remaining risk after weighing it. In flight, diverting along a clear route can <strong>mitigate</strong> the risk. As [[PIC]] you’re still responsible for the flight. <span class="src">PHAK 2</span></p>
<p>The time you have shapes the decision. A flight school testing new equipment over months is working at the <strong>strategic</strong> level. Planning escape routes with an instructor is <strong>deliberate</strong>. Choosing one as the ridge disappears is <strong>time-critical</strong>. Many training decisions happen in that last setting. <span class="src">PHAK 2 Fig 2-10</span></p>`,
      kdr: { k: "The three Ps help you spot a change, judge its consequences and act while you still have options.", d: "Clouds hide the ridge ahead, but the route behind you is clear. What else could rule out a return?", r: "A diversion around clouds can put the wind on your nose. Recheck arrival fuel using the new groundspeed.", codes: ["PA.I.H.K4", "PA.II.B.S4"] } },
    { id: "p5", label: "SRM and the 5P check · PHAK 2", title: "The 5P check before the options slip behind you",
      first: { more: "Spend attention while you have it", text: `At the midpoint of a 90-minute flight your backup airport is 21 NM away. Half an hour later it’s behind you, 43 NM away. You also have half an hour less fuel. What did waiting cost you?</p><p>At the midpoint of the flight, run through the five Ps. Find at least one reason to update your plan.` },
      body: `<p>Airline crews use [[CRM]] to share information and coordinate decisions. [[Single-pilot resource management|SRM]] applies that idea to one pilot, even with passengers aboard. You manage tasks, automation and risks while keeping track of your position and the terrain. Losing track of rising terrain can lead to controlled flight into terrain ([[CFIT]]), even when the airplane is working normally. <span class="src">PHAK 2</span></p>
<h3>Five things to ask about</h3>
<p>Review the [[5P]] checklist. Is the <strong>plan</strong> still workable? Is the <strong>plane</strong> healthy? How alert is the <strong>pilot</strong>? What do the <strong>passengers</strong> need? Can the <strong>programming</strong> wait?</p>
<h3>Five times to ask</h3>
<ol><li><strong>Preflight.</strong> You have the widest choice of alternatives.</li>
<li><strong>Before takeoff.</strong> Has anything changed during the taxi out?</li>
<li><strong>En route.</strong> Check at the midpoint of the flight. On trips longer than two hours, check hourly.</li>
<li><strong>Before descent.</strong> Update weather, fuel and options while you have spare attention.</li>
<li><strong>Before entering the VFR pattern</strong> or just before the final approach [[fix]] when flying an instrument approach. Decide whether the landing still makes sense. <span class="src">PHAK 2</span></li></ol>
<p>Check sooner if something changes. A planned review gives you a reminder, never a reason to postpone action.</p>`,
      viz: [{ type: "worked", opts: { example: "gl16/p5" } }, { type: "mnemo", opts: { set: "p5" } }],
      body2: `<p><strong>At halfway, look both ways.</strong> The airplane moves past backup airports as it burns fuel. Waiting to pick up destination ATIS may leave you fewer good choices. Fatigue can make you more willing to accept a poor option as the day wears on. <span class="src">PHAK 2</span></p>
<p><strong>Use the people available.</strong> Ask Flight Service for weather or request navigation help from ATC if available. Brief a passenger to point out traffic. If a shortcut would keep your eyes on the GPS when you need to be looking outside, ask for time or decline it. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Halfway through a short flight, review the plan, plane, pilot, passengers and programming.", d: "A passenger feels sick. Ask one question for each P before committing to a closer airport.", r: "Waiting for destination weather can take you past a good alternate. Recheck sooner if conditions change.", codes: ["PA.I.H.K4", "PA.II.B.S4"] } },
    { id: "att", label: "Hazardous attitudes · PHAK 2, Fig 2-4", title: "What’s the pilot thinking?",
      first: {more:"The same action can have different causes",text:`Two pilots want to land in a crosswind beyond their personal limits. One says, “I’ll show them.” The other says, “I’ve never had a problem before.” <strong>Listen for the reason each pilot is taking the risk.</strong>`},
      body: `<p>When you recognize one of the five [[hazardous attitudes|Hazardous attitudes]], label it, say its antidote and choose an action. Try that with the two pilots. One wants to impress an audience. The other feels immune to a bad outcome. <span class="src">PHAK 2 Fig 2-4</span></p>
<ul><li><strong>[[Anti-authority]]</strong> rejects a rule because someone else set it. “Follow the rules. They are usually right.” Check what the procedure protects.</li>
<li><strong>[[Impulsivity]]</strong> pushes you to act before thinking. “Not so fast. Think first.” Identify the problem and follow the appropriate procedure, including any trained immediate actions.</li>
<li><strong>[[Invulnerability]]</strong> makes a familiar risk feel like someone else’s problem. “It could happen to me.” Check today’s wind against your actual limit.</li>
<li><strong>[[Macho]]</strong> puts proving yourself above protecting the margin. “Taking chances is foolish.” Fly the plan you would fly with nobody watching.</li>
<li><strong>[[Resignation]]</strong> hides the options you still have. “I’m not helpless. I can make a difference.” Name one useful step you can take now.</li></ul>
<p>Try the reverse exercise in <a href="/lesson/ad1/att">Fitness and Risk</a>. Choose the response that counters the pilot’s reasoning.</p>`,
      viz: { type: "attitude", opts: {} },
      kdr: { k: "The reason a pilot takes a risk tells you which hazardous attitude to challenge.", d: "“I’ll show my friends I can handle that crosswind.” What thought and action would counter that urge?", r: "Past success can make you feel immune to an accident. Compare today’s wind with your actual limit.", codes: ["PA.I.H.R2", "PA.I.H.K4"] } },
    { id: "hf", label: "Human factors and behavior · PHAK 2 · RMH 6", title: "Catch an error before it becomes a chain",
      first: {more:"Start with the first decision you can change",text:`A late departure, a tired pilot and a passenger who needs to arrive tonight. You can wait, shorten the flight or stay put. <strong>What does each choice actually fix?</strong></p><p>If the only problem is a 40-minute daylight margin, a 20-minute trip may fit where a 55-minute trip won’t. Neither trip solves fatigue at the controls.`},
      body: `<p>[[Human factors]] are the ways human limits and abilities interact with the task, the equipment and other people. Calling a missed fuel check “pilot error” tells you little about how to prevent it. Find a link in the [[accident chain]] that you can change. <span class="src">PHAK 2</span></p>
<p><strong>Build a restart point.</strong> You’re checking fuel when the truck driver asks for a signature. On returning, you see the signed receipt and move on. What got missed? After any interruption, Go back to the last item you know you completed, or restart the section if you’re unsure. Verify actual usable fuel and grade at the airplane, and complete the prescribed checks of samples and caps. The receipt can’t tell you whether the caps are secure. <span class="src">PHAK 2 · AC 120-71B §5.2.3</span></p>
<h3>Same closed runway, two different traps</h3>
<ul><li><strong>[[Expectation bias]]</strong> can change what you perceive. You’ve used 19 Left all month. You read today’s closure of 19 Left as 19 Right, just like last week.</li>
<li><strong>[[Confirmation bias]]</strong> can change what you believe. You read the new notice correctly, then dismiss it because you can’t see an X on the runway.</li></ul>
<p>Fatigue can make both traps harder to catch. Check the current NOTAM and ATIS, read back the assignment and trace it on the diagram. A temporary closure can lack a visible X. If information conflicts, stay clear and resolve it with ATC. <span class="src">RMH 6 · AIM 2-3 · 14 CFR 91.103</span></p>
<h3>Where is the pressure coming from?</h3>
<p>Some arousal can sharpen attention. Overload narrows it. Heat, noise, vibration and low oxygen are <strong>environmental</strong> stressors. Fatigue, missed meals and illness are <strong>physiological</strong>. Grief, pressure at work and high mental workload are <strong>psychological</strong>. The remedy depends on the cause. <span class="src">PHAK 2 Fig 2-16</span></p>
<p>A survey of over 4,000 pilots described links between accident records and disregard for rules, driving violations, thrill seeking, impulsive decisions and underuse of outside help. These are group associations. Use them to ask a practical question about today’s flight. <strong>Whose information haven’t I used yet?</strong> <span class="src">PHAK 2</span></p>`,
      viz: [{ type: "experiment", opts: { id: "chain" } }, { type: "worked", opts: { example: "gl16/hf" } }],
      kdr: { k: "Expectation bias can change what you hear. Confirmation bias can make you dismiss information you heard correctly.", d: "Yesterday 19 Right was closed. Today it’s 19 Left. Describe how each bias could lead you to the wrong runway.", r: "A temporary closure can lack a visible X. Stay clear and resolve conflicting runway information with ATC.", codes: ["PA.I.H.R4", "PA.I.H.K1g", "PA.II.D.R2"] } },
    { id: "decide", label: "Decision-making models · PHAK 2", title: "DECIDE when visibility starts to fade",
      first: {more:"When to compare and when to act",text:`The water tower was easy to see ten minutes ago. Now the next landmark is disappearing. You still have good conditions and several options behind you. <strong>What will tell you a turn onto a new route helped?</strong>`},
      body: `<p>Use [[analytical decision-making|Analytical decision-making]] when there’s time to compare choices. The [[DECIDE]] model helps you separate the <strong>outcome</strong> you need from the <strong>actions</strong> that could produce it. <span class="src">PHAK 2 Fig 2-14</span></p>
<ol><li><strong>Detect</strong> what changed. The next landmark is harder to pick out.</li>
<li><strong>Estimate</strong> the urgency. How fast are you losing safe options?</li>
<li><strong>Choose</strong> a course toward a safe outcome. Get on the ground in clear weather.</li>
<li><strong>Identify</strong> workable solutions. Check a return to your departure airport and a nearer field.</li>
<li><strong>Do</strong> what you chose. Fly a clear route to a suitable field.</li>
<li><strong>Evaluate</strong> the result. Can you see better? Do the weather, fuel and terrain still give you a safe way out?</li></ol>
<p><strong>Don’t skip the first D.</strong> In one PHAK example, an examiner simulated a right engine failure in a twin. The pilot assumed it was the left engine, the one usually emphasized in training, and shut down the good engine. The lesson for any airplane is to identify what actually changed before acting on an assumption. <span class="src">PHAK 2</span></p>`,
      viz: { type: "mnemo", opts: { set: "decide" } },
      body2: `<p><strong>Automatic or [[naturalistic decision-making|Naturalistic decision-making]]</strong> draws on training and experience. When there’s no time to compare plans, a pilot recognizes a familiar pattern, quickly pictures how one response would play out and acts on the first workable option. Pilots typically use it when a situation needs immediate action and no existing procedure covers it. In an FAA example, a large bird crossed a jet’s departure path. The pilot, who knew of an earlier bird strike, held the airplane on the runway a few seconds longer and passed under the bird. This kind of judgment doesn’t replace memory items or a checklist. For a power loss just after takeoff, use the procedure for your airplane. <span class="src">PHAK 2 · RMH 8</span></p>
<p><strong>Context changes the urgency.</strong> The noise of an open cabin door can pull attention away from flying. An instrument-rated pilot flying in cloud under IFR might also be copying an amended clearance. Keep control, ask ATC to stand by if needed and follow the airplane’s procedure when workload allows. <span class="src">PHAK 2 · AFH 18</span></p>
<p><strong>Check the last E.</strong> A closer fuel stop seemed to solve your delay. At the next checkpoint you’re late again. Recalculate what you’ll land with, using the groundspeed and fuel you actually have. A good plan ten minutes ago can need another change now.</p>`,
      kdr: { k: "The two Es in DECIDE ask how urgently you need to act and how well your action worked.", d: "You diverted as landmarks began to fade. What two observations would tell you the new route is safer?", r: "Power loss just after takeoff leaves little time to compare options. Aircraft control and trained immediate actions come first.", codes: ["PA.I.H.K4"] } },
    { id: "pit", label: "Operational pitfalls · PHAK 2, Fig 2-15", title: "Operational pitfalls",
      body: `<p><strong>What’s pushing you to press on in bad weather?</strong> If it’s a meeting at five, change the meeting. If you’d turn back except for your pilot friend saying “I’d make it,” that’s [[peer pressure|Peer pressure]]. Suppose everyone goes home and you still fly past a clear alternate because only your destination will do. That’s [[get-there-itis|Get-there-itis]]. <span class="src">PHAK 2, Fig 2-15</span></p>
<p><strong>Did you hear the change?</strong> You expected Runway 18 and heard “18” when Tower said “27.” That’s [[expectation bias|Expectation bias]]. This time you read back 27 correctly but keep setting up for 18. That’s [[mindset|Mindset]]. Point out the new runway and talk through what changes in your approach. <span class="src">PHAK 2, Fig 2-15</span></p>
<p>Each radio call catches you by surprise. You reach the pattern with the arrival checklist still open. Those are signs of [[getting behind the aircraft|Getting behind the aircraft]]. Ask ATC for time if needed and get set up before continuing. A pilot deliberately descending below instrument approach minimums to find the runway is showing [[duck-under syndrome|Duck-under syndrome]]. Follow the published procedure and go missed when required. <span class="src">PHAK 2, Fig 2-15</span></p>`,
      viz: { type: "mnemo", opts: { set: "pitfalls" } },
      body2: `<p><strong>“I just flew it.”</strong> Familiarity tempts you to skip the walkaround on a second trip. A fuel stain under the wing could have appeared since this morning. Repeat the preflight with the airplane’s checklist. <span class="src">PHAK 2, Fig 2-15</span></p>
<p><strong>Twenty minutes from home.</strong> The ceiling drops and a passenger mentions a dinner reservation. First you dismiss a clear alternate. Then you descend to follow a road in visibility below VFR minimums. Then the road disappears into cloud. <span class="src">PHAK 2, Fig 2-15</span></p>
<p>That’s destination fixation, then [[scud running|Scud running]], then continued VFR into instrument conditions. Break the chain while you still have room to turn in good weather. A lower flight path hides wires against the ground and brings you closer to them. <span class="src">PHAK 2, Fig 2-15</span></p>`,
      kdr: { k: "Under a falling ceiling, you can lose room to turn around while the road is still visible.", d: "Your passenger cancels dinner, but only home will do. Name the trap and a safer option.", r: "Following a road lower brings hard-to-see wires closer to your flight path.", codes: ["PA.I.H.K4", "PA.I.D.R4"] } },
    { id: "sa", label: "Situational awareness and resources · PHAK 2", title: "Situational awareness",
      body: `<p>A map symbol shows where you are. <strong>[[Situational awareness|Situational awareness]]</strong> also means knowing why that position matters and what comes next. If ATC turns you, ask yourself what the vector is for. If the wind changes, check your new groundspeed. <span class="src">PHAK 2</span></p>
<p><strong>Predict first.</strong> The river crossing where you’ll turn is 2 NM ahead. At 90 kt groundspeed you have 80 seconds. At 120 kt you have 60 seconds. How much time does that leave for a one-minute task and a traffic check before the turn? Stress, fatigue and extra tasks make it easy to fixate on one gauge. To break that fixation, look outside, check the flight path and traffic, then return to a regular scan. What changed while you were looking down? <span class="src">PHAK 2</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl16/sa" } }, { type: "mnemo", opts: { set: "safety" } }],
      body2: `<p><strong>Internal resources</strong> include your skills, the airplane handbook, the checklist and the people in the cabin. A briefed passenger can read an item or look for a landmark while you fly. You still verify the action and watch for traffic. <span class="src">PHAK 2</span></p>
<p><strong>External resources</strong> include ATC for help with position, traffic and emergencies, and Flight Service for weather updates. In September 2026 the FAA began cutting its Flight Service radio network outside Alaska from 936 outlets to 262. Before departure, look up an active frequency along your route on a current chart and check NOTAMs. Many remaining outlets use 122.2 MHz, but others don’t, and coverage varies with altitude. You can also get in-flight weather through [[FIS-B]] and use Flight Service online or by phone before and after the flight. <span class="src">AIM 4-2-14 · FAA Flight Service</span></p>
<p><strong>Try the [[SAFETY briefing|SAFETY briefing]]</strong> with a passenger. Demonstrate fastening and releasing the belt and installed shoulder harness. Before you move, tell passengers to fasten both. Check again before takeoff and landing. <span class="src">14 CFR 91.107</span></p>
<p>Agree on a [[sterile flight deck|Sterile flight deck]] during departure and arrival. “Save sightseeing questions until we’re settled. If you see another airplane, smell smoke or feel sick, tell me right away.” <span class="src">PHAK 2 · FAA Safety Briefing Jul/Aug 2013</span></p>`,
      kdr: { k: "Use groundspeed to predict when you’ll reach the next turn. At 120 kt you cover 2 NM each minute.", d: "At 120 kt groundspeed, how much time remains when you’re 1 NM from the river turn?", r: "A minute spent fixing a passenger’s tablet could carry you past the turn. Save that job for later.", codes: ["PA.I.H.R3", "PA.II.B.S4", "PA.VI.C.R5"] } },
    { id: "work", label: "Workload management · PHAK 2", title: "Workload management",
      body: `<p>ATC points out traffic as you search for a frequency and explain the landing to your passenger. Which two jobs could you have done earlier? <strong>[[Workload management|Workload management]]</strong> means making room for the things you can’t schedule. <span class="src">PHAK 2</span></p>
<p><strong>Before the rush</strong>, review the airport diagram and brief passengers. In cruise, stage likely frequencies. Listen for current ATIS, ASOS or AWOS when in range. Monitor tower or CTAF as appropriate and verify the actual runway. Run checklists at the proper time without leaving them to the last moment. <span class="src">PHAK 2</span></p>
<p><strong>Working harder and getting less done?</strong> That can be the first sign of overload. With [[task saturation|Task saturation]], a single job can swallow your attention. Keep flying and looking for traffic. Put the tablet aside and ask ATC for time or help if needed. <span class="src">PHAK 2</span></p>
<p>Use <strong>[[aviate, navigate, communicate|Aviate navigate communicate]]</strong>. Keep the airplane under control throughout. Choose a safe path and tell others what you need as soon as you can. <span class="src">AFH 5 · FAA Managing Distractions</span></p>`,
      viz: [{ type: "workload" }, { type: "mnemo", opts: { set: "anc" } }],
      kdr: { k: "Preparing likely radio frequencies in cruise frees your attention for traffic on arrival.", d: "When could you brief a passenger and get the weather so you’re free to scan on arrival?", r: "Working faster and finishing less can signal overload. Set aside optional tasks and ask ATC for time if needed.", codes: ["PA.I.H.R3", "PA.VI.A.R2"] } },
    { id: "auto", label: "Automation management · PHAK 2", title: "Automation management",
      body: `<p>The route is correct on both screens. How could the airplane still miss the turn? The primary flight display ([[PFD]]) and multifunction display ([[MFD]]) can share one source. The autopilot may still be following a separate heading command. [[Automation bias|Automation bias]] can make a convincing display outweigh what you see the airplane doing. <span class="src">PHAK 2</span></p>
<p><strong>Who’s flying?</strong> The flight director shows steering commands even when you’re flying by hand. Check the autopilot engagement indication before expecting the airplane to follow those commands. <span class="src">IFH 5</span></p>
<p><strong>Read the active mode.</strong> With the autopilot engaged on this panel, green <code>HDG</code> holds the selected heading. White <code>GPS</code> to its left means armed. At capture GPS moves into the green active field. The nose takes time to follow. Always know what’s steering, what could engage next and whether the airplane responds. That’s [[mode awareness|Mode awareness]]. <span class="src">Garmin Nav III CRG §6</span></p>
<p><strong>Try it aloud.</strong> With the autopilot engaged, you’re established on the 120° track in calm air. The blue heading bug is still at 090°. What would happen if you selected [[heading mode|Heading mode]] now?</p>
<details class="worked"><summary>Predict the turn</summary><p>The autopilot would command a left turn toward 090°. Say the expected change before you press a button. Read the new active and armed modes, then check the actual flight path. If the response is wrong, keep control and use the airplane’s disconnect procedure as needed. <span class="src">Garmin Nav III CRG §6</span></p></details>`,
      body2: `<p><strong>Three places to catch an error</strong></p>
<ul><li>Before departure, check waypoint identifiers, leg distances and courses against an independently prepared log or chart.</li>
<li>After changing a navigation source, check for a mode change. On some systems a change from GPS to VOR can drop [[navigation mode|Nav mode]] into [[roll mode|Roll mode]] (<code>ROL</code>). Verify the flight path before working on setup.</li>
<li>In flight, compare actual position with an independent source, such as identifiable landmarks or a suitable VOR. Reliable automation makes it easy to stop checking. <span class="src">PHAK 2</span></li></ul>
<p><strong>New panel?</strong> Learn the controls and disconnect procedure on the ground with the applicable manuals. Work with an instructor before relying on unfamiliar modes. <span class="src">PHAK 2</span></p>
<details class="worked"><summary>How can you keep your hand-flying precise?</summary><p>In a simulator study described in the handbook, experienced pilots of electronic-display airliners showed some loss of precision when asked to fly manually. Try a heading change with your instructor without command bars or autopilot. Check your rollout heading, altitude and airspeed. Repeat after an interruption and compare. <span class="src">PHAK 2</span></p></details>`,
      viz: { type: "experiment", opts: { id: "modes" } },
      kdr: { k: "With the autopilot engaged on this panel, green HDG holds the selected heading while white GPS waits for capture.", d: "In calm air the autopilot tracks 120° with the heading bug at 090°. Which way would selecting HDG turn you?", r: "Two screens can share one wrong waypoint. Check the route against an independently prepared chart.", codes: ["PA.II.B.R1", "PA.II.B.S3", "PA.I.A.R2"] } },
    { id: "scn", label: "Flight decisions", title: "When plans get in the way",
      body: `<p>See what a deadline, a long shift or a conversation can do to your next decision.</p>`,
      viz: { type: "scenario", opts: { set: "gl16" } },
      kdr: { k: "A prepaid booking can put as much pressure on you as a passenger in a hurry.", d: "You’re tired and losing your place on the checklist. What would you decide if the booking were free?", r: "Even a short flight demands full attention during takeoff and landing. Postpone until you’re rested.", codes: ["PA.I.D.R4", "PA.I.H.R2", "PA.I.D.R1", "PA.I.H.R1", "PA.IV.B.R6", "PA.I.H.R3"] } },
  ],
};

export const reasoning = {
  "sa/2": {
    question: "You asked your passenger to keep conversation to a minimum on final. They see an airplane crossing from the right. What do you want them to do?",
    why: "Tell you right away. A short call such as “Airplane on the right, coming across” helps you look in the right place. The point of keeping the cabin quiet is to leave attention for exactly that kind of message.",
    change: "The passenger wants to know which lake you just passed. How would you handle that?",
    answer: "Ask them to save it for the ground. Brief both kinds of example before taxi so they know when to interrupt.",
    find: "SAFETY briefing,passenger briefing,sterile cockpit,sterile flight deck,traffic spotting,when to speak up",
    source: "PHAK 2",
  },
  "work/2": {
    question: "ATC calls during a frequency change. The horizon bar on your attitude indicator is above the miniature airplane and airspeed is increasing. What gets your attention first?",
    why: "Fly the airplane. The horizon bar above the little airplane shows a nose-low attitude. Correct the attitude, check the airspeed and keep a safe flight path. Ask ATC to repeat the call as soon as you can give it attention.",
    change: "You have control and a clear path, but you still need help finding the airport. Do you wait until you’ve tried every display?",
    answer: "Ask for help early. You can tell ATC where you are and what you need while continuing to fly. The priorities tell you which task gets interrupted when the workload rises.",
    find: "aviate navigate communicate,ANC,task saturation,stand by,managing distractions,task priorities",
    source: "PHAK 2 · AFH 5",
  },
  "auto": {
    question: "The autopilot is holding 090°. The GPS route turns to 120°. How can you tell whether the airplane will follow the turn?",
    why: "On this display, green shows what’s steering now. White GPS means it’s armed, waiting to take over. When GPS turns green, check that the airplane actually turns and follows the intended track.",
    change: "With the autopilot engaged, you see white GPS beside green HDG. ATC wants you to stay on this heading. Could the airplane turn without another button press?",
    answer: "Yes. HDG is steering now, but armed GPS can capture when conditions are met. Maintain the assigned heading and use your system’s procedure to remove unwanted capture. Verify the result.",
    find: "autopilot, automation bias, mode awareness, active versus armed, flight mode annunciator, ROL, GFC 700, heading bug, GPS capture",
    source: "PHAK 2 · Garmin Nav III CRG §6",
  },
  "work": {
    question: "Why move work earlier if the same jobs still need doing?",
    why: "A frequency can be staged while workload is low. A traffic call needs attention when it comes. Moving the flexible tasks frees attention for events you cannot schedule.",
    change: "The standby frequency you prepared is different from the one ATC assigns. Was preparing early a mistake?",
    answer: "No. The expected frequency was a starting point. Verify the assignment, clarify any doubt and use the correct one. A plan saves time only if you keep it current.",
    find: "task saturation, task management, workload management, getting behind, aviate navigate communicate, radio setup, ATIS",
    source: "PHAK 2",
  },
  "sa": {
    initial: 2,
    question: "Why can you be behind the airplane while looking at an accurate moving map?",
    why: "The position symbol shows the present. A change in groundspeed changes how soon you’ll reach the next turn. Unless you look ahead you can be exactly on course and still be surprised.",
    change: "A checkpoint is 3 NM ahead. The GPS shows 90 kt over the ground and the airspeed reads 110 kt. How long do you have at this rate?",
    answer: "Two minutes. The checkpoint is on the ground, so use groundspeed. At 90 kt you cover 1½ NM per minute. Use that time to prepare and keep scanning.",
    find: "situational awareness, sterile cockpit, SAFETY passenger briefing, time to checkpoint, external resources, internal resources, task saturation",
    source: "PHAK 2",
  },
  "pit": {
    question: "The valley narrows as the cloud base drops toward a tower. You can still see the road. Why might your options already be disappearing?",
    why: "Lowering cloud and rising ground squeeze the space you can use. You may see pavement long after you’ve lost safe clearance from towers and wires or the room to turn around.",
    change: "A friend cancels dinner, yet the pilot passes two clear alternates because only home will do. Which trap is still active?",
    answer: "Get-there-itis. Even with the deadline gone, fixation on the destination keeps a safer landing place out of consideration.",
    find: "operational pitfalls, scud running, VFR into IMC, peer pressure, get-there-itis, duck-under syndrome, destination fixation, mindset, checklist neglect, pressing on, loss of situational awareness",
    source: "PHAK 2, Fig 2-15",
  },
  "decide": {
    question: "Why separate the goal from the solution in DECIDE?",
    why: "Because one goal can have several solutions. Getting on the ground in clear weather is the goal. When low cloud covers home, an alternate in the clear is a way to reach it. Naming the goal first keeps you from fixating on one airport.",
    change: "What if you turn toward the alternate and the visibility keeps falling?",
    answer: "The last step, Evaluate, tells you the solution is failing. Use the new information to recognize the next problem and act while you still have a clear way out.",
    find: "DECIDE model,choose vs identify,analytical vs naturalistic decision making,detect do evaluate,emergency decision",
    source: "PHAK 2 Fig 2-14",
  },
  "hf": {
    question: "Why can the same shorter route help one pilot and endanger another?",
    why: "When daylight is the limit, an earlier arrival can make a difference. If the limiting factor is the pilot’s fatigue, even the first takeoff demands alertness. Match the response to the cause.",
    change: "You wait an hour with 40 minutes left before your daylight cutoff. How much time remains?",
    answer: "The cutoff passed 20 minutes ago. The backup’s shorter flight time can no longer rescue this daylight plan. Park the airplane, recover and rebrief before a new departure.",
    find: "human factors,accident chain,fatigue,decision stressors,preflight interruption,delay vs divert",
    source: "PHAK 2, 17 · RMH 6",
  },
  "hf/2": {
    initial: 1,
    question: "Why could a pilot read a runway closure correctly and still line up for that runway?",
    why: "The pilot may give more weight to a familiar appearance than to the notice. A temporary closure can have no visible X. Verify the runway identifier and status with current information.",
    change: "Last week Runway 19 Right was closed. Today the notice says 19 Left, but you read it as 19 Right. Which bias fits?",
    answer: "Expectation bias changed what you perceived. If you read the new notice correctly but then dismissed it, that would point to confirmation bias.",
    find: "expectation bias vs confirmation bias,parallel runway closure,yellow X,NOTAM,wrong runway,readback",
    source: "RMH 6 · AIM 2-3",
  },
  "att": {
    question: "Two pilots take the same risk. One wants to impress someone. The other thinks an accident could never happen to them. Would you give them the same advice?",
    why: "No. Listen for the reason. For macho, try “What would I do if nobody were watching?” For invulnerability, try “It could happen to me.” We call that reminder an antidote. Then do something about the risk, such as waiting for the wind to ease.",
    change: "The pilot says the passenger has already made the decision. What thought would help?",
    answer: "That sounds like resignation. Identify one choice the pilot still controls, such as delaying the flight. Explain that choice to the passenger.",
    find: "macho vs invulnerability,impulsivity,anti authority,resignation,five hazardous attitudes and antidotes",
    source: "PHAK 2 Fig 2-4",
  },
  "p5": {
    question: "How can flying closer to your destination make it harder to get on the ground?",
    why: "You can fly past a suitable airport. In the 90-minute flight, the distance back to the other field grows from 21 NM to 43 NM as you burn another 30 minutes of fuel. A midpoint review can catch a trend before both of those changes work against you.",
    change: "You’re planning a three-hour cruise. Should the first routine en route check wait for 90 minutes?",
    answer: "Plan an hourly check on trips over two hours. Recheck sooner if something changes. You’ll also reassess before descent and before entering the VFR traffic pattern.",
    find: "five Ps,5P checklist,midpoint check,ATIS,backup airport,decision points,hourly review",
    source: "PHAK 2",
  },
  "p5/2": {
    question: "How can changing the plan increase risk even if the other airport has good weather?",
    why: "Changing the plan creates a programming task. While you look down to enter the new destination, you could miss the airplane coming from the right. Keep flying and scanning. Enter the change when you have time.",
    change: "ATC offers a shortcut as you approach busy airspace. Can you ask for time?",
    answer: "Yes. Keep flying, communicate what you need and ask for time or decline the shortcut if you can’t manage it safely. Include the passengers in your new plan when workload allows.",
    find: "single pilot resource management,passenger tasks,navigation programming,task saturation,5 Ps",
    source: "PHAK 2",
  },
  "three": {
    question: "Clouds hide a ridge ahead. Flying around it in clear air adds 14 minutes. How does that change your fuel plan?",
    why: "The extra 14 minutes will use fuel you might have counted on for a second diversion. Recheck your fuel margin and the conditions along the new route.",
    change: "Your headwind on the new route is stronger than forecast. How would you check whether you can still reach a suitable airport with fuel to spare?",
    answer: "Use your current groundspeed to update the time to each airport. Use the remaining usable fuel and burn rate to work out how long you can fly. Compare those times and protect your reserve while you still have options.",
    find: "3P model,CARE vs TEAM,changing weather,flight diversion,strategic deliberate time critical,perceive process perform",
    source: "PHAK 2 · RMH 4",
  },
  "pave": {
    question: "You’re taking a friend to a wedding. You set a 10 kt crosswind limit. The forecast starts at 9 kt from the west and rises to 12. Would a different runway help?",
    why: "Yes, if it points more nearly into the wind. The part blowing across the runway depends on the angle. At 90° you get all 12 kt across the runway. At 30° only 6 kt blows across. The rest acts along the runway.",
    change: "How does a 12 kt wind 30° off the tail compare with a 12 kt wind 30° off the nose?",
    answer: "The crosswind component is still 6 kt, but now you also have about 10 kt of tailwind. Recheck limits and performance and look for a suitable runway into wind.",
    find: "maximum demonstrated crosswind vs personal limit,wind angle,runway choice,arrival deadline,PAVE",
    source: "PHAK 2, 11 · 172SPHAUS p. 4-5",
  },
  "pave/2": {
    question: "It’s 3:50. A passenger says, “I promised I’d be there at four.” How can that change your risk if the weather stays the same?",
    why: "Watching the clock tick toward four can have you looking for reasons to go. You may overlook how little you have flown lately or treat the minimum legal visibility as a target.",
    change: "Before the trip you agree to drive if the weather is marginal. Which risk changed?",
    answer: "You reduced external pressure by giving your passenger a way to arrive. Check pilot fitness, aircraft and actual weather again before you fly.",
    find: "external pressure,passenger schedule,personal SOP,PAVE risk categories,backup plan",
    source: "PHAK 2",
  },
  "risk": {
    lessonStart: true,
    initial: {index:2},
    question: "Why does a backup chart change the rating if the tablet can still overheat?",
    why: "It reduces the harm if the tablet fails. The tablet is still sitting in the sun, so the chance of shutdown stays the same. A current chart you can read and reach keeps you navigating without the screen.",
    change: "What if the backup chart is packed under the baggage?",
    answer: "You may be unable to reach it in flight. Put a usable backup within reach and locate yourself on it before relying on that lower rating.",
    find: "hazard vs risk,how to read a risk matrix,likelihood vs severity,tablet failure,residual risk,skewing",
    source: "RMH 4 Fig 4-1 · PHAK 2",
  },
  "why": {
    question: "Why can an earlier stop become harder to choose as you get closer to home?",
    why: "The time you’ve invested and a friend waiting for you can start to feel like reasons to press on. Neither changes the wind or the daylight. An earlier decision point also leaves fuel and time to turn.",
    change: "You told your friend you’d use a nearer airport if your ETA slipped past 17:30. Now the ETA is 17:45. What did that conversation change?",
    answer: "It removes some pressure to continue. Keep the cutoff and use a suitable alternative. Briefing the friend hasn’t altered the arrival time.",
    find: "aeronautical decision making, ADM, decision point, good judgment, personal cutoff, external pressure, diversion trigger, plan continuation",
    source: "PHAK 2 · Risk Management Handbook · AC 60-22",
  },
};
