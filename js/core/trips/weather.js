import { fmt, feet, zulu, sheet, yes, no, calc, chart, legs, at, step, trip } from "./brief.js?v=352907c997";

export function weather(seed,paths={}) {
  const k=seed%3, r=chart(seed,36+4*k,68+4*k,22+2*k);
  const {home,gate,dest,alt}=r;
  const now=1084+6*k, lag=7+k, before=10+2*k, gap=24+4*k, far=44+2*k;
  const issue=now-lag, sample=issue-before;
  const turn=at("gate",now,"Decision point",23);
  const next=paths.out==="home"?"home":"alt",d=next==="alt"?r.alternate:r.first;
  const arrival=now+d/2;
  const display=sheet("Radar","Datalink • route ahead",[
    ["Clock now",zulu(now)],["Mosaic time",zulu(issue)],["Tablet time",zulu(issue)],["Apparent gap",gap+" NM"]
  ],"Both displays receive the same weather mosaic. Intense echoes lie on both sides of the route. The sketch shows when the mosaic was assembled.",["echoes",gap,zulu(issue)]);
  const source=sheet("Source","Replay of this product",[
    ["Relevant radar scan",zulu(sample)],["Assembled mosaic",zulu(issue)],["Aircraft clock",zulu(now)]
  ],"This exercise supplies the underlying scan time for one part of the line. You won’t normally know the age of every contributing scan in the cockpit.");
  const sky=sheet("Outside","From "+gate,[
    ["Toward "+dest,"Darkening sky, tops growing"],["Distance to line","About "+far+" NM"],["Behind and abeam","Clear, unrestricted"]
  ],"You’re well away from the storms. Two distinct towers are spreading into a common anvil. You can turn now without approaching the line.",["anvil"]);
  const report=sheet("PIREP","Near the line • "+zulu(now-3),[
    ["Aircraft","Cessna 208"],["Altitude","6,000 ft MSL"],["Turbulence","Moderate"],["Remarks","Lightning, turned back"]
  ],"This aircraft was near the gap shown on the mosaic. Flight Service reports rapid development and movement across the route. Your airplane is a light single.");
  const rules=sheet("Plan","Today’s avoidance plan",[
    ["Intense echoes","At least 20 NM from each"],["Anvil","Stay out from under it"],["Recheck","Before leaving "+gate]
  ],"These are the limits you briefed. Allow extra space for growth and movement. Datalink radar is for choosing routes that avoid storms.");
  const options=sheet("Exits","Updated • "+zulu(now),[
    [home,"Clear behind, full service"],[alt,"Clear to the side, fuel available"],[dest,"Storms block the route"]
  ],"Briefing sources and the view outside agree both exit routes lead away from the storms, clear of outflow and anvils. Runways and fuel checks work both ways.");
  const nav=sheet("Log",gate+" to "+r[next],[
    ["From checkpoint",d+" NM"],["Groundspeed","120 kt"],["Fuel now","23 gal usable"],["Cruise burn","12 gal/h"]
  ],"Calculate cruise fuel only to overhead. Pattern and reserve fuel must still be available.");
  const comm=sheet("Radio","Approach • 124.6",[], "You are in VFR flight following. Advise Approach of your new destination. You also have an active VFR flight plan with Flight Service.",["radio",124.6]);
  return trip(r,[
    step("age","compute","When was the mosaic made?",
      "The colored returns leave a tempting strip of clear screen. Start with the time printed on the mosaic.",
      "How many minutes old is the assembled product?",calc(lag,"min",
        `${zulu(now)} minus ${zulu(issue)} gives ${lag} minutes. That clock starts at assembly. The individual scans can be older.`),
      [display,sky],turn,"gl8/obs","7-1-27","beam"),
    step("scan","compute","When did the radar scan?",
      "You have a training record of when the radar scanned the cell closest to your route. Compare that scan with your aircraft clock.",
      "How many minutes have passed since the scan?",calc(before+lag,"min",
        `From ${zulu(sample)} to ${zulu(now)} is ${before+lag} minutes. The mosaic is ${lag} minutes old. This scan was already ${before} minutes old at assembly. Different parts of a mosaic can be different ages.`),
      [source,display],turn,"gl8/obs","7-1-27","beam"),
    step("reports","verify","A second opinion",
      "Your passenger points out that both the panel and tablet show the gap. You check the frequency and the sky.",
      "Which evidence adds information independent of the mosaic?",[
        yes("The recent pilot report and the growing towers","Another pilot encountered turbulence near the line. The towers you see are still growing. Neither depends on the mosaic. A report describes one place and time."),
        no("The panel’s gap width and the tablet’s gap width","Those displays use the same source and time."),
        no("The same mosaic with a different color scale","Changing how a return is drawn doesn’t change when it was measured.")
      ],[report,sky,display],turn,"gl8/pirep","7-1-18","beam"),
    step("space","notice","Room on each side",
      "For a moment, freeze the storms where the display shows them. Assume the airplane passes exactly halfway between the two intense echoes.",
      "How much space would that leave?",[
        yes(`${gap/2} NM per side, inside your avoidance limit`,`${gap} ÷ 2 gives only ${gap/2} NM. Your plan calls for at least 20 NM from each. In real weather, an old radar gap is never a lane to follow.`),
        no(`${gap} NM per side, outside the avoidance limit`,"The published width here covers the whole gap. Split it between the two sides."),
        no("20 NM per side, right at the avoidance limit","Twenty miles is your target on each side. Look at the total gap and ask whether both buffers could fit.")
      ],[display,rules],turn,"gl7/ts","7-1-27","beam"),
    step("out","decide","Make the weather decision",
      "You’re still well away from the line. Check the escape routes and decide while you have room to turn.",
      "Which route will you take?",[
        yes("Return to "+home+" along the clear route","Turning early preserves options. You know the airport, and your briefing confirms a clear retreat. Keep checking the sky all the way back.","home"),
        no("Continue toward the gap until the next update","That would give away much of the space you have. Updates may still show old data."),
        yes("Turn away now and land at "+alt,"The shorter flight gives you a place to wait on the ground. The route is visibly clear and leads away from the weather.","alt")
      ],[options,legs(r,120),sky],turn,"gl16/decide","7-1-27","chain"),
    step("use","compute","Fuel to the new field",
      "You’re established toward "+r[next]+". You want to cross-check the fuel plan while still clear of the weather.",
      "How many gallons will you burn from the checkpoint to overhead? Give one decimal place.",calc(d/10,"gal",
        `${d} NM ÷ 120 kt × 12 gal/h = ${fmt(d/10)} gal. At these rates you burn 1 gallon per 10 NM. Expect ${fmt(23-d/10)} gal overhead, before the pattern and taxi.`),
      [nav],{...turn,headingTo:next},"gl14/plan",16,"fuel"),
    step("update","verify","After the turn",
      "Approach acknowledges the diversion and keeps providing traffic advisories. You have time to tend to the flight plan.",
      "What’s left to do with your active VFR flight plan?",[
        yes("Update Flight Service. Close the plan on arrival.","For this domestic VFR plan, keep Flight Service informed of the new destination and estimate. Close the plan when safely down. Follow the applicable filing service’s procedures."),
        no("Close on landing using the route Approach updated","A controller’s acknowledgment of your turn does not amend a separate VFR flight plan."),
        no("Update Flight Service and let the tower close it","Towers don’t routinely close VFR flight plans. Confirm closure with Flight Service, directly or by relay.")
      ],[comm,nav],{...turn,headingTo:next},"gl14/fp","5-1-14","chain")
  ],"Waiting it out at "+r[next],
    `The ${lag}-minute-old mosaic included a scan ${before+lag} minutes old. You stayed clear, updated your VFR plan and closed it on arrival. Get a fresh briefing before another departure.`,
    at(next,arrival+7,"Parked"));
}

