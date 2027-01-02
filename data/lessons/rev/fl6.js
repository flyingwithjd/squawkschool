// Question revisions for fl6. Format: ./apply.js
export default {
  "fl6-10": {
    x: {
      "Extends the glide": "A tailwind carries you farther. A headwind reduces groundspeed, so you cover fewer miles in the same minutes of descent. Recheck your landing site early and leave room for the approach.",
      "Leaves distance unchanged": "You keep the same glide through the air. Over the ground, a 14 kt headwind against 70 kt of airspeed cuts one fifth off your range, turning 6 NM into 4.8 NM."
    },
    cmp: ["Your 172S glides 6 NM in still air from 4,000 ft at 70 kt. A 14 kt headwind leaves 56 kt over the ground. About how far can you glide now?", "4.8 NM", "6 NM", "The time aloft is unchanged, and 56 kt is 80% of 70 kt. Take 80% of the still-air range: 6 × 0.8 = 4.8 NM. Pick a closer field with room to line up.", "AFH 3 · C172S POH 3"],
    sit: ["From 4,000 ft in a 172S, a field 5.5 NM ahead looks reachable in calm air. What happens to that margin with a 14 kt headwind?", "The margin disappears. Still-air range is about 6 NM, half a mile past the field. The headwind cuts groundspeed from 70 to 56 kt and range to about 4.8 NM, so choose a closer field early."]
  },
  "fl6-13": {
    q: "Your 172S loses power 5,000 ft above flat ground in still air. You want 1,000 ft left over the field to set up the landing. About how far away can the field be?",
    a: "6 NM",
    x: {
      "7.5 NM": "That spends all 5,000 ft and puts you at the field with no height left. Set aside 1,000 ft first, then multiply the remaining 4 by 1.5 NM.",
      "4 NM": "That allows 1 NM per 1,000 ft. The 172S glide chart gives about 1.5 NM per 1,000 ft, so 4,000 usable feet covers about 6 NM.",
      "8 NM": "That assumes 2 NM per 1,000 ft, more than a 172S delivers. Use about 1.5 NM per 1,000 ft for the 4,000 ft you can spend."
    },
    why: "Subtract the 1,000 ft you want on arrival. That leaves 4,000 ft to spend. At about 1.5 NM per 1,000 ft in still air, 4 × 1.5 = 6 NM. A headwind or turns shorten that reach.",
    src: "AFH 3 · C172S POH 3"
  },
  "fl6k-01": {
    t: "fl6.emer", sec: "emer",
    q: "An airplane glides 9,000 ft forward while losing 1,000 ft of height. What is its glide ratio?",
    a: "9 to 1",
    x: {
      "1 to 9": "Glide ratio puts forward distance first. Divide 9,000 ft forward by 1,000 ft down to get 9 to 1.",
      "1.5 to 1": "About 1.5 is the number of nautical miles covered per 1,000 ft. A glide ratio uses the same unit on both sides, here feet forward per foot down.",
      "8 to 1": "Subtracting height from distance gives 8,000 ft. Divide instead: 9,000 ÷ 1,000 = 9."
    },
    why: "Glide ratio is forward distance divided by height lost, in the same units. 9,000 ÷ 1,000 gives 9 to 1, close to the 172S figure of about 1.5 NM per 1,000 ft in still air.",
    src: "AFH 3 · C172S POH 3",
    sit: ["Two airplanes glide in still air, one at 8 to 1 and one at 12 to 1. How much farther does the second travel from 2,000 ft?", "8,000 ft farther. The first covers 16,000 ft and the second 24,000 ft. A higher glide ratio means more distance for each foot lost."]
  }
};
