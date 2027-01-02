// GL17 lesson text · Aeromedical Factors. Sources: PHAK (FAA-H-8083-25C) Ch 17; AIM 8-1; 14 CFR 61.23, 61.53, 61.113(i), 91.17, 91.211;
// FAA Aeromedical Advisory "A Pilot's Guide to Hypothermia and Hyperthermia" (FAA Safety Briefing).
export default {
  sections: [
    { id: "med", label: "Medical certificates · 14 CFR 61.23, 61.53", title: "Medical certificates and BasicMed",
      first: {more:"Which medical, which date and which flight",text:`You pass a third-class medical exam on March 10, 2026, at age 39 and turn 40 in April. Does your birthday shorten the certificate’s usual five-year period for private flying? <strong>Use your age on exam day.</strong> Then count to the end of the last calendar month. Check your fitness again for every flight.`},
      body: `<p>For a typical student solo or private flight in a trainer, one common route is a [[third-class medical certificate|Third-class medical certificate]] from an [[aviation medical examiner|AME]]. Eligible pilots may have other options, including [[BasicMed]]. <span class="src">14 CFR 61.23</span></p>
<p><strong>Which birthday matters?</strong> Use your age on the examination date. For ordinary third-class privileges, count <strong>60 calendar months</strong> if under 40 or <strong>24</strong> if 40 or older. The first month you count is the month after your examination.</p>
<p>If you were 39 on March 10, 2026, the ordinary period runs through March 31, 2031. At 40 on exam day, it would run through March 31, 2028. Check your certificate for any earlier limit. <span class="src">14 CFR 61.23(d)</span></p>
<p><strong>Flying under sport pilot privileges?</strong> By day, in an airplane that qualifies for sport pilot use, you can rely on a valid U.S. driver’s license instead of an FAA medical. This also applies to a private pilot flying under sport pilot limits. You must meet <strong>all four</strong> conditions.</p>
<ul><li>Obey every restriction on your driver’s license and any court or administrative order about your driving.</li>
<li>If you have ever applied for an FAA medical, you must have been found eligible for at least a third-class medical on your most recent application.</li>
<li>Your most recently issued FAA medical must not have been suspended or revoked, and your most recent special issuance authorization (the FAA’s discretionary approval for a pilot with a disqualifying condition) must not have been withdrawn.</li>
<li>You must not know, or have reason to know, of any medical condition that would make you unable to fly safely.</li></ul>
<p>A driver’s license alone doesn’t cover night flight. A sport pilot flying at night needs 3 hours of night training, an instructor’s endorsement, and either an FAA medical certificate or BasicMed. <span class="src">PHAK 17-2 and MOSAIC addendum · 14 CFR 61.23(c), 61.53, 61.303, 61.315, 61.329</span></p>`,
      viz: [{type:"medexpiry",opts:{initial:{month:2,year:2026}}},{type:"basicmed"}],
      body2: `<h3>What changed since the exam?</h3>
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
      first: { more: "Alcohol, medications and waiting periods", text: `Eight hours since your last drink is only one test. The rules also bar acting as a crewmember while under the influence, with an alcohol concentration of 0.04 or more, or using a drug that impairs safety. <strong>Still feel the effects? Stay on the ground.</strong></p><p>For a cold remedy, check the illness and <strong>every active ingredient</strong> against current FAA guidance before calculating any wait. Ask an aviation medical examiner when unsure. Some drugs are incompatible with flying.` },
      body: `<p><strong>Each restriction stands on its own.</strong> You can’t act as a crewmember in any of these circumstances. <span class="src">14 CFR 91.17(a)</span></p>
<ul><li>within <strong>8 hours</strong> after drinking any alcoholic beverage</li>
<li>while under the influence of alcohol</li>
<li>while using a drug that impairs your ability to perform safely</li>
<li>with a blood or breath alcohol concentration of <strong>0.04</strong> or more.</li></ul>
<p>Eight hours is a <strong>legal minimum</strong>. For [[bottle to throttle|Bottle to throttle]] planning, the AIM suggests allowing at least <strong>12 to 24 hours</strong> depending on how much you drank. <span class="src">AIM 8-1-1</span></p>`,
      viz: [{type:"alcohol"},{type:"medicine"}],
      body2: `<h3>What if you slept through the eight hours?</h3>
<p>Suppose you finished your last drink at 9 p.m. The eight hours end at 5 a.m. You wake up with a headache and you’re slow to react. <strong>Stay on the ground.</strong> Even after the alcohol is gone, a hangover can interfere with a scan for traffic or a quick decision. Coffee can’t speed up alcohol elimination.</p>
<p>Alcohol also makes a pilot more susceptible to disorientation and hypoxia. It can interfere with how cells use oxygen, an example of [[histotoxic hypoxia|Histotoxic hypoxia]]. <span class="src">AIM 8-1-1 · PHAK 17</span></p>
<p><strong>What if your passenger appears intoxicated?</strong> On an ordinary flight, don’t take them along. The rule also covers someone whose behavior or physical signs show they’re under the influence of drugs. It makes exceptions for an emergency and, for drugs, a medical patient under proper care. <span class="src">14 CFR 91.17(b)</span></p>
<h3>Checking an [[over-the-counter medication|Over-the-counter medication]]</h3>
<p><strong>Read the active ingredients.</strong> A cold remedy can combine several drugs. A pilot who feels alert can still have slower reactions. Congestion itself can cause a painful ear or sinus block on descent. Postpone the flight if the illness or treatment could affect your ability to fly safely.</p>
<p>Check the <a href="https://www.faa.gov/pilots/medical_certification/media/OTCMedicationsforPilots.pdf" target="_blank" rel="noopener">FAA guide to over-the-counter medicines ↗</a> and ask an aviation medical examiner (AME) about the specific product. For a new medicine, the FAA calls for at least a 48-hour [[ground trial|Ground trial]] without side effects. There can be longer restrictions or a need for medical review.</p>
<h3>Why the dose interval can mislead you</h3><p>For a medicine on the FAA guide’s [[NO GO list|Over-the-counter medication]], or one that caused side effects before, the guide calls for waiting at least five dose intervals after the last dose. Use the longest listed interval. Check for longer, drug-specific waits first.</p><p>Suppose both packages say “every 4 to 6 hours.” Five times the longer interval gives 30 hours. That falls short for both products in this exercise. The FAA guide lists at least <strong>60 hours</strong> after the last dose of [[diphenhydramine|Diphenhydramine]] in Product A and <strong>5 days</strong> for chlorpheniramine in Product B.</p><p>A waiting period alone cannot establish fitness. Check the condition, any combination ingredients and the <a href="https://www.faa.gov/ame_guide/media/AllergyAntihistamineImmunotherapyMedication.pdf" target="_blank" rel="noopener">FAA’s antihistamine guidance ↗</a> with an AME. Some products are incompatible with flying.</p>
<p class="src">14 CFR 61.53 and 91.17 · AIM 8-1 · FAA medication guide</p>
<p><strong>Don’t fly while using marijuana</strong>, even where state law allows it. The PHAK quotes the FAA’s position that marijuana use by pilots is prohibited. The FAA’s “Do Not Issue” list also includes medical marijuana, even when it is legal or prescribed under state law. An AME can’t issue a medical certificate to someone using it, and only the FAA can grant clearance. Federal rules also bar crew duty while using any drug that affects you in a way contrary to safety. <span class="src">FAA Guide for Aviation Medical Examiners · Do Not Issue · PHAK 17 · 14 CFR 91.17(a)</span></p>`,
      kdr: { k: "A hangover can slow your reactions even after your body has cleared the alcohol.", d: "Eight hours have passed since the last drink. What two alcohol restrictions still apply to crew duties?", r: "A familiar cold remedy can contain several drugs. Check FAA guidance for every active ingredient.", codes: ["PA.I.H.K2", "PA.I.H.K3"] } },

    { id: "hyp", label: "Hypoxia · PHAK 17 · AIM 8-1-2 · 14 CFR 91.211", title: "Why a pilot can feel fine on too little oxygen",
      first: { more: "Oxygen pressure, warning signs and the crew’s time limit", text: `A pilot climbing through 13,000 ft starts missing radio calls and feels unusually good. Would a 30-minute oxygen rule make it safe to wait?</p><p><strong>Act on the symptoms.</strong> [[Hypoxia]] can impair your judgment before you realize it. Maintain control, use supplemental oxygen, descend to a safe lower altitude and get help. Check oxygen delivery if you’re already using it.` },
      body: `<h3>One breath at two altitudes</h3>
<p>Compare equal volumes of dry air at the same temperature. The gold pairs stand for oxygen. The fraction stays near 21%, yet fewer molecules fit in the same space at lower pressure. In an unpressurized airplane at 13,000 ft pressure altitude, oxygen’s [[partial pressure]] is about 61% of its sea level value. With less pressure to drive oxygen into the blood, your brain can get less oxygen.</p>
<p>The AIM warns that night vision can suffer as low as <strong>5,000 ft</strong>. The PHAK describes measurable losses above about 4,000 ft. Neither figure is a sharp cutoff. Between 12,000 and 15,000 ft, memory, coordination, calculations and judgment can suffer. Performance can deteriorate seriously within 15 minutes at 15,000 ft. Fatigue, illness or carbon monoxide can make problems show up lower. <span class="src">AIM 8-1-2 · PHAK 17</span></p>
<p>Compare 30 and 31 minutes at a cabin pressure altitude of 13,000 ft. At minute 31, the required crew must be using oxygen. Your body can show signs of hypoxia much earlier.</p>`,
      viz: [{ type: "hypoxia" }, { type: "worked", opts: { example: "gl17/hyp" } }],
      body2: `<h3>Recognizing a change</h3>
<p>Watch for a change from normal. A pilot may be slow to respond, miss a calculation or feel unusually confident ([[euphoria]]). Headache, drowsiness, visual changes, tingling and blue lips or nail beds ([[cyanosis]]) are other clues. Symptoms vary. Respond immediately if you suspect hypoxia.</p>
<p><strong>[[Time of useful consciousness]]</strong> ([[TUC]]) is the time from losing your oxygen supply until you can no longer take effective action to save yourself. It ends before you pass out, and your performance can suffer almost at once. The PHAK table shows how fast it shrinks with altitude.</p>
<table><tr><th>Altitude</th><th>Time of useful consciousness</th></tr>
<tr><td>20,000 ft</td><td>30 minutes or more</td></tr>
<tr><td>25,000 ft</td><td>3 to 5 minutes</td></tr>
<tr><td>30,000 ft</td><td>1 to 2 minutes</td></tr>
<tr><td>35,000 ft</td><td>30 to 60 seconds</td></tr></table>
<p>Use the PHAK figures when a test question asks for them. <span class="src">PHAK 17, fig. 17-1 · AC 61-107B</span></p>
<p><strong>Published times disagree.</strong> At 20,000 ft the AIM says you lose the ability to take corrective action in 5 to 12 minutes, far sooner than the PHAK’s 30 minutes or more. These figures are averages, and people vary widely. A fast climb, physical effort and fatigue all shorten the time. Rapid decompression can cut it by half or more. Treat any table value as an illustration of the trend. At the first sign of hypoxia, use oxygen and descend. <span class="src">AIM 8-1-2 · AC 61-107B</span></p>
<p>The FAA’s Civil Aerospace Medical Institute offers supervised training to help pilots recognize their symptoms. <span class="src">PHAK 17 · AIM 8-1-2</span></p>
<h3>Time and altitude limits</h3>
<p>For a U.S.-registered civil aircraft, use <strong>[[cabin pressure altitude|Cabin altitude]]</strong>. In an unpressurized airplane it tracks outside pressure altitude. Count time in the band, including any climb and descent through it.</p>
<ul><li><strong>Above 12,500 through 14,000 ft</strong> the required flight crew must have and use oxygen for the time beyond 30 minutes.</li>
<li><strong>Above 14,000 ft</strong> the required flight crew must have and use it the entire time.</li>
<li><strong>Above 15,000 ft</strong> provide oxygen to every occupant. Required crew must keep using it. The rule doesn’t require passengers to use it.</li></ul>
<p>The AIM recommends using oxygen above <strong>10,000 ft by day</strong> and above <strong>5,000 ft at night</strong>. Plan ahead for the flight and the people on board. <span class="src">14 CFR 91.211(a) · AIM 8-1-2</span></p>`,
      kdr: { k: "As cabin pressure falls, less oxygen reaches your blood even though oxygen still makes up about 21% of dry air.", d: "A flight reaches 13,000 ft cabin pressure altitude and spends 40 minutes total above 12,500 ft, including climb and descent. For how many minutes must the required crew use oxygen?", r: "Unusual confidence and missed calls can signal hypoxia. Act immediately, even before the rule requires oxygen.", codes: ["PA.I.H.K1a", "PA.I.H.R1", "PA.I.H.S1"] } },

    { id: "types", label: "Four kinds of hypoxia · PHAK 17", title: "Four kinds of hypoxia",
      first: { more: "Oxygen transport, combined risks and cabin gases", text: `Two pilots feel lightheaded. One has climbed high without oxygen. The other is breathing engine exhaust through a leaking heater at low altitude. Where does the oxygen supply fail in each case?</p><p>Follow the gold pairs. A climb changes what enters the blood. Carbon monoxide changes what the blood can carry.` },
      body: `<p>The PHAK sorts hypoxia by the step that fails. Start with normal delivery, then change the cause. <span class="src">PHAK 17</span></p>
<ul><li><strong>Entry.</strong> At altitude, lower oxygen pressure drives less oxygen into the blood. That’s [[hypoxic hypoxia]].</li>
<li><strong>Capacity.</strong> [[Hemoglobin]] carries oxygen. Carbon monoxide occupies binding sites. Anemia or a recent whole-blood donation can also reduce capacity. That’s [[hypemic hypoxia]].</li>
<li><strong>Flow.</strong> The blood can carry oxygen but too little reaches a tissue. Sustained high positive G, shock or reduced circulation in the cold can cause [[stagnant hypoxia]].</li>
<li><strong>Use.</strong> The tissues receive oxygen but can’t use it effectively. The PHAK calls this [[histotoxic hypoxia]] and includes alcohol and certain drugs as examples.</li></ul>`,
      viz: [{type:"oxygen-types"},{ type: "mnemo", opts: { set: "hypoxia" } }],
      body2: `<p><strong>Risks can combine.</strong> A smoker at altitude can have both lower oxygen pressure and less capacity to carry oxygen. The handbook compares possible effects of smoking at sea level to flying at 8,000 ft. This illustrates [[physiological altitude]]. Individual effects vary. <span class="src">PHAK 17</span></p>
<h3>Two gases to keep separate</h3>
<p><strong>CO.</strong> [[Carbon monoxide]] in exhaust is odorless. One headache with cabin heat on is enough to suspect exposure. Maintain control, shut off the heater, get fresh air in immediately, use oxygen if safe and available and follow the emergency checklist. Land as soon as possible and get urgent medical help. <span class="src">AIM 8-1-4 · PHAK 17 · C172S POH 3</span></p>
<p><strong>CO₂.</strong> [[Dry ice]] in a cooler turns directly into [[carbon dioxide]] gas by [[sublimation]]. Sealing it can burst the container. Venting it into a small cabin can let CO₂ build up and displace breathable air. Resolve packaging, ventilation and applicable carriage rules before accepting it. Leave it behind if unsure. <span class="src">PHAK 17</span></p>`,
      kdr: { k: "Oxygen enters your blood in the lungs. Hemoglobin carries most of it, circulation delivers it and cells use it.", d: "Sketch the oxygen route and mark where high altitude, carbon monoxide, sustained high positive G and alcohol interfere.", r: "Carbon monoxide from smoking can reduce how much oxygen your blood carries, making hypoxia possible at lower altitudes.", codes: ["PA.I.H.K1a"] } },

    { id: "hv", label: "Hyperventilation · PHAK 17 · AIM 8-1-3", title: "Hyperventilation",
      first: { more: "Why breathing changes and how to respond", text: `A passenger feels dizzy, breathes fast and reports tingling fingers. Is it anxiety?</p><p><strong>The symptoms alone can’t tell you.</strong> Low oxygen can make someone breathe faster. Overbreathing can then make the person feel worse. Try the same warning signs in three different situations.` },
      body: `<p>During [[hyperventilation]], you breathe faster or deeper than your body needs and exhale too much [[carbon dioxide]]. <strong>Stress is a common trigger.</strong> An unexpected, stressful moment in flight can speed up your breathing without your noticing. Flying at higher altitude can do the same, with or without oxygen. <span class="src">AIM 8-1-3 · PHAK 17</span></p>
<p>The falling CO₂ level can cause lightheadedness, tingling, hot and cold sensations and impaired vision. Those feelings are alarming, so you may breathe even harder. If it continues, poor coordination and painful muscle spasms can incapacitate you, and you can eventually lose consciousness. <span class="src">AIM 8-1-3 · PHAK 17</span></p>
<p>[[Hypoxia]] causes similar symptoms, and low oxygen itself makes you breathe harder. Both can occur together, so deal with hypoxia first.</p>
<p><strong>Keep control of the airplane.</strong> Use supplemental oxygen if available. On a system with a 100% setting, select it and check delivery, including flow and mask fit. Descend to a safe lower altitude if hypoxia is suspected. Ask for help early. <span class="src">AIM 8-1-3 · AC 61-107B</span></p>
<p><strong>Restore a steady breathing rhythm.</strong> Deliberately slow the rate and reduce the depth of each breath. Talking aloud at a calm pace helps. Carbon dioxide builds back up on its own, and symptoms usually fade within a few minutes. Seek prompt medical help for symptoms that persist or worsen. <span class="src">PHAK 17 · AIM 8-1-3</span></p>
<p><strong>Why not a paper bag?</strong> The PHAK and the AIM mention breathing into a paper bag to raise carbon dioxide faster, and you may come across that advice. The PHAK calls normal breathing the best cure, and the AIM leads with consciously controlling your breathing. Skip the bag in flight. Rebreathing exhaled air lowers the oxygen you take in, which is dangerous if the real problem is hypoxia. Current first-aid guidance from the Australian and New Zealand Committee on Resuscitation advises against it for that reason. <span class="src">PHAK 17 · AIM 8-1-3 · ANZCOR 9.2.8</span></p>`,
      viz: { type: "hypervent" },
      kdr: { k: "Overbreathing removes too much carbon dioxide. Low oxygen can trigger overbreathing, so both problems can occur together.", d: "A passenger feels dizzy despite wearing an oxygen mask. Name two things to check about oxygen delivery.", r: "Blaming tingling on anxiety can delay help. Address possible hypoxia before coaching a slower breathing rhythm.", codes: ["PA.I.H.K1b"] } },

    { id: "ears", label: "Ears and sinuses · PHAK 17 · AIM 8-1-2", title: "Ear and sinus pressure",
      first: { more: "How pressure builds and how to handle a block", text: `Your passenger’s ears popped easily on the way up. Now you’re descending and one ear hurts. Why is the return trip harder?</p><p>Follow the air on each side of the eardrum. The ear canal is open to the cabin. The middle ear has a much smaller way in.` },
      body: `<p>The [[Eustachian tube]] connects the middle ear to the upper throat behind the nose. <strong>In a climb</strong>, cabin pressure falls. Expanding air behind the eardrum usually pushes the tube open and escapes. <strong>In a descent</strong>, rising cabin pressure pushes the drum inward. Air needs to get back in. Wait too long and the pressure difference itself can hold the tube closed, causing an [[ear block]]. <span class="src">PHAK 17 · AIM 8-1-2</span></p>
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
      first: { more: "Why the signals can disagree", text: `It’s dark. Your wings feel level, but the attitude indicator shows a right bank and your heading keeps increasing. As you roll level it suddenly feels like a left bank. Would you roll right again?</p><p><strong>Cross-check reliable instruments.</strong> A gradual bank can go unnoticed. The quicker correction can fool you into putting the bank right back in. Compare the airplane with what the pilot feels.` },
      body: `<p>[[Spatial disorientation]] can be convincing. Your eyes usually give you the best reference, but an obscured or false horizon can take it away. Your [[postural sense]] measures pressure on your body. You can feel pressed straight into your seat even in a coordinated turn.</p>
<h3>Inside the inner ear</h3>
<p>Each of the three [[semicircular canals|Semicircular canal]] detects changes in rotation in a different plane. When the turn starts, fluid inside a canal lags and bends a partition over tiny sensory hairs. In a long, steady turn the fluid catches up. The turn can feel as if it stopped. As you roll out of a steady right turn, the fluid keeps moving briefly. You may feel a left turn even as your wings come level. <span class="src">PHAK 17, figs. 17-3 and 17-4</span></p>
<ul><li><strong>[[The leans]].</strong> A gradual bank can escape notice. An abrupt roll back to level can feel like a bank the other way.</li>
<li><strong>[[Graveyard spiral]].</strong> A sustained turn can feel like wings-level flight. If you lose altitude, pulling back while still banked can tighten the descending turn.</li>
<li><strong>[[Coriolis illusion]].</strong> Looking down quickly during a prolonged turn can stimulate another canal. You may feel as though you’re tumbling. Minimize sudden head movements. <span class="src">AIM 8-1-5</span></li></ul>`,
      viz: [{type:"spatialdis"},{type:"turnsense"}],
      body2: `<h3>Pitch or acceleration?</h3>
<p>The [[otolith organs|Otolith organ]] in the [[vestibule]] respond to gravity and straight-line acceleration. Without a clear horizon, your brain can confuse acceleration with tilt. A strong feeling of pitch change needs an independent check. <span class="src">PHAK 17</span></p>
<ul><li><strong>[[Somatogravic illusion]].</strong> Rapid acceleration can feel nose-high. Rapid deceleration can feel nose-low.</li>
<li><strong>[[Inversion illusion]].</strong> An abrupt level-off from a climb can feel like tumbling backward.</li>
<li><strong>[[Elevator illusion]].</strong> Sudden upward acceleration in an updraft can feel like a climb. A downdraft can create the opposite sensation. <span class="src">AIM 8-1-5</span></li></ul>
<p><strong>Can a turn feel like a climb?</strong> The extra load in a level, banked turn can press you into the seat. Without a horizon that pressure may feel like climbing. Cross-check the attitude indicator with heading, altitude and vertical speed before reacting to the sensation. <span class="src">PHAK 17</span></p>
<h3>When your senses disagree</h3>
<p>Plan around visibility, terrain and light. Brief the weather, stay within your training and turn back early if the horizon is disappearing. Illness, fatigue, medication, alcohol and mild hypoxia all increase the risk. Practice recognition with an instructor in a suitable training device.</p>
<p>If you lose outside references, maintain control on reliable flight instruments. Cross-check attitude, heading, altitude and airspeed, keep your head movements small and ask ATC for help promptly. <span class="src">PHAK 17 · AIM 8-1</span></p>
<details class="worked"><summary>Why can a pull make a spiral dive worse?</summary><p>Lift tilts with the airplane. A pull in a steep bank can tighten the turn and add load as speed builds. Airspeed increasing rapidly in an unstalled spiral is a different problem from a stalled, spinning wing.</p><p>Follow the airplane’s procedures and your training. The FAA spiral dive example reduces power to idle, eases off excess load, rolls the wings level with coordinated controls, then raises the nose gently. Restore climb power as speed stabilizes at the appropriate climb speed. Practice recovery with an instructor. <span class="src">AFH 5, fig. 5-18</span></p></details>`,
      kdr: { k: "Your inner ear can stop sensing a steady turn. Without a clear horizon, cross-check reliable flight instruments.", d: "What would the heading indicator show in a steady right turn after the sensation of turning fades?", r: "Pulling back to stop an altitude loss while still banked can tighten a descending spiral.", codes: ["PA.I.H.K1d", "PA.I.H.R3"] } },

    { id: "opt", label: "Optical illusions · PHAK 17", title: "Optical illusions on approach and landing",
      first: { more: "Runway shape, lighting and weather", text: `You usually land on a 100-foot-wide runway. Today’s runway is only 60 feet wide. At your usual height and distance, would the new runway fill as much of your windshield?</p><p>Switch between <strong>Narrow runway</strong> and <strong>Compare</strong>. The airplane stays put. Predict the error you might make if you tried to recreate your familiar view. Then try a change in weather.` },
      body: `<h3>When the runway looks different</h3>
<p><strong>Narrow runway.</strong> Less pavement fills your view. A [[runway width illusion]] can make you feel high and tempt you to descend too early. A wider runway can make you feel low, fly high or flare early.</p>
<p><strong>Rising pavement or terrain.</strong> A [[runway slope illusion]] works in the same direction as the narrow runway. An upslope can make you feel high. A downslope can make you feel low. <span class="src">AIM 8-1-5 · PHAK 17</span></p>
<p><strong>Few clues around the runway.</strong> On a [[black hole approach]] over dark water or land, you can feel high and fly low. Snow can erase surface detail too. Unusually bright lights against dark terrain can make the runway seem closer, leading to a high approach. A lit road or moving train can even look like a runway. <span class="src">AIM 8-1-5</span></p>`,
      viz: { type: "approachillusion", opts: { initial: "narrow" } },
      body2: `<h3>What the weather changes</h3>
<ul><li><strong>Rain on the windscreen</strong> can make you feel higher than you are. Haze can make the runway look farther away. Either can draw you low.</li>
<li><strong>Exceptionally clear air</strong> can make a distant runway look close, leaving you high.</li>
<li><strong>Entering fog</strong> can feel like pitching up. An instinctive push could steepen the descent. Break off a visual approach before losing your references. <span class="src">PHAK 17 · AIM 8-1-5</span></li></ul>
<p><strong>Build a second check.</strong> Brief width, slope, terrain and lighting before arrival. Verify the runway identity. Compare altitude with field elevation and distance. Use a [[PAPI]], [[VASI]] or a suitable electronic glidepath where available. If the picture stops making sense or the approach becomes unstable, go around.</p>`,
      kdr: { k: "A runway that’s narrower than usual or slopes uphill can make you feel high and tempt you to descend early.", d: "Your usual runway is 100 feet wide. What approach error might a 150-foot-wide runway invite?", r: "Over dark water, missing height cues can draw you low. Check altitude, distance and available glidepath guidance.", codes: ["PA.I.H.K1k"] } },

    { id: "mot", label: "Motion sickness and carbon monoxide · PHAK 17", title: "Motion sickness and carbon monoxide",
      first: { more: "Airsickness, carbon monoxide and chemical exposures", text: `A passenger feels queasy. Check who else feels ill, what changed and whether the cabin heater is on.</p><p><strong>Suspected carbon monoxide exposure is an emergency.</strong> Keep control, shut off heat, get fresh air, follow the emergency checklist and land as soon as possible. Get urgent medical help.` },
      body: `<h3>Motion sickness</h3>
<p>During a turn your eyes see a steady chart while your inner ear senses motion. That mismatch can cause [[motion sickness]], with sweating, pallor, nausea, dizziness or vomiting. Tell the instructor early. A steady outside reference, minimal head movement and fresh air can help.</p>
<p>Airsickness often improves with experience. It says little about your ability as a pilot. Medicines such as dimenhydrinate (original Dramamine) can impair alertness. Don’t fly under their effects. Check with an aviation medical examiner before using medication as a pilot. <span class="src">PHAK 17 · FAA AME Guide</span></p>`,
      viz: [{type:"cabin-clues"},{type:"cabinheat"}],
      body2: `<h3>Carbon monoxide in the cabin</h3>
<p>In a muffler-shroud heater, outside air picks up heat through a metal wall. A crack can let exhaust mix with air going to the heater or defroster. [[Carbon monoxide]] is colorless and odorless. It binds to [[hemoglobin]] about 200 times as readily as oxygen, causing [[hypemic hypoxia]]. <span class="src">PHAK 17</span></p>
<p>A headache, weakness, drowsiness, blurred vision or dizziness can be a warning. Several occupants feeling ill is a strong clue. <strong>One person can be the first to feel it.</strong> Carry a working detector. Take a warning, symptoms or an exhaust smell seriously without waiting for another clue.</p>
<p><strong>Act immediately.</strong> Maintain control and follow the emergency checklist. Shut off cabin heat and maximize fresh air using vents and windows as appropriate for the airplane. Use supplemental oxygen if safe and available. Get assistance, land as soon as possible and seek urgent medical evaluation for those exposed. <span class="src">PHAK 17 · FAA Carbon Monoxide Safety</span></p>
<details class="worked"><summary>Before handling fuel, oil or hydraulic fluid</summary>
<p>Find clean water and the product’s [[Safety Data Sheet]] before you start. <strong>Section 4</strong> gives first aid. If fuel gets in an eye, start flushing with clean water immediately. Continue for at least 15 minutes and get medical attention right away. Have someone else call for help while you rinse.</p>
<p>Remove contaminated clothing and wash exposed skin with mild soap and water. A tiny puncture from pressurized hydraulic fluid needs immediate medical attention.</p>
<p><strong>Swallowed fuel or oil</strong> needs immediate medical help. After swallowing fuel, don’t induce vomiting and don’t take anything by mouth. Either can carry fuel into the lungs and cause severe damage.</p>
<p>For fumes, get away from the source into fresh air if you can do so safely. Seek prompt medical help for symptoms. If there’s an unexplained chemical smell after cleaning, keep everyone out and resolve the source before flying. <span class="src">PHAK 17-13 to 17-14 · OSHA SDS QuickCard</span></p></details>`,
      kdr: { k: "Suspected carbon monoxide exposure calls for immediate action, landing as soon as possible and urgent medical care.", d: "Which two changes to cabin heat and airflow help limit exposure while you follow the emergency checklist?", r: "It’s easy to mistake nausea for airsickness. Carbon monoxide can make you sick without any warning smell.", codes: ["PA.I.H.K1e", "PA.I.H.K1f"] } },

    { id: "stress", label: "Stress and fatigue · PHAK 17 · AIM 8-1-1", title: "Stress and fatigue",
      first: { more: "Stress, skill fatigue and getting enough rest", text: `You’re changing frequencies when a passenger asks a question. By the time you look up the airplane is banking and you’ve missed traffic. What could you have put off?</p><p>Watch the yellow corners in <strong>Attention</strong>. They show where this pilot is looking. Compare that with what’s happening in the rest of the picture.` },
      body: `<h3>When demands build</h3>
<p>[[Stress]] can come from noise, vibration, a short night or an argument at home. With an immediate threat, [[acute stress]] can speed up your breathing and heartbeat. A little urgency can sharpen attention. As the demands build you may fixate on one task and miss a more important one.</p>
<p><strong>Protect control of the airplane.</strong> Postpone a nonessential conversation. Ask ATC to stand by if needed. Use time in cruise to get charts and frequencies ready before a demanding arrival.</p>
<p>Unrelenting work or personal pressure can become [[chronic stress]]. If it overwhelms your ability to cope, stay on the ground and seek help. <span class="src">PHAK 2 · PHAK 17 · AIM 8-1-1</span></p>`,
      viz: [{type:"stresscurve"},{type:"sleep-log"}],
      body2: `<h3>Fatigue can build quietly</h3>
<p>You might notice a missed call or a repeated checklist item before you <em>feel</em> tired. Consider what your performance is telling you. <span class="src">AIM 8-1-1</span></p>
<ul><li>[[Acute fatigue]] can follow a long flight, hard work or one short night. You need rest and restorative sleep.</li>
<li>[[Skill fatigue]] can disrupt timing. A smooth sequence of movements becomes a series of separate corrections. You may concentrate on the center of your view and miss traffic at the edges.</li>
<li><strong>Persistent fatigue</strong> can build over days without enough recovery. One pilot spent eight hours in bed Thursday but slept only six, in short stretches. Another slept eight hours each of four nights but still feels exhausted. Neither pilot can judge fitness from Thursday’s total alone. [[Chronic fatigue]] may have a medical cause. Get an evaluation if rest doesn’t help. <span class="src">PHAK 17 · FAA Fatigue in Aviation</span></li></ul>
<p><strong>Make the decision on the ramp.</strong> If you’re drowsy and keep losing your place in a checklist, postpone the flight, rest and reassess before you fly.</p>`,
      kdr: { k: "Fatigue can show up as skipped checklist items or missed calls before you feel tired.", d: "While tuning the radio, you drift into a right bank and miss traffic off the right wing. Which two checks would have caught those changes?", r: "Eight hours in bed can include long stretches awake. If you’re drowsy at preflight, postpone and rest.", codes: ["PA.I.H.K1g", "PA.I.H.K1h"] } },

    { id: "dehyd", label: "Dehydration, heat, cold and nutrition · PHAK 17 · FAA Aeromedical Advisory", title: "Dehydration, heat, cold and nutrition",
      first: { more: "Recognizing heat and cold hazards", text: `You finish loading in the sun, tired and headachy. You’ve barely touched the water you brought. Is the cockpit the right place to find out how you’ll feel in another hour?</p><p><strong>Pause before starting the engine.</strong> Heat and hard work can leave you short of fluids before you feel thirsty. Try the ramp situations and decide when someone needs emergency help.` },
      body: `<p><strong>Plan for shade, water and breaks</strong> before the trip. Bring enough for a delay. Fatigue, cramps, dizziness and headache can signal [[dehydration]] or heat illness. Get out of the heat and seek appropriate care. Stay grounded if you feel unwell. <span class="src">PHAK 17 · CDC heat stroke</span></p>
<p><strong>Confusion or collapse after heat exposure is an emergency.</strong> Suspect [[heatstroke]] even if the person is still sweating. On the ramp, call 911, move them to a cooler place and start rapid cooling, such as soaking their skin and clothing with cool water and circulating air. Stay with them until help arrives. Don’t give anything to drink to someone with suspected heatstroke. <span class="src">CDC heat stroke</span></p>`,
      viz: {type:"ramp-health"},
      body2: `<h3>Plan for time on the ground</h3>
<p>Pack food you can reach. A fuel stop that takes an extra hour can turn a late lunch into a missed meal. Low blood sugar can shorten attention and interrupt familiar routines. Build in a meal break and reassess how you feel. <span class="src">PHAK 17</span></p>
<p>Dress for the temperature <em>outside</em> and carry suitable survival gear. After an unexpected landing, wind and wet clothing can cool you quickly. In flight, take cold symptoms seriously and consider an early landing. Watch for carbon monoxide when using cabin heat. <span class="src">FAA Aeromedical Advisory · PHAK 17</span></p>
<p><strong>Shivering, clumsy hands, slurred speech or confusion</strong> after cold exposure can warn of [[hypothermia]]. Judgment may slip before the person realizes it. Get emergency medical help. Move to shelter, replace wet clothing and warm the center of the body. <span class="src">CDC hypothermia</span></p>`,
      kdr: { k: "Loading on a hot ramp can dehydrate you before you feel thirsty. Plan water and shade breaks early.", d: "While waiting outside in the cold, a wet passenger shivers and fumbles with a zipper. What help do they need?", r: "Someone with heatstroke may still be sweating. For confusion after heat exposure, call 911 and start rapid cooling.", codes: ["PA.I.H.K1i", "PA.I.H.K1j"] } },

    { id: "eyes", label: "Vision in flight · PHAK 17 · AIM 8-1-6", title: "Seeing other airplanes",
      first: { more: "How to see traffic and recognize closing speed", text: `A passenger sees an airplane just right of the nose. You see blue sky. How can you both be looking in the right place?</p><p><strong>Scan in short steps.</strong> Pause at least a second in each block, then shift your head to check behind the post. There are two airplanes in the picture.` },
      body: `<h3>Give your eyes a chance</h3>
<p>In daylight the [[fovea]] gives you the finest detail. In one AIM example, an airplane recognizable at 7 miles straight ahead may need to be within 0.7 miles to be recognized off center. You might notice movement at the edge of your view, yet still miss what made it.</p>
<p><strong>Scan in short, regular steps.</strong> Move your eyes no more than <strong>10°</strong> at a time. Pause for <strong>at least one second</strong> in each area. Cover the visible sky above and below the horizon. Shift your head around posts, wings and struts. The AIM suggests keeping inside checks to about four or five seconds for every 16 seconds outside. <span class="src">AIM 8-1-6</span></p>
<p><strong>Where the optic nerve leaves the retina</strong> there are no rods or cones. One eye usually covers the other’s [[anatomical blind spot]]. A windshield post can block that second view. Try the Blind spot demonstration with one eye covered on the ground. <span class="src">PHAK 17, fig. 17-15</span></p>
<p>In haze or over a blank cloud deck, [[empty-field myopia]] can leave your eyes focused just 10 to 30 feet away. Pick a distant feature or light to reset your focus, then resume your [[scan]]. Allow time for your eyes to refocus after looking at the panel. <span class="src">AIM 8-1-6</span></p>`,
      viz: [{type:"scanblock"},{type:"blindspot"},{type:"bearing",opts:{initial:1}}],
      body2: `<h3>Nearly fixed and getting bigger</h3>
<p>On a steady heading, traffic that grows larger without moving up, down or sideways is an urgent collision warning. This is [[constant bearing, decreasing range]]. Act immediately to avoid a collision. Keep the other airplane in sight and resume scanning for more traffic. A changing bearing alone doesn’t guarantee clearance.</p>
<p>A small airplane close by can look the same size as a larger one farther away. Watch how the picture changes. Stay alert near airports, airways and VORs, even in good weather with radar service. Clean the windshield and organize charts and frequencies before flight to protect outside time. <span class="src">AIM 8-1-8</span></p>
<h3>As the light changes</h3>
<p>For daytime glare, choose neutral gray, low-distortion lenses. At 85% absorption, 15% of visible light gets through. The FAA cautions that darker lenses can make instruments hard to read and polarized lenses can obscure displays. Check the panel and charts with your sunglasses on before flight. Remove them for night flying. <span class="src">AIM 8-1-6 · FAA Sunglasses for Pilots</span></p>
<ul><li><strong>Daylight.</strong> Cones give [[photopic vision]] fine detail and color. Look directly at the target.</li>
<li><strong>Twilight.</strong> Rods and cones share the work in [[mesopic vision]]. Color and detail fade.</li>
<li><strong>Very dim light.</strong> Rods give [[scotopic vision]] sensitivity with little detail or color. Look 5° to 10° off center for a faint light. The [[night blind spot]] comes from a lack of rods at the center of vision. Allow at least 30 minutes in darkness for full adaptation. <span class="src">PHAK 17 · AIM 8-1-6</span></li></ul>`,
      kdr: { k: "Scan in steps of 10° or less, pausing at least a second in each patch of sky.", d: "A post hides an airplane just right of the nose. If you lean left, which shifts more against the distant hills, the post or the traffic?", r: "On a steady heading, traffic that grows larger without moving across your windshield is an urgent collision warning.", codes: ["PA.I.H.K1k", "PA.I.H.R3"] } },

    { id: "dcs", label: "Scuba diving and DCS · PHAK 17 · AIM 8-1-2", title: "Scuba diving and decompression sickness",
      first: {more:"Diving, flight altitude and symptoms",text:`Your passenger went scuba diving yesterday. How long ago did they surface? Did the dive require a decompression stop? Check the highest <strong>actual flight altitude above mean sea level</strong> on your route, even if the airplane is pressurized.`},
      body: `<p>A diver breathes under increased pressure. More nitrogen dissolves in the tissues. After surfacing, the body needs time to get rid of the excess. As the aircraft climbs, another pressure drop can cause nitrogen bubbles to form. That’s [[decompression sickness|DCS]]. <span class="src">PHAK 17</span></p>
<h3>How long should everyone wait?</h3>
<p>For a single scuba dive, the [[AIM]] gives the following minimum waits for pilots and passengers. Start counting when the diver surfaces. <span class="src">AIM 8-1-2</span></p>
<ul><li>For flight altitudes <strong>up to 8,000 ft MSL</strong>, allow at least <strong>12 hours</strong> if no decompression stop was required, or <strong>24 hours</strong> if one was required.</li>
<li><strong>Above 8,000 ft MSL</strong>, allow at least <strong>24 hours</strong> after any scuba dive.</li></ul>
<p>Use the airplane’s altitude because the cabin could lose pressure. Meeting an AIM minimum doesn’t guarantee you’re fit to fly.</p>
<p><strong>Planning an actual trip?</strong> The FAA’s medical brochure advises at least 24 hours after any scuba dive. Repeated dives, several days of diving or required stops may call for longer waits. Follow the most conservative guidance for your dive and get advice from a dive medicine specialist. <span class="src">FAA altitude DCS · CDC diving</span></p>`,
      viz: { type: "divewait" },
      body2: `<h3>Recognize it even without a dive</h3>
<p>Flying at high altitude or a sudden loss of cabin pressure can cause DCS even in someone who hasn’t been diving. Watch for deep joint pain (the bends), tingling, confusion, a rash or breathing trouble. Symptoms can start hours after landing.</p>
<p><strong>Suspect DCS in flight?</strong> Use 100% oxygen immediately if available. Begin an emergency descent while maintaining terrain clearance, land as soon as possible and get urgent medical evaluation. Continue oxygen even if symptoms resolve. Keep any painful joint still and tell responders about altitude and dive exposure. <span class="src">PHAK 17 · Fig. 17-10</span></p>`,
      kdr: { k: "After scuba diving, plan around the highest flight altitude above sea level. A pressurized cabin can lose pressure.", d: "For a single dive without required decompression stops, compare the AIM’s recommended minimum waits for 8,000 and 8,500 ft MSL.", r: "Even if joint pain fades during descent, suspected decompression sickness still needs urgent medical evaluation.", codes: ["PA.I.H.K1l"] } },
    { id: "scn", label: "Flight decisions", title: "Are you fit to fly?",
      body: `<p>In each case, identify what would keep the airplane on the ground. When new information arrives, decide whether waiting alone could solve the problem.</p>`,
      viz: { type: "scenario", opts: { set: "gl17" } },
      kdr: { k: "A medication wait can end while congestion still puts your ears at risk during descent.", d: "Explain why a pilot with a hangover should postpone the flight even when a breath test reads zero.", r: "Waiting out new joint pain and tingling after scuba diving can delay urgent care. Call for emergency help.", codes: ["PA.I.H.R1", "PA.I.H.R2"] } },
  ],
};

