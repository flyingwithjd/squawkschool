import rev from "../lessons/rev/rg1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "rg1-07": ["Your 172S solo endorsement and training are 40 days old. The school offers another 172S, and your logbook has no tail number restriction. Does the swap alone require a new §61.87(n) endorsement?","No, the endorsement covers the specified make and model","Yes, the endorsement follows the airplane used for training","The registration identifies one airplane. The solo endorsement specifies make and model. Check instructor and school restrictions, equipment differences and your readiness before switching.","14 CFR 61.87, 61.89"],
  "rg1-12": ["You’re planning a daytime solo. Flight and surface visibility are both 4 SM. The airspace permits it, but your instructor wrote “5 SM minimum” in your logbook. Which number sets your minimum today?","5 SM","3 SM","Meet every applicable minimum. The student day rule sets a 3 SM floor, and the instructor’s written 5 SM restriction is tighter. Four miles won’t do, even in the pattern.","14 CFR 61.89"],
  "rg1-19": ["You’ve practiced night takeoffs, approaches, landings and go-arounds with your instructor at the proposed solo airport. Your navigation lessons were in daylight. What’s missing for night solo?","Training in night navigation near that airport","A night cross-country to a second airport","Section 61.87(o) requires navigation training at night near the solo airport. You also need the night solo endorsement for that make and model from the instructor who gave the training within the preceding 90 days.","14 CFR 61.87(o)"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "rg1-02": ["A 17-year-old applying for a student pilot certificate speaks and understands English and can read weather reports. Which language skill still needs checking?","Check whether the applicant can write in English. All four skills count. If a medical condition prevents one, the FAA may impose operating limitations for safety."],
  "rg1-03": ["Your first Cessna 172 lesson toward a private certificate is Monday, and your first FAA medical exam is Friday. How does that affect dual instruction and solo?","Monday’s lesson can go ahead with the instructor acting as PIC. Before solo, you’ll need at least a third-class medical because BasicMed requires a prior FAA medical."],
  "rg1-04": ["A student passed a third-class medical exam at 31 on February 10, 2023. Does it normally cover a solo on leap day in 2028?","February 29, 2028, is the last day covered. An exam before age 40 normally gives 60 calendar months after the exam month, including that extra February day."],
  "rg1-05": ["You ace a self-study pre-solo quiz covering your airplane and airport. How does that score affect the required knowledge test?","You still need the test your authorized instructor administers. The instructor also reviews any missed answers with you at the end of the test before authorizing solo."],
  "rg1-06": ["Your pre-solo test asks about the rules and your airport. Its only airplane questions cover generic piston engines. What else should the test assess?","Include the flight characteristics and operating limits of the make and model you’ll solo. Low-speed handling and flap speed limits can differ even among similar trainers."],
  "rg1-07": ["You’ve trained in a Cessna 152 and a 172S. Your only solo endorsement names the 152. Can you use it for the 172S while it’s current?","The 172S needs its own make-and-model endorsement. Even with recent training in both airplanes, the instructor must verify proficiency and authorize solo in the model you’ll fly."],
  "rg1-08": ["A student training at a quiet strip has studied wake turbulence but received no flight training on avoiding it. Can that wait until after the first single-engine airplane solo?","Include it before solo. The student must receive and log flight training in avoiding wake turbulence, wind shear and collisions, even when the usual pattern is quiet."],
  "rg1-09": ["A student wants to fly alone to photograph homes for her real estate business. She’ll pay all expenses herself. Can she make that flight?","The student can’t act as PIC on that trip. Taking photos for her company furthers a business, even if she flies alone and pays every expense herself."],
  "rg1-10": ["Your airport reports 8 SM by day, but pilots in the practice area report 2½ SM in smoke. What does that mean for student solo practice there?","Postpone practice there. A solo student needs at least 3 SM by day. Good visibility at the airport can’t make up for poorer flight visibility in the practice area."],
  "rg1-11": ["An endorsed student plans a night solo with 6 SM flight visibility. As surface visibility improves from 4½ to 5 SM, when is the student visibility rule met?","Once surface visibility reaches 5 SM. At night, either figure below 5 SM rules out student solo. Check for stricter instructor or airspace limits too."],
  "rg1-12": ["Your instructor wrote “pattern only” in your solo endorsement. Does that cover a short solo trip to the practice area just outside the pattern?","The practice area is outside the written limit. Even a short local solo must stay within your instructor’s restrictions. Discuss expanding the area with your instructor first."],
  "rg1-13": ["Before a local solo, you put your student pilot certificate in an open side pocket within easy reach of your seat. Does that satisfy the carriage rule?","The certificate is readily accessible in the airplane, which meets the rule. Carrying it on your person works too. Keep your required photo ID and medical just as handy."],
  "rg1-14": ["A student leaves her only logbook at a fuel stop on a solo cross-country. With the return leg already endorsed, what must she do before departing?","Retrieve the logbook. The student must carry it throughout the solo cross-country as evidence of the endorsements, along with her student certificate and any other required records."],
  "rg1-15": ["On the ramp, a sheriff’s deputy makes a reasonable request to inspect your student pilot certificate and logbook. Must you wait for an FAA inspector?","Present the records to the deputy. Local law enforcement officers can make that request, as can state or federal officers, the FAA and authorized NTSB representatives."],
  "rg1-16": ["A student passed a third-class exam on her 40th birthday in April 2024. Can she still use that medical for solo on May 1, 2026?","The usual period ended April 30, 2026. She was already 40 on the exam date, so count 24 calendar months after the exam month."],
  "rg1-17": ["Two students turn 40 on July 15, 2026. One passes a third-class exam July 10 and the other July 20. How far apart are their normal expiration dates?","Three years apart. The first student was 39 at the exam and gets 60 calendar months, through July 2031. The second was 40 and gets 24, through July 2028."],
  "rg1-21": ["A 16-year-old student pilot doesn’t drive and has no passport. Would a current state photo ID card issued by Oregon work for solo?","A state-issued government photo ID qualifies. The card can establish identity even without driving privileges. Keep it on you or readily accessible in the airplane."],
  "rg1-22": ["You’re handing a rental back to the next pilot. Your medical certificate and the airplane’s registration are together in the seat pocket. Which goes with you?","Take your medical. It documents your qualification and goes with your pilot papers. The registration identifies the airplane and its owner, so leave it aboard."],
  "rg1-18": ["A school’s chief instructor has reviewed your 172S lessons but has never flown with you. Can the chief sign your first solo endorsement based on those records?","The signer must personally have given qualifying flight training within the 90 days before solo and verified proficiency in the 172S. Reviewing another instructor’s notes alone falls short."],
  "rg1-19": ["A student pursuing a private certificate trained at night at Pine Field and only by day at Oak Field. What’s needed for night solo at Oak?","Add night takeoffs, approaches, landings and go-arounds at Oak plus night navigation nearby. The make-and-model night solo endorsement must come from an instructor who gave the training within the preceding 90 days."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["gl17/med","medexpiry","Leap day on the medical calendar",["rg1-04"],{"initial":{"year":2023,"month":1,"older":false}}],
  ["gl11/presolo","worked","Who reviews the test?",["rg1-05"],{"initial":2}],
  ["gl11/presolo","worked","A different trainer on the test",["rg1-06"],{"initial":1}],
  ["rg1/solo","worked","Match the make and model",["rg1-07"],{"initial":1}],
  ["rg1/lim","mnemo","A business purpose",["rg1-09"],{"draft":{"bySet":{"limits":{"open":[false,false,false,true]}}}}],
  ["rg1/lim","mnemo","Day and night solo visibility",["rg1-10","rg1-11"],{"draft":{"bySet":{"limits":{"open":[false,false,false,false,false,true]}}}}],
  ["rg1/lim","mnemo","An instructor’s written limit",["rg1-12"],{"draft":{"bySet":{"limits":{"open":[false,false,false,false,false,false,false,true]}}}}],
  ["rg1/elig","mnemo","Carrying the pilot certificate",["rg1-13"],{"draft":{"bySet":{"pilotdocs":{"open":[true]}}}}],
  ["rg1/elig","mnemo","The logbook on a solo cross-country",["rg1-14"],{"draft":{"bySet":{"pilotdocs":{"open":[false,false,false,true]}}}}],
  ["gl17/med","medexpiry","The exam at age 40",["rg1-16"],{"initial":{"year":2024,"month":3,"older":true}}],
  ["gl17/med","medexpiry","Compare ages at the exam",["rg1-17"],{"initial":{"year":2026,"month":6,"older":false}}],
  ["rg1/elig","mnemo","Acceptable photo ID",["rg1-21"],{"draft":{"bySet":{"pilotdocs":{"open":[false,true]}}}}],
  ["rg1/elig","mnemo","The pilot’s medical certificate",["rg1-22"],{"draft":{"bySet":{"pilotdocs":{"open":[false,false,true]}}}}],
  ["rg1/solo","worked","Training and endorsement dates",["rg1-18"],{"initial":2}],
];

applyPractice({ comparisons, entries, situations }, rev);
