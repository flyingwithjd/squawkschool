import rev from "../lessons/rev/fl7.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl7-01": {
    "Depart if RPM returns to normal on BOTH": "Selecting L checks the left ignition system alone. The other system can hide a fault on BOTH. The 250 RPM drop exceeds this handbook’s limit by 100 RPM. Stay on the ground and have it checked.",
    "Try a lower run-up RPM to reduce the drop": "The limit applies at the prescribed run-up setting. A smaller drop at lower RPM would leave the original 250 RPM drop unexplained. It’s 100 RPM over this airplane’s limit, so cancel the takeoff and get it checked."
  },
  "fl7-02": {
    "Retract flaps to descend": "Retracting flaps takes away drag and can cause a sudden loss of lift. You’re already high and fast at the planned check. Go around now, making flap changes as the airplane’s procedure directs.",
    "Push over for the numbers": "Diving for the numbers trades height for still more airspeed. You’ve reached the 500 ft check with too much of both. Go around now and set up for a stable approach.",
    "Plan a longer flare": "Extra speed carries you farther along the runway during the flare, leaving less distance to stop. At the 500 ft check you already know the approach is unstable. Begin the go-around now."
  },
  "fl7-03": {
    "More rudder into the turn": "Extra inside rudder yaws the nose into the turn and can start a skid. Stop the unwanted roll with a little opposite aileron and use rudder to stay coordinated.",
    "More back pressure alone": "Pulling increases the load and can tighten the turn. The faster outside wing tends to roll you farther into the bank. Counter that roll with slight opposite aileron while staying coordinated."
  },
  "fl7-04": {
    "Coordinated roll toward level for a go-around": "A coordinated rollout for a go-around is the way out of this overshoot. The danger comes from forcing the nose around with extra inside rudder and pulling, which can stall the airplane in a skid.",
    "Reducing the angle of attack as you roll out": "Easing the angle of attack gives the wing more margin. Pulling back takes that margin away, and excess inside rudder adds a skid. Go around instead of forcing the turn."
  },
  "fl7-05": {
    "Full left aileron": "Full left input deflects the right aileron down and can deepen the stall on that wing. Reduce angle of attack first, control yaw and roll level with coordinated controls as the wing recovers.",
    "Pull back to raise the nose": "Pulling raises the angle of attack when the wing has already exceeded its critical angle. Reduce angle of attack immediately so airflow can reattach. Control yaw and follow the airplane’s recovery procedure.",
    "Close the throttle and wait": "Closing the throttle alone can leave the wing stalled. Yaw during a stall can lead to a spin. Reduce angle of attack immediately, control yaw and adjust power as the airplane’s recovery procedure directs."
  },
  "fl7-06": {
    "The radio frequency for assistance": "Looking down to tune a frequency can cost precious airspeed if the nose is high when power comes off. Set the glide attitude, check the published speed and look for a reachable landing area.",
    "The fuel selector and pump settings": "The first item on this 172S restart checklist is airspeed. Establish the glide and head toward a suitable landing area before working through selector and pump checks as time permits."
  },
  "fl7-07": {
    "Headed west (upwind)": "Heading west puts the wind on the nose. At 90 kt true airspeed with a 15 kt west wind, groundspeed is 75 kt westbound and 105 kt eastbound. The faster eastbound arc needs more bank.",
    "Headed north": "Facing north, you’d see the airplane drift right across the ground. Facing east, you have the whole wind behind you. That’s where you need the most bank to keep the circle from widening.",
    "Headed south": "A south heading puts the west wind off your right wing. The steepest bank goes with the fastest groundspeed. Picture a wind arrow pointing east and the airplane heading the same way."
  },
  "fl7-08": {
    "Back and left": "Pulling back and turning left raises both the elevator and the left aileron, exposing their undersides to wind from behind. In this 172S, push forward and turn right to lower both surfaces.",
    "Back and right": "Turning right lowers the left aileron as needed. Pulling back raises the elevator where the tailwind can catch it. Push forward to help keep the tail down.",
    "Forward and left": "Forward sets the elevator correctly. Turning left raises the very aileron the wind can get under. For wind from the left rear, turn the yoke right to lower the left aileron."
  },
  "fl7-09": {
    "Increase back pressure and hold power": "At this slow speed, pulling increases angle of attack and induced drag. The airplane can slow even more. Ease the nose down slightly and add enough power to accelerate while holding altitude.",
    "Reduce power and maintain the same pitch": "Reducing power takes energy away when you need to gain speed. Ease pitch down a little and add power, checking both airspeed and the altimeter as the airplane responds.",
    "Retract the flaps and maintain the same pitch": "Raising the flaps suddenly at low speed can cost lift and even trigger a stall. Leave the configuration alone for this correction. Lower the nose slightly and add power to stay level."
  },
  "fl7-10": {
    "Left wing low, right rudder": "Those inputs would put the low wing downwind. Lowering the right wing into this wind makes it easier to stay on track. Use left rudder with it to establish the forward slip.",
    "Right wing low, right rudder": "Right bank and right rudder tend to turn you right. For the slip, bank right into the wind and use opposite rudder, left here, so you can descend more steeply along the same track.",
    "Wings level, nose into the wind": "That’s a crab. It can correct drift while the airplane stays coordinated. To add drag for a steeper descent here, lower the right wing and use left rudder to hold the desired track."
  },
  "fl7-11": {
    "Continue if the flight will stay in the pattern": "Even one circuit asks you to watch traffic, fly the pattern and configure for landing in quick succession. Two checklist lapses on the ground are reason to pause with your instructor and reassess fitness.",
    "Use caffeine and skip the more demanding tasks": "Coffee can leave you feeling more awake while you’re still short on sleep. Tell your instructor about losing your place twice and the stressful morning. Postpone the flight if you’re unfit.",
    "Continue if the instructor handles the radios": "Handing off the radio lightens the workload, but you’re already losing your place during preflight. Talk through the stress and fatigue with your instructor before deciding whether you’re fit to fly."
  },
  "fl7-12": {
    "Wait for the climb to begin before moving the controls": "Adding power with nose-up trim can cause a sudden pitch-up. Respond to the warning immediately. Reduce angle of attack, control yaw and set a safe pitch before trimming off the pressure.",
    "Retract full flaps in one step to improve the climb": "Retracting full flaps all at once can cost lift close to the ground. Reduce angle of attack immediately, control the pitch-up and yaw, then follow the airplane’s go-around procedure for flap retraction."
  }
};

export default applyFeedback(notes, rev);
