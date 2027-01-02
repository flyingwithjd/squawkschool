// GL16 lesson text · Aeronautical Decision Making. Sources: PHAK (FAA-H-8083-25C) Ch 2; Risk Management Handbook
// (FAA-H-8083-2A) Ch 4 and 6; AC 60-22. The ADM module units (AD1 IMSAFE/PAVE/attitudes, AD2 3P/DECIDE/scenarios) are part of this lesson.
export default {
  sections: [
    { id: "frat", label: "Risk assessment form · RMH 3 · RMH 4", title: "Scoring a flight risk assessment",
      body: `<p>A short night, a late start and a gusty arrival can each look manageable alone. Together they raise the chance of an accident. A flight risk assessment tool ([[FRAT]]) puts every hazard for the flight on one form so you see the total. <span class="src">RMH 3</span></p>
<h3>How a scored form works</h3>
<p>A numerical form lists common hazards, such as poor sleep, illness, weather at the destination, night flight and rushed planning. Each has a point value that reflects how much it matters. The FAA publishes a sample. <span class="src">PHAK 2 Fig 2-6 · RMH 3 Fig 3-6</span></p>
<ol><li><strong>Start early.</strong> Hours ahead is enough for a simple flight. Begin days ahead for a complex one. <span class="src">RMH 4</span></li>
<li><strong>Mark every item that applies</strong> and add the points.</li>
<li><strong>Read the range.</strong> Most forms have three: low risk, caution and danger. Decide in advance what you’ll do in each. <span class="src">RMH 3 · PHAK 2</span></li>
<li><strong>Mitigate.</strong> Change the plan to remove or shrink specific items. Leave earlier or later, route around weather or terrain, add a fuel stop, bring an instructor, or arrange other travel for passengers. <span class="src">RMH 5</span></li>
<li><strong>Score it again.</strong> Go when the remaining risk is acceptable. If you can’t get it there, cancel. <span class="src">RMH 4 · RMH 5</span></li></ol>
<p class="note">The point values and ranges in the exercise and questions on this page are examples. Real forms use their own.</p>
<p>On the example form, short sleep and a night arrival score 3 points each. Either one alone is low. Together they total 6, in the caution range. Moving the flight to tomorrow morning fixes both.</p>
<h3>Where a score misleads</h3>
<ul><li><strong>A missing hazard.</strong> No fixed list covers every flight. Run through [[PAVE]] and add what the form left out.</li>
<li><strong>One serious item in a low total.</strong> A single hazard can be serious even when the sum looks fine. Rate anything worrying on the <a href="/lesson/gl16/risk">risk matrix</a>.</li>
<li><strong>Arbitrary cutoffs.</strong> Where one range ends can seem arbitrary, which tempts pilots to argue with the result. Treat a score near a cutoff with care.</li>
<li><strong>No look at each hazard.</strong> A narrative form takes longer. You list each hazard, rate its likelihood and severity, and record how you’ll handle it. <span class="src">RMH 3 · RMH 4</span></li></ul>
<h3>Fix a score you’ve talked down</h3>
<p>The usual mistake is shading answers to get the total you want, such as calling five hours of sleep “good enough.” If you catch yourself rescoring without changing the plan, stop and restore the honest answer. When you’re unsure, take the more conservative value or ask an instructor. Then update the form before departure, because conditions may have moved since you filled it in. <span class="src">RMH 4</span></p>`,
      viz: {"type":"skill","opts":{"id":"frat"}},
      kdr: {"k":"A scored risk form adds up moderate hazards that each look acceptable alone. Lower the total by changing the plan.","d":"Fill in a flight risk assessment for your next flight and name one change that lowers the total.","r":"A low total can hide one serious hazard, and a fixed list can miss one entirely.","codes":["PA.I.H.K4","PA.II.A.K1","PA.I.D.R1","PA.I.D.R3"]} },

    { id: "mins", label: "Personal minimums · RMH 2", title: "Building your personal minimums",
      body: `<p>A flight can be legal and still be more than you’re ready for. You may legally fly in marginal weather at night, for example, even though darkness and low visibility together raise the risk. [[Personal minimums|Personal minimums]] are stricter limits you write for yourself, based on your own experience and current skill. Deciding them in advance gives you a firm reason to wait or divert. <span class="src">RMH 2</span></p>
<h3>Build a baseline from what you’ve flown</h3>
<ol><li><strong>Review the weather categories.</strong> The VFR category means a ceiling above 3,000 ft AGL and visibility above 5 miles. MVFR means a ceiling of 1,000 to 3,000 ft, visibility of 3 to 5 miles, or both. The IFR and LIFR categories cover lower weather. <span class="src">RMH 2 Fig 2-1</span></li>
<li><strong>Record your comfort level, day and night.</strong> Write down the lowest ceiling and visibility you’ve flown recently, regularly and comfortably. Leave a box blank if you haven’t flown in those conditions or weren’t comfortable there. In the FAA’s sample, a pilot comfortable at 2,500 ft and 4 miles by day sets 5,000 ft and 8 miles for night. <span class="src">RMH 2 Fig 2-3</span></li>
<li><strong>Add wind and performance.</strong> Record the most challenging surface wind, gusts, crosswind and turbulence you’ve handled comfortably in the last six to twelve months. Then add your shortest runway, highest terrain and highest [[density altitude|Density altitude]]. If every runway you’ve used was at least 5,000 ft, write 5,000 ft. Keep separate numbers for different aircraft.</li>
<li><strong>Assemble the baseline.</strong> Put all of it in one table. Those numbers are your safety buffer on a normal day. <span class="src">RMH 2 Fig 2-8</span></li></ol>
<h3>Adjust for today’s flight</h3>
<p>Step 5 widens that buffer when something about the flight eats into it. Look across the four [[PAVE]] areas: <strong>pilot</strong> (illness, stress, fatigue, several weeks without flying), <strong>aircraft</strong> (unfamiliar airplane or avionics), <strong>environment</strong> (unfamiliar airport, airspace or terrain) and <strong>external pressures</strong> (a deadline or impatient passengers).</p>
<p>For each factor that applies, the FAA’s example makes all four of these changes: <span class="src">RMH 2 Fig 2-9</span></p>
<ul><li>Add at least 500 ft to the ceiling.</li>
<li>Add at least half a mile to visibility.</li>
<li>Add at least 500 ft to runway length.</li>
<li>Subtract at least 5 kt from wind limits.</li></ul>
<p>Leaving after a full workday for an unfamiliar airport is two factors, so the ceiling and runway each go up 1,000 ft and visibility goes up one mile. These amounts are a starting point. Use larger ones if you fly infrequently.</p>
<p>Step 6 is to <strong>stick to the plan</strong>. A written list also makes a no-go easier to explain to passengers.</p>
<h3>Loosen limits between trips</h3>
<p>The usual mistake is revising a limit while looking at a forecast that misses it. That’s a sign the trip is setting the number. Hold the limit today. Revisit it later, when you can look back honestly at your last few flights. Change one variable at a time, such as visibility alone, and get training and an instructor’s advice before any significant change. <span class="src">RMH 2</span></p>`,
      viz: {"type":"skill","opts":{"id":"personal-mins"}},
      kdr: {"k":"Build personal minimums from conditions you’ve handled comfortably, then add margin for each extra factor on the day.","d":"Write your own baseline for ceiling, visibility, crosswind and runway length.","r":"Revising a limit while studying a forecast that misses it lets the trip set the number.","codes":["PA.I.H.S2","PA.II.A.K1","PA.I.D.R1"]} },









    { id: "why",
      label: "Decision making · PHAK 2 · AC 60-22",
      title: "Aeronautical decision-making",
      body: `<p><strong>[[Aeronautical decision-making|ADM]]</strong> is a structured way to spot a change, judge what it could cost and choose what to do while you still have options. It matters because human factors play a role in about 80% of aviation accidents. Good [[judgment|Judgment]] can be taught. In studies, student pilots trained in decision-making made 10 to 50 percent fewer judgment errors. <span class="src">PHAK 2</span></p>
<h3>Set a decision point before you leave</h3>
<p>A [[decision point|Decision point]] pairs a place with a limit and an action: “At the river I’ll recheck the arrival time. If we can’t land by our 17:30 daylight cutoff, we’ll stop at the nearer field.” Pick a point where the backup is still easy to reach.</p>
<ul><li><strong>Expect the pull to continue.</strong> <strong>Plan continuation bias</strong> is the unconscious urge to stick with the original plan despite signs that it should change. It grows stronger as you near your destination. <span class="src">FAA Safety Briefing, CFIT and Plan Continuation Bias</span> A limit fixed on the ground keeps you from renegotiating in the air. The next page shows <a href="/lesson/gl16/mins">how to build those limits</a>.</li>
<li><strong>Tell people the backup.</strong> When your friend already knows about the nearer field, landing there is part of the plan.</li>
<li><strong>Prepare early.</strong> Have the backup’s frequencies and runway ready before takeoff. Near the pattern you need that attention for traffic. If ATC calls while you’re busy, keep flying and ask for time.</li>
<li><strong>Review the choice afterward.</strong> Judge it by what you knew at the river. A safe landing after pushing past a limit makes the same gamble feel safer next time.</li></ul>
<p>Airlines developed [[crew resource management|CRM]] to help crews share information and use every available resource. Flying alone, you can do the same by asking another pilot to challenge your plan before departure. <span class="src">PHAK 2 · AC 60-22</span></p>`,
      viz: {type: "worked", opts: {example: "gl16/why"}},
      kdr: {k: "Choose a checkpoint where you can still reach a suitable backup airport before your daylight cutoff.", d: "Rehearse what you’d tell a friend before takeoff about when and where you might stop short.", r: "Landing safely after pushing past a limit can make the same gamble feel safer next time.", codes: ["PA.I.H.K4"]} },
    { id: "risk",
      label: "Risk assessment · PHAK 2 · RMH 4 Fig 4-1",
      title: "Using a risk matrix",
      body: `<p>A <strong>[[hazard|Hazard]]</strong> is a present condition, such as a short, wet runway. <strong>[[Risk|Risk]]</strong> is your assessment of what that hazard could cause, such as running off the end. Risk combines how likely the event is and how severe it would be. The ratings on this page are examples. <span class="src">PHAK 2</span></p>
<p>To read the [[risk matrix|Risk matrix]], pick a row for how likely the event is and a column for how bad it could be. Their intersection gives a risk rating for that hazard. For example, read the occasional row from catastrophic to negligible. Its ratings are high, serious, medium and low. <span class="src">RMH 4 Fig 4-1</span></p>
<ul><li><strong>Likelihood</strong> runs from probable (could happen several times) through occasional (could happen sometime) and remote (unlikely but possible) to improbable (highly unlikely).</li>
<li><strong>Severity</strong> runs from catastrophic (fatalities or total loss) through critical (severe injury or major damage) and marginal (minor injury or damage) to negligible (less than minor).</li></ul>`,
      viz: {type: "riskmatrix"},
      body2: `<p><strong>Read the result.</strong> High or serious means no-go until you reduce the risk. After a change, rate what remains. That’s the [[residual risk|Residual risk]]. Medium or low allows a go, and you still reduce it where you can. A matrix rates one hazard at a time. To weigh several hazards together, use a <a href="/lesson/gl16/frat">flight risk assessment form</a>. <span class="src">RMH 3 · RMH 4</span></p>
<p><strong>More stopping room</strong> can lower the chance of an overrun. Suppose you rate an overrun on the short, wet runway as <strong>occasional</strong> with <strong>critical</strong> consequences. That combination rates <strong>serious</strong>. On a longer, dry runway, you judge the likelihood <strong>remote</strong>. Trees still stand just beyond the end, so the consequences remain critical. Remote and critical gives <strong>medium</strong> on this matrix.</p>
<p><strong>When two risk ratings seem equally plausible, use the more conservative one.</strong> Wanting to complete the trip tempts pilots to skew a rating downward. Lower a rating only when something has actually changed. <span class="src">RMH 4</span></p>
<p>Run the six steps of [[risk management|Risk management]] on the wet runway. <span class="src">PHAK 2 Fig 2-3</span></p>
<ol><li><strong>Identify</strong> the short, wet surface.</li>
<li><strong>Assess</strong> the chance and consequences of an overrun.</li>
<li><strong>Analyze controls.</strong> Compare delaying with using a different airport.</li>
<li><strong>Decide.</strong> Pick the longer, dry field after checking performance, weather and fuel.</li>
<li><strong>Act.</strong> Change course and brief the new arrival.</li>
<li><strong>Monitor.</strong> Rain reaches the new field. Recheck the plan while you still have options.</li></ol>
<p>Four principles apply throughout the flight. Avoid unnecessary risk, make decisions at the appropriate level, weigh the benefits against the costs and keep managing risk as conditions change. As pilot in command, you own the decision. <span class="src">PHAK 2</span></p>`,
      kdr: {k: "Rate how likely a specific event is and how much harm it could cause. Recheck both after changing plans.", d: "Your tablet still overheats, but you have a current paper chart open. Which part of the risk changes?", r: "A backup chart buried under luggage may be out of reach when the screen goes dark.", codes: ["PA.I.H.K4", "PA.II.B.S4", "PA.I.D.R4"]} },
    { id: "pave",
      label: "Personal minimums and pressure · PHAK 2",
      title: "Personal minimums under pressure",
      body: `<p>Hold the [[personal minimums|Personal minimums]] you set before the trip, however much your passenger needs to arrive. On this flight to a wedding your crosswind limit is 10 kt. The forecast for Runway 36 is 9 kt, rising to 12. That 1 kt of margin is a warning to line up another option now.</p>
<p>The 15 kt [[demonstrated crosswind|Demonstrated crosswind]] in the 172S handbook records what a test pilot handled during certification. Some editions list different values by flap setting. It says nothing about your skill today. <span class="src">PHAK 2 · 172SPHAUS p. 4-5 · 172SPHBUS-04 p. 4-3</span></p>
<p><strong>Use PAVE on this flight</strong> to see how the <a href="/lesson/ad1/pave">four categories</a> interact. The pilot’s limit, the aircraft’s performance and the wind across the runway are fixed facts. [[External pressure|External pressures]] from the wedding works by bending your reading of them. Pressure also comes from inside: pride, the wish to show off your skills, or reluctance to admit a limit. <span class="src">PHAK 2</span></p>`,
      viz: [{type: "worked", opts: {example: "gl16/pave"}},{type: "mnemo", opts: {set: "pave"}}],
      body2: `<p><strong>Give the passenger a real backup plan</strong> before the day of the trip. A written set of limits makes a no-go easier to explain. For trips with a deadline, adopt a few standard operating procedures ([[SOP]]). <span class="src">PHAK 2 · RMH 2</span></p>
<ul><li>Set the latest time you can still make the trip by car, and decide by then.</li>
<li>Leave room for a fuel or weather stop.</li>
<li>Tell the people meeting you that you’ll call when you land, in place of promising an arrival time.</li>
<li>Carry what you need for an overnight stay.</li></ul>
<p>A must-meet deadline is a reason to <a href="/lesson/gl16/mins">tighten your limits for the day</a>. Save any loosening for a time with no trip pending. <span class="src">RMH 2</span></p>`,
      kdr: {k: "A passenger’s deadline can make yesterday’s firm crosswind limit feel negotiable today.", d: "Tell a wedding guest when you’ll switch to driving if the wind exceeds your limit.", r: "A demonstrated crosswind tells you what a test pilot handled. Your own limit depends on recent practice.", codes: ["PA.II.A.R4", "PA.I.D.R4", "PA.I.H.S2"]} },
    { id: "three",
      label: "3P with CARE and TEAM · PHAK 2",
      title: "Applying the 3P model with CARE and TEAM",
      body: `<p>Clouds are hiding the ridge on your route to a five o’clock meeting. A diversion to an airport in the clear adds 14 minutes. Run the <a href="/lesson/ad1/pave">3P model</a> with a checklist for each step. <span class="src">PHAK 2</span></p>
<ol><li><strong>Perceive with [[PAVE]].</strong> List what changed: the ceiling over the ridge, and your own glances at the clock.</li>
<li><strong>Process with [[CARE]].</strong> <em>Consequences:</em> continuing could put you in cloud near terrain. <em>Alternatives:</em> divert to the clear airport and drive, or turn back. <em>Reality:</em> the last three reports each showed a lower ceiling. <em>External factors:</em> the meeting is pushing you on.</li>
<li><strong>Perform with TEAM.</strong> Choose how to handle the risk and act while you have room in clear air. Then start the loop again, because the extra 14 minutes is a new fact about your fuel. <span class="src">PHAK 2 · RMH 4</span></li></ol>
<p><strong>“Probably” is a cue for a reality check.</strong> If you catch yourself saying the weather will probably improve, find the evidence or change course.</p>`,
      viz: {type: "mnemo", opts: {sets: ["care", "team"]}},
      body2: `<p><strong>[[TEAM]]</strong> lists four ways to handle a risk. <span class="src">PHAK 2</span></p>
<ul><li><strong>Transfer</strong> the decision to someone else, such as consulting a chief instructor or having another qualified pilot act as pilot in command.</li>
<li><strong>Eliminate</strong> the hazard by canceling or waiting for better weather.</li>
<li><strong>Accept</strong> the risk when the benefits outweigh the costs.</li>
<li><strong>Mitigate</strong> it by reducing the likelihood or severity. Diverting around the weather is mitigation.</li></ul>
<p>Risk management happens in three timeframes. A flight school testing new equipment over months works at the <strong>strategic</strong> level. Planning escape routes before departure is <strong>deliberate</strong>. Choosing one as the ridge disappears is <strong>time-critical</strong>, where most flight training happens. <span class="src">PHAK 2 Fig 2-10</span></p>`,
      kdr: {k: "The three Ps help you spot a change, judge its consequences and act while you still have options.", d: "Clouds hide the ridge ahead, but the route behind you is clear. What else could rule out a return?", r: "A diversion around clouds can put the wind on your nose. Recheck arrival fuel using the new groundspeed.", codes: ["PA.I.H.K4", "PA.II.B.S4"]} },
    { id: "p5",
      label: "5P check · PHAK 2",
      title: "Single-pilot resource management and the 5P check",
      body: `<p>Airline crews use [[CRM]] to share information and coordinate decisions. [[Single-pilot resource management|SRM]] applies that idea to one pilot, even with passengers aboard. You manage tasks, automation and risks while keeping track of your position and the terrain. Losing track of rising terrain can lead to controlled flight into terrain ([[CFIT]]), even when the airplane is working normally. <span class="src">PHAK 2</span></p>
<h3>Five things to ask about</h3>
<p>Review the [[5P]] checklist: the <strong>plan</strong> (route, weather, fuel), the <strong>plane</strong> (systems and equipment), the <strong>pilot</strong>, the <strong>passengers</strong> and the <strong>programming</strong> of avionics, including when to leave it alone.</p>
<h3>Five times to ask</h3>
<ol><li><strong>Preflight.</strong> You have the widest choice of alternatives.</li>
<li><strong>Before takeoff.</strong> Account for anything that changed since preflight.</li>
<li><strong>En route.</strong> Check at the midpoint of the flight. On trips longer than two hours, check hourly.</li>
<li><strong>Before descent.</strong> Update weather, fuel and options while you have spare attention.</li>
<li><strong>Before entering the VFR pattern</strong> or just before the final approach [[fix]] when flying an instrument approach. Decide whether the landing still makes sense. <span class="src">PHAK 2</span></li></ol>
<p>These are the latest times to look. Review sooner whenever something changes.</p>`,
      viz: [{type: "worked", opts: {example: "gl16/p5"}},{type: "mnemo", opts: {set: "p5"}}],
      body2: `<p><strong>At halfway, look both ways.</strong> On this 90-minute flight the backup airport is 21 NM away at the midpoint and 43 NM behind you half an hour later. Pilots who wait for destination ATIS often find their best options already behind them. Fatigue can make you more willing to accept a poor option as the day wears on. <span class="src">PHAK 2</span></p>
<p><strong>Use the people available.</strong> Get updated weather from Flight Service or a datalink, and ask ATC for radar vectors. Brief a passenger to point out traffic. If a shortcut would keep your eyes on the GPS when you need to be looking outside, ask for time or decline it. <span class="src">PHAK 2</span></p>`,
      kdr: {k: "Halfway through a short flight, review the plan, plane, pilot, passengers and programming.", d: "A passenger feels sick. Ask one question for each P before committing to a closer airport.", r: "Waiting for destination weather can take you past a good alternate. Recheck sooner if conditions change.", codes: ["PA.I.H.K4", "PA.II.B.S4"]} },
    { id: "att",
      label: "Hazardous attitudes · PHAK 2, Fig 2-4",
      title: "Recognizing hazardous attitudes in flight",
      body: `<p>In real flying, [[hazardous attitudes|Hazardous attitudes]] rarely announce themselves in the handbook’s words. Use the <a href="/lesson/ad1/att">five attitudes and their antidotes</a> and listen for the motive underneath.</p>
<ul><li><strong>Experience as a shield.</strong> “I’ve flown this pass fifty times” treats past success as protection. That’s [[invulnerability|Invulnerability]].</li>
<li><strong>An audience.</strong> A camera on the panel or friends on the ramp can turn an ordinary landing into a performance. That’s [[macho|Macho]].</li>
<li><strong>A rule that seems optional.</strong> “That restriction is meant for airliners” is [[anti-authority|Anti-authority]].</li>
<li><strong>Hurry that feels productive.</strong> Launching to beat the weather before reading the forecast is [[impulsivity|Impulsivity]].</li>
<li><strong>Going along.</strong> Accepting a doubtful plan because a more experienced passenger suggested it is [[resignation|Resignation]]. The handbook warns that resigned pilots may accept unreasonable requests just to be agreeable. <span class="src">PHAK 2 Fig 2-4</span></li></ul>
<p>Once you name the attitude, say its antidote and take the matching action while the choice is still open.</p>`,
      viz: {type: "attitude", opts: {counter: true}},
      kdr: {k: "The reason a pilot takes a risk tells you which hazardous attitude to challenge.", d: "“I’ll show my friends I can handle that crosswind.” What thought and action would counter that urge?", r: "Past success can make you feel immune to an accident. Compare today’s wind with your actual limit.", codes: ["PA.I.H.R2", "PA.I.H.K4"]} },
    { id: "hf",
      label: "Human factors · PHAK 2 · RMH 6",
      title: "Human factors, errors and bias",
      body: `<p>[[Human factors]] are the ways human limits and abilities interact with the task, the equipment and other people. Accidents usually come from a series of events and decisions, an [[accident chain]]. Break the link that matters. A shorter route fixes a daylight problem and does nothing for a tired pilot. <span class="src">PHAK 2</span></p>
<p><strong>Build a restart point.</strong> You’re checking fuel when the truck driver asks for a signature. The signed receipt makes the job feel finished. After any interruption, go back to the last item you know you completed, or restart the section if you’re unsure. Verify actual usable fuel and grade at the airplane, and complete the prescribed checks of samples and caps. The receipt can’t tell you whether the caps are secure. <span class="src">PHAK 2 · AC 120-71B §5.2.3</span></p>
<h3>Same closed runway, two different traps</h3>
<ul><li><strong>[[Expectation bias]]</strong> can change what you perceive. You’ve used 19 Left all month. You read today’s closure of 19 Left as 19 Right, just like last week.</li>
<li><strong>[[Confirmation bias]]</strong> can change what you believe. You read the new notice correctly, then dismiss it because you can’t see an X on the runway.</li></ul>
<p>Either bias can leave you continuing a plan despite clues that it’s wrong, the same outcome as plan continuation bias. Fatigue makes both harder to catch. Check the current NOTAM and ATIS, read back the assignment and trace it on the diagram. A temporary closure can lack a visible X. If information conflicts, stay clear and resolve it with ATC. <span class="src">RMH 6 · AIM 2-3 · 14 CFR 91.103</span></p>
<h3>Stressors</h3>
<p>Some arousal can sharpen attention. Overload narrows it. Heat, noise, vibration and low oxygen are <strong>environmental</strong> stressors. Fatigue, missed meals and illness are <strong>physiological</strong>. Grief, pressure at work and high mental workload are <strong>psychological</strong>. The remedy depends on the cause. <span class="src">PHAK 2 Fig 2-16</span></p>
<p>A survey of over 4,000 pilots described links between accident records and disregard for rules, driving violations, thrill seeking, impulsive decisions and underuse of outside help. These are group associations. The practical use is to ask whose information you haven’t used yet. <span class="src">PHAK 2</span></p>`,
      viz: [{type: "experiment", opts: {id: "chain"}},{type: "worked", opts: {example: "gl16/hf"}}],
      kdr: {k: "Expectation bias can change what you hear. Confirmation bias can make you dismiss information you heard correctly.", d: "Last week 19 Right was closed. Today it’s 19 Left. Describe how each bias could lead you to the wrong runway.", r: "A temporary closure can lack a visible X. Stay clear and resolve conflicting runway information with ATC.", codes: ["PA.I.H.R4", "PA.I.H.K1g", "PA.II.D.R2"]} },
    { id: "decide",
      label: "DECIDE model · PHAK 2",
      title: "The DECIDE model",
      body: `<p>Use [[analytical decision-making|Analytical decision-making]] when there’s time to compare choices. The <strong>[[DECIDE]]</strong> model is a six-step loop that separates the <strong>outcome</strong> you need from the <strong>actions</strong> that produce it. Here, low cloud has moved over your home airport. <span class="src">PHAK 2 Fig 2-14 · AC 60-22</span></p>
<ol><li><strong>Detect</strong> that something changed, or that an expected change didn’t happen. Landmarks toward home are fading and home reports low cloud.</li>
<li><strong>Estimate</strong> the need to react. The cloud is spreading, so you have minutes to choose.</li>
<li><strong>Choose</strong> a desirable outcome. Land safely in clear weather.</li>
<li><strong>Identify</strong> actions that reach that outcome. Compare the nearby alternate with a return to your departure airport.</li>
<li><strong>Do</strong> the best one. Turn toward the alternate.</li>
<li><strong>Evaluate</strong> the effect. If visibility on the new route keeps falling, the action failed and the loop starts over.</li></ol>
<p><strong>Don’t skip the first D.</strong> In one PHAK example, an examiner simulated a right engine failure in a twin. The pilot assumed it was the left engine, the one usually emphasized in training, and shut down the good engine. The lesson for any airplane is to identify what actually changed before acting on an assumption. <span class="src">PHAK 2</span></p>`,
      viz: {type: "mnemo", opts: {set: "decide"}},
      body2: `<p><strong>Automatic or [[naturalistic decision-making|Naturalistic decision-making]]</strong> draws on training and experience. When there’s no time to compare plans, a pilot recognizes a familiar pattern, quickly pictures how one response would play out and acts on the first workable option. Pilots typically use it when a situation needs immediate action and no existing procedure covers it. In an FAA example, a large bird crossed a jet’s departure path. The pilot, who knew of an earlier bird strike and had clear runway ahead with no obstacles, held the airplane on the runway a few seconds longer and passed under the bird. This kind of judgment doesn’t replace memory items or a checklist. For a power loss just after takeoff in a 172S, lower the nose to hold 70 KIAS with flaps up or 65 KIAS with flaps down. <span class="src">PHAK 2 · RMH 8 · C172S POH 3</span></p>
<p><strong>Context changes the urgency.</strong> A cabin door that pops open on a clear day is a minor problem. The same event in cloud, while copying an amended clearance, adds real workload. Either way, fly the airplane, leave the door alone, tell ATC to stand by if needed and land as soon as practicable. <span class="src">PHAK 2 · AFH 18</span></p>
`,
      kdr: {k: "The two Es in DECIDE ask how urgently you need to act and how well your action worked.", d: "You diverted as landmarks began to fade. What two observations would tell you the new route is safer?", r: "Power loss just after takeoff leaves little time to compare options. Aircraft control and trained immediate actions come first.", codes: ["PA.I.H.K4"]} },
    { id: "pit",
      label: "Operational pitfalls · PHAK 2, Fig 2-15",
      title: "Operational pitfalls",
      body: `<p>Operational pitfalls are classic traps that catch experienced pilots who want to finish as planned, please passengers and meet schedules. Several often chain together on one flight. <span class="src">PHAK 2, Fig 2-15</span></p>
<p><strong>Twenty minutes from home</strong>, the ceiling drops. You pass a clear alternate because only home will do. That’s <strong>[[get-there-itis|Get-there-itis]]</strong>, the pilot’s name for <a href="/lesson/gl16/why">plan continuation bias</a>. If a pilot friend saying “I’d make it” tipped the choice, <strong>[[peer pressure|Peer pressure]]</strong> is at work too.</p>
<p>Next you descend to follow a road in visibility below VFR minimums. That’s <strong>[[scud running|Scud running]]</strong>. Flying lower brings you closer to towers and wires and leaves less room to turn around. When the road disappears, you’ve <strong>continued VFR into instrument conditions</strong>. Break the chain at the first link, while you can still turn in good weather. <span class="src">PHAK 2, Fig 2-15</span></p>`,
      viz: {type: "mnemo", opts: {set: "pitfalls"}},
      body2: `<ul><li><strong>[[Mindset|Mindset]].</strong> You can’t adjust to a change. Tower switches you from Runway 9 to 27, you read it back correctly and keep setting up for 9. Say what changed and replan the approach.</li>
<li><strong>[[Getting behind the aircraft|Getting behind the aircraft]].</strong> Events keep surprising you. Ask ATC for time and get set up. Left unchecked, it leads to loss of positional or situational awareness.</li>
<li><strong>[[Duck-under syndrome|Duck-under syndrome]].</strong> Descending below minimums on an instrument approach to find the runway. Go missed when the procedure requires it.</li>
<li><strong>Neglect of planning, preflight and checklists.</strong> “I just flew it” skips the walkaround. A leak can start between flights, so use the checklist every time.</li>
<li>The list also includes flying without adequate fuel reserves, descending below the minimum en route altitude and flying outside the airplane’s limits. <span class="src">PHAK 2, Fig 2-15</span></li></ul>`,
      kdr: {k: "Under a falling ceiling, you can lose room to turn around while the road is still visible.", d: "Your passenger cancels dinner, but only home will do. Name the trap and a safer option.", r: "Following a road lower brings hard-to-see wires closer to your flight path.", codes: ["PA.I.H.K4", "PA.I.D.R4"]} },
    { id: "sa",
      label: "Situational awareness and resources · PHAK 2",
      title: "Situational awareness",
      body: `<p>A map symbol shows where you are. <strong>[[Situational awareness|Situational awareness]]</strong> also means knowing why that position matters and what comes next. When ATC turns you, know what the vector is for. When the wind changes, work out what the new groundspeed does to your timing. <span class="src">PHAK 2</span></p>
<p><strong>Predict first.</strong> The river crossing where you’ll turn is 2 NM ahead. At 90 kt groundspeed you have 80 seconds. At 120 kt you have 60 seconds. At 120 kt a one-minute task uses all of it. Stress, fatigue and extra tasks make it easy to fixate on one gauge. To break that fixation, look outside, check the flight path and traffic, then return to a regular scan. <span class="src">PHAK 2</span></p>`,
      viz: [{type: "worked", opts: {example: "gl16/sa"}},{type: "mnemo", opts: {set: "safety"}}],
      body2: `<p><strong>Internal resources</strong> include your skills, the airplane handbook, the checklist and the people in the cabin. A briefed passenger can read an item or look for a landmark while you fly. You still verify the action and watch for traffic. <span class="src">PHAK 2</span></p>
<p><strong>External resources</strong> include ATC for help with position, traffic and emergencies, and Flight Service for weather updates. In September 2026 the FAA began cutting its Flight Service radio network outside Alaska from 936 outlets to 262. Before departure, look up an active frequency along your route on a current chart and check NOTAMs. Many remaining outlets use 122.2 MHz, but others don’t, and coverage varies with altitude. You can also get in-flight weather through [[FIS-B]] and use Flight Service online or by phone before and after the flight. <span class="src">AIM 4-2-14 · FAA Flight Service</span></p>
<p><strong>Try the [[SAFETY briefing|SAFETY briefing]]</strong> with a passenger. Demonstrate fastening and releasing the belt and installed shoulder harness. Before you move, tell passengers to fasten both. Check again before takeoff and landing. <span class="src">14 CFR 91.107</span></p>
<p>Agree on a [[sterile flight deck|Sterile flight deck]] during departure and arrival. “Save sightseeing questions until we’re settled. If you see another airplane, smell smoke or feel sick, tell me right away.” <span class="src">PHAK 2 · FAA Safety Briefing Jul/Aug 2013</span></p>`,
      kdr: {k: "Use groundspeed to predict when you’ll reach the next turn. At 120 kt you cover 2 NM each minute.", d: "At 120 kt groundspeed, how much time remains when you’re 1 NM from the river turn?", r: "A minute spent fixing a passenger’s tablet could carry you past the turn. Save that job for later.", codes: ["PA.I.H.R3", "PA.II.B.S4", "PA.VI.C.R5"]} },
    { id: "work",
      label: "Workload management · PHAK 2",
      title: "Workload management",
      body: `<p><strong>[[Workload management|Workload management]]</strong> means planning and sequencing tasks so the busy parts of a flight have room for surprises, such as a traffic call on arrival. <span class="src">PHAK 2</span></p>
<p><strong>Before the rush</strong>, review the airport diagram and brief passengers. In cruise, stage likely frequencies. Listen for current ATIS, ASOS or AWOS when in range. Monitor tower or CTAF as appropriate and verify the actual runway. Run checklists at the proper time without leaving them to the last moment. <span class="src">PHAK 2</span></p>
<p><strong>Working harder and accomplishing less</strong> is the first sign of overload. With [[task saturation|Task saturation]], a single job can swallow your attention. Keep flying and looking for traffic. Stop, think, slow down and prioritize. Put optional tasks aside and ask ATC for time. <span class="src">PHAK 2</span></p>
<p>When things go wrong, use <strong>[[aviate, navigate, communicate|Aviate navigate communicate]]</strong>. Keep the airplane under control throughout. Choose a safe path and tell others what you need as soon as you can. <span class="src">AFH 5 · FAA Managing Distractions</span></p>`,
      viz: [{type: "workload"},{type: "mnemo", opts: {set: "anc"}}],
      kdr: {k: "Preparing likely radio frequencies in cruise frees your attention for traffic on arrival.", d: "When could you brief a passenger and get the weather so you’re free to scan on arrival?", r: "Working faster and finishing less can signal overload. Set aside optional tasks and ask ATC for time if needed.", codes: ["PA.I.H.R3", "PA.VI.A.R2"]} },
    { id: "auto",
      label: "Automation management · PHAK 2",
      title: "Automation management",
      body: `<p>A correct route on the screen doesn’t mean the autopilot is following it. The primary flight display ([[PFD]]) and multifunction display ([[MFD]]) show the route even while the autopilot holds a separate heading. [[Automation bias|Automation bias]] can make a convincing display outweigh what you see the airplane doing. <span class="src">PHAK 2</span></p>
<p><strong>Confirm the autopilot is engaged.</strong> The flight director shows steering commands even when you’re flying by hand. Check the autopilot engagement indication before expecting the airplane to follow those commands. <span class="src">IFH 5</span></p>
<p><strong>Read the active mode.</strong> With the autopilot engaged on this panel, green <code>HDG</code> holds the selected heading. White <code>GPS</code> to its left means armed. At capture GPS moves into the green active field. The nose takes time to follow. Always know what’s steering, what could engage next and whether the airplane responds. That’s [[mode awareness|Mode awareness]]. <span class="src">Garmin Nav III CRG §6</span></p>
<p><strong>Try it aloud.</strong> With the autopilot engaged, you’re established on the 120° track in calm air. The blue heading bug is still at 090°. What would happen if you selected [[heading mode|Heading mode]] now?</p>
<details class="worked"><summary>Predict the turn</summary><p>The autopilot would command a left turn toward 090°. Say the expected change before you press a button. Read the new active and armed modes, then check the actual flight path. The FAA sums this up as anticipate, act, verify. If the response is wrong, take control. On a 172S with the GFC 700, grip the control wheel and press the autopilot disconnect button on it. <span class="src">Garmin Nav III CRG §6 · RMH 7 · 172SPHBUS-04 §3</span></p></details>`,
      body2: `<p><strong>Three places to catch an error</strong></p>
<ul><li>Before departure, check waypoint identifiers, leg distances and courses against an independently prepared log or chart.</li>
<li>After changing a navigation source, check for a mode change. On some systems a change from GPS to VOR can drop [[navigation mode|Nav mode]] into [[roll mode|Roll mode]] (<code>ROL</code>). Verify the flight path before working on setup.</li>
<li>In flight, compare actual position with an independent source, such as identifiable landmarks or a suitable VOR. Reliable automation makes it easy to stop checking. <span class="src">PHAK 2 · RMH 7</span></li></ul>
<p><strong>On a new panel,</strong> learn the controls and disconnect procedure on the ground with the applicable manuals. Work with an instructor before relying on unfamiliar modes. <span class="src">PHAK 2</span></p>
<details class="worked"><summary>How can you keep your hand-flying precise?</summary><p>In a simulator study described in the handbook, experienced pilots of electronic-display airliners showed some loss of precision when asked to fly manually. Try a heading change with your instructor without command bars or autopilot. Check your rollout heading, altitude and airspeed. Repeat after an interruption and compare. <span class="src">PHAK 2</span></p></details>`,
      viz: {type: "experiment", opts: {id: "modes"}},
      kdr: {k: "With the autopilot engaged on this panel, green HDG holds the selected heading while white GPS waits for capture.", d: "In calm air the autopilot tracks 120° with the heading bug at 090°. Which way would selecting HDG turn you?", r: "Two screens can share one wrong waypoint. Check the route against an independently prepared chart.", codes: ["PA.II.B.R1", "PA.II.B.S3", "PA.I.A.R2"]} },
    { id: "scn",
      label: "Flight decisions",
      title: "Decision-making scenarios",
      body: `<p>See what a deadline, a long shift or a conversation can do to your next decision.</p>`,
      viz: {type: "scenario", opts: {set: "gl16"}},
      kdr: {k: "A prepaid booking can put as much pressure on you as a passenger in a hurry.", d: "You’re tired and losing your place on the checklist. What would you decide if the booking were free?", r: "Even a short flight demands full attention during takeoff and landing. Postpone until you’re rested.", codes: ["PA.I.D.R4", "PA.I.H.R2", "PA.I.D.R1", "PA.I.H.R1", "PA.IV.B.R6", "PA.I.H.R3"]} },
  ],
};

