// Reference vocabulary for Course search and the full glossary. Loaded on demand.
// "Name|also called|abbreviation". A page, when present, actually teaches the topic.
// Recognition-only instrument, transport and historical terms have no lesson link.
// Keep limits and procedures in the lessons, current publications and aircraft manuals.
export const entries = [];
function group(page, source, rows) {
  for (const [names, def, src = source] of rows) {
    const [term, ...also] = names.split("|");
    entries.push({term, also, def, src, page});
  }
}

group("gl1/parts", "PHAK Ch 3", [
  ["Aircraft", "Any device intended or used for flight. An airplane, balloon and glider all qualify."],
  ["Airplane", "A powered, fixed-wing, heavier-than-air aircraft supported in flight by the air’s reaction against its wings."],
  ["Nacelle", "A streamlined housing, often enclosing an engine on a wing. It can also enclose equipment or part of the landing gear."],
  ["Conventional landing gear|tailwheel gear", "Two main wheels ahead of the center of gravity and a small wheel or skid near the tail. The geometry makes directional control on the ground especially important."],
]);

group("gl1/build", "PHAK Ch 3", [
  ["Truss", "A framework of joined members, often in triangles. Loads pass through the members in tension and compression."],
  ["Tension|tensile load", "In structures, a pulling load along a member. In instrument flying, gripping the controls too tightly can cause overcontrol."],
  ["Compression|compressive load", "Pushing load that tends to shorten a member. A long, thin strut can buckle under compression."],
  ["Rigging", "Setting the geometry, travel and tension of an aircraft’s structure and control system to manufacturer limits."],
  ["Monoplane|monoplanes", "An airplane with one set of main wings. The left and right panels together count as one set."],
  ["Biplane|biplanes", "An airplane with two sets of main wings, one above the other."],
]);

group("gl1/certs", "14 CFR §§ 1.1, 61.1, 61.31", [
  ["Small airplane|small aircraft", "Under the FAA weight definition, an airplane with a maximum certificated takeoff weight of 12,500 lb or less. A light load today doesn’t change its classification."],
  ["Complex aircraft|complex airplane", "For a landplane, look for all three features together. Retractable landing gear, flaps and a controllable-pitch propeller qualify, even with integrated electronic engine and propeller controls. Seaplanes need only the last two."],
  ["High-performance airplane|High performance aircraft|high performance endorsement|200 horsepower rule", "For the FAA endorsement rule, an airplane with an engine rated above 200 horsepower. Exactly 200 falls short. A fixed-gear airplane can qualify."],
]);

group("gl1/poh", "PHAK Ch 9", [
  ["Airplane owner’s manual|Airplane Owner/Information Manual|information manual", "A useful general study copy. Verify the aircraft-specific approved flight manual, current supplements, markings and limitations before using data for a flight."],
  ["POH/AFM|Pilot’s Operating Handbook/Airplane Flight Manual", "A pilot’s operating handbook that also serves as the approved airplane flight manual when identified and approved as such. Match the serial number and supplements."],
  ["Amendment status|list of effective pages", "A revision check. Compare the revision record and page dates against the applicable current list so a missing change cannot silently alter a limitation."],
]);

group("gl1/walk", "PHAK Ch 9", [
  ["Preflight inspection|preflight|pre flight inspection|preflight check|walkaround|walk around", "A check of the airplane before flight. Follow its checklist and look for evidence that something changed, such as a fresh leak, new damage or an obstructed opening.", "AFH Ch 2"],
  ["Checklist", "A sequence of actions or checks for a flight phase. Use the version for this airplane. After an interruption, Go back to the last item you know you completed, or restart the section if you’re unsure.", "PHAK Ch 9 · AC 120-71B § 5.2.3"],
  ["Flat spot|tire flat spot|tyre flat spot|flat spotted tire", "One area of tire tread worn flatter than the rest. A locked wheel can rub the same patch along the pavement. That patch may be hidden underneath a parked airplane.", "AFH Ch 2 · AC 43.13-1B Ch 9"],
]);

group("gl1/subs", "PHAK Ch 7 · C172S POH Sec 7", [
  ["Disc brake|disk brake|wheel disc brake", "The disc turns with the wheel. Pressing the brake squeezes pads against both sides of the disc. That friction slows the wheel and heats the brake."],
  ["Hydraulic fluid|brake fluid|hydraulic brake fluid", "Liquid that carries pressure through a hydraulic system. In the 172S, pressure from a toe brake travels through a line to the caliper at that main wheel."],
]);

group("gl3/atmo", "PHAK Ch 4, 11", [
  ["Atmospheric pressure|air pressure|barometric pressure|pressure", "Force per unit area exerted by the air. Climb higher and there’s less air above you. The lower static pressure is what lets a pressure altimeter sense a climb."],
  ["Air density|density|density of air", "How much air mass occupies a given volume. Heat a parcel of air at constant pressure and it expands. Each cubic foot then contains less mass, which affects both lift and engine performance."],
]);

group("gl3/newton", "PHAK Ch 4–5", [
  ["Mass", "A measure of how much an object resists a change in velocity. With the same net force, twice the mass gets half the acceleration. Weight is gravity’s pull on that mass."],
  ["Velocity", "Speed with a direction. Turning at the same airspeed still changes velocity."],
  ["Acceleration", "How quickly velocity changes. Speeding up, slowing down and turning are all accelerations."],
]);

group("gl3/climb", "PHAK Ch 5, 11", [
  ["Excess thrust", "Thrust available beyond what it takes to balance drag. The greatest excess thrust gives the steepest steady climb through still air."],
  ["Excess power", "Power left for climbing after you meet the power needed to fly level at that speed. The greatest excess power gives the best steady rate of climb."],
  ["Power", "Work done per unit of time. Lifting the same weight through the same height in half the time takes twice as much power for the climb.", "PHAK Ch 4–5"],
  ["Work|mechanical work", "Force times the distance moved in the direction of that force. Lifting the same weight twice as high takes twice as much work.", "PHAK Ch 4–5"],
]);

group("gl3/forces", "PHAK Ch 4–5", [
  ["Aerodynamics", "How moving air and an object affect each other. Pressure and friction over the airplane produce forces and turning moments."],
  ["Force|Force (F)", "A push or pull with magnitude and direction. An unbalanced force changes velocity, even in a level constant-speed turn."],
  ["Speed", "Distance covered per unit time. Speed alone leaves out direction."],
  ["Equilibrium", "Zero net force and zero net turning moment. Straight, steady flight can be in equilibrium at a nonzero speed."],
  ["Flight path", "The actual path through space. The airplane’s nose can point above that path in a descent."],
  ["Thrust line", "The line along which the engine’s thrust acts. If it passes above or below the center of gravity, a power change can pitch the nose. A sideways offset can produce yaw."],
]);

group("fl2/att", "AFH Ch 3", [
  ["Attitude", "The airplane’s orientation relative to a reference such as the horizon. A nose-high attitude alone cannot tell you whether it is climbing.", "AFH Ch 3 · PHAK Ch 3, 5"],
]);

group("gl1/axes", "PHAK Ch 3, 5", [
  ["Axes of an aircraft|aircraft axes", "Imaginary lines through the center of gravity. Roll is about the nose-to-tail axis, pitch about the wingtip-to-wingtip axis and yaw about the vertical axis."],
]);

group("gl3/lift", "PHAK Ch 4–5", [
  ["Coefficient of lift|CL|C L|lift coefficient", "A number that describes how well a wing makes lift at a given angle of attack, shape and flow condition. Multiply it by dynamic pressure and wing area to get lift."],
  ["Wing area", "The reference area seen in plan view, typically including the portion projected through the fuselage. Lift depends on this area as well as speed, density and lift coefficient."],
  ["Magnus effect", "A spinning body in moving air changes the flow around it, producing a force across the flow. A curving ball illustrates circulation."],
]);

group("gl3/plan", "PHAK Ch 3, 5", [
  ["Planform|wing planform", "The wing outline seen from above. Taper, sweep and aspect ratio affect drag and how a stall develops."],
  ["Aspect ratio", "Wingspan squared divided by wing area. For a rectangular wing, divide span by chord. With the same wing area, speed and lift, a longer, slimmer wing generally produces less induced drag."],
  ["Wing twist|washout", "A change in local wing incidence along the span. Washout gives the tip less incidence to help the root stall first."],
  ["Anhedral|negative dihedral", "A wing slopes down from root to tip. This can reduce an otherwise strong tendency to roll in response to sideslip."],
  ["Wing root", "The inner end of a wing, where it meets the fuselage or center section. If a stall starts here, airflow near the ailerons may stay attached a little longer.", "PHAK Ch 3"],
  ["Wing span|wingspan", "The straight-line distance from one wingtip to the other.", "PHAK Ch 3"],
]);

group("gl3/drag", "PHAK Ch 5, 11", [
  ["Total drag", "The sum of parasite and induced drag for the usual low-speed trainer model. Going slower does not always reduce drag."],
  ["Drag curve", "A plot of drag versus speed for a specified weight, configuration and flight condition. Induced drag dominates at the slow end and parasite drag at the fast end."],
  ["Minimum drag", "The low point on the total drag curve. In the usual still-air model it gives maximum lift-to-drag ratio and best glide distance."],
]);

group("gl3/left", "PHAK Ch 5", [
  ["Left-turning tendencies|left turning tendency|left turning forces|why the nose goes left", "In a typical 172, propeller effects can roll or yaw the airplane left, especially with high power and low speed. Torque acts mainly in roll. Spiraling slipstream and P-factor can yaw the nose. The effect of gyroscopic precession depends on how the propeller axis turns."],
  ["Torque|torque reaction", "A turning moment. As the engine turns the propeller, an opposing reaction tends to roll the airframe the other way."],
  ["Asymmetric thrust|unequal thrust", "Thrust acting more on one side creates a yawing moment. A propeller at high angle of attack can load one blade more heavily. Unequal power in a twin is another cause."],
  ["P-factor|asymmetric propeller loading", "When the propeller shaft points above the flight path through the air, the descending blade can make more thrust. In a typical 172 that blade is on the right, so the nose tends left."],
  ["Spiraling slipstream|corkscrew effect", "Air behind the rotating propeller wraps around the fuselage. In a typical trainer it pushes on the left of the fin, yawing the nose left."],
  ["Gyroscopic precession|gyroscopic action", "A spinning rotor responds to a turning moment roughly a quarter-turn farther around in the direction of rotation. A pitch change can produce propeller-induced yaw."],
]);

group("gl3/vortex", "PHAK Ch 5, AIM 7-4", [
  ["Vortex strength|wake strength|strongest wake|heavy clean slow", "For the same airplane, expect the strongest wake when it’s heavy, clean and slow. Supporting more weight at low speed strengthens the vortices. Turbulence from extended flaps and gear helps break them up.", "AIM 7-4-3"],
  ["Wingtip vortices|wake vortices", "Paired rotating air masses trailing a lifting wing. They tend to sink, drift with the wind and can roll a following airplane."],
]);

group("gl3/ge", "PHAK Ch 5", [
  ["Ground effect", "Close to the surface, the wing produces less downwash and less induced drag for the same lift. The airplane can float in the flare or lift off before it can climb away."],
]);

group("gl2/catlim", "PHAK Ch 5", [
  ["Limit load factor", "A structural load limit expressed in g. Check both positive and negative limits in the flight manual. Extending the flaps can reduce the permitted load."],
  ["Ultimate load factor|Ulitimate load factor", "A design value found by multiplying the limit load factor by a safety factor, commonly 1.5. That margin belongs to the structure. Fly within the published limit."],
]);

group("gl3/load", "PHAK Ch 5", [
  ["Steep turn|steep turns", "A turn at substantial bank. At 60° of bank in a steady, coordinated level turn, the load doubles and stall speed rises about 41% at the same weight and configuration. Unload the wing and the numbers change."],
]);

group("gl3/stab", "PHAK Ch 5", [
  ["Stability", "How an airplane responds to a disturbance with the controls held as specified. Static stability describes the first tendency, dynamic stability the motion over time."],
  ["Positive static stability", "The initial tendency after a disturbance is back toward the old equilibrium. Later oscillations might still grow."],
  ["Neutral static stability", "After displacement there is no initial restoring or diverging tendency. The airplane tends to remain at the new condition."],
  ["Negative static stability", "The first tendency is farther from the original equilibrium. A small disturbance can demand a prompt correction."],
  ["Positive dynamic stability", "The motion dies away after a disturbance. Watch the peaks of a pitch oscillation. Each one gets smaller."],
  ["Neutral dynamic stability", "Successive oscillations remain about the same size. There is no net damping."],
  ["Negative dynamic stability", "The motion grows after a disturbance. Even if the nose initially pitches back toward trim, each swing may be larger than the last."],
  ["Phugoid|phugoid oscillations", "A slow exchange of airspeed and height. The airplane climbs and slows, then descends and speeds up. The angle of attack changes very little."],
]);

