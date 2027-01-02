// Question revisions for gl3. Format: ./apply.js
export default {
  "gl3-11": {
    q: "A 172S loses power in cruise. With flaps up and the propeller windmilling in still air, which indicated speed gives the most distance per foot of height lost?",
    a: "68 KIAS",
    x: {
      "74 KIAS": "The handbook gives 74 KIAS for best rate of climb at sea level with power. With the engine out, the maximum glide chart gives 68 KIAS with flaps up.",
      "62 KIAS": "At sea level, 62 KIAS is the best angle of climb speed with power. Gliding that slowly here adds induced drag. For the most distance in still air, the handbook gives 68 KIAS.",
      "85 KIAS": "At 85 KIAS you cover ground faster, but extra parasite drag costs more height per mile. The 172S maximum glide chart uses 68 KIAS with flaps up."
    },
    why: "The 172S maximum glide chart uses 68 KIAS, close to L/D max for the airplane. At that speed it covers about 1.5 NM per 1,000 ft in still air.",
    src: "172SPHAUS-04 pp. 3-5, 3-23 · PHAK 5",
    sit: ["You’re gliding in a 172S with the flaps up and the prop windmilling. Even in still air, the GPS shows a higher speed than the airspeed indicator. Which one do you fly, and what speed gives you the most distance?", "Use 68 KIAS on the airspeed indicator. The maximum glide chart specifies indicated airspeed. Even in still air, the GPS groundspeed can be higher at altitude.", "172SPHAUS-04 p. 3-23 · PHAK 8"]
  },
  "gl3-14": {
    why: "Only half the lift acts vertically in this turn, so the load factor is 2 G. Multiply the wings-level calibrated speed by the square root of 2, about 1.41. The 172S table at 2,550 lb with flaps up shows 53 KCAS wings level and 75 KCAS at 60°.",
    src: "PHAK 5 · C172S POH 5"
  },
  "gl3k-01": {
    t: "gl3.forces", sec: "forces",
    q: "A trainer settles into a steady normal climb at the same airspeed it held in level flight. For practical purposes, how does its lift compare with lift in level flight?",
    a: "About the same",
    x: {
      "Noticeably greater": "Lift exceeds weight only briefly, while you raise the nose to enter the climb. Once the climb is steady, excess thrust does the work of gaining height.",
      "Noticeably smaller": "Lift is very slightly smaller in a steady climb, about 1.5% less even at 10°. For practical purposes it matches the level-flight value."
    },
    why: "Lift increases momentarily as the climb begins. After the flight path stabilizes, angle of attack and lift return to about their level-flight values. Thrust now balances drag plus the part of weight acting back along the path.",
    src: "PHAK 5",
    sit: ["A classmate says a steady climb requires lift greater than weight the whole way up. How would you correct that?", "Extra lift starts the climb. Once speed and path are steady, the forces balance and lift is about what it was in level flight. Excess thrust overcomes the part of weight pulling back along the path."]
  }
};
