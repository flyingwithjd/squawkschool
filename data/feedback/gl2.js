import rev from "../lessons/rev/gl2.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "gl2-01": {
    "Left up, right down": "Left up and right down would roll the airplane left. In a Skyhawk, turn the yoke toward a wing and look for that aileron to rise and the other to drop.",
    "Both ailerons move up": "If both rose together, you’d lose the left wing’s extra lift for this right roll. On the ground, confirm that the right aileron rises and the left one drops.",
    "Both ailerons move down": "Think of the flaps moving down together. Ailerons work as a pair in opposite directions on the Skyhawk. For a right roll, check right up and left down."
  },
  "gl2-02": {
    "Extra drag on the descending right wing": "Picture a backward tug on the right wingtip. That would swing the nose right. The leftward swing tells you the rising left wing has the extra drag.",
    "Equal drag on both wings": "Equal drag would pull straight back. As the left aileron goes down, the left wing gets both the extra lift that starts the roll and the extra drag that pulls the nose left."
  },
  "gl2-03": {
    "At cruise speed with a small aileron deflection": "A small cruise correction creates little difference in drag between the wings. In slow flight, getting the same roll rate may take more aileron and more rudder to keep the nose following the roll.",
    "At low speed with a small aileron deflection": "At low speed, compare a small bank correction with a much larger aileron movement. The larger deflection can add more drag on the rising wing, so there’s more yaw to counter.",
    "At cruise speed with a large aileron deflection": "A large deflection can produce plenty of yaw. At cruise speed the rudder has more effect for a given movement. The same big aileron input at low speed usually takes more rudder."
  },
  "gl2-04": {
    "Right rudder while rolling left": "Right pedal would help the nose swing farther right. A little left pedal moves the tail right and brings the nose left. Adjust the pressure to keep the ball centered.",
    "Neutral rudder until the bank is set": "The drag imbalance starts as soon as you move the ailerons. Bring in left rudder with the left roll, then adjust it as you ease the ailerons back toward neutral."
  },
  "gl2-05": {
    "Up, creating a downward force on the elevator": "That combination helps hold the elevator down for nose-down trim. For nose-up trim the tab deflects down relative to the elevator and the airflow pushes it up, helping lift the elevator.",
    "Up, raising the elevator by the same angle": "The small tab acts like a lever for the airflow. It angles down relative to the elevator so the air pushes upward behind the hinge, helping hold the elevator up.",
    "Down, lowering the elevator by the same angle": "The tab does point down. Air flowing over it pushes in the opposite direction, so it helps the elevator rise. You feel less back pressure on the yoke."
  },
  "gl2-36": {
    "Tab down, nose down": "The nose-down tendency fits. Work backward from the elevator. To move its trailing edge down, you need a downward force there. Air pressing on a raised trim tab supplies that force.",
    "Tab down, nose up": "That combination goes with rolling the wheel aft. Roll it forward and the tab rises relative to the elevator. Air on the tab helps lower the elevator, raising the tail and lowering the nose.",
    "Tab up, nose up": "The tab does go up. The air pushes down on it, turning the larger elevator down. That raises the tail, so the nose starts down."
  },
  "gl2-06": {
    "Roll the trim wheel aft": "Aft trim would help you pull. You’re pushing. Hold the attitude, roll the wheel forward a little at a time and ease your push as the trim takes up the load.",
    "Lower the flaps instead": "Lowering flaps changes lift, drag and the pressure you’ll need on the yoke. Keep the desired configuration and attitude, then use forward trim to ease the push."
  },
  "gl2-07": {
    "Hold an exact altitude": "You can trim for a steady climb or descent just as easily as for level flight. Trim relieves the push or pull you’re holding. Keep checking altitude and airspeed as conditions change.",
    "Limit the wing’s angle of attack": "You can still pull a trimmed airplane to the critical angle of attack. The tab takes steady pressure off your hand. It leaves you responsible for controlling pitch and monitoring airspeed."
  },
  "gl2-08": {
    "They reduce drag and increase the glide distance": "Less drag would carry you farther for each foot of altitude lost. With the runway already in reach, landing flaps add drag so you can come down more steeply at the chosen speed.",
    "They reduce lift and raise the stall speed": "Landing flaps let the wing support the same load at a lower speed before it stalls. The extra drag lets you steepen the approach while you control airspeed."
  },
  "gl2-09": {
    "Compression, intake, power, exhaust": "What would the piston squeeze? First it moves away from the head and draws in the charge. Then it comes back to compress it. Power and exhaust follow.",
    "Intake, power, compression, exhaust": "On intake and power the piston travels the same way, away from the cylinder head. It has to return between those strokes. That return trip compresses the charge so the next stroke can deliver power.",
    "Power, exhaust, intake, compression": "That order works if you start counting at the power stroke. Drawing in fresh mixture puts you two strokes earlier, at intake. Compression comes next, followed by power and exhaust."
  },
  "gl2-10": {
    "The ignition switch draws from a separate battery": "Spinning magnetos make the energy for the spark. The ignition switch shuts them off by grounding them. A broken ground wire can leave a magneto live even with the key out.",
    "The alternator sends power directly to the plugs": "The alternator feeds the electrical system. Each magneto makes its own ignition current as the engine turns. Treat the propeller as live even with the master off."
  },
  "gl2-11": {
    "The other magneto now fires both plugs in each cylinder": "Trace the four spark plug leads from the working magneto. Each goes to one plug in a different cylinder. All four cylinders still fire, though losing the second spark can cost power.",
    "Battery power keeps the failed magneto’s plugs firing": "Each magneto makes its own electricity as the engine turns. Even with a fully charged battery, the surviving ignition path supplies just its own plug in each cylinder."
  },
  "gl2-12": {
    "The check passes because both drops are under 150 RPM": "Both sides pass the individual test. With the same starting RPM, subtract the two readings directly for the spread. That’s 1,730 − 1,660 = 70 RPM, over 50. Resolve it before departure.",
    "The first drop passes but the second exceeds its limit": "The second drop is 1,800 − 1,730 = 70 RPM, within the 150 limit. The smaller 50 limit applies to the difference between drops. At 140 − 70 = 70, that check fails. Resolve it before departure."
  },
  "gl2-13": {
    "Preignition": "Put the spark on a timeline. Preignition starts before it. Here the spark fires normally, then the remaining mixture burns explosively. That pressure spike is detonation.",
    "Vapor lock": "Vapor lock interrupts liquid fuel delivery before combustion. This charge has already reached the cylinder and ignited normally. The explosive burn of the remaining mixture is detonation."
  },
  "gl2-14": {
    "Thicker air makes the mixture leaner": "Picture a cylinder taking in the same volume of air higher up. There’s less oxygen in that volume. With fuel flow unchanged, the mixture gets richer. Use the handbook’s leaning guidance.",
    "Less air pressure increases oxygen density": "The oxygen percentage stays about the same. As air density falls, fewer oxygen molecules enter with each cylinderful of air. The same fuel flow now gives a richer mixture."
  },
  "gl2-15": {
    "80 °F and 30% relative humidity": "Carb ice is possible on a warm day. Compare 30% humidity at 80 °F with 90% at 60 °F. The cooler air is almost saturated, so moisture can condense and freeze as the carburetor cools it.",
    "40 °F and 20% relative humidity": "At 40 °F you’re closer to freezing, but 20% humidity leaves little moisture. At 60 °F and 90% humidity there’s plenty, and evaporating fuel plus the venturi pressure drop can supply the cooling."
  },
  "gl2-16": {
    "Gravity feed from both tanks straight to the fuel injectors": "Gravity gets the fuel from the wings to the reservoir. The injectors need pressure, which normally comes from the engine-driven pump. The electric auxiliary pump can supply backup pressure.",
    "Transfer from pressurized tanks using two electric pumps": "Follow the path down from the vented wing tanks to the reservoir. Gravity handles that first part. Of the two pumps downstream, one is engine driven and the other is electric."
  },
  "gl2-17": {
    "Drain water out of each tank": "Water collects at low points where you sample through drains. The vent lets air fill the space above the fuel as the level drops. Without that air the flow can stop.",
    "Keep warm fuel out of the engine": "The vent admits air regardless of fuel temperature. Picture a sealed tank as the engine draws fuel. Pressure inside can drop enough to stop the flow even with gallons left."
  },
  "gl2-18": {
    "Anti-knock additive": "An antiknock additive is blended into the fuel. A separate clear bead at the bottom suggests denser water. Follow the full contamination procedure and stay grounded if contamination persists.",
    "A layer of blue dye": "The dye gives the avgas above the bead its blue color. Water can settle out clear underneath. Check every required drain as the handbook directs and resolve any contamination before flight."
  },
  "gl2-19": {
    "The starter converts 24 volts to 28 volts during cruise": "The starter draws power to turn the engine. In cruise, the alternator supplies the bus at a higher voltage than the battery so current can flow back into the battery.",
    "The magnetos supply the remaining four volts to the bus": "Each magneto supplies the spark plugs independently. The alternator maintains the higher bus voltage that drives charging current into the 24-volt battery."
  },
  "gl2-20": {
    "From the battery into the starter motor": "The starter draws current out of the battery while you crank. After a normal start the flow reverses. The plus sign shows the alternator putting charge back into the battery.",
    "From the battery to the electrical bus": "Current leaving the battery for the bus would show a minus sign. The alternator can power the bus and charge the battery at once. Only the charging part shows here.",
    "From the battery to both engine magnetos": "The running engine turns the magnetos, which make their own sparks. The positive current is going into the battery. It tapers as the alternator replaces the charge used for starting."
  },
  "gl2-21": {
    "The alternator is charging the battery too quickly": "An excessive charge would show a large positive current. Here the battery is giving up charge to cover a shortage in alternator output. Use the LOW VOLTS checklist while power remains.",
    "The battery is recovering from a heavy start": "After a heavy start, you’d expect charging current to taper toward zero. A steady discharge at cruise RPM means the alternator is falling short. Follow the electrical malfunction checklist.",
    "The battery has been disconnected from the bus": "A disconnected battery couldn’t keep supplying current to the bus. This one is still helping power the panel because the alternator can’t carry the load. Follow the checklist before that reserve runs out."
  },
  "gl2-22": {
    "Attitude, heading, turn coordinator": "Those are the three gyro instruments on this panel. Think pressure instead. Static pressure gives altitude, its rate of change gives vertical speed and its difference from total pressure gives airspeed.",
    "Airspeed, heading, vertical speed": "The heading indicator uses a gyro. Swap in the altimeter, which uses ambient pressure. A blocked static source can mislead you on altitude, vertical speed and airspeed together."
  },
  "gl2-23": {
    "An increasing altitude and a zero climb rate": "For the altimeter to climb, pressure around its sealed wafers must fall. Ice traps the old pressure. The altimeter holds its reading and the VSI settles at zero.",
    "The old altitude and a steady climb indication": "The VSI compares static pressure now with a slightly delayed sample. Once the two equalize behind the blockage, it shows zero. The altimeter still shows the altitude where the port iced over.",
    "A decreasing altitude and a descent indication": "A descent indication would take rising static pressure at the instruments. The trapped pressure stays the same, leaving the altimeter at the old altitude and the VSI at zero even in a climb."
  },
  "gl2-24": {
    "Higher, because the airplane is descending": "Compare altitudes first. At 4,600 ft you’re still 100 ft above where the port froze, so the needle reads low even on the way down. The error reverses below 4,500 ft.",
    "Unchanged, because the pitot tube is clear": "The pitot tube supplies only half the comparison. The case still holds the higher pressure from 4,500 ft. That pushes back harder on the diaphragm, so you see less than 100 knots.",
    "Zero, because the case has no pressure": "The blockage traps air in the case. The pitot pressure at 100 knots still exceeds that trapped pressure here, but by less than it should. The needle reads low and stays above zero."
  },
  "gl2-25": {
    "Falls in the climb and rises in the descent": "Think of static pressure squeezing the diaphragm from outside. The squeeze eases as you climb, so the trapped pitot pressure expands the diaphragm and the needle rises. Descending reverses that effect.",
    "Stays fixed at the value when ice formed": "In level flight the needle could stay put even as you slow down. The open static port still senses altitude changes, though. The needle rises in a climb and falls in a descent.",
    "Drops to zero and stays there through both": "An open drain would let the pitot pressure escape. Ice has sealed that exit too. Now the needle acts like an altimeter, moving up as you climb and down as you descend."
  },
  "gl2-26": {
    "The avionics electrical bus": "This panel does have an electric turn coordinator. The attitude and heading indicators share vacuum power. A problem with that common supply can make both indications unreliable.",
    "The pitot pressure system": "Pitot pressure feeds the airspeed indicator. On this panel, air drawn through the attitude and heading instruments by the vacuum system spins their gyros.",
    "The alternate static system": "Alternate static gives the pressure instruments another source of air pressure. The attitude and heading instruments share a different source of power, the engine-driven vacuum system."
  },
  "gl2-27": {
    "Precession": "Precession describes how the spin axis turns when a force tries to tilt it. Here the axis tends to stay put while the case banks around it. That’s rigidity in space.",
    "Bernoulli's principle": "Bernoulli’s principle relates airflow speed and pressure. Even an electrically driven spinning rotor resists a change in orientation. That rigidity in space gives the attitude indicator its reference.",
    "Newton's third law": "Newton’s third law pairs an action with an equal and opposite reaction. Picture the attitude indicator’s housing tilting around a steady spinning wheel. The wheel’s resistance to tilting is gyroscopic rigidity."
  },
  "gl2-28": {
    "The pitot tube": "The pitot tube still supplies total pressure to the airspeed indicator. Opening the alternate valve lets cabin air provide the other pressure in that comparison, as well as the reference for altitude and vertical speed.",
    "The vacuum system": "Suction spins gyros on the round-gauge panel. The alternate static valve opens a separate line to cabin air. That’s why window and vent settings can affect the readings.",
    "The engine compartment": "The engine can draw alternate air from under the cowling if its filter blocks. The instrument system has its own alternate source inside the cabin. Use the handbook’s corrections for the cabin setup."
  },
  "gl2-29": {
    "The normal range with flaps up": "Green marks the normal operating range. Look for white for full flaps. On this dial white spans 40 to 85 KIAS, with the lower end marking the maximum-weight landing-configuration stall speed.",
    "The range for the first 10° of flaps": "This 172S has a separate 110 KIAS limit for 10° of flap. White marks the full-flap range, 40 to 85 KIAS. Check the flap position before using either upper limit."
  },
  "gl2-30": {
    "129 KIAS": "At 129 KIAS the green arc ends and the caution range begins. For never-exceed speed look at the red line. On this airplane it’s 163 indicated, which corresponds to 160 calibrated.",
    "105 KIAS": "The 105 KIAS figure is maneuvering speed at 2,550 lb in this example. Find the never-exceed row and read the indicated column for the red line, 163 KIAS.",
    "160 KIAS": "The units changed. Calibrated airspeed includes corrections for instrument and position error. Read across the same row in this handbook and you’ll find 160 KCAS corresponds to 163 KIAS."
  },
  "gl2-31": {
    "Extend flaps only within this range": "Even 10° of flap has a 110 KIAS limit here. The yellow arc starts at 129 KIAS, well above that. It calls for caution and smooth air only.",
    "Use this range to penetrate turbulence": "A gust at high speed can add a large load to the wings. Yellow is for smooth air only, with caution. Check the handbook’s turbulence speed for your weight.",
    "Make full control inputs below its upper limit": "The 163 KIAS red line marks never-exceed speed. Even at 2,550 lb, maneuvering speed is only 105 KIAS. The whole yellow arc requires smooth air, caution and gentle control movements."
  },
  "gl2-32": {
    "105 KIAS now, higher at lighter weights": "The starting value is right. A lighter airplane needs less lift to reach the same load factor. Use a lower maneuvering speed as weight falls, dropping from 105 to 98 KIAS at 2,200 lb.",
    "98 KIAS now, higher at lighter weights": "The 98 KIAS figure belongs to 2,200 lb. Read the 2,550 lb row first for 105 KIAS. As the airplane gets lighter it takes less lift to reach the load limit, so the speed comes down.",
    "98 KIAS now, lower at lighter weights": "You have the right direction. Check the starting row. At 2,550 lb use 105 KIAS. The 98 KIAS value applies once the weight is down to 2,200 lb."
  },
  "gl2-33": {
    "+4.4 g and -1.76 g": "Those are the utility figures. That category has its own weight, balance and loading restrictions. The normal category row at 2,550 lb gives +3.8 g and −1.52 g with flaps up.",
    "+3.0 g and -1.0 g": "The +3.0 g entry is on the flaps-down line. Move up one line in the normal category table to find both flaps-up limits, +3.8 g and −1.52 g.",
    "+6.0 g and -3.0 g": "Even the utility category here stops at +4.4 g with flaps up. For normal category, read across the 2,550 lb table. The limits are +3.8 g and −1.52 g."
  },
  "gl2-34": {
    "20° now, full below 85 KIAS": "The second 10° already puts you in the lower speed range. At 95 KIAS, 20° would exceed its limit by 10 knots. Select only 10° now and slow below 85 before adding more.",
    "Any setting now, since the limit is 110 KIAS": "The 110 KIAS limit covers the first 10° only. At 95 KIAS you’re below that limit but above the 85 KIAS limit for more flap. Wait until below 85 to extend farther.",
    "No flaps until below 85 KIAS": "You’re above the white arc, which shows the full-flap range. This 172S also has a separate 110 KIAS limit for 10°. That first setting is available now. Further extension waits until below 85 KIAS."
  },
  "gl2-35": {
    "12 knots": "A pilot or school could choose a lower limit such as 12 knots. Page 4-5 of this Nav III example gives 15 knots as the component demonstrated in testing. Respect your own limits too.",
    "20 knots": "A 20-knot wind 30° off the runway gives 10 knots across it. Compare that crosswind component with the 15 knots demonstrated in this edition, and check your own limits too.",
    "17 knots": "A direct 17-knot crosswind is 2 knots above the demonstration on page 4-5. The 15-knot entry describes a test result. Use the applicable operating limits and your proficiency to make the decision."
  },
  "gl2x-01": {
    "The hub travels farther in each revolution": "Trace a circle with the tip and a much smaller circle near the hub. Both take one revolution. The faster tip needs less blade angle to work efficiently.",
    "The tip needs more angle of attack than the root": "Blade angle is measured against the propeller’s plane of rotation. Angle of attack depends on the local airflow. Reducing blade angle toward the faster tip keeps its angle of attack closer to the root’s."
  },
  "gl2x-02": {
    "Finer pitch and lower takeoff RPM": "Finer pitch makes the propeller easier to turn at low forward speed. With less resistance, the engine can spin faster and develop more power for takeoff.",
    "Coarser pitch and higher takeoff RPM": "Higher takeoff RPM fits a climb prop. A coarser blade angle would load the engine more heavily during the takeoff roll. It takes a finer pitch to let the engine speed up.",
    "Coarser pitch and lower takeoff RPM": "That describes the cruise propeller. Its coarser pitch favors efficiency once the airplane is moving fast. The climb prop trades some of that efficiency for finer pitch and higher takeoff RPM."
  },
  "gl2x-03": {
    "Oil pressure": "Normal oil pressure tells you about lubrication. Many power settings can give a similar reading. Find your pressure altitude in the cruise table, then use the tachometer RPM row and the appropriate temperature column.",
    "Alternator output": "A landing light can increase alternator output with almost no change in engine speed. The cruise table uses tachometer RPM, which tells you how fast the engine is turning.",
    "Exhaust gas temperature": "Exhaust gas temperature helps you lean the mixture. Try the round-gauge 172S table at 2,550 lb and recommended lean mixture. At 4,000 ft pressure altitude and standard temperature, the 2,400 RPM row gives 61% power."
  },
  "gl2x-04": {
    "Close the throttle slightly": "Closing the throttle restricts the air supply further. As the air thins, opening the throttle within limits can let the engine take in enough air to recover RPM.",
    "Increase the propeller control setting": "A fixed-pitch propeller has no separate RPM control. At the same climb airspeed, use the available throttle travel to restore RPM within limits and follow the handbook’s mixture guidance.",
    "Move the mixture to idle cutoff": "Idle cutoff stops fuel flow to the engine. Here you still have throttle available. Opening it farther within limits may restore the RPM lost as the air thins."
  },
  "gl2x-05": {
    "Uneven spark plug cooling": "The cold spot is upstream of the cylinders, around the venturi and throttle plate. Moisture can freeze there and cut the engine’s air supply even with every spark plug firing normally.",
    "Need for a high-pressure fuel pump": "The pressure difference between the float bowl and venturi already moves fuel into the airstream. The hazard comes as the fuel evaporates and the air cools enough for moisture to freeze."
  },
  "gl2x-06": {
    "Ice on a carburetor venturi": "Fuel joins the air at each cylinder’s intake port on this 172S. There’s no carburetor throat to freeze, but the air still has to get past an inlet where impact ice can build.",
    "Ice in the pitot tube": "Ice in the pitot tube can mislead you about airspeed. Follow the engine’s separate air path to the cowling inlet. Impact ice there can obstruct the flow to the cylinders."
  },
  "gl2x-07": {
    "The pilot selects another intake": "The engine keeps drawing air, so pressure falls behind the blocked filter. That pressure difference opens a spring-loaded door automatically on this 172S.",
    "Air enters through a second filter": "Suction opens a bypass around the filter. The engine draws unfiltered air from inside the lower cowling, and the handbook estimates about a 10% power loss at full throttle."
  },
  "gl2x-08": {
    "Routine boost during every takeoff and landing": "The engine-driven pump normally handles takeoff and landing. This handbook uses the electric pump for priming when needed and for vapor suppression. Its hot-weather ground procedure calls for switching it off before takeoff.",
    "Automatic transfer between the wing tanks": "Both wing tanks feed through the selector toward a reservoir. The electric pump sits downstream and sends fuel toward the engine. That’s useful for priming and suppressing vapor in hot weather."
  },
  "gl2x-09": {
    "It increases the amount of fuel in the cylinder": "Imagine the cylinder already has its charge. As the piston comes up, oil helps seal the rings against the cylinder wall so less of that charge leaks past.",
    "It advances ignition on the compression stroke": "Ignition timing controls when the spark occurs. The seal matters even before the spark. A thin oil film helps the rings hold pressure as the piston compresses the mixture.",
    "It creates extra pressure inside the intake manifold": "The intake valve closes to trap the charge. Pressure now builds inside the cylinder as the piston rises. Oil along the cylinder wall helps keep that pressure from leaking past the rings."
  },
  "gl2x-10": {
    "Increase the climb angle": "Pitching up for a steeper climb at the same power generally slows the airplane. With terrain well clear, a higher climb airspeed usually moves more cooling air through the cowling. Follow the handbook.",
    "Close the cowl flaps if fitted": "Closing cowl flaps restricts the exit for cooling air. Higher climb airspeed usually increases flow through the cowling. Use the handbook for power, mixture, speed and any installed cowl flaps."
  },
  "gl2x-11": {
    "Low RPM makes the oil absorb less heat": "Even at idle, oil carries heat away from engine parts. Sitting still cuts the ram air available to remove that heat, so the oil can keep getting hotter during the wait.",
    "The oil pressure relief valve stops opening": "The relief valve regulates oil pressure. Even with normal pressure, temperature can climb while you wait because little air is being forced through the cowling by forward motion.",
    "The engine turns faster when groundspeed falls": "You can stop the airplane and leave the engine idling at the same RPM. What you lose is the cooling air from forward motion. Watch the temperature during the hold."
  },
  "gl2x-12": {
    "Oil temperature": "Cold oil can be circulating under pressure well before its temperature rises. Check oil pressure immediately after start. If it fails the handbook’s timing check, shut down and investigate.",
    "Fuel quantity": "Fuel quantity tells you what’s in the tanks. A running engine can still lack lubrication. Look for oil pressure promptly after start and shut down if it fails the handbook check.",
    "Suction": "On the round panel, suction tells you about the vacuum supply to the gyros. The oil pump has its own pressure gauge to check immediately, even while the oil is cold."
  },
  "gl2x-13": {
    "To ground the truck through the airplane’s tires": "Bonding gives charge a direct path between the truck and airplane so their electrical potentials equalize. Grounding equipment to earth is a separate step. Keep the bond throughout fueling.",
    "To draw fuel toward the lowest sump drain": "Gravity draws liquid to the low points. The cable carries electrical charge between the truck and airplane, reducing the chance of a spark when you open the cap near fuel vapor.",
    "To prevent fuel from flowing between the wing tanks": "The selector and fuel plumbing affect flow between tanks. The cable equalizes electrical potential between truck and airplane. Connect it before opening the cap and leave it connected throughout fueling."
  },
  "gl2x-14": {
    "It passes through the cabin pressure regulator": "Even an unpressurized cabin has a path for exhaust from a cracked muffler. Outside air passes over the crack, picks up exhaust and flows through the open heater duct.",
    "It enters the fuel vents and then the heater ducts": "Fuel vents let air into the tanks. The heater has its own air inlet. A crack lets exhaust mix with that air inside the shroud and travel straight to the cabin.",
    "It travels through the oil cooler inside the cabin": "This heater takes its heat from the muffler. Normally only heat crosses the metal wall. A crack lets exhaust, including odorless carbon monoxide, cross into the air headed for the cabin."
  },
  "gl2x-15": {
    "Heat off, cabin air closed, vents and windows open": "The two knobs have different jobs. Push CABIN HT fully in to shut off heat and pull CABIN AIR fully out for fresh air. Open the vents and windows too. Follow the CO checklist immediately.",
    "Heat on, cabin air on, vents open and windows shut": "Heat can carry exhaust from a leaking muffler. Shut it off, turn cabin air on and open the vents and windows. At 100 KIAS you’re below the 163 KIAS window limit.",
    "Heat off, cabin air on, vents and windows closed": "Turning on cabin air is only part of the ventilation step. With heat off, open the vents and windows too. If the warning stays on, this checklist calls for landing as soon as possible."
  },
  "gl2x-16": {
    "Ailerons, flaps and elevator": "Ailerons give you roll and the elevator gives you pitch. Lowering both flaps changes lift and drag. The missing axis is yaw, which takes rudder in this airplane.",
    "Throttle, rudder and elevator": "The rudder and elevator cover yaw and pitch. Which control can pick up a low wing? That takes roll control through the ailerons. Managing throttle is a separate job.",
    "Flaps, ailerons and throttle": "Count rotations. The ailerons handle roll, leaving pitch for the elevator and yaw for the rudder. Flap position and power can affect the flight path without being axes of rotation."
  },
  "gl2x-17": {
    "Tension on a brake cable": "The left toe pedal pushes a piston in a master cylinder. Fluid in the line transmits that pressure to the left main brake, where pads squeeze a disc.",
    "An electrical signal from a pedal sensor": "Your foot supplies the force directly. The pedal pressurizes fluid in the left brake line, so slowing the left wheel takes no electrical signal from the pedal."
  },
  "gl2x-18": {
    "A hot start": "A hot start requires temperature above the start limit. RPM has already stopped rising short of idle, which identifies a hung start. Use the engine’s abnormal start procedure immediately.",
    "A flameout": "A flameout means combustion stopped. Here the flame is still burning, but the engine failed to accelerate to idle. That’s a hung start. Use the procedure for this engine right away."
  },
  "gl2c-01": {
    "Hydraulic lines with power actuators": "In this 172S, hydraulic pressure operates the wheel brakes. Turning the yoke pulls on cables routed over pulleys, and mechanical linkages move the two ailerons in opposite directions.",
    "Electrical signals to remote servos": "Electrical commands to remote actuators describe fly-by-wire. On this 172S the yoke has a mechanical connection to the ailerons. Trace the cables and watch both trailing edges during the control check."
  },
  "gl2c-02": {
    "Ailerons, flaps and rudder": "Where’s the pitch control? The flaps change wing shape and drag. You need the elevator for pitch, alongside the ailerons for roll and rudder for yaw.",
    "Elevator, flaps and elevator trim tab": "That set gives you pitch and two secondary controls. Match each axis to its primary control. Elevator handles pitch, ailerons handle roll and rudder handles yaw."
  },
  "gl2c-03": {
    "Right aileron": "Turn the yoke right and that aileron rises to start a roll. That makes it a primary control. The elevator trim tab is secondary because it takes steady pressure off the yoke.",
    "Elevator": "Look at the trailing edge of the elevator. The elevator itself gives you direct pitch control. The smaller trim tab there helps you hold that input with less effort.",
    "Rudder": "Pressing a pedal moves the rudder and yaws the airplane, one of the three primary motions. The elevator trim tab serves a different purpose, reducing the steady push or pull on the yoke."
  },
  "gl2c-04": {
    "Yaw, using the rudder": "A rudder command swings the nose. To bring a low wing back up, the wing leveler changes lift between the two wings by moving the ailerons. That’s roll control.",
    "Pitch, using the elevator": "You can climb or descend with the wings level. This basic unit only corrects bank through the ailerons. Controlling pitch with the elevator would take a second axis."
  },
  "gl2c-05": {
    "Switch to altitude hold and wait for it to level off": "Altitude hold still relies on the system that’s moving the nose down. Take control immediately, maintain a safe attitude and follow the installed autopilot and trim disconnect procedure.",
    "Reselect the desired altitude and check the heading mode": "Changing the targets takes your attention inside while the airplane is pitching down. Take control and follow the installed disconnect procedure first. Sort out the modes once the airplane is under control."
  },
  "gl2c-06": {
    "Carries away heat and enriches the fuel mixture": "Oil does carry heat away. The fuel system sets the mixture. Follow the oil back from a bearing and it can also carry tiny particles toward the filter.",
    "Draws moisture out of the induction air": "The induction system supplies air to the cylinders. Inside the engine, circulating oil picks up heat from hot parts and carries loose contaminants along to the filter.",
    "Removes deposits from the spark plug gaps": "Spark plug electrodes sit in the combustion chamber, outside the normal oil circulation path. Oil flowing through the engine carries heat and debris away from moving parts."
  },
  "gl2c-07": {
    "In a tank behind the firewall": "A separate storage tank would suggest a dry-sump system. In this 172S, oil drains back into a sump on the bottom of the engine, ready for the pump to draw it up again.",
    "In a separate oil reservoir in the wing": "Trace the oil pump’s supply. It draws from the eight-quart sump underneath the engine. The wing tanks you check on the walk-around supply fuel.",
    "In the lines of the oil cooler": "Oil flows through those lines when it needs cooling. It can bypass the cooler when cold. In either case, the oil collects in the sump on the engine."
  },
  "gl2c-08": {
    "Add power to raise the pressure": "Adding power asks more of parts that may already lack lubrication. After 30 seconds with no sign of oil pressure on this summer start, stop the engine and investigate.",
    "Taxi and recheck at the run-up": "The pressure check belongs right after start. Even taxi power can damage an engine without lubrication. The 30-second summer interval has passed, so shut down and find the cause before taxi.",
    "Ignore it until the oil warms up": "Temperature can take minutes to rise. On this round-gauge 172S the pressure needle should start moving within 30 seconds in summer. With no movement by then, shut down and investigate."
  },
  "gl2c-09": {
    "A blocked static port": "A blocked static port can hide a climb on your instruments. Oil gives up heat through a separate path. If the oil cooler is obstructed, less heat escapes into the passing air.",
    "A weak alternator field circuit": "A weak field can reduce alternator output. For heat transfer, follow the hot oil to the cooler. A blockage there can leave more heat in the oil even with normal electrical power."
  },
  "gl2c-10": {
    "A cruise climb at a higher indicated airspeed": "A cruise climb at higher airspeed generally brings more air over the cylinder fins. In a prolonged high-power climb at low airspeed, less air has to carry away all that heat.",
    "A shallow descent at low engine power": "Reducing power in a descent reduces heat production. In a slow, high-power climb the engine keeps producing plenty of heat while relatively little air passes over the cylinders to carry it away.",
    "A level cruise at moderate power": "At moderate cruise power the engine makes less heat and forward speed helps the cooling air flow. A long climb at high power and low airspeed works against you on both counts."
  },
  "gl2c-11": {
    "Continue the trip if temperature stays normal": "At 15 PSI you’re 5 PSI below this engine’s minimum. A faulty sender is possible, but normal temperature can’t prove the engine has enough oil pressure. Follow the checklist and land at the nearest airport.",
    "Raise power until the pressure indication recovers": "If the bearings are short of oil, more throttle puts extra load on them. With 15 PSI and normal oil temperature, this handbook directs you to land at the nearest airport for a check.",
    "Wait for the temperature to rise before deciding": "Oil temperature can lag a real pressure loss. The warning and 15 PSI reading already call for action. Use the low oil pressure checklist now and land at the nearest airport to investigate."
  },
  "gl2c-12": {
    "The engine-driven alternator": "Once running, the engine turns the alternator to supply electricity. To get the engine turning in the first place, the battery sends current to the electric starter motor.",
    "The electric auxiliary fuel pump": "The auxiliary pump can supply fuel for priming. Turning the crankshaft takes a motor connected to the engine. The battery powers that starter motor through the starter contactor.",
    "The impulse coupling on a magneto": "An impulse coupling gives a magneto a quick turn to make a good spark at low cranking speed. The electric starter does the heavier job of turning the crankshaft."
  },
  "gl2c-13": {
    "20 seconds": "The 20-second pauses separate attempts within a series. Attempt three ends the series. Give the starter the full 10-minute cooling period before cranking again.",
    "1 minute": "One minute is too short for the rest between series. Count three tries of up to 10 seconds each, then allow 10 minutes to cool. If the second series fails, investigate the cause."
  },
  "gl2c-14": {
    "The key can leave the starter engaged": "The danger remains even with the starter completely disengaged. A broken ground wire can leave a magneto able to spark if the propeller moves. Treat the propeller as live and stay clear.",
    "A stopped alternator can power the plugs": "Magnetos make their own electricity as the engine turns. A broken P-lead can keep the key switch from grounding one, so moving the propeller could produce a spark. Stay clear of the arc."
  },
  "gl2c-17": {
    "Low power with a rich mixture": "At low power, the charge in the cylinder is under less pressure. The greater detonation risk comes at high power when the mixture is too lean for that setting. Use the handbook’s mixture guidance.",
    "Reduced power with more cooling airflow": "Less power cuts heat production and more airflow helps carry heat away. Both tend to reduce the risk. High power with an excessively lean mixture can promote detonation."
  },
  "gl2c-18": {
    "It accelerates exhaust gases alone": "Exhaust provides the thrust in a turbojet. A turboprop uses much of the gas energy to spin a turbine connected to a propeller. The exhaust still contributes some thrust.",
    "It drives a fan inside an intake duct": "A fan inside a duct points to a turbofan. On a turboprop, follow the shaft through the reduction gears to the propeller. That propeller moves the air that produces most of the thrust."
  },
  "gl2c-19": {
    "Raises exhaust noise while improving efficiency": "For a given thrust, the fan can move more air with a smaller increase in speed. That helps efficiency at airliner speeds and reduces the noise from a fast exhaust jet.",
    "Passes through the burner to make more thrust": "The burner sits in the core. Bypass air goes around it, gaining speed from the fan. That moving air adds thrust and helps quiet the exhaust.",
    "Provides cooling but contributes little thrust": "Cooling is one benefit, but the fan accelerates a large mass of air around the core. That flow can supply most of the thrust in a high-bypass engine and helps reduce exhaust noise."
  },
  "gl2c-20": {
    "At the discs on all three wheels": "The nosewheel steers through its own linkage and has no brake. Trace the two brake lines from the pedals. Each ends at a disc brake on a main wheel.",
    "At a single brake on the nosewheel": "The pedals do steer the nosewheel. Pressing their tops works a separate system. The left toe brakes the left main wheel and the right toe brakes the right main, each through a disc brake.",
    "At two drums mounted on the main gear": "You’ve located both brakes on the main gear. Look at what rotates with each wheel. The brake pads squeeze the flat faces of a disc."
  },
  "gl2c-21": {
    "Wing tank vents and the fuel quantity indicators": "Vents admit air and quantity indicators report fuel level. Look for equipment that needs force to move. Hydraulic pressure can retract landing gear or change the blade angle of a constant-speed propeller.",
    "The static source and the vertical speed indicator": "The VSI senses changes in air pressure from the static port. Hydraulics use pressurized liquid to move parts, such as a landing gear linkage or the blades of some constant-speed propellers.",
    "The exhaust heater and the cabin air valve": "Cabin heat and ventilation route air through ducts. A retractable gear actuator can use hydraulic pressure for movement. A propeller governor can use engine oil pressure to change blade angle."
  },
  "gl2c-22": {
    "The hydraulic fluid reservoir": "The reservoir stores fluid for the pump. Follow the pressure line out to the gear and you’ll find the actuator. Fluid pressure pushes its piston, moving the linkage.",
    "A spring-loaded pressure relief valve": "A relief valve opens against a spring to divert fluid if pressure gets too high. The actuator connects to the gear linkage. Pressure drives its piston through a stroke to move the gear.",
    "The gear selector valve in the cockpit": "The selector routes pressure to one side of the actuator piston and lets fluid return from the other. The piston then slides, pushing or pulling the gear linkage."
  },
  "gl2c-23": {
    "LEFT": "LEFT let you use fuel from the heavier wing in level cruise. Return the selector to BOTH before starting the climb so the engine has a supply path from each wing.",
    "RIGHT": "Switching to RIGHT would still leave only one tank feeding the engine. This 172S reserves either single-tank setting for level flight. Select BOTH for the climb.",
    "Whichever tank is fuller": "Tank quantity matters when you’re balancing the wings in level cruise. For climb the handbook specifies BOTH, even if the levels differ. That opens both paths without guaranteeing equal flow."
  },
  "gl2c-24": {
    "Fuel exhaustion because both tanks are empty": "Exhaustion would mean the airplane had used up all its usable fuel. Those 12 gallons are still in the right wing. With LEFT selected, the engine can starve while they sit there.",
    "The auxiliary pump drawing the right tank dry": "Trace the right tank’s fuel line to the selector. LEFT closes that path. The electric pump downstream can’t reach those 12 gallons, so the engine can starve."
  },
  "gl2c-25": {
    "Accept the color check after sampling each drain": "Every sample can look blue even with Jet A mixed into the avgas. Keep the engine off until you’ve confirmed what went into the tanks and had any contamination corrected.",
    "Run the engine at idle to check for roughness": "The engine might idle smoothly on 100LL left in the lines, then draw contaminated fuel at takeoff power. Find out why the receipt says Jet A and verify the fuel before starting."
  },
  "gl2c-26": {
    "To keep the tank under pressure": "The vent lets air in as the engine uses fuel. Leaving less room for humid air above the fuel overnight reduces the amount of water that can condense as the tank cools.",
    "To keep the fuel at a fixed temperature": "Even a full tank can cool overnight. The benefit comes from leaving less room for air carrying water vapor. You still need to check the drains for water before flight."
  },
  "gl2c-27": {
    "Hot air from the muffler shroud": "Air warmed around the muffler comes through CABIN HT. With that control closed, you can still pull CABIN AIR and get outside air that bypasses the heater.",
    "Air from the engine induction manifold": "The induction manifold feeds the cylinders. Follow the ventilation duct instead. Its separate outside inlet lets you bring fresh air into the cabin with the heat off.",
    "Filtered exhaust from the defroster": "The defroster sends cabin air toward the windshield. Exhaust should stay inside the exhaust system. Opening CABIN AIR brings in unheated air from outside."
  },
  "gl2c-28": {
    "Reduce heat and continue while watching the detector": "A partly open heater can still admit exhaust. Act on the symptoms even without an alarm. Shut off heat, ventilate and use oxygen if safe and available. Land as soon as possible and seek medical help.",
    "Turn off cabin air and check again at a lower altitude": "Descending won’t stop a heater leak. Shut off the heat and open the fresh air vents immediately. For suspected CO, use supplemental oxygen if safe and available, land as soon as possible and get medical help.",
    "Open fresh air vents and continue if symptoms ease": "CO can still impair you after you feel better. Shut off heat, keep ventilating and use oxygen if safe and available. Land as soon as possible and seek medical care."
  },
  "gl2c-29": {
    "The tab, up relative to the elevator": "Think ahead to the airflow in flight. A raised tab would help push the elevator down. For nose-up trim you want the opposite effect, so the wheel lowers the tab.",
    "The entire elevator, up with the tab fixed": "The yoke moves the elevator directly. The trim wheel lowers the little tab for nose-up trim. In flight, air pushing up on that tab helps lift the elevator’s trailing edge.",
    "The entire stabilizer, leading edge down": "Some airplanes trim by changing the angle of the whole stabilizer. On this 172S the stabilizer stays put. Watch the small tab move down relative to the elevator."
  },
  "gl2c-30": {
    "It changes the airplane’s center of gravity": "The airplane’s balance point stays put. Think of how easily you push a door open near the knob. The tab has similar leverage because it sits far from the elevator hinge.",
    "It changes both flaps by the same angle": "The flaps stay where you set them. Find the tab at the back of the elevator. Air pushing that far behind the hinge can take much of the load off your hand."
  },
  "gl2c-31": {
    "32 gallons": "Look for the word usable on the placard. The 1.5 gallons per wing have already been deducted. Subtract them again and you lose 3 gallons from the 35 you can count.",
    "38 gallons": "Those extra 3 gallons are unusable. The placard gives you the usable quantity directly, so just add the two wing amounts. 17.5 plus 17.5 gives you 35 gallons before start."
  },
  "gl2c-32": {
    "Any time above pattern altitude": "Imagine climbing through pattern altitude. You’re still in a climb and the selector belongs on BOTH. Wait until you’re established in level cruise to balance the tanks.",
    "Only in level flight or a shallow descent": "Even a gentle descent takes you out of level flight. If you’re still balancing on LEFT when it’s time to start down, return to BOTH before descending.",
    "During any phase with both tanks above half full": "Full tanks leave the same selector limits in effect. Use BOTH for takeoff, climb and landing. Single-tank operation in flight is limited to level flight."
  },
  "gl2c-33": {
    "15 seconds": "Fifteen seconds is already halfway to the 30-second maximum. Fuel can shift away from the outlet in the tank that still has fuel, so keep any slip or skid as brief as possible.",
    "60 seconds": "A minute is twice the 30-second limit. With one tank dry, uncovering the other tank’s outlet can interrupt the only remaining supply. Even a short slip deserves caution."
  },
  "gl2c-34": {
    "No continuous flight on the right tank": "At one quarter, the restriction concerns how long you’re uncoordinated on RIGHT. Staying in a slip or skid can uncover the outlet even while the tank still holds fuel.",
    "No turn toward the tank with more fuel": "You can turn toward the fuller wing and keep the ball centered. The restriction concerns a prolonged slip or skid, which could move fuel away from the right tank’s outlet.",
    "No coordinated turn above standard rate": "Turn rate tells you how fast the heading changes. Check the ball for coordination. Even at standard rate, a prolonged skid could uncover the outlet in that quarter-full tank."
  },
  "gl2c-35": {
    "Another 1.5 gallons for level cruise": "That 1.5 gallons is the unusable allowance in each wing. Even in level cruise the handbook gives you zero usable gallons to count from a tank reading red zero.",
    "One more gallon with the selector on BOTH": "BOTH lets either wing feed the engine. It can’t turn unusable fuel into an extra gallon. Count only the usable supply in the other tank.",
    "The reserve shown in the fuel totalizer": "The totalizer tracks fuel flow. It can’t tell you which wing holds the remaining fuel. Count zero usable gallons from the tank showing the red line."
  },
  "gl2c-36": {
    "Turn the selector to the fullest tank": "Both tanks feed through the same engine-driven pump. Changing tanks won’t restore pressure if that pump fails. Turn the auxiliary pump on immediately and follow the engine failure procedure if power stays out.",
    "Advance the mixture to full rich": "The mixture control meters fuel but can’t supply the missing pressure. Turn the electric pump on immediately. If power returns, end the flight as soon as practical for repair.",
    "Cycle the ignition switch back to BOTH": "The ignition switch controls spark. The sudden loss of fuel flow points you toward delivery. For suspected engine-driven pump failure, turn the auxiliary pump on immediately and check for power recovery."
  },
  "gl2c-37": {
    "2,550 lb": "Normal category allows 2,550 lb at takeoff and landing. Utility requires 2,200 lb or less at both points, a CG inside the utility envelope, an empty rear seat and no baggage.",
    "2,208 lb": "You can start on the ramp at 2,208 lb in utility. The extra 8 lb allows for fuel used before takeoff. At takeoff and again at landing the maximum is 2,200 lb.",
    "1,900 lb": "You’ll find 1,900 lb in the maneuvering speed table as an example of a lighter loading. The weight limits table allows up to 2,200 lb for utility takeoff and landing."
  },
  "gl2c-38": {
    "3 lb under": "Start with the two limits. The ramp maximum is 8 lb higher than the takeoff maximum. Burn just 5 of those 8 lb and you still have 3 lb too much.",
    "5 lb over": "The 5 lb tells you what leaves the airplane. Subtract it from 2,558 lb to get 2,553 lb at takeoff. That’s 3 lb above the 2,550 lb limit. Revise the load and recheck balance.",
    "5 lb under": "You’d be 5 lb under the ramp limit. At the runway, compare your 2,553 lb with the lower takeoff limit of 2,550 lb. Resolve the 3 lb excess before takeoff."
  },
  "gl2c-39": {
    "50 lb": "A 50 lb bag meets area 2’s own limit, but add the 90 lb already aboard and you get 140 lb. The combined 120 lb limit leaves room for just 30 lb.",
    "120 lb": "Both areas share that 120 lb allowance. The first 90 lb leaves 30 lb to put farther aft, provided the airplane’s total weight and balance also work.",
    "No additional baggage": "The empty baggage compartment rule applies in utility. Here you’re in normal category, with 30 lb of the combined allowance left. That also fits within the 50 lb limit for area 2."
  },
  "gl2c-40": {
    "Chandelles": "The handbook lists chandelles in both categories with the same recommended entry speed. Intentional spins appear only on the utility list, which requires tighter weight and balance limits.",
    "Lazy eights": "A lazy eight changes pitch and bank throughout the maneuver, yet this 172S permits it in normal category. Intentional spins require utility loading and compliance with the handbook’s spin restrictions.",
    "Steep turns": "Normal category allows turns up to 60° of bank in this 172S. You’ll find steep turns in both maneuver lists. Only the utility list includes spins."
  },
  "gl2c-41": {
    "105 KIAS": "At 2,550 lb the table gives 105 KIAS. With less weight, the same lift produces more g. Follow the 2,200 lb row across to 98 KIAS and keep control movements smooth.",
    "129 KIAS": "The green arc ends at 129 KIAS, the maximum structural cruising speed. Maneuvering speed at 2,200 lb is 98 KIAS. Even below it, repeated or combined full inputs can damage the airplane."
  },
  "gl2c-42": {
    "The positive limit load is reached before the stall": "Start below maneuvering speed on the horizontal axis and trace straight up. The stall curve comes first. At that speed, the wing reaches its critical angle before the positive load limit.",
    "The airspeed reaches the never-exceed limit": "Never-exceed speed marks the far right of the diagram. Here a smooth pull increases angle of attack and load. Below maneuvering speed, the wing reaches the stall boundary first. Rapid reversals can still cause damage."
  },
  "gl2c-43": {
    "+3.8 g and −1.52 g": "Those are the flaps-up numbers at the normal category maximum of 2,550 lb. Here you’re at the utility maximum of 2,200 lb, where the limits are +4.4 g and −1.76 g.",
    "+6.0 g and −3.0 g": "Approval for some extra maneuvers can make the utility category sound like an aerobatic category. This 172S has flaps-up operating limits of +4.4 g and −1.76 g in utility.",
    "+3.0 g and 0 g": "The +3.0 g figure appears under flaps down in both categories. With the flaps retracted, the utility row gives you a positive limit of +4.4 g and a negative limit of −1.76 g."
  },
  "gl2c-44": {
    "When the last annual inspection was signed off": "You’ll find the annual inspection in the maintenance records. The placard describes the day the airplane received its original airworthiness certificate. Its equipment may have changed since then.",
    "When the airplane last passed its IFR equipment checks": "The IFR entry can stay on the placard after an equipment check expires. It records what was approved at original certification. Verify the equipment and checks for today’s flight separately."
  },
  "gl2c-45": {
    "Flight into known icing if pitot heat is on": "Pitot heat helps keep the probe clear. Ice can still change the shape of the wings and tail. This airplane’s operating limitations prohibit flight into known icing.",
    "Flight into known icing while on the clearance": "An IFR clearance addresses air traffic. The airplane’s handbook still sets the weather limitations for the aircraft. This 172S is prohibited from flying into known icing."
  },
  "gl2c-46": {
    "The equipment list in the POH alone": "Use the handbook alongside Part 91. For instance, § 91.205(c) requires approved position lights for night VFR. You also have to meet the airplane’s own equipment requirements and limitations.",
    "Part 61, under pilot qualifications": "Part 61 covers the pilot’s certificates and privileges. To find what the airplane must carry for night VFR, check Part 91, including § 91.205(c), then the aircraft’s operating limitations."
  },
  "gl2c-47": {
    "That a planned spin is approved with the flaps fully retracted": "Retracting the flaps meets one spin restriction. The loading is still outside utility limits, so an intentional spin is prohibited. The recovery directions matter if a spin happens inadvertently.",
    "That a planned spin is approved in either category with an instructor": "An instructor can’t expand the approved envelope. The placard covers recovery from an inadvertent spin. To practice spins, this 172S must meet utility loading and the other handbook restrictions."
  },
  "gl2c-48": {
    "The weight exceeds the utility maximum": "At 2,150 lb you have 50 lb to spare against the utility takeoff limit. Now check the other axis. A CG of 42.0 inches is 1.5 inches too far aft.",
    "Nothing, the rear seat and baggage area are empty": "An empty back seat and baggage compartment satisfy two utility restrictions. Plot the actual balance point too. The utility envelope ends at 40.5 inches aft of datum, before you reach 42.0."
  },
  "gl2c-49": {
    "0° to 20°": "The flap lever has a 20° position, but takeoff settings stop at 10°. Pause the departure and verify the planned setting between 0° and 10° before rolling.",
    "0° to 30°": "You’re looking at the full range available for landing. The takeoff line ends at 10°. Resolve the 20° setting and recheck the flaps before you start the roll."
  },
  "gl2c-50": {
    "Continue because the difference is only 45 RPM": "The spread passes. Subtract 120 from 165 and you get 45 RPM. Now check each drop against 150. The first is 15 RPM too large, so stop the departure.",
    "Continue because another 172S handbook allows 175 RPM": "Use the limits in this airplane’s handbook. Starting at 1,800 RPM, a 150 RPM drop takes you to 1,650. The first check went down to 1,635. Resolve that before flight."
  },
  "gl2c-51": {
    "The left magneto’s ground lead is shorted to ground": "A short to ground could silence the left magneto even on BOTH. A broken lead could leave it firing even on OFF. Either can hide the usual drop. Stay clear of the propeller.",
    "The right magneto has failed": "If the right magneto failed and R grounded the left normally, the engine would quit. A broken left ground wire could leave both firing on R. Resolve the abnormal check before flight."
  },
  "gl2c-52": {
    "The right magneto failed because L selects the right side": "The letter names the side that should keep firing. L grounds the right magneto. The engine quits when the left system has to carry the load alone. Stop the departure.",
    "Both magnetos are inoperative": "Running on BOTH tells you at least one system was producing sparks. Losing the engine on L narrows it down. The left side can’t keep it running alone. Resolve the fault before flight."
  },
  "gl2c-53": {
    "Upper right and lower left": "On the 172SPHAUS-04 installation those plugs belong to the left magneto, the one grounded on R. The right magneto fires the lower right and upper left plugs.",
    "Both upper sets of plugs": "In this 172S, R fires the upper left plugs and the lower right plugs. Each magneto serves one plug in every cylinder.",
    "Both lower sets of plugs": "Start with the lower right plugs. Their magneto also fires one plug in each left cylinder. On that bank, the wires from the right magneto go to the upper plugs."
  },
  "gl2c-54": {
    "To replace the charge used by the starter": "The alternator replaces the energy used by the starter. The ignition switch controls spark. Returning to BOTH lets the plugs that sat out the R check fire again and clear before you select L.",
    "To reset the tachometer’s RPM reference": "The tachometer keeps reading actual RPM throughout the check. Switching back to BOTH clears the plugs that were idle on R. You can then compare the drop on L with the BOTH reading."
  },
  "gl2c-55": {
    "An inlet filter obstruction": "Switching magnetos leaves the same filter in the intake. A sharp power loss on just one ignition system points to a fouled plug or possibly the magneto itself. Follow the roughness checklist.",
    "Loss of fuel tank venting": "A blocked vent could restrict fuel regardless of which magneto fires. On single ignition, a fouled plug can leave a cylinder without a working spark. Follow the checklist and assess landing options."
  },
  "gl2c-56": {
    "The outside air thermometer measures fuel temperature": "The thermometer can be reading the outside air perfectly at 80 °F. Inside the carburetor, a pressure drop and evaporating fuel can cool moist air enough to form ice.",
    "Carburetor ice requires a freezing rain shower": "Humidity alone can supply the water. Even in clear air at 80 °F, the pressure drop in the carburetor and fuel evaporation can cool the air below freezing."
  },
  "gl2c-57": {
    "The heat valve failed to open": "The initial RPM drop fits a working heat valve admitting warmer, less dense air. The gradual rise in RPM with heat still on suggests the passage is opening up as ice melts.",
    "Cooler intake air is increasing density": "The intake air is still warm when RPM starts back up. As ice melts, the engine can draw more air through the carburetor even though that air is less dense."
  },
  "gl2c-58": {
    "A steady rise in propeller RPM": "As ice restricts the intake and power falls, the governor can reduce blade angle to hold RPM. Watch manifold pressure. It can drop while the tachometer barely moves.",
    "A fall in cylinder head temperature": "Cylinder head temperature reflects how hot the metal is. The manifold pressure gauge senses the pressure drop behind the ice directly, often while the governor still holds the selected RPM."
  },
  "gl2c-59": {
    "A sudden loss of the magneto ground connection": "A broken ground lead can leave a magneto firing. The timing here fits water from melting ice entering the cylinders. Brief roughness can accompany clearing. Keep using heat as the aircraft checklist directs.",
    "The propeller governor returning to cruise pitch": "A governor adjusts blade angle to hold RPM. The new roughness right after heat goes on can come from melting ice passing through the engine. Follow the carburetor heat procedure until the ice clears."
  },
  "gl2c-60": {
    "The warning proves the battery is fully charged": "The light reports low system voltage. At idle the radios and lights can draw more than the alternator supplies, leaving the battery to cover the difference. Check it per the handbook before departure.",
    "The alternator must have stopped turning entirely": "The alternator can still be turning and producing too little at idle for all those loads. Follow the handbook’s ground check and resolve a persistent warning before flying."
  },
  "gl2c-61": {
    "The radio has its own feed from the magnetos": "The magnetos can keep the spark plugs firing independently. The panel radio draws from the electrical system, where the battery can make up a shortfall. Follow the discharge checklist while you still have power.",
    "The meter shows how much charge the battery has left": "Read the minus sign as current flowing out of the battery. That current can run the radio. You can’t tell how much time is left from the ammeter, so use the electrical checklist promptly."
  },
  "gl2c-62": {
    "Another attempt each time the light returns": "The warning came back after the permitted attempt. Another reset can reenergize a fault. Follow the checklist to conserve battery power, communicate early and plan a prompt landing.",
    "Normal endurance as long as the radios work": "Each working radio is also using some of the remaining energy. Reduce electrical demand as the checklist directs and plan to land promptly, while you still have the equipment you need."
  },
  "gl2c-63": {
    "The low warning confirms a faulty high reading": "Both warnings can be real. A voltage surge can trip the alternator protection. Once the battery takes over at a lower voltage, the second warning makes sense. Follow the electrical checklist.",
    "The battery has started charging at a higher rate": "Look at which way current would flow after the alternator trips. The battery starts supplying the equipment and losing charge. That lower bus voltage can trigger the next alert."
  },
  "gl2c-64": {
    "Treat it as normal whenever the radios are on": "Radios add to the alternator’s workload. This ammeter shows current into the battery itself. Sustained high charging can overheat the battery, so use the excessive charge procedure.",
    "Follow the discharge procedure because the number is high": "Check which side of zero the needle is on. A large positive reading means a heavy charge going into the battery. If it persists after the initial recharge, follow the high-charge checklist."
  },
  "gl2c-65": {
    "The primary display and transponder have equal standby time": "The standby battery can power the primary display through the essential bus. The transponder has no standby feed in this installation. A lit screen tells you little about which other avionics will last.",
    "The flap motor now draws from the standby battery": "Trace the flap motor on the Nav III wiring diagram. Its power comes from Electrical Bus 1. The standby battery can keep the essential bus and primary display alive without powering the flaps."
  },
  "gl2c-66": {
    "The sea-level green range ends at the red line": "Only the 10,000 ft row in Figure 2-3 takes green all the way to 2,700. At sea level, 2,600 RPM puts you 100 above green and 100 below red.",
    "The sea-level red line is actually 2,400 RPM": "The separate full-throttle static check tops out at 2,400 RPM. In the sea-level row of Figure 2-3, the green arc ends at 2,500 and the red line stays at 2,700.",
    "The green range gets smaller as altitude increases": "Follow the upper end of green up the altitude rows. It rises from 2,500 to 2,600 to 2,700 RPM. The lower end stays at 2,100, so the range widens."
  },
  "gl2c-67": {
    "Low because it should reach 2,700 RPM": "The 2,700 RPM red line sets a ceiling. With the airplane stationary at full throttle, compare 2,350 with the static range of 2,300 to 2,400. It’s right in the middle.",
    "High because it should stop at 1,800 RPM": "You set 1,800 RPM for the magneto check during run-up. Here the throttle is fully open and the airplane is stationary. At 2,350 RPM you’re inside the 2,300 to 2,400 range.",
    "Low because 2,500 RPM is the minimum": "In Figure 2-3, 2,500 RPM marks the top of green at sea level. For this static check the minimum is 2,300 RPM, and 2,350 is 50 RPM above it."
  },
  "gl2c-68": {
    "20 to 90 psi": "You have the upper end of green at 90 psi. The 20 psi minimum is well below the start of green. In cruise, a drop below 50 psi already deserves attention.",
    "50 to 115 psi": "Green starts at 50 psi and stops at 90. A reading can climb above that normal range well before it reaches the 115 psi maximum.",
    "20 to 115 psi": "Those are the outer pressure limits. Read the green marking between them. A cruise reading of 40 psi, for example, would clear 20 but still fall below the normal 50 to 90 psi range."
  },
  "gl2c-69": {
    "Keep cruise power and check the sender on landing": "A bad sender might explain a low reading with normal temperature. Here the oil is getting hotter too. Reduce power immediately, choose a suitable forced landing site and use only enough power to reach it.",
    "Climb at full power to increase gliding range": "With pressure gone and temperature rising, the engine could quit during that climb. Reduce power immediately and choose a forced landing site you can reach with as little power as possible.",
    "Maintain power and divert to the nearest airport": "The nearest-airport guidance applies to low pressure with normal temperature. This combination warns of possible engine failure. Reduce power immediately, pick a suitable forced landing site and use minimum power to reach it."
  },
  "gl2c-70": {
    "The oil probe samples only during level flight": "The oil gauge keeps working in a climb. It takes time for heat to show up in the circulating oil. A probe in the cylinder head can sense the local rise sooner.",
    "The head probe measures oil pressure instead": "Less cooling air reaches the cylinder fins in a slow climb. The head probe senses the metal heating up directly. A separate sensor measures oil pressure, and oil temperature can lag behind."
  },
  "gl2c-71": {
    "Temperature of the engine oil": "The round panel already tells you how hot the circulating oil is. The Nav III LEAN page also lets you compare the temperatures of all four cylinder heads.",
    "Exhaust gas temperature": "Look for EGT on the round panel. That gauge reads exhaust gas temperature for leaning. The Nav III LEAN page also shows how hot the metal of each cylinder head is getting.",
    "Temperature of fuel at the engine inlet": "The fuel flow display measures gallons per hour. For the extra temperature readings, look for CHT on the Nav III LEAN page. Each cylinder head has its own temperature probe."
  },
  "gl2c-72": {
    "Oil pressure only": "At 70 psi you’re halfway between 50 and 90, the ends of the normal pressure band. It’s the temperature reading that has gone past its 245 °F maximum.",
    "Both indications": "Read each gauge against its own limits. Oil hotter than 245 °F calls for action even while the pump maintains a normal 70 psi. Only temperature has exceeded its limit.",
    "Neither indication": "Oil carries heat away as well as lubricating the engine. Even at a normal 70 psi, it can get too hot. A reading above 245 °F exceeds the temperature limit."
  },
  "gl2c-73": {
    "Split flap": "A split flap opens down from the underside while the upper skin stays put. Watch for the trailing edge sliding backward on tracks. That extra wing area identifies a Fowler flap.",
    "Plain flap": "A plain flap swings down around a fixed hinge, increasing camber. A Fowler flap also travels aft, extending the distance from leading edge to trailing edge and adding wing area."
  },
  "gl2c-74": {
    "A plain flap": "With a plain flap, you’d see the upper skin turn down along with the lower one. Here the two surfaces separate at the trailing edge. That’s the split in a split flap.",
    "A Fowler flap": "Watch the direction of travel. A Fowler flap slides aft to enlarge the wing. A panel hinging down from below a stationary upper surface is a split flap."
  },
  "gl2c-75": {
    "Air escapes upward to reduce the pressure difference": "Air does come up from below. Follow where it goes next. The slot directs that faster flow over the top of the lowered flap, helping the air stay attached so the flap can produce more lift.",
    "It removes the need to change the wing’s camber": "Lowering the flap still curves the wing more. The slot helps air follow that steeper curve over the flap, delaying separation and allowing a higher maximum lift coefficient."
  },
  "gl2c-76": {
    "The stall angle of attack decreases": "Think about when the air lets go of the top of the wing. An open slat delays that separation, so the wing can reach a higher angle of attack before it stalls.",
    "Only the wing area changes": "Watch the gap behind the slat. It feeds air onto the upper surface, helping the flow stay attached at higher angles of attack. That changes the stall angle too."
  },
  "gl2c-77": {
    "Lift rises and drag falls": "Picture what helps the brakes after touchdown. Spoilers make the wing carry less weight so the tires carry more. The raised panels also add drag to help slow the airplane.",
    "Both lift and drag rise": "The extra drag fits. Unlike a flap that can add lift, a spoiler breaks up airflow over the wing and reduces lift. That puts more weight on the wheels.",
    "Both lift and drag fall": "Lift does fall as the airflow breaks away. The raised panels leave a disturbed wake that adds drag, helping slow the airplane while the wheels take more of the load."
  },
  "gl2c-78": {
    "It reduces the required effort like a balance tab": "A balance tab moves opposite the main surface to help you. Raise the stabilator’s trailing edge and its antiservo tab rises too. Air pushes down on the tab, adding resistance you can feel.",
    "It locks the stabilator against gusts": "The stabilator can still move. As you deflect it, the tab moves farther in the same direction and the air pushes back. That extra effort makes the tail less sensitive to small inputs."
  },
  "gl2c-79": {
    "Moves with the surface to increase control forces": "That describes an antiservo tab. Picture an elevator moving up with its balance tab angled down relative to it. Air pushing up on the tab helps you raise the elevator.",
    "Moves only in response to the cockpit trim control": "You can leave the trim control alone. The linkage automatically angles the balance tab opposite the moving surface. Air pressure on that tab helps you move and hold the larger surface."
  },
  "gl2c-80": {
    "A direct mechanical link from the wheel to the main surface": "Trace the linkage from the wheel. In a pure servo-tab system it ends at the little tab. Once you angle that tab, the air pushes on it and turns the larger surface.",
    "A spring on the main surface that resets the trim": "Picture the same movement in still air. The wheel can angle the tab, but the force that turns the main surface comes from air flowing over that tab in flight."
  },
  "gl2c-81": {
    "The hub turns through fewer revolutions than the tip": "The hub and tip complete each turn together. The smaller circle near the hub means less speed around the circle. The relative wind can then be steeper than the untwisted blade’s chord.",
    "The outer section travels a shorter path each turn": "Double the radius and you double the distance traveled each turn. The shorter path is near the hub, where slower motion around the circle can leave the blade angle smaller than the incoming wind angle.",
    "The axial flow disappears at the hub": "Air still passes through the disc near the hub. That flow matters more where the blade travels slowly around the circle. Subtract a steeper wind angle from a smaller blade angle and you get negative angle of attack."
  },
  "gl2c-82": {
    "Flattens the blades to reduce drag": "Flatter blades would ease the load and let RPM rise further. The governor increases blade angle so each turn takes more work, bringing RPM back toward the setting.",
    "Reduces the selected manifold pressure": "The throttle controls manifold pressure in this example. The governor can correct the RPM rise without moving the throttle by increasing blade angle and making the propeller absorb more power.",
    "Leaves the blade angle fixed as RPM rises": "A fixed blade angle would make sense once the blades reached their high pitch stop. Here the governor still has room to increase the angle and check the rise in RPM."
  },
  "gl2c-83": {
    "Prop control and tachometer": "That pair selects and confirms the 2,400 RPM you already have. With the governor holding that speed, use the throttle to change manifold pressure and read the result on the manifold pressure gauge.",
    "Throttle and tachometer": "The throttle is the right control. Watch the manifold pressure gauge as you move it. The tachometer can stay at 2,400 RPM throughout because the governor adjusts blade angle.",
    "Prop control and manifold pressure gauge": "Keep that gauge in your scan. The prop control selects RPM. To change manifold pressure while holding 2,400 RPM, use the throttle and check both readings against the approved power settings."
  },
  "gl2c-84": {
    "RPM falls as the engine unloads": "Unloading means the propeller takes less effort to turn at the old RPM. With the throttle left alone, the engine can speed up. Keep an eye on the red line.",
    "RPM stays at the cruise setting": "A constant-speed governor could hold cruise RPM by changing blade pitch. This trainer’s propeller has fixed blade angles, so watch for RPM to climb as the airplane accelerates.",
    "RPM falls as the blade angle increases": "Blade angle stays fixed even when the nose drops. What changes is the angle at which the airflow meets each blade. The propeller turns more easily and RPM tends to rise."
  },
  "gl2c-85": {
    "The first cylinder’s peak EGT": "The first cylinder to peak gives you a reference in cruise. At 4,500 ft pressure altitude you’re above this handbook’s 3,000 ft threshold. For takeoff, lean for maximum RPM at full throttle.",
    "50 °F rich of peak EGT": "The handbook uses 50 °F rich of peak in cruise. For this high-field takeoff check, the fixed-pitch propeller lets you see the power change on the tachometer. Look for maximum RPM at full throttle."
  },
  "gl2c-86": {
    "Higher exhaust temperature from excess air": "Rich describes excess fuel for the air available. Some fuel burns incompletely, leaving deposits on the plugs. A fouled plug can miss a spark and cost you power.",
    "A lean misfire during the climb": "A lean misfire can come from too little fuel. In a climb, unchanged fuel flow with less air makes the mixture richer. Excess fuel can foul plugs and cut power."
  },
  "gl2c-87": {
    "The last cylinder to peak": "Cylinder 2 has already peaked. Reducing fuel to bring the others to peak could take cylinder 2 leaner than this handbook permits. Its peak sets the reference.",
    "The setting that gives the highest RPM": "The handbook uses maximum RPM in a separate training procedure. For EGT leaning, watch which cylinder peaks first. Here that’s cylinder 2, even while the other temperatures are rising."
  },
  "gl2c-88": {
    "Fuel flow is lower than at peak on the same cylinder": "Lower fuel flow puts you on the lean side of peak, outside this handbook’s guidance. From peak, add fuel until that cylinder’s EGT drops 50 °F for the recommended lean setting.",
    "The minus sign alone shows rich of peak": "The minus sign tells you the temperature is below peak. Adding or removing fuel from the peak setting can do that. Higher fuel flow than at peak confirms the rich side.",
    "The tachometer shows the highest possible RPM": "Peak RPM tells you where the engine turns fastest. For this cruise setting, pair the −50 °F reading with a fuel flow above the value you saw when that cylinder peaked."
  },
  "gl2c-89": {
    "The higher airspeed advances the spark timing": "The ignition system determines when the plugs fire. A shallower climb helps by moving more cooling air past the cylinders, reducing the heat that favors detonation.",
    "The fuel gains octane as the airplane accelerates": "The fuel’s octane rating describes its resistance to detonation and stays the same as you accelerate. More air flowing over the cooling fins helps carry heat out of the cylinders.",
    "The throttle closes automatically as pitch decreases": "Lowering the nose can improve cooling even with the throttle unchanged. The extra air flowing through the cowling removes heat. Any power change is a separate action under the airplane’s procedure."
  },
  "gl2c-90": {
    "A normal flame front after the spark": "Use the spark as a time marker. A normal flame spreads after the spark. A glowing speck of carbon can start the burn before that spark, causing preignition.",
    "Exhaust gas leaving an open valve": "The open exhaust valve lets burned gases out. Preignition needs something hot enough to light the fresh charge early. A carbon deposit can stay hot inside the chamber between cycles."
  },
  "gl2c-91": {
    "It removes ice that has already formed": "Removing a layer that has already formed is deicing. Anti-icing protects a part by preventing ice buildup. Follow the flight manual for when to use each system.",
    "It alerts the pilot to accumulating ice": "An ice detector gives you a warning. Anti-ice acts on the protected part to prevent ice from forming. The flight manual gives the limits and timing for that equipment."
  },
  "gl2c-92": {
    "Hold altitude on course while checking the airspeed": "Pitot heat can preserve a good airspeed reading while ice reduces the wing’s ability to make lift. Start the 172S icing procedure and leave the icing immediately.",
    "Wait for the next weather report to confirm the icing": "Ice on your strut already tells you what’s happening at your altitude and position. Another airplane’s report could describe very different conditions. Follow the handbook and get out of icing now.",
    "Stay on course as long as the windshield stays clear": "You can see through a clear windshield while ice builds on the wings and tail. This 172S prohibits flight into known icing. Use the escape procedure immediately."
  },
  "gl2c-93": {
    "Warm air melts ice on the protected surface": "Hot air heats the skin in a thermal system. A pneumatic boot uses air pressure to flex the covering. That cracks the ice so the airflow can carry pieces away.",
    "A pump forces liquid through a porous skin": "Fluid seeping through tiny holes identifies a weeping wing. A boot holds air inside inflatable tubes. As they expand, they bend the covering and break ice loose."
  },
  "gl2c-94": {
    "As soon as the first ridge of ice is visible": "A visible ridge means ice has already formed. Preventive heat needs time to warm the surface. On an approved airplane, follow the flight manual’s timing, generally before entering icing.",
    "Once the leading edge has an even layer of ice": "Waiting for a layer leaves the system with ice to remove. A preventive heater is designed to keep droplets from freezing on contact, so generally select it before entry as the manual directs."
  },
  "gl2c-95": {
    "An inflatable covering that separates ice from the wing": "An inflatable boot flexes to crack ice. A weeping wing gets its name from antifreeze fluid seeping through tiny openings along the leading edge.",
    "A duct that supplies hot air inside the leading edge": "A hot-air duct warms the skin from inside. A weeping wing pumps fluid outward through tiny holes so it can prevent freezing or loosen ice on the surface."
  },
  "gl2c-96": {
    "The heater relies on the alternator to sense ice": "The alternator’s job is supplying electrical power. With the heater running on the ground, there may be too little airflow to carry heat away, risking damage to the windshield.",
    "The windshield needs cabin pressurization to conduct current": "Current flows through conductive material in the windshield even in an unpressurized cabin. On the ground, reduced cooling airflow can let too much heat build up in the windshield."
  },
  "gl2c-97": {
    "Residual ice was left by a pneumatic boot on the heated strip": "Residual ice remains after a deicing cycle. Here the heated strip is clear. Water can flow past its edge and freeze on colder skin. Leave icing and follow the aircraft procedure.",
    "Frost formed on the strip and moved aft as a sheet": "Frost forms directly on a cold surface. Here liquid water moves aft and freezes beyond the heat. A runback ridge can disrupt airflow. Use the aircraft procedure to exit icing."
  },
  "gl2c-98": {
    "Only after 30 minutes at 14,500 ft": "The 30-minute rule applies above 12,500 through 14,000 feet of cabin pressure altitude. At 14,500 the required crew must use oxygen immediately, for all ten minutes here.",
    "Throughout both segments": "Exactly 14,000 feet still falls in the timed band. The 20 minutes there are within the allowance. Above 14,000, required crew use starts immediately and lasts the full ten minutes here.",
    "Only above 15,000 ft": "Above 15,000 feet of cabin pressure altitude, each occupant must be provided with oxygen. The required crew’s immediate use threshold is lower. All ten minutes above 14,000 require it here."
  },
  "gl2c-99": {
    "Require every passenger to wear a mask throughout": "At 15,500 ft cabin pressure altitude, the required crew must use oxygen. For passengers, §91.211(a) requires you to provide it. Encouraging them to use it is a sound safety choice.",
    "Provide oxygen to passengers only after 30 minutes": "The 30-minute allowance applies to required crew above 12,500 through 14,000 ft cabin pressure altitude. At 15,500 ft you’re above the 15,000 ft threshold. Provide oxygen to everyone on board immediately."
  },
  "gl2c-100": {
    "Continuous-flow": "A continuous-flow regulator keeps supplying oxygen as you breathe out, often filling a reservoir bag. Here each inhalation calls for a fresh mix of oxygen and cabin air. That’s diluter-demand.",
    "Pressure-demand under positive pressure": "Both systems can respond to a breath. Pressure-demand in its positive-pressure mode pushes oxygen into the mask. Drawing in a regulated mixture without that extra push fits diluter-demand.",
    "Pulse-dose with a nasal cannula": "A pulse unit gives a short dose at the start of a breath. The clue to diluter-demand here is the regulator blending cabin air with oxygen as you inhale."
  },
  "gl2c-101": {
    "12,500 ft": "The 30-minute crew oxygen rule covers cabin pressure altitudes above 12,500 through 14,000 ft. The handbook’s equipment guidance calls for masks on installed systems certified for operation above 18,000 ft.",
    "25,000 ft": "At 25,000 ft you’re already beyond the handbook’s 18,000 ft threshold for these installations. A nasal cannula can deliver oxygen less reliably at altitude. Check the equipment’s own limits too.",
    "40,000 ft": "Some demand masks can supply oxygen up to 40,000 ft. That describes what the equipment can do. The handbook calls for masks on installed systems certified to operate above 18,000 ft."
  },
  "gl2c-102": {
    "They cause ice in the oxygen line": "Water in a line can freeze. Oil and grease introduce a fire hazard instead. In concentrated oxygen under pressure, even traces of these materials can ignite violently.",
    "They give a false full-pressure indication": "A gauge can read full even with grease on a fitting. The danger is violent ignition in concentrated oxygen. Keep oil and grease off fittings, hands and tools."
  },
  "gl2c-103": {
    "Medical oxygen with no further purity check": "A medical label alone doesn’t verify the aviation purity and moisture limits. For an aircraft refill, confirm the oxygen meets or exceeds SAE AS8010, the aviator’s breathing oxygen standard.",
    "Industrial oxygen with a matching cylinder pressure": "A pressure gauge can’t tell you what’s in the cylinder. At the same pressure, gas could still contain excess moisture or other contaminants. Verify the supply against SAE AS8010."
  },
  "gl2c-104": {
    "It meters a steady flow at all times": "Watch what happens as you breathe out. A steady-flow system keeps supplying oxygen. Pulse-demand saves the supply by waiting for the next inhalation, then delivering a short dose early in that breath.",
    "It sends a pulse as exhalation ends": "There can be a pause between breathing out and breathing in. The unit senses the inward breath itself, so oxygen arrives just as you start drawing air in."
  },
  "gl2c-105": {
    "Trust the reading while watching for the next symptom": "Cold fingers or poor circulation can distort that estimate. Hypoxia can also impair your judgment before the next warning sign. Maintain control, use oxygen immediately if available and descend to a safe altitude.",
    "Wait for a specific reading before taking any action": "Suspected hypoxia is enough reason to act. Maintain control and use oxygen immediately if available. Descend to a safe altitude, allowing for terrain. Without oxygen, begin an emergency descent. Waiting for a number costs valuable time."
  },
  "gl2c-106": {
    "The airworthiness certificate alone": "The certificate alone can’t tell you whether this 172S is approved for night or instrument flight. Start with Section 2 of its approved handbook, the placards and applicable supplements.",
    "The equipment inventory and weight record": "An airplane can have instruments installed without approval for IFR. Check the limitations in Section 2, the placards and applicable supplements before comparing the equipment on board with what’s required."
  },
  "gl2c-107": {
    "Fly tonight with the landing light on in its place": "A landing light illuminates the way ahead. Other pilots use your colored position lights to judge your direction. Night VFR requires approved position lights, so get the failed light working before this flight.",
    "Fly tonight after marking the light inoperative": "An INOP label can identify a fault, but the night VFR rules still require working position lights. The placard assumes the required equipment works. Resolve the failure before flying tonight."
  },
  "gl2c-108": {
    "The pilot can depart as soon as the switch is off": "OFF can leave a fault unresolved. Zero clears only that list entry. Check eligibility under §91.213(d), then address removal or deactivation, placarding, required records and a determination that the fault poses no hazard.",
    "The equipment list authorizes every daylight operation": "Read zero as “none required by this entry for day VFR.” Other rules, certification requirements or an airworthiness directive can still require the light. Complete the inoperative equipment review before deciding."
  },
  "gl2c-109": {
    "Repair deadlines for each deferred fault": "The columns describe kinds of flight. On this Nav III example both IFR columns require a working standby attitude indicator. A zero under VFR still leaves the other inoperative-equipment checks to make.",
    "Operating speeds for each loading category": "Airspeed limits are elsewhere in Section 2. Match the installed instrument’s row to your flight. Both IFR columns require it here. Even for VFR, finish all the checks for inoperative equipment."
  },
  "gl2c-110": {
    "The airplane’s height above the ground": "Fly over a ridge and your height above ground changes even if cabin pressure stays steady. At 10.9 psi inside, cabin altitude stays near 8,000 ft regardless of the terrain below.",
    "The highest altitude approved for the cabin": "An approved limit tells you how high the cabin altitude may go. The gauge shows what the air inside is like right now. About 10.9 psi corresponds to 8,000 ft in the standard atmosphere."
  },
  "gl2c-111": {
    "It holds the selected altitude": "Holding cabin altitude would keep inside pressure steady. As outside pressure falls, the difference would grow past the limit. At that limit, cabin pressure falls too, so cabin altitude climbs.",
    "It falls as outside pressure falls": "In the handbook example, 4.8 psi outside plus 6.1 psi gives 10.9 psi inside. If outside pressure drops and the difference stays fixed, inside pressure falls too. That means higher cabin altitude."
  },
  "gl2c-112": {
    "A relief valve lets outside air into the cabin": "A vacuum relief valve can admit air when outside pressure exceeds cabin pressure. During normal pressurization the controller works at the exit, adjusting how much air leaves through the outflow valve.",
    "A safety valve vents all excess air": "The safety valve protects against excessive pressure differences. For routine control, the outflow valve can open a little farther to let more air escape or close slightly to retain more."
  },
  "gl2c-113": {
    "The lungs empty before cabin pressure equalizes": "In rapid decompression the lungs can vent faster than the cabin loses pressure. Explosive decompression reverses that relationship. Pressure falls faster than expanding air can escape from the lungs, risking injury.",
    "The cabin loses pressure above the oxygen-use limit": "Altitude affects the risk of hypoxia in either case. The distinction is how quickly pressure falls. In explosive decompression, it drops too quickly for the lungs to vent safely."
  },
  "gl2c-114": {
    "Descend, then find the oxygen": "The descent takes time. At high altitude you could lose the ability to fly it before you reach breathable air. Use your mask immediately, maintain control and follow the emergency descent procedure with terrain in mind.",
    "Call ATC, then put on the mask": "At high altitude, even a short radio call can cost precious time before hypoxia impairs you. Use your mask immediately, keep flying and follow the emergency procedure. Call ATC as workload permits.",
    "Troubleshoot the pressurization controller": "Finding the fault could take longer than you can think clearly without oxygen. Use the mask immediately and maintain control. Follow the aircraft’s emergency procedure, including a descent to a safe altitude."
  },
  "gl2c-115": {
    "Turning the key to BOTH": "BOTH lets both magnetos fire. That’s where the key springs back when you release it. Holding the key in START closes the separate contactor that powers the starter motor.",
    "Switching the alternator on": "The alternator needs the engine to turn before it can supply power. The battery bus is ready now. Turning the key to START closes the contactor that connects it to the motor."
  },
  "gl2c-116": {
    "Wait ten minutes and automatically repeat another series": "The ten-minute cooling break goes between the two series. You’ve already tried both. The handbook now calls for finding the cause of the failed starts. Stop and get qualified help.",
    "Give it 20 seconds, then crank longer on the next attempt": "Each attempt here allows ten seconds of cranking followed by 20 seconds of cooling. Longer cranking risks overheating the starter. After six failed attempts, stop and investigate with qualified help."
  },
  "gl2c-117": {
    "The battery is recharging normally": "Recharging sends current into the battery. Here a heavy current is still leaving it after key release. Together with the starter warning, that suggests a stuck starter. Shut the engine down immediately.",
    "The alternator is overcharging": "An overcharging alternator would push excess current into the battery. The discharge points the other way. The starter warning suggests the motor is still drawing power. Shut the engine down immediately."
  },
  "gl2c-118": {
    "A contactor that opens the electrical circuit": "Opening the contactor cuts electrical power, but meshed gears can still transmit a turning force. The clutch lets the running engine turn faster without driving the starter to excessive speed.",
    "An alternator belt that slips at engine idle": "The belt turns the alternator. Trace the other path from the ring gear to the starter’s small gear. A clutch in that drive lets the engine overrun the starter."
  },
  "gl2c-120": {
    "Pull the breaker before taking control": "Reaching for a breaker first leaves the pitch change unchecked. Grip the yoke firmly and press and hold A/P TRIM DISC. While holding it, trim manually as needed and pull the AUTO PILOT breaker. Then release the button.",
    "Apply opposite electric trim first": "Opposite electric trim would rely on a suspect system. Grasp the wheel firmly and hold A/P TRIM DISC. Keep holding while you trim manually as needed and pull the AUTO PILOT breaker. Then release the button."
  },
  "gl2c-121": {
    "Altitude hold, with vertical speed waiting": "Altitude hold would show green ALT. Green VS means the flight director is commanding pitch for the climb rate. The white ALTS tells you capture of the selected altitude is armed.",
    "Selected altitude capture, with the climb rate held in reserve": "Watch for ALTS to turn green as you approach the target. While it’s white, capture is waiting. Green VS tells you the active pitch command is still for vertical speed."
  },
  "gl2c-122": {
    "The autopilot, by adjusting power as necessary": "There’s no autothrottle in this 172S. Altitude hold can raise the nose to stay level as power drops. Scan the airspeed along with the altimeter and adjust power yourself.",
    "The trim system, by holding a constant airspeed": "Trim can relieve the force needed to hold the elevator in position. The airplane can still slow down while the autopilot holds altitude. You have the throttle and need to watch airspeed."
  },
  "gl2c-123": {
    "Exhaust mixes with fresh cabin air": "Exhaust belongs inside the muffler. Fresh air warms as it passes around the outside. A crack that lets exhaust mix with that air creates a carbon monoxide hazard.",
    "Engine oil warms a cabin radiator": "Follow the cabin heat duct to the shroud around the muffler. Fresh air picks up heat through the metal wall. A crack there can let carbon monoxide into the cabin."
  },
  "gl2c-124": {
    "Blood oxygen delivery has returned to normal": "The detector measures cabin air. Below 50 ppm the alert clears, but CO can still impair oxygen delivery. Keep heat off, ventilate, use oxygen if safe and available, land as soon as possible and seek medical help.",
    "The exhaust leak is outside the heated air path": "Ventilation can dilute CO below 50 ppm wherever it entered. The source is still unknown. Keep heat off and fresh air flowing. Use oxygen if safe and available, land as soon as possible and get medical care.",
    "The cabin is now completely free of CO": "Even a reading just below 50 ppm would clear this alert. With the heat off and fresh air flowing, use supplemental oxygen if available and safe. Land as soon as possible and get prompt medical help."
  },
  "gl2c-125": {
    "Higher pressure in the burner": "Picture a crack between the two air paths. Higher burner pressure could push combustion gases toward the cabin. Higher pressure on the fresh-air side favors flow into the burner instead.",
    "Equal air pressure across the exchanger": "Equal pressures give air no preferred direction through a leak. Keeping fresh air at higher pressure encourages it to flow toward the combustion chamber, helping keep exhaust out of the cabin."
  },
  "gl2c-126": {
    "The center of gravity is ahead of the mains": "A center of gravity ahead of the mains helps a tricycle airplane straighten out. In a tailwheel airplane, the main tires’ sideways force acts ahead of the center of gravity and can tighten the turn.",
    "The tailwheel supports most of the weight": "The mains carry most of the weight. The key is where the mass is centered. Behind the mains, it can keep swinging around them once a turn starts, leading to a ground loop."
  },
  "gl2c-127": {
    "The brakes mainly slow the nosewheel": "On a 172S both brakes act on the main wheels. As braking shifts load forward, the unbraked nosewheel supports that load ahead of the center of gravity and resists tipping.",
    "The main wheels carry the load ahead of the CG": "Mains ahead of the center of gravity describe a tailwheel layout. On tricycle gear the mains sit behind it. The nosewheel out front can take more load as you brake."
  },
  "gl2c-128": {
    "About zero amps": "The ammeter here watches the battery branch. A steady zero means the battery is supplying or absorbing almost nothing. The alternator is covering the 15 amps the equipment needs.",
    "About 30 amps": "A 30-amp supply with a 15-amp load would leave about 15 amps to charge the battery. Its ammeter reads nearly zero, so the alternator output must be close to the 15-amp load."
  },
  "gl2m-01": {
    "Frise aileron geometry": "A Frise aileron reveals itself when its leading edge projects below the wing as it rises. The 20° up and 12° down show differential travel. An airplane can have both features.",
    "Aileron trim adjustment": "Notice how the extra travel swaps sides with the roll command. Whichever aileron goes up moves 8° farther. That’s differential travel designed to reduce adverse yaw. Trim relieves steady control pressure."
  },
  "gl2m-02": {
    "Service ceiling": "Service ceiling describes the airplane’s remaining climb performance. Here the limit belongs to the engine. Critical altitude is the highest altitude where the turbocharged engine can still deliver its rated power under the specified conditions.",
    "Absolute ceiling": "At absolute ceiling the airplane has no climb left. Above critical altitude the engine starts losing available power, but it may still have enough to carry the airplane higher."
  },
  "gl2-41": {
    "The steering bungee": "The bungee carries steering commands from the pedals. The shimmy damper resists rapid reversals even when you’re steering straight. Report the shaking and have the gear checked before flight.",
    "The torque link": "The hinged torque link keeps the wheel aligned as the strut compresses and extends. The damper slows side-to-side oscillations. Several faults can cause shimmy, so have the gear inspected."
  },
  "gl2-39": {
    "Higher fuel pressure warms the plate": "Fuel pressure lets the nozzle spray downstream of the throttle plate. Evaporating fuel absorbs heat there, so the plate experiences less cooling and is less prone to icing.",
    "The spray keeps water droplets off the plate": "Moisture still travels past the plate with the intake air. By adding fuel farther downstream, the system moves much of the evaporative cooling beyond the spot where ice could restrict the throttle opening."
  },
  "gl2-40": {
    "The engine-driven pump": "The engine-driven pump supplies fuel for all four cylinders. Follow the line past the flow divider. Each branch ends in a nozzle serving just one cylinder’s intake port.",
    "The fuel/air control unit": "The fuel/air control unit meters the total fuel flow before it splits four ways. A restriction at an individual nozzle can leave one cylinder short of fuel while air still reaches it."
  },
  "gl2-37": {
    "About every 15 minutes while turning to a new heading": "The 15-minute interval works. The compass can lead or lag during a turn, so roll out, hold straight and level at steady speed and let the compass settle before comparing.",
    "About every 60 minutes in steady, level flight": "Steady, straight-and-level flight gives a good compass reference. An hour leaves a free gyro plenty of time to drift. Think four checks an hour, about 15 minutes apart.",
    "About every 60 minutes while turning to a new heading": "Gyro drift can build up over an hour, and turning can throw the compass off. Compare about every 15 minutes in straight, level flight at constant speed. Reset the gyro if needed."
  },
  "gl2-38": {
    "Airspeed, heading and vertical speed": "Keep airspeed on the list. Heading comes from the separate magnetic compass. The other two round instruments in this cluster show the airplane’s attitude and altitude. There’s no dedicated vertical speed dial here.",
    "Turn rate, attitude and vertical speed": "Picture the standby horizon in the middle. It shows pitch and bank. The two pressure instruments beside it show airspeed and altitude. Neither one measures a rate of turn or climb.",
    "Turn rate, heading and altitude": "Find heading on the separate compass. The center standby gauge shows pitch and bank. On either side are the airspeed indicator and altimeter. There’s no separate turn-rate instrument in that row."
  },
  "gl2t-01": {
    "Use opposite rudder to confirm the expected roll response": "Rudder changes yaw and can’t verify aileron travel. With the yoke right, the right aileron should rise and the left should drop. Stop here and resolve the reversal before flight.",
    "Accept the check because full travel is available": "Full and free still leaves one check. Is the direction correct? Right yoke should raise the right aileron. Keep the airplane on the ground until the reversal is fixed."
  },
  "gl2t-02": {
    "Power stroke": "Both valves can be closed on the power stroke too. Check the direction. Expanding gas drives the piston away from the head. Here the piston moves toward it, compressing the charge.",
    "Exhaust stroke": "The piston travels toward the head on both compression and exhaust. Where can the gas go? With the exhaust valve shut, the fresh charge stays trapped and gets compressed.",
    "Intake stroke": "Intake needs an open inlet and a piston moving away from the head to draw in the mixture. The valve has closed and the piston is coming back, squeezing that mixture."
  },
  "gl2t-03": {
    "10": "A stroke is half a turn. Four strokes take two turns of the crankshaft. Divide 40 by two for 20 complete cycles, each with one power stroke in this cylinder.",
    "40": "On one turn the piston goes through intake and compression. On the next come power and exhaust. Each cylinder has one power stroke every other turn, or 20 in 40 revolutions."
  },
  "gl2t-04": {
    "A second power stroke during the same cycle": "Two sparks light the same charge in two places. The flames have less distance to travel, helping the mixture burn more completely during a single power stroke.",
    "Extra compression pressure before the spark": "Before the spark, the piston squeezes the mixture against the closed valves. The second plug helps when the burn starts by lighting the charge at another point for more complete combustion."
  },
  "gl2t-05": {
    "A gear train connected to the crankshaft": "A crankshaft drive fits a mechanical supercharger. To find a turbocharger’s power source, follow the exhaust pipe. Hot gas spins the turbine, which drives the compressor through a shaft.",
    "Airflow from the propeller across the inlet": "Air entering the inlet is what the compressor squeezes. The turbine sits on the exhaust side, where gas leaving the cylinders supplies the energy to turn that compressor."
  },
  "gl2t-06": {
    "A loss of power as blade angle increases": "Increasing blade angle would take more torque at the same RPM and airspeed. With power falling, the governor can reduce blade angle to ease the load and keep RPM steady.",
    "A gain in power as blade angle decreases": "A smaller blade angle makes the propeller easier to turn. That can keep RPM up even as the engine delivers less power. Falling manifold pressure and airspeed are the clues here.",
    "A gain in power as blade angle increases": "A governor can increase blade angle to absorb extra power. Here falling manifold pressure and airspeed suggest less power. A smaller blade angle can keep the tachometer steady. Cross-check the engine instruments and follow the checklist."
  },
  "gl2t-07": {
    "55 gallons": "Fifty-five gallons are still in the tanks after taxi. Three are unusable, so only 55 − 3 = 52 gallons count toward your flight and reserves.",
    "53 gallons": "Fifty-three usable gallons is the starting figure with full tanks. The engine already used a gallon on the ground. At takeoff, 53 − 1 = 52 gallons remain usable."
  },
  "gl2t-08": {
    "The blue dye could have settled below the drain": "Blue is the expected color of the 100LL itself. A colorless sample could be entirely water, with the blue fuel still above the drain. Follow the contamination procedure and resolve any doubt before starting.",
    "The water could be floating on top of the fuel": "Water sinks below avgas, right where a low-point drain can pick it up. A cup filled entirely with water shows no dividing line. Check every drain as directed and resolve contamination before flight."
  },
  "gl2t-09": {
    "The speed reading stays at its previous value": "A steady reading at the old speed would require trapped pitot pressure at constant altitude. The open drain lets that pressure escape, so the airspeed needle falls toward zero.",
    "Altitude and vertical speed stop responding": "The altimeter and vertical speed indicator still have their open static port. Only the airspeed indicator needs pitot pressure too. As the line vents through the drain, the indicated speed falls toward zero."
  },
  "gl2t-10": {
    "The heading indicator": "A heading change can reveal a turn, but this heading gyro depends on the weak vacuum supply. The electrically driven turn coordinator gives you an independent turn indication on this panel.",
    "The attitude indicator": "The attitude gyro may still look convincing while it spins down after suction drops. This trainer’s electric turn coordinator can show a turn independently, though it can’t tell you pitch."
  },
  "gl2t-11": {
    "Gentle braking on the right main": "Braking the right main tends to pull the nose right. For a tighter left turn at slow taxi speed, a gentle touch of left brake slows the inside wheel.",
    "Equal braking on both main wheels": "Equal braking mainly slows the airplane. To tighten a left turn at low taxi speed, let the right wheel roll farther than the left by gently braking the left main."
  },
  "gl2t-12": {
    "Stall speed can fall as maximum lift rises": "A rough surface can make airflow separate earlier. With less maximum lift available, the wing can stall at a higher speed for the same load. Follow the icing procedure and leave icing promptly.",
    "Stall speed stays the same if pitot heat works": "Pitot heat can keep the indicated speed accurate while ice reduces the wing’s maximum lift. The stall can now occur at a higher indicated speed. Get out of icing promptly using the aircraft procedure."
  },
  "gl2t-13": {
    "Carry oxygen for the crew but leave its use optional": "At 14,500 feet of cabin pressure altitude, carrying oxygen is only part of it. The required crew must also use oxygen for the entire 12 minutes above 14,000 feet.",
    "Begin using it only after 30 minutes at that altitude": "The timer applies above 12,500 through 14,000 feet of cabin pressure altitude. Above 14,000, use is required immediately. All 12 minutes here are in that upper band."
  },
  "gl2t-14": {
    "High-bypass turbofan": "A high-bypass turbofan sends air around the engine core through a ducted fan. Here the shaft drives a propeller through reduction gears. That thrust-producing propeller identifies a turboprop.",
    "Turbojet": "A turbojet gets its thrust mainly from fast exhaust. This turbine sends power through a gearbox so a slower-turning propeller can produce most of the thrust. That’s a turboprop."
  },
  "gl2t-15": {
    "Maneuvering speed and entry speed under the utility limits": "Even at the recommended entry speed, a bag in this 172S’s baggage compartment rules out utility loading. Check utility weight and CG limits and verify the rear seat and baggage compartment are empty.",
    "Takeoff weight and CG under the normal-category limits": "Try the lesson’s 172S at 2,200 lb with a CG 41 inches aft of datum. That fits normal limits but exceeds the 40.5-inch utility aft limit. Check utility weight, balance, occupants and baggage separately."
  }
};

export default applyFeedback(notes, rev);
