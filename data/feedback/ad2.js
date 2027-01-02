import rev from "../lessons/rev/ad2.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ad2-01": {
    "Predict, Prepare, Perform": "Imagine the ridge ahead starting to disappear. Perceive the lower clouds, process what they mean for terrain clearance, then perform by taking a safe way out while you have room. Check the result.",
    "Perceive, Plan, Postpone": "Once you perceive a hazard, process the consequences and alternatives. Postponing might be one good choice before takeoff. Perform means carrying out the choice that fits and checking how it works.",
    "Plan, Process, Proceed": "Proceed assumes the flight will go ahead. First perceive the hazard and process what it means for safety. The final step is Perform, and sometimes the best action is canceling the flight."
  },
  "ad2-02": {
    "Process with CARE": "PAVE helped you spot the fatigue, fuel, fog and deadline. That’s Perceive. You move into Process with CARE when you ask how long the fuel will last if the fog delays you.",
    "Perform with TEAM": "Calling for fuel or canceling because of fog would be action under TEAM. So far you’ve named one hazard in each PAVE category. That’s the first P, Perceive.",
    "Evaluate a mitigation": "You could evaluate a change by checking the tanks after refueling. Right now you’ve only spotted low fuel along with three other hazards. That inventory is Perceive with PAVE."
  },
  "ad2-03": {
    "Equipment checks, such as fuel quantity": "Low fuel belongs under Aircraft when you spot hazards with PAVE. The E in CARE asks what outside factor might sway your judgment. Would a deadline tempt you to skip a fuel stop?",
    "Execution of the selected solution": "Carrying out a decision comes with Perform. Before that, finish processing the risk by naming any external influence. Would you still feel the same urgency if nobody were waiting?"
  },
  "ad2-04": {
    "Transfer, Evaluate, Adjust, Mitigate": "Transfer and Mitigate are two options. The middle letters ask two other questions. Can you eliminate the exposure by canceling? If a risk is small and well understood, can you accept it?",
    "Test, Eliminate, Act, Monitor": "Testing and monitoring help check a decision. TEAM offers four ways to handle the risk. Transfer a decision to someone qualified, eliminate the exposure, accept a manageable risk or mitigate it by changing the plan.",
    "Transfer, Execute, Accept, Manage": "Managing risk is the purpose of the whole list. Alongside Transfer and Accept, think of two runway examples. Canceling can eliminate exposure to a short runway. More stopping room can mitigate overrun risk."
  },
  "ad2-06": {
    "Identify the shortest diversion": "The shortest diversion could lead to another closed runway. First choose an outcome, such as landing at a suitable open field with fuel to spare. Then compare routes against that goal.",
    "Do the first available maneuver": "A quick turn toward the first airport you see may commit you to an unsuitable field. Use your fuel estimate to choose a safe landing goal, then identify airports that fit before you act.",
    "Evaluate how the diversion worked": "You’ll need a target before you can tell whether the diversion worked. Choose that target now, such as landing at an open field with your planned fuel margin. Evaluate progress after you change course."
  },
  "ad2-07": {
    "How well did the diversion work?": "The two E’s sit on either side of the action. Estimate now by asking how quickly the ceiling is closing off your options. Evaluate later by checking whether the diversion improved your margin.",
    "Which alternate airport should I pick?": "An alternate is one possible solution. First estimate how much time and room you have before the lowering ceiling cuts off a safe exit. That tells you how urgently you need to act."
  },
  "ad2-08": {
    "Accept the new route as the final decision": "Turning toward the alternate completes the Do step. The last E asks whether it worked. Check cloud clearance, visibility and terrain along the new route. Reconsider promptly if the margin keeps shrinking.",
    "Wait until the debrief to assess the change": "A postflight review can’t help you avoid the next ridge today. Evaluate the diversion now. Are visibility and terrain clearance improving? If the new route is closing in too, act while other safe options remain."
  },
  "ad2-09": {
    "I can turn back or use the valley route": "A turn back and a valley route are possible alternatives to assess during Process. Start with the observation that prompted them. The clouds leave less room above the ridge than you expected.",
    "I’m starting the diversion now": "Starting a diversion is Perform, the third P. Rewind to what you saw that made a diversion worth considering. The shrinking gap between the ridge and the clouds is the hazard you perceive."
  },
  "ad2-10": {
    "Add fuel and keep the proposed departure time": "Extra fuel may buy time later in the trip. You’d still have to take off in weather below your limits. Cancel the flight to remove that exposure and help the passenger arrange a ride.",
    "Brief a possible diversion after takeoff": "Even an excellent diversion plan starts too late to avoid the weather at takeoff. Eliminate that exposure by keeping the airplane on the ground and helping the passenger travel another way.",
    "Ask the passenger how much risk they accept": "A passenger can explain what a delay would cost them. Their willingness to take a risk leaves the departure weather unchanged. Keep your limits and cancel the flight to remove the exposure."
  },
  "ad2-11": {
    "Depart while the engine is smooth on BOTH": "On BOTH, one ignition system can mask trouble in the other. The separate magneto check still fails. Postpone, have maintenance investigate the excessive drop and help your passenger make another plan.",
    "Shorten the route and depart now": "A shorter route still starts with a takeoff on an engine that failed its ignition check. Keep the airplane on the ground, arrange maintenance and take the weather deadline out of the decision."
  },
  "ad2-12": {
    "Replace the flight with a drive to the destination": "Driving would eliminate the airplane’s fuel risk for this trip. To make the trip by air, look for a suitable earlier stop with fuel available and verify the margin on each leg.",
    "Accept the original plan without changing its margin": "At the same airspeed, more headwind means less ground covered each minute. Keeping the original route uses more fuel before landing. Plan a shorter first leg, verify refueling and recompute both legs.",
    "Ask the passenger to track the published arrival time": "Watching the clock can reveal a delay, but it can’t replace the fuel spent fighting the headwind. Plan a stop while you’ll still have a cushion. Check fuel availability, weather and performance for both legs."
  },
  "ad2-13": {
    "Who is expecting me to arrive before the fog lifts?": "Someone waiting at the airport is an external factor. They may explain why you want the fog to lift. For a reality check, compare recent visibility reports with what you expect to happen.",
    "What other airports could I use if this one stays foggy?": "Other fields give you alternatives if the fog stays. The reality check tests the prediction itself. Is visibility actually improving in the latest observations, or are you counting on a change you haven’t seen?",
    "What would happen if I lost sight of the runway?": "Losing sight of the runway is a possible consequence. Work back to the assumption that the fog is clearing. What do the latest ceiling and visibility reports at that airport show?"
  },
  "ad2-14": {
    "Evaluate the choice during the postflight review": "A debrief can improve the next flight. This one just got longer. Start the 3Ps again now by checking the revised distance and wind, then work out what they mean for fuel at landing.",
    "Recheck the storm at the original destination": "Keep tracking the storm, and widen the scan to the new route. The next step is Perceive. Look for developing cells along the diversion and check how much farther you’ll have to fly."
  },
  "ad2-15": {
    "Wait for the surface wind to drop before leaving the airport": "Waiting may reduce the wind risk. It can’t settle whether you qualify for a new endorsement. Take that question to the authorized instructor. If endorsed, you still decide whether to fly within those limits.",
    "Choose a less demanding route that avoids rising terrain": "A different route can mitigate terrain risk. The endorsement decision belongs with the instructor qualified to make it. Refer that question to them and check that any flight you plan fits your authorization.",
    "Cancel the proposed solo flight and take the train": "Taking the train eliminates this flight’s exposure. Transfer means bringing the endorsement decision to the authorized instructor. Even with an endorsement, you can still decide conditions call for staying on the ground."
  },
  "ad2-16": {
    "Carry out the selected solution": "Carrying out the solution comes later in the Do step. First choose what success looks like. “Land in clear weather with fuel to spare” gives you a way to judge which airports would work.",
    "Check whether the action worked": "Checking results comes at the last E. First choose the result you need. If your goal is to reach clear weather, you’ll know to check whether visibility is improving after the turn."
  },
  "ad2-17": {
    "Notice the cloud base has become lower": "Spotting the lower cloud base was Detect. Now that you want to land ahead of the weather, identify practical ways to do it. Which suitable airports can you reach while the route is clear?",
    "Confirm the diversion kept you in clear air": "Once you’ve started the diversion, checking that it keeps you clear of weather is Evaluate. At Identify, you’re still comparing ways to land in time. Check the weather and flight time to each suitable field."
  },
  "ad2-18": {
    "Overreliance on cockpit automation": "Repeated calls about reopening can absorb all your attention even in an airplane with no automation. Break the fixation by checking fuel now. Which suitable fields can you still reach with your margin intact?",
    "Reluctance to ask ATC for help": "You’re already asking for information. The problem is asking the same question until fuel monitoring drops out of your scan. Check fuel and diversion time now, before waiting for another estimate.",
    "Misreading a fuel quantity gauge": "A misread gauge would give you the wrong quantity. Here the reopening question held your attention so completely that you skipped the check. Verify fuel remaining and reassess your diversion options now."
  },
  "ad2-19": {
    "19 minutes": "A 19-minute delay plus 26 minutes to Mill would use 45 minutes, leaving only 30. To land with 45, keep total flight time within 30 minutes. That leaves four for delay.",
    "30 minutes": "Subtracting your 45-minute cushion from 75 leaves 30 minutes for everything before landing. Mill takes 26 of them, so just four remain for delays. Even a go-around could use up that margin.",
    "49 minutes": "Forty-nine minutes is what you’d have at landing with no delay. Keep 45 of those minutes for the cushion you chose. Just four minutes remain above it, assuming the same fuel burn."
  },
  "ad2-20": {
    "Pilot readiness": "Use Pilot to check your own health, rest and readiness. Here the concern comes from a commitment to someone waiting. That external pressure can make a delay seem harder to accept.",
    "Aircraft equipment": "Aircraft covers questions like whether the equipment works. Even with a perfect airplane, a waiting friend can make you reluctant to divert. That’s external pressure. Agree on a backup ride.",
    "Flight environment": "The worsening weather goes under Environment. Imagine the same forecast with nobody waiting. If turning back suddenly feels easier, you’ve identified the external pressure that the commitment adds."
  }
};

export default applyFeedback(notes, rev);
