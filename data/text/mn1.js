export default {
  sections: [
    { id: "reg", label: "Regulatory · 14 CFR 91", title: "Regulatory mnemonics",
      body: `<p><strong>Would a working landing light settle a night flight decision?</strong> You still need the day equipment, the other night items and everything the airplane and operation require. Choose FLAPS, then open L to see when the light itself is required. <span class="src">14 CFR 91.205, 91.213</span></p>
<p>For equipment start with ATOMATOFLAMES by day and add FLAPS at night. For documents use [[ARROW]] and Pilot papers. For inspections try [[AV1ATE]]. For preflight information try [[NWKRAFT]]. <span class="src">14 CFR 61.3, 91.103, 91.203, 91.207, 91.409, 91.411, 91.413</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["atomato", "flaps", "arrow", "pilotdocs", "av1ate", "nwkraft"] } },
      kdr: { k: "Equipment, documents and inspections.", d: "Explain each item.", r: "Rote recall without understanding.", codes: ["PA.I.B.K3", "PA.I.B.K1a", "PA.I.B.K1b"] } },
    { id: "adm", label: "ADM · PHAK Ch 2", title: "ADM mnemonics",
      body: `<p><strong>Your passenger needs to be home by six. The ceiling keeps dropping.</strong> Use [[PAVE]] to separate the weather from the pressure to get there. What would you decide if nobody were waiting?</p>
<p>Start with [[IMSAFE]] for your own fitness. Use the 3P model to spot hazards with PAVE, assess their impact with CARE and choose a response with TEAM. Try [[DECIDE]] to see whether the response worked. <span class="src">PHAK 2</span></p>
<p>In an emergency, keep control first. ABCDE is an instructor memory aid for an engine failure. Use the airplane’s emergency checklist as conditions permit. <span class="src">C172S POH 3 · AFH 18</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["imsafe", "pave", "p3", "care", "team", "decide", "attitudes", "anc", "abcde"] } },
      kdr: { k: "ADM and risk management.", d: "Use the tools in a scenario.", r: "Hazardous attitudes.", codes: ["PA.I.H.K4", "PA.I.H.R2", "PA.IX.B.K1"] } },
    { id: "chk", label: "Flight checks · AFH 2, 9", title: "Before takeoff and before landing",
      body: `<p><strong>Someone interrupts your before-takeoff check.</strong> Find your place again on the written checklist and recheck the affected section. Use CIGARS as a cross-check. Different instructors teach different versions. <span class="src">AFH 2 · C172S POH 4</span></p>
<p>At the runway, [[Lights, camera, action|Lights camera action]] is a reminder to verify the setup. Line up and wait still means wait. Before landing, [[GUMPS]] prompts a gear check even when you move from this fixed-gear trainer to a retractable. <span class="src">AIM 4-3 · AFH 9</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["cigars", "lca", "gumps"] } },
      kdr: { k: "Before-takeoff and before-landing checks.", d: "Run the mental check, then the POH checklist.", r: "Skipping a check when you're rushed.", codes: ["PA.II.F.S3", "PA.IV.B.S1"] } },
    { id: "nav", label: "Navigation · PHAK 16", title: "Navigation mnemonics: lost and heading chain",
      body: `<p><strong>You expected to cross a river, but the next town is already in sight.</strong> Fly the airplane, stay in safe conditions and ask for help early. Try the [[5 Cs|Five Cs]]. Climb only if it is safe given the clouds, terrain and airspace. <span class="src">PHAK 16 · AIM 6-2, 6-3</span></p>
<p>Planning a leg instead? Start with true course, apply the wind correction to get true heading, then use [[TVMDC]] to work through variation and the compass correction card. <span class="src">PHAK 16</span></p>`,
      viz: { type: "mnemo", opts: { sets: ["fivec", "tvmdc"] } },
      kdr: { k: "Lost procedures and the heading chain.", d: "Say the steps in order, then use them on a chart.", r: "Wandering while fuel and daylight run down.", codes: ["PA.VI.D.K1", "PA.VI.A.K5a"] } },
  ],
};
