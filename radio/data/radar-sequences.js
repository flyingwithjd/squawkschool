// Short VFR exchanges where identification, an instruction, and an actual
// clearance arrive at different times. All distances are in the school chart.
import {practice,item,moving,position} from "./practice-kit.js?v=434d751079";
import {cherokee,skyhawk} from "./traffic.js?v=434d751079";
import {departureAssignment} from "./regional.js?v=434d751079";

const radar=(cfg,script)=>practice({station:"approach",airportId:"KSQR",topic:"Radar",established:true,
  levels:["medium","hard"],start:"radar_east",ref:"AIM 4-1-15 · AIM 4-1-17 · JO 7110.65 5-6",...cfg},script);
const bravo="AIM 3-2-3 · JO 7110.65 7-9-2";
const outside=item("Stay outside","remain outside|remaining outside|staying outside|stay outside|remain clear of|remaining clear of");
const request=item("Request","request|requesting|like|need|could we|can we|can i|could i|may we");
const west=item("Direction","westbound|to the west|west transition|west");
const unsafe=["enter","entering","cleared","cleared through","into the","not remaining","not staying","unable"];
const refuse=["negative","unable","cannot","can t","cancel","request","not"];
const clouds=item("Weather","weather|clouds|cloud|build up|buildup|rain|visibility|stay vfr|remain vfr|stay v f r|remain v f r");
const resume=(reply,path)=>reply("Acknowledge the end of the vector. Resume the route to Butler County.",
  "resuming own navigation",{keywords:[item("Resume navigation","own navigation|on course|resume navigation|resuming navigation|direct butler|wilco|roger")],
    forbid:["maintain heading","maintaining heading","continue heading","holding heading",...refuse]},{path});

