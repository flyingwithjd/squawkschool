export default {
  sections: [
    { id: "elig", label: "Eligibility · 14 CFR 61.83, 61.23", title: "Student pilot eligibility",
      body: `<p>You can take your first airplane lesson before you have a [[student pilot certificate]]. To get one for airplanes, you must be at least 16 and able to read, speak, write and understand English. The FAA may impose limits if a medical reason affects that language requirement. <span class="src">14 CFR 61.83</span></p>
<p>Your student pilot certificate shows your status. An instructor’s [[endorsement]] shows which solo flying you can do. Check both before you head out alone.</p>
<p>For a typical private pilot student in a 172, carry the certificate, acceptable photo ID and at least a third-class medical on you or readily accessible in the airplane. [[BasicMed]] has separate eligibility and operating conditions. <span class="src">14 CFR 61.3, 61.23</span></p>`,
      viz: { type: "mnemo", opts: { set: "pilotdocs" } },
      body2: `<p><b>Which clock is running?</b> Student certificates issued after April 1, 2016 have no expiration date. A third-class medical for student privileges normally runs through the end of the 60th calendar month after the exam month if you were under 40 <em>at the exam</em>, or the 24th if you were 40 or older. Check for any shorter limit on the medical. <span class="src">14 CFR 61.19, 61.23(d)</span></p>
<p>On a [[solo cross-country]], carry your logbook with your endorsements and any other required records too. The airplane’s papers have a separate check, [[ARROW]]. <span class="src">14 CFR 61.51(i)(2)</span></p>`,
      kdr: { k: "Certification requirements and medical certificates.", d: "Present your certificate and medical.", r: "Flying without valid documents.", codes: ["PA.I.A.K1", "PA.I.A.K3", "PA.I.A.K4"] } },
    { id: "solo", label: "Solo · 14 CFR 61.87, 61.93", title: "Requirements before solo",
      body: `<p><b>Knowledge.</b> Your instructor gives a test on Parts 61 and 91, the solo airport's airspace and procedures, and your airplane's flight characteristics and limits. Your instructor then reviews every wrong answer with you. <span class="src">61.87(b)</span></p>
<p><b>Training.</b> Receive and log the training in §61.87(d) for a single-engine airplane. You’ll practice everything from runups and collision, wind shear and wake avoidance to stalls, emergencies, slips and go-arounds. Your instructor must find you proficient. <span class="src">61.87(c), (d), (p)</span></p>
<p><b>Endorsement.</b> Match the make and model in your logbook to the actual airplane. Check the training and endorsement against the preceding 90 days and read every limit. Before renewing, your instructor must check proficiency. <span class="src">61.87(n), (p)</span></p>`,
      viz: [{type:"worked", opts:{example:"rg1/solo"}}, {type:"solo-route"}],
      body2: `<p><b>Where are you going?</b> Check §61.93 for a [[solo cross-country]], any landing away from your departure airport or a flight more than 25 NM from it. Even an 18 NM trip to practice landings at another airport needs more than your local solo endorsement. <span class="src">14 CFR 61.93</span></p>
<p><b>What else changes?</b> For night solo, add night training at the airport, night navigation nearby and a specific night solo endorsement. For a private pilot student in Class B, check the separate training and 90-day endorsements for the area and any airport involved. Some airports exclude student solos. Get clearance before entering Class B. <span class="src">61.87(o), 61.95, 91.131</span></p>`,
      kdr: { k: "Solo requirements and endorsements.", d: "Check that your endorsements are current.", r: "Proficiency versus currency.", codes: ["PA.I.A.K1", "PA.I.A.K2", "PA.I.A.R1"] } },
    { id: "lim", label: "Limits · 14 CFR 61.89", title: "Student pilot limitations",
      body: `<p>Could a friend help scan for traffic on your [[solo flight]]? You would have a passenger, even if your friend paid nothing. A student pilot flying as pilot in command can’t carry one.</p>
<p>Check the weather against <b>every</b> limit. A student needs at least 3 statute miles of flight or surface visibility by day and 5 at night. Keep visual reference to the surface. Apply the airspace rules and your instructor’s logbook limits too. <span class="src">14 CFR 61.89(a), 91.155</span></p>`,
      viz: { type: "mnemo", opts: { set: "limits" } },
      body2: `<p>A hazy day with 4 miles of visibility might meet the daytime student minimum. A written 5-mile minimum from your instructor still keeps you on the ground. Have your records ready for inspection on reasonable request by the FAA, an authorized NTSB representative or law enforcement. <span class="src">14 CFR 61.89(a)(8), 61.51(i)</span></p>`,
      kdr: { k: "Student privileges and limitations.", d: "Plan flights that stay within your limits.", r: "Flying outside your endorsed limits.", codes: ["PA.I.A.K2", "PA.I.A.K4", "PA.I.A.R1"] } },
    { id: "scn", label: "Flight decisions", title: "Before the next solo",
      body: `<p>Check who can come along and what your instructor has authorized.</p>`,
      viz: { type: "scenario", opts: { set: "rg1" } },
      kdr: { k: "Student pilot rule decisions.", d: "Apply 61.87 and 61.89 to your next solo.", r: "Solo outside your limits.", codes: ["PA.II.A.R4", "PA.I.D.R1", "PA.I.D.R3", "PA.I.C.R1"] } },
  ],
};

