import rev from "../lessons/rev/ap1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ap1-01": ["A single runway points 004° magnetic in the direction of landing. Under standard runway numbering, what number should you expect?","36",null,"Round 004° to the nearest ten degrees. That’s north, numbered 36. Turn around and the opposite direction is 184°, numbered 18.","AIM 2-3-3"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "ap1-01": "36",
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ap1-03": ["A single runway points 128° true and 116° magnetic in your landing direction. What number would you expect to see on approach?","Expect Runway 12. Use the centerline’s magnetic direction as you approach. Round 116° to 120° and drop the last zero."],
  "ap1-05": ["Your arrival sketch shows the landing roll on Runway 31 heading southeast. Which way should the arrow point?","Point it northwest, about 310° magnetic. Add a zero to 31 to picture the direction of travel. A southeast arrow would fit Runway 13."],
  "ap1-06": ["An airport diagram shows Runway 13, but a student rounded its 135° magnetic alignment up to 14. How do you explain the difference?","Runway 13 is possible. Both 130° and 140° are exactly 5° away. At that midpoint either number can be assigned, so use the published designation."],
  "ap1-07": ["Two parallel runways run east and west. Approaching from the east for Runway 27R, which strip would you mark on a north-up diagram?","Mark the northern strip. Picture yourself facing west along the runway. Your right wing points north, so 27R is the upper strip on the diagram."],
  "ap1-09": ["Cleared for 31R, you’re on short final at 310° with 31C straight ahead. What does that tell you, and what should you do?","You’re aligned with the center runway. Go around and tell Tower. All three parallels can match 310°, so verify the R and the rightmost strip before landing.","AIM 2-3-3 · AFH 9"],
  "ap1-10": ["Both airports on your trip show an HS 1 circle. How would you find out whether the two locations pose the same risk?","Look up HS 1 for each airport in the airport diagrams section of the Chart Supplement. The number identifies a local spot. Its description explains the hazard."],
  "ap1-11": ["Your taxi route turns left at a hot spot where the centerline also continues straight toward a runway. What would you brief before moving?","Trace the clearance on the diagram. Read the hot spot description, identify the left turn and find the runway hold line. If you miss that turn, you’ll need to stop short."],
  "ap1-12": ["Tower calls “wind zero eight zero at one five.” The runway points 080° magnetic in your landing direction. What wind do you expect?","A 15 kt headwind. Tower reports where the wind comes from in magnetic degrees and gives the speed in knots. Here the wind blows straight toward you."],
  "ap1-16": ["The METAR and TAF both show 09010KT. Tower reports 080° at 10 kt. With 10° east variation, how well do the directions agree?","They match. Both coded wind groups use true north. Subtract the 10° east variation from 090° true to get 080° magnetic, the reference Tower uses."],
  "ap1-17": ["Runway 35 points 350° magnetic. Tower reports wind from 010° at 12 kt. Where will the wind come from relative to the runway?","Mostly ahead, with a crosswind from the right. On a compass, the short way from 350° to 010° runs clockwise through north. That’s only 20° off the runway."],
  "ap1-19": ["The wider of two parallel runways draws your eye first. How could the airport’s Arrival Alert Notice help you prepare for the narrower one?","Find the approach picture in the Chart Supplement’s Special Notices. Check which side the narrower runway occupies and how it’s marked. That gives you a way to catch a wrong-runway lineup."],
  "ap1-20": ["You’re stopped clear with permission to cross Runway 14 on Alpha. Ground reroutes you via Delta without mentioning 14. How should you handle the change?","Stay stopped and trace Delta on the diagram. Identify the new turns and hold points. If Delta crosses 14, get explicit clearance for that crossing. The earlier clearance specified Alpha.","ACS PA.II.D.S2, R3 · AIM 4-3-18"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ap1/num","compass","Runway numbers and headings",["ap1-01"]],
  ["ap1/num","compass","Runway heading of 087°",["ap1-02"],{"initial":{"heading":87}}],
  ["ap1/num","compass","A heading of 116°",["ap1-03"],{"initial":{"heading":116}}],
  ["ap1/num","compass","The other end of Runway 14",["ap1-04"],{"initial":{"heading":140}}],
  ["ap1/num","compass","Which way is Runway 31?",["ap1-05"],{"initial":{"heading":310}}],
  ["ap1/num","compass","Halfway between two numbers",["ap1-06"],{"initial":{"heading":135}}],
  ["ap1/par","compass","Which one is 27R?",["ap1-07"],{"draft":{"state":{"hdg":270,"par":"2","side":"R"}}}],
  ["ap1/par","compass","Identifying parallel runways",["ap1-08"]],
  ["ap1/par","compass","Three parallel runways",["ap1-09"],{"draft":{"state":{"hdg":310,"par":"3","side":"C"}}}],
  ["ap3/hs","hot-spots","Taxi hot spots",["ap1-10"],{"initial":{"spot":"circle"}}],
  ["ap3/hs","worked","A turn at a hot spot",["ap1-11"],{"initial":0}],
  ["ap1/num","compass","Lining up on 040°",["ap1-13"],{"initial":{"heading":40}}],
  ["ap1/num","compass","A heading check at 088°",["ap1-14"],{"initial":{"heading":88}}],
  ["ap1/num","compass","The other end of Runway 9",["ap1-15"],{"initial":{"heading":90}}],
  ["wx1/comp","xwind","Wind across north",["ap1-17"],{"rwy":350,"wind":10,"kt":12}],
  ["ap1/par","compass","Three parallel runways",["ap1-18"],{"initial":{"heading":270},"draft":{"state":{"par":"3","side":"C"}}}],
  ["ap3/hs","hot-spots","Arrival alert",["ap1-19"],{"initial":{"spot":"arrival","strip":"both"}}],
  ["gl4/incursion","taxi-change","A changed crossing clearance",["ap1-20"]],
];

applyPractice({ comparisons, entries, situations }, rev);
