export default {
  sections: [
    { id: "ctaf", label: "CTAF · AIM 4-1-9", title: "Using CTAF to find traffic",
      body: `<p>Turn each call into a place to look. “Left downwind Runway Two Seven” puts the caller south of the runway, flying east. Use the <a href="/lesson/rc1/call">standard calls</a> yourself from 10 miles out through leaving the runway.</p>
<p><strong>Find the frequency.</strong> The common traffic advisory frequency ([[CTAF]]) is on the chart and in the Chart Supplement. It may be a [[UNICOM]], a MULTICOM, a part-time tower’s frequency or, in Alaska, a flight service station. Airports with no tower, flight service or UNICOM use MULTICOM 122.9. <span class="src">AIM 4-1-9</span></p>
<p>A UNICOM operator may give the wind and suggest a runway: “Squawk UNICOM, Skyhawk One Seven Two Sierra Papa, one zero miles south, three thousand five hundred, landing Squawk Field, request wind and runway information, Squawk Field.” The choice of runway stays yours. If nobody answers, self-announce to traffic. <span class="src">AIM 4-1-9</span></p>
<p><strong>Be unmistakable.</strong> Say the airport name at both ends, since nearby fields share frequencies. Give the runway number instead of “the active.” Avoid “to” and “for” next to numbers, where they sound like two and four. Never ask “any traffic in the area, please advise.” On departure, say whether you’re “remaining in the pattern” or “departing the pattern to the north.” <span class="src">AIM 4-1-9 · AC 90-66C 10.3</span></p>
<p><strong>Expect unfamiliar calls.</strong> A pilot practicing an instrument approach may report leaving a named fix inbound on a long final, sometimes toward the opposite runway. If a fix name means nothing to you, ask where that is from the airport. Some aircraft make no calls at all. <span class="src">AIM 4-1-9 · AC 90-66C 9.11</span></p>`,
      viz: { type: "traffic-call", opts: { find: true } },
      kdr: { k: "Nearby airports can share a CTAF. Say the airport name at both ends of your position report.", d: "You’re Skyhawk N172SP turning left base for a full stop on Runway 27 at Squawk Field. Make your traffic call. Which way are you flying?", r: "Some pilots fly without a radio. Even on a quiet frequency, scan the runway and both approaches.", codes: ["PA.III.A.K1", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "rwy", label: "Runway choice · AC 90-66C 11.5", title: "Choosing a runway into the wind",
      body: `<p>Start with the wind. Listen to the automated weather broadcast ([[AWOS]] or [[ASOS]]) on the way in, then confirm it with the windsock. Wind from 300° is 30° right of Runway 27’s nose, a quartering wind that gives both a headwind and a crosswind. The same wind is a tailwind on Runway 9. <span class="src">AIM 7-1-10</span></p>
<p>Next, fit the traffic. If others are in the pattern, use their runway when it’s safe for you. With the pattern empty, take the open runway most nearly into the wind. Weigh length, surface, obstacles and your own limits. <span class="src">AC 90-66C 9.11, 11.5</span></p>
<p>If you overfly the field to read the indicators, fly well clear before descending to pattern altitude. If the runway in use doesn’t work for you, a secondary runway is acceptable only while you stay clear of the main flow. Otherwise wait or divert. <span class="src">AC 90-66C 11.2, 11.5</span></p>`,
      viz: { type: "segcircle", opts: { wind: 300, predict: true } },
      kdr: { k: "With no traffic or local preference, favor the suitable runway pointing most directly into the wind.", d: "Set the wind to 060° magnetic. Which end of 9/27 gets a headwind, and from which side?", r: "After a wind shift, pilots may still be using the other end. Coordinate any change and stay clear of conflicts.", codes: ["PA.III.B.K1", "PA.III.B.S1", "PA.III.B.R2"] } },
    { id: "entry", label: "Applied arrival · AC 90-66C", title: "Flying an arrival at a nontowered airport",
      body: `<p>Put the <a href="/lesson/gl4/entry">entry procedures</a> to work on one arrival. The field is at 630 ft, Runway 9 is in use with left traffic, and you’re inbound from the south, opposite downwind.</p>
<ol><li><strong>Ten miles out.</strong> You’ve heard the automated weather: wind 080° at 8. Two trainers are in the pattern. Announce your position, altitude and plan to land on Runway 9.</li>
<li><strong>Cross high.</strong> With a busy pattern, skip the direct midfield entry. Cross midfield at 2,130 ft on the altimeter, 1,500 ft above the field and 500 ft above the pattern. No jets use this field.</li>
<li><strong>Descend clear.</strong> About two miles north, descend to 1,630 ft and turn back toward the 45° entry.</li>
<li><strong>Merge.</strong> A trainer on downwind will reach your entry point with you. Turn away, fly out a safe distance and come back on the 45° behind it. Announce the change. <span class="src">AFH 8 · AC 90-66C 11.3</span></li>
<li><strong>Fit in.</strong> On downwind you hear a pilot on a practice instrument approach, six miles out on a straight-in for Runway 9. That pilot has no special priority, but you may not cut in front of an aircraft on final. Look west along the extended centerline. If spacing is doubtful, extend downwind and follow. <span class="src">AC 90-66C 9.11 · 14 CFR 91.113(g)</span></li></ol>
<p><strong>Other users.</strong> Helicopters may fly a tighter pattern about 500 ft above the ground, sometimes on the opposite side. Gliders sharing the runway fly inside the powered pattern and have the right of way. <span class="src">AIM 4-3-3 · AC 90-66C 12</span></p>`,
      viz: { type: "pattern", opts: { entries: true } },
      kdr: { k: "Arrive with a plan, give way to established traffic, and announce any change.", d: "You cross midfield at 1,500 ft above the field. The only pattern is at 1,000 ft. Where should you descend the extra 500 ft before joining downwind?", r: "A practice instrument approach in visual conditions has no special priority, and you still may not cut in front of it on final.", codes: ["PA.III.B.K2", "PA.III.B.S2", "PA.III.B.R1"] } },
    { id: "twr", label: "Towered airports · AIM 4-3", title: "Working with a control tower",
      body: `<p><strong>Before moving.</strong> Confirm the tower is open, copy the ATIS and get taxi instructions from Ground before entering the movement area. <span class="src">AIM 4-3-18 · 14 CFR 91.129(i)</span></p>
<p>When a part-time tower is closed, the Chart Supplement gives the CTAF, often the tower’s own frequency. Self-announce as at any nontowered field. <span class="src">AIM 4-1-9</span></p>`,
      viz: [{ type: "worked", opts: { example: "ap7/twr" } }, { type: "readback" }],
      body2: `<p><strong>Listen for the limit.</strong> In “Runway Two Seven, taxi via Bravo, hold short of Runway One Eight,” 27 is the destination and 18 is the first stop. Each crossing needs its own clearance and a <a href="/lesson/gl4/incursion">full readback</a>. With 813FW also on frequency, answer only to your own call sign. <span class="src">AIM 4-2-4, 4-3-18</span></p>
<p><strong>On the runway.</strong> “Line up and wait” is not a takeoff clearance. The FAA has found that a significant number of pilots read it back correctly and then took off without clearance. Wait for “cleared for takeoff.” If the wait drags on, call: “Tower, Skyhawk Eight Three One Foxtrot Whiskey, holding in position Runway Two Seven.” <span class="src">AIM 5-2-5</span></p>
<p><strong>In the pattern,</strong> the tower sets the sequence. Expect instructions like “enter right downwind Runway Two Seven,” “extend downwind” for spacing, “make short approach,” or an instruction to follow traffic you have in sight. “Cleared for the option” lets you choose a touch-and-go, stop-and-go, low approach, missed approach or full stop. Don’t make a 360° turn for spacing without telling the controller. <span class="src">AIM 4-3-2, 4-3-5, 4-3-23, 4-4-13</span></p>
<p>You need “cleared to land” before landing, and you remain responsible for seeing and avoiding traffic after you get it. <span class="src">14 CFR 91.113, 91.129(i)</span></p>`,
      kdr: { k: "Taxi instructions can name your departure runway without authorizing entry. Listen for a separate clearance to enter it.", d: "As Skyhawk 831FW, read back the taxi instructions to Runway 27 via Bravo, holding short of Runway 18.", r: "A similar call sign can make another pilot’s clearance sound like yours. Ask the controller to verify before acting.", codes: ["PA.III.A.K2", "PA.II.D.S1", "PA.III.A.S3", "PA.III.A.R4"] } },
  ],
};

export const reasoning = {
  "ctaf": {
    question: "You hear “left downwind Runway Two Seven, full stop.” Where do you look, and why keep scanning after you find that airplane?",
    why: "Look south of the runway for an eastbound airplane. Keep scanning because CTAF reveals only the pilots transmitting on it. Another airplane may be on the wrong frequency or have no radio.",
    change: "You hear “final Two Seven” but miss both airport names. Your field also has a 27. What would you do?",
    answer: "Check final, listen and ask for clarification. A nearby airport may share both the frequency and the runway number. Keep clear until you can resolve the conflict.",
    find: "silent traffic,shared frequency,self announce,radio,final approach,nobody answers on CTAF,no radio traffic,NORDO,quiet frequency,CTAF calls",
    source: "AIM 4-1-9",
  },
  "rwy": {
    question: "Wind is from 300° at a quiet field with Runways 9 and 27. Which do you choose, and what could make you pick differently?",
    why: "Runway 27, because the wind is only 30° off its nose. You might choose otherwise if 27 is too short, has obstacles or a poor surface, or if other traffic is established on a different runway.",
    change: "The crossing runway gives you more length, but a trainer is doing touch-and-goes on the other runway. Where could your paths meet?",
    answer: "At the runway intersection and in the air beyond it, where the trainer may climb out or go around. Stay clear of its whole path. Wait or divert if the two operations conflict.",
    find: "runway selection, tailwind, wind direction, landing distance, secondary runway, quartering wind, picking a runway",
    source: "AC 90-66C 11.2, 11.5",
  },
  "entry": {
    question: "You’re on the 45° entry for Runway 9, and a trainer on downwind will reach the same point when you do. What do you do?",
    why: "Give way. Turn away from downwind, fly out a safe distance and return for another try on the 45° behind the trainer. Tell traffic what you’re doing.",
    change: "Now you’re on downwind and a pilot on a practice instrument approach reports a straight-in. You’ll both reach the runway together. How do you handle it?",
    answer: "Find the airplane and extend downwind to follow it. The instrument approach has no special priority in visual conditions, but cutting in front of an aircraft on final is prohibited.",
    find: "busy pattern entry, conflict on the 45, practice instrument approach, IFR traffic in the pattern, helicopter pattern, glider pattern, extend downwind, applied arrival",
    source: "AFH 8 · AC 90-66C 9.11 · 14 CFR 91.113(g)",
  },
  "twr": {
    question: "You’re about to leave the ramp for a taxiway that Ground controls when the tower is open. Who do you call for permission? What changes when the tower closes?",
    why: "Call Ground and wait for authorization. When the tower is closed, announce your plans to traffic on the CTAF and look for conflicts yourself.",
    change: "Nobody answers Ground. What do you do before moving?",
    answer: "Hold position. Silence doesn’t prove the tower is closed. Confirm the frequency, radio setup and operating hours first.",
    find: "CTAF, movement area, part time tower, ground control, after hours",
    source: "AIM 4-1-9, 4-3-18 · 14 CFR 91.129",
  },
  "twr/2": {
    question: "Ground says “Runway Two Seven, taxi via Bravo, hold short of Runway One Eight.” Why mention two runways when you’ll take off from only one?",
    why: "Runway 27 is your destination and Runway 18 crosses your route. The assignment to 27 gives no permission to cross 18.",
    change: "You hear “cross Runway One Eight” clearly, but static covers the call sign. You’re the first airplane waiting on Bravo. Now what?",
    answer: "Stay behind the line. Tell Ground your call sign and position and verify the crossing clearance. A different airplane may be waiting at the same runway on another taxiway.",
    find: "similar callsigns, readback, hold short, taxi route, runway crossing, line up and wait, extend downwind, cleared for the option, short approach",
    source: "AIM 4-2-4, 4-3-18",
  },
};