// Expanded names in textbooks and on charts. Ambiguous codes stay separate.
export const alternateNames = [
  // Instructors often point to a single part. A student may know either
  // the name on the diagram or the spelling used in the lesson.
  "Empennage|tail|tail assembly",
  "Horizontal stabilizer|tailplane|horizontal stabiliser",
  "Spars|spar|wing spar|wing spars",
  "Stringers|stringer", "Bulkheads|bulkhead", "Longerons|longeron",
  "Ailerons|aileron", "Differential ailerons|differential aileron",
  "Flaperons|flaperon", "Flaps|flap|wing flap|wing flaps",
  "Cowl flaps|cowl flap", "Spoilers|spoiler",
  "Rudder pedals|rudder pedal",
  "Primary flight controls|primary flight control|primary controls",
  "Secondary controls|secondary flight controls|secondary flight control",
  "Reciprocating engine|piston engine|reciprocating powerplant",
  "Carburetor ice|carburetor icing|carburettor icing|carb ice|carb icing|carburettor ice",
  "Carburetor|carburettor",
  "Wingtip vortices|wingtip vortex|wing tip vortex|wake vortex",
  "Wake turbulence|wake|aircraft wake",
  "Tricycle gear|tricycle landing gear|trike gear",
  "Taxiing|taxi|ground taxi",
  "Airworthy|airworthiness",
  "Ceiling|reported ceiling|cloud ceiling|weather ceiling",
  "Vertical visibility|VV|indefinite ceiling|METAR VV",
  "AGL|above ground level|above ground",
  "ATC|air traffic control", "LLWS|low level wind shear",
  "V-speeds|v speed|reference speeds", "CH|compass heading",
  "Variation|magnetic variation|magnetic declination",
  "ELT|emergency locator transmitter", "EFB|electronic flight bag",
  "OBS|omni bearing selector|omnibearing selector",
  "CDI|course deviation indicator", "MEF|maximum elevation figure",
  "KIAS|knots indicated airspeed", "KCAS|knots calibrated airspeed", "KTAS|knots true airspeed",
  "POH|pilot operating handbook|pilot's operating handbook",
  "PHAK|pilot's handbook of aeronautical knowledge", "AFH|airplane flying handbook",
  "GPH|gallons per hour", "RPM|revolutions per minute", "PSI|pounds per square inch",
  "NM|nautical mile|nautical miles", "SM|statute mile|statute miles",
  "ETA|estimated time of arrival", "AVGAS|aviation gasoline",
  "GFA|graphical forecasts for aviation",
  "MVFR|marginal VFR", "LIFR|low IFR",
  "LAHSO|land and hold short operations|land and hold short",
  "CWA|center weather advisory", "SPC|storm prediction center",
  "TCU|towering cumulus", "ASRS|aviation safety reporting system",
  "DPE|designated pilot examiner", "SAIB|special airworthiness information bulletin",
  "TCDS|type certificate data sheet", "KOEL|kinds of operation equipment list",
  "Deice boots|deice boot|deicing boot|deicing boots",
  "Runway edge lights|runway edge light", "Runway guard lights|runway guard light",
  "Taxiway lights|taxiway light", "Obstruction lights|obstruction light",
  "Position lights|position light", "Strobe lights|strobe light",
  "Navigation lights|navigation light|nav lights", "Anticollision lights|anticollision light",
  "Pilot class|aircraft class rating|class rating",
  "Pilot category|aircraft category rating|category rating",
  "Tactical air navigation|TACAN",
  "Tire|tyre|tyres|main tire|main tyre|aircraft tire|airplane tire",
  "Tread|tire tread|tyre tread|tire wear|worn tire|worn tyre",
  "Tire cords|cord|cords|tire cord|exposed cords|cords showing|tyre cords|fabric cords",
  "Wheel pants|wheel fairing|wheel fairings|wheel pant",
  "Landing gear|gear|aircraft undercarriage",
  "Nosewheel|nose wheel",
  "Shimmy damper|shimmy dampener|nosewheel damper|nosewheel shimmy damper",
  "Torque link|torque links|scissors|scissor links|scissors linkage",
  "Bungee|steering bungee|nosewheel steering bungee",
  "Rotor|brake rotor|brake disk|brake disc",
  "Caliper|brake caliper|brake calliper|calliper",
  "Brake pads|brake pad|brake linings",
  "Brake line|brake lines|brake hose|brake line fitting",
  "Toe brakes|toe brake|wheel brakes|brake|brakes|wheel brake",
  "Float-type carburetor|float carburetor|float type carb|float carb",
  "Flow divider|fuel flow divider|fuel manifold|fuel distributor",
  "Injector nozzle|injector nozzles|injectors|fuel injector nozzle|air bleed nozzle|fuel injection nozzle",
  "Pressure-type carburetor|pressure carburetor|pressure type carb",
  "Fast-moving cold front|fast cold front",
  "Airborne radar|airborne weather radar|onboard weather radar",
  "Present weather|weather group|METAR weather codes",
  "Catenary|catenary lighting|catenary wire|wire span|power line crossing|transmission line crossing|wires across a river|power lines over a river|middle top bottom flashes|middle top lower",
  "Obstruction lights|obstruction lighting|tower lights|high intensity white obstruction lights|obstacle lights",
  "Dual lighting|dual obstruction lighting|dual lighting system",
  "Unmanned free balloon|unmanned free balloons|weather balloon|free balloon",
  "Minimum fuel|minimum fuel advisory|minimum fuel call",
  "Workload management|task management",
  "Task saturation|work overload|task saturated",
  "Situational awareness|situational awareness (SA)",
  "Sterile flight deck|sterile cockpit",
  "SAFETY briefing|passenger briefing|SAFETY passenger briefing",
  "Get-there-itis|get there itis|destination fixation",
  "Duck-under syndrome|duck under",
  "Scud running|scud-running",
  "Getting behind the aircraft|behind the airplane|behind the plane",
  "Naturalistic decision-making|automatic decision-making|recognition primed decision making|naturalistic decisions",
  "Analytical decision-making|analytical decision model",
  "Human factors|human error",
  "Accident chain|chain of events|error sequence",
  "Confirmation bias|confirming evidence",
  "Hazardous attitudes|hazardous attitude|five hazardous attitudes|attitude antidotes",
  "Anti-authority|anti authority",
  "Impulsivity|impulsive pilot",
  "Macho|showing off",
  "3P|three P model|3P model|perceive process perform",
  "5P|5Ps|five Ps|five P model|5P check",
  "Personal minimums|personal minimum|personal limits",
  "Demonstrated crosswind|maximum demonstrated crosswind|demonstrated crosswind velocity",
  "External pressures|external pressure",
  "Risk matrix|risk assessment matrix",
  "Residual risk|remaining risk",
  "Judgment|pilot judgment|good judgement|aeronautical judgment",
  "Decision point|diversion trigger|decision trigger",
  "Third-class medical certificate|third class medical|medical certificate duration|third-class medical",
  "Self-grounding|temporary medical disqualification|medical deficiency",
  "CMEC|Comprehensive Medical Examination Checklist|BasicMed checklist",
  "Maximum takeoff weight|MTOW|maximum take-off weight",
  "Bottle to throttle|bottle and throttle|8 hour rule",
  "Over-the-counter medication|OTC medication|cold remedy|OTC drugs",
  "Ground trial|medication trial",
  "Diphenhydramine|sedating antihistamine|Benadryl",
  "Dehydration|fluid loss|water intake|thirst",
  "Heatstroke|heat stroke|heat illness|heat stress",
  "Hypothermia|cold stress|cold injury|shivering",
  "Acute stress|fight or flight|stress response",
  "Chronic stress|long term stress",
  "Acute fatigue|fatigue|sleep loss",
  "Skill fatigue|timing disruption|perceptual field|narrow scan",
  "Chronic fatigue|sleep debt|cumulative fatigue|persistent fatigue",
  "Motion sickness|airsickness|air sickness|motion sick|airsick",
  "Safety Data Sheet|SDS|MSDS|material safety data sheet|chemical exposure|fuel in eyes|avgas splash",
  "Scan|block scan|scanning for traffic|visual scanning|visual scan",
  "Anatomical blind spot|physiological blind spot|optic disc|day blind spot|optic nerve blind spot",
  "Constant bearing, decreasing range|constant bearing|collision course|fixed bearing|CBDR|no relative motion|midair collision",
  "Runway width illusion|narrow runway|wide runway|runway width",
  "Runway slope illusion|upsloping runway|downsloping runway|runway and terrain slopes illusion|runway slope",
  "Semicircular canal|semicircular canals|endolymph|vestibular system",
  "Otolith organ|otolith organs|utricle|saccule",
  "The leans|leans, the|leans",
  "Graveyard spiral|spiral dive|descending spiral",
  "Somatogravic illusion|somatogravic",
  "Inversion illusion|backward tumble",
  "Postural sense|seat of the pants|somatosensory system|postural system",
  "Ear block|ear pain|blocked ears|airplane ear|middle ear barotrauma",
  "Eustachian tube|auditory tube|middle ear",
  "Sinus block|toothache|upper teeth|sinus pressure|frontal sinus|maxillary sinus|sinus barotrauma",
  "Valsalva maneuver|popping ears|clearing ears|equalizing ears",
  "Hyperventilation|overbreathing|rapid breathing",
  "Hemoglobin|haemoglobin",
  "Dry ice|solid carbon dioxide",
  "Carbon dioxide|CO2|CO₂",
  "Partial pressure|oxygen pressure|oxygen partial pressure",
  "Cyanosis|blue lips|blue fingernails",
  "Euphoria|carefree feeling",
  "Civil twilight|evening civil twilight|morning civil twilight|civil dawn|civil dusk",
  "Night|log night time|night logging|night definition|logging night time|logging night hours",
  "Pilot-controlled lighting|PCL|pilot controlled lighting|pilot control of airport lighting",
  "Airport beacon|rotating beacon|rotating airport beacon",
  "Runway centerline lights|runway centerline lighting system|RCLS",
  "Stop bar|stop bar lights|red stop bar",
  "False horizon|sloping cloud illusion",
  "Black hole approach|black hole illusion|featureless terrain|black-hole approach",
  "Fovea|foveal vision|center of retina",
  "Night blind spot|central night blind spot|dim light disappears",
  "Off-center viewing|off center scanning|night scan|off-centre viewing",
  "Dark adaptation|dark adapted eyes|adjust to darkness",
  "Rods and cones|rod cells|cone cells|retinal receptors|retina|rods|cones",
  "Slant range|DME distance|slant-range error",
  "Radial|radials|VOR radial",
  "Latitude|lattitude",
  "Parallels|parallel of latitude|parallels of latitude",
  "Meridians|meridian|meridians of longitude",
  "Control and performance|control performance method",
  "Cross-check|instrument scan|radial scan|instrument cross check",
  "Fixation|fixating|fascination",
  "Omission error|omission",
  "Emphasis error|overemphasis",
  "Magnetic dip|inclination of the magnetic field|dip error",
  "Lubber line|compass index",
  "UNOS|undershoot north overshoot south",
  "True altitude|Aircraft altitude",
  "Absolute altitude|height above terrain",
  "Barometric scale|Kollsman window",
  "Windmilling|Windmilling propeller|Windmill",
  "Minimum sink|Minimum sink speed",
  "Asymmetric flap extension|flap asymmetry|asymmetric flaps|uneven flaps|split flaps|unequal flap deployment",
  "Forced landing|Forced down",
  "Ditching|Emergency water landing",
  "Airframe parachute|Whole-airplane parachute|Ballistic recovery parachute|CAPS|Cirrus Airframe Parachute System",
  "Emergency Autoland|Emergency automatic landing",
  "Turnback|Turn back|Impossible turn|turn back to the runway",
  "Accelerated stall|Accelerated stalls",
  "Minimum safe altitude|MSA|minimum safe altitudes|how low can I fly|congested area|open water|500 foot rule|sparsely populated areas",
  "ATOMATOFLAMES|a tomato flames|atomato flames|day vfr equipment",
  "Night VFR equipment|night flight equipment|FLAPS mnemonic|night VFR instruments",
  "VFR fuel reserve|fuel reserve|fuel minimums|minimum fuel requirements",
  "Student pilot certificate|student certificate|student pilot license",
  "Solo flight|first solo|presolo|pre solo",
  "Solo cross-country|solo XC|cross country endorsement",
  "Common purpose|bona fide common purpose|cost sharing",
  "Holding out|offering rides|advertising seats",
  "Passenger currency|passenger carrying|recent flight experience|90 day rule|night currency",
  "Proficiency|currency versus proficiency",
  "NOTAM-D|Domestic NOTAM|NOTAM (D)|NOTAM D|domestic notice to airmen",
  "FDC NOTAM|FDC|Flight Data Center|NOTAM-FDC|Flight Data Center NOTAM",
  "Aircraft accident|airplane accident|NTSB accident",
  "Serious injury|NTSB serious injury",
  "Substantial damage|NTSB substantial damage",
  "Preventive maintenance|preventative maintenance",
  "Return to service|maintenance sign-off",
  "Time in service|maintenance time",
  "AMOC|alternative method of compliance",
  "Flight following|VFR flight following|radar advisories",
  "Mode C veil|30 NM veil",
  "VFR flyway|flyway|flyway planning chart",
  "VFR corridor|VFR corridors",
  "VFR transition route|Class B transition|Bravo transition|VFR transition routes",
  "Flight restricted zone|FRZ|DC FRZ|Washington DC FRZ",
  "Parachute jump area|parachute jump areas|drop zone|skydiving|jumpers away",
  "Ultralight vehicle|ultralight vehicles|ultralight",
  "Special military activity route|SMAR|special military activity routes",
  "Special VFR|SVFR|special visual flight rules",
  "Cloud clearance|cloud clearances|VFR cloud separation|3-152|3 152",
  "Victor airway|Victor airways",
  "Magenta vignette|faded magenta|shaded magenta|fuzzy magenta line",
  "Uncontrolled airspace|Class G airspace|class G",
  "Airspace shelf|Class B shelf|Class C shelf|airspace shelves|shelf floor",
  "Class A airspace|class A",
  "Class B airspace|class B|bravo airspace",
  "Class C airspace|class C|charlie airspace",
  "Class D airspace|class D|delta airspace",
  "Class E airspace|class E|echo airspace",
  "Convective outlook|SPC outlook|convective outlooks|thunderstorm outlook|MRGL|SLGT|ENH|MDT",
  "TSRA|thunderstorm with rain",
  "Clear ice|glaze ice|glaze",
  "Lenticular cloud|lenticularis|standing lenticular cloud",
  "Flight category|Weather flight categories|flight category colors|flight categories|airport color|VFR MVFR IFR LIFR",
  "dBZ|radar dBZ|reflectivity in dBZ",
  "WARP|Weather and radar processor|weather and radar processor",
  "Radar shadow|radar attenuation|attenuation",
  "Surface analysis chart|surface analysis",
  "Isobars|isobar",
  "Surface prog chart|surface prognostic chart|prog chart|short range surface prog",
  "Significant weather prognostic|significant weather prognostic chart|forecast significant weather|SIGWX|low level prog chart|LLFP",
  "Urgent pilot report|UUA|urgent PIREP",
  "Routine pilot report|UA|routine PIREP",
  "Visible satellite imagery|visible imagery|visible satellite|reflected sunlight",
  "Infrared satellite imagery|IR satellite|thermal infrared|infrared imagery|infrared satellite",
  "Water vapor imagery|water vapour imagery|water vapor satellite",
  "Radar reflectivity|reflectivity|composite reflectivity|base reflectivity",
  "Radial velocity|Doppler velocity",
  "Terminal Doppler weather radar|TDWR",
  "AIRMET Sierra|G-AIRMET Sierra|IFR conditions and mountain obscuration",
  "AIRMET Tango|G-AIRMET Tango|MTNWAVE",
  "AIRMET Zulu|G-AIRMET Zulu|freezing levels",
  "Radar mosaic|mosaic age|weather latency|radar delay",
  "Remote communications outlet|RCO|flight service frequency",
  "Standard briefing|full weather briefing|standard weather briefing",
  "Abbreviated briefing|update a briefing|abbreviated weather briefing",
  "Outlook briefing|outlook weather briefing",
  "Synopsis|weather synopsis",
  "VFR flight not recommended|VNR|VFR not recommended",
  "Traffic pattern altitude|TPA",
  "ALTS|selected altitude capture",
  "Flight level|FL",
  "RWSL|runway status light system|runway status lights",
  "GAMA|General Aviation Manufacturers Association",
  "MCP|maximum continuous power",
  "WPC|Weather Prediction Center",
  "Supercooled large drops|SLD|supercooled large droplets",
  "NWS|National Weather Service",
  "Rich of peak|ROP|rich of peak EGT",
  "Lean of peak|LOP|lean of peak EGT",
  "Lean Assist|ΔPEAK|delta peak|G1000 lean assist",
  "Filler tab|fuel tabs|to the tabs|fill to tabs|bottom of the tabs",
  "Fuel unporting|uncovering an outlet|unport",
  "Dutch roll|free directional oscillations", "T-tail|T-tail configuration",
  "Slot|Fixed slot", "Slat|Movable slat", "Slip-skid indicator|Inclinometer",
  "Frise ailerons|Frise aileron|Frise-type aileron|Frise-type ailerons", "ISA|standard atmosphere",
  "Turbojet|turbojet engine", "Turboprop|turboprop engine", "Turboshaft|turboshaft engine", "Turbofan|turbofan engine",
  "AC|advisory circular|advisory circulars",
  "CFR|14 CFR|Title 14 of the Code of Federal Regulations|Title 14 of the Code of Federal Regulations (14 CFR)",
  "ISA|International standard atmosphere|International standard atmosphere (IAS)",
  "FAA|Federal Aviation Administration", "AIM|Aeronautical Information Manual",
  "Air data computer|ADC", "ADM|Aeronautical decision-making", "AFM|Airplane Flight Manual",
  "Mode S|Mode S transponder|Mode S address|ICAO 24-bit address|24-bit aircraft address",
  "1090ES|1090 ES|Extended Squitter|1090 MHz Extended Squitter",
  "ATCRBS|Air traffic control radar beacon system|ATC radar beacon system",
  "ALS|approach lighting system|approach light systems", "RNAV|area navigation",
  "AHRS|Attitude and heading reference system", "ASOS|Automated surface observing system",
  "AWOS|Automated weather observing system", "ADS-B|Automatic dependent surveillance–broadcast",
  "ADF|Automatic direction finder", "ATIS|Automatic terminal information service|Automated terminal information service",
  "AME|aviation medical examiner", "METAR|Aviation routine weather report|Surface aviation weather observations",
  "Basic empty weight|Basic empty weight (GAMA)", "Center of gravity|centre of gravity|Center of gravity (CG)",
  "CFI|Certificated flight instructor|certified flight instructor", "CRM|crew resource management (CRM)",
  "IAS|Indicated airspeed", "CAS|calibrated airspeed", "TAS|true airspeed", "GS|groundspeed|ground speed",
  "MH|Magnetic heading", "MC|magnetic course", "CC|compass course", "TH|true heading",
  "Datum|reference datum|Datum (Reference Datum)", "DME|Distance measuring equipment", "EGT|exhaust gas temperature (EGT)",
  "Foreign object damage|FOD", "Glideslope|Glideslope (GS)|glide slope",
  "GPS|global positioning system", "Horizontal situation indicator|HSI", "IVSI|instantaneous vertical speed indicator",
  "IFR|instrument flight rules", "ILS|instrument landing system", "IMC|instrument meteorological conditions",
  "ICAO|International Civil Aviation Organization", "Maneuvering speed|maneuvering speed (VA)",
  "MOA|military operations area|military operation areas", "MTR|military training route (MTR)",
  "MEL|minimum equipment list", "Moment index|moment index (or index)", "MFD|multi-function display",
  "NSA|National security area", "NTSB|National Transportation Safety Board", "NDB|Nondirectional radio beacon",
  "NOTAM|Notice to Airmen|notices to airmen|notice to air missions", "OAT|outside air temperature",
  "Payload|payload (GAMA)", "Pilot in command|pilot in command (PIC)", "PIREP|pilot report", "PAPI|precision approach path indicator",
  "PFD|primary flight display", "RMI|radio magnetic indicator", "RAIM|receiver autonomous integrity monitoring",
  "REIL|Runway end identifier lights", "RVR|runway visual range", "SRM|single-pilot resource management (SRM)",
  "TFR|temporary flight restriction (TFR)", "TAF|terminal aerodrome forecast|terminal area forecast",
  "SFRA|special flight rules area|special flight rules areas", "UAS|unmanned aircraft system|drone|drones",
  "Local Airport Advisory|LAA",
  "TRSA|terminal radar service area|terminal radar service area (TRSA)|terminal radar service areas (TRSA)|terminal radar service areas (TRSAs)", "Thrust|thrust (aerodynamic force)", "Vertical speed indicator|vertical speed indicator (VSI)",
  "VOR|very high frequency omnidirectional range|very high frequency omni-directional radio range|Very high frequency (VHF) omnidirectional range (VOR)|very high frequency (VHF) omni-directional radio range (VOR)",
  "VASI|visual approach slope indicator", "VFR|visual flight rules",
  "VMC (weather)|visual meteorological conditions|visual meteorological conditions (VMC)",
  "VMC (speed)|V MC|minimum control speed",
  "VOT|VOR test facility", "WAAS|wide area augmentation system", "WCA|wind correction angle", "WAC|world aeronautical charts",
  "Region of reversed command|region of reverse command|back side of the power curve|regions of command",
  "Canard|canard configuration", "Longitudinal stability|pitch stability|static longitudinal stability|longitudinal stability (pitching)",
  "Lateral stability|roll stability|lateral stability (rolling)", "Directional stability|yaw stability|vertical stability|directional stability (yawing)",
  "Direct current|DC|D.C", "AD|airworthiness directive", "Density altitude|Density altitude (DA)",
  "Chart Supplement|Chart Supplement U.S.|Chart Supplement U.S. (formerly Airport/Facility Directory)|Airport/Facility Directory (A/FD)|Airport/Facility Directory|A/FD",
  "FSS|Flight service station", "MSL|mean sea level", "UTC|Zulu time|Universal coordinated time|coordinated universal time",
  "VLO|landing gear operating speed", "VYSE|single-engine best rate-of-climb", "CFIT|controlled flight into terrain",
  "Maneuvering speed|maneuvering speed (V A)", "ETE|estimated time en route",
  "NOAA|National Oceanic and Atmospheric Administration", "FADEC|Full authority digital engine control",
  "EMAS|Engineered materials arresting systems", "NASA|National Aeronautics and Space Administration",
  "TSO|Technical Standard Order", "STC|Supplemental type certificate", "FCC|Federal Communications Commission", "NEXRAD|next generation weather radar system|WSR-88D|WSR-88D NEXRAD radar",
  "SIGMET|significant meteorological information", "DCS|altitude-induced decompression sickness|decompression sickness|the bends|scuba diving|flying after diving|decompression stop",
  "TAF|terminal aerodrome forecasts (TAF)", "CFA|controlled firing area", "NEXRAD|Doppler weather radar network",
  "FSDO|Flight Standards District Office", "SUA|special use airspace", "TAC|VFR terminal area chart",
  "Manifold pressure|manifold absolute pressure|manifold absolute pressure (MAP)",
];