export const reasoning = {
  "elig": {
    question: "Your student pilot certificate has no expiration date. What could still time out before tomorrow’s solo?",
    why: "The certificate records your status. An endorsement dated 94 days ago is outside the 90-day solo window. Check for a current endorsement for this make and model. Your medical has its own clock.",
    change: "You turned 40 yesterday. You were 39 when you passed your third-class exam. Which clock changes today?",
    answer: "The birthday doesn’t shorten that medical. Age at the examination controls its normal duration. For this student solo, the under-40 period runs through the end of the 60th calendar month after the exam month.",
    find: "third class medical eligibility, student pilot certificate expiration, first solo papers, turning forty, pilot ID",
    source: "14 CFR 61.19, 61.23, 61.87",
  },
  "solo": {
    question: "A 172S has a different tail number from the one in your last lesson. How do you decide whether your solo endorsement covers it?",
    why: "Compare the make and model, then read the entire entry for restrictions. Even with a match, verify the dates and your familiarity with that airplane’s equipment with the instructor.",
    change: "The entry specifically lists a single tail number. May you switch to the second airplane on that entry?",
    answer: "No. A matching model can’t override a narrower instructor limit. Resolve the change with the instructor first.",
    find: "different tail number,model change,airplane swap,endorsement renewal,pre solo flight training,solo endorsement,solo endorsement duration,90 day endorsement,solo expiration",
    source: "14 CFR 61.87, 61.89",
  },
  "solo/2": {
    initial: {route:2},
    question: "A friend tells you a flight under 50 NM is local. Would that settle a student solo decision?",
    why: "A flight beyond 25 NM from the departure airport or a landing elsewhere brings §61.93 into the decision. The distances used to count cross-country time toward a certificate answer a different question.",
    change: "Your instructor authorized takeoff and landing practice at Mill Field under §61.93(b)(1). Can you use that permission to fly there for lunch?",
    answer: "No. The nearby-airport provision covers practice takeoffs and landings there. Have your instructor check the new purpose, training and endorsements before changing plans.",
    find: "25 nautical miles, 50 NM, turning point, another airport, repeated solo, solo XC requirements",
    source: "14 CFR 61.93",
  },
  "lim": {
    question: "You have 4 miles of visibility and 3 miles would meet the daytime student rule. Why might you still have to wait?",
    why: "Check all applicable limits. A 5-mile instructor minimum is enough to stop the flight. Even meeting the numbers leaves cloud clearance, visual reference and changing weather to consider.",
    change: "Your instructor allows 3 miles and you have 4. You have the needed night training and endorsements. Can you depart at night?",
    answer: "No. The student night minimum is 5 statute miles. Instructor limits can narrow the conditions you may use, and the federal minimum still applies.",
    find: "minimum student visibility, day and night solo, solo passengers, instructor restrictions, visual reference",
    source: "14 CFR 61.89, 91.155",
  },
};
