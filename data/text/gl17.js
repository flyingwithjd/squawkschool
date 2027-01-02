// GL17 lesson text · Aeromedical Factors. Sources: PHAK (FAA-H-8083-25C) Ch 17; AIM 8-1; 14 CFR 61.23, 61.53, 61.113(i), 91.17, 91.211;
// FAA Aeromedical Advisory "A Pilot's Guide to Hypothermia and Hyperthermia" (FAA Safety Briefing).
export default {
  sections: [
    { id: "classes", label: "Medical classes · 14 CFR 61.23, 67.401", title: "Medical classes and special issuance",
      body: `<p>The class of medical you need depends on the privileges you use on that flight. Higher classes have stricter standards. First class requires 20/20 distant vision in each eye and an electrocardiogram at the first exam after 35, then yearly from 40. Third class requires 20/40. Glasses can be used for either. <span class="src">14 CFR 61.23 · 14 CFR 67.103, 67.111, 67.303</span></p>
<ul>
<li><strong>First class:</strong> acting as pilot in command with airline transport pilot privileges, such as an airline captain.</li>
<li><strong>Second class:</strong> exercising commercial privileges in an airplane, such as flying cargo or tours for pay. Most airline first officers can use it too.</li>
<li><strong>Third class:</strong> student, recreational and private flying. It also covers taking a practical test and instructing while acting as pilot in command.</li>
</ul>
<p>If you’re aiming for an airline career, the AIM suggests applying early for the highest class you’ll need. <span class="src">14 CFR 61.23(a) · AIM 8-1-1</span></p>
<h3>How privileges step down</h3>
<p>A higher class includes the lower ones. Each level of privilege runs on its own clock, and all the clocks start together in the exam month. When one runs out, the same card keeps working for the levels below. Count calendar months after the exam month, using your age on exam day. <span class="src">14 CFR 61.23(d) · PHAK 17</span></p>
<ul>
<li><strong>Airline captain privileges</strong> (first class only): 12 months under 40, 6 months at 40 or older.</li>
<li><strong>Commercial privileges</strong> (first or second class): 12 months at any age.</li>
<li><strong>Private privileges</strong> (any class): 60 months under 40, 24 months at 40 or older.</li>
</ul>
<p>Take a first-class exam at age 45 in January 2026. Captain privileges last through July 31, 2026, commercial through January 31, 2027, and private through January 31, 2028.</p>
<p>The usual mistake is adding the periods together, as if 24 private months began after the commercial year. They overlap. To check any flight, name the privilege you’ll use, then count from the exam month to the flight.</p>
<h3>Disqualifying conditions</h3>
<p>The medical standards name specific disqualifying conditions. For most, any history or diagnosis counts, however long ago. <span class="src">PHAK 17 · 14 CFR 67.307, 67.309, 67.311, 67.313</span></p>
<ul>
<li><strong>Heart:</strong> heart attack, angina, coronary heart disease that was treated or significant, valve replacement, permanent pacemaker, heart replacement.</li>
<li><strong>Neurological:</strong> epilepsy, and any unexplained disturbance of consciousness or temporary loss of nervous system control.</li>
<li><strong>Mental health and substances:</strong> psychosis, bipolar disorder, severe personality disorder, substance dependence, and substance abuse within the past 2 years.</li>
<li><strong>Diabetes</strong> that requires insulin or another glucose-lowering drug.</li>
</ul>
<p>The FAA can also disqualify for other conditions or medications that make flying unsafe.</p>
<h3>Special issuance</h3>
<p>With few exceptions, these conditions can be considered for certification. Through special issuance, the Federal Air Surgeon may grant an authorization if you show you can fly safely for its duration. Expect to provide records and test results. The authorization lasts a set period, may carry operating limits, and can require follow-up tests. Your certificate can’t outlast it, and renewal means showing again that you’re safe. <span class="src">14 CFR 67.401 · PHAK 17</span></p>
<p>For a stable condition that won’t progress, such as certain vision or limb impairments, the FAA may grant a Statement of Demonstrated Ability instead, sometimes after a medical flight test. It doesn’t expire. An examiner can reissue your certificate while the condition hasn’t worsened. <span class="src">14 CFR 67.401(b) · PHAK 17</span></p>
<p class="note">If any of this applies to you, gather your records and talk with an [[AME]] before you submit the application.</p>`,
      viz: {"type":"skill","opts":{"id":"medical-classes"}},
      kdr: {"k":"Commercial privileges last 12 months at any age. Captain privileges last 12 or 6. All periods start in the same exam month.","d":"At 30, you pass a second-class exam in April 2026. What are the last days for commercial and for private flying?","r":"Don’t add the private period onto the end of the commercial one. Both run from the exam month.","codes":["PA.I.A.K3"]} },




    { id: "med", label: "Medical certificates · 14 CFR 61.23, 61.53", title: "Medical certificates and BasicMed",
      body: `<p>To solo or fly privately in a typical trainer you need at least a [[third-class medical certificate|Third-class medical certificate]] from an [[aviation medical examiner|AME]], unless you qualify for [[BasicMed]]. Get the exam early in training so a medical problem doesn’t surface after you’ve spent money on lessons. <a href="/lesson/gl17/classes">Medical classes and special issuance</a> explains the first- and second-class certificates and what happens if a condition disqualifies you. <span class="src">14 CFR 61.23 · AIM 8-1-1</span></p>
<p><strong>Which birthday counts.</strong> Use your age on the examination date. For ordinary third-class privileges, count <strong>60 calendar months</strong> if under 40 or <strong>24</strong> if 40 or older. The first month you count is the month after your examination.</p>
<p>If you were 39 on March 10, 2026, the ordinary period runs through March 31, 2031. At 40 on exam day, it would run through March 31, 2028. Check your certificate for any earlier limit. <span class="src">14 CFR 61.23(d)</span></p>
<p><strong>Sport pilot privileges.</strong> By day, in an airplane that qualifies for sport pilot use, you can rely on a valid U.S. driver’s license instead of an FAA medical. This also applies to a private pilot flying under sport pilot limits. You must meet <strong>all four</strong> conditions.</p>
<ul><li>Obey every restriction on your driver’s license and any court or administrative order about your driving.</li>
<li>If you have ever applied for an FAA medical, you must have been found eligible for at least a third-class medical on your most recent application.</li>
<li>Your most recently issued FAA medical must not have been suspended or revoked, and your most recent special issuance authorization (the FAA’s discretionary approval for a pilot with a disqualifying condition) must not have been withdrawn.</li>
<li>You must not know, or have reason to know, of any medical condition that would make you unable to fly safely.</li></ul>
<p>A driver’s license alone doesn’t cover night flight. A sport pilot flying at night needs 3 hours of night training, an instructor’s endorsement, and either an FAA medical certificate or BasicMed. <span class="src">PHAK 17-2 and MOSAIC addendum · 14 CFR 61.23(c), 61.53, 61.303, 61.315, 61.329</span></p>`,
      viz: [{type:"medexpiry",opts:{initial:{month:2,year:2026}}},{type:"basicmed"}],
      body2: `<h3>Changes since the exam</h3>
<p>Suppose a new treatment makes you dizzy. [[Self-grounding]] applies even with current paperwork. If the operation requires a medical, don’t act as PIC or a required pilot crewmember when you know or have reason to know a condition prevents you from meeting the required medical standard. The same applies if medication or treatment prevents meeting it.</p>
<p>When relying on a U.S. driver’s license, including BasicMed, stay grounded if you know or have reason to know of a condition that would keep you from operating safely. Ask an AME when unsure. <span class="src">14 CFR 61.53 · AIM 8-1</span></p>
<h3>Could I use BasicMed?</h3>
<p>A student who has never held an FAA medical cannot start with BasicMed. To evaluate it for a later flight, check these items together.</p>
<ul><li>A valid U.S. driver’s license with its restrictions observed, and an FAA medical held at some point after July 14, 2006.</li>
<li>Your most recent FAA medical can have expired. It cannot have been suspended or revoked. Your most recent special issuance authorization cannot have been withdrawn, and your most recent medical application cannot have been completed and denied.</li>
<li>Count back from the flight. You need the medical education course within the preceding <strong>24 calendar months</strong> and a comprehensive exam by a state-licensed physician within the preceding <strong>48 calendar months</strong>. Track the two dates separately. Keep the signed Comprehensive Medical Examination Checklist ([[CMEC]]) and course certificate available in your logbook.</li>
<li>If diagnosed with a condition that may affect flying, be under the care and treatment of a state-licensed physician. Certain diagnoses require special issuance. Check § 68.9 and review eligibility with an AME.</li></ul>
<p><strong>Check the airplane, then the flight.</strong> For a private airplane trip, the airplane must be authorized for no more than <strong>7 occupants</strong> with a [[maximum takeoff weight|Maximum takeoff weight]] of <strong>12,500 lb or less</strong>. Leaving people or bags behind doesn’t change those limits.</p>
<p>Carry at most 6 passengers. Stay at or below 18,000 ft MSL and 250 KIAS, within the U.S. unless the other country authorizes the operation. Other operating and airspace rules still apply. A student pilot cannot carry passengers.</p>
<p><a href="https://www.faa.gov/licenses_certificates/airmen_certification/basic_med" target="_blank" rel="noopener noreferrer">Check FAA BasicMed eligibility ↗</a> <span class="src">14 CFR 61.23(c)(3), 61.89, 61.113(i) · Part 68</span></p>
<p><strong>Before every flight, try [[IMSAFE]].</strong> Check illness, medication, stress, alcohol, fatigue and emotion. A delay, a different plan or staying on the ground may be the right response even if the paperwork is valid. <span class="src">PHAK 2 · 14 CFR 61.53</span></p>`,
      kdr: { k: "A third-class medical normally lasts 60 calendar months if you’re under 40 on exam day, 24 if you’re 40 or older.", d: "At 40, you pass your third-class exam in February 2026. When does the usual period for private flying end?", r: "A current medical can’t tell you how a new treatment affects you. Stay grounded if it makes you dizzy.", codes: ["PA.I.A.K3", "PA.I.A.K5", "PA.I.A.K1"] } },

    { id: "alc", label: "Alcohol and drugs · 14 CFR 91.17 · AIM 8-1-1", title: "Alcohol and drugs",
      body: `<p>The <a href="/lesson/rg3/alc">alcohol rules</a> set four separate bars on crew duty: within 8 hours of drinking, while under the influence, at an alcohol concentration of 0.04 or more, or while using an impairing drug. Eight hours is only a <strong>legal minimum</strong>. The AIM suggests at least <strong>12 to 24 hours</strong> from [[bottle to throttle|Bottle to throttle]], depending on how much you drank. <span class="src">14 CFR 91.17(a) · AIM 8-1-1</span></p>`,
      viz: [{type:"alcohol"},{type:"medicine"}],
      body2: `<h3>Why eight hours may not be enough</h3>
<p>Alcohol leaves the body slowly, and nothing speeds that up. The PHAK notes that considerable amounts can remain for over 16 hours. Even one drink can impair vision and hearing. Small amounts dull judgment, slow reflexes and narrow vision.</p>
<p>A hangover is still impairment. Suppose you finished your last drink at 9 p.m. and wake at 6 a.m. with a headache and slow reactions. The eight hours ended at 5 a.m., but you’re still unfit to fly.</p>
<p>Altitude multiplies alcohol’s effect. The PHAK says two drinks at altitude may act like three or four. Alcohol interferes with the brain’s use of oxygen ([[histotoxic hypoxia|Histotoxic hypoxia]]) and makes disorientation more likely. <span class="src">AIM 8-1-1 · PHAK 17</span></p>
<h3>Checking an [[over-the-counter medication|Over-the-counter medication]]</h3>
<p><strong>Read the active ingredients.</strong> One cold remedy can combine several drugs. Sedating antihistamines slow reactions even when you feel alert. Watch for <code>PM</code> or <code>DM</code> on the label.</p>
<ul><li><strong>Don’t fly on these:</strong> diphenhydramine (Benadryl, many <code>PM</code> pain relievers), doxylamine (Unisom, NyQuil), chlorpheniramine, cetirizine (Zyrtec) and the cough suppressant dextromethorphan (<code>DM</code> products, DayQuil).</li>
<li><strong>Generally safe for flying</strong> once a new medicine has passed its ground trial: loratadine (Claritin), fexofenadine (Allegra), and plain acetaminophen or ibuprofen. <span class="src">FAA OTC Medications Reference Guide</span></li></ul>
<p>The illness itself can ground you. Ask whether you’d be safe to fly without the medicine.</p>
<p>Check the <a href="https://www.faa.gov/pilots/medical_certification/media/OTCMedicationsforPilots.pdf" target="_blank" rel="noopener">FAA guide to over-the-counter medicines ↗</a> and ask an aviation medical examiner (AME) about the specific product. For a new medicine, the FAA calls for at least a 48-hour [[ground trial|Ground trial]] without side effects. There can be longer restrictions or a need for medical review.</p>
<h3>How long to wait</h3>
<p>After a medicine on the FAA’s [[NO GO list|Over-the-counter medication]], or any that gave you side effects, wait at least <strong>five times the longest dosing interval</strong>. For a <code>DM</code> cough medicine labeled every 4 to 6 hours, that’s 5 × 6 = 30 hours.</p>
<p>Sedating antihistamines last longer, so they have fixed waits. [[Diphenhydramine|Diphenhydramine]] and doxylamine need at least <strong>60 hours</strong>. Chlorpheniramine needs <strong>5 days</strong>. The same 30-hour calculation falls short for all of them.</p><p>In a combination product, the longest wait governs. The <a href="https://www.faa.gov/ame_guide/media/AllergyAntihistamineImmunotherapyMedication.pdf" target="_blank" rel="noopener">FAA’s antihistamine guidance ↗</a> lists more drugs and rules out daily use of sedating ones.</p>
<p class="src">14 CFR 61.53 and 91.17 · AIM 8-1 · FAA medication guide</p>
<p><strong>Don’t fly while using marijuana</strong>, even where state law allows it. The PHAK quotes the FAA’s position that marijuana use by pilots is prohibited. The FAA’s “Do Not Issue” list also includes medical marijuana, even when it is legal or prescribed under state law. An AME can’t issue a medical certificate to someone using it, and only the FAA can grant clearance. Federal rules also bar crew duty while using any drug that affects you in a way contrary to safety. <span class="src">FAA Guide for Aviation Medical Examiners · Do Not Issue · PHAK 17 · 14 CFR 91.17(a)</span></p>`,
      kdr: { k: "A hangover can slow your reactions even after your body has cleared the alcohol.", d: "Eight hours have passed since the last drink. What two alcohol restrictions still apply to crew duties?", r: "A familiar cold remedy can contain several drugs. Check FAA guidance for every active ingredient.", codes: ["PA.I.H.K2", "PA.I.H.K3"] } },

    { id: "hyp", label: "Hypoxia · PHAK 17 · AIM 8-1-2 · 14 CFR 91.211", title: "Hypoxia: causes, symptoms and response",
      body: `<h3>One breath at two altitudes</h3>
<p>[[Hypoxia]] means your tissues aren’t getting or using enough oxygen. At altitude the cause is falling air pressure. Oxygen stays near 21% of the air, but each breath holds fewer molecules. At 13,000 ft pressure altitude, oxygen’s [[partial pressure]] is about 61% of its sea level value, so less pressure drives oxygen from your lungs into your blood.</p>
<p>The effects build with altitude. Night vision suffers first, as low as <strong>5,000 ft</strong> in the AIM and above about 4,000 ft in the PHAK. From 12,000 to 15,000 ft, judgment, memory, alertness and coordination decline. At 15,000 ft performance can deteriorate seriously within 15 minutes. <span class="src">AIM 8-1-2 · PHAK 17</span></p>
<p><strong>Some things bring hypoxia on lower.</strong> Carbon monoxide from smoking or exhaust and anemia reduce the oxygen your blood carries. Alcohol and sedating drugs such as antihistamines make the brain more sensitive. Fever, anxiety and extreme heat or cold raise the body’s demand for oxygen. Fitness and acclimatization don’t make you immune. <span class="src">AIM 8-1-2 · PHAK 17</span></p>`,
      viz: [{ type: "hypoxia" }, { type: "worked", opts: { example: "gl17/hyp" } }],
      body2: `<h3>Recognizing a change</h3>
<p>The first sign is often a change in behavior. A pilot may feel unusually confident or carefree ([[euphoria]]), become belligerent, respond slowly or fumble a simple calculation. Headache, drowsiness, dizziness, tingling, numbness and impaired vision are other clues. As it worsens, vision narrows and the lips and nail beds turn blue ([[cyanosis]]). Symptoms differ between people, but the AIM notes that one person’s symptoms stay consistent. That is why the FAA offers supervised altitude training. <span class="src">PHAK 17 · AIM 8-1-2</span></p>
<p><strong>Act on the symptoms.</strong> Keep control, use supplemental oxygen immediately and confirm it’s flowing. Descend to a safe lower altitude. With no oxygen aboard, start an emergency descent toward an altitude below 10,000 ft MSL, staying clear of terrain. Tell ATC, and land as soon as possible if symptoms persist. <span class="src">PHAK 17 · AC 61-107B</span></p>
<p><strong>[[Time of useful consciousness]]</strong> ([[TUC]]) is the time from losing your oxygen supply until you can no longer take effective action to save yourself. It ends before you pass out, and your performance can suffer almost at once. The PHAK table shows how fast it shrinks with altitude.</p>
<table><tr><th>Altitude</th><th>Time of useful consciousness</th></tr>
<tr><td>20,000 ft</td><td>30 minutes or more</td></tr>
<tr><td>25,000 ft</td><td>3 to 5 minutes</td></tr>
<tr><td>30,000 ft</td><td>1 to 2 minutes</td></tr>
<tr><td>35,000 ft</td><td>30 to 60 seconds</td></tr></table>
<p>Use these PHAK figures on test questions. <span class="src">PHAK 17, fig. 17-1 · AC 61-107B</span></p>
<p><strong>Published times disagree.</strong> At 20,000 ft the AIM says you lose the ability to take corrective action in 5 to 12 minutes, far sooner than the PHAK’s 30 minutes or more. These figures are averages, and people vary widely. A fast climb, physical effort and fatigue all shorten the time. Rapid decompression can cut it by half or more. Treat any table value as an illustration of the trend. At the first sign of hypoxia, use oxygen and descend. <span class="src">AIM 8-1-2 · AC 61-107B</span></p>
<h3>Time and altitude limits</h3>
<p>The legal limits from <a href="/lesson/gl2/oxygen">oxygen systems</a> sit well above the altitudes where hypoxia starts. In short, required crew must use oxygen after 30 minutes above 12,500 ft [[cabin pressure altitude|Cabin altitude]] and at all times above 14,000 ft, and every occupant must be provided oxygen above 15,000 ft. Count climb and descent time in the band. The AIM recommends oxygen above <strong>10,000 ft by day</strong> and <strong>5,000 ft at night</strong>. <span class="src">14 CFR 91.211(a) · AIM 8-1-2</span></p>`,
      kdr: { k: "As cabin pressure falls, less oxygen reaches your blood even though oxygen still makes up about 21% of dry air.", d: "A flight spends 50 minutes above 12,500 ft cabin pressure altitude, peaking at 13,500 ft. For how many minutes must the required crew use oxygen?", r: "Unusual confidence and missed calls can signal hypoxia. Act immediately, even before the rule requires oxygen.", codes: ["PA.I.H.K1a", "PA.I.H.R1", "PA.I.H.S1"] } },

    { id: "types", label: "Four kinds of hypoxia · PHAK 17", title: "Four kinds of hypoxia",
      body: `<p>The PHAK sorts hypoxia by the step that fails. Start with normal delivery, then change the cause. <span class="src">PHAK 17</span></p>
<ul><li><strong>Entry.</strong> At altitude, lower oxygen pressure drives less oxygen into the blood. That’s [[hypoxic hypoxia]].</li>
<li><strong>Capacity.</strong> [[Hemoglobin]] carries oxygen. Carbon monoxide occupies binding sites. Anemia or blood loss can also reduce capacity. That’s [[hypemic hypoxia]]. After donating one unit of blood, the FAA calls for 24 hours of recovery without symptoms, or 72 hours after a double donation. <span class="src">PHAK 17 · FAA AME Guide blood donation</span></li>
<li><strong>Flow.</strong> The blood can carry oxygen but too little reaches a tissue. Sustained high positive G, shock or reduced circulation in the cold can cause [[stagnant hypoxia]].</li>
<li><strong>Use.</strong> The tissues receive oxygen but can’t use it effectively. The PHAK calls this [[histotoxic hypoxia]] and includes alcohol and certain drugs as examples.</li></ul>`,
      viz: [{type:"oxygen-types"},{ type: "mnemo", opts: { set: "hypoxia" } }],
      body2: `<p><strong>Risks can combine.</strong> A smoker at altitude can have both lower oxygen pressure and less capacity to carry oxygen. The handbook compares possible effects of smoking at sea level to flying at 8,000 ft. This illustrates [[physiological altitude]]. Individual effects vary. <span class="src">PHAK 17</span></p>
<h3>Two gases to keep separate</h3>
<p><strong>CO.</strong> [[Carbon monoxide]] from exhaust is odorless and causes hypemic hypoxia. If you suspect it, shut off the heat, bring in fresh air and land. The full response is under <a href="/lesson/gl17/mot">carbon monoxide poisoning</a>. <span class="src">AIM 8-1-4 · PHAK 17</span></p>
<p><strong>CO₂.</strong> [[Dry ice]] in a cooler turns directly into [[carbon dioxide]] gas by [[sublimation]]. Sealing it can burst the container. Venting it into a small cabin can let CO₂ build up and displace breathable air. Resolve packaging, ventilation and applicable carriage rules before accepting it. Leave it behind if unsure. <span class="src">PHAK 17</span></p>`,
      kdr: { k: "Oxygen enters your blood in the lungs. Hemoglobin carries most of it, circulation delivers it and cells use it.", d: "Sketch the oxygen route and mark where high altitude, carbon monoxide, sustained high positive G and alcohol interfere.", r: "Carbon monoxide from smoking can reduce how much oxygen your blood carries, making hypoxia possible at lower altitudes.", codes: ["PA.I.H.K1a"] } },

    { id: "hv", label: "Hyperventilation · PHAK 17 · AIM 8-1-3", title: "Hyperventilation",
      body: `<p>During [[hyperventilation]], you breathe faster or deeper than your body needs and exhale too much [[carbon dioxide]]. <strong>Stress is a common trigger.</strong> An unexpected, stressful moment in flight can speed up your breathing without your noticing. Flying at higher altitude can do the same, with or without oxygen. <span class="src">AIM 8-1-3 · PHAK 17</span></p>
<p>The falling CO₂ level can cause lightheadedness, tingling, hot and cold sensations and impaired vision. Those feelings are alarming, so you may breathe even harder. If it continues, poor coordination and painful muscle spasms can incapacitate you, and you can eventually lose consciousness. <span class="src">AIM 8-1-3 · PHAK 17</span></p>
<p>[[Hypoxia]] causes similar symptoms, and low oxygen itself makes you breathe harder. Both can occur together, so deal with hypoxia first.</p>
<p><strong>Keep control of the airplane.</strong> Use supplemental oxygen if available. On a system with a 100% setting, select it and check delivery, including flow and mask fit. Descend to a safe lower altitude if hypoxia is suspected. Ask for help early. <span class="src">AIM 8-1-3 · AC 61-107B</span></p>
<p><strong>Restore a steady breathing rhythm.</strong> Deliberately slow the rate and reduce the depth of each breath. Talking aloud at a calm pace helps. Carbon dioxide builds back up on its own, and symptoms usually fade within a few minutes. Seek prompt medical help for symptoms that persist or worsen. <span class="src">PHAK 17 · AIM 8-1-3</span></p>
<p><strong>About the paper bag.</strong> The PHAK and AIM say breathing into a paper bag can raise carbon dioxide faster, so you may see that on the FAA knowledge test. Both put controlled breathing first, and the FAA’s own physiology course calls slowing your breathing the only treatment. We recommend leaving the bag out in flight: rebreathing lowers the oxygen you take in, which is dangerous if the cause is hypoxia. Current first-aid guidance from the Australian and New Zealand Committee on Resuscitation advises against it. <span class="src">PHAK 17 · AIM 8-1-3 · FAA CAMI, Introduction to Aviation Physiology · ANZCOR 9.2.8</span></p>`,
      viz: { type: "hypervent" },
      kdr: { k: "Overbreathing removes too much carbon dioxide. Low oxygen can trigger overbreathing, so both problems can occur together.", d: "A passenger feels dizzy despite wearing an oxygen mask. Name two things to check about oxygen delivery.", r: "Blaming tingling on anxiety can delay help. Address possible hypoxia before coaching a slower breathing rhythm.", codes: ["PA.I.H.K1b"] } },

    { id: "ears", label: "Ears and sinuses · PHAK 17 · AIM 8-1-2", title: "Ear and sinus pressure",
      body: `<p>The ear canal is open to the cabin. The middle ear, behind the eardrum, has only one narrow way in. The [[Eustachian tube]] connects it to the upper throat behind the nose. <strong>In a climb</strong>, cabin pressure falls. Expanding air behind the eardrum usually pushes the tube open and escapes. <strong>In a descent</strong>, rising cabin pressure pushes the drum inward. Air needs to get back in. Wait too long and the pressure difference itself can hold the tube closed, causing an [[ear block]]. <span class="src">PHAK 17 · AIM 8-1-2</span></p>
<p><strong>Equalize early and often</strong> by swallowing, yawning or tensing your throat muscles. If that doesn’t work, close your mouth, pinch your nose and try to blow <strong>gently</strong> through it. This is the [[Valsalva maneuver]]. Don’t force it. <span class="src">AIM 8-1-2 · PHAK 17</span></p>
<p><strong>An ear block can injure you.</strong> Severe pain and hearing loss can last from several hours to several days. The eardrum can rupture in flight or after landing, and fluid in the middle ear can become infected. <span class="src">AIM 8-1-2</span></p>`,
      viz: [{type:"earblock"},{type:"sinus"}],
      body2: `<h3>Upper teeth and sinus pain</h3>
<p>A [[sinus block]] happens most often in descent. Swelling can close the small openings to the nasal passages. A blocked frontal sinus can hurt over an eyebrow. A blocked maxillary sinus in the cheek can make your upper teeth ache. The pain is usually intense, and bloody mucus may come from the nose. <span class="src">AIM 8-1-2 · PHAK 17</span></p>
<h3>If a block develops in flight</h3>
<p>Continuing down widens the pressure difference and makes the pain worse. Reduce that difference first.</p>
<ol><li><strong>Level off</strong> and try again to equalize.</li>
<li>If the pain stays, <strong>climb</strong> back toward the altitude where it eased and try once more. Climbing lowers cabin pressure and shrinks the difference.</li>
<li>Once it clears, <strong>descend more slowly</strong> if you can and keep equalizing early and often.</li>
<li>If nothing relieves it, <strong>land as soon as possible</strong>.</li></ol>
<p>Tell ATC if you need to stop a descent or climb. The same steps apply to ear and sinus blocks. <span class="src">AC 61-107B · PHAK 17 · AIM 8-1-2</span></p>
<h3>Preventing a block</h3>
<p><strong>Stay on the ground</strong> with an upper respiratory infection or congestion from allergies. Sprays and drops can leave a passage blocked, and oral decongestants can impair performance. See a physician if an ear or sinus block doesn’t clear shortly after landing. <span class="src">AIM 8-1-2 · PHAK 17</span></p>`,
      kdr: { k: "As cabin pressure rises in descent, air must enter the middle ear to balance pressure across the eardrum.", d: "Your ears clear on descent but your upper teeth ache. Which sinus could be blocked?", r: "Pressing on with a descent through ear or sinus pain widens the pressure difference. Level off and equalize before going lower.", codes: ["PA.I.H.K1c"] } },

    { id: "sd", label: "Spatial disorientation · PHAK 17", title: "Spatial disorientation",
      body: `<p>[[Spatial disorientation]] is losing track of the airplane’s position, attitude or motion. Three systems keep you oriented: your eyes, the vestibular system in the inner ear, and the somatosensory or [[postural sense]] from skin, muscles and joints. Your eyes normally override the others. Without a clear horizon, false signals take over. In a coordinated turn you feel pressed straight into your seat, just as in level flight. <span class="src">PHAK 17</span></p>
<h3>Inside the inner ear</h3>
<p>Each of the three [[semicircular canals|Semicircular canal]] detects changes in rotation in a different plane. When the turn starts, fluid inside a canal lags and bends a partition over tiny sensory hairs. In a long, steady turn the fluid catches up. The turn can feel as if it stopped. As you roll out of a steady right turn, the fluid keeps moving briefly. You may feel a left turn even as your wings come level. <span class="src">PHAK 17, figs. 17-3 and 17-4</span></p>
<ul><li><strong>[[The leans]].</strong> A gradual bank can escape notice. An abrupt roll back to level feels like a bank the other way, tempting you to roll back into the original turn.</li>
<li><strong>[[Graveyard spiral]].</strong> A sustained turn feels like wings-level flight. You notice a loss of altitude and pull back while still banked, which tightens the descending turn.</li>
<li><strong>Graveyard spin.</strong> After recovering from a spin, you feel a spin in the opposite direction and may put the airplane back into the original spin.</li>
<li><strong>[[Coriolis illusion]].</strong> Looking down quickly during a prolonged turn stimulates another canal. You feel as though you’re tumbling and may maneuver abruptly to stop it. Keep head movements small. <span class="src">AIM 8-1-5</span></li></ul>`,
      viz: [{type:"spatialdis"},{type:"turnsense"}],
      body2: `<h3>Pitch or acceleration?</h3>
<p>The [[otolith organs|Otolith organ]] in the [[vestibule]] respond to gravity and straight-line acceleration. Without a clear horizon, your brain can confuse acceleration with tilt. <span class="src">PHAK 17</span></p>
<ul><li><strong>[[Somatogravic illusion]].</strong> Rapid acceleration, as on takeoff, feels nose-high and tempts you to push over. Rapid deceleration feels nose-low and tempts you to pull up toward a stall.</li>
<li><strong>[[Inversion illusion]].</strong> An abrupt level-off from a climb feels like tumbling backward. Pushing forward drives the nose down and can intensify the feeling.</li>
<li><strong>[[Elevator illusion]].</strong> An updraft feels like a climb and tempts you to push. A downdraft does the opposite. <span class="src">AIM 8-1-5</span></li></ul>
<p><strong>A turn can feel like a climb.</strong> The extra load in a level, banked turn can press you into the seat. Without a horizon, that pressure may feel like climbing. <span class="src">PHAK 17</span></p>
<h3>When your senses disagree</h3>
<p><strong>Prevent it on the ground.</strong> Get a weather briefing and stay out of conditions where the horizon disappears, including night flight over open water, unless you’re proficient on instruments. Illness, fatigue, medication, alcohol and mild hypoxia all raise the risk.</p>
<p><strong>If you lose outside references, trust the instruments</strong> and ignore what you feel. Cross-check attitude, heading, altitude and airspeed, keep head movements small and ask ATC for help promptly. <span class="src">PHAK 17 · AIM 8-1</span></p>
<details class="worked"><summary>Why can a pull make a spiral dive worse?</summary><p>Lift tilts with the airplane. A pull in a steep bank can tighten the turn and add load as speed builds. Airspeed increasing rapidly in an unstalled spiral is a different problem from a stalled, spinning wing.</p><p>The FAA spiral dive recovery: reduce power to idle, ease off excess load, roll the wings level with coordinated controls, then raise the nose gently. Restore climb power as speed stabilizes at climb speed. <span class="src">AFH 5, fig. 5-18</span></p></details>`,
      kdr: { k: "Your inner ear can stop sensing a steady turn. Without a clear horizon, cross-check reliable flight instruments.", d: "What would the heading indicator show in a steady right turn after the sensation of turning fades?", r: "Pulling back to stop an altitude loss while still banked can tighten a descending spiral.", codes: ["PA.I.H.K1d", "PA.I.H.R3"] } },

    { id: "opt", label: "Optical illusions · PHAK 17", title: "Optical illusions on approach and landing",
      body: `<p>You judge an approach by comparing the view with the one you know. When the runway or its surroundings differ, that comparison misleads you.</p>
<h3>When the runway looks different</h3>
<p><strong>Narrow runway.</strong> Less pavement fills your view. This [[runway width illusion]] makes you feel high, so you tend to fly low and risk hitting obstacles or landing short. A wider runway makes you feel low, so you tend to fly high, flare early, land hard or overshoot.</p>
<p><strong>Rising pavement or terrain.</strong> A [[runway slope illusion]] works the same way. An upslope makes you feel high and fly low. A downslope makes you feel low and fly high. <span class="src">AIM 8-1-5 · PHAK 17</span></p>
<p><strong>Few clues around the runway.</strong> Water, snow or dark ground removes the texture you use to judge height. You feel high and fly low. At night this is a [[black hole approach]]. <span class="src">AIM 8-1-5 · PHAK 17</span></p>`,
      viz: { type: "approachillusion", opts: { initial: "narrow", day: true } },
      body2: `<h3>What the weather changes</h3>
<ul><li><strong>Rain on the windscreen</strong> can make you feel higher than you are. Haze can make the runway look farther away. Either can draw you low.</li>
<li><strong>Exceptionally clear air</strong> can make a distant runway look close, leaving you high.</li>
<li><strong>Entering fog</strong> can feel like pitching up. An instinctive push could steepen the descent. Break off a visual approach before losing your references. <span class="src">PHAK 17 · AIM 8-1-5</span></li></ul>
<p><strong>Back up the picture with numbers.</strong> Before arrival, look up the runway’s width, slope and lighting in the Chart Supplement. A normal glidepath is about 3°, which works out to roughly <strong>300 ft above the runway for each nautical mile</strong> out, or about 900 ft at 3 NM. Add field elevation to get the altimeter reading. Use a [[PAPI]] or [[VASI]] when available, and go around if the approach becomes unstable. <span class="src">PHAK 17 · AIM 2-1-2, 8-1-5</span></p>`,
      kdr: { k: "A runway that’s narrower than usual or slopes uphill can make you feel high and tempt you to descend early.", d: "Your usual runway is 100 feet wide. What approach error might a 150-foot-wide runway invite?", r: "Over dark water, missing height cues can draw you low. Check altitude, distance and available glidepath guidance.", codes: ["PA.I.H.K1k"] } },

    { id: "mot", label: "Motion sickness and carbon monoxide · PHAK 17", title: "Motion sickness, carbon monoxide and chemical exposure",
      body: `<h3>Motion sickness</h3>
<p>[[Motion sickness]] starts when the brain gets conflicting signals. In a turn your eyes see a steady chart while your inner ear senses motion. Sweating, pallor, dizziness, nausea and vomiting follow. Anxiety early in training adds to it.</p>
<p>Tell your instructor early. Open the fresh air vents, look at objects outside and keep head movements small. It usually fades within the first few lessons and says nothing about your ability. Shorter flights and smoother days help at first.</p>
<p>Medicines such as dimenhydrinate (Dramamine) can help passengers, but pilots shouldn’t fly on them because they cause drowsiness. <span class="src">PHAK 17 · FAA AME Guide</span></p>`,
      viz: [{type:"cabin-clues"},{type:"cabinheat"}],
      body2: `<h3>Carbon monoxide in the cabin</h3>
<p>A cracked exhaust inside the <a href="/lesson/gl2/heat">cabin heater</a> lets [[carbon monoxide]] into the cabin. The gas has no color or smell. It binds to [[hemoglobin]] about 200 times as readily as oxygen, causing [[hypemic hypoxia]], and the body can take up to 48 hours to clear it. <span class="src">PHAK 17</span></p>
<p><strong>Tell it apart from airsickness.</strong> Suspect carbon monoxide when headache, drowsiness, blurred vision, dizziness or weakness appear with the heat on, especially in smooth air or in more than one person. One sick occupant is enough to act on. Tobacco smoke adds to the same load.</p>
<p><strong>Act immediately.</strong> Maintain control, shut off cabin heat and open fresh air vents and windows. In the 172S, push <code>CABIN HT</code> in, pull <code>CABIN AIR</code> out and open the vents and windows. Use oxygen if available, tell ATC, land as soon as possible and get medical care for everyone exposed. Have a mechanic inspect the airplane before it flies again. <span class="src">PHAK 17 · FAA Carbon Monoxide Safety · C172S POH 3</span></p>
<details class="worked"><summary>Before handling fuel, oil or hydraulic fluid</summary>
<p>Find clean water and the product’s [[Safety Data Sheet]] before you start. <strong>Section 4</strong> gives first aid. If fuel gets in an eye, start flushing with clean water immediately. Continue for at least 15 minutes and get medical attention right away. Have someone else call for help while you rinse.</p>
<p>Remove contaminated clothing and wash exposed skin with mild soap and water. A tiny puncture from pressurized hydraulic fluid needs immediate medical attention.</p>
<p><strong>Swallowed fuel or oil</strong> needs immediate medical help. After swallowing fuel, don’t induce vomiting and don’t take anything by mouth. Either can carry fuel into the lungs and cause severe damage.</p>
<p>For fumes, get away from the source into fresh air if you can do so safely. Seek prompt medical help for symptoms. If there’s an unexplained chemical smell after cleaning, keep everyone out and resolve the source before flying. <span class="src">PHAK 17-13 to 17-14 · OSHA SDS QuickCard</span></p></details>`,
      kdr: { k: "Suspected carbon monoxide exposure calls for immediate action, landing as soon as possible and urgent medical care.", d: "Which two changes to cabin heat and airflow help limit exposure while you follow the emergency checklist?", r: "It’s easy to mistake nausea for airsickness. Carbon monoxide can make you sick without any warning smell.", codes: ["PA.I.H.K1e", "PA.I.H.K1f"] } },

    { id: "stress", label: "Stress and fatigue · PHAK 17 · AIM 8-1-1", title: "Stress and fatigue",
      body: `<h3>When demands build</h3>
<p>[[Stress]] is the body’s response to demands. Stressors can be physical (noise, vibration), physiological (fatigue) or psychological (work or family trouble). [[Acute stress]] is the fight-or-flight response to an immediate threat. Heart rate and breathing rise. A little urgency sharpens attention, but too much narrows it to one task.</p>
<p>In flight, protect control of the airplane. Put off conversation, ask ATC to stand by, and prepare charts and frequencies during cruise.</p>
<p>[[Chronic stress]] builds from unrelenting pressure such as money, relationship or work problems until it exceeds your ability to cope. Performance then drops sharply. Pilots under that strain tend to take unwise risks, such as pressing into bad weather to keep a schedule. Stay on the ground and see a physician. <span class="src">PHAK 2 · PHAK 17 · AIM 8-1-1</span></p>`,
      viz: [{type:"stresscurve"},{type:"sleep-log"}],
      body2: `<h3>Fatigue can build quietly</h3>
<p>Fatigue degrades attention, coordination and communication, often before you feel tired. A missed call or a repeated checklist item can be the first sign. <span class="src">AIM 8-1-1</span></p>
<ul><li>[[Acute fatigue]] follows hard work, a long flight or one short night. Rest and about 8 hours of sound sleep usually cure it.</li>
<li>[[Skill fatigue]] is a form of acute fatigue. Timing slips, so a smooth maneuver breaks into separate steps, and attention narrows to the center of your view.</li>
<li>[[Chronic fatigue]] extends over a long period. The AIM describes it as too little recovery between bouts of acute fatigue. The PHAK adds that it usually has psychological roots, sometimes an underlying illness, and isn’t cured by ordinary rest. Sleep apnea is one treatable cause. See a physician. <span class="src">PHAK 17 · AIM 8-1-1 · FAA Fatigue in Aviation</span></li></ul>
<p>No amount of training overcomes fatigue in the cockpit. If you’re drowsy or losing your place in a checklist before takeoff, postpone the flight.</p>`,
      kdr: { k: "Fatigue can show up as skipped checklist items or missed calls before you feel tired.", d: "While tuning the radio, you drift into a right bank and miss traffic off the right wing. Which two checks would have caught those changes?", r: "Eight hours in bed can include long stretches awake. If you’re drowsy at preflight, postpone and rest.", codes: ["PA.I.H.K1g", "PA.I.H.K1h"] } },

    { id: "dehyd", label: "Dehydration, heat, cold and nutrition · PHAK 17 · FAA Aeromedical Advisory", title: "Dehydration, heat, cold and nutrition",
      body: `<p><strong>Plan for shade, water and breaks.</strong> Hot cockpits, wind, high altitude and diuretic drinks such as coffee, tea, alcohol and caffeinated soda all cause [[dehydration]]. The first noticeable effect is fatigue, followed by headache, cramps, sleepiness and dizziness.</p>
<p>Don’t wait for thirst. Most people feel thirsty only after losing about 1.5 quarts, or 2% of body weight, and a sip switches thirst off before the fluid is replaced. The PHAK suggests 2 to 4 quarts of water every 24 hours and drinking often on long flights whether thirsty or not. <span class="src">PHAK 17</span></p>
<p>[[Heatstroke]] means the body can no longer control its temperature. Confusion or collapse after heat exposure is an emergency, even if the person is still sweating. Call 911, move them somewhere cooler and cool them rapidly by soaking skin and clothing with cool water and moving air over them. Stay with them and give nothing to drink. <span class="src">PHAK 17 · CDC heat stroke</span></p>`,
      viz: {type:"ramp-health"},
      body2: `<h3>Plan for time on the ground</h3>
<p><strong>Eat regularly and carry a snack.</strong> A delayed fuel stop can turn a late lunch into a missed meal. Low blood sugar shortens attention and breaks up familiar habit patterns. <span class="src">PHAK 17</span></p>
<p>Dress for the temperature <em>outside</em> and carry suitable survival gear. After an unexpected landing, wind and wet clothing can cool you quickly. In flight, take cold symptoms seriously and consider an early landing. Watch for carbon monoxide when using cabin heat. <span class="src">FAA Aeromedical Advisory · PHAK 17</span></p>
<p><strong>Shivering, clumsy hands, slurred speech or confusion</strong> after cold exposure can warn of [[hypothermia]]. Judgment may slip before the person realizes it. Get emergency medical help. Move to shelter, replace wet clothing and warm the center of the body. <span class="src">CDC hypothermia</span></p>`,
      kdr: { k: "Loading on a hot ramp can dehydrate you before you feel thirsty. Plan water and shade breaks early.", d: "While waiting outside in the cold, a wet passenger shivers and fumbles with a zipper. What help do they need?", r: "Someone with heatstroke may still be sweating. For confusion after heat exposure, call 911 and start rapid cooling.", codes: ["PA.I.H.K1i", "PA.I.H.K1j"] } },

    { id: "eyes", label: "Vision in flight · PHAK 17 · AIM 8-1-6", title: "Vision in flight and collision avoidance",
      body: `<h3>Why short steps work</h3>
<p>The scan from <a href="/lesson/gl4/see">spotting traffic</a> is built around the [[fovea]], the small central patch of the retina that resolves fine detail. In one AIM example, an airplane recognizable at 7 miles in the fovea must come within 0.7 miles to be recognized outside it. Your peripheral vision catches motion, but a target on a collision course barely moves.</p>
<p><strong>Scan in short, regular steps</strong> of no more than 10°, pausing at least one second in each. Cover the sky above and below the horizon and move your head to see around posts. Spend no more than 4 to 5 seconds inside for every 16 seconds outside. Your eyes can take several seconds to refocus after looking at the panel. <span class="src">AIM 8-1-6</span></p>
<p><strong>Where the optic nerve leaves the retina</strong> there are no light receptors. Normally one eye covers the other’s [[anatomical blind spot]]. If a windshield post blocks one eye, traffic can sit unseen in the other eye’s blind spot. <span class="src">PHAK 17, fig. 17-15</span></p>
<p>In haze or above a blank cloud deck, [[empty-field myopia]] lets your eyes relax to a focus only 10 to 30 feet away. You look without seeing. Focus on a distant feature or light, then resume your [[scan]]. <span class="src">AIM 8-1-6 · PHAK 17</span></p>`,
      viz: [{type:"scanblock"},{type:"blindspot"},{type:"bearing",opts:{initial:1}}],
      body2: `<h3>Nearly fixed and getting bigger</h3>
<p>Traffic that grows without moving across the windshield is on a collision course. This is [[constant bearing, decreasing range]]. Take evasive action, keep that airplane in sight and then resume scanning, because there may be more traffic.</p>
<p>Use the horizon to judge relative height. Traffic above the horizon is probably on a higher flight path, and traffic below it is probably lower. Size alone is a poor guide, since a small airplane nearby can look like a large one far away. Most collisions happen in good weather, and radar service doesn’t remove the risk. <span class="src">AIM 8-1-8</span></p>
<h3>As the light changes</h3>
<p>Your retina has two kinds of receptors, [[rods and cones|Rods and cones]]. Cones give color and detail and crowd the fovea. Rods detect faint light and lie mostly outside the center.</p>
<ul><li><strong>Daylight.</strong> [[Photopic vision]] uses cones. Look directly at the target.</li>
<li><strong>Dawn, dusk and full moonlight.</strong> [[Mesopic vision]] uses both. Color and detail fade. The PHAK calls this the most dangerous period for viewing.</li>
<li><strong>Darkness.</strong> [[Scotopic vision]] relies on rods, with poor detail and no color. The center becomes a [[night blind spot]], so look 5° to 10° off center. <a href="/lesson/gl15/vision">Night vision</a> covers how to scan this way. <span class="src">PHAK 17</span></li></ul>
<p>For daytime glare, choose neutral gray lenses that block 70–85% of visible light. Darker lenses make instruments hard to read, and polarized lenses can black out displays and hide the glint off another airplane. <span class="src">FAA Sunglasses for Pilots</span></p>`,
      kdr: { k: "Scan in steps of 10° or less, pausing at least a second in each patch of sky.", d: "A post hides an airplane just right of the nose. If you lean left, which shifts more against the distant hills, the post or the traffic?", r: "On a steady heading, traffic that grows larger without moving across your windshield is an urgent collision warning.", codes: ["PA.I.H.K1k", "PA.I.H.R3"] } },

    { id: "dcs", label: "Scuba diving and DCS · PHAK 17 · AIM 8-1-2", title: "Scuba diving and decompression sickness",
      body: `<p>A diver breathes under increased pressure. More nitrogen dissolves in the tissues. After surfacing, the body needs time to get rid of the excess. As the aircraft climbs, another pressure drop can cause nitrogen bubbles to form. That’s [[decompression sickness|DCS]]. <span class="src">PHAK 17</span></p>
<h3>How long should everyone wait?</h3>
<p>For a single scuba dive, the [[AIM]] gives the following minimum waits for pilots and passengers. Start counting when the diver surfaces. <span class="src">AIM 8-1-2</span></p>
<ul><li>For flight altitudes <strong>up to 8,000 ft MSL</strong>, allow at least <strong>12 hours</strong> if no decompression stop was required, or <strong>24 hours</strong> if one was required.</li>
<li><strong>Above 8,000 ft MSL</strong>, allow at least <strong>24 hours</strong> after any scuba dive.</li></ul>
<p>Use the airplane’s altitude because the cabin could lose pressure. Meeting an AIM minimum doesn’t guarantee you’re fit to fly.</p>
<p><strong>For an actual trip,</strong> the FAA’s medical brochure advises at least 24 hours after any scuba dive. Repeated dives, several days of diving or required stops may call for longer waits. Follow the most conservative guidance for your dive and get advice from a dive medicine specialist. <span class="src">FAA altitude DCS · CDC diving</span></p>`,
      viz: { type: "divewait" },
      body2: `<h3>Recognize it even without a dive</h3>
<p>Flying at high altitude or a sudden loss of cabin pressure can cause DCS even in someone who hasn’t been diving. Watch for deep joint pain (the bends), tingling, confusion, a rash or breathing trouble. Symptoms can start hours after landing.</p>
<p><strong>If you suspect DCS in flight,</strong> use 100% oxygen immediately if available. Begin an emergency descent while maintaining terrain clearance, land as soon as possible and get urgent medical evaluation. Continue oxygen even if symptoms resolve. Keep any painful joint still and tell responders about altitude and dive exposure. <span class="src">PHAK 17 · Fig. 17-10</span></p>`,
      kdr: { k: "After scuba diving, plan around the highest flight altitude above sea level. A pressurized cabin can lose pressure.", d: "For a single dive without required decompression stops, compare the AIM’s recommended minimum waits for 8,000 and 8,500 ft MSL.", r: "Even if joint pain fades during descent, suspected decompression sickness still needs urgent medical evaluation.", codes: ["PA.I.H.K1l"] } },
    { id: "scn", label: "Flight decisions", title: "Are you fit to fly?",
      body: `<p>In each case, identify what would keep the airplane on the ground. When new information arrives, decide whether waiting alone could solve the problem.</p>`,
      viz: { type: "scenario", opts: { set: "gl17" } },
      kdr: { k: "A medication wait can end while congestion still puts your ears at risk during descent.", d: "Explain why a pilot with a hangover should postpone the flight even when a breath test reads zero.", r: "Waiting out new joint pain and tingling after scuba diving can delay urgent care. Call for emergency help.", codes: ["PA.I.H.R1", "PA.I.H.R2"] } },
  ],
};

