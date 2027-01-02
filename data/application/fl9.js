import rev from "../lessons/rev/fl9.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "fl9-01": ["At 60° of bank half the lift acts vertically. You need 2,000 lb upward. How much total lift keeps you level?","4,000 lb",null,"At 2,000 lb total, only 1,000 lb would support the weight. Double the total to get the needed vertical lift.","PHAK 5"],
  "fl9-02": ["A trainer stalls at 55 KCAS at 1 g. At the same weight and configuration, a coordinated level turn at 45° puts 1.41 g on the airplane. About where will it stall?","65 KCAS",null,"Stall speed changes with the square root of load factor. The square root of 1.41 is about 1.19, so 55 × 1.19 gives about 65 KCAS. Multiplying directly by 1.41 overstates the change.","PHAK 5"],
  "fl9-04": ["Steep-turn targets are 3,500 ft, 90 kt and 45° of bank. The private pilot tolerances are ±100 ft, ±10 kt and ±5°. You see 3,450 ft, 96 kt and 51° of bank. Which value is outside tolerance?","Bank angle","Airspeed","You’re 50 ft low and 6 kt fast, within ±100 ft and ±10 kt. But 51° is 6° steeper than the target, outside ±5°. Make smooth corrections toward the targets throughout.","ACS PA.V.A.S5"],
  "fl9-07": ["You stabilize a steep right turn. Which wing follows the longer path?","The left wing","The right wing","The left wing is farther from the center of a right turn. Its higher speed can increase lift and roll the airplane farther right.","AFH 10"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "fl9-01": [{"label":"Total lift (lb)","value":4000}],
  "fl9-02": [{"label":"Stall speed (KCAS)","value":65,"decimal":true,"tolerance":1}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "fl9-01": ["A trainer flies coordinated level turns at 90 and 105 KTAS, both at 45° of bank. How does the required load factor compare?","Both require about 1.41 g. At 45°, roughly 71% of lift points up. Supporting the same weight takes the same total lift at either speed, even though the faster turn is wider."],
  "fl9-03": ["A 2,000 lb airplane rolls into a 60° bank with total lift still at 2,000 lb for an instant. How much lift acts upward?","Only 1,000 lb. At 60°, half the lift points up. That leaves a 1,000 lb shortfall, so the airplane starts accelerating downward even though total lift still equals weight."],
  "fl9-04": ["You enter a private pilot steep turn at 4,200 ft and 92 kt, aiming for 45° of bank. With tolerances of ±100 ft, ±10 kt and ±5°, what ranges would you mark on a practice recording?","Mark 4,100–4,300 ft, 82–102 kt and 40°–50° of bank once established. The tolerances are 100 ft and 10 kt either side of entry, and 5° either side of 45°."],
  "fl9-05": ["A trainer has no recommended steep turn entry speed and today’s VA is 94 kt. How does a proposed 100 kt entry compare with the private pilot standard?","That’s 6 kt too fast for this task. Without a manufacturer’s recommendation, choose a suitable entry speed at or below the maneuvering speed for today’s weight."],
  "fl9-07": ["The ball stays centered in a steep left turn. Why might a trainer still need a little right aileron to hold the bank?","The ball shows coordination. The faster outside wing can still produce extra lift and steepen the left bank. A little right aileron checks that roll."],
  "fl9-08": ["A replay shows a trainer starting to sink as bank increases from 45° to 55°. Why did the descent begin despite unchanged total lift?","More lift went into turning the airplane, leaving less to support its weight. With normal speed and no stall cues, easing the bank helps restore upward lift while the pilot corrects pitch and power."],
  "fl9-09": ["The radio is quiet, but your high-wing trainer blocks part of the view to the left. What needs to happen before a steep left turn?","Clear the area visually. Radio silence tells you little about traffic hidden by the wing. When safe, briefly raise the left wing and look underneath. Wait until it’s clear and keep scanning throughout.","ACS PA.V.A.S1 · AIM 4-4-15"],
  "fl9t-01": ["A simulator shows 4,400 lb of total lift during a coordinated level turn at 60° of bank. How much does the airplane weigh?","It weighs 2,200 lb. At 60°, half the lift acts vertically and balances the weight. Divide total lift by two to work backward from the 2 g turn."],
  "fl9t-02": ["A pilot adds power to hold speed in a steep level turn. With altitude steady on rollout, why might the trainer now speed up?","As the wings level, the airplane needs less lift and induced drag decreases. The extra power that held speed in the turn can now accelerate the airplane. Ease it back as needed."],
  "fl9t-03": ["At 1 g a simulated trainer stalls at 55 KCAS. Could it sustain a coordinated level 60° turn at 75 KCAS with the same weight and configuration?","It would stall before reaching the required 2 g. Multiply 55 by the square root of 2 to get about 78 KCAS. At a stall warning, reduce angle of attack immediately and follow the recovery procedure.","AFH 5, 10 · PHAK 5"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["fl9/forces","steepturn","Why holding altitude in a turn raises stall speed",["fl9-01"]],
  ["gl5/stallchart","loadfactor","Calibrated speeds at 1 and 2 G",["fl9-02"],{"initial":{"bank":60,"flaps":"up"}}],
  ["gl3/load","loadfactor","Banked at 1 G",["fl9-03"],{"initial":{"bank":45,"hold":false}}],
  ["fl9/fly","worked","Flying a steep turn",["fl9-06"],{"initial":1}],
  ["gl3/load","loadfactor","Bank and vertical lift",["fl9-08"],{"initial":{"bank":55,"hold":false}}],
  ["gl4/see","clear-turn","Clear a turn",["fl9-09"]],
  ["fl9/forces","steepturn","A 1,800 lb airplane in a turn",["fl9t-01"],{"initial":{"bank":60,"weight":1800}}],
  ["gl3/load","loadfactor","What happens to the stall margin",["fl9t-03"],{"initial":{"bank":60}}],
];

applyPractice({ comparisons, entries, situations }, rev);
