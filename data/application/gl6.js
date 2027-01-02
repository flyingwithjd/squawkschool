import rev from "../lessons/rev/gl6.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "gl6-13": ["You move a 15 lb bag between two approved baggage stations, 10 in farther aft. How does total moment change?","150 lb-in more",null,"The new arm is longer. The 15 lb stays aboard, and its 10 in shift increases moment by 150 lb-in. Check CG again before departure.","PHAK 10"],
  "gl6-07": ["For today’s conditions the takeoff chart gives a 1,090 ft ground roll and 1,850 ft to clear 50 ft. Trees 50 ft tall stand 1,800 ft from brake release. How do the numbers compare before any safety margin?","You’re 50 ft short of the distance needed",null,"The wheels can lift off in ground effect well before you have the height to clear the trees. Compare 1,850 ft with 1,800 ft. Change the plan and allow a margin for actual performance.","172SPHBUS-04 Fig 5-5 · PHAK 5, 11 · AFH 6"],
  "gl6-01": ["The 172S table lists 98 KIAS at 2,200 lb and 90 KIAS at 1,900 lb for turbulent air. You departed at 2,000 lb and have burned 100 lb of fuel. Which maximum recommended speed fits now?","90 KIAS","98 KIAS","Use the weight now. Subtract the 100 lb burned to get 1,900 lb. A lighter wing needs less lift to reach a given load factor. Keep control inputs smooth and avoid hazardous turbulence.","172SPHBUS-04 §4 p. 4-3 · PHAK 5"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "gl6-13": [{"label":"Change (lb-in)","value":150},{"label":"Total moment","value":"Increases","options":["Increases","Decreases"],"error":"Choose Increases or Decreases."}],
  "gl6-07": [{"label":"Difference (ft)","value":50},{"label":"Margin","value":"Short","options":["Short","Spare"],"error":"Choose Short or Spare."}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "gl6-01": ["A 172S turbulence table lists 105 KIAS at 2,550 lb and 98 KIAS at 2,200 lb. How does unloading 350 lb from 2,550 change the recommended maximum?","The revised weight is 2,200 lb, so the maximum drops 7 kt to 98 KIAS. The same lift produces more g at the lighter weight. Keep control inputs smooth."],
  "gl6-02": ["A 172S has 10° of flap out at 100 KIAS. More than 10° requires 85 KIAS or less. Is a 10 kt reduction enough to select full flaps?","At 100 KIAS, 10° of flap is within its 110 KIAS limit. At 90 KIAS you’re still 5 kt over the full-flap limit. Slow below 85 KIAS before extending farther."],
  "gl6-03": ["A 172S pilot plans a 150 KIAS descent in bumpy air because the red line is 163 KIAS. What’s missing from that speed check?","At 150 KIAS you’re in the yellow arc, reserved for smooth air with caution. Slow before the bumps using the handbook’s turbulence guidance for your current weight. Use smooth inputs.","172SPHAUS-04 pp. 2-5, 4-5"],
  "gl6-04": ["A 2,200 lb 172S meets normal loading limits with a passenger in the rear seat. With flaps up, which positive load limit applies?","Use +3.8 g. The passenger rules out utility loading even though the weight fits. The +4.4 g limit requires the airplane to meet all the utility conditions."],
  "gl6-06": ["In a slow, high-power climb, a 172’s spiraling propeller wash pushes the tail right. Which way will the nose swing, and which control counters it?","The nose yaws left as the tail moves right. Right rudder counters that yaw. Use an outside reference and the coordination indications to judge how much pressure is needed."],
  "gl6-07": ["On a soft-field takeoff, why would a trainer accelerate more easily close to the runway than a wingspan above it at the same airspeed and lift?","Ground effect reduces induced drag near the surface, leaving more thrust for acceleration. As the wing climbs clear, that drag returns. The soft-field procedure allows speed to build before climbing away."],
  "gl6-08": ["In still air, the wing chord stays 2° below the horizon as the descent steepens from 5° to 12°. How do angle of attack and stall margin change?","Angle of attack rises from 3° to 10°. The chord points farther above the flight path, bringing the wing closer to its critical angle even though its attitude hasn’t changed."],
  "gl6-09": ["At a nontowered Class G field, approved markings specify right traffic only for Runway 27. Which turns and which side of the field fit downwind for eastbound Runway 9?","Use left turns for Runway 9. Facing east on final puts the left pattern north of the runway, with downwind heading west. The right-turn indication applies only to the opposite end."],
  "gl6-10": ["After a radio failure you’re holding short for departure. The tower flashes green at you, then shows steady green. Which signal authorizes takeoff?","Steady green clears you for takeoff. Flashing green on the ground authorizes taxi only. Stay short if there’s any doubt about the signal or who it’s for."],
  "gl6-11": ["Two trainers converge at right angles at the same altitude. You’re northbound and see the eastbound trainer at ten o’clock. Who yields, and what’s your responsibility?","The eastbound pilot sees you on the right and must give way. Keep watching and take action if needed to avoid a collision. Having priority doesn’t mean the other pilot sees you."],
  "gl6-14": ["Fuel burns from a tank ahead of a trainer’s CG. If the CG stays within limits, how could pitch response to a gust still change by landing?","Removing weight ahead of the CG shifts it aft. The airplane has less tendency to return to its trimmed angle of attack after a gust, and lowering the nose during stall recovery can be harder."],
  "gl6-15": ["At a mountain strip, temperature climbs from 10 °C to 30 °C. With other conditions unchanged, how does that affect a normally aspirated trainer’s margin over the trees?","The margin shrinks. Less dense air means less engine power and propeller thrust. The trainer uses more runway to lift off and climbs less steeply. Recheck the takeoff distance over the obstacle."],
  "gl6-19": ["Two student pilots are endorsed for the same solo route. Could they share a trainer and alternate who acts as pilot in command on each leg?","Each pilot would carry a passenger on the leg they command. A student pilot acting as pilot in command can’t do that, even with another endorsed student aboard. Plan separate solo flights."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["vs1/marked","vspeeds","Turbulence guidance by weight",["gl6-01"],{"draft":{"selected":"vno","variants":{"va":"2200"}}}],
  ["gl13/asi","asi","Compare flap settings at 90 KIAS",["gl6-02"],{"draft":{"speed":90,"flaps":"10"}}],
  ["vs1/marked","vspeeds","The yellow arc and rough air",["gl6-03"],{"initial":{"focus":"yel"}}],
  ["gl2/catlim","vg","Two categories at 2,200 lb",["gl6-04"],{"initial":{"weight":2200}}],
  ["gl5/stallchart","loadfactor","Compare 0° and 60° in calibrated knots",["gl6-05"],{"initial":{"bank":60,"flaps":"30"}}],
  ["gl3/left","leftturn","Propeller wash at the tail",["gl6-06"],{"initial":{"mode":"slip"}}],
  ["gl3/ge","groundeffect","Ground effect",["gl6-07"]],
  ["gl3/lift","experiment","The wing in a steepening descent",["gl6-08"],{"initial":{"chord":-2,"path":-5}}],
  ["gl4/dir","traffic-call","Traffic pattern direction",["gl6-09"]],
  ["ap6/gun","lightgun","Green signals on the ground",["gl6-10"],{"draft":{"state":{"where":"ground","k":"fg"}}}],
  ["gl4/row","rightofway","Crossing traffic from the left",["gl6-11"],{"initial":{"scene":"swap"}}],
  ["gl5/shift","worked","Shifting a load forward",["gl6-13"],{"initial":0}],
  ["gl3/stab","stability","Pitch stability",["gl6-14"]],
  ["wx4/eff","perf","A cool takeoff at a mountain strip",["gl6-15"],{"initial":{"mode":"to","pa":6000,"t":10,"rwy":3500}}],
  ["wx4/da","densalt","Density altitude and the 120 ft shortcut",["gl6-16"],{"shortcut":true,"draft":{"state":{"alt":29.92,"t":25}}}],
  ["rg3/fuel","worked","Fuel requirements and reserves",["gl6-17"]],
  ["gl1/certs","certladder","A student pilot and one passenger",["gl6-19"],{"draft":{"sel":0,"friends":1}}],
  ["gl2/fuellim","fuellim","Usable fuel with both tanks full",["gl6-20"],{"usable":53}],
];

applyPractice({ comparisons, entries, situations }, rev);
