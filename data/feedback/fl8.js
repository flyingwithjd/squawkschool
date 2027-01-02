import rev from "../lessons/rev/fl8.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl8-01": {
    "Right aileron": "Ailerons control roll. Here the nose is swinging left with power, so use right rudder to stop the yaw. Look well down the centerline and adjust pedal pressure to track straight.",
    "Left rudder": "Left rudder would turn the nose farther left. At high power and low airspeed a trainer can swing left even in calm air. Use enough right rudder to keep the nose tracking the centerline."
  },
  "fl8-02": {
    "1 knot above the lower limit": "Five knots below 78 puts the lower edge at 73 KIAS. One knot above that would be 74. Your 72 is one knot below the limit. Aim for 78.",
    "4 knots above the lower limit": "A lower edge of 68 would put you 4 kt above it. The 10 kt allowance goes on the fast side. On the slow side, subtract 5 from 78. You’re 1 kt below 73.",
    "4 knots below the lower limit": "Count down from the target. At 72 KIAS you’re 6 kt slow. The test allows 5 kt below 78, so only the last knot takes you outside the band."
  },
  "fl8-03": {
    "Start neutral and add left as speed builds": "The ailerons have the least effect at the start of the roll. Begin with full left input into the wind. As airflow builds, ease it while keeping the left wing down.",
    "Start full right and ease it as speed builds": "Right input lowers the left aileron and can help the wind lift the left wing. Begin with full left input to raise that aileron. Ease the correction as speed builds, keeping the wing down."
  },
  "fl8-04": {
    "Left wing low, right rudder": "Lowering the left wing would take you farther left. Bank right into the wind to stop the drift and use left rudder as needed to keep the nose aligned. Go around if you can’t do both.",
    "Right wing low, right rudder": "The right bank counters drift, yet right rudder would swing the nose farther right. Use left rudder to align the wheels with the runway. Go around if you can’t hold alignment and stop the drift."
  },
  "fl8-05": {
    "Continue since you’re below the demonstrated value": "The 15 kt figure tells you what a test pilot demonstrated. Compare today’s 13 kt with your own 10 kt limit. You’re 3 kt over it, so choose another option.",
    "Continue if the headwind exceeds the crosswind": "The headwind slows your progress along the runway, but you still have 13 kt blowing across it. That’s over your 10 kt limit. Look for a runway more closely aligned with the wind or wait."
  },
  "fl8-06": {
    "Recheck at 2,500 MSL": "At 2,500 ft MSL you’d be only 200 ft above the airport. Add your planned 500 ft to the 2,300 ft field elevation. You’re at the check now, fast and still configuring. Go around.",
    "Wait for the threshold": "Waiting for the threshold leaves little room to fix excess speed or a late configuration change. Subtract 2,300 from 2,800. You’re already at the planned 500 ft check with an unstable approach. Go around now."
  },
  "fl8-07": {
    "The spot where the main wheels will touch down": "Imagine continuing straight down the glidepath. It meets the runway at that steady mark. As you round out, the path curves and the airplane normally touches down farther along the runway.",
    "The point where the pilot should begin the flare": "The fixed mark shows where your current path meets the runway. It gives no direct cue for flare height. Judge the roundout using your height and how quickly the runway appears to approach."
  },
  "fl8-08": {
    "50 feet before the point": "Picture a 400 ft touchdown zone that starts at the specified point. Touching down just 50 ft short puts you outside the zone. Touching down 350 ft beyond the point puts you inside it.",
    "450 feet beyond the point": "Measure from the specified point to where the wheels touch. At 450 ft you’ve gone 50 ft past the normal landing limit. At 350 ft you have 50 ft to spare."
  },
  "fl8-09": {
    "62 KIAS": "The 62 KIAS best-angle speed assumes flaps up. With 10° of flap at 2,550 lb, look up the short-field obstacle speed for that configuration. This 172S procedure uses 56 KIAS until clear.",
    "74 KIAS": "74 KIAS is the flaps-up best rate in this example. For the short-field climb with 10° flaps, the handbook specifies 56 KIAS until clear of obstacles. Then transition toward best rate and follow the flap retraction procedure."
  },
  "fl8-10": {
    "40 feet inside the window": "The short-field window ends 200 ft past the point. Forty feet inside would put the wheels down at 160 ft. At 240 ft you’ve gone 40 ft too far.",
    "160 feet inside the window": "The 160 ft margin comes from subtracting 240 from the normal landing allowance of 400 ft. A short-field landing gets 200 ft beyond the point, so this touchdown is 40 ft long.",
    "160 feet beyond the window": "A touchdown 160 ft beyond the short-field limit would be 360 ft past the specified point. Your wheels touched at 240 ft. Subtract the 200 ft allowance to get 40 ft beyond."
  },
  "fl8-11": {
    "The wing needs less lift to climb out of ground effect": "The airplane still has to support its weight. Near the surface, making lift costs less induced drag. Build speed there before climbing into greater drag, or the airplane may settle back onto the runway.",
    "The engine produces less power just above the surface": "The advantage comes from airflow around the wing. Near the ground, weaker wingtip vortices reduce induced drag. That leaves more thrust for acceleration until you have enough airspeed to climb away."
  },
  "fl8-12": {
    "Lower it quickly for better steering": "A nosewheel pressed into soft ground can dig in. Use rudder to keep straight and hold the nosewheel off while the elevator is effective. Let it settle gently as you slow.",
    "Apply firm braking to settle the nose immediately": "Braking shifts weight onto the nosewheel just when the soft surface is already slowing you. Maintain direction and use the recommended elevator pressure to hold the nosewheel off as long as the elevator remains effective."
  },
  "fl8-13": {
    "Confirm the handle is down and rely on the warning horn": "The handle can be down while the gear is still moving. A quiet horn can simply mean its warning conditions haven’t been met. Check the down-and-locked indications specified for this airplane.",
    "Wait until the flare to check whether the gear is locked": "If a gear light looks wrong in the flare, you’re almost out of time to respond. Verify the gear is down and locked on downwind so you can recheck it before touchdown."
  },
  "fl8-14": {
    "During the turn to final": "In the turn to final you need to judge how fast you’re closing on the centerline and watch for traffic. Complete the airplane’s before-landing checks on downwind while you have room.",
    "Just before the roundout": "Just before roundout you’re judging height, sink and alignment. Finish the usual landing checks on downwind before turning base so the checklist stays out of your hands during the flare."
  },
  "fl8-15": {
    "The setting used for cruise power": "A cruise setting may suit economy at reduced power. A go-around could demand full power within seconds. Check the handbook’s mixture guidance for both landing and a possible go-around at this field.",
    "The setting used at sea level": "At high density altitude each cylinder can take in less oxygen. GUMPS reminds you to check mixture. Look up the landing and go-around settings for this airplane and field, even if you usually select full rich."
  },
  "fl8t-01": {
    "Increase right aileron input as speed decays": "Right input lowers the aileron on the rising left wing and can lift it farther. Increase left input into the wind as you slow, using rudder as needed to keep straight.",
    "Return ailerons to neutral as soon as the mains touch": "The crosswind can still raise the upwind wing after touchdown. Slower airflow makes the ailerons less effective, so increase left input during rollout. Recheck the wind as you turn off to taxi."
  },
  "fl8t-02": {
    "Float to the first comfortable touchdown and reassess then": "While the airplane floats, the far end keeps getting closer and the brakes can’t help yet. You already know the touchdown area is out of reach. Use the clear go-around path now.",
    "Dive for the aiming point and brake harder on touchdown": "Diving trades height for even more speed. That can lengthen the float and leave too little pavement for braking. Start the briefed go-around now and fly the airplane’s procedure."
  },
  "fl8t-03": {
    "Hold obstacle clearance speed to cruise altitude and delay all configuration changes": "Obstacle speed helps clear a hazard in limited distance. At 50 ft AGL in this simulated exercise, start accelerating toward VY for the most height per minute. Make configuration changes per the handbook.",
    "Retract all flaps at once before allowing airspeed to increase": "Retracting flaps too quickly can cost lift and make the airplane settle. Confirm a positive climb and accelerate toward VY, observing the handbook’s speed and timing requirements for flap retraction."
  },
  "fl8t-04": {
    "Use paved numbers with a soft-field technique": "A soft-field technique helps unload the wheels, but deep ruts can slow the airplane long before liftoff. Paved numbers leave that resistance out. Delay or choose a strip where you can confirm adequate takeoff distance.",
    "Double the dry grass allowance for wet conditions": "Doubling a dry grass correction assumes you know how much resistance those wet ruts add. The chart gives you no basis for that estimate. Wait for suitable conditions or use another airport."
  },
  "fl8t-05": {
    "Keep all the weight on the mains until obstacle clearance speed": "The mains can sink into soft ground too. As the wings make more lift, the wheels carry less weight and roll more easily. That helps you accelerate well before you reach obstacle clearance speed.",
    "Lower the nose to build speed before unloading the wheels": "Lowering the nose to accelerate comes after liftoff in this exercise. During the roll, keep the nose light so the wings can start taking weight off the wheels as speed builds."
  }
};

export default applyFeedback(notes, rev);
