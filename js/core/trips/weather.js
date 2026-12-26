import { fmt, feet, zulu, sheet, yes, no, calc, chart, legs, at, step, trip } from "./brief.js?v=9607af86fd";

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
  ],"Both displays receive the same weather mosaic. Intense echoes lie on both sides of the route. The picture is schematic and shows an earlier observation.",["echoes",gap,lag]);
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
    ["Intense echoes","At least 20 NM from each"],["Anvil","Stay clear underneath"],["Recheck","Before leaving "+gate]
  ],"The school sets these limits before departure. Keep more room for growth, motion and uncertainty. Even a wide apparent gap on a datalink display cannot establish a safe passage.");
  const options=sheet("Exits","Updated • "+zulu(now),[
    [home,"Clear behind, full service"],[alt,"Clear to the side, fuel available"],[dest,"Storms block the route"]
  ],"Briefing sources and the view outside agree both exit routes lead away from the storms, clear of outflow and anvils. Runways and fuel checks work both ways.");
  const nav=sheet("Log",gate+" to "+r[next],[
    ["From checkpoint",d+" NM"],["Groundspeed","120 kt"],["Fuel now","23 gal usable"],["Cruise burn","12 gal/h"]
  ],"Calculate cruise fuel only to overhead. Pattern and reserve fuel must still be available.");
  const comm=sheet("Radio","Approach • 124.6",[], "You are in VFR flight following. Advise Approach of your new destination. You also have an active VFR flight plan with Flight Service.",["radio",124.6]);
  return trip(r,[
    step("age","compute","The age of a picture",
      "The colored returns leave a tempting strip of clear screen. Start with the time printed on the mosaic.",
      "How many minutes old is the assembled product?",calc(lag,"min",
        `${zulu(now)} minus ${zulu(issue)} gives ${lag} minutes. That clock starts at assembly. The individual scans can be older.`),
      [display,sky],turn,"gl8/obs","7-1","beam"),
    step("scan","compute","One layer deeper",
      "You have a training record of when the radar scanned the cell closest to your route. Compare that scan with your aircraft clock.",
      "How many minutes have passed since the scan?",calc(before+lag,"min",
        `From ${zulu(sample)} to ${zulu(now)} is ${before+lag} minutes. The mosaic is ${lag} minutes old, but the scan already had a ${before}-minute head start. Different parts of the mosaic can have different ages.`),
      [source,display],turn,"gl8/obs","7-1","beam"),
    step("reports","verify","A second opinion",
      "Your passenger points out that both the panel and tablet show the gap. You check the frequency and the sky.",
      "Which evidence adds information independent of the mosaic?",[
        yes("A new PIREP and the towers outside","Another pilot encountered turbulence near the line. The towers you see are still growing. Neither depends on the mosaic. A report describes one place and time."),
        no("The panel’s gap width and the tablet’s gap width","Those displays use the same source and time."),
        no("The same mosaic with a different color scale","Changing how a return is drawn doesn’t change when it was measured.")
      ],[report,sky,display],turn,"gl8/pirep","7-1","beam"),
    step("space","notice","Room on each side",
      "For a moment, freeze the storms where the display shows them. Assume the airplane passes exactly halfway between the two intense echoes.",
      "How much space would that leave?",[
        yes(`${gap/2} NM per side, inside your avoidance limit`,`${gap} ÷ 2 gives only ${gap/2} NM. Your plan calls for at least 20 NM from each. In real weather, an old radar gap is never a lane to follow.`),
        no(`${gap} NM per side, outside the avoidance limit`,"The published width here covers the whole gap. Split it between the two sides."),
        no("20 NM on both sides if ATC provides a vector","A vector does not widen the gap. Turbulence, lightning and outflow can extend well outside the returns.")
      ],[display,rules],turn,"gl7/ts","7-1","beam"),
    step("out","decide","Use the clear side",
      "You haven’t committed to the line. Your passenger is willing to wait. Both exits have been checked and are in sight.",
      "Which route will you take?",[
        yes("Return to "+home+" along the clear route","Turning early preserves options. You know the airport, and your briefing confirms a clear retreat. Keep checking the sky all the way back.","home"),
        no("Fly halfway to the gap for one more radar update","That would give away much of the space you have. Updates may still show old data."),
        yes("Turn away now and land at "+alt,"The shorter flight gives you a place to wait on the ground. The route is visibly clear and leads away from the weather.","alt")
      ],[options,legs(r,120),sky],turn,"gl16/decide","7-1","chain"),
    step("use","compute","Fuel to the new field",
      "You’re established toward "+r[next]+". You want to cross-check the fuel plan while still clear of the weather.",
      "How many gallons will you burn from the checkpoint to overhead? Give one decimal place.",calc(d/10,"gal",
        `${d} NM ÷ 120 kt × 12 gal/h = ${fmt(d/10)} gal. Expect ${fmt(23-d/10)} gal overhead before pattern and taxi.`),
      [nav],{...turn,headingTo:next},"gl14/plan",16,"fuel"),
    step("update","verify","Two separate calls",
      "Approach acknowledges the diversion and keeps providing traffic advisories. You have time to tend to the flight plan.",
      "Who still needs the arrival change?",[
        yes("Update Flight Service. Close the plan on arrival.","For this domestic VFR plan, keep Flight Service informed of the new destination and estimate. Close the plan when safely down. Follow the applicable filing service’s procedures."),
        no("Approach already changed the VFR plan automatically","A controller’s acknowledgment of your turn does not amend a separate VFR flight plan."),
        no("Wait for the original destination to ask where you landed","Overdue search procedures depend on the flight plan information. Keep it current and close promptly.")
      ],[comm,nav],{...turn,headingTo:next},"gl14/fp","5-1","chain")
  ],"Waiting it out at "+r[next],
    "You updated and closed the VFR plan. The time stamps and pilot report helped you make a decision while you still had two good exits. Rebrief before another departure.",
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
  ],"All flights were in tricycle-gear single-engine land airplanes, no type rating required. You were sole manipulator. All takeoffs and landings were well inside the required night window. One takeoff per landing. No other qualifying flights or exceptions.");
  const schedule=sheet("Times","Same night • UTC",[
    ["Sunset",zulu(evening)],["End of evening civil twilight",zulu(evening+29)],["Departure",zulu(dep)],["Sunrise","1115Z"]
  ],"This is a U.S. domestic Part 91 private flight. A qualified, current instructor is available to act as PIC. You can practice under instruction either way.");
  const view=sheet("Outside","Over the lake",[
    ["Shore lights","Slope down to the right"],["Lake","No lights or visible texture"],["Runway","Beyond the far shore"]
  ],"The natural horizon is hard to see. You have a verified, working attitude indicator and a clear view of the airport.",["shore"]);
  const approach=sheet("Brief",dest+" • Runway 18",[
    ["Field elevation",feet(elev)+" MSL"],["PAPI","Four units, left • 3°"],["Decision gate","500 ft above field level"],["Approach speed","65 kt target"]
  ],"Your preflight agreement calls for a go-around if unstable, below path or unsure at this gate. Use the current local altimeter setting. These are training limits for this flight.");
  const low=sheet("Final","At the agreed gate",[
    ["Altimeter",feet(elev+500)+" MSL"],["Runway","Aligned, about 2 NM ahead"],["PAPI","Four red"],["Speed","78 kt, increasing"]
  ],"You feel high. The four lights are steady red. The airplane is still descending rapidly and has yet to stabilize.",["papi",4]);
  const exits=sheet("Options","Level and clear",[
    [dest,"Calm, lights and PAPI serviceable"],[alt,"Long runway, lit terrain"],["Fuel","More than 2 hours"]
  ],"Both runways are open and conditions are good. You felt the distraction, identified the illusion and have a current instructor aboard. The brief permits one more approach if both pilots agree. The alternate route leads back via "+gate+".");
  const second=sheet("Arrival",r[last]+" • second approach",[
    ["PAPI","Two white, two red"],["Speed","65 kt, steady"],["Alignment","On centerline"],["Configuration","Landing checks complete"]
  ],"Inside the published limits, with visual alignment and a clear runway. The threshold, runway and markings agree with the chart. The descent is stable and landing is assured.",["papi",2]);
  return trip(r,[
    step("crew","verify","A ride home after dark",
      "You plan to act as PIC with a passenger. Check your log and the timing. You’re otherwise qualified to make this flight.",
      "Are you current to carry the passenger as PIC tonight?",[
        enough?
          yes("Yes. Three qualifying takeoffs and three full stops are within 90 days","All three were flown as sole manipulator in the matching category and class, well inside the period from one hour after sunset to one hour before sunrise. Currency is one check. Assess proficiency separately."):
          yes("No. Only two qualifying full stops are within 90 days","The touch-and-go doesn’t complete the night requirement and the older entries are outside 90 days. The current instructor must take the PIC role for this plan."),
        no("Yes. The two older full stops count until the end of the third calendar month","Use the preceding 90 days. Those two landings are already too old."),
        no("No. Passenger currency always requires the identical make and model","Check category, class, type when required, timing and the kind of landing. There’s no general identical-model requirement here.")
      ],[crew,schedule],start,"gl15/def","61.57","logbook"),
    step("gate","compute","Brief a height you can read",
      "You agree the current instructor will act as PIC. You’ll fly the approach under supervision. You want the stabilization gate marked on your altitude display before leaving.",
      "What MSL indication corresponds to the 500 ft gate?",calc(elev+500,"ft",
        `With a current setting, use field elevation plus gate height. ${feet(elev)} + 500 ft = ${feet(elev+500)} MSL. Check the setting again before the approach.`),
      [approach],start,"gl15/land","afh","horizon"),
    step("shore","notice","The sloping shoreline",
      "You’re approaching the lake after a routine cruise. In clear air, a line of lights starts to look like a horizon.",
      "Which indication should you use to check bank?",[
        yes("Cross-check the attitude indicator against the panel","The shoreline is sloping. Rolling to match it could put a level airplane in a bank. Cross-check the instruments while you keep scanning outside."),
        no("Keep both wingtips parallel to the distant shore lights","That follows the slope of the shore. It may be a false horizon."),
        no("Use the four approach slope lights as a bank indicator","PAPI colors describe a vertical path. They don’t show bank.")
      ],[view],at("gate",dep+r.first/2,"Lake in sight"),"gl15/illus",17,"horizon"),
    step("illusion","notice","Dark water, bright runway",
      "It is still early on final, before your stabilization gate. You can see the runway clearly but there are no surface features between you and the threshold.",
      "What error is this view especially likely to cause?",[
        yes("Feeling too high and flying a lower approach","Featureless terrain can make you feel high. Cross-check altitude, distance and the visual glide path when aligned. Guard against descending too soon."),
        no("Feeling too low and adding height on an otherwise normal glide","The classic black-hole approach over unlit water can lure you below the intended path."),
        no("Reading the PAPI as a left-right course indicator","That would be a different error. Think about how you judge height over dark water.")
      ],[view,approach],at("dest",now-2,"Early final"),"gl15/illus",17,"horizon"),
    step("go","decide","Four lights at the gate",
      "Your passenger mentions the last ferry leaves soon. You reach the agreed gate on final. Compare the outside picture to your brief.",
      "What will you do now?",[
        yes("Call and fly the go-around now","Four red indicates well below path. You’re also fast and unstable at your gate. Use the airplane’s go-around procedure, maintain control, check for traffic and communicate as workload allows."),
        no("Reduce power and descend a little more to recover the view","The feeling of being high conflicts with four red lights. A steeper descent would put you farther below path."),
        no("Wait until 200 ft to see if the approach settles","You have already reached the gate you briefed. The speed and path both fail the check.")
      ],[low,approach],arrival,"gl15/land","2-1","horizon"),
    step("again","decide","Reset the plan",
      "The go-around is complete. The aircraft is level at a safe altitude and the cockpit is calm again. Both pilots are comfortable with either prepared option.",
      "How do you want to finish the flight?",[
        yes("Rebrief the visual cues and fly one more pattern at "+dest,"You agree on one attempt with the same gate. The instructor will call altitude and speed. Any doubt means another go-around and a diversion.","pattern"),
        no("Fly a tighter, lower pattern and relax the gate this time","Passenger pressure is still present. Don’t remove the protections that just worked."),
        yes("Divert via "+gate+" to the better-lit approach at "+alt,"You update the route, brief the arrival, check notices and fuel, and take the pressure off the next approach.","nearby")
      ],[exits,legs(r,120)],at("dest",now+2,"Climb complete"),"gl16/pave",2,"chain"),
    step("path","verify","A second look at the lights",
      "You’re aligned with the runway at "+r[last]+". The speed and descent are steady. This time you see two white and two red lights.",
      "What can you rely on this four-unit PAPI to tell you?",[
        yes("You’re on its visual glide path. Check lateral alignment separately.","The runway and edge lights give lateral cues. The PAPI gives vertical guidance inside its usable sector. You continue the stable approach while watching for changes."),
        no("The airplane is on the extended centerline and wings are level","PAPI colors alone cannot establish either bank or lateral position."),
        no("You’re still well below the glide path","Check how the mix of white and red changed after the go-around.")
      ],[second],at(last,now+elapsed,"Final approach"),"ap5/rwy","2-1","horizon")
  ],"Landed at "+r[last],
    "The first approach didn’t meet the gate you set before departure. A go-around gave you time to sort out the illusion and fly a stable arrival.",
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
  ],"Light freezing rain and mist are reported. You see a fresh glaze on the parked wing. Your airplane is not approved for flight in icing conditions.",["ice"]);
  const profile=sheet("Profile","Sounding over the field",[
    ["Above "+feet(shelf),"−6°C • snow"],[feet(cap)+" to "+feet(shelf),"+3°C • rain"],["Surface to "+feet(cap),"−2°C • shallow cold air"]
  ],"Heights are MSL. This training profile shows liquid drops falling from the warm layer into air cold enough to supercool them.",["melting"]);
  const taf=sheet("TAF",home+" • excerpt, UTC",[
    ["161130Z","1612/1712"],["Prevailing","4SM -FZRA BR OVC012"],["FM161600","P6SM SCT040"],["FM161900","P6SM SKC"]
  ],"Training extract. The 1130Z issue covers the same calendar day and overnight. The FM group replaces the prior prevailing conditions at the indicated time.");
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
    step("surface","notice","Cold rain on the ramp",
      "You plan to fly to "+dest+" after a warm front passes. This morning, rain is hitting the airplane and a smooth coating is forming on the leading edge.",
      "What is the immediate concern for departure?",[
        yes("Freezing rain with airframe contamination","The minus before FZRA means light intensity. Even light freezing rain can cause dangerous ice. A smooth coating still changes airflow."),
        no("Ordinary light rain because the intensity code is minus","The intensity is light. Check what the FZ part says about the drops."),
        no("Snow grains that will blow clear during the takeoff roll","Glaze is adhering to the airfoil. Never plan to shed contamination by accelerating.")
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
        no("The warm layer keeps drops safely above freezing all the way down","The surface and the air below the warm layer are below freezing. Check the observation and glaze."),
        no("Any subfreezing layer must turn all drops to pellets before impact","Cold liquid drops can persist. Pellets are possible in other profiles. This report is freezing rain.")
      ],[profile,pilot,obs],atHome,"gl7/precip","weather","freezing"),
    step("launch","decide","A tempting departure",
      "A faster airplane just reported ice. Your passenger suggests cleaning the wing and climbing quickly through the shallow layer.",
      "What will you do about the morning departure?",[
        yes("Stay on the ground and set a later briefing time","Cleaning the wing addresses existing contamination. Flight in the reported icing conditions is prohibited for this airplane. Pitot heat won’t protect the airfoil."),
        no("Deice, then use pitot heat to get above the rain","The route still contains freezing precipitation and clouds. Pitot heat protects one part of one system."),
        no("Stay in clear air just below the ceiling and climb beyond the field","Freezing precipitation can reach the surface below cloud base. The airplane is already accumulating ice on the ramp.")
      ],[pilot,note,obs],atHome,"gl8/pirep","weather","freezing"),
    step("valid","verify","A new departure window",
      "The airplane stays parked. You’re planning a weather check before the earliest afternoon departure. Read the TAF for the time on the schedule.",
      "What does this morning’s forecast predict at the check time?",[
        yes("Greater than 6 SM with scattered clouds at 4,000 ft AGL","FM161600 starts at 1600Z on the 16th. That group remains the prevailing forecast through your check. Real weather can change sooner or later than forecast."),
        no("Clear skies from the 1900Z change group","That forecast group begins after the planned check."),
        no("Overcast at 1,200 ft until the end of the forecast","The first FM group changes the prevailing forecast before the check. The actual conditions still need verifying.")
      ],[taf,timing],atHome,"gl8/taf","7-1","timing"),
    step("later","decide","The actual afternoon",
      "You get a fresh official briefing and inspect the airplane. A safe ground route is available. Compare the new reports with what you expected.",
      "What can you do with this information?",[
        clear?
          yes("Fly the checked route after one last contamination check","The current briefing, aircraft inspection and runway reports now support flight. If any contamination or icing concern returns, stop and reassess.","go"):
          yes("Postpone and require a completely new briefing before reconsidering","There is still freezing rain, the airplane is contaminated and the runway is closed. Wait for a genuine change, a complete inspection and suitable conditions on the whole route.","postpone"),
        yes("Cancel the flight and use the confirmed safe ground option","You can always decline the flight. The road route was checked separately for safe conditions, and you let the destination know.","road"),
        no("Launch solely because the 1600Z group has started","The clock doesn’t guarantee the forecast happened. Verify the route, aircraft and runway before committing.")
      ],[update,taf,note],at("home",updated,"Updated briefing"),"gl8/brief","91.103","timing"),
    step("lesson","notice",takeoff?"Before you start":"At the hangar",
      (takeoff?"Your route and aircraft now check out. ":drive?"You arrange a safe ride. ":"You reschedule the trip. ")+"Another pilot asks if a freezing level above the airport guarantees an ice-free flight below it.",
      "Which part of the morning briefing answers that question?",[
        yes("The inversion and freezing rain on the ramp","Temperature can cross zero more than once with height. Look at the entire profile, moisture, surface observations and reports along the flight path."),
        no("The forecast for scattered clouds after the front","Later improvement doesn’t describe the morning’s vertical temperature profile."),
        no("The positive temperature in the middle layer alone","Water drops still have to fall through the air below that layer.")
      ],[profile,obs],at("home",updated+3,"Review"),"gl7/front","weather","freezing")
  ],takeoff?"Clear weather to "+dest:drive?"On the road":"Flight postponed",
    takeoff?"You waited for current evidence, a clean airplane and an open runway. You rechecked conditions en route and arrived in clear air.":"The airplane stayed parked. Inversions can put cold air below warm air. A single freezing level or forecast time cannot tell you the whole story.",end);
}
