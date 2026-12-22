export default {
  sections: [
    { id: "da", label: "Density altitude · PHAK 4", title: "Density altitude",
      body: `<p>The altimeter says 5,000 ft, but the airplane performs as though it were over 7,500 ft up. Which height belongs in your takeoff chart?</p>
<p><strong>Start with pressure.</strong> On the ground, set 29.92 inHg to read [[pressure altitude]], then restore and verify the proper local setting. For an estimate, add about 1,000 ft per inch the setting is below 29.92. Subtract for higher settings. At 5,000 ft with 30.10, subtract about 180 ft to get 4,820 ft. <span class="src">PHAK 4, 8</span></p>
<p><strong>Then check temperature.</strong> [[Density altitude]] is the height in the standard atmosphere with this air density. Estimate it by correcting pressure altitude for nonstandard temperature. Standard air starts at 15 °C and cools about 2 °C per 1,000 ft. At 4,820 ft, standard is about 5 °C. At 30 °C you have much thinner air and a much higher density altitude. A chart asking for pressure altitude and temperature uses those two inputs directly. <span class="src">PHAK 4, 11</span></p>`,
      viz: [{ type: "densalt" },{type:"air-mile"}],
      body2: `<p><strong>Same indicated speed.</strong> Two airplanes fly at 65 [[KIAS]] in calm air. The indicator responds to the difference between pitot and static pressure. In thinner air you need more speed through the air to get the same reading. With no wind that extra [[true airspeed|TAS]] shows up as more distance over the ground.</p>
<p><strong>Which airplane will cross the river first?</strong> Predict, then fly both for 10 seconds. Try sea level, dry air and 15 °C to get a tie. Change just the temperature to 0 °C. Can you explain why the lead switches?</p>
<p><strong>What about a humid day?</strong> At the same temperature and pressure, water vapor replaces heavier molecules. That lowers density a little more. The first chart assumes dry air. The second lets you change [[relative humidity]]. <span class="src">PHAK 4, 8, 11</span></p>`,
      kdr: { k: "Atmospheric conditions and performance.", d: "Compute density altitude.", r: "Hot, high and heavy.", codes: ["PA.I.F.K2a", "PA.IV.A.K1"] } },
    { id: "eff", label: "Performance · PHAK 11; POH 5", title: "Density altitude and performance",
      body: `<p>At high density altitude you need more true airspeed to reach the same indicated speed. In calm air that’s more speed across the ground. At the same time a normally aspirated engine takes in less oxygen per stroke and the propeller has less air mass to push. You need <strong>more speed with less thrust</strong>. Expect a longer roll and a weaker climb. <span class="src">PHAK 11</span></p>
<p><strong>Try a cool morning and a hot afternoon.</strong> At 5,000 ft pressure altitude and 10 °C, a short-field takeoff in this example needs 2,545 ft to clear 50 ft. At 30 °C the total becomes 2,975 ft. A 3,000 ft runway leaves just 25 ft before any safety allowance. Choose a longer runway, reduce weight within balance limits, or wait for cooler conditions and recalculate.</p>
<p>Use the correct aircraft’s handbook, weight and configuration. Follow the mixture instructions and apply wind and surface notes. <span class="src">C172S POH 4, 5</span></p>`,
      body2: `<p><strong>Will you outclimb the ridge?</strong> Your climb rate tells you what happens in a minute. Terrain makes you ask what happens in a mile. Divide the rate in ft/min by the groundspeed in NM/min to find your [[climb gradient]].</p>
<p>At 500 ft/min and 60 kt groundspeed, you cover 1 NM each minute. That gives 500 ft per NM. With a tailwind giving 75 kt groundspeed you cover 1¼ NM each minute, so the gain drops to 400 ft per NM. That just reaches the height of an 800 ft ridge two miles ahead. There’s no clearance.</p>
<p>This example starts in a steady climb. Account for takeoff distance, acceleration, turns and sinking air. Leave room for error and a route away from rising terrain. Verify the climb you actually get. <span class="src">PHAK 11</span></p>`,
      viz: [{ type: "perf" }, { type: "experiment", opts: { id: "gradient" } }],
      kdr: { k: "Takeoff and landing performance.", d: "Use the POH charts.", r: "Calculated vs actual performance.", codes: ["PA.I.F.K1", "PA.I.F.R3"] } },
  ],
};

export const reasoning = {
  "da": {
    question: "Your airport elevation is 5,000 ft. The local setting is 30.10 inHg. Why does the pressure altitude come out lower than the field?",
    why: "At this field the pressure is higher than standard for 5,000 ft. It matches the pressure found lower in the standard atmosphere. Subtract roughly 180 ft for the 0.18 inch difference from 29.92.",
    change: "The pressure stays the same but the afternoon temperature rises. Which altitude changes?",
    answer: "Pressure altitude stays put. Density altitude rises as the air warms and becomes less dense. Use pressure altitude and temperature when those are the inputs the chart asks for.",
    find: "pressure altitude calculation,29.92,standard day,altimeter setting,density altitude formula",
    source: "PHAK 4, 8, 11",
  },
  "da/2": {
    question: "The two indicators agree at 65 knots. Why can the airplane in thinner air pull ahead in calm conditions?",
    why: "The same indicated speed takes more true airspeed in thinner air. In this no-wind comparison, the faster airplane through the air also covers more ground each second.",
    change: "Could the airplane in thinner air cover less ground if the winds differed?",
    answer: "Yes. A sufficiently strong headwind could outweigh its extra true airspeed. Keep track of which speed governs the wing and which one measures progress over the ground.",
    find: "IAS vs TAS,density and groundspeed,water vapor,relative humidity,thin air,air density",
    source: "PHAK 4, 8, 11",
  },
  "eff": {
    initial: {pa:5000,t:30},
    question: "The 172S short-field chart says 2,975 ft total to clear 50 feet. You have 3,000 ft. What has the calculation left out?",
    why: "Only 25 ft remains on paper. Differences in technique, actual wind, the surface and airplane condition can consume that margin. Reconsider the plan and calculate again with more room.",
    change: "It cools from 30 to 10 °C at 5,000 ft pressure altitude with the same weight and calm wind. How much has the total changed?",
    answer: "The 2,550 lb paved and dry example drops to 2,545 ft, a reduction of 430 ft. Recheck the assumptions and your safety margin before deciding.",
    find: "short field takeoff margin,hot high heavy,delay until morning,check POH",
    source: "C172S POH 5 · PHAK 11",
  },
  "eff/2": {
    question: "The ridge is two miles ahead. Can the VSI stay steady while your height at the ridge falls?",
    why: "Yes. A higher groundspeed cuts the time available to climb. At 500 ft/min, 60 kt gives two minutes to gain 1,000 ft. At 75 kt you have 1.6 minutes and gain only 800 ft.",
    change: "What if the ridge is 800 ft higher and your calculation shows exactly 800 ft gained?",
    answer: "That leaves zero clearance even before turns, sinking air or errors. Pick an alternative early while you have room to turn away.",
    find: "feet per nautical mile,climb rate to gradient,ridge clearance,climb performance tailwind",
    source: "PHAK 11",
  },
};
