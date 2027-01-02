import rev from "../lessons/rev/fl2.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl2-01": {
    "About 50%": "An even split takes your eyes off traffic half the time. With a clear horizon, aim for about 90% outside. Glance in to check a specific result, then resume scanning.",
    "About 10%": "That small share is about what the instruments get. Spend roughly 90% outside, comparing the cowling and wings with the horizon and looking for other aircraft.",
    "All of it": "The nose can look right while you slowly lose altitude. Keep about 90% of your attention outside and use brief instrument checks to catch changes like that."
  },
  "fl2-02": {
    "Throttle, mixture, flaps and trim": "You’ve named four cockpit controls. The FAA groups the work by purpose. Set pitch and bank against the horizon, manage power for the maneuver and trim away steady pressure.",
    "Lift, weight, thrust and drag": "Those four forces act on the airplane. Picture what you do to hold a turn. Set pitch and bank, adjust power to hold speed and use trim to relieve steady pressure.",
    "Heading, altitude, airspeed and time": "These readings help you judge the result. To change it, control pitch and bank, set the power you need and trim once you’re holding the desired attitude."
  },
  "fl2-03": {
    "Prevent yaw during the next turn": "Use rudder as needed to control yaw when you roll into the turn. For the climb you’ve already established, let the speed settle and use elevator trim to relieve the steady pressure on the yoke.",
    "Set the desired climb rate without pitch input": "Trying to set a climb rate with trim can leave you chasing airspeed. Use pitch and power to establish the climb. Once the speed settles, trim away the steady push or pull."
  },
  "fl2-04": {
    "Runway length and the position of the sun": "The runway can help you judge direction, yet its length tells you little about pitch or bank. Set the nose against the natural horizon and check that both wingtips sit equally above or below it.",
    "Engine cowling position against the windshield": "From a steady eye position, the cowling and windshield move together as you pitch. Compare the cowling with the horizon for pitch and the wingtips with the horizon for bank. Cross-check altitude and heading."
  },
  "fl2-05": {
    "Produce the bank angle": "The ailerons start the roll. Roll right and the left aileron moves down, increasing drag on that wing. The nose tends to swing left. Apply enough right rudder to counter that swing.",
    "Increase the vertical lift component": "Back pressure can help restore vertical lift in a level turn. During roll-in, the rudder has a different job. It counters the yaw caused by unequal drag as the ailerons roll the airplane."
  },
  "fl2-06": {
    "Keep total lift the same as before banking": "Bank tilts lift. With the same total lift as before, less of it acts upward and you start to descend. At a given speed, back pressure raises angle of attack so the vertical part can support the weight.",
    "Cancel the horizontal component of lift": "The horizontal part of lift is what bends your path into a turn. Keep that sideways force. Use enough back pressure to increase total lift so its upward component still equals weight."
  },
  "fl2-07": {
    "Decrease toward level": "A shallow bank often eases back toward level on its own. At 30° you’re in the medium range, where many trainers hold about the same bank with the ailerons neutral.",
    "Increase toward 45°": "Overbanking is more typical of a steep turn. At 30° the trainer usually settles near that bank as you ease off. Watch the wings against the horizon and correct any change.",
    "Reverse direction": "Easing off tends to stop the bank from increasing. The airplane can keep turning at about 30° of bank until you use coordinated controls to roll back toward level."
  },
  "fl2-08": {
    "Higher airspeed and lift on the inside wing": "Picture the two wingtips tracing circles. The outside tip travels the longer arc in the same time. Extra speed gives that wing more lift and can raise it even farther.",
    "Adverse yaw after the ailerons return to neutral": "Adverse yaw swings the nose as you roll in. Even with the ailerons neutral, the outside wing travels faster and can produce extra lift, rolling you deeper into the turn.",
    "The vertical component of lift increasing": "The vertical part of lift supports the airplane. Look for a difference between the wings to explain the roll. The faster outside wing can rise as it develops more lift."
  },
  "fl2-09": {
    "Higher rate, larger radius": "Picture flying a quarter circle. A faster heading change takes less time. At the same airspeed you travel a shorter arc for those 90°, so the circle must be smaller.",
    "Lower rate, smaller radius": "A smaller circle means less distance to cover for each 90° of turn. At the same true airspeed, you finish those 90° sooner, which means a higher turn rate.",
    "Lower rate, larger radius": "An increase in airspeed at fixed bank would give you a slower, wider turn. Here you steepen the bank at fixed speed. More sideways lift turns you faster in less space."
  },
  "fl2-10": {
    "100 feet below target": "A 100 ft lead fits a climb at 1,000 ft per minute. At half that rate, start easing the nose down about 50 ft below your target. Adjust for how the airplane responds.",
    "500 feet below target": "At 500 ft per minute, 500 ft represents a full minute of climbing. The rule allows about a tenth of that. Divide 500 by 10 to get a starting lead of 50 ft."
  },
  "fl2-11": {
    "Reduce power first and keep the old pitch attitude": "Reducing power while holding the climb attitude can cost you speed. Adjust pitch to hold altitude and use the available climb power to accelerate before setting cruise power.",
    "Trim for the final cruise speed before accelerating": "The pressure you feel now will change as speed builds. Hold altitude, set cruise power as you reach the target and make the final trim adjustment when the speed settles.",
    "Hold climb power and pitch until speed stabilizes": "With both climb settings unchanged, the airplane tends to keep climbing. Hold the new altitude with pitch so the extra power can build speed. Set cruise power as you reach your target."
  },
  "fl2-12": {
    "More adverse yaw from aileron input": "Adverse yaw is easiest to see as you roll into a turn. Here the wings are level. In a slow, high-power climb the propeller can yaw the 172S left, calling for right rudder.",
    "A change in the wing’s dihedral": "Dihedral is the built-in upward angle of the wings. Raising the nose changes how the propeller meets the air. Its descending blade can produce more thrust on the right, yawing the nose left."
  },
  "fl2-14": {
    "Reduce power and adjust pitch for speed": "With less thrust, you’d have to give up height faster to keep the same speed. Add a little power to reduce the sink and adjust pitch to stay on speed.",
    "Raise the nose while keeping power fixed": "Raising the nose alone can slow the descent briefly by spending airspeed. To keep that speed as you descend more slowly, add power and adjust pitch together.",
    "Lower the nose while keeping power fixed": "Lowering the nose tends to trade more height for speed. You’re already on speed. Let the engine supply more energy and adjust pitch so the extra power reduces the descent rate."
  },
  "fl2-15": {
    "The climb trim setting should have stayed in for cruise": "Climb trim relieved the pull at a slower speed. As you accelerate, that setting can leave you pushing to hold level flight. Hold altitude and trim off the pressure as cruise speed settles.",
    "The pitch trim was set for the wrong cruise altitude": "You can need different trim settings at the very same altitude. The clue is the rising airspeed. It changes the force on the tail, so recheck trim once speed steadies."
  },
  "fl2-16": {
    "Replace the horizon during turns": "The angle between the wings and the horizon shows your bank through the turn. Keep scanning for traffic and glance at the instruments to confirm bank, coordination and altitude.",
    "Direct attention inside until level": "While you’re watching the panel, traffic can move into your path. Use the horizon to roll level and a quick instrument check to confirm you’re holding heading and altitude."
  },
  "fl2-17": {
    "Bank stays constant": "A medium bank often holds with little aileron pressure. In a shallow turn the trainer’s stability tends to level the wings, so you may need light pressure into the turn.",
    "Bank increases": "In a steep turn, extra lift on the outside wing can deepen the bank. In this shallow turn the trainer’s tendency to roll back toward level usually wins out."
  },
  "fl2-18": {
    "Its aileron went up, increasing lift and drag": "For a right roll, the left wing needs to rise. Its aileron moves down to increase lift. The extra drag on that side pulls the nose left.",
    "Its aileron went down, reducing lift and drag": "Deflecting the left aileron down adds curvature to that part of the wing. Lift increases there, and the extra drag on the rising wing explains the left yaw.",
    "Its aileron went up, reducing lift and drag": "It’s the descending right wing that has its aileron up. On the left, the aileron goes down. Extra lift raises that wing and extra drag pulls it back."
  },
  "fl2-19": {
    "Near 060°": "At 060° you still have the full 30° to turn. Use half the bank as your initial lead. That leaves 15° for rollout, so begin near 075°.",
    "Near 090°": "You want the wings level as you reach 090°. The airplane keeps turning during rollout, so allow about half of 30° for that last bit of turn. Start near 075°.",
    "Near 105°": "Headings increase as you turn right, so 105° would be past your target. Count back 15° from 090° to get an estimated rollout point of 075°."
  },
  "fl2-20": {
    "At 3,500 ft, as you return to cruise power": "If you start at 3,500 ft, you’ll keep descending through it. For example, at 1,000 fpm the FAA suggests about 100 ft of lead. That would put the start near 3,600 ft.",
    "Below 3,500 ft, allowing for the VSI lag": "A lagging vertical speed indicator can still show a descent as you level off. Lead the change above 3,500 ft and check the altimeter as you restore power and hold speed."
  },
  "fl2t-01": {
    "It decreases to half the original radius": "The turn rate drops by half. The path gets wider. At fixed bank, radius varies with the square of true airspeed, so doubling the speed gives 2 × 2, or four times the radius.",
    "It becomes twice as large": "Doubling speed doubles the distance covered each second. At the same bank it also doubles the time needed to turn through 90°. Those two factors multiply, giving four times the radius."
  }
};

export default applyFeedback(notes, rev);
