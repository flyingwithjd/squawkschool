import rev from "../lessons/rev/gl12.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl12-01": {
    "Advection fog driven by strong winds": "Advection fog needs moist air moving over a colder surface. Here the ground itself can cool quickly under clear skies. With light wind and only a 2 °C spread, watch for radiation fog.",
    "Clouds building from daytime heating": "Daytime heating can lift air into cumulus clouds. Before dawn the ground has had all night to lose heat. Cooling from 22 °C to a steady 20 °C dew point could produce fog at runway level."
  },
  "gl12-02": {
    "Storms should end before the planned arrival": "Temporary storms could still overlap your whole approach. The window runs from 1800Z to 2000Z on the 12th, with 1900Z right in the middle. Recheck conditions and have a plan to stay clear.",
    "Storms are forecast to start after 2000Z": "The 1220 after the slash ends the temporary window at 2000Z on the 12th. Storms could affect your 1900Z arrival. The minus sign describes light rain. Even then the thunderstorm is dangerous. Plan to avoid it."
  },
  "gl12-03": {
    "4,100 ft MSL": "The 18 °F spread divided by 4.4 gives about 4.1 thousand feet above the field. The air started rising at 1,200 ft MSL, so add 1,200 to 4,100 for an estimated 5,300 ft MSL.",
    "2,900 ft MSL": "Subtracting 1,200 ft would convert an MSL altitude to height above this field. Here the rising air starts at the field. Add its estimated 4,100 ft rise to 1,200 ft for about 5,300 ft MSL.",
    "8,700 ft MSL": "A base at 8,700 ft MSL would require a 7,500 ft rise, enough to close a 33 °F spread. Here 81 minus 63 gives just 18 °F. That puts the estimate near 5,300 ft MSL."
  },
  "gl12-04": {
    "Take a vector through a gap in the line": "A vector through a closing gap can leave no way out. Tell ATC you need to stay clear. Wait or detour around the whole line, allowing at least 20 NM from each storm and extra room for movement.",
    "Stay under the bases in good visibility": "Even a clear view beneath the bases can hide severe downdrafts and wind shear. Wait or take a wide detour with a visual escape route, staying at least 20 NM from each storm."
  },
  "gl12-05": {
    "Nothing changes until you climb above 10,000 ft": "The Class E rule says “at or above” 10,000 ft MSL. At that exact altitude your 4 SM falls a mile short of the required 5 SM. Plan to stay below that boundary.",
    "Clear skies allow 3 SM at either altitude": "A cloudless sky can still be hazy enough to hide traffic. The 3 SM minimum applies at 9,500 ft MSL in Echo. At 10,000 ft you need 5 SM, a mile more than you have."
  },
  "gl12-06": {
    "Use the longer sight line if the tower clears takeoff": "A takeoff clearance lets you use the runway. Seeing a silo through one clear stretch leaves the airport’s 2 SM report in force. Basic VFR here requires at least 3 SM reported ground visibility.",
    "Use pilot visibility because the automated report is lower": "Use flight visibility for this takeoff test only when ground visibility goes unreported. A lower report still counts. Wait for at least 3 SM reported ground visibility before a basic VFR departure.",
    "Depart if you can stay at least 500 ft below the ceiling": "Even with 500 ft of cloud clearance, you still have to check ground visibility. The airport reports 2 SM, a full mile short of what you need for a basic VFR takeoff in Delta."
  },
  "gl12-07": {
    "You must wait for a Class C entry clearance": "Class B calls for an explicit clearance. For this Class C arrival, the controller used your call sign, establishing two-way contact. Meet the other entry requirements, keep listening and follow any instruction to stay outside.",
    "You have permission to join the pattern": "Your call sign in the reply establishes two-way communication for Class C. “Stand by” gives no pattern instructions. Maintain contact, comply with any direction to remain outside and wait for the controller’s next call."
  },
  "gl12-08": {
    "Tell approach your altitude and enter once they identify you on radar": "Approach can identify your airplane and altitude without approving a crossing. Ask specifically about the restricted area and remain clear until you have permission from the using or controlling agency.",
    "Monitor the charted frequency and enter if nobody reports a conflict": "A quiet frequency gives you no warning of hazards such as artillery fire. For this active area, obtain advance permission from the using or controlling agency or fly around.",
    "Remain below the nearby Class B shelf and keep using flight following": "Flying below Bravo can still put you inside the restricted area. Check its own altitude limits and times. Even with flight following, get the using or controlling agency’s permission before entering."
  },
  "gl12-09": {
    "Set up the radio and wait for an airport vector": "An airport vector may point beyond gliding range. At 3,000 ft AGL, establish best glide and pick a field you can reach with room to line up. Call for help as workload permits.",
    "Find the cause and try the complete restart sequence": "Altitude keeps dropping while you work through the restart. Establish the recommended glide speed and turn toward a suitable landing area within reach. Attempt a restart only if appropriate and time permits."
  },
  "gl12-10": {
    "Reset the open breaker and test the radio stack": "Resetting the breaker could send current back through damaged wiring. Leave it out, keep flying the airplane and use its electrical fire checklist to isolate power, including any standby source the procedure identifies.",
    "Open the air vents before identifying the fire": "Fresh air can feed a fire behind the panel. Follow the airplane’s electrical fire checklist immediately. In the 172S examples, isolate power, close vents to prevent drafts and ventilate only once the fire is out."
  },
  "gl12-11": {
    "Make a steep turn toward the last patch of clear air": "A steep turn adds workload just as you lose the horizon. Stabilize the airplane with small inputs and an instrument cross-check. Declare an emergency, tell ATC you lack an instrument rating and ask for help reaching visual conditions.",
    "Descend until the ground is back in sight": "You can reach terrain before you see it through the cloud. Maintain control by reference to the instruments. Tell ATC you’re in cloud without an instrument rating, declare an emergency and ask for help right away."
  },
  "gl12-12": {
    "Fly through the last day of this month": "Count from the inspection month. April was month one and this March was month twelve. March 31 was the last day covered. Wait for the annual and approval for return to service.",
    "Fly if a 100-hour inspection was done last June": "Check how the June inspection was signed off. An entry for a 100-hour inspection alone leaves March as the last annual. That annual ran out March 31, even for a pleasure flight."
  },
  "gl12-13": {
    "A pilot log entry and an estimate for the repair": "A pilot log entry alone leaves the failure unaddressed. Arrange deactivation with an “Inoperative” placard, or removal with the cockpit control placarded. Follow Part 43 for maintenance and records. A certificated, appropriately rated pilot or maintenance professional must find no hazard.",
    "A working taxi light and a test of the other lights": "Even with working taxi lights, a certificated, appropriately rated pilot or maintenance professional must rule out a hazard. Placard the cockpit control after removal or mark the deactivated light “Inoperative.” Perform and record maintenance under Part 43."
  },
  "gl12-14": {
    "File a report within 10 days without an immediate notification": "The ten days apply to the written report. The weakened spar needs major repair, making this an accident. The operator must also notify the nearest NTSB office immediately by the fastest available means.",
    "Notify the NTSB immediately and file a report only if requested": "Reporting only on request applies to certain incidents. The loss of wing strength requiring major repair makes this an accident. The operator must notify the NTSB immediately and file within 10 days.",
    "Wait for the repair estimate before deciding whether to notify": "The spar’s lost strength and need for major repair already establish substantial damage, whatever the bill. The operator must notify the NTSB immediately and file the accident report within 10 days."
  },
  "gl12-15": {
    "The owner’s generic model handbook and a copy of the latest annual entry": "A generic handbook may cover the same model while missing limits for installed equipment. The annual entry documents an inspection. Carry the current approved manual and supplements that apply to this particular trainer.",
    "The airframe and engine logs with the flight school’s checklist": "Check the logs at the desk to verify inspection status. A school checklist can help you run procedures, but this trainer also needs its current approved flight manual and applicable supplements aboard.",
    "The instructor’s notes on limitations and a blank loading sheet": "An instructor’s notes and a loading sheet can help you plan, but neither establishes the approved limits. Carry this airplane’s current approved manual and applicable supplements. Check its actual weight and balance data too."
  }
};

export default applyFeedback(notes, rev);