group("gl2/primary", "PHAK Ch 6", [
  ["Control surface|flight control surface|control surfaces|flight control surfaces", "A movable part of the wing or tail that changes an aerodynamic force. On a 172, moving the yoke turns a pair of ailerons in opposite directions, making one wing lift more than the other."],
  ["Flight controls|airplane controls|flight control system", "The controls and connections a pilot uses to change the airplane’s motion or configuration. Trace a turn from the yoke through the cables to the ailerons, then look at how the wings respond."],
  ["Coupled ailerons and rudder|coupled ailerons", "A linkage adds rudder automatically as the ailerons move to help oppose adverse yaw. Check what the airplane actually does before adding rudder."],
  ["Ruddervator", "A movable surface on a V-tail. The two surfaces mix pitch and yaw commands."],
]);

group("gl2/secondary", "PHAK Ch 6", [
  ["Trim", "An adjustment that relieves steady control pressure for a chosen flight condition. Recheck it after changes in speed, power or configuration."],
  ["Configuration|flight configurations", "The airplane’s setup, such as flap position and landing gear position. A change can affect trim, drag, stall speed and limitations."],
  ["Clean configuration", "Usually flaps and other high-lift devices retracted and retractable gear up. Verify exactly what the chart assumes."],
  ["Control pressures", "Forces you apply to the controls. Hold the desired attitude with pressure, then trim away the sustained effort."],
]);

group("gl2/secctl", "PHAK Ch 6", [
  ["Ground-adjustable trim tab", "A small tab set on the ground to reduce a steady push or pull on a flight control. Have maintenance check the rigging and adjustment if the airplane consistently pulls to one side."],
  ["Leading-edge devices", "Slots, slats, flaps and cuffs change the airflow at the front of the wing. Some delay flow separation so the wing can reach a higher angle of attack before it stalls."],
  ["Leading-edge flap", "A movable nose section changes the shape of the front of the wing to increase lift at low speeds."],
  ["Leading-edge cuff|leading edge cuffs", "A fixed extension that reshapes the wing’s leading edge, often outboard to keep airflow attached near the ailerons longer."],
]);

group("gl2/prop", "PHAK Ch 7", [
  ["Propeller", "Rotating airfoils convert shaft power into thrust by accelerating air. Blade twist accounts for the tip’s greater speed."],
  ["Adjustable-pitch propeller|ground adjustable propeller", "Blade angles can be reset. Some propellers permit adjustment only on the ground. Do not assume the pilot has a pitch control in flight."],
  ["Controllable-pitch propeller|CPP", "Blade angle can change during flight. A constant-speed system uses a governor to vary the pitch and hold selected RPM within its governing range."],
]);

group("gl2/ignition", "PHAK Ch 7", [
  ["P-lead|p lead|magneto ground wire|magneto ground lead|hot mag|live magneto", "The wire that lets the ignition switch ground a magneto’s primary circuit. If it breaks, the magneto may still produce a spark with the key off. Stay clear of the propeller."],
  ["Magneto", "An engine-driven ignition source that generates its own spark energy. Treat the propeller as live even with the master off."],
]);

group("gl2/induct", "PHAK Ch 7", [
  ["Induction icing", "Ice interferes with air entering the engine. Inlet impact ice and carburetor throat ice can both cause power loss, with different remedies by installation."],
  ["Sea level engine", "A piston engine that can produce its rated takeoff power only at sea level. In thinner air at altitude, less power is available.", "14 CFR 1.1 · PHAK Ch 7"],
]);

group("gl2/elec", "PHAK Ch 7", [
  ["Alternating current|A.C.", "An electrical current that reverses direction periodically. An alternator can generate it internally and use rectifiers to supply direct current to the bus."],
  ["Inverter", "Converts DC power into AC for equipment that needs it. A working battery alone cannot prove that an AC instrument has power."],
  ["Current induction|electromagnetic induction", "Changing magnetic flux induces a voltage in a conductor. A closed circuit can then carry current, as in an alternator."],
  ["Lines of flux|magnetic flux lines", "A way to draw a magnetic field. The direction of a line shows the field direction. Closer lines indicate a stronger field."],
  ["Ground power unit|GPU", "An external electrical source. Verify the correct voltage, polarity and approved connection procedure for this aircraft before use."],
]);

group("gl2/oxygen", "PHAK Ch 7", [
  ["Continuous flow oxygen system", "Supplies oxygen throughout the breathing cycle. Check flow at the outlet. A cylinder pressure indication alone does not prove delivery."],
  ["Diluter-demand oxygen system", "Supplies oxygen on inhalation, mixing in cabin air according to altitude and regulator settings."],
  ["Pressure-demand oxygen system", "A demand regulator delivers oxygen under positive pressure at high altitude. Mask fit and the equipment’s approved envelope matter."],
]);

group("gl2/other", "PHAK Ch 7", [
  ["Turbine engine", "A compressor supplies air for continuous combustion. Expanding gas drives a turbine and can produce jet thrust or shaft power."],
  ["Axial flow compressor|axial compressor", "Air flows generally along the engine shaft. Stages of rotating and stationary blades increase pressure progressively."],
  ["Centrifugal flow compressor|centrifugal compressor", "A rotating impeller sends air outward into a diffuser that slows it and increases pressure."],
  ["Compressor pressure ratio", "Compressor outlet total pressure divided by inlet total pressure. It describes compression inside the engine."],
  ["Bypass ratio", "Mass flow around a turbofan’s core divided by mass flow through the core. A high bypass fan moves a large mass of air outside the core."],
  ["Turbine discharge pressure", "Total pressure just downstream of the turbine. It can be compared with inlet total pressure to indicate thrust setting."],
  ["Engine pressure ratio|EPR", "A turbine thrust-setting indication, typically exhaust total pressure divided by inlet total pressure. Use the engine’s own rating data."],
  ["N1|N 1|N1 indicator", "Typically the speed of the low-pressure spool or fan as a percentage of a reference RPM. Follow the engine maker’s naming convention."],
  ["N2|N 2|N2 indicator", "Typically the high-pressure compressor spool speed on a two-spool engine. It can be critical for monitoring a start."],
  ["Torquemeter", "Displays twisting load transmitted by a shaft, often the propeller drive on a turboprop. Power also depends on shaft speed."],
  ["Ram recovery", "Increasing forward speed can raise engine inlet pressure, partly restoring jet thrust as speed builds."],
  ["Specific fuel consumption|special fuel consumption", "Fuel flow per unit of output, such as fuel burned each hour per shaft horsepower or per pound of thrust. Compare like engines at like conditions."],
]);

group("gl3/drag", "PHAK Ch 5, 7", [
  ["Mach number|Mach", "True airspeed divided by the local speed of sound. A change in temperature changes the speed of sound."],
  ["Mach meter|Machmeter", "Shows speed as a fraction or multiple of the local speed of sound. Mach 0.8 is eight tenths of that speed."],
  ["Shock wave|shock waves", "A very thin region across which supersonic flow is compressed abruptly. It can increase drag and cause flow separation on a wing."],
  ["Mach buffet|high speed buffet", "Vibration associated with shock-induced separation as parts of the flow approach or exceed local sonic speed."],
  ["Subsonic flow|subsonic", "Air moving slower than the local speed of sound."],
  ["Transonic flow|transonic", "Some flow is subsonic and some supersonic. A wing can have local supersonic flow before the airplane reaches Mach 1."],
  ["Supersonic flow|supersonic", "Air moving faster than the local speed of sound."],
  ["Hypersonic flight|hypersonic", "Very high supersonic flight, conventionally Mach 5 and above. Heating becomes a major design concern."],
]);

group("gl2/other", "PHAK Ch 7", [
  ["Variable inlet guide vane|VIGV", "An adjustable vane directs air into a compressor at a suitable angle as speed and operating conditions change."],
]);

group("gl13/asi", "PHAK Ch 8, 11", [
  ["Airspeed", "Speed relative to the surrounding air. Indicated, calibrated, equivalent and true airspeed describe different corrections or measurements."],
  ["Equivalent airspeed|EAS", "Calibrated airspeed corrected for compressibility. It represents the same dynamic pressure at standard sea-level density. At trainer speeds it is usually very close to calibrated airspeed."],
  ["Pitot pressure|total pressure", "The forward-facing pitot opening senses total pressure. The airspeed indicator compares it with static pressure. Total pressure alone is insufficient."],
  ["Pitot-static head", "A probe with separate openings for total and static pressure. Other installations have a pitot tube and separate fuselage static ports."],
  ["Static pressure", "The surrounding air pressure, sampled where local flow disturbs it as little as possible. Several instruments can share one static source."],
  ["Position error|installation error", "Pressure sampling errors caused by local airflow around a port or probe. They vary with angle of attack, speed and configuration."],
  ["Calibrated", "Compared with a known reference to measure the error. A compass correction card shows the remaining error on different headings."],
]);

group("gl13/block", "PHAK Ch 8", [
  ["Alternate static source valve|alternate static source", "Connects the instruments to a different pressure source, often cabin air. Check the airplane’s procedure and correction data for the new source."],
]);

group("gl13/alt", "PHAK Ch 8", [
  ["Aneroid|aneroid wafer", "A sealed flexible capsule that expands or contracts as outside pressure changes. Its motion can drive a pressure instrument."],
  ["Sensitive altimeter", "A pressure altimeter with fine indication and an adjustable pressure reference. Check both the digits and the pointer to avoid a thousand-foot error."],
  ["Hg|inHg", "Hg is the chemical symbol for mercury. U.S. altimeter settings commonly use inches of mercury, abbreviated inHg."],
  ["Encoding altimeter", "Also supplies altitude data for surveillance. Pressure altitude reporting uses the standard pressure reference regardless of the local setting selected by the pilot."],
]);

group("gl13/vsi", "PHAK Ch 8", [
  ["Calibrated orifice|calibrated leak", "A precisely sized restriction in a conventional vertical speed indicator. Case pressure changes more slowly than diaphragm pressure, producing a differential during a climb or descent."],
  ["Lag|instrument lag", "Delay between the airplane changing and the indication catching up. Chasing a lagging vertical speed indication can lead to overcontrol."],
]);

group("gl13/turn", "PHAK Ch 8", [
  ["Cage|ball cage", "The marks bracketing the neutral position of the inclinometer ball. A centered ball indicates little net lateral force on it."],
  ["Doghouse", "A house-shaped reference mark on some turn-and-slip indicators. Use the actual dial to identify its turn-rate markings."],
  ["Coordinated flight", "The airplane is banked appropriately for the turn rate and airspeed. The inclinometer ball stays centered. A crosswind can still carry the airplane across the ground."],
  ["Skidding turn|skid", "Too much turn rate for the bank and speed. The ball moves to the outside. Forcing the nose around with inside rudder near a stall is especially dangerous."],
  ["Slipping turn|slip in a turn", "Too much bank for the turn rate and speed. The ball moves toward the inside. This differs from a deliberate forward slip to lose altitude."],
  ["Standard-rate turn|rate one", "A heading change of three degrees per second. At that rate 180° takes one minute. Required bank changes with airspeed."],
  ["Timed turn", "A turn using an established rate and elapsed time to estimate heading change. Check the actual result against reliable references."],
]);

