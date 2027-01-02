import rev from "../lessons/rev/fl3.js?v=026efb1c50";
import { applyFeedback } from "../lessons/rev/apply.js?v=026efb1c50";
// Original wrong answer or first missed step → explanation.
const notes = {
  "fl3-01": {
    "The horn should be sounding steadily in level flight": "A steady horn means you’ve already reached the warning. Reduce angle of attack promptly. For this slow flight task, keep the warning quiet with just enough margin that a small increase in angle of attack would trigger it.",
    "The airspeed should be fixed at 1.3 times stall speed": "The 1.3 multiplier is an approach reference in some procedures. Here the target depends on the warning. Fly just above warning speed, where a small increase in angle of attack or load would bring the warning on."
  },
  "fl3-02": {
    "54 and 59 kt": "The 59 kt reading fits, but 54 kt is one knot below the assigned speed. Even with the horn quiet, the slow flight tolerance runs from 55 through 65 kt.",
    "50 and 55 kt": "Think of 55 kt as the lower edge of the range. The ACS allows 10 kt above it and zero below, so 50 kt is five knots too slow.",
    "55 and 67 kt": "Start with the assigned 55 kt and add 10 for the upper limit of 65 kt. The first reading is right on target. The second is two knots over the limit."
  },
  "fl3-03": {
    "3,800 ft MSL": "Subtract the ground elevation to check your clearance. At 3,800 ft MSL you have only 1,000 ft above the terrain. You need another 500 ft to finish at the 4,300 ft MSL minimum.",
    "1,500 ft MSL": "The 1,500 ft is measured from the ground. Here the ground itself is 2,800 ft above sea level. Add the two heights to get 4,300 ft MSL for completion.",
    "3,300 ft MSL": "At 3,300 ft MSL the ground is just 500 ft below you. Plan to finish at least 1,500 ft above it, or 4,300 ft MSL, and start higher to allow for recovery."
  },
  "fl3-04": {
    "Raise the nose and leave the power alone": "Pulling back alone can slow you down and increase induced drag, making the sink worse. Add power to arrest the descent, adjust pitch for speed and stay coordinated.",
    "Use nose-up trim alone to stop the sink": "Trim relieves the pressure you’re holding. Trimming nose up can slow you further when you already need more power. Add power, hold speed with pitch and retrim once steady.",
    "Reduce power while holding the same pitch": "With so little speed to spare, reducing power can bring on a stall warning. Use the available power to stop the sink, adjusting pitch for airspeed and rudder for coordination."
  },
  "fl3-05": {
    "Less tension in the control cables as speed falls": "The cables still move the surfaces. With slower airflow, the same surface deflection produces less aerodynamic force. You may need more control travel for the same response. Propeller slipstream can affect the feel too.",
    "A shift in the center of gravity as the nose rises": "The CG depends on where the weight sits. Raising the nose changes attitude. Slower airflow over a control surface produces less force for the same deflection, so the response weakens."
  },
  "fl3-07": {
    "Engine oil pressure may be falling": "The gauge tells you about oil pressure. Less wind noise and softer controls point to low airspeed. Treat the buffet as a possible stall warning and reduce angle of attack promptly.",
    "The airplane may be in ground effect": "Ground effect depends on height above the surface and mainly reduces induced drag. At low speed, a light buffet can warn of a stall. Reduce angle of attack promptly, even if the horn stays quiet."
  },
  "fl3-09": {
    "Level the wings with aileron": "Trying to lift a dropped wing with aileron can deepen the stall on that wing. First reduce angle of attack so airflow can reattach. Control yaw, then roll level with coordinated inputs and use power as needed.",
    "Retract flaps to reduce drag": "Pulling the flaps up can take away lift when you need it most. Reduce angle of attack first to break the stall. Control yaw, roll level and follow the airplane’s recovery procedure for power and flap changes."
  },
  "fl3-10": {
    "Disconnect the wing leveler or autopilot": "An engaged autopilot or wing leveler can keep moving the controls while you’re trying to recover. Disconnect immediately so you can take manual control and reduce angle of attack promptly.",
    "Pitch nose-down to reduce the angle of attack": "Even if a wing has dropped, trying to pick it up too soon can deepen the stall. Lower the nose enough to clear the stall indications and use rudder to counter yaw.",
    "Roll wings level": "Once the angle of attack is down and the stall indications are gone, roll control improves. Level the wings with coordinated inputs so more of the lift acts upward.",
    "Add thrust or power as needed": "With the wing flying again and the wings level, power can help limit altitude loss. Add it smoothly as needed while controlling pitch and yaw. A stall can happen even at full power.",
    "Retract speedbrakes or spoilers (if equipped)": "Before easing back onto the desired path, retract any extended speedbrakes or spoilers as the procedure calls for. This helps restore lift and improve the margin above stall."
  },
  "fl3-11": {
    "Coordinated rudder keeps the load factor at 1 g": "A centered ball tells you the turn is coordinated. You can still be pulling 2 g in a level 60° bank. That extra demand for lift raises stall speed.",
    "The bank changes the airspeed indicator’s calibration": "The change happens at the wing. With lift tilted into the turn, holding altitude takes more total lift. At the same airspeed that means more angle of attack, closer to critical.",
    "The engine loses power in a coordinated turn": "Even with steady engine power, part of the lift is turning you. Pulling to maintain altitude increases the load on the wing, so you can reach the critical angle at a higher speed."
  },
  "fl3-12": {
    "100 kt": "Doubling stall speed would take four times the load. For 2 g, multiply the 50 kt calibrated speed by the square root of 2, about 1.41. That gives roughly 71 kt.",
    "50 kt": "At 1 g the wing supports the airplane’s weight. In this pull-up it carries twice that load. Even with wings level, the stall speed rises to about 50 × 1.41, or 71 kt.",
    "35 kt": "A lower stall speed would fit a lighter load on the wing. Pulling 2 g increases the load. Multiply 50 kt by 1.41 for about 71 kt calibrated."
  },
  "fl3-13": {
    "A steep but coordinated turn": "Pulling to hold altitude in a steep turn can raise stall speed. A spin also needs yaw at the stall. One wing can then stall more deeply and the unequal forces can sustain rotation.",
    "A spiral with increasing airspeed": "In a spiral dive the wings are still flying and speed can build rapidly. A spin requires a stall with yaw. One wing stalls more deeply, producing unequal lift and drag that keep the airplane rotating."
  },
  "fl3-14": {
    "Reduce angle of attack and go around": "Reducing angle of attack moves the wing away from a stall. The spin risk comes from pulling harder while excess inside rudder skids the airplane. Go around if a normal turn won’t put you on a stable final.",
    "Shallow the bank and coordinate": "Coordinating the turn helps avoid a skid. Forcing the nose around with inside rudder while pulling harder combines yaw with rising angle of attack. A stall here can lead to a spin. Go around if unstable."
  },
  "fl3-15": {
    "Idle power and ailerons against rotation": "Opposite aileron can flatten a spin and delay recovery. In this 172S, verify idle and neutral ailerons, then hold full opposite rudder. Just after the pedal reaches its stop, move the wheel briskly forward enough to break the stall.",
    "Climb power and neutral ailerons": "Power can make a spin flatter and increase rotation. The 172S procedure calls for idle with the ailerons neutral before applying full rudder against the rotation."
  },
  "fl3m-01": {
    "You learn a speed that prevents any stall": "Even at a familiar approach speed, a sharp pull can take the wing to its critical angle. Slow flight helps you notice cues like softer controls and a higher nose for the same path.",
    "You can judge stall margin from RPM alone": "The engine can turn at the same RPM while the wing’s angle of attack changes. Slow flight teaches you to notice changes in control response, pitch and airflow noise together."
  },
  "fl3-16": {
    "Hold left rudder until the wings are level": "Left rudder would help the nose swing farther left. Use right rudder to stop the yaw and check coordination. Watch the wings against the horizon to judge bank separately.",
    "Hold full right rudder for the rest of the exercise": "Too much right rudder can swing the nose past your heading. Use enough to stop the left yaw, then check the nose and the ball as you adjust pressure for power and speed.",
    "Use aileron alone to aim the nose back on heading": "Aileron mainly rolls the airplane. Banking to chase the heading can leave you uncoordinated. Keep the wings level and use right rudder as needed to check the left yaw."
  },
  "fl3-17": {
    "The engine has yet to reach full power": "A hard pull can bring back the buffet even at full power. Reduce angle of attack promptly to avoid a second stall, then ease back onto the desired path.",
    "The airplane has reached its best climb angle": "Best climb angle describes height gained over distance. The returning buffet warns that the pull has brought the wing near its critical angle again. Reduce angle of attack promptly and recover smoothly."
  },
  "fl3-18": {
    "Yes, provided the CG is in the utility envelope": "The weight and CG can both check out while the seating arrangement rules out a spin. For utility operations in this 172S, the rear seats and baggage compartment must be empty.",
    "Yes, if a qualified instructor is aboard": "An instructor can teach spin recovery but can’t waive the airplane’s loading limits. The rear passenger alone rules out an intentional spin in this 172S, even with a qualified instructor up front.",
    "No, all intentional spins are prohibited in this model": "This 172S allows intentional spins under specified utility conditions. They include empty rear seats, no baggage and flaps up. Here the rear passenger puts the airplane outside those conditions."
  },
  "fl3-19": {
    "Hold opposite rudder and recover smoothly from the dive": "Opposite rudder counters the spin. Once rotation stops, holding that input can swing the nose the other way as speed builds. Center the rudder and recover smoothly from the dive.",
    "Neutralize rudder and hold the wheel forward": "Centering the rudder fits this moment. Forward wheel pressure helped break the stall. Keeping it forward prolongs the dive, so ease out smoothly as speed builds.",
    "Hold opposite rudder and keep the wheel forward": "The 172S procedure holds those inputs only until the rotation stops. Center the rudder now and ease out of the dive. Pulling abruptly could stall the wing again."
  }
};

export default applyFeedback(notes, rev);
