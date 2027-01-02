import rev from "../lessons/rev/gl11.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl11-01": {
    "Part 61": "Use Part 61 to check whether you can act as pilot in command. Once that’s settled, open Part 91 for the flight itself. For example, §91.155 gives the basic VFR weather minimums.",
    "Part 43": "Part 43 covers maintenance and approval for return to service. To decide whether you can depart with a broken instrument, look in the operating rules in Part 91.",
    "Part 71": "Part 71 identifies airspace areas. To find out what you must do to fly in one, turn to Part 91. For example, §91.130 covers operations in Class C."
  },
  "gl11-02": {
    "14 CFR Part 91": "In the lower 48, Part 91 calls for position lights at sunset. You can have the lights on and still be logging day. Under §1.1, night begins when evening civil twilight ends.",
    "The Pilot/Controller Glossary": "The glossary repeats the U.S. definition. Part 1 establishes it. Section 1.1 counts night from the end of evening civil twilight to the start of morning civil twilight.",
    "The private airplane ACS": "The ACS tells you what an examiner can ask about night flying. For the logbook, use Part 1. Count from the end of evening civil twilight until morning civil twilight begins."
  },
  "gl11-03": {
    "The year indicated by the first two digits": "The 61 in AC 61-65 points you to Part 61 pilot certification. It stays the same through revisions. Look at the letter after 65 and check the FAA’s status listing.",
    "Which result appears first in the search": "An old PDF can still turn up first. Search the FAA’s circular list for 61-65, find the active entry and compare its revision letter and any changes with your copy."
  },
  "gl11-04": {
    "Amend a rule as soon as a new edition appears": "A revision can change the FAA’s example of how to comply while the rule stays exactly the same. Read the current regulation to see what you must do.",
    "Provide approval for a particular school’s syllabus": "A school can use circular guidance to build a syllabus. Approval is a separate FAA decision about that school’s particular course. Ask which approved course you’d be taking.",
    "Take the place of a required instructor endorsement": "A sample endorsement in a circular shows an instructor how to word the entry. You still need the authorized instructor to verify you meet the requirements and actually sign it."
  },
  "gl11-05": {
    "The Chart Supplement airport entry": "The Chart Supplement can tell you about local restrictions. For the choices ATC gives you, look up “cleared for the option” in the Pilot/Controller Glossary. They include both a touch-and-go and a full stop.",
    "The operating limitations in the POH": "The POH tells you what the airplane can do. To see what tower has authorized, open the Pilot/Controller Glossary. The option can even include a low approach without touching down."
  },
  "gl11-06": {
    "The endorsement guidance in AC 61-65": "AC 61-65 helps your instructor document readiness for the test. To see how the examiner will judge your short-field approach and touchdown, open Area IV, Task F in the private airplane ACS.",
    "Part 141’s training hour tables": "You could meet every hour requirement and still land long. For example, the private airplane ACS calls for a short-field touchdown on the specified point or within 200 ft beyond it. See PA.IV.F.S10.",
    "The chapters of the PHAK": "The handbook can explain why extra speed makes you float. The private airplane ACS gives the touchdown tolerance the examiner will use. Find Short-Field Approach and Landing in Area IV."
  },
  "gl11-07": {
    "The aircraft’s registered owner": "The owner or operator is responsible for maintaining the airplane. Once structural damage makes flight unsafe, the pilot in command must keep control and bring the flight to a safe end.",
    "The mechanic who signed the annual": "The annual records the airplane’s condition at inspection. The pilot in command has to judge its condition as the flight unfolds. With this unsafe structural problem, the pilot must discontinue the flight safely."
  },
  "gl11-08": {
    "The inspection date establishes airworthiness until the next inspection": "An annual records the airplane’s condition at inspection. The pilot in command has to assess it again today. A binding elevator puts pitch control in doubt. Stop and get maintenance help.",
    "The previous flight proves the condition is acceptable": "Yesterday’s pilot may have had full, free elevator travel. Today you felt it catch. Resolve that discrepancy with maintenance before flight, even if the airplane landed normally yesterday."
  },
  "gl11-09": {
    "Within 48 hours of every deviation": "The 48-hour deadline applies if ATC gives you emergency priority without a Part 91 Subpart B deviation and requests a report. Under §91.3, send a written report of your rule deviation only if the FAA asks.",
    "On arrival at the first airport with a tower": "Landing at a towered airport starts no reporting deadline here. Send the FAA a written account of the rule deviation if it asks. Notify ATC as soon as possible about any departure from a clearance or instruction."
  },
  "gl11-10": {
    "The school’s latest checklist for the same model and engine": "Two rentals with the same engine can have different approved modifications. Match this airplane’s placard to its approved manual, supplements and markings. Resolve the conflict before using the checklist.",
    "The performance chapter from a different airplane’s handbook": "A performance chart might show a flap setting used to measure landing distance. To find the speed limit, check this airplane’s approved limitations, supplements, markings and placards before flight.",
    "The mechanic’s last annual inspection entry and date": "The annual entry tells you when someone inspected the airplane. It can’t settle which flap speed applies. Compare the placard and markings with the approved manual and supplements for this aircraft before departure."
  },
  "gl11-11": {
    "14 CFR 91.103": "Section 91.103 puts preflight preparation on the pilot. Once you discover the failure, §91.213(d) gives the checks for taking off without an approved MEL, including how to handle the failed item.",
    "14 CFR 91.205(b)": "An instrument missing from the day VFR list can still be required by the airplane’s certification or a directive. Section 91.213(d) takes you through those checks and the remaining steps before flight."
  },
  "gl11-12": {
    "The day equipment list overrides the directive": "The day VFR list answers just one equipment question. Section 91.213(d) separately checks whether a directive requires the instrument to work. This directive does, so resolve the failure before departure.",
    "The pilot may placard it after a successful run-up": "A placard warns the next pilot about a failure. Even a normal run-up leaves the instrument inoperative. The directive requires it to work, which rules out this deferral."
  },
  "gl11-13": {
    "A placard and a signed plan to repair it at the annual": "A repair plan leaves today’s deactivation unfinished. Have an authorized person do and record the maintenance under Part 43. Mark the item “Inoperative” and have an appropriately rated pilot or maintenance person rule out a hazard.",
    "A hazard check and a note in the pilot’s flight log": "The hazard check matters. The deactivation here also requires a Part 43 maintenance entry in the aircraft records. Have an authorized person do and record the work, and mark the item “Inoperative” before takeoff."
  },
  "gl11-14": {
    "Yes. The flight ends during twilight.": "Twilight still counts as day for logging here. Position lights must already be on at sunset. The planned 19:45 finish puts you 15 minutes past the 19:30 requirement with a failed light. Delay the flight.",
    "Yes, with the anticollision lights on.": "Anticollision lights help others spot you. Position lights also show the airplane’s orientation and have their own use rule. This trip goes past 19:30 sunset, so resolve the failed position light before departure.",
    "No, because logged night starts at 19:30.": "The decision to stay on the ground is sound. Check which clock drove it. Position lights are required from 19:30 sunset, while logging night starts at 20:00 when evening civil twilight ends."
  },
  "gl11-15": {
    "Heading from a directional gyro": "Day VFR does require a magnetic direction indicator. The directional gyro appears in the IFR list. For fuel, even the day VFR rule calls for a quantity indication for each tank.",
    "Attitude from a gyro horizon": "You’ll find the gyro horizon under IFR in §91.205(d). For day VFR, paragraph (b) requires a fuel indication for each tank. A combined total could hide an empty tank.",
    "Rate of climb or descent": "An altimeter shows how high you are. A vertical speed indicator shows how fast that’s changing. The day VFR list calls for the altimeter and fuel quantity in each tank, without specifying a climb-rate indicator."
  },
  "gl11-16": {
    "An approval letter for any aircraft of this type": "Two operators can fly the same model under different conditions. Make sure the FAA letter aboard covers this aircraft and authorizes operation under the MEL you’re using.",
    "A printed master equipment list for the model": "The master list helps an operator develop a minimum equipment list. Printing it gives you no authority to fly with a defect. Look for the FAA letter aboard authorizing this aircraft’s MEL.",
    "The owner’s signed copy of the annual inspection": "The annual records an inspection. Today’s question is whether this flight can go with a known defect. You need the FAA letter aboard and must follow the conditions in both the letter and the MEL."
  },
  "gl11-17": {
    "The mechanic": "A properly authorized mechanic can perform and sign off an inspection. The owner or operator still has to make sure the work gets done, including the next inspection due under a recurring directive.",
    "The FAA": "The FAA issues the directive and specifies the required action. The owner or operator must check whether it applies to the installed equipment and see that the deadline is met.",
    "The last pilot to fly it": "The previous pilot can report a defect, and today’s pilot must judge whether flight is safe. The ongoing duty to maintain airworthiness stays with the owner or operator between flights."
  },
  "gl11-18": {
    "Overhauling a magneto": "Cleaning a spark plug can qualify as preventive work. Overhauling the magneto goes well beyond that. Appendix A(c)(17) specifically covers a straightforward landing-light bulb replacement.",
    "Replacing a wing spar": "The wing spar carries structural loads. Replacing it takes more authority than a private pilot certificate provides. A simple landing-light bulb change falls within the preventive work listed in Appendix A(c).",
    "Adjusting control cable tension": "Changing cable tension affects how the flight controls are rigged. Leave that adjustment to qualified maintenance personnel. A landing-light bulb replacement without complex assembly is listed as preventive maintenance."
  },
  "gl11-19": {
    "Aircraft model and serial number": "A model and serial number identify the airplane. Someone reading the entry also needs to know who approved the work and under what authority. Sign with your pilot certificate number and kind.",
    "The next flight review due date": "Your flight review belongs in your pilot records. In the aircraft’s maintenance record, add your certificate number and kind beside your signature. That signature approves only the work described."
  },
  "gl11-20": {
    "The bulb listing covers the entire job regardless of access": "Read the opening line of Appendix A(c) before the bulb entry. The restriction on complex assembly applies to the whole job, including the work needed to reach the lamp.",
    "A second private pilot may authorize the extra assembly work": "A second pilot can help spot a mistake, but two private certificates give neither pilot authority for complex assembly. Arrange qualified maintenance help before taking this installation apart.",
    "The job still qualifies if completed on the ground in one day": "A quick job can still involve complex assembly. The pilot privilege depends on what you have to take apart and put back together. This installation exceeds that privilege even if you finish before lunch."
  },
  "gl11-21": {
    "Annual inspection date, total time and mechanic’s certificate": "A recurring inspection can come due between annuals. Find the directive number, revision and compliance method in the status record, then compare its next due time and date with your whole trip.",
    "AD number, invoice date, labor hours and shop approval number": "Labor hours tell you how long the shop worked. For the next inspection, check the current AD record for the revision, how the shop complied and when the directive requires action again.",
    "Part serial number, its purchase date and overhaul interval": "The serial number helps identify whether the directive covers this part. An overhaul interval can run on a different schedule. Check the directive’s recorded compliance method and next due time and date."
  },
  "gl11-22": {
    "It is a manufacturer’s recommendation to consider.": "A manufacturer may supply the inspection instructions. When the FAA requires the inspection in an applicable directive, Part 39 makes it mandatory. Check which installed parts it covers and when the work is due.",
    "It is one suggested way to satisfy an annual inspection.": "An annual can be current while an inspection required by a directive is overdue. The FAA issued the directive as a rule to correct an unsafe condition. Follow its own inspection schedule."
  },
  "gl11-23": {
    "A manufacturer wants every owner to install a more efficient component": "A more efficient part may be worth buying. For a directive, the FAA needs a safety finding and reason to expect the same unsafe condition in other products of that design.",
    "A single airplane needs repair after accidental damage, with no shared unsafe condition": "One damaged airplane may need to stay grounded for repairs. A directive requires another finding too. The same unsafe condition must be likely to exist or develop in other aircraft of that design."
  },
  "gl11-24": {
    "Treat every recommended interval as mandatory under Part 39": "A bulletin can recommend an inspection interval without making it compulsory. See whether a separate directive or required limitation sets a deadline for your airplane, and consider the safety advice either way.",
    "Record it as a completed directive at the next inspection": "A bulletin raises a concern. It can’t tell you whether anyone has inspected your airplane. Review the advice now and check separately for an applicable directive and records of compliance."
  },
  "gl11-25": {
    "An instructor’s ferry endorsement": "An instructor’s endorsement can document pilot qualifications. The expired annual belongs to the airplane. To move it for maintenance, seek an FAA special flight permit and observe its limits.",
    "A mechanic’s written estimate": "A shop estimate describes the work ahead. Even if the mechanic considers a limited flight safe, you still need FAA authorization for that trip with the annual overdue.",
    "An approved ATC flight plan": "A controller can clear a route without knowing when the annual expired. For authority to move the airplane in this condition, get the special flight permit before departure."
  },
  "gl11-26": {
    "Flying to a base for maintenance": "If the airplane can fly safely, the FAA can issue a permit to get it to the shop. The purpose matters. The list excludes taking paying passengers sightseeing.",
    "Evacuating the airplane from danger": "Think of moving the airplane out of the path of an approaching storm while the flight can still be made safely. Evacuation from impending danger is listed. Paid sightseeing falls outside the permit purposes.",
    "Delivering the airplane for export": "Delivery and export both appear in §21.197. A paid sightseeing trip can’t qualify as a customer demonstration either. That provision covers new production aircraft that have passed production flight tests."
  },
  "gl11-27": {
    "A tire puncture with no further damage": "The NTSB excludes damage confined to a tire from substantial damage. An in-flight fire qualifies on the event alone. The operator must notify the NTSB immediately by the fastest available means, even after putting it out.",
    "A bird strike leaving only a skin dent": "A skin dent alone falls outside the NTSB definition of substantial damage. For an in-flight fire, the operator must use the quickest available way to notify the NTSB immediately. No damage estimate is needed.",
    "A go-around due to a gust on final": "A gust can make going around the safest choice. That maneuver alone triggers no immediate call. The NTSB specifically lists in-flight fire, so the operator must notify it immediately by the fastest available means."
  },
  "gl11-28": {
    "A dent limited to a removable wingtip": "Trace the damage inward. The rule excludes damage confined to the wingtip. If it reaches the spar and weakens it enough to need replacement, you’ve met the structural damage test.",
    "An expensive repair confined to a wheel": "The NTSB excludes damage limited to a wheel regardless of the repair bill. A weakened spar requiring replacement qualifies because the damage compromises the wing’s strength.",
    "A bent cowling with no underlying damage": "A bent cowling alone falls within an exclusion. Check what lies underneath before deciding. A wing spar weakened enough to need replacement affects structural strength and qualifies as substantial damage."
  },
  "gl11-29": {
    "48 hours, starting the day of injury": "An immediate admission meets the start-date requirement. Exactly 48 hours still falls short because the stay must exceed 48 hours. The 49-hour stay starting two days after injury meets both tests.",
    "72 hours, starting eight days after injury": "The 72 hours exceed the required 48. Admission eight days after injury misses the seven-day window, though. The 49-hour stay began just two days after injury and meets both conditions.",
    "36 hours, starting six days after injury": "Six days is soon enough for admission. The stay then has to last more than two full days. A 36-hour stay falls short, while 49 hours starting two days after injury qualifies."
  },
  "gl11-30": {
    "Within 24 hours of notification": "Immediate notification alerts investigators. The operator also has to send a written accident report within ten days. Count those days from the accident itself, regardless of when the call was made.",
    "Within 30 days of the accident": "The NTSB uses 30 days in its definition of a fatal injury. For the written accident report, the operator has ten days from the accident, even when everyone walked away safely.",
    "Only after a request from the NTSB": "For a listed incident, a written report is due on request. Here the event qualifies as an accident. The operator must file within ten days of the accident without waiting for a request."
  },
  "gl11-31": {
    "When the owner wants to get a head start on repairs": "Starting repairs can erase evidence of how the airplane struck the ground. Leave wreckage in place unless you need to free trapped or injured people, prevent further damage or protect the public from injury.",
    "When an adjuster wants to inspect it at another airport": "An adjuster’s request gives no authority to relocate wreckage. Preserve it in place unless rescue or protection requires moving it. When possible, document the original positions and impact marks first.",
    "Whenever the pilot needs to collect personal belongings": "A flight bag can wait. Move wreckage only as necessary to free trapped or injured people, prevent further damage or protect the public from injury. Leave the rest undisturbed."
  },
  "gl11-32": {
    "$25,000 for the hangar": "The repair estimate for other property has to exceed $25,000. Exactly $25,000 for the hangar reaches that figure. The $25,500 estimate goes over it and requires immediate NTSB notification.",
    "$31,000 for the wingtip": "The wingtip belongs to the airplane, and damage confined to the tip is excluded from substantial damage. Look at the hangar alone. A repair estimate of $25,500 exceeds the $25,000 threshold for immediate notification.",
    "$24,500 for the two together": "Separate the two repair bills. Only damage to other property counts toward this threshold. Even the combined $24,500 is below it. The $25,500 hangar estimate alone triggers immediate NTSB notification."
  },
  "gl11-33": {
    "20 hours": "In a standard single-engine course, 20 hours appears under flight training with an instructor. Go back to Appendix B, section 3. The airplane ground training minimum is 35 hours.",
    "40 hours": "Forty hours is the usual Part 61 minimum flight time for a private airplane rating. This Part 141 question asks about ground training. Appendix B calls for 35 hours on the ground.",
    "10 hours": "Ten hours is a familiar solo minimum on the usual Part 61 airplane path. For this approved course, keep separate totals. Appendix B sets 35 hours each for ground and flight training."
  },
  "gl11-34": {
    "The nearest towered airport": "The tower’s location doesn’t tell you which pattern or radio procedures you’ll use. Start at the runway where you’ll solo. The test must cover the satellite airport’s procedures and airspace rules.",
    "The airplane’s usual base": "A familiar home pattern can hide differences in traffic direction or nearby airspace. Your instructor must test you on the field proposed for solo, which here is the satellite airport."
  },
  "gl11-35": {
    "The instructor keeps the result for the next stage check": "That local restriction could affect your first trip around the pattern alone. Your instructor must go over the missed answer when the test ends, before authorizing solo. The next stage check could be too late.",
    "You independently read the relevant rule after the flight": "Explain the restriction to your instructor and show where it affects today’s flight. The required review happens together at the end of the test, before you fly solo.",
    "You retake the entire test at an FAA testing center": "Your authorized instructor administers the pre-solo test. A miss calls for a review of that answer together before solo authorization. There’s no testing-center retake requirement here."
  },
  "gl11c-01": {
    "Part 61, certification": "Part 61 helps you decide which time you can log. First get the general definition from §1.1. In an airplane, movement under its own power for the purpose of flight starts the clock.",
    "Part 91, operating rules": "Part 91 covers operating rules. Part 1 defines the interval. For an airplane, count from movement under its own power for flight until it comes to rest after landing.",
    "Part 43, maintenance": "A maintenance record may track time in service from liftoff to landing. Look up both terms in §1.1. Airplane flight time can include taxi under the airplane’s own power for flight."
  },
  "gl11c-02": {
    "VFR fuel reserves and minimum safe altitudes": "Fuel reserves and minimum safe altitudes are operating rules in Part 91. Part 71 points to the FAA order describing airspace areas, routes and reporting points.",
    "Pilot certificate privileges and training hours": "Part 61 helps you check whether you have the training for a privilege. The order incorporated in Part 71 answers a geographic question, such as where a particular Class C area begins."
  },
  "gl11c-03": {
    "14 CFR Part 61": "Part 61 gives requirements for the certificate you’re earning. Ask to see the specific course you’d enroll in. Part 141 covers the FAA’s approval of that course at that school.",
    "14 CFR Part 91": "You’ll use Part 91 to plan a training flight with either instructor. To check how the school gets its syllabus approved, open Part 141 and look at the course requirements.",
    "14 CFR Part 43": "Part 43 helps you check who can sign off work on the school’s trainer. Part 141 is where you’ll find the approval process for the instruction you receive in it."
  },
  "gl11c-04": {
    "Treat each recommendation as a binding regulation": "The AIM can put a recommended technique beside a mandatory operating rule. Follow the citation to the regulation and read who it covers before deciding what’s required.",
    "Assume the quoted rule is optional in VFR conditions": "Flying VFR still leaves you subject to applicable operating rules. For example, the cloud clearances described in the AIM come from §91.155. Check that rule for your airspace and altitude.",
    "Use the AIM in place of aircraft-specific limitations": "The AIM can explain how to fly a traffic pattern. Your approved limitations tell you how fast you can extend flaps in it. Check the regulation behind the guidance and your own airplane’s limits."
  },
  "gl11c-05": {
    "Airport diagram legend": "A diagram legend explains symbols for runways and taxiways. For words you heard on the frequency, open the Pilot/Controller Glossary. If the instruction is unclear during taxi, ask Ground immediately.",
    "Aircraft flight manual": "The flight manual explains the airplane you taxied. For the meaning of the controller’s words, look them up in the Pilot/Controller Glossary, the vocabulary pilots and controllers share.",
    "Private pilot ACS": "The ACS tells you which radio skills an examiner will evaluate. The Pilot/Controller Glossary gives the meaning of specific phrases, like “say again” when you need a transmission repeated."
  },
  "gl11c-06": {
    "Follow the print edition because the web copy may change": "A printed book preserves what the author saw on one date. Look up the full section in the eCFR, check how current it is and see which amendments apply on your flight date.",
    "Follow the edition the school used at your last check": "Your last check might have come before a rule change. Follow the citation to the regulation and compare the effective date with the day you plan to fly."
  },
  "gl11c-07": {
    "Treat the new revision letter as an amendment to the CFR": "A change from one letter to the next tells you the circular was revised. Open the CFR separately to see whether the requirement itself changed or the FAA offered new guidance.",
    "Apply the revision based on when you trained for your certificate": "A pilot trained years ago and one trained yesterday may face the same requirement today. Check the current rule, any approval that applies to your flight and the method the revised circular describes."
  },
  "gl11c-09": {
    "Leave in daylight and finish in night VFR conditions": "Good visibility after dark can still leave you outside the permit. Both daylight and VFR conditions must last through arrival. Find a departure time that allows for delays within the permit dates.",
    "Accept ATC flight following for the portion after dark": "Flight following can help you spot traffic. It leaves the daylight restriction intact. Reschedule the repair flight so you can reach the shop by day in VFR conditions.",
    "Get tower clearance to land at the shop after dark": "The tower can authorize you to use the runway. It can’t extend the daylight hours on your permit. Work backward from a daylight arrival and leave room for delays."
  },
  "gl11c-10": {
    "Treat the modification as ending the AD requirement": "The directive still identifies the installed part after the modification. If the specified inspection is now impossible, check for an FAA-approved alternative that covers this installation or obtain approval before using a substitute.",
    "Record the substitute method and send the request later": "A logbook entry shows what the shop did. Only FAA approval lets you rely on a different method to satisfy this directive. Confirm that approval and its conditions before using the substitute."
  },
  "gl11c-11": {
    "Which lesson number every school must use": "Two schools can teach crosswind landings in different lessons. Both can use the same ACS task to check what you can explain, which risks you recognize and how you handle the landing.",
    "How often to perform each aircraft inspection": "Find inspection intervals in the applicable rules, directives and aircraft records. The ACS shows what you’ll need to know, what risks to consider and how to demonstrate that you checked airworthiness."
  },
  "gl11c-12": {
    "Find the exact question and memorize the correct answer": "Several questions can test the same idea. PA.IV.B.K3 points to wind correction on approach and landing. Try explaining to your instructor what you’d change if the crosswind switched sides.",
    "Find your landing skill score within the practical test": "The K marks a knowledge topic. A skill element would have an S. Review wind correction on normal approaches and landings with your instructor, even though you passed.",
    "Find the required total of flight hours for that task": "The 3 identifies the third knowledge element in this task. Look up experience requirements separately. Take K3 to your instructor and talk through wind correction on approach and landing."
  },
  "gl11c-13": {
    "20:20 to 20:45": "At 20:20 you’re still 20 minutes short of the 20:40 cutoff. Only the last five minutes qualify as night. A 20:45 departure puts the whole 25-minute flight inside the window.",
    "05:40 to 06:05": "Split the flight at 05:50, when morning civil twilight begins. The first ten minutes count as night and the last fifteen as day. The 20:45 flight stays inside both boundaries.",
    "05:55 to 06:20": "At 05:55 morning civil twilight has already begun. You’re five minutes past the end of logging night, even if it looks dark. The 20:45 flight falls entirely after evening twilight and before morning twilight."
  },
  "gl11c-14": {
    "14 CFR Part 91": "Section 91.130 tells you when to establish two-way communication. To find the boundary that triggers the arrival rule, look for the airspace order incorporated in §71.1.",
    "14 CFR Part 61": "Part 61 helps establish what your certificate lets you do. The Class C boundaries are the same for pilots with different ratings. Part 71 incorporates the order describing them.",
    "14 CFR Part 43": "Part 43 can help you check who may repair the airplane’s radio. To see where Class C starts for your arrival, follow Part 71 to the FAA airspace order."
  },
  "gl11c-15": {
    "Personal lesson plans with no course approval": "An independent instructor can tailor a Part 61 plan to you. To identify a Part 141 course, ask to see the FAA-approved syllabus and the standards for passing each stage.",
    "An FAA schedule of identical lessons at every school": "The school develops the lesson sequence and submits its course for approval. Another Part 141 school can arrange its lessons differently. Both must check students against their approved stage standards."
  },
  "gl11c-16": {
    "Read back the most likely words and start the maneuver": "One missed digit can send you to a different altitude. Ask ATC immediately for the part you missed, such as “Say again altitude.” Get it clear before acting on it.",
    "Accept it, then look up the phrase in the glossary": "A glossary can explain a phrase later. It can’t recover a word you never heard. Ask the controller to repeat or clarify the missing part right away."
  },
  "gl11c-17": {
    "It lists proposals alongside current rules as if both apply": "A proposal tells you what might change. The eCFR shows the regulations as of its stated date. Check whether a later final rule has taken effect before applying the text.",
    "It contains only the edition in effect on January 1": "January 1 is the revision date for the annual Title 14 edition. The eCFR incorporates changes throughout the year. Check its “up to date as of” line and any later amendments.",
    "It covers advisory material in place of regulations": "An advisory circular can suggest a way to comply. The eCFR compiles the regulations themselves. Its date tells you how recently the text reflects amendments."
  },
  "gl11c-18": {
    "14 CFR 91.151, Fuel requirements for flight in VFR conditions": "Both headings mention VFR. Section 91.151 answers how much fuel you need. For cloud distances, use §91.155 and follow the Class E row for altitudes below 10,000 ft MSL.",
    "14 CFR 61.57, Recent flight experience": "Section 61.57 checks your recent flying experience. For Class E at 8,500 ft MSL, §91.155 gives the basic cloud distances of 500 ft below, 1,000 ft above and 2,000 ft horizontally."
  },
  "gl11c-19": {
    "Title 14, Part 103, section 91, paragraph (b)(1)": "Read left to right. The number before the decimal gives Part 91. Within it, section 103 covers preflight action. Then read paragraph (b) and its first item.",
    "Title 14, Part 91, section 103, revision B, change 1": "The parentheses take you deeper into the same rule. Find §91.103, read (b) for runway and distance information, then check which civil aircraft (1) covers.",
    "Title 14, Part 103, section 91, revision B, change 1": "Try finding the heading “Preflight action” under Part 91. It’s section 103. The letters and numbers in parentheses direct you to nested paragraphs, first (b), then (1)."
  },
  "gl11m-01": {
    "May 5, 2028": "The fifth is your anniversary, but this deadline runs by calendar month. A pass on any day in May 2026 gives you through May 31, 2028 to complete the practical test.",
    "April 30, 2028": "Count backward from a May 2028 practical test. Its preceding 24 months run from May 2026 through April 2028, so your May 5 pass still fits. Complete the test by May 31, 2028."
  },
  "gl11-36": {
    "Weather and fuel planning for a solo cross-country route": "Weather and fuel matter even if you stay in the pattern. The missing test topic is the airplane itself. Be ready to explain this make and model’s handling and limits, including flap speeds.",
    "Instrument departure procedures at the solo airport": "Departure procedures concern the airport. Now imagine changing trainers at that same field. The handling and limits could change, so the test must cover the make and model you’ll actually solo."
  },
  "gl11-37": {
    "Wait for ATC to confirm the distance on radar": "A pilot’s report that a collision hazard existed can establish a near midair without a measured distance. Once safe, tell Approach explicitly that you want to report a near midair collision.",
    "Let ATC treat your first comment as the report": "“That was close” could be a reaction or a request to report. ATC won’t assume which you meant. Say you want to report a near midair collision and describe the hazard you saw."
  },
  "gl11-38": {
    "Wait for the damage inspection": "An inspection can establish how much damage occurred. For immediate notification, the contact itself settles the question. Both operators must notify the NTSB immediately because the airplanes collided in flight.",
    "Report a near miss to ATC instead": "A near midair report alerts the FAA to a collision hazard. Here the wingtips actually touched. Each operator must notify the NTSB immediately, even if ATC already knows about the contact."
  },
  "gl11r-01": {
    "$135": "A $135 half share fits a pilot and one friend. Here three people share a lunch trip the pilot already planned. Divide the eligible $270 by three for the pilot’s $90 minimum.",
    "$180": "The two friends together could cover $180 on this shared trip. Each third of the $270 bill is $90. The pilot must pay at least one of those thirds.",
    "$270": "The pilot could pay it all. Since the pilot already planned this lunch flight, the friends can share the eligible costs. The pilot’s minimum is one third of the fuel and rental, or $90."
  },
  "gl11r-02": {
    "Oil, aircraft rental, insurance and fuel": "Leave the separate insurance charge off the shared bill. Oil, rental and fuel qualify, along with airport expenses such as landing fees. With two of you aboard, pay at least half of eligible costs.",
    "Fuel, landing fees, maintenance and oil": "A maintenance reserve may grow with every hour flown, but §61.113(c) leaves that charge with you. You can share fuel, oil, airport expenses and rental fees while paying at least your share.",
    "Pilot time, aircraft rental and tie-down fees": "A tie-down fee for this stop can count as an airport expense, and aircraft rental qualifies too. Charging for your time would pay you for piloting. Keep the split to eligible expenses."
  },
  "gl11r-03": {
    "Taking your supervisor along to that same meeting": "You both need to attend, but your supervisor would be a passenger. The exception can cover reimbursement for flying yourself to the meeting. It doesn’t cover the company paying you to carry a coworker.",
    "Picking up a colleague for a meeting you won’t attend": "Here the reason for your flight is to transport a colleague at company expense. For the exception, picture your own sales trip where you happen to fly yourself instead of driving.",
    "Flying a shipment of parts to your company’s other office": "An empty passenger seat doesn’t settle this one. The restriction covers company cargo too. Reimbursement can fit when you’re simply getting yourself to a sales meeting and flying is incidental to your job."
  },
  "gl11r-04": {
    "Using an online payment rather than collecting cash at the airport": "Collecting cash at the airport would leave the same public offer of rides. Who decides where to go? The customers do, and the pilot has no independent reason to make those trips.",
    "Dividing rental fees equally instead of charging by distance": "Rental fees can be shared on a qualifying trip. Splitting them evenly can’t fix a public offer to fly wherever a customer wants. Check both how the ride is offered and why the pilot is going.",
    "Offering to carry passengers without first owning the airplane": "A rented airplane can qualify for expense sharing. Even an owner would face the same problems here. Advertising rides to anyone is holding out, and the customers are creating trips solely for their own purposes."
  },
  "gl11r-05": {
    "March 10, 2028": "March 10 is the anniversary. The rule counts whole calendar months, so the exact day of the review drops out. The 24th month after March 2026 ends on March 31, 2028.",
    "March 10, 2027": "March 10, 2027 is only a year after the review. Count 24 calendar months after March 2026, then go to the end of that month. You’re covered through March 31, 2028.",
    "March 31, 2027": "Month-end is the right way to read this deadline. March 2027 is only 12 months after the review month. A flight review covers 24 calendar months, through March 31, 2028 in this case."
  },
  "gl11r-06": {
    "30 minutes on the ground and 60 in flight": "The hour in flight meets that minimum. You need another 30 minutes on the ground to reach a full hour there too. Plan to review the current Part 91 operating and flight rules.",
    "60 minutes on the ground and 30 in flight": "The hour on the ground meets that minimum. Allow at least an hour in flight too, so your instructor can assess the maneuvers and procedures selected for your review.",
    "30 minutes on the ground and 30 in flight": "Those two half hours add up to just one hour. Each part needs a full hour of its own. Allow more time if needed to complete the review satisfactorily."
  },
  "gl11r-07": {
    "Three full-stop landings in a 172 with the instructor flying all takeoffs": "Who flew the takeoffs? If your instructor flew them all, you have zero qualifying takeoffs. For daytime passengers in this 172, you can count three touch-and-goes when you alone fly both parts.",
    "Three takeoffs and three full-stop landings in a twin as sole manipulator": "A twin and a 172 belong to different airplane classes. For this single-engine landplane, count three takeoffs and three landings in that class as sole manipulator within 90 days. Touch-and-goes in the 172 qualify.",
    "One takeoff and one landing in a 172 during a satisfactory flight review": "A flight review can contribute to passenger currency. Even if you flew both maneuvers yourself, one takeoff and landing leaves you two short of each. The three touch-and-goes in the 172 cover both counts."
  },
  "gl11r-08": {
    "Full stops between 0505 and 0555": "Subtract an hour from 0600 sunrise. The night passenger window ends at 0500, so a full stop at 0505 is already late. The three takeoffs and full stops between 0400 and 0450 qualify.",
    "Touch-and-goes between 0400 and 0450": "The 0400 to 0450 session fits before the 0500 cutoff. Now check what happened after touchdown. For a 0430 passenger departure, all three qualifying landings must have ended at a full stop.",
    "Touch-and-goes between 0505 and 0555": "The last hour before sunrise falls outside this rule’s window, and rolling straight into another takeoff leaves you short of a full stop. Count the three takeoffs and full-stop landings between 0400 and 0450."
  },
  "gl11r-09": {
    "90 days": "Look back 90 days for the takeoffs and landings needed to carry passengers. Count forward 30 days from a permanent mailing address change to notify the FAA. That deadline matters even if you fly alone.",
    "10 days": "Updating the FAA on day ten is fine. You still have time under §61.60 if you missed that day. Notify the FAA within 30 days of the permanent mailing address change.",
    "60 days": "By day 60 you’d already be unable to exercise your certificate privileges without notice. Use the FAA’s online address update or send written notice within 30 days, even if your mail is forwarded."
  },
  "gl11r-10": {
    "Remove the violation finding from the FAA record": "The FAA can still find a violation based on other evidence. When all the waiver conditions are met, the benefit is relief from a civil penalty or certificate suspension. The finding can stand.",
    "Satisfy a separate NTSB reporting duty for the event": "A NASA filing can qualify you for a waiver of a penalty or suspension even if a violation is found. The operator still has to notify the NTSB directly whenever its rules require it.",
    "Exclude independent evidence from an FAA investigation": "An ATC recording exists independently of your NASA report. The FAA can use that recording to establish a violation and still waive the civil penalty or suspension if you qualify."
  },
  "gl11r-11": {
    "The pilot filed a safety report last year": "The five-year check concerns a qualifying violation finding in an FAA enforcement action. A prior voluntary report alone leaves that question open. An aircraft accident rules out the waiver all by itself.",
    "ATC recorded the pilot’s radio transmissions": "An ATC recording could establish a violation independently. The FAA may still waive a sanction when all conditions are met. An accident is one of the events the policy excludes."
  },
  "gl11t-01": {
    "Approve the work as owner with a flight instructor as witness": "Ownership helps establish who may do the work. An instructor watching can’t give a student the privilege to approve it. Have an authorized person inspect the work and record approval for return to service before flying.",
    "Sign the return to service as the only pilot flying the trainer": "Even if you’re the only pilot, this trainer needs approval for return to service. Signing off your own work under the pilot provision requires at least a private certificate here. Arrange an authorized inspection, approval and record entry."
  },
  "gl11t-02": {
    "You’d land with 3 hours left before it’s due": "You have three hours left right now. The next action is due at 1,342 + 100 = 1,442 hours in service. Your planned landing at 1,443 would be an hour late. Have the work done before this trip.",
    "You’d have 9 hours left under a 10-hour extension": "The travel allowance covers reaching a place for a 100-hour inspection. This directive has its own deadline at 1,442 hours. Four hours from 1,439 takes you to 1,443, one hour over. Resolve it before flying this trip."
  },
  "gl11t-03": {
    "The FAA may use the recording only if the pilot files late": "Filing on time is one condition for a possible penalty waiver. Even with a timely report, the FAA can use an independent ATC recording to establish what happened.",
    "The FAA must discard the recording once NASA accepts the report": "ATC made its recording independently of anything you told NASA. The general protection for your report and information derived from it leaves that separate evidence available to the FAA."
  },
  "gl11t-04": {
    "Submit a written report to the NTSB within ten days": "Ten days applies to a written accident report. The flight control malfunction is a listed incident requiring immediate NTSB notification by the fastest available means. File a written incident report if the NTSB requests it.",
    "Wait for NASA to decide whether to refer it to the NTSB": "The passenger can volunteer information to NASA. The operator has a separate duty the moment a flight control malfunctions. Notify the NTSB immediately by the fastest available means, even after a safe landing."
  },
  "gl11t-05": {
    "43, 91, 61": "Part 43 covers the maintenance signature, the second check here. Start with your solo privileges under Part 61, check the repair under Part 43 and finish with operating rules under Part 91.",
    "91, 61, 43": "Checking weather minimums in Part 91 comes last in this sequence. First check your solo privileges in Part 61 and the approval for return to service in Part 43."
  },
  "gl11t-06": {
    "The minimum hours from the approved school syllabus alone": "The logbook can tell you how much practice you’ve had. Ask your instructor to compare your last few touchdowns with the landing standard and choose the skill to work on next.",
    "The student’s overall score on the knowledge test": "A high written score can go with a long landing. Have your instructor watch your approach speed and touchdown point, compare them with the task standards and plan the next attempt together."
  },
  "gl11t-07": {
    "Count it as the test if your score and date are saved": "Saving a score shows what you practiced. Your authorized instructor must still administer the pre-solo test and review any missed answers with you at the end before authorizing solo.",
    "Use a passenger briefing in place of the instructor’s test": "A passenger briefing explains safety procedures to someone riding along. You’ll be alone. Your instructor must test your knowledge of the rules, local airport and airplane and review any missed answers before solo."
  }
};

export default applyFeedback(notes, rev);
