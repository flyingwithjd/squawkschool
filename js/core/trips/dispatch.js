import { fmt, lb, feet, gal, zulu, sheet, yes, no, calc, chart, legs, at, step, trip } from "./brief.js?v=4b124b0b31";

// One aircraft record through loading, a change in wind, the takeoff check,
// an in-flight weather update and the landing at the student's chosen field.
export function payload(seed,paths={},takeoff=840) {
  const k=seed%3, r=chart(seed,40+k*4,52+4*k,20+4*k);
  const {home,gate,dest,alt}=r;
  const guest=175+5*k, empty=1600+10*k, tag="N731SQ";
  const taxi=1, fuel=41-taxi, onboard=fuel*6;
  const load=(rear,bags)=>{
    const rows=[[empty,38],[340,37],[rear,73],[bags,95],[onboard,48]];
    const w=rows.reduce((a,[p])=>a+p,0),m=rows.reduce((a,[p,arm])=>a+p*arm,0);
    const cg=m/w;
    return {w,m,cg,card:sheet("Loading","Departure • "+tag,
      rows.map(([p,arm],i)=>[["Empty","Front","Rear","Bags","Fuel"][i],fmt(p),arm,fmt(p*arm)]),
      "Arms are in inches, moments in lb-in. Rear includes both occupants when both seats are taken. Fuel is 6 lb/gal with 1 gal for taxi already deducted.",
      ["balance",rear,bags],["Station","lb","Arm","Moment"])};
  };
  const all=load(145+guest,70), heavy=paths.load!=="guest";
  const chosen=heavy?load(145+guest,0):load(145,70);
  const {w,m,cg}=chosen, before=at("home",810,"Loading",41);
  const limits=sheet("Record","Sparrow 180 • "+tag,[
    ["Current empty weight",lb(empty)],["Empty arm","38.0 in"],["Max takeoff","2,550 lb"],
    ["CG range at these weights","40–47 in"],["Rear seat limit","400 lb"],["Baggage limit","100 lb"]
  ],"Current aircraft record after a panel change. The generic handbook example uses a different empty weight.",["record",tag]);
  const light=1480+20*k, full=1760+20*k, temp=20+5*k, avail=2380+40*k;
  const distance=w<=2450?light:full;
  const needed=distance*1.2*1.25, fits=needed<=avail;
  const wait=!fits||paths.wind==="wait", depart=takeoff+(wait?30:0);
  const perf=sheet("Takeoff","Sparrow 180 • "+temp+"°C",[
    ["2,300",fmt(light-670),fmt(light-180)],["2,450",fmt(light-560),fmt(light)],["2,550",fmt(full-640),fmt(full)]
  ],"Pressure altitude 1,000 ft. Dry, level pavement. Use short-field technique and the next higher weight row. For a 4 kt direct tailwind multiply still-air distances by 1.20. Tailwind limit 5 kt.",
    null,["Up to lb","Roll ft","50 ft total"]);
  const runway=sheet("Runway",home+" • Runway 9",[
    ["Available",feet(avail)],["Tree line","50 ft at far end"],["Pressure altitude","1,000 ft"],
    ["Temperature",temp+"°C"],["Wind","4 kt tailwind"],["School rule","Add 25% after wind"]
  ],"Dry and level. Departures on 27 are unavailable. Use the full length of 9 and the chart technique. The school factor is specific to this exercise.",["obstacle",avail]);
  const loaded=sheet("Manifest","Revised • "+tag,[["Takeoff weight",lb(w)],["CG",cg.toFixed(3)+" in"],
    ["Usable at takeoff",gal(fuel)],["On the road",heavy?"Bags":"Last passenger"]],"The current aircraft record and loading limits have been checked.");
  const holding=at("home",835,"Before start",41);
  const above=at("gate",depart+r.first/2,"En route",fuel-r.first/10);
  const low=15+2*k, field=600, msl=low*100+field;
  const update=sheet("Reports","Arrival weather • "+zulu(above.time-2),[
    [dest,"5SM BKN0"+low],[alt,"10SM FEW055"],[home,"10SM SKC"],[dest+" elevation",feet(field)+" MSL"]
  ],"Low clouds are moving in ahead. The routes to "+home+" and "+alt+" remain clear and the runways are suitable. No improvement is forecast at "+dest+".",["bases",low]);
  const policy=sheet("Plan","Passenger flight • day VFR",[
    ["Destination floor","2,800 ft MSL cloud base"],["Position",gate],["Minimum landing fuel","12 gal"],
    ["Fuel remaining",gal(above.fuel)],["Burn","12 gal/h"],["Groundspeed","120 kt"]
  ],"The floor is your preflight trigger for diverting early along this route. Use the given effective speed and burn through landing. Both include the approach allowance.");
  const turnback=paths.divert==="home", fieldName=turnback?home:alt;
  const distanceLeft=turnback?r.first:r.alternate, left=(fuel*10-r.first-distanceLeft)/10;
  const legsCard=legs(r,120,"The return and diversion routes have been checked for terrain, weather and airspace restrictions.");
  return trip(r,[
    step("record","verify","The first line of the load sheet",
      `You’re taking friends from ${home} to ${dest}. A fourth person asks for the last seat. The club just changed the panel in ${tag}.`,
      "What should you use as the starting point for this load?",[
        yes("The revised weight and balance sheet for "+tag,"Match the tail number and latest equipment change. Multiply the current empty weight by its arm for the empty moment, then add today’s load."),
        no("The sample load for this model in the handbook","An example shows how to do the math. Equipment and the actual empty moment can differ."),
        no("Last summer’s worksheet for this airplane","That sheet predates the equipment change.")
      ],[limits,legsCard],before,"gl5/terms",10,"moment"),
    step("weight","compute","Room in the back",
      `Your new passenger weighs ${lb(guest)}. The rear seat row now includes both people. You have 41 usable gallons before start.`,
      "What will the airplane weigh at takeoff with everyone and all the bags?",
      calc(all.w,"lb",`Empty ${fmt(empty)} + front 340 + rear ${145+guest} + bags 70 + fuel 240 = ${lb(all.w)}. After taxi, 40 usable gal × 6 lb/gal gives 240 lb. Don’t subtract taxi fuel twice.`),
      [all.card,limits],before,"gl5/calc",10,"moment"),
    step("pressure","notice","The seats all fit",
      `The loaded airplane would weigh ${lb(all.w)} at liftoff. The computed CG is ${all.cg.toFixed(2)} in.`,
      "Which limit rules out this loading?",[
        yes("Takeoff weight",`You’re ${lb(all.w-2550)} over. The CG falls inside the stated range, but the weight exceeds the takeoff limit. Check each limit separately.`),
        no("Rear seat weight","The combined rear load is below 400 lb."),
        no("Aft CG limit","Compare the calculated arm with the 47-inch aft limit.")
      ],[limits,all.card],before,"gl5/calc",10,"moment"),
    step("load","decide","One car is still here",
      `A friend has room in the car. The new passenger weighs ${lb(guest)} and is included in the rear seat total. Keep all the planned fuel.`,
      "Which change gets you under the takeoff limit? Choose a plan to check.",[
        yes("Send all 70 lb of bags by road","Everyone flies. The new manifest removes 70 lb from the aft station. Check the moment as well as the weight.","bags"),
        yes("Send the new passenger by road","Three people and the bags will fly. Recheck the balance with just one rear passenger.","guest"),
        no("Move the bags into the front cabin","Moving a load changes its moment. The total weight stays the same.")
      ],[all.card,limits],before,"gl5/shift",10,"moment"),
    step("balance","compute","Check the revised balance",
      heavy?"The bags are in the car. Both rear passengers are aboard.":"Your fourth traveler is in the car. The bags are still aboard.",
      "Where is the new takeoff CG? Round to the nearest tenth of an inch.",
      calc(Math.round(cg*10)/10,"in",`${fmt(m)} lb-in ÷ ${lb(w)} ≈ ${cg.toFixed(3)} in. Round once to get ${cg.toFixed(1)} in. Both limits check at takeoff. Fuel sits aft of this CG, so burning it moves the CG forward. Check the whole flight.`,.049),
      [chosen.card,limits],at("home",825,"Revised load",41),"gl5/effects",10,"moment"),
    step("roll","verify","Trees at the far end",
      `You plan to use Runway 9. Temperature is ${temp}°C and pressure altitude is 1,000 ft. The wind has shifted behind you.`,
      "Which still-air distance applies at the revised weight with a 50 ft obstacle?",[
        yes(`${feet(distance)} · total over 50 ft`,`Use the ${heavy?"2,550":"2,450"} lb row for ${lb(w)}. The total includes the ground roll. Now apply the wind and school factors.`),
        no(`${feet(distance-(heavy?640:560))} · ground roll`,"Ground roll ends at liftoff. You still need room to climb over the trees."),
        no(`${feet(heavy?light:full)} · total over 50 ft`,"Find the first row that covers your revised takeoff weight as the chart directs.")
      ],[perf,runway,loaded],holding,"gl5/tochart",11,"available"),
    step("margin","compute","What runway do you need?",
      `The still-air figure over the trees is ${feet(distance)}. You have 4 kt of direct tailwind.`,
      "Include the wind correction and the school’s margin. How much runway does the plan need?",
      calc(Math.round(needed),"ft",`${fmt(distance)} × 1.20 × 1.25 = ${feet(needed)}. The wind adds 20%, then the school adds 25% of that larger distance. Together that’s a 50% increase. You have ${feet(avail)} available.`),
      [runway,perf,loaded],holding,"gl5/perf",11,"available"),
    step("wind","decide","Leave now or wait?",
      `The flight needs ${feet(needed)} with today’s margin. Calm wind is forecast in half an hour. The engine is still off and you can keep the load as revised.`,
      "Which plan meets the runway requirement?",[
        fits?yes("Plan to depart with the 4 kt tailwind",`All specified conditions match. You have ${feet(avail-needed)} beyond the school’s margin. Keep your abort plan.`,"now"):
          no("Depart with the 4 kt wind since it’s below the limit",`The wind is within the 5 kt limit, but the runway is ${feet(needed-avail)} short with the school margin.`),
        yes("Delay 30 minutes and check the actual wind again",`It’s now calm and the other conditions are unchanged. ${feet(distance)} × 1.25 = ${feet(distance*1.25)}, leaving ${feet(avail-distance*1.25)} beyond the school margin. Recheck before takeoff.`,"wait"),
        no("Use Runway 27 for a headwind on departure","Check the runway card. Runway 27 is unavailable for departure even though it would give a headwind.")
      ],[runway,perf,loaded],holding,"gl5/runway","91.103","available"),
    step("ceiling","compute","A lower deck ahead",
      `You departed at ${zulu(depart)} and reach ${gate} in clear air. ${dest} reports a broken layer. Your trigger uses MSL.`,
      "At what altitude MSL is the reported ceiling over the destination?",
      calc(msl,"ft",`BKN0${low} is a ceiling ${feet(low*100)} above the reporting field. Add ${feet(field)} elevation to get ${feet(msl)} MSL. Conditions between stations can differ.`),
      [update,policy,legsCard],above,"gl7/cloud",13,"cover"),
    step("divert","decide","A ride from another field",
      `The ceiling at ${dest} is ${feet(msl)} MSL. Your friends can get a ride from either open field. You have time and fuel to choose.`,
      "Where can you land within the limits you briefed?",[
        yes("Divert to "+alt+" in clear weather","You chose the nearby field. Fly the airplane first, confirm the route, brief the arrival and update anyone following your flight.","alt"),
        yes("Return along the clear route to "+home,"Returning early keeps you over familiar ground. Verify the return path and performance and update the flight plan as applicable.","home"),
        no("Continue to "+dest+" with 5 SM visibility","Visibility is only part of the picture. The reported ceiling is below your 2,800 ft MSL trigger, and the report describes just the airport.")
      ],[policy,update,legsCard],above,"gl16/decide",2,"chain"),
    step("landing","compute","A new landing point",
      `From ${gate} you turn toward ${fieldName}. You have ${gal(above.fuel)} usable. Effective speed and burn remain as planned.`,
      "How much usable fuel will be left on landing? Round to 0.1 gallon.",
      calc(left,"gal",`${distanceLeft} NM ÷ 120 kt × 12 gal/h = ${gal(distanceLeft/10)}. Subtract that from ${gal(above.fuel)}. You expect ${gal(left)}, above the 12-gallon floor.`,.049),
      [legsCard,policy,update],{...above,headingTo:turnback?"home":"alt"},"gl14/plan",16,"fuel")
  ], "On the ground at "+fieldName,
    `${heavy?"Your friends flew and the bags went by road.":"The last passenger went by road."} ${wait?"Waiting for calm wind moved departure to "+zulu(depart)+".":"You departed without waiting."} At ${gate} the ceiling at ${dest} was ${feet(2800-msl)} below your trigger. You landed with ${gal(left)}, or ${gal(left-12)} above your planned minimum.`,
    at(turnback?"home":"alt",above.time+distanceLeft/2,"Landed",left),tag);
}


