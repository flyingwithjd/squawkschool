// Question revisions for gl17. Format: ./apply.js
export default {
  "gl17-18": {
    q: "A pressurized airplane loses cabin pressure and the cabin reaches 25,000 ft. According to the PHAK table, about how long can a pilot without oxygen still act effectively?",
    a: "3 to 5 minutes",
    x: {
      "30 minutes or more": "The PHAK lists 30 minutes or more for 20,000 ft, and the AIM gives a much shorter 5 to 12 minutes there. At 25,000 ft the PHAK figure is 3 to 5 minutes.",
      "1 to 2 minutes": "That is the PHAK figure for 30,000 ft. At 25,000 ft the table gives 3 to 5 minutes, and a rapid decompression can cut that in half.",
      "15 to 20 seconds": "Seconds apply much higher. The PHAK lists 15 to 20 seconds at 40,000 ft. At 25,000 ft its figure is 3 to 5 minutes.",
    },
    why: "The PHAK table gives 3 to 5 minutes at 25,000 ft. Table values are averages, and sources differ. At 20,000 ft the PHAK says 30 minutes or more while the AIM says 5 to 12. Impairment can begin almost at once and rapid decompression can halve the time, so use oxygen immediately.",
    src: "PHAK 17, Fig 17-1 · AIM 8-1-2 · AC 61-107B",
    sit: ["Two FAA sources give different times for acting effectively at 20,000 ft without oxygen. How should that disagreement shape your response to hypoxia?",
      "Act immediately. The PHAK lists 30 minutes or more and the AIM 5 to 12 minutes. These are averages that vary widely between people and shrink with exertion, fatigue and rapid decompression. Use the tables to learn the trend, and put on oxygen and descend at the first sign."],
  },
  "gl17-36": {
    cmp: ["A carbon monoxide alarm sounds and your passenger has a headache. You shut off the heat and ventilate. The alarm clears, but the headache remains. What now?",
      "Land as soon as possible and get medical help",
      "Continue with the heat off and watch the detector",
      "The detector measures cabin air. Carbon monoxide already in the blood can take up to 48 hours to clear, so a normal reading doesn’t mean the passenger has recovered. Keep control, use oxygen if safe and available, land promptly and get everyone evaluated.",
      "PHAK 17 · AIM 8-1-4 · FAA Carbon Monoxide Safety"],
  },
};
