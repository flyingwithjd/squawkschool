import rev from "../lessons/rev/gl6.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl6-01": {
    "98 KIAS": "The 98 KIAS recommendation goes with 2,200 lb. At 2,550 lb the maximum recommended speed in turbulent air is 105 KIAS. Recheck your weight as fuel burns. No speed protects against every load.",
    "90 KIAS": "At 1,900 lb, a given increase in lift produces a larger change in load factor. That lighter weight goes with 90 KIAS. Today’s 2,550 lb row gives a maximum of 105 KIAS. Keep control inputs smooth."
  },
  "gl6-02": {
    "The start of the green operating arc": "The green arc starts at a flaps-up stall reference. Find the two flap limits in the handbook. At 95 KIAS you’re below 110 for 10° but above 85 for greater extension.",
    "The maximum structural cruising speed": "The 129 KIAS structural cruising limit tells you where the yellow arc begins. Flaps have lower limits. At 95 KIAS the first 10° is within limits. Slow below 85 KIAS before extending farther."
  },
  "gl6-03": {
    "Hold 140 KIAS. The red line is the only speed restriction in turbulence": "The 163 KIAS red line applies even in smooth air. At 140 you’re in the yellow arc, which requires smooth air and caution. Slow before the bumps using the handbook guidance for your weight.",
    "Slow to 129 KIAS. The top of the green arc is the turbulence speed": "Check the weight table. Even at 2,550 lb the maximum recommended speed in turbulence is 105 KIAS. At 2,200 lb it drops to 98. The green arc ends at 129 for both.",
    "Hold 140 KIAS and avoid all changes in power": "With the throttle still, a gust can change the wing’s angle of attack and load in an instant. Leave the yellow arc before the rough air and follow the handbook’s turbulence guidance."
  },
  "gl6-04": {
    "The utility-category limit of +4.4 g": "Utility has its own weight, balance and cabin restrictions. Even a bag in the baggage compartment rules it out on this 172S. Your normal loading puts the flaps-up limit at +3.8 g.",
    "The normal-category ultimate load of +5.7 g": "Multiplying 3.8 by the 1.5 structural safety factor gives 5.7. That margin belongs to the design. The pilot must stay within +3.8 g, so even a 4.0 g pull exceeds the limit."
  },
  "gl6-05": {
    "96 KCAS": "Doubling stall speed would take four times the load. At 2 g use the square root of two, about 1.41. Multiply 48 by 1.41 for about 68 KCAS.",
    "48 KCAS": "At 60° of bank only half the lift points straight up. Holding altitude takes twice the lift, so the wing reaches its critical angle earlier as you slow, around 68 KCAS here.",
    "54 KCAS": "Check the size of the increase. Going from 48 to 54 adds about 13%. Doubling the load raises stall speed by about 41%, or 20 knots here. That gives 68 KCAS."
  },
  "gl6-06": {
    "Right aileron pressure": "Watch what moves. Ailerons control bank, and rolling right can initially yaw the nose left through adverse yaw. Use enough right rudder to oppose the left swing and keep the airplane coordinated.",
    "Forward elevator pressure": "Forward pressure lowers the nose in pitch. Picture the propeller slipstream pushing the tail to the right. Right rudder pushes the tail back left and brings the nose right."
  },
  "gl6-07": {
    "The wing needs less lift as it rises away from the runway": "The trainer still has the same weight to support. Near the pavement, the wing produces the needed lift with less induced drag. As the wing rises, that drag increases and can use up the power available for climbing.",
    "The propeller stops making thrust close to the ground": "The propeller can keep producing thrust while the airplane settles. As the wing leaves ground effect, induced drag rises. An early liftoff can leave the airplane too slow to climb clear of obstacles, even at full power."
  },
  "gl6-08": {
    "The wing can stall only once the nose rises above the horizon": "Picture the flight path still pointing steeply downhill while the nose starts up. The angle between the wing’s chord and the oncoming air can reach the stall angle before the nose reaches the horizon.",
    "The wing has a fixed stall speed at this weight and flap setting": "The published 1 g speed assumes a particular load. Pulling out sharply increases the load, so the wing can reach its critical angle at a higher speed with exactly the same weight and flaps."
  },
  "gl6-09": {
    "Right turns": "Look for approved signals or markings calling for right turns on this runway. Without them, use left turns when approaching to land at this Class G airport.",
    "Either direction if announced": "Your radio call helps other pilots find you. Someone listening may already be looking on the standard left downwind. With no right traffic indicated here, the rule calls for left turns."
  },
  "gl6-10": {
    "Take off": "For takeoff you’d need steady green on the ground. The flashing signal clears you to taxi. Confirm the taxi route and get specific authorization before crossing any runway.",
    "Return for landing": "That’s what flashing green means to a pilot in the air, who still needs clearance to land. You’re on the ramp, so read the ground column. You’re cleared to taxi."
  },
  "gl6-11": {
    "The airplane on the right yields": "Swap seats with the other pilot in your mind. They see you on their left. In this crossing between two airplanes, the one on the right has priority. You give way early.",
    "Both climb to avoid the crossing": "If both airplanes climb at the same rate, they’re still at the same altitude. Give way to the airplane on your right and stay well clear. Both pilots must keep looking."
  },
  "gl6-12": {
    "2,900 ft MSL": "Subtract the field elevation to check your height. At 2,900 ft MSL you’d be only 500 ft above the airport. The usual light piston pattern is 1,000 ft above it, or 3,400 ft MSL.",
    "3,900 ft MSL": "At 3,900 ft you’d be 1,500 ft above the field, where you might find turbine traffic. For this light airplane, add the usual 1,000 ft to 2,400 for 3,400 ft MSL.",
    "1,000 ft MSL": "At 1,000 ft MSL you’d be 1,400 ft below field elevation. Measure the pattern’s 1,000 ft up from the field instead. That puts downwind at 3,400 ft MSL."
  },
  "gl6-13": {
    "Moment rose by 300 lb-in and weight stayed the same": "Look at the direction first. Moving from 110 to 90 inches shortens the arm, so the same bag has less leverage. Its 20-inch move reduces total moment by 15 × 20 = 300 lb-in.",
    "Moment rose by 1,350 lb-in and weight stayed the same": "Adding a new 15 lb bag at 90 inches would add 1,350 lb-in. This bag was already aboard. Subtract its old 1,650 lb-in contribution first. The net change is a 300 lb-in decrease.",
    "Moment fell by 1,350 lb-in and weight stayed the same": "The bag still contributes 1,350 lb-in at its new station. Only the difference comes off the total. Moving 15 lb forward 20 inches subtracts 300 lb-in and shifts the CG forward. Recheck the loading limits."
  },
  "gl6-14": {
    "More pitch stability and easier stall recovery": "Imagine a gust raising the nose. With the CG farther aft, the airplane has less tendency to return to its trimmed angle of attack. Lowering the nose in a stall can be harder too.",
    "Higher stall speed from greater tail-down force": "Greater tail-down force goes with a more forward CG in a conventional trainer. Moving weight aft reduces that demand, but also reduces pitch stability and can make stall recovery harder.",
    "Unchanged pitch stability because total weight is the same": "Slide a bag back and the scale still reads the same. You’ve moved the balance point closer to the tail, reducing its leverage. Expect less pitch stability and more difficulty lowering the nose after a stall."
  },
  "gl6-15": {
    "A shorter roll and less climb performance": "In warmer, thinner air you need more true airspeed to see the same liftoff indication. With the same wind and less thrust, that takes more runway. Climb suffers too.",
    "A longer roll and a better climb rate": "The power loss follows you off the runway. Each intake stroke draws in less oxygen, leaving less spare power to climb after the longer ground roll.",
    "The same roll and climb because pressure altitude is unchanged": "Pressure altitude gives you one input to the takeoff chart. Move across the same row to a hotter temperature and density altitude rises. Expect a longer roll and a weaker climb."
  },
  "gl6-16": {
    "8,000 ft": "Adding 25 × 120 would count every degree above freezing. Standard here is 5 °C, so count just 20 degrees. Add 2,400 ft to 5,000 for about 7,400 ft.",
    "6,200 ft": "A 1,200 ft correction covers 10 °C above standard. The 15 °C sea-level standard drops to about 5 °C at this field. You’re 20 degrees over, so add 2,400 ft for roughly 7,400 ft.",
    "2,600 ft": "Hotter air is thinner, like the air higher up. The estimate should come out above 5,000 ft. Add 20 × 120 for about 7,400 ft, then check performance in the handbook."
  },
  "gl6-17": {
    "6 gallons": "Six gallons buys 45 minutes at this cruise setting, the night VFR minimum. For day VFR, add 30 minutes beyond the first intended landing. At 8 gallons per hour that’s 4 gallons. Leave extra margin.",
    "8 gallons": "Eight gallons gives you a full hour at normal cruise. The day VFR minimum is half that time, or 4 gallons. Add it to the fuel needed to reach your first landing in the forecast conditions."
  },
  "gl6-19": {
    "Take your friend along as a traffic lookout": "A second pair of eyes can help spot traffic. On an endorsed airplane solo, though, you must be the only person aboard. Your friend’s pilot certificate can’t turn a ride together into a solo flight.",
    "Carry your friend on a local daytime flight": "The passenger restriction applies even on a clear afternoon in the home pattern. As a student acting as PIC on this solo, you have to leave your friend on the ground.",
    "Take your friend if the instructor adds their name": "An instructor can limit where and when you solo. Adding a name can’t expand student pilot privileges to carrying a passenger. Fly alone under this endorsement."
  },
  "gl6-20": {
    "54.5 gallons": "Subtracting 1.5 gallons just once accounts for one wing. The other holds another 1.5 unusable gallons. Allow for both sides and you have 56 − 3 = 53 usable gallons.",
    "56 gallons": "All 56 gallons fit in the tanks, but you can’t count on the engine getting the last 1.5 gallons from each side. Start your fuel plan with 53 usable gallons.",
    "26.5 gallons": "You’ve got the usable amount for one full tank. Each wing holds 28 gallons, of which 26.5 are usable. Both wings together give 53 before start and taxi."
  }
};

export default applyFeedback(notes, rev);
