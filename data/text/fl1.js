// The student can pick any of the visible components. These are inspection
// clues for discussion, not an abbreviated walk-around sequence.
const inspection = {
  fuselage: "A new wrinkle near the baggage door? A hard load can deform the skin or structure beneath it. Check the latch and show the area to your instructor before flight.",
  wing: "A dent interrupts the leading edge. It can disturb the airflow or hide damage beneath the skin. Have it evaluated before flight.",
  ailerons: "The cloth caught in the hinge gap could bind the aileron. You might have some roll control but run out just when you need full travel. Stop and check the surface and its attachments.",
  flaps: "A twig lies across the flap track. One side could jam and leave the airplane rolling as the flaps move. Resolve the obstruction before operating them.",
  struts: "That line starts right at a loaded fitting. The strut transfers loads between the wing and fuselage. Stop and have the possible crack evaluated.",
  fuel: "The separate lower layer could be water. The quantity gauge cannot tell you what is in the tank. Follow the contamination procedure and check every specified drain. Do not fly with unresolved contamination.",
  empennage: "The tail is still tied down. Moving the airplane could load the tail structure before you even taxi. Check all tiedowns and external locks before moving.",
  fin: "The crack in the fin tip has grown beyond the drilled hole. Air loads can extend the crack or separate part of the tip. Stop and have it checked.",
  hstab: "That rough patch is frost. It can disturb the airflow over a surface you rely on for pitch control. The tail needs to be clean before flight.",
  rudder: "An external lock still connects the fin and rudder. It can block yaw control. Remove the lock before moving the controls and check for free and correct movement.",
  elevator: "A hinge fastener is missing. A surface can still move with a loose attachment, yet fail under load. Stop and get maintenance help.",
  trimtab: "The trim linkage is disconnected. Moving the trim wheel cannot reliably position the tab. A cockpit indication alone could hide the problem. Stop for maintenance.",
  gear: "Inspect the tires, struts and brakes. A fresh wet streak at a caliper could mean a leak and uneven braking. Get it checked before taxi.",
  powerplant: "A new drip is coming from under the cowl. An oil leak could cost the engine its lubrication. Find out what is leaking and resolve it before flight.",
  engine: "The dipstick cap is loose. A good level reading does little if oil can escape in flight. Check the level and secure the cap as the handbook directs.",
  propeller: "That small nick in the blade concentrates stress where a crack could start. Treat the propeller as live. Stay clear and have the damage evaluated.",
  cowling: "One cowl plug is still installed. It can block cooling air just when the engine is making takeoff power. Account for every plug before starting."
};

