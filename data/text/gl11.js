import { regulationUrl } from "../source-links.js?v=026efb1c50";
// GL11 lesson text · Regulations. Sources: PHAK Ch 1; 14 CFR Parts 1, 21 (21.197), 39, 43, 61, 71, 91, 141; 49 CFR 830; FAA-S-ACS-6C.
export default {
  sections: [
    { id: "log", label: "Logging and endorsements · 14 CFR 61.51, 61.31", title: "Logging flight time and airplane endorsements",
      body: `<p>Your logbook is the proof behind every certificate and every currency claim. You don’t have to record every flight. You must record the training and experience used for a certificate, rating or flight review, and the experience that shows you’re current. <span class="src">14 CFR 61.51(a)</span></p>
<p>Each entry needs the date, total time, departure and arrival points, aircraft type and identification, the kind of experience, and whether it was day, night or instrument. Training time also needs a description of the lesson and the instructor’s signature, certificate number and expiration or recent experience end date. Flight time runs from when the airplane moves under its own power for flight until it comes to rest after landing. <span class="src">14 CFR 61.51(b), (h), 1.1</span></p>
<h3>Logging pilot in command time</h3>
<p>Acting as pilot in command means holding final authority for the flight. Logging pilot in command (PIC) time follows separate rules, so the two don’t always match.</p>
<ul><li><strong>Solo</strong> means you were the only person aboard.</li>
<li><strong>Student pilots</strong> log PIC time only when alone on an endorsed solo.</li>
<li><strong>Rated pilots</strong> log PIC time whenever they are the sole manipulator of the controls of an aircraft for which they hold the category and class rating.</li>
<li><strong>Instructors</strong> log PIC time for all the time they give instruction.</li></ul>
<p>So when a private pilot takes a lesson in a 172 and does the flying, both log PIC time. When two private pilots share an ordinary flight, only the one flying logs it. The pilot in charge can’t log the time the other one flies. <span class="src">14 CFR 61.51(d), (e)</span></p>
<h3>Endorsements for other airplanes</h3>
<p>Some airplanes in the same class demand skills a basic trainer doesn’t teach. Before acting as PIC in one, you need training and a one-time logbook endorsement.</p>
<ul><li><strong>Complex.</strong> A landplane with retractable landing gear, flaps and a controllable-pitch propeller. All three are required.</li>
<li><strong>High-performance.</strong> An engine of more than 200 horsepower. Exactly 200 doesn’t count.</li>
<li><strong>Tailwheel.</strong> With the center of gravity behind the main wheels, the airplane tends to swerve on the ground. Training covers normal and crosswind takeoffs and landings, wheel landings and go-arounds.</li></ul>
<p>An airplane can need more than one. These endorsements don’t expire. Pilots who logged PIC time in that kind of airplane before August 4, 1997 (April 15, 1991 for tailwheel) are exempt. <span class="src">14 CFR 61.1, 61.31(e), (f), (i) · AFH 12, 14</span></p>
<h3>Where the two rules meet</h3>
<p>The common mistake is assuming you can’t log PIC time until you’re endorsed. “Rated” refers only to the ratings on your certificate. During complex training in a single-engine landplane, a private pilot with that rating logs PIC time while flying, and the instructor acts as PIC. The reverse error is more serious: having logged the time doesn’t let you act as PIC without the endorsement. <span class="src">14 CFR 61.51(e), 61.31</span></p>`,
      viz: {"type":"skill","opts":{"id":"pic-logging"}},
      kdr: {"k":"A rated pilot logs PIC time as sole manipulator of the controls. Acting as PIC can also require an endorsement.","d":"List the three features that make a landplane complex.","r":"Two private pilots on an ordinary flight can’t both log PIC for the same time.","codes":["PA.I.A.K1","PA.I.A.K2","PA.I.A.R2"]} },

    { id: "exp", label: "Flight experience · 14 CFR 61.109", title: "Flight experience for the private pilot certificate",
      body: `<p>Total hours alone don’t qualify you for the checkride. Section 61.109(a) sets a minimum in each kind of flying, so every applicant has navigated cross-country, flown at night, controlled the airplane by instruments and handled it alone. Falling short on any one line can stop the checkride before it starts.</p>
<p>For a single-engine airplane under Part 61 you need <strong>40 hours</strong> of flight time, including at least 20 hours of training with an instructor and 10 hours solo. The remaining 10 can be either.</p>
<h3>With an instructor</h3>
<ul><li><strong>3 hours cross-country.</strong></li>
<li><strong>3 hours at night</strong>, including one cross-country of over 100 NM total distance and 10 takeoffs and 10 full-stop landings, each with a flight in the traffic pattern.</li>
<li><strong>3 hours solely by reference to instruments</strong>, covering straight-and-level flight, climbs, descents, turns to headings and recovery from unusual attitudes.</li>
<li><strong>3 hours preparing for the practical test</strong> within the preceding 2 calendar months from the month of the test.</li></ul>
<h3>Solo</h3>
<ul><li><strong>5 hours solo cross-country.</strong></li>
<li><strong>One long solo cross-country</strong> of at least 150 NM total, with full-stop landings at three points and one segment of more than 50 NM in a straight line between takeoff and landing. The full stop back at your home airport counts as one of the three points.</li>
<li><strong>3 takeoffs and 3 full-stop landings</strong> at an airport with an operating control tower. <span class="src">14 CFR 61.109(a)</span></li></ul>
<h3>What counts as cross-country</h3>
<p>For these requirements, a flight counts as cross-country only if it includes a landing more than 50 NM in a straight line from the original departure point. That is stricter than the 25 NM trigger for <a href="/lesson/rg1/solo">student solo endorsements</a>. No single leg has to be that long, except on the long solo cross-country, which must meet both tests. <span class="src">14 CFR 61.1</span></p>
<h3>Auditing your logbook</h3>
<ol><li>Total each category separately. One flight can fill several: a night cross-country with your instructor counts toward total, dual, cross-country and night time.</li>
<li>Count full-stop landings. Touch-and-goes don’t satisfy the night, tower or long cross-country items.</li>
<li>Measure each segment of the long cross-country as a straight line between airports. A detour around airspace doesn’t lengthen a segment.</li>
<li>If the test slips into a later month, recount the test preparation hours.</li></ol>
<p>The usual surprise is a logbook well past 40 hours that is short in one category, often solo cross-country. Up to 2.5 hours of instructor training in an approved simulator or flight training device can count toward the training time. <span class="src">14 CFR 61.109(k)</span></p>`,
      viz: {"type":"skill","opts":{"id":"experience"}},
      kdr: {"k":"You need 40 hours total, including 20 with an instructor and 10 solo, and each category has its own minimum.","d":"Sketch a triangular route that satisfies the long solo cross-country.","r":"A touch-and-go or a leg of exactly 50 NM can disqualify a long cross-country.","codes":["PA.I.A.K1"]} },







    { id: "system", label: "The rule book · PHAK 1", title: "Where to find aviation regulations", 
      body: `<p>Federal aviation rules, which pilots call the [[FARs|FAR]], are in Title 14 of the Code of Federal Regulations. Read the <a href="https://www.ecfr.gov/current/title-14" target="_blank" rel="noopener">current Title 14</a> in the electronic edition ([[eCFR]]) and note its effective date, since a printed book can miss an amendment. <span class="src">eCFR</span></p>
<p><strong>Reading a citation.</strong> In 14 CFR 91.103(b)(1), 14 is the title, 91 the part, 91.103 the section, and (b)(1) a paragraph inside it. Read the section’s opening sentence before the paragraph. In this one, paragraph (a) covers IFR and flights away from an airport, while (b) applies to <strong>any</strong> flight. Stopping after (a) would make you think pattern work needs no planning. The <a href="/lesson/rg3/pre">preflight action</a> page covers what it requires. <span class="src">14 CFR 91.103</span></p>`, 
      body2: `<h3>The parts you’ll use</h3><ul>
<li><strong>Part 1</strong> defines terms such as flight time and [[night]], which runs from the end of evening civil twilight to the beginning of morning civil twilight. <span class="src">14 CFR 1.1</span></li>
<li><strong>Part 43</strong> covers who may perform maintenance, how to record it and who may approve the aircraft for return to service.</li>
<li><strong>Part 61</strong> covers pilot eligibility, training, privileges, limits and solo requirements.</li>
<li><strong>Part 71</strong> designates airspace areas, routes and reporting points. <span class="src">14 CFR 71.1</span></li>
<li><strong>Part 91</strong> gives the operating rules, such as flight visibility and [[cloud clearance]] in <a href="${regulationUrl("91.155")}" target="_blank" rel="noopener">14 CFR §91.155, “Basic VFR weather minimums”</a>. <span class="src">14 CFR 91.155(a)</span></li>
<li><strong>Part 141</strong> covers certificated pilot schools and their approved courses.</li>
<li><strong>49 CFR Part 830</strong>, in a different title, covers accident and incident reporting to the National Transportation Safety Board.</li></ul>
<h3>Guidance and help</h3>
<p><strong>Procedures and terms.</strong> The Aeronautical Information Manual (AIM) explains procedures. Its recommendations are guidance, but a regulation it quotes is still binding. The Pilot/Controller Glossary defines ATC expressions. In flight, if a clearance is unclear, ask ATC to clarify immediately. <span class="src">14 CFR 91.123(a) · P/CG</span></p>
<p><strong>Advisory circulars</strong> (ACs) describe an acceptable way to meet a rule. They don’t amend it. In AC 61-65, 61 is the subject area, 65 is a sequence number, and a letter suffix marks the revision. The FAA’s listing shows which revision is current. <span class="src">AC 61-65 · FAA Order 1320.46D</span></p>
<p><strong>Handbooks and test standards.</strong> The [[PHAK]] explains concepts, such as <a href="/lesson/gl3/vortex">how wake vortices form</a>, and the [[AFH]] applies them to flying, such as <a href="/lesson/wx3/wake">where to land behind a larger airplane</a>. The <a href="/acs">Airman Certification Standards</a> set the test standards. <span class="src">PHAK 5 · AFH 6 · AIM 7-4 · FAA-S-ACS-6C</span></p>
<p><strong>Getting help.</strong> Your local <a href="https://www.faa.gov/about/office_org/field_offices/fsdo" target="_blank" rel="noopener">Flight Standards District Office</a> ([[FSDO]]) answers certification and airworthiness questions. The FAA Safety Team ([[FAASTeam]]) runs safety seminars. <span class="src">PHAK 1</span></p>`, 
      viz: {"type":"worked","opts":{"example":"gl11/system"}}, 
      kdr: {"k":"Part 61 covers pilot qualifications. Part 91 covers operating rules, including basic VFR weather minimums.","d":"Compare paragraphs (a) and (b) of §91.103. Which runway checks still apply to a few laps in the pattern?","r":"An old rule book can miss an amendment. Check which version applies on your flight date.","codes":["PA.I.A.K1","PA.I.A.K2"]} },
    { id: "pic", label: "Pilot in command duties · 14 CFR 91.3, 91.9, 91.123", title: "Applying pilot in command authority", 
      body: `<p>The basic duties are in <a href="/lesson/rg2/pic">pilot in command and airworthiness responsibilities</a>. This page applies them to harder calls.</p>
<p><strong>Airworthy has two parts</strong>, and each can fail on its own. A binding elevator fails the condition test even with perfect records. An overdue [[airworthiness directive|AD]] grounds the airplane on paper even when it flies normally. If either fails in flight and the airplane becomes unairworthy, the [[PIC]] must discontinue the flight. <span class="src">14 CFR 3.5, 39.7, 91.7</span></p>
<h3>Other duties that come with command</h3>
<ul><li><strong>Operating limits.</strong> The approved flight manual, its supplements, markings and placards are binding. When a shop-made checklist disagrees with a placard, go to those approved sources. <span class="src">14 CFR 91.9</span></li>
<li><strong>Clearances.</strong> Follow an ATC clearance unless you get an amended one or an emergency exists. If you’re unsure what it means, ask immediately. A clearance never authorizes breaking a rule. If one would make you break a rule or put you in danger, request an amended clearance. <span class="src">14 CFR 91.123(a)–(b) · AIM 4-4-1</span></li>
<li><strong>Seat belts.</strong> Before takeoff, make sure everyone is briefed on how to fasten and unfasten their belt and harness, and tell them to fasten up before taxi, takeoff and landing. Keep your own belt fastened whenever you’re at your station. <span class="src">14 CFR 91.105, 91.107</span></li>
<li><strong>Careless operation.</strong> No one may operate an aircraft carelessly or recklessly so as to endanger another person’s life or property. Dropping an object is allowed only with reasonable precautions to avoid injury or damage. <span class="src">14 CFR 91.13, 91.15</span></li></ul>
<h3>Emergency authority</h3>
<p>In an in-flight emergency you may deviate from a rule or clearance as far as needed, then tell ATC as soon as possible. Afterward, sort out which report applies. A rule deviation calls for a written report to the FAA only on request. Emergency priority without a deviation calls for a report to the ATC facility manager within 48 hours, again only on request. An accident or serious incident needs <a href="/lesson/gl11/ntsb">immediate NTSB notification</a> whether or not anyone asks. <span class="src">14 CFR 91.3(b)–(c), 91.123(c)–(d) · AIM 4-4-10 · 49 CFR 830.5</span></p>`, 
      viz: [{"type":"pic-condition"},{"type":"emergency-report"}], 
      kdr: {"k":"An airworthy airplane conforms to its approved type design, including approved changes, and is safe to operate.","d":"The elevator moves freely. What could the airworthiness directive records still tell you about this airplane?","r":"If the elevator binds, stop the check and get maintenance help, even with a fresh annual.","codes":["PA.I.B.K1e","PA.II.A.K2"]} },
    { id: "inop", label: "Inoperative equipment · 14 CFR 91.213", title: "Flying with inoperative equipment", 
      body: `<p><strong>Check four sources.</strong> A small piston airplane without an approved minimum equipment list ([[MEL]]) may fly with a broken item under §91.213(d), but only if none of these four sources requires it.</p>
<ol><li>Day VFR items required by its certification rules.</li><li>Items marked required on the airplane’s equipment list or required by its Kinds of Operations Equipment List ([[KOEL]]) for your operation.</li><li>Items required for the flight under <a href="/lesson/rg3/eq">§91.205</a> or another Part 91 rule.</li><li>Items an applicable [[airworthiness directive|AD]] requires to work.</li></ol>
<p><strong>Read the exact wording.</strong> Section 91.205 requires a fuel gauge showing the quantity in <em>each</em> tank, so one failed gauge stops a day VFR flight even if the other works. <span class="src">14 CFR 91.205(b)(9)</span></p>
<p>You can often depart with a broken landing light by day, since §91.205 requires one only for night flight for hire. The other three sources still apply. In the 172S handbook, look in Section 2 for limitations and the <a href="/lesson/gl2/koel">equipment list by kind of operation</a>. Compare Section 6, supplements and the airplane’s current records to confirm what’s installed. <span class="src">14 CFR 91.213(d) · C172S POH 2, 6</span></p>
<p><strong>Even if the item is optional for this flight, you still need to act.</strong> Work with your instructor and maintenance personnel to choose one of two paths.</p>
<ul><li><strong>Remove it.</strong> Have the item removed, its cockpit control placarded and the work recorded under §43.9.</li>
<li><strong>Deactivate it.</strong> Have the item deactivated and marked “Inoperative.” If that takes maintenance, Part 43 governs both the work and the record.</li></ul>
<p>Either way, a certificated, appropriately rated pilot or maintenance person must determine the item poses no hazard to the airplane. At the next required inspection, the owner or operator must have the item repaired, replaced, removed or inspected. If it stays inoperative, have it checked at each required inspection for any effect on safe operation. <span class="src">14 CFR 91.213(d)(3), (4), 91.405(c) · AC 91-67A</span></p>
<p><strong>The same failure can depend on the flight.</strong> A broken clock isn’t on the VFR list, but IFR requires a clock showing hours, minutes and seconds. <span class="src">14 CFR 91.205(d), 91.213</span></p>
<h3>What if you come back late?</h3>
<p>Apply the four checks to the whole flight, through shutdown. A failed position light that can be deferred at noon can’t be deferred once the sun sets, even during civil twilight. <span class="src">14 CFR 1.1, 91.205, 91.209</span></p>`, 
      viz: [{"type":"inopflow"},{"type":"sunset-light"}], 
      body2: `<p class="note"><strong>With an approved MEL.</strong> Some operators use an MEL approved for that specific airplane. The MEL and the FAA letter authorizing it must be aboard, the defect must be recorded, and you follow every condition the list sets. <span class="src">14 CFR 91.213(a)</span></p>`, 
      kdr: {"k":"Check the airplane’s certification rules even if the day VFR equipment list leaves an item out.","d":"You find a failed position light at preflight. With sunset at 19:30 in the lower 48, compare parking at 18:45 and 19:45.","r":"A placard alone won’t satisfy §91.213(d). Check removal or deactivation, required records and the hazard determination.","codes":["PA.I.B.K3a","PA.I.B.K3b","PA.I.B.K3c","PA.I.B.K3d","PA.I.B.S3","PA.I.B.R1"]} },
    { id: "maint", label: "Maintenance · 14 CFR 43, 91.403, 91.417", title: "Maintenance responsibilities and records", 
      body: `<p>The owner or operator is primarily responsible for keeping the airplane airworthy, including compliance with airworthiness directives. <span class="src">14 CFR 91.403(a)</span></p>
<p><strong>Record what was done.</strong> For routine work, describe it or refer to acceptable data. Include the completion date and, if different from the signer, the name of whoever did the work. The person approving it signs with certificate number and kind. The signature approves just that work. Without that signature the work isn’t approved. <span class="src">14 CFR 43.9</span></p>
<h3>Who can sign it off?</h3>
<p>Take a standard-category trainer operated privately under Part 91. Changing a landing gear tire, replacing a landing-light bulb or cleaning a spark plug can qualify as [[preventive maintenance|Preventive maintenance]] if there’s no complex assembly. Part 43 Appendix A(c) has the full list.</p>
<ul><li><strong>Do the work.</strong> Under §43.3(g), a Part 61 pilot other than a sport pilot can perform eligible preventive maintenance on an airplane they own or operate that isn’t used under Part 121, 129 or 135. Confirm permission with the owner or school.</li>
<li><strong>Approve it.</strong> A student pilot meeting those conditions can do the work but cannot sign the trainer back into service on a student certificate alone. Arrange for an authorized person to inspect and approve the work. The pilot privilege to approve your own qualifying work on this trainer requires at least a private pilot certificate.</li></ul>
<p>Sport pilot privileges under these sections are specific to aircraft they own or operate with a special airworthiness certificate in the light-sport category. <span class="src">14 CFR 43.3(g), 43.7(f), (h), 43.13 · Part 43 App. A(c) · FAA McCreary interpretation, 2018</span></p>
<h3>Follow the airplane’s records</h3>
<p>The owner keeps the current inspection status, total time, life-limited parts and airworthiness directive status. Each directive’s record shows its number, revision date and method of compliance. For recurring actions find the next required time and date. These status records go with the aircraft when sold. <span class="src">14 CFR 91.417</span></p>
<p><strong>“We do part of the annual every month.”</strong> Ask to see the inspection program. For a progressive inspection program the owner or operator must submit a written request to the responsible FAA Flight Standards office. Look for a formal schedule, qualified supervision and a complete inspection within each 12 calendar months. Scattered shop visits can’t establish that. <span class="src">14 CFR 91.409(d)</span></p>
<details class="worked"><summary>Does the label on a new GPS approve its installation?</summary>
<p>A Technical Standard Order ([[TSO]]) sets a performance standard for an article. A TSO authorization alone doesn’t approve it for installation in this airplane. A supplemental type certificate ([[STC]]) approves a change to a type design. Check applicability, permission to use the STC and the actual alteration records. Review any new limitations, loading data, placards, flight manual supplements and instructions for continued airworthiness. <span class="src">14 CFR 21.113, 21.601, 91.403 · PHAK 9</span></p>
<p>Major repairs and alterations generally require [[Form 337]]. Keep applicable major alteration forms with the permanent records. A fuel tank installed under Part 43 in a passenger or baggage compartment also requires a copy aboard. <span class="src">14 CFR 91.417 · Part 43 App. B</span></p></details>
<details class="worked"><summary>Can a passenger come along on the first flight back?</summary>
<p>Start with approval for return to service and the record entry. If work may have appreciably changed flight characteristics or substantially affected in-flight operation, an appropriately rated pilot with at least a private certificate must fly an operational check and log it in the aircraft records before carrying anyone beyond crew. The flight check can be omitted if ground tests or inspection conclusively rule out those effects. <span class="src">14 CFR 91.407</span></p></details>`, 
      viz: [{"type":"experiment","opts":{"id":"logbook"}},{"type":"maintenance"}], 
      kdr: {"k":"A routine maintenance signature approves only the work described in that entry.","d":"A mechanic records “Replaced nose tire,” the date, certificate number and kind. What else does the mechanic need to add to approve the work?","r":"You may qualify to change a bulb, but a student certificate alone won’t let you sign this trainer back into service.","codes":["PA.I.B.K2","PA.I.B.K1b"]} },
    { id: "ad", label: "Airworthiness directives · 14 CFR 39, 21.197", title: "Airworthiness directives and ferry permits", 
      body: `<p>An [[airworthiness directive|AD]] is an enforceable FAA rule addressing an unsafe condition that exists in a product and is likely to exist or develop in others of the same type design. The directive spells out the required actions or limits. A Special Airworthiness Information Bulletin ([[SAIB]]) alerts you to a concern and recommends action. Its advice is voluntary, so look separately for any mandatory requirement. <span class="src">14 CFR 39.3, 39.5, 39.7, 39.11 · PHAK 7</span></p>
<p><strong>What’s installed?</strong> Match the airframe, engine, propeller and appliances against the applicability language in the current directives. A model suffix, serial range or installed part can change the answer. A modification doesn’t automatically remove an identified product from an AD. If it affects how you can comply, seek FAA approval of an alternative method of compliance ([[AMOC]]). A pending request changes nothing. <span class="src">14 CFR 39.15, 39.17, 39.19</span></p>
<h3>Ask when it comes due again.</h3>
<p>An AD runs on its own clock, independent of the annual. Suppose one requires a repeat inspection every 50 hours in service. The last qualifying action was at 1,405 hours in service, so the next is due at 1,455. At 1,452.5 you have 2.5 hours remaining. A three-hour flight would put you half an hour over. The limited travel allowance for a 100-hour inspection doesn’t extend this AD.</p>
<p>Read the actual time basis, the recorded compliance method and any terminating action that ends the repeats. A meter in the cockpit may not match [[time in service|Time in service]]. <span class="src">14 CFR 1.1, 39.7, 91.409, 91.417(a)(2)(v)</span></p>
<h3>Can it fly to the shop?</h3>
<p>A [[special flight permit|Special flight permit]] can authorize a limited flight in an aircraft that falls short of airworthiness requirements but is capable of safe flight under the proposed conditions. Check whether an AD restricts the flight. Apply to the FAA, arrange the inspections or tests needed to confirm the airplane can make this flight safely, and follow the permit limitations. A repair appointment by itself gives no authority to depart. <span class="src">14 CFR 21.197, 21.199, 39.23</span></p>
<details class="worked"><summary>What else can a permit cover?</summary><p>Purposes include delivery, export, storage, production flight tests and evacuation from danger. Customer demonstration flights under this provision are limited to new production aircraft that passed production flight tests. Separate provisions can cover extra weight for a qualifying extended-range flight. <span class="src">14 CFR 21.197</span></p></details>`, 
      viz: [{"type":"experiment","opts":{"id":"directive"}},{"type":"ad-parts"}], 
      kdr: {"k":"A recurring airworthiness directive can come due between annuals. Count from the last action that satisfied it.","d":"A recurring AD inspection is due in 2.5 hours of time in service. How much margin would two hours in the air leave?","r":"The travel allowance for a 100-hour inspection won’t buy extra time on this directive.","codes":["PA.I.B.K1c","PA.I.B.K1d"]} },
    { id: "ntsb", label: "NTSB reporting · 49 CFR 830", title: "NTSB accident and incident reporting", 
      body: `<h3>Who calls, and when?</h3>
<p><strong>The operator</strong> is the person who causes or authorizes the flight. That could be an owner or renter. For an accident, a listed serious incident or an overdue aircraft believed to have had an accident, notify the nearest office of the National Transportation Safety Board ([[NTSB]]) immediately by the fastest available means. Call the 24-hour NTSB Response Operations Center at <strong>844-373-9922</strong>. See the <a href="https://www.ntsb.gov/Pages/aviationreport.aspx" target="_blank" rel="noopener">NTSB reporting instructions</a>. Don’t delay to collect every detail.</p>
<details class="worked"><summary>What should I be ready to tell them?</summary>
<p>Give what you know. Identify the aircraft, nationality and registration, owner, operator and pilot in command. Include the time, date, departure point, intended destination and position relative to a recognizable landmark. Describe what happened, weather, damage, people aboard, deaths, serious injuries and any hazardous articles carried. <span class="src">49 CFR 830.6</span></p></details>
<h3>Is it an accident?</h3>
<p>For a crewed airplane, consider an event associated with operation from boarding with intent to fly until everyone who boarded to fly has left. A fatal or [[serious injury|Serious injury]] to anyone, or [[substantial damage|Substantial damage]] to the airplane, makes it an [[aircraft accident|Aircraft accident]]. An injury is fatal under this rule if it causes death within 30 days of the accident.</p>
<p><strong>Injury.</strong> Hospitalization for more than 48 hours beginning within seven days qualifies. So do internal organ injury, severe bleeding, nerve, muscle or tendon damage, and fractures except simple fractures of fingers, toes or nose. Count second- or third-degree burns or burns affecting more than 5% of the body. Each test stands on its own. A broken wrist qualifies even if the passenger goes home that day.</p>
<p><strong>Damage.</strong> Look for an adverse effect on strength, performance or flight characteristics that normally calls for major repair or replacement of the affected component. A buckled spar is different from a scuffed wingtip. Hidden damage needs qualified assessment.</p>
<p>Specific exclusions include failure of or damage confined to a single engine, bent fairings or cowling, skin dents, small punctures of skin or fabric, ground damage to propeller or rotor blades, and damage limited to gear, wheels, tires, flaps, engine accessories, brakes or wingtips. An exclusion says nothing about whether the airplane is safe to fly. <span class="src">49 CFR 830.2</span></p>
<h3>Incidents that also require a call</h3>
<p>Even if there’s no accident, notify immediately for a flight control system malfunction or failure, an in-flight collision or an in-flight fire. The same applies if illness or injury keeps a required flight crewmember from performing normal flight duties.</p>
<p>Other triggers include losing all or part of a propeller blade unless caused solely by ground contact, or losing all information on more than half the specified cockpit displays. Flickering alone doesn’t meet that test. Check the <a href="https://www.ecfr.gov/current/title-49/section-830.5" target="_blank" rel="noopener">full §830.5 list</a> for the exact conditions.</p>
<p><strong>What did the wing hit?</strong> For property other than the airplane, the threshold is <strong>more than $25,000</strong>. Use the lesser applicable amount, the estimated repair cost including parts and labor or the fair market value in a total loss. A wingtip can escape serious damage and still do enough damage to a hangar to trigger the call. <span class="src">49 CFR 830.5(a)(6)</span></p>
<h3>What happens after the call?</h3>
<p>Protect people first. For a reportable event preserve wreckage, cargo, mail and records, including recordings, as far as possible. Before NTSB custody, disturb the scene only as necessary to free trapped or injured people, prevent further wreckage damage or protect the public. If possible, photograph, sketch and note the original positions, condition and impact marks before moving anything. Retain event records until the Board authorizes otherwise. <span class="src">49 CFR 830.10</span></p>
<p>The operator must file a written report with the nearest NTSB field office within <strong>10 days of an accident</strong>, or after seven days if an overdue airplane is still missing. For a listed incident alone, file only if an authorized NTSB representative asks. Follow the investigator’s filing instructions. Each crewmember attaches a factual statement or submits it as soon as physically able. A <a href="/lesson/gl11/asrs">voluntary NASA report</a> serves a separate purpose. <span class="src">49 CFR 830.15</span></p>`, 
      viz: [{"type":"worked","opts":{"example":"gl11/ntsb"}},{"type":"hangar-damage"}], 
      kdr: {"k":"The operator must notify the NTSB immediately after an accident or a listed serious incident.","d":"An in-flight cabin fire injures nobody. How does the written reporting duty differ for minor lining damage versus a weakened wing spar needing replacement?","r":"Waiting for a repair estimate can delay a required call. An in-flight fire alone triggers immediate notification.","codes":["PA.I.A.K1","PA.III.A.K8"]} },
    { id: "course", label: "Part 141 and the ACS · 14 CFR 141 App. B", title: "Part 141 training and the Airman Certification Standards", 
      body: `<p><strong>Ask which course you’re in.</strong> The FAA approves each Part 141 course outline separately. A school can offer other training too. In an approved course, the syllabus sets the objectives, lessons, completion standards, stage checks and end-of-course tests. Under the usual Part 61 route, your instructor can choose the sequence. <span class="src">14 CFR 141.53, 141.55</span></p>
<p><strong>The Airman Certification Standards</strong> (ACS) describe what to know (K), what risks to manage (R) and what skills to demonstrate (S) for certification. A designated pilot examiner ([[DPE]]) or FAA inspector uses the applicable standards on a typical [[checkride]]. <span class="src">14 CFR 141.55 · FAA-S-ACS-6C</span></p>`, 
      viz: {"type":"worked","opts":{"example":"gl11/course"}}, 
      body2: `<h3>Follow a missed question</h3>
<p>Try <a href="/acs/PA.IV.B.K3"><code>PA.IV.B.K3</code></a> in the topic finder. <code>PA</code> means private airplane, <code>IV</code> covers takeoffs, landings and go-arounds, <code>B</code> is the normal approach and landing, and <code>K3</code> is knowledge of wind correction. Review that topic in the <a href="/lesson/fl8/xwind">crosswind lesson</a>.</p>
<p>Find Area <code>IV</code>, Task B in the <a href="https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf#page=27" target="_blank" rel="noopener">FAA’s airplane ACS</a>. and read the related risk and skill elements. A code names a topic to practice. It doesn’t reveal the exact question you missed. <span class="src">FAA-S-ACS-6C</span></p>
<h3>Choosing a program</h3>
<p>For a single-engine airplane, compare the usual Part 61 and Part 141 minimums. Part 61 requires 40 hours of flight time, broken down in <a href="/lesson/gl11/exp">flight experience requirements</a>. Part 141 Appendix B calls for at least 35 hours of flight training and 35 hours of ground training. Either way, you take the test when you meet the standard, which often takes more than the minimum. <span class="src">14 CFR 61.109(a), 141.55 · Part 141 Appendix B §§ 3–6</span></p>
<h3>Timing the knowledge test</h3>
<p>On the usual private pilot path, complete ground training or home study and get your instructor’s endorsement before the knowledge test. The result is good for 24 calendar months. A knowledge test passed on May 5, 2026 ordinarily covers a practical test completed through May 31, 2028. June 1 is outside that 24-calendar-month window. <span class="src">14 CFR 61.35, 61.39, 61.103, 61.105</span></p>
<p>Take the report to your instructor. Even with a passing score you need to show you understand any missed subjects. The examiner will cover those deficiencies. <span class="src">14 CFR 61.39(a)(6) · FAA-S-ACS-6C</span></p>`, 
      kdr: {"k":"The syllabus organizes training. The ACS sets the test standards.","d":"For PA.IV.B.K3, sketch the drift on final with wind from the left. Now reverse the wind.","r":"A passing score can hide a gap. Explain each missed subject to your instructor before the practical test.","codes":["PA.I.A.K1"]} },
    { id: "presolo", label: "Pre-solo preparation · 14 CFR 61.87(b)", title: "Preparing for the pre-solo knowledge test", 
      body: `<p>Before your first solo, your instructor tests you on the three subjects listed in <a href="/lesson/rg1/solo">requirements before solo</a> and reviews every missed answer with you. The rule sets no passing score. What counts is that you understand each item you missed before you go. <span class="src">14 CFR 61.87(b)</span></p>
<p>Two of the three subjects are specific to your flight, so prepare them from your own sources.</p>
<ul><li><strong>Your airport.</strong> From the Chart Supplement and sectional, learn the field elevation, pattern altitude and direction, runway lengths, frequencies, taxi hot spots and the airspace overhead. The same runway number can mean opposite patterns. With left traffic for Runway 9 you fly downwind north of the runway. With right traffic you fly it south.</li>
<li><strong>Your airplane.</strong> From the handbook for that make and model, learn the flap and best glide speeds, fuel capacity, weight limits and the go-around and engine failure procedures. A different model means different numbers.</li>
<li><strong>The rules.</strong> Expect questions on <a href="/lesson/rg1/lim">student limitations</a>, <a href="/lesson/gl10/wx">weather minimums</a>, <a href="/lesson/gl4/row">right-of-way</a> and <a href="/lesson/ap6/gun">light gun signals</a>.</li></ul>`, 
      viz: {"type":"worked","opts":{"example":"gl11/presolo"}}, 
      body2: `<h3>Brief your actual flight</h3>
<p>Fill in the <a href="/presolo">pre-solo worksheet</a> for your airport and trainer, then trace the taxi route and pattern with your instructor. The 30-question practice test there uses a sample trainer. It prepares you for the required test, which only your instructor can give. <span class="src">14 CFR 61.87, 61.89</span></p>`, 
      kdr: {"k":"Your instructor’s pre-solo test connects the rules to the proposed airport and the airplane’s make and model.","d":"Runway 9 uses left traffic at Lake Field and right traffic at Mill Field. Landing east, which field puts downwind south of the runway?","r":"Matching runway numbers can hide opposite traffic patterns. Check the published direction for each field.","codes":["PA.I.A.K1"]} },
    { id: "asrs", label: "NASA safety reports · 14 CFR 91.25 · AC 00-46F", title: "NASA safety reports and near midair collisions", 
      body: `<p>A voluntary report to [[NASA]]’s Aviation Safety Reporting System ([[ASRS]]) helps others learn from a hazard or mistake, even when no rule was broken.</p>
<p><strong>First determine whether immediate notification is required.</strong> Check <a href="/lesson/gl11/ntsb">the NTSB rule</a> and any other reporting duties. Telling NASA does not satisfy those obligations. <span class="src">49 CFR 830.5, 830.15</span></p>
<h3>What if I did break a rule?</h3>
<p>You mishear a taxi instruction and turn left instead of right. Ground control records the turn, and you file a report. The FAA generally can’t use the ASRS report or what it learns from that report for enforcement. The independent recording still exists and can establish a violation. Accident and criminal information is excluded from this protection. NASA refers those reports without removing identities. <span class="src">14 CFR 91.25 · AC 00-46F</span></p>
<p><strong>Can a finding stand without a penalty?</strong> Yes. The FAA policy covers a civil penalty or certificate suspension when all the following conditions are met.</p>
<ul><li>The violation was inadvertent.</li><li>It involved no accident, criminal offense or §44709 action showing a lack of qualification or competency.</li><li>There was no qualifying violation finding in an FAA enforcement action in the five years before this event. Filing a previous safety report by itself doesn’t count.</li><li>The person can prove timely submission of a written report to NASA. Submit within 10 days of the violation or within 10 days of when you knew or should have known about it.</li></ul>
<p>Report promptly. Waiting for a letter from the FAA can put you outside the window. Keep NASA’s dated identification strip as evidence of submission. Check <a href="https://asrs.arc.nasa.gov/overview/immunity.html" target="_blank" rel="noopener">NASA’s explanation of the conditions</a> and <a href="https://asrs.arc.nasa.gov/" target="_blank" rel="noopener">reporting options</a>. <span class="src">AC 00-46F · 14 CFR 91.25</span></p>`, 
      viz: [{"type":"asrsgate"},{"type":"near-pass"}], 
      body2: `<h3>What if two airplanes nearly collide?</h3>
<p>Both pilots are safe. You told ATC, “That was close.” Did you start a [[near midair collision (NMAC)|Near midair collision]] report? ATC needs you to say so explicitly. Use the wording in <a href="https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_7.html" target="_blank" rel="noopener">AIM 7-7-3</a>. Say “I wish to report a near midair collision.”</p>
<p>A pass closer than 500 feet that creates a collision risk qualifies. A pilot or crew report that a collision hazard existed also qualifies, even if you can’t estimate the distance. The FAA urges an immediate report. Reach the nearest FAA air traffic facility or Flight Service by radio or phone. You can instead write to the nearest [[FSDO]]. <span class="src">AIM 7-7-3</span></p>
<p><strong>Keep the facts separate from estimates.</strong> Note the UTC time, place, altitude, aircraft involved, tracks, conditions, closest spacing and evasive action. Use the full list in AIM 7-7-3.</p>
<p><strong>What if the wingtips actually touched?</strong> Fly the airplane and get any emergency assistance you need. An in-flight collision calls for immediate NTSB notification by the operator, even with no apparent damage. <span class="src">AIM 6-3-2 · 49 CFR 830.5</span></p>`, 
      kdr: {"k":"A timely NASA safety report can help you qualify for a penalty waiver. Save the dated receipt.","d":"One pilot mishears a taxi instruction. Another knowingly ignores it to save time. Both file NASA reports that day. Which pilot could still qualify for a waiver?","r":"A NASA report can’t replace the operator’s immediate NTSB call after an in-flight collision."} },
    { id: "priv", label: "Private pilot privileges · 14 CFR 61.113", title: "Private pilot privileges and cost sharing", 
      body: `<p>A private pilot may generally carry passengers when qualified and current. Flying for [[compensation or hire]], or carrying passengers or property for compensation or hire, requires a specific exception. Even a benefit that just offsets your costs can be compensation. <span class="src">14 CFR 61.113(a) · AC 61-142</span></p>
<p><strong>Sharing costs.</strong> Before doing the math, ask two questions.</p>
<ul><li><strong>Why am I going?</strong> For a [[common purpose]], you need a genuine reason of your own to go. Would you make the trip without a rider?</li>
<li><strong>Who did I offer to fly?</strong> Advertising transportation to the public can be [[holding out]]. An even split won’t fix a public offer to fly anyone who pays. <span class="src">AC 61-142</span></li></ul>`, 
      viz: {"type":"costshare"}, 
      body2: `<h3>Read the bill</h3>
<p>Only fuel, oil, airport expenditures such as landing fees, and aircraft rental fees count. Leave out your time, insurance and maintenance reserves. A wet rental includes fuel, so don’t count the fuel twice.</p>
<p>For a qualifying trip you must pay at least your [[pro rata share]]. A $240 rental and a $30 landing fee total $270. With you and two friends aboard, $270 ÷ 3 = <strong>$90 minimum for you</strong>. Together, your friends can pay up to $180. <span class="src">14 CFR 61.113(c) · AC 61-142</span></p>
<h3>What if work pays?</h3>
<p>You fly yourself to a sales meeting. If the flight is merely incidental to your job and you carry no passengers or property for compensation or hire, reimbursement may fit the business exception. If your employer pays you to transport coworkers, the business exception won’t cover that flight. <span class="src">14 CFR 61.113(b) · FAA Mangiamele interpretation</span></p>
<details class="worked"><summary>Other narrow exceptions</summary>
<p>Check the conditions in §61.113(d) through (h) before relying on any exception. They cover certain charity or community flights under §91.146, authorized search and location expenses, demonstration flights by aircraft salespeople with at least 200 logged hours, specified towing operations and certain light-sport production flight tests. <span class="src">14 CFR 61.113, 91.146</span></p></details>
<h3>Your documents and medical</h3>
<p>Carry the same <a href="/lesson/rg1/elig">certificate, photo ID and medical</a> you carried as a student. Your logbook can stay home. <span class="src">14 CFR 61.3(a), (c)</span></p>
<p>Under [[BasicMed]] you fly on a U.S. driver’s license in place of a medical. The airplane may be authorized for at most 7 occupants and 12,500 lb, with no more than 6 passengers aboard, at or below 18,000 ft and 250 knots indicated. You need a physician’s exam within 48 calendar months and an online course within 24. If your most recent medical application was completed and denied, you can’t use BasicMed. See <a href="/lesson/gl17/med">BasicMed eligibility and records</a>. <span class="src">14 CFR 61.23(c)(3), 61.113(i) · Part 68</span></p>`, 
      kdr: {"k":"Before sharing expenses, a private pilot needs a common purpose with passengers and a personal reason to go.","d":"As a private pilot, you and two friends are making a qualifying shared trip. What must you pay toward a $210 wet rental and a $30 landing fee?","r":"A wet rental already includes fuel. Adding the fuel receipt would count it twice.","codes":["PA.I.A.K2","PA.I.A.K4","PA.I.A.K5"]} },
    { id: "current", label: "Staying current · 14 CFR 61.56, 61.57, 61.60", title: "Flight review, passenger currency and address changes", 
      body: `<p>A flight review and passenger currency are separate requirements. You need both to carry passengers.</p>
<p><strong>[[Flight review]].</strong> For a typical private airplane pilot, plan at least one hour of ground training and one hour of flight training with an authorized instructor. Use an aircraft you’re rated to fly. Review the current general operating and flight rules in Part 91 and fly the maneuvers the instructor selects. The instructor endorses your logbook after satisfactory completion. More practice may be needed.</p>
<p>A review on March 10, 2026 covers you through March 31, 2028. Count from the start of the 24th calendar month before the month you act as pilot in command. That check still matters on a solo flight.</p>
<p>Passing a practical test for a pilot certificate or rating, or completing a phase of [[WINGS]], within that window also counts. A student in training with a current solo endorsement is exempt. <span class="src">14 CFR 61.56 · AC 61-91K · AC 61-98E</span></p>
<h3>Carrying passengers in a 172</h3>
<p><strong>Passengers by day.</strong> For ordinary [[passenger currency]], find three takeoffs and three landings within the preceding 90 days. You must have been the sole manipulator of the controls. Match category, class and type if a type rating is required. Touch-and-goes count in the 172. To carry passengers in a tailwheel airplane you need full stops in a tailwheel airplane. <span class="src">14 CFR 61.57(a)</span></p>
<p><strong>Passengers at night.</strong> If any part of the passenger flight falls between one hour after sunset and one hour before sunrise, check for three takeoffs and three <strong>full-stop</strong> landings during that window in the preceding 90 days. The same control and aircraft requirements apply. Qualifying night takeoffs and full stops can also meet the daytime requirement. <span class="src">14 CFR 61.57(b)</span></p>
<p><strong>Allow for delays.</strong> With sunset at 19:30, the night window opens at 20:30. A planned 20:15 arrival that slips 20 minutes puts you inside it. <span class="src">14 CFR 61.57(b)</span></p>
<p><strong>Short on landings?</strong> Leave passengers behind. If you train with an instructor, agree on who will act as PIC before you fly. You can act as PIC under §61.57(e)(5) if you’re otherwise qualified, only you and your authorized instructor are aboard and the training is solely to regain this currency. An expired flight review still needs attention. <span class="src">14 CFR 61.56, 61.57(e)(5)</span></p>
<p>[[Proficiency]] means handling today’s conditions. Three calm landings may leave you unprepared for a gusty night arrival.</p>
<p>Record the flights that keep you current, as explained in <a href="/lesson/gl11/log">logging flight time</a>.</p>
<h3>Keeping your details current</h3>
<p>If your permanent mailing address changes, <a href="https://www.faa.gov/licenses_certificates/airmen_certification/update_address/index.cfm" target="_blank" rel="noopener">notify the FAA</a> in writing or online. After 30 days without notification you may no longer exercise your certificate privileges. Include your current residential address if you use a post office box. <span class="src">14 CFR 61.60</span></p>
<p>If you lose your certificate, the FAA can issue a temporary document good for up to 60 days while the replacement is processed. <span class="src">14 CFR 61.29(e)</span></p>`, 
      viz: {"type":"currency"}, 
      kdr: {"k":"Count the preceding 90 days for passenger currency and 24 calendar months for a flight review.","d":"Sunset is 19:30. Does a full stop at 20:15 count toward night passenger currency?","r":"A delay can put you in the night passenger window even if you took off in daylight.","codes":["PA.I.A.K1","PA.I.A.R1"]} },
    { id: "scn", label: "Flight decisions", title: "Currency and cost-sharing decisions", 
      body: `<p>A friend, a logbook entry and an offer to share costs can change what your certificate allows.</p>`, 
      viz: {"type":"scenario","opts":{"set":"gl11"}}, 
      kdr: {"k":"For passenger currency, count only takeoffs and landings you flew as the sole person on the controls.","d":"In the past 90 days you flew three takeoffs in a 172, but your instructor flew one of the three landings. Which count falls short for a daytime passenger flight?","r":"If a friend pays the entire rental on a shared trip, you may fall short of your required share. Count only eligible costs.","codes":["PA.I.A.R1","PA.II.A.R4"]} },
  ],
};

