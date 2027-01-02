// Cue revisions for gl8. Format: ./apply.js
export default {
  "self": {"ask":"List the main parts of a standard self-briefing in order.","at":"Adverse conditions.","answer":"Adverse conditions, synopsis, current conditions, en route forecast, destination forecast, winds aloft, then NOTAMs, airspace and delays.","tips":["Step through the briefing for a 14Z departure. Then switch to 18Z and compare."]},

  "codes": {"ask":"Decode +TSRA and the remark PK WND 27042/18.","at":"fixed order","answer":"Thunderstorm with heavy rain. The peak wind since the last report was from 270° at 42 kt, 18 minutes past the hour.","tips":["Pick a group and slide through its codes. Then try Test yourself."]},





  sources: {
    ask: "Where do you get a weather briefing before flight, and who can help with weather once you’re airborne?",
    at: "Before departure",
    answer: "Before flight, use Flight Service at 1800wxbrief.com or 1-800-WX-BRIEF, or the Aviation Weather Center. In flight, call Flight Service on an active frequency you looked up beforehand, or ask ATC.",
    tips: ["Follow the clock from the first radar scan to the mosaic and then to your cockpit. Change the display age and read the scan’s age."],
  },
  metar: { tips: ["Start at 1253Z and select SCT012. Switch to 1353Z and select BKN012. The 012 means 1,200 ft above the airport."] },
  taf: { tips: ["Select P6SM and SCT020, then the TEMPO 1112/1114 groups, which cover 12Z to 14Z on the 11th.", "Read the wind at 1715Z, inside the TEMPO window. Then move the arrival past 1800Z."] },
  catgame: { tips: ["Pick a category for SCT008, then change to BKN008. Use Category guide if you need the limits."] },
  fb: {
    ask: "Where do you get winds aloft today, and which two settings on the map must match your flight?",
    at: "Set the altitude and the time first.",
    answer: "From the GFA Winds view or Flight Service. Set the level nearest your cruise altitude, in feet MSL, and the time you’ll fly that leg.",
    tips: ["Practice the legacy code. Select 2321-04 beside DEN and 9000, then try 9900 and 731960."],
  },
  fbcalc: {
    ask: "What do you weigh before climbing to catch a stronger tailwind?",
    answer: "The time and fuel to climb, terrain, clouds, the freezing level, oxygen needs and the cruising altitude rule. Estimate the wind at the altitude you can actually use.",
    tips: ["At 110 kt true airspeed, time 60 NM east and then press Reverse course. Try Fly north to see a crosswind."],
  },
  pirep: {
    ask: "A PIREP reads /TM 1520 /FL075 /TP C172 /TB MOD 050-070. What does it tell a pilot planning to fly there at 6,000 ft?",
    at: "Locate /OV",
    answer: "At 1520 UTC a Cessna 172 first met weather at 7,500 ft MSL and found moderate turbulence from 5,000 to 7,000 ft MSL. Expect the same at 6,000 ft.",
    tips: ["Select /OV and trace the line from the station to the pilot. Then compare the first encounter altitude (/FL) with the layer of turbulence (/TB)."],
  },
  adv: {
    ask: "Which G-AIRMET covers each hazard: a cloud-covered ridge, moderate turbulence and moderate icing?",
    at: "flags IFR conditions",
    answer: "Sierra covers IFR and mountain obscuration, Tango covers turbulence and strong surface wind, and Zulu covers icing and freezing levels.",
    tips: ["Compare 18Z with 15Z for your 17Z crossing at 6,500 ft, then open Compare.", "Set your crossing to 1500Z, open the 1455Z bulletin and compare Direct, Detour and Delay."],
  },
  gfa: {
    ask: "How do you compare a GFA cloud base with the terrain at a mountain pass?",
    at: "Pick bases or tops",
    answer: "Open Clouds, choose bases and set the time you’ll cross. Bases are in feet MSL, so subtract the terrain elevation to find the gap.",
    tips: ["At 18Z compare both fields with the pass. Select Clouds, then move to 20Z and 00Z."],
  },
  charts: {
    at: "Read the valid time first.",
    answer: "The prog, which forecasts conditions for a later time. The analysis shows conditions at the time it was made.",
    tips: ["Find the cold front at 12Z on Analysis. Switch to +12 h prog and see where it lies on your way back from B to A."],
  },
  outlook: { answer: "The numbered areas rank severe weather risk. Ordinary thunderstorms form outside them and still bring dangerous outflow and turbulence." },
  obs: { tips: ["Track A and B across the three satellite images and read each color key.", "Start at 90 NM, then bring the shower closer until the beam reaches it."] },
  atcwx: {
    ask: "ATC reports heavy precipitation ahead. What can the controller tell you about it, and what can’t the controller see?",
    at: "Heavy precipitation, twelve",
    answer: "The controller can give the location and intensity of the echo. Radar can’t show cloud or identify the type of precipitation, so you stay responsible for avoiding weather.",
    tips: ["Look at the gap on Datalink, then compare On board and ATC.", "Switch the far storm off and on. Change the near rain and try again."],
  },
  brief: { tips: ["Compare the 16Z departure with the 18Z return, then open the 17Z report.", "Move your call closer to the 02Z departure and choose a briefing for each call."] },
};
