import rev from "../lessons/rev/fl11.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl11-01": {
    "Altimeter and vertical speed indicator": "Altitude and vertical speed tell you how the climb is developing. A conventional vertical speed indicator can lag. Set climb attitude on the attitude indicator and power on the engine instruments first, then check the result.",
    "Heading indicator and airspeed indicator": "Heading and airspeed help you check direction and speed. Establish the climb first using the attitude indicator for pitch and bank and a power indication such as RPM. Trim and verify that altitude increases at the target airspeed."
  },
  "fl11-02": {
    "An incorrect altimeter setting": "A wrong setting could shift the indicated altitude. The 30° heading change went unnoticed because the scan stopped on the altimeter. Break that fixation by checking attitude, heading and airspeed as you correct altitude.",
    "An inoperative heading indicator": "The clue is how long you watched one dial. Fixation lets a small bank become a large heading change. Return to the attitude indicator between checks and compare heading with the turn indication."
  },
  "fl11-03": {
    "Heading indicator": "Heading tells you where the nose points on the compass. You can hold a steady heading and still pitch up or down. Return to the attitude indicator for both pitch and bank between checks.",
    "Vertical speed indicator": "A conventional VSI can lag after a pitch change. Use it to confirm the climb or descent trend. Return to the reliable attitude indicator between those checks to see pitch and bank together."
  },
  "fl11-04": {
    "4,750 feet, 175°, 98 knots": "The heading and speed fit. At 4,750 ft you’re 250 ft high, beyond the 200 ft allowance. The 4,350 ft example is 150 ft low and also stays within 20° and 10 knots of the targets.",
    "4,400 feet, 205°, 100 knots": "205° differs from 180° by 25°, exceeding the 20° heading tolerance. The 195° example is 15° off and also meets the other two tolerances, within 200 ft and 10 knots of the targets."
  },
  "fl11-05": {
    "45 seconds": "At 3° each second, 45 seconds would carry you through 135°. For a 90° turn, divide 90 by 3. That’s 30 seconds at standard rate.",
    "60 seconds": "One minute at standard rate turns you 180°, putting you on the opposite heading. You only want half that heading change, so it takes half a minute, or 30 seconds."
  },
  "fl11-06": {
    "Hold pitch and reduce power": "You’re already trading airspeed for altitude. Holding the nose high while reducing power would speed up that loss. Add power as needed, lower the nose promptly to prevent a stall and correct bank with coordinated controls.",
    "Pull back while leveling the wings": "Pulling can raise the angle of attack just as airspeed is falling. Add power as needed and lower the nose to prevent a stall. Correct bank with coordinated controls. These actions can happen almost together."
  },
  "fl11-07": {
    "Pull out before rolling level and reducing power": "Pulling in a steep bank directs much of the extra lift into the turn and can tighten the spiral. Reduce power, ease the load and roll level with coordinated controls before smoothly raising the nose.",
    "Increase power while pulling back in the bank": "Speed is already building. Adding power increases acceleration, and pulling hard risks overloading the airplane. In a spiral, reduce power, relieve the load and roll the wings level. Ease the nose up and confirm the descent stops."
  },
  "fl11-08": {
    "A standard-rate bank at any speed": "A standard-rate turn needs more bank as true airspeed rises. In this emergency, use the smallest practical bank up to 10° if a turn is needed. Stay on instruments, get ATC help and check terrain clearance.",
    "Up to 30° to shorten the turn": "A steeper bank shortens the turn and increases the risk of overbanking or losing height. With little instrument experience, keep the bank as shallow as practical, at most 10°. Get ATC help and allow room for the turn."
  },
  "fl11-09": {
    "Exactly standard rate": "Standard rate means 3° per second. At 100 kt true airspeed that takes about 15° of bank. A coordinated level turn at 10° gives about 1.9° per second, so it takes longer.",
    "Faster than standard rate": "At the same true airspeed, less bank means less sideways force to change direction. Here the 10° turn takes about 93 seconds to reverse heading, compared with 60 seconds at standard rate, ignoring roll-in and rollout."
  },
  "fl11t-01": {
    "Emphasis": "Emphasis means giving one instrument too much weight, such as chasing every twitch of the VSI. Leaving airspeed out altogether is an omission. A climb can look steady while speed slips away.",
    "Fixation": "With fixation your eyes stay on one instrument. Here they keep moving but skip airspeed. Correct that omission by checking speed between looks at attitude during the climb."
  },
  "fl11t-02": {
    "Every standard-rate turn requires the same fixed lead": "A faster airplane needs more bank for the same standard rate. If you roll level at the same pace, you’ll spend longer turning during rollout. Start leveling earlier to allow for that extra turn.",
    "The heading cannot change until the wings are level": "Watch the heading as you ease the wings level. It keeps changing, more slowly as bank comes off. Start the rollout early so the turn ends on the desired heading."
  },
  "fl11t-03": {
    "Roll into a gentle turn to use up the extra speed": "Banking starts a heading change and adds another task. With climb power set, raise the nose slightly to ease the speed back toward target. Check airspeed, heading and climb trend together.",
    "Lower pitch slightly to increase the climb rate": "Lowering the nose at the same climb power tends to increase airspeed further. Try a small pitch increase, let the speed respond and verify the climb on the altimeter. Trim when stable."
  },
  "fl11t-04": {
    "A developing spiral dive": "In a spiral you’d expect a changing heading, falling altitude and increasing speed. Those indications remain steady. Suspect the attitude display, keep control using reliable references and follow the airplane’s failure procedure.",
    "A failed turn coordinator": "The independent turn instrument agrees with the steady heading. It’s the attitude indication that conflicts with the rest of the scan. Cross-check promptly and use reliable instruments to avoid rolling into a real turn."
  },
  "fl11t-05": {
    "You’ve reached level flight and the instruments are catching up": "Airspeed and altitude both point to a continuing dive. With wings level, ease the nose up within the airplane’s speed and load limits. Check that the descent stops and airspeed stabilizes.",
    "You’ve established a steady glide and can resume your heading": "A steady glide would show a settled airspeed. Here you’re still accelerating downhill. Follow the recovery procedure, raise the nose smoothly with wings level and verify stable altitude and airspeed before returning to the assigned heading."
  },
  "fl11t-06": {
    "One turn radius to one side": "One radius takes you from the start to the center of the circle. The airplane finishes the half turn on the opposite edge, another radius away. In calm air that’s two radii to one side.",
    "Zero, back at the same point": "Reversing your heading points you back along a parallel path. In calm air, the endpoints of a half circle are a diameter apart, twice the turn radius. Allow for that offset and any wind drift."
  },
  "fl11t-07": {
    "“Approach, Skyhawk 72P, 4,500 feet, request the latest weather at my destination and nearby fields.”": "A weather request can sound routine. Keep flying by instruments and lead with Mayday, preferably three times. Tell Approach you’re in cloud at 4,500 ft, have no instrument rating and need help reaching visual conditions.",
    "“Approach, Skyhawk 72P, VFR at 4,500 feet, request a heading to the nearest reporting airport.”": "The nearest reporting airport could also be in cloud. Declare distress with Mayday, identify yourself as a VFR pilot in cloud at 4,500 ft and ask Approach for help getting clear. Keep flying by instruments throughout."
  }
};

export default applyFeedback(notes, rev);
