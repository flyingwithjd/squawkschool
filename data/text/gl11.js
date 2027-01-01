import { regulationUrl } from "../source-links.js?v=026efb1c50";
// GL11 lesson text · Regulations. Sources: PHAK Ch 1; 14 CFR Parts 1, 21 (21.197), 39, 43, 61, 71, 91, 141; 49 CFR 830; FAA-S-ACS-6C.
export default {
  sections: [
    { id: "system", label: "The rule book · PHAK 1", title: "Where the aviation rules live",
      first: { more: "Rule numbers and the sources behind them", text: `You can have the right certificate and still be unable to make the flight today. Check <strong>Part 61</strong> for the pilot’s qualifications and <strong>Part 91</strong> for the operating rules, including weather minimums. Read the whole section that applies to your situation.` },
      body: `<p>A friend hands you last year’s rule book. Check the <strong>rule in effect for your flight</strong>. Start with the <a href="https://www.ecfr.gov/current/title-14" target="_blank" rel="noopener">current Title 14</a> in the electronic Code of Federal Regulations ([[eCFR]]). Pilots often call the aviation rules the [[FARs|FAR]]. Check effective dates and amendments. For formal legal research, use the official CFR and Federal Register. <span class="src">eCFR</span></p>
<p><strong>Try 14 CFR 91.103(b)(1).</strong> In Title 14, find Part 91 and open §91.103, “Preflight action.” The opening sentence gives the pilot in command a duty to learn all available information about the flight. Now look for who each paragraph covers.</p>
<ul><li>Flying under instrument flight rules or leaving the vicinity of an airport? Paragraph (a) includes weather reports and forecasts, fuel requirements, alternatives if you can’t finish the flight and any known traffic delays ATC has told you about.</li>
<li>Paragraph (b) applies to <strong>any</strong> flight. Even for a few trips around the pattern, check runway lengths and takeoff and landing distances.</li>
<li>For a civil aircraft required to have an approved flight manual containing that distance data, (b)(1) points you to the manual. For other civil aircraft, (b)(2) calls for reliable performance data for your airplane. Account for airport elevation, runway slope, gross weight, wind and temperature. <span class="src">14 CFR 91.103</span></li></ul>
<p>Reading just the first list could make you think a local flight gets a free pass. Read the opening sentence, the relevant paragraph and any exceptions together.</p>`,
      body2: `<h3>Where would you start?</h3><ul>
<li><strong>Part 1</strong> defines [[night]] from the end of evening civil twilight to the beginning of morning civil twilight. Use the Air Almanac times converted to local time. A specific rule can set its own window. <span class="src">14 CFR 1.1</span></li>
<li><strong>Part 43</strong> covers who may perform maintenance, how to record it and who may approve the aircraft for return to service.</li>
<li><strong>Part 61</strong> covers pilot eligibility, training, privileges, limits and solo requirements.</li>
<li><strong>Part 71</strong> incorporates the FAA’s airspace designations, routes and reporting points by reference. <span class="src">14 CFR 71.1</span></li>
<li><strong>Part 91</strong> gives the operating rules. For flight visibility and [[cloud clearance]], open <a href="${regulationUrl("91.155")}" target="_blank" rel="noopener">14 CFR §91.155, “Basic VFR weather minimums”</a>. In paragraph (a), find your airspace and altitude. Check both how far you can see and how far you must stay from clouds. <span class="src">14 CFR 91.155(a)</span></li>
<li><strong>Part 141</strong> covers certificated pilot schools and their approved courses.</li>
<li><strong>49 CFR Part 830</strong> is a different title. Check it for accident and incident notification to the NTSB.</li></ul>
<h3>Finding the right source</h3>
<p><strong>Unclear clearance?</strong> Ask ATC for clarification immediately. When studying, use the Aeronautical Information Manual (AIM) for procedures and the Pilot/Controller Glossary for expressions such as “say again.” <span class="src">14 CFR 91.123(a) · P/CG</span></p>
<p><strong>Need a method or an example?</strong> Check an advisory circular (AC). In AC 61-65, 61 points to pilot certification and 65 is the sequence number. A suffix identifies a revision. Check the FAA listing for its status. Publishing a circular does not amend the regulation. <span class="src">AC 61-65 · FAA Order 1320.46D</span></p>
<p><strong>Why did the airplane do that?</strong> For example, the [[PHAK]] explains how vortices form behind a lifting wing. The [[AFH]] applies that idea to takeoff. The AIM also covers landing behind a larger airplane. Try <a href="/lesson/gl3/vortex">following the wake</a>, then <a href="/lesson/wx3/wake">choosing where to touch down</a>. <span class="src">PHAK 5 · AFH 6 · AIM 7-4</span></p>
<p><strong>Studying a missed topic?</strong> The Airman Certification Standards organize tasks by knowledge (K), risk management (R) and skills (S). Try a code from a knowledge test report in the <a href="/acs">topic finder</a>. <span class="src">FAA-S-ACS-6C</span></p>
<p><strong>Who can help?</strong> For a certification or airworthiness question, contact your local <a href="https://www.faa.gov/about/office_org/field_offices/fsdo" target="_blank" rel="noopener">Flight Standards District Office</a> ([[FSDO]]). For a safety seminar or refresher, look for the FAA Safety Team ([[FAASTeam]]) and its Safety Program Airmen Notification System. <span class="src">PHAK 1</span></p>
<details class="worked"><summary>Why are safety oversight and airline pricing different jobs?</summary><p>Early transcontinental air mail needed dependable routes, beacons and landing fields. The Air Commerce Act of 1926 brought federal oversight including pilot and mechanic certification. The Federal Aviation Act of 1958 created the Federal Aviation Agency. It became today’s Administration within the Department of Transportation in 1967.</p><p>The 1978 Airline Deregulation Act reduced federal economic control of airlines. It left safety oversight in place. The 1981 controllers’ strike showed how a shortage of controllers could limit the capacity of the entire system. <span class="src">PHAK 1</span></p></details>`,
      viz: { type: "worked", opts: { example: "gl11/system" } },
      kdr: { k: "Part 61 covers pilot qualifications. Part 91 covers operating rules, including basic VFR weather minimums.", d: "Compare paragraphs (a) and (b) of §91.103. Which runway checks still apply to a few laps in the pattern?", r: "An old rule book can miss an amendment. Check which version applies on your flight date.", codes: ["PA.I.A.K1", "PA.I.A.K2"] } },
    { id: "pic", label: "PIC and the airplane · 14 CFR 91.3, 91.7, 91.9", title: "Pilot in command responsibilities",
      first: {more:"Responsibility before and during flight",text:`The annual was signed off yesterday. Today the elevator sticks during your control check. Would you take off?</p><p><strong>Stop and get the problem evaluated.</strong> The inspection tells you about the airplane then. The [[pilot in command|PIC]] has to decide whether it’s safe now. That responsibility continues in the air, including when you need to act immediately in an emergency. <span class="src">14 CFR 91.3, 91.7</span>`},
      body: `<p><strong>Airworthy has two parts.</strong> Does this aircraft conform to its approved type design, including approved changes? Is it in condition for safe operation? The annual inspection can be current and the elevator can still bind. Check the records for each applicable [[airworthiness directive|AD]] too. A smooth engine run cannot tell you that a required inspection is current. <span class="src">14 CFR 3.5, 91.7</span></p>
<p>The owner or operator is responsible for maintaining airworthiness. As [[PIC]], you have final authority and responsibility for the operation. Check the airplane and its records. Follow the applicable approved flight manual, supplements, markings and placards. If a mechanical, electrical or structural problem makes the aircraft unairworthy in flight, discontinue the flight safely. <span class="src">14 CFR 91.3, 91.7, 91.9, 91.403</span></p>
<h3>Emergency authority</h3>
<p><strong>In the air.</strong> If an in-flight emergency requires immediate action, the PIC can deviate from a Part 91 rule only as far as the emergency requires. If you depart from an ATC clearance or instruction, tell ATC as soon as possible and obtain an amended clearance as appropriate. <span class="src">14 CFR 91.3(b), 91.123(c) · AIM 4-4-10</span></p>
<p><strong>Afterward.</strong> If you used emergency authority to deviate from a Part 91 rule, send a written report if the FAA requests it. Did ATC give you emergency priority without a deviation from Part 91’s general flight rules (Subpart B)? If ATC requests a report, send a detailed report to that facility’s manager within 48 hours of the emergency. A separate <a href="/lesson/gl11/ntsb">NTSB notification</a> may be required immediately. <span class="src">14 CFR 91.3(c), 91.123(d) · AIM 4-4-10 · 49 CFR 830.5</span></p>`,
      viz: [{type:"pic-condition"},{type:"emergency-report"}],
      kdr: { k: "An airworthy airplane conforms to its approved type design, including approved changes, and is safe to operate.", d: "The elevator moves freely. What could the airworthiness directive records still tell you about this airplane?", r: "If the elevator binds, stop the check and get maintenance help, even with a fresh annual.", codes: ["PA.I.B.K1e", "PA.II.A.K2"] } },
    { id: "inop", label: "Inoperative equipment · 14 CFR 91.213", title: "Flying with inoperative equipment",
      first: { more:"Equipment lists and deferred repairs", text:`You find a failed position light before a day VFR trip. Does daylight settle it? You need the exact airplane, the planned operation and the time you’ll finish.</p><p>An approved minimum equipment list ([[MEL]]) with its authorization gives aircraft-specific conditions. Our small piston trainer has no approved MEL. Use §91.213(d) and stop at any requirement you cannot rule out. <span class="src">14 CFR 91.213</span>` },
      body: `<p><strong>Check four sources.</strong> If the airplane has no approved minimum equipment list (MEL), first establish that it qualifies for §91.213(d). For an eligible small piston trainer, check whether the failed item appears in any of these places.</p>
<ol><li>Day VFR items required by its certification rules.</li><li>Items marked required on the airplane’s equipment list or required by its Kinds of Operations Equipment List ([[KOEL]]) for your operation.</li><li>Items required for the flight under §91.205 or another Part 91 rule.</li><li>Items an applicable [[airworthiness directive|AD]] requires to work.</li></ol>
<p><strong>Two tanks, one total?</strong> An overall fuel reading can hide an empty tank. For day VFR in a powered aircraft with a standard U.S. airworthiness certificate, the pilot needs an indication of fuel quantity in <em>each</em> tank. <span class="src">14 CFR 91.205(b)(9)</span></p>
<p>Could you depart with a broken landing light? Section 91.205(c) requires one electric landing light for night VFR when the airplane is operated for hire. On a daytime trip, check the certification rules, aircraft lists and airworthiness directives too. In the Cessna 172S Nav III handbook, check Section 2 for limitations and the <a href="/lesson/gl2/koel">equipment list by kind of operation</a>. Compare Section 6, supplements and the airplane’s current records to confirm what’s installed. <span class="src">14 CFR 91.213(d) · C172S POH 2, 6</span></p>
<p><strong>Even if the item is optional for this flight, you still need to act.</strong> Work with your instructor and maintenance personnel to choose one of two paths.</p>
<ul><li><strong>Remove it.</strong> Have the item removed, its cockpit control placarded and the work recorded under §43.9.</li>
<li><strong>Deactivate it.</strong> Have the item deactivated and marked “Inoperative.” If that takes maintenance, Part 43 governs both the work and the record.</li></ul>
<p>Either way, a certificated, appropriately rated pilot or maintenance person must determine the item poses no hazard to the airplane. At the next required inspection, the owner or operator must have the item repaired, replaced, removed or inspected. If it stays inoperative, have it checked at each required inspection for any effect on safe operation. <span class="src">14 CFR 91.213(d)(3), (4), 91.405(c) · AC 91-67A</span></p>
<p><strong>Covering a broken clock with tape?</strong> Hiding the dial won’t tell you whether the flight requires the clock or whether the failure creates a hazard. Work through every check. For IFR, §91.205(d) includes a clock showing hours, minutes and seconds with a sweeping second hand or a digital display. <span class="src">14 CFR 91.205, 91.213</span></p>
<h3>What if you come back late?</h3>
<p>In the lower 48, operating with a failed position light becomes a problem at <strong>sunset</strong>, even before the end of evening civil twilight. Plan through shutdown. A midday departure time can hide a requirement that matters on the return. <span class="src">14 CFR 1.1, 91.205, 91.209</span></p>`,
      viz: [{type:"inopflow"}, {type:"sunset-light"}],
      body2: `<p class="note"><strong>With an approved MEL.</strong> Check your aircraft’s approved list and keep the FAA letter of authorization aboard. Verify the defect is in the records available to you. Follow all applicable conditions, procedures and limitations. A list for a similar airplane gives no authority to dispatch this one. <span class="src">14 CFR 91.213(a)</span></p>`,
      kdr: { k: "Check the airplane’s certification rules even if the day VFR equipment list leaves an item out.", d: "You find a failed position light at preflight. With sunset at 19:30 in the lower 48, compare parking at 18:45 and 19:45.", r: "A placard alone won’t satisfy §91.213(d). Check removal or deactivation, required records and the hazard determination.", codes: ["PA.I.B.K3a", "PA.I.B.K3b", "PA.I.B.K3c", "PA.I.B.K3d", "PA.I.B.S3", "PA.I.B.R1"] } },
    { id: "maint", label: "Maintenance · 14 CFR 43, 91.403, 91.417", title: "Maintenance responsibilities and records",
      first: {more:"Pilot privileges, records and modifications",text:`The landing light is working again. A private pilot says, “I changed it.” What else would you want to see?</p><p>Ask what the job involved, whether the person could do it and who approved the return to service. Look for that approval in the maintenance records. The owner or operator remains responsible for keeping the airplane airworthy. <span class="src">14 CFR 43.3, 43.7, 91.403, 91.407</span>`},
      body: `<p><strong>Record what was done.</strong> For routine work, describe it or refer to acceptable data. Include the completion date and, if different from the signer, the name of whoever did the work. The person approving it signs with certificate number and kind. The signature approves just that work. Suppose the mechanic who replaced a nose tire records the job, date and certificate details but leaves the signature blank. The entry still lacks approval. Required inspections have their own entry requirements. <span class="src">14 CFR 43.9, 43.11</span></p>
<h3>Who can sign it off?</h3>
<p>Take a standard-category trainer operated privately under Part 91. Changing a landing gear tire, replacing a landing-light bulb or cleaning a spark plug can qualify as [[preventive maintenance|Preventive maintenance]] if there’s no complex assembly. Check Part 43 Appendix A(c), applicable maintenance instructions, tools and your competence. If the scope is unclear, get qualified help before starting.</p>
<ul><li><strong>Do the work.</strong> Under §43.3(g), a Part 61 pilot other than a sport pilot can perform eligible preventive maintenance on an airplane they own or operate that isn’t used under Part 121, 129 or 135. Confirm permission with the owner or school.</li>
<li><strong>Approve it.</strong> A student pilot meeting those conditions can do the work but cannot sign the trainer back into service on a student certificate alone. Arrange for an authorized person to inspect and approve the work. The pilot privilege to approve your own qualifying work on this trainer requires at least a private pilot certificate.</li></ul>
<p>Sport pilot privileges under these sections are specific to aircraft they own or operate with a special airworthiness certificate in the light-sport category. <span class="src">14 CFR 43.3(g), 43.7(f), (h), 43.13 · Part 43 App. A(c) · FAA McCreary interpretation, 2018</span></p>
<h3>Follow the airplane’s records</h3>
<p>Check the current inspection status, total time, life-limited parts and applicable airworthiness directives. For each directive, check the number, revision date and method of compliance. For recurring actions find the next required time and date. These status records go with the aircraft when sold. <span class="src">14 CFR 91.417</span></p>
<p><strong>“We do part of the annual every month.”</strong> Ask to see the inspection program. For a progressive inspection program the owner or operator must submit a written request to the responsible FAA Flight Standards office. Look for a formal schedule, qualified supervision and a complete inspection within each 12 calendar months. Scattered shop visits can’t establish that. <span class="src">14 CFR 91.409(d)</span></p>
<details class="worked"><summary>Does the label on a new GPS approve its installation?</summary>
<p>A Technical Standard Order ([[TSO]]) sets a performance standard for an article. A TSO authorization alone doesn’t approve it for installation in this airplane. A supplemental type certificate ([[STC]]) approves a change to a type design. Check applicability, permission to use the STC and the actual alteration records. Review any new limitations, loading data, placards, flight manual supplements and instructions for continued airworthiness. <span class="src">14 CFR 21.113, 21.601, 91.403 · PHAK 9</span></p>
<p>Major repairs and alterations generally require [[Form 337]]. Keep applicable major alteration forms with the permanent records. A fuel tank installed under Part 43 in a passenger or baggage compartment also requires a copy aboard. <span class="src">14 CFR 91.417 · Part 43 App. B</span></p></details>
<details class="worked"><summary>Can a passenger come along on the first flight back?</summary>
<p>Start with approval for return to service and the record entry. If work may have appreciably changed flight characteristics or substantially affected in-flight operation, an appropriately rated pilot with at least a private certificate must fly an operational check and log it in the aircraft records before carrying anyone beyond crew. The flight check can be omitted if ground tests or inspection conclusively rule out those effects. <span class="src">14 CFR 91.407</span></p></details>`,
      viz: [{ type: "experiment", opts: { id: "logbook" } }, {type:"maintenance"}],
      kdr: { k: "A routine maintenance signature approves only the work described in that entry.", d: "A mechanic records “Replaced nose tire,” the date, certificate number and kind. What else does the mechanic need to add to approve the work?", r: "You may qualify to change a bulb, but a student certificate alone won’t let you sign this trainer back into service.", codes: ["PA.I.B.K2", "PA.I.B.K1b"] } },
    { id: "ad", label: "ADs and special flight permits · 14 CFR 39, 21.197", title: "Airworthiness directives and ferry permits",
      first: {more:"Applicability, compliance and ferry flights",text:`The annual was last week. An inspection is due in 2½ hours. Both can be true. An [[airworthiness directive|AD]] can have a clock all its own, and the part it covers may have come from another airplane.</p><p>Match the installed part to the directive first. Compare the last qualifying action with the entire planned flight. Include a margin for a diversion. <span class="src">14 CFR 39.7, 91.417</span>`},
      body: `<p><strong>What’s installed?</strong> Match the airframe, engine, propeller and appliances against the applicability language in the current directives. A model suffix, serial range or installed part can change the answer. A modification doesn’t automatically remove an identified product from an AD. If it affects how you can comply, seek FAA approval of an alternative method of compliance ([[AMOC]]). A pending request changes nothing. <span class="src">14 CFR 39.15, 39.17, 39.19</span></p>
<p>An [[AD]] is an enforceable FAA rule addressing an unsafe condition that exists in a product and is likely to exist or develop in others of the same type design. The directive spells out the required actions or limits. A Special Airworthiness Information Bulletin ([[SAIB]]) alerts you to a concern and recommends action. Read it and check separately for mandatory requirements. <span class="src">14 CFR 39.3, 39.5, 39.7, 39.11 · PHAK 7</span></p>
<h3>Ask when it comes due again.</h3>
<p>Suppose a fictional airworthiness directive covers model <code>FM-4A</code>, serial numbers 541 through 600. <code>FM-4A</code> serial 600 qualifies. <code>FM-4A</code> serial 601 and <code>FM-4B</code> serial 600 do not. Check both parts of the identification before using an inspection entry.</p>
<p>In a separate example, an AD requires a repeat inspection every 50 hours in service. The last qualifying action was at 1,405 hours in service, so the next is due at 1,455. At 1,452.5 you have 2.5 hours remaining. A three-hour flight would put you half an hour over. The limited travel allowance for a 100-hour inspection doesn’t extend this AD.</p>
<p>Read the actual time basis, the recorded compliance method and any terminating action that ends the repeats. For maintenance records, [[time in service|Time in service]] runs from liftoff to the next landing. A meter may count differently. <span class="src">14 CFR 1.1, 39.7, 91.409, 91.417(a)(2)(v)</span></p>
<h3>Can it fly to the shop?</h3>
<p>A [[special flight permit|Special flight permit]] can authorize a limited flight in an aircraft that falls short of airworthiness requirements but is capable of safe flight under the proposed conditions. Check whether an AD restricts the flight. Apply to the FAA, arrange the inspections or tests needed to confirm the airplane can make this flight safely, and follow the permit limitations. A repair appointment by itself gives no authority to depart. <span class="src">14 CFR 21.197, 21.199, 39.23</span></p>
<details class="worked"><summary>What else can a permit cover?</summary><p>Purposes include delivery, export, storage, production flight tests and evacuation from danger. Customer demonstration flights under this provision are limited to new production aircraft that passed production flight tests. Separate provisions can cover extra weight for a qualifying extended-range flight. <span class="src">14 CFR 21.197</span></p></details>`,
      viz: [{type:"experiment",opts:{id:"directive"}},{type:"ad-parts"}],
      kdr: { k: "A recurring airworthiness directive can come due between annuals. Count from the last action that satisfied it.", d: "A recurring AD inspection is due in 2.5 hours of time in service. How much margin would two hours in the air leave?", r: "The travel allowance for a 100-hour inspection won’t buy extra time on this directive.", codes: ["PA.I.B.K1c", "PA.I.B.K1d"] } },
    { id: "ntsb", label: "NTSB reporting · 49 CFR 830", title: "NTSB accident and incident reporting",
      first: {more:"Find the trigger, make the call and preserve the evidence",text:`A cabin fire goes out in flight. Everyone walks away. Do you still have to call? <strong>Yes.</strong> The operator must notify the National Transportation Safety Board ([[NTSB]]) immediately. An in-flight fire is on its list even if the damage is minor.</p><p>Now suppose the fire weakened the wing spar enough to require replacement. The immediate call stays the same. What changes is the written report. <span class="src">49 CFR 830.2, 830.5, 830.15</span>`},
      body: `<h3>Who calls, and when?</h3>
<p><strong>The operator</strong> is the person who causes or authorizes the flight. That could be an owner or renter. For an accident, a listed serious incident or an overdue aircraft believed to have had an accident, notify the nearest NTSB office immediately by the fastest available means. Call the 24-hour NTSB Response Operations Center at <strong>844-373-9922</strong>. See the <a href="https://www.ntsb.gov/Pages/aviationreport.aspx" target="_blank" rel="noopener">NTSB reporting instructions</a>. Don’t delay to collect every detail.</p>
<details class="worked"><summary>What should I be ready to tell them?</summary>
<p>Give what you know. Identify the aircraft, nationality and registration, owner, operator and pilot in command. Include the time, date, departure point, intended destination and position relative to a recognizable landmark. Describe what happened, weather, damage, people aboard, deaths, serious injuries and any hazardous articles carried. <span class="src">49 CFR 830.6</span></p></details>
<h3>Is it an accident?</h3>
<p>For a crewed airplane, consider an event associated with operation from boarding with intent to fly until everyone who boarded to fly has left. A fatal or [[serious injury|Serious injury]] to anyone, or [[substantial damage|Substantial damage]] to the airplane, makes it an [[aircraft accident|Aircraft accident]]. An injury is fatal under this rule if it causes death within 30 days of the accident.</p>
<details class="worked"><summary>Check the injury and the structure</summary>
<p><strong>Injury.</strong> Hospitalization for more than 48 hours beginning within seven days qualifies. So do internal organ injury, severe bleeding, nerve, muscle or tendon damage, and fractures except simple fractures of fingers, toes or nose. Count second- or third-degree burns or burns affecting more than 5% of the body. Each test stands on its own. A broken wrist qualifies even if the passenger goes home that day.</p>
<p><strong>Damage.</strong> Look for an adverse effect on strength, performance or flight characteristics that normally calls for major repair or replacement of the affected component. A buckled spar is different from a scuffed wingtip. Hidden damage needs qualified assessment.</p>
<p>Specific exclusions include failure of or damage confined to a single engine, bent fairings or cowling, skin dents, small punctures of skin or fabric, ground damage to propeller or rotor blades, and damage limited to gear, wheels, tires, flaps, engine accessories, brakes or wingtips. An exclusion says nothing about whether the airplane is safe to fly. <span class="src">49 CFR 830.2</span></p></details>
<h3>Check the incident list too</h3>
<p>Even if there’s no accident, notify immediately for a flight control system malfunction or failure, an in-flight collision or an in-flight fire. The same applies if illness or injury keeps a required flight crewmember from performing normal flight duties.</p>
<p>Other triggers include losing all or part of a propeller blade unless caused solely by ground contact, or losing all information on more than half the specified cockpit displays. Flickering alone doesn’t meet that test. Check the <a href="https://www.ecfr.gov/current/title-49/section-830.5" target="_blank" rel="noopener">full §830.5 list</a> for the exact conditions.</p>
<p><strong>What did the wing hit?</strong> For property other than the airplane, the threshold is <strong>more than $25,000</strong>. Use the lesser applicable amount, the estimated repair cost including parts and labor or the fair market value in a total loss. A wingtip can escape serious damage and still do enough damage to a hangar to trigger the call. <span class="src">49 CFR 830.5(a)(6)</span></p>
<h3>What happens after the call?</h3>
<p>Protect people first. For a reportable event preserve wreckage, cargo, mail and records, including recordings, as far as possible. Before NTSB custody, disturb the scene only as necessary to free trapped or injured people, prevent further wreckage damage or protect the public. If possible, photograph, sketch and note the original positions, condition and impact marks before moving anything. Retain event records until the Board authorizes otherwise. <span class="src">49 CFR 830.10</span></p>
<p>The operator must file a written report with the nearest NTSB field office within <strong>10 days of an accident</strong>, or after seven days if an overdue airplane is still missing. For a listed incident alone, file only if an authorized NTSB representative asks. Follow the investigator’s filing instructions. Each crewmember attaches a factual statement or submits it as soon as physically able. A <a href="/lesson/gl11/asrs">voluntary NASA report</a> serves a separate purpose. <span class="src">49 CFR 830.15</span></p>`,
      viz: [{type:"worked",opts:{example:"gl11/ntsb"}},{type:"hangar-damage"}],
      kdr: { k: "The operator must notify the NTSB immediately after an accident or a listed serious incident.", d: "An in-flight cabin fire injures nobody. How does the written reporting duty differ for minor lining damage versus a weakened wing spar needing replacement?", r: "Waiting for a repair estimate can delay a required call. An in-flight fire alone triggers immediate notification.", codes: ["PA.I.A.K1", "PA.III.A.K8"] } },
    { id: "course", label: "Part 141 and the ACS · 14 CFR 141 App. B", title: "Part 141 and the ACS",
      body: `<p>Your instructor schedules a progress check on crosswind landings. Where can you find what counts as a good one?</p>
<p><strong>Ask which course you’re in.</strong> The FAA approves each Part 141 course outline separately. A school can offer other training too. In an approved course, the syllabus sets the objectives, lessons, completion standards, stage checks and end-of-course tests. Under the usual Part 61 route, your instructor can choose the sequence. <span class="src">14 CFR 141.53, 141.55</span></p>
<p><strong>The Airman Certification Standards</strong> (ACS) describe what to know, what risks to manage and what to demonstrate for certification. A designated pilot examiner ([[DPE]]) or FAA inspector uses the applicable standards on a typical [[checkride]]. <span class="src">14 CFR 141.55 · FAA-S-ACS-6C</span></p>`,
      viz: {type:"worked",opts:{example:"gl11/course"}},
      body2: `<h3>Follow a missed question</h3>
<p>Try <a href="/acs/PA.IV.B.K3"><code>PA.IV.B.K3</code></a> in the topic finder. <code>PA</code> means private airplane, <code>IV</code> covers takeoffs, landings and go-arounds, <code>B</code> is the normal approach and landing, and <code>K3</code> is knowledge of wind correction. On final for Runway 18, a wind from your left pushes the airplane right of centerline if the nose points down the runway. Open the <a href="/lesson/fl8/xwind">crosswind lesson</a> and sketch how you’d correct for wind from each side.</p>
<p>Find Area <code>IV</code>, Task B in the <a href="https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf#page=27" target="_blank" rel="noopener">FAA’s airplane ACS</a>. If your crosswind limit is 10 kt including gusts and a gust brings 14 kt across the runway, explain why you’d go around. In suitable wind, ask your instructor to watch your correction through rollout. A code gives you a topic to practice. It won’t tell you exactly which question you missed. <span class="src">FAA-S-ACS-6C</span></p>
<h3>Choosing a program</h3>
<p>For a single-engine airplane, compare the usual Part 61 and Part 141 minimums. Under §61.109(a), the 40 hours of flight time include at least 20 hours of training with an instructor and 10 hours solo. Part 141 Appendix B calls for at least 35 hours of flight training and 35 hours of ground training. Check which approved course and credit rules apply. Meeting a minimum doesn’t establish proficiency. <span class="src">14 CFR 61.109(a), 141.55 · Part 141 Appendix B §§ 3–6</span></p>
<p>Ask what a student who keeps missing the same wind correction would do next. Look for a new explanation, a chance to try it and a standard to measure against. Ask how often you can book an instructor and aircraft together and what a typical graduate spends including test fees.</p>
<h3>Timing the knowledge test</h3>
<p>On the usual private pilot path, document ground training or home study, get your instructor’s endorsement and check testing ID requirements. Work back from the practical test. A knowledge test passed on May 5, 2026 ordinarily covers a practical test completed through May 31, 2028. June 1 is outside that 24-calendar-month window. <span class="src">14 CFR 61.35, 61.39, 61.103, 61.105</span></p>
<p>Take the report to your instructor. Even with a passing score you need to show you understand any missed subjects. The examiner will cover those deficiencies. Squawk School scores track study. Your instructor or approved school handles credit, signoffs and endorsements. <span class="src">14 CFR 61.39(a)(6) · FAA-S-ACS-6C</span></p>`,
      kdr: { k: "The syllabus organizes training. The ACS sets the test standards.", d: "For PA.IV.B.K3, sketch the drift on final with wind from the left. Now reverse the wind.", r: "A passing score can hide a gap. Explain each missed subject to your instructor before the practical test.", codes: ["PA.I.A.K1"] } },
    { id: "presolo", label: "Pre-solo knowledge test · 14 CFR 61.87(b)", title: "Pre-solo knowledge test",
      body: `<p>Before your first solo, your authorized instructor gives you a knowledge test. It covers the applicable rules in Parts 61 and 91, the <strong>airspace and procedures at the proposed solo airport</strong> and the flight characteristics and operating limitations of the aircraft make and model you’ll fly.</p>
<p>At the end of the test, your instructor must review <strong>every missed answer</strong> with you before authorizing solo. Suppose Runway 9 uses left traffic at Lake Field and right traffic at Mill Field. Landing east, you’d fly downwind north of the runway at Lake and south of it at Mill. Check the published pattern before you go. <span class="src">14 CFR 61.87(b)</span></p>`,
      viz: {type:"worked",opts:{example:"gl11/presolo"}},
      body2: `<h3>Brief your actual flight</h3>
<p>Open the <a href="/presolo">pre-solo worksheet</a>. Enter the airport and trainer. Use the current sectional, Chart Supplement, notices, aircraft handbook and your logbook. Trace the taxi route and pattern with your instructor. Flag anything you still need to verify. You can print your notes and take them to the airport.</p>
<p>The untimed 30-question practice test uses a sample trainer. Only your authorized instructor can administer the required test. Solo also requires the applicable training, demonstrated proficiency and endorsements. Check each restriction in your logbook. <span class="src">14 CFR 61.87, 61.89</span></p>`,
      kdr: { k: "Your instructor’s pre-solo test connects the rules to the proposed airport and the airplane’s make and model.", d: "Runway 9 uses left traffic at Lake Field and right traffic at Mill Field. Landing east, which field puts downwind south of the runway?", r: "Matching runway numbers can hide opposite traffic patterns. Check the published direction for each field.", codes: ["PA.I.A.K1"] } },
      { id: "asrs", label: "NASA ASRS · 14 CFR 91.25 · AC 00-46F", title: "When to file a NASA safety report",
      first: {more:"Protect the evidence, check your obligations and keep the receipt",text:`You turn toward the wrong taxiway, stop and clarify with ground. No harm done. Then a second airplane makes the same turn. What would help the next crew?</p><p>Describe the instruction, what you expected, where the sign was hard to see and how you caught the error. A voluntary report to [[NASA]]’s Aviation Safety Reporting System ([[ASRS]]) can reveal a recurring hazard even when nobody broke a rule.`},
      body: `<p><strong>First determine whether immediate notification is required.</strong> Check <a href="/lesson/gl11/ntsb">the NTSB rule</a> and any other reporting duties. Telling NASA does not satisfy those obligations. <span class="src">49 CFR 830.5, 830.15</span></p>
<h3>What if I did break a rule?</h3>
<p>You mishear a taxi instruction and turn left instead of right. Ground control records the turn, and you file a voluntary report with NASA’s Aviation Safety Reporting System (ASRS). The FAA generally can’t use the ASRS report or what it learns from that report for enforcement. The independent recording still exists and can establish a violation. Accident and criminal information is excluded from this protection. NASA refers those reports without removing identities. <span class="src">14 CFR 91.25 · AC 00-46F</span></p>
<p><strong>Can a finding stand without a penalty?</strong> Yes. The FAA policy covers a civil penalty or certificate suspension when all the following conditions are met.</p>
<ul><li>The violation was inadvertent.</li><li>It involved no accident, criminal offense or §44709 action showing a lack of qualification or competency.</li><li>There was no qualifying violation finding in an FAA enforcement action in the five years before this event. Filing a previous safety report by itself doesn’t count.</li><li>The person can prove timely submission of a written report to NASA. Submit within 10 days of the violation or within 10 days of when you knew or should have known about it.</li></ul>
<p>Report promptly. Waiting for a letter from the FAA can put you outside the window. Keep NASA’s dated identification strip as evidence of submission. Check <a href="https://asrs.arc.nasa.gov/overview/immunity.html" target="_blank" rel="noopener">NASA’s explanation of the conditions</a> and <a href="https://asrs.arc.nasa.gov/" target="_blank" rel="noopener">reporting options</a>. <span class="src">AC 00-46F · 14 CFR 91.25</span></p>`,
      viz: [{ type: "asrsgate" }, { type: "near-pass" }],
      body2: `<h3>What if two airplanes nearly collide?</h3>
<p>Both pilots are safe. You told ATC, “That was close.” Did you start a [[near midair collision (NMAC)|Near midair collision]] report? ATC needs you to say so explicitly. Use the wording in <a href="https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_7.html" target="_blank" rel="noopener">AIM 7-7-3</a>. Say “I wish to report a near midair collision.”</p>
<p>A pass closer than 500 feet that creates a collision risk qualifies. A pilot or crew report that a collision hazard existed also qualifies, even if you can’t estimate the distance. The FAA urges an immediate report. Reach the nearest FAA air traffic facility or Flight Service by radio or phone. You can instead write to the nearest [[FSDO]]. <span class="src">AIM 7-7-3</span></p>
<p><strong>Keep the facts separate from estimates.</strong> Note the UTC time, place, altitude, aircraft involved, tracks, conditions, closest spacing and evasive action. Use the full list in AIM 7-7-3. A voluntary NASA report serves a separate purpose.</p>
<p><strong>What if the wingtips actually touched?</strong> Fly the airplane and get any emergency assistance you need. An in-flight collision calls for immediate NTSB notification by the operator, even with no apparent damage. <span class="src">AIM 6-3-2 · 49 CFR 830.5</span></p>`,
      kdr: { k: "A timely NASA safety report can help you qualify for a penalty waiver. Save the dated receipt.", d: "One pilot mishears a taxi instruction. Another knowingly ignores it to save time. Both file NASA reports that day. Which pilot could still qualify for a waiver?", r: "A NASA report can’t replace the operator’s immediate NTSB call after an in-flight collision." } },
    { id: "priv", label: "Private pilot privileges · 14 CFR 61.113", title: "What your private certificate lets you do",
      body: `<p>You’ve rented an airplane to fly to a race. A friend offers to pay the rental if you take them along. Would that change your privileges?</p>
<p>A private pilot may generally carry passengers when qualified and current. Flying for [[compensation or hire]], or carrying passengers or property for compensation or hire, requires a specific exception. Even a benefit that just offsets your costs can be compensation. <span class="src">14 CFR 61.113(a) · AC 61-142</span></p>
<p><strong>Sharing costs.</strong> Before doing the math, ask two questions.</p>
<ul><li><strong>Why am I going?</strong> For a [[common purpose]], you need a genuine reason of your own to go. Would you make the trip without a rider?</li>
<li><strong>Who did I offer to fly?</strong> Advertising transportation to the public can be [[holding out]]. An even split won’t fix a public offer to fly anyone who pays. <span class="src">AC 61-142</span></li></ul>`,
      viz: { type: "costshare" },
      body2: `<h3>Read the bill</h3>
<p>Only fuel, oil, airport expenditures such as landing fees, and aircraft rental fees count. Leave out your time, insurance and maintenance reserves. A wet rental includes fuel, so don’t count the fuel twice.</p>
<p>For a qualifying trip you must pay at least your [[pro rata share]]. A $240 rental and a $30 landing fee total $270. With you and two friends aboard, $270 ÷ 3 = <strong>$90 minimum for you</strong>. Together, your friends can pay up to $180. <span class="src">14 CFR 61.113(c) · AC 61-142</span></p>
<h3>What if work pays?</h3>
<p>You fly yourself to a sales meeting. If the flight is merely incidental to your job and you carry no passengers or property for compensation or hire, reimbursement may fit the business exception. If your employer pays you to transport coworkers, the business exception won’t cover that flight. <span class="src">14 CFR 61.113(b) · FAA Mangiamele interpretation</span></p>
<details class="worked"><summary>Other narrow exceptions</summary>
<p>Check the conditions in §61.113(d) through (h) before relying on any exception. They cover certain charity or community flights under §91.146, authorized search and location expenses, demonstration flights by aircraft salespeople with at least 200 logged hours, specified towing operations and certain light-sport production flight tests. <span class="src">14 CFR 61.113, 91.146</span></p></details>
<details class="worked"><summary>You brought the airplane papers. What do you need for yourself?</summary>
<p>Picture a U.S. private pilot renting a 172 for a domestic flight using a standard FAA medical. Before leaving the desk, check for the pilot certificate, acceptable photo ID and appropriate current medical certificate. Keep them on you or readily accessible in the aircraft. The airplane’s registration says who owns it. It tells you nothing about who may fly it.</p>
<p>If you fly under BasicMed, check which medical records you need to keep and when you last completed the exam and course. <span class="src">14 CFR 61.3(a), (c) · 61.23(c)(3)</span></p></details>
<p><strong>Considering BasicMed?</strong> Check medical history, dates, aircraft and operating limits. Taking a course alone cannot resolve a denied application. <a href="/lesson/gl17/med">Check BasicMed eligibility and records</a>. <span class="src">14 CFR 61.23(c)(3), 61.113(i) · Part 68</span></p>`,
      kdr: { k: "Before sharing expenses, a private pilot needs a common purpose with passengers and a personal reason to go.", d: "As a private pilot, you and two friends are making a qualifying shared trip. What must you pay toward a $210 wet rental and a $30 landing fee?", r: "A wet rental already includes fuel. Adding the fuel receipt would count it twice.", codes: ["PA.I.A.K2", "PA.I.A.K4", "PA.I.A.K5"] } },
    { id: "current", label: "Staying current · 14 CFR 61.56, 61.57, 61.60", title: "Flight review, passengers and your address",
      first: { more: "Which dates and landings count?", text: `You completed a flight review last month. Your logbook shows just one takeoff and landing in the last 90 days. Can you take a friend for a ride in the 172 today?</p><p><strong>No, you’re short by two takeoffs and two landings.</strong> Your flight review uses a 24-calendar-month window. To carry a passenger as pilot in command, you also need recent experience in the past 90 days.` },
      body: `<p><strong>[[Flight review]].</strong> For a typical private airplane pilot, plan at least one hour of ground training and one hour of flight training with an authorized instructor. Use an aircraft you’re rated to fly. Review the current general operating and flight rules in Part 91 and fly the maneuvers the instructor selects. The instructor endorses your logbook after satisfactory completion. More practice may be needed.</p>
<p>A review on March 10, 2026 covers you through March 31, 2028. Count from the start of the 24th calendar month before the month you act as pilot in command. That check still matters on a solo flight.</p>
<p>Check for alternatives such as passing a qualifying practical test for a pilot certificate or rating or completing a phase of [[WINGS]] within that window. A student training for a certificate with a current solo endorsement has a specific exception. <span class="src">14 CFR 61.56 · AC 61-91K · AC 61-98E</span></p>
<h3>Carrying passengers in a 172</h3>
<p><strong>Passengers by day.</strong> For ordinary [[passenger currency]], find three takeoffs and three landings within the preceding 90 days. You must have been the sole manipulator of the controls. Match category, class and type if a type rating is required. Touch-and-goes count in the 172. To carry passengers in a tailwheel airplane you need full stops in a tailwheel airplane. <span class="src">14 CFR 61.57(a)</span></p>
<p><strong>Passengers at night.</strong> If any part of the passenger flight falls between one hour after sunset and one hour before sunrise, check for three takeoffs and three <strong>full-stop</strong> landings during that window in the preceding 90 days. The same control and aircraft requirements apply. Qualifying night takeoffs and full stops can also meet the daytime requirement. <span class="src">14 CFR 61.57(b)</span></p>
<p><strong>Try a delay.</strong> Sunset is 19:30, evening civil twilight ends at 20:00 and you expect to land at 20:15. Now add 20 minutes. In the lower 48, position lights are required from 19:30 and logged night starts at 20:00. The delayed 20:35 arrival is five minutes into the night passenger window. Plan for that before you leave. <span class="src">14 CFR 1.1, 91.209, 61.57</span></p>
<p><strong>Short on landings?</strong> Leave passengers behind. If you train with an instructor, agree on who will act as PIC before you fly. You can act as PIC under §61.57(e)(5) if you’re otherwise qualified, only you and your authorized instructor are aboard and the training is solely to regain this currency. An expired flight review still needs attention. <span class="src">14 CFR 61.56, 61.57(e)(5)</span></p>
<p>[[Proficiency]] means handling today’s conditions. Three calm landings may leave you unprepared for a gusty night arrival.</p>
<h3>Keeping your details current</h3>
<p>If your permanent mailing address changes, <a href="https://www.faa.gov/licenses_certificates/airmen_certification/update_address/index.cfm" target="_blank" rel="noopener">notify the FAA</a> in writing or online. After 30 days without notification you may no longer exercise your certificate privileges. Include your current residential address if you use a post office box. <span class="src">14 CFR 61.60</span></p>`,
      viz: { type: "currency" },
      kdr: { k: "Count the preceding 90 days for passenger currency and 24 calendar months for a flight review.", d: "Sunset is 19:30. Does a full stop at 20:15 count toward night passenger currency?", r: "A delay can put you in the night passenger window even if you took off in daylight.", codes: ["PA.I.A.K1", "PA.I.A.R1"] } },
    { id: "scn", label: "Flight decisions", title: "Can you make this flight?",
      body: `<p>A friend, a logbook entry and an offer to share costs can change what your certificate allows.</p>`,
      viz: { type: "scenario", opts: { set: "gl11" } },
      kdr: { k: "For passenger currency, count only takeoffs and landings you flew as the sole person on the controls.", d: "In the past 90 days you flew three takeoffs in a 172, but your instructor flew one of the three landings. Which count falls short for a daytime passenger flight?", r: "If a friend pays the entire rental on a shared trip, you may fall short of your required share. Count only eligible costs.", codes: ["PA.I.A.R1", "PA.II.A.R4"] } },
  ],
};

