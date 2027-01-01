// Listening and speaking use the same exchange. Refer to the pilot step by
// ID so inserting an ATC call cannot silently change the student’s example.
import {findScenario,buildScenario,radioLine} from "../data/scenario-lessons.js?v=6800e5bb3c";
import {assignControllers} from "./controller-voices.js?v=6800e5bb3c";

// The context supplies only what the pilot knows before the transmission.
// Choices are intentions. Show the actual words only after the decision.
const field=[
  ["shared-frequency-1","You’re on the 45° at Twin Star. Did that call change your plan?",
    "Announce my entry at Twin Star","Extend for the arrival at my airport",
    "That pilot named Lakeside. Both airports use this frequency. Say Twin Star at the beginning and end so the other pilots can place you."],
  ["defer-entry-1","You see almost no room ahead on the 45°. What’s your plan?",
    "Stay outside and follow when there’s room","Join alongside the other airplane",
    "Leave space for the airplane already on the entry. Let the pilot know you’ll wait outside the pattern."],
  ["ask-on-entry-1","You’re inbound six miles out. You can’t find that airplane. What would help?",
    "Give my position and ask that pilot for an update","Announce that I’m following the airplane",
    "A specific question helps you find the airplane. Keep looking and wait for safe spacing before merging."],
  ["busy-overhead-1","You’re eight miles southwest, opposite the pattern. You plan a teardrop. What do you announce first?",
    "My position, altitude and plan to cross above midfield","That I’m already on the 45°",
    "You still have the field to cross. Give pilots on downwind a way to find you before you join the pattern."],
  ["inbound-1","You’re ten miles southeast of Butler County, inbound at 2,500. What’s useful now?",
    "Report distance, direction, altitude and intended entry","Report that I’m already on left base",
    "The airplane you heard is on base. Start with your own position and where you plan to join."],
  ["runway-undecided-2","The wind and traffic now agree. Which update fits your arrival from the northeast?",
    "Report inbound for right downwind Runway 30","Report inbound for left downwind Runway 12",
    "The other pilot is departing on 30. Your wind check and the published right pattern agree with that choice."],

  ["ask-final-1","You’re on right downwind. Before turning base, what do you need from this arrival?",
    "Ask the pilot on final for distance","Ask everyone on frequency to check in",
    "A distance from the specific arrival helps you judge spacing. Keep looking for the airplane."],
  ["extend-for-final-1","You have the arrival in sight. A base turn now would cut it off. What do you announce?",
    "Extend right downwind for traffic on final","Turn base ahead of the arrival",
    "Tell both the arrival and the pilots behind you why you’re extending. Recheck spacing before the turn."],
  ["where-on-downwind-2","You’re abeam the numbers for a full stop. What does the pilot waiting to depart need?",
    "Where I am on downwind, the runway and my plan","The route I’ll taxi after landing",
    "Downwind can cover a lot of ground. Abeam the numbers puts you in a much smaller part of the pattern."],
  ["room-on-upwind-1","You’ve just lifted off. A crosswind turn now would put you too close. What would you say?",
    "Extending upwind for spacing","Turning crosswind now",
    "The airplane ahead is staying in the pattern. Let others know you’ll delay the turn while you build space."],
  ["missed-approach-ahead-1","You’re on downwind. The airplane ahead is on a practice approach. What should traffic hear?",
    "I’m extending for the airplane on final","I’ll turn in front since it won’t land",
    "A low approach still uses the final and the climb-out path. Keep that aircraft in sight and allow for the climb."],
  ["practice-conflict-1","You’re at 2,500 and see the other trainer. You’ll leave northeast. What do you transmit?",
    "My position, my altitude and the direction I’ll leave","The other airplane’s altitude and maneuvers",
    "You and the other trainer are near the same landmark. Give your own altitude and route so the other pilot can follow your movement."],

  ["answer-final-1","You’re on a two-mile final for a full stop. What will help the pilot holding short?",
    "My distance, runway and landing plan","A clearance for that pilot to depart",
    "Give an accurate position. Each pilot makes their own decision about separation at this airport."],
  ["short-final-update-1","You’re just short of the threshold. What would you tell the pilot looking for you?",
    "Short final, runway and full stop","My original ten-mile inbound position",
    "Keep it brief when close to the ground. The pilot at the hold line needs your current position."],
  ["change-full-stop-1","You’re on left base. You’ve changed your touch-and-go to a full stop. What’s worth updating?",
    "Report left base and the change to a full stop","Repeat my earlier touch-and-go plan",
    "The waiting pilot may expect you to take off again. State the change before landing if workload allows."],
  ["touch-and-depart-1","You’re on right base and plan to leave after a touch-and-go. How do you answer?",
    "Touch-and-go, then departing straight out","Touch-and-go, staying in the pattern",
    "The touch-and-go explains the landing. Your departure plan tells the waiting pilot what to expect on climb-out."],
  ["occupied-1","You’re close to touchdown. The runway is still occupied with no safe gap. What do you call once flying safely?",
    "Going around, with the runway number","Full stop, expecting the runway to clear",
    "Fly the go-around first. A short call then helps the pilot on the ground and traffic behind you."],
  ["occupied-warning-1","You’re at the hold line. You see an airplane still on the runway as another calls final. What do you transmit?",
    "Warn that traffic is still on Runway 30","Report only my own holding position",
    "Give the arriving pilot the specific hazard and runway. Stay behind the line and leave the approach decision to that pilot."],

  ["closed-tower-gap-1","Liberty Tower is closed. You’re at Mike, ready to leave. What should the arrival hear?",
    "A CTAF call that I’m holding short at Mike","A request to Tower for takeoff clearance",
    "This airport is operating on its published CTAF. Identify the airport and tell the arrival you’re staying clear."],
  ["opposite-final-1","You’re holding short for Runway 30. Where is the other pilot relative to your takeoff?",
    "Opposite direction. Announce holding short","Same direction. Announce taking the runway",
    "12 and 30 are opposite ends of the same pavement. Stay clear for the arrival and reassess the runway before departing."],
  ["waiting-backtaxi-1","You’re at the hold line. How do you respond to a pilot taxiing back on the runway?",
    "Announce holding short of Runway 30","Announce entry because the airplane has landed",
    "A back-taxi still occupies the runway. Wait until the airplane is clear and verify the runway and approaches yourself."],
  ["second-in-line-1","You’re second at the hold line. The first airplane is just starting its roll. What do you announce?",
    "Holding short for departing traffic","Lining up behind the moving airplane",
    "Report your position behind the hold line. Allow for separation and wake turbulence before considering departure."],
  ["vacate-before-message-2","Your entire airplane is past the hold line at Alfa Three. What can you say now?",
    "I’m clear of Runway 30 on Alfa Three","The whole runway is clear for departure",
    "Report where your airplane is. You can’t certify the rest of the runway or the approach for another pilot."],
  ["local-1","You’ve checked the runway and final. You’re about to enter for pattern work. What do you announce?",
    "Taking Runway 24 for left closed traffic","Departing straight out of the area",
    "Closed traffic tells other pilots you intend to stay in the pattern. Include the direction of your turns."]
];

