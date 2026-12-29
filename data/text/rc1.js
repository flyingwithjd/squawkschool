export default {
  sections: [
    { id: "tech", label: "Technique · AIM 4-2-2, 4-2-3", title: "Listen, plan and make the call",
      body: `<p><strong>Listen first.</strong> A pause between a clearance and its readback can sound like a gap. A readback is the pilot repeating the key parts of the clearance so the controller can catch a mistake. Let that exchange finish. For a short request, say who you’re calling, who you are, where you are and what you want. On the ground, name your exact location. In the air, include your position or altitude as appropriate.</p>
<p>Imagine you’re a student pilot in Skyhawk <code>N172SP</code>. You’re at the fuel ramp and have heard the airport’s recorded information, identified as Charlie. Try this first call. “Squawk Ground, Skyhawk One Seven Two Sierra Papa, student pilot, at the fuel ramp with information Charlie, ready to taxi.” The letter tells Ground which automatic terminal information service (ATIS) broadcast you heard. The FAA encourages students to identify themselves on first contact with each controller. <span class="src">AIM 4-2-2 to 4-2-4</span></p>
<p>Press the transmit button, pause briefly, speak clearly and release. Include your call sign when you answer ATC. Missed a word? Ask right away. “Say again runway, Skyhawk One Seven Two Sierra Papa.” If you heard the instruction but can’t safely comply, say “unable,” explain why and ask for an alternative. If a clearance needs to change, get the amendment from ATC. In an emergency, keep the airplane safe and advise ATC as soon as possible. <span class="src">AIM 4-2 · 14 CFR 91.123</span></p>`,
      viz: [{ type: "worked", opts: { example: "rc1/tech" } }, {type:"handoff"}],
      body2: `<p><strong>Try a handoff.</strong> When one controller sends you to another, listen for the next facility and frequency. Read the frequency back with your call sign so the controller can catch a wrong digit. If you missed a number, ask “say again frequency” before switching.</p>
<p>The active frequency is the one in use. Standby holds a frequency for later. If ATC says “one one eight point one,” you might see 118.100 in standby. Swap it into the active position promptly unless ATC gave a specific point, time or altitude. Check which frequency is active, listen and check in. If you can’t reach the new controller, check what you dialed and try the last frequency for help. <span class="src">AIM 4-2-3 · AIM 5-3-1</span></p>
<p><strong>Use your full call sign on first contact with each controller.</strong> For a U.S. trainer, say the model or manufacturer followed by the registration without the N. If the controller shortens your call sign to “Skyhawk Two Sierra Papa,” you can use that form with that controller. Keep the full version if another call sign sounds similar. <span class="src">AIM 4-2-4</span></p>
<p><strong>Do you need a radio permit?</strong> For the domestic voice calls you’re practicing on the trainer’s radio, the Federal Communications Commission ([[FCC]]) doesn’t require an operator permit. International flights can involve separate requirements for the aircraft radio station and the person using it. Check both before you go. <span class="src">47 CFR 87.18, 87.89 · PHAK 14</span></p>`,
      kdr: { k: "For a short first call, name the station, give your full call sign and position, then make your request.", d: "You’re a student in Skyhawk N172SP at the fuel ramp with airport information Charlie. Ask Squawk Ground for taxi.", r: "A pause after a clearance may belong to the other pilot’s readback. A routine call could block a correction.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R4", "PA.VIII.F.K1"] } },
    { id: "phon", label: "Phonetics · AIM 4-2-7", title: "Phonetic alphabet",
      body: `<p>Letters use the ICAO phonetic alphabet. An N and an M sound alike through static. “November” and “Mike” are easier to tell apart. Say each digit in a tail number separately. Practice 3 as TREE, 5 as FIFE and 9 as NIN-er.</p>
<p>Try <code>N172SP</code>. Say “November One Seven Two Sierra Papa.” In a U.S. call using the aircraft model, say “Skyhawk One Seven Two Sierra Papa.” The model replaces “November.” <span class="src">AIM 4-2-7</span></p>`,
      viz: { type: "radio", opts: { mode: "phon" } },
      body2: `<p><strong>Listen for the unit.</strong> In U.S. calls below 18,000 feet MSL, say each digit in front of “thousand” and include the hundreds. For 4,500 say “four thousand five hundred.” For 11,500 say “one one thousand five hundred.” Flight levels start with “flight level” and use separate digits.</p><p><strong>Frequencies.</strong> In FAA usage, 122.8 sounds like “one two two point eight.” The ICAO procedure uses “decimal.”</p><p><strong>Direction and time.</strong> Expect three digits for headings and tower winds. Assume magnetic unless you hear “true.” Use a 24-hour UTC clock unless another zone is named. Check the date, too. Your evening call may already be tomorrow in Zulu time. <span class="src">AIM 4-2-8 to 4-2-12</span></p>`,
      kdr: { k: "Say each tail number digit separately. An altitude like 4,500 feet sounds like “four thousand five hundred.”", d: "Say 3, 5 and 9 from memory. Type them into the practice box to check your pronunciation.", r: "N and M can sound alike through static. November and Mike are easier to tell apart.", codes: ["PA.III.A.K2", "PA.III.A.S2", "PA.III.A.R1"] } },
    { id: "call", label: "CTAF calls · AIM 4-1-9", title: "Build the call, leg by leg",
      body: `<p>At a nontowered airport, monitor the published common traffic advisory frequency ([[CTAF]]). When self-announcing, give the airport name at both ends of the call. Include your aircraft identification, position and intentions. About 10 miles out, report your distance and direction from the airport, altitude and plans. Call again entering downwind, on base, on final and clear of the runway. Name the runway you’re using. Leave room for others and keep watching outside. <span class="src">AIM 4-1-9</span></p>
<p>Imagine you’re flying Skyhawk <code>N172SP</code> to the fictional Squawk Field. On final, try “Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, final Runway Two Seven, full stop, Squawk Field.” A pilot waiting to take off knows to look east of the runway for you.</p><p><strong>Exit.</strong> Get the whole airplane past the runway holding position marking before you report clear. Add the taxiway if known. For example, “Squawk Field traffic, Skyhawk One Seven Two Sierra Papa, clear of Runway Two Seven on Alfa, Squawk Field.” On departure, announce before taxi and again before taking the runway. <span class="src">AIM 2-3-5 · AIM 4-1-9</span></p>`,
      viz: { type: "radio", opts: { mode: "call" } },
      kdr: { k: "Naming the airport at both ends of a CTAF call helps pilots sharing the frequency sort out traffic.", d: "In Skyhawk N172SP, call final for a full stop on Runway 27 at Squawk Field. What would you say once you’re clear on taxiway Alfa?", r: "If you report clear as the wheels cross the marking, your tail may still be on the runway side.", codes: ["PA.III.A.K1", "PA.III.A.S1", "PA.III.A.S2"] } },
    { id: "lost", label: "Lost comm · AIM 4-2-13", title: "Lost communications",
      body: `<p>You’re outside Class D airspace, inbound to land under VFR. Your second call gets no reply. Fly the airplane and stay clear of the airspace while you troubleshoot. Check the active frequency, volume and squelch. Is the correct radio selected to transmit and receive? Check for a stuck microphone button or loose headset plug. Try the other radio if available and follow the aircraft checklist. <span class="src">AIM 4-2-2, 4-2-3, 4-2-13</span></p>
<p>If you’ve lost two-way radio communication, set your transponder to 7600. That alerts ATC to the failure. To land at this Class D airport after an in-flight VFR radio failure, you need basic VFR weather or better, continuous visual contact with the tower and a clearance to land. Consider another suitable airport if you can’t meet those conditions. <span class="src">14 CFR 91.129(d)(2) · AIM 4-2-13, 6-4</span></p>`,
      viz: { type: "lightgun", opts: { where: "air" } },
      body2: `<p><strong>What if you lose Center?</strong> If you never reached Center after a handoff, try the controller who sent you there. If you were already talking to Center when the frequency went quiet, try another known Center frequency, preferably the next sector’s if practical. If the next handoff is to a different facility, try that facility. <span class="src">AIM 5-3-1</span></p>
<p><strong>Which side failed?</strong> Hearing other traffic while nobody answers you suggests a transmit problem. Silence alone can’t tell you which side failed. Stay outside or above the Class D airspace until you know the traffic flow.</p>
<ul><li><strong>You can transmit but can’t hear.</strong> Tell Tower your type, position, altitude, receiver failure and plan to land. Request light signals. Report your position again about 3 to 5 miles out and join the pattern when safe. If you fly a full pattern, report on downwind or as you turn base.</li>
<li><strong>You can hear but can’t transmit.</strong> Monitor Tower for instructions and traffic as you join the pattern.</li>
<li><strong>Both have failed.</strong> Join the established flow only if safe. Keep the tower in sight.</li></ul>
<p>In each case, watch for light signals directed at you. Flashing green means return for landing. Steady green clears you to land. By day, acknowledge by rocking your wings when safe in flight. On the ground, move the ailerons or rudder. At night blink the landing or navigation lights. <span class="src">AIM 4-2-13 · 14 CFR 91.125</span></p>`,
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
    why: "A pilot may need a moment to respond. If you transmit over the answer, Ground could miss a wrong runway number or another pilot could miss the correction.",
    change: "You have a routine taxi request. A pilot reads back a different runway from the one Ground assigned. What should you leave room for?",
    answer: "Wait for Ground and the pilot to resolve the discrepancy. If you believe there is immediate danger, speak up with clear, specific information.",
    find: "blocked transmission, step on, stuck mic, frequency discipline, readback, hearback",
    source: "AIM 4-2-1, 4-2-2",
  },
  "tech/2": {
    question: "Why acknowledge a frequency change before swapping channels?",
    why: "Once you switch, the first controller can’t tell whether you heard the assignment. Reading the frequency back gives you both a chance to catch a transposed digit.",
    change: "ATC says to contact Departure passing 2,000 feet. You’re at 1,300 and have dialed the frequency. When do you swap?",
    answer: "Acknowledge now and verify standby. Keep the current channel active until you reach the stated altitude, then switch, listen and check in with Departure.",
    find: "handoff, active standby swap, frequency change, contact departure, COM 1",
    source: "AIM 4-2-3",
  },
  "phon": {
    question: "On the radio, why would you say the digits in N172SP one by one, but use the word “thousand” when reporting 4,500 ft?",
    why: "Digits identify a particular airplane. In an altitude report the words “thousand” and “hundred” carry place value and help distinguish the altitude from a heading or code.",
    change: "You’re N4500 at 4,500 feet. Say the airplane and altitude, using Skyhawk.",
    answer: "“Skyhawk four five zero zero, four thousand five hundred.” One group identifies you. The other tells the controller how high you are.",
    find: "phonetics, ICAO alphabet, aircraft registration, digits, altitude, N-number, pronounce a callsign, say the tail number",
    source: "AIM 4-2-4, 4-2-7, 4-2-9",
  },
  "call": {
    question: "At Squawk Field you hear “left downwind Two Seven, full stop.” Where would you look for that airplane, and what will it do after landing?",
    why: "Runway 27 points west. On left downwind the pilot is south of the runway, flying east. Expect a left turn onto base, then another left onto final. “Full stop” means the pilot plans to finish the landing and taxi clear. In a touch-and-go, they’d take off again on the same runway.",
    change: "At the same airport, compare left downwind for Runway 27 with right downwind for Runway 9. What changes about your location and direction?",
    answer: "You’re still south of the runway, now flying west. Right turns take you toward the other threshold. Report the new direction and runway so pilots look the right way.",
    find: "position report, downwind, runway number, CTAF radio calls, traffic pattern",
    source: "AIM 4-1-9 · AFH 8",
  },
  "lost": {
    question: "You press the transmit button and Tower hears you. You hear nothing back. Which half of your radio might have failed, and how could Tower answer you?",
    why: "If your receiver failed, Tower can hear you but you cannot hear its answer. Ask for light signals, report your intentions and keep visual contact.",
    change: "Your transmitter fails on arrival at a Class D airport. You can hear Tower but it can’t hear you. Is monitoring still useful?",
    answer: "Yes. Listen for landing and traffic information, determine the traffic flow and watch the tower for light signals. You still need a landing clearance.",
    find: "NORDO, lost radio, receiver failure, transmitter failure, light signals, radio silence",
    source: "AIM 4-2-13 · 14 CFR 91.129(d)",
  },
};