export const reasoning = {
  "frat": {
  "question": "Short sleep and a night arrival are 3 points each on this example form. What happens to the total if you’re also rusty, and which single fix helps most?",
  "why": "The total rises from 6 to 9, into the high range. Flying tomorrow helps most because it fixes two items: you sleep and arrive in daylight, leaving 4 points. An instructor alone only trims the rustiness item and leaves 7.",
  "change": "Gusty winds are forecast too, and you apply both fixes. Where does the score end up?",
  "answer": "It falls from 13 to 3, in the low range. Waiting until tomorrow covers sleep, daylight and weather, and the instructor covers your lack of recent practice.",
  "find": "FRAT,flight risk assessment tool,risk assessment form,risk score,numerical FRAT,narrative FRAT,cumulative risk,combined hazards",
  "source": "RMH 3 · RMH 4 · PHAK 2 Fig 2-6"
},

  "mins": {
  "question": "Your baseline ceiling is 3,000 ft and today’s forecast is 3,500 ft. You’re tired and flying to an unfamiliar airport. How does that change your limits?",
  "why": "They tighten enough to rule out the flight. Two factors add 1,000 ft, so you need a 4,000 ft ceiling, 500 ft more than forecast. The same adjustments cut your wind limit to 5 kt and raise the runway you need to 3,500 ft, and today’s 8 kt and 3,300 ft miss both.",
  "change": "What if you rest first but still fly to the unfamiliar airport?",
  "answer": "One factor remains. You need a 3,500 ft ceiling, 6.5 miles of visibility, no more than 10 kt of wind and 3,000 ft of runway. Everything fits, with the ceiling right at your limit.",
  "find": "how to set personal minimums,build personal minimums,baseline personal minimums,adjust personal minimums,personal weather minimums,comfort level",
  "source": "RMH 2 Fig 2-9"
},









  "sa/2": {
    "question": "You asked your passenger to keep conversation to a minimum on final. They see an airplane crossing from the right. What do you want them to do?",
    "why": "Tell you right away. A short call such as “Airplane on the right, coming across” helps you look in the right place. The point of keeping the cabin quiet is to leave attention for exactly that kind of message.",
    "change": "The passenger wants to know which lake you just passed. How would you handle that?",
    "answer": "Ask them to save it for the ground. Brief both kinds of example before taxi so they know when to interrupt.",
    "find": "SAFETY briefing,passenger briefing,sterile cockpit,sterile flight deck,traffic spotting,when to speak up",
    "source": "PHAK 2",
  },
  "work/2": {
    "question": "ATC calls during a frequency change. The horizon bar on your attitude indicator is above the miniature airplane and airspeed is increasing. What gets your attention first?",
    "why": "Fly the airplane. The horizon bar above the little airplane shows a nose-low attitude. Correct the attitude, check the airspeed and keep a safe flight path. Ask ATC to repeat the call as soon as you can give it attention.",
    "change": "You have control and a clear path but can’t find the airport. When should you call for help?",
    "answer": "Ask for help early. You can tell ATC where you are and what you need while continuing to fly. The priorities tell you which task gets interrupted when the workload rises.",
    "find": "aviate navigate communicate,ANC,task saturation,stand by,managing distractions,task priorities",
    "source": "PHAK 2 · AFH 5",
  },
  "auto": {
    "question": "The autopilot is holding 090° to intercept a GPS course of 120°. How can you tell when it will start following the course?",
    "why": "Read the mode annunciator. Green shows the mode steering now. White GPS means GPS is armed and waiting. When GPS turns green it has captured, and the airplane should begin turning onto the course.",
    "change": "With the autopilot engaged, you see white GPS beside green HDG. ATC wants you to stay on this heading. Could the airplane turn without another button press?",
    "answer": "Yes. HDG is steering now, but armed GPS can capture when conditions are met. Maintain the assigned heading and use your system’s procedure to remove unwanted capture. Verify the result.",
    "find": "autopilot, automation bias, mode awareness, active versus armed, flight mode annunciator, ROL, GFC 700, heading bug, GPS capture",
    "source": "PHAK 2 · Garmin Nav III CRG §6",
  },
  "work": {
    "question": "Why move work earlier if the same jobs still need doing?",
    "why": "To leave attention free for surprises. You can stage a frequency during quiet cruise, but a traffic call has to be handled when it comes.",
    "change": "ATC assigns a different frequency from the one you staged. How should you treat the early preparation?",
    "answer": "As a starting point. Use the assigned frequency. Preparing early saves time only if you keep the plan current.",
    "find": "task saturation, task management, workload management, getting behind, aviate navigate communicate, radio setup, ATIS",
    "source": "PHAK 2",
  },
  "sa": {
    "initial": 2,
    "question": "Why can you be behind the airplane while looking at an accurate moving map?",
    "why": "Because the map shows only where you are now. Awareness also covers what comes next. If a tailwind raises your groundspeed, the next turn arrives sooner, and a pilot who hasn’t projected ahead is surprised while exactly on course.",
    "change": "A checkpoint is 3 NM ahead. The GPS shows 90 kt over the ground and the airspeed reads 110 kt. How long do you have at this rate?",
    "answer": "Two minutes. The checkpoint is on the ground, so use groundspeed. At 90 kt you cover 1½ NM per minute. Use that time to prepare and keep scanning.",
    "find": "situational awareness, sterile cockpit, SAFETY passenger briefing, time to checkpoint, external resources, internal resources, task saturation",
    "source": "PHAK 2",
  },
  "pit": {
    "question": "You’re following a road under a lowering ceiling. The top of the nearer tower is in cloud. Why is the road a poor guide to whether you can continue?",
    "why": "Because you can see pavement long after you’ve lost safe clearance. The cloud hides the tops of obstacles, and descending to stay under it brings you closer to wires and leaves less room to turn around. Turn back while there’s room.",
    "change": "A friend cancels dinner, yet the pilot passes two clear alternates because only home will do. Which trap is still active?",
    "answer": "Get-there-itis. Even with the deadline gone, fixation on the destination keeps a safer landing place out of consideration.",
    "find": "operational pitfalls, scud running, VFR into IMC, peer pressure, get-there-itis, duck-under syndrome, destination fixation, mindset, checklist neglect, pressing on, pressing on in bad weather to make a meeting, loss of situational awareness",
    "source": "PHAK 2, Fig 2-15",
  },
  "decide": {
    "question": "Low cloud covers your home airport. In DECIDE, why name the outcome you want before you pick an airport?",
    "why": "Because one goal can have several solutions. Getting on the ground in clear weather is the goal. When low cloud covers home, an alternate in the clear is a way to reach it. Naming the goal first keeps you from fixating on one airport.",
    "change": "What if you turn toward the alternate and the visibility keeps falling?",
    "answer": "The last step, Evaluate, tells you the solution is failing. Use the new information to recognize the next problem and act while you still have a clear way out.",
    "find": "DECIDE model,choose vs identify,analytical vs naturalistic decision making,detect do evaluate,emergency decision",
    "source": "PHAK 2 Fig 2-14",
  },
  "hf": {
    "question": "Why can the same shorter route help one pilot and endanger another?",
    "why": "Because a fix only works on the cause it addresses. A shorter route solves a shortage of daylight. If the pilot is fatigued, even the first takeoff demands full alertness, so the only fix is rest.",
    "change": "You wait an hour with 40 minutes left before your daylight cutoff. How much time remains?",
    "answer": "The cutoff passed 20 minutes ago. The backup’s shorter flight time can no longer rescue this daylight plan. Park the airplane, recover and rebrief before a new departure.",
    "find": "human factors,accident chain,fatigue,decision stressors,preflight interruption,delay vs divert",
    "source": "PHAK 2, 17 · RMH 6",
  },
  "hf/2": {
    "initial": 1,
    "question": "Why could a pilot read a runway closure correctly and still line up for that runway?",
    "why": "Confirmation bias. The pilot gives more weight to the familiar, unmarked pavement than to the notice. A temporarily closed runway may have no X, so the current notice governs.",
    "change": "Last week Runway 19 Right was closed. Today the notice says 19 Left, but you read it as 19 Right. Which bias fits?",
    "answer": "Expectation bias changed what you perceived. If you read the new notice correctly but then dismissed it, that would point to confirmation bias.",
    "find": "expectation bias vs confirmation bias,parallel runway closure,yellow X,NOTAM,wrong runway,readback",
    "source": "RMH 6 · AIM 2-3",
  },
  "att": {
    "question": "Two pilots fly an aggressive approach. One wants to impress listeners on the radio. The other says overruns only happen to other people. What should each one tell themselves?",
    "why": "The first needs “Taking chances is foolish,” the antidote for macho. The second needs “It could happen to me,” the antidote for invulnerability. The action is the same, so only the motive tells you which antidote fits. Both should fly a normal, stabilized approach or go around.",
    "change": "The pilot says the passenger has already made the decision. What thought would help?",
    "answer": "That sounds like resignation. Identify one choice the pilot still controls, such as delaying the flight. Explain that choice to the passenger.",
    "find": "macho vs invulnerability,impulsivity,anti authority,resignation,five hazardous attitudes and antidotes",
    "source": "PHAK 2 Fig 2-4",
  },
  "p5": {
    "lessonStart": true,
    "initial": 1,
    "question": "Halfway through a 90-minute flight, your backup airport is 21 NM away. What does waiting another 30 minutes to decide cost you?",
    "why": "It doubles the distance and burns half an hour of fuel. By minute 75 the backup is 43 NM behind you. A review at the midpoint catches a worsening trend while that airport is still close.",
    "change": "You’re planning a three-hour flight. When should you run the en route 5P checks?",
    "answer": "Plan an hourly check on trips over two hours. Recheck sooner if something changes. You’ll also reassess before descent and before entering the VFR traffic pattern.",
    "find": "five Ps,5P checklist,midpoint check,ATIS,backup airport,decision points,hourly review",
    "source": "PHAK 2",
  },
  "p5/2": {
    "question": "How can changing the plan increase risk even if the other airport has good weather?",
    "why": "Changing the plan creates a programming task. While you look down to enter the new destination, you could miss the airplane coming from the right. Keep flying and scanning. Enter the change when you have time.",
    "change": "ATC offers a shortcut as you approach busy airspace, and loading it would take a while. What are your options?",
    "answer": "Ask for time or decline the shortcut. Keep flying and tell ATC what you need. Fill in your passengers when the workload drops.",
    "find": "single pilot resource management,passenger tasks,navigation programming,task saturation,5 Ps",
    "source": "PHAK 2",
  },
  "three": {
    "question": "Clouds hide the ridge ahead and you have a meeting at five. Diverting to a clear airport adds 14 minutes. What do you weigh before you turn?",
    "why": "Weigh the danger of continuing against the cost of the diversion. Continuing risks entering cloud near terrain. The diversion costs 14 minutes of fuel and makes you late. With ceilings falling in each report, the evidence favors diverting, provided the extra fuel still leaves your reserve.",
    "change": "On the way to the alternate, the headwind is stronger than forecast. How do you find out whether you can still land with fuel to spare?",
    "answer": "Use your current groundspeed to update the time to each airport. Use the remaining usable fuel and burn rate to work out how long you can fly. Compare those times and protect your reserve while you still have options.",
    "find": "3P model,CARE vs TEAM,changing weather,flight diversion,strategic deliberate time critical,perceive process perform",
    "source": "PHAK 2 · RMH 4",
  },
  "pave": {
    "question": "You’re flying a friend to a wedding with a 10 kt crosswind limit. The wind across Runway 36 rises from 9 to 12 kt. How much would a runway pointed 30° off the wind help?",
    "why": "It would cut the crosswind in half, to 6 kt. At 90° all 12 kt blows across the runway. At 30° half of it does, and about 10 kt acts as a headwind. That puts you 4 kt inside your limit without bending it.",
    "change": "How does a 12 kt wind 30° off the tail compare with a 12 kt wind 30° off the nose?",
    "answer": "The crosswind component is still 6 kt, but now you also have about 10 kt of tailwind. Recheck limits and performance and look for a suitable runway into wind.",
    "find": "maximum demonstrated crosswind vs personal limit,wind angle,runway choice,arrival deadline,PAVE",
    "source": "PHAK 2, 11 · 172SPHAUS p. 4-5",
  },
  "pave/2": {
    "question": "It’s 3:50. Your passenger promised to be at the wedding by four. How can that raise your risk when the weather hasn’t changed?",
    "why": "It bends your judgment of the other risks. Watching the clock, you start looking for reasons to go. You may overlook how little you’ve flown lately or treat your limit as negotiable.",
    "change": "Before the trip you agree to drive if the weather is marginal. Which risk changed?",
    "answer": "You reduced external pressure by giving your passenger a way to arrive. Check pilot fitness, aircraft and actual weather again before you fly.",
    "find": "external pressure,passenger schedule,personal SOP,PAVE risk categories,backup plan",
    "source": "PHAK 2",
  },
  "risk": {
    "lessonStart": true,
    "initial": {
      "index": 2,
    },
    "question": "Why does a backup chart change the rating if the tablet can still overheat?",
    "why": "It reduces the harm if the tablet fails. The tablet is still sitting in the sun, so the chance of shutdown stays the same. A current chart you can read and reach keeps you navigating without the screen.",
    "change": "What if the backup chart is packed under the baggage?",
    "answer": "You may be unable to reach it in flight. Put a usable backup within reach and locate yourself on it before relying on that lower rating.",
    "find": "hazard vs risk,how to read a risk matrix,likelihood vs severity,tablet failure,residual risk,skewing",
    "source": "RMH 4 Fig 4-1 · PHAK 2",
  },
  "why": {
    "question": "You expect to land at 17:15, and your daylight cutoff is 17:30. Why decide now what you’ll do if that margin disappears?",
    "why": "Because the decision gets harder once you’re late and someone is waiting. The urge to finish the original plan, called plan continuation bias, grows as you near the destination. A limit and a backup chosen on the ground are easier to follow, and an early decision point leaves fuel and time to turn.",
    "change": "At the river your arrival estimate slips to 17:45. What did telling your friend about the backup airport change?",
    "answer": "It removes some pressure to continue. Keep the cutoff and use a suitable alternative. Briefing the friend hasn’t altered the arrival time.",
    "find": "aeronautical decision making, ADM, decision point, good judgment, personal cutoff, external pressure, diversion trigger, plan continuation",
    "source": "PHAK 2 · Risk Management Handbook · AC 60-22 · FAA Safety Briefing, CFIT and Plan Continuation Bias",
  },
};
