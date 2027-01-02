// Question revisions for gl5. Format: ./apply.js
export default {
  "gl5x-11": {
    q: "The 172S stall table at 2,550 lb with flaps up gives 48 KIAS and 53 KCAS wings level. You want to predict the stall speed in a coordinated 60° level turn. Which calculation is right?",
    a: "53 KCAS × 1.41 ≈ 75 KCAS",
    x: {
      "48 KIAS × 1.41 ≈ 68 KIAS": "Indicated speed carries instrument and position error, so the square-root rule belongs with calibrated speed. Start from 53 KCAS. Newer 172S charts list 76 KIAS here.",
      "53 KCAS × 2 = 106 KCAS": "The load doubles, but lift at the critical angle grows with speed squared. Multiply by the square root of 2, about 1.41.",
      "48 KIAS × 2 = 96 KIAS": "This starts from the indicated speed and doubles it. Use the calibrated 53 KCAS and the square root of 2, about 1.41."
    },
    why: "A coordinated 60° level turn takes 2 G. Calibrated stall speed rises with the square root of load factor, so 53 × 1.41 gives about 75 KCAS, matching the chart. Indicated speeds in steep turns vary between 172S chart editions.",
    src: "PHAK 5 · 172SPHAUS-04 Fig 5-3",
    sit: ["Two 172S stall charts both list 75 KCAS at 60° of bank with flaps up, but one shows 68 KIAS and the other 76 KIAS. Which column do you use for load factor math, and which chart for the indicated reading?", "Use the calibrated column for the math, since load factor scales calibrated speed. The indicated values are approximate and differ by edition, so read KIAS from the current handbook for the airplane you’re flying.", "PHAK 5 · C172S POH 5"]
  },
  "gl5c-23": {
    q: "A 172S stall chart at 2,550 lb with 10° flaps and 60° bank lists 71 KCAS at the aft CG limit and 72 KCAS at the forward limit. What explains the difference?",
    a: "More tail downforce adds load on the wing",
    x: {
      "The forward CG makes the airplane heavier": "Both figures are for 2,550 lb. Moving the CG forward changes how the load is shared, and the wing has to carry the extra tail downforce.",
      "A 60° turn takes more than 2 G at forward CG": "A coordinated 60° level turn takes 2 G at either CG. The extra stall speed comes from the greater tail downforce the wing must support.",
      "The forward CG raises the critical angle": "A higher critical angle would lower stall speed. Here the wing works harder to offset more tail downforce and reaches the stall slightly faster."
    },
    why: "With the CG forward, the tail pushes down harder to balance the airplane. The wing must supply that extra lift, so it reaches its critical angle at a slightly higher speed.",
    src: "PHAK 5 · 172SPHAUS-04 Fig 5-3",
    sit: ["At 45° bank with 10° flaps, the 172S stall table shows 59 KCAS at the aft CG limit and 61 KCAS at the forward limit. Which way does stall speed move as the CG shifts forward, and by how much?", "It rises 2 knots. The forward CG needs more tail downforce, which adds to the lift the wing must produce."]
  },
  "gl5t-07": {
    sit: ["Two 172S stall entries both read 57 KCAS: a 30° turn with flaps up and a 45° turn with full flaps. What comparison would isolate the effect of bank?", "Keep flaps up for both, with the same weight, CG and power. At 2,550 lb the calibrated stall speed rises from 57 KCAS at 30° to 63 KCAS at 45°. In the original pair, full flaps hid that increase.", "PHAK 5 · 172SPHAUS-04 Fig 5-3"]
  }
};
