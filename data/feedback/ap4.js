import rev from "../lessons/rev/ap4.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ap4-01": {
    "Yellow on black": "Yellow lettering on black tells you which taxiway or runway you occupy. Look for a red background with white lettering or a white symbol to identify a mandatory instruction.",
    "Black on yellow": "A yellow sign can point you toward a runway with a black arrow. As you approach the hold, look for the mandatory sign with the runway number in white on red.",
    "White on black": "A white number on black counts down the thousands of feet left on a runway. Keep the white lettering and change the background to red for a mandatory instruction."
  },
  "ap4-02": {
    "To your right": "An airplane landing on 15 would travel from your left toward your right. Its landing threshold is where it starts, on the left. The right-hand number, 33, identifies the other threshold.",
    "Straight ahead": "The intersecting runway is ahead of you. Its two thresholds lie off to the sides. Read the red sign like a small diagram, with the 15 threshold on your left and 33 on your right.",
    "Behind you": "Use the view from your present holding position. The numbers locate the ends of the runway you’re approaching. The first number, 15, is on the left, so its threshold is to your left."
  },
  "ap4-03": {
    "Enter after reading back the runway": "Reading back a runway assignment gives you no authority to enter here. The bar inside the white circle prohibits aircraft entry. Stop and check the route with Ground.",
    "Hold for a possible ILS approach": "An ILS hold would spell out ILS beside a ladder marking. This barred circle means aircraft must stay out. You could be facing the wrong way on a one-way taxiway.",
    "Approach the runway hold position": "A runway holding sign would give you runway numbers. A barred circle can guard a vehicle road that looks just like a taxiway. Keep out and resolve the route before moving."
  },
  "ap4-04": {
    "Your nosewheel is even with the sign": "When your nosewheel comes alongside the sign, most of the airplane may still be in the critical area. Use the sign to find the ladder and check that the tail and wings are past it too.",
    "The localizer needle has centered": "A centered needle in your cockpit can’t show whether your airplane is disturbing the signal on final. Report clear only after every part has crossed the ladder marking.",
    "The touchdown zone lights are in sight": "The touchdown zone lights identify part of the runway. The black ladder on yellow helps you find the ILS boundary. Check that the whole airplane is beyond the matching pavement marking."
  },
  "ap4-05": {
    "The red ILS panel": "The red ILS sign marks the hold that protects the radio signal. For the flight path of aircraft approaching Runway 15, match the word “approach” to APCH on the red sign.",
    "Whichever marking is nearer the runway": "Either boundary could be well back from the runway. Read the letters at each marking. The red 15-APCH sign identifies the hold that keeps taxiing aircraft out of the approach path.",
    "The yellow ILS boundary sign on exit": "The black ladder on yellow helps a pilot leaving the ILS critical area judge when it’s clear. For the approach-area hold, look for white 15-APCH lettering on red."
  },
  "ap4-06": {
    "Taxiway B is the next turn": "If Bravo were the next turn, you’d look for a black B and arrow on yellow. The yellow letter inside a yellow border confirms you’re already on Bravo.",
    "You are clear of Taxiway B": "Even after you pass a location sign, you can still be on the same taxiway. This bordered black panel names the taxiway under your wheels, Bravo."
  },
  "ap4-07": {
    "Where to turn onto the parallel taxiway": "For a turn, look for a taxiway letter and arrow. This drawing matches the four lines across your exit. Check that the whole airplane has crossed them before reporting clear.",
    "Where the ILS critical area begins": "An ILS boundary sign shows a ladder with connected rungs. These two solid and two dashed lines match the runway hold marking. Check that even your tail has passed it.",
    "When to start the radio frequency change": "At a towered airport, follow Tower’s instructions about switching to Ground. The four lines help you locate the runway boundary and judge when your entire airplane has crossed it."
  },
  "ap4-08": {
    "You’re approaching Runway 22": "On the way up to a runway hold, you’d expect white numbers on red. Yellow 22 on black confirms the runway you occupy. Compare your heading with about 220° magnetic.",
    "Turn here for Runway 22": "A turn toward 22 would use a black arrow and number on yellow. This bordered black panel places you on Runway 22. Check your assignment and clearance before takeoff.",
    "Runway 22 ends here": "The number names the runway under your wheels. Treat it as a cross-check on your heading and assignment. A sign counting down runway remaining would use a white numeral on black."
  },
  "ap4-09": {
    "A yellow B on black": "A yellow B on black answers “Where am I?” You’d already be on Bravo. For the turn, look for the colors reversed and an arrow beside the black letter.",
    "A white B on red": "Red calls attention to a mandatory instruction. To find your turn, look for Bravo’s black letter and a black arrow together on a yellow background.",
    "A white number on black": "White numbers on black tell you how much landing runway remains. For an exit onto Bravo, look for the yellow panel with a black B and an arrow toward the turn."
  },
  "ap4-10": {
    "Alphabetically from the left": "Charlie could come before Alpha if Charlie branches off farther left. Start at the first taxiway on your left and follow the arrows clockwise around the junction.",
    "By taxi distance to the nearest runway": "The order lets you match the arrows to the pavement you see ahead. Sweep clockwise from the first branch on the left, regardless of how far each route goes.",
    "Clockwise from the branch straight ahead": "Starting straight ahead would skip the left turns. Picture the branches as clock positions. Read from the first one on your left through twelve o’clock and around to the right."
  },
  "ap4-11": {
    "A holding position for two intersecting runways": "A runway hold would have white numbers on red. Here the yellow panel points the way toward two destinations. The left arrow applies to both 22 and 27.",
    "Runway 22 to the left and 27 to the right": "Different directions would get separate arrows and a vertical divider. That small dot lets 22 and 27 share one left arrow. Watch for the routes to split farther along.",
    "The runway changes from 22 to 27 at this point": "Read the dot as “and.” The sign points left toward Runways 22 and 27. It gives you a route to those runways without identifying the pavement you’re on."
  },
  "ap4-12": {
    "Taxiway 3 is the next exit": "An exit sign has a taxiway identifier and arrow on yellow. The white 3 on black tells you roughly 3,000 ft of landing runway still lie ahead.",
    "You’re on Runway 3": "Runway 3 would use a yellow 3 on a black location sign with a yellow border. This white 3 gives a distance, about 3,000 ft remaining.",
    "You’ve used 3,000 ft since the threshold": "Think countdown. The numbers get smaller as the far end gets closer. At the white 3, you have about 3,000 ft of landing runway ahead, subject to any earlier stopping limit."
  },
  "ap4-13": {
    "A clearance to cross an active runway": "An information sign might tell you which frequency to use to reach Ground. With the tower operating, you still need an explicit ATC clearance before crossing the runway.",
    "The runway hold-short limit in white": "Look for white numbers on red at a runway hold. The black text on a yellow information sign can warn that the tower can’t see part of the airport.",
    "The distance remaining in thousands of feet": "A runway distance sign uses a white numeral on black. Yellow information signs carry local details you might need as you taxi, such as the frequency for Ground."
  },
  "ap4-14": {
    "33 by itself": "Runway 33 starts at the opposite end for a full-length departure. At this entry, the red sign may name just the runway you’re about to use, Runway 15.",
    "The letter of the taxiway alone": "A nearby location panel can show your taxiway letter in yellow on black. The red panel identifies the runway ahead. At the full-length entry it can show 15 alone."
  },
  "ap4m-01": {
    "At the near edge of the runway pavement": "Before you ever reach the runway edge, your airplane could be under traffic on short final. Hold with the whole airplane behind the marking beside the red 15-APCH sign.",
    "Beyond the marking with the tail over it": "If the tail is over the line on the way in, the nose has already entered the protected area. Stop before any part crosses the marking at 15-APCH and await clearance."
  },
  "ap4-15": {
    "It names the runway you occupy": "If you were on Runway 22, a location sign could confirm it in yellow on black. The black 22 and arrow on yellow give you a route toward the runway.",
    "It points toward the nearest taxiway exit": "An exit arrow paired with a taxiway identifier such as B points to that taxiway. Pair the arrow with 22 and it shows the taxi route toward Runway 22.",
    "It marks the boundary for entering Runway 22": "You may still have several turns to go before reaching Runway 22. The yellow sign points the way. A red runway sign and pavement marking identify the actual hold."
  },
  "ap4-16": {
    "The runway hold lines farther ahead": "The runway hold is farther along than the limit ATC gave you. To protect the ILS signal, keep the entire airplane short of the yellow ladder beside the red ILS sign.",
    "The solid taxiway edge on the left": "A taxiway edge runs alongside you. Look across your path for two yellow lines joined by pairs of short bars. Stop before this ladder at the red ILS sign.",
    "The first green centerline light": "Green centerline lights trace the taxi path. Your stopping point comes from the ILS instruction. Keep the whole airplane behind the ladder at the red ILS sign until ATC clears you to proceed."
  },
  "ap4-17": {
    "Check that nobody is transmitting on CTAF": "Even with a quiet frequency, an airplane without a radio could be on final. Check the runway and both approaches visually. Stay short of 27 until you have adequate separation.",
    "Check for a response to your call from UNICOM": "UNICOM may offer wind or runway information. The decision to enter stays with you. Look both ways for aircraft on approach and check the runway for aircraft, people and vehicles.",
    "Look for a landing airplane on final for 27": "That checks just one approach. Look toward the Runway 9 approach too, then scan the runway itself for traffic or vehicles. Enter only when you have safe separation."
  },
  "ap4-18": {
    "On the left side of the runway": "On a taxiway you’d normally look left for direction signs before a junction. On a runway the exit sign sits on the exit side, so look right for Bravo.",
    "On both sides of the runway": "Runway distance signs can appear on both sides. An exit sign goes on the side of its turn. For Bravo, look right for the black B and arrow on yellow."
  },
  "ap4-19": {
    "The fuel ramp starts at the sign": "The sign can appear before the turn, with more taxiing still to go. The left arrow points along the route to fuel. Check your taxi instructions before turning.",
    "Turn left to stay on this taxiway": "FUEL names the place you want to reach. A taxiway letter would identify a particular branch. The arrow shows you that the route to fuel goes left here."
  },
  "ap4-20": {
    "A distance in feet": "Picture a sign for the fuel ramp at a fork. A distance alone would leave you guessing which branch leads there. The required arrow points along the route.",
    "A taxiway location panel": "A black location panel tells you which taxiway you occupy. The destination sign itself needs an arrow so you can tell which way leads to the place it names.",
    "The ground control frequency": "A frequency belongs on an information sign. On a destination sign, look beside the name for the arrow that points the way along the taxi route."
  },
  "fg65-1": {
    "The takeoff roll on Runway 4": "Read APCH as “approach.” A taxiway can pass under the path of an airplane about to land on 4. Hold the entire airplane behind the marking to keep your tail clear of that path.",
    "The Runway 4 ILS critical area": "The ILS critical area has its own red sign marked ILS at C. At B, the letters APCH tell you to protect the approach to Runway 4. Stop before the associated marking."
  },
  "fg65-2": {
    "The ILS critical area boundary": "Look for the ladder on H to identify the ILS boundary. The two solid and two dashed rows on G match a runway exit. Report clear only after the entire airplane has passed the runway marking.",
    "The point to hold for Runway 4’s approach": "An approach hold for 4 would carry 4-APCH in white on red. G repeats the runway hold lines as you see them on exit. Get the tail past the marking before reporting clear.",
    "The nonmovement area boundary": "A nonmovement boundary has one solid and one dashed yellow line on the pavement. Count four rows on G, the runway exit sign. Use it to help judge when the whole airplane has crossed."
  },
  "fg65-3": {
    "The airplane is on Runway 4": "Compare the color of the digits. The yellow 22 on F identifies your runway. The white 4 on L counts thousands of feet of runway remaining, about 4,000 ft.",
    "About 4,000 ft have passed since the threshold": "Watch the numbers decrease as you roll. A white 4 on black tells you about 4,000 ft of landing runway still lie ahead. The distance behind you depends on where you started.",
    "The next turnoff is Exit 4": "A runway exit sign uses black lettering and an arrow on yellow. The white 4 on black gives distance remaining in thousands of feet. Expect about 4,000 ft of runway ahead."
  },
  "ap4t-01": {
    "You’re on Runway 9–27 at the exit for Bravo": "Look at the background behind the B. Black means your airplane is already on Bravo. The red panel identifies the holding position for Runway 9–27 ahead. Check your clearance before crossing.",
    "Turn onto Bravo to reach Runway 9–27": "A turn onto Bravo would be shown by a black B and arrow on yellow. This yellow B on black confirms your position on Bravo. The red panel marks the hold for Runway 9–27."
  }
};

export default applyFeedback(notes, rev);
