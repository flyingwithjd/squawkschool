export default {
  sections: [
    { id: "seg", label: "Segmented circle · AIM 4-3-4", title: "Wind sock and segmented circle",
      body: `<p><strong>Start with the sock.</strong> Wind blows in at the wide mouth and out toward the narrow tail. Set the wind to 240°. The mouth faces roughly southwest and the tail streams toward the northeast. Compare 15 and 25 kt. An FAA standard windsock should extend fully at 15 kt. Once it’s straight you can’t tell how much stronger a gust is. Below 3 kt it may not swing reliably. <span class="src">AIM 4-3-4 · AC 150/5345-27F</span></p>
<p><strong>Read the turn.</strong> A [[segmented circle]] groups several markers where you can see them from the air. The long markers line up with the runways. Find the L at <em>your approach end</em>. The short arm represents base and the long arm represents final. Trace from the tip of the short arm to the corner, then toward the circle. Which way did your finger turn?</p>
<p>Picture a westbound landing on Runway 27. At Field A the short arm points north from the corner. Fly toward the corner from the north, heading south on base. Turn <strong>right</strong> to face west on final. At Field B, the wind is unchanged but the short arm extends south. Fly north on base and turn <strong>left</strong> onto final. At a Class G airport without an operating tower, a powered airplane must make left pattern turns unless approved signals or markings require right turns. On the sectional, <code>RP</code> means right pattern. Look for your runway number after those letters and check the Chart Supplement. <span class="src">14 CFR 91.126(b) · AIM 4-3-3, 4-3-4</span></p>
<p><strong>Which way to land?</strong> The small end of a tetrahedron points in the indicated landing direction. A wind tee’s crossbar normally faces the wind. If there’s a windsock beside it, the tee may have been set by hand to show the runway in use. Check the sock for wind. Never use either to override a closure, a designated calm-wind runway or tower instructions. An X at each end with numbers still visible suggests temporary closure. Check NOTAMs even when you see no X. <span class="src">AIM 2-3-6, 4-3-4 · PHAK 14</span></p>`,
      viz: { type: "segcircle", opts: { wind: 240 } },
      kdr: { k: "The windsock’s wide end faces into the wind. The L at your approach end shows the turn from base to final.", d: "You’re landing west on Runway 27. The base leg runs south at Field A and north at Field B. Which way do you turn onto final at each field?", r: "A straight windsock can look the same at 15 and 25 kt. Check a current wind report for speed and gusts.", codes: ["PA.II.D.K4", "PA.III.B.K1", "PA.III.B.S1"] } },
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
<p><strong>Confirm who the signal is for.</strong> Tower can signal only a limited set of actions. A flashing green cannot describe a taxi route or clear you to cross a runway. Monitor tower if your receiver still works. If the radio fails before you leave parking, try to get it repaired. If repair isn’t possible, call the tower by phone to request authorization. You still need to meet the rules for inoperative equipment and any restrictions on your flight. <span class="src">AIM 4-2-13, 4-3-13 · 14 CFR 91.125, 91.213</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      kdr: { k: "A steady green light from Tower clears you for takeoff on the ground or for landing in flight.", d: "Say what steady red and flashing red mean in flight. Switch to the ground and compare the messages.", r: "Flashing green in flight tells you to return. You still need steady green for a light gun landing clearance.", codes: ["PA.III.A.K3", "PA.III.A.K5"] } },
    { id: "scn", label: "Flight decisions", title: "Read the airport signals",
      body: `<p>Before answering, say where the airplane is and whether the light is steady or flashing. While you’re holding short on the ground, what is the difference between steady green and flashing green from Tower?</p>`,
      viz: { type: "scenario", opts: { set: "ap6" } },
      kdr: { k: "Steady red on the ground means stop. Flashing red tells a taxiing pilot to clear the runway in use.", d: "Sketch right traffic for Runway 27. Which way does base run, and which arm of the L represents it?", r: "A flashing green taxi signal gives no runway crossing clearance. Hold short unless Tower specifically authorizes the crossing.", codes: ["PA.III.A.R1", "PA.II.D.R4", "PA.III.B.R1"] } },
  ],
};

export const reasoning = {
  "seg": {
    question: "The windsock tells you which way the wind blows. Does it tell you which way to turn in the traffic pattern?",
    why: "No. The windsock helps you choose a landing direction. The L-shaped pattern markers show which way to turn, and two fields with the same wind can use opposite patterns. Landing on 27, a southbound base turns right to face west and a northbound base turns left.",
    change: "A wind shift favors Runway 9 instead of 27. Both patterns are north of the runway. Will the turn from base to final still be a right turn?",
    answer: "No. It becomes a left turn. You still fly south on base, now at the west end, and turn left to face east. Read the marker at the approach end for Runway 9 before you join.",
    find: "wind cone,windsock,read the segmented circle,traffic indicator,L shaped marker,tetrahedron",
    source: "AIM 4-3-4 · 14 CFR 91.126(b)",
  },
  "gun": {
    question: "You lose radio contact and the tower flashes a green light at you. What does the controller expect if you’re on the ground? What if you’re still in the air?",
    why: "Your location is part of the message. Flashing green clears you to taxi on the ground or tells you to return in flight. For takeoff or landing, look for steady green directed at you.",
    change: "You’re airborne. Tower changes flashing green to steady green. How does that change what you may do?",
    answer: "You now have landing clearance. Continue only when safe. In daylight, acknowledge when safe by rocking the wings. At night, blink the landing or navigation lights.",
    find: "light gun lost communications,flashing green,steady green,rock wings,acknowledge tower",
    source: "14 CFR 91.125 · AIM 4-2-13, 4-3-13",
  },
};
