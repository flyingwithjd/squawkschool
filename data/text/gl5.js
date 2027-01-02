// GL5 lesson text
export default {
  sections: [
    { id: "terms", label: "Weight & balance terms · PHAK 10", title: "Weight distribution, arm and moment",
      body: `<p>Weight and balance answers two questions: is the airplane too heavy, and is its weight in the right place?</p>
<p>Think of a seesaw. A weight farther out has more leverage. Its <strong>[[moment]]</strong> measures that turning effect: weight × <strong>[[arm]]</strong>. The arm is the horizontal distance from the manufacturer’s reference plane, the [[datum]].</p>
<p>Pounds times inches gives a moment in <strong>pound-inches</strong> (lb-in). Divide total moment by total weight to find the [[center of gravity]] (CG) in inches from the datum. Charts often shrink moments into a [[moment index]], such as moment ÷ 1,000. Multiply back before dividing. <span class="src">PHAK 10</span></p>
<p>In the 172S the datum is at the lower front face of the firewall. A station number gives the arm in inches. Arms aft of the datum are positive. A load ahead of it has a negative moment: 10 lb at −20 in gives −200 lb-in. <span class="src">172SPHBUS-04 p. 2-9, Fig 6-5</span></p>
<p><strong>Follow the bag.</strong> A 2,000 lb airplane carries a 15 lb bag. At station 40 the bag’s moment is 15 × 40 = 600 lb-in. At station 100 it’s 1,500 lb-in. That adds 900 lb-in, and 900 ÷ 2,000 moves the CG <strong>0.45 in aft</strong>, from about 42.28 to 42.73 in. Total weight is unchanged. Only the [[weight distribution]] changed.</p>`,
      viz: { type: "arm", after: "p:nth-of-type(2)" },
      body2: `<h3>Empty weight and useful load</h3>
<ul><li>The General Aviation Manufacturers Association (GAMA) includes the airframe, engine, fixed equipment, fixed ballast, unusable fuel, hydraulic fluid and full oil in <strong>standard empty weight</strong>.</li><li><strong>[[Basic empty weight]]</strong> adds installed optional equipment. Start with your airplane’s current weight and balance record.</li><li><strong>[[Useful load]]</strong> is the applicable maximum weight minus basic empty weight. In this trainer that allowance covers [[payload]] (people, baggage and cargo) plus usable fuel.</li></ul>
<p><strong>Floor loading.</strong> A crate weighing 60 lb spread evenly over 2 sq ft puts 30 lb on each square foot. With half the contact area the pressure doubles. Stay within the compartment limit and any [[floor load limit]], and secure the load.</p>
<p>Use actual weights when available. Common figures are 6 lb per US gallon of avgas and 7.5 lb per US gallon of oil. Don’t add oil again if the record already includes it. <span class="src">PHAK 10</span></p>`,
      kdr: { k: "Multiply weight in pounds by arm in inches to get moment in pound-inches.", d: "Set a 20 lb bag at 40 inches. Predict the change in moment when its arm doubles.", r: "Equipment varies. Use your airplane’s recorded empty weight and moment instead of the handbook sample.", codes: ["PA.I.F.K2f"] } },
    { id: "calc", label: "Computing CG · 172SPHBUS-04 Fig 6-3", title: "Computing CG and plotting the envelope",
      body: `<p>Every loading must pass two tests: total weight within limits and CG inside the envelope. Moving a bag changes only the CG. If the airplane is 20 lb overweight, 20 lb has to come off.</p>
<p>The sample load starts at the 2,558 lb ramp limit. Burning 8 lb for start, taxi and runup leaves 2,550 lb at takeoff. Burn only 4 lb and you’re 4 lb over, so subtract only the fuel you’ll actually use.</p>`,
      viz: { type: "wb" },
      body2: `<p><strong>Build the Sample load.</strong> Start with a 1,642 lb empty airplane and a moment of 62,600 lb-in. Add 340 lb in front at 37 in, 310 lb in back at 73 in, 56 lb in baggage area A at 95 in and 35 gallons of avgas (210 lb) at 48 in. Add each weight times its arm to the empty moment. At the ramp that gives 2,558 lb and 113,210 lb-in.</p><p>Subtract the 8 lb used before takeoff and its moment of 8 × 48 = 384 lb-in. That leaves 2,550 lb and 112,826 lb-in. A [[moment index]] is a scaled moment. Here it’s moment ÷ 1,000, or 112.826. The 172S handbook rounds it to 112.8. Multiply 112.826 by 1,000 and divide by 2,550 lb. That puts the [[CG]] at <strong>44.25 inches</strong> aft of the datum. Use the unrounded numbers to check limits.</p>
<p>The front seats adjust between 34 and 46 in, and baggage area B sits at 123 in. <span class="src">172SPHBUS-04 · POH 6 · Figs 6-3, 6-5</span></p>
<p>Select <strong>Fuel burn</strong>. Start at 2,550 lb and 112,826 lb-in. Burning 24 gallons at 6 lb per gallon removes 144 lb at a 48 in arm, behind the CG. Landing weight is 2,406 lb. The remaining moment is 112,826 − (144 × 48) = 105,914 lb-in. Dividing by 2,406 puts the CG at 44.02 inches, slightly forward. Confirm both points lie inside the envelope.</p>
<h3>Read the two envelopes</h3><p>Both forward limits start 35 in aft of the datum at 1,950 lb or less. Follow the sloping boundary up as weight increases.</p>
<ul><li><strong>Normal</strong> reaches 41 in at 2,550 lb. The aft limit stays at 47.3 in. Maximum ramp weight is 2,558 lb. The [[maximum takeoff weight]] and the landing limit are both 2,550 lb. Baggage limits are 120 lb in A, 50 lb in B and 120 lb combined.</li><li><strong>Utility</strong> reaches 37.5 in at 2,200 lb. The aft limit stays at 40.5 in. Maximum ramp weight is 2,208 lb. Both takeoff and landing are limited to 2,200 lb. Leave the rear seat and both baggage areas empty.</li></ul><span class="src">172SPHBUS-04 pp. 2-8, 2-9, Fig 6-8</span>
<p><strong>Watch the scale.</strong> FAA Figures 32 and 33 use another airplane and divide moments by <strong>100</strong>. A 150 lb rear passenger at 121 in adds 18,150 lb-in. The table rounds 181.5 to 182. Sum the table entries, find the loaded weight row in Figure 33 and compare your total with both limits. <span class="src">FAA-CT-8080-2H Figures 32 and 33</span></p>`,
      kdr: { k: "A short taxi can leave you within the ramp limit but overweight for takeoff.", d: "You start at 2,558 lb on the ramp and burn 6 lb before takeoff. Does takeoff weight meet the 2,550 lb limit?", r: "Fuel burn can move the CG outside the envelope. Check the loading through landing.", codes: ["PA.I.F.S1", "PA.I.F.K2f"] } },
    { id: "shift", label: "Moving weight · PHAK 10", title: "Shifting, adding and removing weight",
      body: `<p><strong>Moving a load?</strong> Multiply the weight you move by the distance it travels. Divide by the airplane’s loaded weight, which already includes that load. The CG moves in the same direction. In an 8,000 lb airplane, move 100 lb of cargo 120 inches aft. The CG shifts (100 × 120) ÷ 8,000 = 1.5 inches aft. <span class="src">PHAK 10</span></p>
<h4>What if two passengers swap seats?</h4>
<details class="worked"><summary>Compare the front and back seats</summary><p>Equal weights? Each seat still carries the same load, so the moments stay the same. Now put a 180 lb passenger in front and a 140 lb passenger 36 in farther aft. Predict the direction before you swap them.</p><p>After the swap, the back seat carries 40 lb more and the front seat 40 lb less. That’s like moving 40 lb aft by 36 in. The moment increases by 1,440 lb-in. In a 2,000 lb airplane that moves the CG <strong>0.72 in aft</strong>. Check the new loading against the limits. <span class="src">PHAK 10</span></p></details>
<p><strong>Adding or removing a load.</strong> Add or subtract both its weight and its moment. Divide the new total moment by the <strong>new</strong> total weight. For example, a 2,000 lb airplane balances at 42 in. Adding 50 lb at station 100 gives (84,000 + 5,000) ÷ 2,050 = 43.41 in. Removing the bag would bring the CG back to 42 in.</p>
<p><strong>Maximum zero fuel weight</strong> is a separate limit on some airplanes. Subtract the weight of usable fuel from loaded weight and compare the result with that limit if published. Suppose the limit is 2,100 lb. At 2,310 lb with 180 lb usable fuel you’re 30 lb over. Leave 30 lb of fuel behind and 2,280 − 150 still gives 2,130 lb. Reduce payload and recheck. <span class="src">PHAK 10</span></p>`,
      viz: [{ type: "worked", opts: { example: "gl5/shift" } }, { type: "seat-swap" }],
      kdr: { k: "If a bag accounts for 1% of the loaded weight, the CG follows it 1% of the way.", d: "A bag accounts for 1% of the loaded weight. If you move it 50 inches forward, how far does the CG shift?", r: "Adding a bag changes both weight and moment. Use the new totals to find the CG.", codes: ["PA.I.F.S1", "PA.I.F.K2e", "PA.I.F.K2f"] } },
    { id: "effects", label: "Effects of loading · PHAK 10", title: "Effects of weight and CG on performance",
      body: `<p>An overweight airplane needs more runway, climbs less steeply, cruises slower and stalls at a higher speed. Its range, ceiling and maneuverability suffer too. Below maximum weight, <strong>where the load sits</strong> matters, for the reasons in <a href="/lesson/gl3/stab">stability</a>. <span class="src">PHAK 10</span></p>
<ul><li><strong>Too far forward.</strong> The tail pushes down harder and the wing carries that extra load. The higher angle of attack adds drag, so <strong>cruise speed drops</strong> and stall speed rises. Elevator forces get heavier, and you may run out of elevator trying to raise the nose in the flare.</li>
<li><strong>Too far aft.</strong> Less tail downforce means less drag, a <strong>faster cruise</strong> and a slightly lower stall speed. The price is stability. Control forces feel light, and you may lack the nose-down authority to recover from a stall or spin. <span class="src">PHAK 5, 10</span></li>
<li><strong>[[Lateral balance]].</strong> A much fuller tank on one side makes that wing heavy. Holding aileron against it adds drag.</li></ul>
<p><strong>Compartment limits</strong> apply even with a good CG. Suppose an airplane allows 90 lb in the forward bin, 40 lb in the rear and 100 lb combined. Loads of 75 and 35 lb pass separately but exceed the combined limit by 10 lb.</p>
<p>Burning fuel moves the CG away from the tank. A tank ahead of the CG shifts it <em>aft</em>, and a tank behind shifts it forward. Compute the landing CG before you take off. <span class="src">PHAK 10</span></p>`,
      viz: { type: "experiment", opts: { id: "moment" } },
      kdr: { k: "If the CG is too far forward, the elevator may lack the authority to flare.", d: "Your CG is at 42 in. You have tanks at 30 in and 60 in. Burning fuel from which tank shifts the CG aft?", r: "With the CG too far aft, you may struggle to lower the nose during stall recovery.", codes: ["PA.I.F.K2e"] } },
    { id: "da", label: "Density altitude · PHAK 11", title: "Using density altitude in planning",
      body: `<p>Apply the <a href="/lesson/wx4/da">density altitude calculation</a> to a departure from a 3,600 ft airport. The altimeter setting is 29.52 inHg and it’s 30 °C.</p>
<p><strong>Start with pressure.</strong> The setting is 0.40 inHg below 29.92, so add 400 ft for a [[pressure altitude]] of <strong>4,000 ft</strong>. Low pressure has already made the field act higher.</p>
<p><strong>Then use the temperature.</strong> Standard temperature at 4,000 ft is about 7 °C, so today is 23 °C warm. The chart puts [[density altitude]] near <strong>6,590 ft</strong>. The 120 ft shortcut gives 4,000 + 23 × 120 = 6,760 ft. <span class="src">PHAK 4, 11 · FAA Instrument Flying Handbook, Ch 4</span></p>`,
      body2: `<h3>Carry it into the takeoff table</h3>
<p>Enter <strong>4,000 ft and 30 °C</strong>. The 2,550 lb 172S needs 2,685 ft to clear 50 ft. Leave in the morning at 10 °C, when density altitude is about 4,340 ft, and it needs 2,295 ft. Waiting for cooler air saves 390 ft. <span class="src">172SPHAUS-04 Fig 5-5</span></p>
<p>Entering density altitude in the pressure altitude column would count the heat twice. At 7,000 ft and 30 °C the table shows 3,730 ft, more than 1,000 ft too much.</p>
<h3>Reading the FAA chart</h3>
<p>On <a href="/figures/8">FAA Figure 8</a>, use the signed correction from its table whenever a question refers to the figure. For a 3,515 ft field at 29.4 inHg, add 485 ft to get 4,000 ft. Go up from the outside temperature to the pressure altitude line, then left to density altitude. A plotted reading can differ slightly from a calculation.</p>
<p>The chart assumes dry air, so humidity makes performance a little worse. Pressure altitude is measured from the standard datum plane, the level where pressure is 29.92 inHg, which can sit above or below sea level. <span class="src">PHAK 4, 11</span></p>`,
      viz: { type: "densalt", opts:{chart:true,start:{elev:3600,alt:29.52,t:30}} },
      kdr: { k: "To estimate density altitude in dry air, add 120 ft to pressure altitude per degree Celsius above standard.", d: "Try 3,000 ft pressure altitude and 5 °C above standard. Expect roughly 3,600 ft.", r: "Entering density altitude alongside temperature in the 172S takeoff table counts the heat twice.", codes: ["PA.I.F.K2a"] } },
    { id: "perf", label: "Takeoff and landing · 172SPHAUS-04 Figs 5-5, 5-11", title: "Takeoff and landing distance",
      body: `<p>Takeoff and landing performance tables give two distances: the ground roll and the total over a 50 ft obstacle. Suppose you have 1,900 ft to land a 2,550 lb 172S at 3,000 ft pressure altitude and 20 °C, in calm wind on dry pavement.</p>
<p>The ground roll is only 655 ft, but that starts <strong>after touchdown</strong>.</p>`,
      viz: [{ type: "perf" }, {type:"landing-length"}],
      body2: `<p><strong>Keep track of the starting point.</strong> With full flaps, the table gives 1,460 ft from 50 ft to a stop, including the 655 ft roll. With the flaps up, add 9 KIAS to the 61 KIAS approach speed and 35% to the distances. That makes 1,971 ft total. You are 71 ft short even before adding a safety margin. <span class="src">172SPHAUS-04 Fig 5-11</span></p>
<p><strong>How much runway can you count on?</strong> The aircraft handbook tells you how much you need. Look up the <strong>declared distances</strong> for your runway end in the Chart Supplement. For landing, compare your plan with the published <strong>landing distance available</strong> ([[LDA]]). It can be shorter than the pavement beyond the threshold. If no declared distances are published, use the runway’s physical length, minus any threshold displacement for landing. <strong>[[ASDA]]</strong>, accelerate-stop distance available, applies to a rejected takeoff. Apply any changes in current NOTAMs. <span class="src">AIM 4-3-6</span></p>
<p><strong>Tables assume specific conditions.</strong> This handbook uses an airplane and engine in good condition. Match weight, configuration, technique, pressure altitude and outside temperature. The starting figures here assume calm wind and a dry, paved, level runway. The landing chart calls for maximum braking. A late touchdown or gentler braking uses up more pavement. <span class="src">172SPHAUS-04 p. 5-3, Fig 5-11 · ACS PA.I.F.R3</span></p>
<p><strong>Do the book numbers include the trees?</strong> The takeoff ground roll ends at liftoff. The total distance includes the climb to the stated height. Compare it with the distance to the obstacle, and check for higher terrain or obstacles beyond it.</p>
<p><strong>Read each note.</strong> For takeoff at 2,000 ft pressure altitude and 20 °C the 2,550 lb chart shows 1,195 ft of roll and 2,035 ft to clear 50 ft. A 9 kt headwind reduces both distances by 10%. A tailwind adds 10% for every 2 kt, up to the chart’s 10 kt tailwind limit. On dry grass, add 15% of ground roll for takeoff or 45% of ground roll for landing. The notes don’t cover standing water. <span class="src">172SPHAUS-04 Figs 5-5, 5-11</span></p>
<p><strong>Before every flight</strong> the pilot in command must review all available information for the flight, including runway lengths at the airports to be used and takeoff and landing distance data. If the airplane requires an approved flight manual containing those distances, use that manual’s data. Otherwise use reliable information for the airplane at the expected field elevation, runway slope, weight, wind and temperature. For any flight under instrument flight rules or beyond the vicinity of an airport, also review weather, fuel requirements, alternatives and known air traffic delays. <span class="src">14 CFR 91.103</span></p>`,
      kdr: { k: "For a 50 ft threshold crossing, compare total landing distance plus your margin with the published landing distance available.", d: "With 1,460 ft total and 655 ft of roll, how much runway passes before touchdown?", r: "The 172S short-field table assumes maximum braking. Gentler braking takes more runway.", codes: ["PA.I.F.S2", "PA.I.F.R3", "PA.I.F.K1", "PA.I.F.R1"] } },
    { id: "scn", label: "Flight decisions", title: "Weight and performance decisions",
      body: `<p>A heavier load, a hot afternoon and a grass runway each change the calculation.</p>`,
      viz: { type: "scenario", opts: { set: "gl5" } },
      kdr: { k: "Before cutting fuel to save weight, allow for the trip, reserves and a margin.", d: "Can 5 spare US gallons of avgas save 36 lb? At 6 lb per gallon, you’re 6 lb short.", r: "Reaching 50 ft by the runway end doesn’t guarantee clearance over rising terrain beyond it.", codes: ["PA.I.F.R1", "PA.I.F.R2", "PA.I.F.R3", "PA.IV.C.R1"] } },
  ],
};

