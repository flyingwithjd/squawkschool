// GL16 lesson text · Aeronautical Decision Making. Sources: PHAK (FAA-H-8083-25C) Ch 2; Risk Management Handbook
// (FAA-H-8083-2A) Ch 4 and 6; AC 60-22. The ADM module units (AD1 IMSAFE/PAVE/attitudes, AD2 3P/DECIDE/scenarios) are part of this lesson.
export default {
  sections: [
    { id: "why", label: "What ADM is · PHAK 2 · AC 60-22", title: "Set a limit while you have options",
      body: `<p>You promised to be home before dark. The wind has shifted and the new arrival time is later than you planned. It’s easier to choose a stopping point now than when the light is fading.</p>
<p><strong>Aeronautical decision-making (ADM)</strong> means using a repeatable way to choose what to do. Before takeoff, name a condition that would change your plan, decide where you’ll check it and have another option ready.</p>
<ul><li><strong>Recognize pressure.</strong> A deadline or a passenger can bias a decision. Tell them in advance that you might stop short.</li>
<li><strong>Protect your attention.</strong> Takeoff and landing leave little time to recover from a distraction. Set up early, defer other tasks and be ready to stop or go around as appropriate.</li>
<li><strong>Rehearse and review.</strong> Use your instructor, other crewmembers, ATC and the tools you have. Compare the decision with what was knowable at the time. A lucky outcome can hide a poor choice.</li></ul>
<p>Judgment improves with deliberate practice. Try making a second plan before you reveal the reasoning. <span class="src">PHAK 2 · Risk Management Handbook</span></p>
<p><strong>Borrow the crew habit.</strong> Airlines developed crew resource management after accidents exposed problems in teamwork and judgment. A solo pilot can still invite a challenge. Before launching, ask the briefer which part of your return plan looks weakest. Decide in advance what evidence would make you stay. <span class="src">PHAK 2</span></p>`,
      viz: { type: "worked", opts: { example: "gl16/why" } },
      kdr: { k: "How time pressure and distraction affect decisions.", d: "Choose a decision point and an alternative before departure.", r: "Assuming experience alone produces good judgment.", codes: ["PA.I.H.K4"] } },
    { id: "risk", label: "Hazard, risk and the risk matrix · PHAK 2 · RMH 4", title: "A hazard is here now; risk is what it could do",
      first: { more: "One hazard at a time", text: `A wet runway is a <strong>hazard</strong>. Running past the end is one possible outcome. How <strong>likely</strong> is it, and how <strong>severe</strong> could it be? Find the intersection, then change the plan and see which part of the risk changes.</p><p>These are sample judgments for practice. Make your own assessment with an instructor.` },
      body: `<p>A <strong>hazard</strong> is a present event, object or circumstance that could contribute to an undesired future event (a forecast of IMC, a tired pilot, a short runway). <strong>Risk</strong> is the future impact of a hazard that isn't controlled or eliminated. <span class="src">PHAK 2</span></p>
<p>The Risk Management Handbook rates risk by <strong>likelihood</strong> and <strong>severity</strong>. <span class="src">RMH 4</span></p>
<ul><li><strong>Likelihood</strong>: probable (may occur several times), occasional (may occur sometime), remote (unlikely but possible), improbable (highly unlikely).</li>
<li><strong>Severity</strong>: catastrophic (fatalities or total loss), critical (severe injury or major damage), marginal (minor injury or damage), negligible (less than minor).</li></ul>`,
      viz: { type: "riskmatrix" },
      body2: `<p><strong>Read the result.</strong> High or serious means no-go on this matrix. Change the plan and reassess. At medium or low, still look for ways to reduce the risk. A rating for one hazard can’t establish whether the whole trip is safe. <span class="src">RMH 4</span></p>
<p><strong>The six-step process</strong> (PHAK Fig 2-3): <span class="src">PHAK 2</span></p>
<ol><li>Identify hazards.</li>
<li>Assess risks.</li>
<li>Analyze controls.</li>
<li>Make control decisions.</li>
<li>Use controls.</li>
<li>Monitor results.</li></ol>
<p><strong>Four principles</strong>: <span class="src">PHAK 2</span></p>
<ul><li>Accept no unnecessary risk.</li>
<li>Make risk decisions at the right level. You're PIC, so don't let ATC or passengers decide for you.</li>
<li>Accept risk when the benefits outweigh the costs.</li>
<li>Build risk management into every stage of planning and flight.</li></ul>`,
      kdr: { k: "Hazard versus risk; likelihood and severity; the risk management process.", d: "Rate a hazard on the matrix and pick controls.", r: "Skewing the assessment to justify going.", codes: ["PA.I.H.K4", "PA.II.B.S4", "PA.I.D.R4"] } },
    { id: "pave", label: "PAVE, personal minimums, external pressures · PHAK 2", title: "PAVE, personal minimums and external pressures",
      body: `<p>The four PAVE categories cover the whole flight. The <a href="#/lesson/ad1">Fitness and Risk</a> unit drills them; here's how they fit together. Set <strong>personal minimums</strong> for each one. Agree on a conservative limit with your instructor before the flight. A 15-knot demonstrated crosswind in a handbook does not cancel your own 10-knot limit. A single landing in 10 knots doesn’t prove you can repeat it in gusts or on a narrow runway. Build proficiency with an instructor before raising the limit. <span class="src">PHAK 2</span></p>`,
      viz: { type: "mnemo", opts: { set: "pave" } },
      body2: `<p>The PHAK calls <strong>external pressures</strong> the single most important key to risk management, because they can make you ignore all the other risks. Defuse them in advance with personal SOPs: <span class="src">PHAK 2</span></p>
<ul><li>Build in time for an extra fuel or weather stop.</li>
<li>Have a backup plan (an airline reservation, or time to drive).</li>
<li>Tell people at the destination you may be late, and how you'll let them know.</li>
<li>Carry an overnight kit so you're not pressured to get home.</li></ul>`,
      kdr: { k: "PAVE; personal minimums; managing external pressures.", d: "Write personal minimums and a personal SOP for external pressures.", r: "Get-there-itis overriding everything else.", codes: ["PA.II.A.R4", "PA.I.D.R4", "PA.I.H.S2"] } },
    { id: "three", label: "3P: Perceive, Process, Perform · PHAK 2", title: "The 3P model: PAVE, CARE, TEAM",
      body: `<p>The 3P model turns the six risk-management steps into a loop you can run in flight: <span class="src">PHAK 2</span></p>
<ol><li><strong>Perceive</strong> hazards with <strong>PAVE</strong>.</li>
<li><strong>Process</strong> them with <strong>CARE</strong>: Consequences, Alternatives, Reality, External factors.</li>
<li><strong>Perform</strong> with <strong>TEAM</strong>: Transfer, Eliminate, Accept, Mitigate.</li></ol>
<p>Then evaluate the result and start again, because your choice creates a new situation. A good rule of thumb: if you hear yourself say it will "probably" be okay, do a reality check. <span class="src">PHAK 2</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["care", "team"] } },
      body2: `<p>Risk management happens on three timescales: <strong>strategic</strong> (long-term and complex), <strong>deliberate</strong> (planning, using experience and brainstorming) and <strong>time-critical</strong> (an on-the-fly mental review in flight). Most flight training happens in the time-critical timeframe. <span class="src">PHAK 2, Fig 2-10</span></p>`,
      kdr: { k: "3P with PAVE, CARE and TEAM.", d: "Run 3P on a scenario aloud.", r: "Deciding once and never re-evaluating.", codes: ["PA.I.H.K4", "PA.II.B.S4"] } },
    { id: "p5", label: "SRM and the 5P check · PHAK 2", title: "SRM and the 5P check",
      body: `<p><strong>CRM</strong> is the effective use of all available resources by a crew. <strong>Single-pilot resource management (SRM)</strong> applies the same idea to one pilot: managing all resources, on board and outside, before and during flight. SRM includes ADM, risk management, task management, automation management, CFIT awareness and situational awareness. <span class="src">PHAK 2</span></p>
<p>The <strong>5P</strong> check is a practical way to do SRM. Review the Plan, the Plane, the Pilot, the Passengers and the Programming at each of these points: <span class="src">PHAK 2</span></p>
<ul><li>preflight (the easiest place to cancel)</li>
<li>just before takeoff</li>
<li>midpoint of the flight, or hourly if the flight is longer than 2 hours</li>
<li>before descent</li>
<li>just before the final approach [[fix]], or before entering the traffic pattern if VFR</li></ul>`,
      viz: { type: "mnemo", opts: { set: "p5" } },
      body2: `<p>The PHAK warns that late nights, fatigue and sustained flight above 5,000 ft can make pilots less critical and more accepting, just as the hardest part of the flight arrives. Plan each arrival as if you might divert. <span class="src">PHAK 2</span></p>
<p><strong>Flying alone?</strong> The same ideas that help a crew share information and tasks also apply to one pilot. Ask ATC for help, use Flight Service, and ask a briefed passenger to help look for traffic. You retain responsibility. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "CRM and SRM; the 5P check and its decision points.", d: "Do a 5P review at each decision point.", r: "Sliding into acceptance mode late in a long flight.", codes: ["PA.I.H.K4", "PA.II.B.S4"] } },
    { id: "att", label: "Hazardous attitudes · PHAK 2, Fig 2-4", title: "Hazardous attitudes and antidotes",
      body: `<p>Five hazardous attitudes interfere with sound decisions. When you catch the thought, <strong>label it as hazardous</strong>, then say its <strong>antidote</strong>. <span class="src">PHAK 2</span></p>
<ul><li><strong>Anti-authority</strong>: "Don't tell me." Antidote: "Follow the rules. They are usually right."</li>
<li><strong>Impulsivity</strong>: "Do something quickly!" Antidote: "Not so fast. Think first."</li>
<li><strong>Invulnerability</strong>: "It won't happen to me." Antidote: "It could happen to me."</li>
<li><strong>Macho</strong>: "I can do it." Antidote: "Taking chances is foolish."</li>
<li><strong>Resignation</strong>: "What's the use?" Antidote: "I'm not helpless. I can make a difference."</li></ul>
<p>Practice them in the <a href="#/lesson/ad1">Fitness and Risk</a> unit.</p>`,
      viz: { type: "attitude", opts: {} },
      kdr: { k: "The five hazardous attitudes and their antidotes.", d: "Name the attitude behind a statement and give its antidote.", r: "Acting on a hazardous attitude.", codes: ["PA.I.H.R2", "PA.I.H.K4"] } },
    { id: "hf", label: "Human factors and behavior · PHAK 2 · RMH 6", title: "Human factors and the accident chain",
      body: `<p><strong>Human factors</strong> are conditions like fatigue, complacency and stress, along with the science of human abilities and limits. They have been documented as a primary contributor to more than 70% of aircraft accidents. "Pilot error" is usually a <strong>chain</strong> of decisions, not one bad choice; break any link and the accident doesn't happen. <span class="src">PHAK 2</span></p>
<p>An FAA-supervised survey of over 4,000 pilots found five traits in accident-prone pilots: <span class="src">PHAK 2</span></p>
<ul><li>disdain for rules</li>
<li>driving-record violations that correlate with their accidents</li>
<li>thrill and adventure seeking</li>
<li>impulsive rather than methodical</li>
<li>underuse of outside information (instructors, ATC, flight service)</li></ul>
<p><strong>Stress</strong>: performance improves with some stress, peaks, then falls off fast. Stressors are environmental (heat, noise, vibration, lack of oxygen), physiological (fatigue, missed meals, illness) and psychological (life events, mental workload). The key is to stop, think and analyze before jumping to a conclusion. <span class="src">PHAK 2</span></p>
<p><strong>Bias</strong>: <span class="src">RMH 6</span></p>
<ul><li><strong>Expectation bias</strong>: you perceive what you expect, such as the usual taxi route or the runway you always use, even when the clearance or NOTAM says otherwise.</li>
<li><strong>Confirmation bias</strong>: you dismiss information that doesn't fit your plan.</li></ul>
<p>Fatigue makes both worse. Read clearances back and verify against the diagram.</p>
<p><strong>Build a restart point.</strong> You’re checking fuel when the fuel truck driver asks for a signature. What will keep “signed for” from turning into “verified”? Return to a known checklist point, confirm quantity and grade at the airplane, and check caps and samples before marking the fuel check complete. <span class="src">PHAK 2</span></p>`,
      viz: { type: "experiment", opts: { id: "chain" } },
      kdr: { k: "Human factors; accident-prone traits; stress; expectation and confirmation bias.", d: "Recognize bias and stress in yourself and counter them.", r: "Expectation bias on taxi or approach.", codes: ["PA.I.H.R4", "PA.I.H.K1g", "PA.II.D.R2"] } },
    { id: "decide", label: "Decision-making models · PHAK 2", title: "Decision-making models: analytical and automatic",
      body: `<p><strong>Analytical</strong> models such as <strong>DECIDE</strong> work when there's time: Detect, Estimate, Choose, Identify, Do, Evaluate. Watch out for misidentifying the problem. In the PHAK's twin example, the pilot feathered the wrong engine because he skipped "detect". <span class="src">PHAK 2</span></p>`,
      viz: { type: "mnemo", opts: { set: "decide" } },
      body2: `<p><strong>Automatic or naturalistic</strong> decision-making is what experts do under time pressure: they recognize a familiar pattern and take the first workable option. It's built by training and experience, which is why you rehearse emergencies until the response is automatic. <span class="src">PHAK 2</span></p>
<p>The same problem can rate differently depending on context. The PHAK's example is a cabin door popping open: minor on a clear VFR day, serious in IMC with a new clearance coming. <span class="src">PHAK 2</span></p>
<p><strong>Check whether your fix worked.</strong> You choose a closer fuel stop after falling behind schedule. The next checkpoint is late too. Recompute the landing fuel right there and compare it with your agreed minimum. A decision based on the old groundspeed can expire before you reach the next town. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Analytical (DECIDE) and automatic decision-making.", d: "Pick the right model for the time available.", r: "Acting before detecting the real problem.", codes: ["PA.I.H.K4"] } },
    { id: "pit", label: "Operational pitfalls · PHAK 2, Fig 2-15", title: "Operational pitfalls",
      body: `<p>A pilot who insists on reaching the destination and a pilot who tries to impress a friend may both launch in bad weather. What is driving each one? In Practice, look for the clue that distinguishes one trap from another. <span class="src">PHAK 2</span></p>`,
      viz: { type: "mnemo", opts: { set: "pitfalls" } },
      body2: `<p>Examiners like scenario questions such as "the ceiling's lowering, you're 20 minutes from home and your passenger has a dinner reservation". Name the pitfall (get-there-itis, scud running, continued VFR into IMC), then give your alternative. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Operational pitfalls.", d: "Name the pitfall in a scenario and the way out.", r: "Scud running and continued VFR into IMC.", codes: ["PA.I.H.K4", "PA.I.D.R4"] } },
    { id: "sa", label: "Situational awareness and resources · PHAK 2", title: "Situational awareness",
      body: `<p><strong>Situational awareness</strong> is the accurate perception and understanding of everything affecting safety before, during and after the flight. That includes understanding <em>why</em> things are happening, for example why you're being vectored. <span class="src">PHAK 2</span></p>
<p><strong>What erodes it</strong>: fatigue, stress and work overload cause fixation. Distractions often start as minor problems (a misbehaving gauge) and become accidents when you stop flying the airplane to deal with them. <span class="src">PHAK 2</span></p>
<p><strong>Resources</strong>: <span class="src">PHAK 2</span></p>
<ul><li><em>Internal</em>: your knowledge and skill, checklists, the POH, and passengers, who can watch for traffic or read checklist items. Reading aloud and touching each control reinforces the action.</li>
<li><em>External</em>: ATC and flight service. ATC can give vectors and traffic advisories and help in emergencies.</li></ul>
<p>Brief passengers with <strong>SAFETY</strong>, and expect a <strong>sterile flight deck</strong> during departure and arrival.</p>`,
      viz: { type: "mnemo", opts: { set: "safety" } },
      body2: `<p class="note"><strong>Superseded:</strong> the PHAK still mentions "Flight Watch" (EFAS on 122.0 MHz). The FAA realigned EFAS into regular Flight Service in 2015 and ended the 122.0 frequency. Get in-flight weather from Flight Service on its published frequencies or 122.2 MHz. <span class="src">FAA Notice JO 7210.887 (2015)</span></p>
<p><strong>Try the next minute.</strong> Point to the airplane’s present position, the next boundary and where the current trend will put you in one minute. If you can point only to the first, simplify the workload. A precise moving symbol can hide a poor prediction. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Situational awareness; internal and external resources; passenger briefing.", d: "Use passengers, checklists, ATC and Flight Service as resources.", r: "Fixating on a minor problem and losing control.", codes: ["PA.I.H.R3", "PA.II.B.S4", "PA.VI.C.R5"] } },
    { id: "work", label: "Workload management · PHAK 2", title: "Workload management",
      body: `<p><strong>Workload management</strong> means planning, prioritizing and sequencing tasks so the essential ones get done. Prepare during low-workload periods for high-workload ones. <span class="src">PHAK 2</span></p>
<ul><li>Review the chart and set frequencies early.</li>
<li>Get ATIS, ASOS or AWOS, then monitor tower or CTAF.</li>
<li>Run checklists well ahead, especially before busy airspace.</li></ul>
<p>The first sign of overload is <strong>working harder but getting less done</strong>, then fixating on one item. Once you're task-saturated, decisions rest on incomplete information. The fix: stop, think, slow down, prioritize. <span class="src">PHAK 2</span></p>
<p>When things go wrong, many instructors teach the order <strong>[[aviate, navigate, communicate|Aviate navigate communicate]]</strong>: fly the airplane first, then work out where you're going, then talk. It's a training aid, not an FAA term, and it matches the AFH's point that controlling the airplane is a pilot's most basic responsibility. <span class="src">AFH 5</span></p>`,
      viz: [{ type: "workload" }, { type: "mnemo", opts: { set: "anc" } }],
      kdr: { k: "Workload management; task saturation.", d: "Front-load tasks and shed load when saturated.", r: "Task saturation in the terminal area.", codes: ["PA.I.H.R3", "PA.VI.A.R2"] } },
    { id: "auto", label: "Automation management · PHAK 2", title: "Automation management",
      body: `<p>Automation (PFD, MFD, GPS and autopilot) is a huge safety advance, but it can hide errors, and it can lull pilots into complacency. Humans are poor passive monitors: the more reliable the system, the worse we watch it. Don't become the "passenger in command". <span class="src">PHAK 2</span></p>
<p><strong>Habits that work</strong>: <span class="src">PHAK 2</span></p>
<ul><li>Before departure, compare the loaded route with an independently prepared log or chart. Check identifiers, distances and courses leg by leg. Two linked displays can repeat the same mistake.</li>
<li>Always know which autopilot modes are engaged and which are armed, and use callouts even when solo.</li>
<li>Use the VOR to back up GPS and vice versa.</li>
<li>Stop, look and read before pushing buttons.</li>
<li>Match automation use to your proficiency.</li></ul>
<p><strong>A known trap</strong>: on some systems, switching the navigation source while the autopilot is tracking in NAV mode drops it to wings-level (ROL) until you re-engage NAV. <span class="src">PHAK 2</span></p>
<p>Keep your stick-and-rudder skills sharp. Automation doesn't replace basic airmanship, and the PHAK says risk rises when pilots believe gadgets make up for skill. <span class="src">PHAK 2</span></p>`,
      body2: `<p><strong>Try it aloud.</strong> Your course line bends at a waypoint. The airplane keeps flying straight. The display shows <code>HDG</code> active and <code>NAV</code> armed. What is actually steering?</p>
<details class="worked"><summary>Check the modes</summary><p>Heading mode is still steering. Armed means ready to engage when its conditions are met. Check the flight path first. If necessary, take control using the airplane’s disconnect procedure. When workload permits, verify the selected navigation source, active leg and capture conditions. That’s [[mode awareness]]. Trusting the line over the airplane’s actual path is [[automation bias]]. <span class="src">PHAK 2 · Aircraft flight manual and avionics supplement</span></p></details>
<p>Before borrowing a familiar model with an unfamiliar panel, practice a frequency change, navigation source change and automation disconnect on the ground. Get an instructor checkout if any step takes all your attention. <span class="src">PHAK 2</span></p>
<details class="worked"><summary>Does a familiar display make you better at hand-flying?</summary><p>A study described in the handbook found some loss of manual precision among experienced electronic-display users asked to fly manually. Treat the finding as a reason to practice, rather than a verdict about every glass-panel pilot. With an instructor, repeat an ordinary heading change with guidance removed. Compare the actual rollout heading, altitude and airspeed. Then repeat after an interruption. <span class="src">PHAK 2</span></p></details>`,
      viz: { type: "experiment", opts: { id: "modes" } },
      kdr: { k: "Automation management; complacency; programming and mode awareness.", d: "Verify programming and call out mode changes.", r: "Complacency and mode confusion.", codes: ["PA.II.B.R1", "PA.II.B.S3", "PA.I.A.R2"] } },
    { id: "scn", label: "Flight decisions", title: "When plans get in the way",
      body: `<p>See what a deadline, a long shift or a conversation can do to your next decision.</p>`,
      viz: { type: "scenario", opts: { set: "gl16" } },
      kdr: { k: "Decision making under pressure, fatigue and distraction.", d: "Apply personal minimums and IMSAFE; go around when rushed.", r: "External pressures and hazardous attitudes.", codes: ["PA.I.D.R4", "PA.I.H.R2", "PA.I.D.R1", "PA.I.H.R1", "PA.IV.B.R6", "PA.I.H.R3"] } },
  ],
};
