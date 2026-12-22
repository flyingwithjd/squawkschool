export default {
  sections: [
    { id: "ctaf", label: "CTAF · AIM 4-1-9", title: "Self-announcing on CTAF",
      first: { more: "What to report on arrival and departure", text: `<strong>Listen for the airport, leg and runway.</strong> A pilot says, “Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, left downwind Runway Two Seven, full stop, Squawk Field.” Where would you look first?` },
      body: `<p>Check the chart and Chart Supplement for the common traffic advisory frequency ([[CTAF]]). It can be a [[UNICOM]], MULTICOM, FSS or tower frequency. A UNICOM operator can give wind information and suggest a runway. You still have to evaluate the traffic and the runway. If the tower and FSS are closed, self-announce on the published CTAF. If there is no tower, FSS or UNICOM, look for MULTICOM 122.9. <span class="src">AIM 4-1-9</span></p>
<ul><li><strong>Inbound.</strong> Start monitoring and reporting about 10 miles out. Report entering downwind, base, final and clear of the runway.</li>
<li><strong>Departing.</strong> Listen from startup. Announce before taxi and before entering the runway, including the runway number and your departure plans. Monitor and communicate as appropriate until 10 miles out unless rules or local procedures require otherwise.</li></ul>
<p>Begin and end with the airport name because fields share frequencies. Give a specific position and runway number. Avoid “active runway” and “traffic in the area, please advise.” Other aircraft may have no radio. <span class="src">AIM 4-1-9 · AC 90-66C</span></p>
<p>For a standard departure from the [[traffic pattern]], continue straight out or turn 45° in the pattern direction after passing the departure end and reaching pattern altitude. Check for arriving traffic. <span class="src">AIM 4-3-3 · AC 90-66C App A</span></p>`,
      viz: { type: "traffic-call", opts: { find: true } },
      kdr: { k: "CTAF, UNICOM and self-announce procedures.", d: "Make standard position reports.", r: "Missed or unclear position reports.", codes: ["PA.III.A.K1", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "rwy", label: "Runway choice · AC 90-66C 11.5", title: "Choosing a runway into the wind",
      body: `<p>Which runway fits the wind, your airplane and the traffic? Start with the open runway most nearly aligned into the wind. Check usable distance, surface, obstacles, local procedures and your own limits. Watch the windsock, scan the pattern and listen for traffic before choosing an entry.</p>
<p>If you check the field from above the pattern, fly well clear before descending to pattern altitude. If you need a different runway for length, stay out of the established flow. Be ready to wait or divert if the two operations would conflict. <span class="src">AC 90-66C 11.2, 11.5</span></p>`,
      viz: { type: "segcircle", opts: { wind: 300 } },
      kdr: { k: "Runway selection with wind.", d: "Choose a suitable runway and explain how to avoid conflicts.", r: "Tailwind or excess crosswind landings.", codes: ["PA.III.B.K1", "PA.III.B.S1", "PA.III.B.R2"] } },
    { id: "entry", label: "Pattern entry · AC 90-66C 11.3", title: "Joining downwind on the 45°",
      body: `<p>Reach pattern altitude well clear and scan both ways. Join downwind level at a 45° angle abeam midfield. Hold pattern altitude until at least abeam the approach end. Look for the runway end about 45° behind the wing as a cue for the base turn.</p><p><strong>Someone calls a long final.</strong> Look farther out along the extended centerline before turning base. The FAA discourages VFR straight-ins. Pilots flying one should announce about 8–10 miles out and coordinate. That call gives no special priority. <span class="src">AC 90-66C 11.3–11.4 and App A · AIM 4-1-9</span></p>
<p><strong>Coming from the other side?</strong> Compare both entries. For a high crossing, go at least 500 feet above pattern altitude. A crossing at 1,500 feet AGL could put you right in a turbine pattern. The FAA suggests 2,000 feet AGL where large or turbine airplanes operate. Check actual pattern altitudes, weather and airspace. Fly well clear, scan and descend outside the flow. Return on the 45°.</p><p>A direct midfield crossing stays level at pattern altitude. Avoid it when busy. Yield to established traffic and those on the 45°. <span class="src">AFH 8</span></p>`,
      viz: { type: "pattern", opts: { entries: true } },
      kdr: { k: "Nontowered pattern procedures.", d: "Enter, fly and depart the pattern.", r: "Collision in the pattern.", codes: ["PA.III.B.K2", "PA.III.B.S2", "PA.III.B.R1"] } },
    { id: "twr", label: "Towered airports · AIM 4-3", title: "Clearances and readbacks at towered airports",
      body: `<p><strong>Before moving.</strong> Confirm the tower is open, check the airport diagram and get the current information. A controller, usually Ground, must authorize movement onto the movement area. Review the route and crossing points before releasing the brakes. Stop and ask if unsure. <span class="src">AIM 4-3-18 · 14 CFR 91.129(i)</span></p>
<p>If a part-time tower has closed, check the Chart Supplement and NOTAMs for hours, airspace and the designated CTAF. Its tower frequency often becomes the advisory frequency. Other pilots may be listening. Announce your intentions and scan for conflicts. <span class="src">AIM 4-1-9</span></p>`,
      viz: [{type:"worked",opts:{example:"ap7/twr"}}, {type:"readback"}],
      body2: `<p><strong>Listen for the limit.</strong> You’re Skyhawk 831FW. The assigned runway tells you where you’re going. Taxiways tell you how to get there. Hold short means keep your entire airplane before the line. An assigned departure runway by itself gives no permission to enter it. Get a specific clearance for each runway crossing.</p>
<p><strong>Read back</strong> your runway assignment, hold short instructions and clearances to enter or cross a runway. Include the runway number and your callsign. Use your full callsign whenever a similar one is on frequency. If you miss part of a call, ask ATC to verify before acting. <span class="src">AIM 4-2-4, 4-3-18</span></p>
<p><strong>“Line up and wait”</strong> means enter the assigned runway, align and wait. Read it back and check the approach before entering. Ask Tower if the wait seems excessive. Listen for “cleared for takeoff” with your own callsign and runway. On arrival you need a landing clearance. Keep scanning even after clearance. <span class="src">AIM 5-2-5 · 14 CFR 91.113, 91.129(i)</span></p>`,
      kdr: { k: "Towered airport operations; ATC clearances.", d: "Comply with ATC; read back hold short instructions.", r: "Misunderstood clearances.", codes: ["PA.III.A.K2", "PA.II.D.S1", "PA.III.A.S3", "PA.III.A.R4"] } },
  ],
};

export const reasoning = {
  "ctaf": {
    question: "How could you hear every radio call and still miss an airplane?",
    why: "CTAF gives you clues about pilots who transmit on that frequency. A pilot can be on a different channel or flying without a radio. Build a picture from the calls and verify it outside.",
    change: "You hear “final Two Seven” but miss both airport names. Your field also has a 27. What would you do?",
    answer: "Check final, listen and ask for clarification. A nearby airport may share both the frequency and the runway number. Keep clear until you can resolve the conflict.",
    find: "silent traffic,shared frequency,self announce,radio,final approach,nobody answers on CTAF,no radio traffic,NORDO,quiet frequency,CTAF calls",
    source: "AIM 4-1-9",
  },
  "rwy": {
    question: "Why might the best runway for wind be a poor choice for you?",
    why: "A headwind can reduce the distance you need. It can’t make up for every combination of short pavement, obstacles, surface and aircraft performance.",
    change: "The crossing runway gives you more length but a trainer is doing touch-and-goes. What else could cross your path?",
    answer: "Picture the trainer continuing through the intersection or climbing out on a go-around. Check the whole path and stay clear. Wait or divert if needed.",
    find: "runway selection, tailwind, wind direction, landing distance, secondary runway",
    source: "AC 90-66C 11.2, 11.5",
  },
  "entry": {
    question: "Why do both recommended crossing heights and your descent point matter?",
    why: "The overflight keeps you clear of the pattern only while you stay above it. Descending early can hide another airplane beneath you as you converge.",
    change: "The trainers fly at 1,000 feet AGL. Jets fly at 1,500. Is 1,500 a good place for the high crossing?",
    answer: "That would put you at jet pattern altitude. Check the published procedures, sky and airspace. Plan a genuinely clear overflight or stay outside and choose another safe route to the entry.",
    find: "midfield,teardrop,overfly,jet pattern,traffic pattern altitude,45 degree entry,cross midfield,midfield crossing,overfly midfield,enter on the 45",
    source: "AFH 8",
  },
  "twr": {
    question: "The pavement is empty in both views. What does the tower change?",
    why: "An operating tower controls movement on the movement area. When this tower closes, you have to coordinate with pilots directly, using the published procedures for that time.",
    change: "Nobody answers Ground. Can you change to CTAF and taxi onto a movement area?",
    answer: "Silence doesn’t confirm the tower has closed. Hold position, check the frequency, radio setup and operating hours, and resolve the uncertainty before moving.",
    find: "CTAF, movement area, part time tower, ground control, after hours",
    source: "AIM 4-1-9, 4-3-18 · 14 CFR 91.129",
  },
  "twr/2": {
    question: "Why does a taxi clearance mention two runways if you’ll take off from only one?",
    why: "One is the destination. Another can be a crossing along the route. Knowing where you’ll take off tells you nothing about whether you can cross that first runway.",
    change: "You hear “cross Runway One Eight” clearly, but static covers the callsign. You’re the first airplane waiting on Bravo. Now what?",
    answer: "Stay behind the line. Tell Ground your callsign and position and verify the crossing clearance. A different airplane may be waiting at the same runway on another taxiway.",
    find: "similar callsigns, readback, hold short, taxi route, runway crossing, line up and wait",
    source: "AIM 4-2-4, 4-3-18",
  },
};