group("gl13/gyro", "PHAK Ch 8", [
  ["Gimbal ring|gimbal", "A pivoted support that lets a spinning gyro retain its orientation as its case tilts."],
  ["Double gimbal", "Two pivoted rings on different axes allow motion in two planes around a gyro."],
  ["Rigidity|gyro rigidity", "A spinning gyro tends to keep its axis pointing in the same direction unless a turning moment acts on it."],
  ["Uncaging", "Releasing a mechanism that locked or aligned a gyro. Confirm the instrument has settled and is usable."],
  ["Accelerometer", "Measures specific force along an axis. Inertial systems combine several sensors to estimate motion and attitude."],
]);

group("gl2/gyro", "PHAK Ch 8", [
  ["Suction relief valve", "Limits vacuum in a suction-driven instrument system, typically by admitting filtered air. Too little or too much suction can affect gyro operation."],
  ["Venturi tube", "Air speeds up through a narrow throat, reducing static pressure. Some older airplanes use this suction to drive instruments."],
]);

group("gl13/compass", "PHAK Ch 8", [
  ["Eddy currents", "Loops of current induced in a conductor by a changing magnetic field. Their magnetic effects oppose the change."],
  ["Eddy current damping", "Motion of a conductor through a magnetic field creates currents whose opposing force settles an oscillating pointer."],
  ["Oscillation error|compass oscillation", "The float compass swings back and forth about the heading. In straight, level flight at constant speed, use the middle of the small swings when checking a free gyro."],
  ["Acceleration error", "On east or west headings in the Northern Hemisphere a conventional magnetic compass can indicate a turn north while speeding up. The effect reverses in the Southern Hemisphere."],
  ["Deceleration error", "Slowing on an east or west heading in the Northern Hemisphere makes a conventional compass tend to show a turn south. The effect reverses south of the magnetic equator."],
  ["Synchro", "An electrical transmitter and receiver can reproduce the angular position of a shaft at a remote indicator, as in older heading systems."],
  ["Azimuth card", "A circular scale of directions, usually 0–360°. Check whether the card is fixed, manually rotated or synchronized with heading."],
]);

group("gl5/calc", "PHAK Ch 10", [
  ["Maximum ramp weight|maximum taxi weight", "The highest weight permitted for ground maneuvering. Subtract only the fuel you’ll actually burn before takeoff, then check the takeoff limit."],
  ["Maximum landing weight|MLW", "The highest weight approved for a normal landing. Check the expected arrival weight and how heavy you’d be if you had to return soon after takeoff."],
]);

group("gl5/shift", "PHAK Ch 10", [
  ["Maximum zero fuel weight|MZFW|maximum zero fuel weight (GAMA)", "The limit, when published, on loaded weight minus usable fuel. Burn 30 lb of fuel and both numbers drop by 30 lb. Your zero fuel weight stays the same."],
]);

group("gl5/terms", "PHAK Ch 10", [
  ["Gross weight|actual gross weight|aircraft gross weight|loaded weight", "The airplane’s total weight at a particular moment, including people, baggage and fuel aboard. Burn fuel and gross weight falls. The published maximum remains a limit."],
  ["Station|station number", "A location measured from a manufacturer’s datum. If distances increase aft, a location 12 inches forward of datum is station −12."],
  ["Standard empty weight|Standard empty weight (GAMA)", "Standard airframe, engines and equipment with specified operating fluids, full oil and unusable fuel. Add installed optional equipment to obtain basic empty weight under this convention."],
  ["Licensed empty weight", "An older empty-weight convention often including only undrainable oil. Read the specific equipment list before adding oil or you may omit it or count it twice."],
  ["Maximum weight", "The highest approved weight for the stated operation. The ramp, takeoff and landing limits can differ."],
  ["Fuel load", "Fuel carried for the flight. For loading, add only fuel that the empty-weight record has not already counted."],
  ["Standard weights", "Planning values for converting volume or item counts to weight. Match the type and units. Six pounds per U.S. gallon is a common training value for avgas."],
  ["Delta|Δ", "In a calculation, Δ means a change. For example Δweight is final weight minus initial weight. In radio spelling Delta represents D."],
]);

group("gl5/wbgraph", "PHAK Ch 10", [
  ["Center of gravity limits|CG limits", "Forward and aft boundaries for the loaded balance point. Enter the envelope at the actual weight. The boundaries may change as fuel burns."],
  ["Center of gravity range|CG range", "The usable interval between the forward and aft limits for a given weight and configuration."],
  ["Mean aerodynamic chord|MAC", "A representative wing chord used as a balance reference. A CG at 25 percent MAC lies a quarter chord aft of that chord’s leading edge."],
]);

group("gl5/tochart", "PHAK Ch 11", [
  ["Takeoff distance", "Distance from starting the takeoff to reaching the height specified by the chart, often 50 feet in a trainer. Ground roll stops at liftoff."],
]);

// The performance chart gives the distance required. The airport publishes
// the distances available for each operation and direction.
group("gl5/perf", "AIM 4-3-6", [
  ["Declared distances|declared runway distances|runway distances available", "How much distance counts for each operation in each runway direction. Match the distance you need to the published distance available in the Chart Supplement. Check current NOTAMs. The pavement may be longer."],
  ["Takeoff run available|TORA", "Runway length available for the ground part of takeoff. Check the published figure for your direction. A clearway adds no room for the wheels to roll."],
  ["Takeoff distance available|TODA", "Distance available for takeoff, including the airborne part. It can include a clearway. Count that benefit only if the airplane’s approved data and operating rules allow it."],
  ["Accelerate-stop distance available|ASDA", "Distance available to accelerate and then stop after rejecting a takeoff. A designated stopway can count here. Use the published distance for that runway end."],
]);

group("gl5/tochart", "AIM 4-3-6 · FAA Pilot/Controller Glossary", [
  ["Clearway", "An area beyond the takeoff runway with limits on terrain and obstacle height. It can add to published takeoff distance available for eligible airplanes. It adds no runway for the ground roll."],
  ["Stopway", "An area beyond the takeoff runway prepared for stopping in a rejected takeoff. It can count toward the published accelerate-stop distance available. Leave it out of normal takeoff and landing rolls."],
]);

group("gl5/runway", "PHAK Ch 11, AFH Ch 9", [
  ["Hydroplaning", "Water reduces effective tire contact with pavement, weakening braking and directional control. A damp-looking runway can be misleading."],
  ["Viscous hydroplaning", "On a very smooth surface, a thin film of water can keep the tire from gripping. Watch for rubber deposits near touchdown. This loss of traction can occur well below dynamic hydroplaning speed.", "AFH Ch 9"],
  ["Reverted rubber hydroplaning|steam hydroplaning", "A prolonged locked-wheel skid heats the rubber. On a wet runway the softened rubber can trap steam under the tire, keeping it from gripping even at low speed.", "AFH Ch 9"],
  ["Dynamic hydroplaning", "At speed a wedge of water supports the tire clear of the pavement. Tire pressure and water depth matter. A calculated speed is no promise of traction."],
]);

group("", "14 CFR § 1.2, Part 25 §§ 25.107–25.113", [
  ["VEF|engine failure speed", "Speed at which certification calculations assume failure of the critical engine. Time to recognize the failure and begin rejecting the takeoff is also considered."],
  ["V1|takeoff decision speed", "For applicable aircraft, the latest speed to begin the first stop action within the accelerate-stop distance, also tied to the minimum speed for continuing after the assumed engine failure. Use aircraft-specific data."],
  ["V2|takeoff safety speed", "An engine-out takeoff climb speed for aircraft certified with this requirement. A single-engine trainer’s best-angle and best-rate speeds serve different purposes."],
]);

group("gl5/tochart", "PHAK Ch 11 · 14 CFR 25.109–25.113", [
  ["Accelerate-go distance", "Distance required to accelerate, lose the critical engine at the assumed speed and continue to the specified height and speed. It applies where the airplane’s data provide for that case."],
  ["Accelerate-stop distance", "Distance required to accelerate and then reject the takeoff to a full stop under specified assumptions. Where applicable, compare it with the published accelerate-stop distance available."],
]);

group("gl7/press", "PHAK Ch 12", [
  ["Wind", "Air moving relative to the ground. A westerly wind comes from the west. Face west and it’s a headwind. Turn east and the same wind becomes a tailwind."],
  ["Pressure gradient", "How quickly pressure changes with distance. On the same weather map, crossing several equal-interval isobars in a short distance shows a strong gradient. The resulting force pushes air toward lower pressure."],
  ["Absolute pressure", "Pressure measured up from a perfect vacuum. A gauge referenced to surrounding air instead reads zero at ambient pressure."],
  ["Ambient pressure", "The pressure of the surrounding air, which normally decreases as you climb."],
  ["Ambient temperature", "The temperature of the surrounding air. Sun-heated surfaces can make the air above a ramp very different from the air aloft."],
]);

group("gl7/circ", "PHAK Ch 12, Aviation Weather Handbook", [
  ["Atmosphere|earth's atmosphere", "The gases held around Earth by gravity. Most of the mass is near the surface. Near the top of a high mountain there’s less air pressing down and fewer molecules in each breath."],
  ["Troposphere", "The lowest atmospheric layer. Most water vapor, clouds and weather are here. The temperature usually falls with height, with local exceptions."],
  ["Tropopause", "The boundary between the troposphere and stratosphere. Its height varies with latitude, season and weather. Strong jet streams often run nearby."],
  ["Stratosphere|stratoshere", "The layer above the tropopause. Temperatures generally level off and then increase with height as ozone absorbs ultraviolet light."],
  ["Mesosphere|mesophere", "Above the stratosphere, temperature again generally falls with height. Well above ordinary airplane operations."],
  ["Thermosphere", "Above the mesosphere, the sparse gas absorbs high-energy solar radiation. Ionized regions can affect radio propagation."],
  ["Jet stream", "A relatively narrow ribbon of strong upper-level winds. Large wind changes near its edges can produce turbulence in clear air."],
]);

group("gl7/press", "AWH 25", [
  ["Wind barb|wind staff|wind pennant", "On a surface chart, follow the shaft from the station circle toward the direction the wind comes from, relative to true north. Count 50 kt per flag, 10 per full stroke and 5 per half stroke. One full and one half give 15 kt."],
  ["Station plot|station model|station circle", "A weather observation arranged around a station symbol. Check the legend first. The upper right may give sea-level pressure on a surface analysis or a cloud ceiling on an aviation plot."],
  ["Pressure tendency|pressure trend", "How pressure changes at one point over time. On a general land station plot the signed number shows change in tenths of a millibar over the last three hours. The line shows the pattern."],
]);

group("gl7/local", "PHAK Ch 12", [
  ["Turbulence|rough air", "Irregular air motion that can jolt or roll an airplane. Rising thermals, wind curling behind a ridge and a leading airplane’s wake can all do it. Think about what disturbed the air and where that air will move."],
  ["Valley breeze|daytime upslope wind", "With weak background flow, sunlit slopes can warm more than the valley air. Air flows up the slopes by day and clouds may form near the crest.", "AWH 10"],
  ["Mountain breeze|nighttime downslope wind", "When slopes cool after sunset, denser air can drain downhill and collect in low areas. A different process can drive strong winds across a ridge.", "AWH 10"],
  ["Sea breeze", "When land heats faster than adjacent water, cooler surface air flows inland. A convergence zone can trigger clouds along its leading edge."],
  ["Land breeze", "With land cooler than the water, near-surface flow can reverse and head offshore. It is often weaker than the daytime sea breeze."],
]);

group("gl7/stab", "AWH 12, 13", [
  ["Air parcel|parcel of air", "An imaginary small volume of air followed as it rises or sinks. Comparing its temperature with its surroundings at the same height helps explain buoyancy."],
  ["Environmental lapse rate|ELR", "The actual decrease of surrounding air temperature with height. This can differ from both the standard atmosphere and the rate at which a rising parcel cools."],
  ["Dry adiabatic lapse rate|DALR", "An unsaturated parcel lifted without mixing or heat exchange cools about 3 °C per 1,000 ft. Dry here means below saturation."],
  ["Moist adiabatic lapse rate|saturated adiabatic lapse rate", "How fast a saturated rising parcel cools. Condensation releases heat and offsets some cooling. The rate varies with temperature and pressure."],
  ["Conditional instability|conditionally unstable", "An unsaturated parcel cools faster than the surrounding lapse rate when lifted, but a saturated one cools more slowly. Saturation can change whether a lifted parcel keeps rising."],
  ["Latent heat", "Energy transferred in a change of phase. Evaporating water takes in heat. Condensing vapor releases it, slowing a rising parcel’s cooling.", "AWH 6, 12"],
]);

group("gl7/moist", "PHAK Ch 12", [
  ["Cloud|clouds", "A visible collection of tiny water droplets, ice crystals or both in the air. Water vapor itself is invisible. A rising parcel can cool enough for vapor to condense into droplets you can see."],
  ["Dew point spread|temperature-dew point spread|dewpoint spread|dew point depression", "Air temperature minus dew point. A small spread means high relative humidity and warrants a check for low cloud or fog, especially if the air is cooling.", "AWH 6"],
  ["Saturation", "At saturation, actual vapor pressure equals the saturation vapor pressure and relative humidity is 100%. The temperature minus the dew point then equals zero.", "AWH 6"],
  ["Condensation nuclei|cloud condensation nuclei", "Tiny suspended particles such as salt or dust on which water vapor can condense into cloud droplets."],
  ["Dew", "Liquid water deposited when a surface cools the adjoining air to saturation. A cold wing can be wetter or colder than the reported air temperature suggests."],
]);

group("gl7/cloud", "AWH App A", [
  ["Cumulus|CU|fair weather cumulus", "Separate heaps with distinct edges, often with flat bases. Look for a change from shallow puffs to active vertical growth."],
  ["Cumulonimbus|CB|thunderhead", "A deep convective cloud, often spreading at the top into an anvil. Lightning, hail, severe turbulence, heavy rain and strong outflow can extend well beyond the visible core."],
  ["Stratus|ST cloud", "A low, fairly uniform layer. It can hide a pass and produce drizzle while an airport in the valley stays below it."],
  ["Stratocumulus|SC cloud", "A low layer with rounded elements, patches or rolls. Watch how much of the sky it covers and the height of its base."],
  ["Nimbostratus|NS cloud", "A thick layer that can produce widespread steady rain or snow. Lower ragged fragments can obscure terrain."],
  ["Altostratus|AS cloud", "A gray or bluish sheet, usually based at middle levels. The sun can look like a dim disk. Watch for thickening, lowering and precipitation."],
  ["Altocumulus|AC cloud", "Middle-level patches or rolls of rounded cloud. Look for little turrets growing from a shared base, a clue to instability aloft."],
  ["Castellanus|altocumulus castellanus|ACCAS", "A line of turrets growing from a shared base, like the top of a castle wall. This can mark instability above the surface."],
  ["Fractus|scud clouds", "Ragged fragments of stratus or cumulus that can change shape quickly and hide rising ground beneath a higher layer."],
  ["Cirrus|CI cloud", "High, wispy ice crystal clouds. Thin strands can stretch in strong winds aloft."],
  ["Cirrostratus|CS cloud", "A high, translucent veil of ice crystals that can produce a halo around the sun or moon. Watch for a spreading, thickening layer."],
  ["Cirrocumulus|CC cloud", "High patches of small ripples or grains with little obvious shading. The elements look smaller than those in altocumulus."],
]);

