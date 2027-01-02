import rev from "../lessons/rev/ap5.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ap5-01": {
    "Slightly high": "Higher viewing angles bring more white lights into view. Slightly high would show three white and one red. The even split puts you on the indicated path. Check runway alignment separately.",
    "Slightly low": "As you drop below the path, a third light turns red. Here only two are red, so your eyes are on the indicated slope. Use the runway itself to check left and right alignment."
  },
  "ap5-02": {
    "On the indicated path": "On path, two of the four lights would still be white. With the last white gone, your eyes are well below the path. Go around if the approach is unstable.",
    "High above the indicated path": "Picture the beams stacked at slightly different angles. As your eyes rise through them, you see more white. Four red lights put you well below the path. Go around if unstable.",
    "Too far to the right": "You could see four reds right on the extended centerline. They warn that you’re well below the path. Use the runway edges for alignment and go around if unstable."
  },
  "ap5-03": {
    "Above the indicated path": "Look at the far bar. It would turn white too if you were high. Here it stays red above the nearer white bar, showing you’re on path.",
    "Below the indicated path": "Watch the near bar for the low indication. If you dropped below the path it would turn red, joining the far bar. While it’s white under red, you’re on path."
  },
  "ap5-04": {
    "You have obstacle clearance as far out as both colors are visible": "At night you may spot the lights many miles away. The colors show your angle, while usual obstacle protection on the PAPI path reaches just 3.4 NM from the threshold. At 4 NM you’re still outside it.",
    "You’re at the outer edge of the usual 4 NM PAPI protection": "The usual 4 NM protection applies to a VASI. For a PAPI, even on the centerline, 4 NM puts you 0.6 NM beyond the usual 3.4 NM limit. Check local restrictions too."
  },
  "ap5-05": {
    "An equal number of white and red lights": "Two red and two white can look just right even while you’re aimed at a parallel taxiway. Identify the runway and line up visually before using the PAPI to descend.",
    "Visibility of every light in the approach light system": "Approach lights help you find the runway. Even if every bulb is visible, check the runway edges to make sure you’re lined up with the correct runway before descending on the PAPI.",
    "A viewing angle of precisely 3°": "Three degrees is a common glidepath angle. Even at exactly that angle you could be off to one side. Verify the runway, align visually and check local PAPI limits before descending."
  },
  "ap5-06": {
    "The final 2,000 ft": "The 2,000 ft limit applies when half the runway would be longer. Here half of 3,000 ft is only 1,500 ft. Use that shorter distance for the yellow edge lights.",
    "The final 1,000 ft": "The last 1,000 ft is the all-red section of runway centerline lights where installed. For yellow edges on an instrument runway, take the smaller of 2,000 ft and half the length. Here that’s 1,500 ft."
  },
  "ap5-07": {
    "Red toward arriving aircraft and green toward aircraft rolling to that end": "Picture the lights from short final. Green marks where your landing runway begins. A pilot rolling the opposite way sees red because the runway runs out there.",
    "White toward arrivals and yellow toward aircraft rolling to that end": "White changes to yellow along the edges near the far end of an instrument runway. Across the end, green faces arrivals and red faces pilots on the runway.",
    "Green in both directions": "Imagine looking back at the threshold from the runway. You’d see the red side of those lights marking the runway end. Only pilots approaching that threshold from outside see the green side."
  },
  "ap5-08": {
    "Green": "Look at where the lights sit. A single green line can guide you down the middle of a taxiway. Blue lights trace its two edges.",
    "White": "White lights normally outline a runway. If you see blue down both sides of the strip you’re approaching, you’re looking at taxiway edges. Verify your landing surface.",
    "Yellow": "Yellow can replace white near the far end of an instrument runway to warn you that less runway remains. Look for blue along the sides of a taxiway."
  },
  "ap5-09": {
    "Cross after reading back the clearance": "A readback lets ATC check what you heard. The stop bar must also go dark. Hold short and tell ATC the red lights are still on.",
    "Continue once the runway looks clear": "Even an empty runway can have traffic about to arrive. Stop before the lit bar and report it to ATC. Cross only with a clearance, the bar dark and the way clear."
  },
  "ap5-10": {
    "A steady row of green lights facing you": "The steady green row marks the threshold for arrivals. To pick out the REIL against the city lights, look for a flash at each side of that threshold at the same instant.",
    "A sequence of flashes racing toward the threshold": "A flash that seems to travel toward the runway comes from a sequenced approach light system. With REIL you see both sides of the threshold flash together.",
    "Two quick white flashes between green flashes": "That quick double white between greens identifies a military airport beacon. For the particular runway, look for two lights flashing together, one on each side of the threshold."
  },
  "ap5-11": {
    "A lighted water airport": "Watch which color follows white. A lighted water airport uses yellow. The single white flashes alternating with green point to a lighted land airport.",
    "A lighted civilian heliport": "A lighted heliport adds yellow to the sequence of green and white. With only green and single white flashes repeating, look for a lighted land airport."
  },
  "ap5-12": {
    "The tower has closed and Class D has reverted to Class G": "The beacon can be on while the tower is open. At noon it may signal poor visibility or a low ceiling. Check published tower hours and airspace information separately.",
    "The airport is definitely below VFR minimums": "A light sensor or timer can switch it on. Check the actual report for a ceiling below 1,000 feet or ground visibility under 3 miles before drawing conclusions about the weather.",
    "The beacon confirms VFR conditions": "A daytime beacon in this Class D area can warn of a low ceiling or poor visibility. Get the actual ceiling and visibility before deciding whether you can land under basic VFR."
  },
  "ap5-13": {
    "5 clicks in 5 seconds": "Five clicks can dim the lights where intensity control is available. For your first request, fit seven clicks into five seconds to get the brightest available setting.",
    "7 clicks in 15 seconds": "You’ve got the count. The receiver needs all seven clicks within five seconds. The longer interval to remember is 15 minutes of lighting after activation.",
    "5 clicks in 15 seconds": "Use seven clicks within five seconds for full available brightness. Think of five as the time window in seconds and 15 as the minutes the lights normally stay on."
  },
  "ap5-14": {
    "5 minutes from the most recent activation": "Five seconds is the window for the microphone clicks. Once the receiver responds, the standard runway edge lights have a 15-minute timer.",
    "15 minutes from the first pilot’s activation only": "Suppose the last pilot switched them on 14 minutes ago. You could have just a minute left. Keying them again as published starts a fresh 15 minutes.",
    "Until the last aircraft exits the runway": "The timer can run out while you’re still using the runway. A fresh activation just before the final approach segment gives you 15 minutes from that point."
  },
  "ap5-15": {
    "A water airport": "A water airport accounts for the white and yellow. The extra green and a rate around 40 flashes a minute together point to a heliport.",
    "A military airport": "Look for two quick whites between greens at a military airport. Here yellow joins the sequence, and 40 flashes per minute falls in the heliport range of 30 to 45.",
    "A civilian land airport": "A lighted civilian land airport normally alternates white and green at 24 to 30 flashes a minute. The yellow flash and faster pace both fit a heliport."
  },
  "ap5m-01": {
    "Begin crossing once you read back the clearance": "Runway entrance lights respond to detected traffic. Even after a readback, red can warn of an aircraft on final or moving fast on the runway. Remain stopped and tell ATC immediately.",
    "Cross when the lights go out without checking back": "Those lights can go dark just before moving traffic reaches your intersection. Stay stopped and tell ATC about the conflict. With the lights out, confirm your clearance and check the runway and approaches before moving."
  },
  "ap5-16": {
    "On it": "The near white bar is only half the on-path picture. The far one should be red. Seeing white from both puts your eyes above both transitions, high on approach.",
    "Below it": "Each bar sends white light above its transition and red below. Low would give you two reds. Two white bars mean high, even with perfect runway alignment."
  },
  "ap5-17": {
    "Add power and level off until one bar goes white": "Leveling off might bring a white bar back into view while your speed is still changing. This late, a large correction leaves little time to stabilize. Go around now.",
    "Raise the nose to bring the runway into view": "Raising the nose alone can cost airspeed when you’re already low. Both reds and the need for a big correction on short final are reasons to start the go-around now."
  },
  "ap5-18": {
    "From white to red": "White to red is what you’d see as your viewing angle decreased. Here you move up through the beam, from its red lower part into white.",
    "From green to red": "Green marks the path on a single-light tri-color system. Each bar of this VASI has a red lower beam and a white upper beam. You’re moving into the white.",
    "From red to amber": "Amber can mean high on a tri-color indicator. For this bar, picture just two layers. Your increasing angle takes you from red below the transition to white above it."
  },
  "ap5-19": {
    "Slightly high": "Count the units before you count the whites. Three whites and one red would show slightly high on a four-unit PAPI. One of each here is the full on-path indication.",
    "Slightly low": "With only two units, the next change as you drop below the path is for the remaining white to turn red. While the colors split evenly, you’re on the indicated path.",
    "Well below the indicated path": "Below both beam transitions you’d see red from both units. One still shines white toward you, so your eyes are between the two angles that bracket the path."
  },
  "ap5-20": {
    "Blue": "Blue lights outline the sides. Look between those rows for the steady green lights that follow the taxiway centerline, including around the bends.",
    "White": "White centerline lights can guide you along a runway. Once you’ve followed the alternating lights off it, look for a steady green line along the middle of the taxiway.",
    "Yellow": "Yellow alternates with green on the lead-off near the runway. Farther along the taxiway the centerline lights are steady green. Use the hold markings to judge when you’re clear."
  },
  "ap5t-01": {
    "Safe obstacle clearance regardless of lateral position": "You can see a VASI outside the area it protects. Red over white gives vertical guidance within its usable limits. Check published restrictions and line up visually before descending.",
    "Positive lateral alignment with the landing runway": "The bars can stay red over white as you move sideways. They tell you about height. Use the runway or its lights to establish alignment before descending on the VASI."
  },
  "ap5t-02": {
    "2,000 ft": "The alternating section itself is 2,000 ft long. You’ve just reached its far end. Once all the centerline lights turn red, only the final 1,000 ft remain.",
    "3,000 ft": "At 3,000 ft remaining you’d see the first red lights mixed with white. After another 2,000 ft the white lights disappear. That leaves 1,000 ft of all-red centerline."
  }
};

export default applyFeedback(notes, rev);