export default {
  sections: [
    { id: "pre", label: "Preflight · AFH 2", title: "What would stop this flight?",
      body: `<p><strong>Someone just flew it. What could have changed?</strong> Look for a new leak, fresh damage, a tire going soft or a control that binds. At each stop name the part, the fault you are checking for and how it could affect the flight. If anything raises doubt, stop and resolve it with your instructor before flying. <span class="src">ACS PA.II.A.K3</span></p>
<p>Follow the checklist for your airplane. The example 172S starts in the cabin. Check the documents, locks, switches and indications in the stated order before walking around. Include the hinges and hardware, tires and brakes, pitot and static openings and propeller. Treat the propeller as live. <span class="src">POH 4</span></p>`,
      viz: { type: "plane3d", opts: { mode: "explore", inspection } },
      body2: `<p>Compare the fuel gauges with a visual check in each tank. Resolve any disagreement. Sample <strong>each</strong> specified drain before flight and again after refueling. A [[fuel sump]] is a low point where water or sediment can collect. One clear sample tells you little about the other low points. Check for the right fuel grade too. If contamination persists, stay on the ground and get help. <span class="src">AFH 2 · POH 4</span></p>
<p><strong>Check both the level and the cap.</strong> The example 172S needs at least 5 US quarts of oil on the dipstick for operation. For extended flight the handbook calls for 8. A correct reading doesn’t tell you the cap is secured. <span class="src">POH 4, 7</span></p>
<p><strong>Check yourself first.</strong> Use IMSAFE for illness, medication, stress, alcohol, fatigue and emotion. Could one of those cost you attention today? Tell your instructor and postpone if you’re unfit. The airplane can pass inspection while the pilot needs a day off. <span class="src">PHAK 2</span></p>`,
      kdr: { k: "What each preflight item checks and why.", d: "Complete the inspection with a checklist.", r: "Rushing or skipping items when you are late.", codes: ["PA.II.A.K3", "PA.II.A.S1"] } },
    { id: "crm", label: "Flight deck · AFH 1", title: "Who’s flying, and when should passengers speak up?",
      body: `<p>Before every flight, agree who is flying and how to transfer control. If you’re flying and want to hand over, use three steps.</p>
<ol><li>You offer, “You have the flight controls.”</li><li>The other pilot accepts, “I have the flight controls.”</li><li>You confirm, “You have the flight controls.”</li></ol>
<p>Look to verify the handoff. If the answer gets lost under a radio call, <strong>keep flying</strong> and confirm who has control. <span class="src">AFH 1</span></p>
<p>Show everyone how to fasten and release the belt and any installed shoulder harness before takeoff. Tell them to buckle up for movement on the surface, takeoff and landing, and check they have. Identify the pilot in command, demonstrate the exits and explain what to do in an emergency. <span class="src">14 CFR 91.107 · ACS PA.II.B</span></p>`,
      body2: `<p><strong>Give passengers one job.</strong> Ask them to speak up about traffic or anything unsafe, but save sightseeing questions for cruise. Agree on a quiet cockpit during taxi, takeoff and landing. Stow bags and secure cargo so a sudden stop won’t put anything under the pedals. Recheck the load if someone changes seats. <span class="src">AFH 2 · ACS PA.II.B</span></p>`,
      viz: { type: "worked", opts: { example: "fl1/crm" } },
      kdr: { k: "Who is flying? What should passengers know before moving?", d: "Brief and secure the cabin.", r: "Confusion over who is flying.", codes: ["PA.II.B.K1", "PA.II.B.S1", "PA.II.B.K4", "PA.II.B.R3"] } },
    { id: "taxi", label: "Taxi · AFH 2", title: "Taxiing: speed, brakes and wind",
      body: `<p>Test the brakes at the first slow roll in a clear area. Reduce power and check for effective braking on both sides. If braking is poor, stop and shut down. Taxi slowly enough to spot a hazard, turn under control and stop well short. Keep your eyes outside and slow down before each turn. <span class="src">AFH 2</span></p>
<p><strong>Which edge meets the wind?</strong> In this nosewheel trainer, a quartering headwind can lift the upwind wing. Turn the yoke into the wind to raise that aileron and keep the elevator neutral. With a quartering tailwind, air can get under the trailing edges. Push forward and turn away, lowering both the elevator and the upwind aileron. Recheck after every turn. <span class="src">AFH 2</span></p>`,
      viz: { type: "worked", opts: { example: "fl1/taxi" } },
      body2: `<p><strong>The route changes.</strong> If you lose your position while clear of runways, stop in a safe place and advise ATC immediately. If you may be on a runway, tell ATC at once. Read back the new runway assignment, crossing and hold-short instructions with the runway numbers and your callsign. Trace the new route on the diagram. Ask for progressive taxi instructions if unsure. A taxi assignment alone never authorizes a runway crossing. <span class="src">AIM 4-3-18</span></p>
<p>Use the aircraft lighting checklist. Consider the taxi light when moving or about to move, and switch it off when yielding. Avoid dazzling others with strobes. Follow the position and anticollision light rules. <span class="src">AIM 4-3 · 14 CFR 91.209</span></p>`,
      kdr: { k: "Taxi control positions for wind.", d: "Brake check; control taxi speed; hold the centerline.", r: "Runway incursions; heads-down taxi.", codes: ["PA.II.D.S3", "PA.II.D.S5", "PA.II.D.R4", "PA.II.D.K2", "PA.II.D.K5", "PA.II.D.R3"] } },
    { id: "run", label: "Before takeoff · POH 4", title: "The run-up and departure briefing",
      body: `<p>With the brakes set and the area clear, follow the before-takeoff checklist. In these 172S examples establish 1,800 RPM, check each magneto alone and return to BOTH between checks. A small drop is normal because one set of plugs is doing the work. Compare each drop from BOTH, then compare the two drops. For example, 1,640 on R and 1,680 on L give drops of 160 and 120 RPM. The difference is 40. Check <strong>both limits</strong> and listen for roughness. Resolve any abnormal indication before flight. No drop at all can mean a magneto is not grounding, which is dangerous if someone moves the propeller. <span class="src">POH 4</span></p>
<p><strong>Same model, different limits.</strong> One 172S Nav III handbook (172SPHAUS) allows a drop of up to 150 RPM on either side. The 172SPHBUS-04 example allows 175 RPM. Both use a 50 RPM maximum difference. A 160 RPM drop could pass one limit and fail the other. Use the POH that applies to your airplane. <span class="src">C172S POH 4</span></p>
<p>Also check the engine and electrical indications, flight controls free and correct, trim set for takeoff, and brief the departure, including what you will do if the engine fails. Review takeoff performance. <span class="src">ACS PA.II.F</span> <span class="dim">Confirm with your CFI and your aircraft's POH.</span></p>`,
      body2: `<p><strong>Tower switches runways.</strong> Take time for a new briefing. Check wind components, usable length, surface, obstacles and climb performance for the new direction. Agree when to reject and where to land if power fails just after liftoff. If the new plan lacks margin, say “unable” or ask for time. <span class="src">AFH 6, 18 · ACS PA.II.F</span></p>`,
      viz: { type: "worked", opts: { example: "fl1/run" } },
      kdr: { k: "Reasons for each runup item; detecting malfunctions.", d: "Complete the before-takeoff checklist.", r: "Accepting a marginal runup result.", codes: ["PA.II.F.K1a", "PA.II.F.K1b", "PA.II.F.S1", "PA.II.F.R2", "PA.II.F.R4"] } },
    { id: "scn", label: "Flight decisions", title: "Before you reach the runway",
      body: `<p>Decide what the run-up is telling you or set the controls for the wind as you taxi.</p>`,
      viz: { type: "scenario", opts: { set: "fl1" } },
      kdr: { k: "Ground-operation decisions: a failed run-up and taxiing in wind.", d: "Apply run-up limits and wind-correct taxi control positions.", r: "Departing with a known defect; upsets while taxiing.", codes: ["PA.II.B.R2", "PA.II.A.R2", "PA.II.D.R1", "PA.II.A.R3"] } },
  ],
  prep: {
    expect: ["Your instructor will walk the preflight with you, then let you lead it.", "You will start the engine, taxi and do the runup with coaching.", "You may fly the airplane for part of the flight to feel the controls."],
    chairfly: ["Use the panel drawing. Point to each control and name the setting you would verify.", "Picture the taxi route from the ramp to the runway on the airport diagram.", "Practice both sides of the exchange. Imagine hearing no reply and say what you would do."],
    mistakes: ["Taxiing too fast and riding the brakes.", "Looking at the checklist while the airplane is moving.", "Forgetting to check the fuel sumps or the oil cap."],
    debrief: ["Which preflight items could you explain, and which ones could you only point at?", "How did the airplane respond to wind while taxiing?", "Which two magneto limits did you use today and what did you see on each side?"],
    note: "Follow your school's checklist and your instructor's procedures. This briefing is a study aid.",
  },
};