export function night(seed,paths={}) {
  const k=seed%3,r=chart(seed,26+2*k,24+2*k,18+k*2);
  const {home,gate,dest,alt}=r;
  const dep=125+5*k, evening=dep-100, now=dep+(r.first+r.second)/2+6;
  const enough=!!(seed%2),elev=620+40*k,go=paths.again==="nearby";
  const last=go?"alt":"dest",elapsed=go?(r.second+r.alternate)/2+7:7;
  const start=at("home",dep-10,"Before departure");
  const arrival=at("dest",now,"Final approach");
  const crew=sheet("Logbook","Passenger flight • ASEL",[
    ["28 days ago","2 full stops"],["43 days ago",enough?"1 full stop":"1 touch-and-go"],["95 days ago","2 full stops"]
  ],"These were all tricycle-gear single-engine land airplanes requiring no type rating. You were sole manipulator. Each entry includes a takeoff for each landing. All were at least two hours after sunset and two hours before sunrise. No other flights or exceptions apply.");
  const schedule=sheet("Times","Same night • UTC",[
    ["Sunset",zulu(evening)],["End of evening civil twilight",zulu(evening+29)],["Departure",zulu(dep)],["Sunrise","1115Z"]
  ],"You’ll fly a tricycle-gear single-engine land airplane with no type rating required. A qualified, current instructor can act as PIC. Your passenger will ride in the back.");
  const view=sheet("Outside","Over the lake",[
    ["Shore lights","Slope down to the right"],["Lake","No lights or visible texture"],["Runway","Beyond the far shore"]
  ],"The natural horizon is hard to see. The attitude indicator shows wings level and has checked out in flight.",["shore"]);
  const approach=sheet("Brief",dest+" • Runway 18",[
    ["Field elevation",feet(elev)+" MSL"],["PAPI","Four units, left • 3°"],["Decision gate","500 ft above field level"],["Approach speed","65 kt target"]
  ],"Use the local altimeter setting. You agreed to go around if unstable, low or unsure at this gate, or sooner if needed. These are training limits for this flight.");
  const low=sheet("Final","At the agreed gate",[
    ["Altimeter",feet(elev+500)+" MSL"],["Runway","Aligned, about 2 NM ahead"],["PAPI","Four red"],["Speed","78 kt, increasing"]
  ],"You feel high. The airplane is still descending rapidly.",["papi",4]);
  const exits=sheet("Options","Level and clear",[
    [dest,"Calm, lights and PAPI serviceable"],[alt,"Long runway, lit terrain"],["Fuel","More than 2 hours"]
  ],"Both runways are open and conditions are good. You felt the distraction, identified the illusion and have a current instructor aboard. The brief permits one more approach if both pilots agree. The alternate route leads back via "+gate+".");
  const second=sheet("Arrival",r[last]+" • second approach",[
    ["PAPI","Two white, two red"],["Speed","65 kt, steady"],["Alignment","On centerline"],["Configuration","Landing checks complete"]
  ],"Inside the published limits, with visual alignment and a clear runway. The threshold, runway and markings agree with the chart. The descent is stable and landing is assured.",["papi",2]);
  return trip(r,[
    step("crew","verify","A ride home after dark",
      "You plan to act as PIC with a passenger. Check your log and the timing. You’re otherwise qualified to make this flight.",
      "What does your log show about carrying a passenger tonight?",[
        enough?
          yes("The two recent entries meet the night landing requirement.",`The passenger window runs from ${zulu(evening+60)} to 1015Z, one hour after sunset to one hour before sunrise. You logged three takeoffs and three full stops in that window within 90 days as sole manipulator in the right category and class. Assess proficiency separately.`):
          yes("The two recent entries leave you one full stop short.",`The passenger window runs from ${zulu(evening+60)} to 1015Z, one hour after sunset to one hour before sunrise. You need three qualifying takeoffs and three full stops within 90 days. The touch-and-go falls short. Use the current instructor as PIC for this trip.`),
        no("The oldest entry counts through the third calendar month.","Use the preceding 90 days. Those two landings are already too old."),
        no("The log must show three full stops in this exact model.","Check category, class, type when required, timing and the kind of landing. There’s no general identical-model requirement here.")
      ],[crew,schedule],start,"gl15/def","61.57","logbook"),
    step("gate","compute","Brief a height you can read",
      "You and the instructor agree the instructor will be PIC. You’ll fly the approach. Before leaving, mark the stabilization gate on your altimeter.",
      "What MSL indication corresponds to the 500 ft gate?",calc(elev+500,"ft",
        `With a current setting, use field elevation plus gate height. ${feet(elev)} + 500 ft = ${feet(elev+500)} MSL. Check the setting again before the approach.`),
      [{...approach,picture:["gateProfile",elev]}],start,"gl15/land","night","horizon"),
    step("shore","notice","The sloping shoreline",
      "You’re approaching the lake after a routine cruise. In clear air, a line of lights starts to look like a horizon.",
      "Which indication should you use to check bank?",[
        yes("Cross-check the attitude indicator with the turn instrument","The shoreline is sloping. Rolling to match it could put a level airplane in a bank. Cross-check the instruments while you keep scanning outside."),
        no("Keep both wingtips parallel to the distant shore lights","That follows the slope of the shore. It may be a false horizon."),
        no("Use the four approach slope lights as a bank indicator","PAPI colors describe a vertical path. They don’t show bank.")
      ],[view],at("gate",dep+r.first/2,"Lake in sight"),"gl15/illus",17,"horizon"),
    step("illusion","notice","Over dark water",
      "Early on final, the runway lights look normal. Between you and the threshold the lake is completely dark. You haven’t reached your stabilization gate.",
      "How could the lack of surface features affect your approach?",[
        yes("Feeling too high and descending below the normal path","Featureless terrain can make you feel high. Cross-check altitude, distance and the visual glide path when aligned. Guard against descending too soon."),
        no("Feeling too low and climbing above the normal path","Unusually bright runway lights can cause that illusion. Here the main cue is the absence of surface detail over the lake."),
        no("Feeling a bank toward the brighter runway edge lights","A tilted row of lights can suggest a false horizon. Here the missing surface detail affects how you judge height.")
      ],[approach],at("dest",now-2,"Early final"),"gl15/illus","8-1-5","horizon"),
    step("go","decide","Four lights at the gate",
      "Your passenger mentions the last ferry leaves soon. You reach the agreed gate on final. Compare the outside picture to your brief.",
      "What will you do now?",[
        yes("Start the go-around and call it out to the instructor","Four red means well below path. You’re also fast and descending rapidly at your gate. Follow the airplane’s go-around procedure, maintain control, check traffic and communicate as workload allows."),
        no("Reduce power to slow down while continuing the descent","The feeling of being high conflicts with four red lights. A steeper descent would put you farther below path."),
        no("Wait until 200 ft to see if the approach settles","You have already reached the gate you briefed. The speed and path both fail the check.")
      ],[low,approach],arrival,"gl15/land","2-1-2","horizon"),
    step("again","decide","Reset the plan",
      "The go-around is complete. The aircraft is level at a safe altitude and the cockpit is calm again. Both pilots are comfortable with either prepared option.",
      "How do you want to finish the flight?",[
        yes("Rebrief the visual cues and fly one more pattern at "+dest,"You agree on one attempt with the same gate. The instructor will call altitude and speed. Any doubt means another go-around and a diversion.","pattern"),
        no("Try another pattern with a lower gate to allow more time","Passenger pressure is still present. Don’t remove the protections that just worked."),
        yes("Divert via "+gate+" to the better-lit approach at "+alt,"You update the route, brief the arrival, check notices and fuel, and take the pressure off the next approach.","nearby")
      ],[exits,legs(r,120)],at("dest",now+2,"Climb complete"),"gl16/pave",2,"chain"),
    step("path","verify","A second look at the lights",
      "You’re aligned with the runway at "+r[last]+". The speed and descent are steady. This time you see two white and two red lights.",
      "What can you rely on this four-unit PAPI to tell you?",[
        yes("You’re on the indicated vertical path to the runway.","Two white and two red mean on path. Use PAPI descent guidance only when visually aligned and inside its usable sector. Check lateral alignment with the runway or edge lights."),
        no("The airplane is on centerline with wings level.","PAPI colors alone cannot establish either bank or lateral position."),
        no("You’re getting closer but still below the vertical path.","Check how the mix of white and red changed after the go-around.")
      ],[second],at(last,now+elapsed,"Final approach"),"ap5/papi","2-1-2","horizon")
  ],"Landed at "+r[last],
    `At ${feet(elev+500)} MSL, four red lights and increasing speed called for a go-around. You ${go?"briefed the better-lit approach at "+alt:"flew a second pattern at "+dest} and landed from a stable approach.`,
    at(last,now+elapsed+3,"Parked"));
}

