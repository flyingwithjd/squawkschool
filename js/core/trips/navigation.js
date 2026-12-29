import { feet, zulu, sheet, yes, no, calc, chart, legs, at, step, trip } from "./brief.js?v=9f2f476199";

// The clock, the spot on the ground and ATC's radar have separate origins.
// Neither of the two moving maps supplies the speed used for dead reckoning.
export function bridge(seed,paths={}) {
  const k=seed%3,gs=[90,108,120][k],minutes=[20,25,15][k],off=3+k;
  const r=chart(seed,gs*minutes/60,gs/2,gs/6,{bridge:true});
  const {home,gate,dest,alt}=r;
  const outbound=seed%2?"west":"east", direction=seed%2?"east":"west";
  const depart=945+3*k, now=depart+minutes, divert=paths.turn==="short";
  const selected=divert?alt:dest, end=divert?"alt":"dest", d=divert?r.alternate:r.second;
  const stable=at("gate",now,"Visual checkpoint");
  const unknown={...stable,unconfirmed:true,phase:"Visual check"};
  const landing=now+d*60/gs;
  const eyes=sheet("Outside","Highway bridge • clear day",[
    ["Under the wing","Divided highway over a river"],["North of the road","Two grain silos"],["Farther south","Rail bridge at a bend"]
  ],"This is the only crossing on your chart with all three features. The landmarks come into view at the expected time.",["crossing"]);
  const gps=sheet("Displays","Moving maps • north up",[
    ["Panel",off+" NM "+direction+" of "+gate],["Tablet",off+" NM "+direction+" of "+gate],
    ["Position source","GPS 1 on both"],["Tablet receiver","External selected"]
  ],"You’re flying generally "+outbound+". Both screens are updating normally and neither shows a warning.",["gpsPair",seed%2,off]);
  const clock=sheet("Clock","Time since takeoff",[
    ["Over "+home,zulu(depart)],["Bridge abeam",zulu(now)],["Distance flown",r.first+" NM"],["Uninterrupted leg","On course"]
  ],"Use your independent watch and the measured first leg. A matching fix from a separate ground radar has just been confirmed.",["stopwatch",minutes]);
  const air=sheet("Approach","Flight following • 124.6",[], "You’re receiving VFR advisories at 2,500 ft MSL, clear of terrain and airspace requiring a clearance. No GPS testing is scheduled. The bridge is still in sight.",["radio",124.6]);
  const onward=sheet("Options","Pilotage • excellent visibility",[
    [dest,"Rail line to field"],[alt,"Follow the river"],["Airports","Open and suitable"],["Fuel reserve","Intact on both routes"]
  ],"The panel and tablet are set aside. Your chart, compass, clock and VOR remain usable. Your separate surveillance equipment checks normally. ATC remains available to help. The cause of the GPS problem is still unknown.");
  const next=sheet("Leg","From "+gate+" to "+selected,[
    ["En route distance",d+" NM"],["Groundspeed",gs+" kt"],["Time overhead",zulu(now)]
  ],"The track follows the "+(divert?"river":"railway")+". For the estimate assume steady speed, light wind and no delay.");
  const radio=sheet("Radio","Approach • 124.6",[], "Approach asks for your intentions. There is no open VFR flight plan. Your pilotage fix still checks. Report your destination and how you will navigate.",["radio",124.6]);
  return trip(r,[
    step("eyes","notice","Where’s the bridge?",
      "A clear VFR day. The airplane is stable. Your chart puts a distinctive bridge at "+gate+". The navigator and your tablet say you have several miles to go.",
      "What do the moving maps tell you about the fix?",[
        yes("One position source disagrees with the landmarks","Both screens use GPS 1. Even perfect agreement can repeat the same position error."),
        no("Two receivers independently put the bridge ahead","Check which receiver actually supplies the tablet."),
        no("Normal updates confirm both positions are reliable","A fresh symbol can still be based on bad data.")
      ],[gps,eyes],unknown,"gl14/gps","1-1-17","fix"),
    step("check","verify","Get a separate fix",
      "You keep flying the airplane in clear air and avoid an unnecessary turn to chase the symbols. Now check the visual fix.",
      "Which check adds a genuinely separate source of position?",[
        yes("Match the two bridges and silos, then request a radar check","Match the features as a group. Ask what ATC is using. A radar return can help check a position when it is independent of your GPS."),
        no("Compare the panel’s route line with the tablet’s track","Both track and position can come from the same GPS."),
        no("Compare the distance readouts after a tablet restart","A restart can restore the same suspect feed. Identify its source first.")
      ],[eyes,gps,air],unknown,"gl14/lost",16,"fix"),
    step("alert","decide","Put it on the frequency",
      `The landmarks below match the bridge at ${gate}, but your GPS displays put you ${off} NM ${direction} of it. You’re talking to Approach.`,
      "Which call best explains the situation to Approach?",[
        yes(`Approach, Skyhawk 731SQ, two thousand five hundred, appear over ${gate} bridge, GPS unreliable. Request position check.`,"Give your best visual fix, altitude and the help you need. Report the GPS problem and any effect on navigation or surveillance. Ask whether the check uses independent radar."),
        no(`Approach, Skyhawk 731SQ, two thousand five hundred, ${off} miles ${direction} of ${gate} by both GPS displays. Request direct ${dest}.`,"The GPS position conflicts with your landmarks. Report the discrepancy and request a position check before accepting a new route."),
        no(`Approach, Skyhawk 731SQ, two thousand five hundred, GPS jamming confirmed. Request direct to the last GPS fix.`,"A bad position has several possible causes. Don’t chase a suspect map symbol.")
      ],[air,eyes,gps],unknown,"gl14/lost","1-1-13","fix"),
    step("speed","compute","Rebuild the nav log",
      "Approach independently identifies you over "+gate+" by ground radar. The printed chart and outside landmarks agree.",
      "What groundspeed did you actually make on that first leg?",calc(gs,"kt",
        `${r.first} NM in ${minutes} min gives ${r.first} × 60 ÷ ${minutes} = ${gs} kt. The GPS groundspeed never entered the calculation.`),
      [clock,legs(r)],stable,"gl14/calc",16,"fuel"),
    step("turn","decide","Two routes you can fly",
      "You have a reliable fix, good conditions, plenty of fuel and a current paper chart. You’ve practiced both routes by pilotage. Neither requires GPS.",
      "Which route can you verify without the suspect GPS?",[
        yes("Continue to "+dest+" along the railway","Plan checkpoints along the rail line. Stay clear of airspace limits, monitor weather and keep the shorter option available.","long"),
        no("Select GPS direct to "+dest+" on the panel","The position fault has not cleared. A new waypoint can’t fix a bad position."),
        yes("Land sooner at "+alt+" by following the river","A shorter flight gives less time for more trouble. Identify the route and airport on the paper chart and check terrain before turning.","short")
      ],[onward,legs(r,gs)],stable,"gl14/xc",16,"fix"),
    step("elapsed","compute","Your new leg",
      "The airplane is turning toward "+selected+". You want a time check in case the next landmark fails to appear.",
      "How many minutes to the field at this speed?",calc(d*60/gs,"min",
        `${d} NM × 60 ÷ ${gs} kt = ${d*60/gs} min. Expect the field at about ${zulu(landing)}. Set a point to reassess before then.`),
      [next],{...stable,headingTo:end},"gl14/plan",16,"fuel"),
    step("route","verify","Check the handoff",
      "Approach will pass your plan to the next controller. The aircraft position display is still suspect.",
      "Which transmission matches the route you chose?",[
        yes(`Skyhawk 731SQ, proceeding visually to ${selected}, GPS unreliable.`,"State the actual destination and the limitation. Speak up if a proposed handoff or clearance assumes equipment you cannot use."),
        no(`Skyhawk 731SQ, proceeding visually to ${divert?dest:alt}, GPS unreliable.`,"Check the destination in the current leg against your last decision."),
        no(`Skyhawk 731SQ, navigating GPS direct ${selected}, prior discrepancy resolved.`,"Independent position confirmation did not repair the GPS.")
      ],[radio,next],{...stable,headingTo:end},"gl14/gps","1-2-4","fix")
  ],"On the ground at "+selected,
    "Both screens repeated one source. The landmarks, watch and independent radar gave you a fix. Record the time, position and equipment affected, file an FAA GPS anomaly report and have the equipment checked before relying on it again.",
    at(end,landing+6,"Parked"));
}

