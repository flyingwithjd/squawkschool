export default {
  sections: [
    { id: "seg", label: "Segmented circle · AIM 4-3-4", title: "Wind sock and segmented circle",
      body: `<p><strong>Start with the sock.</strong> Wind blows in at the wide mouth and out the narrow tail. With wind from 240°, the mouth faces southwest and the tail streams northeast. An FAA standard windsock extends fully at 15 kt, so a straight sock looks the same at 25 kt. Below 3 kt it may not swing reliably. <span class="src">AIM 4-3-4 · AC 150/5345-27F</span></p>
<p><strong>Read the turn.</strong> Airplanes fly a rectangular route around the runway called the traffic pattern. Its last two legs are <strong>base</strong>, across the end of the runway, and <strong>final</strong>, lined up with it. A [[segmented circle]] shows which way that route turns. The long markers line up with the runways. At <em>your approach end</em>, the short arm of the L is base and the long arm is final. Trace from the tip of the short arm to the corner, then toward the circle, and note which way your finger turns.</p>
<p>Landing west on Runway 27 at Field A, the short arm points north. You fly south on base and turn <strong>right</strong> onto final. At Field B the wind is the same but the short arm points south, so you fly north on base and turn <strong>left</strong>. Without an operating tower, airplanes make left turns unless approved signals or markings call for right turns. Sectional charts flag those runways with <code>RP</code> for right pattern. <span class="src">14 CFR 91.126(b) · AIM 4-3-3, 4-3-4</span></p>
<p><strong>Landing direction.</strong> The small end of a tetrahedron points in the landing direction. A wind tee’s crossbar normally faces the wind, but a tee beside a windsock may be set by hand to show the runway in use. Read the wind from the sock. Neither indicator overrides a closure, a designated calm-wind runway or tower instructions. An X at each end with the numbers still visible suggests a <a href="/lesson/ap2/disp">temporary closure</a>. <span class="src">AIM 2-3-6, 4-3-4 · PHAK 14</span></p>`,
      viz: { type: "segcircle", opts: { wind: 240 } },
      kdr: { k: "The windsock’s wide end faces into the wind. The L at your approach end shows the turn from base to final.", d: "You’re landing west on Runway 27. The base leg runs south at Field A and north at Field B. Which way do you turn onto final at each field?", r: "A straight windsock can look the same at 15 and 25 kt. Check a current wind report for speed and gusts.", codes: ["PA.II.D.K4", "PA.III.B.K1", "PA.III.B.S1"] } },
    { id: "gun", label: "Light gun · AIM 4-3-13", title: "Light gun signals",
      body: `<p>When radios fail, the tower aims a colored light at one airplane. The same signal can mean different things on the ground and in the air.</p>
<ul><li><strong>Steady green.</strong> Cleared for takeoff on the ground or cleared to land in flight.</li>
<li><strong>Flashing green.</strong> Cleared to taxi on the ground or return for landing in flight.</li>
<li><strong>Steady red.</strong> Stop on the ground. In flight, give way and keep circling.</li>
<li><strong>Flashing red.</strong> Taxi clear of the runway in use. In flight, the airport is unsafe. Do not land.</li>
<li><strong>Flashing white.</strong> On the ground, return to the starting point on the airport. No airborne meaning.</li>
<li><strong>Alternating red and green.</strong> Exercise extreme caution.</li></ul>
<p><strong>Let tower know you understood.</strong> In daylight, rock the wings in flight when safe. On the ground, move the ailerons or rudder. At night blink your landing or navigation lights. <span class="src">AIM 4-2-13, 4-3-13</span></p>
<p><strong>Limits of the signals.</strong> Make sure the light is aimed at you. Flashing green on the ground can’t describe a route or clear you across a runway. If your receiver still works, keep listening to the tower. If the radio fails before you leave parking, get it repaired, or call the tower by phone for authorization. <span class="src">AIM 4-2-13, 4-3-13 · 14 CFR 91.125, 91.213</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      kdr: { k: "A steady green light from Tower clears you for takeoff on the ground or for landing in flight.", d: "Say what steady red and flashing red mean in flight. Switch to the ground and compare the messages.", r: "Flashing green in flight tells you to return. You still need steady green for a light gun landing clearance.", codes: ["PA.III.A.K3", "PA.III.A.K5"] } },
    { id: "scn", label: "Flight decisions", title: "Read the airport signals",
      body: `<p>Before answering, note where the airplane is and whether the light is steady or flashing.</p>`,
      viz: { type: "scenario", opts: { set: "ap6" } },
      kdr: { k: "Steady red on the ground means stop. Flashing red tells a taxiing pilot to clear the runway in use.", d: "Sketch right traffic for Runway 27. Which way does base run, and which arm of the L represents it?", r: "A flashing green taxi signal gives no runway crossing clearance. Hold short unless Tower specifically authorizes the crossing.", codes: ["PA.III.A.R1", "PA.II.D.R4", "PA.III.B.R1"] } },
  ],
};

export const reasoning = {
  "seg": {
    question: "The windsock shows wind from the southwest. Which marker tells you which way to turn in the traffic pattern for Runway 27?",
    why: "The L-shaped marker at the east end, where you approach Runway 27. Its short arm is base and its long arm is final. At Field A you fly south on base and turn right. The windsock only helps you choose the landing direction.",
    change: "A wind shift favors Runway 9 instead of 27. Both patterns are north of the runway. Will the turn from base to final still be a right turn?",
    answer: "No. It becomes a left turn. You still fly south on base, now at the west end, and turn left to face east. Read the marker at the approach end for Runway 9 before you join.",
    find: "wind cone,windsock,read the segmented circle,traffic indicator,L shaped marker,tetrahedron",
    source: "AIM 4-3-4 · 14 CFR 91.126(b)",
  },
  "gun": {
    question: "You lose radio contact and the tower flashes a green light at you. What does the controller expect if you’re on the ground? What if you’re still in the air?",
    why: "On the ground, taxi. In the air, return for landing. Flashing green doesn’t clear you to take off or land. Wait for steady green.",
    change: "You’re airborne. Tower changes flashing green to steady green. How does that change what you may do?",
    answer: "You now have landing clearance. Continue only when safe. In daylight, acknowledge when safe by rocking the wings. At night, blink the landing or navigation lights.",
    find: "light gun lost communications,flashing green,steady green,rock wings,acknowledge tower",
    source: "14 CFR 91.125 · AIM 4-2-13, 4-3-13",
  },
};
