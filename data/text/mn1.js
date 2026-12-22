export default {
  sections: [
    { id: "reg", label: "Regulatory · 14 CFR 91", title: "Regulatory mnemonics",
      body: `<p><strong>The landing light failed.</strong> To decide what to do, start with the kind of flight. Under §91.205(c)(4), a night operation for hire needs one working electric landing light. For a private night trip, also check the airplane’s approved documents, applicable directives and the inoperative-equipment rules. Would you choose to fly to a dark runway with a failed light even if permitted?</p>
<p>Work backward from <strong>the question you have</strong> to the right list. Before relying on the answer, check the underlying rule and aircraft documents.</p>
<ul><li><strong>What has to work?</strong> Start with [[ATOMATOFLAMES]] for day VFR and add [[FLAPS|Night VFR equipment]] at night. Some items depend on the design. A fixed-gear Skyhawk has no gear position indicator to check.</li>
<li><strong>Who carries what?</strong> Use [[ARROW]] for the airplane. Check the pilot’s certificate, acceptable photo ID and applicable medical qualifications separately.</li>
<li><strong>What’s due?</strong> Use [[AV1ATE]] to find records. If you rent a trainer to fly solo, the rental alone doesn’t trigger the 100-hour rule. If the school provides both the airplane and paid instruction, check the time in service.</li>
<li><strong>What’s changed?</strong> [[NWKRAFT]] helps you prepare. A closure notice can change a runway choice even when all the numbers in your performance calculation are right.</li></ul>
<p><span class="src">14 CFR 61.3, 61.23, 91.103, 91.171, 91.203, 91.205, 91.207, 91.213, 91.409, 91.411, 91.413 · AIM 5-1-3</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["atomato", "flaps", "arrow", "pilotdocs", "av1ate", "nwkraft"] } },
      kdr: { k: "Equipment, documents and inspections.", d: "Explain each item.", r: "Rote recall without understanding.", codes: ["PA.I.B.K3", "PA.I.B.K1a", "PA.I.B.K1b"] } },
    { id: "adm", label: "ADM · PHAK Ch 2", title: "ADM mnemonics",
      body: `<p><strong>Your passenger needs to be home by six. The ceiling keeps dropping.</strong> What would you decide if nobody were waiting? A memory aid earns its place when it gets you to ask a question you might have missed.</p>
<p>Start with [[IMSAFE]] if you’re checking your own fitness. Use [[PAVE]] to see how the pressure fits with the other hazards. Your passenger’s deadline and the falling ceiling need different responses.</p>
<p><strong>Need a decision?</strong> Use [[3P]]. Spot hazards with PAVE, weigh consequences and options with [[CARE]], then use [[TEAM]] to act. Or try [[DECIDE]] to work from the first sign of change through checking the result. Try another route while you have time, then check weather and arrival fuel again. <span class="src">PHAK 2</span></p>
<p><strong>Need to act now?</strong> Keep control. After power loss, [[ABCDE]] can help you remember to establish the glide, choose a reachable site and use the emergency procedure. Follow your airplane’s checklist and training. Declare distress as soon as workload permits, even if you haven’t finished the checklist. Keep protecting the landing option. <span class="src">C172S POH 3 · AFH 18 · AIM 6-3</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["imsafe", "pave", "p3", "care", "team", "decide", "attitudes", "anc", "abcde"] } },
      kdr: { k: "ADM and risk management.", d: "Use the tools in a scenario.", r: "Hazardous attitudes.", codes: ["PA.I.H.K4", "PA.I.H.R2", "PA.IX.B.K1"] } },
    { id: "chk", label: "Flight checks · AFH 2, 9", title: "Before takeoff and before landing",
      body: `<p><strong>Someone interrupts your before-takeoff check.</strong> You remember saying “controls.” Did you actually see both ailerons move the right way? Go back to a known point on the written checklist. Restart the section if you’re unsure. Look for the result of each action.</p>
<p><strong>During run-up</strong>, use [[CIGARS]] as a cross-check. Turn the yoke left in a 172S and look for the left aileron up and right one down. Full movement in the wrong direction would still be a reason to stop. Match each reminder to the checklist in the airplane. <span class="src">AFH 2 · C172S POH 4</span></p>
<p><strong>At the runway</strong>, try [[lights, camera, action|Lights camera action]]. Camera means verify the transponder code and altitude reporting. Normally, altitude reporting should already be active during taxi. Check for traffic and any required clearance. “Line up and wait” still means wait. <span class="src">AIM 4-1-20 · AIM 4-3</span></p>
<p><strong>Before landing</strong>, adapt [[GUMPS]] to the airplane. Fixed gear? Say so. In a retractable, check the down-and-locked indications specified for that airplane. Finish checks while you still have time to fly and look outside. Different instructors use different words. The airplane’s procedures take precedence. <span class="src">AFH 9 · C172S POH 4</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["cigars", "lca", "gumps"] } },
      kdr: { k: "Before-takeoff and before-landing checks.", d: "Use the aircraft checklist and verify actual settings.", r: "Skipping a check when you're rushed.", codes: ["PA.II.F.S3", "PA.IV.B.S1"] } },
    { id: "nav", label: "Navigation · PHAK 16", title: "Finding your position and steering a heading",
      body: `<p><strong>You expected to cross a river. Instead, you see a town you can’t name.</strong> Keep flying, stay in safe conditions and ask for help early. Use the [[5 Cs|Five Cs]] as prompts. If cloud or airspace rules out a climb, call from where you are.</p>
<p>On your current ATC frequency you might say, “Skyhawk One Two Three Alpha Bravo, position uncertain, three thousand five hundred, last over Maple Lake ten minutes ago, request assistance.” Give other details such as heading and fuel remaining when able. Tell ATC promptly if a suggested heading or altitude would be unsafe. <span class="src">PHAK 16 · AIM 6-2 · AIM 6-3</span></p>
<p><strong>Planning a leg instead?</strong> Use [[TVMDC]] to convert the direction you want into a compass heading. The T can refer to a true course or a true heading. For a <em>heading</em> to steer, first allow for wind.</p>
<ol><li>Your course on the chart is 090° true. A 14° correction to the left puts the nose at <strong>076° true</strong>.</li>
<li>With 8° west [[variation|Variation]], add 8° to get <strong>084° magnetic</strong>.</li>
<li>The example compass card says “for 084, steer 086.” Use <strong>086° compass</strong> to account for this airplane’s [[deviation|Deviation]].</li></ol>
<p>The nose didn’t turn between 076°, 084° and 086°. Only the reference changed. Check the ground track as you fly. <span class="src">PHAK 8 · PHAK 16</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["fivec", "tvmdc"] } },
      kdr: { k: "Lost procedures and the heading chain.", d: "Say the steps in order, then use them on a chart.", r: "Wandering while fuel and daylight run down.", codes: ["PA.VI.D.K1", "PA.VI.A.K5a"] } },
  ],
};

