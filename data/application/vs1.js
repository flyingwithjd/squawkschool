import rev from "../lessons/rev/vs1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "vs1-09": ["At 2,550 lb, power off and wings level, the 172S stall table gives 40 KIAS and 48 KCAS with full flaps. The panel displays indicated airspeed. Which table entry can you compare directly with the dial?","40 KIAS","48 KCAS","Both figures describe the same stall. The dial shows indicated speed. Calibrated speed includes corrections for instrument and position errors, which can be large at high angle of attack.","172SIM Fig 5-3 · PHAK 8"],
  "vs1-03": ["You’re slowing on approach with 10° of flaps in the NAV III 172S. Which speed meets the normal landing checklist instruction for extending to 20°?","84 KIAS","85 KIAS","The 110 KIAS limit covers the first 10° only. For more flap, the limit is 85 KIAS and the normal landing checklist says to slow below 85 KIAS before extending farther.","172SPHBUS-04 Fig 2-1, §4 p. 4-21"],
  "vs1-12": ["In still air you’ve cleared all obstacles. You need to reach a safe altitude in the least time. Which published speed fits that objective?","VY","VX","Best rate, VY, gives the most altitude per minute. Best angle, VX, gives the most height per horizontal distance in still air. Use the speeds for the airplane and conditions."],
  "vs1-19": ["The 172S is lighter after burning fuel. Why does its handbook list a lower maneuvering speed for the lighter weight?","The same lift now produces a greater load factor","The wing loses strength as fuel burns","Load factor is lift divided by weight. With less weight, the same lift means more g. Look up VA for your weight and avoid abrupt reversals or large simultaneous control inputs.","PHAK 5 · 172SPHAUS-04 Fig 2-1"],
  "vs1-17": ["You plan to cross 50 ft at 69 KIAS with full flaps at 2,550 lb in a 172S. The short-field landing chart assumes 61 KIAS. How should you use that chart?","Rework the plan to match the chart’s technique and speed","Use its distance because 69 KIAS fits the normal range","The normal approach range and the short-field chart serve different purposes. Eight extra knots can mean more float and less runway to stop. Verify that today’s technique, speed and conditions match before relying on a distance.","172SPHBUS-04 §4 p. 4-21, Fig 5-11 · AFH 9"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "vs1-01": ["A 172S is already flying with 20° of flap. Where on the white arc will the needle be at that setting’s speed limit?","At the top, 85 KIAS. Every setting beyond 10° shares that limit, so the same marking applies at both 20° and full flaps."],
  "vs1-02": ["A student copies VFE as the target for a normal full-flap final in a 172S on a calm day. What would you change?","VFE marks the speed limit with the selected flaps. At full flaps, 85 KIAS is that limit. Brief a target in the normal approach range of 60–70 KIAS.","14 CFR 1.2 · 172SPHAUS-04 Fig 2-1, p. 4-22"],
  "vs1-03": ["A 172S slows through 106 KIAS. Its checklist calls for below 110 KIAS to select 10° of flap and below 85 for more. Which flap selection meets the speed check?","It’s 4 knots below 110 KIAS, so it meets the speed check for the first 10°. Further extension waits until below 85 KIAS."],
  "vs1-04": ["Two passengers leave a 172S before the return trip. Why does the bottom of its white arc stay at 40 KIAS?","That mark represents VS0 at maximum weight in the landing configuration. A lighter airplane generally stalls at a lower speed under otherwise identical conditions, but the painted reference stays fixed."],
  "vs1-05": ["At maximum weight and forward CG, a 172S stall chart shows 40 and 48 KIAS with power off and wings level. Which goes with full flaps, and why?","Full flaps give about 40 KIAS at the bottom of the white arc. They let the wing produce the required lift at a lower speed. With flaps up, it takes about 48 KIAS."],
  "vs1-06": ["A 172S pilot plans to descend through bumpy air at 145 KIAS. The yellow arc runs from 129 to 163 KIAS. How should the plan change?","Plan a slower descent using the handbook’s turbulence guidance for the current weight. At 145 KIAS the airplane is in the yellow arc, reserved for smooth air and cautious operation.","172SPHAUS-04 Fig 2-2, p. 4-5 · PHAK 8"],
  "vs1-07": ["The 172S green arc ends at 129 KIAS. Two flaps-up descents peak at 127 and 132 KIAS. Which enters the caution range, and by how much?","The 132 KIAS profile goes 3 knots beyond VNO. The green arc ends at 129 KIAS, so the faster profile calls for smooth air and caution."],
  "vs1-08": ["A 172S descent in smooth air is projected to reach 165 KIAS. The red line is 163 KIAS. Does smooth air leave any room for that speed?","The projection exceeds VNE by 2 knots. The 163 KIAS red line applies in every operation. Revise the descent plan to leave room for speed changes."],
  "vs1-09": ["On a 172S descent the needle reaches 128 knots indicated. The handbook lists VNO as 126 KCAS or 129 KIAS. Is the airplane in the yellow arc?","The needle is still in the green. It shows indicated knots, and VNO is 129 KIAS. The 126 KCAS entry describes the same boundary after calibration."],
  "vs1-10": ["A pilot adds a passenger to a solo 172S flight plan. How should the pilot update the maneuvering speed before departure?","Find the new operating weight and check the handbook’s VA table for the applicable category. A heavier loading can raise VA even though the dial markings stay the same."],
  "vs1-11": ["A normal-category 172S is flying at 100 KIAS. Maneuvering speed is 105 KIAS at 2,550 lb and 98 KIAS at 2,200 lb. Where does today’s 2,200 lb flight stand?","It’s 2 knots above VA. The handbook gives 98 KIAS for this weight. The higher 105 KIAS entry belongs to the 2,550 lb row."],
  "vs1-12": ["In a still-air simulation, the climb must gain 800 ft in as little horizontal distance as possible. Which speed best meets that goal?","VX, best angle of climb. It gives the steepest path in still air for that configuration. Use the airplane’s published procedure for an actual obstacle departure."],
  "vs1-13": ["A 2,550 lb 172S climb card labels 62 KIAS “best rate” at sea level with flaps up. How would you correct it?","Label 62 KIAS best angle, VX. For best rate, VY, use 74 KIAS. The best rate gives the greatest altitude gain per minute."],
  "vs1-14": ["With flaps up, the 172S handbook gives VX and VY as 62 and 74 KIAS at sea level, then 67 and 72 KIAS at 10,000 ft. How much closer are the two speeds up high?","They’re 7 knots closer. VX rises from 62 to 67 KIAS while VY falls from 74 to 72 KIAS, leaving a gap of just 5 knots."],
  "vs1-15": ["After a cruise engine failure, a 2,550 lb 172S glides into a headwind, flaps up and propeller windmilling. Which instrument should show 68 knots for best glide?","Look for 68 KIAS on the airspeed indicator. GPS shows groundspeed, which the headwind reduces. The handbook’s still-air glide distance may be out of reach.","172SPHAUS-04 p. 3-6, Fig 3-1 · PHAK 8"],
  "vs1-16": ["On a normal 172S takeoff video, the nosewheel starts rising at 55 KIAS while the mains are still rolling. Is the timing off?","That matches the normal rotation cue. At 55 KIAS the nosewheel starts up. The main wheels leave the runway when the wings develop enough lift to support the airplane.","172SPHAUS-04 p. 4-19 · AFH 6"],
  "vs1-17": ["The 172S normal approach ranges are 60–70 KIAS with full flaps and 65–75 flaps up. A student briefs 73 KIAS for full flaps in calm air. Which setting does that speed actually fit?","It fits the flaps-up range of 65–75 KIAS. With full flaps, the normal range is 60–70 KIAS. Match the speed to the flap setting before briefing final."],
  "vs1-18": ["Two 172S pull-ups each produce 4,400 lb of lift, one at 2,200 lb and one at 1,900 lb. Which airplane sees more g, and what happens to VA?","The lighter airplane sees about 2.32 g versus 2 g. Divide lift by weight. It takes less lift to reach the same load factor at lighter weight, so maneuvering speed is lower."],
  "vs1-19": ["A student thinks staying below VA protects the airplane during a simultaneous full pull and full aileron input. What does that reasoning miss?","Combining full inputs across axes can overload the structure even below VA. Think of one full input in one axis, once, in smooth air. Keep control movements smooth."],
  "vs1-20": ["The 172S limit is 85 KIAS beyond 10° of flap. A student suggests extending from 10° to full very slowly at 93 KIAS. What risk remains?","A slow extension still exposes the flaps and tracks to excessive air loads. At 93 KIAS you’re 8 knots above the limit for more than 10°. Wait until below 85 KIAS."],
  "vs1-21": ["At 2,200 lb the 172S handbook recommends no more than 98 KIAS in turbulent air. You’re at 104 KIAS in the green arc. How does that compare?","It’s 6 knots high. At 2,200 lb the handbook recommends a maximum of 98 KIAS for turbulent air. The green arc stays fixed as weight changes."],
  "vs1-22": ["At 2,550 lb the 172S flaps-up VY is 74 KIAS at sea level. The white arc spans 40–85 KIAS and the green 48–129. Where would a VY marker sit relative to both arcs?","At 74 KIAS, inside both arcs. It’s above the white and green starting marks of 40 and 48, and below the white arc’s 85 KIAS upper limit."],
  "vs1-23": ["A 172S study card says “VFE 110 KIAS.” What’s missing if the pilot plans to use 30° of flap?","The card needs a flap setting beside each speed. The 110 KIAS limit applies at 10°. For 30°, use the limit for anything beyond 10°, which is 85 KIAS."],
  "vs1-24": ["At 2,550 lb with full flaps, power off and wings level, a 172S pilot reads 48 KCAS in the stall chart. Why does the white arc start at 40?","The full-flap row shows 48 KCAS, which corresponds to about 40 KIAS at the bottom of the white arc. The green arc’s 48 KIAS is the flaps-up reference."],
  "vs1-25": ["The landing-configuration stall speed is 50 KIAS. With no manufacturer approach speed and no gusts, the ACS allows a target up to 1.3 times that speed. How many knots is that?","65 KIAS. Multiply the landing-configuration stall speed by 1.3. That sets the upper target here because the manufacturer gives no speed and there’s no gust correction."],
  "vs1-26": ["The calm-air short-field chart for a 2,550 lb 172S assumes 61 KIAS at 50 ft with full flaps. Can a pilot count on its distance by crossing at 58 KIAS to save runway?","The chart assumes 61 KIAS at 50 ft. Arriving 3 knots slow reduces stall margin and changes the chart conditions. If the published technique leaves too little runway, choose another runway."],
  "vs1t-01": ["A 172S limit of 160 KCAS corresponds to 163 KIAS. Can you add 3 knots to every calibrated speed to predict the needle reading?","Read the indicated column for each condition. Corrections vary with speed and flap setting. For example, the 172S limit beyond 10° of flap is 85 in both columns."],
  "vs1t-02": ["Two airplanes each gain 600 ft in still air, but one takes less time and covers more ground. How do their climb rates and angles compare?","The quicker climb has the better rate because it gains more feet per minute. The shorter ground track gives the better angle because it gains more feet per mile."],
  "vs1t-03": ["Two normal-category 172S airplanes weigh 1,900 and 2,550 lb. Which changes between them, the green-to-yellow boundary or the maneuvering speed?","Maneuvering speed changes from 90 to 105 KIAS as weight increases. The green arc still ends at 129 KIAS because that mark identifies maximum structural cruising speed, VNO."],
  "vs1t-04": ["On a hot day a light twin holds blue-line speed with one engine out, yet the altimeter unwinds. How can both indications be right?","The blue line marks VYSE, the best rate of climb speed with one engine inoperative. At this weight, temperature and altitude, even the best available rate may be a descent."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["vs1/marked","vspeeds","The limit beyond 10°",["vs1-01"],{"initial":{"focus":"vfe"}}],
  ["vs1/marked","vspeeds","What the flap limit means",["vs1-02"],{"initial":{"focus":"vfe"}}],
  ["gl13/asi","asi","The first 10° at 106 KIAS",["vs1-03"],{"draft":{"speed":106,"flaps":"10"}}],
  ["vs1/dial","vspeeds","Landing configuration at maximum weight",["vs1-04"],{"initial":{"focus":"vs0"}}],
  ["vs1/dial","vspeeds","Compare stall references with flaps up and down",["vs1-05"],{"initial":{"focus":"vs1"}}],
  ["vs1/dial","vspeeds","The yellow arc and turbulence",["vs1-06"],{"initial":{"focus":"yel"}}],
  ["gl13/asi","asi","Crossing into yellow",["vs1-07"],{"draft":{"speed":132,"flaps":"0"}}],
  ["gl13/asi","asi","Beyond the red line",["vs1-08"],{"draft":{"speed":165,"flaps":"0"}}],
  ["gl13/asi","asi","Check the green arc at 128 KIAS",["vs1-09"],{"draft":{"speed":128,"flaps":"0"}}],
  ["vs1/dial","vspeeds","How loading changes maneuvering speed",["vs1-10"],{"draft":{"selected":"va","variants":{"va":"1900"}}}],
  ["vs1/dial","vspeeds","Compare 100 KIAS with maneuvering speed",["vs1-11"],{"draft":{"selected":"va","variants":{"va":"2200"},"compareVA":100}}],
  ["vs1/unmarked","climbcompare","Higher at the fence or higher after a minute?",["vs1-12","vs1t-02"]],
  ["vs1/dial","vspeeds","Best climb rate at sea level",["vs1-13"],{"initial":{"focus":"vy"}}],
  ["vs1/dial","vspeeds","Climb speeds at 10,000 ft",["vs1-14"],{"draft":{"selected":"vx","variants":{"vx":"10k","vy":"10k"}}}],
  ["vs1/dial","vspeeds","Best glide on the airspeed indicator",["vs1-15"],{"initial":{"focus":"vg"}}],
  ["vs1/dial","vspeeds","Normal takeoff and liftoff",["vs1-16"],{"initial":{"focus":"vr"}}],
  ["vs1/approach","speeds","Compare two normal approaches",["vs1-17"],{"draft":{"option":"full","amount":73}}],
  ["vs1/va","speeds","Hold lift at 4,400 lb and change weight",["vs1-18"],{"draft":{"option":"2200","amount":4400}}],
  ["gl13/asi","asi","Flap loads at 93 KIAS",["vs1-20"],{"draft":{"speed":93,"flaps":"30"}}],
  ["vs1/dial","vspeeds","Turbulence speed at 2,200 lb",["vs1-21"],{"draft":{"selected":"vno","variants":{"va":"2200"}}}],
  ["vs1/dial","vspeeds","Find best rate on the dial",["vs1-22"],{"initial":{"focus":"vy"}}],
  ["gl13/asi","asi","Two flap settings at 110 KIAS",["vs1-23"],{"draft":{"speed":110,"flaps":"30"}}],
  ["vs1/dial","vspeeds","Read the white arc’s lower limit",["vs1-24"],{"initial":{"focus":"vs0"}}],
  ["vs1/approach","speeds","Short-field speed at 50 ft",["vs1-26"],{"draft":{"option":"short","amount":58}}],
  ["gl13/asi","worked","Indicated and calibrated speeds",["vs1t-01"],{"initial":0}],
  ["vs1/dial","vspeeds","Maneuvering speed and the green arc",["vs1t-03"],{"draft":{"selected":"va","variants":{"va":"1900"}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
