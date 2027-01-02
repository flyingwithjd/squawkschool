import rev from "../lessons/rev/fl4.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl4-01": {
    "Configuration, power, attitude": "Reaching for the flaps first risks losing lift while you’re still sinking. Apply takeoff power promptly, control pitch and direction as it comes in, then change configuration per the handbook.",
    "Attitude, configuration, power": "Pitching up for a climb before you have the power can cost precious airspeed. Lead with power, manage attitude at the same time and follow the airplane’s configuration procedure.",
    "Radio, power, flaps": "A radio call can wait while you arrest the descent. Apply power, control attitude and configure for the climb. Tell the tower or other traffic as workload permits."
  },
  "fl4-02": {
    "External pressure and fatigue": "Friends watching can add pressure, but there’s no clue about fatigue. “It’ll work out” signals landing expectancy. Worry about looking bad on a second try points to pride.",
    "Impulsivity and resignation": "Resignation would sound more like “There’s nothing I can do.” Here the pilot expects a successful landing and wants friends to see it happen on the first try. That’s landing expectancy and pride.",
    "Distraction and task saturation": "Even with time to spare and few tasks competing for attention, these two thoughts can delay a go-around. Landing expectancy makes the approach seem safer than it is. Pride makes a second try feel like failure."
  },
  "fl4-03": {
    "2,600 ft MSL": "At 2,600 ft you’d be 1,000 ft above this airport, the usual check in instrument conditions. In visual conditions add 500 ft to the field’s 1,600 ft elevation. That gives 2,100 ft MSL.",
    "1,900 ft MSL": "That leaves just 300 ft above the field. Make the usual visual check at 2,100 ft MSL, 500 ft above this airport. Go around earlier if a safe landing is doubtful.",
    "500 ft MSL": "Picture the altimeter on the runway with the local setting. It should read near 1,600 ft. Another 500 ft above that puts your visual check at 2,100 ft MSL."
  },
  "fl4-04": {
    "Pitch down and yaw right": "Forward pressure and right rudder are the corrections you may need. With approach trim, adding power can raise the nose while propeller effects swing it left. Adjust both pressures as needed.",
    "Pitch down and yaw left": "The left yaw fits. Watch the cowling against the horizon, too. With trim set for a slow approach, adding power can lift the nose too far. Check that rise with forward pressure as needed.",
    "Pitch up and yaw right": "As the nose rises, picture the swirling slipstream hitting the left side of the fin. It pushes the tail right, swinging the nose left. Use enough right rudder to stay straight."
  },
  "fl4-05": {
    "The rudder loses its travel with the flaps up": "You can have full rudder travel and still sink as the wing loses lift. Raising flaps in the prescribed stages gives you time to accelerate and helps prevent settling back onto the runway.",
    "Flap retraction can make the stall speed fall": "Retracting landing flaps generally raises stall speed. A sudden retraction can also cost lift right when you need it. Follow the published stages so airspeed can build between changes.",
    "Flap airspeed limits decrease at lower settings": "A flap speed limit tells you how fast you can fly with that setting. The immediate concern here is losing lift at low speed. Raising flaps in stages helps limit the sink."
  },
  "fl4-06": {
    "74 KIAS": "The 74 KIAS figure is for best rate of climb at sea level with flaps up at maximum weight. With 20° still out, the balked landing checklist calls for 60 KIAS.",
    "55 KIAS": "At 55 KIAS you’d be five knots below the initial climb target. In this 172S, pair the first flap change to 20° with a full-power climb at 60 KIAS.",
    "68 KIAS": "At 68 KIAS you’d be within the normal full-flap approach range. Once you apply full power and reduce flaps to 20°, use the balked landing target of 60 KIAS."
  },
  "fl4-07": {
    "Throttle full": "The airplane is still descending with landing flaps out. Bring in full power smoothly and promptly to arrest that descent. Control the nose in pitch and yaw as power increases.",
    "Wing flaps retract to 20°": "Immediately after full power, reduce landing flaps to 20° in this 172S. That cuts drag while retaining lift you could lose by raising all the flaps at once.",
    "Climb at 60 KIAS": "With full power and 20° of flap, establish the initial climb at 60 KIAS. Check the airspeed as you set pitch. Raising the nose too far can slow you down.",
    "Flaps 10° until obstacles are cleared": "For obstacles ahead, the next setting is 10°. Maintain safe airspeed until clear. Even then, wait for both a safe altitude and 65 KIAS before retracting the last 10°."
  },
  "fl4-08": {
    "Induced drag decreases as you leave ground effect": "You get the drag reduction close to the runway. Climbing away brings induced drag back up, so a speed that let you accelerate down low may leave too little power for climb.",
    "Engine power increases as you near the pavement": "The engine can be at full power throughout. Near the pavement, lower induced drag leaves more power for acceleration. As you climb away, the wing needs more of that power to overcome drag.",
    "The wing needs less power as downwash increases": "More downwash means more induced drag for the same lift. As you leave ground effect, overcoming that drag takes more power, leaving less for the climb."
  },
  "fl4-09": {
    "Maintain centerline and pitch up": "A rising nose can hide the departing airplane while both of you climb along the same path. Keep it in sight, check for traffic and obstacles, and offset as needed to stay clear.",
    "Turn immediately onto downwind": "An immediate turn toward downwind could cross another airplane’s path. Keep the departing traffic in sight, move to the side as needed to stay clear and coordinate with the tower where applicable."
  },
  "fl4-10": {
    "64–79 kt": "That puts the larger allowance on the slow side. The ACS allows 5 kt below and 10 kt above VY. From 74 kt, that gives 69 to 84 kt.",
    "69–79 kt": "Every speed from 69 to 79 kt fits, but the range extends farther on the fast side. Adding 10 kt to 74 gives 84 kt. Keep aiming for 74.",
    "64–84 kt": "The upper limit of 84 kt fits. On the slow side you have only 5 kt of tolerance. Subtract 5 from 74 to get 69 kt as the lower limit."
  },
  "fl4-11": {
    "A slight drift is corrected early on final": "A small, early correction can leave you on a stable approach. A vehicle entering the touchdown zone takes away the clear landing area. Go around immediately and keep clear of it.",
    "A vehicle stops well short of the runway": "Keep watching the vehicle that stopped short. If it enters the touchdown zone, your landing path is occupied. Go around immediately, or sooner if you doubt it’s safe to continue."
  },
  "fl4-12": {
    "Use a steep pitch to stop the descent": "A steep pull at low speed can take the wing past its critical angle of attack. Control the nose as power comes in. Lower it briefly if needed to gain speed, then establish the published climb.",
    "Hold the landing attitude to pattern altitude": "The landing attitude suited the approach. As power comes in, the nose may rise quickly. Adjust pitch to protect airspeed, then fly the climb speed and flap sequence in your airplane’s handbook."
  },
  "fl4m-01": {
    "Continue and land past the animal": "By the time you reach the animal it may be farther down the runway. Trying to fly past it also costs stopping distance. Go around now and report the hazard when able.",
    "Slow down and land short of it": "Slowing on short final cuts into your stall margin and still leaves an animal in your rollout path. Begin the go-around immediately and advise other traffic or the tower when able.",
    "Slip to touch down before it": "A slip can get you down sooner, but you still need clear runway to stop. The animal can move into that space. Go around now and pass along the warning when able."
  },
  "fl4-13": {
    "Extend more flap to slow down": "More flap can add drag and change pitch. This close to the ground, a large speed and glidepath correction leaves too little room to stabilize. Start the go-around now and follow the airplane’s procedure.",
    "Wait for a tower instruction": "You can discontinue an unsafe approach even with a landing clearance. High and fast below 300 ft AGL, start the go-around immediately. Fly the airplane, advise the tower promptly and follow applicable instructions.",
    "Correct the speed in the flare": "Carrying extra speed into the flare can make you float past the touchdown area, leaving less runway to stop. The approach is already unstable below 300 ft AGL. Go around now."
  },
  "fl4-14": {
    "“We’d better check how much fuel we have left.”": "Checking fuel helps you judge your options. Landing expectancy shows up when you assume this approach will work because previous ones did, even as warning signs appear.",
    "“The wind shifted again. I’ll reassess the approach.”": "Reassessing after a wind shift leaves the decision open. Landing expectancy can make you dismiss the same shift because you’ve already decided the landing will work out.",
    "“A second try will make me look bad.”": "Worrying how a second try looks is pride. Landing expectancy is the confidence that this landing will work out, even when the approach is going wrong."
  },
  "fl4-15": {
    "Retract the remaining flap on reaching 65 KIAS": "Reaching 65 KIAS checks only the speed. Keep 10° and maintain safe airspeed until clear of the obstacles. Check for both a safe altitude and 65 KIAS before raising the flaps.",
    "Select full flap to climb more steeply": "Full landing flaps add drag that can hurt the climb. For obstacle clearance this 172S uses 10° and a safe airspeed. Leave that setting in until you’re clear.",
    "Return to 20° when the climb is established": "The 20° setting belongs to the initial climb at 60 KIAS. You’re already at the next stage. Maintain 10° and safe airspeed until you clear the obstacles ahead."
  },
  "fl4-16": {
    "Positive climb and 60 KIAS": "You could be climbing at 60 KIAS with 20° of flap just above the runway. For the last 10°, the 172S checklist calls for a safe altitude and 65 KIAS once clear of obstacles.",
    "Positive climb and 65 KIAS": "Positive climb tells you which way the altitude is changing. You could still be just above the surface. Along with 65 KIAS, this checklist requires a safe altitude before the final retraction.",
    "Safe altitude and 60 KIAS": "A safe altitude covers one condition. The 60 KIAS speed belongs with 20° of flap earlier in the go-around. Let speed build to 65 KIAS before raising the last 10°."
  },
  "fl4-17": {
    "Land and roll through the intersection if it appears clear": "A clear-looking intersection can still be assigned to crossing traffic. The hold-short clearance gives you no authority to roll through it. Go around now, stay clear of traffic and promptly advise ATC.",
    "Continue until the tower approves a go-around": "Even after accepting, the pilot can reject the landing without waiting for a reply. Go around, keep clear and tell the tower promptly. Student pilots should decline hold-short landings in the first place.",
    "Land first and request more pavement during the rollout": "The tower may need that intersection for another aircraft. Once on the ground you might run out of stopping distance before getting a reply. Go around, stay clear and notify ATC promptly."
  },
  "fl4-18": {
    "Match the runway heading despite the wind": "Pointing parallel to the runway can still let a crosswind carry you sideways. Watch your path over the ground, correct for drift and move to the side as needed to avoid traffic.",
    "Stay over the centerline until reaching VY": "A departing airplane can rise into your path before you reach VY. Keep it in sight, correct for drift throughout the climb and offset as needed to stay clear."
  },
  "fl4-19": {
    "Close the throttle and brake while the wheels are down": "The wheels can touch again while power is overcoming the sink. After a severe bounce, continue the go-around through that contact. Keep straight and hold a safe pitch attitude.",
    "Pull up sharply to keep the wheels off the runway": "A sharp pull can stall the wing just above the runway. Another touch is possible while the descent slows. Maintain a safe climb attitude, keep straight and continue the go-around.",
    "Retract the flaps immediately to get rid of drag": "Taking all the flaps up at once can cost enough lift to put you back down harder. Maintain pitch and directional control as you continue the go-around, retracting flaps per the handbook."
  },
  "fl4-20": {
    "The angle of attack decreased, adding lift": "Watch the tail in relation to the main wheels. As the tail drops, the nose rises and the wing meets the airflow at a larger angle. That can add enough lift for another liftoff.",
    "The pitch change accelerated the airplane": "The airplane already has enough airspeed for the wing to lift it again. The sudden nose-up rotation increases angle of attack, so lift can jump without any gain in speed.",
    "The wing lost lift as the struts compressed": "The gear can spring back a little. The bigger change is what the dropping tail does to the wing. It pitches the nose up, increasing angle of attack and lift."
  },
  "fl4-21": {
    "Each contact increases the airplane’s airspeed": "The pitch swings can grow even as speed falls. A push that arrives as the nose is already dropping can worsen the next impact. Go around immediately for severe or worsening porpoising.",
    "The nose strut locks after the first compression": "The strut can work normally and the swings still grow. A late correction can push the nosewheel into the runway harder each time. Start a go-around immediately if the porpoising is severe or getting worse."
  }
};

export default applyFeedback(notes, rev);