group("gl7/fog", "PHAK Ch 12", [
  ["Fog|FG|METAR FG", "Water droplets or ice crystals obscure the view near the ground. In a U.S. METAR, FG alone means fog has reduced visibility below 5/8 statute mile. A shallow layer can still look clear from above.", "AWH 18, 24"],
  ["Advection fog", "Moist air moves over a colder surface and cools to saturation. It can arrive with wind and persist after sunrise."],
]);

group("gl7/fog", "AWH Ch 18", [
  ["Slant range visibility|slant visibility", "How far you can see at an angle toward the ground. A thin fog layer can hide a runway on final even when the view straight down is good.", "AWH 18, 24"],
  ["Radiation fog|ground fog", "The ground loses heat under a clear sky and cools the air beside it to saturation. Light winds and low ground favor this overnight process."],
  ["Upslope fog", "Moist air moves up rising terrain, expands and cools to saturation. The pass can be obscured even with a clear valley below."],
  ["Steam fog|sea smoke", "Moisture evaporating from relatively warm water mixes into much colder air and condenses into shallow wisps."],
  ["Frontal fog|precipitation fog|rain fog", "Precipitation evaporates into cooler air below the front. The added moisture can bring that air to saturation."],
  ["Ice fog", "Tiny suspended ice crystals obscure visibility in extremely cold air. Freezing fog has liquid drops instead."],
  ["Freezing fog|FZFG", "Fog containing supercooled liquid droplets. The drops can freeze on impact with the aircraft. Look for FZFG in a METAR."],
]);

group("gl7/mass", "AWH 11", [
  ["Continental Arctic|cA air mass", "Very cold, dry air from high latitudes, most common in winter. Warm water can change it rapidly from below."],
  ["Continental polar|cP air mass", "Cold, dry air originating over high-latitude land. It can pick up heat and moisture crossing open lakes."],
  ["Maritime polar|mP air mass", "Cool, moist air from higher-latitude waters. Cloud and precipitation depend on the surfaces and lift encountered on the way."],
  ["Continental tropical|cT air mass", "Hot, dry air associated with desert regions. Heating from below can bring bumps even when there is too little moisture to form clouds."],
  ["Maritime tropical|mT air mass", "Warm, moist air originating over tropical waters. Cooling from below can produce fog, while lifting can build deep clouds in unstable air."],
  ["Lake-effect snow|lake effect|lake snow", "Cold air crossing warmer open water takes up heat and moisture. Snow showers can develop in narrow bands downwind of the lake."],
  ["Air mass", "An extensive body of air with broadly similar temperature and moisture at a given level. Moving over a new surface changes it from below."],
]);

group("gl7/front", "PHAK Ch 12", [
  ["Cold front", "Advancing colder air replaces warmer air near the surface. Expect a wind shift. As the front lifts moist, unstable air, showers or thunderstorms can form along or ahead of it."],
  ["Warm front", "Advancing warmer air ascends over retreating colder air. A broad region of lowering clouds, precipitation and poor visibility can arrive before the surface front."],
]);

group("gl7/precip", "PHAK Ch 12, Aviation Weather Handbook", [
  ["Rain|RA|METAR RA", "Liquid drops falling from a cloud. In a METAR, RA means rain, −RA light rain and +RA heavy rain. Water on the windshield can hide the runway even before visibility ahead gets very low.", "AWH 14, 24"],
  ["Snow|SN|METAR SN", "Ice crystals falling singly or in flakes. In a METAR, SN means snow. Visibility can change quickly as a band of snow crosses the airport.", "AWH 14, 24"],
  ["Haze|HZ|METAR HZ", "Tiny dry particles scatter light and wash out contrast. A METAR may show HZ. Looking toward a low sun, you can lose sight of a ridge long before you reach it.", "AWH 18, 24"],
  ["Rain showers|SHRA|METAR SHRA", "Rain falling from convective clouds. Look for SHRA in a METAR. Even a small shower can cause abrupt changes in visibility.", "AWH 14, 24"],
  ["Precipitation", "Water in liquid or solid form falling from clouds. If it evaporates before reaching the surface it can still cool the air and drive downdrafts."],
  ["Drizzle|DZ", "Closely spaced tiny falling drops, typically under 0.02 inch across. Often falls from low stratus. Visibility can be surprisingly poor."],
  ["Freezing drizzle|FZDZ", "Small supercooled liquid drops of drizzle freeze on impact. They can form entirely within a subfreezing cloud.", "AWH 20, 24"],
  ["Freezing rain|FZRA", "Supercooled raindrops freeze on impact and can build ice rapidly. Check for a warm layer above subfreezing air near the surface.", "AWH 14, 20, 24"],
  ["Ice pellets|sleet|PL", "At the surface, these small pellets can indicate melted or partly melted snow has refrozen in a cold layer. There may be serious icing higher up.", "AWH 14, 20, 24"],
  ["Hail|hailstone|GR", "Lumps of ice grow in thunderstorm updrafts as supercooled drops freeze onto them. Hail can travel miles beyond the cloud.", "AWH 14, 22, 24"],
  ["Supercooled water droplets|supercooled liquid water", "Drops remain liquid below freezing. They can freeze on impact with airframe surfaces, changing the wing’s shape."],
  ["Prevailing visibility", "A human observer reports the greatest distance visible across at least half the horizon. The clear sectors can be separate. An automated station uses sensors. Check visibility toward your approach.", "AWH 24 · AIM 7-1"],
]);

group("gl7/ts", "PHAK Ch 12, AWH 22", [
  ["Thunderstorm|thunderstorms|electrical storm|TS|METAR TS", "A convective storm with lightning and thunder. Moisture, instability and lift support its development. Turbulence, hail and outflow can reach beyond the visible rain."],
  ["Lightning", "A sudden electrical discharge within a cloud, between clouds or between a cloud and the ground. A flash inside a cloud can reveal thunderstorm activity even when the rain shaft is hidden."],
  ["Thunderstorm life cycle|stages of a thunderstorm|cumulus stage|mature stage|dissipating stage", "In the cumulus stage an updraft builds the cloud. In the mature stage, precipitation and downdrafts join the updraft. In the dissipating stage downdrafts dominate. Outflow can still cross your runway."],
  ["Embedded thunderstorm|embedded cell", "A thunderstorm hidden by other cloud layers. Visual avoidance may be impossible. Stay well clear of the area."],
  ["Tornado|tornadic circulation", "A violently rotating column of air extending from the base of a convective cloud to the ground. The funnel may be hidden or incomplete."],
  ["Convective weather", "Weather driven by vertical air movement, from thermals to thunderstorms. Rapid vertical development can signal strong turbulence, lightning, hail and outflow."],
  ["St. Elmo’s fire|Saint Elmos fire", "A glow from an intense electric field near points such as propeller tips or antennas. It signals an electrically charged environment."],
]);

group("gl7/ice", "AWH 20 · PHAK Ch 12", [
  ["Icing|aircraft icing|in flight icing", "Ice forming on an airplane or in one of its systems. Supercooled droplets can freeze on a wing and change its shape. Ice can also form inside a carburetor in clear air.", "PHAK Ch 7, 12 · AC 91-74B"],
  ["Structural icing|airframe icing", "Ice on exposed surfaces such as the wings, tail or windshield. By changing the wing’s shape it can raise stall speed and add drag long before its weight becomes a concern.", "AWH 20 · PHAK Ch 12"],
]);

group("wx3/mech", "PHAK Ch 12 · Aviation Weather Handbook", [
  ["Mechanical turbulence|obstacle turbulence", "Disturbed air where wind passes trees, buildings or terrain. A smooth headwind can become bumpy on short final downwind of a row of hangars."],
]);

group("gl8/brief", "PHAK Ch 12, 13", [
  ["Weather|aviation weather", "The state of the atmosphere at a place and time. A flight crosses several places and times. Compare observations with forecasts for the route and the hour you expect to arrive."],
]);

group("gl8/metar", "AWH 24, AIM 7-1", [
  ["Wind direction|reported wind direction|METAR wind|wind group|METAR wind direction", "The direction wind comes from. In a U.S. METAR, 27012KT means wind from 270° true at 12 knots. A tower reports wind relative to magnetic north for runway use.", "AIM 7-1 · FAA Safety Briefing Mar/Apr 2024"],
  ["Gust|wind gust|gusts|gusting", "A brief increase in wind speed. In 27012G20KT, 12 kt is the average and 20 kt is the gust. The U.S. METAR test looks for at least 10 kt between a peak and a lull. The difference from the average can be smaller.", "AWH 24 · NOAA Aviation Weather Center, METAR"],
  ["Calm wind|00000KT|wind calm|calm winds", "In a METAR, 00000KT reports calm at the station. The wind aloft may be quite different. Check for a change in speed or direction on climb or descent."],
  ["AUTO|automatic report|automated observation", "After the time in a METAR or SPECI, AUTO means a fully automatic observation without human intervention. COR flags a correction."],
  ["METAR correction|COR|METAR COR|corrected METAR", "COR identifies a correction to an observation. Check the observation time. A corrected report may still describe weather from earlier in the hour."],
  ["AO1 and AO2|AO1|AO2|precipitation discriminator", "Weather station equipment. AO2 indicates a sensor that distinguishes liquid from frozen precipitation. AO1 indicates a station without it. Look after RMK."],
  ["CLR|clear below 12000|clear below 12000 feet", "In a U.S. automated METAR, no cloud layer was detected through 12,000 ft above the station. Higher clouds and clouds away from the sensor may still be present."],
  ["SKC|clear sky|sky clear|SKC vs CLR|CLR vs SKC", "A human observer reports a clear sky. In a U.S. automated METAR, CLR covers only what the sensor detected through 12,000 ft above the station."],
  ["Mist|BR|METAR BR|fog vs mist|BR vs FG", "Tiny water droplets reduce visibility. In a U.S. METAR, 3SM BR means 3 statute miles in mist. When visibility drops below 5/8 mile because of the droplets, look for FG, fog."],
  ["Vicinity weather|VC|VCSH|VCTS|showers in the vicinity|thunderstorms in the vicinity", "In a U.S. METAR, VC marks weather 5 to 10 statute miles from the observation point. VCSH means nearby showers and VCTS nearby thunderstorms. A dry runway can be close to severe weather."],
  ["METAR remarks|RMK|RAB35|rain began|rain ended|RAE45", "After RMK you may find the timing of events. RAB35 means rain began 35 minutes past the hour. RAE45 marks its end at minute 45."],
  ["Variable wind direction|wind varies|VRB|190V270", "The group 190V270 after a METAR wind gives the range of directions in degrees true. VRB in place of a direction means variable."],
]);

group("gl8/taf", "AWH 27, AIM 7-1", [
  ["TAF amendment|amended forecast|TAF AMD|AMD", "AMD identifies an amended forecast. Update the plan from the newer issue and check the period it covers."],
  ["FM group|TAF from group|FM111500|FM|TAF FM|from group", "A full replacement for the prevailing forecast starting at a particular minute. FM111500 means from 1500 UTC on day 11. Read the new wind, visibility, weather and clouds together."],
  ["TEMPO|temporary fluctuation|temporary conditions", "Temporary changes to the prevailing forecast. In an NWS TAF, each episode lasts up to an hour. Together they fill less than half the window. If TEMPO changes only visibility and weather, keep the prevailing wind and clouds.", "NWSI 10-813, App B § 2.9.3"],
  ["PROB30|probability forecast|TAF PROB30", "A 30% chance of the listed event within the forecast window. For a three-hour window you still don’t know how long it might last. Allow for it to overlap your arrival.", "NWSI 10-813, App B § 2.9.4"],
  ["PROB40", "A 40% chance of the listed weather during this window. It appears in some older FAA figures and foreign forecasts. Today’s NWS terminal forecasts use only PROB30 for probability.", "FAA-CT-8080-2H Fig 15 · NWSI 10-813, App B § 2.9.4"],
  ["BECMG|becoming group", "Conditions are expected to change during this period. You may see this group in FAA figures or foreign forecasts. U.S. National Weather Service TAFs use FM for prevailing changes."],
  ["P6SM|visibility greater than 6 miles", "More than six statute miles of prevailing visibility in a U.S. terminal forecast. Read the cloud groups separately for the ceiling."],
]);

group("gl8/fb", "AWH 27", [
  ["FB winds|FD winds|winds aloft coding|decode winds aloft|winds aloft codes", "A legacy coded forecast, discontinued in November 2026 and still used in test preparation. Read the wind in pairs. In 2321 the wind is from 230° true at 21 kt. Check for 9900 first. For a first pair of 51–86, subtract 50 there and add 100 kt to the second pair. So 7319 gives 230° at 119 kt.", "AWH 27.2.1"],
  ["9900|light and variable|light variable winds", "Light and variable, under 5 kt in the legacy FB winds aloft table. A blank was different. It could mean the forecast level was too close to the station elevation for winds to be given.", "AWH 27.2.1"],
]);


group("gl8/sources", "FAA Flight Service, NOAA Aviation Weather Center", [
  ["Area forecast|FA", "A broad regional aviation forecast. In the contiguous U.S. the old text FA was retired in 2017. Use current graphical forecasts and advisories for the route, with region-specific products elsewhere."],
  ["DUATS|Direct User Access Terminal System", "A retired U.S. online briefing and filing service. Use current Flight Service and aviation weather resources."],
  ["HIWAS|Hazardous Inflight Weather Advisory Service|Hazardous in-flight weather advisory", "A former continuous hazard broadcast over selected navigation stations in the contiguous U.S. Plan for current Flight Service and other available updates instead."],
  ["TWEB|Transcribed Weather Broadcast|Transcribed Weather Broadcast (TWEB) (Alaska only)", "A former recorded route-weather broadcast. U.S. service has ended. Check current Alaska weather and Flight Service sources."],
  ["TIBS|Telephone Information Briefing Service", "A former system of recorded telephone briefings. Use a current briefing source and verify that it covers the actual route, altitude and flight times."],
  ["Weather depiction chart", "A legacy summary of broad flight categories. Current U.S. tools include graphical station observations and the Graphical Forecasts for Aviation. Check raw observations along the route."],
  ["Radar summary chart", "An older national radar summary. Use current imagery and advisories and account for the time the radar actually scanned each part of a mosaic."],
  ["Radar weather report|SD", "A legacy coded summary of radar echoes. A modern radar display also needs interpretation. Clear-looking space can reflect weak coverage."],
]);

group("gl8/fb", "Aviation Weather Handbook", [
  ["Winds and temperature aloft forecast|winds and temperatures aloft|FB|FD", "Predicted winds and temperatures for specified levels and times. Use the GFA map or planning software. The coded FB (formerly FD) table ended in November 2026. Winds are from true directions. Match the altitude and time before planning drift or fuel."],
]);


group("gl10/overview", "PHAK Ch 15 · AIM 3", [
  ["Airspace|airspace class|airspace classification", "A volume of sky with horizontal and vertical boundaries. In the U.S. the class you are in affects communication, clearance, equipment and weather requirements. Check both your position and altitude."],
]);

group("gl4/kinds", "PHAK Ch 14 · FAA Pilot/Controller Glossary", [
  ["Airport|airfield", "A place used for takeoffs and landings. It may have paved runways, grass strips or even a water landing area. Check the airport information for surfaces and services before you plan a visit."],
  ["Airport elevation|field elevation", "Height of the highest point on the airport’s usable runways above mean sea level. An individual runway threshold can be lower."],
]);

