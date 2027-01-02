import rev from "../lessons/rev/wx2.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "wx2-01": {
    "Point left, with the wind": "Pointing left adds to the push that already carries you left. Once you’re back on course, aim slightly right into the wind. Adjust until two landmarks on your course stay lined up.",
    "Keep the nose aimed at the checkpoint": "Aiming straight at the checkpoint lets you drift left again, even if you keep turning to face it. Hold the nose a little to its right and use landmarks to check your path over the ground.",
    "Hold the original heading and reduce power": "If you slow down, the wind has more time to carry you left on each mile of the trip. Once on course, aim far enough right to cancel the drift and watch your ground track."
  },
  "wx2-02": {
    "10°": "Ten knots describes how fast the wind carries you sideways. For a small correction in degrees, multiply its share of true airspeed by 60. That’s 60 × 10 ÷ 100, about 6° into the wind.",
    "1°": "At 100 kt, a 1° crab gives you less than 2 kt of sideways motion through the air. To balance all 10 kt of crosswind takes about 6° into the wind.",
    "15°": "At 100 kt, a 15° crab would carry you about 26 kt sideways through the air. That would take you upwind of course. About 6° balances the 10 kt drift."
  },
  "wx2-03": {
    "It decreases": "Picture two checkpoints a mile apart. Slowing down gives the wind more time to carry you sideways between them. Point farther into the wind to stay on that line.",
    "It stays constant": "At the old crab angle, less airspeed means less motion into the wind. The air still carries you sideways just as fast, so increase the angle until your track holds."
  },
  "wx2-04": {
    "120 kt": "To cover 120 NM in an hour you’d need those 15 kt behind you. Here the wind is on the nose, so subtract 15 from 105 for 90 kt over the ground.",
    "105 kt": "In an hour you travel 105 NM through air that moves 15 NM back toward your starting point. That leaves 90 NM of progress over the ground."
  },
  "wx2-05": {
    "Point the nose slightly left": "With the wings level, pointing left takes you the same way the wind is pushing. Aim slightly right to track the centerline. Before touchdown, align the wheels with the runway while keeping the drift stopped.",
    "Match the runway heading exactly": "Pointing down the runway works in a wing-low sideslip because the bank counters drift. In a wings-level crab, aim right into this wind. Remove the crab before touchdown and keep tracking straight."
  },
  "wx2-06": {
    "Keep the nose crabbed at touchdown": "A crab can hold the centerline on final, but the wheels still point across it. Transition to wing-low before the roundout so you can check alignment and drift before contact.",
    "Hold a forward slip through touchdown": "A forward slip helps you lose height with the nose angled away from your path. For touchdown, use a sideslip with the nose aligned and the upwind wing low enough to stop drift.",
    "Point down the runway with both wings level": "Pointing straight down the runway solves alignment. With the wings level the wind can still carry you sideways. Lower the upwind wing to stop drift and use rudder to stay aligned."
  },
  "wx2-07": {
    "Right wing low, left rudder": "A right bank would take you the same way the wind is pushing you. Lower the left wing to stop the drift and use right rudder to keep the nose straight.",
    "Left wing low, left rudder": "The left wing belongs down, but that bank tends to turn the airplane left. Left rudder would help the turn. Use right rudder to keep the nose aligned with the runway."
  },
  "wx2-08": {
    "It decreases as effectiveness increases": "As the airplane slows, less airflow over the ailerons makes each degree of deflection less effective. Expect to need more aileron into the wind to keep drift stopped.",
    "It stays fixed until the nosewheel is down": "Watch the centerline through the flare. Drift can return well before the nosewheel touches as airspeed falls. Increase aileron into the wind as needed and keep correcting during rollout.",
    "It returns to neutral just before contact": "Centering the controls can let the upwind wing rise just as the tires meet the runway. Keep the wing low with increasing aileron as needed and maintain correction through rollout."
  },
  "wx2-09": {
    "The part with the lowest groundspeed": "Low groundspeed gives you more time to round the corner, so you can use less bank. The fastest part over the ground takes the most bank for the same radius. Widen the course if needed.",
    "The part with the most crosswind": "A crosswind affects how far you point into the wind on a straight leg. In a turn, the highest groundspeed gives you the least time to follow the same arc. That’s where you need the most bank."
  },
  "wx2-10": {
    "Roll out short of the centerline": "Rolling out short would fit a headwind on base. This tailwind carries you farther during the turn, likely past final. Plan an earlier turn and go around if you can’t stabilize.",
    "Roll out centered but high on final": "The wind tells you most about sideways position here. It carries you toward the centerline faster and keeps pushing as you turn. Expect to overshoot. Go around if the approach becomes unstable."
  },
  "wx2-11": {
    "Crab away from the runway": "The wind already carries you away from the runway. Pointing farther out widens the pattern even faster. Aim slightly toward the runway until the spacing stays constant.",
    "Fly the exact reciprocal heading": "The reciprocal gives you the ground track you want. Fly that exact heading and the wind opens the gap. Turn the nose a little toward the runway to keep the track parallel."
  },
  "wx2-12": {
    "75 kt": "You’d cover 75 NM in an hour with 15 kt on the nose. This wind has swung behind you, so add 15 to 90 for a groundspeed of 105 kt.",
    "90 kt": "Your true airspeed can stay at 90 kt while the ground goes by faster. The air itself carries you another 15 NM forward each hour, for 105 kt over the ground.",
    "95 kt": "Going from 90 to 95 kt would use only 5 kt of tailwind. Directly behind you, the whole 15 kt helps you along. That gives 105 kt."
  },
  "wx2-13": {
    "6°": "A 6° crab still cancels about 10 kt at this airspeed, leaving roughly 10 kt of drift. For these small angles, doubling the crosswind roughly doubles the correction to 12°.",
    "20°": "Twenty knots across is one fifth of your true airspeed. For a small correction, take that fraction of 60°. Aim about 12° into the wind and check the resulting track.",
    "45°": "A 45° crab would give about 70 kt of sideways motion at 100 kt. You only need 20 kt into the wind. The wind triangle gives about 11.5°, or roughly 12°."
  },
  "wx2-14": {
    "008°": "The wind is carrying you right. A heading of 008° would also take you right of north. Point 8° into the wind instead, just west of north at 352°.",
    "360°": "You want to travel north over the ground. With the nose pointed north too, you’ll drift right. Subtract the 8° correction to hold that track on a heading of 352°.",
    "172°": "A heading of 172° takes you almost due south. Start at north on the compass rose and count back 8° toward the wind. You’ll find 352° just left of north."
  },
  "wx2-15": {
    "Level the wings and remove the wind correction during the flare": "The crab is what’s keeping you over the line. As you straighten the nose with rudder, lower the upwind wing enough to keep the wind from carrying you sideways.",
    "Hold the crab through touchdown and align during rollout": "Imagine which way the tires will roll at first contact. Waiting until rollout would load the gear sideways. Align with rudder before touchdown while using bank into the wind to stop drift."
  },
  "wx2-16": {
    "Right main": "The right wheel is on the downwind side. You’re banking left into the wind, putting the left main closer to the runway. The right main settles as you slow.",
    "Both mains together": "Both mains would be at the same height with wings level. Holding the left wing low keeps the wind from pushing you right and brings the left main down first.",
    "Nosewheel": "Keep the normal nose-up landing attitude while correcting for drift. With the left wing low, the left main touches first. Let the nosewheel settle gently as the airplane slows."
  },
  "wx2-17": {
    "Add more bank and hold full rudder": "More bank increases the tendency to turn into the wind. You’ve already run out of opposite rudder to counter it. Go around and look for a runway better aligned with the wind.",
    "Level the wings and accept the drift": "Leveling the wings lets the airplane move sideways across the pavement. That can overload the gear on contact. Go around and choose a runway where you can stop drift and stay aligned.",
    "Touch down before the wind changes": "Even if the wind stays exactly as it is, the nose won’t stay aligned. Touching down sooner still risks losing directional control. Go around and find a more favorable runway."
  },
  "wx2-18": {
    "Near the downwind heading, at maximum groundspeed": "Downwind, you cover the most ground each second and need the steepest bank for the same radius. The shallowest bank comes as you turn directly into the wind and groundspeed reaches its minimum.",
    "Near a crosswind heading, at maximum drift angle": "Crosswind gives you the biggest heading correction on a straight leg. For bank in the turn, watch groundspeed. It’s lowest directly into the wind, where you need the least bank."
  },
  "wx2-19": {
    "Use inside rudder to bring the nose around": "Extra inside rudder can skid the airplane. A stall in that skid can become a spin too low to recover. Go around, watch for traffic and allow for the higher groundspeed on base next time.",
    "Tighten the turn with more back pressure": "Pulling harder in the turn increases the wing’s angle of attack and can bring on a stall. Go around. On the next circuit, start turning sooner to allow for the tailwind on base.",
    "Aim farther down the runway to finish the turn": "Moving the aiming point down the runway gives up stopping distance while the approach is already unstable. Go around and plan an earlier coordinated turn next time."
  },
  "wx2-20": {
    "Keep the same correction angle and direction on every leg": "Picture a wind from the west. You crab left flying north and right flying south. Each leg needs its own correction, even though the wind hasn’t changed.",
    "Hold the calm-wind headings on each leg": "A calm-wind heading works when the wind is straight ahead or behind you. Turn 90° and that same wind blows straight across. Point into it enough to hold the new track.",
    "Point at the next corner and accept any drift": "Keep aiming at the corner as you drift and your ground track curves toward it. Pick a line on the ground for each leg and crab into the wind to follow it."
  }
};

export default applyFeedback(notes, rev);
