// The student can pick any of the visible components. These are inspection
// clues for discussion, not an abbreviated walk-around sequence.
const inspection = {
  fuselage: "A new wrinkle near the baggage door? A hard load can deform the skin or structure beneath it. Check the latch and show the area to your instructor before flight.",
  wing: "A dent interrupts the leading edge. It can disturb the airflow or hide damage beneath the skin. Have it evaluated before flight.",
  ailerons: "The cloth caught in the hinge gap could bind the aileron. You might have some roll control but run out just when you need full travel. Stop and check the surface and its attachments.",
  flaps: "A twig lies across the flap track. One side could jam and leave the airplane rolling as the flaps move. Resolve the obstruction before operating them.",
  struts: "A fine line runs out from the wing strut fitting. The strut transfers loads between the wing and fuselage. Stop and have the possible crack evaluated.",
  fuel: "The separate lower layer could be water. The quantity gauge cannot tell you what is in the tank. Follow the contamination procedure and check every specified drain. Do not fly with unresolved contamination.",
  empennage: "The tail is still tied down. Moving the airplane could load the tail structure before you even taxi. Check all tiedowns and external locks before moving.",
  fin: "The crack in the fin tip has grown beyond the drilled hole. Air loads can extend the crack or separate part of the tip. Stop and have it checked.",
  hstab: "A rough patch of frost covers part of the horizontal stabilizer. It can disturb the airflow over a surface you rely on for pitch control. The tail needs to be clean before flight.",
  rudder: "An external lock still connects the fin and rudder. It can block yaw control. Remove the lock before moving the controls and check for free and correct movement.",
  elevator: "A hinge fastener is missing. A surface can still move with a loose attachment, yet fail under load. Stop and get maintenance help.",
  trimtab: "The trim linkage is disconnected. Moving the trim wheel cannot reliably position the tab. A cockpit indication alone could hide the problem. Stop for maintenance.",
  gear: "Inspect the tires, struts and brakes. A fresh wet streak at a caliper could mean a leak and uneven braking. Get it checked before taxi.",
  powerplant: "A new drip is coming from under the cowl. An oil leak could cost the engine its lubrication. Find out what is leaking and resolve it before flight.",
  engine: "The dipstick cap is loose. A good level reading does little if oil can escape in flight. Check the level and secure the cap as the handbook directs.",
  propeller: "A small nick in the propeller blade concentrates stress where a crack could start. Treat the propeller as live. Stay clear and have the damage evaluated.",
  cowling: "One cowl plug is still installed. It can block cooling air just when the engine is making takeoff power. Account for every plug before starting."
};

