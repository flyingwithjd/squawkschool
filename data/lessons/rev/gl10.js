// Question revisions for gl10. Format: ./apply.js
export default {
  "gl10c-10": {
    q: "The wind is from the north across an active parachute jump area at an airport. You hear “jumpers away.” Where did the jumpers most likely exit the airplane?",
    a: "Above or north of the airport, well above the pattern",
    x: {
      "South of the airport, well above the pattern": "South is the downwind side. Jumpers who exited there would be carried away from the drop zone. They normally exit above or upwind of the airport.",
      "Over the runway, just above pattern altitude": "Jumpers normally exit well above traffic pattern altitude. Parachutes usually open between 2,000 and 5,000 ft AGL.",
    },
    why: "Jumpers normally exit above or well upwind of the airport, far above pattern altitude. With a north wind, upwind is north. Give the whole jump area room and choose another checkpoint.",
    src: "AC 90-66C 12.5 · AIM 3-5-4",
    sit: ["A steady wind blows from the west across an active drop zone, and your route passes just west of the field. Why should you move that route?",
      "West is the upwind side, where jumpers normally exit when they don’t exit directly overhead. Route well clear of the whole jump area, and watch for the jump airplane, freefalling jumpers and open canopies."],
  },
  "gl10k-01": {
    t: "gl10.rules", sec: "rules",
    q: "You cruise VFR in Class E at 6,500 ft MSL, far from any Class B or C airspace and outside every Mode C veil. Your Skyhawk’s transponder works and its inspection is current. What does the transponder rule require?",
    a: "Operate it with altitude reporting on",
    x: {
      "Switch it to standby until you near Class C": "The carriage rules don’t require a transponder aboard here, but a working one that is installed must operate in all controlled airspace, including Class E.",
      "Operate it with altitude reporting turned off": "The rule covers altitude reporting too. Keep Mode C on unless ATC directs you to turn it off.",
    },
    why: "A working, properly inspected transponder must operate, with altitude reporting, in all controlled airspace. That applies even where an airplane without a transponder could legally fly.",
    src: "14 CFR 91.215(c) · AIM 4-1-20",
    sit: ["Approach ends your radar service and tells you to squawk VFR. You’re in Class E at 5,500 ft MSL with no Mode C veil nearby. What do you do with the transponder?",
      "Set 1200 and leave the transponder on with altitude reporting. Losing radar service doesn’t end the requirement, because you’re still in controlled airspace."],
  },
  "gl10k-02": {
    t: "gl10.rules", sec: "rules",
    q: "Your trainer has ADS-B Out installed. On a local VFR flight you stay in Class G at 900 ft AGL, outside every Mode C veil. How must you operate the ADS-B Out equipment?",
    a: "Keep it transmitting throughout the flight",
    x: {
      "Turn it on when you climb into controlled airspace": "The controlled-airspace boundary belongs to the transponder rule. Installed ADS-B Out must transmit at all times, including in Class G.",
      "Leave it off because Class G doesn’t require it aboard": "Whether an airplane must carry ADS-B Out is a separate question. Once it’s installed, you must operate it in transmit mode.",
    },
    why: "An aircraft equipped with ADS-B Out must operate it in transmit mode at all times unless ATC directs otherwise or a narrow exception applies. Controllers and nearby pilots with traffic displays can then see you.",
    src: "14 CFR 91.225(f) · AIM 4-1-20",
    sit: ["A friend suggests switching off your installed ADS-B Out for a quiet practice flight below 3,000 ft in rural Class E. How do you answer?",
      "Keep it transmitting. The altitude and location decide whether an airplane must carry ADS-B Out, but installed equipment has to transmit at all times unless ATC directs otherwise."],
  },
};
