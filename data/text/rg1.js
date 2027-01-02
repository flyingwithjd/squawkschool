export default {
  sections: [
    { id: "elig", label: "Eligibility · 14 CFR 61.83, 61.23", title: "Student pilot eligibility", 
      body: `<p>You can take your first airplane lesson before you have a [[student pilot certificate]]. To get one for airplanes, you must be at least 16 and able to read, speak, write and understand English. The FAA may impose limits if a medical reason affects that language requirement. <span class="src">14 CFR 61.83</span></p>
<p>Suppose you have the certificate and the keys. You still can’t fly alone until your instructor signs an [[endorsement]] in your logbook. It names the airplane you may solo and any limits.</p>
<p>For a typical solo in a 172 while training for a private pilot certificate, carry your student certificate, acceptable government photo ID such as a driver’s license or U.S. passport and at least a third-class medical. Keep them on you or readily accessible in the airplane. You can’t start with [[BasicMed]] if you’ve never held an FAA medical certificate. BasicMed requires that you held one at some point after July 14, 2006, and it has its own eligibility and operating conditions. <span class="src">14 CFR 61.3, 61.23</span></p>`, 
      viz: {"type":"mnemo","opts":{"set":"pilotdocs"}}, 
      body2: `<p><b>How long each document lasts.</b> Student pilot certificates issued after April 1, 2016 have no expiration date. For a third-class medical, use your age <em>on the exam date</em>. For student privileges, count 60 calendar months after the exam month if you were under 40, or 24 if you were 40 or older.</p>
<p>If you pass a third-class exam in March 2026 at age 39, it normally covers student flying through March 31, 2031. Turning 40 the next week won’t shorten it. If you were already 40 at that exam, the usual end date would be March 31, 2028. A shorter limit printed on the medical takes priority. <span class="src">14 CFR 61.19, 61.23(d)</span></p>
<p>On a [[solo cross-country]], carry your logbook with your endorsements and any other required records too. The airplane’s papers are covered under <a href="/lesson/rg2/docs">required aircraft documents</a>. <span class="src">14 CFR 61.51(i)(2)</span></p>`, 
      kdr: {"k":"Your age on the exam date sets the usual duration of a third-class medical for student flying.","d":"Compare March exams at ages 39 and 40. How many calendar months after March does each medical normally last?","r":"Your student certificate can outlast both your medical and your solo endorsement. Check the dates separately.","codes":["PA.I.A.K1","PA.I.A.K3","PA.I.A.K4"]} },
    { id: "solo", label: "Solo · 14 CFR 61.87, 61.93", title: "Requirements before solo", 
      body: `<p><b>Knowledge.</b> Your instructor tests you on applicable rules in Parts 61 and 91 and on the airspace and procedures at your solo airport. The test also covers how your make and model flies and what its limits are. At the end of the test, the instructor who gave it must review every missed answer with you before authorizing solo. <span class="src">61.87(b)</span></p>
<p><b>Training.</b> For a single-engine airplane, receive and log the training in §61.87(d). It includes run-ups, stalls, emergencies, slips and go-arounds. You’ll also practice avoiding collisions, wind shear and wake turbulence. Your instructor must find you proficient in the make and model you’ll solo. <span class="src">61.87(c), (d), (p)</span></p>
<p><b>Endorsement.</b> Match the make and model in your logbook to the actual airplane. The instructor signing the entry must have trained you within the 90 days before your flight. Keep the endorsement current with an instructor update every 90 days. Read every limit before you go. <span class="src">61.87(n), (p)</span></p>`, 
      viz: [{"type":"worked","opts":{"example":"rg1/solo"}},{"type":"solo-route"}], 
      body2: `<p><b>Leaving the local area.</b> The cross-country rules in §61.93 apply to a [[solo cross-country]], any landing away from your departure airport and any flight more than 25 NM from it. You need cross-country training and endorsements for the category and for the make and model. Normally an instructor also reviews your plan and endorses that specific flight.</p>
<p>Your instructor has endorsed you for local solo. A trip to practice landings at Mill Field, 18 NM from your training airport, still needs more. For practice at another airport within 25 NM, you need training on the route both ways and in the other airport’s pattern, including entries, exits, takeoffs and landings. The instructor who gave that training must find you proficient and endorse the flight. This option applies only when the purpose of the flight is to practice takeoffs and landings at that airport. A trip there for any other reason, such as lunch, needs the full solo cross-country training and endorsements. <span class="src">14 CFR 61.93(b)(1)</span></p>
<p>What about flying around a lake 32 NM from your departure airport and returning home without landing elsewhere? That takes you more than 25 NM away, so §61.93 still applies. For repeated trips to one airport within 50 NM, an instructor who trained you on that route both ways can endorse it once, so you don’t need a new endorsement for each flight. <span class="src">14 CFR 61.93(a)–(d)</span></p>
<p><b>Night and Class B.</b> For night solo, add night training in takeoffs, approaches, landings and go-arounds at the solo airport, night navigation nearby and a current night solo endorsement for the make and model. Class B needs its own training and 90-day endorsements, covered in <a href="/lesson/gl10/classes">airspace classes A–D</a>. <span class="src">61.87(o), 61.95, 91.131</span></p>`, 
      kdr: {"k":"Match the solo endorsement to the make and model. Check both training and endorsement dates against the preceding 90 days.","d":"Compare landing at an airport 18 NM from home with turning back over a lake 32 NM away without landing. Why does §61.93 apply to both solos?","r":"An endorsement for takeoff and landing practice at a nearby airport won’t cover a lunch trip there.","codes":["PA.I.A.K1","PA.I.A.K2","PA.I.A.R1"]} },
    { id: "lim", label: "Student limitations · 14 CFR 61.89", title: "Student pilot limitations", 
      body: `<p>A student pilot acting as pilot in command flies alone. A friend who comes along to scan for traffic is a passenger, even on a free ride. You also may not fly for compensation or hire, carry property for compensation or hire, fly to further a business, or make an international flight. Delivering supplies for your employer is out even if you fly alone.</p>
<p>Student pilot visibility minimums are <b>3 statute miles by day and 5 at night</b>. Both flight visibility and surface visibility must meet them, and you must keep visual reference to the surface. <span class="src">14 CFR 61.89(a)</span></p>`, 
      viz: {"type":"mnemo","opts":{"set":"limits"}}, 
      body2: `<p><b>The strictest limit wins.</b> Your instructor’s written limits are binding too, and so are the <a href="/lesson/gl10/wx">airspace weather minimums</a>. An instructor can raise a minimum but can’t lower one. If the airport reports 4 statute miles by day and your logbook says 5, you stay on the ground.</p>
<p>You must present your certificate, medical and logbook on reasonable request by the FAA, an authorized representative of the National Transportation Safety Board, or a federal, state or local law enforcement officer. <span class="src">14 CFR 61.89(a)(8), 61.51(i), 91.155</span></p>`, 
      kdr: {"k":"A solo student must meet every applicable visibility limit and keep visual reference to the surface.","d":"The airport reports 4 statute miles by day. Which visibility limit controls if your instructor requires 5?","r":"You can lose sight of the ground above a solid cloud layer even with excellent flight visibility.","codes":["PA.I.A.K2","PA.I.A.K4","PA.I.A.R1"]} },
    { id: "scn", label: "Flight decisions", title: "Student solo decisions", 
      body: `<p>A friend wants a ride. Later, haze moves in. Which rule or logbook limit settles each decision, and what will you do while you still have room to turn back?</p>`, 
      viz: {"type":"scenario","opts":{"set":"rg1"}}, 
      kdr: {"k":"A student pilot in command can’t take a passenger, even on a free ride.","d":"With haze thickening ahead and clear air behind, explain when you’d abandon the route and why.","r":"An airport report tells you little about how far you can see through haze along the route.","codes":["PA.II.A.R4","PA.I.D.R1","PA.I.D.R3","PA.I.C.R1"]} },
  ],
};

