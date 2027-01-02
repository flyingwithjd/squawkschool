// Cue revisions for gl8. Format: ./apply.js
export default {
  fb: {
    ask: "Your true course is 230° and the forecast wind aloft is from 230° at 21 kt. Where can you get that forecast, and what groundspeed do you expect at 110 kt true airspeed?",
    at: "Compare the wind with your true course.",
    answer: "Get it from the GFA Winds view or from Flight Service, set for your altitude and time. The wind blows straight at you, so subtract it: 110 − 21 = 89 kt over the ground.",
    tips: ["Pilots now get winds aloft from the GFA map or Flight Service. This decoder covers the legacy FB code for the knowledge test. Select 2321-04 beside DEN and 9000, then try 9900."],
  },
  pirep: {
    ask: "A descending pilot reports /TM 1645 /FL065, haze and /TB LGT-MOD 040-060. When was the encounter? Why does the report matter at 5,000 ft?",
    answer: "The encounter was at 1645 UTC. /FL065 marks where the pilot first met haze, at 6,500 ft MSL. The turbulence group gives its own layer, light to moderate from 4,000 to 6,000 ft MSL, which includes 5,000 ft.",
    tips: ["Select /OV and trace the line from the station to the pilot. Then compare the first encounter altitude (/FL) with the layer of turbulence (/TB)."],
  },
};
