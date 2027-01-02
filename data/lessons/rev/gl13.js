// Question revisions for gl13. Format: ./apply.js
export default {
  "gl13-39": {
    q: "Near 44° N, you’re turning to north by magnetic compass. Use the Pilot’s Handbook of Aeronautical Knowledge estimate of 15° plus half your latitude. How far short of or beyond north should the compass read at rollout?",
    a: "About 37° short",
    x: {
      "About 37° beyond": "The amount is right but the direction fits a turn to south. Near north the compass lags, so roll out short of north. Remember undershoot north, overshoot south.",
      "About 22° short": "Twenty-two degrees is half the latitude. This estimate adds 15° to that, giving about 37° short of north.",
      "About 22° beyond": "That misses twice. This estimate adds 15° to half the latitude, and near north you roll out short of the heading. Use 15° + 22° = 37° short.",
    },
    why: "Half of 44° is 22°. Add 15° for about 37°. The compass lags near north, so roll out that far short on the indication. Other handbooks use different estimates, and actual error varies. Verify the settled heading.",
    sit: ["At 36° N, a student sketches a right turn from east to south. Using the Pilot’s Handbook of Aeronautical Knowledge estimate of 15° plus half the latitude, what compass indication should mark rollout?", "About 213° indicated. UNOS means undershoot north and overshoot south. At 36° N the estimate is 15° plus 18°, so add 33° to 180° in this right turn. Actual error varies. Verify the settled heading."],
  },
};