export function airspace(seed,paths={}) {
  const k=seed%3, rim=14+k*2;
  const r=chart(seed,32+4*k,40+4*k,20+2*k,{rim});
  const {home,gate,dest,alt}=r;
  const plan=915+k*10, late=15+k, actual=plan+late;
  const t=(r.first+rim)/2, start=plan+t+6, check=actual+r.first/2;
  const release=!!(seed%2);
  const next=paths.exit==="alt"?"alt":release?"dest":"home";
  const remain=next==="alt"?r.alternate:next==="home"?r.first:r.second;
  const turn=at("gate",check,"Before the shelf");
  const briefing=at("home",actual-5,"Run-up area");
  const status=sheet("Notice","TFR • 14 CFR 91.137(a)(1)",[
    ["In effect",zulu(start)+" – "+zulu(start+90)],["Radius","5 NM"],["Vertical limits","SFC to 8,000 ft MSL"],
    ["Near edge",rim+" NM beyond "+gate]
  ],"Current notice for a toxic release today. Entry is limited to aircraft participating in hazard relief under the direction of the official in charge on scene. You’re on a private sightseeing flight.",["boundary",seed%2,rim]);
  const nav=sheet("Log","Direct route • 120 kt",[
    ["Planned takeoff",zulu(plan)],["Revised takeoff",zulu(actual)],["From "+home+" to "+gate,r.first+" NM"],[gate+" to TFR",rim+" NM"],["Cruise altitude","2,500 ft MSL"]
  ],"The route passes through the center of the restriction. All times are UTC. For this exercise use steady groundspeed from takeoff.");
  const bravo=sheet("Shelf","Class B • direct route",[
    ["Entry", "6 NM beyond "+gate],["Shelf","2,000 to 10,000 ft MSL"],["Your altitude","2,500 ft MSL"],["Bypass to "+alt,"Outside both areas"]
  ],"Your pilot qualifications and equipment meet Class B requirements. The prepared bypass turns at "+gate+". It stays outside the shelf and the TFR. Both return and bypass routes are clear with ample fuel.",["boundary",seed%2,rim]);
  const com=sheet("Approach","Approach • 124.6",[], "“Skyhawk Seven Three One Sierra Quebec, radar contact. Stand by for Bravo.” You are still outside all boundaries.",["radio",124.6]);
  const update=release?
    sheet("Update","Flight Service • latest notices",[
      ["Original TFR","Canceled by latest update"],["Replacement","None"],["Other restrictions","None on this route"]
    ],"Flight Service checked current NOTAMs at your request. The original notice would have included your cruise altitude."):
    sheet("Update","Flight Service • latest notices",[
      ["TFR","In force"],["Effective until",zulu(start+90)],["Exemption","None for this flight"]
    ],"Flight Service checked current NOTAMs at your request. The notice covers the surface through 8,000 ft MSL.");
  const cleared=sheet("ATC","Approach • 124.6",[], `“Skyhawk Seven Three One Sierra Quebec, cleared into the Bravo airspace, maintain two thousand five hundred.” You haven’t entered the shelf. Tell ATC about any change to your plan.`,["radio",124.6]);
  const latest={...turn,released:release};
  const currentShelf=release?{...bravo,picture:["boundary",seed%2,rim,true],text:"The bypass turns at "+gate+" and stays outside Bravo. The direct route crosses the shelf."}:bravo;
  const choice=sheet("Routes",gate+" • gate decision",[
    [dest,release?"Clearance received, TFR canceled":"TFR on direct track"],
    [alt,"Bypass, clear and open"],[home,"Return route clear"]
  ],"You can turn now while comfortably outside both areas. The fuel, weather, terrain and runway checks are good for all unrestricted options.");
  const revised=sheet("Leg","Current plan • "+r[next],[
    ["From "+gate,remain+" NM"],["Over "+gate,zulu(check)],["Groundspeed","120 kt"]
  ],"Use the estimate to tell your passenger when you expect to be over the field. Pattern and taxi time are extra.");
  return trip(r,[
    step("edge","compute","Recompute after the delay",
      `You expect to depart ${late} minutes late. A temporary flight restriction lies on the direct route. The center is 5 NM beyond the near edge.`,
      "How many minutes from takeoff to the near edge on the original track?",calc(t,"min",
        `Add the two legs to the edge. (${r.first} + ${rim}) NM ÷ 2 NM per minute = ${t} minutes. The distance to the near edge already accounts for the 5 NM radius.`),
      [nav,status],briefing,"gl14/plan",16,"avoid"),
    step("time","notice","The clock keeps running",
      "You planned to reach the near edge of the temporary flight restriction before it took effect. Check again with your revised takeoff time.",
      "Under the current notice, what happens on the direct flight?",[
        yes(`The edge comes at ${zulu(actual+t)}, during the restriction`,`Add ${t} minutes to ${zulu(actual)}. Plan the turn well outside the boundary and recheck the notice before launch.`),
        no(`The edge still comes at ${zulu(plan+t)}, before activation`,"That used your original departure time. A ground delay follows you down the route."),
        no(`The edge comes at ${zulu(check)}, at the visual checkpoint`,"The checkpoint is where you can turn. The TFR starts farther along the route.")
      ],[status,nav],briefing,"gl10/other","91.137","avoid"),
    step("plan","decide","Give yourself room",
      "You’re still on the ground. You can change the route or postpone. Your passenger asks what would keep a departure possible today.",
      "If you choose to launch, which plan keeps the trip clear?",[
        yes(`Brief the ${gate} turn to ${alt} and recheck notices before takeoff`,"A known landmark, a turn clear of both boundaries and a verified destination give you a usable route. You launch with that bypass as your plan."),
        no("Keep the direct track and request traffic advisories at "+gate,"Advisories do not authorize entry into this hazard area."),
        no("Request a Bravo clearance for the direct track at 2,500 ft","That addresses one layer of airspace. The TFR is a separate restriction.")
      ],[bravo,status,nav],briefing,"gl10/other","91.137","avoid"),
    step("standby","verify","Radar contact",
      `You leave at ${zulu(actual)} and get flight following. At ${gate} you ask about the direct route while you have plenty of space.`,
      "What does Approach’s response authorize at this point?",[
        yes("Stay outside Bravo while receiving traffic advisories","Standby and radar contact leave the clearance pending. Stay clear until you hear an explicit clearance. Check the TFR independently."),
        no("Enter the shelf after hearing your full call sign","That two-way communication test alone won’t get you into Class B."),
        no("Enter the shelf on the filed route while awaiting instructions","Traffic advisories don’t replace the clearance or the notice.")
      ],[com,bravo],turn,"gl10/classes","91.131","avoid"),
    step("scope","verify","Two pieces of news",
      "You get an update on the notice and a second call from Approach. Both need checking before you choose a direction.",
      "How do the two updates affect the direct route at 2,500 ft?",[
        release?
          yes("Direct is available with the TFR canceled and Bravo cleared","You checked the notice itself for cancellation, confirmed no replacement and obtained the separate airspace clearance. Comply with its altitude."):
          yes("The TFR still blocks the direct track despite the Bravo clearance","This 91.137(a)(1) restriction covers you at 2,500 ft. Even an explicit Class B clearance does not qualify this flight for entry."),
        no("The Bravo clearance authorizes transit of the hazard area","The notice and the Bravo clearance do different jobs."),
        release?
          no("The direct track stays closed until the original TFR end time","The latest official briefing confirms the original notice was canceled and there’s no replacement."):
          no("Filing a VFR flight plan would allow transit of the TFR","Filing a flight plan doesn’t turn this into a relief operation.")
      ],[cleared,update,currentShelf],latest,"gl10/other","91.137","avoid"),
    step("exit","decide","Advise Approach",
      "You have time for one clear call before the planned turn. Pick a route that works with the latest briefing.",
      "Which response matches both your route and your clearance?",[
        release?
          yes(`Cleared into Bravo, maintain two thousand five hundred, proceeding to ${dest}, Skyhawk 731SQ.`,"With both conditions met, you continue to the original destination at the assigned altitude.","dest"):
          yes(`Skyhawk 731SQ, unable direct due to the TFR. Request return to ${home}, remaining outside Bravo.`,"You have the fuel and a verified clear route back. Approach acknowledges the change and approves the turn.","home"),
        yes(`Skyhawk 731SQ, request turn to ${alt} at ${gate}, remaining outside Bravo at two thousand five hundred.`,"You choose the prepared bypass. Approach acknowledges, releases the altitude restriction and confirms the turn.","alt"),
        no(`Cleared into Bravo, climbing to three thousand for the direct route to ${dest}, Skyhawk 731SQ.`,"You were assigned 2,500 ft. Request any altitude change and resolve any conflicting restriction first.")
      ],[choice,cleared,update],latest,"gl10/classes","3-2-3","avoid"),
    step("arrival","compute","Give an estimate",
      "Approach has confirmed your plan for "+r[next]+". You’re flying the selected leg. Your passenger asks how long it’ll be.",
      "How many minutes from the checkpoint to overhead?",calc(remain/2,"min",
        `At 120 kt you fly 2 NM a minute. ${remain} ÷ 2 gives ${remain/2} min to ${r[next]}, or about ${zulu(check+remain/2)}.`),
      [revised,legs(r)],{...latest,headingTo:next},"gl14/plan",16,"fuel")
  ],"Parked at "+r[next],
    (release?"The notice was canceled. You still needed a separate Bravo clearance for the direct route.":"The active TFR blocked the direct route despite the Bravo clearance.")+` You ${next==="alt"?"took the bypass":next==="dest"?"continued at your assigned altitude":"turned back"} and reached ${r[next]} at ${zulu(check+remain/2)} before entering the pattern.`,
    {...at(next,check+remain/2+7,"Parked"),released:release});
}