// Arrival fuel, not a blanket diversion rule. The trip minimum is part
// of the pilot's plan. The separate regulatory check concerns departure.
export function headwind(seed,paths={}) {
  const k=seed%3,r=chart(seed,45+k*9,90+k*9,24+3*k);
  const {home,gate,dest,alt,first,second}=r;
  const start=960+k*5, burn=12, planned=(first+second)/120*burn;
  const initial=planned+13, mins=first*60/90, used=mins*burn/60;
  const current=initial-used, beyond=second/90*burn;
  const takeoff=at("home",start,"Takeoff check",initial);
  const enroute=at("gate",start+mins,"Checkpoint");
  const turn=paths.choice==="home", to=turn?home:alt, key=turn?"home":"alt";
  const dist=turn?first:r.alternate, speed=turn?135:90;
  const legTime=Math.round(dist*60/speed), left=current-legTime*burn/60;
  const plannedCard=sheet("Fuel","Day VFR • departure",[
    ["Usable at takeoff",gal(initial)],["Trip burn planned",gal(planned)],
    ["Normal cruise","12 gal/h"],["Personal landing reserve","60 min"]
  ],"You measured the usable fuel and accounted for taxi. The original time and fuel estimate already includes climb, winds and descent.",["tanks",initial]);
  const clock=sheet("Log","Confirmed checkpoints",[
    ["Departed "+home,zulu(start)],["Over "+gate,zulu(enroute.time)],["Distance flown",first+" NM"],
    ["Planned groundspeed","120 kt"],["Cruise burn","12 gal/h"]
  ],"You matched the town, highway and reservoir to the chart. You flew the planned track. Use the stated average burn for this leg.",["stopwatch",mins]);
  const fuel=sheet("Panel","Two ways to check fuel",[
    ["At takeoff",gal(initial)],["Metered since takeoff",gal(used)],["Totalizer says",gal(40-used)+" left"],
    ["Tank indications","About "+Math.round(current)+" gal total"]
  ],"The panel and tablet share one fuel totalizer. Its starting entry assumed 40 usable gallons at takeoff. You measured with a calibrated dipstick and deducted taxi fuel.");
  const figures=sheet("Update","Revised estimate",[
    ["At "+gate,gal(current)],["To "+dest,second+" NM"],["Effective groundspeed","90 kt"],["Fuel rate","12 gal/h"],
    ["Personal floor","12 gal at landing"]
  ],"Rates include the approach allowance. Use what you verified at the checkpoint.");
  const choices=sheet("Diversions","Two suitable fields",[
    [r.alt,r.alternate+" NM","90 kt"],[home,first+" NM","135 kt"]
  ],"Clear weather, open runways and fuel available at both. These effective groundspeeds include the arrival. The wind now favors a return.",null,["Field","Distance","Groundspeed"]);
  const log=legs(r,120,"Day VFR. You opened a VFR flight plan with Flight Service and are receiving radar advisories.");
  return trip(r,[
    step("reserve","compute","Fuel beyond the destination",
      `It’s daytime all the way from ${home} to ${dest}. Your own reserve is stricter than the U.S. airplane rule.`,
      "At normal cruise, how many gallons must you add to the fuel for the first intended landing to meet the day VFR rule?",
      calc(6,"gal","Account for wind and forecast weather to the first intended landing. For day VFR in this airplane, add at least 30 minutes at normal cruise. Half of 12 gal/h gives 6 gal. Your personal target is higher."),
      [plannedCard,log],takeoff,"rg3/fuel","91.151","fuel"),
    step("speed","compute","The reservoir finally appears",
      `You positively identify ${gate}, later than expected. The wind has picked up.`,
      "What average groundspeed did you actually make on the first leg?",
      calc(90,"kt",`${first} NM ÷ (${mins}/60 h) = 90 kt. The time between fixes measures progress across the ground.`),
      [clock,log,plannedCard],enroute,"gl14/calc",16,"fuel"),
    step("source","verify","Two fuel displays agree",
      "The tablet and totalizer agree on fuel remaining. The tank gauges tell a different story.",
      "Which cross-check is independent of the totalizer’s starting value?",[
        yes("Check your dipstick log against elapsed time and burn",`${mins} min at 12 gal/h uses ${gal(used)}. That leaves ${gal(initial)} − ${gal(used)} = ${gal(current)}, consistent with the gauges. The starting entry overstated fuel by ${gal(40-initial)}. If a discrepancy remains unexplained, suspect a leak and land early.`),
        no("Compare the remaining-fuel figure on both displays","They repeat the same initial entry and the same measurement."),
        no("Compare the totalizer’s range ring with its time remaining","Both estimates depend on the same wrong starting quantity.")
      ],[fuel,clock,plannedCard],enroute,"gl14/plan",16,"fuel"),
    step("estimate","compute","Take the headwind seriously",
      `The verified estimate is ${gal(current)}. The wind ahead still gives you 90 kt over the ground.`,
      "How much fuel would remain on landing at your original destination? Give tenths of a gallon.",
      calc(+((current-beyond).toFixed(1)),"gal",`${second} NM ÷ 90 kt × 12 gal/h = ${gal(beyond)} to go. Subtract that from ${gal(current)} to get ${gal(current-beyond)}.`,.049),
      [figures,log],enroute,"gl14/plan",16,"fuel"),
    step("pressure","notice","“But we’ve got half an hour”",
      `The original destination would leave ${gal(current-beyond)} at touchdown. Your passenger wants to continue.`,
      "How does the new estimate affect the flight?",[
        yes("Arrival fuel would miss the personal reserve set before departure","The minimum for starting a day VFR flight and your en route decision point serve different purposes. Act while both alternates are good."),
        no("Arrival fuel still meets the legal departure reserve, so continue","The day VFR departure minimum doesn’t cancel your in-flight reserve trigger."),
        no("Keep the original plan until the gauges show the personal reserve","The reserve is what you want left at landing. If you wait until that amount is in the tanks, the flight to any airport will use some of it.")
      ],[figures,plannedCard],enroute,"gl16/pave",2,"chain"),
    step("choice","decide","Pick the fuel stop",
      "You can refuel nearby or return with the wind. Both routes avoid the stronger headwind beyond this checkpoint.",
      "Where will you land with the agreed reserve?",[
        yes("Turn toward "+alt+" for fuel","Brief the new field and confirm the route, fuel and landing performance before committing.","alt"),
        yes("Return to "+home+" with the wind","The tailwind helps on the way home. Recheck groundspeed on the new track.","home"),
        no("Continue direct to "+dest+" for fuel","The updated estimate for that route leaves less than your planned reserve. Choose a field you can reach with room to spare.")
      ],[choices,figures,log],{...enroute,fuel:current},"gl14/xc",16,"chain"),
    step("time","compute","New route, new clock",
      `You turn toward ${to}. The groundspeed for this leg includes an allowance for arrival.`,
      "How many minutes from the checkpoint to landing?",
      calc(legTime,"min",`${dist} NM ÷ ${speed} kt × 60 = ${legTime} minutes. Arrive at ${zulu(enroute.time+legTime)} with approximately ${gal(left)}.`),
      [choices,figures],{...enroute,headingTo:key,fuel:current},"gl14/calc",16,"fuel"),
    step("file","decide","Who needs the update?",
      `You’re headed for ${to}. You’re in contact with ATC and still have the original VFR flight plan open.`,
      "How do you keep the search and rescue information useful?",[
        yes("Advise ATC, amend with Flight Service, close after landing","Give the route, destination and revised ETA. Make sure Flight Service receives the amendment and the VFR plan is closed after arrival."),
        no("Report the diversion to Approach and close with the tower","Approach needs the update for traffic service. Confirm the separate plan change and closure with Flight Service or a confirmed relay."),
        no("Update Flight Service and end radar service on arrival","A route amendment keeps the plan current. Ending radar advisories still leaves the VFR plan open.")
      ],[log,choices],{...enroute,headingTo:key,fuel:current},"gl14/fp","5-1-14","chain")
  ],"Fuel stop at "+to,
    `You landed with about ${gal(left)}, ${gal(left-current+beyond)} more than you expected at ${dest}. The VFR plan is closed. Before the next leg, measure usable fuel and reset the totalizer to match.`,
    at(key,enroute.time+legTime,"Refueling",left));
}


