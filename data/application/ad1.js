import rev from "../lessons/rev/ad1.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ad1-02": ["You keep thinking about an argument and miss the same item twice on the ramp. What would help most?","Stop the preflight and reassess whether you can focus on flying","Restart the checklist more slowly to make up for lost attention","A checklist catches the missed item. It can’t keep an unresolved worry from stealing attention again in flight. Delay if you can’t focus.","AIM 8-1-1 · PHAK 2"],
  "ad1-04": ["After several short nights you feel fine. Your instructor notices two missed calls and a late turn. Which assessment would you give more weight?","The instructor’s observations of your performance","Your own sense of how alert you feel in the airplane","Fatigue can impair self-monitoring. Speak up and make a safe plan to stop the flight and rest.","PHAK 17 · AIM 8-1-1"],
  "ad1-06": ["Your rental slot ends soon. The next opening is three weeks away. In PAVE, where does the urge to squeeze in another circuit belong?","External pressures from the schedule","Aircraft availability and suitability","The airplane’s condition hasn’t changed. The booking creates a reason to accept a risk you might otherwise avoid.","PHAK 2"],
  "ad1-12": ["A pilot is unsure of position and thinks, “Nobody can do anything now.” Which thought helps break that pattern?","“I can still change the outcome by asking for help.”","“I don’t have to prove my navigation skills to anyone.”","“I can still act” counters resignation. “I have nothing to prove” fits a pilot taking risks to show off. Here, keep flying safely and ask for help early.","PHAK 2 Fig 2-4"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ad1-01": ["You’ve considered illness, medication and fatigue before deciding whether to fly home. Which IMSAFE checks remain?","Ask about stress, alcohol and emotion. Worries about work, drinks at dinner or anger over a canceled reservation can each affect judgment even if you feel rested."],
  "ad1-02": ["You’re waiting for news from the hospital and keep checking your phone during flight planning. How could that worry affect a busy arrival?","Stress can keep pulling your attention away from the airplane. You might miss a traffic call or a runway change. Postpone if you can’t concentrate on the flight."],
  "ad1-03": ["Twelve hours after the last drink, a pilot’s blood alcohol concentration measures exactly 0.04. What does that mean for crew duty?","The pilot can’t act or attempt to act as a crewmember. The concentration restriction starts at 0.04 and applies independently of the eight-hour rule. Impairment can also persist below that threshold."],
  "ad1-04": ["After an overnight shift you feel wide awake, yet you’ve copied the wrong airport identifier twice. Why question your own alertness?","Fatigue can weaken both your accuracy and your ability to spot errors. Give those mistakes more weight than how awake you feel. Get adequate sleep and reassess before flying."],
  "ad1-05": ["You’re rusty at night, a landing light has failed, the runway is unlit and you feel pressure to get home. How does PAVE separate those concerns?","Night proficiency belongs under Pilot, the failed light under Aircraft, runway lighting under Environment and the pull of home under External pressures. Repairing the light leaves three concerns to address."],
  "ad1-06": ["A $75 overnight parking fee suddenly makes you more willing to depart in haze. Where does that influence fit in PAVE?","It’s an external pressure. The cost of staying can change which risks you’ll accept. Ask whether you’d still leave in this visibility if parking were free."],
  "ad1-08": ["The wind blows straight across Runway 18 at 13 knots. Could using Runway 36 or citing a 15-knot demonstration keep you within your 12-knot personal limit?","Both ends give you 13 knots across, one knot over your limit. Only the side changes. A demonstration shows what a test pilot handled. Wait or check a suitable runway better aligned with the wind."],
  "ad1-09": ["A student plans to ignore a solo wind limit written in the logbook because “my instructor can’t tell me what to do.” Which attitude fits?","Anti-authority. The student resents the restriction itself. Stay within the instructor’s logbook limits on every solo flight. Discuss any concerns with the instructor before flying.","PHAK 2 Fig 2-4 · §61.89(a)(8)"],
  "ad1-10": ["While stopped on the ramp, you catch only the first turn of a taxi clearance and feel an urge to roll. What reminder helps?","Think first. Stay stopped, ask Ground to repeat the instructions and trace the route on the airport diagram. Acting on impulse could take you past a hold line.","PHAK 2 Fig 2-4 · AIM 4-3-18"],
  "ad1-11": ["“I understand how someone could line up on a taxiway at night, but I could never do it.” What attitude do you hear?","Invulnerability. The pilot recognizes the hazard but assumes personal immunity. Cross-check the airport layout and lights yourself. Blue edge lights are a clue you’re looking at a taxiway.","PHAK 2 Fig 2-4 · AIM 2-1-10"],
  "ad1-12": ["Before departure, a pilot learns the fuel pump at the planned stop is broken and shrugs, “We’re out of choices.” Which attitude could hide another option?","That’s resignation. The pilot has given up on changing the outcome. A call to another airport could turn up a suitable fuel stop, and postponing is still an option."],
  "ad1-13": ["Tower asks if you can make a short approach and you feel obliged to agree despite your doubts. What thought could help you respond?","“I can still choose a safe approach.” That counters resignation. Tell tower promptly you’re unable to make a short approach and request a normal pattern so the controller can adjust the sequence.","PHAK 2 Fig 2-4 · §91.3 · AIM 4-4-1"],
  "ad1-14": ["After hearing other pilots compare nonstop flights, you’re tempted to skip a fuel stop to beat their distances. What could you tell yourself?","“I have nothing to prove. I’ll keep the fuel stop.” The urge to show off is the macho attitude. Keeping that stop protects your margin if the headwind builds."],
  "ad1-15": ["A new version of your usual cough syrup adds a second drug. What should IMSAFE prompt you to check?","Assess the illness and check each active ingredient, warning and applicable waiting period. The added drug could impair judgment. Stay grounded and ask an aviation medical examiner if unsure."],
  "ad1-16": ["A passenger asks why even a little alcohol in the body could matter more as cabin altitude rises. How would you explain it?","Higher cabin altitude means less oxygen is available with each breath. Alcohol can also make it harder for the brain to use that oxygen, increasing vulnerability to hypoxia."],
  "ad1-17": ["You’re flying to give a talk at noon. What could you arrange with the organizer now to make canceling the flight easier?","Arrange to speak by video or have another presenter ready. The event can go ahead either way, so the start time carries less weight in your flight decision."],
  "ad1-18": ["A crane near the approach path, an unlit taxiway and haze at dusk complicate arrival. Which PAVE category ties them together?","The V stands for enVironment. It covers obstacles, airport conditions and weather. Even a fully equipped airplane can face a difficult route from final approach to parking."],
  "ad1-19": ["Your tablet goes dark in cruise. As you reach behind you for a charger, what thought should interrupt that impulse?","“Fly first. What actually failed?” Reaching back can take your eyes off the flight path, and a dark screen has several possible causes. Use your backup chart and troubleshoot when workload permits.","PHAK 2 Fig 2-4 · AC 91-78A"],
  "ad1-20": ["Seeing geese beside the runway at a towered airport, a pilot shrugs, “I’ve never hit a bird here.” What reply challenges that sense of immunity?","“It could happen on this takeoff.” Past luck tells you little about today’s flock. Report the birds to tower and ask airport staff to disperse them before departure.","PHAK 2 Fig 2-4 · AIM 7-5-4"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ad1/fit","mnemo","The three remaining checks",["ad1-01"],{"draft":{"key":"imsafe","bySet":{"imsafe":{"open":[false,false,true,true,false,true]}}}}],
  ["ad1/fit","mnemo","A worry follows you aboard",["ad1-02"],{"draft":{"key":"imsafe","bySet":{"imsafe":{"open":[false,false,true]}}}}],
  ["gl17/alc","alcohol","Twelve hours later",["ad1-03"],{"initial":{"state":"limit","hours":12}}],
  ["gl17/stress","sleep-log","Mistakes on familiar tasks",["ad1-04"],{"initial":{"week":"short"}}],
  ["ad1/pave","flight-ready","Rework the trip",["ad1-05","ad1-17"]],
  ["ad1/pave","mnemo","Pressure to leave",["ad1-06"],{"draft":{"key":"pave","bySet":{"pave":{"open":[false,false,false,true]}}}}],
  ["wx1/lim","xwind","Compare Runways 18 and 36",["ad1-08"],{"draft":{"state":{"course":180,"from":270,"kt":13}}}],
  ["mn1/adm","mnemo","When a rule feels unwelcome",["ad1-09"],{"draft":{"key":"attitudes","bySet":{"attitudes":{"open":[true],"lookup":[0]}}}}],
  ["mn1/adm","mnemo","The urge to move",["ad1-10"],{"draft":{"key":"attitudes","bySet":{"attitudes":{"open":[false,true],"lookup":[1]}}}}],
  ["mn1/adm","mnemo","Could it happen to me?",["ad1-11"],{"draft":{"key":"attitudes","bySet":{"attitudes":{"open":[false,false,true],"lookup":[2]}}}}],
  ["mn1/adm","mnemo","When options disappear",["ad1-12"],{"draft":{"key":"attitudes","bySet":{"attitudes":{"open":[false,false,false,false,true],"lookup":[4]}}}}],
  ["mn1/adm","mnemo","A choice you still control",["ad1-13"],{"draft":{"key":"attitudes","bySet":{"attitudes":{"open":[false,false,false,false,true],"lookup":[4]}}}}],
  ["ad1/att","attitude","Hazardous attitudes and antidotes",["ad1-14"]],
  ["ad1/fit","mnemo","The illness and the medicine",["ad1-15"],{"draft":{"key":"imsafe","bySet":{"imsafe":{"open":[true,true]}}}}],
  ["gl17/types","oxygen-types","How cells use oxygen",["ad1-16"],{"initial":{"mode":4}}],
  ["ad1/pave","mnemo","Airport conditions",["ad1-18"],{"draft":{"key":"pave","bySet":{"pave":{"open":[false,false,true]}}}}],
  ["mn1/adm","mnemo","Think before reaching",["ad1-19"],{"draft":{"key":"attitudes","bySet":{"attitudes":{"open":[false,true],"lookup":[1]}}}}],
  ["mn1/adm","mnemo","Past luck and today’s risk",["ad1-20"],{"draft":{"key":"attitudes","bySet":{"attitudes":{"open":[false,false,true],"lookup":[2]}}}}],
];

applyPractice({ comparisons, entries, situations }, rev);
