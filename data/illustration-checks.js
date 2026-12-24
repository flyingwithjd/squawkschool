// Use the original page check on the illustration that teaches it. A few
// older cues pointed at the first tab even after a second example was added.
const original = {
  "gl1/walk":"checklist", "gl2/induct":"fuel-entry", "gl3/plan":"wing-stall",
  "fl8/xwind":"slip", "gl7/precip":"experiment", "gl13/asi":"worked",
  "gl13/vsi":"vsilag", "gl14/gps":"dme", "gl17/mot":"cabinheat",
  "gl17/stress":"sleep-log", "wx3/mech":"lee"
};

// Questions are keyed by illustration type so a change of tab order cannot
// quietly attach a question to a different aircraft or instrument.
// Each entry uses its lesson's existing evidence and source. The optional
// passage cue searches the reading, never a pixel position or DOM selector.
export const CHECKS = {
  // Airplane, systems and aerodynamics
  "gl1/engine/combustion": ["Which happens first in a normal burn, the spark or peak pressure?", "The spark. The flame needs time to spread, so pressure keeps building as the piston passes the top."],
  "gl1/build/cutaway": ["Which shell has stiffeners running nose to tail? How do they help?", "The semimonocoque shell. The stiffeners help the skin resist buckling and share loads with the frames.", "A semimonocoque fuselage adds"],
  "gl1/build/worked": ["Why compare this rivet with last week’s photo?", "A growing dark trail can mean the joined parts are rubbing. It gives a reason to have the joint evaluated.", "Damage you might miss"],
  "gl1/walk/plane3d": ["What did rolling the tire let you inspect?", "The tread touching the pavement. A good-looking sidewall can hide worn tread and exposed cords.", "Inspect the gear and nose"],
  "gl1/ground/taxi-turn": ["The nosewheel clears the pole in a right turn. What else must clear it?", "The left wingtip sweeps a wider arc than the wheels. Trace its path through the entire turn."],
  "gl1/runup/startflow": ["Both magneto drops are under the individual limit in this example. What else do you compare?", "Compare the two drops with each other and check for rough running. A large difference can reveal a problem even when each drop alone looks acceptable.", "Use both limits."],
  "gl1/papers/certs": ["After a sale, which certificate stays with the airplane and which needs another look?", "The airworthiness certificate stays with the airplane. Check the buyer’s registration or valid temporary authority before flight.", "Check the registration"],
  "gl1/certs/pilot-ratings": ["Which change takes this airplane out of the single-engine land class?", "Straight floats make it a seaplane. Moving the small wheel to the tail changes handling and training requirements within the land class.", "Which aircraft can you fly?"],
  "gl2/primary/experiment": ["What could you miss if you check only that the yoke moves freely?", "A reversed linkage. On this trainer a right turn of the yoke should raise the right aileron and lower the left.", "Roll about the nose-to-tail axis"],
  "gl2/induct/carbice": ["Why can a small ice deposit matter so much at low power?", "The throttle plate already leaves a narrow opening. Ice can block a large fraction of the remaining airflow.", "Recognizing carburetor ice"],
  "gl2/fuellim/fuellim": ["The selector is on LEFT. Why can the engine lose its fuel supply with fuel still in the right tank?", "Only the left feed is connected in that position. Fuel in the other wing cannot reach the engine through the selector.", "Which tank can feed the engine?"],
  "gl2/gyro/standby": ["What common fault could keep two altimeters at the same reading during a climb?", "A blockage can trap pressure in the static line they share. Both instruments can agree while the airplane keeps climbing.", "Could two panels agree"],
  "gl2/airframe/nose-gear": ["Which parts move together as the nose strut shortens over a bump?", "The torque links fold as the strut compresses. They keep the fork aligned with the steering collar."],
  "gl2/heat/heat3d": ["In a healthy heater, which air reaches the cabin and what warms it?", "Outside air picks up heat from the wall of the hot exhaust pipe. The exhaust stays inside the pipe.", "An exhaust leak in the cabin"],
  "gl2/icing/icing3d": ["What can still carry ice when the heated probe is clear?", "The wing. Heating the probe protects that local area. It says nothing about the condition of the wing.", "Where does the protection end?"],
  "gl2/other/hydraulics": ["Trace pressure from the left toe brake. Which wheel does it reach?", "The left main wheel. Its master cylinder and line supply its own caliper. The nosewheel has a separate steering linkage.", "Follow your foot."],
  "gl2/koel/koel": ["What changes for the standby attitude indicator when you switch from day VFR to day IFR?", "The day IFR column requires the installed backup in this example. Follow the same row across the columns to see which change matters.", "Try the standby attitude"],
  "gl3/lift/experiment": ["Hold the chord steady. Which makes its angle to the airflow larger, a steeper descent or a climb?", "The steeper descent. The flight path tilts farther below the chord, increasing their separation even though the nose stays still.", "Draw two lines in the flare."],
  "gl3/newton/aoa": ["At zero angle of attack, how can two sections with the same chord line give different lift?", "Their curvature can differ. The cambered example still makes positive lift at zero angle, while the symmetric section makes zero lift.", "Find your way around an airfoil"],
  "gl3/drag/experiment": ["As you slow through minimum drag, why can the power required still fall?", "Power depends on both drag and speed. At first the decrease in speed more than offsets the small increase in drag.", "Why can you need more thrust"],
  "gl3/stab/experiment": ["Keep the push to the right. Why does the roll reverse as the force moves from above the CG to below it?", "Above the CG the push tips the top of the airplane right. Below it the same push tips the bottom right. Moving the force across the pivot reverses its rolling moment.", "keel effect"],
  "gl3/plan/flightprinciples": ["Hold wing area fixed and stretch the span. What happens to the average chord?", "It gets shorter. The same area is spread across a longer span, so the average distance from leading edge to trailing edge decreases.", "Read a wing from above"],
  "gl3/atmo/lapse": ["How does the pressure at 18,000 ft compare with sea level in this model?", "It’s about half the sea-level value. As you climb there is less air above you pressing down.", "What does “standard” mean?"],
  // Traffic, performance and flight briefings
  "gl4/see/clear-turn": ["Why can the left side look clear before a left turn in a high-wing airplane even with traffic nearby?", "The wing can hide traffic on that side. Look again as the wing moves and the blind area shifts."],
  "gl4/radar/worked": ["You entered the assigned frequency. How could your next call still go to the previous controller?", "Entering a frequency in standby leaves the old one active. Verify the active frequency and selected transmitter."],
  "gl5/shift/seat-swap": ["When two passengers swap seats, why does only the difference in their weights matter?", "Equal portions of the two loads trade places and cancel. The excess weight moves with the heavier passenger, shifting the CG toward that passenger’s new seat."],
  "gl5/speeds/climb-plan": ["Which two table rows give the fuel for climbing from 2,000 to 6,000 ft on a standard day?", "Both rows start at sea level. Subtract the 2,000 ft row from the 6,000 ft row. In this example that gives 2.2 minus 0.8, or 1.4 gallons for the climb itself."],
  "gl5/cruise/cruise-table": ["Which two numbers tell you how far a gallon takes you into a headwind?", "Divide groundspeed in knots by gallons per hour. In this example the higher RPM setting can cover more ground per gallon despite burning more each hour."],
  "fl2/att/sight-picture": ["The nose sits just above the horizon. Which instruments could confirm you’re still flying level?", "Check the altimeter and vertical speed indicator. The nose can be slightly raised while altitude stays constant."],
  "fl4/dec/bounce": ["In the porpoising example, what changes when the blue trace reaches the runway ahead of the gold one?", "The nosewheel touches first. The nose can pitch back up, setting up a larger swing if the pilot chases it with a late correction.", "In the Porpoise example"],
  "fl4/exec/startflow": ["Why does the example show intermediate flap settings during a go-around?", "Retracting the flaps changes both lift and drag. The intermediate settings reduce drag while retaining some lift as the airplane accelerates."],
  "fl8/xwind/xwind": ["With the wind unchanged, what happens to the crosswind when you reverse runway ends?", "The magnitude stays the same and the side reverses. The component along the runway also reverses, turning a headwind into a tailwind or vice versa."],
  "fl8/stab/fieldprof": ["Why are the aiming point and the touchdown point separated on this profile?", "The original descent path points at the aiming point. Rounding out flattens the path and carries the airplane farther down the runway before touchdown.", "You’ll travel beyond"],
  // Weather observations and forecast changes
  "gl7/circ/pressure-compare": ["Why does the high airport show lower station pressure even in the same weather system?", "There is less air overhead. Compare pressures adjusted to sea level to separate the weather pattern from the elevation difference.", "At the airport a barometer"],
  "gl7/press/experiment": ["The wind shaft points east. Which direction is the air moving?", "West. The shaft points toward the source of the wind. Read the marks on it separately for speed."],
  "gl7/cloud/cloud-field": ["What can the sky over the ridge tell you that the field’s ceiling alone can’t?", "A growing tower can signal strong rising air. A lower sheet can conceal the pass. Conditions away from the reporting site can differ from those overhead."],
  "gl7/cloud/experiment": ["The lower layer grows from four to five eighths. Why does the reported ceiling drop even though neither base moves?", "The lower layer changes from scattered to broken. It now sets the ceiling instead of the higher overcast."],
  "gl7/fog/fog-sight": ["Why might the numbers be visible overhead and disappear on final?", "The shallow viewing path cuts through more fog. Scattered light reduces the contrast between the paint and the pavement."],
  "gl7/precip/worked": ["Why can runway visual range and the station’s visibility differ at the same time?", "They sample different views. Runway visual range describes the view along a particular runway. Visibility can vary across the field and by direction."],
  "gl7/front/front-chart": ["What changes at the field before the warm front crosses it in this example?", "The ceiling lowers as warm air rises over colder air ahead of the front. The line can still be west of the field."],
  "gl7/ts/ice-shapes": ["Why can clear ice reach farther back on the wing than rime?", "Some water spreads across the surface before it freezes. Compare the outline behind the leading edge in the two views."],
  "gl8/taf/experiment": ["A TEMPO group changes visibility but says nothing about wind. Where do you find the wind for that time?", "Use the prevailing group in effect at arrival. Apply only the temporary changes listed for that interval."],
  "gl8/obs/experiment": ["A shower moves farther away. How can it disappear from this radar while it keeps raining?", "The beam rises with range and can pass above the top of the shower. Compare the bottom of the beam with the cloud top."],
  "gl8/atcwx/radar-shadow": ["With heavy rain nearby, why can switching the far storm on and off give almost the same radar picture?", "The near rain can absorb and scatter enough energy to hide the return from the farther storm.", "Airborne radar."],
  // Emergencies
  "gl9/kinds/worked": ["Why does the passenger briefing change with the rescue system installed?", "The passenger may need to recognize an emergency, find a specific control and follow that system’s prompts. Those actions depend on the installation."],
  "gl9/terrain/worked": ["Why look beyond the road for a pole when the pavement itself looks clear?", "A pole across the road can reveal a span of wires crossing the approach. The wires may be hard to see against the ground."],
  "gl9/eft/turn-cost": ["What has changed besides heading after half a circle in still air?", "The airplane has moved sideways by two turn radii. Reversing heading alone leaves it offset from its original track."],
  "gl9/ctrl/worked": ["Why does elevator freedom matter to the trim tab in this example?", "Airflow over the tab changes the force on the elevator. That force can reposition the elevator only if the elevator can pivot."],
  "gl9/systems/emergflow": ["On descent, why could a restricted static line make two indications read high together?", "Pressure in the line can lag below outside pressure. That makes indicated altitude too high and exaggerates the pressure difference used for airspeed.", "Static blockage."],
  // Airspace and pilot responsibilities
  "gl10/overview/airspace": ["The model leaves a gap below a Bravo shelf. What can you conclude about the airspace in that gap?", "That shelf starts above you. The model shows Bravo alone, so check the chart to identify what lies underneath."],
  "gl10/chart/airchart": ["On the chart, which number helps you tell whether 2,500 ft MSL lies below a shelf?", "Read the floor for your sector. A floor of 30 means 3,000 ft MSL. The same altitude under a neighboring sector could give a different answer."],
  "gl10/wx/experiment": ["What can close the gap between the terrain and the clouds even if the reported base stays steady?", "Higher terrain or obstacles raise the lower limit while required cloud clearance limits how high you can fly. Compare both limits in the same altitude reference.", "Does the cloud leave"],
  "gl10/sua/sua-crossing": ["Why check the notes beside a published schedule before relying on a crossing time?", "A note can allow additional activation by NOTAM. Check current notices and confirm the status with the appropriate agency."],
  "gl10/other/vfr-routes": ["Which of the three paths in this example actually enters Bravo?", "The transition route crosses Bravo and that segment needs explicit clearance. The flyway avoids it and the corridor is excluded from it."],
  "gl10/other/experiment": ["A restriction starts after departure. Which two times could still put your flight inside it?", "Compare entry and exit times with the active period. Check for any overlap within the notice’s lateral and vertical limits."],
  "gl10/other/sky-scan": ["Why keep scanning below the balloon after you spot it?", "It can trail a wire and instruments well below the visible envelope. The balloon is only part of the hazard.", "a balloon above the route"],
  "gl10/rules/equipment": ["What can still apply to this trainer after you descend below a Bravo shelf?", "The Mode C veil in this example reaches the surface. Transponder and ADS-B Out requirements can still apply under the shelf."],
  "gl11/pic/emergency-report": ["In this priority-only example, does the clock start when ATC requests a report?", "The clock runs from the emergency itself. If ATC requests the report, the request time does not start a fresh reporting period.", "Emergency authority"],
  "gl11/inop/sunset-light": ["Which comes first here, the position light requirement or the start of loggable night time?", "In this example the light rule begins at sunset. The clock for logging night time begins later, at the end of evening civil twilight."],
  "gl11/maint/maintenance": ["What two separate privileges are you comparing when you change the certificate?", "Permission to perform the work and authority to approve return to service. A person can qualify for the first without qualifying for the second."],
  "gl11/ad/ad-parts": ["Which details on a replacement part could bring it within the directive?", "Match its model and serial number to the applicability statement and check the exceptions. Installation date alone cannot settle it."],
  "gl11/ntsb/hangar-damage": ["Why split damage to the hangar from damage to the airplane?", "The other-property dollar test applies to the hangar. Aircraft damage has its own criteria and exclusions, so a repair estimate alone cannot settle both."],
  "gl11/asrs/near-pass": ["What information can still matter if you couldn’t measure the distance between the airplanes?", "The pilot’s assessment of a collision hazard matters. Describe the hazard explicitly so the report is recognized as a near midair collision report."],
  // Instruments and navigation
  "gl13/asi/asi": ["Why check the flap setting as well as the color under the needle?", "The green arc shows the normal operating range. A separate speed limit applies to the selected flap setting.", "What do the colors protect?"],
  "gl13/vsi/worked": ["In the blocked example, which other clue makes a zero climb rate suspicious?", "During a confirmed climb the altimeter is stuck too. Both instruments depend on a changing static pressure.", "The VSI compares two"],
  "gl13/block/experiment": ["Why do two altimeters stay at the same altitude as the airplane descends?", "Both share the trapped pressure at the blockage. Two displays provide only one source of evidence here.", "Static blocked, pitot clear"],
  "gl13/aihi/attind": ["On the attitude indicator, which wing tells you the direction of bank?", "Find the miniature wing below the instrument horizon. That is the low wing, even when the horizon seems to be the part moving.", "In a mechanical attitude"],
  "gl14/charts/sectional-find": ["Which tower number can you compare directly with a flight altitude in MSL?", "Use the elevation of the top above mean sea level. The height above the ground misses the elevation of the terrain underneath."],
  "gl14/latlong/earth-grid": ["Why measure distance against latitude marks rather than longitude marks?", "One minute of latitude spans about a nautical mile. Longitude marks get closer together as you move toward a pole."],
  "gl14/wind/windtri": ["With the northeast wind shown, why does an eastbound airplane need to point north of east?", "The wind carries the airplane south as well as west. A northward component of the airplane’s motion through the air offsets the drift."],
  "gl14/wind/wind-plot": ["Why does the ruler pivot at the tip of the wind arrow?", "That tip shows where moving air carries you in an hour. The ruler adds the distance you fly through that air to find where you finish.", "Plot by hand."],
  "gl14/plan/experiment": ["A leg takes longer than expected. Why could your arrival fuel fall with unchanged hourly fuel flow?", "Every extra minute costs fuel. Subtract that extra burn and recheck the rest of the route against your reserve target."],
  "gl14/vor/experiment": ["A centered TO shows the course to the station. How do you name the radial?", "Take the reciprocal of the centered inbound course. The radial is measured outward from the station."],
  "gl14/vor/bearing-card": ["Why do the pointers agree on the beacon’s direction but give different readings?", "The fixed ADF card measures from the nose. The RMI shows the bearing against a heading card that turns with the airplane."],
  "gl14/gps/worked": ["Which clue could expose a wrong waypoint even if the bearing looks right?", "Compare distance and expected time with the plan. A more distant fix can lie in nearly the same direction."],
  "gl14/gps/experiment": ["What would you trace before treating a second map as independent confirmation?", "Trace the source of each position. Two screens using one receiver can repeat the same position error."],
  "gl14/lost/chartread": ["Which extra clues help distinguish two similar stretches of road?", "Look for a matching rail crossing and an airport in the expected direction. Their arrangement narrows the possible locations."],
  "gl14/lost/worked": ["After the wing rock, what distinguishes the two maneuvers shown?", "Compare the slow level turn onto a heading with the abrupt climbing break away. The direction, speed and shape of the maneuver carry meaning."],
  // Night flight
  "gl15/apt/obstruction": ["What hazard extends between the two lighted supports?", "Power lines span the river. Trace the wires between the banks. The low lights give only an approximate indication of the lowest point.", "the hanging wire span"],
  "gl15/equip/vision-systems": ["Why could a vehicle be missing from an otherwise accurate synthetic runway image?", "The display draws the runway from stored data and aircraft position. A vehicle that arrived moments ago may be absent from that data."],
  "gl15/land/lights": ["Why can your impression of height change when the ground lights disappear?", "Removing familiar landmarks leaves fewer visual comparisons. A change in apparent height can occur without any change to the flight path."],
  // Decisions and human factors
  "gl16/pave/mnemo": ["How could a deadline change the way you judge the same weather report?", "Pressure to arrive can make marginal conditions seem acceptable. Compare them with the limits you set before the deadline was a factor.", "Use PAVE on this flight"],
  "gl16/p5/mnemo": ["You change destinations. Which other P could suddenly demand attention?", "Programming. Entering the new destination takes time and eyes away from the traffic scan.", "Five things to ask about"],
  "gl16/hf/worked": ["The runway looks familiar and has no visible X. Which evidence could overturn that first impression?", "A current closure notice for that runway. A temporary closure can leave the pavement looking unchanged.", "Same closed runway"],
  "gl16/sa/mnemo": ["What would you want a passenger to say despite a request for a quiet cabin?", "Report traffic or a hazard right away. A short description of its direction and movement can help you find it.", "Agree on a sterile"],
  "gl16/work/mnemo": ["Which clue makes the radio call the lower priority in this example?", "The small airplane is below the horizon bar. The nose-low attitude needs attention first. The radio message can be repeated."],
  "gl17/hyp/hypoxia": ["Why can your ability to spot the problem fall along with the oxygen supply?", "Lower oxygen pressure reduces the oxygen reaching the blood. Judgment itself can be impaired, making the change harder to recognize.", "One breath at two altitudes"],
  "gl17/types/mnemo": ["Match each gas to its likely source in this cabin. Which one interferes with oxygen transport in the blood?", "A leaking exhaust can introduce carbon monoxide, which interferes with oxygen transport. Dry ice releases carbon dioxide."],
  "gl17/ears/sinus": ["How could pain in an upper tooth be related to descent even when both ears clear?", "A sinus above the teeth can have its own pressure problem. If the opening is blocked, pain from that area can be felt in the teeth."],
  "gl17/sd/turnsense": ["What is still moving when you roll out of the sustained turn?", "The fluid inside the canal keeps moving briefly after the canal slows. It bends the sensor the opposite way."],
  "gl17/eyes/blindspot": ["The target disappears with one eye covered. How can a slight shift bring it back?", "Its image moves away from the spot where the optic nerve leaves the retina and onto light-sensitive cells."],
  "gl17/eyes/bearing": ["Which target deserves attention even though it barely moves across the windshield?", "The target that stays on the same bearing and gets bigger. The range can be closing without much sideways movement."],
  "gl17/mot/cabin-clues": ["Why might the chart reader and the pilot looking outside feel different in the same turn?", "The chart looks still while the inner ear senses motion. The pilot looking outside has a different set of visual cues."],
  "gl17/stress/stresscurve": ["The radio frequency is correct. Which two clues show what that task cost?", "The bank changed and traffic was still outside. Attention narrowed to one successful task while other cues went unnoticed."],
  "gl17/alc/medicine": ["Why can’t you use the next dose time as the time to fly?", "The dosing interval says when another dose may be taken. An ingredient can affect alertness for longer, and the illness can still affect the pilot."],
  "gl17/med/basicmed": ["Why look up the airplane’s authorized capacity even for a flight with one passenger?", "Capacity describes the airplane. Passenger count describes this flight. The airplane must qualify independently of how many people board."],
  // Short lessons
  "ap2/elem/final-view": ["What stays steady as the two runway markings spread apart in this approach?", "The direction to the aiming point between them stays steady. The closer you get, the larger the angle between the two markings becomes."],
  "ap2/disp/rwymarks": ["From the direction of the white arrows, where does the available landing area begin?", "Follow the arrows to the displaced threshold. The pavement before it can have other uses even though the landing area starts farther along.", "Behind a displaced threshold"],
  "ap3/hs/worked": ["What does the HS note add to the outline on the diagram?", "The outline tells you where to look. The matching note identifies the specific risk so you can plan a check before reaching it."],
  "ap5/rwy/worked": ["A conflict warning extinguishes. What has changed about your clearance?", "The warning has ended. The lights have given you no new clearance. Resolve the conflict with ATC and check for traffic."],
  "ap7/twr/worked": ["What information could change whom you talk to at the same airport later today?", "Check the published tower hours and current status. When the tower is closed, pilots coordinate directly under the applicable procedures."],
  "wx1/comp/wind-chart": ["What information do you need to keep track of separately when reading the component chart?", "Keep track of the side the wind comes from. Equal angles left and right give equal component magnitudes."],
  "wx3/mech/worked": ["Compare 8 gusting 18 with 16 gusting 26. Which part of the calculation stays the same?", "Both gust spreads are 10 kt. Subtract the steady wind from the gust before comparing them."],
  "wx4/da/air-mile": ["In this no-wind comparison, which airplane travels farther in one second at the same indicated speed?", "The one in thinner air has higher true airspeed. With no wind it also covers more ground in that second."],
  "wx4/eff/experiment": ["Why can a faster groundspeed leave less height over the same ridge at the same climb rate?", "You arrive sooner. Fewer minutes of climb at the same feet per minute mean fewer feet gained."],
  "rc1/tech/worked": ["Why leave a little space after a controller gives another pilot a runway instruction?", "The pilot may need time to answer. Transmitting over the reply can hide a runway error or its correction."],
  "rg1/solo/solo-route": ["Why could adding a landing at another airport change the endorsements you check?", "The route and proposed landing can bring separate solo requirements into play. Check those separately from the rules for logging cross-country time."],
  "rg2/insp/mnemo": ["In these two paid lessons, what changes the 100-hour inspection decision?", "Who supplies the airplane matters. The school supplies both the trainer and the instruction in one case. In the other the student supplies the airplane.", "Who supplied the airplane?"],
  "ad1/pave/mnemo": ["Where do the crosswind and the gap since your last practice belong in PAVE?", "Wind belongs under environment. Recent practice belongs under pilot. Consider how that combination changes your margin today.", "Use PAVE to separate"],
  "fw1/start/startflow": ["Why look at the fuel shutoff separately from the tank selector?", "The selector chooses the tank supply. A closed shutoff can still block the path to the engine.", "Follow the power and fuel"],
};

export function illustrationCheck(key, types, pane, cue, answer, item) {
  const kind=types[pane];
  const selected=original[key] ? original[key]===kind : pane===(cue[2]??0);
  if (item?.focus) return {question:item.question, answer:item.why};
  if (selected || !item) return {question:cue[0], phrase:cue[1], answer};
  const [question, explanation, phrase]=CHECKS[key+"/"+kind]||[];
  return {question:question || item.question, answer:explanation || item.why, phrase};
}
