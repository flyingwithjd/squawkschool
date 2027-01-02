// Question revisions for gl6. Format: ./apply.js
export default {
  "gl6-05": {
    q: "A trainer stalls at 60 KCAS in wings-level flight. At the same weight and configuration, a coordinated level 60° turn puts 2 g on the airplane. What is the approximate calibrated stall speed in the turn?",
    a: "85 KCAS",
    x: {
      "120 KCAS": "Doubling stall speed would take four times the load. At 2 g use the square root of two, about 1.41. Multiply 60 by 1.41 for about 85 KCAS.",
      "60 KCAS": "At 60° of bank only half the lift points straight up. Holding altitude takes twice the lift, so the wing reaches its critical angle at a higher speed, around 85 KCAS here.",
      "72 KCAS": "Going from 60 to 72 adds 20%, which fits a turn near 45°. Doubling the load raises stall speed by about 41%, or 25 knots here. That gives 85 KCAS."
    },
    why: "Holding altitude at 60° of bank requires twice the lift. Multiply the calibrated speed by the square root of 2: 60 × 1.41 gives about 85 KCAS.",
    src: "PHAK 5"
  }
};
