// Review siblings for core concepts (data/core.js) that had too few questions.
// Keys are permanent because reviews are stored by ID.
export default {
  gl10: [
    { id: "gl10k-01", t: "gl10.wx", sec: "wx",
      q: "An hour after sunset in Ohio, a pilot wants to depart in an airplane under special VFR. What must be true besides the clearance and weather minimums?",
      c: ["The pilot meets instrument flight requirements and the airplane is IFR equipped", "The pilot has night passenger currency and the airplane has working position lights", "The pilot has logged night training and the airplane has a working landing light"], a: 0,
      why: "Between sunset and sunrise, special VFR in an airplane requires a pilot who meets the Part 61 requirements for instrument flight and an airplane equipped for IFR under §91.205(d).", src: "14 CFR 91.157(b)(4)" },
    { id: "gl10k-02", t: "gl10.wx", sec: "wx",
      q: "At midday a Class D airport reports 2 SM ground visibility. A student pilot with a current solo endorsement asks about leaving alone under special VFR. What applies?",
      c: ["The student must wait, because daytime solo needs at least 3 SM", "The student may go once Tower issues a special VFR clearance", "The student may go if flight visibility from the cockpit is 3 SM"], a: 0,
      why: "A student pilot may not act as pilot in command with flight or surface visibility below 3 SM in daylight. A special VFR clearance doesn’t change that limit.", src: "14 CFR 61.89(a)(6) · 91.157" },
    { id: "gl10k-03", t: "gl10.wx", sec: "wx",
      q: "A private pilot holds a daytime special VFR clearance to land an airplane at a Class D airport. Reported ground visibility drops to ¾ SM while the pilot can see 1½ SM ahead. What should the pilot do?",
      c: ["Divert, because reported ground visibility is below 1 SM", "Land, because flight visibility is at least 1 SM", "Land, as long as the airplane stays clear of clouds"], a: 0,
      why: "To take off or land an airplane under special VFR, ground visibility must be at least 1 SM. Flight visibility stands in for that test only when ground visibility isn’t reported.", src: "14 CFR 91.157(c)" },
    { id: "gl10k-04", t: "gl10.rules", sec: "rules",
      q: "A fast airplane cruises at 3,500 ft MSL in the airspace beneath a Class B shelf. No exception applies. What is the highest indicated airspeed allowed there?",
      c: ["200 knots", "250 knots", "230 knots"], a: 0,
      why: "The limit is 200 KIAS in the airspace underlying Class B and in a VFR corridor designated through Class B. Inside Class B itself, the general 250-knot limit below 10,000 ft MSL applies.", src: "14 CFR 91.117(c)" },
  ],
};
