// Scenario cards, set 3 (same format as data/scenarios.js): flight lessons and modules.
export const SCEN3 = {
  fl1: [
    { id: "mag", t: "The magneto check", reading: "fl1/run", acs: ["PA.II.B.R2", "PA.II.A.R2"], src: "AFH 2 · PHAK 7 · 172SIM Rev. 5 §4 · 14 CFR 91.7",
      set: "At the run-up area in a round-gauge 172S, you start at 1,800 RPM on BOTH. You see 1,700 on RIGHT and 1,550 on LEFT, returning to BOTH between checks. This handbook allows a 150 RPM drop per side and 50 RPM difference.",
      steps: [
        { q: "Which limits did the check exceed?", o: [
          ["The left drop and the difference.", "best", "The right drop is 100 RPM and the left drop is 250. The difference is 150. Stop the departure and resolve the problem even if the engine sounds smooth on BOTH."],
          ["The left drop but not the difference.", "poor", "The two drops differ by 150 RPM. That’s three times the allowed 50 RPM spread."],
          ["The difference but neither drop.", "poor", "Subtract each reading from 1,800. On LEFT the engine lost 250 RPM, which is 100 beyond the limit."]] },
        { q: "After a recheck with your instructor, selecting LEFT still costs 250 RPM. The engine runs smoothly on BOTH. What do you tell Ground?", o: [
          ["“Cancel departure, request taxi back.”", "best", "A smooth engine on BOTH can hide an ignition fault. Taxi back as cleared. Give maintenance the switch positions, RPM readings and conditions."],
          ["“Request closed traffic for an engine check.”", "poor", "A short circuit of the pattern still puts you in a climb with an unresolved ignition problem. Resolve it on the ground."],
          ["“Request full length for a power check.”", "poor", "Extra runway could give you time to notice a power loss on the roll. It can’t restore the missing ignition margin after liftoff."]] }],
      deb: "Subtract each reading from BOTH. Then compare the two drops. A pass requires meeting both limits in the handbook for that airplane." },
    { id: "taxiw", t: "Windy taxi", reading: "fl1/taxi", acs: ["PA.II.D.R1", "PA.II.A.R3"], src: "AFH 2 · PHAK 14 · 172SIM Rev. 5 §4",
      set: "You’re taxiing a 172S with the wind coming from behind your left shoulder. The propeller is at low power.",
      steps: [
        { q: "How do you position the yoke for that quartering tailwind?", o: [
          ["Forward and turned right.", "best", "Turn away from the tailwind and move the elevator down. This puts the left aileron down on the upwind wing."],
          ["Forward and turned left.", "poor", "Forward handles the tail. Turning left raises the upwind aileron, the wrong direction for wind from behind."],
          ["Neutral and turned right.", "poor", "Turning right fits the wing correction, but the tailwind also calls for down elevator."]] },
        { q: "You turn onto another taxiway in the 172S. Now the wind is from the right front. How do you position the controls?", o: [
          ["Turn right with the elevator neutral.", "best", "Turn into the quartering headwind. The right aileron comes up, and the normal tricycle-gear headwind position here uses neutral elevator."],
          ["Turn left with the elevator neutral.", "poor", "The wind is now from ahead. Raise the aileron on the side it’s coming from."],
          ["Turn right with the elevator down.", "poor", "Keep the yoke turned right but remove the former tailwind elevator correction."]] }],
      deb: "For this tricycle-gear trainer, turn into a quartering headwind and dive away from a quartering tailwind. Recheck the wind after each turn." },
  ],
  fl3: [
    { id: "horn", t: "Stall horn on climbout", reading: "fl3/stall", acs: ["PA.VII.A.R1", "PA.VII.C.R3"], src: "AFH 5 · PHAK 5 · Aircraft POH",
      set: "Climbing after takeoff, you turn your head to answer a passenger. The nose rises, the stall horn sounds and you feel a buffet. You already have takeoff power.",
      steps: [
        { q: "You’re close to the ground. Which control change has priority?", o: [
          ["Lower the nose enough to reduce angle of attack.", "best", "Reduce angle of attack promptly. Maintain coordination and use appropriate power. As the wing recovers, establish a safe climb without pulling it back into a stall."],
          ["Hold pitch and let takeoff power build speed.", "poor", "Even full power can leave the wing at too high an angle of attack. The horn and buffet are warnings to act now."],
          ["Increase pitch to preserve the climb angle.", "poor", "Pulling harder can deepen the stall. That can cost more height than promptly reducing the angle of attack."]] },
        { q: "For the next takeoff, what will help you catch the problem before the horn sounds?", o: [
          ["Pause conversation and check pitch and speed.", "best", "Brief passengers to speak up about hazards. Cross-check climb attitude and airspeed while scanning for traffic."],
          ["Set takeoff trim and hold a steady yoke force.", "poor", "Takeoff trim helps with control forces. A given force won’t hold a particular speed as the airplane accelerates or the configuration changes."],
          ["Use a positive rate of climb as your speed check.", "poor", "You can still be climbing while airspeed decays. Watch the attitude and airspeed trend before the climb disappears."]] }],
      deb: "A rising nose and falling airspeed can be the first warning. Take care of the wing before trying to save altitude." },
    { id: "wingdrop", t: "A wing drops in a stall", reading: "fl3/stall", acs: ["PA.VII.B.R4", "PA.VII.B.R5"], src: "AFH 5 · FAA-S-ACS-6C PA.VII.B · Aircraft POH",
      set: "During a power-off stall demonstration with an instructor, the left wing drops as the stall breaks. You have plenty of recovery altitude.",
      steps: [
        { q: "Which recovery sequence fits a wing drop without a developed spin?", o: [
          ["Reduce angle of attack, then level with coordinated controls.", "best", "Unstall the wing first. Coordinate the roll, power and configuration changes as your POH specifies."],
          ["Roll hard with opposite aileron, then ease the back pressure.", "poor", "A large aileron input while stalled can aggravate the drop and yaw. Reduce angle of attack first."],
          ["Keep the nose high and pick up the wing with rudder alone.", "poor", "Managing yaw matters, but rudder alone can’t restore attached flow at an excessive angle of attack."]] },
        { q: "For a private pilot power-off stall in a single-engine landplane over level terrain at 2,200 ft MSL, what’s the lowest ACS completion altitude?", o: [
          ["3,700 ft MSL.", "best", "The minimum is 1,500 ft above the ground. Add that to 2,200 ft for a 3,700 ft MSL floor. Start high enough to complete recovery with extra room."],
          ["3,200 ft MSL.", "poor", "That would leave 1,000 ft above this terrain, 500 ft short of the minimum for this task."],
          ["5,200 ft MSL.", "poor", "That gives 3,000 ft above the ground, the multiengine minimum. Extra training margin is sensible, but the single-engine task has a lower floor."]] }],
      deb: "The wing needs a lower angle of attack to fly again. Practice with an instructor and a recovery margin above the minimum." },
  ],
  fl4: [
    { id: "rwy", t: "Airplane on the runway", reading: "fl4/dec", acs: ["PA.IV.N.R4", "PA.IV.N.R8"], src: "AFH 9 · AIM 4-1-9 · 172SPHBUS-04 §4",
      set: "On short final at a non-towered airport, another airplane rolls onto the runway and stops. The pilot doesn’t answer your call.",
      steps: [
        { q: "What do you do before the next radio call?", o: [
          ["Begin a go-around and avoid the traffic.", "best", "Use the go-around procedure, keep clear and communicate your intentions as workload permits. Watch for the other airplane climbing too."],
          ["Continue until the other pilot replies.", "poor", "Traffic may still be on the runway when you reach it. A reply won’t give you a clear landing surface."],
          ["Slow to give the other pilot time to roll.", "poor", "Slowing on short final cuts into stall margin while the runway stays occupied."]] },
        { q: "In the Nav III 172S, you start the go-around from full flaps. As you control pitch and direction, what flap change follows full power?", o: [
          ["Select 20° and establish the climb.", "best", "This handbook calls for 20° immediately after full power and a 60 KIAS climb. For obstacles, reduce to 10° and keep a safe speed until clear. Wait for a safe altitude and 65 KIAS before raising the last 10°."],
          ["Select flaps up to cut the drag.", "poor", "You’d lose a lot of flap lift at once. The airplane can sink or stall close to the runway."],
          ["Hold full flaps until clear of traffic.", "poor", "Full landing flaps add drag that can keep the airplane from climbing. Manage the traffic and use the staged flap procedure together."]] }],
      deb: "Expect the other airplane to take off. Keep it in sight if possible and adjust your flight path to stay clear while you climb." },
    { id: "bounce", t: "A bounce", reading: "fl4/exec", acs: ["PA.IV.N.R2", "PA.IV.N.R3"], src: "AFH 9 · Aircraft POH",
      set: "You flare high, hit hard and bounce several feet into the air. The nose drops and the landing attitude is gone. There’s still runway ahead.",
      steps: [
        { q: "What do you do before the airplane settles again?", o: [
          ["Apply power and start a go-around.", "best", "A severe bounce calls for an immediate go-around. Use the published procedure, control pitch and direction and be ready for another contact as power takes effect."],
          ["Lower the nose to end the bounce.", "poor", "Forcing the airplane back down can cause a nosewheel-first touchdown and a series of worse bounces."],
          ["Add power to cushion the landing.", "poor", "That can help after a very small skip. Here you’ve lost the landing attitude after a hard bounce. Go around now."]] },
        { q: "On a different flight you get a slight skip. You’re aligned, in control and have ample runway. If you continue the landing, how will you soften the next contact?", o: [
          ["Set the landing attitude and add power as needed.", "best", "For a very slight bounce, smoothly correct the pitch and use just enough power to cushion the touchdown. Go around immediately if there’s any doubt."],
          ["Ease forward to put the wheels back on the runway.", "poor", "Forward pressure can put the nosewheel down first, turning a skip into a larger bounce."],
          ["Raise the nose to get back to the original flare height.", "poor", "Trying to climb back up on pitch alone can use up the speed you need for control."]] }],
      deb: "Judge the height of the bounce and what happened to the nose. A hard bounce with lost landing attitude calls for a go-around." },
  ],
  fl8: [
    { id: "xw", t: "Gusty crosswind", reading: "fl8/xwind", acs: ["PA.IV.B.R1", "PA.IV.B.R2a"], src: "PHAK 11 · AFH 9",
      set: "Wind is 15 gusting 25 knots, 60° off the runway. Your current crosswind limit is 10 knots. The airplane’s demonstrated crosswind component is 15 knots.",
      steps: [
        { q: "Assuming the direction holds, how much wind is across the runway?", o: [
          ["About 13 knots, rising to 22 in gusts.", "best", "At 60° about 87% of the wind is crosswind. Multiply 15 and 25 by 0.87. Even the steady 13 kt exceeds your limit. Choose another runway, wait or divert."],
          ["About 8 knots, rising to 13 in gusts.", "poor", "Half of this 60° wind acts along the runway. The larger component is across it."],
          ["About 15 knots, rising to 25 in gusts.", "poor", "That would be a direct crosswind. At 60° a little less than the full wind speed acts across the runway."]] },
        { q: "Later the wind is straight down a new runway at 10 kt gusting to 20. Using the usual half-gust rule, how much do you add to your approach speed?", o: [
          ["5 knots above the normal target.", "best", "The gust spread is 20 − 10 = 10 kt. Add half of it, 5 kt, to your normal approach speed. Expect a little more float."],
          ["10 knots above the normal target.", "poor", "Ten is the entire spread. Carrying unnecessary speed can cause a long float."],
          ["15 knots above the normal target.", "poor", "Fifteen is the average wind speed. The rule adds half the 10 kt spread."]] }],
      deb: "At 60° across, expect almost nine tenths of the wind as crosswind. Check the actual component near a limit. A demonstration in the handbook doesn’t change your personal limit." },
    { id: "stab", t: "Fast on final", reading: "fl8/stab", acs: ["PA.IV.B.R3a", "PA.IV.N.R1"], src: "AFH 9",
      set: "You’re on final 300 feet above the airport. You’re high, 15 knots fast and descending at 1,200 feet per minute. The runway is long and clear.",
      steps: [
        { q: "You’re already 15 knots fast. What’s your plan?", o: [
          ["Go around and fly another approach.", "best", "You’re high, fast and sinking rapidly at 300 ft. Fly the go-around now. Trying to fix all three close to the ground leaves little room for a smooth flare."],
          ["Reduce power to steepen the descent.", "poor", "You’re already losing 20 ft each second. Steepening the descent leaves even less time to arrest the sink."],
          ["Shift the aim point farther downfield.", "poor", "A new aim point won’t remove the excess speed or high sink rate. You still need a controlled approach and touchdown."]] },
        { q: "For the next approach in good visual conditions, what height does the Airplane Flying Handbook give as a typical point to be stable or go around?", o: [
          ["500 ft above airport elevation.", "best", "In visual conditions, plan to be stable by 500 ft above airport elevation and stay stable. If your own limit calls for an earlier decision, follow it."],
          ["1,000 ft above airport elevation.", "poor", "That’s the typical instrument-conditions figure. An earlier decision can be a good choice, but the handbook gives a different visual reference."],
          ["300 ft above airport elevation.", "poor", "The handbook also calls for an immediate go-around if a typical piston airplane becomes unstable below 300 ft AGL in the pattern. Don’t wait until then to check stability."]] }],
      deb: "A 1,200 ft/min descent uses 20 ft every second. From 300 ft that’s about 15 seconds at a steady rate. Decide early." },
    { id: "short", t: "Trees off the end", reading: "fl8/short", acs: ["PA.IV.E.S10", "PA.IV.E.S12"], src: "AFH 6 · 172SPHBUS-04 §4, 5 · FAA-S-ACS-6C PA.IV.E",
      set: "You’re briefing a short-field takeoff over trees at sea level. The Nav III 172S weighs 2,550 lb. The takeoff table shows 56 KIAS at 50 ft with 10° flaps. The flaps-up chart gives 74 KIAS for best rate.",
      steps: [
        { q: "When do you plan to start accelerating from 56 toward 74 KIAS?", o: [
          ["Once you’ve cleared the trees.", "best", "Use 56 KIAS with 10° flaps until clear. With a positive climb, accelerate and retract slowly above 60 KIAS. The 74 KIAS sea-level best rate applies with flaps up."],
          ["At the first sign of a climb.", "poor", "A positive climb is a useful check. Accelerating early can cost you height before you reach the trees."],
          ["At 50 ft above the runway.", "poor", "The 50 ft point applies to a simulated obstacle on the test. Real trees can be taller or farther away. Plan for the actual obstacle and keep the published speed until clear."]] },
        { q: "Before rolling, you find the flaps up. Your short-field takeoff chart assumes 10°. What now?", o: [
          ["Set 10° and verify the setup before rolling.", "best", "Hold position. Confirm actual flap position, checklist items and chart assumptions. Resolve any mismatch before using the calculated distances."],
          ["Keep the flaps up and use the chart speeds.", "poor", "The 10° chart assumes lift and drag for that setting. Its distances and speeds don’t describe a flaps-up takeoff."],
          ["Start the roll and select 10° at liftoff.", "poor", "Changing flap position during the roll adds workload and changes the performance behind the chart."]] }],
      deb: "Read the configuration beside each speed. A short-field obstacle speed and a clean climb speed apply to different parts of this takeoff." },
  ],
  fl10: [
    { id: "spinrec", t: "An accidental spin", reading: "fl10/spin", acs: ["PA.VII.D.R1", "PA.VII.D.R3"], src: "AFH 5 · 172SIM Rev. 5 §3",
      set: "During stall training at a safe altitude with an instructor, your round-gauge 172S stalls and starts spinning to the right. You’ve briefed this airplane’s spin recovery.",
      steps: [
        { q: "With throttle idle and ailerons neutral, which control sequence comes next in this 172S?", o: [
          ["Full left rudder, then move the yoke forward.", "best", "Use full rudder against the right rotation. Just after the rudder reaches the stop, move the yoke briskly forward enough to break the stall. Hold those inputs until rotation stops."],
          ["Full right rudder, then move the yoke forward.", "poor", "Right rudder is in the direction of this spin. The handbook calls for full opposite rudder followed by forward elevator to break the stall."],
          ["Full left rudder, then roll left with aileron.", "poor", "The rudder direction is correct. Keep the ailerons neutral. An aileron input can make the spin worse and leaves the stall uncorrected."]] },
        { q: "You’ve applied opposite rudder and forward elevator in this 172S. Rotation has just stopped. What follows?", o: [
          ["Center the rudder and recover smoothly from the dive.", "best", "Once rotation stops, neutralize the rudder. Make a smooth pullout to avoid another stall or excessive load."],
          ["Keep opposite rudder in until the nose reaches level.", "poor", "Holding anti-spin rudder after rotation stops can start yaw in the other direction."],
          ["Center the rudder and pull quickly to minimize height loss.", "poor", "The rudder timing is right, but a sharp pull can bring on another stall or impose excessive loads."]] }],
      deb: "A spin includes a stall. In a spiral the wing is still flying and speed builds. Learn the specific recovery for your airplane with an instructor." },
    { id: "accel", t: "Buffet in a steep turn", reading: "fl10/other", acs: ["PA.VII.C.R5", "PA.V.A.R1"], src: "AFH 5, 10 · PHAK 5",
      set: "In a steep turn you pull harder to stop a descent. The airplane starts to buffet well above the wings-level stall speed. You’re clear of terrain.",
      steps: [
        { q: "What do you change first?", o: [
          ["Ease the pull, then roll toward level.", "best", "Reduce angle of attack first. Use coordinated controls and appropriate power. Return smoothly to your flight path to avoid a second stall."],
          ["Roll level while holding back pressure.", "poor", "Reducing bank helps, but holding the pull can keep the wing near the stall. Unload first so you can roll with coordinated controls."],
          ["Add power while holding the same pitch.", "poor", "Power can help the recovery, but you must first address the wing’s angle of attack."]] },
        { q: "In a coordinated 60° bank at constant altitude, how does stall speed compare with wings-level flight at the same weight and configuration?", o: [
          ["About 41% higher.", "best", "A level 60° turn requires twice the lift, or 2 g. Stall speed scales with the square root of load factor. Multiply by about 1.41."],
          ["About 100% higher.", "poor", "The load doubles. Stall speed increases with the square root of the load factor, so it increases less than the load does."],
          ["About 60% higher.", "poor", "You can’t use bank angle as a percentage. A 60° level turn requires 2 g, so multiply stall speed by the square root of two."]] }],
      deb: "A level 60° bank means twice the load and roughly 40% more stall speed. The shortcut assumes a coordinated, level turn. Changing the pull changes the load." },
  ],
  fl11: [
    { id: "imc", t: "The horizon disappears", reading: "fl11/t180", acs: ["PA.VIII.A.R1", "PA.VIII.A.R2"], src: "AFH 18 · AIM 6-1-2 · AIM 6-2-1 · AIM 6-3-2",
      set: "At 4,500 ft you lose the horizon in thickening haze. Your instruments agree the wings are level, but you feel a bank. You’re VFR without an instrument rating, and you know high terrain and more cloud now lie behind you.",
      steps: [
        { q: "What will you do about the bank you feel?", o: [
          ["Hold level by cross-checking the instruments.", "best", "Use reliable instruments to control pitch, bank and airspeed. Protect a safe altitude and get help promptly. A false sense of banking can be very convincing."],
          ["Ease into the opposite bank until it feels level.", "poor", "Your senses can signal a turn that isn’t happening. Correcting a false sensation can start a real bank."],
          ["Begin a turn back toward the last visible landmark.", "poor", "Turning back is the usual escape once you’re stable on instruments, but here you know the way back is blocked. Hold straight and level and let ATC guide you."]] },
        { q: "You have control but no outside references. You’re already talking to Approach at 4,500 ft. Which message, with your call sign, makes the emergency clear?", o: [
          ["“Mayday, VFR, lost the horizon at 4,500. Need help.”", "best", "Stay on Approach. Begin with Mayday, preferably three times. Say you lack an instrument rating and ask for help reaching visual conditions. Give your position and heading as able."],
          ["“At 4,500, request vectors to the nearest airport.”", "poor", "That could be a routine navigation request. Tell Approach you’ve lost visual references and need emergency help."],
          ["“Visibility dropping at 4,500, request lower.”", "poor", "That understates the emergency. A descent without assured terrain clearance could make things worse."]] }],
      deb: "Describe what you’ve lost and what you need. If you can’t safely fly an instruction, say “unable” and explain why." },
    { id: "fix", t: "Altitude drift", reading: "fl11/cp", acs: ["PA.VIII.A.R5", "PA.VIII.A.R6"], src: "IFH 6, 7",
      set: "Under the hood with your instructor, you’re assigned 4,500 ft. You’ve been staring at the attitude indicator to keep the wings level. When you look across, the altimeter reads 4,700 ft.",
      steps: [
        { q: "What allowed a 200 ft climb to go unnoticed?", o: [
          ["Fixation on the attitude indicator.", "best", "Level wings tell you about bank. A small pitch change can be hard to see there. Cross-check the altimeter and vertical speed to catch a climb early."],
          ["A delay in the vertical speed indication.", "poor", "Vertical speed can lag. The clue here is that you stopped checking altitude and trend altogether."],
          ["A shift in the heading gyro’s alignment.", "poor", "Heading drift can put you off course, but it doesn’t explain how you missed a changing altimeter."]] },
        { q: "You’re at 4,700 ft with room to return to 4,500 ft. What correction will help you avoid overshooting?", o: [
          ["Descend gently and start leveling a bit early.", "best", "Use small pitch and power corrections. Check the trend and begin leveling before 4,500 ft so the descent stops on target. Trim when stable."],
          ["Hold the descent until you reach 4,500 ft.", "poor", "The descent takes time to arrest. Waiting for the target before raising the nose can carry you below it."],
          ["Watch the altimeter until you regain 4,500 ft.", "poor", "That replaces one fixation with another. Continue checking attitude, heading, vertical speed and airspeed too."]] }],
      deb: "Attitude shows where the airplane is pointed. The other instruments help you check what it’s doing. Set, cross-check and adjust." },
  ],
  wx3: [
    { id: "micro", t: "A sudden gain on final", reading: "wx3/shear", acs: ["PA.III.B.R3", "PA.VII.A.R4"], src: "AWH 19, 22 · AIM 7-1-24 · AFH 9 · C172S POH 4",
      set: "On final near a growing rain shower, you see streaks of rain evaporating before they reach the ground. Your airspeed suddenly gains 15 knots and the airplane rises above the approach path.",
      steps: [
        { q: "If you’ve just entered a microburst, what could follow that first gain?", o: [
          ["A downdraft, then a shift to tailwind.", "best", "The initial headwind can raise airspeed before the downdraft and tailwind take it away. Go around immediately. Apply full power and follow your go-around procedure."],
          ["A downdraft, then a stronger headwind.", "poor", "Wind blows out from the center. Crossing through it can take you from a headwind to a tailwind just when you need the performance most."],
          ["An updraft, then a gradual return to calm.", "poor", "A rise above the path doesn’t rule out a downdraft ahead. Evaporating rain and a sudden speed change are warnings to go around now."]] },
        { q: "You’re safely clear. Tower still reports microburst alerts on the approach. What’s your plan?", o: [
          ["Stay well away and arrange a diversion.", "best", "Divert or wait well clear if fuel and conditions allow. Give Tower a report of what you encountered when it’s safe to do so."],
          ["Use a steeper approach over the shower.", "poor", "A steeper path can still take you through the downdraft and wind shift. Avoid the affected area."],
          ["Try again after a larger airplane lands.", "poor", "A preceding airplane’s landing tells you little about what your trainer could face a minute later."]] }],
      deb: "A gain can be the first part of a severe loss. Stay away from suspected microburst activity. If you meet it on approach, go around immediately with full power. If airspeed is already falling close to the ground, hold a climb attitude short of the stall warning and delay further flap retraction." },
    { id: "wake2", t: "Next after a jet", reading: "wx3/wake", acs: ["PA.III.B.R3"], src: "AIM 7-4",
      set: "A large jet departs on your runway. You’re next, but you missed its rotation point and your trainer can’t match its climb. Tower offers an immediate departure.",
      steps: [
        { q: "How do you reply to the offer?", o: [
          ["“Unable immediate, request delay for wake.”", "best", "Ask for spacing. If following a larger departure, plan to rotate before it did and stay above its climb path until you can turn clear of its wake. You can’t count on that here."],
          ["“Ready, we’ll stay below the jet’s path.”", "poor", "Vortices sink behind the jet. Flying lower can put you directly in them."],
          ["“Ready, we’ll use a longer ground roll.”", "poor", "The jet generates wake from rotation. A later liftoff can put you in that wake and you missed the rotation point."]] },
        { q: "On a later taxi, a helicopter is hovering low beside your route. Inside what distance does the FAA advise small aircraft to avoid operating?", o: [
          ["Three rotor diameters.", "best", "Outwash can spread about three rotor diameters in any direction. Wait or request a route well clear, allowing extra space for wind and drifting debris."],
          ["One rotor diameter.", "poor", "The rotor tips don’t mark the edge of the hazard. Outwash spreads across the surface far beyond them."],
          ["Two rotor diameters.", "poor", "That still puts you inside the area the FAA advises avoiding. A stationary hover can keep driving air outward."]] }],
      deb: "A jet leaves wake along its flight path. A helicopter hovering near the ground sends air outward in all directions. Ask for space before taxi or takeoff." },
  ],
  rc1: [
    { id: "nordo", t: "Radio out near Tower", reading: "rc1/lost", acs: ["PA.III.A.R1", "PA.III.A.R2"], src: "AIM 4-2-13 · AIM 4-3-13 · AIM 6-4-2 · 14 CFR 91.129(d) · 14 CFR 91.125",
      set: "Ten miles from a Class D airport in clear daylight, you lose both transmit and receive in flight. The usual checks don’t help. The tower is open and your transponder still works.",
      steps: [
        { q: "How do you start a VFR arrival at this airport?", o: [
          ["Squawk 7600 and check traffic flow from outside.", "best", "Stay outside the Class D until you know the flow. Remain in basic VFR weather, fit into the pattern and keep the tower in sight for light signals. You need a landing clearance."],
          ["Squawk 7600 and join downwind to check the flow.", "poor", "The code alerts ATC to your radio failure. Find the traffic flow before entering, so you don’t join against it."],
          ["Squawk 7700 and check traffic flow from outside.", "poor", "Checking the flow from outside is right. For a communications failure by itself, the specific code is 7600."]] },
        { q: "In the Class D pattern, Tower gives you a steady red light. You’re still airborne. What does it mean?", o: [
          ["Give way and keep circling.", "best", "Yield to other aircraft and continue circling while watching the tower for another signal."],
          ["Airport unsafe, do not land.", "poor", "That’s flashing red in flight. Steady red in the air means give way and continue circling."],
          ["Return for a landing signal.", "poor", "That’s flashing green in flight. A steady red calls for giving way and continuing to circle."]] }],
      deb: "Learn the light signals before you need them and remember which ones change meaning once you’re on the ground." },
    { id: "say", t: "An unclear instruction", reading: "rc1/tech", acs: ["PA.III.A.R1", "PA.III.A.R4"], src: "AIM 4-2 · AIM 4-3-18 · 14 CFR 91.129(i)",
      set: "You’re Skyhawk 831FW, stopped short of Runway 18. A burst of static covers part of Tower’s instruction. You hear the runway number but can’t tell whether Tower said “cross” or “hold short.”",
      steps: [
        { q: "You stay stopped. Which call tells Tower exactly what you missed?", o: [
          ["“Tower, Skyhawk 831FW, say again runway instruction.”", "best", "Ask for the part lost in static. Stay short until you understand the instruction and receive specific clearance to cross."],
          ["“Tower, Skyhawk 831FW, roger, at Runway One Eight.”", "poor", "Roger acknowledges the call without alerting Tower to the missing instruction. Ask for it again."],
          ["“Tower, Skyhawk 831FW, ready at Runway One Eight.”", "poor", "Reporting ready may sound like a request for departure. Tell Tower you missed the runway instruction."]] },
        { q: "Tower confirms you’re to hold short of Runway 18. Which readback is complete?", o: [
          ["“Hold short Runway One Eight, Skyhawk 831FW.”", "best", "Read back the action and the named runway. Tower can now verify both before you move."],
          ["“Holding here at the line, Skyhawk 831FW.”", "poor", "Here may seem obvious from the cockpit, but it doesn’t identify which runway you’re protecting."],
          ["“Runway One Eight, standing by, Skyhawk 831FW.”", "poor", "You repeated the runway. The missing action is the part that keeps it clear."]] }],
      deb: "At a runway, say the action and the runway number with your call sign. If you miss part of the instruction, stay clear and ask." },
  ],
  rg1: [
    { id: "pax", t: "A friend wants a ride", reading: "rg1/lim", acs: ["PA.I.A.K2", "PA.II.A.R4"], src: "14 CFR 61.89 · 14 CFR 61.87(n), (p)",
      set: "You hold a student pilot certificate and have just soloed. A friend offers to help look for traffic on the next local flight. Your instructor will watch from the ground.",
      steps: [
        { q: "What do you tell your friend about coming along as a traffic spotter?", o: [
          ["“You’d still be a passenger. I have to fly solo.”", "best", "A student pilot acting as pilot in command can’t carry a passenger. Asking a friend to scan for traffic doesn’t change that."],
          ["“You can fly with me if I cover all the costs.”", "poor", "Even a friend who pays nothing is a passenger. The rule applies regardless of payment."],
          ["“You can fly with me if my instructor approves.”", "poor", "Your instructor can add limits on your solo flights, but can’t waive the passenger restriction."]] },
        { q: "You return after a break. Your last solo endorsement and training in a Cessna 172S were 95 days ago. What do you need for another local solo in a 172S?", o: [
          ["Updated training and an instructor’s endorsement.", "best", "Review the flight with an authorized instructor, complete the required training and get the logbook update for this make and model. The rule uses 90 days."],
          ["A solo booking before the end of this month.", "poor", "Count back 90 days from the flight. The end of a calendar month doesn’t extend the period."],
          ["A recent solo endorsement in a similar model.", "poor", "A similar airplane may handle much the same, but the endorsement has to cover this make and model."]] }],
      deb: "Solo privileges are specific to the pilot, airplane and authorized operation. Check the date and every limitation in the logbook." },
    { id: "vis", t: "Solo visibility", reading: "rg1/lim", acs: ["PA.I.D.R3", "PA.I.C.R1"], src: "14 CFR 61.89(a) · 14 CFR 91.155",
      set: "You’re a student planning a daytime solo from a Class D airport. Reported ground visibility is 4 statute miles in haze. Your instructor’s logbook limit is 5 SM for both ground and flight visibility. The ceiling is high.",
      steps: [
        { q: "What does the report mean for takeoff?", o: [
          ["Wait for at least 5 SM and recheck conditions.", "best", "You must meet the instructor’s limit as well as the student and airspace rules. Four miles is still a mile short."],
          ["Depart because the day student minimum is 3 SM.", "poor", "The general student daytime minimum is 3 SM, but you’re also bound by your instructor’s higher logbook limit."],
          ["Depart if Tower clears you in the reported 4 SM.", "poor", "A takeoff clearance doesn’t waive a limitation in your logbook. You still need 5 SM."]] },
        { q: "You leave later with 8 SM. The haze ahead is thickening toward your 5 SM flight visibility limit. It’s clear behind. What now?", o: [
          ["Turn back or divert while you’re still clear.", "best", "Preserve your visual references and an escape route. Ask ATC for help early if you need it."],
          ["Continue to the next field reporting 6 SM.", "poor", "An airport report describes conditions at the field. It can’t show how well you’ll see through the haze between you and the airport."],
          ["Descend to keep the highway in sight below.", "poor", "Flying lower can reduce obstacle clearance without improving forward visibility. The 5 SM flight limit still applies."]] }],
      deb: "Apply the strictest applicable restriction. Choose an exit while the weather still gives you enough visibility to use it." },
  ],
  rg3: [
    { id: "night45", t: "Night fuel", reading: "rg3/fuel", acs: ["PA.I.D.R6", "PA.VI.A.R3"], src: "14 CFR 91.151 · PHAK 16",
      set: "For a night VFR airplane flight, you allow 90 minutes to the first planned landing, including wind. For this calculation, use a constant normal cruise fuel rate and 120 minutes of usable fuel at takeoff.",
      steps: [
        { q: "With 120 minutes of usable fuel, how does a 90-minute night VFR trip in an airplane compare with the legal minimum at departure?", o: [
          ["Short by 15 minutes.", "best", "Allow 90 minutes to the first landing and 45 more at normal cruising speed. That’s 135 minutes against 120 aboard. Add fuel within limits or plan an earlier stop."],
          ["Exactly at minimum.", "poor", "That would use the 30-minute day rule. This flight is at night."],
          ["Ahead by 15 minutes.", "poor", "The night reserve must still be available in the plan after flying to the first landing point."]] },
        { q: "For a 90-minute night flight at a constant fuel burn, you want 60 minutes of fuel left at touchdown. What’s the minimum endurance for that target?", o: [
          ["2 hours 30 minutes.", "best", "Add the full hour you want left to the 90-minute trip. That’s 150 minutes, or 2 hours 30 minutes. Check loading and the actual burn for each phase before leaving."],
          ["2 hours 15 minutes.", "poor", "Two hours fifteen meets the simplified legal calculation. The personal target adds another quarter hour."],
          ["2 hours 45 minutes.", "poor", "That would leave 75 minutes. It’s more than the chosen target, and any extra fuel needs a weight check."]] }],
      deb: "Count back from the fuel you want left. In a real plan, budget for start, taxi, climb, delays and a diversion as well as cruise." },
    { id: "eltx", t: "Out-of-date checks", reading: "rg2/insp", acs: ["PA.I.B.K1b", "PA.II.B.R2"], src: "14 CFR 91.207 · 14 CFR 91.413 · 14 CFR 91.215",
      set: "The required emergency locator transmitter (ELT) passed inspection two months ago. Its battery replacement date was last month. No exception applies to this flight.",
      steps: [
        { q: "The required ELT passed inspection two months ago, but its battery replacement date was last month. What must happen before departure?", o: [
          ["Service the battery and document the new date.", "best", "Arrange replacement or recharge as applicable. Verify the new date on the transmitter and in the maintenance record. The separate 12-calendar-month ELT inspection doesn’t extend battery life."],
          ["Obtain a successful ELT self-test today.", "poor", "A brief test doesn’t establish enough battery endurance for a search. The replacement date still applies."],
          ["Verify the last inspection covered corrosion.", "poor", "The inspection includes checks such as battery corrosion. Passing it doesn’t extend the marked replacement date."]] },
        { q: "Your route requires a transponder. Its last test was 25 calendar months ago and you have no deviation authorization. What do you need before departure?", o: [
          ["A current transponder test and inspection.", "best", "The required interval is 24 calendar months. Have an authorized person or facility complete the work and verify the entry before using it."],
          ["An altitude check with ATC after takeoff.", "poor", "A controller can compare a reported altitude, but that’s only one indication. It doesn’t replace the test and inspection."],
          ["A normal self-test during the run-up.", "poor", "A successful cockpit test may show the unit powers up. It can’t renew the expired inspection."]] }],
      deb: "Keep three dates separate. Read the battery deadline on the ELT, then check the 12-month ELT and 24-month transponder records in calendar months." },
  ],
  ad1: [
    { id: "attitude", t: "Talking yourself into it", reading: "ad1/att", acs: ["PA.I.H.R2"], src: "PHAK 2",
      set: "Clouds ahead are getting lower. Another airport and the route behind you are clear, but you keep thinking, “It’s too late. Anything I do now will make things worse.”",
      steps: [
        { q: "Which attitude is blocking the decision?", o: [
          ["Resignation.", "best", "You still have influence over the outcome. Name one safe action you can take now, such as turning toward known good weather."],
          ["Invulnerability.", "poor", "Invulnerability sounds like a belief that the risk can’t happen to you. Here you’ve given up on affecting it."],
          ["Impulsivity.", "poor", "Impulsivity pushes action before evaluation. Here the danger is failing to act at all."]] },
        { q: "You’re still in clear air. Now you feel a rush to turn in any direction. There’s time to think. What do you say to yourself?", o: [
          ["“Check the way back, then make the turn.”", "best", "Use the time you have to confirm the terrain, traffic, weather and fuel for the new route. Once you have a safe route, take it."],
          ["“Start the turn and sort out the route as I go.”", "poor", "That’s impulsivity. An immediate turn can be necessary in an emergency, but here you still have time to check where the turn will take you."],
          ["“Keep going until a controller suggests one.”", "poor", "Air traffic control can help, but waiting to be told what to do could cost you the clear route behind you."]] }],
      deb: "If you catch yourself thinking it’s too late, name one option you still have. Check it and act while it’s available." },
    { id: "pave", t: "Risks that add up", reading: "ad1/pave", acs: ["PA.I.D.R1", "PA.I.D.R4"], src: "PHAK 2 · AC 60-22",
      set: "You slept poorly. The trainer’s log has an unresolved note about a flickering radio. Rain crosses the route and your passenger has to be home tonight. Each problem seems small by itself.",
      steps: [
        { q: "You’d cancel this flight if you were alone. Which part of PAVE best explains the change in your decision?", o: [
          ["External pressures from the deadline.", "best", "Your passenger’s plans make delay feel costly. That can tempt you to accept the same fatigue, radio fault and rain that would stop you on your own."],
          ["Pilot fitness after a poor night’s sleep.", "poor", "Fatigue can hurt your judgment on either flight. What changed when you added a passenger is the pressure to get home."],
          ["The environment along the rainy route.", "poor", "Rain can limit your view on either trip. The passenger’s deadline changes how much risk you feel pushed to accept."]] },
        { q: "The passenger takes the train. Which parts of PAVE still need your attention?", o: [
          ["Your rest, the radio problem and route weather.", "best", "You’ve reduced external pressure. Decide whether you’re rested, have the radio problem resolved and get a fresh weather briefing before deciding again."],
          ["Your rest, the lighter load and the arrival time.", "poor", "Recalculate the load, but the open maintenance item and the rain along the route still need decisions too."],
          ["The new load, the radio problem and route weather.", "poor", "The passenger’s weight is gone. The poor night’s sleep isn’t. Decide whether you’re rested enough to manage the flight."]] }],
      deb: "Run PAVE again after a change. The pilot, aircraft, environment and external pressures can each give you a reason to stay down." },
  ],
  ap6: [
    { id: "gun", t: "Signals on the ground", reading: "ap6/gun", acs: ["PA.III.A.R1", "PA.II.D.R4"], src: "14 CFR 91.125 · 14 CFR 91.129(i) · AIM 4-3-13 · AIM 4-3-18",
      set: "Your radio fails on a taxiway at a towered airport. You’ve stopped clear of runways. You understand the taxi route and the tower is aiming a light signal at you.",
      steps: [
        { q: "You see flashing green. What is Tower clearing you to do?", o: [
          ["Taxi along the agreed route.", "best", "Flashing green on the ground clears you to taxi. Hold short of runways unless specifically authorized to cross. If the route is unclear, resolve it before moving."],
          ["Take off when you’re ready.", "poor", "Steady green on the ground clears you for takeoff. This signal is flashing."],
          ["Return to the starting point.", "poor", "Flashing white sends you back to the starting point on the airport. You saw green."]] },
        { q: "On a later taxi, you’re crossing a runway as cleared. Tower flashes red at you while you’re still on the runway. What now?", o: [
          ["Taxi clear of the runway in use.", "best", "Flashing red on the ground means clear the runway in use. Keep moving until the entire airplane is clear."],
          ["Stop where you are on the runway.", "poor", "Steady red means stop on the ground. The flashing signal here directs you off the runway."],
          ["Return to your starting point.", "poor", "That’s flashing white. Flashing red means clear the runway in use."]] }],
      deb: "Start with where you are. In the air, flashing red means the airport is unsafe for landing. On the ground it tells you to clear the runway." },
    { id: "circle", t: "The segmented circle", reading: "ap6/seg", acs: ["PA.III.B.R1"], src: "14 CFR 91.126(b) · AIM 4-3-3 · AIM 4-3-4 · AC 150/5345-27F",
      set: "You’ll land west on Runway 27 at a non-towered airport. The short arm at the approach end of the segmented circle points north. The airport directory confirms right traffic for 27.",
      steps: [
        { q: "Which ground tracks take you from downwind to base in this pattern?", o: [
          ["East on downwind, south on base.", "best", "Trace the short arm toward the runway. From the north side you fly south on base, then turn right to face west on final. Downwind runs east, opposite the landing direction."],
          ["East on downwind, north on base.", "poor", "That puts you south of the runway with a left turn onto final. The marker places the pattern on the north side."],
          ["West on downwind, north on base.", "poor", "West is the direction of final on 27. The downwind leg runs the opposite way, parallel to the runway."]] },
        { q: "A standard FAA windsock beside the runway is fully extended. What can you tell about wind speed?", o: [
          ["It could be 15 kt or considerably stronger.", "best", "A standard sock is designed to extend fully at 15 kt. A stronger wind can look much the same. Check a current wind report and watch for gusts."],
          ["It’s close enough to 15 kt to plan on 15.", "poor", "Once the sock is stretched out, a stronger gust may hardly change its shape. You still need a speed estimate from a wind report."],
          ["The crosswind has reached at least 15 kt.", "poor", "The sock responds to the wind from any direction. You need the angle to the runway as well as the speed to find the crosswind."]] }],
      deb: "Use the pattern marker to place the base leg. Use the sock to check local wind direction and compare it with the latest report." },
  ],
};