group("ap1/num", "AIM 2-3 · FAA Pilot/Controller Glossary", [
  ["Runway", "A strip prepared for aircraft to take off and land. Runways 9 and 27 can be the same strip. The numbers tell you which way you’re using it."],
  ["Runway number|runway designator|runway designation|runway numbers", "The number identifies a runway end. It usually comes from the runway’s magnetic direction rounded to the nearest ten degrees, with the last zero dropped. A direction of 273° gives Runway 27."],
  ["Runway heading", "The magnetic direction along the extended runway centerline. If Runway 27 actually points 273°, an instruction to fly runway heading means fly 273° without adding a wind correction."],
]);

group("ap2/types", "AIM 2-3", [
  ["Runway markings|runway markings and signs", "Painted clues to the runway’s identity, edges and landing area. Centerline stripes and runway numbers are white on a paved civil runway. Look for extra markings as the approach capability changes."],
  ["Runway centerline|runway centreline|runway center line", "The line halfway between the runway edges, running the length of the strip. A dashed white stripe marks it on a marked paved runway."],
]);

group("ap2/disp", "AIM 2-3 · FAA Pilot/Controller Glossary", [
  ["Threshold|runway threshold|landing threshold", "The start of the part you may land on from that direction. With a displaced threshold, there can be pavement and white arrows before you reach the landing area."],
]);

group("ap3/twy", "AIM 2-3", [
  ["Taxiway|taxi way", "A route for aircraft moving on the ground between areas such as the ramp and runway. A continuous yellow line normally marks its center. Following it can lead you to a runway holding position."],
]);

group("ap3/hold", "AIM 2-3, 4-3 · FAA Pilot/Controller Glossary", [
  ["Hold short|hold short line|runway hold line", "Stop before the specified boundary. Approaching a runway from the solid side of its holding position marking, keep the entire airplane behind the lines until authorized to proceed at a towered airport."],
]);

group("gl4/legs", "PHAK Ch 14", [
  ["Final approach|final leg", "In an airport traffic pattern, the leg aligned with the landing runway and leading to touchdown. On instrument procedures it has a defined segment."],
]);

group("fl8/normal", "AFH Ch 6", [
  ["Takeoff|take off|normal takeoff", "The transition from rolling on the ground to climbing away. The takeoff roll builds speed, the airplane lifts off, then the initial climb takes it clear of the runway environment."],
  ["Rejected takeoff|aborted takeoff|abort takeoff|rejecting takeoff|takeoff abort|RTO", "Stopping the takeoff while still on the runway. Brief the reasons to stop before you roll. Poor acceleration, an abnormal engine indication or a runway conflict can call for prompt action."],
  ["Rotation|rotate|takeoff rotation", "Raising the nose to the takeoff attitude. Rotation changes pitch and angle of attack. An airplane can have its nosewheel up with both main wheels still rolling."],
  ["Liftoff|lift off", "The moment the airplane leaves the surface. Watch the main wheels. In a normal 172 takeoff, the nosewheel can leave the pavement before liftoff."],
]);

group("fl8/short", "AFH Ch 6, 9", [
  ["Short-field takeoff|short field departure", "A takeoff with limited distance or an obstacle to clear. Use the airplane’s published configuration and speeds. Check the total distance to clear the obstacle as well as the ground roll."],
  ["Short-field landing", "A landing where stopping room is limited. A stable approach at the published speed helps you touch down on target. Extra speed can use runway twice, first in the float and then in the roll."],
]);

group("fl8/soft", "AFH Ch 6, 9", [
  ["Soft-field takeoff|soft field departure", "On a soft or rough surface, transfer weight from the wheels to the wings early. The airplane may lift off before it can climb away. Accelerate in ground effect to the speed the procedure calls for."],
  ["Soft-field landing", "A landing on a surface where the wheels can sink or snag. In a tricycle airplane, aim for a gentle main-wheel touchdown with no drift. Keep the nosewheel light as you slow."],
]);

group("fl8/stab", "AFH Ch 9", [
  ["Landing|normal landing", "The transition from flight to rolling on the surface. A normal approach leads into a roundout, touchdown and rollout. Keep flying the controls as the airplane slows."],
  ["Stabilized approach|stable approach|stabilised approach", "An approach on the desired path, at the planned speed, in landing configuration and needing only small corrections. If you can’t establish or maintain it, go around."],
  ["Roundout|round out|flare|landing flare", "The gradual change in pitch just above the runway that makes the flight path shallower and reduces the descent rate before touchdown."],
  ["Touchdown|touch down", "The moment the airplane contacts the surface. In a normal 172 landing, the main wheels touch first. Keep controlling pitch as the nose comes down."],
  ["Landing roll|rollout|roll out|after landing roll", "The part on the ground from touchdown until the airplane can stop or turn off. As speed falls, the controls become less effective and wind correction still matters."],
]);

group("fl8/xwind", "AFH Ch 6, 9", [
  ["Crosswind landing|landing in a crosswind", "Landing with wind blowing across the runway. In the wing-low method, bank into the wind to arrest drift and use rudder to align the airplane with the runway. The upwind main wheel can touch first."],
  ["Crosswind takeoff|takeoff in a crosswind", "Taking off with wind across the runway. Start with aileron into the wind and use rudder to track the centerline. As airflow builds, adjust the controls to keep the upwind wing from rising."],
]);

group("gl5/perf", "PHAK Ch 11 · AFH Ch 6, 9", [
  ["Ground roll", "The distance traveled on the surface. On takeoff it ends at liftoff. On a landing performance chart it begins at touchdown. A distance measured over a 50-foot obstacle also includes travel through the air."],
  ["Landing distance", "How much runway a landing needs under specified conditions. Check the chart’s start point. A figure from 50 feet above the surface includes the approach to touchdown as well as the ground roll."],
]);

group("fl4/dec", "AFH Ch 9", [
  ["Bounced landing|bounce|bouncing during touchdown", "The airplane returns to the air after touchdown. A sharp impact on the main wheels can let the tail drop, briefly increasing the wing’s angle of attack and lift. A severe bounce calls for an immediate go-around."],
  ["Porpoising|porpoise|nosewheel bounce", "Repeated nose-up and nose-down swings during landing, often following a nosewheel-first impact. Mistimed corrections can make the swings grow and damage the nose gear. Go around immediately if severe or getting worse."],
  ["Go-around|go around|rejected landing", "Ending an approach or landing attempt and flying a controlled transition to a climb. It can start even after the wheels touch. Use the procedure for the airplane."],
  ["Landing expectancy", "The assumption that an approach will end in a landing. It can delay a go-around even when speed, alignment or runway conditions have changed."],
]);

group("fl3/spin", "PHAK Ch 5", [
  ["Spin", "A stalled airplane autorotates with yaw and unequal wing stall. At low altitude prevention matters because recovery consumes height. Use the approved aircraft procedure."],
]);

group("gl10/overview", "PHAK Ch 15, AIM 3-2", [
  ["National Airspace System|NAS", "U.S. airspace and the people, rules, equipment, services and facilities that make it usable. An airport diagram and a Center frequency describe different parts of the same system."],
]);



group("gl4/radar", "PHAK Ch 14, AIM 4-1", [
  ["Transponder code|squawk code", "Four digits, each from 0 through 7, sent in a transponder reply. Many VFR airplanes share code 1200 in the U.S. Set the assigned code when given one. A code alone grants no airspace clearance."],
]);

group("gl4/radar", "AIM 4-1, FAA Pilot/Controller Glossary", [
  ["Radar", "A radio system used to locate targets. Primary radar uses reflections. Secondary surveillance relies on a transponder reply."],
  ["Secondary surveillance radar|SSR", "A ground interrogator requests replies from aircraft transponders. Traffic with no working transponder may be absent from that source."],
  ["Radar services", "ATC services such as identification, traffic advisories, vectoring or separation. What is available depends on airspace, operation and workload."],
  ["Airport surveillance radar|ASR", "Terminal radar used to locate and follow aircraft around an airport. The same abbreviation on an approach can refer to a surveillance radar approach."],
  ["Air route surveillance radar|ARSR", "A longer-range radar used to track en route traffic over broad areas."],
  ["Airport surface detection equipment|ASDE", "Surveillance equipment helps controllers locate aircraft and vehicles on the airport surface, including in poor visibility. It cannot guarantee every conflict is seen."],
  ["Air route traffic control center|ARTCC|Center", "An ATC facility covering a large en route area divided into sectors. Center may provide VFR flight following when workload permits."],
  ["Vectoring|radar vector", "ATC assigns a heading for navigation or spacing. If a VFR vector would take you into cloud, advise ATC immediately and obtain a safe alternative."],
  ["Traffic information service|TIS", "A ground-based traffic uplink to suitably equipped aircraft in coverage. Coverage and target detection are limited. TIS-B is a different broadcast service."],
  ["Traffic alert and collision avoidance system|TCAS|Traffic Alert Collision Avoidance System|Traffic Alert Collision Avoidance System (TCAS)", "Airborne equipment uses transponder replies to warn of threats. TCAS II can also issue resolution advisories. A general traffic display may do much less."],
]);

group("gl4/tower", "FAA Pilot/Controller Glossary, AIM 4", [
  ["Control tower|tower|airport traffic control tower|air traffic control tower|ATCT", "The local facility that directs traffic on the airport’s movement areas and nearby. Check its hours. An airport can have a tower building and operate as non-towered when the tower is closed."],
  ["Clearance|ATC clearance", "ATC authorization for a specific operation under stated conditions. A taxi instruction to a runway gives no authority to enter that runway."],
  ["Clearance delivery", "A position that issues departure clearances and, at some airports, VFR departure instructions. Check the airport information before calling."],
  ["Flight strips|flight progress strips", "Paper or electronic records controllers use to track and coordinate flight details, instructions and changes."],
]);

group("ap1/prep", "PHAK Ch 14, AIM 2-3", [
  ["Airport diagram", "A plan of movement areas, taxiways, runway geometry and key features. Trace your route and hold points before moving and check closures separately."],
]);

group("ap3/hold", "AIM 2-3", [
  ["ILS critical area|critical areas", "A protected area near instrument landing system antennas. An aircraft or vehicle in it can bend the guidance signal. Recognize the ladder marking and honor an instruction to hold short."],
]);

group("ap5/rwy", "AIM 2-1", [
  ["Touchdown zone lights|TDZL", "Rows of short white light bars on both sides of the centerline beyond the landing threshold on equipped runways."],
  ["Taxiway lights", "Blue edge lights and green centerline lights identify taxiways where installed. Locate the hold line before following lights onto a runway."],
  ["Taxiway turnoff lights|taxiway centerline lead-off lights", "A lighted path toward a runway exit. Where installed, alternating green and yellow lead-off lights mark the transition through the protected area."],
  ["Sequenced flashing lights|rabbit|the rabbit|rabbit, the", "Flashes in succession along an approach lighting system give the impression of a light moving toward the threshold."],
]);

group("ap6/seg", "AIM 2-3, 4-3", [
  ["Wind direction indicators|wind cone|wind tee", "The wide end of a windsock and the crossbar of a freely moving wind tee face into the wind. Where both are installed, the tee may be set manually for the runway in use. Check the sock for the wind.", "AIM 4-3-4"],
]);

group("gl14/charts", "PHAK Ch 16, FAA Chart Users’ Guide", [
  ["Aeronautical chart", "A map made for navigation, showing selected terrain, obstacles, airspace, airports and other features. Check scale, effective dates, legend and changes."],
  ["Sectional aeronautical chart|sectional chart|sectional aeronautical charts", "A U.S. VFR chart at 1 to 500,000. Use its scale, symbols and airspace boundaries when planning, then check current notices."],
  ["Compass rose", "A ring of direction markings. Around a charted VOR it usually references that station’s magnetic orientation. Check orientation before measuring."],
  ["NAVAID|navigation aid", "A facility or system that supplies navigational information. Check identification, service status and usable coverage before relying on it."],
  ["Airway|federal airways", "A designated route through airspace defined by navigation facilities or waypoints. A charted line does not itself authorize entry into surrounding airspace."],
]);

group("gl14/latlong", "PHAK Ch 16", [
  ["Great circle route", "The shortest path between two points on a spherical Earth follows the shorter arc of a great circle. Its true course generally changes along the way."],
  ["True north|geographic north|TN", "The direction along a meridian toward the geographic North Pole. Measure a course from a longitude line on the chart and you start with a true course."],
  ["Magnetic north|MN", "The north direction set by the local magnetic field. The angle between that direction and true north is variation. The compass in the airplane can have its own additional error, deviation."],
]);

group("gl14/wind", "PHAK Ch 16", [
  ["True course|TC", "The direction you plan to travel over the ground, measured clockwise from true north. With a crosswind, your nose may need to point to one side of that course."],
  ["Wind triangle", "A drawing that adds the airplane’s velocity through the air to the wind’s velocity over the ground. The resulting arrow gives track and groundspeed. Change the wind and the same heading takes you somewhere else."],
  ["Vector", "An arrow with direction and magnitude. Adding the wind vector to velocity through the air gives velocity over the ground. In ATC speech, a vector is an assigned heading."],
  ["Tracking", "Holding a desired path over the ground, correcting heading for wind. Pointing at the destination without correcting can produce a curved track."],
]);

group("gl14/calc", "PHAK Ch 16", [
  ["Knot|knots|kt|kts", "One nautical mile per hour. At 90 knots groundspeed, 30 nautical miles takes 20 minutes."],
]);

group("gl14/plan", "PHAK Ch 16", [
  ["Alternate airport|diversion airport", "An airport selected as a possible backup. Check weather, services, runway, restrictions and fuel to reach it. IFR alternate filing rules are a separate consideration."],
]);

group("rc1/call", "AIM 4-1-9, 5-3 · PHAK Ch 16", [
  ["Position report", "A report of where and when you were at a point, with altitude and estimates or intentions as appropriate. Report the actual position and distinguish it from the next estimate."],
]);

group("gl14/vor", "PHAK Ch 16, AIM 1-1", [
  ["Zone of confusion|VOR zone of confusion", "Near station passage the VOR indication becomes very sensitive and can be unreliable. Maintain a sensible heading and confirm passage before correcting."],
  ["Standard service volume|SSV", "A published range and altitude region for expected navigation signal service. Terrain, outages and the type of facility affect usability."],
  ["Propeller/rotor modulation error", "Certain blade speeds can disturb a received VOR signal, making the needle tremble. Cross-check before acting on an erratic indication."],
  ["Magnetic bearing|MB", "Direction of a line to or from a point measured clockwise from magnetic north. Specify which way along the line."],
  ["Relative bearing|RB", "Direction to a target measured clockwise from the nose. An object directly off the right wing is at 090° relative, whatever the aircraft heading."],
  ["Relative bearing indicator|RBI", "A fixed-card display showing direction to a station relative to the nose. Add relative bearing to magnetic heading and wrap through 360° for magnetic bearing to the station."],
  ["Goniometer", "A device measuring angle. In a radio direction finder it can combine antenna signals to determine the bearing to a transmitter."],
]);

