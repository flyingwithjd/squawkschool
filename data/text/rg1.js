export default {
  sections: [
    { id: "elig", label: "Eligibility · 14 CFR 61.83, 61.23", title: "Student pilot eligibility",
      body: `<p>You can take your first airplane lesson before you have a [[student pilot certificate]]. To get one for airplanes, you must be at least 16 and able to read, speak, write and understand English. The FAA may impose limits if a medical reason affects that language requirement. <span class="src">14 CFR 61.83</span></p>
<p>Suppose you have the certificate and the keys. Can you fly the pattern alone? Look in your logbook. Your instructor’s [[endorsement]] tells you which airplane you may solo and what limits apply.</p>
<p>For a typical solo in a 172 while training for a private pilot certificate, carry your student certificate, acceptable photo ID such as a valid U.S. passport and at least a third-class medical. Keep them on you or readily accessible in the airplane. You can’t start with [[BasicMed]] if you’ve never held an FAA medical certificate. BasicMed requires that you held one at some point after July 14, 2006, and it has its own eligibility and operating conditions. <span class="src">14 CFR 61.3, 61.23</span></p>`,
      viz: { type: "mnemo", opts: { set: "pilotdocs" } },
      body2: `<p><b>Which date counts?</b> Student pilot certificates issued after April 1, 2016 have no expiration date. For a third-class medical, use your age <em>on the exam date</em>. For student privileges, count 60 calendar months after the exam month if you were under 40, or 24 if you were 40 or older.</p>
<p>If you pass a third-class exam in March 2026 at age 39, it normally covers student flying through March 31, 2031. Turning 40 the next week won’t shorten it. If you were already 40 at that exam, the usual end date would be March 31, 2028. Check for any shorter limit printed on your medical. <span class="src">14 CFR 61.19, 61.23(d)</span></p>
<p>On a [[solo cross-country]], carry your logbook with your endorsements and any other required records too. The airplane’s papers have a separate check, [[ARROW]]. <span class="src">14 CFR 61.51(i)(2)</span></p>`,
      kdr: { k: "Your age on the exam date sets the usual duration of a third-class medical for student flying.", d: "Compare March exams at ages 39 and 40. How many calendar months after March does each medical normally last?", r: "Your student certificate can outlast both your medical and your solo endorsement. Check the dates separately.", codes: ["PA.I.A.K1", "PA.I.A.K3", "PA.I.A.K4"] } },
    { id: "solo", label: "Solo · 14 CFR 61.87, 61.93", title: "Requirements before solo",
      body: `<p><b>Knowledge.</b> Your instructor tests you on applicable rules in Parts 61 and 91 and on the airspace and procedures at your solo airport. The test also covers how your make and model flies and what its limits are. At the end of the test, the instructor who gave it must review every missed answer with you before authorizing solo. <span class="src">61.87(b)</span></p>
<p><b>Training.</b> For a single-engine airplane, receive and log the training in §61.87(d). It includes run-ups, stalls, emergencies, slips and go-arounds. You’ll also practice avoiding collisions, wind shear and wake turbulence. Your instructor must find you proficient in the make and model you’ll solo. <span class="src">61.87(c), (d), (p)</span></p>
<p><b>Endorsement.</b> Match the make and model in your logbook to the actual airplane. The instructor signing the entry must have trained you within the 90 days before your flight. Keep the endorsement current with an instructor update every 90 days. Read every limit before you go. <span class="src">61.87(n), (p)</span></p>`,
      viz: [{type:"worked", opts:{example:"rg1/solo"}}, {type:"solo-route"}],
      body2: `<p><b>Where are you going?</b> Check §61.93 for a [[solo cross-country]], a landing away from your departure airport or a flight more than 25 NM from it. For a cross-country, check the category and make-and-model endorsements. Normally an instructor also reviews your plan and endorses that specific flight.</p>
<p>Your instructor has endorsed you for local solo. A trip to practice landings at Mill Field, 18 NM from your training airport, still needs more. For practice at another airport within 25 NM, you need training on the route both ways and in the other airport’s pattern, including entries, exits, takeoffs and landings. The instructor who gave that training must find you proficient and endorse the flight. This option applies only when the purpose of the flight is to practice takeoffs and landings at that airport. A trip there for any other reason, such as lunch, needs the full solo cross-country training and endorsements. <span class="src">14 CFR 61.93(b)(1)</span></p>
<p>What about flying around a lake 32 NM from your departure airport and returning home without landing elsewhere? That takes you more than 25 NM away, so §61.93 still applies. A separate provision covers certain repeated routes within 50 NM. <span class="src">14 CFR 61.93(a)–(d)</span></p>
<p><b>What else changes?</b> For night solo, add night training in takeoffs, approaches, landings and go-arounds at the solo airport, night navigation nearby and a current night solo endorsement for the make and model. For Class B, check the separate training and 90-day endorsements for that area and any airport in it you’ll use. Some airports exclude student solos. Get ATC clearance before entering Class B. <span class="src">61.87(o), 61.95, 91.131</span></p>`,
      kdr: { k: "Match the solo endorsement to the make and model. Check both training and endorsement dates against the preceding 90 days.", d: "Compare landing at an airport 18 NM from home with turning back over a lake 32 NM away without landing. Why does §61.93 apply to both solos?", r: "An endorsement for takeoff and landing practice at a nearby airport won’t cover a lunch trip there.", codes: ["PA.I.A.K1", "PA.I.A.K2", "PA.I.A.R1"] } },
    { id: "lim", label: "Limits · 14 CFR 61.89", title: "Student pilot limitations",
      body: `<p>Could a friend help scan for traffic on your [[solo flight]]? You would have a passenger, even if your friend paid nothing. A student pilot acting as pilot in command can’t carry a passenger. You also can’t fly for compensation or hire, carry property for compensation or hire, or fly to further a business. Delivering supplies for your employer is out even if you fly alone.</p>
<p>Check the weather against <b>every</b> limit. For a student flying solo, the minimum is 3 statute miles by day and 5 at night. If either flight visibility or surface visibility falls below that minimum, you can’t fly solo. Keep visual reference to the surface. Apply the airspace rules and your instructor’s logbook limits too. <span class="src">14 CFR 61.89(a), 91.155</span></p>`,
      viz: { type: "mnemo", opts: { set: "limits" } },
      body2: `<p>You’re a solo student planning a daytime flight. The airport reports 4 statute miles in haze and your instructor wrote “5 miles minimum” in your logbook. Four miles clears the daytime student visibility threshold, but falls short of your instructor’s limit. Stay on the ground. Even with 5 miles you’d still need to check cloud clearance under §91.155.</p>
<p>Have your records ready for inspection on reasonable request by the FAA, an authorized NTSB representative or a federal, state or local law enforcement officer. <span class="src">14 CFR 61.89(a)(8), 61.51(i)</span></p>`,
      kdr: { k: "A solo student must meet every applicable visibility limit and keep visual reference to the surface.", d: "The airport reports 4 statute miles by day. Which visibility limit controls if your instructor requires 5?", r: "You can lose sight of the ground above a solid cloud layer even with excellent flight visibility.", codes: ["PA.I.A.K2", "PA.I.A.K4", "PA.I.A.R1"] } },
    { id: "scn", label: "Flight decisions", title: "Before the next solo",
      body: `<p>A friend wants a ride. Later, haze moves in. Which rule or logbook limit settles each decision, and what will you do while you still have room to turn back?</p>`,
      viz: { type: "scenario", opts: { set: "rg1" } },
      kdr: { k: "A student pilot in command can’t take a passenger, even on a free ride.", d: "With haze thickening ahead and clear air behind, explain when you’d abandon the route and why.", r: "An airport report tells you little about how far you can see through haze along the route.", codes: ["PA.II.A.R4", "PA.I.D.R1", "PA.I.D.R3", "PA.I.C.R1"] } },
  ],
};

