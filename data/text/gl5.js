// GL5 lesson text
export default {
  sections: [
    { id: "terms", label: "Weight & balance terms · PHAK 10", title: "Weight distribution, arm and moment",
      body: `<p>Slide a 15 lb bag toward the tail. The airplane weighs exactly as much as before. Why does it balance farther aft?</p>
<p>Think of a seesaw. A weight farther out has more leverage. Its <strong>[[moment]]</strong> measures that turning effect. Multiply the weight by its <strong>[[arm]]</strong>, the horizontal distance from the manufacturer’s reference plane, the [[datum]]. Divide total moment by total weight to find the [[center of gravity]] (CG). <span class="src">PHAK 10</span></p>
<p>In this 172S the datum is at the lower front face of the firewall. A station number gives the arm in inches. Aft arms are positive. A load ahead of the datum contributes a negative moment. For example, 10 lb at −20 in gives −200 lb-in. <span class="src">POH 2, 6</span></p>
<p><strong>Follow the bag.</strong> At station 37 its moment is 15 × 37 = 555 lb-in. At station 95 it’s 15 × 95 = 1,425 lb-in. That adds 870 lb-in of moment. If the loaded airplane weighs 2,175 lb including the bag, the CG moves <strong>870 ÷ 2,175 = 0.40 in aft</strong>. Only the [[weight distribution]] changed.</p>
<p><strong>Try it aloud.</strong> Move a 20 lb bag 30 inches forward in a 2,000 lb airplane. What happens to total weight, total moment and CG?</p>
<details class="worked"><summary>Check your reasoning</summary><p>Weight stays at 2,000 lb. With aft positive, the change in moment is 20 × (−30) = −600 lb-in. Divide by 2,000 lb. The CG moves 0.30 inches forward. Check the new loading against the airplane’s limits.</p></details>`,
      viz: { type: "arm", after: "p:nth-of-type(2)" },
      body2: `<h3>What can you carry?</h3>
<ul><li><strong>Standard empty weight</strong> includes the airframe, engine, fixed equipment, unusable fuel, hydraulic fluid and full oil.</li><li><strong>[[Basic empty weight]]</strong> adds installed optional equipment. Start with your airplane’s current weight and balance record.</li><li><strong>[[Useful load]]</strong> is the applicable maximum weight minus basic empty weight. In this trainer that allowance covers [[payload]] (people, baggage and cargo) plus usable fuel.</li></ul>
<p><strong>Could the floor be overloaded even with a good CG?</strong> A crate weighing 60 lb spread evenly over 2 sq ft puts 30 lb on each square foot. With half the contact area the pressure doubles. Check the compartment limit, any published [[floor load limit]] and how you’ll secure the load.</p>
<p>Use actual weights when available. Standard figures include 6 lb per US gallon of avgas and 7.5 lb per US gallon of oil. Count the oil only once. <span class="src">PHAK 10</span></p>`,
      kdr: { k: "Datum, arm, moment, CG; empty weight terms; useful load.", d: "Find your airplane's actual empty weight and moment in its records.", r: "Using a sample airplane's numbers instead of your own.", codes: ["PA.I.F.K2f"] } },
    { id: "calc", label: "Computing CG · POH 6", title: "Computing CG and plotting the envelope",
      body: `<p>You’re just inside the limits when someone arrives with another 20 lb bag. Select <strong>Extra bag</strong>. Can you fix the load without cutting fuel? Then try <strong>Utility</strong>. A point inside the dashed line is only part of the check.</p>`,
      viz: { type: "wb" },
      body2: `<p><strong>Follow one load.</strong> Select Sample and open the worksheet. Ramp weight is 2,558 lb. Allow 8 lb for start, taxi and runup to get 2,550 lb at takeoff. A [[moment index]] is a scaled moment. Look for the divisor on the chart. Here the heading says moment ÷ 1,000, so multiply the index by 1,000 before dividing by weight. The worksheet shows 112.826. Divide 112,826 lb-in by 2,550 lb to get <strong>44.25 inches</strong> aft of the datum. Select Fuel burn to see the CG move forward as you use fuel behind it. <span class="src">C172S POH 6</span></p>
<p>Our 172S example uses arms of 37 in in front (adjustable from 34 to 46) and 73 in in back. Baggage A is at 95 in, B at 123 in and fuel at 48 in. Use the actual loading positions when they differ. <span class="src">C172S POH 6</span></p>
<h3>Read the two envelopes</h3><p>Both forward limits start 35 in aft of the datum at 1,950 lb or less. Follow the sloping boundary up as weight increases.</p>
<ul><li><strong>Normal</strong> reaches 41 in at 2,550 lb. The aft limit stays at 47.3 in. Maximum ramp weight is 2,558 lb. Both takeoff and landing are limited to 2,550 lb. Baggage limits are 120 lb in A, 50 lb in B and 120 lb combined.</li><li><strong>Utility</strong> reaches 37.5 in at 2,200 lb. The aft limit stays at 40.5 in. Maximum ramp weight is 2,208 lb. Both takeoff and landing are limited to 2,200 lb. Leave the rear seat and both baggage areas empty.</li></ul><span class="src">C172S POH 2</span>`,
      kdr: { k: "How to compute weight, moment and CG and read the envelope.", d: "Compute W&B before every flight, including the landing CG.", r: "Mental math and 'it's always fine' with full seats and baggage.", codes: ["PA.I.F.S1"] } },
    { id: "shift", label: "Moving weight · PHAK 10", title: "Move weight, move CG",
      body: `<p><strong>Moving a load?</strong> Multiply weight moved by distance moved and divide by total airplane weight. The CG moves in the same direction. Moving 100 lb back 120 in in an 8,000 lb airplane shifts its CG 1.5 in aft. <span class="src">PHAK 10</span></p>
<p><strong>Adding or removing a load?</strong> Add or subtract both its weight and its moment. Divide the new total moment by the <strong>new</strong> total weight. Adding a bag behind the CG pulls the balance point aft. Removing it shifts the CG forward.</p>
<p>Secure each load and check station limits, total weight and the CG envelope at takeoff and landing. Check intermediate fuel states when the fuel sequence matters. Keep the fuel you need for the flight and reserves.</p>
<p><strong>Maximum zero fuel weight</strong> is a separate limit on some airplanes. Subtract usable fuel from loaded weight and compare with that limit if published. If you’re 30 lb over, removing 30 lb of fuel leaves you just as far over. Reduce payload. <span class="src">PHAK 10</span></p>`,
      viz: { type: "worked", opts: { example: "gl5/shift" } },
      kdr: { k: "Weight-shift and weight-change formulas.", d: "Correct an out-of-CG loading.", r: "Fixing weight by burning fuel you will need.", codes: ["PA.I.F.S1"] } },
    { id: "effects", label: "Effects of loading · PHAK 10", title: "Effects of weight and CG on performance",
      body: `<p>An overweight airplane needs more runway, climbs less steeply and stalls at a higher speed. Its range, ceiling and maneuverability can all suffer. Even below maximum weight, <strong>where you put the load</strong> matters. <span class="src">PHAK 10</span></p>
<ul><li><strong>Too far forward.</strong> Heavier elevator forces and a higher stall speed can come with too little elevator authority to raise the nose in the flare.</li>
<li><strong>Too far aft.</strong> Less pitch stability and too little nose-down authority can make stall recovery impossible.</li>
<li><strong>[[Lateral balance]].</strong> A much fuller tank on one side can make that wing feel heavy. Holding aileron to compensate adds drag. Check the fuel balance and follow the airplane’s tank selection procedures and imbalance limits.</li></ul>`,
      kdr: { k: "Effects of overweight and CG position.", d: "Leave weight behind when performance is marginal.", r: "Overweight takeoffs at high density altitude.", codes: ["PA.I.F.K2e"] } },
    { id: "da", label: "Density altitude · PHAK 4, 11", title: "Density altitude",
      body: `<p>[[Pressure altitude]] is the altitude in the standard atmosphere for the pressure you have: set 29.92 in the altimeter, or add about 1,000 ft for each inch the setting is below 29.92. [[Density altitude]] is pressure altitude corrected for nonstandard temperature. <span class="src">PHAK 4, 11</span></p>
<p>Standard temperature is 15 °C at sea level and falls about 2 °C per 1,000 ft. Warmer than standard, the air is thinner and density altitude rises. Humidity lowers density a little more.</p>
<p>A <strong>density altitude chart</strong> does this graphically: correct the field elevation to pressure altitude using the altimeter setting, then enter the chart at the outside air temperature, go up to your pressure altitude line, and read density altitude across. <span class="src">PHAK 11</span></p>`,
      viz: { type: "densalt" },
      kdr: { k: "Pressure and density altitude; their effect on performance.", d: "Compute pressure altitude before using the POH tables.", r: "Hot, high and heavy takeoffs.", codes: ["PA.I.F.K2a"] } },
    { id: "perf", label: "Takeoff and landing · POH 5", title: "Takeoff and landing distance",
      body: `<p>The POH tables give the ground roll and the distance to clear a 50 ft obstacle for pressure altitude and temperature at maximum weight. Their notes adjust for wind and surface. Try a hot day at a high field, then add a tailwind.</p>`,
      viz: { type: "perf" },
      body2: `<p>Tables assume the technique in the POH, a new airplane, and a paved, level, dry runway. Slope, wet grass, soft ground, a tired engine or a late rotation all add distance that the chart does not show. Many instructors teach a personal margin on top of the book number. <span class="src">PHAK 11 · ACS PA.I.F.R3</span></p>
<p><strong>14 CFR 91.103, preflight action</strong>: before every flight you must become familiar with all available information, including runway lengths at the airports you'll use and takeoff and landing distance data. For IFR or a flight outside the vicinity of an airport, that also includes weather reports and forecasts, fuel requirements, alternatives if the flight can't be completed as planned, and known ATC traffic delays. <span class="src">14 CFR 91.103</span></p>`,
      kdr: { k: "Using performance tables and their notes.", d: "Compute takeoff and landing distance for the conditions.", r: "Differences between calculated and actual performance.", codes: ["PA.I.F.S2", "PA.I.F.R3"] } },
    { id: "scn", label: "Flight decisions", title: "Will the numbers work today?",
      body: `<p>A heavier load, a hot afternoon and a grass runway each change the calculation.</p>`,
      viz: { type: "scenario", opts: { set: "gl5" } },
      kdr: { k: "Weight, balance and performance decisions.", d: "Stay within weight and CG; correct performance for altitude, temperature and surface.", r: "Calculated versus actual performance.", codes: ["PA.I.F.R1", "PA.I.F.R2", "PA.I.F.R3", "PA.IV.C.R1"] } },
  ],
};
