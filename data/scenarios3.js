// Scenario cards, set 3 (same format as data/scenarios.js): flight lessons and modules.
export const SCEN3 = {
  fl1: [
    { id: "mag", t: "A big drop on the mag check", reading: "fl1/run", acs: ["PA.II.B.R2", "PA.II.A.R2"], src: "AFH 2 · PHAK 7 · Aircraft POH",
      set: "During the run-up at 1,800 RPM on BOTH, the engine loses 250 RPM when you select the left magneto. The drop is well outside this airplane’s published limit. The engine sounds smooth again on BOTH.",
      steps: [
        { q: "What’s your next step?", o: [
          ["Stop the departure and use the POH checks.", "best", "A plug may be fouled or there may be another fault. Use only approved troubleshooting within your training. If unresolved, get maintenance help."],
          ["Compare power on BOTH with the last flight.", "poor", "Both systems together can hide a fault in one of them. The individual check matters."],
          ["Repeat the run-up at a lower RPM instead.", "poor", "A different test RPM can mask the problem. The limit assumes the specified test conditions."]] },
        { q: "The prescribed recheck still gives an excessive drop. What will you tell Ground?", o: [
          ["“Cancel departure, request taxi back.”", "best", "Return safely for maintenance. Give the exact RPM change, selection and operating conditions to the person investigating."],
          ["“Request a local flight near the airport.”", "poor", "Staying nearby doesn’t resolve an ignition defect or protect you during climbout."],
          ["“Request a longer runway for departure.”", "poor", "Extra runway doesn’t repair the faulty system or restore redundancy."]] }],
      deb: "Check each drop and the difference between them against this airplane’s limits. Record what you saw for maintenance." },
    { id: "taxiw", t: "Windy taxi", reading: "fl1/taxi", acs: ["PA.II.D.R1", "PA.II.A.R3"], src: "AFH 2 · PHAK 14 · Aircraft POH",
      set: "You’re taxiing a conventional high-wing, tricycle-gear trainer. The wind is blowing from behind your left shoulder. Use the normal taxi control positions for this airplane.",
      steps: [
        { q: "Which yoke position fits that quartering tailwind?", o: [
          ["Forward and turned right.", "best", "Turn away from the tailwind and move the elevator down. This puts the left aileron down on the upwind wing."],
          ["Forward and turned left.", "poor", "Forward handles the tail. Turning left raises the upwind aileron, the wrong direction for wind from behind."],
          ["Neutral and turned right.", "poor", "Turning right fits the wing correction, but the tailwind also calls for down elevator."]] },
        { q: "After a turn the wind comes from the right front. What changes?", o: [
          ["Turn right with the elevator neutral.", "best", "Turn into the quartering headwind. The right aileron comes up, and the normal tricycle-gear headwind position here uses neutral elevator."],
          ["Turn left with the elevator neutral.", "poor", "The wind is now from ahead. Raise the aileron on the side it’s coming from."],
          ["Turn right with the elevator down.", "poor", "Keep the yoke turned right but remove the former tailwind elevator correction."]] }],
      deb: "Think about where the wind comes from relative to the nose. Recheck each time you change direction." },
  ],
  fl3: [
    { id: "horn", t: "Stall horn on climbout", reading: "fl3/stall", acs: ["PA.VII.A.R1", "PA.VII.C.R3"], src: "AFH 5 · PHAK 5 · Aircraft POH",
      set: "Climbing after takeoff, you turn your head to answer a passenger. The nose rises, the stall horn sounds and you feel a buffet. You already have takeoff power.",
      steps: [
        { q: "Which action has priority?", o: [
          ["Lower the nose enough to reduce angle of attack.", "best", "Reduce angle of attack promptly. Use appropriate power and coordinated controls, then establish a safe climb as the wing recovers."],
          ["Hold the pitch attitude and wait for acceleration.", "poor", "Power alone can’t guarantee recovery. The warning and buffet mean the wing needs a lower angle of attack now."],
          ["Apply back pressure to keep a positive climb.", "poor", "More back pressure can deepen a stall with very little room for recovery."]] },
        { q: "You’re briefing the next departure. How do you prevent a repeat?", o: [
          ["Set a quiet period and monitor climb speed.", "best", "Brief passengers to interrupt for hazards. Manage pitch, trim and airspeed while scanning for traffic."],
          ["Finish passenger questions during the turn.", "poor", "Turning adds to workload and can increase load factor. Choose a quieter time to talk."],
          ["Use the stall horn as the climb speed cue.", "poor", "Treat the horn as a warning. It leaves far less margin than a cross-check of speed and attitude."]] }],
      deb: "Control angle of attack before trying to save altitude. Keep passenger conversation for a lower-workload time." },
    { id: "wingdrop", t: "A wing drops in a stall", reading: "fl3/stall", acs: ["PA.VII.B.R4", "PA.VII.B.R5"], src: "AFH 5 · FAA-S-ACS-6C PA.VII.B · Aircraft POH",
      set: "During a power-off stall demonstration with an instructor, the left wing drops as the stall breaks. You have plenty of recovery altitude.",
      steps: [
        { q: "Which recovery sequence fits a wing drop without a developed spin?", o: [
          ["Reduce angle of attack, then level with coordinated controls.", "best", "Unstall the wing first. Coordinate the roll, power and configuration changes as your POH specifies."],
          ["Roll hard with opposite aileron, then ease the back pressure.", "poor", "A large aileron input while stalled can aggravate the drop and yaw. Reduce angle of attack first."],
          ["Keep the nose high and pick up the wing with rudder alone.", "poor", "Managing yaw matters, but rudder alone can’t restore attached flow at an excessive angle of attack."]] },
        { q: "For the private airplane single-engine land power-off stall task, what’s the lowest altitude at which the maneuver should be complete?", o: [
          ["1,500 feet above ground level.", "best", "The ACS floor is 1,500 feet AGL. Choose an entry height high enough to finish above it, with added room for training."],
          ["1,500 feet above mean sea level.", "poor", "Mean sea level doesn’t account for terrain. At a high field that altitude could be underground."],
          ["1,000 feet above ground level.", "poor", "That would leave less than the ACS minimum for completing this task."]] }],
      deb: "The wing needs a lower angle of attack to fly again. Practice with an instructor and a recovery margin above the minimum." },
  ],
  fl4: [
    { id: "rwy", t: "Airplane on the runway", reading: "fl4/dec", acs: ["PA.IV.N.R4", "PA.IV.N.R8"], src: "AFH 9 · AIM 4-1-9 · Aircraft POH",
      set: "On short final at a non-towered airport, another airplane rolls onto the runway and stops. The pilot doesn’t answer your call.",
      steps: [
        { q: "What do you do before the next radio call?", o: [
          ["Begin a go-around and avoid the traffic.", "best", "Use the go-around procedure, keep clear and communicate your intentions as workload permits. Watch for the other airplane climbing too."],
          ["Continue to the flare looking for a gap.", "poor", "There’s no assurance the runway will clear. Waiting until the flare leaves fewer options."],
          ["Slow down to give the pilot more time.", "poor", "Slowing on short final reduces stall margin while the conflict remains."]] },
        { q: "Your airplane has full landing flaps extended. How do you handle them during the go-around?", o: [
          ["Use the staged retraction in this airplane’s POH.", "best", "Manage pitch, power, trim and flap changes together. Follow the published initial setting and subsequent speed and climb cues."],
          ["Retract them fully as soon as power comes in.", "poor", "Suddenly losing flap lift near the surface can cause a sink or stall."],
          ["Keep full flaps until you reach pattern altitude.", "poor", "Full landing flap drag can severely limit climb. Use the published procedure for this airplane."]] }],
      deb: "The runway conflict continues during the go-around. Keep the other airplane in sight and account for a possible takeoff." },
    { id: "bounce", t: "A bounce", reading: "fl4/exec", acs: ["PA.IV.N.R2", "PA.IV.N.R3"], src: "AFH 9 · Aircraft POH",
      set: "After a high flare, the airplane hits hard and bounces several feet into the air. The nose is coming down and your landing attitude is gone.",
      steps: [
        { q: "How do you stop this developing into a series of bounces?", o: [
          ["Go around using the published procedure.", "best", "A severe bounce calls for an immediate go-around. Control pitch, add appropriate power and manage configuration for the climb."],
          ["Push the nose down to catch the runway.", "poor", "Forcing the nosewheel down can start porpoising and damage the nose gear."],
          ["Pull sharply to stop the next touchdown.", "poor", "A sudden pull can cause another balloon or stall. Fly a controlled go-around instead."]] },
        { q: "On a later approach you get a slight skip. You’re aligned, in control and have ample runway. What would help soften the next contact?", o: [
          ["Maintain landing attitude with a touch of power.", "best", "For a genuinely slight bounce, maintain the correct attitude and use power as needed. Go around immediately if the landing is in doubt."],
          ["Hold the airplane down with forward pressure.", "poor", "A nose-low touchdown can turn a small skip into a bigger bounce."],
          ["Raise the nose quickly to regain flare height.", "poor", "An abrupt pitch-up can start a second bounce or a stall close to the ground."]] }],
      deb: "A second touchdown can be much harder than the first. Recognize when the safe landing option has disappeared." },
  ],
  fl8: [
    { id: "xw", t: "Gusty crosswind", reading: "fl8/xwind", acs: ["PA.IV.B.R1", "PA.IV.B.R2a"], src: "PHAK 11 · AFH 9 · Aircraft POH",
      set: "Wind is 15 gusting 25 knots, 60° off the runway. Your current crosswind limit is 10 knots. The airplane’s demonstrated crosswind component is 15 knots.",
      steps: [
        { q: "What crosswind should drive the runway decision?", o: [
          ["About 13 knots, rising to 22 in gusts.", "best", "Use wind speed times sine of 60°. Even the steady component exceeds your limit. Choose a more favorable runway, divert or wait."],
          ["About 8 knots, rising to 13 in gusts.", "poor", "Those are approximately the headwind components. Most of this wind is across the runway."],
          ["About 5 knots, rising to 9 in gusts.", "poor", "That estimate would make the situation look manageable. At 60° nearly 87% is crosswind."]] },
        { q: "You choose a runway into the wind. It’s now 10 gusting 20. For this exercise your aircraft guidance and briefing use half the gust spread. What do you add?", o: [
          ["5 knots above the normal target.", "best", "The spread is 20 minus 10. Half of that is 5. Recheck the landing distance, and use the specific guidance for the airplane you fly."],
          ["10 knots above the normal target.", "poor", "Ten is the entire spread. Carrying unnecessary speed can cause a long float."],
          ["15 knots above the normal target.", "poor", "Fifteen is the average wind speed. The exercise calls for half the difference."]] }],
      deb: "Calculate the component, check the gusts and honor the most restrictive applicable limit. A demonstration isn’t a personal target." },
    { id: "stab", t: "Not stabilized", reading: "fl8/stab", acs: ["PA.IV.B.R3a", "PA.IV.N.R1"], src: "AFH 9",
      set: "You’re on final 300 feet above the airport. You’re high, 15 knots fast and descending at 1,200 feet per minute. The runway is long and clear.",
      steps: [
        { q: "What’s the most reliable way to get back on speed, on path and configured?", o: [
          ["Go around and fly another approach.", "best", "Start a go-around now. The approach is already unstable below a useful decision height."],
          ["Steepen the descent to catch the path.", "poor", "You’re already descending rapidly. Chasing the path can make speed and sink rate worse."],
          ["Continue and use more runway to float.", "poor", "Extra pavement doesn’t fix a steep, fast approach or guarantee a controlled touchdown."]] },
        { q: "In good visibility, by what height does the FAA recommend a stabilized approach?", o: [
          ["500 feet above airport elevation.", "best", "The FAA recommends a go-around if you cannot establish a stabilized approach by 500 feet above airport elevation in visual conditions. Remain stable below it too."],
          ["500 feet above mean sea level.", "poor", "Use height over the airport. An MSL value would mean something different at every airport."],
          ["300 feet above airport elevation.", "poor", "At 300 feet, time to correct an error is already short. Plan your decision earlier."]] }],
      deb: "Brief the point at which you will go around before you start the approach. Being over a long runway doesn’t settle the decision." },
    { id: "short", t: "Trees off the end", reading: "fl8/short", acs: ["PA.IV.E.S10", "PA.IV.E.S12"], src: "AFH 6 · Aircraft POH",
      set: "You’ve verified the runway and climb margins. For today’s weight and setup, the training example specifies 58 KIAS over the obstacle and 75 KIAS for best rate. These figures apply only to this example.",
      steps: [
        { q: "Which target best fits the trees beyond the departure end?", o: [
          ["Hold 58 until clear, then accelerate to 75.", "best", "The stated obstacle speed belongs with the short-field performance data. Transition to the normal climb as the procedure directs after clearing the obstacle."],
          ["Climb at 75 from liftoff past the trees.", "poor", "Best rate gains height per minute. The immediate problem is height gained before reaching the trees."],
          ["Split the difference and aim for 67.", "poor", "Averaging the speeds no longer matches either performance case."]] },
        { q: "You find the flap setting doesn’t match the short-field chart. You haven’t begun the roll. What now?", o: [
          ["Match the setup to the chart and verify again.", "best", "Stop and resolve the mismatch. Check all the assumptions behind the distance and climb numbers before committing."],
          ["Keep the setting and use the same speeds.", "poor", "Both distance and climb can change with flap position. The original figures may no longer apply."],
          ["Add another flap stage for extra lift.", "poor", "Added lift comes with drag. More flap can reduce climb and invalidate the chart."]] }],
      deb: "Pick the chart, configuration and sequence together. Use the actual aircraft’s handbook for real speeds and settings." },
  ],
  fl10: [
    { id: "spinrec", t: "An accidental spin", reading: "fl10/spin", acs: ["PA.VII.D.R1", "PA.VII.D.R3"], src: "AFH 5 · Aircraft POH",
      set: "With an instructor at a safe altitude, an inadvertent stall develops into a spin. The airplane is stalled and yawing continuously. You’ve briefed its approved recovery procedure.",
      steps: [
        { q: "Which reference should set the immediate recovery sequence?", o: [
          ["The trained spin recovery for this exact aircraft.", "best", "Use the manufacturer’s spin recovery immediately. Stopping the yaw and breaking the stall are central. Control order and technique are aircraft-specific."],
          ["The normal procedure for leaving a steep spiral.", "poor", "In a spiral the wing is flying and speed builds. Here the wing is stalled and the airplane is autorotating."],
          ["The aileron correction used in a steep turn.", "poor", "Rolling against the spin with aileron can aggravate it. Use the controls and sequence the manufacturer specifies."]] },
        { q: "The approved procedure you’re practicing uses opposite rudder. Rotation has just stopped. What follows in a conventional recovery?", o: [
          ["Neutralize rudder and recover smoothly from the dive.", "best", "Follow the POH. Remove the anti-spin rudder when rotation stops, then avoid excess speed and load during the recovery."],
          ["Hold opposite rudder until the wings are level.", "poor", "Holding anti-spin rudder after rotation stops can start yaw in the other direction."],
          ["Pull back sharply as soon as rotation slows.", "poor", "A sudden pull can cause another stall or excessive load, even when the airplane is moving fast."]] }],
      deb: "Stalls, spins and spirals call for different responses. Brief the specific recovery with an instructor before practicing stalls." },
    { id: "accel", t: "Buffet in a steep turn", reading: "fl10/other", acs: ["PA.VII.C.R5", "PA.V.A.R1"], src: "AFH 5, 10 · PHAK 5",
      set: "In a steep turn you pull harder to stop a descent. The airplane starts to buffet well above the wings-level stall speed. You’re clear of terrain.",
      steps: [
        { q: "How do you respond to this accelerated stall warning?", o: [
          ["Ease the pull, then roll toward level.", "best", "Reduce angle of attack first. Use coordinated controls and appropriate power to recover without a secondary stall."],
          ["Hold the pull and roll more steeply.", "poor", "Pulling in a steeper bank can increase the load factor and deepen the stall."],
          ["Add power while holding the same pitch.", "poor", "Power can help the recovery, but you must first address the wing’s angle of attack."]] },
        { q: "In a coordinated, constant-altitude 60° bank, how does stall speed compare with straight and level at the same weight and configuration?", o: [
          ["About 41% higher at twice the load.", "best", "Two g means stall speed is multiplied by the square root of two, about 1.41. A turn with a different load changes the result."],
          ["About 100% higher at twice the load.", "poor", "The load doubles in this level turn. Stall speed changes with the square root of load factor."],
          ["About the same if power is unchanged.", "poor", "Power alone doesn’t set the load factor. The wing must produce more lift to hold altitude in a bank."]] }],
      deb: "You can reach critical angle of attack at many speeds. Think about what the load on the wing just did." },
  ],
  fl11: [
    { id: "imc", t: "The horizon disappears", reading: "fl11/t180", acs: ["PA.VIII.A.R1", "PA.VIII.A.R2"], src: "AFH 18 · AIM 6-2 · AIM 6-3",
      set: "You’re a VFR pilot at 4,500 ft in thickening haze. The horizon vanishes. Your instruments agree the wings are level. You can’t confirm a clear route back.",
      steps: [
        { q: "Your senses tell you the airplane is banking. What do you do first?", o: [
          ["Stabilize by cross-checking the instruments.", "best", "Use reliable flight instruments to control pitch, bank and airspeed. Maintain a safe altitude and obtain help promptly."],
          ["Bank the other way until it feels level.", "poor", "The inner ear can signal a turn that isn’t happening. Correcting by feel can create a real one."],
          ["Descend to find the ground below the haze.", "poor", "An unverified descent can put you into terrain or obstacles before visibility improves."]] },
        { q: "You have control. What should you include with your callsign on the Approach frequency you’re already using?", o: [
          ["“Mayday, VFR in cloud, 4,500, need help.”", "best", "Open with Mayday, preferably three times. Give the controller your situation and limits, including position and heading as able. Request help reaching visual conditions."],
          ["“Request flight following to destination.”", "poor", "A routine service request hides the urgency and your inability to see outside."],
          ["“Request the latest weather at the field.”", "poor", "Weather is useful information, but the controller also needs to know your immediate problem."]] }],
      deb: "Ask for emergency assistance early. Tell the controller what you can safely do and what you cannot do." },
    { id: "fix", t: "Altitude drift", reading: "fl11/cp", acs: ["PA.VIII.A.R5", "PA.VIII.A.R6"], src: "IFH 6, 7",
      set: "Your instructor assigns 4,500 ft under the hood. You’ve been watching only the attitude indicator and the wings are level. When you look across, the altimeter reads 4,700 ft.",
      steps: [
        { q: "What broke down in your scan?", o: [
          ["Fixation on one instrument.", "best", "A level bank tells you little about altitude trend. Return regularly to the instruments that confirm how the airplane is performing."],
          ["A normal delay in the altimeter.", "poor", "The vertical speed indicator may lag. In this case you stopped checking altitude altogether."],
          ["An error in the heading indicator.", "poor", "The problem is a missed altitude trend. A heading instrument can’t verify it."]] },
        { q: "You’re 200 ft high with clearance and room to correct. Which adjustment fits?", o: [
          ["Set a gentle descent and check the trend.", "best", "Use small pitch and power corrections, cross-check the response and lead the level-off. Trim when stable."],
          ["Hold a steep descent to the target altitude.", "poor", "A high rate for a small error increases the chance of crossing through the target."],
          ["Watch only the altimeter until it’s back.", "poor", "This trades one fixation for another. Keep checking attitude, heading and speed too."]] }],
      deb: "Make a small change, check the trend and trim once stable. Keep checking more than the instrument you just corrected." },
  ],
  wx3: [
    { id: "micro", t: "A sudden gain on final", reading: "wx3/shear", acs: ["PA.III.B.R3", "PA.VII.A.R4"], src: "AWH 22 · AIM 7-1 · AFH 9 · Aircraft POH",
      set: "On final near a building shower, rain streaks evaporate before reaching the ground. Your airspeed suddenly gains 15 knots and the airplane rises above the approach path.",
      steps: [
        { q: "What hazard makes it dangerous to chase the extra speed by reducing power?", o: [
          ["A downdraft followed by a tailwind.", "best", "This may be microburst wind shear. Discontinue the approach and immediately fly the appropriate wind shear escape procedure. A sudden loss can follow that initial gain."],
          ["A steady headwind through touchdown.", "poor", "The gain is abrupt near a shower. Assuming it will continue can leave you low on power when it reverses."],
          ["A permanent increase in airspeed margin.", "poor", "The extra speed may disappear in seconds. Following it with a large power reduction can leave you unable to arrest a descent."]] },
        { q: "You’re safely clear. Tower still reports microburst alerts on the approach. What now?", o: [
          ["Stay well clear and arrange another plan.", "best", "Delay well clear if fuel and conditions permit, or divert. Pass along what you observed when it’s safe to do so."],
          ["Try again on a slightly steeper approach.", "poor", "A steeper path doesn’t keep you out of a downdraft or reverse the wind change."],
          ["Follow a larger airplane through the area.", "poor", "A preceding airplane doesn’t guarantee safe conditions a minute later, especially for a lighter trainer."]] }],
      deb: "A gain can be the first part of a severe loss. Avoid an approach into suspected microburst activity and use the aircraft’s escape procedure if encountered." },
    { id: "wake2", t: "A jet takes off ahead of you", reading: "wx3/wake", acs: ["PA.III.B.R3"], src: "AIM 7-4",
      set: "A large jet departs on your runway. You’re next, but you missed its rotation point and your trainer can’t match its climb. Tower offers an immediate departure.",
      steps: [
        { q: "What do you tell Tower?", o: [
          ["“Unable immediate, request delay for wake.”", "best", "Ask for spacing. When departing behind a larger aircraft, the usual avoidance plan is to rotate before it and stay above its climb path until clear. You can’t assure that here."],
          ["“Ready, we’ll stay below the jet’s path.”", "poor", "Vortices sink behind the lifting aircraft. Staying below can put you directly in them."],
          ["“Ready, we’ll lift off beyond its rotation.”", "poor", "The jet starts generating significant wake as it lifts off. Rotating farther along the runway can take you into that wake."]] },
        { q: "Later, a helicopter hovers low beside your taxi route. How do you account for it?", o: [
          ["Wait or route well clear of rotor outwash.", "best", "Outwash can reach roughly three rotor diameters and can drift with the wind. Request a route with ample clearance or wait until the hazard passes."],
          ["Pass close behind while it’s stationary.", "poor", "A stationary hover can produce powerful outwash in every direction."],
          ["Taxi under the tips at walking speed.", "poor", "Going slowly won’t prevent upset or debris damage close to the rotor."]] }],
      deb: "Watch the preceding airplane’s path, account for wind and ask for more time whenever wake clearance is uncertain." },
  ],
  rc1: [
    { id: "nordo", t: "Radio dies near the tower", reading: "rc1/lost", acs: ["PA.III.A.R1", "PA.III.A.R2"], src: "AIM 4-2-13 · AIM 4-3-13 · 14 CFR 91.129(d) · 14 CFR 91.125",
      set: "You’re ten miles from an operating Class D airport in clear daylight. After the usual checks you can neither transmit nor receive. The transponder works. You intend to land there.",
      steps: [
        { q: "How do you begin the VFR arrival?", o: [
          ["Set 7600 and determine traffic flow from outside.", "best", "Remain outside until you know the flow. Stay VFR, fit in with the traffic and maintain sight of the tower for light signals. You need landing clearance."],
          ["Set 7600 and turn directly onto short final.", "poor", "The code reports a communications failure. It cannot establish spacing or authorize landing."],
          ["Keep 1200 and enter midfield to look for traffic.", "poor", "First establish the traffic flow from outside. The working transponder can also tell ATC about your failure."]] },
        { q: "You join the pattern and receive a steady red light in flight. What do you do?", o: [
          ["Give way and continue circling.", "best", "Steady red in the air means yield and keep circling. Watch for further signals and keep clear of traffic."],
          ["Make a full-stop landing and wait.", "poor", "A stop instruction applies to steady red on the ground. You’re still airborne."],
          ["Return for landing and look for green.", "poor", "Return for landing is flashing green. You haven’t received either green signal."]] }],
      deb: "Learn the light signals before you need them and remember which ones change meaning once you’re on the ground." },
    { id: "say", t: "An unclear instruction", reading: "rc1/tech", acs: ["PA.III.A.R1", "PA.III.A.R4"], src: "AIM 4-2 · AIM 4-3-18 · 14 CFR 91.129(i)",
      set: "You’re Skyhawk 831FW, stopped short of Runway 18. A burst of static covers part of Tower’s instruction. You hear the runway number but can’t tell whether Tower said “cross” or “hold short.”",
      steps: [
        { q: "Which call resolves the uncertainty while you remain stopped?", o: [
          ["“Tower, Skyhawk 831FW, say again runway instruction.”", "best", "Ask for the part you missed. Stay short until the clearance is clear. Repeat the runway assignment and any hold-short instruction."],
          ["“Tower, Skyhawk 831FW, roger, at the runway now.”", "poor", "Roger acknowledges receipt but tells Tower nothing about the part lost in static."],
          ["“Tower, Skyhawk 831FW, crossing behind the traffic.”", "poor", "A guess in a readback doesn’t authorize a crossing. Ask explicitly and wait for the answer."]] },
        { q: "Tower confirms a hold-short instruction for Runway 18. Which readback is complete?", o: [
          ["“Hold short Runway One Eight, Skyhawk 831FW.”", "best", "Read back the action and the named runway. Tower can now verify both before you move."],
          ["“Holding here at the line, Skyhawk 831FW.”", "poor", "Here may seem obvious from the cockpit, but it doesn’t identify which runway you’re protecting."],
          ["“Runway One Eight, standing by, Skyhawk 831FW.”", "poor", "You repeated the runway. The missing action is the part that keeps it clear."]] }],
      deb: "If an instruction is unclear, stop somewhere safe and resolve the uncertainty. Use your callsign so the answer goes to the right cockpit." },
  ],
  rg1: [
    { id: "pax", t: "A friend wants a ride", reading: "rg1/solo", acs: ["PA.I.A.K2", "PA.II.A.R4"], src: "14 CFR 61.89 · 14 CFR 61.87(n)",
      set: "You hold a student pilot certificate and have just soloed. A friend offers to help look for traffic on the next local flight. Your instructor will watch from the ground.",
      steps: [
        { q: "Can the friend come along while you act as PIC?", o: [
          ["No, a student pilot can’t carry a passenger.", "best", "Carrying a passenger as student PIC is prohibited. Your friend can watch from the ground."],
          ["Yes, if the friend pays none of the cost.", "poor", "Payment is a separate issue. Even an unpaid friend is a passenger."],
          ["Yes, with permission from the instructor.", "poor", "An instructor can set additional limits, but cannot waive this restriction."]] },
        { q: "For a later solo, the only endorsement for this make and model is 95 days old. What now?", o: [
          ["Get a current solo endorsement before flying.", "best", "Have the authorized instructor complete the necessary training and update your logbook for this make and model. The endorsement must meet the 90-day rule."],
          ["Fly in the pattern until the end of the month.", "poor", "Count back 90 days from the flight. The calendar month has no bearing here."],
          ["Use a recent endorsement for a similar model.", "poor", "Similar handling doesn’t make a different make or model qualify."]] }],
      deb: "Solo privileges are specific to the pilot, airplane and authorized operation. Check the date and every limitation in the logbook." },
    { id: "vis", t: "Solo visibility", reading: "rg1/lim", acs: ["PA.I.D.R3", "PA.I.C.R1"], src: "14 CFR 61.89(a) · 14 CFR 91.155",
      set: "You’re a student pilot planning a daytime solo. The surface visibility is 4 statute miles in haze, and your instructor’s endorsement requires 5 miles. Other conditions are good.",
      steps: [
        { q: "Which limit controls today’s departure?", o: [
          ["Wait until you meet the 5-mile condition.", "best", "Your instructor can set a stricter visibility limit. You need to meet those limits and the applicable VFR rules."],
          ["Use the 3-mile student daytime minimum.", "poor", "Three miles is a daytime student minimum, but it cannot override the instructor’s tighter limit."],
          ["Use only the airspace visibility minimum.", "poor", "The airspace minimum is just one check. Student restrictions and logbook limitations also apply."]] },
        { q: "Later you launch in 8 miles. Visibility ahead is visibly shrinking toward your limit. It’s clear behind. What now?", o: [
          ["Turn back or divert while still in good VFR.", "best", "Preserve visual references and a clear route to suitable weather. Get ATC help early if needed."],
          ["Continue until visibility actually drops below 3.", "poor", "Waiting for a breach of the general minimum consumes the margin set by your instructor."],
          ["Descend to follow a road through the haze.", "poor", "A lower path can add obstructions and less space to maneuver without improving flight visibility."]] }],
      deb: "Apply the strictest applicable restriction. Choose an exit while the weather still gives you enough visibility to use it." },
  ],
  rg3: [
    { id: "night45", t: "Night fuel", reading: "rg3/fuel", acs: ["PA.I.D.R6", "PA.VI.A.R3"], src: "14 CFR 91.151 · PHAK 16",
      set: "A night VFR flight will take 1 hour 30 minutes to the first planned landing, including the expected wind. You have 2 hours of usable fuel at the planned normal cruise rate.",
      steps: [
        { q: "Considering just the flight and required cruise reserve, where do you stand?", o: [
          ["Short by 15 minutes.", "best", "You need 90 minutes plus 45 at normal cruise, or 135 minutes. You have 120. Add fuel within the loading limits or shorten the first leg before leaving."],
          ["Exactly at minimum.", "poor", "That would use the 30-minute day rule. This flight is at night."],
          ["Ahead by 15 minutes.", "poor", "The night reserve must still be available in the plan after flying to the first landing point."]] },
        { q: "You keep the route and want a full hour of fuel remaining at landing. How much total flight endurance does that plan need?", o: [
          ["2 hours 30 minutes.", "best", "Add the 60-minute personal target to the 90-minute leg. Check actual burn rates for each phase and loading before departure."],
          ["2 hours 15 minutes.", "poor", "Two hours fifteen meets the simplified legal calculation. The personal target adds another quarter hour."],
          ["2 hours 45 minutes.", "poor", "That would leave 75 minutes. It’s more than the chosen target, and any extra fuel needs a weight check."]] }],
      deb: "Separate what the rule requires at departure from the cushion you personally want to land with. Budget for taxi, climb, delay and diversion too." },
    { id: "eltx", t: "Out-of-date checks", reading: "rg3/eq", acs: ["PA.I.B.K1b", "PA.II.B.R2"], src: "14 CFR 91.207 · 14 CFR 91.413 · 14 CFR 91.215",
      set: "During a records check you notice that the marked replacement date on a required emergency locator transmitter battery was last month. There is no exception for this planned flight.",
      steps: [
        { q: "What resolves the expired ELT battery for this flight?", o: [
          ["Have it serviced and the new date recorded.", "best", "Arrange replacement or recharge as applicable and verify the date marking and entry. The ELT inspection has its own 12-calendar-month interval."],
          ["Rely on a successful transmitter check.", "poor", "A brief test won’t establish that enough battery life remains for a search."],
          ["Use the last annual inspection date.", "poor", "The battery deadline can fall between inspections. The annual signoff doesn’t extend it."]] },
        { q: "The transponder was last tested 25 calendar months ago. Your flight requires one and you have no deviation authorization. What needs to happen?", o: [
          ["Obtain the required transponder test before use.", "best", "The test and inspection must be current within the preceding 24 calendar months. Resolve it before using the unit on this route."],
          ["Ask ATC to verify the altitude on departure.", "poor", "A controller’s check of your displayed altitude is different from the required inspection."],
          ["Use the installed transponder in standby mode.", "poor", "Standby won’t meet the operating requirement for this flight."]] }],
      deb: "Inspect the actual dates and entries. Battery life, ELT inspection and transponder testing are three separate checks." },
  ],
  ad1: [
    { id: "attitude", t: "Talking yourself into it", reading: "ad1/att", acs: ["PA.I.H.R2"], src: "PHAK 2",
      set: "The weather ahead is closing in. You have a clear diversion behind you, but keep thinking, “It doesn’t matter what I do now.”",
      steps: [
        { q: "Which attitude is blocking the decision?", o: [
          ["Resignation.", "best", "You still have influence over the outcome. Name one safe action you can take now, such as turning toward known good weather."],
          ["Invulnerability.", "poor", "Invulnerability sounds like a belief that the risk can’t happen to you. Here you’ve given up on affecting it."],
          ["Impulsivity.", "poor", "Impulsivity pushes action before evaluation. Here the danger is failing to act at all."]] },
        { q: "Now the thought changes to “Just pick any heading, quickly.” You have control and time to choose safely. What’s the best response?", o: [
          ["“Check the escape route, then act.”", "best", "Check terrain, weather, airspace and fuel for the known safe option, then take it. Keep the check brief enough to preserve the escape."],
          ["“I can handle worse than this.”", "poor", "Confidence alone won’t tell you which way to turn. The pilot needs a usable path out."],
          ["“Wait for someone to decide for me.”", "poor", "This returns to resignation. ATC can help, but you still need to fly the airplane and make a decision."]] }],
      deb: "Pair each warning thought with a concrete action. Naming the attitude helps only if it changes the next choice." },
    { id: "pave", t: "Risks that add up", reading: "ad1/pave", acs: ["PA.I.D.R1", "PA.I.D.R4"], src: "PHAK 2 · AC 60-22",
      set: "You slept poorly. There’s an unresolved maintenance note, rain on the route and a passenger who has to be home tonight. You tell yourself each issue looks small.",
      steps: [
        { q: "What does a PAVE review reveal here?", o: [
          ["Pilot, aircraft, environment and schedule risks interact.", "best", "Fatigue erodes attention, a fault adds workload and schedule pressure can discourage a diversion. Stop to resolve each item."],
          ["The passenger deadline is the main weather risk.", "poor", "The schedule is external pressure. Don’t let it crowd the pilot, aircraft and weather out of the decision."],
          ["A legal weather report resolves the other concerns.", "poor", "The weather can be legal while the pilot is unfit or the airplane unairworthy."]] },
        { q: "The passenger finds a train. What still needs to happen before you go?", o: [
          ["Reassess fitness, the defect and the weather.", "best", "Removing pressure helps. Rest if necessary, establish airworthiness and get an acceptable route briefing before deciding again."],
          ["Launch solo with less weight and more fuel.", "poor", "A lighter airplane doesn’t cure fatigue or establish whether the fault is allowable."],
          ["Wait until the rain stops at the departure field.", "poor", "A dry runway at home answers only a small part of the route weather question."]] }],
      deb: "PAVE helps separate the risks. One unresolved stop condition is enough to delay even if everything else improves." },
  ],
  ap6: [
    { id: "gun", t: "Light signals on the ground", reading: "ap6/gun", acs: ["PA.III.A.R1", "PA.II.D.R4"], src: "14 CFR 91.125 · AIM 4-3-13",
      set: "Your radio fails on a taxiway at a towered airport. You’ve stopped clear of the runway, the tower can see you and you’ve established that the light signals are for you.",
      steps: [
        { q: "Tower directs a flashing green light at you. What does it authorize?", o: [
          ["Taxi on the understood route, holding short of runways.", "best", "On the ground, flashing green clears you to taxi. Resolve any doubt about the route and stay short of runways without specific authorization."],
          ["Take off when ready.", "poor", "Steady green on the ground clears takeoff. You saw a flashing light."],
          ["Return to parking.", "poor", "Flashing white directs you back to the starting point on the airport."]] },
        { q: "Later, after an authorized crossing begins, tower flashes red at you while you’re still on the runway. What now?", o: [
          ["Taxi clear of the runway in use.", "best", "On the ground, flashing red tells you to clear the active runway. Acknowledge as appropriate when safe."],
          ["Stop in position on the runway.", "poor", "Steady red means stop on the ground. Check the flashing pattern too."],
          ["Return to your original parking spot.", "poor", "That’s flashing white. The flashing red instruction is to get clear of the runway."]] }],
      deb: "Identify whether you’re on the surface or in flight first. Then separate color from steady or flashing light." },
    { id: "circle", t: "The segmented circle", reading: "ap6/seg", acs: ["PA.III.B.R1"], src: "14 CFR 91.126(b) · AIM 4-3-3 · AIM 4-3-4",
      set: "You’re joining the pattern at an unfamiliar non-towered airport. The segmented circle and its traffic pattern indicators are visible, and the airport information confirms the same traffic direction.",
      steps: [
        { q: "You’ll land west on 27. The short arm at its approach end reaches north, so you’ll fly south on base. Which way will you turn?", o: [
          ["Plan right turns for this runway.", "best", "From southbound base to westbound final is a right turn. Check the traffic flow, self-announce as appropriate and avoid other aircraft."],
          ["Use left turns as the general rule.", "poor", "Left is the usual default only in the absence of a different published or indicated direction."],
          ["Copy the last aircraft on the radio.", "poor", "Another pilot may be using the opposite end or making a mistake. Verify your own runway and direction."]] },
        { q: "The windsock is fully extended. Can you read an exact wind speed from it?", o: [
          ["No, confirm speed with a current wind report.", "best", "A fully extended sock is a useful warning about strength and direction. Its design and gusts matter, and wind can exceed full extension."],
          ["Yes, it means exactly 15 knots at the field.", "poor", "A standard sock may extend fully around 15 knots, but stronger winds can look the same."],
          ["Yes, it measures the runway crosswind directly.", "poor", "The sock indicates wind direction and gives a rough sense of strength. The runway angle determines the crosswind component."]] }],
      deb: "Read traffic direction for the specific runway end. Use the windsock for a local wind check and verify the actual conditions." },
  ],
};
