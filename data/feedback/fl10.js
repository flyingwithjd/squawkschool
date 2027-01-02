import rev from "../lessons/rev/fl10.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl10-01": {
    "Overpitching in a full-power departure": "Raising the nose too far on departure can cause a power-on stall. The power-off exercise begins in a stabilized descent at a safe practice altitude. It shows the danger of pulling back as speed falls on final.",
    "Pulling hard in a high-speed descending turn": "A hard pull at high speed can cause an accelerated stall. The planned power-off exercise models a slow approach where pulling back to stretch the glide can take the wing past its critical angle of attack."
  },
  "fl10-02": {
    "3,300 feet MSL": "At 3,300 ft MSL you’d be just 1,000 ft above this terrain. Add another 500 ft to finish at the required 1,500 ft AGL, or 3,800 ft MSL. Start higher to allow for recovery.",
    "5,300 feet MSL": "At 5,300 ft MSL you’d have 3,000 ft AGL, the multiengine completion minimum. Extra room is useful. Here the single-engine floor is 2,300 plus 1,500, or 3,800 ft MSL. Start higher."
  },
  "fl10-03": {
    "Hold the approach until the nose drops": "The nose may stay up while a wing drops or the sink rate increases. Respond at the first unexpected warning. Reduce angle of attack immediately, control yaw and follow the airplane’s stall recovery procedure.",
    "Wait for a second cue before responding": "On final there may be little height left by the next cue. Reduce angle of attack immediately and stay coordinated. Waiting for a full stall belongs to a planned exercise with an instructor at altitude."
  },
  "fl10-04": {
    "55 percent": "A trainer can stall at 55% power, but that setting falls ten percentage points short of the test requirement. The evaluator assigns at least 65% actual power for this demonstration.",
    "75 percent": "An evaluator could assign 75%. The lowest setting allowed is 65% power. Use the airplane’s power data and engine indications to check the assigned setting."
  },
  "fl10-05": {
    "A right yaw that needs left rudder": "At high angle of attack, the descending propeller blade on the Skyhawk’s right can produce more thrust. That swings the nose left. Use enough right rudder to stay coordinated as speed decreases.",
    "A left yaw that needs right aileron": "Ailerons control roll. Here the high-power, low-speed yaw tendency calls for right rudder to keep the nose from swinging left. Staying coordinated is especially important near a stall, where yaw can lead to a spin."
  },
  "fl10-06": {
    "Bank reduced the critical angle of attack": "Bank tilts the lift. Pulling harder asks the wing for more total lift, raising load factor. That can bring the wing to its usual critical angle of attack at a higher airspeed.",
    "The pull increased the critical angle of attack": "The pull increases the wing’s actual angle of attack. The critical angle stays about the same for this configuration. With the extra load, the wing can reach that angle well above its usual stall speed."
  },
  "fl10-07": {
    "A coordinated rollout and a prompt go-around": "A coordinated go-around is a good way out of the overshoot. The danger comes from forcing the nose around with inside rudder, opposing the roll with aileron and pulling into a stall while skidding.",
    "A shallower bank, less back pressure and a climb": "Easing back pressure helps reduce angle of attack. The dangerous combination is excess inside rudder, opposite aileron and a pull. That skid near the stall can lead to a spin. Go around promptly if you overshoot."
  },
  "fl10-08": {
    "The trim holds the previous pitch attitude": "Trim relieves the force you were holding for the approach. Adding power changes the forces on the tail and can push the nose up toward a stall. Control pitch and yaw, then retrim.",
    "Extra propwash prevents any further pitch change": "Propwash can strengthen the tail’s response to nose-up trim. The nose can rise sharply even before you gain much speed. Apply forward pressure as needed to control pitch and stay coordinated."
  },
  "fl10-09": {
    "A spiral dive is developing": "A spiral dive typically shows a steepening turn and rapidly rising airspeed. Here the warning returns as you pull, signaling a developing secondary stall. Reduce angle of attack again and follow the stall recovery procedure.",
    "The airplane is returning to a steady glide": "The renewed warning means the wing is nearing its critical angle again. To prevent a secondary stall, reduce angle of attack immediately, stay coordinated and let airspeed recover before smoothly returning to the desired flight path."
  },
  "fl10-10": {
    "Yaw with the wing still unstalled": "Yaw swings the nose sideways. If the wing also stalls, one side can stall more deeply than the other. The resulting differences in lift and drag can sustain the spin.",
    "A coordinated level turn well below critical angle": "Even a steep bank can be flown well below the critical angle of attack. A spin needs a stall combined with yaw, which can leave one wing more deeply stalled."
  },
  "fl10-11": {
    "Full right rudder": "Right rudder can sustain the spin. Hold full left rudder. Just after it reaches the stop, push the wheel briskly forward enough to break the stall. Hold both until rotation stops, then center rudder and recover smoothly.",
    "Neutral rudder": "Neutral comes later. Oppose the right spin with full left rudder. Just after full rudder, move the wheel briskly forward enough to break the stall. Hold until rotation stops, then center the rudder and ease out of the dive."
  },
  "fl10-12": {
    "Its weight compared with the normal category maximum": "The lesson’s 172S NAV III can be under its normal weight limit and still have a passenger in back, which rules out intentional spins. Check this airplane’s approved category, loading limits and placards.",
    "Its instructor’s experience in the same model": "Even an instructor who knows the model well needs to check this airplane’s approved manual and placards. Verify spin approval for its actual weight, center of gravity and configuration."
  },
  "fl10t-01": {
    "It improves glide distance at the cost of a faster descent": "Pulling below best glide speed raises angle of attack and induced drag. You can lose range as well as stall margin. Protect the recommended speed and choose a landing area within reach.",
    "It prevents a stall as long as the nose stays below the horizon": "Picture the flight path sloping down more steeply than the nose. The wing can still meet the airflow at a high angle and stall if you pull. Maintain glide speed and choose a reachable site."
  },
  "fl10t-02": {
    "The need for a higher pitch attitude to clear the runway": "Pulling harder can push the wing past its critical angle and leave you sinking at full power. Reduce angle of attack immediately, control yaw and follow the airplane’s stall recovery procedure.",
    "The flap setting before changing angle of attack": "Reduce angle of attack immediately to move away from the stall. Reaching for flaps first delays that correction, and abrupt retraction can cost lift. Follow the airplane’s recovery and flap procedures."
  },
  "fl10t-03": {
    "Manifold pressure divided by sea level pressure": "Try that ratio with the engine stopped at sea level. It can read nearly 100% while the engine produces zero power. Use the readings and conditions specified in the airplane’s power chart.",
    "The ratio of the current RPM to the redline RPM": "Redline marks an RPM limit. Even with a fixed-pitch propeller, the same RPM can mean different power at different altitudes. Check the engine indications against handbook power data for the conditions."
  },
  "fl10t-04": {
    "The wing stays stalled until the nose reaches level": "The wing can fly again while the nose still points down. Once angle of attack is below critical, a sudden pull can bring it right back up and stall the wing again. Recover smoothly.",
    "A hard pull is only a concern below the 1 g stall speed": "The published 1 g stall speed assumes a much lighter load than a hard pull can impose. As load builds, stall speed rises. Ease out smoothly to avoid a second stall."
  }
};

export default applyFeedback(notes, rev);
