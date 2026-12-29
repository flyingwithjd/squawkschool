// GL5 lesson text
export default {
  sections: [
    { id: "terms", label: "Weight & balance terms · PHAK 10", title: "Weight distribution, arm and moment",
      body: `<p>A 2,000 lb airplane, including a 15 lb bag, balances 42.28 inches aft of its reference point. Station 40 means 40 inches behind that reference. Move the bag to station 100, a distance of 60 inches. The airplane weighs exactly as much as before. Why does it balance farther aft?</p>
<p>Think of a seesaw. A weight farther out has more leverage. Its <strong>[[moment]]</strong> measures that turning effect. Multiply the weight by its <strong>[[arm]]</strong>, the horizontal distance from the manufacturer’s reference plane, the [[datum]].</p>
<p><strong>Use the units to check the answer.</strong> Pounds times inches gives a moment in <strong>pound-inches</strong> (lb-in). Divide total moment by total weight to find the [[center of gravity]] (CG). The pounds cancel, leaving inches from the datum. If the chart uses a [[moment index]], restore the scale before dividing. <span class="src">PHAK 10</span></p>
<p>In this 172S the datum is at the lower front face of the firewall. A station number gives the arm in inches. Aft arms are positive. A load ahead of the datum contributes a negative moment. For example, 10 lb at −20 in gives −200 lb-in. <span class="src">172SPHBUS-04 p. 2-9, Fig 6-5</span></p>
<p><strong>Follow the bag.</strong> At station 40 the moment is 15 × 40 = 600 lb-in. At station 100 it’s 15 × 100 = 1,500 lb-in. That adds 900 lb-in. Divide by the 2,000 lb loaded weight. The CG moves <strong>0.45 in aft</strong>, from about 42.28 to 42.73 in. Only the [[weight distribution]] changed.</p>
<p>The bag accounts for just 15 ÷ 2,000, or 0.75% of the total weight. The CG moves the same fraction of the bag’s 60-inch trip. Change the bag’s weight to see how that fraction changes.</p>`,
      viz: { type: "arm", after: "p:nth-of-type(2)" },
      body2: `<h3>What can you carry?</h3>
<ul><li>The General Aviation Manufacturers Association (GAMA) includes the airframe, engine, fixed equipment, fixed ballast, unusable fuel, hydraulic fluid and full oil in <strong>standard empty weight</strong>.</li><li><strong>[[Basic empty weight]]</strong> adds installed optional equipment. Start with your airplane’s current weight and balance record.</li><li><strong>[[Useful load]]</strong> is the applicable maximum weight minus basic empty weight. In this trainer that allowance covers [[payload]] (people, baggage and cargo) plus usable fuel.</li></ul>
<p><strong>Could the floor be overloaded even with a good CG?</strong> A crate weighing 60 lb spread evenly over 2 sq ft puts 30 lb on each square foot. With half the contact area the pressure doubles. Check the compartment limit, any published [[floor load limit]] and how you’ll secure the load.</p>
<p>Use actual weights when available. Common figures are 6 lb per US gallon of avgas and 7.5 lb per US gallon of oil. Read the record. If full oil is already included, adding it again would count it twice. <span class="src">PHAK 10</span></p>`,
      kdr: { k: "Multiply weight in pounds by arm in inches to get moment in pound-inches.", d: "Set a 20 lb bag at 40 inches. Predict the change in moment when its arm doubles.", r: "Equipment varies. Use your airplane’s recorded empty weight and moment instead of the handbook sample.", codes: ["PA.I.F.K2f"] } },
    { id: "calc", label: "Computing CG · 172SPHBUS-04 Fig 6-3", title: "Computing CG and plotting the envelope",
      body: `<p>Your 172S is at its 2,558 lb ramp limit. A passenger brings <strong>another 20 lb bag</strong>, raising the weight to 2,578 lb. Could moving the bag to another station bring the weight back within limits?</p>
<p>Moving the bag changes the balance, but the airplane still weighs 20 lb too much. Leave that bag behind. Select <strong>Sample</strong> and open the worksheet. The example starts at 2,558 lb. Using 8 lb for start, taxi and runup leaves 2,550 lb at takeoff. Change Start + taxi to 4 lb. That leaves 2,554 lb, or 4 lb over the takeoff limit. Subtract only the fuel you’ll actually use. Reduce the load and recheck before takeoff.</p>`,
      viz: { type: "wb" },
      body2: `<p><strong>Build the Sample load.</strong> Start with a 1,642 lb empty airplane and a moment of 62,600 lb-in. Add 340 lb in front at 37 in, 310 lb in back at 73 in, 56 lb in baggage area A at 95 in and 35 gallons of avgas (210 lb) at 48 in. Add each weight times its arm to the empty moment. At the ramp that gives 2,558 lb and 113,210 lb-in.</p><p>Subtract the 8 lb used before takeoff and its moment of 8 × 48 = 384 lb-in. That leaves 2,550 lb and 112,826 lb-in. A [[moment index]] is a scaled moment. Here it’s moment ÷ 1,000, or 112.826. Figure 6-3 in the 172S Nav III handbook (GFC 700) rounds it to 112.8. Multiply 112.826 by 1,000 and divide by 2,550 lb. That puts the [[CG]] at <strong>44.25 inches</strong> aft of the datum. Use the unrounded numbers to check limits.</p>
<p>Moving the 340 lb front-seat load from a 34 in arm to 46 in adds 340 × 12 = 4,080 lb-in and shifts the CG aft. Baggage area B is farther aft still, at 123 in. Use actual loading positions if they differ. <span class="src">172SPHBUS-04 · POH 6 · Figs 6-3, 6-5</span></p>
<p>Select <strong>Fuel burn</strong>. Start at 2,550 lb and 112,826 lb-in. Burning 24 gallons at 6 lb per gallon removes 144 lb at a 48 in arm, behind the CG. Landing weight is 2,406 lb. The remaining moment is 112,826 − (144 × 48) = 105,914 lb-in. Divide by 2,406 to see why the CG moves forward from 44.25 to 44.02 inches. Check both points and any limiting condition in between.</p>
<h3>Read the two envelopes</h3><p>Both forward limits start 35 in aft of the datum at 1,950 lb or less. Follow the sloping boundary up as weight increases.</p>
<ul><li><strong>Normal</strong> reaches 41 in at 2,550 lb. The aft limit stays at 47.3 in. Maximum ramp weight is 2,558 lb. The [[maximum takeoff weight]] and the landing limit are both 2,550 lb. Baggage limits are 120 lb in A, 50 lb in B and 120 lb combined.</li><li><strong>Utility</strong> reaches 37.5 in at 2,200 lb. The aft limit stays at 40.5 in. Maximum ramp weight is 2,208 lb. Both takeoff and landing are limited to 2,200 lb. Leave the rear seat and both baggage areas empty.</li></ul><span class="src">172SPHBUS-04 pp. 2-8, 2-9, Fig 6-8</span>
<p><strong>Check the chart heading.</strong> FAA Figures 32 and 33 use another airplane and divide moments by <strong>100</strong>. A 150 lb rear passenger at 121 in adds 18,150 lb-in. The table rounds 181.5 to 182. Sum the table entries, find the loaded weight row in Figure 33 and compare your total with both limits. <span class="src">FAA-CT-8080-2H Figures 32 and 33</span></p>`,
      kdr: { k: "A short taxi can leave you within the ramp limit but overweight for takeoff.", d: "You start at 2,558 lb on the ramp and burn 6 lb before takeoff. Does takeoff weight meet the 2,550 lb limit?", r: "Fuel burn can move the CG outside the envelope. Check the loading through landing.", codes: ["PA.I.F.S1", "PA.I.F.K2f"] } },
    { id: "shift", label: "Moving weight · PHAK 10", title: "Move weight, move CG",
      body: `<p><strong>Moving a load?</strong> Multiply the weight you move by the distance it travels. Divide by the airplane’s loaded weight, which already includes that load. The CG moves in the same direction. In an 8,000 lb airplane, move 100 lb of cargo 120 inches aft. The CG shifts (100 × 120) ÷ 8,000 = 1.5 inches aft. <span class="src">PHAK 10</span></p>
<h4>What if two passengers swap seats?</h4>
<details class="worked"><summary>Compare the front and back seats</summary><p>Equal weights? Each seat still carries the same load, so the moments stay the same. Now put a 180 lb passenger in front and a 140 lb passenger 36 in farther aft. Predict the direction before you swap them.</p><p>After the swap, the back seat carries 40 lb more and the front seat 40 lb less. That’s like moving 40 lb aft by 36 in. The moment increases by 1,440 lb-in. In a 2,000 lb airplane that moves the CG <strong>0.72 in aft</strong>. Check the new loading against the limits. <span class="src">PHAK 10</span></p></details>
<p><strong>Adding or removing a load?</strong> Add or subtract both its weight and its moment. Divide the new total moment by the <strong>new</strong> total weight. For example, a 2,000 lb airplane balances at 42 in. Adding 50 lb at station 100 gives (84,000 + 5,000) ÷ 2,050 = 43.41 in. Removing the bag would bring the CG back to 42 in.</p>
<p>Secure each load and check station limits, total weight and the CG envelope at takeoff and landing. Check intermediate fuel states when the fuel sequence matters. Keep the fuel you need for the flight and reserves.</p>
<p><strong>Maximum zero fuel weight</strong> is a separate limit on some airplanes. Subtract the weight of usable fuel from loaded weight and compare the result with that limit if published. Suppose the limit is 2,100 lb. At 2,310 lb with 180 lb usable fuel you’re 30 lb over. Leave 30 lb of fuel behind and 2,280 − 150 still gives 2,130 lb. Reduce payload and recheck. <span class="src">PHAK 10</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl5/shift" } }, { type: "seat-swap" }],
      kdr: { k: "If a bag accounts for 1% of the loaded weight, the CG follows it 1% of the way.", d: "A bag accounts for 1% of the loaded weight. If you move it 50 inches forward, how far does the CG shift?", r: "Adding a bag changes both weight and moment. Use the new totals to find the CG.", codes: ["PA.I.F.S1", "PA.I.F.K2e", "PA.I.F.K2f"] } },
    { id: "effects", label: "Effects of loading · PHAK 10", title: "Effects of weight and CG on performance",
      body: `<p>An overweight airplane needs more runway, climbs less steeply and stalls at a higher speed. Its range, ceiling and maneuverability can all suffer. Even below maximum weight, <strong>where you put the load</strong> matters. <span class="src">PHAK 10</span></p>
<ul><li><strong>Too far forward.</strong> On a conventional trainer the tail must push down harder to balance the nose. The wing has to support that extra force. Stall speed can rise, and you may run out of elevator trying to raise the nose in the flare.</li>
<li><strong>Too far aft.</strong> The airplane has less tendency to return to its trimmed angle of attack after a disturbance. Control forces can feel light. You may have too little nose-down authority to recover from a stall.</li>
<li><strong>[[Lateral balance]].</strong> A much fuller tank on one side can make that wing feel heavy. Holding aileron to compensate adds drag. Check the fuel balance and follow the airplane’s tank selection procedures and imbalance limits.</li></ul>
<p><strong>The bag fits. Can it fly there?</strong> A different airplane allows 90 lb in the forward bin, 40 lb in the rear and 100 lb combined. A 75 lb suitcase and a 35 lb pack pass each bin limit separately but exceed the combined limit by 10 lb. Check combined limits, floor loading, restraint points and emergency access even with a good CG.</p><p>In an airplane with a fuel tank ahead of the CG, burning fuel from that tank makes the airplane lighter and shifts its CG <em>aft</em>. Check the expected landing weight and CG before you take off. <span class="src">PHAK 10</span></p>`,
      viz: { type: "experiment", opts: { id: "moment" } },
      kdr: { k: "If the CG is too far forward, the elevator may lack the authority to flare.", d: "Your CG is at 42 in. You have tanks at 30 in and 60 in. Burning fuel from which tank shifts the CG aft?", r: "With the CG too far aft, you may struggle to lower the nose during stall recovery.", codes: ["PA.I.F.K2e"] } },
    { id: "da", label: "Density altitude · PHAK 4, 11", title: "Density altitude",
      body: `<p><strong>Three heights for one airport.</strong> Field elevation is 5,000 ft above sea level. The altimeter setting is 30.10 inHg and it’s 30 °C. Why does the airplane need more runway than it did on a cool morning?</p>
<p><strong>Start with pressure.</strong> [[Pressure altitude]] is the height with this pressure in the standard atmosphere. On the ground, setting 29.92 inHg gives a pressure altitude reading. Restore and verify the proper local setting afterward. For a quick estimate, add about 1,000 ft for each inch below 29.92, or subtract for a higher setting. Here, subtract about 180 ft to get <strong>4,820 ft</strong>.</p>
<p><strong>Then use the temperature.</strong> [[Density altitude]] is the height with this air density in the standard atmosphere. Standard temperature starts at 15 °C at sea level and falls about 2 °C per 1,000 ft. At 4,820 ft it’s about 5.5 °C. At 30 °C, the air is much thinner. The blue pressure curve puts density altitude near <strong>7,580 ft</strong> in dry air. <span class="src">PHAK 4, 11</span></p>`,
      body2: `<h3>Which number goes in the chart?</h3>
<p>The same liftoff indication takes more true airspeed in thin air. With no wind that means a higher groundspeed. A normally aspirated engine also develops less power. You have to accelerate to a higher speed with less thrust.</p>
<p>When the takeoff chart asks for <strong>pressure altitude and temperature</strong>, enter those two separately. Using density altitude there would count the heat twice.</p>
<p>Try <a href="/figures/8">FAA Figure 8</a>. Use its signed correction when a question specifies the table. For a field at 5,000 ft and 30.10 inHg, the table’s −165 ft correction gives a pressure altitude of 4,835 ft. The 1,000 ft per inch shortcut subtracts 180 ft instead, giving 4,820 ft. Follow the outside temperature up to the pressure altitude line, then read left. Expect a small difference between a plotted estimate and a calculation.</p>
<p><strong>Need a quick estimate on a hot day?</strong> Start at pressure altitude and add about 120 ft for every degree Celsius above standard. At 4,000 ft pressure altitude, standard temperature is about 7 °C. If it’s 17 °C, add 10 × 120 = 1,200 ft for a rough density altitude of 5,200 ft. Use the chart for a closer estimate and the airplane’s performance data for planning. <span class="src">FAA Instrument Flying Handbook, Ch 4</span></p>
<p><strong>Same pressure, same temperature, higher humidity?</strong> Lighter water vapor replaces heavier molecules. The air gets a little less dense again. This dry-air chart misses that extra effect. Check the applicable performance data and allow a margin. The standard pressure datum plane, where pressure equals 29.92 inHg, can be above or below actual sea level. <span class="src">PHAK 11</span></p>`,
      viz: { type: "densalt", opts:{chart:true} },
      kdr: { k: "To estimate density altitude in dry air, add 120 ft to pressure altitude per degree Celsius above standard.", d: "Try 3,000 ft pressure altitude and 5 °C above standard. Expect roughly 3,600 ft.", r: "Entering density altitude alongside temperature in the 172S takeoff table counts the heat twice.", codes: ["PA.I.F.K2a"] } },
    { id: "perf", label: "Takeoff and landing · 172SPHAUS-04 Figs 5-5, 5-11", title: "Takeoff and landing distance",
      body: `<p>You have 1,900 ft of pavement. Select <strong>Landing</strong> and <strong>Full flaps</strong>. Set Runway available to 1,900 ft. Use 3,000 ft pressure altitude, 20 °C, calm wind and dry pavement.</p>
<p>The 2,550 lb Skyhawk needs 655 ft of roll <strong>after touchdown</strong>. Switch to <strong>Flaps up</strong>. Is the runway still long enough if you cross the threshold at 50 ft?</p>`,
      viz: [{ type: "perf" }, {type:"landing-length"}],
      body2: `<p><strong>Keep track of the starting point.</strong> With full flaps, the table gives 1,460 ft from 50 ft to a stop, including the 655 ft roll. With the flaps up, add 9 KIAS to the 61 KIAS approach speed and 35% to the distances. That makes 1,971 ft total. You are 71 ft short even before adding a safety margin. <span class="src">172SPHAUS-04 Fig 5-11</span></p>
<p><strong>How much runway can you count on?</strong> The aircraft handbook tells you how much you need. Look up the <strong>declared distances</strong> for your runway end in the Chart Supplement. For landing, compare your plan with the published <strong>landing distance available</strong> ([[LDA]]). It can be shorter than the pavement beyond the threshold. The same entry may list <strong>[[ASDA]]</strong>, accelerate-stop distance available. That tells you how much distance is available to accelerate and stop during a rejected takeoff. Use [[LDA]] for the landing. Check current NOTAMs too. <span class="src">AIM 4-3-6</span></p>
<p><strong>Tables assume specific conditions.</strong> This handbook uses an airplane and engine in good condition. Match weight, configuration, technique, pressure altitude and outside temperature. The starting figures here assume calm wind and a dry, paved, level runway. The landing chart calls for maximum braking. A late touchdown or gentler braking uses up more pavement. <span class="src">172SPHAUS-04 p. 5-3, Fig 5-11 · ACS PA.I.F.R3</span></p>
<p><strong>Do the book numbers include the trees?</strong> The takeoff ground roll ends at liftoff. The total distance includes the climb to the stated height. Compare it with the distance to the obstacle, and check for higher terrain or obstacles beyond it.</p>
<p><strong>Read each note.</strong> For takeoff at 2,000 ft pressure altitude and 20 °C the 2,550 lb chart shows 1,195 ft of roll and 2,035 ft to clear 50 ft. A 9 kt headwind reduces both distances by 10%. A tailwind adds 10% for every 2 kt, up to the chart’s 10 kt tailwind limit. On dry grass, add 15% of ground roll for takeoff or 45% of ground roll for landing. Standing water? Get applicable data or change the plan. <span class="src">172SPHAUS-04 Figs 5-5, 5-11</span></p>
<p><strong>Before every flight</strong> the pilot in command must review all available information for the flight, including runway lengths at the airports to be used and takeoff and landing distance data. If the airplane requires an approved flight manual containing those distances, use that manual’s data. Otherwise use reliable information for the airplane at the expected field elevation, runway slope, weight, wind and temperature. For any IFR flight or a flight beyond the vicinity of an airport, also review weather reports and forecasts, fuel requirements, alternatives if the plan falls through and known delays advised by ATC. <span class="src">14 CFR 91.103</span></p>`,
      kdr: { k: "For a 50 ft threshold crossing, compare total landing distance plus your margin with the published landing distance available.", d: "With 1,460 ft total and 655 ft of roll, how much runway passes before touchdown?", r: "The 172S short-field table assumes maximum braking. Gentler braking takes more runway.", codes: ["PA.I.F.S2", "PA.I.F.R3", "PA.I.F.K1", "PA.I.F.R1"] } },
    { id: "scn", label: "Flight decisions", title: "Will the numbers work today?",
      body: `<p>A heavier load, a hot afternoon and a grass runway each change the calculation.</p>`,
      viz: { type: "scenario", opts: { set: "gl5" } },
      kdr: { k: "Before cutting fuel to save weight, allow for the trip, reserves and a margin.", d: "Can 5 spare US gallons of avgas save 36 lb? At 6 lb per gallon, you’re 6 lb short.", r: "Reaching 50 ft by the runway end doesn’t guarantee clearance over rising terrain beyond it.", codes: ["PA.I.F.R1", "PA.I.F.R2", "PA.I.F.R3", "PA.IV.C.R1"] } },
  ],
};

export const reasoning = {
  "tochart": {
    question: "You’ve followed the line for temperature, weight and wind. Did you just find where the wheels leave the runway or where the airplane clears a 50 ft obstacle?",
    why: "Check the last axis. On the practice chart the result already includes the climb to 50 ft. On FAA Figure 40 there is a separate obstacle panel. Its zero-height edge gives the ground roll.",
    change: "You get 1,375 ft of roll and 2,300 ft total. There is a 50 ft tree line 2,000 ft from brake release. Can you count on the 625 ft past liftoff to climb clear?",
    answer: "No. You need 925 ft beyond liftoff in this example. The 625 ft remaining leaves you 300 ft short of the distance needed, before any safety margin.",
    find: "nomograph,takeoff graph,reference line,guide line,obstacle panel,ground roll,total distance over 50 ft,Figure 40,obstacle clearance,takeoff distance over trees,POH performance numbers",
    source: "PHAK 11 · FAA-CT-8080-2H Fig 40",
  },
  "runway/2": {
    question: "You crab into the wind on final. Which angle tells you how much wind blows across the pavement?",
    why: "Measure between the runway and the direction the wind comes from. The airplane can point closer to the wind while following the centerline. That smaller nose angle gives a different component.",
    change: "A 15 kt wind shifts from 30° right of the runway heading to 30° left. How does the crosswind component change?",
    answer: "It switches sides. Half the wind speed is still 7.5 kt. You need the correction in the other direction.",
    find: "wind angle runway vs nose,crabbed approach,which crosswind component,headwind,track vs heading,angle from nose",
    source: "PHAK 11 · AFH 9"
  },
  "runway": {
    initial: 2,
    question: "A runway rises 60 ft in 2,000 ft. Does that let you shorten the landing figure by 3%?",
    why: "The gradient describes the land. It tells you which way gravity acts along the runway. It cannot tell you how much braking, tire grip or aerodynamic drag the airplane will have.",
    change: "The direction that runs uphill also has a tailwind. Which effect wins?",
    answer: "The slope helps you slow down, while the tailwind raises your groundspeed. Check the conditions and limits in the applicable manual and use supported data for both effects. If those data are missing, choose another option.",
    find: "runway slope,gradient,uphill downhill,grass runway,wet runway,hydroplaning,headwind component,takeoff roll,landing roll",
    source: "PHAK 11 · 14 CFR 91.103",
  },
  "perf/2": {
    question: "Runway 9 has 3,100 ft of pavement past its threshold but only 2,900 ft of published landing distance available. Why is that too short for a plan needing 3,000 ft?",
    why: "Airport design requirements can reduce the length you can count. Look up the landing distance available for the approach end. This example publishes 2,900 ft for Runway 9. The limit need not be painted on the runway.",
    change: "Your landing plan requires 3,000 ft. Runway 27 has 3,600 ft of published landing distance available. What margin would you have if performance stays the same?",
    answer: "The example publishes 3,600 ft of landing distance available for Runway 27. That leaves 600 ft beyond your plan. A change of direction also means checking wind, obstacles and performance again.",
    find: "declared distances,landing distance available,LDA,runway end,takeoff run available,TORA,Chart Supplement,displaced threshold,runway safety area",
    source: "AIM 4-3-6",
  },
  "perf": {
    initial: {pa:2000,runways:[{rwy:2300,wind:-4},{rwy:2100,wind:9}]},
    question: "How can the same 172S run out of runway on a strip that looked long enough? Check what changes with flap setting on landing and wind on takeoff.",
    why: "The flaps-up landing takes 1,971 ft, more than the 1,900 ft available. Now compare takeoffs at 2,000 ft pressure altitude and 20 °C. You have 2,300 ft to a 50 ft tree with a 4 kt tailwind or 2,100 ft with a 9 kt headwind. Start with 2,035 ft in calm air. That becomes 2,442 ft with the tailwind and 1,832 ft with the headwind. Only the shorter runway passes the distance check. Now apply your safety margin.",
    change: "Your personal rule adds 20% to the required takeoff distance. One runway offers 2,100 ft and needs 1,832 ft. Another offers 2,300 ft and needs 2,442 ft. Does either meet your rule?",
    answer: "No. The 2,300 ft runway is short before any margin. For the other runway multiply 1,832 by 1.20 and round up to 2,199 ft. The 2,100 ft runway falls 99 ft short of your personal minimum. Delay or change the plan.",
    find: "short field,wind components,runway available,tailwind vs headwind,runway performance,personal minimums",
    source: "PHAK 11 · 172SPHAUS-04 Fig 5-5",
  },
  "cruise": {
    question: "The blue drag curve bottoms out at a higher speed than the gold power curve. How can slowing down raise drag yet reduce power?",
    why: "Work through one second. Thrust balances drag in steady level flight. At a slower speed you move a shorter distance that second. Until the power minimum, the shorter distance more than offsets the extra force.",
    change: "You slow below the speed for minimum power in level flight. Can you hold altitude on still less power?",
    answer: "The extra induced drag now outweighs the speed reduction. Power required rises again. At low altitude, trying to stretch a slow approach with back pressure can use up the remaining stall margin.",
    find: "range and endurance,least drag,power required curve,minimum power,reversed command,back side,power curve",
    source: "PHAK 5, 11",
  },
  "cruise/2": {
    question: "At 6,000 ft in standard air, 2,200 RPM uses the least fuel per hour in this table. Will that row always give the most distance per gallon?",
    why: "Divide groundspeed by fuel flow. With a 40 kt headwind, 2,200 RPM gives about 8.06 NM/gal. At 2,400 RPM you get 8.29. Going faster cuts the time you spend fighting the wind per mile.",
    change: "At 6,000 ft pressure altitude and 20 °C below standard, 2,600 RPM gives 78% power. The 172S handbook limits recommended lean cruise to 75%. Why leave miles per gallon blank for that row?",
    answer: "The row shows 78% power. This handbook limits recommended lean cruise to 75%. The higher entry is there for interpolation. Using its lean fuel figure to plan a full-rich operation would be misleading.",
    find: "cruise performance table,MCP,percent power,headwind range,ground miles per gallon,lean mixture,normal cruise,per engine,Figure 35",
    source: "172SPHAUS-04 p. 4-34, Fig 5-8",
  },
  "stallchart": {
    initial: {bank:60},
    question: "At 60° bank with flaps up, why does the chart show 68 KIAS when the wings-level figure is only 48?",
    why: "Holding altitude in a coordinated 60° turn requires twice as much lift. You reach the critical angle of attack at a higher speed. At that load the calibrated stall speed rises from 53 to about 75 KCAS. Read the indicated value from the corresponding column.",
    change: "A 172S in a 60° level turn shows a 2 G stall speed of 68 KIAS. In the model you keep 60° of bank but ease to 1 G. Can you hold altitude? Does that stall speed still apply?",
    answer: "Only half the weight is supported vertically, so the airplane accelerates downward. At 1 G the lower stall reference applies. The change came from unloading. Do this comparison in the diagram.",
    find: "stall speed chart,accelerated stall,forward CG,load factor,KIAS versus KCAS,angle of bank,minimum steady flight speed",
    source: "PHAK 5 · 172SPHAUS-04 Fig 5-3",
  },
  "da": {
    question: "The 172S takeoff table lists pressure altitude down the left and temperature across the top. At a 5,000 ft airport, the altimeter setting is 30.10 inHg, the temperature is 30 °C and density altitude is 7,580 ft. Which two values belong in the table?",
    why: "Use about 4,820 ft of pressure altitude and 30 °C. The setting is 0.18 inHg above 29.92, so subtract about 180 ft from the field elevation. The 7,580 ft density altitude already accounts for heat. Entering it with 30 °C would count the heat twice.",
    change: "A friend says you should use a lower indicated liftoff speed on a cool morning than on a hot afternoon. With weight and configuration unchanged, what actually changes?",
    answer: "Keep the prescribed target for this configuration and weight. In denser air it takes less true airspeed to reach it. With the same wind, you need less groundspeed too. The engine also has more power available.",
    find: "double correction,density altitude chart,standard temperature,high hot humid,pressure correction,altimeter setting conversion,FAA figure 8",
    source: "PHAK 4, 11 · FAA Figure 8",
  },
  "speeds": {
    question: "Two airplanes start climbing together. One reaches a fence a mile away first. Does that tell you which one will clear the fence by more?",
    why: "The slower airplane is 75 ft higher at the fence. At 60 kt it takes a minute to cover 1 NM, so it gains 600 ft. At 80 kt the trip takes 45 seconds. Even at 700 ft/min, that’s only 525 ft.",
    change: "Now look at both airplanes after one minute. Which one is higher? Which one went farther?",
    answer: "Now the faster airplane is 100 ft higher. It’s also about a third of a nautical mile past the fence. That’s the difference between gaining the most height in a minute and gaining it in a mile.",
    find: "best angle,best rate,excess thrust,excess power,climb gradient,Vx vs Vy,best climb speed to clear an obstacle,clearing trees",
    source: "PHAK 11 · 172SPHAUS-04 p. 4-5",
  },
  "speeds/2": {
    question: "If your airport is already at 2,000 ft pressure altitude, why does using the whole 6,000 ft row overstate climb fuel?",
    why: "Each row adds up the whole climb from sea level. The bottom 2,000 ft would use 0.8 gal on a standard day. Subtract that part of the 2.2 gal before correcting for temperature.",
    change: "A standard-day climb from 4,000 to 6,000 ft uses 0.7 gal. Your 172S chart lists 1.4 gal separately for start, taxi and takeoff. How much fuel should you budget through the top of the climb?",
    answer: "Add the separate 1.4 gal for starting, taxi and takeoff. Those still happen even though the climb is shorter. This estimate becomes 2.1 gal before cruise, descent, reserves and margin.",
    find: "fuel to climb,top of climb,time to climb,climb performance chart,Figure 5-7,climb allowance,climb distance",
    source: "172SPHAUS-04 Fig 5-7",
  },
  "terms": {
    initial: {arm:100},
    question: "The balance point of this 2,000 lb airplane is marked CG. You slide a 15 lb bag 60 inches toward the tail. Will the CG move the full 60 inches too?",
    why: "Only 15 of the 2,000 lb moved. That’s 0.75% of the weight, so the center of gravity moves 0.75% of the distance. That’s 0.45 inch aft. You changed the moment by 900 lb-in without adding any weight.",
    change: "You move a 15 lb bag from station 37 to 95, measured in inches. The airplane weighs 2,175 lb including the bag. How far does the CG move?",
    answer: "The arm increases by 58 in. The moment change is 15 × 58 = 870 lb-in. Divide by 2,175 lb for a shift of 0.40 in aft.",
    find: "moment,moments,moment arm,weight distribution,weight and balance,weight times arm,leverage,moving a bag,change arm,center of gravity,calculate moment,arm and moment,calculate center of gravity,moment formula,moment units,pound inches,lb in,measure moment",
    source: "PHAK 10",
  },
  "calc": {
    initial: {taxiLb:4},
    question: "Your 172S weighs 2,558 lb on the ramp, before you start and taxi. That’s within the ramp limit. Why check the weight again for takeoff?",
    why: "There are two limits. At the 2,558 lb ramp limit you’re counting on using 8 lb of fuel before takeoff to get down to 2,550 lb. Use just 4 lb and you’d weigh 2,554 lb at takeoff. Check the actual load and stay within both limits.",
    change: "Your airplane is 20 lb above the ramp weight limit. Would moving a 20 lb bag from the rear compartment to the front solve that problem?",
    answer: "No. The moment and CG change. The extra weight is still aboard. Reduce the load and check fuel needs, compartment limits, takeoff weight and balance through landing.",
    find: "taxi burn,ramp weight,maximum takeoff weight,takeoff CG,excess baggage",
    source: "172SPHBUS-04 p. 2-8, Fig 6-3",
  },
  "wbgraph": {
    question: "The numbers on these graphs are moments divided by 1,000. The fuel gives you 11.52. Why would plotting 11.52 on the airplane’s balance chart put you in the wrong place?",
    why: "11.52 is the fuel’s share. Add it to the empty airplane, people and bags to get a total moment index of 104.81. That’s what goes on the bottom scale of graph 2, paired with 2,452 lb on the side.",
    change: "Your airplane weighs 2,452 lb. Its total moment divided by 1,000 is 104.81. What do you plot if the chart needs CG in inches?",
    answer: "Restore the moment by multiplying by 1,000. Divide 104,810 lb-in by 2,452 lb. Use 42.74 in on that chart. Keep the same weight on the vertical axis.",
    find: "loading graph,moment index,CG envelope,scale,pounds of fuel",
    source: "172SPHBUS-04 Figs 6-4, 6-7, 6-8 · PHAK 10",
  },
  "shift": {
    question: "You and a friend each put a 40 lb bag in the back. Your bag came from the front seat. Theirs came from the car. Why can’t you use the same shortcut for both changes?",
    why: "With your bag, only its location changed. The airplane weighs the same, so you can divide the change in moment by the original weight to get the CG shift. Your friend added weight. Recalculate total moment and divide by the new total weight.",
    change: "A mechanic removes a 15 lb item mounted 8 in ahead of the datum. How do total weight and moment change?",
    answer: "Weight drops 15 lb. Subtracting a negative moment increases total moment by 120 lb-in. On an airplane with the CG behind the datum, this removal shifts the CG aft. Update the records and check loading.",
    find: "adding weight,removing weight,shifting weight,weight shift,negative arm,new total weight",
    source: "PHAK 10",
  },
  "shift/2": {
    question: "Two passengers trade seats before the flight. Why could the CG stay exactly where it was?",
    why: "At equal weights each station carries the same load as before. A heavier passenger moving aft adds more moment than the lighter one moving forward removes. Total weight stays the same.",
    change: "Two passengers in a 2,000 lb airplane swap seats 36 in apart. The heavier passenger moves forward and weighs 20 lb more than the other. How far does the CG move?",
    answer: "That removes 20 × 36 = 720 lb-in. Divide by the unchanged 2,000 lb and the CG moves 0.36 in forward. Check the new point against the limits.",
    find: "swap seats,passenger seating,front and rear seats,back seat,move passengers,swap passengers,seat change and CG",
    source: "PHAK 10",
  },
  "effects": {
    question: "Why can using fuel move the airplane outside its CG limits while the weight goes down?",
    why: "Fuel in a tank ahead of the CG pulls the balance point forward. As you burn that fuel, the CG moves aft. A tank behind the CG has the opposite effect. The envelope can also change with weight.",
    change: "If you burn fuel from a tank exactly at the starting CG and nothing else moves, what happens to the balance point?",
    answer: "The weight drops while the CG stays at the same arm. The fuel takes away moment and weight in the same proportion. Still check the limits at the new weight.",
    find: "fuel burn,landing CG,aft limit,elevator authority,lateral balance",
    source: "PHAK 10",
  },
};
