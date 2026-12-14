export default {
  sections: [
    { id: "eng", label: "Engine fire · C172S POH 3", title: "Engine fire in flight",
      body: `<p><strong>Should you try a restart if an engine fire appears to be out?</strong> No. The 172S in-flight procedure cuts fuel to the engine and leads to a forced landing. Its airspeed step has a different purpose from best glide. <span class="src">C172S POH 3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["efire"] } },
      body2: `<p><strong>During a start on the ground</strong>, excess priming can leave fuel in the exhaust and on the ramp. Do not try another start over spilled fuel. This is a separate fire checklist.</p>
<p>In the 172S Nav III example the first action is to keep cranking. What happens next depends on whether the engine starts.</p>
<ul><li><strong>It starts.</strong> The checklist calls for a few minutes at 1,800 RPM, then shutdown and a damage inspection.</li>
<li><strong>It fails to start.</strong> The failed-start branch uses full throttle and idle cutoff with continued cranking. Follow the complete checklist to secure the airplane, evacuate and address the fire.</li></ul>
<p>Review the full ground-start fire procedure for your aircraft with your instructor. <span class="src">C172S POH 3</span></p>`,
      kdr: { k: "Causes and remedies for smoke or fire.", d: "Determine the right action and run the checklist.", r: "Checklist usage.", codes: ["PA.IX.C.K3", "PA.IX.C.S1", "PA.IX.C.R1"] } },
    { id: "elec", label: "Electrical fire · C172S POH 3", title: "Electrical fire in flight",
      body: `<p><strong>You smell hot insulation behind the panel.</strong> On the 172S electrical fire checklist, the standby battery changes which switch comes first. Compare the first two steps on each panel. Look for the point when it is safe to bring outside air back in. <span class="src">C172S POH 3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["elfire"] } },
      body2: `<p><strong>Only after confirming the fire is out</strong>, and only if power is necessary to reach the nearest suitable airport or landing area, use the aircraft’s conditional power restoration checklist. Leave any open circuit breaker open. The switch order differs between panels. <span class="src">C172S POH 3</span></p>`,
      kdr: { k: "Electrical malfunctions and fire.", d: "Complete the checklist.", r: "Startle response.", codes: ["PA.IX.C.K2a", "PA.IX.C.K3", "PA.IX.C.S2", "PA.IX.C.R4"] } },
    { id: "chg", label: "Charging · C172S POH 3", title: "Is the battery charging?",
      body: `<p><strong>The radio is working. Are you charging?</strong> Check voltage and the direction of battery current together. A working radio can still be drawing down the battery.</p>
<p>At idle on the ground, demand may briefly exceed alternator output. Use the POH ground check. Resolve a continuing warning before departure. In flight, a low-voltage warning with sustained discharge suggests inadequate supply. A high-voltage warning or sustained excessive charging requires a different checklist. <span class="src">PHAK 7 · AFH 18 · aircraft POH 3</span></p>
<p>Maintain control, use the correct checklist and plan a timely landing. Communicate while power remains. Reduce nonessential demand as directed, allow for electric flaps and required equipment, and prepare for losses of radios or displays. Smoke or a burning smell calls for the applicable fire procedure. <span class="src">AFH 18 · aircraft POH 3</span></p>
<p>Standby power supports only certain equipment, and actual endurance depends on the installation and load. Trace the essential bus in the diagram for the specific panel. <a href="#/lesson/gl2/elec">Try changing the electrical load →</a></p>`,
      viz: { type: "worked", opts: { example: "em2/chg" } },
      kdr: { k: "Electrical malfunction.", d: "Respond to annunciators.", r: "Task prioritization.", codes: ["PA.IX.C.K2a", "PA.IX.C.S1", "PA.IX.C.R2"] } },
  ],
};
