export default {
  sections: [
    { id: "da", label: "Density altitude · PHAK 4", title: "Density altitude",
      body: `<p>You’re at a 5,000 ft airport with an altimeter setting of 30.10 inHg and a temperature of 30 °C. The density altitude is over 7,500 ft. Which altitude belongs in the 172S takeoff chart?</p>
<p><strong>Start with pressure.</strong> On the ground, set 29.92 inHg to read [[pressure altitude]], then restore and verify the correct local setting. To estimate without touching the altimeter, start with field elevation. Add about 1,000 ft per inch the local setting is below 29.92. Subtract for a higher setting. Here 30.10 is 0.18 above 29.92, so subtract 180 ft from 5,000 ft to get 4,820 ft. <span class="src">PHAK 4, 8</span></p>
<p><strong>Then check temperature.</strong> [[Density altitude]] is the height in the standard atmosphere where the air has the same density as it does here. Standard temperature starts at 15 °C at sea level and falls about 2 °C per 1,000 ft in the lower atmosphere. At 4,820 ft, that’s about 5 °C. On a 30 °C day we’re about 25 °C above standard.</p>
<p><strong>Estimate the effect.</strong> For a quick dry-air estimate, add about 120 ft to pressure altitude for each degree Celsius above standard. Subtract for colder air. At 4,820 ft pressure altitude and 25 °C above standard, 4,820 + 25 × 120 gives roughly 7,800 ft. The dry-air model gives about 7,580 ft because it accounts for changes in density more precisely than the 120 ft shortcut.</p>
<p><strong>What goes in the 172S chart?</strong> Use 4,820 ft pressure altitude and 30 °C. The table already accounts for temperature. Entering density altitude and then the actual temperature would count the heat twice. <span class="src">PHAK 4, 11 · IFH 4 · C172S POH 5</span></p>`,
      viz: [{ type: "densalt" },{type:"air-mile"}],
      body2: `<p><strong>Same indicated speed.</strong> Two airplanes fly at 65 [[KIAS]] in calm air. The indicator responds to the difference between pitot and static pressure. In thinner air you need more speed through the air to get the same reading. With no wind that extra [[true airspeed|TAS]] shows up as more distance over the ground.</p>
<p><strong>Which airplane will cross the river first?</strong> Both fly at 65 KIAS in calm, dry air. One stays in standard sea-level conditions at 15 °C. At 5,000 ft pressure altitude and 30 °C the second airplane flies in thinner air and pulls ahead. Bring the second airplane down to sea-level pressure at 15 °C and they tie. Keep it at sea-level pressure and cool its air to 0 °C. Its air is now denser than standard, so it falls behind.</p>
<p><strong>What about a humid day?</strong> At the same temperature and pressure, water vapor replaces heavier molecules. That lowers density a little more. The density altitude estimate assumes dry air. In the 65 KIAS comparison, change [[relative humidity]] to see the effect on true airspeed. <span class="src">PHAK 4, 8, 11</span></p>`,
      kdr: { k: "At the same indicated speed in calm air, the airplane in thinner air covers more ground.", d: "Two airplanes fly at 65 KIAS with no wind and sea-level pressure. One flies in dry air at 0 °C and the other at 15 °C. Which covers more ground?", r: "Dry-air estimates can understate density altitude on humid days. At equal pressure and temperature, humidity lowers density.", codes: ["PA.I.F.K2a", "PA.IV.A.K1"] } },
    { id: "eff", label: "Performance · PHAK 11; POH 5", title: "Density altitude and performance",
      body: `<p>At high density altitude you need more true airspeed to reach the same indicated speed. In calm air that’s more speed across the ground. At the same time a normally aspirated engine takes in less oxygen per stroke and the propeller has less air mass to push. You need <strong>more speed with less thrust</strong>. Expect a longer roll and a weaker climb. <span class="src">PHAK 11</span></p>
<p><strong>Try a cool morning and a hot afternoon.</strong> For the 2,550 lb 172S, select 5,000 ft pressure altitude, calm wind and dry pavement. At 10 °C a short-field takeoff needs 2,545 ft to clear 50 ft. At 30 °C the total is 2,975 ft. That’s 430 ft farther. On a 3,000 ft runway, only 25 ft of horizontal distance remain before any safety allowance. Choose a longer runway, reduce weight within balance limits, or wait for cooler conditions and recalculate.</p>
<p>Read the table headings in your airplane’s handbook. In this 172S example, match the weight, then read across the pressure altitude row to the outside temperature column. Check configuration and apply the wind and runway notes. The takeoff procedure may call for leaning the mixture at a high field because too much fuel for the available oxygen can cost power. On landing, the higher groundspeed in calm air can also lengthen your roll. <span class="src">C172S POH 4, 5</span></p>`,
      body2: `<p><strong>Will you outclimb the ridge?</strong> The vertical speed indicator tells you how many feet you gain each minute. To find your [[climb gradient]] in feet per nautical mile, first divide groundspeed in knots by 60. Then divide your climb rate in ft/min by that speed in NM/min.</p>
<p>At 500 ft/min and 60 kt groundspeed, you cover 1 NM each minute. That gives 500 ft per NM. With a tailwind giving 75 kt groundspeed you cover 1¼ NM each minute, so the gain drops to 400 ft per NM. At 400 ft per mile, a ridge 2 NM ahead and 800 ft above you leaves zero clearance.</p>
<p>This example starts in a steady climb. Account for takeoff distance, acceleration, turns and sinking air. Leave room for error and a route away from rising terrain. Verify the climb you actually get. <span class="src">PHAK 11</span></p>`,
      viz: [{ type: "perf" }, { type: "experiment", opts: { id: "gradient" } }],
      kdr: { k: "At the same climb rate, higher groundspeed means less height gained per nautical mile.", d: "Set the ridge diagram to 450 ft/min. Compare height gained over 2 NM at 60 and 90 kt groundspeed.", r: "Reaching crest height leaves zero clearance. Even a small downdraft puts you below the ridge.", codes: ["PA.I.F.K1", "PA.I.F.R3"] } },
  ],
};

