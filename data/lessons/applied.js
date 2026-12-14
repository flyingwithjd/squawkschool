// Applied multiple-choice items. IDs remain stable for saved reviews.
// Grouped by lesson; merged into that lesson's bank. Each carries its section (page) in `sec`.
export default {
  fl3: [
    { id: "fl3m-01", t: "fl3.slow", sec: "slow", q: "How does slow-flight practice help on an approach?", c: ["You recognize signs of high angle of attack", "You learn a speed that prevents any stall", "You can judge stall margin from RPM alone"], a: 0, why: "Slow flight teaches the feel, sound and sight of flight at low speed and high angle of attack: mushy controls, a high nose, lots of rudder. Those cues warn of a stall before it happens.", src: "AFH Ch 5" },
  ],
  fl4: [
    { id: "fl4m-01", t: "fl4.dec", sec: "dec", q: "On short final an animal runs onto the runway. What should you do?", c: ["Go around right away", "Continue and land long, past the animal", "Slow down and land short of it", "Slip to lose altitude faster, then land"], a: 0, why: "A hazard on the runway is a reason to reject the landing. A go-around is a normal maneuver; it becomes dangerous only when it is delayed.", src: "AFH Ch 9" },
  ],
  fl6: [
    { id: "fl6m-01", t: "fl6.grm", sec: "point", q: "While following a path over the ground, what is the main skill a pilot practices?", c: ["Dividing attention among several tasks", "Tracking one object continuously", "Holding a constant heading into each turn"], a: 0, why: "You fly the airplane and track a path over the ground at the same time, while still scanning for traffic, a place to land and the gauges.", src: "AFH Ch 7" },
  ],
  fw1: [
    { id: "fw1m-01", t: "fw1.start", sec: "start", q: "You know the before-start flow by heart. How should you still use the checklist?", c: ["Confirm the flow with the checklist", "Use the checklist only if a step seems wrong", "Read it once after you’ve taxied out"], a: 0, why: "The flow gets the items done quickly in a set order; the checklist then confirms nothing was missed. Pilots who rely on memory alone become complacent.", src: "AFH Ch 1" },
  ],
  gl8: [
    { id: "gl8m-01", t: "gl8.obs", sec: "obs", q: "Radar shows no echoes, but you want to know about fog and low stratus. Which product shows them?", c: ["Satellite imagery, which shows clouds even without precipitation", "Weather radar, which can detect fog droplets when it's set to its lowest tilt", "The winds and temperatures aloft forecast", "A convective SIGMET"], a: 0, why: "Radar detects precipitation only. Satellite shows clouds, including fog and stratus that produce no rain. Visible images need daylight; infrared works day and night.", src: "AWH 24.7" },
  ],
  gl9: [
    { id: "gl9m-01", t: "gl9.help", sec: "help", q: "What does a Mayday (distress) call get you?", c: ["Priority over all traffic, and silence from others on the frequency", "Only a frequency change to Flight Service, which handles all emergencies", "Priority only after you file a written report", "Nothing until you squawk 7600"], a: 0, why: "Distress has priority over everything, and Mayday commands radio silence on the frequency. Urgency (Pan-Pan) has priority over everything except distress. Declare early.", src: "AIM 6-3-1" },
  ],
  gl14: [
    { id: "gl14m-01", t: "gl14.fp", sec: "fp", q: "After landing at a towered airport, your VFR flight plan still shows active. What should you do?", c: ["Close it with Flight Service", "Wait for the tower to close it on its next update", "Let it expire at the filed arrival time"], a: 0, why: "A landing clearance does not close a VFR plan. The pilot is responsible for closing it. If Flight Service is unavailable, ask ATC to relay the cancellation.", src: "AIM 5-1-14; PHAK Ch 16" },
  ],
};