export const reasoning = {
  "med": {
    question: "You pass your third-class medical exam on March 10, 2026, at age 39. You turn 40 in April. Will that birthday shorten the time you can use the certificate for private flying?",
    why: "Use your age on the exam date. For private pilot privileges, an unrestricted third-class medical issued from an exam at 39 normally runs through the end of the 60th month after the exam month. The birthday doesn’t shorten it.",
    change: "Suppose you turned 40 on March 9, 2026, one day before your third-class exam. What is the usual last day for private privileges?",
    answer: "March 31, 2028. You were 40 at the exam. Count 24 calendar months from the end of March 2026. An earlier limit on the certificate controls. You still need to be fit for each flight.",
    find: "third class medical certificate expiration,turning 40,age at exam,calendar months,medical duration,AME,self-grounding",
    source: "14 CFR 61.23(d), 61.53",
  },
  "alc": {
    question: "At 05:00 it’s been eight hours since the last drink. What has the clock actually established?",
    why: "Only the elapsed time. Nothing on that clock tells you the pilot’s alcohol concentration, alertness or ability to fly. A hangover can still slow reactions.",
    change: "Twelve hours after the last drink, a test shows an alcohol concentration of exactly 0.04. Can this pilot serve as a crewmember?",
    answer: "No. The rule includes 0.04 itself. More time on the clock cannot override that result or any other disqualifying condition.",
    find: "bottle to throttle,alcohol concentration,hangover,8 hours,0.04,91.17,alcohol and flying,alcohol waiting period,duration after drinking,fly after drinking,hours after drinking",
    source: "14 CFR 91.17(a) · AIM 8-1-1",
  },
  "stress": {
    initial: {phase:"busy"},
    question: "You’re tuning the radio while answering a passenger. Your attention stays inside. What could you miss about the airplane and nearby traffic?",
    why: "In this example you drift into a right bank and miss traffic on your right. Attention has narrowed to the radio. A correct number on the display can hide a much bigger error.",
    change: "You notice a right bank developing while a passenger asks about your arrival time. What can wait?",
    answer: "Defer the conversation. Regain control, check the flight path and look for traffic. If you need more time for a radio task, say so as workload permits.",
    find: "task saturation,overloaded,missed calls,work stress,tunnel vision,stress and performance,fixation",
    source: "PHAK 2, 17 · AIM 8-1-1",
  },
  "mot": {
    question: "Why might reading a chart in a turn make you queasy while your instructor feels fine?",
    why: "You see a steady page while your inner ear senses movement. The instructor looking outside has different visual cues. Tell them early, look outside at a stable reference and get fresh air.",
    change: "Now you’re in smooth cruise with cabin heat on and the instructor develops a headache. What changes?",
    answer: "Suspect carbon monoxide. Maintain control, shut off the heat, maximize fresh air, follow the emergency checklist, use oxygen if safe and available, land as soon as possible and get urgent medical care. Don’t wait for a second person to become ill before acting on a suspected leak.",
    find: "motion sickness,airsickness,reading in flight,passenger sick,nausea,chemical exposure,hydraulic injection injury",
    source: "PHAK 17 · FAA Carbon Monoxide Safety",
  },
  "ears/2": {
    initial: {where:"cheek"},
    question: "On descent your ears clear, but your upper teeth start to ache. How could cabin pressure be involved?",
    why: "The cheek sinus sits above the upper teeth. If swelling blocks its opening, increasing cabin pressure can cause pain there or in the teeth, even when the middle ears equalize.",
    change: "On descent the pain is just above an eyebrow. Does that rule out a sinus block?",
    answer: "No. A blocked frontal sinus hurts there. Level off, try a gentle Valsalva and climb if needed before descending more slowly. See a physician if the block doesn’t clear shortly after landing.",
    find: "sinus block,frontal sinus,maxillary sinus,brow pain,upper toothache,teeth hurt on descent,sinus pressure",
    source: "AIM 8-1-2 · PHAK 17",
  },
  "sd/2": {
    initial: {phase:"stop"},
    question: "Why can rolling out of a steady right turn feel like starting a left turn?",
    why: "The fluid has caught up with the canal in the turn. As you roll out, the canal slows first. The moving fluid bends the sensor in the opposite direction. Compare Enter with Roll out.",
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
    why: "The growing airplane fixed 20° right of the nose is closing on a constant bearing. Act immediately to avoid a collision. Compare each airplane’s bearing with its starting mark as you advance time.",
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
    why: "The AIM recommends at least 12 hours up to 8,000 ft MSL in this case, and at least 24 hours above it. The FAA’s medical brochure advises at least 24 hours after any dive.",
    change: "A passenger surfaced 15 hours ago after a dive that required a decompression stop. Would a route at 8,000 ft MSL instead of 8,500 ft meet the AIM minimum?",
    answer: "No. After that kind of dive, the recommended minimum is 24 hours for either route. Delay and check any longer dive-specific limits.",
    find: "flying after scuba diving, decompression stop, bends, dissolved nitrogen, cabin altitude, 8000 feet",
    source: "AIM 8-1-2 · PHAK 17 · FAA altitude DCS",
  },
  "alc/2": {
    question: "A cold medicine containing diphenhydramine says “every 4 to 6 hours.” Why can’t you use that interval to schedule your next flight?",
    why: "The interval tells a patient when another dose may be taken. The FAA lists at least 60 hours after the last dose for this ingredient, twice the 30 hours you’d get by multiplying the longest dose interval by five. The cold can also keep the ears from equalizing on descent.",
    change: "You waited out the drug-specific restriction but still have badly blocked ears. What changed?",
    answer: "The medication clock has run out. Congestion still puts you at risk of a painful block on descent. Postpone the flight until well and reassess.",
    find: "antihistamine, active ingredients, 48 hour ground trial, dose interval, OTC cold medicine, diphenhydramine, chlorpheniramine",
    source: "14 CFR 61.53 and 91.17 · AIM 8-1-1 · FAA OTC Medications Reference Guide",
  },
  "dehyd": {
    initial: {case:"cold"},
    question: "Why pack for the wait outside when the airplane has cabin heat?",
    why: "A delay on a hot ramp can deplete fluids before taxi. An unplanned landing in the cold can leave you waiting in wind or rain without cabin heat. Either can erode judgment before you notice it.",
    change: "Your passenger is sweating heavily on a hot ramp and suddenly seems confused. Is a longer water break enough?",
    answer: "Confusion changes the urgency. Suspect heatstroke. Call 911, move the person out of the heat, begin rapid cooling and stay with them. Sweating does not rule it out.",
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
    change: "Only one occupant feels dizzy and the detector is quiet. Does that rule out carbon monoxide?",
    answer: "No. Symptoms can be the first warning. If you suspect exposure, act at once. Maintain control, shut off heat, maximize fresh air, follow the emergency checklist, use oxygen if safe and available, land as soon as possible and get urgent medical help.",
    find: "carbon monoxide poisoning,no exhaust smell,heater leak,exhaust muffler,carbon monoxide detector,cabin heat,CO exposure",
    source: "PHAK 17 · FAA Carbon Monoxide Safety",
  },
  "eyes": {
    initial: {block:6},
    question: "Why does leaning a few inches reveal an airplane that you couldn’t see by moving your eyes alone?",
    why: "Try block 6 and lean to one side. The nearby post moves across your view much more than the distant airplane. The new line of sight opens a patch of sky that the post covered.",
    change: "Your passenger can see a dot right of the nose. A post blocks the view from your seat. Does a radar advisory mean you can simply wait for the next call?",
    answer: "Keep looking outside. Shift your head, scan small areas near the reported position and let ATC know if you still don’t see it. A radar advisory supplements your lookout. Take prompt action to avoid a collision.",
    find: "spotting airplanes,structural blind spots,eye scan,windshield post,visual scanning,glare,seeing traffic,sunglasses",
    source: "AIM 8-1-6 · AIM 8-1-8",
  },
  "opt": {
    question: "Why can a runway look wrong even when you’re on the correct path?",
    why: "Familiar width, lighting and surrounding detail help you estimate height and distance. A smaller runway image can be a narrower runway at the same distance.",
    change: "Your destination runway is narrower than usual. Haze hides the town behind it. Are these independent reasons to lower your approach?",
    answer: "Both cues can lure you low. Check identity, altitude, distance and available glidepath guidance. Break off the approach if you can’t keep the necessary references or stay stable.",
    find: "runway illusion,water refraction,rain on windscreen,haze on final,ground lighting illusion,clear air,sloping terrain",
    source: "PHAK 17 · AIM 8-1-5",
  },
  "sd": {
    question: "You feel upright and your passenger agrees. Why isn’t that a reliable cross-check of the bank angle?",
    why: "Both bodies are subject to the same forces. In a steady coordinated turn, pressure can feel centered in the seat and the inner ear’s turn signal can fade. Two people can share the same illusion.",
    change: "The attitude indicator shows a right bank, the heading is increasing and altitude is dropping. What would be risky about pulling just because you feel level?",
    answer: "The instruments agree on a right turn. Pulling while banked can tighten the descending turn. Check attitude and airspeed, use the trained recovery and get help early.",
    find: "losing the horizon,seat of the pants,why turns feel level,vestibular illusions,canal fluid,spiral dive",
    source: "PHAK 17 · AIM 8-1-5 · AFH 5",
  },
  "ears": {
    question: "Why could a passenger with clear ears on takeoff have severe pain on the way down?",
    why: "Air can vent out of the middle ear on the climb. On descent it has to get back in. A small blockage can allow a pressure difference to build until the tube is difficult to open.",
    change: "The pain keeps building and a gentle Valsalva doesn’t clear the ear. What do you do with the airplane?",
    answer: "Level off and try again. If the pain stays, climb until it eases and try once more, because lower cabin pressure shrinks the difference across the eardrum. Then descend more slowly. Land as soon as possible if nothing helps.",
    find: "ear pressure,earache,ear block in flight,ears won’t clear,Eustachian tube,decongestant spray,barotrauma,allergy",
    source: "AIM 8-1-2 · PHAK 17 · AC 61-107B",
  },
  "hv": {
    initial: {scenario:"high"},
    question: "If someone is breathing quickly, how could they still be short of oxygen?",
    why: "Fast breathing can be a response to low oxygen. Breathing more than the body needs also removes too much carbon dioxide. Both processes can produce tingling and lightheadedness.",
    change: "At a cabin pressure altitude of 15,500 ft your passenger feels dizzy, breathes fast and reports tingling. They’re wearing an oxygen mask. Can you assume it’s anxiety?",
    answer: "No. A mask can leak or lose its supply. Maintain control, address possible hypoxia, verify delivery, descend safely and get help. A calm breathing rhythm can help with overbreathing.",
    find: "hyperventilation,paper bag,rapid breathing,CO2 loss,hyperventilation versus hypoxia,tingling",
    source: "AIM 8-1-3 · PHAK 17 · AC 61-107B",
  },
  "types": {
    initial: {mode:3},
    question: "How could a pilot breathing normal air still be short of oxygen?",
    why: "Getting oxygen into the lungs is one step. Blood must carry it and reach the tissue. Then cells must use it. A problem at any step can impair performance.",
    change: "During a sustained high-G maneuver, blood still carries oxygen but less of it reaches the brain. Which step has changed?",
    answer: "Flow. That is stagnant hypoxia. In hypemic hypoxia it’s the carrying capacity that falls.",
    find: "oxygen transport,oxygen use,stagnant hypoxia,histotoxic hypoxia,hemoglobin,G loading",
    source: "PHAK 17",
  },
  "types/2": {
    question: "Why can a heater leak and a cooler of dry ice both present a hazard even near sea level?",
    why: "A cracked exhaust inside a heater shroud can introduce carbon monoxide, which reduces oxygen transport in the blood. Dry ice releases carbon dioxide, which can build up to harmful levels in a small cabin and displace air. Both gases are invisible.",
    change: "A passenger offers to tape the cooler airtight to keep the gas inside. Does that solve the problem?",
    answer: "No. Gas released by the dry ice can raise pressure enough to burst the package. Resolve the packaging, ventilation and carriage requirements on the ground or leave it behind.",
    find: "carbon monoxide,carbon dioxide,CO,CO2,dry ice,cabin heater,sublimation",
    source: "PHAK 17 · AIM 8-1-4",
  },
  "hyp": {
    question: "How can oxygen still make up a fifth of the air while a pilot struggles to think?",
    why: "About one in five molecules in dry air is oxygen. As air pressure falls, so does oxygen’s share of that pressure, its partial pressure. Less oxygen reaches your blood. Your judgment can suffer before you realize you’re in trouble.",
    change: "After ten minutes at 13,000 ft, your normally sharp copilot misses two calls and laughs it off. Can the oxygen timer rule out hypoxia?",
    answer: "No. The timer describes the regulatory minimum. Maintain control, use oxygen, verify delivery and descend to a safe lower altitude. Seek help promptly.",
    find: "hypoxia,euphoria,partial pressure,oxygen percentage,oxygen saturation,TUC",
    source: "PHAK 17 · AIM 8-1-2",
  },
  "hyp/2": {
    question: "Cabin pressure altitude climbs from 10,000 ft to 13,000 ft and later returns to 10,000 ft. When does the 30-minute oxygen clock start and stop?",
    why: "Count time above 12,500 through 14,000 ft of cabin pressure altitude. A climb or descent inside the band counts just as level cruise does.",
    change: "Above 12,500 ft cabin pressure altitude, you spend 4 minutes climbing, 30 minutes level at 13,000 ft and 4 minutes descending. How long must the required crew use oxygen?",
    answer: "The total is 38 minutes in the band. The crew must use oxygen for at least the 8 minutes beyond 30. Plan for earlier use when appropriate.",
    find: "oxygen rule,crew oxygen,30 minutes,cabin pressure altitude,passenger oxygen",
    source: "14 CFR 91.211(a) · AIM 8-1-2",
  },
};
