import rev from "../lessons/rev/fl5.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl5-01": {
    "Gain speed while maintaining altitude": "Turning the fuselage across the airflow adds drag. With pitch set to hold approach speed, that drag lets you lose height faster. Check the airplane’s slip limits and leave room to recover.",
    "Reduce descent rate at the same power": "At the same power and airspeed, the extra drag makes the descent steeper. In an approved forward slip, use pitch to manage speed and adjust bank with opposite rudder to control the descent and track."
  },
  "fl5-02": {
    "Nose and track both aligned with the runway": "That picture fits a landing sideslip with the crosswind drift canceled. In a forward slip you angle the nose away while keeping the path along the centerline. The extra drag helps you descend.",
    "Nose aligned but track crossing the centerline": "Trace where the airplane goes first. Crossing the centerline means the track is off. In the forward slip, the track stays along the runway and the nose points off to one side.",
    "Nose and track both turning toward the runway": "The lowered wing tends to start a turn. Opposite rudder keeps the path straight along the centerline while the fuselage stays angled across the airflow."
  },
  "fl5-03": {
    "The wing on the downwind side": "With wind from the left, lowering the right wing would add to the drift toward the right. Lower the left wing into the wind and use opposite rudder as needed to keep tracking the centerline.",
    "Neither, keep both wings level": "In a crab you can keep the wings level and point the nose into the wind. For a forward slip, lower the upwind wing to oppose drift and use opposite rudder to maintain the desired track."
  },
  "fl5-04": {
    "Rudder position": "Rudder lets you hold the nose off to one side without turning away from the centerline. Use the elevator to adjust pitch for speed, checking the familiar attitude, sound and feel.",
    "Angle of bank": "More bank with enough opposite rudder can steepen the descent. To manage speed at idle, adjust pitch with the elevator. Cross-check the airspeed indication because it can be misleading in a slip."
  },
  "fl5-05": {
    "Reaching the maximum recommended flap speed": "Flap limits still apply, but a slip can reach its practical limit even with flaps up. At a given speed, once full opposite rudder is needed to hold heading, further bank starts a turn.",
    "Reaching the bank used in a normal pattern turn": "The bank you normally use in the pattern tells you little about rudder authority. In a slip you need more opposite rudder as bank increases. Once you run out, more bank changes your track.",
    "The point where the airspeed indication changes": "Airflow past the pressure ports can shift the indication early in a slip. The practical limit comes when all available opposite rudder is needed just to keep the airplane from turning."
  },
  "fl5-06": {
    "The lowered wing makes the indicator read high": "The low wing alone can’t tell you which way the needle will move. Angled airflow can change the pressures the instrument senses. Compare the reading with pitch, sound and control feel.",
    "The indicator responds to a change in ground track": "You can hold exactly the same ground track and still see the needle jump. The sideways airflow can change pressure at the pitot tube or static ports, affecting indicated airspeed.",
    "The bank creates the same error as a coordinated turn": "Picture the same bank in a coordinated turn. Air flows nearly straight along the fuselage. In the slip, air comes across it at an angle and can distort the pressure readings."
  },
  "fl5-07": {
    "Left wing low, right rudder": "Those inputs fit a wind from the left. Here the wind pushes you left, so lower the right wing to stop the drift and use left rudder to keep the nose aligned.",
    "Right wing low, right rudder": "The right wing belongs down, but right rudder would encourage a right turn. Use just enough left rudder to keep the nose along the runway as right bank cancels drift.",
    "Left wing low, left rudder": "Left rudder helps align the nose when the right wing is low. Banking left would carry you with the drift. Lower the right wing into the wind and check your track."
  },
  "fl5-08": {
    "Use full flaps to lower touchdown speed and keep wings level": "Full flaps can reduce touchdown speed, but field length guides the flap choice here. This 172S handbook favors the least flap needed and lowering the upwind wing to control drift.",
    "Use no flaps to limit drift and hold the crab at touchdown": "A crab can hold the approach track, but touching down crabbed can load the gear sideways. This handbook favors wing-low for control and calls for the least flap needed for the runway length.",
    "Use the normal flap setting and accept some sideways drift": "Even a little sideways motion at touchdown can put a side load on the gear. Use the minimum flap needed for field length and enough upwind bank to stop drift while keeping the nose aligned."
  },
  "fl5-09": {
    "A stall warning throughout the slip": "The handbook describes a possible slight elevator oscillation in a steep slip with more than 20° of flap. A stall warning is a separate cue. If it sounds, reduce angle of attack promptly.",
    "A sharp increase in elevator travel": "Travel is how far the elevator can move. This 172S handbook describes a slight back-and-forth motion during some steep slips with more than 20° of flap. It depends on airspeed, slip angle and loading."
  },
  "fl5-10": {
    "50 ft short of the point": "A miss of just 50 ft still matters on the short side. The specified point is the earliest acceptable touchdown, with up to 400 ft allowed beyond it.",
    "450 ft beyond the point": "Count forward 400 ft from the specified point. Touching down 450 ft beyond puts you 50 ft past the far end. At 300 ft beyond you still have 100 ft to spare.",
    "100 ft short of the point": "Picture a 400 ft strip starting at the mark. The entire strip extends down the runway from there. Touching down 100 ft before the mark puts you outside it."
  },
  "fl5-11": {
    "The turn can become a forward slip at idle power": "Idle power won’t turn a skid into a slip. Extra inside rudder swings the nose into the turn and pulling can stall the wing. Keep the turn coordinated and go around after the overshoot.",
    "The added lift can push the nose away from the turn": "The danger is how much lift you’re asking for while the airplane yaws. Pulling raises angle of attack. A stall in that skid can lead to a spin. Go around instead of forcing the turn.",
    "The rudder can unload the wing and delay the stall": "Extra inside rudder adds yaw while pulling back loads the wing. You can reach the critical angle in a skid with little height for recovery. Go around and keep the airplane coordinated."
  },
  "fl5-12": {
    "Fuel quantity, trim changes and brake temperature": "You can have fuel aboard and still uncover a tank outlet in a slip. Along with interrupted fuel flow, the ACS highlights possible tail stalls with flaps extended and difficulty controlling airspeed.",
    "Rudder travel, wake turbulence and runway slope": "Rudder travel limits the slip, and wake and slope matter for landing. The ACS specifically asks how a slip can interrupt fuel flow, affect airspeed control or risk a tail stall with flaps extended.",
    "Crosswind strength, braking action and touchdown speed": "Those factors matter on many landings. For the slip itself, think about fuel moving away from an outlet, possible tail stalls with flaps down and misleading airspeed indications that complicate speed control."
  },
  "fl5-13": {
    "Opposite inputs, with airflow straight down the fuselage": "The opposite inputs are there because the airplane is moving partly sideways through the air. Air strikes the side of the fuselage even if the ground track looks perfectly straight.",
    "Aileron and rudder the same way, with no sideways airflow": "Aileron and rudder in the same direction can start a coordinated turn. To slip straight, lower a wing and use opposite rudder to prevent the turn. Air now flows across the fuselage.",
    "Wings level and the nose pointed into the wind": "In a crab, pointing into the wind cancels drift while airflow stays aligned with the fuselage. In a slip, bank and opposite rudder put the fuselage at an angle to the airflow."
  },
  "fl5-14": {
    "A forward slip": "In a forward slip the nose points away from the track to help lose height. For a landing sideslip, use rudder to align the nose and bank into the wind to stop drift.",
    "A wings-level crab": "A crab holds the track by pointing the nose into the wind. To keep the nose parallel to the runway instead, lower the upwind wing and use opposite rudder. That’s a sideslip.",
    "A skidding turn": "A skid can result from too much rudder into a turn. For the wing-low sideslip, bank into the wind just enough to stop drift and use opposite rudder to prevent turning."
  },
  "fl5-15": {
    "More drag and a shallower descent": "The extra drag has to take energy from somewhere. With engine power unchanged and airspeed held steady, you give up more height for each mile, so the descent steepens.",
    "Less drag and a steeper descent": "The steeper path fits. Picture the airflow striking the side of the fuselage. That adds drag, which lets you lose more height without picking up speed.",
    "Less drag and a shallower descent": "A coordinated glide keeps the fuselage lined up with the airflow. In a slip, air strikes the side of the fuselage and drag increases. At the same speed and power you descend more steeply."
  },
  "fl5-16": {
    "Hold approach power": "Approach power would offset some of the extra drag and leave you higher. In the FAA demonstration, reduce power to idle and use pitch to manage speed as the slip steepens the descent.",
    "Add climb power": "Climb power supplies energy you’re trying to lose. For this demonstration the FAA normally uses idle power. Adjust the slip to manage the descent and use pitch to control airspeed."
  },
  "fl5-17": {
    "Level the wings first, then ease off the rudder as the nose aligns": "As bank comes out you need less opposite rudder. Holding it all the way to wings level can swing the nose off track. Ease both inputs together, keeping enough correction for any crosswind.",
    "Center the rudder first, then roll level as the nose turns": "Releasing rudder while still banked lets the airplane start turning. Ease out the bank and rudder together, return to the normal glide attitude and keep the wind correction you need."
  },
  "fl5-18": {
    "A tilted fuel float can give a misleading reading": "Even with fuel showing, a slip can uncover an outlet and interrupt fuel flow. At a quarter tank or less this 172S prohibits prolonged uncoordinated flight with the selector on LEFT or RIGHT.",
    "One tank can feed faster than the other": "Uneven feeding can leave one wing heavy. The immediate hazard is an uncovered outlet interrupting fuel flow. With one tank dry, this 172S limits a slip or skid to 30 seconds."
  },
  "fl5-19": {
    "Right wing low": "The wind is already carrying you right. Lowering the right wing would add to that movement. Slip into the wind with the left wing low and enough right rudder to hold your track.",
    "Wings level": "Wings level with the nose into the wind would give you a crab. For a forward slip, lower the left wing into this crosswind and use opposite rudder to stay on track."
  },
  "fl5-20": {
    "You lose more height": "The slip still creates drag, but the engine now supplies more energy to overcome it. At the same speed you give up less altitude, so you arrive higher than you would at idle.",
    "You lose the same height": "Matching the bank and slip angle gives you a similar amount of drag. The extra thrust changes how much height you need to lose to maintain speed. The glide becomes shallower."
  }
};

export default applyFeedback(notes, rev);