group("gl14/gps", "PHAK Ch 16, AIM 1-1", [
  ["Absolute accuracy", "How close a reported position is to the actual position in a fixed coordinate system. Two displays agreeing can still share the same error."],
  ["Global navigation satellite system|GNSS", "The family of satellite navigation systems, including GPS. Two displays using the same receiver share its faults."],
  ["Almanac data|GPS almanac", "Coarse orbit and status information about the satellite constellation. It helps a receiver find likely satellites."],
  ["Satellite ephemeris data|ephemeris", "Precise, time-specific orbit information for a satellite. The receiver uses it to calculate where that satellite was when its signal left."],
  ["Ranging signals", "Timed signals used to estimate distance to satellites. Clock and propagation errors affect the answer."],
  ["Atmospheric propagation delay", "The atmosphere changes a navigation signal’s travel time. A tiny timing error can become a significant range error."],
  ["Differential GPS|DGPS|Differential Global Positioning System|Differential Global Positioning System (DGPS)", "Receivers at known sites estimate signal errors and send corrections to nearby users. Improvement depends on compatible, current corrections."],
  ["Selective availability|selective availability (SA)|GPS SA", "A former U.S. policy of deliberately reducing civilian GPS accuracy. It ended in 2000. Interference, receiver faults and other errors can still affect a position."],
  ["Baro-aiding", "Some GPS integrity checks can use pressure altitude as an extra input. Confirm the equipment’s installation and use the required setting."],
  ["Waypoint", "A geographic position used to define a route. Check the selected point on a chart, particularly for similar names."],
  ["User-defined waypoint|user-defined waypoints", "A point entered by the pilot. Verify coordinates, hemisphere, units, location and obstacles independently before navigating to it."],
  ["Required navigation performance|RNP", "Area navigation with onboard monitoring and alerting of navigation performance. A moving map alone does not establish RNP capability."],
  ["Local area augmentation system|LAAS", "Older U.S. name for ground-based augmentation, GBAS. Local equipment provides satellite corrections and integrity information."],
  ["GBAS landing system|GLS|Global landing system|Global landing system (GLS)", "An approach system using ground-based satellite augmentation for lateral and vertical guidance. The standard term is GBAS landing system."],
]);

group("", "PHAK Glossary, AIM 1-1", [
  ["GPS Approach Overlay Program", "A historical U.S. program permitting approved GPS use on certain existing nonprecision procedures. Use current charted procedures and approvals."],
  ["Inertial navigation system|INS", "Gyros and accelerometers provide position estimates starting from an initialized location. Errors can grow over time without an independent update."],
  ["Strapdown system", "Inertial sensors are fixed to the airframe. A computer transforms their measurements to the required navigation reference frame."],
]);

group("fl11/cp", "PHAK Ch 8, Instrument Flying Handbook", [
  ["Attitude instrument flying", "Control by reference to flight instruments. For a VFR pilot, instrument practice builds emergency skills. It does not authorize flight into instrument conditions."],
  ["Fundamental skills", "Cycle through cross-checking, interpreting the indications and controlling the airplane. Keep sampling performance after the correction."],
  ["Primary and supporting", "An alternative scan technique. Identify which indication best measures each objective for this maneuver and use other indications to confirm it."],
  ["Direct indication", "An instrument shows the quantity you want to know, such as bank on a working attitude indicator."],
  ["Indirect indication", "A related quantity suggests what is changing. Falling airspeed at steady power may support a climb indication. Cross-check before acting."],
  ["Trend", "The direction and rate at which an indication is changing. A climb passing 2,950 feet calls for different action than a descent through the same altitude."],
  ["Overcontrolling", "Corrections are too large, frequent or late, often producing oscillations. Release excess grip, set a small correction and watch its effect."],
]);

group("fl11/man", "Instrument Flying Handbook", [
  ["Flight patterns", "In instrument practice, linked changes in heading, time and altitude that develop scan and control. The airport traffic pattern is a different use of the term."],
  ["Overpower", "Temporarily using more than the final required power to hasten acceleration. Observe all limits and reset as the target approaches."],
  ["Underpower", "Temporarily using less than the eventual steady power to slow sooner. Monitor speed, pitch and altitude together."],
]);

group("fl11/ua", "PHAK Ch 17, Instrument Flying Handbook", [
  ["Unusual attitude", "An unintended attitude outside normal maneuvering, often after distraction or disorientation. Recovery depends on reliable indications and the actual condition."],
]);

group("gl13/aihi", "PHAK Ch 8", [
  ["Electronic flight display|EFD", "A screen that presents flight information from sensors and computers. A reversionary display may still depend on the failed source."],
  ["Attitude director indicator|ADI", "An attitude display with flight director commands superimposed. Distinguish the current airplane symbol from the commanded attitude."],
  ["Head-up display|HUD", "Projects flight information into the pilot’s forward view. A symbol can still distract from real hazards outside."],
  ["Slaved compass|remote indicating compass", "Uses a remote magnetic sensor to correct a stabilized heading display. A magnetic disturbance can still affect it."],
]);

group("gl16/auto", "PHAK Ch 2, 8", [
  ["Flight director indicator|FDI", "Shows guidance commands for a selected mode. Verify what is active, what is armed and whether the autopilot or the pilot is flying the commands."],
  ["Flight management system|FMS", "An integrated computer system that manages a route and may calculate performance and send guidance. Check the active leg on an independent source."],
  ["Control display unit|CDU", "A common interface used to enter or review flight-management data. A correct-looking screen does not validate a waypoint’s location."],
]);

group("gl15/equip", "PHAK Ch 17, FAA Pilot/Controller Glossary", [
  ["Ground proximity warning system|GPWS|GWPS", "Uses information such as radio height, closure rate and aircraft configuration to warn of hazardous proximity to terrain."],
  ["Terrain awareness and warning system|TAWS", "Can compare projected flight path and position with a terrain database to give advance warning. Coverage, correct inputs and prompt response matter."],
  ["Radio or radar altimeter|radio altimeter|radar altimeter", "Times radio energy reflected by the surface beneath the airplane to measure height above it. The reading can change rapidly over uneven terrain."],
]);

group("gl2/airframe", "PHAK Ch 7", [
  ["Pneumatic", "Using pressurized air or a pressure difference to do work, as in some deicing boots."],
  ["Main gear|main landing gear|main wheels|main wheel|mains", "The landing gear that carries most of the airplane’s weight on the ground. In the 172S, two spring steel legs support the main wheels just behind the center of gravity.", "PHAK Ch 7 · C172S POH Sec 7"],
  ["Nose gear|nose landing gear|nosegear", "The forward gear assembly on a tricycle airplane. The 172S nosewheel can turn for steering while its strut moves up and down over a bump.", "C172S POH Sec 7"],
  ["Nosewheel steering|nose gear steering", "Turning the nosewheel to guide the airplane on the ground. In the 172S a spring connects the pedals to the steering mechanism. Pressing the right pedal turns the wheel right.", "C172S POH Sec 7"],
  ["Shock strut|oleo|oleo strut|nose strut|nose gear strut|landing gear strut|air oil strut|oleo pneumatic strut", "An air/oil strut cushions a landing or bump. Compressed gas acts like a spring. Oil passing through a small opening slows the motion. The 172S uses one at the nose.", "C172S POH Sec 7 · FAA Safety Briefing Jan/Feb 2020"],
  ["Shimmy|nosewheel shimmy|nose wheel shimmy|nose gear shimmy|nosewheel vibration", "A rapid side-to-side oscillation of the wheel as the airplane rolls. The nosewheel can shake even with steady pedals. The damper resists this motion.", "AFH Ch 2"],
]);

group("gl16/why", "PHAK Ch 2", [
  ["Headwork", "Deliberate thinking in flight. Recognize the threat, assess it with evidence and choose a workable response before options narrow."],
  ["Personality", "Relatively stable traits affecting how a pilot responds to stress, feedback and risk. Useful for spotting personal traps."],
  ["Technique", "How a pilot performs a task. A preferred technique must remain within the required procedure and limitations."],
  ["Skills and procedures", "The perceptions, control actions and sequences needed to operate an airplane and its equipment. Practice them in context, including how to resume after interruption."],
]);

group("gl16/risk", "PHAK Ch 2", [
  ["Risk elements", "Sources of risk include the pilot, aircraft, environment and external pressures. Several individually manageable problems can combine."],
  ["Poor judgment chain|error chain", "A succession of choices that removes escape options. Stopping for fuel early can break the chain before weather and darkness join it."],
]);

group("gl16/sa", "PHAK Ch 2, 16 · AWH 24", [
  ["SA", "Pilots often use SA for situational awareness. In a METAR weather group, SA means sand. Older GPS books use SA for selective availability."],
]);

group("gl16/att", "PHAK Ch 2", [
  ["Attitude management", "Recognize a hazardous thought, replace it with a safer one and act on it. To counter impulsivity, take time for a deliberate check when time allows."],
]);

group("gl9/eft", "AFH Ch 18", [
  ["Engine failure after takeoff|EFATO|power loss after takeoff|engine quits after liftoff|engine failure on climbout", "If the engine quits in the initial climb in a single, lower the nose promptly to protect airspeed. Establish the glide and choose a reachable landing site ahead or slightly to either side. As a student, avoid a low-altitude turn back."],
]);

group("gl9/kinds", "PHAK Glossary, AFH Ch 18", [
  ["Emergency", "A distress or urgency situation. Keep control of the aircraft, use the applicable emergency procedure and seek help early."],
  ["Land immediately", "The highest urgency. Survival takes priority over finding an ideal airport. Follow the emergency instructions for this aircraft."],
  ["Land as soon as possible", "Plan a landing without delay at the closest suitable site, which may be off airport. Use the precise wording in this aircraft’s manual."],
  ["Land as soon as practical|land as soon as practicable", "More discretion in choosing a suitable place and timing than an immediate landing, but resolve the problem promptly. Consult the specific procedure."],
]);

group("gl17/stress", "PHAK Ch 17", [
  ["Stress management", "Notice overload, reduce demands, share work and allow time to recover. Before flight that can mean delaying. In flight an early request for help buys capacity."],
]);

group("gl17/sd", "PHAK Ch 17", [
  ["Orientation", "A sense of position and movement relative to the Earth. Without a reliable visual horizon, inner-ear sensations can disagree with the actual aircraft attitude."],
]);

group("gl17/opt", "PHAK Ch 17", [
  ["Optical illusion", "Visual cues can suggest the wrong height, distance or attitude. A narrow runway may make a normal approach look high."],
]);

group("gl15/vision", "PHAK Ch 17", [
  ["Rhodopsin", "A light-sensitive pigment in the retina’s rods. Bright light bleaches it and sensitivity takes time to recover in darkness."],
]);

group("rc1/tech", "PHAK Ch 14, 16, AIM 4-2", [
  ["Radio frequency|RF", "A rate of electromagnetic oscillation used for wireless transmission. Tune the assigned channel and confirm which radio is transmitting."],
  ["Megahertz|MHz", "One million cycles per second. A voice frequency of 122.8 MHz is 122,800,000 cycles per second."],
  ["Radio wave|EM wave|electromagnetic wave", "Electromagnetic energy propagating through space. Radio waves can carry speech, timing and navigation information."],
  ["Very high frequency|VHF", "30 to 300 MHz. Civil aviation voice and VOR use parts of this band. Distance and intervening terrain limit line-of-sight reception."],
  ["Ultra-high frequency|UHF", "300 MHz to 3 GHz. Aviation uses include transponders, DME and military communications."],
  ["High frequency|HF", "3 to 30 MHz. Reflection or refraction by the ionosphere can support communications well beyond the horizon."],
  ["Low or medium frequency|L/MF|LF/MF", "The 30–300 kHz and 300–3,000 kHz bands. Many nondirectional beacons operate in this range."],
  ["NAV/COM", "A navigation receiver and communications transceiver in one unit. The active navigation source and selected voice radio can differ."],
  ["Receiver-transmitter|RT|transceiver", "Equipment that receives and transmits radio signals. Pressing push-to-talk normally prevents hearing replies until release."],
  ["Simplex", "Stations take turns using the same channel. Simultaneous calls can block each other even if each pilot hears silence."],
  ["Duplex", "A two-way system with separate paths for the two directions. Full duplex allows simultaneous transmission and reception."],
  ["Signal-to-noise ratio", "The strength of a wanted signal relative to background noise. A weak signal can be hard to understand even with the volume high."],
  ["Precipitation static|P-static|Precipitation static (P-static)", "Charge accumulating on the aircraft and discharging into the air can interfere with communication and navigation. Static wicks help dissipate charge."],
]);


group("gl7/llws", "PHAK Ch 12, AIM 7-1-24, AWH 22", [
  ["Downburst", "A downdraft that drives strong winds outward along the ground. A microburst is a compact downburst."],
  ["Microburst|microburts", "A compact downdraft that spreads out near the ground. A headwind gain can turn into sinking air and then a tailwind. Little rain may reach the ground. Avoid the area even if the runway looks dry."],
]);

group("gl10/sua", "AIM 3-4", [
  ["DOD|Department of Defense", "U.S. Department of Defense. Military activities can affect routes, airspace schedules and hazards."],
]);

group("gl13/alt", "PHAK Ch 8, 10, FAA Pilot/Controller Glossary", [
  ["Altitude", "A vertical distance measured from a stated reference. Flying at 3,000 feet MSL over terrain at 2,000 feet MSL puts you 1,000 feet above that terrain. As the terrain rises, the clearance shrinks."],
  ["DA", "In performance planning, density altitude describes the air’s effect on performance. On an instrument approach, decision altitude marks a decision point. Look at the chart’s purpose and units."],
]);

group("", "FAA Pilot/Controller Glossary, AIM 4–5", [
  ["Clearance limit", "The point to which ATC has authorized the aircraft to proceed. Read the full clearance. A limit short of the destination changes what is authorized."],
  ["Clearance on request", "ATC is working on the requested clearance. Wait for the actual authorization."],
  ["Clearance void time", "If you’re still on the ground at this time, you lose authority to depart IFR. Your clearance and flight plan remain in effect. Advise ATC promptly. Depart IFR only after receiving and acknowledging a new release.", "AIM 5-2-7"],
  ["Expect further clearance|EFC", "The time ATC expects to issue more clearance to a delayed aircraft. It forecasts an instruction and does not authorize movement on its own."],
  ["Block altitude", "A range assigned by ATC within which an aircraft may vary altitude, subject to all other restrictions."],
  ["Cruise clearance", "An IFR clearance that lets you choose an altitude from the applicable minimum IFR altitude up to the cleared altitude. Once you descend and report leaving an altitude, get a new ATC clearance before returning to it."],
  ["Holding", "A maneuver that keeps an airplane in assigned airspace while it waits. Check the fix, direction, turns, leg length, altitude and speed."],
  ["Holding pattern", "A racetrack-shaped path referenced to a fix. The inbound and outbound legs are joined by turns."],
  ["Standard holding pattern", "A holding pattern with right turns. A published or assigned left-turn pattern is nonstandard."],
  ["Preferred IFR routes", "Routes published to aid efficient ATC traffic flow between busy locations. A preferred route still requires clearance."],
  ["Random RNAV routes", "Navigation between defined points off the published route structure using area navigation, subject to equipment and clearance requirements."],
  ["National Route Program|NRP", "A U.S. routing program permitting participating operators to plan flexible routes subject to eligibility and traffic management constraints."],
  ["Tower En Route Control|TEC", "An IFR routing system linking participating terminal facilities, often handling short trips without using a Center sector."],
  ["Reduced vertical separation minimum|RVSM", "The system allowing 1,000 feet between eligible aircraft at flight levels 290 through 410 inclusive where applicable."],
  ["Domestic reduced vertical separation minimum|DRVSM", "The U.S. domestic implementation of RVSM. Authorization and aircraft performance requirements apply."],
  ["Departure procedure|DP", "A published instrument path from the terminal area toward the en route structure. Obstacle clearance and traffic organization are distinct purposes."],
  ["Obstacle departure procedure|ODP|obstacle departure procedures (ODP)", "A text or graphic departure designed around obstacle clearance. Check climb gradient, route, notes and any ATC instructions."],
  ["Standard instrument departure|SID|SIDs|Standard instrument departure procedures|Standard instrument departure procedures (SIDS)", "Published instrument departure used by ATC to streamline routing and clearances. Review the exact name, transition and restrictions."],
  ["Standard terminal arrival route|STAR", "A published IFR arrival connecting the en route structure to a terminal area. An arrival clearance alone does not clear an approach."],
  ["Instrument takeoff", "A takeoff controlled primarily by instrument references. It requires specialized training and procedures well beyond a private VFR departure."],
]);

