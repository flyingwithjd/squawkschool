export default {
  sections: [
    { id: "papi", label: "PAPI · PHAK Fig 14-30", title: "PAPI glidepath lights",
      body: `<p>Look for a single row of lights, usually to the left of the runway. On a <strong>four-light PAPI</strong>, two white and two red indicate the intended path. More white means high. More red means low. Some installations use two lights.</p>
<p>Move the slider. Watch how a small change alters one light at a time. The example path is 3°. Use the published path for your runway. A PAPI typically provides obstacle clearance within 10° either side of the extended centerline out to 3.4 NM from the threshold. Check local restrictions and align visually before descending. <span class="src">AIM 2-1-2 · PHAK Fig 14-30</span></p>`,
      viz: { type: "lights", opts: { mode: "papi" } },
      kdr: { k: "Visual glideslope indicators.", d: "Stabilized approach on a visual glidepath.", r: "Descending below the glidepath at night.", codes: ["PA.XI.A.K2", "PA.IV.B.S6", "PA.IV.B.R1"] } },
    { id: "vasi", label: "VASI · AIM 2-1-2", title: "VASI glidepath lights",
      body: `<p>Two bars, one near and one far. <strong>Far red over near white</strong> puts you on the indicated path. White over white is high. Red over red is low. Each unit sends white light above its transition and red below it.</p>
<p>You may see the lights well before reaching the protected area. A VASI normally provides obstacle clearance within 10° either side of the extended centerline out to 4 NM from the threshold. Verify local restrictions in the Chart Supplement and NOTAMs. Establish visual alignment with the runway before descending on the lights. If the approach becomes unstable, go around. <span class="src">AIM 2-1-2 · AFH 9</span></p>
<p><strong>Seeing just one light?</strong> Check which system is installed. A tri-color VASI shows amber high, green on path and red low. Brief dark amber between green and red can fool you as you descend. A pulsating system flashes white when high, shows steady white or alternating red and white on path, steady red slightly low and pulsing red farther below. <span class="src">AIM 2-1-2</span></p>
<p><strong>One light or two bars?</strong> A tri-color unit can show red below path, green on path and amber above. A brief amber transition may also appear between green and red. Identify the system and confirm lateral alignment rather than chasing a momentary color. A normal-looking vertical indication alone cannot identify the correct runway. <span class="src">AIM 2-1</span></p>`,
      viz: { type: "lights", opts: { mode: "vasi" } },
      kdr: { k: "VASI indications.", d: "Fly the VASI glidepath.", r: "Low approaches over obstacles.", codes: ["PA.XI.A.K2", "PA.IV.B.R1"] } },
    { id: "rwy", label: "Runway and taxi lights · AIM 2-1", title: "Runway and taxiway light colors",
      body: `<p>Runway edge lights are white, turning yellow over the last 2,000 ft (or half the runway, whichever is less) on instrument runways. End lights show green to arriving airplanes and red toward the runway. [[REIL]] flash in sync at the threshold. Taxiway edges are blue and centerlines green. A lit red stop bar is <strong>never</strong> crossed, even with a clearance. <span class="src">AIM 2-1-3, 2-1-4, 2-1-10</span></p>
<p>Real light colors are used here because the color is the message.</p>
<p>Before the threshold, an <strong>approach light system</strong> helps you pick out the runway and line up. Some have a sequence of flashes racing toward the threshold. Use the PAPI or VASI for vertical guidance. <span class="src">AIM 2-1-1, 2-1-2</span></p>`,
      viz: [{ type: "worked", opts: { example: "ap5/rwy" } }, { type: "lights", opts: { mode: "runway" } }],
      body2: `<p><strong>Runway status lights</strong> warn of conflicting traffic at equipped airports. Red runway entrance lights face a pilot approaching a runway. Takeoff hold lights form two red rows along its centerline. If you’re stopped, stay stopped and resolve conflicting instructions with ATC. Lights going out never authorize movement. <span class="src">AIM 2-1-6</span></p>
<p><strong>Follow the color change.</strong> Lead-on and lead-off centerline lights can alternate green and yellow in the runway environment. They guide the path. They cannot clear you to enter. When taxiing toward a runway, never follow these lights past a red stop bar. <span class="src">AIM 2-1</span></p>`,
      kdr: { k: "Airport lighting.", d: "Identify the runway and taxiways at night.", r: "Incursions at night.", codes: ["PA.XI.A.K2", "PA.II.D.K3", "PA.III.A.K9"] } },
    { id: "bcn", label: "Beacons and PCL · AIM 2-1-8, 2-1-9", title: "Airport beacons and pilot-controlled lighting",
      body: `<p>Airport beacons flash 24 to 30 times a minute: white and green for a lighted land airport, white and yellow for water, green-yellow-white for heliports, and dual-peaked white plus green for military. A beacon on in daylight in a surface area often means less than 3 miles visibility and/or a ceiling under 1,000 ft. <span class="src">AIM 2-1-9</span></p>
<p>For [[pilot-controlled lighting]], use the published frequency. Start with 7 clicks in 5 seconds for the highest available intensity. Where supported, 5 or 3 clicks in the same time can reduce the intensity. Key again on arrival for a fresh 15 minutes, even if the lights are already on. Find the local settings in the Chart Supplement. <span class="src">AIM 2-1-8</span></p>`,
      viz: { type: "lights", opts: { mode: "pcl" } },
      kdr: { k: "Beacons and pilot-controlled lighting.", d: "Activate and adjust airport lighting.", r: "Lights timing out on final.", codes: ["PA.XI.A.K2"] } },
  ],
};