export default {
  sections: [
    { id: "pre", label: "Preflight · AFH 2", title: "What would stop this flight?",
      body: `<p><strong>Someone just flew it. What could have changed?</strong> Look for a new leak, fresh damage, a tire going soft or a control that binds. At each stop, name the part and describe how a fault could affect the flight. For example, a leak at one brake could make the airplane pull to one side. If anything raises doubt, stop and resolve it with your instructor before flying. <span class="src">ACS PA.II.A.K3</span></p>
<p>Follow the checklist for your airplane. The example 172S starts in the cabin. Check the documents, locks, switches and indications in the stated order before walking around. Include the hinges and hardware, tires and brakes, pitot and static openings and propeller. Treat the propeller as live. <span class="src">POH 4</span></p>`,
      viz: { type: "plane3d", opts: { mode: "explore", inspection } },
      body2: `<p>Compare the fuel gauges with a visual check in each tank. Resolve any disagreement. Sample <strong>each</strong> specified drain before flight and again after refueling. A [[fuel sump]] is a low point where water or sediment can collect. One clear sample tells you little about the other low points. Check for the right fuel grade too. If contamination persists, stay on the ground and get help. <span class="src">AFH 2 · POH 4</span></p>
<p><strong>Check both the level and the cap.</strong> The example 172S needs at least 5 US quarts of oil on the dipstick for operation. For extended flight the handbook calls for 8. A correct reading doesn’t tell you the cap is secured. <span class="src">POH 4, 7</span></p>
<details class="worked"><summary>The rental was locked overnight. Why is the baggage door open?</summary>
<p>The desk has no record of anyone opening it. A latch problem and unauthorized access call for different checks. Closing the door would hide the clue without resolving either possibility.</p>
<p>Pause the departure. Tell your instructor and the operator what you found. Follow the airport’s security reporting procedure for suspected tampering and resolve the airplane’s condition before flight. <span class="src">ACS PA.II.A.R5 · <a href="https://www.tsa.gov/sites/default/files/ga-security-guidelines-july2025.pdf#page=31" target="_blank" rel="noopener noreferrer">TSA general aviation security guidelines ↗</a></span></p></details>
<p><strong>Check yourself first.</strong> Use IMSAFE for illness, medication, stress, alcohol, fatigue and emotion. Could one of those cost you attention today? Tell your instructor and postpone if you’re unfit. The airplane can pass inspection while the pilot needs a day off. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "Water and sediment collect at low points. A clean sample from one drain tells you little about the others.", d: "Draw a fuel sample after water has settled out of blue 100LL. Which layer is on the bottom?", r: "A single colorless layer could be all water. Follow the handbook’s contamination procedure and resolve any doubt before flight.", codes: ["PA.II.A.K3", "PA.II.A.R5", "PA.II.A.S1"] } },
    { id: "crm", label: "Flight deck · AFH 1", title: "Who’s flying, and when should passengers speak up?",
      body: `<p>Before every flight, agree who is flying and how to transfer control. If you’re flying and want to hand over, use three steps.</p>
<ol><li>You offer, “You have the flight controls.”</li><li>The other pilot accepts, “I have the flight controls.”</li><li>You confirm, “You have the flight controls.”</li></ol>
<p>Look to verify the handoff. If the answer gets lost under a radio call, <strong>keep flying</strong> and confirm who has control. <span class="src">AFH 1</span></p>
<p>Show everyone how to fasten and release the belt and any installed shoulder harness before takeoff. Tell them to buckle up for taxi, takeoff and landing. Check that everyone is secure before moving. Identify the pilot in command, demonstrate the exits and explain what to do in an emergency. <span class="src">14 CFR 91.107 · ACS PA.II.B</span></p>`,
      body2: `<p><strong>Give passengers one job.</strong> Ask them to speak up about traffic or anything unsafe, but save sightseeing questions for cruise. Agree on a quiet cockpit during taxi, takeoff and landing. Stow bags and secure cargo so a sudden stop won’t put anything under the pedals. Recheck the load if someone changes seats. <span class="src">AFH 2 · ACS PA.II.B</span></p>`,
      viz: { type: "worked", opts: { example: "fl1/crm" } },
      kdr: { k: "A control transfer takes three calls and a visual check so both pilots know who’s flying.", d: "You’re flying and say “You have the flight controls.” A radio call covers the reply. Who keeps flying?", r: "A request for quiet can silence a useful traffic warning. Tell passengers when you want them to speak up.", codes: ["PA.II.B.K1", "PA.II.B.S1", "PA.II.B.K4", "PA.II.B.R3"] } },
    { id: "taxi", label: "Taxi · AFH 2", title: "Controlling speed and correcting for wind on the ground",
      body: `<p>Test the brakes at the first slow roll in a clear area. Reduce power and check for effective braking on both sides. If braking is poor, stop and shut down. Taxi slowly enough to spot a hazard, turn under control and stop well short. Keep scanning outside, near and far. Look past the next turn for crossing traffic and check for people and equipment beside the apron. Slow down before turning. <span class="src">AFH 2</span></p>
<p><strong>Which edge meets the wind?</strong> In this nosewheel trainer, a quartering headwind can lift the upwind wing. Turn the yoke into the wind to raise that aileron and keep the elevator neutral. With a quartering tailwind, air can get under the trailing edges. Push forward and turn away, lowering both the elevator and the upwind aileron. Recheck after every turn. <span class="src">AFH 2</span></p>`,
      viz: [{type:"worked", opts:{example:"fl1/taxi"}}, {type:"taxi-corner"}],
      body2: `<p><strong>The route changes.</strong> At a towered airport, read back the runway assignment, crossings and hold-short instructions. Include the runway numbers and your call sign. That’s your airplane’s radio identification, like “Skyhawk One Seven Two Sierra Papa” for <code>N172SP</code>. Trace the new route on the diagram. Each runway crossing needs explicit clearance from ATC.</p>
<p>On Alpha you see four yellow lines across your path, two solid lines first, then two dashed. If Ground told you to hold short, stay behind the first solid line even after you’ve watched the landing airplane turn off. <span class="src">AIM 2-3, 4-2-7, 4-3</span></p>
<p>If you lose track of your position while clear of runways, stop in a safe place and advise ATC immediately. If you might be on a runway, tell ATC at once. Ask for progressive taxi instructions to get directions one turn at a time. <span class="src">AIM 4-3-18</span></p>
<p>Use the aircraft lighting checklist. Consider the taxi light when moving or about to move, and switch it off when yielding. Avoid dazzling others with strobes. Follow the position and anticollision light rules. <span class="src">AIM 4-3 · 14 CFR 91.209</span></p>`,
      kdr: { k: "With the tower operating, every runway crossing needs explicit clearance from air traffic control.", d: "You’re holding short of a runway on a taxiway. Two solid yellow lines come first, then two dashed lines. Which line must the nose stay behind?", r: "A centerline can lead straight onto a runway. If the crossing instruction was garbled, stop short and ask again.", codes: ["PA.II.D.S3", "PA.II.D.S5", "PA.II.D.R4", "PA.II.D.K2", "PA.II.D.K5", "PA.II.D.R3"] } },
    { id: "run", label: "Before takeoff · POH 4", title: "The run-up and departure briefing",
      body: `<p>Set the brakes and check behind you for people or equipment in the propeller blast. Follow the before-takeoff checklist. In these 172S examples, set 1,800 RPM on BOTH. Check R, return to BOTH, check L and return to BOTH again. On one magneto, just one plug fires in each cylinder. Expect a small drop.</p>
<p><strong>Check two limits.</strong> Suppose you read 1,640 on R and 1,680 on L. Subtract each reading from 1,800 to get drops of 160 and 120 RPM. Then compare the drops. They’re 40 RPM apart. For a quick cross-check, subtract the two readings directly. Since both drops start at 1,800, the difference is still 1,680 − 1,640 = 40 RPM. <span class="src">POH 4</span></p>
<p><strong>Same model, different limits.</strong> One 172S Nav III handbook (172SPHAUS-04) allows a drop of up to 150 RPM on either side. The GFC 700 example (172SPHBUS-04) allows 175 RPM. Both use a 50 RPM maximum difference. The 40 RPM difference is acceptable in both editions. The 160 RPM drop on R exceeds the first handbook’s limit by 10 RPM. Use the POH for your airplane. <span class="src">172SPHAUS-04 p. 4-29 · 172SPHBUS-04 p. 4-30</span></p>
<p><strong>What if there’s no drop?</strong> A faulty ground lead can leave both magnetos firing. Advanced timing is another possibility. Treat the propeller as live, even after shutdown. Resolve roughness or any abnormal check before flight. <span class="src">POH 4</span></p>
<p>In the round-gauge 172S, check vacuum, engine and electrical indications at run-up power. Check idle, then return to 1,000 RPM or less. Verify free and correct control movement and takeoff trim at the steps shown on your checklist. <span class="src">172SIM §4 · ACS PA.II.F</span></p>`,
      body2: `<p><strong>How high is the airport today?</strong> Its elevation stays the same, but the air pressure changes. <strong>[[Pressure altitude]]</strong> is what the altimeter would read with a standard setting of 29.92 inches of mercury (inHg). You can be parked on the ramp and already have a pressure altitude of 3,500 ft. <span class="src">PHAK 11</span></p>
<p><strong>Departing from a high airport?</strong> Check the mixture setting before takeoff. Above 3,000 ft pressure altitude, this Nav III example calls for leaning to maximum RPM at full throttle with the airplane stationary. The 1,800 RPM magneto check is a different test. Review the procedure and precautions with your instructor. <span class="src">172SPHAUS-04 pp. 4-19, 4-30</span></p>
<p><strong>Read it from the pilot’s seat.</strong> Picture yourself facing down the runway. Read a compass clockwise from magnetic north. East is 090°, south is 180° and west is 270°. In this example, 27 means about 270° magnetic, or west. Enter from the other end and 9 means about 090°, or east. The tower gives the direction the wind comes <em>from</em>. Wind from 270° meets you nose-on for 27 and from behind for 9. <span class="src">AIM 2-3-3, 4-3</span></p>
<p><strong>Tower switches runways.</strong> Take time for a new briefing. Check wind components, usable length, surface, obstacles and climb performance for the new direction. Agree when to reject and where to land if power fails just after liftoff. If the new plan lacks margin, say “unable” or ask for time. <span class="src">AFH 6, 18 · ACS PA.II.F</span></p>`,
      viz: [{ type: "worked", opts: { example: "fl1/run" } }, {type:"runup-limits"}],
      kdr: { k: "Check each magneto drop against your handbook’s limit, then compare the two drops with each other.", d: "From 1,800 RPM on BOTH, you read 1,710 and 1,650. Does the difference meet the 50 RPM limit?", r: "The drops of 90 and 150 RPM differ by 60 RPM. Resolve that excessive difference before takeoff.", codes: ["PA.II.F.K1a", "PA.II.F.K1b", "PA.II.F.S1", "PA.II.F.R2", "PA.II.F.R4"] } },
    { id: "scn", label: "Flight decisions", title: "Before you reach the runway",
      body: `<p>Decide what the run-up is telling you or set the controls for the wind as you taxi.</p>`,
      viz: { type: "scenario", opts: { set: "fl1" } },
      kdr: { k: "In a quartering tailwind, the taxiing 172S needs the yoke forward and turned away from the wind.", d: "Compare wind from the left front and right rear. What changes at the yoke between those two taxi headings?", r: "Both cases call for a left yoke turn. Forgetting to push forward in the tailwind can let the tail lift.", codes: ["PA.II.B.R2", "PA.II.A.R2", "PA.II.D.R1", "PA.II.A.R3"] } },
  ],
  prep: {
    expect: ["Walk through the preflight with your instructor and explain what you’re checking.", "Practice engine start, taxi and the run-up with coaching.", "Agree on the words you’ll use to hand over the controls."],
    chairfly: ["Before start, name the fuel selector and shutoff settings for your airplane. Point to each control on your panel or a panel drawing.", "Picture the taxi route from the ramp to the runway on the airport diagram.", "Practice both sides of a flight control handoff. You offer control and hear no reply. Say what you would do."],
    mistakes: ["Taxiing too fast and riding the brakes.", "Looking at the checklist while the airplane is moving.", "Forgetting to check the fuel sumps or the oil cap."],
    debrief: ["Which preflight items could you explain, and which ones could you only point at?", "How did the airplane respond to wind while taxiing?", "Which two magneto limits did you use today and what did you see on each side?"],
    note: "Follow your school's checklist and your instructor's procedures. This briefing is a study aid.",
  },
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "pre": {
    initialFinding: "gear",
    topics: {
      fuselage: {
        question: "The skin beside the baggage door has a new wrinkle. What damage might be hidden?",
        why: "Deformed structure beneath the skin. The skin shares loads with the frame, and the change may extend under the surface. Show the distortion to maintenance.",
        change: "The door still latches. Does that tell you the structure is sound?",
        answer: "The latch checks one attachment. It cannot tell you whether the frame or the skin around the opening has been damaged.",
        find: "wrinkle near baggage door,fuselage crease,skin wrinkle,baggage door damage",
        source: "AFH 2 · PHAK 3"
      },
      wing: {
        question: "You spot a dent in the wing’s leading edge. Why investigate even a small change in shape?",
        why: "The dent interrupts the smooth contour the airflow meets first. A small visible change can also hide damage behind the skin.",
        change: "The dent has been there for months. How would you check whether it was assessed?",
        answer: "Ask for the maintenance record and compare the documented location and condition with what you see. Resolve any difference before flight.",
        find: "wing contour,leading edge inspection,dented wing skin,inspect the wing",
        source: "AFH 2 · C172S POH Sec 4"
      },
      ailerons: {
        question: "A strip of cloth is caught in an aileron hinge gap. How could it affect roll control?",
        why: "It could bind the aileron and keep you from getting full travel. As the surfaces move, the gap changes and can pinch the cloth. Resolve the obstruction and verify full, free and correct travel before flight.",
        change: "The other aileron moves the right way. Is that enough?",
        answer: "You need both ailerons to move freely through their range and in the correct directions. Check each side.",
        find: "cloth in hinge,aileron hinge gap,jammed aileron,aileron travel,control obstruction",
        source: "AFH 2 · C172S POH Sec 4"
      },
      flaps: {
        question: "A twig lies across one flap track. How could lowering the flaps make the airplane roll?",
        why: "If one flap binds while the other extends, the wings can produce different lift and drag. Resolve the obstruction before operating the flaps.",
        change: "The flap indicator shows the selected setting. What else would you look for?",
        answer: "Look at the actual positions on both wings. A single indication cannot verify that each track is clear and both flaps agree.",
        find: "twig in flap track,flap roller,asymmetric flap,stuck flap,split flaps",
        source: "AFH 2 · PHAK 6"
      },
      struts: {
        question: "A fine line runs out from a wing strut fitting. Why is the location a concern?",
        why: "The wing brace transfers load into the body of the airplane at this attachment. A line starting at the fitting could be a crack. Have maintenance identify it before flight.",
        change: "The line looks like a scratch in paint. Can you tell how deep it goes from here?",
        answer: "The surface appearance alone cannot rule out an underlying crack. Show the location to someone qualified to assess the attachment.",
        find: "cracked lift strut,wing strut fitting,strut attachment inspection,wing brace crack",
        source: "AFH 2 · PHAK 3"
      },
      fuel: {
        question: "Your fuel sample has a blue layer over a colorless layer. What might have settled at the bottom?",
        why: "Denser water can settle underneath avgas. Follow the handbook’s contamination checks. Keep the airplane grounded if contamination persists.",
        change: "You expect blue 100LL fuel but the next sample is entirely colorless. Does a single layer rule out water?",
        answer: "A sample can be all water. Verify the expected grade and the identity of the liquid and check every required drain. Resolve any doubt before flight.",
        find: "fuel sample layers,water under avgas,blue fuel clear layer,sampler cup,all water sample",
        source: "AFH 2 · C172S POH Sec 4"
      },
      empennage: {
        question: "Both wing ropes are off, but a line still runs from the tail to a ramp anchor. What could happen if you move?",
        why: "Pulling against the tail tiedown can load the airframe. Confirm all tiedowns are off and the area is clear before moving.",
        change: "Both wing ropes are coiled beside the airplane. What might still be holding it?",
        answer: "Check the tail separately and look for chocks and equipment around the wheels. Walk the entire route before moving.",
        find: "tail tie down,tail tiedown,tail rope,tail still tied,remove tiedowns",
        source: "AFH 2 · C172S POH Sec 4"
      },
      fin: {
        question: "A crack in the tip of the vertical fin extends past a hole drilled at its former end. What has changed since the repair?",
        why: "The crack has grown beyond the drilled hole. Keep the airplane down and show the change to maintenance.",
        change: "Would an old photo showing the crack ending at the hole make you more comfortable?",
        answer: "It confirms the crack has grown since that photo. A previous repair cannot clear new damage.",
        find: "fin crack,vertical stabilizer crack,cracked fin tip,tail tip fairing",
        source: "AFH 2 · C172S POH Sec 4"
      },
      hstab: {
        question: "Why check for frost on the tail when the wings look clean?",
        why: "The horizontal stabilizer is also an airfoil. Even a thin rough layer can change the airflow and reduce the tail’s ability to control pitch. Resolve all contamination before flight.",
        change: "Can the tail be colder than the air above the ramp?",
        answer: "Yes. Surfaces can cool by radiation, so an air temperature just above freezing does not rule out frost. Check the surfaces themselves.",
        find: "tail frost,frost on stabilizer,tailplane contamination,frost on the tail,horizontal tail ice",
        source: "AFH 2 · PHAK 7 · PHAK 12"
      },
      rudder: {
        question: "A clamp connects the rudder to the fixed fin. Why remove it before testing the pedals?",
        why: "It bridges the fixed fin and moving rudder. Left in place, it could prevent yaw control or damage the linkage. Remove the gust lock before testing the controls.",
        change: "The cabin control lock is already in your bag. Why check the tail?",
        answer: "An external lock is separate from the cabin lock. Account for every restraint, then verify free and correct travel.",
        find: "rudder gust lock,external control lock,rudder clamp,locked rudder",
        source: "AFH 2 · C172S POH Sec 4"
      },
      elevator: {
        question: "One elevator hinge has an empty fastener hole. Why could the elevator still move during a ground check?",
        why: "The remaining hinges might let the elevator move during a ground check, yet the missing fastener changes how loads reach the stabilizer. Stop and get help.",
        change: "The cockpit controls feel normal. What did that check leave out?",
        answer: "Movement at the yoke cannot establish the security of each attachment. Inspect the hinges themselves.",
        find: "elevator hinge,missing hinge fastener,missing hinge pin,loose elevator",
        source: "AFH 2 · C172S POH Sec 4"
      },
      trimtab: {
        question: "The trim rod hangs beside the tab instead of connecting to it. What could happen when you turn the trim wheel?",
        why: "The cockpit control can move without positioning the tab properly. Stop and have the connection checked.",
        change: "The trim pointer is on the takeoff mark. Why might the tab disagree?",
        answer: "The pointer tells you the selected position. A broken connection farther along can prevent that selection from reaching the tab.",
        find: "disconnected trim,trim linkage,trim tab rod,trim pointer,loose trim tab",
        source: "AFH 2 · C172S POH Sec 4"
      },
      powerplant: {
        question: "A fresh drip hangs from the bottom of the engine cowl. Why investigate if the dipstick shows plenty of oil?",
        why: "Start with the source. An oil reading gives the quantity at that moment. If the engine is losing oil, that quantity can change after start. Identify the fluid and resolve any leak.",
        change: "The bottom of the cowl is dry after a wipe. What evidence would you still report?",
        answer: "Tell maintenance where the drip appeared, its color and whether it returned. Wiping it away cannot establish that the source is secure.",
        find: "engine oil drip,oil under cowling,cowl leak,aircraft oil leak,fluid under engine",
        source: "AFH 2 · C172S POH Sec 4"
      },
      engine: {
        question: "The dipstick shows enough oil, but its cap sits crooked on the filler neck. What could go wrong?",
        why: "An unsecured cap can let oil escape. Verify the level and secure the cap as the handbook specifies.",
        change: "The cap will not seat normally. Would adding more oil fix the concern?",
        answer: "The problem is retention. Stop and have the cap and filler neck checked before starting.",
        find: "oil filler cap,loose dipstick,unsecured oil cap,dipstick cap,oil cap crooked",
        source: "AFH 2 · C172S POH Sec 4"
      },
      propeller: {
        question: "You see a small nick on the edge of a propeller blade. Why get it checked before starting?",
        why: "A notch interrupts the smooth edge and concentrates stress. Repeated loads can start a crack there. Stay clear and get a maintenance evaluation.",
        change: "If the blade still looks straight, does that clear the notch?",
        answer: "A straight blade can still have a sharp local defect. A pilot’s visual check cannot establish a repair limit.",
        find: "blade nick,propeller edge damage,prop scratch,propeller inspection,propeller blade defect",
        source: "AFH 2 · C172S POH Sec 4"
      },
      cowling: {
        question: "One cooling inlet is clear and a plug still covers the other. Why does that matter at takeoff power?",
        why: "A plug can restrict the air carrying heat away from the cylinders. Account for every plug before start.",
        change: "A streamer is already in the baggage compartment. What else would you check?",
        answer: "Verify each opening on the airplane. A streamer can come loose, and removing one plug leaves the other to check.",
        find: "cowl plug,cowling plug,engine inlet cover,red streamer,cooling inlet plug",
        source: "AFH 2 · C172S POH Sec 4"
      }
    },
    question: "The last pilot said the brakes felt fine. What do you see that could change your mind about taxiing?",
    why: "A fresh drop at the brake fitting, which could mean hydraulic fluid is escaping. The earlier flight tells you only how the brakes worked then. A leak on one side could leave the airplane pulling to the other side when you brake.",
    change: "The tire looks dry and firm. You trace a wet streak back to the brake line. Does a good tire settle it?",
    answer: "No. The tire can hold air while the brake loses fluid. Stop the preflight and get the leak evaluated before taxi. Look at each wheel from both sides when you can.",
    find: "preflight inspection reasons,preflight defects,uneven braking,brake leak,hydraulic leak,brake fluid,brake line,brake caliper,wet brake hose,wet brake fitting,fluid on tire,leaking caliper",
    source: "AFH 2 · POH 4 · 14 CFR 91.7",
  },
  "crm": {
    initial: 1,
    question: "If everyone agrees to a quiet cockpit, why might you want a passenger to interrupt?",
    why: "To warn you about traffic or another hazard. Reducing conversation leaves room to hear a clearance or spot traffic, and a safety call helps you do that job. Brief passengers on what to speak up about and give them a simple way to point out traffic.",
    change: "You hear “plane on the right” just as Ground calls. What if you miss part of the taxi route?",
    answer: "Keep clear of the conflict. Stop in a safe place if off the runway, tell the controller what you need repeated and confirm the route before moving. Ask for step-by-step directions if you’re still unsure.",
    find: "sterile cockpit,passenger distraction,quiet cockpit,brief passengers,positive transfer of control",
    source: "AFH 1, 2 · AIM 4-3",
  },
  "taxi/2": {
    question: "With wind from the northwest, why does turning right from north to east change both taxi inputs?",
    why: "The air still comes from your left, but it now reaches the trailing edges first. With the nose north, turn the yoke left and keep the elevator neutral. With the nose east, push forward and turn the yoke right.",
    change: "Now taxi north and turn east with wind from the northeast. Which yoke input stays the same?",
    answer: "The wind stays ahead of the wings. Keep the elevator neutral in this nosewheel trainer. Turn the yoke right when taxiing north and left when taxiing east.",
    find: "which way do I turn the yoke, taxi wind controls, wind correction while taxiing, quartering tailwind, turn away and push, taxiing around a corner",
    source: "AFH 2 · Fig 2-15",
  },
  "taxi": {
    question: "You’re on Taxiway A. The ground controller says, “Taxi via Alpha, hold short of Runway Niner.” Where will you stop?",
    why: "With the entire airplane behind the first solid yellow line. Alpha is the A on the sign, and Niner means 9. Wait for air traffic control (ATC) to clear you to enter or cross that runway.",
    change: "What if the airplane ahead of you receives a crossing clearance?",
    answer: "It applies to that aircraft. Hold short, listen for your own callsign and confirm your clearance. A painted centerline through the intersection guides the route but grants no authority.",
    find: "taxi without clearance,which side is solid,hold bar,runway crossing permission,hold short lines,hot spot",
    source: "AIM 2-3, 4-3 · AFH 2",
  },
  "run/2": {
    question: "Run A starts at 1,800 RPM on BOTH. You read 1,640 on R and 1,680 on L. Two 172S handbooks allow drops of up to 150 or 175 RPM. Both limit the difference to 50 RPM. Which limits do the readings meet?",
    why: "They meet the 175 RPM limit and the 50 RPM difference limit, but fail the 150 RPM limit. The 160 RPM drop on R is 10 RPM over it. Both example handbooks allow the 40 RPM difference. Find the limits for the actual airplane before you run up.",
    change: "Run B starts at 1,800 RPM on BOTH. You read 1,660 on R and 1,730 on L. Each drop is below 150 RPM. Do the drops meet the 50 RPM limit on their difference?",
    answer: "No. The drops are 140 and 70 RPM, a difference of 70 RPM. Since each reading started from 1,800 on BOTH, you can also subtract the R reading from the L reading to see the same difference. Both handbooks limit it to 50 RPM. Resolve this discrepancy before flight.",
    find: "compare magneto drops,difference between RPM readings,run up limits,magneto spread,tachometer",
    source: "172SPHAUS-04 p. 4-29 · 172SPHBUS-04 p. 4-30",
  },
  "run": {
    question: "Runway 27 points west. Runway 9 is the same pavement facing east. With a wind from the west, why might you run out of room taking off to the east?",
    why: "Taking off west, you face the wind. Turn around and it’s behind you. You now have to roll faster over the ground to get the same airflow over the wings. That can take more runway and leave you lower over an obstacle.",
    change: "You planned Runway 27, but now Runway 9 has a headwind. Can you reuse the rest of your Runway 27 briefing?",
    answer: "Brief the new departure. The departure end, emergency landing options, traffic, obstacles and taxi route may all have changed. Check the actual numbers and your limits before accepting.",
    find: "runway change,runway reversal,opposite direction takeoff,tailwind performance,departure briefing",
    source: "AFH 6 · PHAK 11",
  },
};
