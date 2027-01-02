import rev from "../lessons/rev/ap4.js?v=026efb1c50";
import { applyPractice } from "../lessons/rev/apply.js?v=026efb1c50";
// Guided follow-up [question, answer, other choice or null for typed, why, source?].
export const comparisons = {
  "ap4-02": ["From the opposite side of the runway you now face a red 33-15 sign. Where should you look for traffic on final to Runway 15?","To your right","To your left","The right-hand number points toward the Runway 15 threshold. An arrival to 15 approaches from beyond that end. Check both directions and get any required clearance before crossing.","AIM 2-3-8"],
  "fg65-1": ["Ground tells you to hold short of the instrument landing system critical area. You see the red ILS sign ahead. Which yellow marking goes with it?","Two solid lines joined by pairs of bars","Two solid lines beside two dashed lines","The crossbars make the ILS marking look like a ladder. Stop with the entire airplane short of it when instructed. The two-solid, two-dashed pattern marks a runway holding position.","AIM 2-3-5, 2-3-8"],
};

// Typed answers use the same fields as Mental math. A string is a runway designator.
export const entries = {};

// Self-check [question, model answer, source?]. Defaults to the original citation.
export const situations = {
  "ap4-01": ["You pass a black 18 and arrow on yellow, then approach a white 18 on red. Where does the message become mandatory?","At the white 18 on red. That sign marks a runway holding position. The earlier yellow panel pointed the way toward Runway 18.","AIM 2-3-8 · AIM 2-3-11"],
  "ap4-02": ["You’re holding at a red 26–8 sign. Which way across your windshield would a full-length departure on Runway 8 travel?","From right to left. The 8 on the right places its threshold to your right. A departure from that end heads toward the 26 end on your left."],
  "ap4-03": ["A truck heading to the hangars passes a red sign with a white circle and horizontal bar. What does that sign mean for your taxi route?","That symbol prohibits aircraft entry. The truck may be using a vehicle road that looks like a taxiway. Stay out and confirm your route."],
  "ap4-04": ["Leaving the ILS critical area, you pass a yellow sign with a black ladder. Why might a longer airplane need to taxi farther past it?","The sign locates the ladder on the pavement. A longer tail can still overlap that marking after the cockpit passes. Report clear only once the entire airplane is beyond it."],
  "ap4-05": ["Two separate yellow ladders cross a taxiway, one beside a red ILS sign and one beside a red 21-APCH sign. What does each hold protect?","The ILS hold protects radio guidance. The 21-APCH hold keeps the flight path to Runway 21 clear. Both can use ladder markings, so match the sign to the instruction.","AIM 2-3-5, 2-3-8 · AC 150/5340-1M §3.5"],
  "ap4-06": ["Ground asks if you completed the turn onto Echo. How would you answer after seeing a yellow E on a black panel with a yellow border?","Confirm you’re on Echo and give your call sign. The bordered black panel is a location sign. Its yellow letter names the taxiway under your wheels."],
  "ap4-07": ["On a runway exit a yellow sign shows two solid black bars above two dashed rows. In what order should the matching pavement stripes pass under you?","Dashes first, then solids. The sign faces exiting traffic and marks the runway boundary. Check that the last part of your airplane has passed the solid pair before reporting clear.","AIM 2-3-5 · AIM 2-3-9"],
  "ap4-08": ["Cleared for takeoff on Runway 24, you see a yellow 22 on a bordered black sign before starting the roll. What should you do?","Stay stopped and alert Tower immediately. The sign puts you on Runway 22. Report the mismatch and resolve your position and clearance before moving.","AIM 2-3-9 · AIM 4-3-18"],
  "ap4-09": ["You’re on Echo and Ground wants you to turn right onto Bravo. What should Bravo’s panel look like before the turn?","Look for a black B with a right arrow on yellow. The arrow shows the branch. After the turn, a yellow B on black could confirm you’re on Bravo.","AIM 2-3-9 · AIM 2-3-10"],
  "ap4-10": ["From Charlie, Echo branches left, Bravo goes straight and Alpha branches right. In what order would their arrows appear across a taxiway direction sign?","Reading left to right, expect Echo, Bravo, Alpha. Picture a clockwise sweep from the first branch on your left through straight ahead to the right."],
  "ap4-11": ["A yellow sign points right for 14•20. Why might the next sign send traffic for Runway 14 left and traffic for Runway 20 right?","The dot gives both destinations the same arrow at the first turn. They share part of the route. Farther on, separate arrows show where their paths split."],
  "ap4-13": ["A yellow panel reads “CTAF 122.8” in black. What should you compare with the sign before announcing your departure at this nontowered airport?","Check the published CTAF and your selected radio frequency against 122.8. This information sign gives a local frequency. On the wrong channel you could miss nearby traffic calls.","AIM 2-3-12 · AIM 4-1-9"],
  "ap4-14": ["The red sign at a full-length entrance reads 24. How should a midfield crossing sign read if the 24 threshold is on your right?","Expect 6–24. At midfield both numbers appear in the same order as the thresholds. At the full-length entrance the sign can show just the takeoff runway.","AIM 2-3-3 · AIM 2-3-8"],
  "ap4m-01": ["While you’re holding at 12-APCH as instructed, the arrival lands and turns off. What allows you to resume taxiing?","Wait for ATC to release the hold. The hold at 12-APCH protects the flight path to Runway 12, and another arrival could be following the one you saw.","AIM 2-3-5, 2-3-8 · 14 CFR 91.123"],
  "ap4-15": ["The taxi route to Runway 18 starts with a left turn onto Alpha. How would a direction sign and a destination sign each describe that turn?","Both would show a black left arrow on yellow. The direction sign would name the next taxiway with an A. The destination sign would show 18, the departure runway."],
  "ap4-16": ["Ground tells you to hold short of the ILS critical area. Which sign and marking identify your limit, and how might the sign differ on exit?","Stop before the yellow ladder beside white ILS lettering on red. The entire airplane must stay short until released. On exit a yellow sign with a black ladder can mark that boundary."],
  "ap4-17": ["At a nontowered field, final for 18 looks clear but you spot a glider approaching 36. How does that affect your departure on 18?","Stay short. The glider is landing toward you on the same pavement. Wait for safe separation, check both approaches and the runway again, and announce your intentions on CTAF."],
  "ap4-18": ["You’ll exit the runway to the right on Delta, then turn right again on Echo. Where would you expect each direction sign?","Look right for Delta and normally left for Echo. A runway exit sign stands on the exit side. On a taxiway, direction signs usually stand on the left before the junction."],
  "ap4-19": ["Ground directs you straight ahead to parking but a yellow FUEL arrow points right. How would you get to fuel instead?","Ask Ground for a route to fuel before turning. The arrow points along the taxi route toward fuel, but your instructions still take you straight ahead.","AIM 2-3-11 · AIM 4-3-18"],
  "ap4-20": ["A snowbank hides part of a yellow sign at a fork. Besides the word APRON, what would tell you which branch leads there?","Look for the black arrow. A destination sign pairs the place with the direction of travel. If you can’t confirm the route, stop somewhere safe and ask for help."],
  "fg65-1": ["Why might Ground hold you at a red 13-APCH sign while an airplane flies a visual approach without using the ILS?","The sign protects the flight path to Runway 13. A tall tail could intrude beneath an arriving airplane regardless of the guidance its pilot uses."],
  "fg65-2": ["On exit, your entire airplane is past the stripes beside a yellow sign with four black rows. What can you report with the ILS ladder still ahead?","You’ve cleared the runway. The ladder marks a separate limit here. Wait until every part of the airplane has crossed it before reporting clear of the ILS critical area.","AIM 2-3-5 · AIM 2-3-9"],
  "ap4t-01": ["Ground cleared you across Runway 6 at Charlie. What should you do at a yellow D on black beside white 6–24 on red?","You’re at the runway hold on Delta. The runway matches, but the clearance specified Charlie. Stay short and tell Ground exactly which signs you see.","AIM 2-3-8, 2-3-9 · AIM 4-3-18"],
};

