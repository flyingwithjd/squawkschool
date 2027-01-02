import rev from "../lessons/rev/fl9.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl9-01": {
    "1.0 times as much": "With total lift equal to weight, banking 45° leaves only about 71% of that lift acting upward. To stay level, divide the airplane’s weight by 0.71. You need about 1.4 times the lift.",
    "2.0 times as much": "Doubling lift works at 60° of bank in a coordinated level turn, where only half acts upward. At 45°, about 71% acts upward. Divide 1 by 0.71 to get about 1.4."
  },
  "fl9-02": {
    "60 knots": "About 60 knots fits a 45° level turn with this trainer. At 60° the load factor reaches 2. Multiply 50 knots by the square root of 2 to get about 71 knots calibrated.",
    "100 knots": "The load doubles at 60° of bank in a coordinated level turn. Stall speed changes with the square root of that load factor. Multiply 50 by about 1.41, giving roughly 71 knots."
  },
  "fl9-03": {
    "All the lift opposes weight until speed drops": "Picture a lift arrow tipping with the wings. It starts pointing partly sideways as soon as you bank, even at the same speed. At 45°, only about 71% of that lift points up.",
    "The load factor immediately increases to 1.41 g": "Divide total lift by weight. They’re still equal here, giving 1 g, and the upward part falls short. You’d have to increase lift to about 1.41 times weight to stay level at 45°."
  },
  "fl9-04": {
    "2,880 feet, 95 knots, 43° of bank": "Speed and bank meet the steep turn tolerances. At 2,880 ft you’re 120 ft low, beyond the 100 ft allowance. The 3,080 ft example is 80 ft high, 6 knots slow and just 3° steeper than 45°.",
    "3,050 feet, 88 knots, 46° of bank": "At 88 knots you’re 12 knots slow. The 10-knot tolerance puts the lower edge at 90 knots. The 94-knot example also stays within 100 ft of entry altitude and 5° of the 45° target."
  },
  "fl9-05": {
    "104 knots": "The 104 kt maneuvering speed sets an upper bound for choosing an entry speed when the manufacturer gives none. This airplane has a published steep-turn recommendation, so set 95 kt for entry.",
    "90 knots": "At 90 kt you’re below today’s maneuvering speed, but that alone doesn’t set the target. The ACS calls for the manufacturer’s 95 kt recommendation when you have one."
  },
  "fl9-06": {
    "090°": "The airplane keeps turning as the bank comes out. To finish on 090°, start about half the bank angle early. In this right turn, 090° minus 22.5° puts you near 068°. Adjust for your roll rate.",
    "112°": "112° would be a useful first estimate coming from the other direction. In a right turn the headings increase, so start about 22° below 090°, near 068°. The actual lead depends on how fast you roll."
  },
  "fl9-07": {
    "The inner wing travels faster and makes more lift": "Picture the paths of the two wingtips. The inner one travels the shorter arc in the same time. The outer one moves faster and can make enough extra lift to steepen the bank.",
    "The rudder alone holds the existing bank": "Rudder keeps the turn coordinated. With the ailerons centered, extra lift on the faster outside wing can keep rolling you into the turn. Use slight opposite aileron as needed to hold the desired bank."
  },
  "fl9-08": {
    "The reduced bank increases stall speed": "A shallower bank actually requires less lift to hold altitude in a coordinated turn. Here it directs more of your present lift upward, helping arrest the descent without a hard pull.",
    "The sideways part of lift will grow": "As the wings come toward level, less lift acts sideways and more acts upward. That helps correct this slight descent. Adjust pitch and power smoothly and keep scanning airspeed and altitude."
  },
  "fl9-09": {
    "Begin the turn and look again on rollout": "Waiting for rollout leaves a whole circle in which the other airplane could cross your path. Locate the traffic and confirm the area is clear before starting. Keep scanning throughout.",
    "Start the turn above the last reported altitude": "An airplane can climb or change course after a position report. Starting higher than its last reported altitude leaves its present location uncertain. Delay the turn until you can verify the area is clear."
  },
  "fl9t-01": {
    "2,550 lb": "About 2,550 lb would hold this airplane level at 45°. At 60°, only half the lift points upward. To get 1,800 lb upward you need 3,600 lb total.",
    "1,800 lb": "If the wings made 1,800 lb of lift at 60°, just 900 lb would support the airplane. Double the total lift to 3,600 lb and the upward half balances the weight."
  },
  "fl9t-02": {
    "Add back pressure to make more lift at this bank": "Level altitude tells you the wing is already supplying enough vertical lift. Pulling harder adds induced drag and can cost more speed. Add a little power and cross-check speed and altitude.",
    "Hold the same power and steepen the bank": "A steeper bank tilts more lift sideways. Holding altitude would take even more lift and bring extra drag. Keep the selected bank and use enough power to bring airspeed back."
  },
  "fl9t-03": {
    "A spiral dive because the turn has tightened": "A spiral dive typically shows rapid acceleration in a nose-low turn. Buffet just after a hard pull warns of an accelerated stall. Reduce angle of attack immediately and follow the airplane’s recovery procedure.",
    "A normal increase in buffet from overbanking": "The faster outside wing can steepen the bank. Buffet after a pull is a different cue. The added load raises stall speed, so reduce angle of attack promptly and follow the stall recovery procedure."
  }
};

export default applyFeedback(notes, rev);
