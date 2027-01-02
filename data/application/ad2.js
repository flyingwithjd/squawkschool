import rev from "../lessons/rev/ad2.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ad2-14": ["You request a runway better aligned with the wind. Tower approves an intersection departure on it. Which runway distance should you check before accepting?","Distance from the intersection to the departure end","Distance from the runway threshold to the departure end","The wind problem improved, but the new starting point may cost you runway. Go back to Perceive in 3P. Verify the distance available and compare it with the takeoff you need before accepting.","PHAK 2, 11 · AIM 4-3-10"],
  "ad2-08": ["You expected to land with 45 minutes of fuel based on 120 kt groundspeed over the final 30 NM of a diversion. You’ll make 90 kt instead. At the same hourly burn, how much fuel time do you expect at landing?","40 minutes",null,"At 120 kt, 30 NM takes 15 minutes. At 90 kt it takes 20. The extra 5 minutes come out of your margin. Compare 40 minutes with your target now, while you can still change plans.","PHAK 2 Fig 2-14 · PHAK 16"],
  "ad2-11": ["Your passenger takes a taxi to the meeting. A mechanic replaces a fouled plug and says the engine runs well. What else do you need before operating the airplane?","Approval for return to service and the required record entry","A satisfactory run-up and a promise to sign the log that evening","The taxi solved the deadline problem. Verify the return-to-service approval and maintenance entry before operating the airplane. You still need to determine it’s safe to fly.","§§91.7, 91.407(a) · PHAK 2"],
  "ad2-20": ["You’re worried your friends will miss a concert if you cancel. They now have confirmed train tickets. After a long workday you’ve twice lost your place during preflight. Which PAVE risk needs attention next?","Pilot","External pressures","The tickets take pressure off the deadline. Losing your place repeatedly is a reason to stop and assess your fatigue even with nobody waiting for you.","PHAK 2"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "ad2-08": [{"label":"Time left (min)","value":40}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ad2-01": ["A construction notice shortens your departure runway. How would you use the three Ps before starting the engine?","Perceive the reduced length. Process whether takeoff and obstacle clearance still fit with a safe margin. Perform by arranging a suitable alternative if they don’t. Recheck after the change.","PHAK 2, 11 · §91.103"],
  "ad2-02": ["A pilot records a worn tire and rising outside air temperature under separate PAVE headings. Which part of 3P is underway, and what comes next?","That’s Perceive. PAVE helps spot an aircraft hazard and a change in the environment. Next, process the risks by assessing the tire’s condition and the effect of heat on takeoff performance.","PHAK 2, 11"],
  "ad2-03": ["The rest of your flying group is ready to leave together as winds pick up. What question would put CARE’s E to work?","“Would I go in this wind if I were flying alone?” External factors include the urge to keep up with a group. Their departure doesn’t change your limits."],
  "ad2-04": ["A crosswind has you considering another runway or putting a more experienced pilot in command. How do those options fit among TEAM’s four choices?","A suitable runway with less crosswind mitigates risk. Putting another qualified pilot in command transfers responsibility. You can also eliminate exposure by canceling or accept a small risk after checking your margins."],
  "ad2-06": ["A stronger headwind puts your arrival after your personal daylight cutoff. In DECIDE, what comes before comparing nearby airports?","Choose a safe outcome, such as landing at a suitable field before your cutoff with reserve fuel intact. That gives you a way to rule out airports that take too long to reach."],
  "ad2-07": ["At constant fuel burn you have 70 minutes left and need 22 to reach your backup and land. How does DECIDE’s first E use a 45-minute arrival reserve?","Estimate how urgently you need to act. Subtract 22 and 45 from 70. Just three minutes remain for any delay, so make the diversion decision now."],
  "ad2-08": ["You switch departure runways for less crosswind and get a new report of 11 knots across. With a 9-knot limit, what does DECIDE’s last E reveal?","Evaluate the result. The switch still leaves you two knots over your limit. Stay on the ground and reconsider the options while you wait for suitable conditions."],
  "ad2-09": ["On a solo trip, a lake you expect on the left appears well to your right. What would the first P in 3P sound like?","“The view outside doesn’t match my chart.” Perceive the discrepancy. You might be off course or looking at another lake. Verify your position before choosing a correction.","PHAK 2, 16"],
  "ad2-10": ["The game ends at sunset and you limit yourself to day flying. Which TEAM action would remove the risk of a night flight home?","Eliminate it by canceling tonight’s flight and staying overnight. Packing another flashlight still leaves you flying in the dark. Reassess the trip tomorrow."],
  "ad2-11": ["During run-up each magneto drop passes, but the difference is 60 RPM where the handbook allows 50. How would you respond to a passenger urging departure?","Stay on the ground and arrange maintenance. The difference exceeds the limit by 10 RPM even though each drop passes. Help your passenger find another ride.","C172S POH 4 · PHAK 2 · §91.7"],
  "ad2-12": ["Even with full tanks, a detour leaves 35 minutes of fuel at landing against your 55-minute personal goal. How could you still make this trip by air?","Plan an earlier fuel stop and confirm fuel service. The detour leaves you 20 minutes short of your goal. Recalculate both legs with current winds and verify each meets your target."],
  "ad2-13": ["An hour before takeoff a pilot predicts the usual lunchtime lull in the gusts. How would you test that prediction with CARE?","Use Reality. Compare recent wind reports and gusts with the forecast. Recheck the actual crosswind against your limit before committing. A familiar pattern can fail on the day you count on it."],
  "ad2-14": ["Waiting for fog to clear puts your arrival at a fuel stop after its pumps close. What does 3P call for next?","Run the loop again. Perceive the lost fuel service, work out how far you can fly with reserve and find a suitable earlier stop with confirmed fuel. Waiting solved only the weather problem."],
  "ad2-15": ["You’re rusty at night, so a qualified pilot offers to handle the radio. What arrangement would actually transfer command under TEAM?","Agree before departure that the other pilot, qualified and proficient for this night flight, will act as pilot in command. Sharing radio work alone leaves you responsible as PIC.","PHAK 2 Fig 2-13 · §91.3"],
  "ad2-16": ["At the loading ramp, two extra bags put you over maximum takeoff weight. What would the C in DECIDE sound like?","“We’ll depart only with weight and balance within limits and enough fuel for the trip and reserves.” Choose the outcome first. That helps you judge which loading changes would work.","PHAK 2, 10"],
  "ad2-17": ["Smoke drifts across your planned route and your goal is to steer clear. What two options could you develop at DECIDE’s Identify step?","Compare a clear route around the smoke with delaying until visibility improves. Identify gives you practical ways to meet your goal. Check weather, terrain and fuel before choosing one."],
  "ad2-18": ["A pilot searching through menus for the traffic display misses a developing bank. What attention trap is at work, and how do you break it?","That’s fixation. A single task has pushed aircraft control and the outside scan aside. Restore the flight path, look for traffic and leave the menu search for later."],
  "ad2-20": ["Three hours into a flight home, diverting feels like wasting the whole trip. Which part of PAVE could make continuing look better than it is?","External pressures include the urge to finish what you started. Those three hours are already behind you. Compare your options using the weather, daylight and fuel you have left."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ad2/p3","mnemo","Try all three steps",["ad2-01"],{"draft":{"key":"p3","bySet":{"p3":{"open":[true,true,true]}}}}],
  ["ad2/p3","mnemo","Spot a hazard and assess it",["ad2-02"],{"draft":{"key":"p3","bySet":{"p3":{"open":[true,true]}}}}],
  ["gl16/three","mnemo","Who is influencing the decision?",["ad2-03"],{"draft":{"key":"care","bySet":{"care":{"open":[false,false,false,true]}}}}],
  ["gl16/three","mnemo","Four ways to manage risk",["ad2-04"],{"draft":{"key":"team","bySet":{"team":{"open":[true,true,true,true]}}}}],
  ["ad2/dec","mnemo","Separate the goal from the options",["ad2-06"],{"draft":{"key":"decide","bySet":{"decide":{"open":[false,false,true,true]}}}}],
  ["ad2/dec","mnemo","How urgent is it?",["ad2-07"],{"draft":{"key":"decide","bySet":{"decide":{"open":[false,true]}}}}],
  ["ad2/dec","mnemo","Did the change work?",["ad2-08"],{"draft":{"key":"decide","bySet":{"decide":{"open":[false,false,false,false,false,true]}}}}],
  ["ad2/p3","mnemo","Notice a change",["ad2-09"],{"draft":{"key":"p3","bySet":{"p3":{"open":[true]}}}}],
  ["gl16/three","mnemo","Remove the exposure",["ad2-10"],{"draft":{"key":"team","bySet":{"team":{"open":[false,true]}}}}],
  ["fl1/run","runup-limits","Magneto drops",["ad2-11"]],
  ["gl16/three","mnemo","An earlier fuel stop",["ad2-12"],{"draft":{"key":"team","bySet":{"team":{"open":[false,false,false,true]}}}}],
  ["gl16/three","mnemo","Test a prediction",["ad2-13"],{"draft":{"key":"care","bySet":{"care":{"open":[false,false,true]}}}}],
  ["ad2/p3","mnemo","Run the three Ps again",["ad2-14"],{"draft":{"key":"p3","bySet":{"p3":{"open":[true,true,true]}}}}],
  ["gl16/three","mnemo","Who takes command?",["ad2-15"],{"draft":{"key":"team","bySet":{"team":{"open":[true]}}}}],
  ["ad2/dec","mnemo","Choose the outcome",["ad2-16"],{"draft":{"key":"decide","bySet":{"decide":{"open":[false,false,true]}}}}],
  ["ad2/dec","mnemo","Find ways to reach the goal",["ad2-17"],{"draft":{"key":"decide","bySet":{"decide":{"open":[false,false,false,true]}}}}],
  ["gl17/stress","stresscurve","When one task takes over",["ad2-18"],{"initial":{"phase":"busy"}}],
  ["ad2/sbt","diversion","Fuel margin at Mill",["ad2-19"]],
  ["ad1/pave","mnemo","The urge to get home",["ad2-20"],{"draft":{"key":"pave","bySet":{"pave":{"open":[false,false,false,true]}}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
