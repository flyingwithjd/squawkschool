import rev from "../lessons/rev/gl3.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl3-01": {
    "Lift exceeds weight and thrust equals drag": "If lift exceeded weight, the airplane would start accelerating upward. Steady altitude calls for equal lift and weight here. With speed steady too, thrust balances drag.",
    "Lift equals weight and drag exceeds thrust": "Extra drag would slow the trainer down. The constant speed tells you thrust matches drag. With wings level and altitude steady, lift also balances weight."
  },
  "gl3-02": {
    "Drag": "Draw drag along the relative wind, pointing back along the airplane’s path through the air. Turn that line 90° to draw lift, even when the wings are banked.",
    "Thrust": "A trainer’s propeller pulls along its shaft. Lift is the part of the aerodynamic force that acts at right angles to the oncoming air.",
    "Weight": "Weight points toward Earth. It can be perpendicular to the airflow in level flight, but try drawing a climbing turn. Only lift keeps that right angle by definition."
  },
  "gl3-03": {
    "Through the wing, opposite the tilted lift vector": "Opposite the tilted lift arrow would be down and to the right. Gravity still pulls straight down through the center of gravity. That leaves part of lift free to turn the airplane left.",
    "Through the wing, perpendicular to its chord": "Picture a plumb line hanging motionless beside the runway. Draw weight in that direction through the airplane’s center of gravity. You can leave the wing chord out of the drawing.",
    "Through the center of gravity, along the relative wind": "The center of gravity is the right starting point. An arrow along the relative wind would point aft in a level turn. Draw weight straight toward Earth."
  },
  "gl3-04": {
    "Chord line and the horizon": "The wing can point the same way against the horizon in a climb and a descent. The oncoming air changes direction relative to the wing. Measure from that relative wind to the wing’s chord.",
    "Fuselage axis and flight path": "The wing can be mounted at an angle to the fuselage. Draw its chord from leading edge to trailing edge. Compare that line with the relative wind, which blows opposite the wing’s motion through the air."
  },
  "gl3-05": {
    "Decreases": "The drop comes after the peak. As the wing approaches its critical angle from below at this fixed speed, its lift coefficient rises and the wing makes more lift.",
    "Stays the same": "Even at a fixed speed, changing how the wing meets the air changes the pressure on its surfaces. Increasing the angle toward critical gives a larger lifting force.",
    "Becomes zero": "The critical angle marks the peak of the lift curve. Lift builds as you approach it, and even a stalled wing can still produce substantial lift."
  },
  "gl3-06": {
    "Decrease angle of attack": "Both changes would cost you lift. Slowing reduces dynamic pressure, and reducing the angle would lower the lift coefficient too. You need a larger angle to compensate.",
    "Keep angle of attack constant": "At the same angle, flying at 90% of the original speed gives about 81% of the lift because 0.9 × 0.9 = 0.81. Increase angle of attack to make up the difference.",
    "Keep the same pitch regardless of the flight path": "Pitch compares the nose with the horizon. Angle of attack compares the wing with the oncoming air. With the path still level, the wing needs a larger angle as you slow."
  },
  "gl3-07": {
    "Higher static pressure": "The pressure that rises with speed is dynamic pressure. Along this streamline the total stays constant, so the faster air has less static pressure.",
    "The same static pressure because the height matches": "Matching heights takes one variable out of the comparison. Speed still matters. More of the same total pressure is dynamic at the faster point, leaving less static pressure.",
    "Higher total pressure because the wing adds energy": "Air can speed up over a wing without receiving extra energy. A drop in static pressure supplies the increase in dynamic pressure, keeping their sum unchanged here."
  },
  "gl3-08": {
    "Parasite drag": "Parasite drag generally falls as you slow. The wing still has to support the same weight, so you raise the angle of attack. That increases the drag associated with producing lift, called induced drag.",
    "Form drag": "Form drag comes from the shape of parts such as the cowling. It usually decreases as you slow. Holding altitude at the slower speed requires more angle of attack, which raises induced drag.",
    "Skin friction drag": "Skin friction comes from air flowing along the airplane’s surfaces and generally falls as you slow. The increase comes from making the same lift at a lower speed. That costs more induced drag."
  },
  "gl3-09": {
    "Power required is at a minimum": "The two drag curves cross at minimum total drag. Power required is drag times true airspeed. Slow slightly from here and speed falls enough to outweigh the small drag increase, so power required still falls.",
    "The airplane is on the verge of a stall": "A stall depends on reaching the critical angle of attack. The crossover tells you where induced and parasite drag add up to the smallest total for the lift you need.",
    "The wing is at zero angle of attack": "At zero angle of attack a cambered wing can make lift while a symmetric wing makes none. The crossover identifies minimum total drag. The angle needed there depends on the wing."
  },
  "gl3-10": {
    "It roughly doubles": "The speed ratio is 120 ÷ 60 = 2. Parasite drag varies roughly with speed squared, so apply that factor twice. Twice the speed gives about four times the drag.",
    "It falls by about half": "Induced drag can fall as you speed up while carrying the same load. Parasite drag grows with dynamic pressure, which is four times as great at 120 kt as at 60 kt.",
    "It stays about the same": "Keeping the gear and flaps in place keeps the shape much the same. The air still meets that shape twice as fast, producing about four times the parasite drag."
  },
  "gl3-11": {
    "74 KIAS": "The handbook gives 74 KIAS for best rate of climb at sea level with power. With the engine out, the maximum glide entry gives 68 KIAS for this weight and flap setting.",
    "62 KIAS": "At sea level, 62 KIAS is the best angle of climb speed with power. Gliding that slowly here adds induced drag. For the most distance in still air, the handbook gives 68 KIAS.",
    "85 KIAS": "At 85 KIAS you cover ground faster, but extra parasite drag costs more height per mile. The 172S maximum glide chart uses 68 KIAS at maximum weight with flaps up."
  },
  "gl3-12": {
    "Crossing the bottom of the green arc on the way up": "The lower green mark gives a flaps-up stall reference under specified conditions. A sharp pull can load the wing enough to exceed its critical angle well inside the green arc.",
    "Pointing the nose below the horizon": "The nose can point down while the flight path slopes down even more steeply. A sudden pull can open the angle between wing and airflow past critical before the path catches up.",
    "Reducing power while the angle of attack stays well below critical": "Reducing power can cost airspeed. A stall takes excessive angle of attack. Here the sharp pull can drive the wing past that angle while the airspeed is still high."
  },
  "gl3-13": {
    "3,000 lb": "How much of that lift points up? At 60° of bank, half of 3,000 lb gives you 1,500 lb upward, leaving you 500 lb short. Half of 4,000 lb covers the full weight.",
    "2,000 lb": "With wings level, 2,000 lb of lift would do it. Tilt that lift 60° and only 1,000 lb acts upward. Double the total to 4,000 lb to stay level.",
    "1,000 lb": "You get 1,000 lb by halving the airplane’s weight. The bank halves the upward share of lift instead. You need 2,000 lb upward, so divide by one-half to get 4,000 lb."
  },
  "gl3-14": {
    "About 100% higher": "At 60° of bank, only half the lift points up. Holding altitude doubles the required lift. At the critical angle of attack, lift varies with speed squared, so multiply the calibrated speed by √2, about 1.41.",
    "About 20% higher": "A 20% rise fits a level turn closer to 45°. At 60° the load factor is 2. Multiply the wings-level calibrated speed by √2. For example, 53 KCAS becomes about 75, a 41% rise."
  },
  "gl3-15": {
    "An immediate acceleration because back pressure reduces drag": "A hard pull asks the wing for more lift and adds induced drag. Before the airplane has regained enough speed, that pull can take it straight into a second stall. Recover smoothly.",
    "A lower load factor because the nose has begun to rise": "Pulling out of a descent increases the load on the wing. A rising nose can mean the angle of attack is growing again. Keep it below critical as you recover smoothly."
  },
  "gl3-16": {
    "The structure loses strength when fuel is burned": "The structure keeps its strength. For example, 5,000 lb of lift gives 2 G at 2,500 lb and 2.5 G at 2,000 lb. A lower maneuvering speed accounts for that higher load factor.",
    "The wing stalls at a higher speed when lightly loaded": "A lighter airplane stalls at a lower speed for the same G load. It takes less lift to reach the G limit, so use the lower published maneuvering speed. Still avoid abrupt reversals and combined full inputs.",
    "The wing has a lower critical angle of attack when lightly loaded": "At the same critical angle, a lighter airplane needs less lift to reach its G limit. It can produce that lift at a lower speed, which brings maneuvering speed down too."
  },
  "gl3-17": {
    "It’s higher as soon as you roll": "Stall speed rises in a level turn because you pull to carry more load. Here the gauge still shows 1 G. At that instant, the wing has the same stall speed as before the roll.",
    "It’s lower if the nose can fall": "A falling nose can change your actual airspeed. For stall speed, check how much lift the wing is carrying. The gauge still shows 1 G, so the stall speed is unchanged.",
    "It depends on the exact angle of bank": "Bank lets you estimate load in a steady, coordinated level turn. Here you already have a direct reading of 1 G. Stall speed stays the same even though the tilted lift can no longer hold altitude."
  },
  "gl3-18": {
    "More thrust on the left yaws the nose right": "Trace a clockwise blade from the top of the propeller disk as you see it from the cockpit. It descends on your right. In this climb that blade produces more thrust, yawing the nose left.",
    "Equal thrust on both sides rolls the aircraft left": "Engine torque can roll the airplane left. P-factor acts through unequal thrust. With the propeller axis tilted up relative to the oncoming air, the descending right blade pulls harder and the nose yaws left."
  },
  "gl3-19": {
    "Tail left, nose right": "Imagine pressing your palm against the left side of a model airplane’s fin. The push moves the tail to the right. Pivot the model at its balance point and the nose swings left.",
    "Left wing down, right wing up": "Left wing down describes the roll you’d expect from engine torque. Follow the air to the fin instead. Its sideways push swings the tail right and yaws the nose left.",
    "The tail drops and the nose pitches up": "A downward push on the horizontal tail would tend to raise the nose. The spiral hits the vertical fin from the left, so the tail swings right and the nose left."
  },
  "gl3-20": {
    "Asymmetric blade loading": "Asymmetric loading depends on how the blades meet the airflow. It can persist with the nose steady. The extra yaw while the spinning disc tips forward comes from gyroscopic precession.",
    "Reaction to engine torque": "Engine torque tends to roll the airframe opposite the propeller’s rotation even with the tail steady. Raising the tail tilts the spinning propeller, adding a gyroscopic yaw.",
    "Spiraling slipstream": "Slipstream can push sideways on the fin throughout the takeoff roll. Look for the effect that grows when the pilot raises the tail faster. That’s gyroscopic precession."
  },
  "gl3-21": {
    "Left rudder as needed": "Left pedal would swing the nose farther left. Watch the nose against the runway and use enough right rudder to stop the unwanted swing. Adjust as the airplane accelerates.",
    "Right aileron alone": "Right aileron commands a right roll and can initially yaw the nose left through adverse yaw. Use right rudder to check the swing and coordinated aileron to control bank.",
    "More back pressure alone": "Pulling back changes pitch and can increase the angle of attack when the airplane is already slow. Use right rudder as needed to correct the left yaw while managing pitch for the go-around."
  },
  "gl3-22": {
    "How quickly later oscillations fade away": "Watch the first response before counting swings. If the nose initially tends back toward trim, static stability is positive. How the swings change over time tells you about dynamic stability.",
    "The elevator force required to hold a climb": "Elevator force tells you how much pressure you’re applying. For static stability, leave pilot inputs out of the picture. Does the nose initially tend back toward trim, stay put or move farther away?"
  },
  "gl3-23": {
    "More pitch stability and a tendency toward a higher stall speed": "Those trends fit a forward shift. Moving the CG aft reduces pitch stability. The tail needs less downforce, so the wing carries a smaller load and stall speed can fall slightly.",
    "Less pitch stability and a tendency toward a higher stall speed": "Pitch stability does decrease. For stall speed, picture the tail pushing down less. The wing has less load to lift and can reach a slightly lower speed before stalling. Recovery may still be harder."
  },
  "gl3-24": {
    "Moving the bag forward increases the weight of the airplane": "The bag was already aboard. Moving it forward shifts the balance point and calls for more tail downforce. Supporting that extra force can bring the wing to its stall angle at a higher speed.",
    "The wing’s angle of incidence increases as the CG moves": "Incidence is set by how the wing mounts to the airplane. Moving the bag changes the leverage of the wing’s lift about the CG. More tail downforce adds wing load and can raise stall speed.",
    "The horizontal tail removes the need for lift": "The tail helps balance pitch by pushing down. Moving the bag forward calls for a stronger push. The wing must carry that extra load, so it can reach its lift limit sooner as you slow."
  },
  "gl3-25": {
    "1,900 lb": "Subtracting 50 lb would work if the tail helped lift the airplane. Here its arrow points down alongside weight, so the wing has to lift 1,950 + 50 = 2,000 lb.",
    "1,950 lb": "That much lift cancels gravity but leaves 50 lb pulling down at the tail. Add another 50 lb of wing lift to balance all the vertical forces at 2,000 lb.",
    "2,050 lb": "With 2,050 lb of wing lift, subtract the 50 lb tail push and 1,950 lb weight. You still have 50 lb upward. Reducing wing lift to 2,000 lb balances the forces."
  },
  "gl3-26": {
    "9 ft": "Nine feet is a quarter of the span, close enough to feel ground effect. At 4 ft, about a tenth of the span, the runway reduces downwash and induced drag even more.",
    "36 ft": "At a full wingspan the handbook example shows only a 1.4% drop in induced drag. Look much closer to the runway. Four feet puts this wing about a tenth of a span up.",
    "72 ft": "At 72 ft the wing is two spans above the runway, well away from strong ground effect. At 4 ft the runway has a much greater influence on downwash, reducing induced drag."
  },
  "gl3-27": {
    "It may climb rapidly as induced drag disappears": "Induced drag is already reduced near the runway. As you climb away it increases. If you lift off too slowly, the available thrust may be insufficient to keep climbing and the airplane can settle back.",
    "It may bank from a sudden loss of thrust": "The airplane can settle even with full power. As the wing leaves ground effect, induced drag increases. At low speed that extra drag can use up the thrust you needed to climb."
  },
  "gl3-28": {
    "More induced drag makes the airplane decelerate more slowly": "Extra drag would help you shed speed faster. Close to the runway the wing makes the lift it needs with less induced drag, so you can use up a lot of runway floating.",
    "The engine develops more power as the wing nears the runway": "You can float even with the engine at idle. The runway changes the airflow around the wing, cutting induced drag and letting the airplane carry its extra speed farther.",
    "The wing suddenly stops producing downwash": "The wing still turns air downward. With less downwash near the runway, the aerodynamic force tilts back less. That reduces induced drag and prolongs the float. Go around if stopping room is in doubt."
  },
  "gl3-29": {
    "Reduce power": "Reducing power to fly slower works on the fast side of the power curve. Here, slowing takes a higher angle of attack and adds enough induced drag to require more power for level flight.",
    "Leave power unchanged": "One power setting can hold level flight at two speeds on opposite sides of the minimum. Both speeds here are on the slow side, where the slower one takes more power.",
    "The new setting depends only on groundspeed": "A steady headwind can change groundspeed without changing what the wing needs. At a lower airspeed on this side of the curve, the extra induced drag calls for more power to stay level."
  },
  "gl3-30": {
    "A horn at the fixed speed marked by the bottom of the green arc": "The green arc is a fixed airspeed marking. The horn responds to changing pressure at the left wing’s leading edge, giving warning about 5 to 10 knots above the stall for the current configuration.",
    "A horn 5 to 10 knots above stall only with full flaps": "You can hear the horn with the flaps up too. Flap position changes stall speed, and the 172S handbook describes a warning 5 to 10 knots above stall in all configurations.",
    "A horn triggered only after a wing drops": "A wing drop can signal a stall already underway. The horn normally sounds earlier, 5 to 10 knots above stall. Reduce angle of attack promptly at an unexpected warning."
  },
  "gl3x-01": {
    "0 °C and 30.00 inHg": "Freezing and a round 30 inches are easy landmarks. The standard atmosphere starts 15 °C above freezing with pressure just under 30 inches, at 29.92 inHg.",
    "0 °C and 29.92 inHg": "You have the pressure reference, 29.92 inHg. Pair it with 59 °F. That’s 15 °C at sea level, quite a bit warmer than freezing.",
    "15 °C and 30.00 inHg": "The 15 °C starting temperature fits. For pressure, recall the setting used to read pressure altitude. It’s 29.92 inHg, eight hundredths of an inch below 30.00."
  },
  "gl3x-02": {
    "About 3 °C cooler": "About 3 °C per thousand feet is how fast a rising parcel of unsaturated air cools. The standard atmosphere describes the surrounding air, about 2 °C cooler each thousand feet here.",
    "About 3 °C warmer": "Warming as you climb can happen in a real inversion. In the lower standard atmosphere, the first thousand feet takes you from 15 °C down to about 13 °C.",
    "About 2 °C warmer": "Two degrees is the right size of change. Subtract it for each thousand feet you climb through the lower standard atmosphere. Add it on the way down."
  },
  "gl3x-03": {
    "12 inHg": "Subtracting 18 inches from 29.92 gives 11.92, but each thousand-foot layer weighs less as you climb. By 18,000 ft, pressure has fallen to about half the sea-level value, around 15 inHg.",
    "21 inHg": "You’d pass about 21 inHg between 9,000 and 10,000 ft. Halfway to 36,000 ft puts you at 18,000 ft, where standard pressure has dropped to about 15 inHg.",
    "28 inHg": "Pressure falls to roughly 28 inHg in just the first 2,000 ft. At 18,000 ft about half the atmosphere’s weight is still overhead, giving roughly 29.92 ÷ 2, or 15 inHg."
  },
  "gl3x-04": {
    "78% oxygen, 21% nitrogen and 1% other gases": "The two big percentages have traded places. Picture five equal parts of dry air. Nearly four are nitrogen, about 78%, and only about one is oxygen, 21%.",
    "68% nitrogen, 31% oxygen and 1% other gases": "Nitrogen does have the bigger share. Allow about one fifth for oxygen, or 21%, and 1% for other gases. That leaves 78% for nitrogen.",
    "68% oxygen, 31% nitrogen and 1% other gases": "Imagine 100 liters of dry air separated into its gases at the original pressure and temperature. You’d have about 78 liters of nitrogen, 21 of oxygen and one of other gases, mostly argon."
  },
  "gl3x-05": {
    "Newton's first law": "The first law explains why an object keeps moving steadily unless a net force acts. Here two objects exert forces on each other. That equal and opposite pair is Newton’s third law.",
    "Newton's second law": "The second law relates a net force to acceleration. Here one force acts on the air and the other on the propeller. The two forces form a third-law pair, so they don’t cancel on the airplane.",
    "Bernoulli's principle": "Bernoulli’s principle helps explain pressure differences across a blade. The question pairs the blade’s push on the air with the air’s push on the blade. That’s Newton’s third law."
  },
  "gl3x-06": {
    "Newton’s first law": "The first law describes motion when forces balance. Here both airplanes have a net forward force. The second law lets you compare their acceleration by dividing that force by each airplane’s mass.",
    "Newton’s third law": "The third law pairs the propeller’s push on air with the air’s push on the propeller. For the airplane’s acceleration use the second law. Double the mass for the same net force and acceleration halves."
  },
  "gl3x-07": {
    "Mean camber line": "Trace the midpoint between the upper and lower surfaces and your pencil may follow a curve. Use a straightedge between the leading and trailing edges to draw the chord.",
    "Relative wind": "The relative wind shows how air meets the wing. The chord connects the two edges and stays fixed on the wing. Compare those lines to find angle of attack.",
    "Longitudinal axis": "The longitudinal axis runs nose to tail through the airplane. Zoom in on the wing section. The straight line from its leading edge to its trailing edge is the chord."
  },
  "gl3x-08": {
    "Heavy, flaps extended and fast": "Weight favors a strong wake. Speeding up reduces the lift coefficient needed, and extending flaps helps the vortices break down. Expect the strongest wake from the heavy jet flying slowly with flaps and gear up.",
    "Light, clean and slow": "Picture the same jet flying clean and slow on two flights. On the heavier flight its wings must produce more lift at the same speed. That strengthens the trailing vortices.",
    "Light, flaps extended and slow": "Slow flight favors strong vortices. A lighter jet needs less lift, and turbulence from extended flaps speeds wake decay. The strongest combination is high weight, low speed and a clean wing with the gear up."
  },
  "gl3x-09": {
    "Stay below its approach path and land before its touchdown point": "The larger airplane was still making lift over that earlier stretch of runway. Its vortices tend to sink into a lower approach. Stay at or above its path and touch down beyond its landing point.",
    "Follow its approach path and aim for the same tire marks": "Following at the same height addresses only part of the risk. Wake can linger near the touchdown point. Keep at or above the larger airplane’s path and put your wheels down beyond its tire marks.",
    "Fly a faster final below its path and land beyond its touchdown point": "Extra speed can cost you stopping room and still take you through sinking wake. Stay at or above the larger airplane’s path and keep your plan to touch down beyond it."
  },
  "gl3x-10": {
    "Lift off after its rotation point and climb below it": "Wake begins at rotation and tends to sink. Rotate at your normal speed before the larger airplane’s rotation point, then climb above its path until clear. Delay if you can’t do both.",
    "Follow its exact departure path at a lower speed": "Flying slower can open the distance behind the airplane while leaving you in its wake. If performance allows, rotate normally before its rotation point and climb above its path until turning clear. Otherwise wait."
  },
  "gl3x-11": {
    "Half a rotor diameter": "Half a diameter takes you from the rotor hub to a blade tip. The air keeps moving outward after striking the ground. Avoid operating within three rotor diameters of the hovering helicopter.",
    "One rotor diameter": "One diameter measures the whole rotor disc across. The outwash can travel roughly three times that distance in any direction along the surface. Allow extra room for wind drift."
  },
  "gl3x-12": {
    "You gain airspeed as lift tilts back": "Lift acts across your new flight path, so it can’t pull you uphill. Gravity now pulls partly back along the climb. With too little thrust to overcome that pull and drag, you slow.",
    "You hold airspeed as drag falls": "Even if drag drops, the climb also takes power to gain height. With too little power to keep the original speed, some of that height comes from the airplane’s airspeed."
  },
  "gl3x-13": {
    "Drag minus about 17% of weight": "Subtraction works on the way down, where gravity helps you along. In a 10° climb gravity pulls back with about 17% of the airplane’s weight. Add that to drag.",
    "Drag alone, as in level flight": "In level flight weight acts straight across the path. Tilt the path up 10° and gravity also pulls downhill. Add that share of weight to drag. It’s about 17% because sin 10° is about 0.17."
  },
  "gl3x-14": {
    "Its service ceiling": "A single-engine trainer at its service ceiling can still climb about 100 feet per minute at best. Here the best sustained climb is zero, which puts it at its absolute ceiling.",
    "Its regulatory altitude limit": "A rule could limit altitude even with climb power to spare. Here full power just covers level flight at one speed. That performance limit is the absolute ceiling."
  },
  "gl3x-15": {
    "It helps the tips reach the critical angle first": "Picture the tip’s leading edge twisted slightly down relative to the root. That gives the tip a smaller angle to the airflow and helps the root reach the stall angle first.",
    "It ensures every section stalls together": "The twist gives different sections different angles to the airflow. The root can begin to stall while air still flows smoothly over the outer wing, helping the ailerons remain effective."
  },
  "gl3x-16": {
    "4.5": "Dividing 162 ft² by 36 ft gives a useful length, the average chord of 4.5 ft. Now compare span with that length. The wing spans 36 ÷ 4.5 = 8 average chords.",
    "0.22": "Dividing 36 by 162 leaves units of inverse feet. Aspect ratio has no units. Square the span first so the square feet cancel, giving 1,296 ÷ 162 = 8."
  },
  "gl3x-17": {
    "How it returns to trim after a gust": "A gust tests stability when the pilot leaves the controls alone. To judge controllability, picture the pilot moving the yoke and watch how the airplane responds.",
    "How it resists a change in speed": "Resistance to a change in speed can come from inertia. Controllability concerns what happens when the pilot commands a change, such as using elevator to change pitch."
  },
  "gl3c-01": {
    "The stratosphere": "The stratosphere sits above the tropopause and holds very little water vapor. Most clouds form below that boundary in the troposphere, the layer you take off into.",
    "The mesosphere": "To reach the mesosphere you’d have to climb through both the troposphere and the stratosphere. Most of the moisture that makes clouds and rain lies in that first layer, the troposphere.",
    "The thermosphere": "The thermosphere is far above even the mesosphere. Start at runway level instead. Fog, low ceilings and most other weather that affects your flight occur in the troposphere."
  },
  "gl3c-02": {
    "Oxygen makes up a smaller share of the dry air": "Oxygen still makes up about 21% of dry air. As the air thins, each cylinder takes in fewer molecules. That same 21% now gives the engine less oxygen to burn fuel.",
    "Nitrogen takes up a larger share of the dry air": "Nitrogen stays near 78% of dry air in the lower atmosphere. As pressure falls in a climb, the cylinder usually takes in fewer molecules of both nitrogen and oxygen, limiting engine power.",
    "Lower pressure increases the density of the air": "At a given temperature, lower pressure means fewer molecules in each cylinderful of air. Less oxygen per intake stroke limits how much fuel the engine can burn efficiently, reducing power."
  },
  "gl3c-03": {
    "500 ft": "Five hundred feet would fit a setting 0.30 inHg above standard. Here 29.62 is 0.30 below standard, so add about 300 ft to 800 ft for a pressure altitude of 1,100 ft.",
    "800 ft": "Eight hundred feet is the field elevation. Picture moving the setting up from 29.62 to 29.92 inHg. The indicated altitude rises about 300 ft, putting pressure altitude near 1,100 ft."
  },
  "gl3c-04": {
    "Pressure altitude rises and density altitude stays the same": "The setting is still 29.92 inHg at sea level, so pressure altitude stays at zero. Warming makes the air less dense, like air higher in the standard atmosphere. Density altitude rises.",
    "Both pressure altitude and field elevation rise": "The runway stays at sea level and the pressure setting holds steady. The warmer air affects performance as if the airport were higher. That rise shows up in density altitude alone.",
    "Both pressure altitude and density altitude fall": "Think of the afternoon takeoff. Warmer air at the same pressure gives a normally aspirated engine less oxygen per intake stroke. That’s higher density altitude, even with pressure altitude still at sea level."
  },
  "gl3c-05": {
    "Air on each side always travels at the same speed": "Air over a lifting wing often moves faster than air below it. It can even arrive at the trailing edge first. Nothing ties the two travel times together.",
    "Only the lower surface can affect the air pressure": "Pressure on both surfaces contributes to lift. Even a symmetric wing at a positive angle can turn air downward and make lift without requiring the two streams to meet again."
  },
  "gl3c-06": {
    "10 m/s and higher static pressure": "Half the area and half the speed would pass only a quarter as much air each second. The same flow needs 40 m/s through the throat, and speeding up lowers static pressure.",
    "40 m/s and higher static pressure": "You doubled the speed correctly. At 40 m/s, dynamic pressure is four times its inlet value. Total pressure stays the same in this model, so static pressure has to drop.",
    "10 m/s and lower static pressure": "The pressure drop fits. Check the speed by picturing a one-second column of air. Halve its cross section and it must be twice as long to hold the same volume. That takes 40 m/s."
  },
  "gl3c-07": {
    "The entire weight of the airplane acting against thrust": "All of the weight would oppose thrust in a vertical climb. In a shallower climb only part of gravity pulls back along the path. Lift balances the part across it.",
    "Excess lift that points along the climb": "Lift points across the climb path, so it can’t balance thrust along it. Think of pulling a cart uphill. The extra pull overcomes the part of gravity acting downhill."
  },
  "gl3c-10": {
    "Aim short of the jet’s touchdown point to save runway": "The jet was still airborne over that earlier touchdown spot. Its sinking wake can be there now. With too little runway beyond the jet’s touchdown, go around early and keep clear of its wake.",
    "Land just beyond the jet and brake harder": "Landing beyond the jet addresses the wake but leaves less pavement than you need. Extra brake pressure can’t guarantee a shorter stop. Go around clear of the wake and arrange more spacing.",
    "Descend below its path after it exits the runway": "The jet can taxi clear while its vortices are still sinking toward the runway. Dropping below its approach path puts you in their way. Go around early, staying clear of the wake."
  },
  "gl3c-11": {
    "A strong direct headwind": "A direct headwind carries wake back toward the approach. A quartering tailwind can carry it forward while a light crosswind component holds the upwind vortex over the runway.",
    "A 20-knot crosswind": "A 20-knot direct crosswind can sweep wake across the runway. A much lighter sideways push can just match a vortex’s outward drift. Add a tailwind and the wake also moves forward.",
    "A direct headwind of 3 kt": "Three knots across the runway could oppose a vortex’s outward drift. Three knots straight on the nose can’t do that. A light quartering tailwind gives the wake both a sideways push and forward drift."
  },
  "gl3c-12": {
    "7.5 lb-ft": "Think of pushing a door farther from its hinge. The same push turns it more easily. A 4 ft arm multiplies the turning effect of 30 lb to give 120 lb-ft.",
    "34 lb-ft": "Pounds measure force and feet measure distance. The units of moment, lb-ft, remind you to multiply the two. A 30 lb push acting 4 ft from the CG gives 120 lb-ft.",
    "30 lb-ft": "A 30 lb push gives 30 lb-ft on a one-foot arm. Move its line of action out to 4 ft and the same push has four times the turning effect, 120 lb-ft."
  },
  "gl3c-13": {
    "20 lb upward": "Twenty pounds on a 15 ft arm gives the needed 300 lb-ft. But lifting the tail lowers the nose even more. Push down on the tail to raise the nose.",
    "300 lb downward": "Downward gives the balancing direction. The 300 lb-ft already includes leverage, so divide by the tail’s 15 ft arm to find the force. Just 20 lb will do it.",
    "300 lb upward": "An upward push behind the CG lowers the nose. At 300 lb it would add another 4,500 lb-ft nose-down. A 20 lb downward push supplies the 300 lb-ft nose-up you need."
  },
  "gl3c-14": {
    "Total moment falls by 1,000 lb-in and weight stays the same": "The 1,000 lb-in change is the right size. Check the station numbers. Moving aft adds 40 inches to the arm, increasing moment by 25 × 40 with no change in weight.",
    "Weight rises by 25 lb and moment stays the same": "The bag already appears on the worksheet. Subtract its 25 lb at the old station and add them at the new one. The weight changes cancel, but total moment rises by 25 × 40 = 1,000 lb-in.",
    "Weight and moment both stay the same": "The scale reading stays the same, but the bag’s station number increases. Each of its 25 pounds moves aft 40 inches, adding 1,000 lb-in of moment."
  },
  "gl3c-15": {
    "How quickly does the airplane return to trim after a gust?": "How the airplane settles after a gust tells you about dynamic stability. For maneuverability, picture how readily the pilot can turn the airplane within its limits.",
    "What is the highest altitude the airplane can maintain?": "That altitude is the absolute ceiling. To judge maneuverability, consider a change of course instead. How readily can the airplane change direction without exceeding its limits?"
  },
  "gl3c-16": {
    "Lower dynamic pressure reduces the aircraft’s inertia": "Slowing down leaves the airplane’s mass and inertia essentially unchanged. The slower airflow gives a deflected control surface less force to start the airplane pitching or rolling.",
    "Lower dynamic pressure increases elevator effectiveness": "A more effective elevator would give a stronger pitch response to the same movement. Less dynamic pressure at the tail generally means less force from each degree of elevator deflection."
  },
  "gl3c-17": {
    "Increased stability removes all aerodynamic damping": "Damping helps swings die away. A strong tendency to return toward trim can work against a deliberate maneuver too, so the pilot’s controls have a larger turning effect to overcome.",
    "More stable airplanes always have a higher stall speed": "You can compare the two airplanes well above stall speed. When you pitch away from trim, the more stable airplane pushes back harder, so it can take more control input to maneuver."
  },
  "gl3c-18": {
    "Increased drag from lift": "With area fixed, the higher aspect ratio means a longer span. Spreading the same lift over that span reduces downwash and the rearward tilt of the aerodynamic force. Induced drag falls.",
    "Reduced drag from wheel fairings": "Wheel fairings cut parasite drag by streamlining the wheels. Stretching the wing to a greater span for the same area cuts the induced drag that comes with making lift."
  },
  "gl3c-19": {
    "The rudder takes over the function of the ailerons": "Rudder still controls yaw. The ailerons can retain some effect because air near the tips may still be attached. If a stall occurs, reduce angle of attack first and follow the airplane’s recovery procedure.",
    "The roll axis moves from the fuselage to the wingtip": "The airplane still rolls about its nose-to-tail axis. What changes along the span is the airflow. It can separate inboard while the outboard ailerons still have attached flow. Reduce angle of attack first in recovery."
  },
  "gl3c-20": {
    "A tendency to yaw right with the wings level": "Yaw swings the nose about a vertical axis. Picture the propeller shaft instead. The opposite twist on the airframe acts around the nose-to-tail axis and tends to lower the left wing.",
    "A tendency to pitch up about the lateral axis": "A pitch change would tip the nose about the wingtip-to-wingtip axis. The engine turns the propeller around a fore-and-aft axis, so the reaction tends to roll the airplane left.",
    "A tendency to roll right": "Keep the cockpit view for both rotations. The propeller turns clockwise and the reaction twists the airplane counterclockwise. Picture the left wing moving down in a left roll."
  },
  "gl3c-21": {
    "Final descent at low power": "Final can be slow, but low engine power weakens the torque reaction and propeller slipstream. Initial climb combines low speed with full power and a high angle of attack.",
    "Level cruise at high speed": "At cruise speed the slipstream spiral stretches out and pushes less sideways on the fin. The slower full-power climb combines a tighter spiral with stronger asymmetric blade loading.",
    "Taxi with the engine at idle": "Taxi gives you low forward speed, but an idling engine produces little torque. In the initial climb full power adds a strong torque reaction and propeller slipstream while the airplane is still slow."
  },
  "gl3c-22": {
    "The left tire accelerates faster under more weight": "Extra weight on the left wheel can make it harder to roll. That resistance holds the left side back while the right side advances, swinging the nose left.",
    "The extra drag acts on the right main tire": "Drag on the right tire would hold the right side back and turn the nose right. Torque loads the left tire, so its extra rolling resistance tends to turn the nose left.",
    "Rolling resistance decreases on the more heavily loaded side": "Less resistance on the left would let that side move ahead and favor a right turn. More load can increase left tire drag, holding that side back and favoring a left turn."
  },
  "gl3c-23": {
    "The spiral tightens around the fuselage": "A tight spiral fits high propeller speed and low forward speed. At the same RPM, faster flight stretches each turn of the spiral farther aft, reducing the angle at which it strikes the fin.",
    "The propeller torque reverses in cruise": "The engine can keep driving the propeller in the same direction. Faster forward flight spreads the turns of the slipstream farther apart, reducing the sideways push on the tail.",
    "The fin loses its ability to develop side force": "The fin can still develop side force if air meets it at an angle. The longer spiral at higher airspeed brings the flow to the fin more nearly straight from ahead."
  },
  "gl3c-24": {
    "It keeps yawing left with the same prop rotation": "Propeller rotation gives you only half the picture. Lowering the tail reverses the tilt of the spinning disc, so the gyroscopic contribution now favors right yaw. Other forces can still favor left yaw.",
    "It becomes a rolling moment only": "Lowering the tail is still a pitch change. Gyroscopic precession couples that pitch change to yaw. Reversing the pitch motion changes the yawing tendency from left to right."
  },
  "gl3c-25": {
    "The airplane is climbing at its best rate": "Best rate tells you how fast you gain height. The propeller shaft can still meet the airflow at an angle in that climb. P-factor fades as the shaft lines up with the flow.",
    "The propeller disc meets the airflow at a large tilt": "Air coming across the disc at a slant gives the rising and descending blades different airflow. Bring the air straight through the disc along the shaft and their thrust becomes more nearly equal.",
    "The wings are level at high angle of attack": "Wings level tells you about bank. At a high angle of attack the propeller shaft can still point well above the oncoming flow. Aligning the shaft with that flow reduces the thrust imbalance."
  },
  "gl3c-26": {
    "The one with neutral longitudinal stability": "After a small pitch disturbance, a neutrally stable airplane has no initial tendency to pitch back toward trim. Greater positive static stability gives a stronger initial push back.",
    "The one with less positive static stability": "Compare the first response to the same small increase in angle of attack. Both airplanes can tend to pitch back down, but the one with greater positive static stability produces the stronger restoring moment."
  },
  "gl3c-27": {
    "At the top of the disc": "The top is where the push starts. Picture a clock face and follow the spin a quarter turn from twelve. With clockwise rotation, the forward response appears at three o’clock.",
    "At the opposite edge of the disc": "The opposite edge is half a turn away, at six o’clock. Gyroscopic precession puts the response 90° ahead around the rim, just a quarter turn in the direction of spin.",
    "A quarter turn opposite the direction of rotation": "Keep the quarter turn and follow the spin. Clockwise from twelve takes you to three o’clock. Going back to nine would fit a propeller spinning counterclockwise from the same viewpoint."
  },
  "gl3c-28": {
    "It decreases": "The pitch change may take less time, yet it tilts the spinning propeller more rapidly. At the same RPM, that faster tilt produces a stronger gyroscopic yawing moment.",
    "It changes direction": "The propeller still spins the same way and the tail is still rising. Raising it faster strengthens the yawing moment. Lowering the tail would reverse it."
  },
  "gl3m-01": {
    "The drier sample": "Water vapor molecules are lighter than the nitrogen and oxygen molecules they replace. At the same temperature and pressure, a cubic foot of drier air actually weighs more.",
    "Their densities are equal": "Equal volumes at the same pressure and temperature hold about the same number of molecules. Their masses differ. More of the lighter water molecules means less mass per cubic foot."
  },
  "gl3m-02": {
    "The right wing": "Stand behind a model airplane and tip the top of its cabin to the right. The right wing goes down. The push above the CG makes the left wing rise.",
    "Neither wing": "A sideways push through the CG would have no leverage to roll the airplane. Here the push acts above it, tipping the top right and lifting the left wing."
  },
  "gl3t-01": {
    "Thrust and drag are equal": "Matching thrust to drag would keep airspeed steady on this straight, level path. The increasing airspeed tells you there’s some forward thrust left over after overcoming drag.",
    "Lift exceeds weight": "More lift than weight would bend the level path upward in this model. The airplane is gaining speed along the path, so look for extra thrust beyond what’s needed to balance drag."
  },
  "gl3t-02": {
    "5°": "Five degrees locates the flight path below the horizon. Keep measuring from that path up to the wing’s chord, another 3° above the horizon. The angle between them is 8°.",
    "2°": "A 2° gap would put both lines on the same side of the horizon. Here the path slopes down and the chord points up. The gap spans both angles, 5° + 3° = 8°."
  },
  "gl3t-03": {
    "The downward force appears after the wing has passed": "Both pushes happen together. Draw a diagram for each object and the arrows separate. The air gets the downward push, and the airplane gets the upward push.",
    "Only the downward force is present in level flight": "The upward reaction helps support the airplane even in level flight. Put that arrow on the wing’s diagram. The downward push belongs on a diagram of the air."
  },
  "gl3t-04": {
    "The speed for maximum lift-to-drag ratio": "Maximum lift-to-drag ratio gets the most miles per foot lost in still air. For minutes aloft, look for the fewest feet lost per minute. That’s minimum sink. In an emergency, follow the airplane’s published procedure.",
    "The slowest speed the wing can sustain": "Near the stall, high induced drag can make you sink faster even as you fly slower. Minimum sink gives the longest time from a given height. Use the published emergency procedure after a power loss."
  },
  "gl3t-05": {
    "The airplane’s stored forward momentum": "With speed and direction steady, the airplane’s momentum stays constant. Look for a force to balance drag. Part of gravity’s pull acts forward along the glide path.",
    "The portion of lift parallel to the wingspan": "Lift acts at right angles to the flight path, so none of it pulls you forward. Draw weight straight down. Its downhill part acts along the glide and balances drag."
  },
  "gl3t-06": {
    "72 kt": "Multiplying speed directly by 1.44 gives 72. Lift at a given angle of attack varies with speed squared. Since 1.2 × 1.2 = 1.44, increase 50 kt by 20% to get about 60 kt.",
    "50 kt": "The critical angle stays the same. At that angle, the wing now needs to produce 44% more lift. Multiply the original stall speed by √1.44, or 1.2, to get about 60 kt."
  },
  "gl3t-07": {
    "Negative static, positive dynamic": "Negative static stability would send the nose farther from trim at first. Here it starts back, a positive static response. The growing swings that follow show negative dynamic stability.",
    "Positive static, positive dynamic": "The first move toward trim does show positive static stability. For positive dynamic stability, each swing would get smaller. These swings grow, making the dynamic response negative.",
    "Negative static, negative dynamic": "The growing swings give you the negative dynamic part. Now rewind to the instant after the disturbance. The nose first moves toward trim, which makes static stability positive."
  },
  "gl3t-08": {
    "The rolling moment stays the same": "The force stays the same, but it acts through a longer vertical arm above the CG. Double that arm and the same sideways push gives twice the rolling moment.",
    "The rolling moment changes direction": "For the same push to reverse its roll, its line of action would have to cross below the CG. Moving it higher on the same side just gives it more leverage."
  },
  "gl3t-09": {
    "Distance between the outermost ends of both wings": "A tape stretched from tip to tip measures wingspan. For tip chord, keep both ends of the tape at one wingtip and measure straight from the leading edge to the trailing edge.",
    "Distance from the root to the end of one wing": "Starting at the root takes you outward along the wing. Once you reach the tip, turn the ruler to measure front to back. That’s the tip chord."
  },
  "gl3t-10": {
    "1°C warmer": "One degree compares 16 °C with the sea-level value. At 6,000 ft, allow for six drops of 2 °C. Standard is 3 °C up there, putting 16 °C a full 13 °C above standard.",
    "3°C warmer": "Three degrees is the standard temperature at 6,000 ft. There’s one subtraction left. Compare the observed 16 °C with that 3 °C reference to get 13 °C warmer than standard."
  }
};

export default applyFeedback(notes, rev);