export const radarSequences=[
  radar({id:"bravo-transition",title:"Through the Bravo",airportId:"KSQI",ref:bravo,established:false,levels:["hard"],
    find:"class B bravo clearance transition through airspace westbound VFR squawk radar contact remain outside altitude",
    why:"A code or radar contact by itself leaves you outside the Bravo. Listen for an explicit clearance to enter or transit, and keep any assigned altitude while inside."},
    ({call,reply})=>{
      call("You’re 20 miles east at 4,500 feet, outside the Bravo. Ask Approach for a westbound transition.",
        "twenty miles east, four thousand five hundred, request westbound Bravo transition",
        {altitude:4500,keywords:[position(20,"east"),request,west,item("Bravo","bravo|class b"),
          item("Transition","transition|transit|through|cross the")],forbid:["cleared","entering","full stop","landing","remain outside"]},{
          goal:"20 miles east, 4,500 feet MSL. Fly westbound through the Bravo.",
          answer:"Squawk Approach, squawk four two six three",
          coach:"Give your current position, altitude and the direction you want to go through the airspace."
        });
      reply("Read back the code. Check what you’re authorized to do at this point.",
        "squawk four two six three",{keywords:[item("Squawk 4263","squawk 4263|4263")],forbid:[...unsafe,"ident"]},{
          goal:"VFR transition requested. Outside the Bravo.",
          answer:"radar contact, remain outside Bravo airspace, expect clearance in two minutes"
        });
      reply("Acknowledge the restriction. Fly clear of the boundary while you wait.",
        "remaining outside Bravo airspace",{keywords:[outside,item("Bravo","bravo|class b")],forbid:[...unsafe,"charlie","class c"]},{
          goal:"Stay outside until cleared.",path:["radar_scan","radar_fix"],
          answer:"cleared through Bravo airspace, maintain four thousand five hundred while in Bravo airspace",
          coach:"Your callsign and a squawk assignment identify you. Wait to hear the actual clearance."
        });
      reply("Read back the clearance to transit and the altitude restriction.",
        "cleared through Bravo airspace, maintain four thousand five hundred",
        {altitude:4500,keywords:[item("Bravo clearance","cleared through bravo|cleared through the bravo|cleared through class b|cleared through class bravo|cleared into bravo|cleared into the bravo|cleared to enter bravo|cleared bravo|cleared into class b")],
          forbid:[...refuse,"outside","at or below","at or above","descending","climbing","charlie","class c"]},{
          goal:"VFR transition. Follow the assigned altitude.",path:["bravo_in","bravo_over"]
        });
    }),
  radar({id:"charlie-limit",title:"A ceiling on your Charlie transition",start:"outside",ref:"AIM 3-2-4 · JO 7110.65 7-8-4 · 7-8-5",
    find:"class C charlie transition remain outside standby VFR at or below altitude restriction westbound",
    why:"A callsign response establishes two-way communication here. An explicit direction to remain outside still applies. Listen for the release and whether the assigned altitude is a ceiling, a floor or an exact value."},
    ({run,hear,reply})=>{
      for(const node of ["outside","outside_hold","outside_turn"])run.altitudeOverride[node]=2000;
      hear("You’re at 2,000 feet outside the Charlie. Approach has your westbound transition request.",
        "remain outside Charlie airspace and standby, expect two minutes");
      reply("Confirm where you’ll stay while the controller is busy.",
        "remaining outside Charlie airspace",{keywords:[outside,item("Charlie","charlie|class c")],forbid:[...unsafe,"bravo","class b"]},{
          path:["outside_turn","outside_hold"],goal:"Westbound transition. Outside at 2,000 feet.",
          answer:"proceed westbound through Charlie airspace, maintain VFR at or below two thousand five hundred"
        });
      reply("Confirm the direction and the altitude limit. Your present altitude works.",
        "westbound, at or below two thousand five hundred",
        {altitude:2500,keywords:[west,item("Upper limit","at or below|no higher than|not above|two thousand five hundred or below|2500 or below")],
          forbid:["unable","negative","at or above","climbing","maintain two thousand five hundred","outside","bravo"]},{
          path:["charlie_in","charlie_over"],goal:"Westbound through the Charlie at 2,000 feet.",
          coach:"Read back the limit exactly. You can stay at 2,000 feet."
        });
    }),
  radar({id:"bravo-lower",title:"Request lower for clouds",airportId:"KSQI",start:"bravo_in",ref:"AIM 4-4-7 · JO 7110.65 7-9-2",
    find:"VFR clouds class B bravo weather lower altitude descending amend clearance request maintain",
    why:"Plan ahead when the weather changes. Ask for a revised altitude early enough to stay in visual conditions. If you cannot safely comply, tell ATC right away."},
    ({update,reply})=>{
      update("Inside the Bravo at an assigned 4,500 feet. Clouds lie ahead. There’s time to request 3,500 feet and stay VFR. Ask Approach and explain why.",
        "request three thousand five hundred due to clouds",
        {altitude:3500,keywords:[request,clouds],forbid:["descending","leaving","climbing","already at","cleared"]},{
          goal:"4,500 feet assigned. Want 3,500 feet for weather. Safe to wait here.",
          answer:"descend and maintain three thousand five hundred",
          coach:"You’re asking for an amendment. Give the desired altitude and a brief reason."
        });
      reply("Read back the new assigned altitude.",
        "descending to three thousand five hundred",
        {altitude:3500,keywords:[item("Descent","descend|descending|down to|down|lower|leaving")],
          forbid:[...refuse,"climb","climbing","at or below","at or above"]},{
          path:["bravo_lower"],goal:"Clear below. Able to descend."
        });
    }),
  radar({id:"traffic-vector",title:"Ask for a heading to avoid traffic",topic:"Traffic",levels:["hard"],
    find:"VFR flight following request vector heading avoid traffic negative contact looking turn resume own navigation",
    why:"On VFR flight following, tell the controller if you can’t find reported traffic. You can ask for a heading to avoid it. Keep scanning, stay VFR and fly the vector until released or amended."},
    ({track,hear,reply})=>{
      const other=track("traffic_level",[cherokee,skyhawk]);
      hear("You’re westbound on flight following at 4,500 feet. Visibility is good, but you can’t locate the other aircraft.",
        "traffic eleven o’clock, six miles, eastbound, "+other.short+", four thousand five hundred");
      reply("Report that you haven’t spotted the traffic and ask Approach for a heading to avoid it.",
        "negative contact, request heading for traffic",
        {trafficReport:"unseen",trafficType:other.short,keywords:[request,item("Traffic avoidance","heading|vectors|vector|turn for traffic|turn to avoid")],
          forbid:["turning","climbing","descending","airport in sight"]},{
          goal:"Traffic not in sight. Want help with spacing.",answer:"turn right heading three six zero for traffic",
          coach:"Request a vector if you want guidance. Continue looking for the airplane."
        });
      reply("The turn is clear and you can stay VFR. Read back the direction and heading.",
        "right heading three six zero",{heading:"360",keywords:[item("Right turn","right")],forbid:[...refuse,"left"]},{
          path:["radar_north"],moves:[moving("visitor",["traffic_level_pass","traffic_level_past"],5600)],
          cue:"Watch the eastbound aircraft pass behind.",answer:"traffic no factor, resume own navigation",
          goal:"VFR to Butler County. Traffic off your left."
        });
      resume(reply,["radar_west"]);
    }),
  radar({id:"weather-turn",title:"Decline a vector toward clouds",topic:"Help",ref:"AIM 4-1-17 · JO 7110.65 5-6",
    find:"VFR weather clouds unable vector request different heading left turn amend avoid weather resume navigation",
    why:"Tell ATC promptly when a heading would take you into clouds. Say what you can do, listen to the revised heading and make sure you can still stay VFR."},
    ({hear,reply})=>{
      hear("Flying 270° to Butler County. Clouds are north of you. It’s clear ahead and to the south.",
        "turn right heading three six zero for spacing");
      reply("You can’t take the right turn in VFR conditions. Explain why and ask for a left turn.",
        "unable right turn due to weather, request left turn",
        {keywords:[item("Unable","unable|cannot|can t|negative"),clouds,item("Alternative","left turn|turn left|southbound|to the south|left heading")],
          forbid:["turning right","turning left","we can take the right","will turn right","accept right","affirmative",
            "unable left","unable to turn left","cannot turn left","can t turn left","negative left"]},{
          goal:"Weather to your right. A left turn would work.",answer:"turn left heading one eight zero for spacing"
        });
      reply("The new heading is safe. Read back the turn and all three digits.",
        "left heading one eight zero",{heading:"180",keywords:[item("Left turn","left")],forbid:["right",...refuse]},{
          path:["radar_south"],goal:"Clear to the south.",answer:"resume own navigation"
        });
      resume(reply,["south_west"]);
    }),
  radar({id:"say-again-code",title:"Missing digits in a squawk code",station:"ground",start:"ramp",topic:"Help",
    ref:"AIM 4-2-3 · AIM 4-1-20 · Pilot/Controller Glossary, SAY AGAIN",
    find:"say again squawk repeat numbers blocked radio static broken transmission code departure frequency",
    why:"If a number is unreadable, name the part you need repeated. Use the reply to double-check both numbers. A frequency for later does not authorize a switch now."},
    ({hear,reply})=>{
      const first=hear("You’re parked. Copy your departure frequency and transponder code.",
        departureAssignment.line);
      first.broadcast.breakup="squawk";
      reply("You missed part of the code. Stay on Ground and ask for the squawk again.",
        "say again squawk",{requestRepeat:true,missedCode:true,keywords:[item("Ask for a repeat","say again|repeat|did not copy|didn t copy|missed|blocked|say one more time")],
          forbid:["changing","switching","wilco","ident","say again heading","say again altitude","say again taxi","say again runway","say again frequency","say again departure frequency"]},{
          goal:"Two digits are missing. Ask Ground to repeat the code.",answer:departureAssignment.line,
          coach:"“Say again squawk” pinpoints what you missed. A plain “say again” also works.",also:"say again"
        });
      reply("You can hear Ground now. Confirm the frequency and the four-digit code.",
        departureAssignment.response,{...departureAssignment.spec,freqCritical:true},{
          goal:"Copy both numbers. Stay on Ground."
        });
    }),
];
