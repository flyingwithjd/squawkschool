// GL5 lesson text
export default {
  sections: [
    { id: "terms", label: "Weight & balance terms · PHAK 10", title: "Weight distribution, arm and moment",
      body: `<p>Move a 15 lb bag from the 40 in mark to 100 in. The airplane weighs exactly as much as before. Why does it balance farther aft?</p>
<p>Think of a seesaw. A weight farther out has more leverage. Its <strong>[[moment]]</strong> measures that turning effect. Multiply the weight by its <strong>[[arm]]</strong>, the horizontal distance from the manufacturer’s reference plane, the [[datum]].</p>
<p><strong>Use the units to check the answer.</strong> Pounds times inches gives a moment in <strong>pound-inches</strong> (lb-in). Divide total moment by total weight to find the [[center of gravity]] (CG). The pounds cancel, leaving inches from the datum. If the chart uses a [[moment index]], restore the scale before dividing. <span class="src">PHAK 10</span></p>
<p>In this 172S the datum is at the lower front face of the firewall. A station number gives the arm in inches. Aft arms are positive. A load ahead of the datum contributes a negative moment. For example, 10 lb at −20 in gives −200 lb-in. <span class="src">POH 2, 6</span></p>
<p><strong>Follow the bag.</strong> At station 40 the moment is 15 × 40 = 600 lb-in. At station 100 it’s 15 × 100 = 1,500 lb-in. That adds 900 lb-in. Divide by the 2,000 lb loaded weight. The CG moves <strong>0.45 in aft</strong>, from about 42.28 to 42.73 in. Only the [[weight distribution]] changed.</p>
<p>The enlarged scale shows why a long move in the cabin makes such a small change to the whole airplane. Change the bag’s weight. The scale now compares the two positions for that new weight.</p>`,
      viz: { type: "arm", after: "p:nth-of-type(2)" },
      body2: `<h3>What can you carry?</h3>
<ul><li><strong>Standard empty weight</strong> in the GAMA system includes the airframe, engine, fixed equipment, unusable fuel, hydraulic fluid and full oil.</li><li><strong>[[Basic empty weight]]</strong> adds installed optional equipment. Start with your airplane’s current weight and balance record.</li><li><strong>[[Useful load]]</strong> is the applicable maximum weight minus basic empty weight. In this trainer that allowance covers [[payload]] (people, baggage and cargo) plus usable fuel.</li></ul>
<p><strong>Could the floor be overloaded even with a good CG?</strong> A crate weighing 60 lb spread evenly over 2 sq ft puts 30 lb on each square foot. With half the contact area the pressure doubles. Check the compartment limit, any published [[floor load limit]] and how you’ll secure the load.</p>
<p>Use actual weights when available. Common figures are 6 lb per US gallon of avgas and 7.5 lb per US gallon of oil. Read the record. If full oil is already included, adding it again would count it twice. <span class="src">PHAK 10</span></p>`,
      kdr: { k: "Datum, arm, moment, CG; empty weight terms; useful load.", d: "Find your airplane's actual empty weight and moment in its records.", r: "Using a sample airplane's numbers instead of your own.", codes: ["PA.I.F.K2f"] } },
    { id: "calc", label: "Computing CG · POH 6", title: "Computing CG and plotting the envelope",
      body: `<p>You’ve loaded to the exact ramp limit when a passenger arrives with <strong>another 20 lb bag</strong>. Try Extra bag. Can you solve the problem by moving the bag? Which number has to change?</p>
<p><strong>Follow one load.</strong> Select Sample and open the worksheet. The example starts at 2,558 lb. Using 8 lb for start, taxi and runup leaves 2,550 lb at takeoff. Change Start + taxi to 4 lb. You’re now 4 lb over the takeoff limit. Plan for the fuel you’ll actually use.</p>`,
      viz: { type: "wb" },
      body2: `<p>Reset to Sample. A [[moment index]] is a scaled moment. In this worksheet the index is moment ÷ 1,000. Multiply 112.826 by 1,000 and divide by the takeoff weight of 2,550 lb. That puts the [[CG]] at <strong>44.25 inches</strong> aft of the datum. Use the unrounded numbers to check limits.</p>
<p>Move a slider to see where that load sits and how much moment it adds or removes. The front occupants’ combined arm starts at 37 in. Slide it from 34 to 46 in in the worksheet. Rear occupants are at 73 in, baggage A at 95, B at 123 and fuel at 48. Use actual loading positions if they differ. <span class="src">C172S POH 6 · Fig 6-5</span></p>
<p>Select <strong>Fuel burn</strong>. Fuel sits behind this CG. Using it takes moment off the tail side, so the blue landing diamond moves forward. Check both points and any limiting condition in between.</p>
<h3>Read the two envelopes</h3><p>Both forward limits start 35 in aft of the datum at 1,950 lb or less. Follow the sloping boundary up as weight increases.</p>
<ul><li><strong>Normal</strong> reaches 41 in at 2,550 lb. The aft limit stays at 47.3 in. Maximum ramp weight is 2,558 lb. The [[maximum takeoff weight]] and the landing limit are both 2,550 lb. Baggage limits are 120 lb in A, 50 lb in B and 120 lb combined.</li><li><strong>Utility</strong> reaches 37.5 in at 2,200 lb. The aft limit stays at 40.5 in. Maximum ramp weight is 2,208 lb. Both takeoff and landing are limited to 2,200 lb. Leave the rear seat and both baggage areas empty.</li></ul><span class="src">C172S POH 2</span>
<p><strong>Check the chart heading.</strong> FAA Figures 32 and 33 use another airplane and divide moments by <strong>100</strong>. A 150 lb rear passenger at 121 in adds 18,150 lb-in. The table rounds 181.5 to 182. Sum the table entries, find the loaded weight row in Figure 33 and compare your total with both limits. <span class="src">FAA-CT-8080-2H Figures 32 and 33</span></p>`,
      kdr: { k: "How to compute weight, moment and CG and read the envelope.", d: "Compute W&B before every flight, including the landing CG.", r: "Mental math and 'it's always fine' with full seats and baggage.", codes: ["PA.I.F.S1"] } },
    { id: "shift", label: "Moving weight · PHAK 10", title: "Move weight, move CG",
      body: `<p><strong>Moving a load?</strong> Multiply the weight you move by the distance it travels. Divide by the airplane’s loaded weight, which already includes that load. The CG moves in the same direction. Moving 100 lb back 120 in in an 8,000 lb airplane shifts its CG 1.5 in aft. <span class="src">PHAK 10</span></p>
<h4>What if two passengers swap seats?</h4>
<details class="worked"><summary>Compare the front and back seats</summary><p>Equal weights? Each seat still carries the same load, so the moments stay the same. Now put a 180 lb passenger in front and a 140 lb passenger 36 in farther aft. Predict the direction before you swap them.</p><p>After the swap, the back seat carries 40 lb more and the front seat 40 lb less. That’s like moving 40 lb aft by 36 in. The moment increases by 1,440 lb-in. In a 2,000 lb airplane that moves the CG <strong>0.72 in aft</strong>. Check the new loading against the limits. <span class="src">PHAK 10</span></p></details>
<p><strong>Adding or removing a load?</strong> Add or subtract both its weight and its moment. Divide the new total moment by the <strong>new</strong> total weight. For example, a 2,000 lb airplane balances at 42 in. Adding 50 lb at station 100 gives (84,000 + 5,000) ÷ 2,050 = 43.41 in. Removing the bag would bring the CG back to 42 in.</p>
<p>Secure each load and check station limits, total weight and the CG envelope at takeoff and landing. Check intermediate fuel states when the fuel sequence matters. Keep the fuel you need for the flight and reserves.</p>
<p><strong>Maximum zero fuel weight</strong> is a separate limit on some airplanes. Subtract usable fuel from loaded weight and compare with that limit if published. Suppose the limit is 2,100 lb. At 2,310 lb with 180 lb usable fuel you’re 30 lb over. Leave 30 lb of fuel behind and 2,280 − 150 still gives 2,130 lb. Reduce payload and recheck. <span class="src">PHAK 10</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl5/shift" } }, { type: "seat-swap" }],
      kdr: { k: "Weight-shift and weight-change formulas.", d: "Correct an out-of-CG loading.", r: "Fixing weight by burning fuel you will need.", codes: ["PA.I.F.S1"] } },
    { id: "effects", label: "Effects of loading · PHAK 10", title: "Effects of weight and CG on performance",
      body: `<p>An overweight airplane needs more runway, climbs less steeply and stalls at a higher speed. Its range, ceiling and maneuverability can all suffer. Even below maximum weight, <strong>where you put the load</strong> matters. <span class="src">PHAK 10</span></p>
<ul><li><strong>Too far forward.</strong> On a conventional trainer the tail must push down harder to balance the nose. The wing has to support that extra force. Stall speed can rise, and you may run out of elevator trying to raise the nose in the flare.</li>
<li><strong>Too far aft.</strong> The airplane has less tendency to return to its trimmed angle of attack after a disturbance. Control forces can feel light. You may have too little nose-down authority to recover from a stall.</li>
<li><strong>[[Lateral balance]].</strong> A much fuller tank on one side can make that wing feel heavy. Holding aileron to compensate adds drag. Check the fuel balance and follow the airplane’s tank selection procedures and imbalance limits.</li></ul>
<p><strong>The bag fits. Can it fly there?</strong> In a sample loading sheet the forward bin allows 90 lb, the rear allows 40 lb, and together they allow 100 lb. A 75 lb suitcase and a 35 lb pack pass each bin limit separately but exceed the combined limit by 10 lb. Check combined limits, floor loading, restraint points and emergency access even with a good CG.</p><p>A pilot burns fuel from a tank ahead of the balance point. The airplane gets lighter while its CG moves <em>aft</em>, away from the emptied station. Recompute the expected landing state before launch. <span class="src">PHAK 10</span></p>`,
      viz: { type: "experiment", opts: { id: "moment" } },
      kdr: { k: "Effects of overweight and CG position.", d: "Leave weight behind when performance is marginal.", r: "Overweight takeoffs at high density altitude.", codes: ["PA.I.F.K2e"] } },
    { id: "da", label: "Density altitude · PHAK 4, 11", title: "Density altitude",
      body: `<p><strong>Three heights for one airport.</strong> The runway sits at 5,000 ft. The setting is 30.10 inHg and it’s 30 °C. Why does the airplane need more runway than it did on a cool morning?</p>
<p><strong>Start with pressure.</strong> [[Pressure altitude]] is the height with this pressure in the standard atmosphere. On the ground, setting 29.92 inHg gives a pressure altitude reading. Restore and verify the proper local setting afterward. For a quick estimate, add about 1,000 ft for each inch below 29.92, or subtract for a higher setting. Here, subtract about 180 ft to get <strong>4,820 ft</strong>.</p>
<p><strong>Then use the temperature.</strong> [[Density altitude]] is the height with this air density in the standard atmosphere. Standard temperature starts at 15 °C at sea level and falls about 2 °C per 1,000 ft. At 4,820 ft it’s about 5.5 °C. At 30 °C, the air is much thinner. The blue pressure curve puts density altitude near <strong>7,580 ft</strong> in dry air. <span class="src">PHAK 4, 11</span></p>`,
      body2: `<h3>Which number goes in the chart?</h3>
<p>The same liftoff indication takes more true airspeed in thin air. With no wind that means a higher groundspeed. A normally aspirated engine also develops less power. You have to accelerate to a higher speed with less thrust.</p>
<p>When the takeoff chart asks for <strong>pressure altitude and temperature</strong>, enter those two separately. Using density altitude there would count the heat twice.</p>
<p>Try <a href="#/figures/8">FAA Figure 8</a>. Use its signed correction when a question specifies the table. At 30.10 inHg the table gives −165 ft. The mental shortcut gave −180 ft. Follow the outside temperature up to the pressure altitude line, then read left. Expect a small difference between a plotted estimate and a calculation.</p>
<p><strong>Same pressure, same temperature, higher humidity?</strong> Lighter water vapor replaces heavier molecules. The air gets a little less dense again. This dry-air chart misses that extra effect. Check the applicable performance data and allow a margin. The standard pressure datum plane, where pressure equals 29.92 inHg, can be above or below actual sea level. <span class="src">PHAK 11</span></p>`,
      viz: { type: "densalt", opts:{chart:true} },
      kdr: { k: "Pressure and density altitude; their effect on performance.", d: "Compute pressure altitude before using the POH tables.", r: "Hot, high and heavy takeoffs.", codes: ["PA.I.F.K2a"] } },
    { id: "perf", label: "Takeoff and landing · POH 5", title: "Takeoff and landing distance",
      body: `<p>You have 1,900 ft of pavement. At 3,000 ft pressure altitude and 20 °C in calm air, the chart shows 655 ft of roll <strong>after touchdown</strong> for a 2,550 lb Skyhawk. Can you still count on that runway if you cross the threshold at 50 ft and land with the flaps up?</p>`,
      viz: { type: "perf" },
      body2: `<p><strong>Keep track of the starting point.</strong> With full flaps, the table gives 1,460 ft from 50 ft to a stop, including the 655 ft roll. With the flaps up, add 9 KIAS to the 61 KIAS approach speed and 35% to the distances. That makes 1,971 ft total. You are 71 ft short even before adding a safety margin. <span class="src">C172S POH Sec 5 · Fig 5-11</span></p>
<p><strong>Tables assume specific conditions.</strong> This handbook uses an airplane and engine in good condition. Match weight, configuration, technique, pressure altitude and outside temperature. The starting figures here assume calm wind and a dry, paved, level runway. The landing chart calls for maximum braking. A late touchdown or gentler braking uses up more pavement. <span class="src">C172S POH Sec 5 · ACS PA.I.F.R3</span></p>
<p><strong>Do the book numbers include the trees?</strong> A ground roll ends at liftoff. To check obstacle clearance, find the total distance to clear the stated height and compare the actual obstacles along your path.</p>
<p><strong>Read each note.</strong> For takeoff at 2,000 ft pressure altitude and 20 °C the 2,550 lb chart shows 1,195 ft of roll and 2,035 ft to clear 50 ft. With 9 kt straight down the runway as a headwind, reduce both by 10%. On dry grass, add 15% of ground roll for takeoff or 45% of ground roll for landing. Standing water? Get applicable data or change the plan. <span class="src">C172S POH Sec 5 · Fig 5-5, 5-11</span></p>
<p><strong>Before every flight</strong> the pilot in command must review all available information for the flight, including runway lengths at the airports to be used and takeoff and landing distance data. Use the approved flight manual’s data when such a manual with those data is required. Otherwise, use reliable information appropriate to the airplane and conditions. For any IFR flight or a flight beyond the vicinity of an airport, also review weather reports and forecasts, fuel requirements, alternatives if the plan falls through and known delays advised by ATC. <span class="src">14 CFR 91.103</span></p>`,
      kdr: { k: "Using performance tables and their notes.", d: "Compute takeoff and landing distance for the conditions.", r: "Differences between calculated and actual performance.", codes: ["PA.I.F.S2", "PA.I.F.R3"] } },
    { id: "scn", label: "Flight decisions", title: "Will the numbers work today?",
      body: `<p>A heavier load, a hot afternoon and a grass runway each change the calculation.</p>`,
      viz: { type: "scenario", opts: { set: "gl5" } },
      kdr: { k: "Weight, balance and performance decisions.", d: "Stay within weight and CG; correct performance for altitude, temperature and surface.", r: "Calculated versus actual performance.", codes: ["PA.I.F.R1", "PA.I.F.R2", "PA.I.F.R3", "PA.IV.C.R1"] } },
  ],
};

export const reasoning = {
  "tochart": {
    question: "Why can two pilots trace the same chart correctly up to the wind panel and still disagree by hundreds of feet?",
    why: "Check the last axis. On the practice chart the result already includes the climb to 50 ft. On FAA Figure 40 there is a separate obstacle panel. Its zero-height edge gives the ground roll.",
    change: "You get 1,375 ft of roll and 2,300 ft total. There is a 50 ft tree line 2,000 ft from brake release. Can you count on the 625 ft past liftoff to climb clear?",
    answer: "No. You need 925 ft beyond liftoff in this example. The 625 ft remaining leaves you 300 ft short of the distance needed, before any safety margin.",
    find: "nomograph,takeoff graph,reference line,guide line,obstacle panel,ground roll,total distance over 50 ft,Figure 40,obstacle clearance,takeoff distance over trees,POH performance numbers",
    source: "PHAK 11 · FAA-CT-8080-2H Fig 40",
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
  "perf": {
    initial: {pa:2000,runways:[{rwy:2300,wind:-4},{rwy:2100,wind:9}]},
    question: "Could a longer runway be the worse choice for takeoff?",
    why: "Consider 2,300 ft to a 50 ft obstacle with 4 kt of tailwind, or 2,100 ft with a 9 kt headwind and the same obstacle. For the 2,035 ft calm-wind example, the handbook gives 2,442 ft with the tailwind and 1,832 ft with the headwind. Only the shorter runway clears that first check. Compare the margins and every other condition before deciding.",
    change: "Your personal rule calls for at least 20% more distance available than the calculated requirement. Can you count on either option?",
    answer: "No. Even 1,832 ft × 1.20 calls for 2,199 ft rounded up. Delay or change the plan. A positive book margin can still fall short of your own minimum.",
    find: "short field,wind components,runway available,tailwind vs headwind,runway performance,personal minimums",
    source: "PHAK 11 · C172S POH Sec 5",
  },
  "cruise": {
    question: "The blue drag curve bottoms out at a higher speed than the gold power curve. How can slowing down raise drag yet reduce power?",
    why: "Work through one second. Thrust balances drag in steady level flight. At a slower speed you move a shorter distance that second. Until the power minimum, the shorter distance more than offsets the extra force.",
    change: "Slow down past the lowest point on the gold curve. Can you hold altitude on still less power?",
    answer: "The extra induced drag now outweighs the speed reduction. Power required rises again. At low altitude, trying to stretch a slow approach with back pressure can use up the remaining stall margin.",
    find: "range and endurance,least drag,power required curve,minimum power,reversed command,back side,power curve",
    source: "PHAK 5, 11",
  },
  "cruise/2": {
    question: "At 6,000 ft in standard air, 2,200 RPM uses the least fuel per hour in this table. Will that row always give the most distance per gallon?",
    why: "Divide groundspeed by fuel flow. With a 40 kt headwind, 2,200 RPM gives about 8.06 NM/gal. At 2,400 RPM you get 8.29. Going faster cuts the time you spend fighting the wind per mile.",
    change: "Change the temperature to 20 °C below standard and try 2,600 RPM. Why is there a dash under NM/gal?",
    answer: "The row shows 78% power. This handbook limits recommended lean cruise to 75%. The higher entry is there for interpolation. Using its lean fuel figure to plan a full-rich operation would be misleading.",
    find: "cruise performance table,MCP,percent power,headwind range,ground miles per gallon,lean mixture,normal cruise,per engine,Figure 35",
    source: "C172S POH 4, 5 · Fig 5-8",
  },
  "stallchart": {
    initial: {bank:60},
    question: "At 60° bank with flaps up, why does the chart show 68 KIAS when the wings-level figure is only 48?",
    why: "Holding altitude in a coordinated 60° turn requires twice as much lift. You reach the critical angle of attack at a higher speed. At that load the calibrated stall speed rises from 53 to about 75 KCAS. Read the indicated value from the corresponding column.",
    change: "Keep the bank and ease to 1 G. Does the airplane hold altitude? Is 68 KIAS still the reference for that load?",
    answer: "Only half the weight is supported vertically, so the airplane accelerates downward. At 1 G the lower stall reference applies. The change came from unloading. Do this comparison in the diagram.",
    find: "stall speed chart,accelerated stall,forward CG,load factor,KIAS versus KCAS,angle of bank,minimum steady flight speed",
    source: "PHAK 5 · C172S POH 5 · Fig 5-3",
  },
  "da": {
    question: "The runway is still at 5,000 ft, but this afternoon’s density altitude is 7,580 ft. Do you use 7,580 ft and 30 °C in the takeoff table?",
    why: "Read the two headings. This table uses pressure altitude and temperature. At 30.10 inHg, the shortcut gives about 4,820 ft pressure altitude. Use that with 30 °C. The 7,580 ft value already includes heat.",
    change: "A friend says the cooler morning would let you lift off at a lower indicated speed. What would actually change?",
    answer: "Keep the prescribed target for this configuration and weight. In denser air it takes less true airspeed to reach it. With the same wind, you need less groundspeed too. The engine also has more power available.",
    find: "double correction,density altitude chart,standard temperature,high hot humid,pressure correction,altimeter setting conversion,FAA figure 8",
    source: "PHAK 4, 11 · FAA Figure 8",
  },
  "speeds": {
    question: "The faster climb gains 700 ft/min. How can it be lower when the two airplanes pass the same point?",
    why: "It reaches the point earlier. At 80 kt over the ground, 1 NM takes 45 seconds. Three quarters of 700 is 525 ft. At 60 kt, you get a full minute to gain 600 ft.",
    change: "Now give both airplanes a full minute. Which is higher? Which used more horizontal space?",
    answer: "The 700 ft/min climb is 100 ft higher, but traveled about 1.33 NM. The 600 ft/min climb went 1 NM. Choose the objective, then use the actual handbook speed for the configuration.",
    find: "best angle,best rate,excess thrust,excess power,climb gradient,Vx vs Vy,best climb speed to clear an obstacle,clearing trees",
    source: "PHAK 11 · C172S POH 4",
  },
  "speeds/2": {
    question: "If your airport is already at 2,000 ft pressure altitude, why does using the whole 6,000 ft row overstate climb fuel?",
    why: "Each row adds up the whole climb from sea level. The bottom 2,000 ft would use 0.8 gal on a standard day. Subtract that part of the 2.2 gal before correcting for temperature.",
    change: "Move departure to 4,000 ft on a standard day. Is the 0.7 gal left after subtracting the two rows enough to budget through the top?",
    answer: "Add the separate 1.4 gal for starting, taxi and takeoff. Those still happen even though the climb is shorter. This estimate becomes 2.1 gal before cruise, descent, reserves and margin.",
    find: "fuel to climb,top of climb,time to climb,climb performance chart,Figure 5-7,climb allowance,climb distance",
    source: "C172S POH 5 · Fig 5-7",
  },
  "terms": {
    initial: {arm:100},
    question: "Why does moving a 15 lb bag 60 inches only move the CG 0.45 inch in the example?",
    why: "The bag accounts for 15 of the 2,000 pounds. The shift is that same fraction of the distance the bag travels. The bag adds 900 lb-in of moment without adding any weight.",
    change: "Different load. You move 15 lb from station 37 to 95 in an airplane already weighing 2,175 lb with the bag. How far does the CG move?",
    answer: "The arm increases by 58 in. The moment change is 15 × 58 = 870 lb-in. Divide by 2,175 lb for a shift of 0.40 in aft.",
    find: "moment,moments,moment arm,weight distribution,weight and balance,weight times arm,leverage,moving a bag,change arm,center of gravity,calculate moment,arm and moment,calculate center of gravity,moment formula,moment units,pound inches,lb in,measure moment",
    source: "PHAK 10",
  },
  "calc": {
    initial: {taxiLb:4},
    question: "How could the loading meet the ramp limit but fail the takeoff check?",
    why: "Ramp includes the fuel you plan to use before takeoff. From 2,558 lb you have to use at least 8 lb in this example to reach the 2,550 lb limit. If only 4 lb are used, takeoff weight is 2,554 lb.",
    change: "Instead of removing the 20 lb extra bag, move it from baggage A to the front. Does that solve the weight problem?",
    answer: "No. The moment and CG change. The extra weight is still aboard. Reduce the load and check fuel needs, compartment limits, takeoff weight and balance through landing.",
    find: "taxi burn,ramp weight,maximum takeoff weight,takeoff CG,excess baggage",
    source: "C172S NAV III POH 2, 6",
  },
  "wbgraph": {
    question: "Your partner reads 11.52 for the fuel and 104.81 for the whole airplane. Why are both answers useful?",
    why: "The first is one load’s contribution. The second includes all loads and the empty airplane. Plot the total index against total weight. The graph shows where the point sits relative to the limits.",
    change: "What if you must enter a chart for this airplane using the arm in inches instead?",
    answer: "Restore the moment by multiplying by 1,000. Divide 104,810 lb-in by 2,452 lb. Use 42.74 in on that chart. Keep the same weight on the vertical axis.",
    find: "loading graph,moment index,CG envelope,scale,pounds of fuel",
    source: "C172S NAV III POH 6 · PHAK 10",
  },
  "shift": {
    question: "Why can’t you use the same shortcut for adding a bag and moving it?",
    why: "Moving a bag already aboard changes the moment alone. Adding a bag changes both the moment and the total weight in the denominator. Divide by the new total weight.",
    change: "What if a mechanic removes a 15 lb item at a negative arm of −8 in?",
    answer: "Weight drops 15 lb. Subtracting a negative moment increases total moment by 120 lb-in. On an airplane with the CG behind the datum, this removal shifts the CG aft. Update the records and check loading.",
    find: "adding weight,removing weight,shifting weight,weight shift,negative arm,new total weight",
    source: "PHAK 10",
  },
  "shift/2": {
    question: "Two passengers trade seats before the flight. Why could the CG stay exactly where it was?",
    why: "At equal weights each station carries the same load as before. A heavier passenger moving aft adds more moment than the lighter one moving forward removes. Total weight stays the same.",
    change: "In the 2,000 lb example, what if the heavier passenger moved forward 36 in and the two weights differed by just 20 lb?",
    answer: "That removes 20 × 36 = 720 lb-in. Divide by the unchanged 2,000 lb and the CG moves 0.36 in forward. Check the new point against the limits.",
    find: "swap seats,passenger seating,front and rear seats,back seat,move passengers,swap passengers,seat change and CG",
    source: "PHAK 10",
  },
  "effects": {
    question: "Why can using fuel move the airplane outside its CG limits while the weight goes down?",
    why: "A tank located ahead of the CG contributes a forward balance. As you remove that weight, the CG moves aft. A tank behind the CG has the opposite effect. The envelope can also change with weight.",
    change: "What happens to the balance point if the tank sits exactly at the starting CG and that is the only change?",
    answer: "The weight drops while the CG stays at the same arm. The fuel takes away moment and weight in the same proportion. Still check the limits at the new weight.",
    find: "fuel burn,landing CG,aft limit,elevator authority,lateral balance",
    source: "PHAK 10",
  },
};