export function forecast(seed,paths={}) {
  const k=seed%3, r=chart(seed,30+2*k,42+4*k,18+2*k);
  const {home,gate,dest,alt}=r, morning=831+4*k, atHome=at("home",morning,"Morning briefing");
  const elev=800+100*k, cap=2000+k*200, shelf=cap+1800, updated=980+10*k;
  const depart=updated+20, arrival=depart+(r.first+r.second)/2;
  const clear=!!(seed%2),drive=paths.later==="road";
  const takeoff=clear&&paths.later==="go";
  const obs=sheet("METAR",home+" • 16th, "+zulu(morning-6),[
    ["Weather","4SM -FZRA BR"],["Sky","OVC012"],["Temp / dew point","M02/M03"],["Field elevation",feet(elev)+" MSL"]
  ],"The wing was clean when you parked. A new coating has formed and is sticking to the leading edge.",["ice"]);
  const profile=sheet("Profile","Sounding over the field",[
    ["Above "+feet(shelf),"−6°C • snow"],[feet(cap)+" to "+feet(shelf),"+3°C"],["Surface to "+feet(cap),"−2°C"]
  ],"Heights are MSL. This simplified profile shows a representative temperature in each layer.",["temperatures",elev,cap,shelf]);
  const taf=sheet("TAF",home+" • excerpt, UTC",[
    ["161130Z","1612/1712"],["Prevailing","4SM -FZRA BR OVC012"],["FM161600","P6SM SCT040"],["FM161900","P6SM SKC"]
  ],"Extract showing visibility, weather and sky cover. Times are UTC. The forecast runs into the next day.");
  const pilot=sheet("PIREP","Over "+gate+" • "+zulu(morning-4),[
    ["Aircraft","Twin turboprop"],["Altitude",feet(cap-200)+" MSL"],["Temperature","−2°C"],["Icing","Moderate clear ice"]
  ],"The crew reports ice collecting behind the protected area. It has left the layer. The report is along your planned VFR route.");
  const note=sheet("Manual","Sparrow 180 • winter limits",[
    ["Equipment","Pitot heat, cabin defrost"],["Airframe protection","None"],["Flight in icing","Prohibited"]
  ],"A clean wing, clear control surfaces and an inspection for all contamination are required before takeoff. Today’s plan also requires positive evidence that the icing threat has left the route.");
  const timing=sheet("Schedule","The 16th • UTC",[
    ["Next weather check",zulu(updated)],["Earliest departure",zulu(depart)],["Return deadline","None"]
  ],"The checked road route is safe. You can also wait or cancel. A forecast improvement is your reminder to check again.");
  const update=sheet("Update",home+" • "+zulu(updated),[
    ["Observation",clear?"10SM SCT045 07/02":"5SM -FZRA OVC016 M01/M02"],
    ["Along route",clear?"Dry, clear, +5°C or warmer at flight altitude":"Fresh ice report near "+gate],
    ["Official briefing",clear?"Front well past the route":"Cold air persists below the front"],
    ["Runway",clear?"Dry and open":"Ice, closed"]
  ],clear?"Current observations, notices, pilot reports and forecasts agree. The airplane has been fully deiced and inspected, the route and alternates are clear for the whole flight, and all other planning checks are complete.":"The forecast change did not arrive as expected. New glaze is visible. There is no reliable time for improvement.",clear?["clearing"]:["ice"]);
  const end=takeoff?at("dest",arrival+8,"Parked"):{...at("home",updated+5,drive?"Driving":"Postponed"),picture:[clear?"clearing":"ice"]};
  return trip(r,[
    step("surface","notice","A change on the ramp",
      "You plan to fly to "+dest+" after a warm front passes. This morning, rain is hitting the airplane and a smooth coating is forming on the leading edge.",
      "What is the immediate concern for departure?",[
        yes("Freezing rain with airframe contamination","The minus before FZRA means light intensity. Even light freezing rain can cause dangerous ice. A smooth coating still changes airflow."),
        no("Light rain with mist restricting visibility","The intensity is light. Check what the FZ part says about the drops."),
        no("Ice pellets bouncing off the cold wing","Pellets are already frozen when they land. Here the drops are liquid and leave an adhering glaze.")
      ],[obs,note],atHome,"gl7/precip","weather","freezing"),
    step("depth","compute","Which height is which?",
      "The sounding includes a shallow cold layer near the surface. The chart gives the height of its top above mean sea level.",
      "How deep is the cold layer over the airport?",calc(cap-elev,"ft",
        `The top is ${feet(cap)} MSL. Subtract the airport elevation of ${feet(elev)} MSL. That leaves ${feet(cap-elev)} of cold air above the field.`),
      [profile,obs],atHome,"gl7/precip","weather","freezing"),
    step("melt","verify","Why rain below freezing?",
      "The surface report, the temperatures aloft and a pilot report near the route all describe a threat. Trace what happens to precipitation as it falls through this particular layer.",
      "Which explanation fits this sounding?",[
        yes("Snow melts aloft, then liquid drops supercool near the ground","The warm layer melts the snow. The shallow cold layer can leave supercooled liquid water that freezes on contact. Other icing setups can form without a warm layer."),
        no("Drops warm in the middle layer and reach the wing above freezing","The surface and the air below the warm layer are below freezing. Check the observation and glaze."),
        no("Liquid drops refreeze into ice pellets before reaching the field","Cold liquid drops can persist. Pellets are possible in other profiles. This report is freezing rain.")
      ],[profile,pilot,obs],atHome,"gl7/precip","weather","freezing"),
    step("launch","decide","A tempting departure",
      "A turboprop just reported ice. Your passenger suggests cleaning the wing and climbing quickly through the shallow layer.",
      "What will you do about the morning departure?",[
        yes("Stay on the ground and set a later briefing time","Cleaning the wing addresses existing contamination. Flight in the reported icing conditions is prohibited for this airplane. Pitot heat won’t protect the airfoil."),
        no("Deice, then use pitot heat to get above the rain","The route still contains freezing precipitation and clouds. Pitot heat protects one part of one system."),
        no("Deice and stay below the ceiling until clear of the field","Freezing precipitation can reach the surface below cloud base. The airplane is already accumulating ice on the ramp.")
      ],[pilot,note,obs],atHome,"gl8/pirep","weather","freezing"),
    step("valid","verify","A new departure window",
      "The airplane stays parked. You’re planning a weather check before the earliest afternoon departure. Read the TAF for the time on the schedule.",
      "What does this morning’s forecast predict at the check time?",[
        yes("Scattered clouds at 4,000 ft AGL, over 6 SM visibility","FM161600 starts at 1600Z on the 16th. That group remains the prevailing forecast through your check. Real weather can change sooner or later than forecast."),
        no("Clear sky, over 6 SM visibility with no precipitation","That forecast group begins after the planned check."),
        no("Overcast at 1,200 ft AGL, 4 SM in freezing rain","The first FM group changes the prevailing forecast before the check. The actual conditions still need verifying.")
      ],[taf,timing],atHome,"gl8/taf","7-1-28","timing"),
    step("later","decide","The actual afternoon",
      "You get a fresh official briefing and inspect the airplane. A safe ground route is available. Compare the new reports with what you expected.",
      "What can you do with this information?",[
        clear?
          yes("Fly the checked route after one last contamination check","The current briefing, aircraft inspection and runway reports now support flight. If any contamination or icing concern returns, stop and reassess.","go"):
          yes("Postpone and require a completely new briefing before reconsidering","There is still freezing rain, the airplane is contaminated and the runway is closed. Wait for a genuine change, a complete inspection and suitable conditions on the whole route.","postpone"),
        yes("Cancel the flight and use the confirmed safe ground option","You can always decline the flight. The road route was checked separately for safe conditions, and you let the destination know.","road"),
        no("Use the 1600Z forecast as confirmation that the ice is gone","The clock doesn’t guarantee the forecast happened. Verify the route, aircraft and runway before committing.")
      ],[update,taf,note],at("home",updated,"Updated briefing"),"gl8/brief","91.103","timing"),
    step("lesson","notice",takeoff?"Before you start":"At the hangar",
      (takeoff?"Your route and aircraft now check out. ":drive?"You arrange a safe ride. ":"You reschedule the trip. ")+"Another airport had the same upper freezing level this morning. A pilot asks about icing below it there.",
      "How would you assess that risk at the other airport?",[
        yes("Check the lower layers for cold air, moisture and ice reports.","Temperature can cross zero more than once with height. Look at the entire profile, moisture, surface observations and reports along the flight path."),
        no("Apply the standard lapse rate down from the upper freezing level.","The standard rate misses inversions. Here the air got colder as the rain fell toward the field."),
        no("Use the reported cloud base there as the lower limit of icing.","Freezing rain can reach the surface below a cloud deck. Compare the ceiling here with the glaze on the wing.")
      ],[{...profile,picture:["melting"],text:"In the morning profile snow melted in warm air. Liquid drops fell through the colder air below and froze on contact."},obs],at("home",updated+3,"Review"),"gl7/front","weather","freezing")
  ],takeoff?"Clear weather to "+dest:drive?"On the road":"Flight postponed",
    takeoff?"You waited for current evidence, a clean airplane and an open runway. You rechecked conditions en route and arrived in clear air.":"The airplane stayed parked. Inversions can put cold air below warm air. A single freezing level or forecast time cannot tell you the whole story.",end);
}