export const reasoning = {
  "tochart": {
    question: "You’ve followed the line for temperature, weight and wind. Did you just find where the wheels leave the runway or where the airplane clears a 50 ft obstacle?",
    why: "It depends on the last panel. On this practice chart the result already includes the climb to 50 ft. FAA Figure 40 has a separate obstacle panel, and its zero-height edge gives the ground roll.",
    change: "You get 1,375 ft of roll and 2,300 ft total. There is a 50 ft tree line 2,000 ft from brake release. Can you count on the 625 ft past liftoff to climb clear?",
    answer: "No. You need 925 ft beyond liftoff in this example. The 625 ft remaining leaves you 300 ft short of the distance needed, before any safety margin.",
    find: "nomograph,takeoff graph,reference line,guide line,obstacle panel,ground roll,total distance over 50 ft,Figure 40,obstacle clearance,takeoff distance over trees,POH performance numbers",
    source: "PHAK 11 · FAA-CT-8080-2H Fig 40",
  },
  "runway/2": {
    question: "You crab into the wind on final. Which angle tells you how much wind blows across the pavement?",
    why: "The angle between the runway and the direction the wind comes from. Crabbing points the nose closer to the wind, and that smaller angle would understate the crosswind.",
    change: "A 15 kt wind shifts from 30° right of the runway heading to 30° left. How does the crosswind component change?",
    answer: "It switches sides. Half the wind speed is still 7.5 kt. You need the correction in the other direction.",
    find: "wind angle runway vs nose,crabbed approach,which crosswind component,headwind,track vs heading,angle from nose",
    source: "PHAK 11 · AFH 9"
  },
  "runway": {
    initial: 2,
    question: "A landing chart gives 810 ft of ground roll. What part of the landing distance is missing from that figure?",
    why: "The distance flown from 50 ft down to touchdown. In this example the total is 1,460 ft, so 650 ft passes before the wheels touch. Compare the total with the runway available.",
    change: "The runway rises 60 ft in 2,000 ft. How does that slope affect your landing roll, and can you shorten the chart figure by 3%?",
    answer: "The uphill slope shortens the roll, but 3% only describes the gradient. It gives no percentage adjustment to the chart. Use performance data for that slope.",
    find: "runway slope,gradient,uphill downhill,grass runway,wet runway,hydroplaning,headwind component,takeoff roll,landing roll,choosing a runway,divert to a longer runway,runway into the wind",
    source: "PHAK 11 · 14 CFR 91.103",
  },
  "perf/2": {
    question: "Runway 9 has 3,100 ft of pavement past its threshold but only 2,900 ft of published landing distance available. Why is that too short for a plan needing 3,000 ft?",
    why: "You may count only the published 2,900 ft, which is 100 ft short of your plan. Airport design requirements can reduce the usable length, and that limit isn’t painted on the runway.",
    change: "Your landing plan requires 3,000 ft. Runway 27 has 3,600 ft of published landing distance available. What margin would you have if performance stays the same?",
    answer: "600 ft. Before switching, recheck wind, obstacles and performance for the new direction.",
    find: "declared distances,landing distance available,LDA,runway end,takeoff run available,TORA,Chart Supplement,displaced threshold,runway safety area",
    source: "AIM 4-3-6",
  },
  "perf": {
    initial: {mode:"ld",pa:3000,t:20,rwy:1900}, lessonStart: true,
    question: "A 172S landing needs 655 ft of ground roll. How much of a 1,900 ft strip is left if you cross the threshold at 50 ft?",
    why: "440 ft. The ground roll starts at touchdown, and from 50 ft the full-flap total is 1,460 ft. With flaps up it grows to 1,971 ft, which is 71 ft too long. Plan with the total distance, then add a safety margin.",
    change: "Your personal rule adds 20% to the required takeoff distance. One runway offers 2,100 ft and needs 1,832 ft. Another offers 2,300 ft and needs 2,442 ft. Does either meet your rule?",
    answer: "No. The 2,300 ft runway is short before any margin. For the other runway multiply 1,832 by 1.20 and round up to 2,199 ft. The 2,100 ft runway falls 99 ft short of your personal minimum. Delay or change the plan.",
    find: "short field,wind components,runway available,tailwind vs headwind,runway performance,personal minimums",
    source: "PHAK 11 · 172SPHAUS-04 Figs 5-5, 5-11",
  },
  "cruise": {
    question: "Which speed keeps a propeller airplane aloft longest, and which carries it farthest on the same fuel?",
    why: "Least power for time, least drag for distance. Fuel flow roughly follows power required, so endurance peaks near minimum power. Flying a bit faster, near minimum drag, covers more miles per gallon in still air.",
    change: "You slow below the speed for minimum power in level flight. Can you hold altitude on still less power?",
    answer: "No. Induced drag now outweighs the drop in speed, so power required rises again.",
    find: "range and endurance,least drag,power required curve,minimum power,reversed command,back side,power curve",
    source: "PHAK 5, 11",
  },
  "cruise/2": {
    question: "At 6,000 ft, 2,200 RPM burns the least fuel per hour. Why can 2,400 RPM go farther per gallon into a 40 kt headwind?",
    why: "Going faster spends less time fighting the wind on each mile. Divide groundspeed by fuel flow: 54 ÷ 6.7 gives 8.06 NM/gal at 2,200 RPM, and 68 ÷ 8.2 gives 8.29 at 2,400 RPM.",
    change: "At 6,000 ft pressure altitude and 20 °C below standard, 2,600 RPM gives 78% power. The 172S handbook limits recommended lean cruise to 75%. Why leave miles per gallon blank for that row?",
    answer: "The row shows 78% power. This handbook limits recommended lean cruise to 75%. The higher entry is there for interpolation. Using its lean fuel figure to plan a full-rich operation would be misleading.",
    find: "cruise performance table,MCP,percent power,headwind range,ground miles per gallon,lean mixture,normal cruise,per engine,Figure 35",
    source: "172SPHAUS-04 p. 4-34, Fig 5-8",
  },
  "stallchart": {
    initial: {bank:60}, lessonStart: true,
    question: "At 60° bank with flaps up, why does the chart show 75 KCAS when the wings-level figure is only 53?",
    why: "Holding altitude in a 60° turn doubles the load. Calibrated stall speed grows with the square root of load factor, so 53 × 1.41 gives about 75 KCAS.",
    change: "A 172S in a 60° level turn has a 2 G stall speed of 75 KCAS. In the model you keep 60° of bank but ease to 1 G. Can you hold altitude? Does that stall speed still apply?",
    answer: "No to both. Only half the weight is supported, so the airplane accelerates downward, and stall speed drops back to 53 KCAS.",
    find: "stall speed chart,accelerated stall,forward CG,load factor,KIAS versus KCAS,angle of bank,minimum steady flight speed",
    source: "PHAK 5 · 172SPHAUS-04 Fig 5-3",
  },
  "da": {
    question: "At a 3,600 ft airport the altimeter reads 29.52 inHg, it’s 30 °C and density altitude is about 6,590 ft. Which two values go into the 172S takeoff table?",
    why: "4,000 ft pressure altitude and 30 °C. The setting is 0.40 inHg below 29.92, so add 400 ft to field elevation. The table handles temperature itself, so entering density altitude would count the heat twice.",
    change: "A friend says you should use a lower indicated liftoff speed on a cool morning than on a hot afternoon. With weight and configuration unchanged, what actually changes?",
    answer: "True airspeed and engine power change. Keep the same indicated target. In denser air you reach it at a lower true airspeed, and the engine has more power.",
    find: "double correction,density altitude chart,standard temperature,high hot humid,pressure correction,altimeter setting conversion,FAA figure 8",
    source: "PHAK 4, 11 · FAA Figure 8",
  },
  "speeds": {
    question: "Two airplanes start climbing together. One reaches a fence a mile away first. Does that tell you which one will clear the fence by more?",
    why: "No. The slower airplane is 75 ft higher at the fence. At 60 kt it has a full minute to climb and gains 600 ft. At 80 kt the trip takes 45 seconds, so even 700 ft/min gives only 525 ft.",
    change: "Now look at both airplanes after one minute. Which one is higher? Which one went farther?",
    answer: "Now the faster airplane is 100 ft higher. It’s also about a third of a nautical mile past the fence. That’s the difference between gaining the most height in a minute and gaining it in a mile.",
    find: "best angle,best rate,excess thrust,excess power,climb gradient,Vx vs Vy,best climb speed to clear an obstacle,clearing trees",
    source: "PHAK 11 · 172SPHAUS-04 p. 4-5",
  },
  "speeds/2": {
    question: "If your airport is already at 2,000 ft pressure altitude, why does using the whole 6,000 ft row overstate climb fuel?",
    why: "Because each row totals the whole climb from sea level. The first 2,000 ft account for 0.8 of the 2.2 gal. Subtract that before correcting for temperature.",
    change: "A standard-day climb from 4,000 to 6,000 ft uses 0.7 gal. Your 172S chart lists 1.4 gal separately for start, taxi and takeoff. How much fuel should you budget through the top of the climb?",
    answer: "2.1 gal. Add the separate 1.4 gal for start, taxi and takeoff, which apply however short the climb is.",
    find: "fuel to climb,top of climb,time to climb,climb performance chart,Figure 5-7,climb allowance,climb distance",
    source: "172SPHAUS-04 Fig 5-7",
  },
  "terms": {
    initial: {arm:100},
    question: "You slide a 15 lb bag 60 inches toward the tail of this 2,000 lb airplane. How far does the CG move?",
    why: "Only 0.45 inch aft. The bag is 0.75% of the total weight, so the center of gravity moves 0.75% of the distance. The move added 900 lb-in of moment without adding weight.",
    change: "You move a 15 lb bag from station 37 to 95, measured in inches. The airplane weighs 2,175 lb including the bag. How far does the CG move?",
    answer: "The arm increases by 58 in. The moment change is 15 × 58 = 870 lb-in. Divide by 2,175 lb for a shift of 0.40 in aft.",
    find: "moment,moments,moment arm,weight distribution,weight and balance,weight times arm,leverage,moving a bag,change arm,center of gravity,calculate moment,arm and moment,calculate center of gravity,moment formula,moment units,pound inches,lb in,measure moment",
    source: "PHAK 10",
  },
  "calc": {
    initial: {taxiLb:4},
    question: "Your 172S weighs 2,558 lb on the ramp, before you start and taxi. That’s within the ramp limit. Why check the weight again for takeoff?",
    why: "Because the takeoff limit is lower than the ramp limit. At 2,558 lb on the ramp you’re counting on burning 8 lb before takeoff to reach 2,550 lb. Burn only 4 lb and you take off 4 lb overweight.",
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
    why: "Because only one of the changes adds weight. Your bag just moved, so divide the change in moment by the original weight. Your friend’s bag is new weight, so recalculate total moment and divide by the new total weight.",
    change: "A mechanic removes a 15 lb item mounted 8 in ahead of the datum. How do total weight and moment change?",
    answer: "Weight drops 15 lb. Subtracting a negative moment increases total moment by 120 lb-in. On an airplane with the CG behind the datum, this removal shifts the CG aft. Update the records and check loading.",
    find: "adding weight,removing weight,shifting weight,weight shift,negative arm,new total weight",
    source: "PHAK 10",
  },
  "shift/2": {
    question: "Two passengers trade seats before the flight. Why could the CG stay exactly where it was?",
    why: "They weigh the same. Each station carries the same load as before, so total moment doesn’t change. If their weights differ, the CG follows the heavier passenger.",
    change: "Two passengers in a 2,000 lb airplane swap seats 36 in apart. The heavier passenger moves forward and weighs 20 lb more than the other. How far does the CG move?",
    answer: "That removes 20 × 36 = 720 lb-in. Divide by the unchanged 2,000 lb and the CG moves 0.36 in forward. Check the new point against the limits.",
    find: "swap seats,passenger seating,front and rear seats,back seat,move passengers,swap passengers,seat change and CG",
    source: "PHAK 10",
  },
  "effects": {
    question: "Why can using fuel move the airplane outside its CG limits while the weight goes down?",
    why: "Burning fuel moves the CG away from the tank. Here the tank sits behind the CG, so the CG slides forward past the limit. A tank ahead of the CG would move it aft.",
    change: "If you burn fuel from a tank exactly at the starting CG and nothing else moves, what happens to the balance point?",
    answer: "The weight drops while the CG stays at the same arm. The fuel takes away moment and weight in the same proportion. Still check the limits at the new weight.",
    find: "fuel burn,landing CG,aft limit,elevator authority,lateral balance",
    source: "PHAK 10",
  },
};
