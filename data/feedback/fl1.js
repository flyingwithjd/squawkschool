import rev from "../lessons/rev/fl1.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl1-01": {
    "Measure how much fuel remains in each tank": "A nearly empty tank can still fill a sample cup. Verify quantity separately in each tank. Use every specified drain to check fuel grade and look for water or sediment. Resolve any contamination before flight.",
    "Check the flow from the engine-driven pump": "Fuel can drain into the cup with the engine stopped. Each sample lets you check grade and look for contamination at a different low point. One clean cup can miss water elsewhere. Resolve any contamination before flying."
  },
  "fl1-02": {
    "6 minimum, 8 for extended flight": "Six is today’s reading, one quart above this 172S handbook’s minimum of 5. The extended flight calls for 8 US quarts on the dipstick, so you’re still 2 quarts short.",
    "5 minimum, 7 for extended flight": "Five is the operating minimum. If you brought the level up from 6 to 7, you’d still be a quart below the handbook’s extended flight level of 8. Recheck the dipstick and secure the cap.",
    "6 minimum, 7 for extended flight": "On this 172S dipstick, 6 US quarts leaves a margin of 1 above the operating minimum of 5. Adding just 1 quart would still leave you short of the 8 specified for extended flight."
  },
  "fl1-03": {
    "Read the gauges again after cycling the master": "Cycling the master gives you another reading from the same sensors. Check the actual level in each tank by the approved method, compare it with the gauges and resolve any disagreement before flight.",
    "Compare the gauges with yesterday’s fuel receipt": "A receipt shows what went in yesterday. Fuel could have been used or leaked out since then. Visually check each tank now and compare those levels with the gauges before calculating range.",
    "Check the color of a sample from each tank": "A nearly empty tank can still yield a sample of the expected color. Use samples to check grade and contamination. Verify quantity separately by looking inside each tank as the handbook directs."
  },
  "fl1-04": {
    "Light orange discoloration on a parked brake disc": "Check that discoloration for corrosion too. A fresh wet trail at the brake line fitting points more directly to a hydraulic leak that could weaken that brake. Resolve both concerns before taxi.",
    "Dry tire dust along the outside of the wheel": "Dry dust on the wheel tells you little about the brake line. Follow that line to the caliper. Fresh fluid at the fitting could mean a leak and uneven braking. Resolve it before taxi.",
    "A small scuff on the wheel fairing": "Check the scuffed fairing for damage. The wet fitting is a more direct clue to loss of brake pressure. Have it checked before taxi, because the airplane could pull toward the stronger brake."
  },
  "fl1-05": {
    "Yoke right, elevator neutral": "Neutral elevator fits this nosewheel airplane. Turning right, though, lowers the left aileron where the gust hits. Turn the yoke left to raise that aileron and help keep the left wing down.",
    "Yoke right, elevator down": "Right and forward fits wind from the left rear. Here it comes from the left front. Turn into it to raise the left aileron, and keep the elevator neutral in this 172S."
  },
  "fl1-06": {
    "Push forward and turn right": "Keep the forward pressure. Turning the yoke right would raise the right aileron into the tailwind. Turn the yoke left so the right aileron and the elevator are both down.",
    "Hold neutral pitch and turn right": "That yoke position fits a right quartering headwind in this nosewheel trainer. With wind from behind on the right, push forward and turn left to lower the elevator and right aileron.",
    "Hold neutral pitch and turn left": "Turning the yoke left lowers the right aileron. Picture the same gust reaching the tail from behind. Push forward too, lowering the elevator so the wind is less likely to lift the tail."
  },
  "fl1-07": {
    "As you reach the first turn": "The first turn may be the first place you really need the brakes. Check each side as soon as you roll slowly in a clear area, while there’s still room to stop.",
    "Once you join the taxiway": "You already need stopping power on the ramp. As soon as you start rolling slowly, reduce power and test both brakes in a clear area. Stop and shut down if braking is poor.",
    "As you enter the run-up area": "You’ll need reliable brakes long before the run-up area. A firm pedal while parked can’t show whether the airplane pulls under braking. Check both sides at the first slow roll."
  },
  "fl1-08": {
    "Match the speed of the airplane in front of you": "If the airplane ahead stopped now, could you stop short? Set your speed for the space and traffic around you. Leave room to react and slow down before starting the tight turn.",
    "Keep a fixed groundspeed right through the turn": "A speed that feels comfortable on the straightaway can put heavy sideways loads on the landing gear in a tight turn. Slow before turning and leave enough room to stop for traffic.",
    "Use enough power to keep light brake pressure on": "Holding power against the brakes builds heat. Use only the power you need to taxi, leave room to stop short and slow before the turn so you can steer under control."
  },
  "fl1-09": {
    "On the diagram, following each turn": "The diagram shows the next turn but can’t show someone walking out from behind a parked airplane. Keep scanning outside near and far. Stop somewhere safe if you need to study the route.",
    "On the heading display for alignment": "You can hold a perfect heading and still miss a vehicle pulling out from the apron. Check alignment briefly, then scan both sides, your wingtip clearance and the route ahead."
  },
  "fl1-10": {
    "1,000 RPM": "In the round-gauge example, 1,000 RPM or less comes after checking idle. For the magneto check, first set 1,800 RPM on BOTH. That gives each single-magneto reading the same starting point.",
    "2,400 RPM": "A higher power setting changes the conditions of the test. This 172S handbook gives the allowable magneto drops for a check starting at 1,800 RPM on BOTH. Use the specified setting for your airplane.",
    "1,500 RPM": "Starting at 1,500 RPM would put you 300 RPM below the specified test speed. Set 1,800 on BOTH, check R, then return to BOTH and verify the baseline before checking L."
  },
  "fl1-11": {
    "The drop on L": "On L, subtract 1,680 from 1,800 for a 120 RPM drop. The lower reading on R means a larger drop of 160 RPM. That exceeds 150. Stay on the ground and resolve it.",
    "The difference": "Both checks start at 1,800, so subtract the readings directly to compare drops. They’re 40 RPM apart, within 50. The 160 RPM drop on R alone exceeds 150. Resolve it before flying."
  },
  "fl1-12": {
    "Fouling that stops one bank of plugs firing": "Fouled plugs can cause rough running on one selection. A faulty ground lead could leave both magnetos firing and explain the missing drop. Treat the propeller as live and have the problem resolved before flight.",
    "A lean mixture that makes the engine run rough": "A rough engine warrants attention. The clue here is unchanged RPM when one magneto should stop firing. Have maintenance investigate a possible grounding fault or advanced timing before flight. Treat the propeller as live even after shutdown.",
    "A heavy charging load from the alternator": "An alternator load draws engine power. It doesn’t explain why selecting one magneto leaves RPM unchanged. A bad ground lead can leave both firing. Keep clear of the propeller and have the abnormal check resolved before flight."
  },
  "fl1-13": {
    "Lean for peak exhaust temperature at 1,800 RPM": "In this Nav III handbook, 1,800 RPM is for the magneto check. At 4,200 ft pressure altitude, the takeoff mixture target is maximum RPM at full throttle with the airplane stationary.",
    "Leave it full rich below 5,000 ft": "This Nav III checklist uses 3,000 ft pressure altitude. You’re already 1,200 ft above that point, where full rich can cost power. With the airplane stationary, lean for maximum RPM at full throttle."
  },
  "fl1-14": {
    "Wait for a second “I have them.”": "The accepting pilot has already answered. Now the pilot giving up control says “You have the flight controls” again and checks visually. That tells the other pilot the acceptance was heard.",
    "Let go and return to the checklist": "Turning to the checklist could leave both pilots looking down. Confirm “You have the flight controls” and look to verify the other pilot has taken over. Keep flying if there’s any doubt."
  },
  "fl1-15": {
    "How to open the cabin doors from inside": "Show the exits in your passenger briefing. To use one after landing, passengers first need to get free of their restraints. Section 91.107 specifically covers fastening and releasing both the belt and shoulder harness.",
    "How to adjust and lock the front seats": "Locking the seat keeps it from sliding. There’s a separate job before takeoff even if everyone is already buckled. Brief each person on how to fasten and release the belt and shoulder harness.",
    "How to release the fire extinguisher": "Cover emergency equipment in the broader passenger briefing. Section 91.107 deals specifically with restraints. Even passengers who buckled up for taxi need a briefing on fastening and releasing both the belt and shoulder harness."
  },
  "fl1-16": {
    "Brakes set, area clear behind": "A stopped airplane can start moving as power increases. Set the brakes and check behind for people and equipment in the propeller blast before bringing the throttle up.",
    "Throttle to 1,800 RPM": "Set 1,800 RPM on BOTH before selecting either magneto. The drop limits in this 172S checklist assume that starting speed, and you’ll need it again to compare the second magneto.",
    "Check magnetos (BOTH → R → BOTH → L → BOTH)": "With the baseline set, check R, return to BOTH, then check L and return to BOTH. That gives you two drops from the same starting speed and restores both magnetos for the instrument checks.",
    "Check vacuum, engine and electrical indications": "Keep run-up power set while you check vacuum, engine indications and the ammeter. Reducing power first would change those readings. The idle check follows, then 1,000 RPM or less in this example."
  },
  "fl1-17": {
    "Release the yoke so the instructor can feel the handoff": "Letting go while your instructor’s hands are full could leave nobody flying. Keep control, say who has the controls now and repeat the exchange with a visual check when the instructor is ready.",
    "Wait for a heading change to confirm the handoff": "A heading change could just be a gust, and a steady heading tells you little about who’s flying. Maintain control, speak up immediately and verify that your instructor takes the controls before letting go.",
    "Read the next item while the instructor catches up": "With your instructor looking at papers, reading ahead could leave both of you heads down. Keep flying, settle who has the controls and verify the handoff before returning to the checklist."
  },
  "fl1-18": {
    "Quantity and caps, using the earlier samples": "The earlier samples tell you about the fuel before the truck arrived. New fuel can bring water or the wrong grade. Recheck quantity and caps, and sample every specified drain again before flight.",
    "Samples only from the tanks that were topped off": "Water or sediment can collect at low points beyond the tanks. After refueling, repeat all prescribed drain checks for grade and contamination. Verify the fuel level in each tank and secure both caps.",
    "Fuel receipt and the cockpit quantity indicators": "A receipt can help confirm what you ordered. Neither it nor the gauges show water in a sump or a loose cap. Check both tanks visually, verify cap security and repeat the required fuel samples."
  },
  "fl1-19": {
    "Keep the yoke left and push forward": "Forward is right for the tailwind. Turning left would leave the left aileron raised where wind can get under it from behind. Turn right to lower that aileron and keep the yoke forward.",
    "Keep the yoke left with neutral elevator": "That was the position for the left headwind. The wind now reaches the trailing edges first. Turn right and push forward to lower both the left aileron and elevator.",
    "Turn the yoke right with neutral elevator": "Turning right lowers the upwind aileron. Think about the tail too. Air from behind can lift it, so push forward to lower the elevator as well."
  },
  "fl1-20": {
    "The larger drop exceeds its limit": "This handbook allows 175 RPM on either side. The 160 RPM drop fits. Compare it with 90 and you get a 70 RPM difference, 20 over the allowed spread. Resolve that before takeoff.",
    "Both limits are satisfied": "Both drops pass the individual check. Now subtract 90 from 160. The two sides differ by 70 RPM, beyond the 50 RPM limit. Stay on the ground until that’s resolved.",
    "The smaller drop is below the minimum": "The 50 RPM figure limits the difference between sides. It sets no minimum drop. With 160 on one side and 90 on the other, the 70 RPM difference needs attention before flight."
  },
  "fl1-21": {
    "Which frequency to call first": "A frequency helps only if there’s time to call. Just after liftoff you may have seconds to lower the nose, maintain control and glide to a reachable spot. Brief landing options ahead before takeoff.",
    "When to resume the climb": "Resuming the climb depends on power returning. Plan for the engine to stay silent. Brief reachable landing spots ahead, including any usable runway remaining, so you can concentrate on control and airspeed."
  },
  "fl1t-01": {
    "The instructor, as soon as you announce the transfer": "Your offer may have been lost under a radio call. Keep flying final until you hear your instructor accept the controls. Confirm the transfer aloud and check visually that they have them.",
    "Both of you, each moving a different set of controls": "Splitting the controls without agreement can leave each of you expecting the other to make a correction. Stay in control on final until the instructor accepts and you confirm the handoff."
  }
};

export default applyFeedback(notes, rev);