export const reasoning = {
  "da": {
    question: "Your altimeter reads the field elevation of 5,000 ft with the local setting of 30.10 inches of mercury (inHg). Why would you get a lower reading if you set 29.92 to find pressure altitude?",
    why: "At this field the pressure is higher than standard for 5,000 ft. It matches the pressure found lower in the standard atmosphere. Subtract roughly 180 ft for the 0.18 inch difference from 29.92.",
    change: "The pressure at an airport stays the same as the afternoon warms up. Which changes, pressure altitude or density altitude?",
    answer: "Pressure altitude stays put. Density altitude rises as the air warms and becomes less dense. Use pressure altitude and temperature when those are the inputs the chart asks for.",
    find: "pressure altitude calculation,29.92,standard day,altimeter setting,density altitude formula",
    source: "PHAK 4, 8, 11",
  },
  "da/2": {
    question: "The two indicators agree at 65 knots. Why can the airplane in thinner air pull ahead in calm conditions?",
    why: "The same indicated speed takes more true airspeed in thinner air. In this no-wind comparison, the faster airplane through the air also covers more ground each second.",
    change: "Two airplanes fly at 65 KIAS. Could the one in thinner air cover less ground per minute if the winds differed?",
    answer: "Yes. A sufficiently strong headwind could outweigh its extra true airspeed. Keep track of which speed governs the wing and which one measures progress over the ground.",
    find: "IAS vs TAS,density and groundspeed,water vapor,relative humidity,thin air,air density",
    source: "PHAK 4, 8, 11",
  },
  "eff": {
    initial: {pa:5000,t:30},
    question: "Your chart says you need 2,975 ft from the start of the takeoff roll to clear a 50 ft obstacle. You have 3,000 ft. How much room does that leave for a less-than-perfect takeoff?",
    why: "Only 25 ft remains on paper. Differences in technique, actual wind, the surface and airplane condition can consume that margin. Reconsider the plan and calculate again with more room.",
    change: "At 5,000 ft pressure altitude on dry pavement with no wind, a 2,550 lb 172S needs 2,975 ft to clear 50 ft at 30 °C and 2,545 ft at 10 °C. How much distance does the cooler air save?",
    answer: "The 2,550 lb paved and dry example drops to 2,545 ft, a reduction of 430 ft. Recheck the assumptions and your safety margin before deciding.",
    find: "short field takeoff margin,hot high heavy,delay until morning,check POH",
    source: "C172S POH 5 · PHAK 11",
  },
  "eff/2": {
    question: "The ridge is 2 NM ahead. Can the VSI show a steady climb while your predicted clearance over the ridge shrinks?",
    why: "Yes. A higher groundspeed cuts the time available to climb. At 500 ft/min, 60 kt gives two minutes to gain 1,000 ft. At 75 kt you have 1.6 minutes and gain only 800 ft.",
    change: "A ridge is 800 ft above you. You expect to climb exactly 800 ft before you reach it. How much clearance would that leave?",
    answer: "That leaves zero clearance even before turns, sinking air or errors. Pick an alternative early while you have room to turn away.",
    find: "feet per nautical mile,climb rate to gradient,ridge clearance,climb performance tailwind",
    source: "PHAK 11",
  },
};
