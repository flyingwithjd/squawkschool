// Applied multiple-choice items. IDs remain stable for saved reviews.
// Grouped by lesson; merged into that lesson's bank. Each carries its section (page) in `sec`.
export default {
  fl3: [
    { id: "fl3m-01", t: "fl3.slow", sec: "slow", q: "How does slow-flight practice help on an approach?", c: ["You recognize signs of high angle of attack", "You learn a speed that prevents any stall", "You can judge stall margin from RPM alone"], a: 0, why: "You can recognize softer control pressures, a change in airflow noise and a higher pitch attitude for a given flight path. Those cues can alert you to a shrinking margin before a warning sounds.", src: "AFH Ch 5" },
  ],
  fl4: [
    { id: "fl4m-01", t: "fl4.dec", sec: "dec", q: "On short final an animal runs onto the runway. What should you do?", c: ["Start the go-around immediately", "Continue and land past the animal", "Slow down and land short of it", "Slip to touch down before it"], a: 0, why: "An animal can change direction while you’re still committed to the approach. Go around promptly and advise others as workload permits.", src: "AFH Ch 9" },
  ],
  fl6: [
    { id: "fl6m-01", t: "fl6.grm", sec: "point", q: "While following a path over the ground, what is the main skill a pilot practices?", c: ["Dividing attention among several tasks", "Tracking one object continuously", "Holding a constant heading into each turn"], a: 0, why: "You fly the airplane and track a path over the ground at the same time, while still scanning for traffic, a place to land and the gauges.", src: "AFH Ch 7" },
  ],
  fw1: [
    { id: "fw1m-01", t: "fw1.start", sec: "start", q: "Your instructor taught a before-start flow followed by verification. You’ve done the flow. What’s next?", c: ["Read each checklist item and check its actual setting", "Recite each item from memory with your eyes outside", "Read only the lines where something felt different"], a: 0, why: "A familiar motion can feel complete even if a switch stayed put. Compare each required item with the airplane before moving on.", src: "AFH 1, 2" },
  ],
  gl8: [
    { id: "gl8m-01", t: "gl8.obs", sec: "obs", q: "No precipitation appears on radar, but fog or low stratus may be present along the coast. What should you compare?", c: ["Satellite imagery, coastal observations and pilot reports", "Two radar elevations and the radar echo-top display", "Rainfall totals and lightning reports along the shoreline", "Winds aloft and the surface pressure trend offshore"], a: 0, why: "A satellite can reveal cloud patterns without rain. Warm low clouds can be hard to distinguish in infrared. Check station ceilings, visibility and reports from nearby aircraft.", src: "AWH 24.6, 24.7 · AIM 7-1-18" },
    { id: "gl8m-02", t: "gl8.metar", sec: "metar", q: "A METAR reports FEW006 SCT014 BKN032 OVC070. What is the reported ceiling?", c: ["3,200 ft AGL", "600 ft AGL", "1,400 ft AGL", "7,000 ft AGL"], a: 0, why: "Start with the lowest layer and look for broken or overcast. FEW006 and SCT014 still matter for cloud clearance. BKN032 sets the ceiling at 32 × 100 = 3,200 ft above the station. OVC070 is higher.", src: "AIM 7-1-14, 7-1-29 · PHAK Ch 13" },
  ],
  gl9: [
    { id: "gl9m-01", t: "gl9.help", sec: "help", q: "You’re about to make a routine call when you hear “Mayday” on the frequency. Who has priority?", c: ["The aircraft in distress and stations assisting it", "Any aircraft reporting an urgency with Pan-Pan", "Aircraft receiving routine taxi clearances", "The first station that called before the distress signal"], a: 0, why: "Keep the frequency clear for distress traffic and the response. Pan-Pan takes priority over routine traffic but gives way to distress communications.", src: "AIM 6-3-1" },
  ],
  gl14: [
    { id: "gl14m-01", t: "gl14.fp", sec: "fp", q: "After landing at a towered airport, your VFR flight plan still shows active. What should you do?", c: ["Close it with Flight Service or your filing provider", "Wait for the tower to send the landing time", "Let it expire at the arrival time you filed"], a: 0, why: "A landing clearance doesn’t close a VFR plan. Close it and verify the status so nobody starts an unnecessary search. If Flight Service is unavailable, ask ATC to relay your cancellation.", src: "AIM 5-1-14 · PHAK Ch 16" },
    { id: "gl14m-02", t: "gl14.gps", sec: "gps", q: "The panel GPS and a tablet receiving its position agree. The highway and reservoir below do not match either display. What is an independent way to check position in VMC?", c: ["Match visible landmarks with a current chart", "Check the tablet’s automatic nearest-airport list", "Compare coordinates on both navigation displays"], a: 0, why: "Shared position data can make two maps wrong together. Use pilotage or an independent navigation source, maintain terrain clearance and seek help early if uncertain.", src: "PHAK Ch 16" },
  ],
  gl11: [
    { id: "gl11m-01", t: "gl11.course", sec: "course", q: "You passed the private airplane knowledge test on May 5, 2026. In the usual Part 61 case, by what date must you complete the practical test using that result?", c: ["May 31, 2028", "May 5, 2028", "April 30, 2028"], a: 0, why: "Count calendar months. For a May 2028 completion, the preceding 24 months include May 2026. A June 2028 completion falls outside the window. A scheduled date alone does not count.", src: "14 CFR 61.39" },
  ],
  gl16: [
    { id: "gl16m-01", t: "gl16.auto", sec: "auto", q: "You’re approaching a course intercept with the G1000 autopilot engaged. HDG is active and GPS is armed. What would confirm that the autopilot has captured the course?", c: ["GPS becomes active and the airplane follows the course", "HDG stays active and the course needle passes through center", "GPS stays armed and the heading bug turns to the course"], a: 0, why: "HDG steers by the heading bug while GPS waits to capture. At capture, GPS becomes the active lateral mode. Check the mode display and the airplane’s response. The needle can center for a moment as you fly right through a course.", src: "Garmin G1000 Cessna Nav III Cockpit Reference Guide §6, p. 6-19 · PHAK Ch 2" },
  ],
  gl1: [
    { id: "gl1m-01", t: "gl1.build", sec: "build", q: "A hangar door strikes a composite wing. Its surface springs back and looks normal. What does the lack of a dent tell you?", c: ["Internal damage could still be present", "The skin and core are still bonded together", "The damage is limited to the surface finish"], a: 0, why: "Layers can separate or a core can crush under a smooth skin. Have the impact evaluated using the applicable maintenance instructions before flight.", src: "PHAK Ch 3" },
  ],
  gl3: [
    { id: "gl3m-01", t: "gl3.atmo", sec: "atmo", q: "Two air samples have the same temperature and pressure. Which one has lower density?", c: ["The more humid sample", "The drier sample", "Their densities are equal"], a: 0, why: "At equal pressure and temperature, lighter water vapor displaces some heavier dry-air molecules. Increased humidity reduces air density and can hurt performance.", src: "PHAK Ch 4" },
    { id: "gl3m-02", t: "gl3.stab", sec: "stab", q: "In a sideslip, airflow from the left pushes to the right on side area above the CG. Consider only the roll from that force. Which wing tends to rise?", c: ["The left wing", "The right wing", "Neither wing"], a: 0, why: "Picture a push to the right above the balance point, viewed from behind. The airplane rolls right and the left wing rises. This contribution to lateral stability is the keel effect. A force aft of the CG also changes yaw.", src: "PHAK Ch 5" },
  ],
  gl2: [
    { id: "gl2m-01", t: "gl2.ctrl", sec: "primary", q: "On a control check, one aileron moves 20° up while the opposite one moves 12° down. The movements reverse when you turn the yoke the other way. Which feature does this illustrate?", c: ["Differential ailerons", "Frise aileron geometry", "Aileron trim adjustment"], a: 0, why: "Differential ailerons travel farther up than down to help reduce adverse yaw. With a Frise aileron, look for its leading edge projecting below the wing as the aileron rises. Verify the actual travel and direction against the airplane’s specifications.", src: "PHAK Ch 6" },
    { id: "gl2m-02", t: "gl2.induct", sec: "induct", q: "A turbocharged engine maintains rated power during a climb until the air gets too thin for the system to maintain it. What is that limiting altitude called?", c: ["Critical altitude", "Service ceiling", "Absolute ceiling"], a: 0, why: "Critical altitude is a limit on maintaining rated power under specified conditions. The airplane may still have enough power to climb higher. The two ceilings describe climb capability.", src: "PHAK Ch 7" },
  ],
  gl13: [
    { id: "gl13m-01", t: "gl13.aihi", sec: "aihi", q: "Two displays show the same bank angle but share one attitude and heading reference system. Which comparison would give you independent evidence?", c: ["A standby attitude indicator with its own sensors", "The second display switched to its backup layout", "The flight director commands from that system"], a: 0, why: "Check what supplies each indication. A second screen can repeat the same sensor error. A truly independent attitude source adds information.", src: "PHAK Ch 8" },
  ],
  rg2: [
    { id: "rg2m-01", t: "rg2.docs", sec: "docs", q: "Your rental has a different autopilot from the one described in the general handbook. Where would you check the installed system’s approved limitations?", c: ["The applicable flight manual supplement", "The autopilot manufacturer’s quick reference card", "The club’s checkout guide for that airplane"], a: 0, why: "Match the aircraft and installed equipment to the current manual and applicable supplements. A change to the installation can change limits and procedures.", src: "PHAK Ch 9" },
  ],
  gl5: [
    { id: "gl5m-01", t: "gl5.terms", sec: "terms", q: "A 25 lb bag moves from station 40 to station 88. Both arms are in inches aft of the datum. How does total moment change?", c: ["Increases by 1,200 lb-in", "Increases by 2,200 lb-in", "Decreases by 1,200 lb-in", "Decreases by 2,200 lb-in"], a: 0, why: "The bag moves 88 − 40 = 48 inches aft. Multiply its weight by the change in arm. That adds 25 × 48 = 1,200 lb-in. The bag’s new moment is 2,200 lb-in, but it already contributed 1,000 lb-in. Total weight stays the same and the CG moves aft.", src: "PHAK Ch 10" },
    { id: "gl5m-02", t: "gl5.perf", sec: "perf", q: "A friend brings a handbook performance chart for a 172R. You are planning a flight in a 172S. Which chart should you use for the takeoff calculation?", c: ["The applicable chart in the 172S flight manual", "The 172R chart adjusted for the horsepower difference", "The 172R chart with a larger safety margin"], a: 0, why: "Similar model names do not guarantee identical data. Check the applicable manual, configuration and conditions before computing the distance.", src: "PHAK Ch 11 · Appendix A · POH 5" },
  ],
  wx4: [
    { id: "wx4m-01", t: "wx4.eff", sec: "eff", q: "You gain 600 ft per minute at 90 kt groundspeed. Assuming both stay constant, how much height do you gain per nautical mile over the ground?", c: ["400 ft", "600 ft", "900 ft"], a: 0, why: "At 90 kt you travel 1.5 NM per minute. Divide 600 by 1.5 to get 400 ft per NM. A higher groundspeed spreads the same climb over more ground.", src: "PHAK Ch 11" },
  ],
  gl7: [
    { id: "gl7m-01", t: "gl7.cloud", sec: "cloud", q: "You see cumulus clouds growing into tall towers along a route. What does that vertical development suggest?", c: ["Strong rising currents and possible turbulence", "Stable layers and mostly smooth air", "Shallow surface fog under an inversion"], a: 0, why: "Towering cumulus signals active convection. Check the trend and reconsider a route toward growing cells even before rain appears.", src: "PHAK Ch 12" },
  ],
  ap5: [
    { id: "ap5m-01", t: "ap5.rwy", sec: "rwy", q: "Stopped short of the runway, you receive a crossing clearance while the red runway entrance lights are on. What should you do?", c: ["Remain stopped and tell ATC about the lights", "Begin crossing once you read back the clearance", "Cross when the lights go out without checking back"], a: 0, why: "Stay clear and resolve the conflict with ATC. The red lights warn of a hazard. Extinguished lights alone never authorize entry.", src: "PHAK Ch 14 · AIM 2-1-6" },
  ],
  gl10: [
    { id: "gl10m-01", t: "gl10.sua", sec: "sua", q: "In this exercise, R-9901 covers 3,000 to 8,000 ft MSL. You plan to cross at 5,500 ft MSL at 1630Z. The schedule reads “1300–1500Z and by NOTAM.” How do you decide if you can cross?", c: ["Check current notices and confirm status with the agency", "Use 1500Z as the latest time the area can be active", "Treat radar flight following as permission to cross"], a: 0, why: "Additional periods can be activated by notice. Check whether the restriction covers your altitude and time. If you cannot confirm transit is allowed, keep clear.", src: "AIM 3-4-9 · 14 CFR 73.13" },
  ],
  gl15: [
    { id: "gl15m-01", t: "gl15.illus", sec: "illus", q: "A road beside the airport and the runway both appear as straight rows of lights. You can’t yet confirm which is which. What should guide your next move?", c: ["Verify field position, runway orientation and lighting pattern", "Line up with the brightest string and identify it on short final", "Follow the moving lights because they mark a runway in use"], a: 0, why: "Roads and moving trains can resemble airport lighting. Identify the runway from independent cues before committing. If already on final with the identification in doubt, go around.", src: "AIM 8-1-5 · AFH 11" },
  ],
  gl4: [
    { id: "gl4m-01", t: "gl4.kinds", sec: "kinds", q: "A current airport notice includes TWY B CLSD. What part of your plan needs a new route?", c: ["Taxiing via Bravo to the runway", "Landing on Runway 18 at the airport", "Flying left traffic to Runway 18"], a: 0, why: "TWY is taxiway and CLSD means closed. Check the effective times and affected segment, then plan an available taxi route. Ask ATC if a clearance conflicts with the closure.", src: "PHAK Appendix B · AIM 5-1" },
  ],
  ap4: [
    { id: "ap4m-01", t: "ap4.mand", sec: "learn", q: "Ground says to hold short of the Runway 15 approach area. You reach a red 15-APCH sign and the holding position marking before the runway pavement. Where do you stop?", c: ["Before the marking beside 15-APCH", "At the near edge of the runway pavement", "Beyond the marking with the tail over it"], a: 0, why: "Keep the whole airplane short of the marked boundary. An airplane can interfere with the approach path even when its wheels are well away from the runway.", src: "PHAK Appendix C · AIM 2-3-5, 2-3-8" },
  ],
};