export const reasoning = {
  "elig": {
    question: "Your student pilot certificate has no expiration date. Your instructor’s written permission to fly solo, called an endorsement, does. What else should you check before tomorrow’s flight?",
    why: "Look up your training and endorsement dates. A solo endorsement dated 94 days ago is outside the 90-day window even if the airplane matches. Check your medical separately. Its duration runs in calendar months.",
    change: "You passed your third-class medical exam at 39 and turned 40 yesterday. Does your birthday change how long that medical covers student flying?",
    answer: "The birthday doesn’t shorten that medical. Age at the examination controls its normal duration. For this student solo, the under-40 period runs through the end of the 60th calendar month after the exam month.",
    find: "third class medical eligibility, student pilot certificate expiration, first solo papers, turning forty, pilot ID",
    source: "14 CFR 61.19, 61.23, 61.87",
  },
  "solo": {
    question: "A 172S has a different tail number from the one in your last lesson. How do you decide whether your solo endorsement covers it?",
    why: "Compare the make and model, then read the entire entry for restrictions. Even with a match, verify the dates and your familiarity with that airplane’s equipment with the instructor.",
    change: "Your solo endorsement says “Cessna 172S, N316MF only.” Can you switch to a different 172S on that endorsement?",
    answer: "No. A matching model can’t override a narrower instructor limit. Resolve the change with the instructor first.",
    find: "different tail number,model change,airplane swap,endorsement renewal,pre solo flight training,solo endorsement,solo endorsement duration,90 day endorsement,solo expiration",
    source: "14 CFR 61.87, 61.89",
  },
  "solo/2": {
    initial: {route:2},
    question: "A friend calls any flight under 50 NM “local.” Is that enough to decide whether your student solo endorsement covers the flight?",
    why: "An 18 NM flight with a landing elsewhere and a 32 NM flight returning home without a stop both bring §61.93 into play. For cross-country experience toward a private airplane certificate, one requirement is a landing more than 50 NM in a straight line from the original departure point. That test serves a different purpose.",
    change: "Your instructor authorized takeoff and landing practice at Mill Field, 18 NM from your training airport, under §61.93(b)(1). Can you use that permission to fly there for lunch?",
    answer: "No. The nearby-airport provision covers practice takeoffs and landings there. Check with your instructor before changing the purpose of the trip. That lunch stop needs its own review of the route and the endorsements.",
    find: "25 nautical miles, 50 NM, turning point, another airport, repeated solo, solo XC requirements",
    source: "14 CFR 61.1, 61.93",
  },
  "lim": {
    question: "You’re planning a daytime solo. Four miles of visibility would meet the rule for this airspace. Your instructor wrote a five-mile minimum in your logbook. Can you go?",
    why: "Check all applicable limits. A 5-mile instructor minimum is enough to stop the flight. Even meeting the numbers leaves cloud clearance, visual reference and changing weather to consider.",
    change: "Your instructor allows 3 miles and you have 4. You have the needed night training and endorsements. Can you depart at night?",
    answer: "No. The student night minimum is 5 statute miles. Instructor limits can narrow the conditions you may use, and the federal minimum still applies.",
    find: "minimum student visibility, day and night solo, solo passengers, instructor restrictions, visual reference",
    source: "14 CFR 61.89, 91.155",
  },
};
