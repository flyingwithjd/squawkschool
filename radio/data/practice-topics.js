// Short cues for the original airport exercises. These stay with the
// flight scripts. Only topic names and search terms go to the hub.
const notes={
  ramp:["Taxi","taxiing FBO ramp movement area","Call before taxiing. Your starting point helps pilots work out which taxiways might be occupied before they can see around the hangars."],
  depart:["Departures","taking the runway north northbound departure takeoff","Announce what you’re doing and the direction traffic should expect after departure. A pilot on CTAF cannot clear you onto the runway."],
  local:["Departures","takeoff right closed traffic stay in pattern","“Closed traffic” tells other pilots you plan to make another circuit. They’ll be looking for you on crosswind and downwind."],
  inbound:["Arrivals","inbound join right downwind ten miles northeast position altitude","Pair your distance with a direction from the airport. Saying which downwind you’ll join helps traffic picture where your paths might meet."],
  clear:["Taxi","exit runway clear vacated alpha two A2","The wings and tail need to be beyond the runway holding position marking too. Call clear once the whole aircraft is across."],
  crosswind:["Pattern","turning right crosswind staying in the pattern","Turning crosswind for another lap? Say so. Someone joining downwind needs to know whether you’ll turn toward them or leave the area."],
  distance:["Arrivals","one mile final full stop report distance","One mile on final gives the waiting pilot more useful spacing information than “on final.” Keep flying the airplane while making that update."],
  circuit:["Pattern","touch and go right downwind pattern work","With a touch-and-go, the aircraft will climb out again. Saying that early helps the pilot behind you anticipate your next move."],
  wait:["Traffic","hold short yielding aircraft landing","An aircraft on final can’t always see you at the hold line. A brief hold-short call makes your plan clear. Keep looking for other traffic."],
  overfly:["Arrivals","inbound to overfly midfield cross overhead southwest teardrop","Eight miles out, describe your plan to overfly. Save the overhead position report for midfield. Stay well clear of pattern traffic throughout the crossing."],
  spacing:["Traffic","extending downwind following straight in","Extending gives the arriving pilot room. Use your own eyes to verify spacing before turning base, even if the other aircraft reports clear."],
  merge:["Traffic","remain outside pattern follow 45 entry join downwind","When two aircraft converge, establish who’s ahead. Tell the other pilot where you’ll wait and how you’ll fit in."],
  occupied:["Pattern","go around runway blocked occupied final","A go-around call tells others that the runway conflict has changed. Fly the airplane first and keep the report brief."],
  unstable:["Pattern","go around high unstable final","If you’re not comfortable with an approach, go around. A short announcement is enough to let others know to expect a climb."],
  taxi:["Taxi","request taxi ground FBO ramp ATIS information","On the first call, tell Ground where you are, what you want and which ATIS you have. Ground supplies the route."],
  closed:["Departures","ready for departure holding short request right closed traffic takeoff","Ask for closed traffic if you want another lap. Listen separately for the pattern direction and takeoff clearance."],
  touch:["Pattern","touch and go right closed traffic midfield downwind","Request the operation you intend to fly. The controller needs to know that you’ll accelerate again after touchdown."],
  finish:["Pattern","midfield right downwind full stop this time last landing","“Full stop this time” tells Tower that your training laps are over and you’ll need to exit after landing."],
  "base-report":["Pattern","report right base turning base call base","“Report base” means acknowledge now and make another call on base. If Tower says “I’ll call your base,” wait for the turn instruction."],
  short:["Tower","holding short ready departure runway mike landing traffic","When Tower says hold short, repeat the runway and the hold. Hearing your callsign doesn’t authorize movement."],
  straight:["Departures","fly runway heading I will call your turn takeoff","Fly the assigned runway heading until Tower releases the turn. A takeoff clearance can come with restrictions on the climb-out."],
  transfer:["Taxi","contact ground frequency change handoff after landing","Repeat the new frequency before switching. Start the next call with the Ground station and your full ID."],
  combined:["Taxi","combined ground stay with me tower this frequency FBO parking","“Stay with me” means keep the current frequency. Ground and Tower can be worked by the same controller."],
  parking:["Taxi","exit foxtrot taxi FBO parking clear after landing","Ground needs to know where you cleared the runway and where you want to park. Read back the route they assign."],
  "entry-ksqm":["Arrivals","class D delta inbound initial contact tower ATIS report midfield full stop","Give Tower a position, altitude, current information letter and plan. Read back the entry instruction and remember where to report."],
  unfamiliar:["Help","uncertain location stopped progressive taxi directions","If you’re unsure of your position or route, stop clear of the runway and ask for progressive taxi. Give Ground a sign or intersection you can positively identify."],
  "give-way":["Taxi","traffic yield hold position give way fuel truck","“Hold position” means stop where you are. Identifying the vehicle you’ll yield to helps Ground confirm you’re both looking at the same traffic."],
  crossing:["Taxi","cross runway hold short foxtrot parallel taxi clearance","A hold and a crossing are separate instructions. Wait for an explicit crossing clearance, then repeat the runway and crossing point."],
  "yield-mike":["Taxi","hold short mike taxiway limit stop","A taxiway can be your clearance limit. Repeat its name and stop before the intersection until Ground continues your route."],
  lineup:["Tower","LUAW line up and wait position and hold","Enter the stated runway, line up and wait. You still need a separate takeoff clearance before starting the roll."],
  option:["Pattern","request cleared for the option touch and go","The option gives you a choice of landing or practice maneuver. Advise Tower promptly if your choice will delay clearing the runway."],
  base:["Pattern","extend downwind I will call your base pattern sequencing","“I’ll call your base” puts the timing of the turn with Tower. Stay on downwind and speak up if the extension becomes a problem."],
  sighted:["Traffic","traffic in sight number two follow visual landing","Only say “traffic in sight” when you’ve visually identified it. Listen for your place in sequence and a landing clearance."],
  around:["Tower","go around fly runway heading","A go-around instruction replaces the landing clearance. Confirm the instruction and any assigned heading once you have the airplane under control."],
  "entry-ksqr":["Arrivals","class C charlie airspace approach remain outside two way communication ATIS full stop","ATC used your callsign, but also told you to remain outside. Follow the restriction until ATC changes it."],
  vector:["Radar","radar departure climb altitude heading readback say again","Headings use three digits. Give the heading and altitude in the order issued so the controller can catch a transposed number."],
  intersection:["Departures","unable accept intersection request full length","If the available distance doesn’t work, decline the intersection and request the full length. Speak up before entering."],
  "yield-foxtrot":["Taxi","hold short Foxtrot ground clearance limit","Check the sign against the clearance limit and stop before Foxtrot. A later instruction is needed to continue."],
  "go-pattern":["Tower","go around right traffic pattern","Listen past “go around” for the pattern direction or heading that follows. Repeat both when able."],
  blocked:["Help","say again blocked transmission repeat unreadable hold short","If a transmission is blocked, ask for a repeat. Keep the airplane where it is until the instruction is clear."],
  searching:["Traffic","negative contact looking Cherokee extend downwind","A map symbol helps you search. “Negative contact” tells Tower you have yet to identify the aircraft outside."],
  continue:["Tower","continue approach clearance to land pending","“Continue” lets you keep approaching. Listen for a separate clearance to land. Query Tower if in doubt and go around if needed."],
  "entry-ksqi":["Arrivals","class B bravo clearance approach remain outside ATIS full stop","Class B entry requires an explicit clearance. A reply using your callsign, a code assignment or radar contact alone won’t do."],
};

