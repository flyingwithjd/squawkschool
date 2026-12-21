export default {
  sections: [
    { id: "ctaf", label: "CTAF · AIM 4-1-9", title: "CTAF: self-announcing at non-towered airports",
      first: { more: "What to report on arrival and departure", text: `<strong>Listen for the airport, leg and runway.</strong> A pilot says, “Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, left downwind Runway Two Seven, full stop, Squawk Field.” Where would you look first?` },
      body: `<p>Check the chart and Chart Supplement for the [[CTAF]]. It can be a [[UNICOM]], MULTICOM, FSS or tower frequency. When the part-time tower and FSS are closed, self-announce on the published CTAF. If there is no tower, FSS or UNICOM, look for MULTICOM 122.9. <span class="src">AIM 4-1-9</span></p>
<ul><li><strong>Inbound.</strong> Start monitoring and reporting about 10 miles out. Report entering downwind, base, final and clear of the runway.</li>
<li><strong>Departing.</strong> Listen from startup. Announce before taxi and before entering the runway, including the runway number and your departure plans. Continue to monitor for nearby traffic.</li></ul>
<p>Begin and end with the airport name because fields share frequencies. Give a specific position and runway number. Avoid “active runway” and “traffic in the area, please advise.” Other aircraft may have no radio. <span class="src">AIM 4-1-9 · AC 90-66C</span></p>
<p>For a standard departure from the [[traffic pattern]], continue straight out or turn 45° in the pattern direction after passing the departure end and reaching pattern altitude. Check for arriving traffic. <span class="src">AIM 4-3-3 · AC 90-66C App A</span></p>`,
      viz: { type: "traffic-call", opts: { find: true } },
      kdr: { k: "CTAF, UNICOM and self-announce procedures.", d: "Make standard position reports.", r: "Missed or unclear position reports.", codes: ["PA.III.A.K1", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "rwy", label: "Runway choice · AC 90-66C 11.5", title: "Choosing a runway into the wind",
      body: `<p>Which runway fits the wind, your airplane and the traffic? Start with the open runway most nearly aligned into the wind. Check usable distance, surface, obstacles, local procedures and your own limits. Watch the windsock, scan the pattern and listen for traffic before choosing an entry.</p>
<p>If you check the field from above the pattern, fly well clear before descending to pattern altitude. If you need a different runway for length, stay out of the established flow. Be ready to wait or divert if the two operations would conflict. <span class="src">AC 90-66C 11.2, 11.5</span></p>`,
      viz: { type: "segcircle", opts: { wind: 300 } },
      kdr: { k: "Runway selection with wind.", d: "Choose a suitable runway and explain how to avoid conflicts.", r: "Tailwind or excess crosswind landings.", codes: ["PA.III.B.K1", "PA.III.B.S1", "PA.III.B.R2"] } },
    { id: "entry", label: "Pattern entry · AC 90-66C 11.3", title: "Pattern entry: the 45° to downwind",
      body: `<p>Join downwind level on the 45° abeam midfield. Hold pattern altitude until at least abeam the approach end. Look for the runway end about 45° behind the wing as a cue for the base turn. Straight-in VFR arrivals are discouraged. <span class="src">AC 90-66C 11.3–11.4 and App A · AIM 4-1-9</span></p>
<p><strong>Coming from the other side?</strong> Compare both entries. The high crossing takes you well clear to descend and come back on the 45°. A direct midfield crossing is flown at pattern altitude. Avoid that alternative in congestion. Yield to established traffic and watch for other arrivals. <span class="src">AFH 8</span></p>`,
      viz: { type: "pattern", opts: { entries: true } },
      kdr: { k: "Nontowered pattern procedures.", d: "Enter, fly and depart the pattern.", r: "Collision in the pattern.", codes: ["PA.III.B.K2", "PA.III.B.S2", "PA.III.B.R1"] } },
    { id: "twr", label: "Towered airports · AIM 4-3", title: "Towered airports: clearances and readbacks",
      body: `<p>At a towered airport you need a clearance to taxi onto or cross a runway, take off and land. ATC may assign the runway, the pattern direction and the sequence. Read back runway assignments, hold short instructions and clearances to enter or cross. Include your callsign and keep scanning. <span class="src">AIM 4-3-18 · 14 CFR 91.113, 91.129(i)</span></p>
<p><strong>“Line up and wait”</strong> authorizes you to enter and align with the assigned runway. Wait for an explicit takeoff clearance before beginning the roll. Check with ATC if the wait seems unusually long. <span class="src">AIM 5-2-5</span></p>
<p>If the tower is part-time and closed, its frequency often becomes the CTAF. Check the Chart Supplement. <span class="src">AIM 4-1-9</span></p>`,
      viz: { type: "worked", opts: { example: "ap7/twr" } },
      kdr: { k: "Towered airport operations; ATC clearances.", d: "Comply with ATC; read back hold short instructions.", r: "Misunderstood clearances.", codes: ["PA.III.A.K2", "PA.II.D.S1", "PA.III.A.S3", "PA.III.A.R4"] } },
  ],
};
