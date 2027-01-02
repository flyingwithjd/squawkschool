import rev from "../lessons/rev/ap7.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "ap7-01": {
    "A nationwide channel shared by all closed towers": "The word “common” means pilots at this field have a frequency to share. The next airport may use a different one. Check the CTAF designation for your destination.",
    "The frequency to open a flight plan": "Opening a flight plan is a separate task. The CTAF symbol tells you where to listen for nearby pilots and announce your position and plans after the tower closes.",
    "The automated weather broadcast": "A weather broadcast gives you conditions at the field. The CTAF symbol points to the channel where you can hear a pilot report downwind and tell others where you are."
  },
  "ap7-02": {
    "Emergency 121.5": "121.5 is an emergency frequency. With no tower, flight service station or UNICOM here, expect normal traffic calls on MULTICOM 122.9. Verify the published CTAF.",
    "UNICOM 122.8": "You might hear 122.8 at a field served by UNICOM. This field has no such station. Check the airport listing for MULTICOM 122.9 for pilot-to-pilot calls.",
    "The nearest tower’s frequency": "Pilots flying this pattern need a common channel even if a tower operates nearby. With none of the three services here, look for 122.9 as the published CTAF."
  },
  "ap7-03": {
    "5 miles out, downwind, base, final, then clear of the runway": "The pattern calls are in the right order. Move your first report out to about 10 miles so other pilots have more time to find you and plan their spacing.",
    "10 miles out, midfield, short final, then clear of the runway": "Ten miles is a good start. Pilots entering the pattern also need to hear where you are on downwind, base and final. Make another call when you’re clear of the runway.",
    "5 miles out, midfield, short final, then clear of the runway": "Start about 10 miles out. Give updates as you enter downwind, base and final so a departing pilot can picture your progress. Report clear once you’ve left the runway."
  },
  "ap7-04": {
    "It replaces the aircraft identification": "The call sign tells listeners which airplane to look for. The airport name tells them which field you mean. Keep both, repeating the field at the end because nearby airports can share the frequency.",
    "It confirms the airport is listening": "A self-announce call may get no reply at all. Another pilot on the same frequency may hear only your last few words. Repeating the airport name helps that pilot place the traffic."
  },
  "ap7-05": {
    "Add it if you cannot see the traffic pattern": "If you can’t see the pattern yet, give pilots a place to look. Report your distance, direction, altitude and plans. Skip the general request and keep listening and scanning.",
    "Use it only when the tower is closed": "A closed tower is exactly when other pilots need a clear position report. Give the airport, your identification, position and intentions. Leave room for the next call without asking everyone to reply."
  },
  "ap7-06": {
    "A landing clearance once you report final": "Calling final tells pilots where to look. It can’t turn a UNICOM suggestion into a landing clearance. Use the west wind report to assess 27 and check for conflicts yourself.",
    "Assurance that the runway is clear": "A west wind at eight explains why 27 looks good. An airplane could still be back-taxiing on it. Use the recommendation along with your own scan of the runway and approaches.",
    "Priority over traffic using the other end": "Imagine an airplane already on final for 9. UNICOM’s recommendation gives you no priority over it. Check both ends and keep clear while you coordinate a safe plan."
  },
  "ap7-07": {
    "From above, descending over the near runway end": "You’re already at the altitude where other pilots expect to find you. Descending from above could hide an airplane underneath. Stay level and join downwind at 45° opposite midfield.",
    "Level and perpendicular to downwind at the base turn": "At the base turn, a pilot ahead may already be descending and turning across your path. Join downwind earlier, level on a 45° angle abeam midfield, so you have room to fit in.",
    "Climbing on the 45° from below pattern traffic": "A raised nose in a climb could hide another arrival. Keep the 45° angle, but join level at pattern altitude opposite the runway midpoint. Scan for traffic before merging."
  },
  "ap7-09": {
    "Straight out, or 45° right at pattern altitude to avoid the downwind": "The diagonal exit follows the pattern’s turns. Here you can fly straight out or turn 45° left once beyond the runway’s departure end at pattern altitude. Look for arriving traffic before turning.",
    "Turn left as soon as the wheels are clear, then climb past the hangars": "Liftoff can happen well before the runway ends. Keep climbing straight ahead. For a left 45° exit, wait until you’ve passed the departure end and reached pattern altitude.",
    "Cross the downwind by turning 90° left at 500 feet": "Turning 90° onto crosswind is for staying in the pattern. To leave, fly straight out or turn 45° left beyond the departure end after reaching pattern altitude. Reaching 500 feet alone tells you too little."
  },
  "ap7-10": {
    "It reserves the runway until the pilot lands": "A nine-mile call gives others time to look along final. It grants no reservation. Coordinate spacing and remember that even a lower airplane may never cut in front of or overtake traffic on final.",
    "It makes the straight-in the preferred entry": "The FAA discourages VFR straight-ins because of the collision risk. The early call helps pilots coordinate and confers no special priority. Look out along final before turning base and avoid cutting anyone off.",
    "It requires everyone on downwind to leave the pattern": "Pilots on downwind can often adjust spacing while keeping the arrival in sight. The call alone gives the arriving pilot no special priority. Coordinate, stay clear and avoid turning in front of traffic on final."
  },
  "ap7-11": {
    "Use the longest of the available runways": "Length can rule out a runway. Here both already meet your needs. Favor the one facing most nearly into the wind. At the same approach airspeed, more headwind means less groundspeed at touchdown.",
    "Use the runway closest to parking": "Parking affects the taxi after landing. First compare each suitable runway’s direction with where the wind comes from. With no traffic or local preference, normally use the one that gives the most headwind."
  },
  "ap7-13": {
    "Report to the last approach frequency instead": "The pilot on downwind may never hear a call to Approach. Use this airport’s published CTAF to tell local traffic where you are and how you plan to join.",
    "Request sequencing from the weather broadcast": "A weather broadcast can help you choose a runway. It can’t put you in sequence. With the tower closed, announce your position and intentions on CTAF and look for traffic."
  },
  "ap7-14": {
    "Along the downwind, descending to join the traffic below": "A pilot level on downwind may have no idea you’re directly overhead. Fly well clear before descending, then come back at pattern altitude where you can see and join the traffic.",
    "Over midfield, descending toward the intersection": "Midfield gives you a view of the indicators, but a descending crossing can put you in the path of another arrival. Stay above the flow until well clear, then descend outside it.",
    "Above the runway while turning toward base": "Turning toward base from overhead could put you across the path of someone coming off downwind. Take the extra altitude well outside the pattern, descend there and return for a level entry."
  },
  "ap7-15": {
    "Runway 6": "Facing about 060° on 6 puts the 250° wind nearly at your back. Turn the picture around to Runway 24. At about 240°, you get nearly 12 knots of headwind.",
    "Runway 18": "Using the rounded headings, 250° is 70° off the nose on 18. That gives about 4 knots of headwind. On 24 the angle is only 10°, giving nearly 12 knots.",
    "Runway 36": "Facing north on 36 puts the 250° wind about 110° off your nose, behind your left wing. That gives some tailwind. Runway 24 faces almost straight into the wind."
  },
  "ap7-16": {
    "Descend while crossing the runway to join downwind": "A direct midfield entry would already be level at 1,000 feet here. Crossing at 1,500, carry the extra 500 feet well clear of the pattern, descend outside and return on the 45°.",
    "Start the descent as you merge with the 45° traffic": "If you save the descent for the merge, you could come down on traffic at 1,000 feet. Lose the 500 feet well clear, then return level on the 45° and yield to downwind traffic."
  },
  "ap7-17": {
    "Enter Runway 27 as instructed": "“Line up” already lets you enter 27 after checking for traffic. “Wait” is the limit. Hold in position until tower specifically clears your airplane for takeoff and it’s safe to go.",
    "Align with the runway centerline": "Aligning on the centerline facing down 27 completes the first part of the instruction. Even if the last arrival turns off, wait for your own takeoff clearance before starting the roll."
  },
  "ap7-18": {
    "Runway 27 via Bravo, cross Runway 18, Skyhawk 831FW": "Changing “hold short” to “cross” puts you on a runway Ground told you to stay off. Read back “Runway 27 via Bravo, hold short of Runway 18, Skyhawk 831FW” and stop before the lines.",
    "Runway 27 via Bravo, hold short of Runway 18, Skyhawk 813FW": "The route and hold are right. Swapping 831 to 813 changes your call sign. Include Skyhawk 831FW with Runway 27, Bravo and the hold short of 18 so Ground knows who heard the limit.",
    "Runway 27 via Bravo, cross Runway 18, Skyhawk 813FW": "Check two details before moving. Your digits are 831, and Ground said to hold short of 18. Read back Runway 27 via Bravo, the hold at 18 and your full call sign, Skyhawk 831FW."
  },
  "ap7-19": {
    "Tower does once it clears you to land": "You may see a conflict before the controller does. Your duty to see and avoid continues after landing clearance whenever weather permits. Take action to avoid the traffic and alert tower.",
    "Only the aircraft flying behind you": "Even if another pilot must give way, you may be the first to spot the conflict. Each pilot must see and avoid when conditions permit. Take action and advise the tower."
  },
  "ap7-20": {
    "The first approach frequency on the sectional": "Approach may still be working aircraft after 2100. For pilots in the pattern at 2130, use the CTAF identified in that airport’s Chart Supplement entry and check for changes.",
    "The tower’s ground control frequency": "Ground normally handles surface movement during tower hours. For your arrival 30 minutes after closing, check which frequency the Chart Supplement marks as CTAF. Often it’s the tower frequency."
  },
  "ap7t-01": {
    "You can fly a lower pattern beneath the established one": "A lower pattern could put you under descending traffic, and the runways still intersect. Use the longer one only if you can avoid the established flow, including possible go-arounds. Otherwise wait or divert.",
    "You announced the longer runway before anyone else called": "An early call helps others find you. It gives no priority at the intersection. Check approaches, departures and possible go-arounds for conflicts. Coordinate and wait or divert if you can’t stay clear."
  },
  "ap7t-02": {
    "Descend below pattern altitude and merge underneath": "Merging below the trainer could hide you just as the other pilot starts descending. Stay outside the flow, keep the trainer in sight and rejoin level at pattern altitude with enough spacing.",
    "Announce the entry and turn ahead of the trainer": "A radio call can warn the trainer without opening a safe gap. Stay clear of downwind, watch the traffic and try the 45° entry again when you can join without cutting anyone off."
  }
};

export default applyFeedback(notes, rev);