export const reasoning = {
  "elig": {
    question: "Before your first solo cross-country, which four documents should be in the airplane with you?",
    why: "Your student pilot certificate, government photo ID, medical certificate and endorsed logbook. The first three go on every solo. The logbook must also be aboard on solo cross-country flights as proof of your endorsements.",
    change: "You passed your third-class medical exam at 39 and turned 40 yesterday. Does your birthday change how long that medical covers student flying?",
    answer: "No. Age on the exam date controls. Because you were under 40 then, the medical covers student flying through the end of the 60th calendar month after the exam month.",
    find: "third class medical eligibility, student pilot certificate expiration, first solo papers, turning forty, pilot ID",
    source: "14 CFR 61.3, 61.19, 61.23, 61.51",
  },
  "solo": {
    question: "A 172S has a different tail number from the one in your last lesson. How do you decide whether your solo endorsement covers it?",
    why: "Compare the make and model in the endorsement with the airplane, then confirm the entry is within 90 days and read it for restrictions. The rule follows the make and model, so a different tail number matters only if your instructor wrote one in.",
    change: "Your solo endorsement says “Cessna 172S, N316MF only.” Can you switch to a different 172S on that endorsement?",
    answer: "No. A matching model can’t override a narrower instructor limit. Resolve the change with the instructor first.",
    find: "different tail number,model change,airplane swap,endorsement renewal,pre solo flight training,solo endorsement,solo endorsement duration,90 day endorsement,solo expiration",
    source: "14 CFR 61.87, 61.89",
  },
  "solo/2": {
    initial: {"route":2},
    question: "With only a local solo endorsement, you plan to circle a lake 32 NM from home and return without landing. Why isn’t that endorsement enough?",
    why: "Because any solo flight more than 25 NM from the departure airport falls under the cross-country rules in §61.93, even with no landing. A landing at any other airport, however close, also needs extra training and an endorsement.",
    change: "Your instructor authorized takeoff and landing practice at Mill Field, 18 NM from your training airport, under §61.93(b)(1). Can you use that permission to fly there for lunch?",
    answer: "No. That provision covers only takeoff and landing practice at the nearby airport. A lunch trip needs the full solo cross-country training and endorsements.",
    find: "25 nautical miles, 50 NM, turning point, another airport, repeated solo, solo XC requirements",
    source: "14 CFR 61.93",
    lessonStart: true,
  },
  "lim": {
    question: "You’re planning a daytime solo in 4 statute miles of visibility. The federal student minimum is 3, and your instructor wrote a 5-mile minimum in your logbook. Which limit applies?",
    why: "The instructor’s 5-mile limit applies, so you stay on the ground. A limit written in your logbook is binding, and you must meet every limit that applies to the flight.",
    change: "Your instructor allows 3 miles and you have 4. You have the needed night training and endorsements. Can you depart at night?",
    answer: "No. The federal student minimum at night is 5 statute miles. An instructor can tighten a limit but can’t lower it.",
    find: "minimum student visibility, day and night solo, solo passengers, instructor restrictions, visual reference",
    source: "14 CFR 61.89, 91.155",
  },
};