export const reasoning = {
  "classes": {
  "question": "A 45-year-old passed a first-class medical exam. Nine months later, which privileges does that certificate still cover?",
  "why": "Commercial and private privileges. At 40 or older, airline captain privileges end after 6 calendar months. Commercial privileges continue through 12 months and private through 24.",
  "change": "What changes if that pilot was 35 on the day of the exam?",
  "answer": "Captain privileges last 12 months, ending together with commercial privileges. Private privileges last 60 months. The commercial period stays at 12.",
  "find": "first class medical duration,second class medical expiration,special issuance,statement of demonstrated ability,disqualifying medical conditions",
  "source": "14 CFR 61.23(d)"
},




  "med": {
    question: "You pass a third-class medical exam on March 10, 2026, at age 39, and turn 40 in April. How long can you use it for private flying, and why?",
    why: "Through March 31, 2031. Your age on the exam date controls. Under 40, the certificate lasts through the end of the 60th month after the exam month, and a later birthday doesn’t shorten it.",
    change: "Suppose you turned 40 on March 9, 2026, one day before your third-class exam. What is the usual last day for private privileges?",
    answer: "March 31, 2028. You were 40 at the exam. Count 24 calendar months from the end of March 2026. An earlier limit on the certificate controls. You still need to be fit for each flight.",
    find: "third class medical certificate expiration,turning 40,age at exam,calendar months,medical duration,AME,self-grounding",
    source: "14 CFR 61.23(d), 61.53",
  },
  "alc": {
    question: "It’s 05:00, eight hours after a pilot’s last drink. What has the clock established, and what hasn’t it?",
    why: "Only that the eight-hour minimum has passed. It says nothing about the pilot’s alcohol concentration, alertness or hangover, and any of those can still prohibit flying.",
    change: "Twelve hours after the last drink, a test shows an alcohol concentration of exactly 0.04. Can this pilot serve as a crewmember?",
    answer: "No. The rule includes 0.04 itself. More time on the clock cannot override that result or any other disqualifying condition.",
    find: "bottle to throttle,alcohol concentration,hangover,8 hours,0.04,91.17,alcohol and flying,alcohol waiting period,duration after drinking,fly after drinking,hours after drinking",
    source: "14 CFR 91.17(a) · AIM 8-1-1",
  },
  "stress": {
    lessonStart: true,
    initial: {phase:"busy"},
    question: "You’re tuning the radio while answering a passenger. Your attention stays inside. What could you miss about the airplane and nearby traffic?",
    why: "You could miss a developing bank and traffic outside. Here the airplane has drifted into a right bank and an airplane sits off the right wing while attention stays on the radio.",
    change: "You notice a right bank developing while a passenger asks about your arrival time. What can wait?",
    answer: "Defer the conversation. Regain control, check the flight path and look for traffic. If you need more time for a radio task, say so as workload permits.",
    find: "task saturation,overloaded,missed calls,work stress,tunnel vision,stress and performance,fixation",
    source: "PHAK 2, 17 · AIM 8-1-1",
  },
  "mot": {
    question: "Why might reading a chart in a turn make you queasy while your instructor feels fine?",
    why: "Your eyes and inner ear disagree. The chart looks still while your inner ear senses the turn. Your instructor, looking outside, sees the same motion they feel.",
    change: "Now you’re in smooth cruise with cabin heat on and the instructor develops a headache. What changes?",
    answer: "Suspect carbon monoxide. Maintain control, shut off the heat, maximize fresh air, follow the emergency checklist, use oxygen if safe and available, land as soon as possible and get urgent medical care. Don’t wait for a second person to become ill before acting on a suspected leak.",
    find: "motion sickness,airsickness,reading in flight,passenger sick,nausea,chemical exposure,hydraulic injection injury",
    source: "PHAK 17 · FAA Carbon Monoxide Safety",
  },
  "ears/2": {
    initial: {where:"cheek"},
    question: "On descent your ears clear, but your upper teeth start to ache. How could cabin pressure be involved?",
    why: "A blocked cheek sinus can cause pain felt in the upper teeth. The maxillary sinus sits just above them. If swelling closes its opening, rising cabin pressure during descent creates a painful pressure difference even when the ears clear.",
    change: "On descent the pain is just above an eyebrow. Does that rule out a sinus block?",
    answer: "No. A blocked frontal sinus hurts there. Level off, try a gentle Valsalva and climb if needed before descending more slowly. See a physician if the block doesn’t clear shortly after landing.",
    find: "sinus block,frontal sinus,maxillary sinus,brow pain,upper toothache,teeth hurt on descent,sinus pressure",
    source: "AIM 8-1-2 · PHAK 17",
  },
  "sd/2": {
    initial: {phase:"stop"},
    question: "Why can rolling out of a steady right turn feel like starting a left turn?",
    why: "Fluid in the inner ear keeps moving after the turn stops. It bends the sensing hairs the opposite way, and your brain reads that as a left turn.",
    change: "The sensation says left, but the attitude indicator shows level wings and the heading is steady. Should you bank right to cancel the feeling?",
    answer: "No. You could start another turn. Cross-check reliable instruments and use them to maintain control while the false sensation fades.",
    find: "semicircular canal,endolymph,inner ear,turn sensation,vestibular system,rollout,spatial disorientation",
    source: "PHAK 17 · AIM 8-1-5",
  },
  "eyes/2": {
    question: "On the ground, cover your left eye and look at a mark with your right. A second mark to its right disappears at one viewing distance. Why?",
    why: "At one angle its image falls where the optic nerve leaves the retina. That small area has no rods or cones. Move slightly and the image shifts onto light-sensitive cells again.",
    change: "Both eyes are open in the airplane, but a post blocks one eye’s view of a traffic target. Why move your head?",
    answer: "The other eye may have the target in its blind spot. Move your head to see around the post and scan in short steps so the target falls on a different part of the retina.",
    find: "optic disk,optic disc,anatomical blind spot,retina,optic nerve,one eye,blind spot experiment",
    source: "PHAK 17, Fig 17-15 · AIM 8-1-6",
  },
  "eyes/3": {
    question: "In steady flight one airplane moves sideways against the horizon. Another stays 20° right of the nose and grows larger. Which demands immediate action?",
    why: "The one holding 20° right of the nose. A growing target on a constant bearing is on a collision course. Take evasive action now.",
    change: "The other airplane moves sideways in the view. Is that enough to stop watching it?",
    answer: "No. It could still pass close, and either aircraft could turn. Keep scanning, monitor both targets and take timely action to avoid a conflict.",
    find: "constant bearing,decreasing range,closing traffic,airplane getting bigger,blossom effect,collision course,relative motion",
    source: "AIM 8-1-8 · AC 90-48E §8.1.8",
  },
  "med/2": {
    initial: {seats:8,pax:1},
    question: "An airplane is authorized for eight occupants. Could you bring it within the BasicMed aircraft limits by taking just one passenger?",
    why: "No. For a private airplane trip under BasicMed, the airplane must be authorized for at most seven occupants. The separate limit of six passengers applies to the people you actually take.",
    change: "An airplane is authorized for seven occupants. Its maximum takeoff weight is 12,600 lb and today it weighs 10,800 lb. Does it qualify for a private BasicMed flight?",
    answer: "The occupant limit works, but the authorized maximum weight is too high. Loading below 12,500 lb doesn’t change the aircraft’s maximum.",
    find: "BasicMed aircraft, BasicMed seats, maximum takeoff weight, BasicMed passenger limit, seven occupants, 7 occupants, CMEC",
    source: "14 CFR 61.113(i) · Part 68",
  },
  "dcs": {
    question: "A passenger surfaced 15 hours ago after one scuba dive with no required stops. How does the AIM minimum change if you fly at 8,500 ft MSL instead of 8,000 ft?",
    why: "It doubles from 12 to 24 hours. The AIM recommends at least 12 hours for flights up to 8,000 ft MSL after a dive with no required stop, and at least 24 hours above 8,000 ft.",
    change: "A passenger surfaced 15 hours ago after a dive that required a decompression stop. Would a route at 8,000 ft MSL instead of 8,500 ft meet the AIM minimum?",
    answer: "No. After that kind of dive, the recommended minimum is 24 hours for either route. Delay and check any longer dive-specific limits.",
    find: "flying after scuba diving, decompression stop, bends, dissolved nitrogen, cabin altitude, 8000 feet",
    source: "AIM 8-1-2 · PHAK 17 · FAA altitude DCS",
  },
  "alc/2": {
    question: "A cold medicine containing diphenhydramine says “every 4 to 6 hours.” Why can’t you use that interval to schedule your next flight?",
    why: "Diphenhydramine has its own fixed wait of at least 60 hours. Its sedating effect outlasts the dosing interval, so the usual five-interval calculation of 30 hours falls 30 hours short.",
    change: "You waited out the drug-specific restriction but still have badly blocked ears. What changed?",
    answer: "The medication clock has run out. Congestion still puts you at risk of a painful block on descent. Postpone the flight until well and reassess.",
    find: "antihistamine, active ingredients, 48 hour ground trial, dose interval, OTC cold medicine, diphenhydramine, chlorpheniramine",
    source: "14 CFR 61.53 and 91.17 · AIM 8-1-1 · FAA OTC Medications Reference Guide",
  },
  "dehyd": {
    lessonStart: true,
    initial: {case:"cold"},
    question: "Why pack for the wait outside when the airplane has cabin heat?",
    why: "An unplanned landing or a long delay can leave you outside without cabin heat. Wind and wet clothing drain body heat, and cold erodes judgment before you notice.",
    change: "Your passenger is sweating heavily on a hot ramp and suddenly seems confused. What does that change, and what do you do?",
    answer: "Confusion makes it an emergency. Suspect heatstroke even with sweating. Call 911, move the person out of the heat, begin rapid cooling and stay with them.",
    find: "overheating,heatstroke,hot ramp,delay,missing meals,cold weather,slurred speech,wet clothing",
    source: "PHAK 17 · CDC heat stroke · CDC hypothermia",
  },
  "stress/2": {
    question: "How can a familiar task become a warning sign of fatigue?",
    why: "You may still know the checklist and the maneuver. If your timing starts to slip or your attention narrows, you can miss a step without realizing it.",
    change: "You slept eight hours but keep skipping lines on the checklist. Can the flight go ahead just because you met a sleep goal?",
    answer: "Time in bed doesn’t establish alertness. Repeated errors call for a pause. Postpone the flight, rest and reassess. Get medical help for persistent fatigue.",
    find: "fatigue,sleep debt,acute fatigue,chronic fatigue,skill fatigue,restorative sleep,sleep diary",
    source: "PHAK 17 · AIM 8-1-1",
  },
  "mot/2": {
    initial: {cabin:"leak"},
    question: "Soon after the cabin heat comes on, a passenger develops a headache. Why suspect an exhaust leak even if the cabin smells normal?",
    why: "You may smell other exhaust products, but carbon monoxide itself has no odor. A cracked exhaust can let CO into heated air. Once in the blood it reduces the oxygen hemoglobin can carry.",
    change: "Only one occupant feels dizzy and the detector is quiet. How do you respond?",
    answer: "Treat it as possible carbon monoxide exposure. Symptoms can be the first warning. Shut off the heat, maximize fresh air, use oxygen if available, land as soon as possible and get medical help.",
    find: "carbon monoxide poisoning,no exhaust smell,heater leak,exhaust muffler,carbon monoxide detector,cabin heat,CO exposure",
    source: "PHAK 17 · FAA Carbon Monoxide Safety",
  },
  "eyes": {
    lessonStart: true,
    initial: {block:6},
    question: "Why does leaning a few inches reveal an airplane that you couldn’t see by moving your eyes alone?",
    why: "Leaning moves your eye to a new line of sight. The nearby post shifts across your view much more than the distant airplane, uncovering the sky it hid. Moving your eyes alone leaves that line of sight unchanged.",
    change: "Your passenger sees traffic right of the nose, but a post blocks your view. What should you do while receiving radar advisories?",
    answer: "Shift your head and scan that area in small steps. Tell ATC if you still don’t see it. Radar advisories supplement your lookout and don’t replace it.",
    find: "spotting airplanes,structural blind spots,eye scan,windshield post,visual scanning,glare,seeing traffic,sunglasses",
    source: "AIM 8-1-6 · AIM 8-1-8",
  },
  "opt": {
    question: "You’re used to a 100-foot-wide runway. Today’s runway is 60 feet wide. From your normal approach height, how will your height seem, and what error follows?",
    why: "You’ll feel too high and tend to fly too low. The narrow runway fills less of the windshield, like your home runway seen from higher up. Descending to restore the familiar picture puts you below a safe path.",
    change: "Your destination runway is narrower than usual and haze hides the town behind it. How do those two cues combine?",
    answer: "Both pull you low. A narrow runway and haze each create the impression of being higher or farther out than you are. Rely on your altimeter and glidepath guidance, and go around if the approach becomes unstable.",
    find: "runway illusion,water refraction,rain on windscreen,haze on final,ground lighting illusion,clear air,sloping terrain",
    source: "PHAK 17 · AIM 8-1-5",
  },
  "sd": {
    question: "You rolled briskly out of a slow right bank you never noticed. The wings are level, but you feel banked left. Why?",
    why: "Your inner ear sensed only the correction. The slow roll to the right went unnoticed, so the quick roll left back to level feels like the start of a left bank. This is the leans, and it tempts you to roll right again.",
    change: "The attitude indicator shows a right bank, the heading is increasing and altitude is dropping. What would be risky about pulling just because you feel level?",
    answer: "The instruments agree on a right turn. Pulling while banked can tighten the descending turn. Check attitude and airspeed, use the trained recovery and get help early.",
    find: "losing the horizon,seat of the pants,why turns feel level,vestibular illusions,canal fluid,spiral dive",
    source: "PHAK 17 · AIM 8-1-5 · AFH 5",
  },
  "ears": {
    question: "Why could a passenger with clear ears on takeoff have severe pain on the way down?",
    why: "Air leaves the middle ear easily but has trouble getting back in. On the climb, expanding air pushes its way out. On descent, rising cabin pressure has to be matched by air flowing back up the Eustachian tube, and a small blockage can let the pressure difference hold that tube shut.",
    change: "The pain keeps building and a gentle Valsalva doesn’t clear the ear. What do you do with the airplane?",
    answer: "Level off and try again. If the pain stays, climb until it eases and try once more, because lower cabin pressure shrinks the difference across the eardrum. Then descend more slowly. Land as soon as possible if nothing helps.",
    find: "ear pressure,earache,ear block in flight,ears won’t clear,Eustachian tube,decongestant spray,barotrauma,allergy",
    source: "AIM 8-1-2 · PHAK 17 · AC 61-107B",
  },
  "hv": {
    lessonStart: true,
    initial: {scenario:"high"},
    question: "At 13,000 ft without added oxygen, a pilot is breathing fast and feels tingling. Why is it unsafe to treat this as simple overbreathing?",
    why: "Low oxygen could be the cause. Hypoxia and hyperventilation both cause tingling and lightheadedness, and low oxygen itself speeds up breathing. Use oxygen and descend first, then slow your breathing.",
    change: "At a cabin pressure altitude of 15,500 ft your passenger feels dizzy, breathes fast and reports tingling while wearing an oxygen mask. What do you do before coaching slower breathing?",
    answer: "Treat it as possible hypoxia. Select 100% oxygen if the system allows, confirm flow and mask fit, descend to a safe lower altitude and get help. A mask can leak or lose its supply.",
    find: "hyperventilation,paper bag,rapid breathing,CO2 loss,hyperventilation versus hypoxia,tingling",
    source: "AIM 8-1-3 · PHAK 17 · AC 61-107B",
  },
  "types": {
    initial: {mode:3},
    question: "How could a pilot breathing normal air still be short of oxygen?",
    why: "The problem can be after the lungs. Blood must carry the oxygen and reach the tissue, and cells must use it. A failure at any of those steps causes hypoxia even in normal air.",
    change: "During a sustained high-G maneuver, blood still carries oxygen but less of it reaches the brain. Which step has changed?",
    answer: "Flow. That is stagnant hypoxia. In hypemic hypoxia it’s the carrying capacity that falls.",
    find: "oxygen transport,oxygen use,stagnant hypoxia,histotoxic hypoxia,hemoglobin,G loading",
    source: "PHAK 17",
  },
  "types/2": {
    question: "Why can a heater leak and a cooler of dry ice both present a hazard even near sea level?",
    why: "Both release an invisible gas that makes the cabin air unsafe to breathe. A cracked exhaust inside a heater lets in carbon monoxide, which blocks oxygen transport in the blood. Dry ice gives off carbon dioxide, which can build up and displace breathable air.",
    change: "A passenger offers to tape the cooler airtight to keep the gas inside. Does that solve the problem?",
    answer: "No. Gas released by the dry ice can raise pressure enough to burst the package. Resolve the packaging, ventilation and carriage requirements on the ground or leave it behind.",
    find: "carbon monoxide,carbon dioxide,CO,CO2,dry ice,cabin heater,sublimation",
    source: "PHAK 17 · AIM 8-1-4",
  },
  "hyp": {
    question: "Air at 13,000 ft is still about 21% oxygen. How can a pilot there be short of oxygen?",
    why: "Each breath holds fewer oxygen molecules. Lower air pressure means fewer molecules of every gas in the same volume, so oxygen’s partial pressure is only about 61% of its sea level value and less oxygen passes into the blood.",
    change: "Ten minutes into a leg at 13,000 ft, your normally careful copilot misses two calls and laughs it off. Why shouldn’t you wait for the 30-minute oxygen limit?",
    answer: "The limit is a legal minimum, and hypoxia can start sooner. Unusual cheerfulness and missed calls are warning signs. Use oxygen if you have it, descend to a safe lower altitude and get help.",
    find: "hypoxia,euphoria,partial pressure,oxygen percentage,oxygen saturation,TUC",
    source: "PHAK 17 · AIM 8-1-2",
  },
  "hyp/2": {
    question: "Cabin pressure altitude climbs from 10,000 ft to 13,000 ft and later returns to 10,000 ft. When does the 30-minute oxygen clock start and stop?",
    why: "It starts as you climb through 12,500 ft and stops as you descend back through it. Time spent climbing and descending inside the band counts just like level cruise.",
    change: "Above 12,500 ft cabin pressure altitude, you spend 4 minutes climbing, 30 minutes level at 13,000 ft and 4 minutes descending. How long must the required crew use oxygen?",
    answer: "The total is 38 minutes in the band. The crew must use oxygen for at least the 8 minutes beyond 30. Plan for earlier use when appropriate.",
    find: "oxygen rule,crew oxygen,30 minutes,cabin pressure altitude,passenger oxygen",
    source: "14 CFR 91.211(a) · AIM 8-1-2",
  },
};
