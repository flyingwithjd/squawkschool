export default {
  sections: [
    { id: "da", label: "Density altitude · PHAK 4", title: "Computing pressure and density altitude",
      body: `<p>You met these ideas in <a href="/lesson/gl3/atmo">the standard atmosphere</a>. Now compute them for a 5,000 ft airport with an altimeter setting of 30.10 inHg and a temperature of 30 °C.</p>
<p><strong>Start with pressure.</strong> On the ground, set 29.92 inHg to read [[pressure altitude]], then restore and verify the correct local setting. To estimate without touching the altimeter, start with field elevation. Add about 1,000 ft per inch the local setting is below 29.92. Subtract for a higher setting. Here 30.10 is 0.18 above 29.92, so subtract 180 ft from 5,000 ft to get 4,820 ft. <span class="src">PHAK 4, 8</span></p>
<p><strong>Then check temperature.</strong> [[Density altitude]] corrects pressure altitude for temperature. Standard temperature is 15 °C at sea level minus about 2 °C per 1,000 ft. At 4,820 ft, that’s about 5 °C. On a 30 °C day we’re about 25 °C above standard.</p>
<p><strong>Estimate the effect.</strong> For a quick dry-air estimate, add about 120 ft to pressure altitude for each degree Celsius above standard. Subtract for colder air. At 4,820 ft pressure altitude and 25 °C above standard, 4,820 + 25 × 120 gives roughly 7,800 ft. The dry-air model gives about 7,580 ft because it accounts for changes in density more precisely than the 120 ft shortcut.</p>
<p><strong>What goes in the 172S chart:</strong> Use 4,820 ft pressure altitude and 30 °C. The table already accounts for temperature. Entering density altitude and then the actual temperature would count the heat twice. <span class="src">PHAK 4, 11 · IFH 4 · C172S POH 5</span></p>`,
      viz: [{ type: "densalt" },{type:"air-mile"}],
      body2: `<p><strong>Same indicated speed.</strong> Two airplanes fly at 65 [[KIAS]] in calm air. The indicator responds to the difference between pitot and static pressure. In thinner air you need more speed through the air to get the same reading. With no wind that extra [[true airspeed|TAS]] shows up as more distance over the ground.</p>
<p><strong>Racing to the river.</strong> One airplane stays in standard sea-level conditions at 15 °C. At 5,000 ft pressure altitude and 30 °C the second airplane flies in thinner air and pulls ahead. Bring the second airplane down to sea-level pressure at 15 °C and they tie. Keep it at sea-level pressure and cool its air to 0 °C. Its air is now denser than standard, so it falls behind.</p>
<p><strong>Humidity.</strong> Water vapor is lighter than the air it replaces, so humid air is slightly less dense. These estimates assume dry air. Raise [[relative humidity]] in the comparison to see true airspeed creep up. <span class="src">PHAK 4, 8, 11</span></p>`,
      kdr: { k: "Pressure altitude corrects field elevation for pressure. Density altitude then corrects for temperature.", d: "Two airplanes fly at 65 KIAS with no wind and sea-level pressure. One flies in dry air at 0 °C and the other at 15 °C. Which covers more ground?", r: "Dry-air estimates can understate density altitude on humid days. At equal pressure and temperature, humidity lowers density.", codes: ["PA.I.F.K2a", "PA.IV.A.K1"] } },
    { id: "eff", label: "Performance · PHAK 11; POH 5", title: "Density altitude and performance",
      body: `<p>At high density altitude you need more true airspeed to reach the same indicated speed. In calm air that’s more speed across the ground. At the same time a normally aspirated engine takes in less oxygen per stroke and the propeller has less air mass to push. You need <strong>more speed with less thrust</strong>. Expect a longer roll and a weaker climb. <span class="src">PHAK 11</span></p>
<p><strong>Try a cool morning and a hot afternoon.</strong> For the 2,550 lb 172S, select 5,000 ft pressure altitude, calm wind and dry pavement. At 10 °C a short-field takeoff needs 2,545 ft to clear 50 ft. At 30 °C the total is 2,975 ft. That’s 430 ft farther. On a 3,000 ft runway, only 25 ft of horizontal distance remain before any safety allowance. Choose a longer runway, reduce weight within balance limits, or wait for cooler conditions and recalculate.</p>
<p>In the 172S table, match the weight, read across the pressure altitude row to the temperature column, then apply the wind and surface notes. Above 3,000 ft pressure altitude, lean the mixture for maximum RPM before takeoff, because a full-rich mixture wastes power in thin air. On landing, the higher groundspeed lengthens the roll. <span class="src">C172S POH 4, 5</span></p>`,
      body2: `<p><strong>Will you outclimb the ridge?</strong> The vertical speed indicator tells you how many feet you gain each minute. To find your [[climb gradient]] in feet per nautical mile, first divide groundspeed in knots by 60. Then divide your climb rate in ft/min by that speed in NM/min.</p>
<p>At 500 ft/min and 60 kt groundspeed, you cover 1 NM each minute. That gives 500 ft per NM. With a tailwind giving 75 kt groundspeed you cover 1¼ NM each minute, so the gain drops to 400 ft per NM. At 400 ft per mile, a ridge 2 NM ahead and 800 ft above you leaves zero clearance.</p>
<p>Leave a generous margin for sinking air and a weaker-than-book climb, and keep a route away from rising terrain. <span class="src">PHAK 11</span></p>`,
      viz: [{ type: "perf" }, { type: "experiment", opts: { id: "gradient" } }],
      kdr: { k: "At the same climb rate, higher groundspeed means less height gained per nautical mile.", d: "Set the ridge diagram to 450 ft/min. Compare height gained over 2 NM at 60 and 90 kt groundspeed.", r: "Reaching crest height leaves zero clearance. Even a small downdraft puts you below the ridge.", codes: ["PA.I.F.K1", "PA.I.F.R3"] } },
  ],
};