const controlled=[
  ["taxiway-limit-1","Ground has given you a runway and a stopping point. What goes in the readback?",
    "Runway 22R via Bravo, hold short of Charlie","Runway 22R via Bravo and Charlie",
    "Charlie is where you stop. Include that limit in the readback and wait for further instructions."],
  ["yankee-tango-1","You’re taxiing to a parallel runway. Where does the clearance end?",
    "Via Bravo, Yankee, Tango. Hold short of 13L","Via Bravo, Yankee, Tango. Hold short of 13R",
    "13R is the departure runway. Read back the route and the earlier stop at 13L, including the side."],
  ["parallel-taxi-2","You’re stopped at Charlie. Which limits do you read back?",
    "Cross 22R at Charlie, then hold short of 22C","Cross 22C at Charlie, then hold short of 22R",
    "Include the crossing, Alfa and Delta, and the next hold short. Crossing one runway gives you no authority to cross the next."],
  ["cross-after-landing-2","You’ve stopped on Foxtrot between runways. When do you change frequency?",
    "Read back the crossing and contact Ground when clear","Switch now and ask Ground to clear me across",
    "Tower issued the crossing at Foxtrot. Read back the runway and the frequency, then make the change once clear."],
  ["contact-ground-1","You can make the exit at Foxtrot. What happens on the new frequency?",
    "Check in with Ground after I’m clear","Wait silently for Ground to call me",
    "Contact means you initiate the call. Ground point seven is 121.7 here. Clear the runway before changing frequency.","4_2"],
  ["monitor-ground-1","You can make the exit at Foxtrot. What happens on the new frequency?",
    "Listen on Ground and wait for instructions","Call Ground immediately for taxi",
    "Monitor means switch and listen. Acknowledge Tower, clear the runway, then let Ground initiate the exchange.","4_2"],
  ["taxi-again-1","You’ve asked for taxi and are still stopped. How much of the route can you safely read back?",
    "Ask Ground to repeat the taxi instructions","Fill in the missing taxiway from my usual route",
    "You caught the runway and Mike. Get the whole route before moving. A focused repeat request makes the missing part clear.","4_2"],
  ["verify-crossing-2","You’re holding at Foxtrot. Which new limit goes with the crossing?",
    "Cross Runway 28R and hold short of Bravo","Cross Runway 28R and continue via Bravo",
    "Read back both parts. Your clearance across the runway still has a stopping point at the taxiway."],

  ["blocked-1","You’re stopped at the runway. What did Tower authorize?",
    "I can’t tell. Stay put and request a repeat","The runway number is clear, so I can enter",
    "The missing words could change everything. Hold position until you understand the instruction.","4_2"],
  ["tower-blocked-1","You just called ready at Mike for Runway 32. What does Tower need now?",
    "Repeat my position, runway and readiness with my ID","Ask Tower to repeat its clearance",
    "Your call was blocked. Wait for a gap and repeat your original request. You’re still holding short.","4_2"],
  ["lineup-departure-1","You’re ready to depart Runway 28R. What do you read back?",
    "Runway 28R, line up and wait","Runway 28R, cleared for takeoff",
    "Line up on the runway and wait. A separate takeoff clearance is required before starting the roll."],
  ["bravo-sixteen-1","You’re at Bravo 16 and plan to fly north. Which details belong in your response?",
    "Runway and intersection, takeoff clearance and northbound","Runway and takeoff clearance, leaving out direction",
    "Tower asked a question in the same transmission as the takeoff clearance. Answer it in the same reply."],
  ["bravo-sixteen-2","You’re climbing on an assigned code in the U.S. What should you acknowledge?",
    "Squawk VFR and use 1200 when able","Keep my assigned code and change frequency",
    "This is a transponder instruction. Use the U.S. VFR code 1200 with altitude reporting on. Stay on the current frequency.","4_1"],
  ["traffic-acquired-1","You’ve looked but can’t see that airplane. How do you answer Tower?",
    "Negative contact, looking","Traffic in sight",
    "Acknowledge honestly. Keep looking and report the airplane when you actually see it.","4_1"],
  ["traffic-goes-around-1","You have the airplane ahead in sight. What did Tower clear you to do?",
    "Number two, follow and continue the approach","Number two, follow and land",
    "Continue gives you sequencing instructions. You still need a landing clearance. Ask if it’s getting close."],
  ["decline-short-landing-1","You’re a solo student. Tower offers a landing with a hold-short restriction. How do you respond?",
    "Unable to hold short, request full length","Accept and plan to stop at the intersection",
    "Student pilots should not accept a land and hold short clearance. Say unable and wait for another clearance."],

  ["outside-for-now-1","Tower used your callsign on the initial call. Can you enter the Class D now?",
    "Acknowledge and stay outside until instructed","Enter now because Tower used my callsign",
    "Tower explicitly told you to remain outside. Read back the restriction and leave room to maneuver.","3_2"],
  ["outside-for-now-2","You’ve been waiting outside Liberty. What report does Tower need after this readback?",
    "Report midfield on right downwind Runway 32","Report a three-mile straight-in final",
    "The instruction now gives you the entry and a reporting point. Include both in your reply."],
  ["bravo-transition-2","Approach knows who you are. Do you have a Bravo clearance?",
    "Stay outside and wait for an explicit clearance","Enter now that I’m in radar contact",
    "Expecting clearance in two minutes gives you a planning estimate. You need an actual clearance to enter Class B.","3_2"],
  ["charlie-limit-2","You’re westbound. Which altitude restriction should you read back?",
    "VFR at or below 2,500","VFR at or above 2,500",
    "Repeat the direction and the full limit, including at or below. Reversing those words changes the restriction.","3_2"],
  ["say-again-code-1","You’re copying a frequency and a four-digit code. Which part needs another transmission?",
    "Ask for the squawk code again","Ask only for the departure frequency",
    "Two digits were lost. Ask for the whole code and confirm all four before using it.","4_2"],
  ["traffic-vector-1","You don’t see the traffic and want help avoiding it. What do you ask for?",
    "Negative contact, request a heading for traffic","Report traffic in sight and resume navigation",
    "Tell Approach you haven’t located it. Asking for a heading makes your request clear while you keep looking.","4_1"],
  ["off-for-atis-1","You requested time off frequency to get ATIS. How do you acknowledge?",
    "Confirm I’ll report back on this frequency","Tell Approach I’ll stay with Tower",
    "The change is temporary. Get the ATIS, then return to the controller and check back in.","4_2"],
  ["stay-with-tower-1","You just requested a change to the practice-area frequency. What comes next?",
    "Acknowledge and stay with Tower","Thank Tower and switch now",
    "Remain this frequency means keep listening here. Wait for the frequency change to be approved.","4_2"]
];

