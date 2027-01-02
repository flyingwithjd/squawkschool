import rev from "../lessons/rev/gl19.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "gl19-01": ["For a 2,550 lb 172S at 4,000 ft pressure altitude and 40°C, use 1,660 ft ground roll and 2,880 ft total over 50 ft. Which adds more to the total, dry grass alone (15% of ground roll) or a 2 kt tailwind alone (10% of total)?","The tailwind adds 10% of the total, or 288 ft. The grass affects the roll, so its allowance is 15% of 1,660 ft, or 249 ft. The smaller percentage adds 39 ft more.","172SPHAUS Figure 5-5"],
  "gl19-02": ["A normal-category 172S allows 120 lb in baggage area A, 50 lb in B and 120 lb total. You have 80 lb in A and 45 lb in B. Could you fix the loading by moving a bag between them?","You need to remove at least 5 lb from the compartment. A (area 1) and B (area 2) each pass, but moving a bag leaves 125 lb against a 120 lb combined limit. Recheck weight and balance.","172SPHAUS-04 p. 2-8"],
  "gl19-03": ["A conventional trainer’s stall table shows the same rounded speed at both CG limits. What recovery difference could those numbers conceal?","At the aft limit the nose has less tendency to drop, so reducing angle of attack can be harder. Matching stall speeds tell you little about the airplane’s restoring tendency in pitch."],
  "gl19-04": ["A trainer stalls at 53 KCAS wings level. At unchanged weight and configuration, how does 60 KCAS compare with stall speed in a coordinated level turn at 45° bank?","It’s about 3 knots below the estimated stall speed. Holding altitude at 45° bank takes about 1.41 G. Multiply 53 by the square root of 1.41 to get roughly 63 KCAS."],
  "gl19-05": ["A 172S shows no RPM drop on R during run-up. After shutdown, why could the propeller still be dangerous with the key in your pocket?","A broken left magneto ground lead could leave that magneto live even with the switch off. Moving the propeller could produce a spark. Stay clear and resolve the abnormal check before flight."],
  "gl19-06": ["A fuel-injected 172S still runs after ice blocks the intake filter. Where is the air coming from, and what happens to full-throttle power?","Suction opens a spring-loaded door that admits unfiltered air from inside the lower cowling. Expect about 10% less power at full throttle. Even without a carburetor, ice can restrict the air supply."],
  "gl19-07": ["Mild, moist air crosses frozen farm fields toward an airport. The ride is smooth, so why check the latest ceiling and visibility there?","Cooling from below makes the lowest air more stable and slows mixing. Moisture can collect near the surface. If the air cools to its dew point, advection fog or low stratus can form.","PHAK 12 · AWH 11, 18"],
  "gl19-08": ["At night in Class G, your airplane is 1,800 ft AGL at 7,500 ft MSL. With 4 SM flight visibility, can you pass 1,600 ft abeam of a cloud?","You’d be 400 ft too close. Above 1,200 ft AGL and below 10,000 ft MSL at night, 4 SM clears the 3 SM minimum, but you still need 2,000 ft horizontally."],
  "gl19-09": ["Approach replies “Aircraft calling, stand by” during a VFR flight in Charlie’s procedural outer area in Class E. How far may you continue toward the charted Class C shelf?","Stay outside Class C. Participation in the outer area is voluntary, but the generic reply hasn’t established the two-way contact needed before entering Charlie. Listen for your aircraft identification and follow any restrictions.","AIM 3-2-4 · 14 CFR 91.130(c)"],
  "gl19-10": ["You plan a due north track at 100 kt true airspeed with wind from 270° true at 20 kt. What heading and groundspeed should you expect?","About 348° true and 98 kt. Crab left so 20 kt of your airspeed cancels the eastward drift. The northward component is √(100² − 20²), about 98 kt."],
  "gl19-12": ["You park at a towered airport at 1605Z with a 1615Z arrival on your active VFR flight plan. What should you do, and when could a search begin?","Close the plan with Flight Service immediately and verify closure. Tower doesn’t automatically report your arrival for this purpose. Without word, search procedures normally start at 1645Z, 30 minutes after the filed ETA.","AIM 5-1-14, 6-2-6 · 14 CFR 91.153"],
  "gl19-13": ["You’re 1 NM horizontally from a DME antenna and 1 NM above it. What distance would an ideal receiver show?","About 1.4 NM. DME measures slant range along the diagonal of a right triangle. With both legs 1 NM long, that diagonal is √2 NM."],
  "gl19-14": ["A pilot uses a six-hour dosing interval to plan a flight 30 hours after the last dose of diphenhydramine. What did that calculation miss?","Five dosing intervals leave the pilot 30 hours short of the FAA’s 60-hour minimum for diphenhydramine. Postpone the flight and check the illness and all ingredients with an aviation medical examiner."],
  "gl19-15": ["After a delay, a pilot pushes a personal daylight cutoff back 20 minutes to avoid paying for another night away. How would you break that decision chain?","Keep the original cutoff and use a suitable earlier stop or stay overnight. Worry about the bill is changing the pilot’s judgment without adding a minute of daylight."],
  "gl19-16": ["As a private pilot, you invite three friends on your planned museum trip. With a $290 wet rental and a $30 landing fee, what can they pay together?","Up to $240. Your own reason to go supports a common purpose. Divide $320 by four people aboard. You must pay at least $80, and the wet rental already includes fuel."],
  "gl19-17": ["Two pilots passed unrestricted third-class medical exams on November 10, 2024, one at 39 and one at 40. When do their medicals expire for private flying?","The pilot examined at 39 is covered through November 30, 2029. The one examined at 40 is covered through November 30, 2026. Their respective 60 and 24 calendar months start in December."],
  "gl19-18": ["A private pilot logged three qualifying Skyhawk takeoffs and landings last week but no flight review or equivalent for 25 calendar months. Can they act as PIC with a passenger?","They need a flight review or qualifying alternative first. Recent takeoffs and landings can satisfy daytime passenger currency, but the separate flight review lasts 24 calendar months."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl5/perf","perf","Dry grass compared with a tailwind",["gl19-01"],{"initial":{"mode":"to","pa":4000,"t":40,"wind":-2,"grass":false,"rwy":3500,"open":true},"draft":{"held":{"total":3129,"name":"Takeoff · 4,000 ft PA · 40 °C · Calm · grass"}}}],
  ["gl5/calc","wb","A combined baggage limit",["gl19-02"],{"draft":{"problem":"sample","station":"bagB","values":{"rear":150,"bagA":80,"bagB":45}}}],
  ["gl3/stab","stability","Pitch stability",["gl19-03"]],
  ["gl5/stallchart","loadfactor","Stall speeds at 45° bank",["gl19-04"],{"initial":{"bank":45,"flaps":"up","hold":true}}],
  ["gl2/ignition","magcheck","Both magnetos firing on R",["gl19-05"],{"draft":{"fault":"nodrop","pos":"R","running":true,"log":{"R":0}}}],
  ["gl2/induct","carbice","The injected 172S air intake",["gl19-06"],{"initial":{"eng":"fi"}}],
  ["gl7/mass","experiment","Moist air over frozen ground",["gl19-07"],{"initial":{"source":2,"warm":0}}],
  ["gl10/wx","vfrmins","Night in Class G above 1,200 ft AGL",["gl19-08"],{"initial":{"space":"G","agl":"up","msl":"lower","time":"n"}}],
  ["gl10/classes","charlie-calls","From the outer area to the shelf",["gl19-09"],{"draft":{"leg":"arrival"}}],
  ["gl14/wind","windtri","Wind triangle",["gl19-10"]],
  ["rg3/fuel","worked","Daytime fuel reserve and extra margin",["gl19-11"]],
  ["gl14/fp","worked","Closing the plan after arrival",["gl19-12"],{"initial":2}],
  ["gl14/gps","dme","One mile across and one mile up",["gl19-13"],{"initial":{"leg":"in","distance":1,"height":1}}],
  ["gl17/alc","medicine","Check the diphenhydramine wait",["gl19-14"],{"initial":{"product":"first"}}],
  ["gl16/why","worked","A delay eats into daylight",["gl19-15"],{"initial":1}],
  ["gl11/priv","costshare","What your private certificate lets you do",["gl19-16"]],
  ["gl17/med","medexpiry","Two exams in November 2024",["gl19-17"],{"initial":{"year":2024,"month":10,"older":false}}],
  ["gl11/current","currency","Compare 24 and 25 months",["gl19-18"],{"initial":{"mode":"fr"}}],
];

applyPractice({ comparisons, entries, situations }, rev);
