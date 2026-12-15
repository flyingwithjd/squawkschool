// The lessons and procedure hub share the same Learn and Practice flows.
// The walk-around uses a top view. The cockpit uses the Flight Lab deck.
// Sources: C172S POH 4 (round-gauge and NAV III), AFH 1 and 2, PHAK 2.
import { preferredPanel,rememberPanel } from "../core/skyhawk.js?v=89951ae3a1";
import { equipmentIds } from "./practice-controls.js?v=89951ae3a1";
import { procedureDeck } from "./procedure-deck.js?v=89951ae3a1";
import { frame, chips, row } from "./base.js?v=89951ae3a1";
import { zoomer } from "./zoom.js?v=89951ae3a1";
import { h, s, esc, reduced } from "../core/util.js?v=89951ae3a1";
import { rich } from "../core/rich.js?v=89951ae3a1";
import { DRILLS } from "./normal-drills.js?v=89951ae3a1";
const T = (attrs, str) => { const e = s("text", attrs); e.textContent = str; return e; };
const MASTER = ["malt", "mbat"];
const AVN = (pn) => (pn === "g" ? ["bus1", "bus2"] : "avn");
// ---------- engine start (shared by GL1 Start and taxi and FW1 Before start) ----------
const WHY = {
  thr: "A crack of [[throttle]] gives just enough air to catch and idle low, not race.",
  cut: "[[Idle cutoff]] keeps fuel out of the cylinders until you're ready to prime.",
  prop: "Look all around, behind the airplane too. Just before you crank, you'll call \"Clear!\" out the window and wait for an answer.",
  mst: "The [[master switch]] powers the electrical system: the [[starter]], fuel pump and lights all need it.",
  bcn: "The [[beacon|Anticollision lights]] warns people nearby that a propeller is about to turn.",
  pon: "The [[auxiliary fuel pump]] pushes fuel to the [[fuel injection]] system for priming.",
  prime: "Primes the cylinders: rich until fuel flow is steady, about 3 to 5 seconds, then cutoff so it doesn't flood.",
  poff: "Priming is done. Once the engine runs, its own fuel pump takes over.",
  key: "Brakes held, one hand on the throttle. Release to BOTH the moment it fires: the [[starter]] isn't built to run long.",
  rich: "Fuel flows to the cylinders, so the engine keeps running. Set about 1,000 [[RPM]].",
  oil: "[[Oil pressure]] should rise toward the green within about 30 seconds. If it doesn't, shut down.",
  nav: "[[Position lights]] are required from sunset to sunrise; many pilots use them by day too.",
  avn: "Avionics come on only after the start, away from the starter's voltage spikes (POH caution).",
  rad: "Set your frequencies and listen to the [[ATIS]] before you taxi.",
  flp: "In this exercise the walk-around left the flaps down. Retract them before taxi. You’ll set the takeoff position during run-up.",
  stby: "Proves the [[standby battery]] can run the [[PFD]] if main power fails: TEST for 10 seconds with the lamp on, then ARM.",
  eis: "Confirms the engine display and the standby battery work before the main battery comes on: no red X's, BUS E at least 24 volts.",
  amps: "The [[alternator]] is now charging: amps positive, and the LOW VOLTS [[annunciator]] gone.",
  // before starting engine
  pre: "The walk-around is finished and found nothing that grounds the airplane.",
  brief: "Seat belts (14 CFR 91.107), doors and exits, and when not to talk: busy moments like takeoff and landing.",
  seat: "A seat that slides back on takeoff pulls you away from the controls. Tug the belt to check the reel locks.",
  brk: "Press both pedals to feel for firm brakes, then set the parking brake so the airplane can't roll at start.",
  cb: "A popped [[circuit breaker]] points to an electrical fault: don't start until you know why.",
  elec: "Check the lights and [[pitot heat]] switches are off before engine start.",
  avoff: "POH caution: the avionics stay off during start to prevent possible damage.",
  fsel: "BOTH feeds the engine from both tanks ([[fuel selector]]).",
  fsh: "Pushed full in, the [[fuel shutoff valve]] is ON. Pulled out, the engine gets no fuel.",
  acb: "The avionics breakers are separate from the others; check them in too.",
};
const START = {
  r: [["thr", 0, "thr"], ["mix", 0, "cut"], ["prop", 0, "prop"], [["malt", "mbat"], 0, "mst"], ["bcn", 0, "bcn"], ["pump", 1, "pon"], ["mix", 1, "prime"], ["pump", 1, "poff"], ["key", 2, "key"], ["mix", 2, "rich"], ["oil", 2, "oil"], ["nav", 3, "nav"], ["avn", 3, "avn"], ["rad", 3, "rad"], ["flp", 3, "flp"]],
  g: [["thr", 0, "thr"], ["mix", 0, "cut"], ["stby", 0, "stby"], [["eng", "ann"], 0, "eis"], ["prop", 0, "prop"], [["malt", "mbat"], 0, "mst"], ["bcn", 0, "bcn"], ["pump", 1, "pon"], ["mix", 1, "prime"], ["pump", 1, "poff"], ["key", 2, "key"], ["mix", 2, "rich"], ["oil", 2, "oil"], [["amm", "ann"], 3, "amps"], ["nav", 3, "nav"], [["bus1", "bus2"], 3, "avn"], ["flp", 3, "flp"]],
};
const BSTART = {
  r: [["ckl", "pre"], ["ckl", "brief"], ["seat", "seat"], ["brk", "brk"], ["cb", "cb"], [equipmentIds, "elec"], [AVN("r"), "avoff"], ["fsel", "fsel"], ["fsh", "fsh"], ["cb", "acb"]],
  g: [["ckl", "pre"], ["ckl", "brief"], ["seat", "seat"], ["brk", "brk"], ["cb", "cb"], [equipmentIds, "elec"], [AVN("g"), "avoff"], ["fsel", "fsel"], ["fsh", "fsh"]],
};
const linkIgn = (t) => String(t).replace(/\bIgnition switch\b/g, "[[Ignition switch]]");
const startSteps = (pn, shift) => START[pn].map(([c, p, w], k) => ({ c, action:w, p: p + shift, w: WHY[w], t: linkIgn((pn === "g" ? DRILLS.start.steps : DRILLS.start.r)[k]), prime: p === 1 }));
const bstartSteps = (pn) => BSTART[pn].map(([c, w], k) => ({ c, action:w, p: 0, w: WHY[w], t: (pn === "g" ? DRILLS.bstart.steps : DRILLS.bstart.r)[k], n: w === "elec" ? "the lights and pitot heat switches" : null }));
// Only inspection items have a one-tap alternative to the panel.
const inspectAction={
  prop:"Check area",oil:"Check oil",rad:"Radios on",eis:"Check gauges",amps:"Check amps",
  pre:"Confirm",brief:"Brief",seat:"Check seats",cb:"Check breakers",acb:"Check breakers"
};
const confirmation={
  thr:"Throttle open ¼ in",cut:"Mixture at cutoff",prop:"Area checked",mst:"Master on",
  bcn:"Beacon on",pon:"Pump on",prime:"Primed · back at cutoff",poff:"Pump off",
  key:"Key back on BOTH",rich:"Mixture rich",oil:"Oil pressure checked",nav:"Lights set",
  avn:"Avionics on",rad:"Radios on",flp:"Flaps up",stby:"Standby armed",
  eis:"Gauges checked",amps:"Amps checked",pre:"Preflight confirmed",brief:"Briefing complete",
  seat:"Seats checked",brk:"Brakes set",cb:"Breakers checked",acb:"Breakers checked",
  elec:"Electrical equipment checked",avoff:"Avionics off",fsel:"Both selected",fsh:"Shutoff checked"
};
const ST = (c, p, t, w, n) => ({ c, p, t, w, n });
const adjust = (action, ...args) => ({ ...ST(...args), action });
const START_NOTE = (pn) => (pn === "g" ? "This flow follows the Cessna 172S NAV III (G1000) POH through avionics power-up, then adds the University of Dubuque’s before-taxi flap check." : "Items are from the round-gauge Cessna 172S POH: an ignition switch and one avionics master, no standby battery.") + ` ${esc(DRILLS.start.note)}`;

