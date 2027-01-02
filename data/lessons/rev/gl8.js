// Question revisions for gl8. Format: ./apply.js
export default {
  "gl8-20": {
    q: "On the GFA wind map, the shaft of a wind barb extends north from its point and carries two full barbs. Which true course gets a direct 20 kt tailwind?",
    a: "180° true",
    x: {
      "360° true": "The shaft points toward where the wind comes from. Flying north takes you straight into this wind.",
      "090° true": "An eastbound course crosses this north wind at a right angle, so none of it is a tailwind.",
    },
    why: "A shaft pointing north means wind from 360°. Two full barbs at 10 kt each make 20 kt. Air from the north moves south, along a 180° true course.",
    src: "AWC GFA Help · PHAK 16",
    sit: ["Your course is 040° true. By the time you fly the leg, the forecast wind aloft has changed from 040° at 12 kt to 220° at 12 kt. How does that change the wind along your course?", "A 12 kt headwind becomes a 12 kt tailwind. Wind from 220° true blows toward 040°. Reverse the reported direction to see where the air is going."],
  },
  "gl8-21": {
    q: "The forecast wind at 6,000 ft is from 320° true at 18 kt. You fly a true course of 320° at 105 kt true airspeed. What groundspeed do you expect?",
    a: "87 kt",
    x: {
      "123 kt": "That adds the wind as a tailwind. The forecast gives the direction the wind comes from, so this one is on your nose.",
      "105 kt": "That ignores the wind. A direct headwind takes its full speed off your progress over the ground.",
    },
    why: "Wind from 320° blows straight against a 320° course. Subtract the 18 kt headwind from 105 kt true airspeed to get 87 kt groundspeed.",
    src: "AIM 7-1-5 · PHAK 16",
    sit: ["The forecast wind aloft is from 160° true at 15 kt. On a true course of 340° at 105 kt true airspeed, how far would you travel in 30 minutes?", "About 60 NM. Wind from 160° true adds 15 kt directly behind you, giving 120 kt groundspeed. Half an hour at that speed covers half of 120 NM."],
  },
  "gl8-22": {
    q: "Legacy FB code: at 34,000 ft, a winds and temperatures aloft group reads 771558. What does it indicate?",
    a: "270° true at 115 kt, −58 °C",
    x: {
      "270° true at 15 kt, −58 °C": "Subtracting 50 from the direction also means adding 100 to the speed. This wind is 115 kt.",
      "270° true at 115 kt, +58 °C": "Above 24,000 ft the table leaves off the sign because temperatures there are below zero.",
      "270° true at 15 kt, +58 °C": "Add 100 to the speed for the high-wind code, and supply the minus sign used above 24,000 ft.",
    },
    why: "In the legacy table, subtract 50 from 77 to get 27, or 270° true. Add 100 to 15 for 115 kt. Above 24,000 ft the minus sign is understood.",
    src: "AWH 27.2 · PHAK 13",
  },
  "gl8-23": {
    q: "You open the GFA Winds view to plan a flight at 6,500 ft MSL. The level slider is on Max and shows 90 kt over your route. What should you do next?",
    a: "Select the 6,000 ft level and your flight time",
    x: {
      "Use 90 kt as the worst case for your leg": "Max shows the strongest wind at any altitude. That value can come from far above the air you’ll fly through.",
      "Select the surface level for a low flight": "Surface wind describes conditions at the ground. At 6,500 ft MSL you need the forecast level nearest your altitude.",
    },
    why: "The Max setting shows the strongest wind regardless of altitude. The slider steps every 3,000 ft MSL, so read 6,000 ft, and 9,000 ft too, for the time you’ll be there.",
    src: "AWC GFA Help",
    sit: ["You’ll cross a ridge at 21Z. At 14Z you open the GFA wind map and set it to your cruise altitude. What else do you set before writing down the wind?", "Move the time slider to 21Z, when you expect to cross. The wind can change over seven hours, and a forecast for now may not fit the crossing."],
  },
  "gl8c-19": {
    q: "Legacy FB code: at 3,000 ft the table shows 9900. What wind does that describe?",
    a: "Light and variable, under 5 kt",
    x: {
      "A fast wind from the north at 100 kt": "The high-speed rule covers first pairs from 51 to 86. The code 9900 is reserved for light and variable wind.",
      "No forecast for that level": "A missing forecast left the slot blank. The code 9900 is a forecast of light and variable wind.",
    },
    why: "In the legacy FB table, 9900 means light and variable wind below 5 kt. A missing forecast would leave the slot blank.",
    src: "AWH 27.2",
    sit: ["Legacy FB code: a classmate reads 9900+05 at 6,000 ft as a guaranteed calm wind. What should you tell them?", "Allow for a small headwind or tailwind. The 9900 code means light and variable under 5 kt. The +05 gives a temperature of 5 °C."],
  },
  "gl8c-20": {
    q: "During a standard briefing by phone, the briefer gives you winds aloft for 7,500 ft. How do you get the temperature at that altitude?",
    a: "Ask the briefer for it",
    x: {
      "Wait for the end of the briefing": "Temperatures aloft come on request, so the briefer may finish without mentioning them.",
      "Use the airport’s surface temperature": "Surface temperature describes the air at the field. You need the forecast for your cruise altitude.",
    },
    why: "A standard briefing includes winds aloft in knots and degrees true, interpolated for your planned altitude. The briefer provides temperature information on request.",
    src: "AIM 7-1-5",
    sit: ["Two flight planning apps show different winds for the same leg, altitude and time. Why might that happen, and how should it affect your plan?", "The apps may import winds from different computer models, and models can disagree. Plan your fuel with a margin for the less favorable wind."],
  },
  "gl8p-04": {
    q: "At 9,000 ft the forecast wind is from 240° true at 24 kt. Your true course is 060° and your true airspeed is 100 kt. What groundspeed goes in your plan?",
    a: "124 kt",
    x: {
      "76 kt": "That treats the wind as a headwind. Wind from 240° blows toward 060°, the same way you’re going.",
      "100 kt": "True airspeed leaves out the wind. Add this direct tailwind to find your speed over the ground.",
    },
    why: "Wind from 240° moves toward 060°, directly along your course. Add the 24 kt tailwind to 100 kt true airspeed for 124 kt groundspeed.",
    src: "PHAK 16 · AIM 7-1-5",
    cmp: ["The wind aloft is from 240° true at 24 kt. You turn from a 060° course to a true course of 330°. Which way do you correct to hold the new course?", "Left, toward the west", "Right, toward the east", "The wind now crosses your path from the left. Point the nose left, into the wind, to cancel the drift to the right."],
  },
  "gl8p-05": {
    q: "You fly 90 NM out with a 30 kt tailwind and 90 NM back into the same wind. True airspeed is 120 kt. How long does the round trip take?",
    a: "96 minutes",
    x: {
      "90 minutes": "That’s the time in calm air. You spend longer in the headwind than in the tailwind, so the two don’t cancel.",
      "72 minutes": "That applies the outbound tailwind to both legs. Coming home, the same wind slows you to 90 kt.",
    },
    why: "Outbound at 150 kt, 90 NM takes 36 minutes. Back at 90 kt it takes 60 minutes, for 96 in all. That’s six minutes more than in calm air, because the slower leg lasts longer.",
    src: "PHAK 16",
  },
  "gl8p-06": {
    q: "The forecast wind is from 300° true, at 14 kt at 6,000 ft and 26 kt at 9,000 ft. About what wind speed should you plan for at 7,500 ft?",
    a: "20 kt",
    x: {
      "14 kt": "That uses the lower level alone. Halfway up to the next level, expect about half of the increase.",
      "26 kt": "That uses the upper level alone. At the midpoint, estimate a speed halfway between the two forecasts.",
    },
    why: "7,500 ft is halfway between the levels. Add half of the 12 kt difference to 14 kt for about 20 kt. Flight Service briefers also interpolate between forecast levels.",
    src: "AIM 7-1-5 · PHAK 11, 16",
    sit: ["The forecast wind is from 210° true, at 12 kt at 3,000 ft and 28 kt at 6,000 ft. You plan to cruise at 4,500 ft on a 210° true course at 100 kt true airspeed. How long will a 60 NM leg take?", "About 45 minutes. Halfway between the levels the wind is about 20 kt, straight on the nose. At 80 kt groundspeed, 60 NM takes three quarters of an hour."],
  },
  "gl8x-02": {
    q: "You’re planning a cross-country in the contiguous U.S. and may want a weather update in flight. How should you prepare?",
    a: "Look up an active Flight Service frequency and plan to use ATC",
    x: {
      "Rely on 122.2 MHz reaching Flight Service along the route": "Fewer than half of the remaining outlets use 122.2 MHz. Look up the active frequency for your route before you go.",
      "Use the Flight Service frequency from last year’s notes": "The FAA began retiring most Flight Service outlets in September 2026, so an old frequency may be dead.",
    },
    why: "Since September 2026 the FAA has been retiring 674 of 936 Flight Service outlets. Find an active frequency in the current Chart Supplement and NOTAMs before flight, and use ATC for help avoiding weather.",
    src: "FAA Flight Service · AIM 7-1-12",
    sit: ["In flight, nobody answers on the Flight Service frequency you looked up, and rain is building ahead. Who do you call?", "Call ATC. Ask early for help avoiding the weather and for any pilot reports. Controllers help as workload allows, and they can take your own pilot report too."],
  },
};