export const reasoning = {
  "da": {
    question: "Your altimeter reads the field elevation of 5,000 ft with the local setting of 30.10 inches of mercury (inHg). Why would you get a lower reading if you set 29.92 to find pressure altitude?",
    why: "Because the pressure here is higher than standard for 5,000 ft. That pressure is normally found lower in the standard atmosphere. The setting is 0.18 inch above 29.92, so subtract about 180 ft to get 4,820 ft.",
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
    question: "The chart gives 2,240 ft to clear 50 ft on a 3,000 ft runway at 20 °C. What happens to your margin if you wait for a hotter afternoon?",
    why: "It shrinks. Warmer air raises density altitude, so the airplane needs more true airspeed to lift off while the engine and propeller produce less thrust. The longer takeoff eats into the 760 ft you had left.",
    change: "At 5,000 ft pressure altitude on dry pavement with no wind, a 2,550 lb 172S needs 2,975 ft to clear 50 ft at 30 °C and 2,545 ft at 10 °C. How much distance does the cooler air save?",
    answer: "The 2,550 lb paved and dry example drops to 2,545 ft, a reduction of 430 ft. Recheck the assumptions and your safety margin before deciding.",
    find: "short field takeoff margin,hot high heavy,delay until morning,check POH",
    source: "C172S POH 5 · PHAK 11",
  },
  "eff/2": {
    question: "You’re climbing at a steady 550 ft/min toward a ridge 2 NM ahead. What happens to your clearance if groundspeed rises from 90 to 120 kt?",
    why: "It drops by about 183 ft. You have 60 seconds to climb instead of 80. At 90 kt you gain about 733 ft, and at 120 kt only 550 ft.",
    change: "A ridge is 800 ft above you. You expect to climb exactly 800 ft before you reach it. How much clearance would that leave?",
    answer: "That leaves zero clearance even before turns, sinking air or errors. Pick an alternative early while you have room to turn away.",
    find: "feet per nautical mile,climb rate to gradient,ridge clearance,climb performance tailwind",
    source: "PHAK 11",
  },
};
