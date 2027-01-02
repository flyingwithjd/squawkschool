import rev from "../lessons/rev/gl19.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl19-01": {
    "Add 20% for wind and a grass increment based on total distance": "The 20% wind increase fits. Now separate the ground roll from the airborne climb. Grass affects the wheels on the runway, so add 15% of ground roll to the obstacle estimate. Using the whole distance overstates that increment.",
    "Add 10% for wind and a grass increment based on ground roll": "Ten percent covers just the first 2 kt of tailwind. At 4 kt you have two increments, so increase the distances by 20%. For the separate dry grass addition use 15% of the ground roll.",
    "Add 10% for wind and a grass increment based on total distance": "Count the 2 kt steps in 4 kt. Two steps add 20% for wind. For grass, the table directs you to the ground roll column even when you’re estimating the distance to clear 50 ft. Add 15% of that roll."
  },
  "gl19-02": {
    "The two areas exceed their combined limit by 20 lb": "Adding 40 and 80 gives exactly the 120 lb combined limit. Check the rear compartment separately. Area B is limited to 50 lb, so 30 lb must come out of B. Recalculate weight and balance after any change.",
    "Area A has to be full before you can use B": "Baggage can go in B while A still has room. B has its own 50 lb limit. Moving 30 lb forward gives 70 in A and 50 in B. Recheck the new moment and CG before flying.",
    "Nothing, the combined 120 lb is permitted": "A legal total can hide an overloaded compartment. Check the 80 lb against B’s own 50 lb limit. Move or remove at least 30 lb from B and verify weight, moment and CG again."
  },
  "gl19-03": {
    "A higher stall speed even with the same weight and flap setting": "An aft CG can actually lower the stall speed slightly in a conventional trainer. Recovery can still be harder because pitch stability decreases. The airplane offers less help lowering the nose to reduce angle of attack.",
    "More tail leverage and a stronger nose-up trim force": "Moving the CG aft brings it closer to the tail, shortening the tail’s lever arm. Pitch stability decreases. You need to reduce angle of attack to recover, and too much aft loading can leave insufficient nose-down control.",
    "A greater critical angle of attack that delays the stall break": "Moving bags leaves the wing’s critical angle of attack essentially unchanged. What changes is pitch stability. With the CG farther aft, the airplane has less tendency to lower its nose, making it harder to reduce angle of attack."
  },
  "gl19-04": {
    "1.4 G and about 59 kt": "About 1.4 G fits a coordinated level turn at 45°. At 60°, half the lift points upward, so holding altitude takes 2 G. Multiply 50 kt by the square root of 2 to get about 71 kt.",
    "2 G and about 59 kt": "The 2 G load is right. Turn it into a speed multiplier by taking its square root, about 1.41. At the same weight and configuration, 50 kt times 1.41 gives roughly 71 kt.",
    "1.4 G and about 71 kt": "The 1.4 belongs in the speed calculation. At 60° of bank the wing needs twice the lift to hold altitude in a coordinated turn. That’s 2 G. Its square root takes the stall speed from 50 to about 71 kt."
  },
  "gl19-05": {
    "A completely blocked fuel vent": "A vent blockage can restrict fuel flow. Selecting one magneto tests whether the other stops firing. An open ground wire can leave both firing with no RPM drop. Stay grounded, resolve the fault and treat the propeller as live.",
    "Insufficient vacuum at the heading gyro": "Gyro suction and magneto grounding are separate systems. If the switch can’t ground one magneto, both may keep firing and RPM can stay steady. Have the abnormal check resolved before departure and stay clear of the propeller."
  },
  "gl19-06": {
    "It has a carburetor for low power and injectors for cruise": "The 172S uses fuel injection at every power setting, including descent. It has no carburetor. Air still enters through an inlet and filter that can become blocked in icing conditions.",
    "Its heated injectors protect the entire induction air path": "Trace the air before it reaches the cylinders. It passes through an inlet and filter where ice can restrict flow in icing conditions. Fuel injection removes the carburetor from that path without protecting the intake.",
    "Above freezing, neither type of engine can get induction ice": "Fuel evaporation and the pressure drop inside a carburetor can cool it below freezing even at 60°F. This 172S uses fuel injection. In icing conditions, ice can still restrict airflow through its intake."
  },
  "gl19-07": {
    "Clearing low clouds as the temperature and dew point draw together": "A narrowing spread puts the air closer to saturation. As moist air crosses the colder surface, droplets can form near the coast. Watch for lower stratus or fog and check the latest visibility.",
    "Growing cumulus as the cold surface heats air near the ground": "Cumulus favors rising, unstable air. This coast cools the air touching it and the stable layer resists mixing. Moisture can collect near the surface, bringing fog or low stratus and reduced visibility.",
    "A rising cloud base as the air approaches its dew point": "Cooling from below brings the lowest air toward saturation first. Condensation can occur right at the surface. Watch the shoreline airport for a lowering ceiling or advection fog as that moist air moves in."
  },
  "gl19-08": {
    "5 SM, 1,000 ft below, 1,000 ft above, 1 SM horizontal": "The 5 SM row starts at 10,000 ft MSL above 1,200 ft AGL. Here you’re at 6,500 ft MSL. Night minimums are 3 SM visibility with cloud clearances of 500 ft below, 1,000 ft above and 2,000 ft horizontal.",
    "1 SM, 500 ft below, 1,000 ft above, 2,000 ft horizontal": "One mile fits the daytime row above 1,200 ft AGL and below 10,000 ft MSL in Class G. At night visibility increases to 3 SM. Cloud clearances stay 500 ft below, 1,000 ft above and 2,000 ft horizontal."
  },
  "gl19-09": {
    "Two-way contact before entering the outer area": "Check the position and altitude of the actual Class C shelf. The procedural outer area leaves you in Class E here, where participation is voluntary. Establish two-way communication with ATC before entering Class C.",
    "A clearance from approach before crossing the boundary": "Class B calls for an explicit entry clearance. This outer area remains Class E, so calling approach for services is optional. If you continue into Class C, establish two-way radio contact first."
  },
  "gl19-10": {
    "075° and about 112 kt": "Face east. Wind from 210° blows from behind your right shoulder, pushing you left and helping you reach 112 kt. A 075° heading adds to the drift. Point 15° right of course to 105° to cancel it.",
    "105° and about 82 kt": "The crab to 105° is right. Wind from 210° blows toward 030°, so it helps you eastward. Add the 15 kt tailwind to about 97 kt of airspeed along the course for roughly 112 kt.",
    "075° and about 82 kt": "Draw the wind arrow from 210° toward 030°. It pushes you north and east. Steer south of east, about 105°, to cancel the northward drift. The eastward push raises groundspeed to about 112 kt."
  },
  "gl19-11": {
    "Below the day minimum and 20 minutes short of your plan": "Forty minutes would miss the 45-minute night requirement. By day it beats the 30-minute minimum by ten. You’re still 20 minutes short of your own target. Add fuel if loading allows or plan a stop.",
    "Above both reserves since they refer to fuel on departure": "Make the check before departure using the fuel you expect to have left at the first landing point. Forty minutes beats the day requirement of 30 and misses your target of 60. Change the fuel plan before leaving.",
    "At the day minimum with no extra fuel for a diversion": "Thirty minutes at normal cruise is the day VFR minimum after reaching the first intended landing point. Forty minutes gives ten above that. You planned for an hour, so find another 20 minutes of fuel or revise the trip."
  },
  "gl19-12": {
    "The new airport closes it when you arrive on the ramp": "Even a tower at B may have no record of your active VFR flight plan. Contact Flight Service immediately with your original destination and landing location. Confirm closure so a search doesn’t start for an overdue flight.",
    "The plan closes with your last radar contact": "Radar service and a VFR flight plan end separately. Flight Service can still be expecting you at the original destination. Report the diversion and landing now and confirm closure. An open plan can trigger a search."
  },
  "gl19-13": {
    "The horizontal distance to the nearest runway threshold": "DME measures slant range to the transmitting station. The nearest runway could be miles away. Directly overhead, your height above the station accounts for the whole reading. About 6,076 ft equals 1 NM.",
    "The ground track remaining to the station’s radial": "A VOR radial gives direction from the station. DME gives slant range, the direct distance back to that station. Here the line runs straight down about 6,076 ft, or 1 NM.",
    "The horizontal range plus a 1 NM instrument correction": "Imagine doubling your height directly overhead. At about 12,152 ft above the station, the slant range would be roughly 2 NM. DME measures along that line of sight. There’s no fixed mile to subtract."
  },
  "gl19-14": {
    "Depart after letting a passenger monitor you": "A passenger might miss a change in your reaction time just as you could. Postpone. FAA guidance calls for at least 60 hours after the last diphenhydramine dose. Check the illness and any other ingredients with an aviation medical examiner.",
    "Use the eight-hour limit for alcohol instead": "The eight-hour restriction covers alcohol. Diphenhydramine can impair you even if you feel alert. Stay grounded for at least 60 hours after the last dose under FAA guidance and review the illness and full ingredient list before flying."
  },
  "gl19-15": {
    "An improving forecast raised your confidence in the route": "The new information is a late passenger, with no evidence the weather improved. Ask what ceiling you’d accept without the meeting. Keep the 3,000 ft limit and plan a delay or diversion before losing options.",
    "A personal cutoff changed the regulatory VFR minimums": "A personal cutoff can give you more margin than the rules require. Lowering it leaves the regulations unchanged. Here the meeting cost you 1,000 ft of planned margin. Restore the limit and arrange another way to get there.",
    "The lower cloud base changed the charted terrain elevations": "The terrain stays put. A lower cloud base can leave less room above it, just when the passenger’s deadline is pushing you to accept less clearance. Keep the original cutoff and choose a safer plan."
  },
  "gl19-16": {
    "Let your friend pay the entire cost of the flight": "Planning to go anyway helps establish a common purpose. You still owe at least your share. With two aboard, if eligible fuel, oil, airport and rental costs total $180, pay at least $90 yourself.",
    "Split annual insurance and the cost of maintenance": "Insurance and maintenance are outside the expense-sharing list. For this common-purpose flight, add fuel, oil, airport expenses and rental fees. With just you and your friend aboard, you pay at least half that sum."
  },
  "gl19-17": {
    "No, the normal period ended after the second June": "The second June would be the 24-month mark for someone at least 40 at the exam. At 35 you get 60 months. After 30 months you’re halfway to the end of the fifth June.",
    "No, the normal period ended after the first June": "One year is too short for these private privileges. At 35 on exam day, count 60 calendar months beginning in July. Thirty months is still within that period, which runs through the fifth June.",
    "Yes, through the birthday following the fifth June": "Use your birthday to find your age at the exam. Then set it aside. At 35 you get 60 calendar months after the exam month, through June 30 five years later."
  },
  "gl19-18": {
    "One hour with an instructor and a fresh flight review endorsement": "The flight review still fits the 24-calendar-month window. Four months off leaves you outside the separate 90-day passenger rule. Before carrying your friend, make three takeoffs and three landings as sole manipulator in a single-engine land airplane like this one.",
    "Three full-stop landings at night in the exact Skyhawk model": "For this daytime trip in a tricycle-gear Skyhawk, touch-and-goes can count. You need three takeoffs and three landings within the preceding 90 days as sole manipulator in the same category and class. Another qualifying model can work."
  }
};

export default applyFeedback(notes, rev);