export const reasoning = {
  "log": {
  "question": "A private pilot without a complex endorsement is taking a lesson in a complex single and doing all the flying. Who may log pilot in command time?",
  "why": "Both of them. The private pilot logs it as sole manipulator of an airplane in a category and class they’re rated for. The instructor logs it for giving instruction and is the one acting as pilot in command.",
  "change": "Two private pilots fly a 172 together for two hours, each flying one hour. How much PIC time may the pilot in charge log?",
  "answer": "One hour, the time that pilot was sole manipulator. On a flight requiring one pilot, acting as pilot in command doesn’t by itself earn PIC credit.",
  "find": "logging pic time, sole manipulator, logbook entries, complex endorsement, high performance endorsement, tailwheel endorsement, 61.51, 61.31",
  "source": "14 CFR 61.51, 61.31"
},

  "exp": {
  "question": "This student has logged 41 hours, more than the 40 required. Which single flight would close the most gaps in the logbook?",
  "why": "The long solo cross-country. It adds solo and solo cross-country time and completes the 150 NM requirement at once. Night time would still be short, so the student also needs a night lesson.",
  "change": "Your checkride moves from June to August, and all 3 hours of test preparation were in April. What has to happen?",
  "answer": "You need 3 new hours of test preparation. For an August test, only training from June onward falls within the preceding 2 calendar months.",
  "find": "61.109, aeronautical experience, 40 hours, long solo cross country, 150 nm cross country, private pilot hour requirements, logbook audit",
  "source": "14 CFR 61.109(a), 61.1"
},







  "priv": {
    question: "You and two friends split the cost of flying to a race. Why can’t you advertise the same seats at the same price to strangers?",
    why: "Because offering rides to the public is holding out, which makes it a commercial operation. Private cost sharing also requires a common purpose, meaning you have your own reason to make the trip.",
    change: "A friend offers half the rental for a ride to a meeting. You have no reason to go there. Does paying half yourself solve that?",
    answer: "No. The passenger needs a ride but you lack your own reason to go there. Don’t offer this under the private expense-sharing exception.",
    find: "cost sharing, holding out, pro rata, compensation, common purpose, reimbursement",
    source: "14 CFR 61.113(c) · AC 61-142",
  },
  "current": {
    initial: {"mode":"pax","night":true},
    question: "Your recent practice was three daytime touch-and-goes. Your passenger is late, so the flight will now end well after dark. What experience are you missing?",
    why: "Three takeoffs and three full-stop landings made between one hour after sunset and one hour before sunrise in the preceding 90 days. Daytime landings and touch-and-goes don’t count for that window.",
    change: "Sunset is 18:10. You logged three takeoffs and full stops at 18:45 yesterday with the same sunset. Can those alone cover a passenger arrival at 19:25 tonight?",
    answer: "No. At 18:45 you were still 25 minutes short of the 19:10 start of the night passenger window. Check for three qualifying takeoffs and full stops within the night window in the preceding 90 days. Plan around delays before departing.",
    find: "night passenger currency, logbook, recent flight experience, full stop, flight review",
    source: "14 CFR 61.56, 61.57",
    lessonStart: true,
  },
  "system": {
    question: "You’re flying VFR in Class E at 8,500 ft with 4 miles of visibility. A friend insists a 5-mile visibility rule applies. Where do you settle it, and who is right?",
    why: "Settle it in 14 CFR 91.155, the basic VFR weather minimums in Part 91. Your friend is wrong. Below 10,000 ft in Class E you need 3 statute miles. The 5-mile rule starts at 10,000 ft.",
    change: "An old study guide and the current online regulation disagree about a rule. Which do you trust, and why?",
    answer: "Trust the current regulation in the electronic Code of Federal Regulations after confirming its effective date. A study guide or printed book can miss a later amendment.",
    find: "preflight action, CFR lookup, flight rules, applicability, where to find regulations, 5 mile visibility rule",
    source: "14 CFR 91.155, 91.103",
  },
  "course": {
    question: "You passed the knowledge test. Why does your instructor still want to see the codes on your score report?",
    why: "Because each code names a subject you missed, and you must show your instructor you understand it before the practical test. The examiner will also cover those subjects.",
    change: "Your knowledge test report lists PA.IV.B.K3, wind correction on approach and landing. What would show you understand the subject now?",
    answer: "Draw the expected drift, explain a correction and reverse the wind. Then practice maintaining the centerline with your instructor. The code points to wind correction on approach and landing.",
    find: "airman knowledge test report, AKTR, ACS code, wind correction, training standards",
    source: "14 CFR 61.39(a)(6) · FAA-S-ACS-6C",
  },
  "presolo": {
    question: "Why does the proposed solo airport matter when you’ve already flown the same pattern many times?",
    why: "Because the test covers the airspace and procedures of the airport where you’ll solo. Pattern direction, frequencies, taxi routes and nearby airspace can all differ from the field you know.",
    change: "The usual trainer is available, but your instructor proposes a different airport. What will you verify together?",
    answer: "That airport’s airspace, pattern direction and altitude, frequencies, taxi routes and local restrictions, plus any endorsement needed to fly there.",
    find: "pre solo written, pre-solo test, airport procedures, first solo, instructor endorsement",
    source: "14 CFR 61.87, 61.89, 61.93",
  },
  "ntsb": {
    question: "The cabin fire is out, everyone is safe and the pilot lands. Why might the operator still need to notify the National Transportation Safety Board (NTSB) immediately?",
    why: "Because an in-flight fire is on the list of serious incidents that must be reported immediately, even with no injury or damage. A written report follows only if there was an accident or the NTSB asks.",
    change: "No fire and no damage. A passenger breaks a wrist in turbulence but goes home the same day. Is this only an incident?",
    answer: "No. That fracture is a serious injury. The operator must notify the NTSB immediately and file the written accident report within 10 days. Hospitalization is a separate test.",
    find: "accident, incident, broken wrist, NTSB notification, report, 10 days, 48 hours",
    source: "49 CFR 830.2, 830.5, 830.15",
  },
  "ntsb/2": {
    question: "Does repairing your airplane count toward the NTSB’s $25,000 threshold for damage to other property?",
    why: "No. The $25,000 threshold covers only property other than the aircraft, such as a hangar. Damage to the airplane is judged by whether it is substantial, whatever the repair costs.",
    change: "Wingtip repair alone costs $28,000. Hangar repair is $3,000. No injuries or other triggers. Does adding those two bills trigger the immediate call?",
    answer: "No. Only the $3,000 counts toward the property threshold. The wingtip alone is excluded from substantial damage. Have the airplane inspected for damage beyond the tip.",
    find: "hangar strike, wingtip, property damage, $25000, NTSB, spar",
    source: "49 CFR 830.2, 830.5",
  },
  "asrs": {
    question: "You filed a voluntary safety report with NASA after a taxi mistake. Ground Control has a recording of the call. Why keep your receipt from NASA?",
    why: "To prove you filed within 10 days. The recording can still support a finding of a violation, but timely filing can get the civil penalty or suspension waived.",
    change: "You reported a hazard to NASA last year. You’ve never had an FAA violation finding. Does the five-year condition rule you out?",
    answer: "No. A voluntary report by itself is different from a qualifying violation finding in an FAA enforcement action. Check all the conditions for this event.",
    find: "NASA report, ASRS waiver, FAA enforcement, deadline, 10 days, five years, evidence",
    source: "14 CFR 91.25 · AC 00-46F",
  },
  "asrs/2": {
    question: "The other airplane passed so close you had to turn away. Do you need a measured distance before reporting the hazard?",
    why: "No. Your report that a collision hazard existed is enough. Once safe, tell ATC or Flight Service explicitly, “I wish to report a near midair collision.”",
    change: "You land safely, then learn the wingtips touched in flight. Can the operator wait for a repair estimate before notifying the NTSB?",
    answer: "No. The collision itself calls for immediate NTSB notification. Neither the bill nor a voluntary NASA report changes that duty.",
    find: "near miss,near midair collision,NMAC,close call,report unsafe traffic,wingtip collision,FAA safety report",
    source: "AIM 7-7-3 · 49 CFR 830.5",
  },
  "maint": {
    question: "Why doesn’t a maintenance release tell you the whole airplane is airworthy?",
    why: "Because the signature on a routine entry approves only the work described, such as one tire. Other discrepancies, inspections and today’s condition are separate questions.",
    change: "One mechanic did a repair, and another is approving the work. Whose name belongs in the record along with the description, date and approval details?",
    answer: "The person who actually performed the work, if different from the person signing. Find the performer’s name as well as the approving signature and certificate details.",
    find: "maintenance entry, logbook, airworthiness, release, return to service, Form 337",
    source: "14 CFR 43.9, 91.7, 91.417",
  },
  "maint/2": {
    question: "A student owns a standard-category trainer used only for personal Part 91 flying. Why can the student do a simple landing-light bulb change yet need someone else to sign?",
    why: "Because doing preventive maintenance and approving it are separate privileges. A student owner may do the work, but approving it takes at least a private pilot certificate.",
    change: "A private pilot replaces the bulb on their own trainer. Can the same pilot install a new GPS with new panel wiring as preventive maintenance?",
    answer: "No. That installation goes beyond the pilot privilege. A TSO authorization for the receiver doesn’t settle installation approval or authorize the work.",
    find: "preventive maintenance, aircraft owner, student privileges, TSO, STC, spark plug, bulb replacement, changing a tire, tire repair",
    source: "14 CFR 43.3, 43.7, 91.407 · Part 43 App. A(c)",
  },
  "ad": {
    question: "The airplane passed its annual inspection. An airworthiness directive (AD) also calls for a check every 50 hours in service. When did that 50-hour clock last start?",
    why: "At the last action that satisfied the directive. Here that was 1,405 hours, so the next is due at 1,455. The annual doesn’t reset that clock unless the same work was done and recorded then.",
    change: "An AD inspection repeats every 50 hours in service. It was last done at 1,405 hours. You’re at 1,452.5. How much extra time would a 2.5-hour flight leave?",
    answer: "Zero. You would arrive exactly at 1,455. Any extra time in service would put you over. Change the schedule to leave a margin or have the work done first.",
    find: "recurring AD, time in service, due, ten hour extension, airworthiness directives",
    source: "14 CFR 39.7, 91.409, 91.417",
  },
  "ad/2": {
    question: "A mechanic replaces a part covered by an airworthiness directive. How can you tell if the directive also covers the replacement?",
    why: "Compare the replacement’s model and serial number with the directive’s applicability statement. A directive follows the part, so a replacement in the affected range is covered too.",
    change: "A modification prevents the shop from inspecting a part as its airworthiness directive requires. Can the shop use its own substitute method?",
    answer: "No. A modification does not erase applicability. Check for an applicable FAA-approved alternative or obtain approval for one before relying on it.",
    find: "component serial number, AD applicability, changed product, alternative method of compliance, AMOC",
    source: "14 CFR 39.15, 39.17, 39.19",
  },
  "pic": {
    question: "The annual was signed yesterday, but the elevator binds during your control check. Which half of the airworthiness test does that fail?",
    why: "The condition test. An airworthy airplane must conform to its approved design and be in condition for safe operation. The records speak to conformity and to yesterday’s condition. You judge today’s condition as pilot in command.",
    change: "The airplane flies normally. There is no evidence of compliance with an applicable directive that was due yesterday. Does normal handling settle it?",
    answer: "No. Operating contrary to an applicable directive violates the rules, however well the airplane flies. Resolve the directive before flight.",
    find: "PIC responsibility, airworthy,airworthiness,current annual,stuck elevator,binding controls,control check,AD overdue",
    source: "14 CFR 3.5, 39.7, 91.3, 91.7, 91.403 · AFH 2",
  },
  "pic/2": {
    question: "The tower moved other traffic aside so you could land first in an emergency, and you broke no rule. When do you owe a report?",
    why: "Only if ATC asks for one. Then send a detailed report to the manager of that ATC facility within 48 hours of the emergency.",
    change: "As pilot in command you deviated from a Part 91 rule to handle an in-flight emergency requiring immediate action. What if the FAA asks for a written report?",
    answer: "Provide the written report under §91.3(c). That rule has no automatic 48-hour deadline. If you deviate from an ATC clearance or instruction, you also need to tell ATC as soon as possible.",
    find: "emergency authority,ATC emergency priority,emergency deviation,written report,48 hours,deviation from a clearance,91.123",
    source: "14 CFR 91.3, 91.123 · AIM 4-4-10",
  },
  "inop": {
    question: "Why can a broken item matter even when the day VFR rule says nothing about it?",
    why: "Because §91.205 is only one of four sources. The airplane’s certification rules, its equipment lists or an airworthiness directive can also require the item, and the failure itself may be a hazard.",
    change: "In a trainer eligible for §91.213(d), removing a failed optional instrument changes the empty weight and balance. Does placarding its control complete the job?",
    answer: "No. Removal needs proper maintenance and records, including updating affected loading information. The hazard determination still matters.",
    find: "broken landing light, broken equipment, instrument failure before takeoff, broken clock, flight with inoperative equipment, fly with broken equipment, no MEL, placard, deactivation, removal, inoperative, deferral",
    source: "14 CFR 91.213(d), 43.9 · AC 91-67A",
  },
  "inop/2": {
    question: "In the lower 48, sunset is at 19:30 and evening civil twilight ends at 20:00. Why might you need position lights at 19:45 even though you’re still logging daytime flight?",
    why: "Because position lights are required from sunset, while logged night starts at the end of civil twilight. The earlier time makes the airplane visible while daylight fades.",
    change: "In the lower 48 you land five minutes before sunset, but taxiing back will take ten minutes. Have you avoided the need for position lights?",
    answer: "No. The airplane is still operating when the sun sets. Plan for the entire operation, including taxi and reasonable delays.",
    find: "sunset vs night, failed position lights, navigation lights, taxi after sunset, civil twilight",
    source: "14 CFR 1.1, 91.205, 91.209",
  },
};
