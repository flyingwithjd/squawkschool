export default {
  sections: [
    { id: "tech", label: "Technique · AIM 4-2-2, 4-2-3", title: "Radio technique and handoffs",
      body: `<p><strong>Listen first.</strong> The pause after a clearance belongs to the other pilot’s readback, the repetition of its key parts that lets the controller catch mistakes. Let that exchange finish.</p>
<p>For a short request, say who you’re calling, who you are, where you are and what you want: “Squawk Ground, Skyhawk One Seven Two Sierra Papa, student pilot, at the fuel ramp with information Charlie, ready to taxi.” Charlie identifies the automatic terminal information service (ATIS) recording you heard. The FAA encourages students to say “student pilot” on first contact with each controller. <span class="src">AIM 4-2-2 to 4-2-4</span></p>
<p>Press the transmit button, pause briefly, speak clearly and release. Include your call sign in every reply.</p>
<ul><li><strong>“Roger”</strong> means you received the transmission. <strong>“Wilco”</strong> adds that you will comply. Neither replaces a required readback.</li>
<li><strong>“Affirmative”</strong> and <strong>“negative”</strong> mean yes and no.</li>
<li><strong>“Say again”</strong> asks for a repeat: “Say again runway, Skyhawk One Seven Two Sierra Papa.”</li>
<li><strong>“Unable”</strong> declines an instruction you can’t safely follow. Give the reason and ask for an alternative. In an emergency, fly the airplane and tell ATC as soon as you can. <span class="src">AIM 4-2, 4-4-7 · 14 CFR 91.123</span></li></ul>`,
      viz: [{ type: "worked", opts: { example: "rc1/tech" } }, { type: "handoff" }],
      body2: `<p><strong>Try a handoff.</strong> When a controller sends you to another frequency, read it back with your call sign. If you missed a digit, ask “say again frequency” before switching.</p>
<p>The active frequency is the one in use, and standby holds the next one. “One one eight point one” may display as 118.100. Swap it to active promptly unless ATC named a point, time or altitude. Then listen and check in. If nobody answers, confirm what you dialed and go back to the last frequency. <span class="src">AIM 4-2-3 · AIM 5-3-1</span></p>
<p><strong>Use your full call sign on first contact with each controller.</strong> Once that controller shortens it to “Skyhawk Two Sierra Papa,” you may do the same with that controller. Keep the full version when a similar call sign is on frequency. <span class="src">AIM 4-2-4</span></p>
<p>The Federal Communications Commission ([[FCC]]) requires no operator permit for domestic flights. International flights can require licenses for both the radio and the operator. <span class="src">47 CFR 87.18, 87.89 · PHAK 14</span></p>`,
      kdr: { k: "For a short first call, name the station, give your full call sign and position, then make your request.", d: "You’re a student in Skyhawk N172SP at the fuel ramp with airport information Charlie. Ask Squawk Ground for taxi.", r: "A pause after a clearance may belong to the other pilot’s readback. A routine call could block a correction.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R4", "PA.VIII.F.K1"] } },
    { id: "phon", label: "Phonetics · AIM 4-2-7", title: "Phonetic alphabet and numbers",
      body: `<p>Pilots spell letters with the international (ICAO) phonetic alphabet. An N and an M sound alike through static. “November” and “Mike” are easier to tell apart. Say each digit in a tail number separately. Practice 3 as TREE, 5 as FIFE and 9 as NIN-er.</p>
<p>Try <code>N172SP</code>. Say “November One Seven Two Sierra Papa.” In a U.S. call using the aircraft model, say “Skyhawk One Seven Two Sierra Papa.” The model replaces “November.” <span class="src">AIM 4-2-7</span></p>`,
      viz: { type: "radio", opts: { mode: "phon" } },
      body2: `<p><strong>Altitudes.</strong> Below 18,000 ft, say each digit before “thousand” and add the hundreds: 4,500 is “four thousand five hundred” and 11,500 is “one one thousand five hundred.” At 18,000 ft and above, say “flight level” and separate digits.</p>
<p><strong>Frequencies.</strong> In the U.S., 122.8 is “one two two point eight.” ICAO procedure uses “decimal.”</p>
<p><strong>Direction and time.</strong> Headings and tower winds use three digits and are magnetic unless you hear “true.” Times use the 24-hour Coordinated Universal Time (UTC) clock, called Zulu, unless another zone is named. An evening call in the U.S. may already fall on tomorrow’s Zulu date. <span class="src">AIM 4-2-8 to 4-2-12</span></p>`,
      kdr: { k: "Say each tail number digit separately. An altitude like 4,500 feet sounds like “four thousand five hundred.”", d: "Say 3, 5 and 9 from memory. Type them into the practice box to check your pronunciation.", r: "N and M can sound alike through static. November and Mike are easier to tell apart.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "call", label: "CTAF calls · AIM 4-1-9", title: "Building a traffic call",
      body: `<p>At an airport without an operating tower, pilots announce their own position and plans on the common traffic advisory frequency ([[CTAF]]). Every call has the same shape: airport name and “traffic,” who you are, where you are, what you intend, then the airport name again. Nearby airports can share a frequency, so the repeated name tells listeners which field you mean.</p>
<p>Name your place in the <a href="/lesson/gl4/legs">traffic pattern</a>. <strong>Downwind</strong> runs parallel to the runway, opposite the landing direction. <strong>Base</strong> crosses toward the extended centerline, and <strong>final</strong> lines up with the runway. Always give the runway number.</p>
<p>On arrival, call about 10 miles out with your distance, direction, altitude and intentions. Call again entering downwind, on base, on final and when clear of the runway. On departure, call before taxiing and again before entering the runway. Keep calling even when nobody answers. <span class="src">AIM 4-1-9</span></p>
<p>“Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, entering left downwind Runway Two Seven, full stop, Squawk Field.” Listeners look south of the runway for an eastbound airplane that will land and exit. Report clear only after the whole airplane has passed the hold line, and add the taxiway if you know it. <span class="src">AIM 2-3-5 · AIM 4-1-9</span></p>`,
      viz: { type: "radio", opts: { mode: "call" } },
      kdr: { k: "Naming the airport at both ends of a CTAF call helps pilots sharing the frequency sort out traffic.", d: "In Skyhawk N172SP, call final for a full stop on Runway 27 at Squawk Field. What would you say once you’re clear on taxiway Alfa?", r: "If you report clear as the wheels cross the marking, your tail may still be on the runway side.", codes: ["PA.III.A.K1", "PA.III.A.S1", "PA.III.A.S2"] } },
    { id: "lost", label: "Lost comm · AIM 4-2-13", title: "Lost communications",
      body: `<p>You’re inbound to a towered airport and your second call gets no reply. Fly the airplane and stay outside the tower’s airspace while you troubleshoot. Confirm the active frequency, volume and squelch, and that the right radio is selected to transmit and receive. Look for a stuck microphone button or a loose headset plug, and try the other radio if you have one. <span class="src">AIM 4-2-2, 4-2-3, 4-2-13</span></p>
<p>If two-way communication is really lost, set your transponder, the box that identifies you to radar, to <strong>7600</strong>. To land at a Class D airport (the usual controlled airspace around a towered field) after a radio failure in visual flight, you need basic visual weather minimums or better, the tower in sight throughout, and a clearance to land. If you can’t meet those, go to another suitable airport. <span class="src">14 CFR 91.129(d)(2) · AIM 4-2-13, 6-4</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      body2: `<p><strong>Work out which side failed.</strong> If you hear others but nobody answers you, suspect the transmitter. Silence alone proves nothing. Stay outside or above the Class D airspace until you know the traffic flow.</p>
<ul><li><strong>Receiver failed.</strong> Tell Tower your type, position, altitude, that your receiver is out and that you intend to land. Request light signals. Report again 3 to 5 miles out, join the pattern, and report on downwind or turning base.</li>
<li><strong>Transmitter failed.</strong> Join the pattern and listen to Tower for landing and traffic information.</li>
<li><strong>Both failed.</strong> Join the flow of traffic and keep the tower in sight.</li></ul>
<p>In every case, watch for <a href="/lesson/ap6/gun">light gun signals</a>. Steady green clears you to land. Rock your wings by day or blink your lights at night to acknowledge. <span class="src">AIM 4-2-13 · 14 CFR 91.125</span></p>
<p><strong>Losing Center en route.</strong> If you never reached the new controller, return to the one who sent you. If an established Center frequency goes quiet, try another Center frequency, preferably the next sector’s, or the next facility on your route. <span class="src">AIM 5-3-1</span></p>`,
      kdr: { k: "After an in-flight VFR radio failure, landing at this Class D airport requires basic VFR weather, the tower in sight throughout and landing clearance.", d: "Compare flashing green in flight and on the ground. What does steady green change in each case?", r: "In flight, flashing green means return for landing. Keep watching for the steady green landing clearance.", codes: ["PA.III.A.K5", "PA.III.A.K3", "PA.III.A.K6"] } },
    { id: "scn", label: "Flight decisions", title: "When the radio lets you down",
      body: `<p>Did static cover one digit, or has the radio stopped working? Decide what you can still hear, what the controller knows and what you can safely do next.</p>`,
      viz: { type: "scenario", opts: { set: "rc1" } },
      kdr: { k: "If static hides the action at a runway, stay short and ask Tower to repeat the instruction.", d: "As Skyhawk 831FW, say what you’d ask Tower if you heard only your call sign and the runway number.", r: "Squawking 7600 signals a radio failure. You still need clearance to land at an airport with an operating tower.", codes: ["PA.III.A.R1", "PA.III.A.R2", "PA.III.A.R4"] } },
  ],
};

export const reasoning = {
  "tech": {
    question: "Ground has just told another pilot where to taxi. The radio goes quiet. Why wait for that pilot to repeat the instructions, the readback, before you call?",
    why: "So you don’t block the readback. If you transmit over it, Ground could miss a wrong runway number and the other pilot could miss the correction.",
    change: "You have a routine taxi request. A pilot reads back a different runway from the one Ground assigned. What should you leave room for?",
    answer: "Wait for Ground and the pilot to resolve the discrepancy. If you believe there is immediate danger, speak up with clear, specific information.",
    find: "blocked transmission, step on, stuck mic, frequency discipline, readback, hearback, roger, wilco, affirmative, negative",
    source: "AIM 4-2-1, 4-2-2",
  },
  "tech/2": {
    question: "Why acknowledge a frequency change before swapping channels?",
    why: "So the first controller knows you heard. Once you switch, that controller can’t tell a missed call from a radio failure. Reading the frequency back also catches a transposed digit.",
    change: "ATC says to contact Departure passing 2,000 feet. You’re at 1,300 and have dialed the frequency. When do you swap?",
    answer: "Acknowledge now and verify standby. Keep the current channel active until you reach the stated altitude, then switch, listen and check in with Departure.",
    find: "handoff, active standby swap, frequency change, contact departure, COM 1",
    source: "AIM 4-2-3",
  },
  "phon": {
    question: "On the radio, why would you say the digits in N172SP one by one, but use the word “thousand” when reporting 4,500 ft?",
    why: "So the listener can tell an altitude from an identifier. A tail number is a name, spoken digit by digit. “Thousand” and “hundred” mark the number as an altitude.",
    change: "You’re N4500 at 4,500 feet. Say the airplane and altitude, using Skyhawk.",
    answer: "“Skyhawk four five zero zero, four thousand five hundred.” One group identifies you. The other tells the controller how high you are.",
    find: "phonetics, ICAO alphabet, aircraft registration, digits, altitude, N-number, pronounce a callsign, say the tail number",
    source: "AIM 4-2-4, 4-2-7, 4-2-9",
  },
  "call": {
    question: "At Squawk Field you hear “left downwind Two Seven, full stop.” Where would you look for that airplane, and what will it do after landing?",
    why: "South of the runway, flying east. After landing it will taxi clear. Runway 27 points west, so left traffic puts downwind on the south side. “Full stop” means the pilot will land and exit. In a touch-and-go, the pilot takes off again.",
    change: "At the same airport, compare left downwind for Runway 27 with right downwind for Runway 9. What changes about your location and direction?",
    answer: "You’re still south of the runway, now flying west. Right turns take you toward the other threshold. Report the new direction and runway so pilots look the right way.",
    find: "position report, downwind, runway number, CTAF radio calls, traffic pattern",
    source: "AIM 4-1-9 · AFH 8",
  },
  "lost": {
    question: "You press the transmit button and Tower hears you. You hear nothing back. Which half of your radio might have failed, and how could Tower answer you?",
    why: "The receiver. Tower hears you, but you can’t hear the reply. Ask for light signals, report your intentions and keep the tower in sight.",
    change: "Your transmitter fails on arrival at a Class D airport, but you can still hear Tower. How do you use that?",
    answer: "Listen for landing and traffic information as you join the pattern, and watch the tower for light signals. You still need a landing clearance.",
    find: "NORDO, lost radio, receiver failure, transmitter failure, light signals, radio silence",
    source: "AIM 4-2-13 · 14 CFR 91.129(d)",
  },
};
