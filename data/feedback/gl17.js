import rev from "../lessons/rev/gl17.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl17-01": {
    "March 10, 2031": "The five-year anniversary gets you to the right month. The medical runs through the end of the 60th month after your exam month. That gives you all of March 2031, including March 31.",
    "March 31, 2028": "March 31, 2028 would fit a pilot who was at least 40 on exam day. At 35 you get 60 calendar months. Count April 2026 as month one and March 2031 as month 60.",
    "March 10, 2028": "Use your age on exam day to select the period. At 35 you get 60 calendar months. Count from April 2026 through the last day of March 2031, March 31."
  },
  "gl17-02": {
    "March 31, 2031": "March 2031 would fit an exam taken even one day before this birthday. On March 10 the pilot is already 40, so the 24th month ends March 31, 2028.",
    "March 10, 2028": "The 24-month period runs through the last day of the month. Count April 2026 as month one and March 2028 as month 24. That includes March 31.",
    "March 10, 2031": "Check the birthday first. Turning 40 on exam day puts this pilot in the 24-month group. Then go to the end of that last month, March 31, 2028."
  },
  "gl17-03": {
    "Act as PIC until the date your medical privileges expire": "The expiration date tells you when the certificate normally runs out. An illness can ground you today. If you know or have reason to know you fall short of the required medical standards, decline PIC and required pilot duties.",
    "Act as PIC on a local flight with no passengers": "Flying solo close to home still puts you in command. Because this flight requires the medical and your illness prevents you from meeting its standards, stay out of both PIC and required pilot roles."
  },
  "gl17-04": {
    "A solo endorsement for cross-country flights": "An instructor’s endorsement can authorize a solo cross-country. BasicMed asks a different question. Has the student ever held a qualifying FAA medical after July 14, 2006? Here the answer is no.",
    "A completed practical test for a private pilot certificate": "An eligible student can use BasicMed before the private pilot checkride. The obstacle here is medical history. The student needs to have held a qualifying FAA medical after July 14, 2006."
  },
  "gl17-05": {
    "Eight authorized occupants, two passengers, 4,500 feet MSL": "Check the airplane’s authorization before counting the people boarding. An airplane authorized for eight exceeds the BasicMed cap even with just two passengers. Seven authorized occupants can include you and six passengers.",
    "Five authorized occupants, three passengers, 260 KIAS": "The people fit, so look at airspeed. BasicMed limits indicated speed to 250 knots. A flight at 260 KIAS exceeds it by 10 knots. The seven-occupant airplane at 9,500 ft fits the stated limits."
  },
  "gl17-06": {
    "Course 48 months, medical exam 48 months": "The physician’s exam can still be current when the course comes due. Look back 24 calendar months for the course and 48 for the exam, starting from the planned flight.",
    "Course 24 months, medical exam 24 months": "Renewing the course at 24 calendar months doesn’t mean another physical is due. Use the date on the signed exam checklist to check the separate 48-calendar-month limit.",
    "Course 48 months, medical exam 24 months": "The shorter interval goes with the online course. Check for a course within 24 calendar months and a physician’s exam within 48. Each has its own completion date."
  },
  "gl17-07": {
    "12 hours": "Twelve hours is the low end of the AIM’s suggested planning interval. The rule bars crew duties within eight hours of the last drink. Even later, being under the influence or testing at 0.04 or higher still bars you.",
    "24 hours": "A full day can be a sensible precaution. The legal time minimum is eight hours. You still must be below 0.04 and free of alcohol’s influence. Stay grounded with any lingering impairment.",
    "4 hours": "Four hours leaves another four just to meet the eight-hour minimum. Start timing at the last drink. At eight hours you still can’t serve if under the influence or at an alcohol concentration of 0.04 or higher."
  },
  "gl17-08": {
    "Ten hours is enough when someone else is acting as PIC": "Alcohol restrictions apply to every crewmember, even with someone else in command. Ten hours clears only the time requirement. Your friend should stay off crew duty until unimpaired and below 0.04.",
    "A reading below 0.04 cancels the impairment restriction": "A reading below 0.04 meets one limit. Alcohol can still impair coordination and judgment, even after ten hours. Anyone still feeling the effects should stay off crew duty regardless of the reading."
  },
  "gl17-09": {
    "The eight hours start when the pilot wakes up": "Count from the last drink at 9 p.m. Eight hours passed at 5 a.m. Waking up an hour later with slow reactions gives the pilot a separate reason to stay grounded.",
    "The rule requires 12 hours after any drink": "The AIM suggests allowing 12 to 24 hours depending on consumption. The regulation sets an eight-hour minimum. Here nine hours have passed and the hangover is still affecting performance. Delay the flight.",
    "Overnight rest resets the time of the last drink": "Sleep counts toward elapsed time. It can’t guarantee recovery. Even after all the alcohol is gone, a hangover can slow a decision such as whether to go around. Wait until fit."
  },
  "gl17-10": {
    "Hypemic": "Hypemic hypoxia limits how much oxygen the blood can carry. Here the oxygen has already reached the cells. Alcohol can interfere with their ability to use it, an example of histotoxic hypoxia.",
    "Stagnant": "Stagnant hypoxia means too little blood reaches a tissue. Follow the oxygen one step further here. Alcohol can prevent cells from using what arrives. That’s histotoxic hypoxia.",
    "Hypoxic": "Thin air at altitude can limit oxygen entering the blood, causing hypoxic hypoxia. Alcohol can interfere at the other end of the trip, inside the tissues. Think “histo” for tissue."
  },
  "gl17-11": {
    "The FAA rounds all such intervals up to eight hours": "For a four-to-six-hour range, use six. Five intervals give 30 hours, but diphenhydramine can still impair alertness. The FAA lists a longer wait of at least 60 hours after the last dose.",
    "A new medicine always requires exactly 48 hours": "A new medicine needs at least a 48-hour ground trial without side effects. Diphenhydramine has its own wait of at least 60 hours after the last dose. Check the illness and other ingredients too.",
    "The five intervals start after the symptoms clear": "The medication clock starts with the last dose. For diphenhydramine allow at least 60 hours. Check symptoms separately, since congestion can still block your ears on descent even after the wait."
  },
  "gl17-12": {
    "The interval for the main symptom": "Two products for the same cough can contain different drugs. Read every active ingredient and check each against FAA guidance before calculating a wait. The illness or a side effect may still ground you.",
    "The dose of the highest-strength ingredient": "A smaller dose of a sedating antihistamine can require the longest wait. Check FAA guidance on every active ingredient, side effects and any ground trial for a new medication. Ask an aviation medical examiner if unsure."
  },
  "gl17-13": {
    "The fraction of oxygen decreases as more nitrogen enters the air": "Oxygen and nitrogen keep nearly the same proportions in a climb. Oxygen’s 21% share of a lower total pressure gives a lower partial pressure. That reduces the push moving oxygen from your lungs into your blood.",
    "Cold air changes the chemical composition of oxygen": "Oxygen remains the same gas in the cold. Even on a warm day, climbing reduces air pressure. Oxygen still accounts for about 21% of it, so its partial pressure falls and less enters the blood."
  },
  "gl17-14": {
    "10,000 ft": "The AIM suggests supplemental oxygen above 10,000 ft by day. At night, spotting faint traffic can get harder as low as 5,000 ft. The AIM recommends oxygen above that level at night.",
    "12,500 ft": "The crew oxygen rule starts counting time above 12,500 ft. The AIM warns of night vision changes as low as 5,000 ft and recommends oxygen above that level at night. The pilot handbook reports measurable losses above about 4,000 ft.",
    "15,000 ft": "Above 15,000 ft cabin pressure altitude, oxygen must be provided to every occupant. Night vision can deteriorate much sooner. The AIM cites 5,000 ft and recommends supplemental oxygen above that altitude at night."
  },
  "gl17-15": {
    "For all 45 minutes": "Using oxygen from the start may be wise. The rule requires it for the entire exposure above 14,000 ft. In this lower band, required crew use covers the 15 minutes beyond 30.",
    "For the last 30 minutes": "The first 30 minutes in this band set the threshold. Subtract them from 45. That leaves 15 minutes when the required crew must have and use oxygen.",
    "Only when above 14,000 ft": "Above 14,000 ft, crew use starts immediately. There’s also a time limit in the band below. At 45 minutes in that band, the last 15 require crew oxygen use."
  },
  "gl17-16": {
    "12,500 ft": "Passing 12,500 ft starts the time count for required crew through 14,000 ft. The rule expands to providing oxygen for everyone aboard once cabin pressure altitude exceeds 15,000 ft.",
    "14,000 ft": "Above 14,000 ft the required crew must use oxygen continuously. Above 15,000 ft you must also provide oxygen to passengers. This rule leaves passenger use optional.",
    "18,000 ft": "Try a cabin pressure altitude of 16,000 ft. You’re already above the 15,000 ft threshold for providing oxygen to everyone, even though you’re still 2,000 ft below 18,000."
  },
  "gl17-17": {
    "A sharp pain just behind one eardrum": "Ear pain can signal trapped pressure. A pilot short of oxygen may feel unusually good even as judgment slips. Suspect hypoxia? Maintain control, use available oxygen, verify delivery, descend to a safe lower altitude and get help.",
    "Pain in the joints after a rapid ascent": "Joint pain after ascent can signal decompression sickness and needs urgent attention. Euphoria can warn of hypoxia. For suspected hypoxia, maintain control, use available oxygen, check delivery, descend to a safe lower altitude and get help."
  },
  "gl17-18": {
    "30 minutes or more": "Half an hour would be dangerously optimistic. At 25,000 ft, the handbook gives just 3 to 5 minutes. Judgment can slip much sooner. Use available oxygen immediately.",
    "15 to 20 seconds": "The 15-to-20-second estimate belongs to 40,000 ft. At 25,000 ft the table gives 3 to 5 minutes of useful performance. Rapid decompression can cut that sharply. Act immediately.",
    "1 to 2 minutes": "The useful time shrinks from 3 to 5 minutes at 25,000 ft to 1 to 2 minutes at 30,000 ft. Those estimates describe how quickly you can lose effective control. Take action immediately."
  },
  "gl17-19": {
    "Histotoxic": "Histotoxic hypoxia describes cells that can’t use delivered oxygen. Here the problem is transport. Carbon monoxide takes up sites on hemoglobin, leaving the blood less able to carry oxygen. That’s hypemic hypoxia.",
    "Hypoxic": "Hypoxic hypoxia can develop when oxygen pressure falls during a climb. An exhaust leak can cause trouble even at sea level. Carbon monoxide binds to hemoglobin and cuts the blood’s carrying capacity, causing hypemic hypoxia.",
    "Stagnant": "Stagnant hypoxia means too little blood reaches the tissue. Here blood can flow normally and still deliver too little oxygen because carbon monoxide occupies hemoglobin. Reduced carrying capacity points to hypemic hypoxia."
  },
  "gl17-20": {
    "Hypoxic hypoxia": "Hypoxic hypoxia can begin with low oxygen pressure at the lungs. Here the blood already contains oxygen. Positive G can pull blood away from the brain, causing stagnant hypoxia.",
    "Histotoxic hypoxia": "Cells affected by a toxin may have trouble using oxygen. Under sustained positive G, too little oxygen-rich blood reaches those cells in the first place. Reduced flow means stagnant hypoxia.",
    "Hypemic hypoxia": "Hemoglobin can still carry a full load of oxygen under positive G. Blood pooling lower in the body can leave the brain short of flow. That’s stagnant hypoxia."
  },
  "gl17-21": {
    "Tobacco lowers the oxygen fraction throughout the cabin": "Even in a smoke-free cabin the pilot may still have carbon monoxide bound to hemoglobin. That leaves less room for oxygen just as the climb reduces oxygen pressure at the lungs.",
    "Nicotine changes the cabin’s pressure altitude": "Picture two pilots in the same cabin. Both experience the same pressure, but carbon monoxide from smoking can reduce how much oxygen one pilot’s blood carries. That pilot may feel altitude effects sooner.",
    "Smoke makes oxygen diffuse faster into the lungs": "The problem comes after oxygen enters the lungs. Carbon monoxide from smoke takes up places on hemoglobin that could carry oxygen. Climbing adds the challenge of lower oxygen pressure."
  },
  "gl17-22": {
    "Too little breathing causes CO₂ to accumulate": "Too little ventilation can let carbon dioxide build up. During hyperventilation, breathing exceeds what your body needs and you lose CO₂ faster than you produce it.",
    "Carbon monoxide occupies oxygen-carrying sites": "Carbon monoxide ties up hemoglobin and reduces oxygen transport. Hyperventilation involves carbon dioxide, the gas you exhale. Breathing too much for your needs carries too much of it away.",
    "Dissolved nitrogen forms gas bubbles in the body": "Nitrogen bubbles can form when pressure drops, as in decompression sickness after a dive. Hyperventilation can happen at a steady altitude if breathing outpaces the body’s production of CO₂."
  },
  "gl17-23": {
    "Check the oximeter before selecting 100% oxygen": "Waiting for another reading can delay oxygen delivery. Keep flying the airplane, select 100% oxygen immediately and check the flow and mask fit. Descend safely and get help if you suspect hypoxia.",
    "Slow breathing before selecting 100% oxygen": "Tingling can accompany both hyperventilation and hypoxia. Maintain control, select 100% oxygen immediately and check delivery before turning to breathing rate. If you suspect hypoxia, descend safely and seek help."
  },
  "gl17-24": {
    "Take repeated fast, deep breaths": "A deep breath moves more air. Taking many in quick succession can drive CO₂ even lower. Once oxygen concerns are addressed, speaking slowly aloud can help ease breathing back to normal.",
    "Hold each breath as long as possible": "Trying to hold each breath to the limit makes a steady rhythm hard to maintain. Speak in calm, measured phrases to help regulate breathing. Seek prompt help if symptoms persist or worsen."
  },
  "gl17-25": {
    "While climbing": "In a climb, expanding air behind the eardrum usually pushes the Eustachian tube open to escape. On descent, air needs to get back in, and the pressure difference can hold the tube closed.",
    "In straight and level cruise": "Steady cabin pressure gives the ear little change to match. As you descend, cabin pressure rises and air must enter the middle ear. Swallow or yawn early and often to help open the tube."
  },
  "gl17-26": {
    "Pinch your nose and inhale through it while opening your jaw": "The direction of effort matters. On descent you need to get air into the middle ear. Close your mouth, pinch your nose and gently try to blow through your nose.",
    "Hold your breath and repeatedly tilt your head back": "Tilting your head while holding your breath supplies no gentle push of air toward the middle ear. With your mouth shut and nose pinched, try to breathe out gently through your nose.",
    "Keep your nose open and slowly exhale through your mouth": "An open mouth lets the air escape. Close it and pinch your nostrils, then gently try to blow through your nose. The slight pressure can help air enter the Eustachian tubes."
  },
  "gl17-27": {
    "Extra pressure in the ear canal from wearing a headset": "The location points away from the ear. Swelling can close the opening of a sinus in the cheek. As cabin pressure rises, a blocked maxillary sinus can make the upper teeth hurt.",
    "Pressure trapped in a frontal sinus above the eyebrow": "Use the pain as a map. A frontal sinus block usually hurts over an eyebrow. The maxillary sinus sits in the cheek above the upper teeth, matching both clues here.",
    "Oxygen expanding in the lungs as cabin pressure rises": "Gas tends to expand when pressure falls. On descent cabin pressure rises. If congestion keeps air from entering the cheek sinus, the pressure difference can cause pain right down to the teeth."
  },
  "gl17-28": {
    "You sensed the entry but missed the quicker return to level": "The first roll you felt was to the left, back toward level. The gradual right bank escaped notice. That false sense of a left bank is the leans. Cross-check reliable instruments before making another correction.",
    "Forward acceleration made the nose feel higher than it was": "Forward acceleration can feel like a pitch change. Your false sensation is a bank. The slow right roll went unnoticed, so leveling briskly felt like banking left. Trust the instrument cross-check to resist the leans."
  },
  "gl17-29": {
    "A graveyard spin after a stall": "A spin requires a stall. Here speed builds as the pull tightens a descending turn you can no longer feel. That points to a graveyard spiral. Cross-check the instruments and use your trained spiral recovery.",
    "An illusion of pitch caused by an updraft": "An updraft can briefly make you feel nose-high. Here the clue is a sustained bank that feels level. Pulling tightens the descending turn into a graveyard spiral. Use reliable instruments and your trained recovery.",
    "A Coriolis illusion after a head movement": "The Coriolis illusion can feel like tumbling after a sudden head movement. Here the turn feels straight, so pulling to stop the descent tightens a graveyard spiral. Check bank and airspeed and follow your recovery training."
  },
  "gl17-30": {
    "Coriolis illusion": "The Coriolis illusion often follows a quick head movement in a prolonged turn. Here the airplane is accelerating forward on takeoff. That can feel like pitching up. Check the instruments before changing pitch.",
    "Autokinesis": "Autokinesis makes a stationary light seem to move after you stare at it. Here you feel the airplane tilt as it accelerates. That false pitch cue is the somatogravic illusion.",
    "False horizon": "A false horizon needs something visible, perhaps a sloping line of lights. In a featureless sky, acceleration alone can feel nose-high. Pushing to cancel that feeling could send you toward the ground."
  },
  "gl17-31": {
    "The pressure felt in the seat": "You can feel centered in the seat during a banked turn. The pressure on your body can’t settle this disagreement. Compare the attitude indicator with heading and other reliable instruments before correcting.",
    "The apparent horizon formed by scattered lights": "A slanted row of ground lights can pass for a level horizon at night. Trying to line up with it could put you in a bank. Maintain control using the instruments that agree."
  },
  "gl17-32": {
    "You feel low and tend to fly higher": "A wider runway can make you feel low. A narrow one fills less of the windshield at the same height. That can make you feel high and descend too far. Check available glidepath guidance.",
    "You feel slow and tend to add power": "Check airspeed on the indicator. Runway width can fool you about height. Descending until a narrow runway looks as wide as home can put you dangerously low. Compare altitude with distance and check the glidepath."
  },
  "gl17-33": {
    "Feeling low and staying above the normal path": "That’s the trap with a downslope. When the far end rises, even the proper path can look high. Lowering the approach to fix that impression could put you below the safe glidepath.",
    "Feeling fast and adding extra distance to final": "A rising runway can fool your estimate of height. You may feel high enough to steepen the descent unnecessarily. Check airspeed on the indicator and height against available glidepath guidance.",
    "Feeling off center and drifting toward the high end": "Picture being perfectly lined up with the centerline. The pavement can still rise away from you and make you feel high. Guard against descending below the intended path."
  },
  "gl17-34": {
    "Staying high because the runway looks close": "Unusually bright runway lights can make the field seem close. Over the dark bay, the missing height cues can make you feel high and draw you dangerously low. Verify the glidepath.",
    "Starting the flare early because of the width": "A very wide runway can prompt an early flare. Here the risk starts farther out. Without visible surface detail over the bay, you can feel high and fly below a safe path.",
    "Banking to follow a line of lights in the town": "A line of town lights could give you a false horizon. Over this unlit water, the danger is misjudging height and landing short. Go around if you can’t verify a safe path."
  },
  "gl17-35": {
    "You feel lower than you are and level off early": "Rain on the windscreen can make the runway look farther below you. Even on slope, you may feel tempted to descend faster. Check altitude and available glidepath guidance before changing the descent.",
    "You feel faster than you are and overestimate the headwind": "The view through rain is a poor wind gauge. It can also make you feel high enough to steepen the descent dangerously. Verify your glidepath and go around if the approach becomes unstable."
  },
  "gl17-36": {
    "Increase heat, open fresh-air vents and monitor the smell": "A cracked muffler can leak exhaust into the heater airflow. Shut off heat, maximize fresh air, use oxygen if safe and available, and follow the checklist. Land as soon as possible and get urgent medical help.",
    "Close fresh-air vents and continue if the odor fades": "Carbon monoxide has no odor, so losing the exhaust smell proves little. Turn heat off and open fresh-air vents immediately. Use oxygen if safe and available. Follow the checklist, land as soon as possible and seek urgent medical care."
  },
  "gl17-37": {
    "2 times": "Think hundreds. The handbook says carbon monoxide binds to hemoglobin about 200 times as readily as oxygen. Even a small exhaust leak can interfere with oxygen delivery.",
    "20 times": "Twenty is a factor of ten too low. Hemoglobin binds carbon monoxide about 200 times as readily as oxygen. That leaves fewer places for oxygen to attach.",
    "2,000 times": "Drop one zero to get the handbook’s estimate of 200 times. That compares how readily the gases bind to hemoglobin. You can be seriously exposed without smelling anything."
  },
  "gl17-38": {
    "It works against nausea only in passengers": "The medicine can ease nausea in either seat. It can also make the person at the controls drowsy. Tell your instructor early and try fresh air and a steady outside reference instead.",
    "Its only effect in pilots is a delay in dark adaptation": "Even on a bright afternoon, dimenhydrinate can make you drowsy enough to miss traffic or a radio call. The FAA lists it as a no-go medication. Ask an AME about returning to flight.",
    "Taking it for any reason cancels a medical certificate": "Taking a dose doesn’t automatically cancel a certificate. A current medical can still be in your pocket while the drug impairs alertness. Stay grounded and check with an AME before flying again."
  },
  "gl17-39": {
    "Normal hours of sleep rule out a fatigue problem": "Hours in bed tell you little about how well you slept. Exhaustion that persists through several nights of rest can have a medical cause. Stay grounded while impaired and get evaluated.",
    "Fatigue after rest affects endurance while sparing judgment": "Fatigue can make a risky weather decision seem reasonable long before you run out of physical stamina. If several nights of rest haven’t restored alertness, postpone flying and seek medical evaluation."
  },
  "gl17-40": {
    "The scan widens and movements become smoother": "Think of a smooth rollout that starts to come apart. The pilot makes each correction separately, a little late, and overlooks traffic at the edge of the view. Both changes fit skill fatigue.",
    "You feel a left bank after leveling from the right": "Feeling a turn the other way after rollout can come from the inner ear. With skill fatigue, look for a change in performance, such as uneven corrections and a scan that misses the edges.",
    "You see one fixed light appear to wander at night": "Staring at one light in darkness can produce autokinesis. Skill fatigue shows up in a familiar maneuver when the movements lose their rhythm and your attention narrows."
  },
  "gl17-41": {
    "Without thirst you can rule out a fluid deficit as a cause": "You can lose enough fluid on a hot ramp to affect attention before you feel thirsty. Headache and fatigue deserve a pause. Get out of the heat, cool down and stay grounded while unwell.",
    "The engine will provide enough ventilation to resolve the symptoms in flight": "Moving air may feel better without replacing any lost fluid. Dehydration is possible even without thirst. Stop the preflight, cool down and reassess on the ground. Get care for symptoms that persist or worsen."
  },
  "gl17-42": {
    "Offer water and wait to see whether sweating stops": "People with heatstroke can still sweat. Confusion in severe heat is an emergency. Call 911, move the passenger into shade and start rapid cooling. Give nothing to drink and stay with them until help arrives.",
    "Start the flight to cool the cabin and reassess at altitude": "Launching would delay emergency care. A very hot, confused passenger may have heatstroke even while sweating. Call 911 now and move them somewhere cool. Wet their skin, fan them and stay with them."
  },
  "gl17-43": {
    "Feeling alert rules out any loss of coordination from cold": "Trust what your hands are telling you. Fumbling with a familiar knot while shivering can signal hypothermia even when you feel sharp. Get emergency help, seek shelter and warm the center of your body.",
    "Shivering confirms that body temperature is staying normal": "Shivering is an attempt to produce heat. Your temperature can still fall and your judgment can suffer. With clumsy hands too, suspect hypothermia. Call for emergency help and get out of the wind.",
    "Cold exposure matters only after the shivering stops": "Waiting for the shivering to stop risks losing the judgment you need to get help. Shivering and fumbling already warrant action. Seek emergency medical care, get to shelter and warm your core."
  },
  "gl17-46": {
    "Move about 45° at a time and pause for half a second": "A 45° jump can skip a distant airplane between points of sharp focus. Move your eyes no more than 10° at a time and give each area at least a second before moving on.",
    "Sweep steadily left and right with no stops between": "A smooth sweep covers a lot of sky without giving a tiny target much time to register. In daylight, scan in steps of 10° or less and pause at least a second at each stop."
  },
  "gl17-47": {
    "A steady increase in separation": "An airplane moving farther away would generally look smaller. This one is growing while staying in the same patch of sky. Take immediate action to avoid a collision and keep watching it.",
    "Traffic holding a constant distance": "Fixed in the windshield tells you the direction is steady. Getting bigger tells you the range is closing. Together they warn of a possible collision. Act now and keep scanning for other traffic."
  },
  "gl17-48": {
    "Autokinesis": "Autokinesis needs a visible point, like a star that seems to wander. In blank haze there’s nothing to hold focus at a distance. Find a distant feature, focus on it and resume scanning.",
    "Spatial disorientation": "Spatial disorientation can leave you unsure which way is up. Empty-field myopia can leave you perfectly oriented but focused only 10 to 30 feet ahead. Deliberately refocus on a distant object.",
    "Night blind spot": "The night blind spot affects a faint target straight ahead in darkness. Here the lack of detail in the haze lets your eyes focus nearby. Pick out a distant feature to reset your focus."
  },
  "gl17-49": {
    "The pupils lose focus each time a post is nearby": "The post physically blocks one eye. The other eye could be perfectly focused yet miss the airplane where its optic nerve leaves the retina. Move your head and check behind the post.",
    "Both eyes share a blind spot straight ahead": "Each eye has a blind spot off center. Usually the other eye fills in that gap, until a post blocks its view. Shift your head to give both eyes another look."
  },
  "gl17-50": {
    "The sensation always tells you which wing is low, but never by how much": "Try picturing the same turn to the left and to the right. Both can press you squarely into the seat. Use the attitude indicator and heading change to check which way you’re banked.",
    "Seat pressure measures rate of turn only when the ball is centered": "A centered ball tells you the turn is coordinated. You can still feel pressed straight down into the seat at different turn rates. Use the instruments to check bank and rate.",
    "The inner ear cancels your postural sense after a steady turn": "Your inner ear’s sense of turning can fade while your skin and muscles still feel the load. In a coordinated turn that load can feel centered. Trust the instrument cross-check."
  },
  "gl17-51": {
    "Remove fuel from your hands, then arrange a rinse only if your vision changes": "Fuel in the eye needs action even if you can still see clearly. Start flushing with clean water immediately and continue for at least 15 minutes. Have someone call for medical help right away.",
    "First identify the exact grade and find its data sheet before beginning a rinse": "Every minute spent looking up the grade delays removing the fuel. Flush the eye now with clean water for at least 15 minutes. Ask someone to get immediate medical help and bring the safety data sheet.",
    "Stop rinsing when the sting fades and seek care only if irritation returns": "Relief from stinging tells you little about how much fuel remains. Keep rinsing with clean water for at least 15 minutes and get immediate medical attention, even if the eye feels better."
  },
  "gl17-44": {
    "At least 12 hours": "Up to 8,000 ft MSL the 12-hour AIM minimum applies to a single dive without a required decompression stop. Your passenger needed one. Allow at least 24 hours before this flight to 6,500 ft.",
    "At least 4 hours": "The body needs time to clear excess nitrogen before pressure falls again in flight. Four hours is too soon. After a required decompression stop, the FAA recommends at least 24 hours even for 6,500 ft.",
    "No wait below 8,000 ft": "Cabin pressure can fall enough to matter well below 8,000 ft. On this lower route, check the dive profile. A required decompression stop calls for a wait of at least 24 hours."
  },
  "gl17-45": {
    "12 hours": "A single no-stop dive fits the 12-hour AIM minimum only for flights up to 8,000 ft MSL. The airplane will reach 10,500 ft, so allow at least 24 hours even with the cabin at 4,000 ft.",
    "8 hours": "Eight hours falls short even for a lower route. At 10,500 ft MSL, loss of cabin pressure could expose you to the full altitude. Above 8,000 ft the AIM recommends at least 24 hours after any scuba dive.",
    "No wait if pressurized": "If pressurization fails, you could experience the lower air pressure at 10,500 ft. That’s why the AIM uses actual flight altitude. Above 8,000 ft MSL, allow at least 24 hours after any dive."
  },
  "gl17c-01": {
    "Reduced blood flow from sustained acceleration": "Sustained positive G can limit blood flow to the brain, causing stagnant hypoxia. A climb can cause trouble even with normal circulation. Lower oxygen pressure means less oxygen passes into the blood.",
    "Less oxygen transport due to carbon monoxide": "Carbon monoxide cuts the blood’s carrying capacity. In this climb the change is in the air you breathe. Oxygen still contributes about 21% of the total pressure, but 21% of a smaller number is less."
  },
  "gl17c-02": {
    "Climbing above 10,000 ft without supplemental oxygen": "Climbing lowers the oxygen pressure available at your lungs. For hypemic hypoxia, ask how much hemoglobin is available to carry oxygen. Anemia or a recent whole-blood donation can reduce that supply.",
    "Pulling high G in a steep turn": "High G can reduce blood flow to the brain, a stagnant hypoxia problem. A whole-blood donation removes some red cells and their hemoglobin. That loss of oxygen-carrying capacity is what makes it hypemic.",
    "Drinking alcohol the night before": "The handbook uses alcohol to illustrate impaired oxygen use by cells. For hypemic hypoxia, look earlier in the process. Anemia or giving whole blood can leave less hemoglobin available to carry oxygen."
  },
  "gl17c-03": {
    "Too little oxygen enters the blood from the lungs": "At high altitude, too little oxygen may pass from lungs to blood. With stagnant hypoxia the blood can leave the lungs well supplied, yet too little of that blood reaches the tissue.",
    "The cells have lost the ability to use oxygen": "A toxin can prevent cells from using oxygen even when blood flows freely. Stagnant hypoxia means the flow itself is inadequate. Picture blood pooling away from the brain under high positive G.",
    "The hemoglobin has lost carrying capacity": "Imagine a cold hand. Each red cell reaching it can carry plenty of oxygen. If cold slows circulation enough, too few cells get there each minute. That’s stagnant hypoxia."
  },
  "gl17c-04": {
    "Hypoxic": "Hypoxic hypoxia can start with too little oxygen available at the lungs. Follow this example all the way to the cells. Oxygen arrives there, but a toxin blocks its use. That’s histotoxic hypoxia.",
    "Stagnant": "If circulation were the limiting step, too little oxygen-rich blood would reach the tissue. Here enough arrives. The toxin acts inside the tissue, which gives histotoxic hypoxia its name.",
    "Hypemic": "Hypemic hypoxia affects the blood’s ability to transport oxygen. Here the blood has done its job. Histotoxic hypoxia describes the cells’ difficulty using the oxygen delivered to them."
  },
  "gl17c-05": {
    "Pressure in one ear, muffled hearing and ear pain": "Pain and muffled hearing in one ear suggest trouble equalizing pressure. Slowed replies, unusual confidence and blurred vision suggest hypoxia. Use oxygen, check delivery, descend to a safe lower altitude and get help.",
    "Pain over the eyebrows and a blocked nose": "Congestion and brow pain fit a blocked frontal sinus. Watch for a change in judgment or vision during the climb. Suspect hypoxia if replies slow and vision blurs. Give oxygen, verify flow, descend safely and get help.",
    "Joint pain and a rash after recent scuba diving": "Slow replies and blurred vision suggest hypoxia. Joint pain and rash after diving suggest decompression sickness. For either, use 100% oxygen if available and descend safely. Suspected decompression sickness calls for emergency descent, prompt landing and urgent medical care."
  },
  "gl17c-06": {
    "It causes severe pain before affecting judgment": "Your first clue could be a pleasant sense that everything is going well, even while you miss radio calls. Don’t wait for pain. If you suspect hypoxia, use oxygen, descend safely and get help.",
    "It affects color vision only after loss of consciousness": "Vision and judgment can both deteriorate while you’re still awake. Euphoria can make those changes hard to recognize. Act on suspected hypoxia right away with oxygen, a safe descent and help."
  },
  "gl17c-07": {
    "Rapid breathing rules out an oxygen problem": "Low oxygen itself can speed up breathing. You could also be blowing off too much CO₂. Keep control, use oxygen immediately, verify delivery and descend to a safe altitude. Ask for help early.",
    "Tingling confirms anxiety as the sole cause": "Tingling fingers occur with both hypoxia and overbreathing. Treat possible hypoxia first. Fly the airplane, use oxygen, check flow and mask fit, descend safely and get help. Then work on a steady breathing rhythm."
  },
  "gl17c-08": {
    "Blood traps more and more carbon dioxide": "Every exhalation removes CO₂. Repeated deep breaths can carry it away faster than your body makes it, worsening the tingling. Once you’ve addressed possible hypoxia, ease back to a normal breathing rhythm.",
    "Hemoglobin stops binding to oxygen": "Hemoglobin can still carry oxygen during overbreathing. The tingling can come from losing too much CO₂ with each rapid, deep breath. Address possible hypoxia first, then steady your breathing. Seek help if symptoms persist."
  },
  "gl17c-09": {
    "Elevator illusion": "An updraft that suddenly lifts the airplane can make you feel you’re climbing. The backward tumble right as you level off is the inversion illusion. Check pitch on the instruments before reacting.",
    "The leans": "The leans can make level wings feel banked after a roll correction. Here the sensation follows a pitch change out of a climb. Trust the instruments so the inversion illusion doesn’t tempt you to push.",
    "Coriolis illusion": "A quick head movement in a long turn can trigger the Coriolis illusion. In this case the backward tumble follows an abrupt level-off. That’s the inversion illusion. Check your instruments before changing pitch."
  },
  "gl17c-10": {
    "Look down and concentrate on small chart details": "The chart stays still relative to you even as your inner ear senses motion. Looking outside at a steady reference can help those cues agree. Fresh air may help too.",
    "Keep switching focus between the floor and ceiling": "Looking up and down adds head movement just when you want less of it. Keep your head steady, look outside and get fresh air. Have the instructor take the controls if needed."
  },
  "gl17c-11": {
    "An open cabin-air valve adds exhaust gas as part of normal heating": "A working heater transfers heat through the muffler wall. Exhaust should stay inside it. A crack can let exhaust cross that wall and ride into the cabin with the warmed air.",
    "Cold air entering the defroster reacts with oxygen to form CO": "The engine produces carbon monoxide during combustion. If the muffler leaks into its shroud, the defroster can carry that contaminated air right up to the windshield.",
    "The venturi effect in the heater turns carbon dioxide into CO": "The carbon monoxide is already in the exhaust. The key is where the two air streams meet. A breach in the muffler wall can let exhaust enter the air flowing around it."
  },
  "gl17c-12": {
    "A delay automatically extends the time you can concentrate": "The delay also lengthens the time since you last ate. Low blood sugar can shorten your attention span, even on a familiar route. Use the stop to find food and reassess.",
    "Water alone covers both food and fluid needs for the next leg": "Water replaces fluids, but skipping meals can still leave you low on blood sugar and struggling to concentrate. Find food before the next leg and reassess how you feel.",
    "The workload of the next leg will prevent a drop in alertness": "A busy departure calls for quick decisions and familiar checks in sequence. Low blood sugar can disrupt both. Build in time to eat and check your readiness again before takeoff."
  },
  "gl17c-13": {
    "The skin always stops producing sweat before core temperature rises": "Someone with heatstroke may still be sweating heavily while their temperature rises dangerously. Confusion or collapse on a hot ramp calls for 911 and immediate cooling. Stay with them until help arrives.",
    "Thirst is temporarily reduced even though the body is cooling normally": "Thirst won’t tell you whether the body can still cool itself. With heatstroke, temperature can rise rapidly enough to damage organs. Call 911, move the person out of the heat and start cooling immediately."
  },
  "gl17c-14": {
    "The pilot takes the drug without a written prescription": "A medicine sold over the counter can still impair a pilot. The rule bars crewmember duties if the drug interferes with safe performance, as it does when reactions become dangerously slow.",
    "The pilot takes a dose less than eight hours before departure": "Eight hours is the alcohol minimum. Medicines have different restrictions. Under the drug rule, a pilot whose reactions are too slow for safety must stay grounded however much time has passed.",
    "The medicine contains two active ingredients in one tablet": "Even one active ingredient can slow reactions enough to make flying unsafe. That impairment bars crew duties. With a combination product, check every ingredient and the illness before deciding whether to fly."
  },
  "gl17c-15": {
    "8 hours": "Eight hours leaves this diver four hours short of the AIM minimum. Use the highest flight altitude, including any climb along the route.",
    "24 hours": "That follows the FAA’s more conservative medical advice. The AIM minimum for this single dive is 12 hours at exactly 8,000 ft MSL. Above that altitude the AIM also calls for at least 24 hours.",
    "36 hours": "Use the one AIM interval that fits this dive and altitude. Adding the two time periods gives 36 hours. For a real trip, the FAA’s medical brochure recommends at least 24 hours after any scuba dive."
  },
  "gl17c-16": {
    "Reduced oxygen flow traps air inside the joints": "Falling pressure can turn dissolved nitrogen into bubbles near a joint. Suspect decompression sickness. Use 100% oxygen immediately if available, start an emergency descent clear of terrain and land as soon as possible. Continue oxygen and get urgent medical care.",
    "Expanding ear air forces fluid into the bloodstream": "Falling pressure releases nitrogen bubbles in the tissues. Ear pressure alone wouldn’t explain deep joint pain. Use 100% oxygen immediately if available, make an emergency descent clear of terrain and land as soon as possible. Continue oxygen and get emergency care.",
    "Faster breathing drives excess nitrogen into the joints": "The dive increased dissolved nitrogen. Falling pressure in the climb can release it as bubbles. Use 100% oxygen if available, descend immediately clear of terrain and land as soon as possible. Continue oxygen and get urgent care even if pain fades."
  },
  "gl17c-17": {
    "Scotopic vision, using rods": "Rods might help you spot a dim light from that airplane at night. To distinguish a red stripe from a blue one in daylight, look directly at it and use the cones in your fovea.",
    "Mesopic vision, using both at twilight": "Mesopic vision is the transition at dawn or dusk, when colors become harder to judge. Full daylight gives your cones enough light to show fine detail and color. That’s photopic vision.",
    "Peripheral vision in very dim light": "You might notice movement at the edge of your view long before you can identify the paint scheme. In bright sunlight, bring the airplane into central vision for the sharpest detail and color."
  },
  "gl17c-18": {
    "Exactly at the light and hold your gaze": "Looking straight at a faint light puts its image on the center of the fovea, where there are no rods. Shift your gaze just 5° to 10° so the rods can pick it up.",
    "At the nearest bright light to sharpen focus": "Even a quick look at a bright light can undo much of your dark adaptation. To pick up the faint light, look 5° to 10° beside it so the image falls on sensitive rods.",
    "About 45° away, at the edge of your view": "You only need to move the image clear of the small central night blind spot. A glance 5° to 10° to one side brings sensitive rods into play while keeping the target nearby."
  },
  "gl17c-19": {
    "In bright sunlight, cones show fine color differences": "Fine color differences in sunlight are a strength of photopic vision. Think of mesopic as the middle range. At dusk, cones still contribute while rods start helping you pick out faint objects.",
    "On a very dark night, rods detect faint lights": "When rods do nearly all the work on a very dark night, you’re using scotopic vision. Picture the same scene at dusk, with some color still visible. That mix of rods and cones is mesopic.",
    "In daylight, detail is sharpest at the fovea": "The fovea’s sharp daytime detail comes mainly from cones. As daylight fades, detail becomes harder to resolve and rods take on more of the work. That transition is mesopic vision."
  },
  "gl17c-20": {
    "The center of vision has only highly sensitive rods": "The most sensitive receptors for a dim light are rods, but the very center of your fovea has none. Look 5° to 10° to one side to bring the light onto rods.",
    "The lens blocks light arriving from straight ahead": "Light still passes through the lens. The problem is where it lands. The central cones that show fine detail by day can miss a dim light at night. Try looking slightly beside it."
  },
  "gl17c-21": {
    "The horizon makes your eyes focus beyond all nearby traffic": "After reading the panel, your eyes can stay focused close in when there’s little detail outside. Pick out a distant feature to help your eyes refocus, then scan the sky in small steps.",
    "The glare automatically moves the blind spot to the center": "The blind spot where the optic nerve leaves your eye stays put. Over featureless cloud, your focus can drift to just 10 to 30 feet away. Deliberately focus farther out and resume scanning.",
    "Your rods need 30 minutes to adapt to bright daylight": "Allow at least 30 minutes for full adaptation to darkness. Looking up from the panel is a change of distance. Give your eyes time to refocus on something far away beyond the windshield."
  },
  "gl17c-22": {
    "An argument starts a separate medical waiting period": "An argument has no set waiting period. Ask whether it’s still taking your attention away from the airplane. Here both the distraction and exhaustion are affecting preflight. Postpone, rest and reassess.",
    "Poor sleep changes the class of medical required": "The kind of flying determines which medical you need. Even with the right certificate, exhaustion and replaying the argument can leave too little attention for preflight. Delay until you’re rested and able to focus."
  },
  "gl17c-23": {
    "Fly locally if your last examination is still current": "Even a trip around the pattern requires a fit pilot. A current BasicMed exam can’t override a new condition you have reason to believe prevents safe operation. Stay grounded and get medical advice.",
    "Carry a qualified passenger and continue as PIC": "A qualified passenger leaves you responsible as PIC. With reason to believe you can’t operate safely, you must decline both PIC and required pilot duties. Get medical advice before returning to flight."
  },
  "gl17c-24": {
    "The ice releases carbon monoxide as the package warms": "Carbon monoxide is an exhaust hazard. Dry ice is solid carbon dioxide. As it turns to gas, CO₂ can build up to dangerous levels in a small cabin, even with the engine off.",
    "It uses up cabin oxygen as it melts into a liquid": "The cooler can stay perfectly dry while solid CO₂ changes straight to gas. That’s sublimation. The gas can displace breathable air and reach dangerous concentrations inside a small cabin.",
    "The gas can only escape after the cooler reaches altitude": "Dry ice can release carbon dioxide while you’re still loading on the ramp. In a small cabin that gas can accumulate. Resolve packaging, carriage and ventilation questions before accepting the cooler."
  },
  "gl17c-25": {
    "Oxygen would leak out and increase the fire risk": "The dry ice gives off carbon dioxide. Trapping it means more and more gas in the same space, which can burst the container. Leave the cooler behind if safe carriage is uncertain.",
    "The dry ice would start giving off carbon monoxide": "Sealing the container changes where the gas can go. The dry ice still produces carbon dioxide, and now the pressure can build until the container ruptures. An airtight lid is dangerous.",
    "The pressure would instantly drop as the ice warms": "As the solid turns to gas, the sealed cooler has to contain more gas in the same space. Pressure rises and the cooler could burst. Venting into a small cabin poses a separate CO₂ hazard."
  },
  "gl17c-26": {
    "An unpressurized climb and a sustained high-G turn": "The climb lowers oxygen pressure at the lungs. High G affects how much blood reaches the brain. Carbon monoxide affects how much oxygen each red cell can carry by tying up hemoglobin.",
    "Anemia and a recent blood donation": "Anemia and giving whole blood can both leave less hemoglobin to carry oxygen. You need two different effects here. A climb lowers oxygen pressure and carbon monoxide ties up hemoglobin.",
    "Cold hands and reduced peripheral circulation": "Cold hands and poor circulation describe one local problem with flow. An unpressurized climb cuts the pressure driving oxygen into the blood, while carbon monoxide reduces what that blood can carry."
  },
  "gl17c-27": {
    "The lungs stop transferring oxygen to blood": "The oxygen in the blood tells you the lungs have already supplied it. Follow that blood out to the fingers. Cold can slow circulation enough to leave the fingertips short of oxygen.",
    "Hemoglobin loses its binding sites": "The hemoglobin here already has oxygen aboard. Cold can narrow blood vessels in the hand so less blood gets through each minute. Reduced flow can starve the tissue of oxygen.",
    "The fraction of oxygen in outside air drops": "Cold can affect the hand even at sea level with the usual oxygen fraction in the air. Reduced circulation means less oxygen reaches that particular tissue, an example of stagnant hypoxia."
  },
  "gl17c-28": {
    "Blood pooling in your legs during a high-G turn": "Blood pooling low in the body can cut flow to the brain. That’s stagnant hypoxia. Histotoxic hypoxia happens when cells receive oxygen but a substance such as alcohol interferes with its use.",
    "Thin air at 12,000 ft without oxygen": "At 12,000 ft, lower oxygen pressure can limit what passes from lungs to blood. For histotoxic hypoxia, think of the tissue itself. Alcohol or certain drugs can interfere with how cells use oxygen.",
    "Carbon monoxide from a leaking heater": "In the handbook’s classification, exhaust CO ties up hemoglobin and causes hypemic hypoxia. The example of histotoxic hypoxia is alcohol or certain drugs impairing the cells’ ability to use oxygen."
  },
  "gl17c-29": {
    "The steady turn produced an abrupt linear acceleration": "The airplane can keep turning steadily throughout. The sudden movement is your head tipping down, which stimulates another semicircular canal. Keep head movements small and check the instruments before reacting to that tumbling feeling.",
    "The bank made cabin pressure rise at one ear": "Both ears experience the same cabin pressure during the bank. Your inner ear also senses rotation. Moving your head abruptly during a long turn can create a convincing tumbling sensation. Use the instrument cross-check.",
    "Leveling the wings made a slow entry bank perceptible": "That would suggest the leans after rolling level. Here you’re still turning when you look down. The sudden head movement stimulates another canal, triggering the Coriolis illusion. Trust the instruments."
  },
  "gl17c-30": {
    "Focusing close to the panel reduces oxygen delivery to the brain": "You can get queasy reading a chart even at low altitude. Your eyes see a steady page while your inner ear senses motion. Tell your instructor and try looking outside at a stable reference.",
    "Your eyes and inner ear agree that you’re sitting still": "The page looks still to your eyes because it moves with you. Your inner ear senses changes in motion as the airplane turns. Those conflicting signals can cause nausea. Let your instructor know early.",
    "The turn changes the pressure across your eardrums": "Pressure across the eardrum can cause ear pain in a descent. Here changing where you look helps because the steady chart conflicts with motion sensed by the inner ear. Tell your instructor and look outside."
  },
  "gl17c-31": {
    "Wash the surface and seek care only if redness persists": "Washing can remove fluid from the skin’s surface. A high-pressure jet may have pushed fluid deep into your hand. Get emergency care now and tell the clinician you suspect a hydraulic injection injury.",
    "Use your grip strength to decide if the injury can wait": "You might still grip a tool with a serious injury beneath that small mark. Suspected injection of hydraulic fluid calls for emergency medical care immediately, regardless of how the hand looks or feels.",
    "Monitor the puncture until you can identify the exact pressure": "The exact pressure can wait. A tiny entry wound can hide deep tissue injury. Seek emergency care now and share the fluid’s name or safety data sheet if readily available."
  },
  "gl17c-32": {
    "The fovea takes 30 minutes to refocus on each area": "The 30-minute figure concerns dark adaptation. In daylight, give the small area of sharp central vision at least a second in each patch of sky. Shift your gaze no more than 10° each time.",
    "The visual field has no receptors away from the center": "Peripheral vision can pick up movement but may miss the outline of a tiny airplane. Short pauses let each part of the sky pass through the sharper center of your vision.",
    "Each eye detects only aircraft in motion": "A collision threat may appear almost motionless. A quick sweep can skim right over it. Bring small areas into sharp central vision one at a time and pause at least a second in each."
  },
  "gl17c-33": {
    "Wait for each traffic call before shifting focus away from the panel": "A traffic call can help you aim a search. Keep looking between calls too. Set up charts and frequencies before the busy arrival so you can spend more time watching for traffic.",
    "Study the display for 16 seconds and check outside for four": "Give the longer stretch to the outside scan. The AIM suggests at most four to five seconds inside for every 16 outside. Having the next frequency ready makes a brief panel check easier.",
    "Concentrate on the approach end and let radar cover the other sectors": "Traffic can converge on the airport from several directions. Keep scanning the whole visible sky even with radar advisories. Organize charts early so finding the next frequency takes only a glance."
  },
  "gl17c-34": {
    "Keep your gaze fixed on the dimmest point": "Direct staring puts that faint light on the cones at the center of vision. As daylight fades, use the more sensitive rods nearby. Pause briefly with your gaze slightly to one side, then shift again.",
    "Track only the colors of lights straight ahead": "Color becomes harder to judge as the light fades. The rods that help you detect a faint light work off center. Scan in short steps and pause slightly to either side of the target."
  },
  "gl17c-35": {
    "Cones take over in darkness and detect only shades of gray": "Cones give you color when there’s enough light. In deep darkness, the more sensitive rods can pick up a point of light without telling you whether it’s red or green.",
    "The optic nerve switches off peripheral vision in the dark": "Try looking just to one side of a faint star. It can actually become easier to see because rods away from the center work well in very dim light. They give no color information.",
    "After full adaptation, the center of the fovea contains more rods": "Dark adaptation makes existing rods more sensitive. The center of the fovea still lacks them. That’s why a faint light may show up just off center yet be hard to identify by color."
  },
  "gl17c-36": {
    "Check the panel more often to sharpen near focus": "Panel checks keep bringing your eyes back to a nearby object. Give them a distant target as you look up, then resume your outside scan with a pause in each small area.",
    "Fix your gaze on a mark on the windshield": "A speck on the glass can look perfectly sharp while an airplane beyond it stays blurry. Shift your focus to a distant feature or light, then check the surrounding sky in short steps.",
    "Sweep rapidly across the sky without pausing": "Moving your eyes from side to side changes where you look. They can stay focused nearby the whole time. Focus briefly on a distant feature in the haze and pause in each search area."
  },
  "gl17-52": {
    "Fly a shorter route since you already got a full night’s sleep": "Even the shortest route requires an alert pilot for takeoff and landing. You’re drowsy and missing checks despite eight hours of sleep. Delay, rest and reassess. Seek medical advice if this persists.",
    "Have coffee and rely on the autopilot to reduce workload": "The autopilot can’t catch what you skip on the walkaround, and coffee can’t replace restorative sleep. Missing two checks while drowsy is reason to stop, rest and reassess before flying."
  },
  "gl17t-01": {
    "Check the cylinder’s capacity and the time since refill": "A blocked line could leave the bottle full and the pilot short of oxygen. Maintain control, select 100% oxygen if available, check flow and mask fit, descend to a safe lower altitude and get help.",
    "Check cabin pressure altitude against the legal oxygen limit": "Hypoxia can impair this pilot below a legal threshold. Maintain control and use 100% oxygen if available. Check that oxygen actually reaches the pilot through a well-fitting mask, descend safely and seek help."
  },
  "gl17t-02": {
    "The pull automatically levels the wings while increasing speed": "Lift tilts with the wings. Pulling while banked can tighten the turn and increase the load. In the FAA spiral recovery, reduce power, unload the wing and roll level before gently raising the nose.",
    "The inner ear senses vertical speed more accurately than the altimeter": "The inner ear can stop signaling a steady turn. Trust the instruments showing bank and altitude loss. Pulling in that bank can tighten a descending spiral. Use the recovery procedure you practiced with your instructor."
  },
  "gl17t-03": {
    "Flying a lower approach to restore the familiar picture": "A lower approach is the usual trap with a narrower runway. This one is 2½ times as wide as home. It can make you feel low and tempt you above the path shown by the PAPI.",
    "Adding speed to correct for a perceived loss of airspeed": "The 150-foot runway fills more of your view at the same height. That can tempt you to fly too high. Check airspeed on the indicator and compare altitude with the PAPI guidance. Go around if unstable."
  },
  "gl17t-04": {
    "Keep your head fixed and focus on the nearest edge of the post": "Your passenger has a different line of sight. Shift your head to uncover the sky behind the post, then focus in the distance at two o’clock. Tell the tower if you still can’t see the traffic.",
    "Sweep continuously across the horizon without pausing to focus": "A sweep can miss a tiny airplane and leave the same patch of sky hidden. Look around the post and pause in overlapping areas near two o’clock. Report “negative contact” if the traffic remains unseen."
  },
  "gl17t-05": {
    "Motion sickness from watching the instruments": "The heater could expose both occupants to odorless carbon monoxide. Maintain control, shut off heat, maximize fresh air and follow the emergency checklist. Use oxygen if safe and available, get ATC help, land as soon as possible and seek urgent medical care.",
    "Dehydration from breathing warm, dry cabin air": "Dehydration can cause headaches, but both started after selecting heat. Suspect CO. Maintain control, shut off heat and maximize fresh air. Follow the emergency checklist, use oxygen if safe and available, land as soon as possible and get urgent medical care for both."
  },
  "gl17t-06": {
    "Launch because flying a familiar route should clear your mind": "Familiarity hasn’t kept you from losing your place on a routine preflight. Work stress can follow you into the cockpit too. Delay until you can concentrate and seek help if the pressure continues.",
    "Accept the distraction if another pilot reviews the weather": "A second weather review covers one task. You still need undivided attention for taxi, takeoff and traffic. Losing your place twice is evidence the strain is interfering already. Postpone and address it before flying."
  },
  "gl17t-07": {
    "Rule out decompression sickness if there was no recent dive": "Rapid pressure loss alone can let nitrogen bubbles form and cause decompression sickness. Get emergency medical care now and report the altitude and symptoms. Continue oxygen if available and stay grounded pending medical advice.",
    "Watch for a recurrence before calling for medical help": "Pain and tingling can fade on descent and return later. Get urgent medical evaluation now for possible decompression sickness. Describe the pressure loss, continue oxygen if available and stay grounded until medically cleared."
  },
  "gl17t-08": {
    "After April 30, 2026": "April 2026 would fit the 24-month period for someone already 40 on exam day. This pilot was 39, so count 60 months from May 2024 through April 30, 2029.",
    "After June 30, 2026": "Turning 40 in June neither starts a new clock nor shortens the existing one. Age 39 at the April 2024 exam gives 60 calendar months after April, through April 30, 2029.",
    "After June 30, 2029": "Five years fits the pilot’s age at the exam. Anchor those years to the April examination month. The June birthday adds no extra months, so the period ends April 30, 2029."
  }
};

export default applyFeedback(notes, rev);