// Questions for discussion, a causal explanation and a second case with one change.
export const reasoning = {
  "pre": {
    question: "A pilot just flew this airplane. Why do your own walk-around?",
    why: "An earlier flight tells you how the airplane behaved then. You need evidence about its condition now. Fuel has been used, a tire may have picked up a cut, and a leak may appear only after shutdown. Work through the checklist while looking for changes.",
    change: "A gauge reads full. You see fuel in the tank but cannot tell how much is there. Can you count it as full?",
    answer: "No. Verify the quantity using an approved method for this tank and the airplane’s attitude. Investigate any discrepancy before you use the figure to plan range and reserves.",
    find: "preflight inspection reasons,walk around,unreliable fuel gauge,preflight defects,fuel quantity check",
    source: "AFH 2 · POH 4 · 14 CFR 91.7",
  },
  "crm": {
    question: "If everyone agrees to a quiet cockpit, why might you want a passenger to interrupt?",
    why: "Reducing conversation leaves room to hear a clearance or spot traffic. A safety call helps you do that job. Brief passengers on what to speak up about and give them a simple way to point out traffic.",
    change: "You hear “plane on the right” just as Ground calls. What if you miss part of the taxi route?",
    answer: "Keep clear of the conflict. Stop in a safe place if off the runway, tell the controller what you need repeated and confirm the route before moving. Guessing costs the protection the passenger just gave you.",
    find: "sterile cockpit,passenger distraction,quiet cockpit,brief passengers,positive transfer of control",
    source: "AFH 1, 2 · AIM 4-3",
  },
  "taxi": {
    question: "You can see the runway and it’s empty. What else tells you where to stop?",
    why: "Match the red runway sign and yellow holding position marking to the airport diagram. Approaching a runway from the solid side, hold the whole airplane short until ATC explicitly authorizes entry or crossing at this towered field.",
    change: "What if the airplane ahead of you receives a crossing clearance?",
    answer: "It applies to that aircraft. Hold short, listen for your own callsign and confirm your clearance. A painted centerline through the intersection guides the route but grants no authority.",
    find: "taxi without clearance,which side is solid,hold bar,runway crossing permission,hold short lines,hot spot",
    source: "AIM 2-3, 4-3 · AFH 2",
  },
  "run": {
    question: "Can the same pavement be too short in one direction and long enough in the other?",
    why: "A tailwind increases the groundspeed needed to reach the same liftoff airspeed. That can take more runway and reduce climb per foot over the ground. Recheck wind, slope, obstacles, usable length and performance whenever the direction changes.",
    change: "The offered runway now has a headwind. Is the original departure plan good again?",
    answer: "Rebuild it. The departure end, escape options, traffic, obstacles and taxi route may all have changed. Check the actual numbers and your limits before accepting.",
    find: "runway change,runway reversal,opposite direction takeoff,tailwind performance,departure briefing",
    source: "AFH 6 · PHAK 11",
  },
};