group("", "FAA Chart Users’ Guide, AIM 5", [
  ["National Aeronautical Charting Group|NACG", "Older name seen on U.S. chart publications. Look to FAA Aeronautical Information Services for current civil products."],
  ["En route low-altitude charts", "IFR charts showing the low-altitude route structure, navigation aids, fixes and altitude restrictions. They omit terrain detail needed for visual pilotage."],
  ["En route high-altitude charts", "IFR charts emphasizing the high-altitude route network and its navigation information."],
  ["Area chart", "An enlarged low-altitude IFR chart of congested terminal routing. It serves a different purpose from a VFR Terminal Area Chart."],
  ["Jet route", "A high-altitude route based on navigation facilities, identified with a J designator. An RNAV high route usually has a Q designator."],
  ["Changeover point|COP", "A designated point for transferring navigation reference from the facility behind to the one ahead on a route segment."],
  ["Mileage breakdown", "A charted point dividing an airway into mileage segments, such as at an otherwise unnamed course change."],
  ["Minimum en route altitude|MEA", "Lowest published altitude between fixes that meets obstacle criteria and normally provides acceptable navigation signal coverage for the segment. Check charted exceptions."],
  ["Minimum obstruction clearance altitude|MOCA", "Clears obstacles along the applicable segment. For VOR-based navigation, expected signal coverage at that altitude extends only within 22 NM of the VOR."],
  ["Minimum crossing altitude|MCA", "The minimum altitude at which a fix must be crossed in a specified direction when approaching a higher minimum en route altitude."],
  ["Minimum reception altitude|MRA", "Lowest altitude at which the required navigation signals can identify a specified fix."],
  ["Maximum authorized altitude|MAA", "Top altitude usable on the specified route or segment. Signal limitations or airspace structure may impose it."],
  ["Minimum vectoring altitude|MVA", "The lower altitude limit a controller normally uses when assigning radar vectors to IFR aircraft in a defined area. It can differ from a charted route altitude."],
  ["Computer navigation fix|CNF", "A named database point used to represent a position on a procedure. Parenthesized chart identifiers can be for computer use only."],
  ["DME arc", "A path flown at a specified slant range from a distance-measuring station."],
  ["Lead radial", "A bearing from a navigation facility used as an advance cue to start a turn onto the desired course."],
  ["United States Terminal Procedures Publication|TPP|U.S. terminal procedures publication", "FAA chart volumes with instrument procedures, airport diagrams, notes and related tables. Check the cycle and current changes."],
  ["TERPS|TERP|terminal instrument approach procedure|terminal instrument approach procedure (TERP)|terminal instrument procedures", "U.S. design criteria for instrument procedures. These standards guide procedure designers. Pilots fly approved current charts and clearances."],
  ["Instrument approach procedure|IAP|instrument approach procedures (IAP)", "A published sequence of instrument maneuvers for arriving, descending and either landing visually when permitted or executing a missed approach."],
  ["Aircraft approach category", "Speed group for selecting instrument approach minimums. Use VREF, or 1.3 times VS0 if VREF is unspecified, at maximum certificated landing weight. If you must maneuver faster than the category allows, the FAA recommends higher-category minimums.", "14 CFR 97.3 · AIM 5-4-7"],
  ["Margin identification", "Procedure name, airport, location and revision information around a chart’s edges. Confirm you have the right airport, runway, approach and edition."],
  ["Plan view", "A chart’s map-like view from overhead showing tracks, fixes and related features. Check where drawing scales change."],
  ["Profile view", "A side view of an approach showing fixes, descent segments, altitudes and the start of missed approach guidance."],
  ["Reference circle|distance circle|reference circle (also, distance circle)", "A boundary used on some approach diagrams to distinguish the scaled plan area from information displayed outside it."],
  ["Concentric rings", "Additional rings around an approach plan view can organize feeder and en route facilities. Do not measure distances in areas drawn out of scale."],
  ["En route facilities ring", "An outer part of an approach chart layout used to display facilities connecting the procedure to en route navigation."],
  ["Feeder facilities", "Navigation aids or fixes providing a published transition from the en route environment to an approach."],
  ["Terminal arrival area|TAA", "In an instrument procedure, sectors with published minimum altitudes providing a transition to an approach. In training discussions the same initials can mean technically advanced airplane."],
  ["Initial approach fix|IAF", "A point where the initial segment of an instrument approach starts. A procedure can have multiple entry fixes."],
  ["Procedure turn", "A published course reversal to become established inbound on an instrument approach. Whether it is required depends on the route and clearance."],
  ["No procedure turn|NoPT|No procedure turn (NoPT)", "On the route segment marked NoPT, skip the course reversal unless ATC specifically clears you to fly it. A different entry to the same approach may require the turn.", "14 CFR 91.175(j) · AIM 5-4-9"],
  ["Final approach fix|FAF", "Where the final approach segment begins on applicable instrument procedures. Identification depends on the type of procedure."],
  ["Glideslope intercept altitude", "The published altitude for meeting the precision approach glide slope on the final course. Check position and altitude together."],
  ["Stepdown fix", "A point beyond which the next lower published minimum altitude applies when the charted conditions are satisfied."],
  ["Mandatory altitude", "A chart restriction requiring an exact altitude at a point, commonly shown with lines above and below the number."],
  ["Mandatory block altitude", "A charted range that must be honored. The lower and upper bounds both matter."],
  ["Minimum altitude", "An altitude floor. A line below an altitude on a U.S. approach profile means at or above. For minimum safe altitudes in VFR flight, see § 91.119.", "FAA Chart Users’ Guide · 14 CFR 91.119"],
  ["Maximum altitude", "An altitude ceiling. A line above an altitude on a U.S. approach profile means at or below."],
  ["Recommended altitude", "Published for guidance on the intended vertical path. Verify separate mandatory and minimum restrictions."],
  ["Minimums section", "The chart table showing permitted minima by procedure type and category. Check equipment, notes and weather-related conditions."],
  ["Inoperative components", "Unavailable aids may change minima or make a procedure unusable. Check chart notes, notices and the applicable inoperative components table."],
  ["Time and speed table", "Where timing is authorized, relates groundspeed to time from a stated fix to the missed approach point. Airspeed alone gives the wrong time in wind."],
  ["Decision altitude|Decision altitude (DA)", "A specified MSL altitude on a vertically guided approach at which a missed approach must be initiated if the required conditions for continuation are absent."],
  ["Decision height|DH", "The height above a specified reference at which you must start a missed approach if the conditions for continuing are missing. The corresponding decision altitude is measured from mean sea level."],
  ["Minimum descent altitude|MDA", "The published altitude floor on a nonprecision or circling approach until the required conditions for descending farther are met."],
  ["Touchdown zone elevation|TDZE", "Highest elevation of the first 3,000 feet of the landing surface, measured from the threshold. A runway can slope."],
  ["Height above touchdown|HAT|height above touchdown elevation|height above touchdown elevation (HAT)", "The straight-in decision altitude or minimum descent altitude minus the touchdown zone elevation. Both altitudes use mean sea level, so the difference gives the height above the touchdown zone.", "14 CFR 97.3"],
  ["Height above airport|HAA", "The difference between circling minimum descent altitude and published airport elevation."],
  ["Height above landing|HAL", "For helicopter approaches, the decision altitude or minimum descent altitude minus the elevation of the designated landing area.", "14 CFR 97.3"],
  ["Threshold crossing height|TCH", "A planning reference in feet above the runway threshold. On an ILS, it projects where the glide slope antenna would cross if the airplane continued along the earlier glide path. The wheels can cross lower.", "AIM 1-1-9"],
  ["Visual descent point|VDP", "A defined point on certain straight-in nonprecision approaches from which a normal visual descent can begin if all required conditions are met."],
  ["Missed approach point|MAP", "The point by which you must start a missed approach if you lack the required conditions to continue. On an approach with vertical guidance, this is at decision altitude or height. In engine discussions MAP can mean manifold absolute pressure.", "AIM 5-4-20 · 14 CFR 91.175"],
  ["Missed approach", "The route and climb instructions to follow when an instrument approach cannot continue. If you break off final early, follow the approach to the missed approach point before turning unless ATC clears you otherwise.", "AIM 5-4-21"],
  ["Circling approach", "A visual maneuver following an instrument approach to align with a different landing direction within specified limitations."],
  ["Point-in-space approach|PinS", "A helicopter instrument procedure leading to a point in space, with specific instructions governing any further visual segment."],
]);

group("", "AIM 1-1 and 5-4, FAA Pilot/Controller Glossary", [
  ["Nonprecision approach", "An instrument approach using lateral guidance without approved vertical guidance. An advisory descent display does not change the published minimums."],
  ["Precision approach", "An instrument approach with lateral and vertical guidance meeting precision standards, such as an ILS. Some other procedures also offer vertical guidance."],
  ["Localizer|LOC", "The lateral guidance component of an ILS. A centered localizer says nothing about height above the desired glidepath."],
  ["Back course|BC", "The localizer course extending in the opposite direction from its front course. Use only when authorized and check for reverse sensing and correct equipment setup."],
  ["Localizer-type directional aid|localizer-type directional aid (LDA)|LDA approach", "An approach aid with localizer-like guidance on a course offset from the runway centerline. In runway performance tables, LDA means landing distance available."],
  ["Simplified directional facility|SDF", "A nonprecision approach aid giving lateral guidance, sometimes offset from the runway and with a wider course than a localizer."],
  ["Microwave landing system|MLS", "A precision landing system design using microwave signals to supply angular guidance. Seen mainly in older references."],
  ["Marker beacon", "A radio beacon whose upward signal marks passage over a location on an approach. Many modern procedures identify fixes by other means."],
  ["Outer marker|OM", "An approach marker traditionally near the point where an aircraft intercepts the glide slope at the published altitude."],
  ["Middle marker|MM", "A legacy marker associated with the inner part of an ILS approach. Follow the current chart for required fixes and equipment."],
  ["Compass locator", "A low-power nondirectional beacon associated with an instrument approach marker site."],
  ["Locator outer marker|LOM", "A compass locator at the outer marker site. The locator and the marker signal require different receivers."],
  ["Locator middle marker|LMM", "A compass locator located at the middle marker site of an instrument landing system."],
  ["ILS categories", "Low-visibility approach categories depend on facilities, airplane equipment, crew qualification and approvals. Current published minima and authorizations control."],
  ["ILS Category I|ILS CAT I", "The usual basic category of precision ILS approach. Decision height is ordinarily at least 200 feet, with published visibility requirements."],
  ["ILS Category II|ILS CAT II", "Specially approved operations using lower minima than standard Category I. Additional equipment, training and airport requirements apply."],
  ["ILS Category IIIA|ILS CAT IIIA", "A low-visibility Category III subdivision allowing very low or no decision height under specific approvals, with a runway visual range requirement."],
  ["ILS Category IIIB|ILS CAT IIIB", "A Category III subdivision for very low runway visual ranges. Guidance and control during rollout become particularly important."],
  ["ILS Category IIIC|ILS CAT IIIC", "A theoretical category without decision-height or runway-visual-range minima. It is not an ordinary operating option."],
  ["Radar approach", "A controller monitors the airplane’s position on radar and transmits approach guidance by radio. The service depends on the facility."],
  ["Airport surveillance radar approach|ASR approach", "A surveillance radar approach provides controller-issued lateral guidance. It lacks the precision radar system’s vertical guidance."],
  ["Precision approach radar|PAR", "Specialized radar measures both azimuth and elevation so a controller can talk the aircraft down the approach path."],
  ["Precision runway monitor|PRM", "High-update surveillance and dedicated monitoring used to protect simultaneous approaches to closely spaced runways. Specialized procedures apply."],
  ["No-gyro approach", "Radar guidance in which a controller calls when to begin and stop turns, useful after loss of reliable directional gyro information."],
  ["Runway visibility value|RVV", "A legacy runway-specific visibility measurement from a transmissometer. Distinguish it from runway visual range and prevailing visibility."],
]);

group("gl1/certs", "PHAK Ch 1, 3 and MOSAIC addendum · 14 CFR 1.1, 61.5", [
  ["Airplane single-engine land|ASEL|single engine land", "The airplane category with a class rating for one engine and land operation. Both nosewheel and tailwheel airplanes can fit this rating."],
  ["Airplane single-engine sea|ASES|single engine sea", "The airplane category with a class rating for single-engine seaplanes. A single-engine airplane on straight floats is one example."],
  ["Tailwheel endorsement|taildragger endorsement", "An instructor’s logbook sign-off following flight training and demonstrated proficiency in a tailwheel airplane. Moving from a nosewheel to a tailwheel does not create a new class rating. See § 61.31(i) for the prior PIC exception.", "14 CFR 61.31(i)"],
  ["Glider|sailplane", "A heavier-than-air aircraft supported by air moving over its lifting surfaces. In free flight it does not depend primarily on an engine. Glider is a pilot category."],
  ["Helicopter", "A rotorcraft that relies mainly on its engine-driven rotors for horizontal movement. Helicopter is a class within the rotorcraft category."],
  ["Powered-lift|powered lift aircraft|tiltrotor", "An aircraft that relies primarily on engine-driven lift devices or thrust to take off and land vertically and fly slowly, then on fixed lifting surfaces in horizontal flight. A tiltrotor is one example."],
  ["Lighter-than-air aircraft|lighter than air", "Aircraft supported mainly by buoyancy from a lifting gas or heated air. The two pilot classes in this category are balloon and airship."],
  ["Balloon|hot air balloon", "An unpowered lighter-than-air aircraft kept aloft by a lifting gas or an onboard heater. A hot-air balloon drifts with the surrounding air."],
  ["Airship", "A powered, steerable, lighter-than-air aircraft. A lifting gas supplies buoyancy, while engines provide thrust."],
  ["Rotorcraft", "A heavier-than-air aircraft supported mainly by one or more rotating wings. Helicopters and gyroplanes are different classes within this category."],
  ["Gyroplane|autogyro|autogiro", "A rotorcraft whose rotor spins in the airflow, with engine drive permitted only for starting the rotor. A separate source, usually a propeller, provides forward thrust."],
  ["Powered parachute|PPC", "A flexible or semi-rigid wing supports a carriage with the engine and seats. The wing takes its flying position as the aircraft moves. Powered parachute is its own pilot category."],
  ["Weight-shift-control aircraft|weight shift control|WSC|trike aircraft", "A powered aircraft with a framed, pivoting wing. The pilot shifts the carriage relative to the wing to control pitch and roll. Weight-shift control is its own pilot category."],
]);

group("gl10/other", "PHAK Ch 15 · 14 CFR Parts 101, 103", [
  ["Rocket", "Uses expelled material to produce thrust and can carry its own oxidizer. For a pilot, rocket activity can create a climb-through hazard. Check applicable notices and airspace restrictions."],
]);

group("gl11/system", "PHAK Ch 1", [
  ["AOPA|Aircraft Owners and Pilots Association", "A membership association that offers aviation information, safety education and advocacy. Check the governing FAA sources for certification and operating requirements."],
]);

group("gl1/poh", "PHAK Ch 9", [
  ["Original equipment manufacturer|OEM", "The maker of equipment originally installed. Confirm the airplane’s current equipment and approved changes before applying the original manufacturer’s data."],
]);