const TAKEOFF_NOTE = `<b>A short takeoff flow, then the printed checklist.</b> Speeds are from the Cessna 172S POH for study. Rotate, climb and flap speeds on your airplane may differ. `;
const CLIMB_NOTE = `<b>Enroute climb is a short three-item flow.</b> Speeds and mixture advice are from the Cessna 172S POH for study. `;
const CRUISE_NOTE = `<b>Set power, trim, then lean.</b> Use the power and leaning method in your airplane's POH. `;
const DESC_NOTE = `<b>Start down, then set the airplane up for the airport.</b> Flap speeds are from the Cessna 172S POH for study. `;
const PRELAND_NOTE = `<b>The before-landing flow, before you turn final.</b> Do it early enough that you can still go around if something is out of place. `;
const LAND_NOTE = `<b>A stable approach, then a main-wheel touchdown.</b> Speeds are from the Cessna 172S POH for study. Your CFI will refine the sight picture. `;
const GO_NOTE = `<b>Power, flaps, pitch — in that order.</b> A go-around is a normal procedure, not an emergency. Talk it through with your CFI. `;
const AFTER_NOTE = `<b>Clear the runway first, then flaps up.</b> The 172S POH after-landing list is one item; the AFH adds when to do it. `;
const LEARN = `In <b>Learn</b>, say each item out loud. Move the gold control or use the switches or slider, then press Check. Tap a highlighted item to inspect it. In <b>Practice</b>, recall the setting. Use Show area for a hint. Verify each item with the printed checklist ([[AFH]] 1).`;
const FLOWS = {
  start: { cap: "Engine start flow", title: (pn) => "Starting engine · " + (pn === "g" ? "G1000" : "round gauges"), ph: ["Set up", "Prime", "Start", "After start"], warm: true, panels: true,
    steps: (pn) => startSteps(pn, 0),
    text: (pn) => `Before you crank: brakes held, a hand on the throttle, "Clear!" out the window ([[AFH]] 2). ` + START_NOTE(pn),
    src: (pn) => `C172S POH 4${pn === "g" ? " (NAV III)" : ""} · AFH 1, 2 · PHAK 2 · AIH 3 · AC 120-71B` },
  bstart: { cap: "Before start and start flow", title: (pn) => "Before start + start · " + (pn === "g" ? "G1000" : "round gauges"), ph: ["Cockpit", "Set up", "Prime", "Start", "After"], phFull: ["Before start", "Set up", "Prime", "Start", "After start"], warm: true, panels: true,
    steps: (pn) => [...bstartSteps(pn), ...startSteps(pn, 1)],
    text: (pn) => `Cockpit is the POH's Before Starting Engine list; the other four phases are Starting Engine, the same flow as in Start and taxi. Before you crank: brakes held, a hand on the throttle, "Clear!" out the window ([[AFH]] 2). ` + START_NOTE(pn),
    src: (pn) => `C172S POH 4${pn === "g" ? " (NAV III)" : ""} · AFH 1, 2 · PHAK 2 · AIH 3 · AC 120-71B · 14 CFR 91.107` },
  runup: { cap: "Before takeoff flow", title: (pn) => "Run-up · " + (pn === "g" ? "G1000" : "round gauges"), ph: ["Cabin", "Instruments", "Run-up", "Ready"], panels: true,
    steps: (pn) => (pn === "g" ? [
      adjust("brk", "brk", 0, "Parking brake: SET", "Holds the airplane for the [[run-up]]. Still look outside between items in case it creeps (AFH 2)."),
      ST("seat", 0, "Seat backs, seats and seat belts: UPRIGHT and SECURE", "Seat backs upright and every belt fastened for takeoff."),
      ST("door", 0, "Cabin doors: CLOSED and LOCKED", "A door that pops open on takeoff is loud and distracting. If it happens, fly the airplane first."),
      adjust("sweep", "yoke", 0, "Flight controls: FREE and CORRECT", "Full travel every way, and each surface moves the right way. It also catches a forgotten [[control lock]]."),
      ST("inst", 1, "Flight instruments (PFD): CHECK, no red X's", "A red X on the [[PFD]] means a sensor or display has failed."),
      ST(["alt", "stbyAlt"], 1, "Altimeters (PFD and standby): SET; standby instruments: CHECK", "Both [[altimeters|altimeter]] set to the local setting should read close to field elevation."),
      ST("fuelq", 1, "Fuel quantity: CHECK", "The gauges should match what you saw in the tanks. The POH advises against flying with both in the yellow band."),
      adjust("rich", "mix", 1, "Mixture: RICH", "Full rich for the run-up and takeoff at most airports; your POH covers leaning at high elevation."),
      adjust("fsel", "fsel", 1, "Fuel selector: SET BOTH", "Take off and land with the [[fuel selector]] on BOTH."),
      adjust("trim", "trim", 1, "Elevator trim: SET FOR TAKEOFF", "Mis-set trim can make the nose rise sharply or feel heavy at liftoff."),
      adjust("runup", "thr", 2, "Throttle: 1800 RPM", "The POH's run-up power: enough load to test the [[magnetos]] and engine."),
      adjust("mags", "key", 2, "[[Ignition switch]] ([[magnetos]]): CHECK (175 RPM max drop, 50 RPM difference)", "R, BOTH, L, BOTH: the engine must run smoothly on each magneto alone, within the POH limits."),
      ST("eng", 2, "VAC if installed, engine indicators, ammeters and voltmeters: CHECK", "If fitted, verify vacuum for the standby gyro. Check engine readings, voltage and current against the handbook."),
      ST("ann", 2, "Annunciators: CHECK, none shown", "The G1000 shows [[annunciators|annunciator]] on the PFD. None should be showing before takeoff."),
      adjust("idleCheck", "thr", 2, "Throttle: CHECK IDLE, then 1000 RPM or LESS", "A smooth idle shows the engine won't quit when you pull power to land."),
      ST("thr", 2, "Throttle friction lock: ADJUST", "Snug enough that the throttle stays put on takeoff, loose enough to move."),
      ST(["inst", "mfd"], 3, "COM, NAV, flight plan, XPDR and CDI source: SET", "Frequencies, flight plan and [[transponder]] set, and the [[CDI]] on the right source so the needle means what you think.", "the PFD and MFD"),
      adjust("takeoffFlaps", "flp", 3, "Wing flaps: UP to 10° (10° preferred)", "Up to 10° for a normal takeoff; the POH prefers 10°."),
      ST("door", 3, "Cabin windows: CLOSED and LOCKED", "Windows shut before the takeoff roll."),
      adjust("strb", "strb", 3, "STROBE lights: ON", "[[Strobes|strobe lights]] make you easier to see on the runway and in the air."),
      adjust("release", "brk", 3, "Brakes: RELEASE", "Ready to taxi to the runway. Brief the takeoff out loud first (AFH 2)."),
    ] : [
      adjust("brk", "brk", 0, "Parking brake: SET", "Holds the airplane for the [[run-up]]. Still look outside between items in case it creeps (AFH 2)."),
      ST("seat", 0, "Seat backs, seats and seat belts: UPRIGHT and SECURE", "Seat backs upright and every belt fastened for takeoff."),
      ST("door", 0, "Cabin doors: CLOSED and LOCKED", "A door that pops open on takeoff is loud and distracting. If it happens, fly the airplane first."),
      adjust("sweep", "yoke", 0, "Flight controls: FREE and CORRECT", "Full travel every way, and each surface moves the right way. It also catches a forgotten [[control lock]]."),
      ST(["alt", "hdg"], 1, "Flight instruments: CHECK and SET", "[[Altimeter|altimeter]] set to the local setting, close to field elevation; heading indicator matched to the compass.", "the altimeter and the heading indicator"),
      ST("fuelq", 1, "Fuel quantity: CHECK", "The gauges should match what you saw in the tanks."),
      adjust("rich", "mix", 1, "Mixture: RICH", "Full rich for the run-up and takeoff at most airports; your POH covers leaning at high elevation."),
      adjust("fsel", "fsel", 1, "Fuel selector: RECHECK BOTH", "Take off and land with the [[fuel selector]] on BOTH."),
      adjust("runup", "thr", 2, "Throttle: 1800 RPM", "The POH's run-up power: enough load to test the [[magnetos]] and engine."),
      adjust("mags", "key", 2, "[[Ignition switch]] ([[magnetos]]): CHECK (150 RPM max drop, 50 RPM difference)", "R, BOTH, L, BOTH: the engine must run smoothly on each magneto alone, within the POH limits."),
      ST("eng", 2, "Vacuum gage, engine instruments and ammeter: CHECK", "[[Suction|suction gauge]] in the green for the gyros, engine readings in the green, the [[ammeter]] showing a charge."),
      ST("ann", 2, "Annunciator panel: none lit", "A lit [[annunciator]] (low fuel, oil pressure, vacuum or volts) needs attention before takeoff."),
      adjust("idleCheck", "thr", 2, "Throttle: CHECK IDLE, then 1000 RPM or LESS", "A smooth idle shows the engine won't quit when you pull power to land."),
      ST("thr", 2, "Throttle friction lock: ADJUST", "Snug enough that the throttle stays put on takeoff, loose enough to move."),
      adjust("strb", "strb", 3, "Strobe lights: AS DESIRED", "[[Strobes|strobe lights]] make you easier to see on the runway and in the air."),
      ST("rad", 3, "Radios and avionics: SET", "Tower or CTAF frequency, [[transponder]] and navigation set before you roll."),
      adjust("trim", "trim", 3, "Elevator trim: SET for takeoff", "Mis-set trim can make the nose rise sharply or feel heavy at liftoff."),
      adjust("takeoffFlaps", "flp", 3, "Wing flaps: SET for takeoff (0° to 10°)", "0° to 10° for a normal takeoff, per the POH."),
      adjust("release", "brk", 3, "Brakes: RELEASE", "Ready to taxi to the runway. Brief the takeoff out loud first (AFH 2)."),
    ]),
    text: (pn) => `Do it in the [[run-up]] area, nose as nearly into the wind as you can, and look outside between items in case the brakes slip ([[AFH]] 2). ` + (pn === "g" ? "This G1000 exercise uses the 172S Nav III GFC 700 example (172SPHBUS-04). Check your specific POH for different limits. Autopilot, flight director, ALT SEL and 12-volt items are left out, and a few are combined." : "Items are from the round-gauge Cessna 172S POH. \"If installed\" items (autopilot, electric trim, NAV/GPS switch) are left out, and the magneto and engine checks at 1800 RPM are grouped."),
    src: (pn) => `C172S POH 4 Before Takeoff${pn === "g" ? " (172SPHBUS-04)" : ""} · AFH 1, 2 · PHAK 2 · AC 120-71B` },
  secure: { cap: "Securing flow", title: (pn) => "Shutdown and securing · " + (pn === "g" ? "G1000" : "round gauges"), ph: ["Shut down", "Power off", "Secure"], panels: true,
    steps: (pn) => (pn === "g" ? [
      adjust("brk", "brk", 0, "Parking brake: SET", "Holds the airplane while you shut down and get out."),
      adjust("idle", "thr", 0, "Throttle: IDLE", "Pulled full out, so the engine is at its slowest before you stop it."),
      adjust("elec", equipmentIds, 0, "Electrical equipment: OFF", "Switch off the lights and [[pitot heat]] to remove those electrical loads.", "the lights and pitot heat switches"),
      adjust("avoff", ["bus1", "bus2"], 0, "AVIONICS (BUS 1 and 2): OFF", "Avionics off before the engine and power go off."),
      adjust("cut", "mix", 0, "Mixture: IDLE CUTOFF", "Cutting off the fuel stops the engine cleanly, with no fuel left to fire."),
      adjust("keyOff", "key", 1, "[[Ignition switch]]: OFF", "With the [[magnetos]] off the engine can't fire if the prop is moved. Still treat every prop as live (POH)."),
      adjust("masterOff", MASTER, 1, "MASTER (ALT and BAT): OFF", "The [[master switch]] off saves the main battery."),
      adjust("standbyOff", "stby", 1, "STBY BATT: OFF", "The [[standby battery]] has its own switch. Left on, it drains."),
      ST("yoke", 2, "Control lock: INSTALL", "Locks the [[ailerons|Ailerons]] and [[elevator|Elevator]] so wind can't slam them against their stops ([[control lock]])."),
      adjust("parkTank", "fsel", 2, "Fuel selector: LEFT or RIGHT", "Prevents fuel crossfeeding between the tanks while parked (POH)."),
    ] : [
      adjust("brk", "brk", 0, "Parking brake: SET", "Holds the airplane while you shut down and get out."),
      adjust("elec", equipmentIds, 0, "Electrical equipment: OFF", "Switch off the lights and [[pitot heat]] to remove those electrical loads.", "the lights and pitot heat switches"),
      adjust("avoff", "avn", 0, "Avionics master: OFF", "Avionics off before the engine and power go off."),
      adjust("cut", "mix", 0, "Mixture: IDLE CUTOFF", "Cutting off the fuel stops the engine cleanly, with no fuel left to fire."),
      adjust("keyOff", "key", 1, "[[Ignition switch]]: OFF", "With the [[magnetos]] off the engine can't fire if the prop is moved. Still treat every prop as live (POH)."),
      adjust("masterOff", MASTER, 1, "Master switch: OFF", "The [[master switch]] off saves the battery."),
      ST("yoke", 2, "Control lock: INSTALL", "Locks the [[ailerons|Ailerons]] and [[elevator|Elevator]] so wind can't slam them against their stops ([[control lock]])."),
      adjust("parkTank", "fsel", 2, "Fuel selector: LEFT or RIGHT", "Prevents fuel crossfeeding between the tanks while parked (POH)."),
    ]),
    text: (pn) => `Then outside: [[tiedowns|tiedown]] (chains snug but not taut, ropes cinched), pitot cover, cowl plugs and gust locks ([[AFH]] 2). ` + (pn === "g" ? "Items are from the Cessna 172S NAV III (G1000) POH, which adds throttle idle and the standby battery." : "Items are from the round-gauge Cessna 172S POH: an ignition switch and one avionics master, no standby battery."),
    src: (pn) => `C172S POH 4 Securing Airplane${pn === "g" ? " (NAV III)" : ""} · AFH 1, 2 · PHAK 2 · AC 120-71B` },
  walk: { cap: "Walk-around flow", title: () => "Preflight inspection · 8 stations", ph: ["Cabin", "Tail", "R wing", "Nose", "L wing"], phFull: ["Cabin", "Empennage", "Right wing", "Nose", "Left wing"], walk: true,
    steps: () => [
      { c: "s1", p: 0, t: "Cabin", k: "Pitot cover off · POH and weight and balance aboard · control lock off · ignition off · master on: fuel gauges, flaps down, [[pitot heat]] warm · master off · trim set", w: "Setting up inside first means the flaps are down to inspect and you know what fuel the gauges show." },
      { c: "s2", p: 1, t: "Empennage", k: "Gust lock and tail tie-down off · [[elevator|Elevator]] and [[rudder|Rudder]] free and secure · [[trim tab]] secure · antennas", w: "A loose hinge or a forgotten tie-down at the tail can't be fixed once you're rolling." },
      { c: "s3", p: 2, t: "Right wing trailing edge", k: "[[Aileron|Ailerons]] free and secure · [[Flap|flaps]] secure, in good condition", w: "With the flaps down you can see their tracks and hinges." },
      { c: "s4", p: 2, t: "Right wing", k: "Tie-down off · main tire · drain the [[fuel sumps|fuel sump]] · fuel level by eye · cap secure, vent clear", w: "Sampling catches water, dirt and the wrong grade: [[100LL]] is blue. Gauges can be wrong, so look in the tank." },
      { c: "s5", p: 3, t: "Nose", k: "Fuel strainer drain · oil 5 quarts minimum, cap secure · cooling inlets clear · prop and [[spinner]] free of nicks · air filter · nose [[strut]] and tire · left [[static port]] clear", w: "Below 5 quarts of oil is a no-go (POH); a nick in the prop can grow into a crack." },
      { c: "s6", p: 4, t: "Left wing", k: "Fuel level by eye · cap secure, vent clear · drain the fuel sumps · main tire", w: "Same as the right side: the fuel you planned on is really there, and free of water." },
      { c: "s7", p: 4, t: "Left wing leading edge", k: "[[Fuel vent|fuel vent]] clear · [[stall warning]] opening clear · tie-down off · landing light", w: "A blocked fuel vent can starve the engine; the stall warning opening feeds the stall horn." },
      { c: "s8", p: 4, t: "Left wing trailing edge", k: "Aileron free and secure · flap secure, in good condition", w: "Last station. Before you get in, one more look: tie-downs, chocks and covers all off." },
    ],
    text: () => `<b>Walk the same path every time.</b> The C172S POH goes counterclockwise from the cabin: tail, right wing, nose, left wing. Each station lights in order with its key checks and why. Practice hides the numbers. Start looking as you walk up: drips, puddles, and whether the airplane sits level ([[AFH]] 2). <b>Flow, then verify:</b> the stations here carry the key checks only, so do the walk-around with the printed POH checklist in hand and read every item ([[AFH]] 1).`,
    src: () => "C172S POH 4 Preflight Inspection · AFH 1, 2 · PHAK 2 · AC 120-71B" },
  takeoff: { cap: "Normal takeoff flow", title: () => "Normal takeoff", ph: ["Set", "Roll", "Climb out"], panels: true,
    steps: () => [
      adjust("takeoffFlaps", "flp", 0, "Wing flaps: 0° to 10°", "The 172S prefers 10° for a normal takeoff. Confirm the setting you planned."),
      adjust("full", "thr", 1, "Throttle: FULL OPEN", "Smoothly to the stop. Check that you have full power and the engine instruments are in the green before you commit."),
      adjust("rich", "mix", 1, "Mixture: RICH (lean above 3,000 ft for max RPM)", "Full rich at most airports. At high elevation, lean just enough to get maximum RPM."),
      ST("yoke", 1, "Lift the nose wheel at 55 KIAS", "A smooth rotation at the POH speed. Don't yank it off."),
      ST("asi", 2, "Climb at 70–80 KIAS", "A little faster than best-rate after liftoff gives you a better view over the nose and cools the engine."),
      adjust("flp", "flp", 2, "Wing flaps: RETRACT", "Once you're climbing and accelerating, flaps come up. Retract them before you pick up too much speed."),
    ],
    text: () => TAKEOFF_NOTE,
    src: () => "C172S POH 4 Normal Takeoff · AFH 5" },
  climb: { cap: "Enroute climb flow", title: () => "Enroute climb", ph: ["Speed", "Power"], panels: true,
    steps: () => [
      ST("asi", 0, "Airspeed: 70–85 KIAS", "A cruise climb, faster than best-rate, improves cooling and forward visibility."),
      adjust("full", "thr", 1, "Throttle: FULL OPEN", "Leave it full in the climb unless your POH or CFI says otherwise."),
      adjust("rich", "mix", 1, "Mixture: RICH (lean above 3,000 ft for max RPM)", "Full rich down low. Above 3,000 feet, lean to maximum RPM so the engine doesn't run too rich."),
    ],
    text: () => CLIMB_NOTE,
    src: () => "C172S POH 4 Enroute Climb · AFH 3" },
  cruise: { cap: "Cruise flow", title: () => "Cruise", ph: ["Power", "Trim", "Mixture"], panels: true,
    steps: () => [
      adjust("cruise", "thr", 0, "Power: 2,100–2,700 RPM (no more than 75% recommended)", "Set cruise power from the POH performance table. More than 75% wears the engine and uses more fuel."),
      ST("trim", 1, "Elevator trim: ADJUST", "Trim off the pressure so you can fly hands-off and watch outside."),
      adjust("lean", "mix", 2, "Mixture: LEAN", "Lean for the cruise power you set. The POH and your CFI will show you how on your airplane."),
    ],
    text: () => CRUISE_NOTE,
    src: () => "C172S POH 4 Cruise · AFH 3" },
  descent: { cap: "Descent flow", title: () => "Descent", ph: ["Power", "Setup", "Config"], panels: true,
    steps: () => [
      adjust("reduce", "thr", 0, "Power: AS DESIRED", "Reduce power to start down. Pitch for the airspeed you want."),
      adjust("enrich", "mix", 0, "Mixture: ADJUST (full rich for idle power)", "Enrichen as you descend so the engine runs smoothly. Full rich before idle power."),
      ST("alt", 1, "Altimeter: SET", "The local setting, so pattern altitude and minimums are correct."),
      ST("rad", 1, "Radios and navigation: SET", "Frequencies, the airport and any approach or visual references you planned."),
      adjust("fsel", "fsel", 2, "Fuel selector: BOTH", "Take off and land on BOTH. Set it now, before the pattern gets busy."),
      adjust("takeoffFlaps", "flp", 2, "Wing flaps: AS DESIRED (0–10° below 110 KIAS, 10–30° below 85 KIAS)", "Don't exceed the flap speed for the setting you want."),
    ],
    text: () => DESC_NOTE,
    src: () => "C172S POH 4 Descent · AFH 8, 9" },
  preland: { cap: "Before landing flow", title: () => "Before landing", ph: ["Cabin", "Engine", "Ready"], panels: true,
    steps: (pn) => [
      ST("seat", 0, "Seat backs: MOST UPRIGHT; seats and belts: SECURE", "Upright seats and locked belts for landing, you and your passengers."),
      adjust("fsel", "fsel", 1, "Fuel selector: BOTH", "Land with the [[fuel selector]] on BOTH."),
      adjust("rich", "mix", 1, "Mixture: RICH", "Full rich for the go-around you might need."),
      adjust("landingLights", ["land", "taxi"], 2, "Landing and taxi lights: ON", "The 172S before-landing item is both on (POH 4). In the pattern or enroute, the POH recommends the taxi light only, to save the landing light."),
      ST("ap", 2, "Autopilot: OFF (if installed)", "Hand-fly the landing. If you have an autopilot, it comes off before short final (POH 4)."),
    ],
    text: () => PRELAND_NOTE,
    src: () => "C172S POH 4 Before Landing · AFH 8, 9" },
  landing: { cap: "Normal landing flow", title: () => "Normal landing", ph: ["Approach", "Touchdown", "Roll"], panels: true,
    steps: () => [
      ST("asi", 0, "Airspeed: 65–75 KIAS with flaps up", "A stable approach starts with the right speed before you add more flaps."),
      adjust("landingFlaps", "flp", 0, "Wing flaps: AS DESIRED (0–10° below 110 KIAS, 10–30° below 85 KIAS)", "Add flaps in stages. Don't exceed the speed for the next setting."),
      ST("asi", 0, "Airspeed: 60–70 KIAS with flaps down", "On final with flaps down, slow to the POH approach band."),
      ST("yoke", 1, "Touchdown: main wheels first", "Hold it off until the mains settle. Don't drop it on the nosewheel."),
      ST("yoke", 2, "Landing roll: lower the nose wheel gently", "Once the mains are down, ease the nose on. Don't force it."),
      ST("brk", 2, "Braking: MINIMUM REQUIRED", "On a normal landing, use only as much brake as you need to turn off comfortably."),
    ],
    text: () => LAND_NOTE,
    src: () => "C172S POH 4 Normal Landing · AFH 8, 9" },
  goaround: { cap: "Go-around flow", title: () => "Balked landing (go-around)", ph: ["Power", "Climb"], panels: true,
    steps: () => [
      adjust("full", "thr", 0, "Throttle: FULL OPEN", "Power first. The airplane is slow and dirty; it needs power immediately."),
      adjust("flaps20", "flp", 0, "Wing flaps: RETRACT TO 20°", "Take some flap out right after full power so you can climb, but not all at once."),
      ST("asi", 1, "Climb speed: 60 KIAS", "Pitch for 60 until you're climbing away."),
      adjust("retract", "flp", 1, "Wing flaps: 10° until obstacles are clear, then retract after 65 KIAS", "Once you're safe and accelerating, the rest of the flaps come up."),
    ],
    text: () => GO_NOTE,
    src: () => "C172S POH 4 Balked Landing · AFH 8" },
  afterland: { cap: "After landing flow", title: () => "After landing", ph: ["Clear", "Flaps"], panels: true,
    steps: () => [
      ST("brk", 0, "Clear the runway and stop", "Don't start the after-landing items until you're past the holding-position markings and stopped ([[AFH]] 2)."),
      adjust("flp", "flp", 1, "Wing flaps: UP", "The 172S after-landing checklist is short: flaps up. Positively identify the flap switch before you move it ([[AFH]] 2)."),
    ],
    text: () => AFTER_NOTE,
    src: () => "C172S POH 4 After Landing · AFH 2" },
};
const CT = {
  prop: {label:"PROP AREA",name:"the propeller area"},
  ckl: {label:"CHECKLIST",name:"the checklist"},
  ann: {label:"ANNUNCIATORS",name:"the annunciator panel"},
  eng: {label:"ENGINE",name:"the engine gauges"},
  inst: {label:"INSTRUMENTS",name:"the flight instruments"},
  asi: {label:"AIRSPEED",name:"the airspeed indicator"},
  att: {label:"ATTITUDE",name:"the attitude indicator"},
  alt: {label:"ALTIMETER",name:"the altimeter"},
  stbyAlt: {label:"STBY ALT",name:"the standby altimeter"},
  tc: {label:"TURN COORD",name:"the turn coordinator"},
  hdg: {label:"HEADING",name:"the heading indicator"},
  vsi: {label:"VSI",name:"the vertical speed indicator"},
  tach: {label:"TACH",name:"the tachometer"},
  oil: {label:"OIL PRESS",name:"the oil pressure gauge"},
  fuelq: {label:"FUEL QTY",name:"the fuel quantity gauges"},
  amm: {label:"AMMETER",name:"the ammeter"},
  rad: {label:"RADIOS",name:"the radios"},
  mfd: {label:"MFD",name:"the MFD"},
  key: {label:"IGNITION",name:"the ignition switch"},
  malt: {label:"ALT",name:"the ALT half of the master switch"},
  mbat: {label:"BAT",name:"the BAT half of the master switch"},
  stby: {label:"STBY BATT",name:"the STBY BATT switch"},
  pump: {label:"FUEL PUMP",name:"the fuel pump switch"},
  bcn: {label:"BEACON",name:"the beacon switch"},
  land: {label:"LAND",name:"the landing light switch"},
  taxi: {label:"TAXI",name:"the taxi light switch"},
  nav: {label:"NAV",name:"the nav light switch"},
  strb: {label:"STROBE",name:"the strobe switch"},
  pitot: {label:"PITOT HEAT",name:"the pitot heat switch"},
  avn: {label:"AVIONICS",name:"the avionics master switch"},
  bus1: {label:"BUS 1",name:"avionics bus 1"},
  bus2: {label:"BUS 2",name:"avionics bus 2"},
  thr: {label:"THROTTLE",name:"the throttle"},
  mix: {label:"MIXTURE",name:"the mixture"},
  flp: {label:"FLAPS",name:"the flap lever"},
  door: {label:"DOOR",name:"the door"},
  seat: {label:"SEAT",name:"the seat and belts"},
  brk: {label:"BRAKES",name:"the brakes"},
  yoke: {label:"YOKE",name:"the yoke"},
  trim: {label:"TRIM",name:"the trim wheel"},
  fsel: {label:"FUEL SEL",name:"the fuel selector"},
  fsh: {label:"SHUTOFF",name:"the fuel shutoff valve"},
  cb: {label:"BREAKERS",name:"the circuit breakers"},
  ap: {label:"AUTOPILOT",name:"the autopilot controls"}
};
// Registration points in the orthographic render from tools/render-skyhawk.mjs.
// The leader ends on the airframe. Markers and text remain live SVG targets.
const STN = {
  s1:{x:180,y:121,l:"Cabin",lx:206,ly:124,a:"start"},
  s2:{x:180,y:214,l:"Tail",lx:237,ly:218,a:"start"},
  s3:{x:287,y:128,l:"R trailing edge",lx:287,ly:153,edge:102},
  s4:{x:229,y:86,l:"R wing",lx:229,ly:60},
  s5:{x:180,y:42,l:"Nose",lx:201,ly:38,a:"start"},
  s6:{x:131,y:86,l:"L wing",lx:131,ly:60},
  s7:{x:73,y:45,l:"L leading edge",lx:73,ly:23,edge:72},
  s8:{x:73,y:128,l:"L trailing edge",lx:73,ly:153,edge:102},
};
const ids = (c) => (Array.isArray(c) ? c : [c]);
const plain = (s) => String(s || "").replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, "$1");
const INST_PARTS = { r: ["asi", "att", "alt", "tc", "hdg", "vsi"], g: ["asi", "att", "alt", "hdg", "vsi"] };
const ENG_PARTS = ["tach", "oil", "fuelq", "amm"];
export function mount(host, opts = {}) {
  const flow = Object.hasOwn(FLOWS, opts.flow) ? opts.flow : "start";
  const FL = FLOWS[flow], PH = FL.ph, PHF = FL.phFull || FL.ph;
  let panel = preferredPanel(), mode = "learn", warm = false, i = 0, tries = 0, missed = [], done = false;
  const F = frame(host, { cls: "capin startflow ctrl-top" + (FL.walk ? " sf-walkflow" : " sf-deck"), corners: {} }); F.root.insertBefore(F.ctrl, F.stage);
  const wrap = h("div", { class: "sf-wrap" }); F.stage.append(wrap);
  const phases = h("div", { class: "sf-phases" + (PH.length > 4 ? " n5" : "") }); phases.style.gridTemplateColumns = `repeat(${PH.length}, 1fr)`;
  const pn = () => (FL.panels ? panel : "r");
  const allSteps = (p) => FL.steps(p);
  const svg = s("svg", { viewBox: FL.walk ? "0 0 360 252" : "0 0 1500 604", class: "sf-panel", role: "group", "aria-label": FL.walk ? "Cessna 172S viewed from above with the walk-around stations" : "Cessna 172S cockpit controls" });
  const sw = h("div", { class: "sf-sw" }); sw.append(svg);
  const card = h("div", { class: "sf-card", "aria-live": "polite" }); const btns = h("div", { class: "sf-btns" }); wrap.append(phases, sw, card, btns);
  const note=h("p",{class:"sf-why sf-note",hidden:true});
  if(!FL.walk)wrap.append(note);
  const G = {};
  const deck = FL.walk ? null : procedureDeck(sw,svg,flow,hook,CT,gradeSetting,followStep);
  if (deck) {
    F.on(deck.destroy);
    phases.addEventListener("click",e=>{if(e.target.closest("button"))followStep()});
  }
  const Z = FL.walk ? zoomer(svg, "0 0 360 252") : null;
  let zk=null,zoomShow;
  if(FL.walk){
    const areas=[["cab", "Cabin", [180, 115, 190]], ["tail", "Tail", [180, 192, 190]], ["rw", "R wing", [265, 90, 190]], ["nose", "Nose", [180, 50, 190]], ["lw", "L wing", [95, 90, 190]]];
    const back=h("button",{type:"button",class:"zoom-back","aria-label":"Zoom out to the full view"},"Full view");
    sw.append(back);
    const zr=row(F.ctrl,"Zoom in");zr.classList.add("sf-zoom");
    const zChips=chips(zr,areas.map(([k,name])=>[k,name]),null,k=>zoomShow(k),{label:"Zoom in",toggle:true});
    for(const button of zChips.el.children){
      const side=({lw:"Left wing",rw:"Right wing"})[button.dataset.v];
      button.setAttribute("aria-label","Zoom in on "+(side || button.textContent));
    }
    zoomShow=k=>{
      zk=k;zChips.set(k);back.classList.toggle("show",!!k);
      if(k)Z.to(areas.find(a=>a[0]===k)[2]);else Z.reset();
    };
    back.onclick=()=>zoomShow(null);
    const mq=matchMedia("(max-width:600px)"),resetZoom=()=>{if(!mq.matches&&zk)zoomShow(null)};
    mq.addEventListener("change",resetZoom);F.on(()=>mq.removeEventListener("change",resetZoom));
  }
  const list = (p = pn(), skipPrime = warm) => allSteps(p).filter(x => !(skipPrime && x.prime));
  // Resume at a checklist prompt. The deck reconstructs the earlier settings
  // from the steps, without replaying a click or submitting a partial edit.
  function restore(saved) {
    if (saved?.flow !== flow || !["learn", "practice"].includes(saved.mode) ||
        !["r", "g"].includes(saved.panel) || typeof saved.warm !== "boolean" ||
        (saved.warm && !FL.warm) || typeof saved.retry !== "boolean") return;
    const { step, total, missed: misses } = saved;
    if (total !== list(saved.panel, saved.warm).length || !Number.isInteger(step) || step < 0 || step > total ||
        !Array.isArray(misses) || misses.length > step || (saved.mode === "learn" && (misses.length || saved.retry)) ||
        (step === total && saved.retry)) return;
    for (const [j, index] of misses.entries()) {
      if (!Number.isInteger(index) || index < 0 || index >= step || (j && index <= misses[j - 1])) return;
    }
    panel = saved.panel; warm = saved.warm; mode = saved.mode;
    i = step; done = i === total; tries = saved.retry ? 1 : 0; missed = [...misses];
  }
  restore(opts.resume);
  let ready = false;
  function remember(total) {
    if (ready) opts.onProgress?.({ flow, panel: pn(), warm, mode, step: i, total,
      retry: tries > 0, missed: [...missed] });
  }
  const expand = (c) => {
    const P = pn(), inst = INST_PARTS[P], eng = ENG_PARTS;
    return ids(c).flatMap((id) => (id === "inst" ? inst : id === "eng" ? eng : P==="g"&&id==="rad" ? ["mfd"] : [id]));
  };
  const pos = (id) => STN[id];
  const nameOf = (it) => it.n || ids(it.c).map((c) => (G[c] ? G[c].getAttribute("aria-label") : (FL.walk ? STN[c].l.toLowerCase() : CT[c].name))).join(" or ");
  function hook(g, id) { g.setAttribute("data-id", id);
    g.addEventListener("click", () => tap(id)); if(g.tagName!=="BUTTON")g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if(!e.repeat)tap(id); } }); G[id] = g; }
  // Split hit padding between the walk-around markers and their labels.
  function boxOf(els) { let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const el of els) { const b = el.getBBox(); x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.width); y2 = Math.max(y2, b.y + b.height); }
    return isFinite(x1) ? { x: x1, y: y1, w: x2 - x1, h: y2 - y1 } : null; }
  const ov = (a, b) => a.x + a.w > b.x + 0.05 && b.x + b.w > a.x + 0.05 && a.y + a.h > b.y + 0.05 && b.y + b.h > a.y + 0.05;
  const gap = (a, b, xy) => { const s = xy === "x" ? "w" : "h", a0 = a[xy], a1 = a[xy] + a[s], b0 = b[xy], b1 = b[xy] + b[s];
    return a1 <= b0 ? { mid: (a1 + b0) / 2, g: b0 - a1 } : b1 <= a0 ? { mid: (b1 + a0) / 2, g: a0 - b1 } : { mid: (a0 + a1 + b0 + b1) / 4, g: Math.max(a0, b0) - Math.min(a1, b1) }; };
  function shrink(A, r, xy, m, aLow) {
    const s = xy === "x" ? "w" : "h", end = A[xy] + A[s];
    const edge = aLow ? Math.max(m, r[xy] + r[s]) : Math.min(m, r[xy]);
    if (aLow) A[s] = Math.max(0.01, Math.min(end, edge) - A[xy]);
    else { A[xy] = Math.min(Math.max(A[xy], edge), end - 0.01); A[s] = Math.max(0.01, end - A[xy]); }
  }
  function clipOne(A, aR, B, bR) {
    if (!ov(A, B)) return;
    const gx = gap(aR, bR, "x"), gy = gap(aR, bR, "y"), aLowX = aR.x + aR.w / 2 <= bR.x + bR.w / 2, aLowY = aR.y + aR.h / 2 <= bR.y + bR.h / 2;
    if (gx.g >= gy.g) shrink(A, aR, "x", gx.mid, aLowX); else shrink(A, aR, "y", gy.mid, aLowY);
  }
  function placeHits() {
    const items = [];
    for (const id of Object.keys(G)) {
      const g = G[id];
      g.querySelectorAll(".sf-hit").forEach((el) => el.remove());
      const body = boxOf([...g.querySelectorAll(".sf-body")]);
      if (!body) continue;
      const pad = 15, cx = body.x + body.w / 2, cy = body.y + body.h / 2;
      const hw = Math.max(28, body.w + pad * 2), hh = Math.max((pos(id) || {}).hmin || 32, body.h + pad * 2);
      const labs = [...g.querySelectorAll(".sf-lab")].map((el) => {
        const b = el.getBBox();
        return { ref: { x: b.x, y: b.y, w: b.width, h: b.height }, hit: { x: b.x - 3, y: b.y - 3, w: b.width + 6, h: b.height + 6 } };
      }).filter((x) => x.ref.w > 0.2 && x.ref.h > 0.2);
      items.push({ g, body, bodyHit: { x: cx - hw / 2, y: cy - hh / 2, w: hw, h: hh }, labs });
    }
    const refs = (it) => [it.body, ...it.labs.map((L) => L.ref)];
    const hits = (it) => [it.bodyHit, ...it.labs.map((L) => L.hit)];
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const A = items[i], B = items[j];
      const aHits = hits(A), bHits = hits(B), aRefs = refs(A), bRefs = refs(B);
      for (let ai = 0; ai < aHits.length; ai++) for (let bi = 0; bi < bHits.length; bi++) {
        clipOne(aHits[ai], aRefs[ai], bHits[bi], bRefs[bi]);
        clipOne(bHits[bi], bRefs[bi], aHits[ai], aRefs[ai]);
      }
    }
    for (const it of items) {
      it.g.prepend(s("rect", { x: it.bodyHit.x, y: it.bodyHit.y, width: it.bodyHit.w, height: it.bodyHit.h, class: "sf-hit" }));
      for (const L of it.labs) {
        const c = { x: L.ref.x + L.ref.w / 2, y: L.ref.y + L.ref.h / 2 };
        if (L.hit.w < 2 || L.hit.h < 2 || c.x < L.hit.x || c.x > L.hit.x + L.hit.w || c.y < L.hit.y || c.y > L.hit.y + L.hit.h) continue;
        it.g.prepend(s("rect", { x: L.hit.x, y: L.hit.y, width: L.hit.w, height: L.hit.h, class: "sf-hit" }));
      }
    }
  }
  function drawWalk() {
    const plan=s("image",{href:new URL("../../assets/skyhawk-plan.png",import.meta.url).href,
      width:360,height:252,"aria-hidden":"true","pointer-events":"none"});
    svg.append(plan);
    for (const [id,c] of Object.entries(STN)) {
      const g=s("g",{class:"sf-c",tabindex:"0",role:"button",
        "aria-label":"the "+c.l.toLowerCase().replace(/^r /,"right ").replace(/^l /,"left ")+" station"});
      if(c.edge){
        g.append(s("line",{x1:c.x,y1:c.y,x2:c.x,y2:c.edge,class:"sf-pointer"}),
          s("circle",{cx:c.x,cy:c.edge,r:1.65,class:"sf-pin"}));
      }
      g.append(s("circle",{cx:c.x,cy:c.y,r:14,class:"sf-ring"}),
        s("circle",{cx:c.x,cy:c.y,r:10.4,class:"sf-body"}),
        s("circle",{cx:c.x,cy:c.y,r:2.6,class:"sf-dot","aria-hidden":"true"}),
        T({x:c.x,y:c.y+3.5,class:"sf-num"},id.slice(1)),
        T({x:c.lx,y:c.ly,class:"sf-lab",style:"text-anchor:"+(c.a||"middle")},c.l));
      svg.append(g);hook(g,id);
    }
  }
  function drawAll(){
    for(const k in G)delete G[k];
    if(deck)deck.build(pn(),list());
    else {svg.replaceChildren();drawWalk();placeHits()}
  }
  const nb = (label, fn, cls = "btn") => { const b = h("button", { type: "button", class: cls }, label); b.onclick = fn; return b; };
  function build() { drawAll(); if (zk) zoomShow(null); if(FL.walk)fitCard(); render(null, FL.walk ? tries : 0); }
  function reset() { i = 0; tries = 0; missed = []; done = false; build(); }
  function advance(previous){
    i++;
    done=i>=list().length;
    render(previous);
  }
  function followStep(editor){
    // Keep the current instruction and its target together when the student
    // scrolls to operate the panel. Leave the page alone when both are visible.
    const prompt=(editor||card).getBoundingClientRect();
    const top=(document.querySelector(".top")?.getBoundingClientRect().bottom||0)+8;
    const nav=document.querySelector("nav.nav");
    const bottom=(nav&&getComputedStyle(nav).position==="fixed"?nav.getBoundingClientRect().top:innerHeight)-8;
    // While adjusting, reveal only the editor. Re-centering on the prompt
    // on pointerup moves a perfectly visible control out from under the hand.
    let end=prompt.bottom;
    if(!editor&&done)end=Math.max(btns.getBoundingClientRect().bottom,end);
    else if(!editor){
      const target=sw.querySelector(".sf-extras:not([hidden])")||sw.querySelector(".sf-viewport");
      const tools=sw.querySelector(".sf-tools").getBoundingClientRect().bottom;
      end=Math.max(target.getBoundingClientRect().bottom,tools-prompt.top<=bottom-top?tools:0);
    }
    const delta=Math.min(prompt.top-top,Math.max(0,end-bottom));
    if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:reduced()?"instant":"smooth"});
  }
  function focusStep(){
    const input=sw.querySelector('.sf-operate:not([hidden]) :is(input,button[aria-pressed="true"])');
    const control=wrap.querySelector('.sf-c.on:not([aria-hidden="true"])');
    (input||control||btns.querySelector(".pri"))?.focus({preventScroll:true});
  }
  function perform(step,source){
    const keyboard=source?.matches(":focus-visible");
    advance(step);
    if(keyboard)focusStep();
    followStep();
  }
  function gradeSetting(ok){
    if(done)return;
    if(mode==="learn"){
      if(ok)perform(list()[i],document.activeElement);
      return;
    }
    if (!ok) {
      tries++;
      if (tries === 1) remember(list().length);
      return;
    }
    const it=list()[i];
    if(tries)missed.push(i);
    tries=0;
    advance(it);
    if(deck)followStep();
  }
  function tap(id) {
    if (done) return;
    const L=list(),it=L[i];
    const correct=expand(it.c).includes(id);
    if(correct&&deck?.adjustable()){
      if(mode==="practice"&&tries)card.querySelector(".sf-cue").textContent="";
      deck.operate(id,G[id].matches(":focus-visible"));
      return;
    }
    if (mode==="learn") {
      if(FL.walk){
        const index=L.findIndex(step=>step.c===id);
        if(index>=0){i=index;render()}
      }else if(correct){
        perform(it,G[id]);
      }else{
        // A miss in Learn is a cue, never a score, a zoom or an action.
        const cue=card.querySelector(".sf-cue");
        cue.className="sf-cue retry";
        cue.textContent="Try "+(expand(it.c).length>1?"a gold control":nameOf(it));
      }
      return;
    }
    if (correct) {
      gradeSetting(true);
      return;
    }
    tries++;
    render(null, tries);
    if(deck)followStep();
  }
  function showHint(it){
    const verb=matchMedia("(pointer: coarse)").matches?"Tap":"Click";
    const ids=expand(it.c);
    if(ids.length>1)return verb+" a gold control";
    return verb+" "+CT[ids[0]].name;
  }
  const itemHtml = (it) => `<p class="sf-item">${rich(it.t)}</p>${it.k ? `<p class="sf-chk">${rich(it.k)}</p>` : ""}`;
  function render(justDone = null, tries2 = 0) { const L = list(), it = L[Math.min(i, L.length - 1)], prev = i > 0 ? L[i - 1] : null;
    if (flow === "walk") {
      F.root.dataset.reading = ({s1:"cabin",s2:"tail",s3:"surface",s4:"fuel",s5:"nose",s6:"fuel",s7:"fuel",s8:"surface"})[it.c] || "";
    } else if (flow === "start") {
      F.root.dataset.reading = done ? "taxi" : it.action === "oil" ? "oil" : it.p === 3 ? "after" : "start";
    }
    remember(L.length);
    svg.classList.remove("nolab"); svg.classList.toggle("nonum", mode !== "learn");
    phases.innerHTML = PH.map((p, k) => { const n = L.filter((x) => x.p === k).length, skip = FL.warm && warm && n === 0, cur = !done && it.p === k, past = done || (L.findIndex((x) => x.p === k) < i && !cur);
      return `<div class="sf-ph${cur ? " cur" : ""}${past && !skip ? " past" : ""}${skip ? " sf-skip" : ""}"><span class="sf-pn">${esc(p)}</span><span class="sf-pc">${skip ? "warm: skip" : n + (n === 1 ? " item" : " items")}</span></div>`; }).join("");
    if(mode==="learn" && !done){
      [...phases.children].forEach((node,k)=>{
        const index=L.findIndex(x=>x.p===k);
        if(index<0)return;
        const jump=nb("",()=>{i=index;done=false;render();phases.children[k].focus({preventScroll:true})},node.className);
        jump.innerHTML=node.innerHTML;
        jump.setAttribute("aria-label","Go to "+PHF[k]);
        if(node.classList.contains("cur"))jump.setAttribute("aria-current","step");
        node.replaceWith(jump);
      });
    }
    const teaching = !done && mode==="learn";
    const show = teaching ? expand(it.c) : [];
    const was = teaching && prev && (justDone||FL.walk) ? expand(prev.c) : [];
    for (const [id, g] of Object.entries(G)) { g.classList.toggle("on", show.includes(id)); if(FL.walk)g.setAttribute("aria-pressed",String(show.includes(id))); g.classList.toggle("was", was.includes(id) && !show.includes(id)); }
    if (zk && (justDone || show.some((id) => { const q = pos(id), b = Z.box; return q && (q.x < b[0] + 4 || q.x > b[0] + b[2] - 4 || q.y < b[1] + 4 || q.y > b[1] + b[3] - 4); }))) zoomShow(null);
    const guided=!done;
    if(deck){
      wrap.classList.toggle("sf-practicing",mode==="practice"&&!done);
      if(wrap.classList.contains("sf-guided")!==guided){
        wrap.classList.toggle("sf-guided",guided);
        // Keep the primary action next to the prompt, including in tab order.
        if(guided)sw.before(card,btns);
        else sw.after(card,btns);
      }
      note.hidden=done||mode==="practice"&&!justDone;
      deck.update(L,i,mode,show,justDone);
      wrap.classList.toggle("sf-coached",mode==="learn"&&deck.adjustable());
    }
    btns.replaceChildren();
    const unit = FL.walk ? "Station" : "Step";
    if (done) {
      card.innerHTML = `<span class="label">${mode === "learn" ? "Flow learned" : `Flow complete · ${L.length - missed.length} of ${L.length} first try`}</span><p class="sf-item">Now verify with the printed checklist.</p><p class="sf-why">${FL.walk ? "Walk it again with the POH checklist in hand and read every item at each station." : "Read each item and confirm it's set, then say \"checklist complete.\""}${missed.length ? ` Missed: ${missed.map(index => esc(plain(L[index].t).split(":")[0])).join(", ")}.` : ""}</p>`;
      const nx = mode === "learn" ? "practice" : "learn";
      const again=m=>{
        modeChips.set(m);setMode(m);
        if(deck)followStep();
      };
      btns.append(nb("Again", () => again(mode), "btn pri"), nb(mode === "learn" ? "Practice it" : "Back to learn", () => again(nx), "btn ghost")); return; }
    const head = `<span class="label">${unit} ${i + 1} of ${L.length}${FL.walk ? "" : " · " + esc(PHF[it.p])}</span>`;
    if (mode === "learn") {
      const back = nb("← Back", () => {
        if(i===0)return;
        const keyboard=back.matches(":focus-visible");
        i--;render();
        if(keyboard)focusStep();
        if(deck)followStep();
      }, "btn ghost");
      back.disabled = i === 0;
      if(deck){
        const action=inspectAction[it.action]|| (i===L.length-1?"Finish":"Next");
        const completed=justDone&&(confirmation[justDone.action]||"Step "+i+" complete");
        const cue=completed?"✓ "+completed:deck.adjustable()?"":showHint(it);
        card.innerHTML=`<div class="sf-head"><span class="label">Step ${i+1} of ${L.length}<span class="sf-section"> · ${esc(PHF[it.p])}</span></span><span class="sf-cue${completed?" success":""}">${esc(cue)}</span></div>${itemHtml(it)}`;
        note.innerHTML=rich(it.w);
        btns.append(back);
        if(!deck.adjustable())btns.append(nb(action+" →",e=>perform(it,e.currentTarget),"btn pri"));
      }else{
        card.innerHTML=`${head}${itemHtml(it)}<p class="sf-why">${rich(it.w)}</p>`;
        btns.append(back, nb(i === L.length - 1 ? "Finish →" : "Next →", () => advance(), "btn pri"));
      }
      return;
    }
    if(deck){
      const prompt=it.action==="key"?"Turn the key or use the slider.":deck.adjustable()?
        "Drag or select the control, then press Check.":"Tap where you'd do this.";
      const cue=tries2?"Try another control":justDone?"✓ Step "+i+" complete":"";
      // For an adjustment the student supplies the response to the checklist
      // challenge. Keep the full item in the confirmation after it is checked.
      const item=deck.adjustable()?{...it,t:it.t.split(":")[0]}:it;
      card.innerHTML=`<div class="sf-head">${head}<span class="sf-cue${justDone?" success":""}">${esc(cue)}</span></div>${itemHtml(item)}<p class="sf-why">${prompt}</p>`;
      if(justDone)note.innerHTML=`<span class="sf-ok">✓ ${rich(justDone.t)}</span> ${rich(justDone.w)}`;
      btns.append(nb("Start over", reset, "btn ghost"),nb("Show area",()=>{
        const id=expand(it.c)[0];
        deck.showArea(id);
        if(G[id].tagName==="BUTTON")card.querySelector(".sf-why").textContent="Look below the panel.";
        followStep();
      },"btn ghost"));
      return;
    }
    const prompt = "Tap that station on the airplane.";
    const last = justDone ? `<p class="sf-ok">✓ ${rich(justDone.t)}</p><p class="sf-why">${rich(justDone.w)}</p>` : "";
    const hint = tries2 >= 1 ? '<p class="sf-why">Try another station.</p>' : "";
    card.innerHTML = `${head}<p class="sf-item">${rich(it.t)}</p><p class="sf-why">${prompt}</p>${hint || last}`;
    btns.append(nb("Start over", reset, "btn ghost"), nb("Show area", () => {
      zoomShow(({s1:"cab",s2:"tail",s3:"rw",s4:"rw",s5:"nose",s6:"lw",s7:"lw",s8:"lw"})[it.c]);
    }, "btn ghost")); }
  // Keep the walk-around controls stationary across all eight stations.
  // All samples occupy one grid cell. A single layout pass measures the
  // tallest one without touching the live region (or its keyboard focus).
  function fitCard() {
    const width = card.clientWidth;
    if (!width) return;
    const probe = h("div", { class: "sf-measure", "aria-hidden": "true", inert: true });
    probe.style.width = width + "px";
    const steps = list();
    steps.forEach((it, index) => {
      const prev = steps[index-1];
      const sample = h("div", { class: "sf-card" });
      const learned = itemHtml(it) + `<p class="sf-why">${rich(it.w)}</p>`;
      const practice = `<p class="sf-item">${rich(it.t)}</p><p class="sf-why">Tap that station on the airplane.</p>` +
        (prev ? `<p class="sf-ok">✓ ${rich(prev.t)}</p><p class="sf-why">${rich(prev.w)}</p>` : "<p class='sf-why'>Try another station.</p>");
      sample.innerHTML = `<span class="label">Station ${index+1} of ${steps.length}</span>` + (mode === "learn" ? learned : practice);
      probe.append(sample);
    });
    wrap.append(probe);
    card.style.minHeight = Math.ceil(probe.getBoundingClientRect().height) + "px";
    probe.remove();
  }
  if (FL.walk) {
    let width = 0;
    const observer = new ResizeObserver(() => {
      if (width !== card.clientWidth) { width = card.clientWidth; fitCard(); }
    });
    observer.observe(card);
    document.fonts.ready.then(() => { if (card.isConnected) fitCard(); });
    F.on(() => observer.disconnect());
  }
  function setMode(m) { mode = m === "practice" ? "practice" : "learn"; reset(); }
  const r1 = row(F.ctrl, "Mode"); const modeChips = chips(r1, [["learn", "Learn"], ["practice", "Practice"]], mode, (v) => setMode(v || "learn"), { label: "Mode" });
  if (FL.panels) { const r2 = row(F.ctrl, null); r2.classList.add("sf-opts"); const o1 = h("div", { class: "sf-opt" }, h("span", { class: "label ctrl-lab" }, "Panel")); r2.append(o1);
    chips(o1, [["r", "Round"], ["g", "G1000"]], panel, (v) => { panel = v || "r"; rememberPanel(panel); reset(); explain(); }, { label: "Panel" });
    if (FL.warm) { const o2 = h("div", { class: "sf-opt" }, h("span", { class: "label ctrl-lab" }, "Engine")); r2.append(o2); chips(o2, [["cold", "Cold"], ["warm", "Warm"]], warm ? "warm" : "cold", (v) => { warm = v === "warm"; reset(); }, { label: "Engine" }); } }
  if(FL.walk) F.ctrl.prepend(r1);
  function explain() {
    const P = pn();
    const opened = F.explainEl.querySelector("details")?.open;
    const warning = FL.walk ? "Key checks only." : "Example panel and readings.";
    F.root.setAttribute("aria-label", FL.title(P));
    const more = FL.walk ?
      (F.root.closest(".reader") ? "Choose <b>View aircraft</b> to inspect six stops on the model." : "") : LEARN;
    F.explain(rich(`
      <div class="sf-reminder">${warning} Verify every item with the checklist for your airplane and your [[CFI]].</div>
      <details class="sf-reference"${opened ? " open" : ""}>
        <summary>${esc(FL.cap)} · notes and sources</summary>
        <p>${FL.text(P)}${FL.walk ? "" : " Control positions vary between airplanes."}</p>
        ${more ? "<p>" + more + "</p>" : ""}
        <span class="src">${FL.src(P)}</span>
      </details>`));
  }
  explain(); build(); ready = true;
  return { destroy: () => F.destroy() };
}
