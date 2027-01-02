import rev from "../lessons/rev/rg2.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "rg2-02": ["An immediate emergency forced you off an assigned heading. You have control and can use the radio. What does §91.123(c) require now?","Notify ATC of the deviation as soon as possible","Notify ATC if the controller asks about the turn","ATC needs to know your new path. A written FAA report of a Part 91 deviation, if requested, is a separate task.","14 CFR 91.3, 91.123(c)"],
  "rg2-03": ["The airworthiness certificate is legible at the cabin entrance. The current U.S. registration certificate is in a closed folder in the cockpit. Does the registration also have to be displayed?","No, carrying the registration aboard satisfies this part","Yes, both certificates must be visible at the entrance","Check both. The cabin or cockpit entrance display rule applies to the airworthiness certificate. Registration has a carriage requirement.","14 CFR 91.203"],
  "rg2-07": ["Your trainer’s annual inspection was approved February 29, 2024. A 100-hour inspection was recorded in November 2024, with no new annual. What’s the last day covered by the annual?","February 28, 2025",null,"Count 12 calendar months from the annual. A 100-hour entry by itself doesn’t reset that clock. The last covered day here is February 28, 2025.","14 CFR 91.409(a)"],
  "rg2-08": ["A school provides the trainer and paid instructor. Its 100-hour inspection was done 3 hours late under the allowance to reach the inspection shop. How many more hours in service until the next one is due?","97 hours",null,"The allowance is for reaching an inspection location. Count those 3 hours against the next interval, so 100 − 3 leaves 97. It doesn’t extend ordinary lesson time.","14 CFR 91.409(b)"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {
  "rg2-07": [{"label":"Month (MM)","value":2,"min":1,"max":12,"digits":2,"error":"Enter a month from 01 to 12."},{"label":"Day (DD)","value":28,"min":1,"max":31,"digits":2,"error":"Enter a day from 01 to 31."},{"label":"Year","value":2025,"min":1000,"max":9999,"digits":4,"error":"Use the four-digit year."}],
  "rg2-08": [{"label":"Hours remaining","value":97}],
};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "rg2-02": ["An engine failure forces an immediate descent below the altitude ATC cleared you to maintain. The frequency is busy. As PIC, how do you handle the clearance?","Take the necessary action immediately. Limit any Part 91 deviation to what the emergency requires. Notify ATC as soon as possible and obtain an amended clearance.","14 CFR 91.3, 91.123 · AIM 4-4-10"],
  "rg2-03": ["At the cabin entrance, the airworthiness certificate faces the wall. Does placing it at the door satisfy the display rule?","Turn it outward so passengers or crew can read it at the entrance. The display rule covers both location and legibility."],
  "rg2-04": ["A U.S. airplane with an optional radio normally flies and communicates only domestically. How would adding a landing in Canada affect station licensing?","Verify that an FCC aircraft station license covers the flight. The domestic exception requires both domestic flights and domestic communications. The landing in Canada makes this trip international."],
  "rg2-05": ["A student checking the O in ARROW closes the approved flight manual after reading the limitations. Where else in the airplane should the student look?","Check the required markings and placards too. A red line on an instrument or a posted baggage limit can impose an operating restriction you must follow."],
  "rg2-06": ["A rental’s registration certificate and maintenance logbooks are in the office. After checking inspections, which must you take aboard if there’s no temporary registration authority?","Take the current registration certificate. The owner or operator must keep the maintenance records, but the logbooks normally stay on the ground after you check them."],
  "rg2-07": ["A trainer flew just nine hours after its annual approval on October 2, 2025. On the usual annual program, is that inspection current on November 1, 2026?","It expired October 31, 2026. Count 12 calendar months after the inspection month. Even an airplane sitting in a hangar uses up that time."],
  "rg2-08": ["Your paid instructor usually teaches in your airplane but will bring her own trainer tomorrow. Both use standard annual inspections. What additional check does that trigger?","Check the 100-hour requirement. Providing both the airplane and paid instruction triggers it. An approved annual or 100-hour inspection within the preceding 100 hours in service can satisfy it."],
  "rg2-10": ["A rental passed its annual last week. The last transponder test and inspection took place December 8, 2024. Can you use that transponder VFR on January 2, 2027?","The test covered use through December 31, 2026. The 24-calendar-month interval applies even under VFR, and a routine annual alone doesn’t renew it. Arrange the required check before use."],
  "rg2-11": ["A required ELT passed inspection in June 2025, and its battery label shows replacement due in 2028. What needs checking before a July 2026 trip?","Verify a newer ELT inspection. The June inspection covered only through June 30, 2026. The 12-calendar-month inspection includes the controls and crash sensor, so battery life alone can’t establish compliance."],
  "rg2-12": ["The altimeter system inspection is 25 months old. Can a pilot fly IFR in controlled airspace on a cloudless day using that inspection?","That inspection is overdue for this flight. IFR in controlled airspace requires testing within the preceding 24 calendar months, even in clear weather."],
  "rg2m-01": ["An airplane has optional air conditioning. The manufacturer’s brochure lists cooling capacity. Where would you check for approved restrictions on using it during takeoff?","Find the approved flight manual supplement matching that installation. Optional equipment can add operating limits or procedures beyond those in the basic airplane manual."],
  "rg2-13": ["During preflight a renter finds an overdue airworthiness directive that applies to the airplane. Who is responsible for compliance, and what must the renter do as PIC?","The owner or operator is primarily responsible for maintaining airworthiness, including directive compliance. The PIC must decline this flight until the overdue requirement is resolved and the airplane is safe.","14 CFR 39.7, 91.403(a), 91.7"],
  "rg2-14": ["After an emergency deviation from a Part 91 rule, the airport manager asks for a written account. What does §91.3 require if the FAA hasn’t asked?","The airport manager’s request creates no reporting duty under §91.3. If the FAA requests a report, send the FAA a written account of the deviation."],
  "rg2-15": ["During a lesson, a mechanical failure makes the airplane unairworthy, though it’s still controllable. May the PIC finish the planned maneuvers?","Stop the maneuvers and plan a safe landing. The PIC must discontinue the flight when an unairworthy mechanical condition develops, even if the airplane remains controllable."],
  "rg2-16": ["A father gives his daughter a U.S. airplane, transferring ownership without payment. Can she fly it on his registration if the printed expiration is two years away?","Ownership changed, so the old registration ended. Verify new registration or valid temporary authority before flight. The airworthiness certificate transfers with the airplane."],
  "rg2-17": ["The club substitutes an identical model with lighter seats. Can you reuse yesterday’s loading worksheet if the people, fuel and bags are unchanged?","Redo the calculation with the replacement airplane’s current empty weight and moment. Different installed equipment can change the starting weight and center of gravity before anyone boards.","PHAK 9, 10"],
  "rg2-18": ["The required flight manual supplement for a trainer’s auxiliary tanks is filed in the office. Which ARROW check catches the missing pages in the only manual aboard?","O for operating limitations. Restore the applicable approved supplement to the onboard manual before flight. The installation can impose limits missing from the original manual."],
  "rg2-21": ["A club has FAA registration for every airplane and plans international flights. Which agency can license its aircraft radio stations as a fleet?","The Federal Communications Commission (FCC) can license stations individually or by fleet. FAA registration identifies the aircraft and its owner but doesn’t provide that radio authority."],
  "rg2-22": ["A club calendar flags September 2028 for a U.S. airplane first registered on September 6, 2025. What normal expiration date should the club verify?","September 30, 2032. Count seven years from the end of the issue month. An ownership transfer could end that registration before the printed date."],
  "rg2-23": ["The records confirm current altimeter and transponder tests. Before flying IFR in controlled airspace, what other systems should you look for under §91.411?","Verify the static pressure and automatic pressure altitude reporting systems. Both belong in the 24-calendar-month check with the altimeter. A transponder test alone doesn’t establish that coverage."],
  "rg2-19": ["A school supplies a 172S and paid primary instruction. A VFR lesson expands from within 30 NM to 65 NM from departure. What changes for ELT and 100-hour checks?","The school provides both airplane and instruction, so the 100-hour rule applies either way. Beyond 50 NM the local training exception ends. Verify a current ELT inspection and battery status."],
  "rg2-20": ["An IFR pilot adds a VOR approach. The last receiver check passed 31 days ago and no approved alternative procedure applies. Can that check support the approach?","A fresh satisfactory check is needed before using VOR navigation under IFR. Count 30 days, even across a month boundary. Record the date, place and bearing error, then sign the entry."],
  "rg2t-01": ["The previous pilot reports a smooth landing, but you find a cracked main gear leg before departure. As PIC, can you accept the airplane?","Keep it grounded and report the crack for evaluation and repair. As PIC you must determine whether the airplane is safe now. The last landing can’t establish that."],
  "rg2t-02": ["A new tablet mount completely hides a required operating-limit placard. The owner can quote it from memory. What has to happen before flight?","Restore a clear view of the required placard in its specified location. A memorized limit won’t help the next pilot find the warning."],
  "rg2t-03": ["A trainer’s annual expired yesterday. Its routine 100-hour inspection was approved last week. Can the school use it for today’s lesson on the standard annual program?","The lesson must wait. A 100-hour entry alone leaves the annual deadline unchanged. A properly completed and recorded annual can satisfy both requirements."],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["rg2/pic","worked","An immediate emergency turn",["rg2-02"],{"initial":2}],
  ["gl1/papers","certs","Where to display the certificate",["rg2-03"],{"draft":{"paper":0,"field":6}}],
  ["gl1/papers","certs","International radio licensing",["rg2-04"],{"draft":{"paper":2,"field":1}}],
  ["gl1/papers","certs","Markings and placards",["rg2-05"],{"draft":{"paper":3,"field":2}}],
  ["gl1/papers","airworthy","A document left at the office",["rg2-06"],{"draft":{"index":5}}],
  ["rg2/insp","worked","The first day after the annual expires",["rg2-07"],{"initial":1}],
  ["gl1/papers","airworthy","Who supplies the airplane?",["rg2-08"],{"draft":{"index":0,"owner":true}}],
  ["rg2/insp","worked","The next 100-hour inspection",["rg2-09"],{"initial":3}],
  ["gl1/papers","airworthy","Check the transponder date",["rg2-10"],{"draft":{"index":4}}],
  ["gl1/papers","airworthy","ELT inspection and battery dates",["rg2-11"],{"draft":{"index":6}}],
  ["rg2/insp","mnemo","Altimeter system checks for IFR",["rg2-12"],{"draft":{"bySet":{"av1ate":{"open":[false,false,false,true]}}}}],
  ["gl1/poh","pohtabs","Find the supplement",["rg2m-01"],{"draft":{"sel":8}}],
  ["gl11/pic","pic-condition","An overdue airworthiness directive",["rg2-13"],{"draft":{"binds":false,"overdue":true}}],
  ["gl11/pic","emergency-report","When a report is required",["rg2-14"],{"draft":{"priority":false,"requested":false}}],
  ["gl1/papers","certs","A change of ownership",["rg2-16"],{"draft":{"paper":1,"field":2}}],
  ["gl1/papers","certs","Updated weight and balance records",["rg2-17"],{"draft":{"paper":4,"field":3}}],
  ["gl1/papers","certs","Operating limits for this installation",["rg2-18"],{"draft":{"paper":3,"field":0}}],
  ["gl1/papers","certs","The aircraft station license",["rg2-21"],{"draft":{"paper":2,"field":1}}],
  ["gl1/papers","certs","Registration dates",["rg2-22"],{"draft":{"paper":1,"field":4}}],
  ["rg2/insp","mnemo","Altimetry and transponder tests",["rg2-23"],{"draft":{"bySet":{"av1ate":{"open":[false,false,false,true,true]}}}}],
  ["rg2/insp","mnemo","The 100-hour and ELT inspections",["rg2-19"],{"draft":{"bySet":{"av1ate":{"open":[false,false,true,false,false,true]}}}}],
  ["rg2/insp","mnemo","The VOR receiver check",["rg2-20"],{"draft":{"bySet":{"av1ate":{"open":[false,true]}}}}],
  ["rg2/pic","worked","A new problem before flight",["rg2t-01"],{"initial":1}],
  ["rg2/docs","mnemo","Required placards",["rg2t-02"],{"draft":{"bySet":{"arrow":{"open":[false,false,false,true]}}}}],
  ["gl1/papers","airworthy","An annual and a 100-hour entry",["rg2t-03"],{"draft":{"index":2}}],
];

applyPractice({ comparisons, entries, situations }, rev);