export const reasoning = {
  "reg": {
    question: "Why can the same failed light lead to different decisions on two airplanes?",
    why: "The day or night rule and the operation matter. Two aircraft can also have different equipment requirements. Check the applicable aircraft documents, directives and rules for inoperative equipment.",
    change: "A friend in a different type says they flew with that light inoperative. Is their example enough to dispatch yours?",
    answer: "No. Verify the requirements and safety of this airplane on this flight, including any required handling of the inoperative equipment.",
    find: "ATOMATOFLAMES, FLAPS, AV1ATE, ARROW, NWKRAFT, AVIATE, equipment memory aids, landing light",
    source: "§§91.205, 91.213",
  },
  "adm": {
    question: "Why might two people on the same flight need different responses to the same deadline?",
    why: "Your passenger may need a reliable ride. You need enough time to choose a safe flight. A ground travel backup can reduce pressure without asking you to accept lower weather margins.",
    change: "The passenger now has a ride but the ceiling keeps dropping. Which PAVE category still needs action?",
    answer: "Environment. Recheck conditions against terrain, the airspace, regulations and your limits. Removing the deadline doesn’t lift the ceiling.",
    find: "risk memory aids, decision acronyms, IMSAFE, PAVE, CARE, TEAM, ABCDE",
    source: "PHAK 2",
  },
  "chk": {
    question: "Why would “controls free” be an incomplete check after maintenance?",
    why: "The controls could move fully but in the wrong direction. Look outside and compare the actual movement with the input you made and the correct response for that airplane.",
    change: "In the parked Skyhawk, both ailerons move smoothly. With the yoke turned left, the left aileron goes down. What now?",
    answer: "Stop. It should rise. Don’t take off until the cause has been corrected and the controls have been checked in every direction.",
    find: "CIGARS, CIGAR, GUMPS, lights camera action, free and correct, interruption, control reversal",
    source: "AFH 2 · C172S POH 4",
  },
  "nav": {
    question: "Why does a line measured on a chart differ from the direction you steer by compass?",
    why: "Wind affects which way the nose must point to hold the route. Variation changes the north reference. Deviation changes what that airplane’s compass indicates on the heading.",
    change: "If the wind dies and the new true heading is 090°, can you reuse the card correction for 084° magnetic?",
    answer: "With 8° west variation the new magnetic heading is 098°. Consult the correction card for that heading. Deviation can change as the airplane turns.",
    find: "TVMDC, true to compass, east variation, west variation, five Cs, 5 Cs, position uncertain",
    source: "PHAK 8 · PHAK 16",
  },
};