export const reasoning = {
  "priv": {
    question: "You and two friends split the cost of flying to a race. Would the same price per seat make it okay to advertise rides to strangers?",
    why: "A split bill shows who paid. It cannot show why the pilot was going or whether transport was offered to the public. Check the purpose, the offer and the eligible expenses separately.",
    change: "A friend offers half the rental for a ride to a meeting. You have no reason to go there. Does paying half yourself solve that?",
    answer: "No. The passenger needs a ride but you lack your own reason to go there. Don’t offer this under the private expense-sharing exception.",
    find: "cost sharing, holding out, pro rata, compensation, common purpose, reimbursement",
    source: "14 CFR 61.113(c) · AC 61-142",
  },
  "current": {
    initial: {mode:"pax",night:true},
    question: "You’ve had a flight review and practiced landings. Your passenger is late, so you’ll fly after dark. What do you need to check again?",
    why: "The one-hour-after-sunset threshold applies while carrying passengers. It can arrive in the middle of a flight. Daytime experience alone won’t meet the separate night rule.",
    change: "Sunset is 18:10. You logged three takeoffs and full stops at 18:45 yesterday with the same sunset. Can those alone cover a passenger arrival at 19:25 tonight?",
    answer: "No. At 18:45 you were still 25 minutes short of the 19:10 start of the night passenger window. Check for three qualifying takeoffs and full stops within the night window in the preceding 90 days. Plan around delays before departing.",
    find: "night passenger currency, logbook, recent flight experience, full stop, flight review",
    source: "14 CFR 61.56, 61.57",
  },
  "system": {
    question: "You’re flying VFR and staying in the traffic pattern. Which checks does the preflight rule, §91.103, still require?",
    why: "The opening sentence requires the pilot in command to learn all available information about the flight. Paragraph (b) calls for runway lengths and takeoff and landing distance information for every flight, even one that stays in the pattern.",
    change: "Now you’re planning a VFR cross-country. Which part of §91.103 spells out what to check for a flight away from the airport?",
    answer: "Paragraph (a) covers flights away from the vicinity of an airport and all IFR flights. Check weather reports and forecasts, fuel requirements, alternatives and known delays ATC has advised you about. The runway and performance checks still apply.",
    find: "preflight action, CFR lookup, flight rules, applicability",
    source: "14 CFR 91.103",
  },
  "course": {
    question: "You passed the knowledge test. Why does your instructor still want to see the codes on your score report?",
    why: "The overall score can hide a gap in a single decision. Each missed code points to a subject to review before the practical test. Your instructor checks your understanding and the examiner covers those deficiencies.",
    change: "Your knowledge test report lists PA.IV.B.K3, wind correction on approach and landing. What would show you understand the subject now?",
    answer: "Draw the expected drift, explain a correction and reverse the wind. Then practice maintaining the centerline with your instructor. The code points to wind correction on approach and landing.",
    find: "airman knowledge test report, AKTR, ACS code, wind correction, training standards",
    source: "14 CFR 61.39(a)(6) · FAA-S-ACS-6C",
  },
  "presolo": {
    question: "Why does the proposed solo airport matter when you’ve already flown the same pattern many times?",
    why: "The airplane can feel familiar while the airspace, radio calls, pattern direction and taxi routes differ. The required knowledge check includes the proposed field’s rules and procedures.",
    change: "The usual trainer is available, but your instructor proposes a different airport. What will you verify together?",
    answer: "Check the destination’s current airspace, runway procedures and local restrictions. Confirm the required knowledge, training and endorsements cover the plan, including any solo flight to another airport.",
    find: "pre solo written, pre-solo test, airport procedures, first solo, instructor endorsement",
    source: "14 CFR 61.87, 61.89, 61.93",
  },
  "ntsb": {
    question: "The cabin fire is out, everyone is safe and the pilot lands. Why might the operator still need to notify the National Transportation Safety Board (NTSB) immediately?",
    why: "Some events tell investigators about a hazard even when nobody is injured and only minor repairs are needed. An in-flight fire qualifies on the event alone. For the written report, see if there was also an accident.",
    change: "No fire and no damage. A passenger breaks a wrist in turbulence but goes home the same day. Is this only an incident?",
    answer: "No. That fracture is a serious injury. The operator must notify the NTSB immediately and file the written accident report within 10 days. Hospitalization is a separate test.",
    find: "accident, incident, broken wrist, NTSB notification, report, 10 days, 48 hours",
    source: "49 CFR 830.2, 830.5, 830.15",
  },
  "ntsb/2": {
    question: "Does repairing your airplane count toward the NTSB’s $25,000 threshold for damage to other property?",
    why: "The dollar trigger covers other property such as the hangar. For the airplane itself, ask how the damage affects the structure or flight and check the listed exclusions. The invoice alone can’t answer that.",
    change: "Wingtip repair alone costs $28,000. Hangar repair is $3,000. No injuries or other triggers. Does adding those two bills trigger the immediate call?",
    answer: "No. Only the $3,000 counts toward the property threshold. The wingtip alone is excluded from substantial damage. Have the airplane inspected for damage beyond the tip.",
    find: "hangar strike, wingtip, property damage, $25000, NTSB, spar",
    source: "49 CFR 830.2, 830.5",
  },
  "asrs": {
    question: "You filed a voluntary safety report with NASA after a taxi mistake. Ground Control has a recording of the call. Why keep your receipt from NASA?",
    why: "A recording might establish a violation independently. The receipt can help prove timely submission for a waiver of a civil penalty or suspension. The proof and the finding serve different purposes.",
    change: "You reported a hazard to NASA last year. You’ve never had an FAA violation finding. Does the five-year condition rule you out?",
    answer: "No. A voluntary report by itself is different from a qualifying violation finding in an FAA enforcement action. Check all the conditions for this event.",
    find: "NASA report, ASRS waiver, FAA enforcement, deadline, 10 days, five years, evidence",
    source: "14 CFR 91.25 · AC 00-46F",
  },
  "asrs/2": {
    question: "The other airplane passed so close you had to turn away. Do you need a measured distance before reporting the hazard?",
    why: "A pilot’s report that a collision hazard existed can establish a near midair collision even without a distance estimate. Once safe, say explicitly what you’re reporting to ATC or Flight Service. A casual comment can be missed.",
    change: "You land safely, then learn the wingtips touched in flight. Can the operator wait for a repair estimate before notifying the NTSB?",
    answer: "No. The collision itself calls for immediate NTSB notification. Neither the bill nor a voluntary NASA report changes that duty.",
    find: "near miss,near midair collision,NMAC,close call,report unsafe traffic,wingtip collision,FAA safety report",
    source: "AIM 7-7-3 · 49 CFR 830.5",
  },
  "maint": {
    question: "Why doesn’t a maintenance release tell you the whole airplane is airworthy?",
    why: "The signer of a routine entry approves the work described. The entry could cover a single tire. Check separately for other open discrepancies, inspections, required actions and the condition you find today.",
    change: "One mechanic did a repair, and another is approving the work. Whose name belongs in the record along with the description, date and approval details?",
    answer: "The person who actually performed the work, if different from the person signing. Find the performer’s name as well as the approving signature and certificate details.",
    find: "maintenance entry, logbook, airworthiness, release, return to service, Form 337",
    source: "14 CFR 43.9, 91.7, 91.417",
  },
  "maint/2": {
    question: "A student owns a standard-category trainer used only for personal Part 91 flying. Why can the student do a simple landing-light bulb change yet need someone else to sign?",
    why: "Doing preventive work and approving it for return to service are separate privileges. On a privately operated standard trainer, an eligible student owner has the first privilege. A student certificate alone doesn’t confer the second.",
    change: "A private pilot replaces the bulb on their own trainer. Can the same pilot install a new GPS with new panel wiring as preventive maintenance?",
    answer: "No. That installation goes beyond the pilot privilege. A TSO authorization for the receiver doesn’t settle installation approval or authorize the work.",
    find: "preventive maintenance, aircraft owner, student privileges, TSO, STC, spark plug, bulb replacement, changing a tire, tire repair",
    source: "14 CFR 43.3, 43.7, 91.407 · Part 43 App. A(c)",
  },
  "ad": {
    question: "The airplane passed its annual inspection. An airworthiness directive (AD) also calls for a check every 50 hours in service. When did that 50-hour clock last start?",
    why: "The directive runs on its own terms. Find the last action that actually satisfied it. A mechanic looking at the airplane during the annual may have had no reason to repeat that particular action.",
    change: "An AD inspection repeats every 50 hours in service. It was last done at 1,405 hours. You’re at 1,452.5. How much extra time would a 2.5-hour flight leave?",
    answer: "Zero. You would arrive exactly at 1,455. Any extra time in service would put you over. Change the schedule to leave a margin or have the work done first.",
    find: "recurring AD, time in service, due, ten hour extension, airworthiness directives",
    source: "14 CFR 39.7, 91.409, 91.417",
  },
  "ad/2": {
    question: "A mechanic replaces a part covered by an airworthiness directive. How can you tell if the directive also covers the replacement?",
    why: "The replacement can have a model and serial number in the affected range. Check the installed hardware and the actual applicability statement, including any exceptions, before relying on the records.",
    change: "A modification prevents the shop from inspecting a part as its airworthiness directive requires. Can the shop use its own substitute method?",
    answer: "No. A modification does not erase applicability. Check for an applicable FAA-approved alternative or obtain approval for one before relying on it.",
    find: "component serial number, AD applicability, changed product, alternative method of compliance, AMOC",
    source: "14 CFR 39.15, 39.17, 39.19",
  },
  "pic": {
    question: "Yesterday a mechanic signed off the yearly inspection, called an annual. Today the elevator catches when you move the yoke. Is the airplane ready to fly?",
    why: "The signature records what was found during the inspection. It can’t tell you about damage since then. The owner or operator maintains the airplane. The pilot in command has to judge its condition for this flight.",
    change: "The airplane flies normally. There is no evidence of compliance with an applicable directive that was due yesterday. Does normal handling settle it?",
    answer: "No. Check the actual directive and compliance records before flight. Normal handling alone cannot establish conformity or satisfy a required action.",
    find: "PIC responsibility, airworthy,airworthiness,current annual,stuck elevator,binding controls,control check,AD overdue",
    source: "14 CFR 3.5, 39.7, 91.3, 91.7, 91.403 · AFH 2",
  },
  "pic/2": {
    question: "The tower moved other traffic so you could land first. Does that automatically start a 48-hour reporting clock?",
    why: "No. Suppose ATC gave you emergency priority and you didn’t deviate from a Part 91 Subpart B rule. If ATC asks, send a detailed report to that facility’s manager within 48 hours of the emergency.",
    change: "As pilot in command you deviated from a Part 91 rule to handle an in-flight emergency requiring immediate action. What if the FAA asks for a written report?",
    answer: "Provide the written report under §91.3(c). That rule has no automatic 48-hour deadline. If you deviate from an ATC clearance or instruction, you also need to tell ATC as soon as possible.",
    find: "emergency authority,ATC emergency priority,emergency deviation,written report,48 hours,deviation from a clearance,91.123",
    source: "14 CFR 91.3, 91.123 · AIM 4-4-10",
  },
  "inop": {
    question: "Why can a broken item matter even when the day VFR rule says nothing about it?",
    why: "The regulation for day VFR is only one source. Certification requirements, the airplane’s lists, other operating rules or an applicable directive can require the item. Its failure can also present a hazard.",
    change: "In a trainer eligible for §91.213(d), removing a failed optional instrument changes the empty weight and balance. Does placarding its control complete the job?",
    answer: "No. Removal needs proper maintenance and records, including updating affected loading information. The hazard determination still matters.",
    find: "broken landing light, broken equipment, instrument failure before takeoff, broken clock, flight with inoperative equipment, fly with broken equipment, no MEL, placard, deactivation, removal, inoperative, deferral",
    source: "14 CFR 91.213(d), 43.9 · AC 91-67A",
  },
  "inop/2": {
    question: "In the lower 48, sunset is at 19:30 and evening civil twilight ends at 20:00. Why might you need position lights at 19:45 even though you’re still logging daytime flight?",
    why: "Others need to see the airplane as daylight fades. In the lower 48 the use rule starts at sunset. The definition used to log night time starts at the end of evening civil twilight.",
    change: "In the lower 48 you land five minutes before sunset, but taxiing back will take ten minutes. Have you avoided the need for position lights?",
    answer: "No. The airplane is still operating when the sun sets. Plan for the entire operation, including taxi and reasonable delays.",
    find: "sunset vs night, failed position lights, navigation lights, taxi after sunset, civil twilight",
    source: "14 CFR 1.1, 91.205, 91.209",
  },
};
