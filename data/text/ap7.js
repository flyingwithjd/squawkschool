export default {
  sections: [
    { id: "ctaf", label: "CTAF · AIM 4-1-9", title: "Self-announcing on CTAF",
      first: { more: "What to report on arrival and departure", text: `<strong>Listen for the airport, leg and runway.</strong> A pilot says, “Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, left downwind Runway Two Seven, full stop, Squawk Field.” Where would you look first?` },
      body: `<p>For Runway 27 the landing direction is west. An airplane on left downwind flies east with the runway off its left wing. Look south of the runway first, then scan for other traffic.</p>
<p>Find the common traffic advisory frequency ([[CTAF]]) on the chart or in the Chart Supplement. It might be a [[UNICOM]], MULTICOM or tower frequency. In Alaska, a flight service station (FSS) may provide airport advisories on the CTAF. A UNICOM operator can report the wind and suggest a runway. You decide whether it’s safe to use.</p>
<p>When the tower is closed and no FSS is operating at the field, broadcast your position and plans on the published CTAF. At an airport with no tower, FSS or UNICOM, expect MULTICOM 122.9 MHz. <span class="src">AIM 4-1-9</span></p>
<ul><li><strong>Inbound.</strong> About 10 miles out, listen and report your position, altitude and intentions. Call again as you enter downwind, turn base, turn final and clear the runway.</li>
<li><strong>Departing.</strong> Listen from startup. Announce before taxi and before entering the runway, including the runway number and your departure plans. Monitor and communicate as appropriate until 10 miles out unless rules or local procedures require otherwise.</li></ul>
<p>Begin and end with the published airport name because nearby fields can share a frequency. Say the runway number. A pilot who hears only “the active” may be picturing a different runway. Skip “traffic in the area, please advise.” Keep looking for aircraft you haven’t heard. <span class="src">AIM 4-1-9 · AC 90-66C</span></p>
<p><strong>Leaving the [[traffic pattern]]?</strong> Continue straight out, or turn 45° in the direction of the pattern. Before making that turn, pass the departure end, reach pattern altitude and check for arriving aircraft. <span class="src">AIM 4-3-3 · AC 90-66C App A</span></p>`,
      viz: { type: "traffic-call", opts: { find: true } },
      kdr: { k: "Nearby airports can share a CTAF. Say the airport name at both ends of your position report.", d: "You’re Skyhawk N172SP turning left base for a full stop on Runway 27 at Squawk Field. Make your traffic call. Which way are you flying?", r: "Some pilots fly without a radio. Even on a quiet frequency, scan the runway and both approaches.", codes: ["PA.III.A.K1", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "rwy", label: "Runway choice · AC 90-66C 11.5", title: "Choosing a runway into the wind",
      body: `<p>Which runway fits the wind, your airplane and the traffic? Runway 27 points west, about 270° magnetic. Wind from 300° magnetic reaches you from 30° to the right of the nose, giving you a headwind and a crosswind. On eastbound Runway 9, that wind comes from behind on your left. If the wind reverses to 120°, Runway 9 gets the headwind.</p>
<p>Check the windsock, listen and look for aircraft already flying the pattern. Normally use the runway they’re using if it’s safe for you. With no traffic, favor an open runway most nearly aligned into the wind. Check usable distance, surface, obstacles, local procedures and your limits.</p>
<p>If you check the field from above the pattern, fly well clear before descending to pattern altitude. If the runway in use is too short or the wind is beyond your limits, stay clear of that traffic. Coordinate any change of runway. Wait or divert if the two operations would conflict. <span class="src">AC 90-66C 9.11, 11.2, 11.5</span></p>`,
      viz: { type: "segcircle", opts: { wind: 300, predict: true } },
      kdr: { k: "With no traffic or local preference, favor the suitable runway pointing most directly into the wind.", d: "Set the wind to 060° magnetic. Which end of 9/27 gets a headwind, and from which side?", r: "After a wind shift, pilots may still be using the other end. Coordinate any change and stay clear of conflicts.", codes: ["PA.III.B.K1", "PA.III.B.S1", "PA.III.B.R2"] } },
    { id: "entry", label: "Pattern entry · AC 90-66C 11.3", title: "Joining downwind on the 45°",
      body: `<p>Check the published pattern altitude and turn direction. Reach that altitude well clear of traffic. Look both ways, then join downwind in level flight at a 45° angle opposite the runway midpoint. On downwind you fly parallel to the runway, opposite the direction of landing.</p>
<p>Stay at pattern altitude until at least abeam the approach end, when the landing threshold is straight off your wing. When the threshold is about 45° behind your wing, you’re near the usual place to turn base. Adjust for wind and traffic.</p><p><strong>Someone calls a long final.</strong> Look well out along final before turning base. The FAA discourages VFR straight-ins. A pilot flying one should announce about 8–10 miles out and coordinate with traffic. That call gives no special priority. When two aircraft approach to land, the lower one generally has the right of way, but it can’t cut in front of or overtake an aircraft on final. <span class="src">14 CFR 91.113(g) · AIM 4-1-9 · AC 90-66C 11.3–11.4</span></p>
<p><strong>Coming from the side opposite downwind?</strong> First decide where you’ll cross the runway and how high to be. For a high crossing, announce your plan and cross midfield at least 500 ft above pattern altitude. A crossing at 1,500 feet AGL could put you right in a turbine pattern. The FAA suggests 2,000 feet AGL where large or turbine airplanes operate. Check actual pattern altitudes, weather and airspace. Fly well clear, scan and descend outside the flow. Return on the 45°.</p><p>A direct midfield crossing stays level at pattern altitude. Avoid it when busy. Yield to established traffic and those on the 45°. <span class="src">AFH 8</span></p>
<p><strong>Staying in the pattern after takeoff?</strong> Keep climbing straight ahead until you’re at least half a mile beyond the departure end and within 300 ft of pattern altitude. For the 1,000 ft pattern shown here, that means at least 700 ft above the field before turning crosswind. Turn downwind at pattern altitude. <span class="src">AC 90-66C 11.7 and App A · AIM 4-3-2, 4-3-3</span></p>`,
      viz: { type: "pattern", opts: { entries: true } },
      kdr: { k: "A standard 45° entry meets downwind opposite the runway midpoint, level at pattern altitude.", d: "You cross midfield at 1,500 ft above the field. The only pattern is at 1,000 ft. Where should you descend the extra 500 ft before joining downwind?", r: "An airplane on downwind may be hidden below you. Plan to reach pattern altitude well outside the traffic flow.", codes: ["PA.III.B.K2", "PA.III.B.S2", "PA.III.B.R1"] } },
    { id: "twr", label: "Towered airports · AIM 4-3", title: "Clearances and readbacks at towered airports",
      body: `<p><strong>Before moving.</strong> Confirm the tower is open, check the airport diagram and get the current information. Wait for the controller, usually Ground, to authorize you to enter the movement area. Review the route and crossing points before releasing the brakes. Stop and ask if unsure. <span class="src">AIM 4-3-18 · 14 CFR 91.129(i)</span></p>
<p>If a part-time tower has closed, check the Chart Supplement and NOTAMs for hours, airspace and the designated CTAF. Its tower frequency often becomes the advisory frequency. Other pilots may be listening. Announce your intentions and scan for conflicts. <span class="src">AIM 4-1-9</span></p>`,
      viz: [{type:"worked",opts:{example:"ap7/twr"}}, {type:"readback"}],
      body2: `<p><strong>Listen for the limit.</strong> You’re Skyhawk 831FW. Ground says, “Skyhawk Eight Three One Foxtrot Whiskey, Runway Two Seven, taxi via Bravo, hold short of Runway One Eight.” Your destination is 27. Your route is Bravo. Your first stopping point is the near side of the hold lines for 18. An assigned departure runway by itself gives no permission to enter it. Get a specific clearance for each runway crossing.</p>
<p><strong>Read back</strong> your runway assignment, hold short instructions and clearances to enter or cross a runway. Include the runway number and your call sign. Use your full call sign whenever a similar one is on frequency. If you miss part of a call, ask ATC to verify before acting. <span class="src">AIM 4-2-4, 4-3-18</span></p>
<p><strong>“Line up and wait”</strong> means enter the assigned runway, align and wait. Read it back and scan the runway and both approaches before entering. If you see a conflict or are unsure who a clearance is for, ask Tower immediately. Check in if the wait seems unusually long. Start the roll only when you hear “cleared for takeoff” with your own call sign and runway and it’s safe to go. On arrival you need a landing clearance. Keep scanning even after clearance. <span class="src">AIM 5-2-5 · 14 CFR 91.113, 91.129(i)</span></p>`,
      kdr: { k: "Taxi instructions can name your departure runway without authorizing entry. Listen for a separate clearance to enter it.", d: "As Skyhawk 831FW, read back the taxi instructions to Runway 27 via Bravo, holding short of Runway 18.", r: "A similar call sign can make another pilot’s clearance sound like yours. Ask the controller to verify before acting.", codes: ["PA.III.A.K2", "PA.II.D.S1", "PA.III.A.S3", "PA.III.A.R4"] } },
  ],
};

export const reasoning = {
  "ctaf": {
    question: "The common traffic advisory frequency (CTAF) is where pilots share their positions and plans at this airport. Could you hear every call and still miss an airplane?",
    why: "CTAF gives you clues about pilots who transmit on that frequency. A pilot can be on a different channel or flying without a radio. Build a picture from the calls and verify it outside.",
    change: "You hear “final Two Seven” but miss both airport names. Your field also has a 27. What would you do?",
    answer: "Check final, listen and ask for clarification. A nearby airport may share both the frequency and the runway number. Keep clear until you can resolve the conflict.",
    find: "silent traffic,shared frequency,self announce,radio,final approach,nobody answers on CTAF,no radio traffic,NORDO,quiet frequency,CTAF calls",
    source: "AIM 4-1-9",
  },
  "rwy": {
    question: "Why might the best runway for wind be a poor choice for you?",
    why: "A headwind can reduce the distance you need. It can’t make up for every combination of short pavement, obstacles, surface and aircraft performance.",
    change: "The crossing runway gives you more length, but a trainer is doing touch-and-goes on the other runway. Where could your paths meet?",
    answer: "At the runway intersection and in the air beyond it, where the trainer may climb out or go around. Stay clear of its whole path. Wait or divert if the two operations conflict.",
    find: "runway selection, tailwind, wind direction, landing distance, secondary runway",
    source: "AC 90-66C 11.2, 11.5",
  },
  "entry": {
    question: "Why does it matter where you descend after crossing above the field?",
    why: "An airplane on downwind can be hidden beneath you. Get well outside the pattern before descending, then return level on the 45° so you can see and fit in with traffic.",
    change: "The trainers fly at 1,000 feet AGL. Jets fly at 1,500. Is 1,500 a good place for the high crossing?",
    answer: "That would put you at jet pattern altitude. Check published procedures, cloud clearance and the airspace above you. If a higher crossing won’t work, stay well clear and go around the pattern to reach the entry side.",
    find: "midfield,teardrop,overfly,jet pattern,traffic pattern altitude,45 degree entry,cross midfield,midfield crossing,overfly midfield,enter on the 45",
    source: "AFH 8",
  },
  "twr": {
    question: "You’re about to leave the ramp for a taxiway that Ground controls when the tower is open. Who do you call for permission? What changes when the tower closes?",
    why: "When the tower is open, call the assigned controller, usually Ground, and wait for authorization before entering the taxiway. With the tower closed and no flight service station operating, announce your plans to traffic on the published advisory frequency and check for conflicts.",
    change: "Nobody answers Ground. Can you change to CTAF and taxi onto a movement area?",
    answer: "Silence doesn’t confirm the tower has closed. Hold position, check the frequency, radio setup and operating hours, and resolve the uncertainty before moving.",
    find: "CTAF, movement area, part time tower, ground control, after hours",
    source: "AIM 4-1-9, 4-3-18 · 14 CFR 91.129",
  },
  "twr/2": {
    question: "Ground says “Runway Two Seven, taxi via Bravo, hold short of Runway One Eight.” Why mention two runways when you’ll take off from only one?",
    why: "One is the destination. Another can be a crossing along the route. Knowing where you’ll take off tells you nothing about whether you can cross that first runway.",
    change: "You hear “cross Runway One Eight” clearly, but static covers the call sign. You’re the first airplane waiting on Bravo. Now what?",
    answer: "Stay behind the line. Tell Ground your call sign and position and verify the crossing clearance. A different airplane may be waiting at the same runway on another taxiway.",
    find: "similar callsigns, readback, hold short, taxi route, runway crossing, line up and wait",
    source: "AIM 4-2-4, 4-3-18",
  },
};
