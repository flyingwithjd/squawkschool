// GL16 lesson text · Aeronautical Decision Making. Sources: PHAK (FAA-H-8083-25C) Ch 2; Risk Management Handbook
// (FAA-H-8083-2A) Ch 4 and 6; AC 60-22. The ADM module units (AD1 IMSAFE/PAVE/attitudes, AD2 3P/DECIDE/scenarios) are part of this lesson.
export default {
  sections: [
    { id: "why", label: "What ADM is · PHAK 2 · AC 60-22", title: "Set a limit while you have options",
      first: {more:"A decision you can rehearse",text:`A friend is already on the way to meet your flight. The wind has changed. What would make you land somewhere else? <strong>Choose the limit, the place to check it and a second option before the promise starts to matter.</strong>`},
      body: `<p>[[Aeronautical decision-making|ADM]] gives you a repeatable way to spot a change, judge what it could cost and choose what to do while you still have options.</p>
<h3>Give your future self a clear choice</h3>
<p>“At the river I’ll recheck the wind and arrival time. If we can’t make our 17:30 daylight cutoff, we’ll stop at the nearer field.” This is one pilot’s plan for these unfamiliar fields. Set your own limits with your instructor and check the applicable rules.</p>
<ul><li><strong>Recognize pressure.</strong> Tell your friend before you leave how to reach the other airport. Now landing there feels like following the plan.</li>
<li><strong>Protect your attention.</strong> Check the field, fuel and frequencies before takeoff. The river is your [[decision point|Decision point]] because you still have time to change course, brief the arrival and look for traffic.</li>
<li><strong>Rehearse and review.</strong> Cover up the outcome. Tell your instructor what you knew at the river, what you could still do and what made you choose. Would you make the same call if nobody were waiting?</li></ul>
<p><strong>Can you teach [[judgment|Judgment]]?</strong> Yes. The FAA describes fewer judgment errors after pilots trained in realistic decisions. Practicing the choice and reviewing it with an instructor builds skill even on days when everything goes to plan.</p>
<p>Airlines developed [[crew resource management|CRM]] after accidents exposed gaps in teamwork. Bring that habit to a solo flight. Ask another pilot to challenge your plan before departure. Ask ATC for time if a new instruction arrives while you’re busy. You’re still responsible for deciding. <span class="src">PHAK 2 · Risk Management Handbook · AC 60-22</span></p>`,
      viz: { type: "worked", opts: { example: "gl16/why" } },
      kdr: { k: "How time pressure and distraction affect decisions.", d: "Choose a decision point and an alternative before departure.", r: "Assuming experience alone produces good judgment.", codes: ["PA.I.H.K4"] } },
    { id: "risk", label: "Hazard, risk and the risk matrix · PHAK 2 · RMH 4", title: "What changes when you choose a longer runway?",
      first: { more: "One hazard at a time", text: `A short, wet runway is a [[hazard|Hazard]]. You could run off the end. How <strong>likely</strong> is that, and how <strong>severe</strong> could the damage be? Those two judgments give you the [[risk|Risk]].</p><p>See which part changes when you pick a longer, dry runway. The ratings here are examples to discuss with an instructor.` },
      body: `<p><strong>Separate the condition from its consequences.</strong> A wet runway can reduce braking. Trees close to the far end can make an overrun more damaging. Name the event you’re rating so you and your instructor are judging the same thing. <span class="src">PHAK 2</span></p>
<p>To read the [[risk matrix|Risk matrix]], pick a row and a column. <span class="src">RMH 4</span></p>
<ul><li><strong>Likelihood</strong> runs from probable (could happen several times) through occasional (could happen sometime) and remote (unlikely but possible) to improbable (highly unlikely).</li>
<li><strong>Severity</strong> runs from catastrophic (fatalities or total loss) through critical (severe injury or major damage) and marginal (minor injury or damage) to negligible (less than minor).</li></ul>`,
      viz: { type: "riskmatrix" },
      body2: `<p><strong>Read the result.</strong> On this matrix, high or serious means change the plan before going. Rate the [[residual risk|Residual risk]] again. At medium or low, still look for ways to reduce it. You’ve assessed just one hazard. Check the rest of the flight too. <span class="src">RMH 4</span></p>
<p><strong>More stopping room</strong> can lower the chance of an overrun while trees beyond the pavement keep the potential damage high. Check the new cell. Sometimes one step across the matrix leaves you in the same color band.</p>
<p><strong>When two ratings seem equally plausible, use the more conservative one.</strong> A meeting at the destination can tempt you to call something remote without any new evidence. Ask what actually changed. <span class="src">RMH 4</span></p>
<p>Run the six steps of [[risk management|Risk management]] on the wet runway. <span class="src">PHAK 2 Fig 2-3</span></p>
<ol><li><strong>Identify</strong> the short, wet surface.</li>
<li><strong>Assess</strong> the chance and consequences of an overrun.</li>
<li><strong>Analyze controls.</strong> Compare delaying with using a different airport.</li>
<li><strong>Decide.</strong> Pick the longer, dry field after checking performance, weather and fuel.</li>
<li><strong>Act.</strong> Change course and brief the new arrival.</li>
<li><strong>Monitor.</strong> Rain reaches the new field. Recheck the plan while you still have options.</li></ol>
<p>Four principles apply throughout the flight. Avoid unnecessary risk, make decisions at the appropriate level, weigh the benefits against the costs and keep managing risk as conditions change. As PIC, listen to others and own the decision. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Hazard versus risk; likelihood and severity; the risk management process.", d: "Rate a hazard on the matrix and pick controls.", r: "Skewing the assessment to justify going.", codes: ["PA.I.H.K4", "PA.II.B.S4", "PA.I.D.R4"] } },
    { id: "pave", label: "PAVE, personal minimums, external pressures · PHAK 2", title: "PAVE and the wedding flight",
      first: { more: "The pilot, the airplane and the promise", text: `Your passenger needs to make a wedding. You’ve trained in a 10 kt crosswind. Your airplane’s handbook shows 15 kt demonstrated. When the wind picks up, what can you change and still keep your margin?</p><p>Try a different runway. Then use [[PAVE]] to find what else needs checking.` },
      body: `<p><strong>Decide how much margin you need before anyone is waiting.</strong> Set [[personal minimums|Personal minimums]] with an instructor. Your airplane’s [[demonstrated crosswind|Demonstrated crosswind]] describes a certification test. That test cannot tell you how well you’ll land on a narrow runway in gusts. Check actual aircraft limitations separately. <span class="src">PHAK 2 · POH 1</span></p>
<p><strong>Use PAVE on this flight.</strong> The <strong>pilot</strong> has a 10 kt limit. For the <strong>aircraft</strong>, check the handbook, load and performance. Use the V in <strong>environment</strong> to remember wind, gusts, runway heading and surface. The wedding adds [[external pressure|External pressures]]. How might that promise change your judgment of the first three?</p>`,
      viz: [{ type: "worked", opts: { example: "gl16/pave" } }, { type: "mnemo", opts: { set: "pave" } }],
      body2: `<p><strong>Give the passenger a real backup plan.</strong> The four PAVE categories interact. You may talk yourself into accepting a stronger crosswind once it’s too late to drive. Agree on a personal [[SOP]] in advance. <span class="src">PHAK 2</span></p>
<ul><li>Set the latest time you can still make the trip by car.</li>
<li>Leave room for a fuel or weather stop.</li>
<li>Tell the people meeting you how you’ll handle a delay.</li>
<li>Bring what you need for an overnight stay.</li></ul>
<p>One good landing at your limit says little about the next one. Build proficiency with an instructor before raising that limit. Try sorting the risks on a different trip in <a href="#/lesson/ad1/pave">Fitness and Risk</a>.</p>`,
      kdr: { k: "PAVE; personal minimums; managing external pressures.", d: "Write personal minimums and a personal SOP for external pressures.", r: "Get-there-itis overriding everything else.", codes: ["PA.II.A.R4", "PA.I.D.R4", "PA.I.H.S2"] } },
    { id: "three", label: "3P: Perceive, Process, Perform · PHAK 2", title: "Use the 3Ps when the ceiling falls",
      first: { more: "One decision changes the next", text: `You’re still in clear air. The clouds ahead are starting to hide the ridge and you have a meeting at five. Would you fly this route if the meeting were tomorrow? Try CARE, then switch to TEAM and choose a way to handle the risk.` },
      body: `<p>The [[3P]] model gives you three questions to ask whenever something changes. <span class="src">PHAK 2</span></p>
<ol><li><strong>Perceive with [[PAVE]]. What’s changed?</strong> The ridge is disappearing. You also notice yourself checking the time.</li>
<li><strong>Process with [[CARE]]. What could that mean?</strong> You could lose sight of terrain. The airport behind you is still clear. The last three reports show lower ceilings. That meeting is starting to affect your judgment.</li>
<li><strong>Perform with TEAM. What will you do?</strong> Divert to a verified suitable airport along a clear route while you still have room. Then check fuel, terrain, traffic and weather on the new route. <span class="src">PHAK 2 · RMH 4</span></li></ol>
<p><strong>Listen for “probably.”</strong> If you hear yourself say the weather will probably improve, name the evidence. What observation would make you change course?</p>`,
      viz: { type: "mnemo", opts: { sets: ["care", "team"] } },
      body2: `<p><strong>Which [[TEAM]] strategy did you use?</strong> A different route could <strong>mitigate</strong> the risk. Canceling eliminates the exposure for this trip. Before departure you might transfer a task to a qualified person or accept a small remaining risk after weighing it. As [[PIC]] you’re still responsible for the flight. <span class="src">PHAK 2</span></p>
<p>The time you have shapes the decision. A flight school testing new equipment over months is working at the <strong>strategic</strong> level. Planning escape routes with an instructor is <strong>deliberate</strong>. Choosing one as the ridge disappears is <strong>time-critical</strong>. Many training decisions happen in that last setting. <span class="src">PHAK 2 Fig 2-10</span></p>`,
      kdr: { k: "3P with PAVE, CARE and TEAM.", d: "Run 3P on a scenario aloud.", r: "Deciding once and never re-evaluating.", codes: ["PA.I.H.K4", "PA.II.B.S4"] } },
    { id: "p5", label: "SRM and the 5P check · PHAK 2", title: "The 5P check before the options slip behind you",
      first: { more: "Spend attention while you have it", text: `On a 90-minute trip you’ve picked a second airport in case the weather deteriorates. Compare its distance at 45 and 75 minutes. What did waiting cost you?</p><p>At the midpoint of the flight, run through the five Ps. Find at least one reason to update your plan.` },
      body: `<p>Airline crews use [[CRM]] to share information and coordinate decisions. [[Single-pilot resource management|SRM]] applies that idea to one pilot, even with passengers aboard. You manage tasks, automation and risks while keeping track of your position and the terrain. Losing that picture can lead to [[CFIT]]. <span class="src">PHAK 2</span></p>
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
      kdr: { k: "CRM and SRM; the 5P check and its decision points.", d: "Do a 5P review at each decision point.", r: "Sliding into acceptance mode late in a long flight.", codes: ["PA.I.H.K4", "PA.II.B.S4"] } },
    { id: "att", label: "Hazardous attitudes · PHAK 2, Fig 2-4", title: "What’s the pilot thinking?",
      first: {more:"The same action can have different causes",text:`Two pilots want to land in a crosswind beyond their personal limits. One says, “I’ll show them.” The other says, “I’ve never had a problem before.” <strong>Listen for the reason each pilot is taking the risk.</strong>`},
      body: `<p>When you recognize one of the five [[hazardous attitudes|Hazardous attitudes]], label it, say its antidote and choose an action. Try that with the two pilots. One wants to impress an audience. The other feels immune to a bad outcome. <span class="src">PHAK 2 Fig 2-4</span></p>
<ul><li><strong>[[Anti-authority]]</strong> rejects a rule because someone else set it. “Follow the rules. They are usually right.” Check what the procedure protects.</li>
<li><strong>[[Impulsivity]]</strong> pushes you to act before thinking. “Not so fast. Think first.” Identify the problem and follow the appropriate procedure, including any trained immediate actions.</li>
<li><strong>[[Invulnerability]]</strong> makes a familiar risk feel like someone else’s problem. “It could happen to me.” Check today’s wind against your actual limit.</li>
<li><strong>[[Macho]]</strong> puts proving yourself above protecting the margin. “Taking chances is foolish.” Fly the plan you would fly with nobody watching.</li>
<li><strong>[[Resignation]]</strong> hides the options you still have. “I’m not helpless. I can make a difference.” Name one useful step you can take now.</li></ul>
<p>Try the reverse exercise in <a href="#/lesson/ad1/att">Fitness and Risk</a>. Choose the response that counters the pilot’s reasoning.</p>`,
      viz: { type: "attitude", opts: {} },
      kdr: { k: "The five hazardous attitudes and their antidotes.", d: "Name the attitude behind a statement and give its antidote.", r: "Acting on a hazardous attitude.", codes: ["PA.I.H.R2", "PA.I.H.K4"] } },
    { id: "hf", label: "Human factors and behavior · PHAK 2 · RMH 6", title: "Catch an error before it becomes a chain",
      first: {more:"Start with the first decision you can change",text:`A late departure, a tired pilot and a passenger who needs to arrive tonight. You can wait, shorten the flight or stay put. <strong>What does each choice actually fix?</strong></p><p>A shorter flight might solve a daylight problem. It still has a tired pilot at the controls.`},
      body: `<p>[[Human factors]] are the ways human limits and abilities interact with the task, the equipment and other people. Calling a missed fuel check “pilot error” tells you little about how to prevent it. Find a link in the [[accident chain]] that you can change. <span class="src">PHAK 2</span></p>
<p><strong>Build a restart point.</strong> You’re checking fuel when the truck driver asks for a signature. On returning, you see the signed receipt and move on. What got missed? Go back to a known checklist step, verify actual usable fuel and grade at the airplane, and complete the prescribed checks of samples and caps. A signature only tells you that you signed.</p>
<h3>Same closed runway, two different traps</h3>
<ul><li><strong>[[Expectation bias]]</strong> can change what you perceive. You’ve used 19 Left all month. You read today’s closure of 19 Left as 19 Right, just like last week.</li>
<li><strong>[[Confirmation bias]]</strong> can change what you believe. You read the new notice correctly, then dismiss it because you can’t see an X on the runway.</li></ul>
<p>Fatigue can make both traps harder to catch. Check the current NOTAM and ATIS, read back the assignment and trace it on the diagram. A temporary closure can lack a visible X. If information conflicts, stay clear and resolve it with ATC. <span class="src">RMH 6 · AIM 2-3 · 14 CFR 91.103</span></p>
<h3>Where is the pressure coming from?</h3>
<p>Some arousal can sharpen attention. Overload narrows it. Heat, noise, vibration and low oxygen are <strong>environmental</strong> stressors. Fatigue, missed meals and illness are <strong>physiological</strong>. Grief, pressure at work and high mental workload are <strong>psychological</strong>. The remedy depends on the cause. <span class="src">PHAK 2 Fig 2-16</span></p>
<p>A survey of over 4,000 pilots described links between accident records and disregard for rules, driving violations, thrill seeking, impulsive decisions and underuse of outside help. These are group associations. Use them to ask a practical question about today’s flight. <strong>Whose information haven’t I used yet?</strong> <span class="src">PHAK 2</span></p>`,
      viz: [{ type: "experiment", opts: { id: "chain" } }, { type: "worked", opts: { example: "gl16/hf" } }],
      kdr: { k: "How workload, stress and bias can link small errors.", d: "Recognize bias and stress in yourself and counter them.", r: "Expectation bias on taxi or approach.", codes: ["PA.I.H.R4", "PA.I.H.K1g", "PA.II.D.R2"] } },
    { id: "decide", label: "Decision-making models · PHAK 2", title: "DECIDE when visibility starts to fade",
      first: {more:"When to compare and when to act",text:`The water tower was easy to see ten minutes ago. Now the next landmark is disappearing. You still have good conditions and several options behind you. <strong>What will tell you a turn onto a new route helped?</strong>`},
      body: `<p>Use [[analytical decision-making|Analytical decision-making]] when there’s time to compare choices. The [[DECIDE]] model helps you separate the <strong>outcome</strong> you need from the <strong>actions</strong> that could produce it. <span class="src">PHAK 2 Fig 2-14</span></p>
<ol><li><strong>Detect</strong> what changed. The next landmark is harder to pick out.</li>
<li><strong>Estimate</strong> the urgency. How fast are you losing safe options?</li>
<li><strong>Choose</strong> a course toward a safe outcome. Get on the ground in clear weather.</li>
<li><strong>Identify</strong> workable solutions. Check a return to your departure airport and a nearer field.</li>
<li><strong>Do</strong> what you chose. Fly a clear route to a suitable field.</li>
<li><strong>Evaluate</strong> the result. Can you see better? Do the weather, fuel and terrain still give you a safe way out?</li></ol>
<p><strong>Don’t skip the first D.</strong> In one PHAK example, a pilot in a twin assumed the engine that usually failed in training had failed again. The pilot shut down thrust on the working side. The lesson for any airplane is to identify what actually changed before acting on an assumption. <span class="src">PHAK 2</span></p>`,
      viz: { type: "mnemo", opts: { set: "decide" } },
      body2: `<p><strong>Automatic or [[naturalistic decision-making|Naturalistic decision-making]]</strong> draws on training. A pilot recognizes a familiar problem, rapidly checks how a response would play out and acts on a workable option. A loss of power just after takeoff leaves little time to compare plans. Prioritize control and the trained response for that airplane. Verify the result as time permits. <span class="src">PHAK 2 · AFH 18</span></p>
<p><strong>Context changes the urgency.</strong> The noise of an open cabin door can pull attention away from flying. In cloud while copying a clearance, that distraction competes with even more critical work. Keep flying, manage the extra tasks and use the aircraft procedure. <span class="src">PHAK 2 · AFH 18</span></p>
<p><strong>Check the last E.</strong> A closer fuel stop seemed to solve your delay. At the next checkpoint you’re late again. Recalculate what you’ll land with, using the groundspeed and fuel you actually have. A good plan ten minutes ago can need another change now.</p>`,
      kdr: { k: "Analytical (DECIDE) and automatic decision-making.", d: "Pick the right model for the time available.", r: "Acting before detecting the real problem.", codes: ["PA.I.H.K4"] } },
    { id: "pit", label: "Operational pitfalls · PHAK 2, Fig 2-15", title: "Operational pitfalls",
      body: `<p>A pilot who insists on reaching home and one who wants to impress friends might both take off in bad weather. <strong>What would change the decision?</strong> Remove the audience and [[peer pressure|Peer pressure]] eases. Remove the deadline and the pilot with [[get-there-itis|Get-there-itis]] may still reject every other destination. <span class="src">PHAK 2, Fig 2-15</span></p>
<p>In Practice, look for what changed. A pilot who misses each new task is [[getting behind the aircraft|Getting behind the aircraft]]. A pilot deliberately dipping below instrument approach minimums to find the runway is showing [[duck-under syndrome|Duck-under syndrome]]. Name one action that would break each pattern. <span class="src">PHAK 2, Fig 2-15</span></p>`,
      viz: { type: "mnemo", opts: { set: "pitfalls" } },
      body2: `<p><strong>Twenty minutes from home.</strong> The ceiling drops and a passenger mentions a dinner reservation. First you dismiss a clear alternate. Then you descend to follow a road in visibility below VFR minimums. Then the road disappears into cloud. <span class="src">PHAK 2, Fig 2-15</span></p>
<p>That’s destination fixation, then [[scud running|Scud running]], then continued VFR into instrument conditions. Break the chain while you still have room to turn in good weather. A lower flight path hides wires against the ground and brings you closer to them. <span class="src">PHAK 2, Fig 2-15</span></p>`,
      kdr: { k: "Operational pitfalls.", d: "Name the pitfall in a scenario and the way out.", r: "Scud running and continued VFR into IMC.", codes: ["PA.I.H.K4", "PA.I.D.R4"] } },
    { id: "sa", label: "Situational awareness and resources · PHAK 2", title: "Situational awareness",
      body: `<p>A map symbol shows where you are. <strong>[[Situational awareness|Situational awareness]]</strong> also means knowing why that position matters and what comes next. If ATC turns you, ask yourself what the vector is for. If the wind changes, check your new groundspeed. <span class="src">PHAK 2</span></p>
<p><strong>Predict first.</strong> Find the river crossing. With each change, estimate how long you have to prepare for the turn. Stress, fatigue and extra tasks make it easy to fixate on one gauge. To break that fixation, look outside, check the flight path and traffic, then return to a regular scan. What changed while you were looking down? <span class="src">PHAK 2</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl16/sa" } }, { type: "mnemo", opts: { set: "safety" } }],
      body2: `<p><strong>Internal resources</strong> include your skills, the airplane handbook, the checklist and the people in the cabin. A briefed passenger can read an item or look for a landmark while you fly. You still verify the action and watch for traffic. <span class="src">PHAK 2</span></p>
<p><strong>External resources</strong> include ATC for help with position, traffic and emergencies, and Flight Service for weather updates. Use the published frequency for your area. If in doubt, try 122.2 MHz. Coverage varies. <span class="src">AIM 4-2-14</span></p>
<p><strong>Try the [[SAFETY briefing|SAFETY briefing]]</strong> with a passenger. Demonstrate fastening and releasing the belt and installed shoulder harness. Remind them to secure both for taxi, takeoff and landing. <span class="src">14 CFR 91.107</span></p>
<p>Agree on a [[sterile flight deck|Sterile flight deck]] during departure and arrival. “Save sightseeing questions until we’re settled. If you see another airplane, smell smoke or feel sick, tell me right away.” <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Situational awareness; internal and external resources; passenger briefing.", d: "Use passengers, checklists, ATC and Flight Service as resources.", r: "Fixating on a minor problem and losing control.", codes: ["PA.I.H.R3", "PA.II.B.S4", "PA.VI.C.R5"] } },
    { id: "work", label: "Workload management · PHAK 2", title: "Workload management",
      body: `<p>You’re trying to find a frequency, brief a passenger and locate traffic at the same time. Which job needed to wait until now? <strong>[[Workload management|Workload management]]</strong> means making room for the things you can’t schedule. <span class="src">PHAK 2</span></p>
<p><strong>Before the rush</strong>, review the airport diagram and brief passengers. In cruise, stage likely frequencies. Listen for current ATIS, ASOS or AWOS when in range. Monitor tower or CTAF as appropriate and verify the actual runway. Run checklists at the proper time without leaving them to the last moment. <span class="src">PHAK 2</span></p>
<p><strong>Working harder and getting less done?</strong> That can be the first sign of overload. With [[task saturation|Task saturation]], a single job can swallow your attention. Defer the tablet setup, ask ATC for time or help and get the flight back under control. <span class="src">PHAK 2</span></p>
<p>Use <strong>[[aviate, navigate, communicate|Aviate navigate communicate]]</strong>. Keep the airplane under control throughout. Choose a safe path and tell others what you need as soon as you can. <span class="src">AFH 5</span></p>`,
      viz: [{ type: "workload" }, { type: "mnemo", opts: { set: "anc" } }],
      kdr: { k: "Workload management; task saturation.", d: "Front-load tasks and shed load when saturated.", r: "Task saturation in the terminal area.", codes: ["PA.I.H.R3", "PA.VI.A.R2"] } },
    { id: "auto", label: "Automation management · PHAK 2", title: "Automation management",
      body: `<p>The route is correct on both screens. How could the airplane still miss the turn? The primary flight display ([[PFD]]) and multifunction display ([[MFD]]) can share one source. The autopilot may still be following a separate heading command. [[Automation bias|Automation bias]] can make a convincing display outweigh what you see the airplane doing. <span class="src">PHAK 2</span></p>
<p><strong>Read the active mode first.</strong> On this panel, green <code>HDG</code> holds the selected heading. White <code>GPS</code> to its left means armed. At capture GPS moves into the green active field. The nose takes time to follow. Always know what’s steering, what could engage next and whether the airplane responds. That’s [[mode awareness|Mode awareness]]. <span class="src">Garmin Nav III CRG §6</span></p>
<p><strong>Try it aloud.</strong> You’re established on the 120° track in calm air. The blue heading bug is still at 090°. What would happen if you selected [[heading mode|Heading mode]] now?</p>
<details class="worked"><summary>Predict the turn</summary><p>The autopilot would command a left turn toward 090°. Say the expected change before you press a button. Read the new active and armed modes, then check the actual flight path. If the response is wrong, keep control and use the airplane’s disconnect procedure as needed. <span class="src">Garmin Nav III CRG §6</span></p></details>`,
      body2: `<p><strong>Three places to catch an error</strong></p>
<ul><li>Before departure, check waypoint identifiers, leg distances and courses against an independently prepared log or chart.</li>
<li>After changing a navigation source, check for a mode change. On some systems a change from GPS to VOR can drop [[navigation mode|Nav mode]] into [[roll mode|Roll mode]] (<code>ROL</code>). Verify the flight path before working on setup.</li>
<li>In flight, compare actual position with an independent source, such as identifiable landmarks or a suitable VOR. Reliable automation makes it easy to stop checking. <span class="src">PHAK 2</span></li></ul>
<p><strong>New panel?</strong> Learn the controls and disconnect procedure on the ground with the applicable manuals. Work with an instructor before relying on unfamiliar modes. <span class="src">PHAK 2</span></p>
<details class="worked"><summary>How can you keep your hand-flying precise?</summary><p>In a simulator study described in the handbook, experienced pilots of electronic-display airliners showed some loss of precision when asked to fly manually. Try a heading change with your instructor without command bars or autopilot. Check your rollout heading, altitude and airspeed. Repeat after an interruption and compare. <span class="src">PHAK 2</span></p></details>`,
      viz: { type: "experiment", opts: { id: "modes" } },
      kdr: { k: "Automation management; complacency; programming and mode awareness.", d: "Verify programming and call out mode changes.", r: "Complacency and mode confusion.", codes: ["PA.II.B.R1", "PA.II.B.S3", "PA.I.A.R2"] } },
    { id: "scn", label: "Flight decisions", title: "When plans get in the way",
      body: `<p>See what a deadline, a long shift or a conversation can do to your next decision.</p>`,
      viz: { type: "scenario", opts: { set: "gl16" } },
      kdr: { k: "Decision making under pressure, fatigue and distraction.", d: "Apply personal minimums and IMSAFE; go around when rushed.", r: "External pressures and hazardous attitudes.", codes: ["PA.I.D.R4", "PA.I.H.R2", "PA.I.D.R1", "PA.I.H.R1", "PA.IV.B.R6", "PA.I.H.R3"] } },
  ],
};

export const reasoning = {
  "sa/2": {
    question: "Your passenger spots another airplane while you’re on final. What did your briefing tell them to do?",
    why: "Tell you right away. A short call such as “Airplane on the right, coming across” helps you look in the right place. The point of keeping the cabin quiet is to leave attention for exactly that kind of message.",
    change: "The passenger wants to know which lake you just passed. How would you handle that?",
    answer: "Ask them to save it for the ground. Brief both kinds of example before taxi so they know when to interrupt.",
    find: "SAFETY briefing,passenger briefing,sterile cockpit,sterile flight deck,traffic spotting,when to speak up",
    source: "PHAK 2",
  },
  "work/2": {
    question: "ATC calls as you look up a frequency. You glance up and the nose is dropping. What gets your attention first?",
    why: "Fly the airplane. The horizon bar above the little airplane shows a nose-low attitude. Correct the attitude, check the airspeed and keep a safe flight path. Ask ATC to repeat the call as soon as you can give it attention.",
    change: "You have control and a clear path, but you still need help finding the airport. Do you wait until you’ve tried every display?",
    answer: "Ask for help early. You can tell ATC where you are and what you need while continuing to fly. The priorities tell you which task gets interrupted when the workload rises.",
    find: "aviate navigate communicate,ANC,task saturation,stand by,managing distractions,task priorities",
    source: "PHAK 2 · AFH 5",
  },
  "auto": {
    question: "The airplane flies straight past the turn. How could both screens still show the right route?",
    why: "The navigator can display a route while the autopilot holds a selected heading. Compare the active and armed modes with the actual turn or track, especially after a source change.",
    change: "You see white GPS beside green HDG. ATC wants you to stay on this heading. Could the airplane turn without another button press?",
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
    question: "You can still see the road. Why might your options already be disappearing?",
    why: "Lowering cloud and rising ground squeeze the space you can use. You may see pavement long after you’ve lost safe clearance from towers and wires or the room to turn around.",
    change: "A friend cancels dinner, yet the pilot passes two clear alternates because only home will do. Which trap is still active?",
    answer: "Get-there-itis. Even with the deadline gone, fixation on the destination keeps a safer landing place out of consideration.",
    find: "operational pitfalls, scud running, VFR into IMC, peer pressure, get-there-itis, duck-under syndrome, destination fixation, loss of situational awareness",
    source: "PHAK 2, Fig 2-15",
  },
  "decide": {
    question: "Why separate the goal from the solution in DECIDE?",
    why: "Getting on the ground in clear weather is the goal. Returning to your departure point is one possible way. Naming the goal first makes it easier to notice another suitable field if the route home closes.",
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
    change: "You read today’s closure as the one from last week without noticing. Which bias fits?",
    answer: "Expectation bias changed what you perceived. If you read the new notice correctly but then dismissed it, that would point to confirmation bias.",
    find: "expectation bias vs confirmation bias,parallel runway closure,yellow X,NOTAM,wrong runway,readback",
    source: "RMH 6 · AIM 2-3",
  },
  "att": {
    question: "How can two pilots choose the same risky landing for different reasons?",
    why: "One wants to show off. The other thinks an accident couldn’t happen to them. The first needs to drop the contest. The second needs to recognize personal exposure. Both should protect their margin.",
    change: "The pilot says the passenger has already made the decision. What thought would help?",
    answer: "That sounds like resignation. Identify one choice the pilot still controls, such as delaying the flight. Explain that choice to the passenger.",
    find: "macho vs invulnerability,impulsivity,anti authority,resignation,five hazardous attitudes and antidotes",
    source: "PHAK 2 Fig 2-4",
  },
  "p5": {
    question: "How can flying closer to your destination make it harder to get on the ground?",
    why: "You can fly past a suitable airport. The cyan line to it gets longer while your fuel supply falls. A midpoint review can catch a trend before both of those changes work against you.",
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
    question: "Why start the 3P loop again as soon as you turn away from the ridge?",
    why: "You avoided the ridge. The extra 14 minutes will use fuel you might have counted on for a second diversion. Recheck your fuel margin and the conditions along the new route.",
    change: "You divert, then discover the headwind is stronger on the new route. What now?",
    answer: "Check the latest groundspeed and usable fuel against a nearer suitable option. Decide while you can still reach it. Monitoring revealed a new hazard and restarted the loop.",
    find: "3P model,CARE vs TEAM,changing weather,flight diversion,strategic deliberate time critical,perceive process perform",
    source: "PHAK 2 · RMH 4",
  },
  "pave": {
    question: "Why can the same wind be inside your crosswind limit at one airport and outside it at another?",
    why: "The part blowing across the runway depends on the angle. At 90° you get all 12 kt across the runway. At 30° only 6 kt blows across. The rest acts along the runway.",
    change: "What if the new wind is 30° off the tail?",
    answer: "The crosswind component is still 6 kt, but now you also have about 10 kt of tailwind. Recheck limits and performance and look for a suitable runway into wind.",
    find: "maximum demonstrated crosswind vs personal limit,wind angle,runway choice,arrival deadline,PAVE",
    source: "PHAK 2, 11 · POH 1",
  },
  "pave/2": {
    question: "How can a passenger change the risk when the weather stays the same?",
    why: "Watching the clock tick toward four can have you looking for reasons to go. You may overlook how little you have flown lately or treat the minimum legal visibility as a target.",
    change: "Before the trip you agree to drive if the weather is marginal. Which risk changed?",
    answer: "You reduced external pressure by giving your passenger a way to arrive. Check pilot fitness, aircraft and actual weather again before you fly.",
    find: "external pressure,passenger schedule,personal SOP,PAVE risk categories,backup plan",
    source: "PHAK 2",
  },
  "risk": {
    initial: {index:2},
    question: "Why does a backup chart change the rating if the tablet can still overheat?",
    why: "The tablet is still sitting in the sun. The chance of shutdown stays the same. A current chart you can read and reach reduces the harm from losing the screen.",
    change: "What if the backup chart is packed under the baggage?",
    answer: "You may be unable to reach it in flight. Put a usable backup within reach and locate yourself on it before relying on that lower rating.",
    find: "hazard vs risk,how to read a risk matrix,likelihood vs severity,tablet failure,residual risk,skewing",
    source: "RMH 4 · PHAK 2",
  },
  "why": {
    question: "Why can an earlier stop become harder to choose as you get closer to home?",
    why: "The time you’ve invested and a friend waiting for you can start to feel like reasons to press on. Neither changes the wind or the daylight. An earlier decision point also leaves fuel and time to turn.",
    change: "You told your friend about both airports. Now the ETA is 17:45. What has the briefing actually changed?",
    answer: "It removes some pressure to continue. Keep the cutoff and use a suitable alternative. Briefing the friend hasn’t altered the arrival time.",
    find: "aeronautical decision making, ADM, decision point, good judgment, personal cutoff, external pressure, diversion trigger, plan continuation",
    source: "PHAK 2 · Risk Management Handbook · AC 60-22",
  },
};
