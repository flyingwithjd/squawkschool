import rev from "../lessons/rev/ap2.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ap2-05": ["On final you see narrow white bars grouped beside the centerline and two broad white rectangles farther down the runway. Which are the aiming point markings?","The broad rectangles","The narrow grouped bars","The broad aiming markings are usually about 1,000 ft in. The narrower groups mark distance through the touchdown zone.","AIM 2-3-3"],
  "fg48-1": ["A 300 ft paved area before the threshold has yellow chevrons. Can you add those 300 ft to the available rollout distance for a normal landing from the other end?","No, yellow chevrons exclude it from rollout","Yes, treat it like a white-arrow displacement","Chevrons exclude landing, takeoff and taxi use. The arrows at a displaced threshold have different rules.","AIM 2-3-3"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ap2-01": ["A model builder painted everything yellow, including the blast pad chevrons, runway number, threshold stripes and centerline. Which markings need repainting?","Change the runway number, threshold stripes and centerline to white. Keep the chevrons yellow because they identify pavement unavailable for normal aircraft use.","AIM 2-3-2, 2-3-3"],
  "ap2-02": ["An airport tower closes for the night. What happens to the runway marking category when the airport becomes nontowered?","The category stays the same. The three standard layouts follow the approach type, whether visual, nonprecision instrument or precision instrument. Tower hours don’t determine the paint."],
  "ap2-03": ["You see three narrow bars on either side before the aiming blocks and continuous white stripes along both edges. Which instrument marking layout fits?","The precision layout fits. Those first three bars on each side belong to the touchdown zone markings. Together with side stripes, they distinguish the standard precision example."],
  "ap2-04": ["You’re drawing one basic runway outline to reuse for all three marking layouts. Which two markings can you draw before you know the approach type?","Draw the runway designation and dashed centerline. All three standard layouts include both. On a visual runway, threshold stripes and aiming blocks depend on additional conditions."],
  "ap2-05": ["The landing threshold is 700 ft beyond the start of the runway pavement. The aiming blocks sit about 1,000 ft beyond the threshold. How far are they from the pavement’s start?","About 1,700 ft. Measure roughly 1,000 ft from the landing threshold. In this direction you’ve already passed 700 ft of pavement by the time you reach that threshold."],
  "ap2-06": ["On a runway with full touchdown zone markings, you count two intervals past the first group of three bars. About how far are you from the threshold?","About 1,500 ft. The first group sits 500 ft from the threshold. The next step reaches the aiming blocks near 1,000 ft, then another step reaches 1,500 ft."],
  "ap2-07": ["The airport lists a runway width of 150 ft, yet a photo shows four threshold stripes on each side. How could both be accurate?","The runway could have the fixed eight-stripe pattern. Eight total indicate 100 ft only when the stripes encode width. Use the published dimensions to settle the question."],
  "ap2-08": ["In an airport photo, asphalt extends several feet beyond both continuous white side stripes. Where would you draw the runway edges?","The stripes mark the runway edges. The extra asphalt may be paved shoulder, which can look just like the runway and still be unsuitable for aircraft use."],
  "ap2-09": ["Runway 8 has a displaced threshold. Assuming the arrowed section is open without restrictions, how could a departure on 26 and an arrival on 26 use it?","Both can use it. The departure can continue its takeoff roll there and the arrival can roll out there. The displacement moves the start of landing on Runway 8."],
  "ap2-10": ["A runway begins with white arrows where you expected centerline dashes. What marking would you look for next, and what would it mean?","Look for arrowheads leading to a broad white bar across the runway. That bar marks a displaced threshold, where the landing area begins from this direction."],
  "ap2-11": ["A pilot needs extra room to turn around for departure. What use can the pilot make of the pavement marked with yellow chevrons?","Keep the turn on usable pavement. Turning around is taxiing, and yellow chevrons mark an area unavailable for taxi, takeoff or landing."],
  "ap2-12": ["A runway sketch shows two white bars across the pavement. One separates a blast pad from the white arrows. How should that bar be drawn?","Draw a yellow demarcation bar 3 ft wide at the end of the blast pad. Keep the wider white threshold bar where the arrows end and landing begins."],
  "ap2-13": ["A NOTAM closes Runway 4/22 until 1600 UTC. At 1530 the crew has left and there’s no X. What would justify planning a 1545 landing there?","You’d need confirmation that the closure was lifted early. A temporary closure can have no visible X. While the notice remains in effect, plan to land elsewhere or delay."],
  "ap2-14": ["Construction relocates the Runway 6 threshold and closes the first 700 ft of a 5,000 ft runway. How much pavement remains for a landing on 24?","Only 4,300 ft remains open. The work area lies at the far end for Runway 24, so it also cuts short your rollout. Check the updated landing distance available.","AIM 2-3-3, 4-3-6"],
  "ap2-15": ["On a 6,000 ft nonprecision instrument runway, what markings would you expect near the landing threshold and about 1,000 ft farther along?","Expect threshold stripes first, then two broad aiming blocks. Both instrument layouts show these markings. The standard precision example adds touchdown zone groups and side stripes."],
  "ap2-16": ["In the width-coded layout, 8 stripes mean 100 ft and 16 mean 200 ft. A student counts 8 stripes on each side of the centerline. Which width does that indicate?","It indicates 200 ft. Add both sides to get 16 stripes. A 100 ft runway in this layout would have eight total, four per side."],
  "ap2-17": ["A 75 ft runway calls for six width-coded threshold stripes. A model shows six on each side of the centerline. How would you correct the model?","Put three stripes on each side. The 75 ft pattern calls for six across the whole threshold. Six per side would depict a 150 ft runway."],
  "ap2-18": ["A photo labels the broad white blocks flanking the centerline as the exact place the wheels should touch. How would you correct the caption?","Label them aiming point markings. They give you a visual reference about 1,000 ft from the threshold. If you aim between them, the roundout normally carries you farther before touchdown.","AIM 2-3-3 · AFH 9"],
  "ap2-19": ["In a full touchdown zone pattern, you pass the aiming blocks. How many groups of two bars will you see on your left before the first single bar?","Two groups. Count along one side only. You’ll see two bars near 1,500 ft, two more near 2,000 ft and a single bar near 2,500 ft."],
  "ap2-20": ["Approaching over white arrows, a pilot plans to touch down halfway between the yellow demarcation bar and the white threshold bar. What needs to change?","Plan touchdown beyond the white bar. The yellow bar marks where the runway pavement starts. The arrows still lie short of the landing area in this direction."],
  "fg48-1": ["During rollout on Runway 5, white arrows point back toward you. With the whole runway open and no other restrictions, must you stop before them?","You can continue rolling there. Those arrows lead to the displaced threshold for Runway 23. They limit where an airplane approaching from that end can touch down."],
  "fg48-2": ["A runway ends with white arrows pointing back toward you, followed by yellow chevrons. With no other restrictions, where must normal rollout finish?","Finish before the first yellow chevron. The white arrows can be part of your rollout from this direction. The chevron area is unavailable even for taxiing."],
  "fg48-3": ["An old photo shows Runway 6. Today the numbers are gone and yellow Xs appear every 1,000 ft along the pavement. What likely happened?","The runway appears permanently closed. Repeated Xs along its length and removal of the runway numbers are the clues. Keep it out of your landing plan."],
  "ap2t-01": ["Runway 16 is 4,500 ft long with 3,900 ft of landing distance available. The aiming blocks sit 1,000 ft in. What distance should guide your landing plan?","Use 3,900 ft if current NOTAMs show no change. Compare that distance with what you need today, including a safety margin. The aiming blocks don’t take another 1,000 ft away.","AIM 2-3-3, 4-3-6, 5-1-1"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ap2/disp","rwymarks","White and yellow markings",["ap2-01"],{"type":"disp"}],
  ["ap2/types","rwymarks","Three runway marking layouts",["ap2-02"]],
  ["ap2/types","rwymarks","Precision runway markings",["ap2-03"],{"type":"prec"}],
  ["ap2/types","rwymarks","From visual to precision markings",["ap2-04"]],
  ["ap2/disp","rwymarks","Aiming past the threshold",["ap2-05"],{"initial":{"mark":"aim"}}],
  ["ap2/elem","rwymarks","Touchdown zone distances",["ap2-06","ap2-19"],{"initial":{"mark":"tdz"}}],
  ["ap2/elem","rwymarks","Fixed and width-coded stripes",["ap2-07"],{"initial":{"mark":"thresh","count":"fixed"}}],
  ["ap2/elem","rwymarks","Edge stripes",["ap2-08"],{"initial":{"mark":"side"}}],
  ["ap2/disp","rwymarks","The displaced threshold",["ap2-09"],{"initial":{"mark":"disp"}}],
  ["ap2/disp","rwymarks","The threshold bar",["ap2-10","ap2-20"],{"initial":{"mark":"bar"}}],
  ["ap2/disp","rwymarks","Yellow chevrons",["ap2-11","fg48-2"],{"initial":{"mark":"chev"}}],
  ["ap2/disp","rwymarks","The demarcation bar",["ap2-12"],{"initial":{"mark":"demarc"}}],
  ["gl16/hf","worked","A runway closure",["ap2-13"],{"initial":2}],
  ["ap2/types","rwymarks","Nonprecision runway markings",["ap2-15"],{"type":"nonprec"}],
  ["ap2/elem","rwymarks","Sixteen threshold stripes",["ap2-16"],{"initial":{"mark":"thresh","count":"16"}}],
  ["ap2/elem","rwymarks","Six threshold stripes",["ap2-17"],{"initial":{"mark":"thresh","count":"6"}}],
  ["ap2/elem","final-view","Aiming markings on final",["ap2-18"]],
  ["ap2/disp","worked","From the right",["fg48-1"],{"initial":1}],
  ["ap2/disp","worked","A displaced threshold on final",["ap2t-02"]],
];

applyPractice({ comparisons, entries, situations }, rev);