export const replyDeck=[field,controlled].flatMap((rows,towered)=>rows.map(
  ([step,prompt,answer,other,why,section=towered?"4_3":"4_1"])=>({
    id:"reply:"+step,step,caseId:step.replace(/-\d+$/,""),towered:!!towered,
    prompt,answer,other,why,section
  })
));

export function buildReply(card,store){
  const item=findScenario(card.caseId);
  const {calls,callsign,airport}=buildScenario(item,store);
  const index=calls.findIndex(c=>c.step.id===card.step);
  const call=calls[index];
  if(call?.incoming.length!==1)throw new Error("Expected one prompt before "+card.step);
  const line=radioLine(call.incoming[0]);
  const station=card.towered?line.label[0].toUpperCase()+line.label.slice(1):"CTAF";
  const roster=assignControllers(store.pilotVoice,null,airport.id);
  return {...card,topic:station+" · "+callsign.displayFull,text:line.transcript,
    spoken:line.text,role:line.role,breakup:line.breakup,pace:line.pace,controllerVoice:roster[line.role],
    reply:{spoken:call.spoken,text:call.example,href:"?training=study&case="+item.id+"&call="+(index+1)}};
}

// Alternate the frequency type. Give missed calls another chance, then
// prioritize unseen calls. Keep the last five out of the very next set.
export function replyRound(store,previous=[]){
  const recent=new Set(previous.map(q=>q.id));
  const used=new Set(),round=[];
  const first=Math.random()<.5;
  for(let i=0;i<5;i++){
    const towered=i%2===0?first:!first;
    const pool=replyDeck.filter(q=>q.towered===towered&&!recent.has(q.id)&&!used.has(q.caseId));
    const missed=pool.filter(q=>store.drills[q.id]===false);
    const fresh=pool.filter(q=>store.drills[q.id]===undefined);
    const options=missed.length&&(i<2||!fresh.length)?missed:fresh.length?fresh:pool;
    const card=options[Math.floor(Math.random()*options.length)];
    used.add(card.caseId);
    round.push(buildReply(card,store));
  }
  return round;
}

export function missedReplies(store){
  return replyDeck.filter(q=>store.drills[q.id]===false).map(q=>buildReply(q,store));
}
