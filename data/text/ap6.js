export default {
  sections: [
    { id: "seg", label: "Segmented circle · AIM 4-3-4", title: "Wind sock and segmented circle",
      body: `<p>The large end of the wind sock faces into the wind. The narrow end of a <strong>tetrahedron</strong> points in the indicated landing direction. It may be set manually, so use the sock for wind. <span class="src">AIM 4-3-4</span></p>
<p>A [[segmented circle]] can show the runway alignment and which way traffic turns. Imagine extending the short arm of each L to fly base, then turning onto final. At a Class G airport without an operating tower, airplanes normally turn left unless approved signals or markings indicate right traffic. Check the published information as well. <span class="src">14 CFR 91.126(b) · PHAK Ch 14</span></p>
<p>Drag the wind to compare runway choices and pattern direction.</p>
<p><strong>Turn the diagram into a route.</strong> A landing strip indicator parallels its runway. The short leg of a traffic pattern indicator shows the side from which base turns onto final. Trace base, final and the turn with your finger, then cross-check the chart and published airport information before joining. <span class="src">PHAK 14 · AIM 4-3</span></p>`,
      viz: { type: "segcircle", opts: { wind: 240 } },
      kdr: { k: "Wind indicators and traffic pattern indicators.", d: "Select the runway from wind indicators.", r: "Landing downwind or flying the wrong pattern.", codes: ["PA.II.D.K4", "PA.III.B.K1", "PA.III.B.S1"] } },
    { id: "gun", label: "Light gun · AIM 4-3-13", title: "Light gun signals",
      first: { more: "All six signals and how to acknowledge", text: `<strong>First decide where you are.</strong> Switch from ground to flight and compare flashing green. In the air it tells you to return for landing. Look for steady green before landing. <span class="src">AIM 4-3-13 · 14 CFR 91.125</span>` },
      body: `
<ul><li><strong>Steady green.</strong> Cleared for takeoff on the ground or cleared to land in flight.</li>
<li><strong>Flashing green.</strong> Cleared to taxi on the ground or return for landing in flight.</li>
<li><strong>Steady red.</strong> Stop on the ground. In flight, give way and keep circling.</li>
<li><strong>Flashing red.</strong> Taxi clear of the runway in use. In flight, the airport is unsafe. Do not land.</li>
<li><strong>Flashing white.</strong> On the ground, return to the starting point on the airport. No airborne meaning.</li>
<li><strong>Alternating red and green.</strong> Exercise extreme caution.</li></ul>
<p>On the ground in daylight, acknowledge by moving the ailerons or rudder. At night blink the landing or navigation lights. <span class="src">AIM 4-3-13, TBL 4-3-1</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      kdr: { k: "Light gun signals; lost communication.", d: "Respond to light signals.", r: "Communication failure in the pattern.", codes: ["PA.III.A.K3", "PA.III.A.K5"] } },
    { id: "scn", label: "Flight decisions", title: "Read the airport signals",
      body: `<p>Interpret the signal from the cockpit. Its meaning can change between the ground and the air.</p>`,
      viz: { type: "scenario", opts: { set: "ap6" } },
      kdr: { k: "Light signals and airport indicators in practice.", d: "Respond to light-gun signals and pattern indicators.", r: "Runway incursions without a radio.", codes: ["PA.III.A.R1", "PA.II.D.R4", "PA.III.B.R1"] } },
  ],
};