export function panel(seed,paths={}) {
  const k=seed%3, r=chart(seed,24+4*k,56-4*k,18+2*k);
  const {home,gate,dest,alt}=r;
  const now=790+8*k, correction=[40,60,80][k], corrected=3700+100*k, reading=corrected+correction;
  const begin=at("gate",now,"Climb check");
  const next=paths.land==="home"?"home":"alt",d=next==="home"?r.first:r.alternate;
  const current=sheet("Panel","Climb • normal power",[
    ["Primary altitude","3,500 ft"],["Standby altitude","3,500 ft"],["VSI","Settled at zero"],["Airspeed","Unexpectedly low"]
  ],"The horizon is clear. Your attitude and power match a normal climb. Independent GPS altitude is increasing. Both altimeter settings match the current local report.",["altitudePanel",3500]);
  const ports=sheet("Diagram","Sparrow 180 • N731SQ",[
    ["Static line","Both altimeters, encoder, VSI, ASI"],["Pitot line","ASI only"],["Attitude","Independent gyro"]
  ],"The diagram shows the normal pressure connections to the instruments. The altitude encoder also uses the static line.",["pressureLines"]);
  const blocked={...ports,text:"Picture the static pressure trapped at 3,500 ft as outside pressure changes. The pitot line remains open.",picture:["staticLine",3500,true]};
  const card=sheet("Checklist","Suspect static blockage",[
    ["Control","VFR, known attitude and power"],["Pressure","Check setting and cross-check"],["Alternate source","Use per installed instructions"],["Correction","Apply the matching table"]
  ],"Training excerpt for this airplane. Advise ATC if reporting is unreliable. If the alternate source restores indications, land as soon as practical at a suitable field. Follow the actual aircraft checklist in flight.");
  const controller=sheet("ATC","Approach • 124.6",[], "You are receiving advisories. The controller sees a steady 3,500 ft altitude readout. Your encoder is connected to the same static line as the two altimeters.",["radio",124.6]);
  const table=sheet("Manual","Alternate static • in cruise",[
    ["Slow cruise","Subtract "+(correction+20)+" ft"],["Normal cruise","Subtract "+correction+" ft"],["Fast cruise","Subtract "+(correction-20)+" ft"]
  ],"N731SQ • vents and windows as directed. Apply to indicated altitude with the local setting. Only these three configurations are covered. These example numbers apply to this aircraft alone.");
  const cruise=sheet("Panel","Indications restored",[
    ["Configuration","Normal cruise"],["Vents and windows","As directed"],["Altitude",feet(reading)+" indicated"],["VSI","Steady at zero"]
  ],"Alternate source selected per the checklist. Straight and level, local setting confirmed. Use the correction for the current configuration.");
  const fields=sheet("Airports","Conditions remain visual",[
    [alt,"Nearest, open, maintenance"],[home,"Familiar, open, maintenance"],[dest,"Distant, no maintenance"]
  ],"The alternate source is working. You can see both nearby airports and reach them in good conditions over low terrain. Approach is coordinating the return or diversion. Fuel is ample.");
  const nav=sheet("Log","Distance to "+r[next],[
    ["Position",gate],["Distance",d+" NM"],["Groundspeed","120 kt"]
  ],"Use the steady groundspeed for an estimate to the airport. Allow additional time for the arrival.");
  return trip(r,[
    step("control","decide","Airspeed unwinding",
      "You’re climbing VFR in clear air. The engine sounds normal. There is ample terrain clearance and no nearby traffic. The instruments no longer fit the view outside.",
      "What comes first?",[
        yes("Fly by the horizon with a known attitude and power","Keep control, stay visual and use independent cues. Avoid chasing an unexplained low airspeed or a stuck altitude while you cross-check and use the checklist."),
        no("Increase pitch until the VSI shows a climb","Raising pitch to chase an unreliable VSI could bring you toward a stall."),
        no("Pitch down until the usual climb speed returns","The speed indication may be unreliable too. Use the familiar attitude and power while you check what’s happening.")
      ],[current],begin,"gl9/systems",8,"static"),
    step("port","notice","Trace the pressure lines",
      "You stabilize the airplane. The local pressure setting checks out. Trace the sources for both altimeters and the vertical speed indicator.",
      "Which fault best explains the whole pattern?",[
        yes("A blocked shared static source","Trapped pressure holds both altimeters at the blockage altitude and the VSI settles near zero. The airspeed indicator also uses that static pressure."),
        no("An obstructed pitot opening and drain","The pitot line does not supply the two altimeters or VSI."),
        no("A failure of the primary altitude display","The standby and vertical speed indications also stopped responding.")
      ],[ports,current],begin,"gl13/block",8,"static"),
    step("bias","notice","Above the blockage",
      "Before you leveled off, you climbed above the point where static pressure was trapped. Assume the pitot line is clear.",
      "How did this affect the airspeed indication during that climb?",[
        yes("It read low because it subtracted too much pressure","The ASI subtracts static pressure from pitot total pressure. Above the blockage, trapped pressure is too high, so indicated airspeed is low. Below the blockage, the error reverses."),
        no("It read high because outside pressure was falling","What matters here is which pressure is trapped. The instrument subtracts the higher, trapped pressure."),
        no("It froze at exactly the speed where the port blocked","Pitot total pressure still reaches the ASI. Only the static side is trapped.")
      ],[blocked],begin,"gl13/asi",8,"static"),
    step("report","verify","The controller agrees",
      "Approach reports the same altitude you see. You have control of the airplane and the checklist is open.",
      "What do you tell the controller?",[
        yes("Sparrow 731SQ, suspected static problem, altitude and altitude reporting unreliable, remaining VFR.","The controller may be seeing the same bad pressure through the encoder. Advise ATC promptly and follow its instructions about reporting. Request assistance or declare an emergency if needed."),
        no("Sparrow 731SQ, altitude checks with your readout, continuing the climb with the standby altimeter.","Check what supplies that altitude. A ground position fix does not give you an independent altitude here."),
        no("Sparrow 731SQ, transponder and ADS-B off to isolate the altitude fault, remaining VFR.","Turning off surveillance equipment won’t free the static source. Report the problem and coordinate with ATC. A “stop altitude squawk” instruction concerns automatic altitude reporting.")
      ],[controller,blocked,card],begin,"gl13/block","4-1-20","static"),
    step("correct","compute","Back in motion",
      "You follow this airplane’s procedure, including the alternate source. The needles respond. The pressure sensed in the cabin differs slightly from outside pressure.",
      "What is the corrected altimeter indication in this configuration?",calc(corrected,"ft",
        `Normal cruise calls for subtracting ${correction} ft from ${feet(reading)}. That gives ${feet(corrected)} indicated after correction. It still has the usual limitations of a barometric altimeter.`),
      [cruise,table,card],begin,"gl13/alt",8,"static"),
    step("land","decide","Choose where to land",
      "The indications are stable on the alternate source. Review the checklist and the nearby airports. You have coordinated the reporting issue with Approach.",
      "Which destination fits the checklist and the current conditions?",[
        yes("Divert to "+alt+", the closest suitable field","You minimize time on the alternate source. Approach acknowledges the diversion. Check the correction again if configuration changes.","alt"),
        yes("Return to familiar "+home+" for maintenance","The short return is practical here. Approach acknowledges and the home mechanic can inspect the system.","home"),
        no("Finish the flight to "+dest+" on the alternate system","The checklist calls for a suitable landing as soon as practical. That distant field adds exposure without improving your options.")
      ],[fields,card,legs(r,120)],begin,"gl9/systems",8,"chain"),
    step("eta","compute","Update your arrival",
      "You’re proceeding to "+r[next]+" in VMC. Approach asks how long until you expect to be over the airport.",
      "How many minutes to the field?",calc(d/2,"min",
        `At 120 kt, divide ${d} NM by 2 NM per minute. About ${d/2} minutes to the airport, then allow for the pattern.`),
      [nav],{...begin,headingTo:next},"gl14/plan",16,"fuel")
  ],"Landed at "+r[next],
    "The two altimeters and ATC’s readout all depended on one static source. You coordinated with ATC, used the aircraft’s correction table and landed for inspection. Record the discrepancy.",
    at(next,now+d/2+8,"Parked"));
}