export function ridge(seed,paths={}) {
  const k=seed%3, r=chart(seed,12,54+3*k,18+2*k);
  const {home,gate,dest,alt}=r;
  const field=5000, temp=25+5*k, da=field+(temp-5)*120;
  const pass=7000+200*k, required=pass+2000, rise=required-field, gs=90;
  const rate=320-20*k, gain=rate*8, projected=field+gain;
  const depart=18*60;
  const basin=paths.launch!=="morning";
  const time=basin?depart:24*60+14*60;
  const minutes=basin?18:8, newRate=basin?rate:640-20*k;
  const tag=basin?"This afternoon":"Next morning";
  const ramp=at("home",depart-25,"Mountain briefing");
  const first=sheet("Field",home+" • warm and dry",[
    ["Field / pressure altitude","5,000 ft"],["Outside air",temp+"°C"],["Standard at 5,000 ft","5°C"],
    ["Estimate","120 ft per °C above standard"]
  ],"Use a quick density-altitude estimate to spot the risk. Actual performance comes from the aircraft chart.",["high",pass]);
  const climb=sheet("Climb","Sparrow 180 • climb profile",[
    ["5",fmt(640-20*k)],["15",fmt(455-20*k)],[temp,fmt(rate)]
  ],"Sample chart at today’s weight. The rows give average climb through the planned altitude band. Use field temperature. Assume 90 kt groundspeed and still vertical air for the estimate.",null,["Field °C","Average ft/min"]);
  const limits=sheet("Terrain","The decision point",[
    ["Starting altitude","5,000 ft MSL"],[home+" → "+gate,"12 NM"],[gate+" → pass","3 NM"],
    ["Pass",feet(pass)+" MSL"],["Trip buffer","2,000 ft above pass"]
  ],"Reach the full margin before "+gate+". The broad basin on the near side gives room to turn away. These are trip limits, not a universal clearance rule.",["pass",pass]);
  const choices=sheet("Brief","Two departure windows",[
    ["Now",temp+"°C"],["Morning","Forecast 5°C"],["Winds","Light both windows"],
    ["Departure fuel","3 h endurance"],["Route","Under 1 h 30 min"]
  ],"Both options meet takeoff and runway limits. Clear air, terrain and traffic checks permit added climb time over the basin. A morning departure needs a new briefing.");
  const check=sheet("Update",tag+" • before launch",[
    ["New briefing","Clear, light winds"],["Actual field temperature",(basin?temp:5)+"°C"],
    ["Average climb",newRate+" ft/min"],["Additional basin time",(basin?10:0)+" min"],
    ["Travel to "+gate,"8 min"]
  ],"Use all the time before the gate to estimate potential climb. The crossing target is a minimum at the checkpoint. Plan a legal cruising altitude separately.");
  const position=at("gate",time+minutes,"Decision point");
  const adverse=seed%2===1;
  const report=sheet("Pilot report","Near the pass • "+zulu(position.time-2),[
    ["Type","Light single"],["Level",feet(required)+" MSL"],["Location","At the pass"],
    ["Observation",adverse?"Severe sink and turbulence":"Ridge in cloud"]
  ],"You remain in good visual conditions on the near side. Your trip rule is to turn away at the gate for either cloud on the ridge or a recent report of severe sink. The route back is clear.",["pass",pass,adverse?"sink":"cloud"]);
  const detour=sheet("Options","Stay on the basin side",[
    ["Home field",home+" · 12 NM"],["Other suitable field",alt+" · "+r.alternate+" NM"],
    ["Return speed","90 kt"],["Speed to "+alt,"120 kt"]
  ],"Both fields have long, open runways and adequate fuel. The routes are clear of high ground with room for a normal arrival. Speeds include time to descend.");
  const key=paths.turn==="alt"?"alt":"home";
  const distance=key==="home"?12:r.alternate, speed=key==="home"?90:120;
  const remaining=60*distance/speed;
  return trip(r,[
    step("da","compute","Hot before you start",
      `You’re planning a flight from ${home} to ${dest} over a mountain pass. The ramp is already ${temp}°C.`,
      "What is the estimated density altitude?",
      calc(da,"ft",`5,000 + (${temp} − 5) × 120 = ${feet(da)}. The thinner air hurts the takeoff and climb of this normally aspirated airplane.`),[first,climb],ramp,"wx4/da",11,"gradient"),
    step("source","verify","Which row applies?",
      "You have the estimate, your actual weight and a climb table for this flight.",
      "What should you use for the climb prediction?",[
        yes("The profile for today’s weight and field temperature","Use the inputs specified by the performance table. Applying an additional density adjustment here would count the same effect twice."),
        no("The standard-temperature row, corrected only for wind","Groundspeed affects distance covered, but it doesn’t make the air cooler."),
        no("The initial climb rate at standard sea-level conditions","Climb performance usually falls as density altitude increases. Use data for this profile.")
      ],[climb,first],ramp,"gl5/perf",11,"gradient"),
    step("gain","compute","Where do you need to be?",
      `The route to the pass takes you past ${gate}. Your decision point is three miles before the ridge.`,
      "How many feet must you gain above the departure field before that point?",
      calc(rise,"ft",`Pass ${fmt(pass)} + 2,000 buffer − 5,000 field elevation = ${feet(rise)} to climb. Start from altitude MSL on both sides of the subtraction.`),
      [limits,climb],ramp,"wx4/eff",11,"gradient"),
    step("short","notice","A clear runway is only the beginning",
      `At 90 kt you travel 12 NM in 8 minutes. The expected average climb is ${rate} ft/min.`,
      "What does a direct climb to the decision point give you?",[
        yes(`${feet(projected)} MSL, below the planned crossing margin`,`5,000 + 8 × ${rate} = ${feet(projected)}. You need at least ${feet(required)} MSL before the gate.`),
        no(`${feet(field+rate*10)} MSL, including the leg to the pass`,"That counts two minutes beyond the gate. Your plan requires the full margin while you still have room to turn."),
        no(`${feet(da+gain)} MSL, using density altitude to start`,"Density altitude describes performance. It is not the elevation at the start of the climb.")
      ],[limits,climb],ramp,"wx4/eff",11,"gradient"),
    step("launch","decide","Make the climb plan work",
      "A direct departure would leave you short. The basin gives you room to climb. You also have time to stay overnight.",
      "Which plan gives you a way to meet your altitude target?",[
        yes("Add up to ten minutes of climb over the open basin","Gain altitude where you still have room. Verify actual climb progress before leaving the basin.","basin"),
        yes("Stay overnight and check the cooler morning conditions","You postpone the trip. In the morning, recheck the weather and performance before accepting the new plan.","morning"),
        no("Fly direct and finish climbing just beyond the gate","Passing the gate low would give up the turn-away margin you set. A steeper pitch can also cost airspeed.")
      ],[choices,limits,climb],ramp,"gl16/decide",2,"gradient"),
    step("recheck","compute","Verify the revised plan",
      tag+` at ${home}. You need ${feet(rise)} of climb. The new conditions are confirmed.`,
      "How many feet of climb does the available time allow at the planned average rate?",
      calc(newRate*minutes,"ft",`${minutes} minutes × ${newRate} ft/min = ${feet(newRate*minutes)} of potential climb. That meets the requirement on paper. Keep the turn-away point.`),
      [check,limits],at("home",time-10,"Departure check"),"gl5/perf",11,"gradient"),
    step("turn","decide","A fresh report from the pass",
      `At ${gate} the altimeter shows ${feet(required)} MSL. You’re still in the clear and have room to turn. A new report just came in.`,
      "Which route meets your crossing limits?",[
        yes("Turn back toward "+home+" over the basin","The new report breaks your crossing condition. You have a clear path back to the departure field.","home"),
        yes("Turn toward "+alt+" on this side of the ridge","A clear route on this side of the ridge lets you land and reassess.","alt"),
        no("Cross at the planned altitude toward "+dest,adverse?"A downdraft can exceed your climb rate and erase that altitude margin. Use the clear escape route.":"A crossing altitude cannot keep you clear of cloud on the ridge. Turn away in the basin while the terrain is still visible.")
      ],[report,detour],position,"gl7/local","7-6-7","chain"),
    step("eta","compute","Leave the ridge behind",
      `You’ve turned away toward ${r[key]}. You’ve confirmed the descent and landing plan.`,
      "How many minutes remain to landing at the effective groundspeed?",
      calc(remaining,"min",`${distance} NM ÷ ${speed} kt × 60 = ${remaining} minutes. You expect to land at ${zulu(position.time+remaining)}.`),
      [detour,report],{...position,headingTo:key},"gl14/xc",16,"fuel")
  ],"Safe side of the pass",
    `${basin?"The extra climb over the basin":"The cooler air the next morning"} gave you the altitude you wanted. The report at the pass changed the decision. You landed at ${r[key]} without entering the pass.`,
    at(key,position.time+remaining,"Parked"));
}
