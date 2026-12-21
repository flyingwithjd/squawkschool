export default {
  sections: [
    { id: "seg", label: "Segmented circle · AIM 4-3-4", title: "Wind sock and segmented circle",
      body: `<p><strong>Start with the sock.</strong> Wind blows in at the wide mouth and out toward the narrow tail. At 240° it comes from the southwest. Compare 15 and 25 kt. A standard FAA sock is designed to extend fully at 15 kt. Once straight it can’t tell you how much stronger a gust is. Below 3 kt it may not swing reliably. <span class="src">AIM 4-3-4 · AC 150/5345-27F</span></p>
<p><strong>Read the turn.</strong> A [[segmented circle]] brings several markers together. Find the long landing strip indicator parallel to the runway at <em>your approach end</em>. Start at the tip of the attached short arm and trace base toward the corner. Then turn onto final toward the circle. Which way did your finger turn?</p>
<p>For Runway 27 at Field A, fly base south and turn <strong>right</strong> to face west. At Field B the wind is unchanged, but base runs north. Turn <strong>left</strong> onto final. At a Class G airport without an operating tower, an airplane normally makes left turns unless approved signals or markings call for right turns. Check the published pattern and watch for traffic. <span class="src">14 CFR 91.126(b) · AIM 4-3-4</span></p>
<p><strong>Check availability.</strong> The small end of a tetrahedron points in the indicated landing direction. A wind tee beside a windsock can also be set by hand to indicate the runway in use. Check wind separately. Never use either to override a closure, a designated calm-wind runway or tower instructions. An X at each end with numbers still visible suggests temporary closure. Check NOTAMs even when you see no X. <span class="src">AIM 2-3-6, 4-3-4 · PHAK 14</span></p>`,
      viz: { type: "segcircle", opts: { wind: 240 } },
      kdr: { k: "Wind indicators and traffic pattern indicators.", d: "Select the runway from wind indicators.", r: "Landing downwind or flying the wrong pattern.", codes: ["PA.II.D.K4", "PA.III.B.K1", "PA.III.B.S1"] } },
    { id: "gun", label: "Light gun · AIM 4-3-13", title: "Light gun signals",
      first: { more: "All six signals and how to acknowledge", text: `<strong>First decide where you are.</strong> You’re airborne and the tower flashes green at you. Return for landing and watch for a steady green landing clearance. Now switch to the ground with the same flashing green. You can taxi. Would you start the takeoff roll? <span class="src">AIM 4-3-13 · 14 CFR 91.125</span>` },
      body: `
<ul><li><strong>Steady green.</strong> Cleared for takeoff on the ground or cleared to land in flight.</li>
<li><strong>Flashing green.</strong> Cleared to taxi on the ground or return for landing in flight.</li>
<li><strong>Steady red.</strong> Stop on the ground. In flight, give way and keep circling.</li>
<li><strong>Flashing red.</strong> Taxi clear of the runway in use. In flight, the airport is unsafe. Do not land.</li>
<li><strong>Flashing white.</strong> On the ground, return to the starting point on the airport. No airborne meaning.</li>
<li><strong>Alternating red and green.</strong> Exercise extreme caution.</li></ul>
<p><strong>Let tower know you understood.</strong> In daylight, rock the wings in flight when safe. On the ground, move the ailerons or rudder. At night blink your landing or navigation lights. <span class="src">AIM 4-2-13, 4-3-13</span></p>
<p><strong>Confirm who the signal is for.</strong> Tower can signal only a limited set of actions. A flashing green cannot describe a taxi route or clear you to cross a runway. Monitor tower if your receiver still works. If the radio fails before you leave parking, try to get it repaired. If that fails, contact tower by phone for authorization before departing without two-way communications. <span class="src">AIM 4-2-13, 4-3-13 · 14 CFR 91.125</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      kdr: { k: "Light gun signals after a radio failure.", d: "Respond to light signals.", r: "Communication failure in the pattern.", codes: ["PA.III.A.K3", "PA.III.A.K5"] } },
    { id: "scn", label: "Flight decisions", title: "Read the airport signals",
      body: `<p>Interpret the signal from the cockpit. Its meaning can change between the ground and the air.</p>`,
      viz: { type: "scenario", opts: { set: "ap6" } },
      kdr: { k: "Light signals and airport indicators in practice.", d: "Respond to light-gun signals and pattern indicators.", r: "Runway incursions without a radio.", codes: ["PA.III.A.R1", "PA.II.D.R4", "PA.III.B.R1"] } },
  ],
};

export const reasoning = {
  "seg": {
    question: "Can two airports have exactly the same wind and different base-to-final turns?",
    why: "Yes. Wind helps you assess the landing direction. The pattern markers may put traffic on a different side at each field. On 27 a southbound base turns right to face west. A northbound base turns left to face west.",
    change: "The traffic stays north of the runway, but a wind shift favors 9. Does the turn change?",
    answer: "Yes. You still fly southbound base, now at the west end. Turn left to face east. Check the indicator for that approach end and verify the traffic flow before joining.",
    find: "wind cone,windsock,read the segmented circle,traffic indicator,L shaped marker,tetrahedron",
    source: "AIM 4-3-4 · 14 CFR 91.126(b)",
  },
  "gun": {
    question: "Why can the same flashing green light mean taxi and return for landing?",
    why: "Tower uses the airplane’s location as part of the message. Choose the surface or airborne column first. Flashing green lets you taxi on the surface or directs you to return in flight. Neither one clears you to use the runway for takeoff or landing.",
    change: "You’re airborne. Tower changes flashing green to steady green. How does that change what you may do?",
    answer: "You now have landing clearance. Continue only when safe. In daylight, acknowledge when safe by rocking the wings. At night, blink the landing or navigation lights.",
    find: "light gun lost communications,flashing green,steady green,rock wings,acknowledge tower",
    source: "14 CFR 91.125 · AIM 4-2-13, 4-3-13",
  },
};