export function practiceTopic(m,plan){
  if(m.local) return {...m,find:plan.text(m.find)};
  const [topic,find,why]=notes[m.id.slice(6)];
  return {...m,topic,find:plan.text(find),why:plan.text(why)};
}

// One optional variation per flight review. Keep the original airport
// and a related decision, with a second choice for students returning.
const variations={
  "sqf-first-flight":["crosswind-departure","after-the-touch"],
  "sqf-pattern-first":["after-the-touch","change-full-stop"],
  "sqf-dep":["forty-five-out","straight-out"],
  "county-go-around":["occupied-on-final","late-go-around"],
  "sqf-inbound":["spacing-call","short-final-update"],
  "sqf-busy-saturday":["leave-downwind","out-after-traffic"],
  "sqf-teardrop":["right-crosswind-departure","merge"],
  "twin-departure-gap":["out-after-traffic","right-forty-five"],
  "municipal-departure":["say-direction","last-three"],
  "municipal-arrival":["report-final","report-midfield"],
  "liberty-full-stop":["request-short","crosswind-request"],
  "sqr-cold-dep":["left-turnout","flight-following"],
  "sqr-holdshort-hs1":["taxi-again","crossing"],
  "sqr-arrival":["monitor-ground","field-in-sight"],
  "sqr-pattern-slang":["confirm-landing","say-parking"],
  "sqr-standby-trap":["traffic-update","following-unavailable"],
  "regional-revision":["taxi-again","takeoff-cancelled"],
  "international-arrival":["entry-ksqi","continue"],
  "international-correction":["blocked","expedite-unable"],
  "international-lahso":["expedite-unable","intersection"],
  "international-alignment":["go-pattern","continue"],
  "international-hotel":["searching","go-pattern"],
  "international-cargo":["yield-foxtrot","blocked"],
  "international-verify":["blocked","yield-foxtrot"],
  "international-taxi":["expedite-unable","yield-foxtrot"],
  "field-to-regional":["flight-following","cancel-following"],
  "regional-to-twin":["radar-to-ctaf","busy-overhead"]
};
export function flightVariation(meta,attempts,store,situations){
  const options=variations[meta.id];
  if(!options)return;
  const misses=attempts.flatMap(a=>(a.firstChecks || a.checks).filter(c=>!c.ok).map(c=>c.label));
  const missed=re=>misses.some(label=>re.test(label));
  // A full ID is required again with the new controller. Use Liberty
  // for this contrast even after an exercise at a larger airport.
  const towered=meta.kind==="towered";
  const specific=towered && (attempts.some(a=>a.earlyAbbrev) || missed(/callsign/i))?"last-three":
    towered && missed(/frequency/i)?"contact-ground":
    towered && missed(/traffic (in sight|status)/i)?"traffic-update":
    towered && missed(/departure (direction|to)|direction of flight/i)?"say-direction":
    towered && missed(/taxi route|taxiway/i)?"taxi-again":
    !towered && missed(/departure|crosswind/i)?(meta.airportId==="KSQT"?"right-crosswind-departure":"crosswind-departure"):null;
  const review=new Set(store.weak.map(key=>key.split("/")[0]));
  const ids=options.map(k=>"radio-"+k);
  const id=specific?"radio-"+specific:ids.find(k=>review.has(k)) || ids.find(k=>!store.missions[k]?.done);
  return situations.find(m=>m.id===id);
}