// Optional lesson preview [page, illustration, label, questions, settings?].
export const diagrams = [
  ["ap4/learn","signs","Three signs for one runway",["ap4-01"],{"initial":{"group":"same","sign":"toff"}}],
  ["ap4/learn","signs","Runway thresholds",["ap4-02"],{"initial":{"group":"mand","sign":"hold"}}],
  ["ap4/learn","signs","No entry",["ap4-03"],{"initial":{"group":"mand","sign":"noent"}}],
  ["ap4/learn","signs","Leaving the ILS area",["ap4-04"],{"initial":{"group":"loc","sign":"ibound"}}],
  ["ap4/learn","signs","Compare APCH and ILS",["ap4-05"],{"initial":{"group":"mand","sign":"apch"}}],
  ["ap4/learn","signs","Taxiway location",["ap4-06"],{"initial":{"group":"loc","sign":"tloc"}}],
  ["gl4/incursion","worked","Runway boundary on exit",["ap4-07"],{"initial":0}],
  ["ap4/learn","signs","Runway location",["ap4-08"],{"initial":{"group":"same","sign":"rloc"}}],
  ["ap4/learn","signs","A turn onto Bravo",["ap4-09"],{"initial":{"group":"dir","sign":"taxiB"}}],
  ["ap4/learn","signs","Read a sign array",["ap4-10"],{"initial":{"group":"dir","sign":"dir"}}],
  ["ap4/learn","signs","Two destinations",["ap4-11"],{"initial":{"group":"dir","sign":"dest2"}}],
  ["ap4/learn","signs","Distance remaining",["ap4-12","fg65-3"],{"initial":{"group":"info","sign":"dist"}}],
  ["ap4/learn","signs","Local information",["ap4-13"],{"initial":{"group":"info","sign":"info"}}],
  ["ap4/learn","signs","Full-length entrance",["ap4-14"],{"initial":{"group":"mand","sign":"toff"}}],
  ["ap4/learn","signs","Approach area hold",["ap4m-01","fg65-1"],{"initial":{"group":"mand","sign":"apch"}}],
  ["ap4/learn","signs","Direction or destination",["ap4-15"],{"initial":{"group":"dir","sign":"to22"}}],
  ["ap4/learn","signs","The ILS sign and ladder",["ap4-16"],{"initial":{"group":"mand","sign":"ils"}}],
  ["ap4/learn","signs","Route to fuel",["ap4-19"],{"initial":{"group":"dir","sign":"dest"}}],
  ["ap4/learn","signs","Destination arrows",["ap4-20"],{"initial":{"group":"dir","sign":"dest"}}],
  ["ap4/learn","signs","Compare exit boundaries",["fg65-2"],{"initial":{"group":"loc","sign":"rbound"}}],
  ["ap1/prep","worked","Location and hold signs",["ap4t-01"],{"initial":0}],
];

applyPractice({ comparisons, entries, situations }, rev);
