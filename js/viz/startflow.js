// Optional cockpit drills for the lessons and checklist library.
// Sources: C172S POH 4 (round-gauge and NAV III), AFH 1 and 2, PHAK 2.
import { preferredPanel,rememberPanel } from "../core/skyhawk.js?v=026efb1c50";
import { equipmentIds } from "./practice-controls.js?v=026efb1c50";
import { procedureDeck } from "./procedure-deck.js?v=026efb1c50";
import { propSafety } from "./prop-safety.js?v=026efb1c50";
import { frame, chips, row } from "./base.js?v=026efb1c50";
import { h, s, esc, reduced } from "../core/util.js?v=026efb1c50";
import { rich as linkedTerms, plainTerms } from "../core/rich.js?v=026efb1c50";
import { DRILLS } from "./normal-drills.js?v=026efb1c50";
import { fuelControls } from "./fuel-controls.js?v=026efb1c50";
import { arrow,box,dot,group,label,path,dim,gold,muted } from "./plot.js?v=026efb1c50";
const MASTER = ["malt", "mbat"];
const AVN = (pn) => (pn === "g" ? ["bus1", "bus2"] : "avn");
// ---------- engine start (shared by GL1 Start and taxi and FW1 Before start) ----------
const WHY = {
  thr: "Open the [[throttle]] slightly to admit air. Guard it so the engine doesn’t race when it starts.",
  cut: "[[Idle cutoff]] shuts off metered fuel. For a warm start on these checklists, leave the mixture there until the engine fires.",
  prop: "Look around the airplane for people and equipment. Check behind the tail for anything the prop wash could blow away. Keep looking outside as you work.",
  mst: "The [[master switch]] connects the main battery to power the [[starter]], fuel pump and lights.",
  bcn: "The [[beacon|Anticollision lights]] warns people nearby. At night, switch on the position lights before starting too. Look outside again before cranking.",
  pon: "The [[auxiliary fuel pump]] pushes fuel to the [[fuel injection]] system for priming.",
  prime: "For this cold start, go rich until fuel flow stabilizes (about 3–5 seconds), then return to cutoff to prevent flooding.",
  poff: "Priming is done. Once the engine runs, its own fuel pump takes over.",
  key: "Release to BOTH as soon as the engine fires. Advance the mixture smoothly to rich as it starts. If the [[starter]] stays engaged, shut down immediately.",
  rich: "Coordinate mixture and throttle as the engine fires. Don’t pause between these steps. Control [[RPM]] and check oil pressure immediately.",
  oil: "Watch for [[oil pressure]] to start rising within 30 seconds in warm weather or about a minute in very cold weather. If it doesn’t, shut down and investigate.",
  nav: "For a night start, the [[position lights]] should already be on. Check that they’re still on. Many pilots use them by day too.",
  avn: "Wait until after engine start to switch on the avionics. A sudden change in voltage during cranking could damage them.",
  rad: "Set your frequencies and listen to the [[ATIS]] before you taxi.",
  flp: "In this exercise the walk-around left the flaps down. Retract them before taxi. You’ll set the takeoff position during run-up.",
  stby: "On this NAV III revision, hold the [[standby battery]] switch in TEST for 10 seconds. The green lamp must stay lit. Select ARM and verify the [[PFD]] powers up.",
  eis: "Before master ON, check for no red Xs on the ENGINE page, at least 24 V on BUS E and at most 1.5 V on M BUS. Expect negative BATT S amps and STBY BATT displayed.",
  amps: "Check that both M BATT and BATT S now show positive amps and the LOW VOLTS [[annunciator]] has cleared. Resolve a failed check before taxi.",
  // before starting engine
  pre: "The walk-around is finished and found nothing that grounds the airplane.",
  brief: "Show how to fasten and release the belts and shoulder harnesses. Check everyone is buckled before movement. Brief exits, quiet times and how to point out traffic.",
  seat: "A seat that slides back on takeoff pulls you away from the controls. Tug the belt to check the reel locks.",
  brk: "Test both toe brakes for firm pressure. Hold them, pull the parking brake handle aft and turn it 90° down. Verify the airplane stays put.",
  cb: "A tripped [[circuit breaker]] may have isolated a fault. Stop and investigate. Don’t push it in just to complete the checklist.",
  elec: "Check the lights and [[pitot heat]] switches are off before engine start.",
  avoff: "Keep the avionics switches off during start. The starter can cause a sudden change in voltage that could damage the radios.",
  fsel: "Find the [[fuel selector]] at the base of the center pedestal. BOTH feeds the engine from both tanks.",
  fsh: "Pushed full in, the [[fuel shutoff valve]] is ON. Pulled out, the engine gets no fuel.",
  acb: "Check the avionics breaker group separately. Investigate a tripped breaker before starting.",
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
const startSteps = (pn, shift) => START[pn].map(([c, p, w], k) => ({
  c, action:w, p: p + shift, prime: p === 1,
  t: linkIgn((pn === "g" ? DRILLS.start.steps : DRILLS.start.r)[k]),
  k: w === "key" ? "Still clear after the call. Hold the brakes and keep one hand on the throttle." : "",
  w: pn === "g" && w === "oil"
    ? "Watch for [[oil pressure]] to start rising within 30 seconds in warm weather or about a minute in very cold weather. Also check that it reaches the green band in 30–60 seconds. If either check fails, shut down and investigate."
    : WHY[w]
}));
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

// In this go-around example the speed cross-check still uses 20°.
// Show the target for the selected lesson step, independent of the slider.
function flapSequence(item){
  const target=item.c==="asi"?20:{full:30,flaps20:20,flaps10:10,flp:0}[item.action];
  const setting=a=>a?a+"°":"UP";
  const title="Flap sequence for this example. Start at 30°, retract in stages to 20°, 10°, then up. "+
    setting(target)+" highlighted for this step.";
  const svg=s("svg",{viewBox:"0 0 336 65",role:"img","aria-label":title});
  svg.style.cssText="display:block;width:100%;max-width:400px;margin:8px auto 0";
  svg.innerHTML=[30,20,10,0].map((deg,i)=>{
    const selected=target===deg,c=selected?gold:dim;
    return group((selected?box(-34,-15,68,60,gold+"14",gold,6):"")+
      path("M-23 0C-33 -4 -12 -11 0 -5L0 1Z",dim,1.3,"#263b50")+
      group(path("M0 -4L25 0L0 1Z",c,1.7,c),0,0,deg)+dot(0,0,2,c)+
      (i<3?arrow(36,3,47,3,muted,1.6,5):"")+
      label(0,38,setting(deg),c,"middle",17),42+84*i,17);
  }).join("");
  return svg;
}
const START_NOTE = (pn) => "This is a daytime battery start. Just before cranking, call “Clear prop!” out the side window. Listen and look again. Hold the brakes and guard the throttle ([[AFH]] 2). " +
  (pn === "g" ? "This flow follows the Cessna 172S NAV III (G1000) POH 172SPHBUS-04 through avionics power-up, then adds the University of Dubuque’s before-taxi flap check." : "The round-gauge example has one avionics master and no standby battery.") + ` ${esc(DRILLS.start.note)}`;

const TAKEOFF_NOTE = `<b>Normal takeoff from a low-elevation field.</b> Brief performance, runway and reasons to reject before the roll. These two study handbooks give different climb-out ranges in the checklist and the speed table. Resolve that with your instructor and the approved handbook before flight. `;
const CLIMB_NOTE = `<b>En route climb near sea level.</b> Check the speed table for the altitude. Use the performance charts for a maximum-rate or obstacle climb. `;
const CRUISE_NOTE = `<b>Set power, trim, then lean.</b> Find 61% power in Figure 5-8 at 4,000 ft pressure altitude, standard temperature and 2,550 lb. The mixture slider practices direction only. It can’t simulate the peak exhaust gas temperature. `;
const DESC_NOTE = `<b>Prepare for the arrival.</b> This exercise starts at 100 KIAS with the mixture leaned for cruise. Enrich as needed for smooth running. The slider shows knob travel only. `;
const PRELAND_NOTE = `<b>The before-landing flow, before you turn final.</b> Do it early enough that you can still go around if something is out of place. `;
const LAND_NOTE = `<b>A stable approach, then a main-wheel touchdown.</b> Speeds are from the Cessna 172S POH for study. Your CFI will refine the sight picture. `;
const GO_NOTE = `<b>Manage pitch and yaw as you add power.</b> This low-elevation exercise starts at full landing flaps. Practice the flap and speed checks one at a time. In flight, keep flying the airplane throughout the transition. `;
const AFTER_NOTE = `<b>Clear the runway before changing configuration.</b> This drill covers the flap check. Continue with your aircraft’s after-landing checklist, including lighting as applicable. `;
const LEARN = `In <b>Learn</b>, say each item out loud. Move the gold control or use the switches or slider, then press Check. Tap a highlighted item to inspect it. In <b>Practice</b>, recall the setting. Use Show area for a hint. Verify each item with the printed checklist ([[AFH]] 1).`;
const FLOWS = {
  start: { cap: "Engine start flow", title: (pn) => "Starting engine · " + (pn === "g" ? "G1000" : "round gauges"), ph: ["Set up", "Prime", "Start", "After start"], warm: true, panels: true,
    steps: (pn) => startSteps(pn, 0),
    text: START_NOTE,
    src: (pn) => `C172S POH 4${pn === "g" ? " (NAV III)" : ""} · AFH 1, 2 · PHAK 2 · AIH 3 · AC 120-71B` },
  bstart: { cap: "Before start and start flow", title: (pn) => "Before start + start · " + (pn === "g" ? "G1000" : "round gauges"), ph: ["Cockpit", "Set up", "Prime", "Start", "After"], phFull: ["Before start", "Set up", "Prime", "Start", "After start"], warm: true, panels: true,
    steps: (pn) => [...bstartSteps(pn), ...startSteps(pn, 1)],
    text: (pn) => "The cockpit phase covers Before Starting Engine in the POH. The next four phases cover engine start. " + START_NOTE(pn),
    src: (pn) => `C172S POH 4${pn === "g" ? " (NAV III)" : ""} · AFH 1, 2 · PHAK 2 · AIH 3 · AC 120-71B · 14 CFR 91.107` },
  runup: { cap: "Before takeoff flow", title: (pn) => "Run-up · " + (pn === "g" ? "G1000" : "round gauges"), ph: ["Cabin", "Instruments", "Run-up", "Ready"], panels: true,
    steps: (pn) => (pn === "g" ? [
      adjust("brk", "brk", 0, "Parking brake: SET", "Holds the airplane for the [[run-up]]. Still look outside between items in case it creeps (AFH 2)."),
      ST("seat", 0, "Seat backs, seats and seat belts: UPRIGHT and SECURE", "Seat backs upright and every belt fastened for takeoff."),
      ST("door", 0, "Cabin doors: CLOSED and LOCKED", "A door that pops open on takeoff is loud and distracting. If it happens, fly the airplane first."),
      adjust("sweep", "yoke", 0, "Flight controls: FREE and CORRECT", "Full travel every way, and each surface moves the right way. It also catches a forgotten [[control lock]]."),
      ST("inst", 1, "Flight instruments (PFD): CHECK, no red X's", "A red X on the [[PFD]] means a sensor or display has failed."),
      ST(["alt", "stbyAlt"], 1, "Altimeters (PFD and standby): SET; standby instruments: CHECK", "Both [[altimeters|altimeter]] set to the local setting should read close to field elevation."),
      ST("fuelq", 1, "Fuel quantity: CHECK", "Compare with the visual check and flight plan. This handbook advises against takeoff with both pointers in yellow or either LOW FUEL alert."),
      adjust("rich", "mix", 1, "Mixture: RICH", "Return to rich after leaning for taxi. This is a low-elevation example. Check takeoff mixture for the actual pressure altitude."),
      adjust("fsel", "fsel", 1, "Fuel selector: SET BOTH", "Take off and land with the [[fuel selector]] on BOTH."),
      adjust("trim", "trim", 1, "Elevator trim: SET FOR TAKEOFF", "Mis-set trim can make the nose rise sharply or feel heavy at liftoff."),
      adjust("runup", "thr", 2, "Throttle: 1800 RPM", "The POH's run-up power: enough load to test the [[magnetos]] and engine."),
      adjust("mags", "key", 2, "[[Ignition switch]] ([[magnetos]]): CHECK (175 RPM max drop, 50 RPM difference)", "R, BOTH, L, BOTH: the engine must run smoothly on each magneto alone, within the POH limits."),
      ST("eng", 2, "VAC if installed, engine indicators, ammeters and voltmeters: CHECK", "Check engine indications and 4.5–5.5 inHg vacuum if fitted. Under the flight electrical load at 1,800 RPM, look for zero or positive amps, 27–29 V and no electrical alerts. Reduce the load before idle."),
      ST("ann", 2, "Annunciators: CHECK, none shown", "The G1000 shows [[annunciators|annunciator]] on the PFD. None should be showing before takeoff."),
      adjust("idleCheck", "thr", 2, "Throttle: CHECK IDLE, then 1000 RPM or LESS", "Check for smooth idle and response as you bring power back up. An engine that quits here could also quit on final."),
      ST("thr", 2, "Throttle friction lock: ADJUST", "Snug enough that the throttle stays put on takeoff, loose enough to move."),
      ST(["inst", "mfd"], 3, "COM, NAV, flight plan, XPDR and CDI source: SET", "Frequencies, flight plan and [[transponder]] set, and the [[CDI]] on the right source so the needle means what you think.", "the PFD and MFD"),
      adjust("takeoffFlaps", "flp", 3, "Wing flaps: UP to 10° (10° preferred)", "Up to 10° for a normal takeoff; the POH prefers 10°."),
      {...ST("door", 3, "Cabin windows: CLOSED and LOCKED", "Windows shut before the takeoff roll."),detail:"windows"},
      adjust("strb", "strb", 3, "STROBE lights: ON", "[[Strobes|strobe lights]] make you easier to see on the runway and in the air."),
      adjust("release", "brk", 3, "Brakes: RELEASE", "Ready to taxi to the runway. Brief the takeoff out loud first (AFH 2)."),
    ] : [
      adjust("brk", "brk", 0, "Parking brake: SET", "Holds the airplane for the [[run-up]]. Still look outside between items in case it creeps (AFH 2)."),
      ST("seat", 0, "Seat backs, seats and seat belts: UPRIGHT and SECURE", "Seat backs upright and every belt fastened for takeoff."),
      ST("door", 0, "Cabin doors: CLOSED and LOCKED", "A door that pops open on takeoff is loud and distracting. If it happens, fly the airplane first."),
      adjust("sweep", "yoke", 0, "Flight controls: FREE and CORRECT", "Full travel every way, and each surface moves the right way. It also catches a forgotten [[control lock]]."),
      ST(["alt", "hdg"], 1, "Flight instruments: CHECK and SET", "[[Altimeter|altimeter]] set to the local setting, close to field elevation; heading indicator matched to the compass.", "the altimeter and the heading indicator"),
      ST("fuelq", 1, "Fuel quantity: CHECK", "The gauges should match what you saw in the tanks."),
      adjust("rich", "mix", 1, "Mixture: RICH", "Return to rich after leaning for taxi. This is a low-elevation example. Check takeoff mixture for the actual field elevation."),
      adjust("fsel", "fsel", 1, "Fuel selector: RECHECK BOTH", "Take off and land with the [[fuel selector]] on BOTH."),
      adjust("runup", "thr", 2, "Throttle: 1800 RPM", "The POH's run-up power: enough load to test the [[magnetos]] and engine."),
      adjust("mags", "key", 2, "[[Ignition switch]] ([[magnetos]]): CHECK (150 RPM max drop, 50 RPM difference)", "R, BOTH, L, BOTH: the engine must run smoothly on each magneto alone, within the POH limits."),
      ST("eng", 2, "Vacuum gauge, engine instruments and ammeter: CHECK", "Check [[suction|suction gauge]] at 4.5–5.5 inHg and normal engine indications. For the POH alternator test, add the landing light for 3–5 seconds. The [[ammeter]] should stay within one needle width of its starting reading."),
      ST("ann", 2, "Annunciator panel: none lit", "A lit [[annunciator]] (low fuel, oil pressure, vacuum or volts) needs attention before takeoff."),
      adjust("idleCheck", "thr", 2, "Throttle: CHECK IDLE, then 1000 RPM or LESS", "Check for smooth idle and response as you bring power back up. An engine that quits here could also quit on final."),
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
      adjust("brk", "brk", 0, "Parking brake: SET", "These brakes are cool and dry. Avoid setting the parking brake if overheated or if moisture could freeze. Plan chocks and tie-downs before shutdown."),
      adjust("taxiOff", "taxi", 0, DRILLS.secure.steps[1], "You used the taxi light on the way in. Switch it off now so it won’t shine in anyone’s eyes."),
      adjust("idle", "thr", 0, "Throttle: IDLE", "Pulled full out, so the engine is at its slowest before you stop it."),
      adjust("elec", equipmentIds, 0, "Electrical equipment: OFF", "Switch off the lights and [[pitot heat]] to remove those electrical loads.", "the lights and pitot heat switches"),
      adjust("avoff", ["bus1", "bus2"], 0, "AVIONICS (BUS 1 and 2): OFF", "Avionics off before the engine and power go off."),
      adjust("cut", "mix", 0, "Mixture: IDLE CUTOFF", "Idle cutoff stops the metered fuel flow. Keep everyone clear and wait for the engine and propeller to stop."),
      adjust("keyOff", "key", 1, "[[Ignition switch]]: OFF", "OFF normally grounds both [[magnetos]]. A broken ground lead can leave one live. Treat the propeller as live even with the key out."),
      adjust("masterOff", MASTER, 1, "MASTER (ALT and BAT): OFF", "The [[master switch]] off saves the main battery."),
      adjust("standbyOff", "stby", 1, "STBY BATT: OFF", "The [[standby battery]] has its own switch. Left on, it drains."),
      ST("yoke", 2, "Control lock: INSTALL", "The [[control lock]] goes through the pilot’s control wheel shaft and collar, with the flag covering the ignition. It protects the [[ailerons|Ailerons]] and [[elevator|Elevator]] from gusts."),
      adjust("parkTank", "fsel", 2, "Fuel selector: LEFT or RIGHT", "Prevents fuel crossfeeding between the tanks while parked (POH)."),
    ] : [
      adjust("brk", "brk", 0, "Parking brake: SET", "These brakes are cool and dry. Avoid setting the parking brake if overheated or if moisture could freeze. Plan chocks and tie-downs before shutdown."),
      adjust("elec", equipmentIds, 0, "Electrical equipment: OFF", "Switch off the lights and [[pitot heat]] to remove those electrical loads.", "the lights and pitot heat switches"),
      adjust("avoff", "avn", 0, "Avionics master: OFF", "Avionics off before the engine and power go off."),
      adjust("cut", "mix", 0, "Mixture: IDLE CUTOFF", "Idle cutoff stops the metered fuel flow. Keep everyone clear and wait for the engine and propeller to stop."),
      adjust("keyOff", "key", 1, "[[Ignition switch]]: OFF", "OFF normally grounds both [[magnetos]]. A broken ground lead can leave one live. Treat the propeller as live even with the key out."),
      adjust("masterOff", MASTER, 1, "Master switch: OFF", "The [[master switch]] off saves the battery."),
      ST("yoke", 2, "Control lock: INSTALL", "The [[control lock]] goes through the pilot’s control wheel shaft and collar, with the flag covering the ignition. It protects the [[ailerons|Ailerons]] and [[elevator|Elevator]] from gusts."),
      adjust("parkTank", "fsel", 2, "Fuel selector: LEFT or RIGHT", "Prevents fuel crossfeeding between the tanks while parked (POH)."),
    ]),
    text: (pn) => (pn === "g" ? "This NAV III GFC 700 example calls for the taxi light to be off before you bring the throttle to idle. Other editions differ." : "The round-gauge example has one avionics master and no standby battery.") + " Outside, secure the [[tiedowns|tiedown]]. Leave a little play in chains and cinch ropes snugly. Fit the pitot cover, cowl plugs and gust locks as appropriate for your airplane and the conditions ([[AFH]] 2).",
    src: (pn) => `C172S POH 4 Securing Airplane${pn === "g" ? " (172SPHBUS-04, p. 4-22)" : ""} · AFH 1, 2 · PHAK 2 · AC 120-71B` },
  takeoff: { cap: "Normal takeoff flow", title: () => "Normal takeoff", ph: ["Set", "Roll", "Climb out"], panels: true,
    steps: (pn) => [
      adjust("takeoffFlaps", "flp", 0, "Wing flaps: 0° to 10°", pn === "g" ? "This NAV III handbook prefers 10° here. Confirm the setting you planned." : "This round-gauge checklist allows 0° through 10°. Confirm the setting you planned."),
      adjust("full", "thr", 1, "Throttle: FULL OPEN", "With takeoff authorized, advance smoothly. Check engine indications, acceleration and airspeed early. Reject promptly for rough running or poor acceleration."),
      adjust("rich", "mix", 1, "Mixture: RICH", "Confirm full rich for this low field. At fields above 3,000 ft "+(pn==="g"?"pressure altitude":"elevation")+", the amplified procedure calls for leaning for maximum RPM at full throttle while stationary, before the roll."),
      ST("yoke", 1, "Lift the nosewheel at 55 KIAS", "Use smooth back pressure. Let the airplane fly off as it accelerates."),
      ST("asi", 2, "Climb at 70–80 KIAS", "The normal takeoff checklist on page "+(pn==="g"?"4-18":"4-15")+" gives this range. The speed table on page "+(pn==="g"?"4-3":"4-5")+" gives 75–85. The example uses 75 KIAS."),
      adjust("flp", "flp", 2, "Wing flaps: VERIFY UP", "If you used 10°, keep it until obstacles are clear, you’re at a safe altitude and you have at least 60 KIAS. Retract and check the climb. If you departed flaps up, verify the position."),
    ],
    text: () => TAKEOFF_NOTE,
    src: () => "C172S POH 4 Normal Takeoff · AFH 6" },
  climb: { cap: "Enroute climb flow", title: () => "Enroute climb", ph: ["Speed", "Power"], panels: true,
    steps: (pn) => [
      ST("asi", 0, "Airspeed: 70–85 KIAS", "That’s the overall checklist range. The table gives 75–85 KIAS at sea level and 70–80 at 10,000 ft. A little speed above best rate helps cooling and the view ahead."),
      adjust("full", "thr", 1, "Throttle: FULL OPEN", "Confirm full throttle, check engine temperatures and keep scanning for traffic."),
      adjust("rich", "mix", 1, "Mixture: RICH", "Confirm full rich down low. Above 3,000 ft"+(pn==="g"?" pressure altitude":"")+", the climb checklist calls for leaning for maximum RPM. Thinner air can make the mixture too rich."),
    ],
    text: () => CLIMB_NOTE,
    src: () => "C172S POH 4 Enroute Climb · AFH 3" },
  cruise: { cap: "Cruise flow", title: () => "Cruise", ph: ["Power", "Trim", "Mixture"], panels: true,
    steps: (pn) => [
      adjust("cruise", "thr", 0, "Power for 61% at 4,000 ft: 2,400 RPM", "At standard temperature the same RPM gives 64% at 2,000 ft pressure altitude. Check the chart for your conditions and keep cruise power at or below 75%."),
      ST("trim", 1, "Elevator trim: ADJUST", "Hold the attitude for level flight, then trim to relieve steady pressure. Recheck altitude and speed."),
      adjust("lean", "mix", 2, "Mixture: LEAN", "For the chart’s recommended lean mixture, use the handbook method to set 50°F rich of peak EGT. "+(pn==="g"?"A negative ΔPEAK can appear on either side of peak. Track which way you moved the mixture.":"This handbook prohibits continuous operation lean of peak.")),
    ],
    text: () => CRUISE_NOTE,
    src: () => "C172S POH 4 Cruise · Fig 5-8 · AFH 3" },
  descent: { cap: "Descent flow", title: () => "Descent", ph: ["Power", "Setup", "Config"], panels: true,
    steps: (pn) => [
      adjust("reduce", "thr", 0, "Power: AS DESIRED", "Reduce power to start down. Pitch for the airspeed you want."),
      adjust("enrich", "mix", 0, pn==="g"?"Mixture: ADJUST for smooth operation":"Mixture: ADJUST (full rich for idle power)", "As the air becomes denser, enrich as needed for smooth operation."+(pn==="g"?"":" This checklist specifies full rich at idle power.")),
      ST(pn==="g"?["alt","stbyAlt"]:"alt", 1, pn==="g"?"Altimeters: SET":"Altimeter: SET", pn==="g"?"Set the PFD and standby to the current local setting. Cross-check both. Confirm the intended altitude in ALT SEL.":"Use the current local setting. Cross-check your altitude for the arrival."),
      ST("rad", 1, "Radios and navigation: SET", pn==="g"?"Verify the CDI source and course, active leg and arrival plan. A missing deviation bar warns of invalid guidance.":"Confirm the active frequencies, navigation source if fitted, and visual references for the arrival."),
      adjust("fsel", "fsel", 2, "Fuel selector: BOTH", "Take off and land on BOTH. Set it now, before the pattern gets busy."),
      adjust("takeoffFlaps", "flp", 2, "Wing flaps: AS DESIRED", "At 100 KIAS you can stay clean or select 10°. Use up to 10° below 110 KIAS. Slow below 85 KIAS before adding more flap."),
    ],
    text: () => DESC_NOTE,
    src: () => "C172S POH 4 Descent · AFH 8, 9" },
  preland: { cap: "Before landing flow", title: () => "Before landing", ph: ["Cabin", "Engine", "Ready"], panels: true,
    steps: (pn) => [
      ST("seat", 0, "Seat backs: MOST UPRIGHT; seats and belts: SECURE", "Upright seats and locked belts for landing, you and your passengers."),
      adjust("fsel", "fsel", 1, "Fuel selector: BOTH", "Land with the [[fuel selector]] on BOTH."),
      adjust("rich", "mix", 1, "Mixture: RICH", "This is a low-elevation exercise. Brief your handbook’s mixture guidance for a high-elevation go-around."),
      adjust("landingLights", ["land", "taxi"], 2, "Landing and taxi lights: ON", "For landing, verify both lights on. For visibility en route or in the pattern, this handbook recommends the taxi light"+(pn==="g"?" or recognition light if installed":"")+" to extend landing light life."),
      ST("ap", 2, "Autopilot: OFF (if installed)", "Take control and disengage using the installed system’s procedure and limits. Verify the mode indication and be ready for a trim change."+(pn==="g"?" Also check the 12 V cabin power switch is off if fitted.":"")),
    ],
    text: () => PRELAND_NOTE,
    src: () => "C172S POH 4 Before Landing · AFH 8, 9" },
  landing: { cap: "Normal landing flow", title: () => "Normal landing", ph: ["Approach", "Touchdown", "Roll"], panels: true,
    steps: (pn) => [
      ST("asi", 0, "Airspeed: 65–75 KIAS with flaps up", "This example starts at 70 KIAS, flaps up. Check alignment, glidepath and speed. Go around promptly if the approach becomes unstable."),
      adjust("landingFlaps", "flp", 0, pn==="g"?"Wing flaps: FULL for this example":"Wing flaps: EXTEND as desired", "Add flap in stages. Use up to 10° below 110 KIAS. Slow below 85 KIAS before adding more flap."+(pn==="g"?" The next speed check assumes 30°.":"")),
      ST("asi", 0, "Airspeed: 60–70 KIAS with flaps "+(pn==="g"?"full":"down"), "Cross-check the actual flap position. Stabilize on final and keep checking the intended touchdown point."+(pn==="g"?" Adjust elevator trim to relieve steady pressure.":"")),
      ST("yoke", 1, "Touchdown: main wheels first", "Round out and keep the nosewheel off as the mains settle. Maintain alignment. Touch down at idle. Go around if the landing is in doubt."),
      ST("yoke", 2, "Landing roll: lower the nose wheel gently", "Once the mains are down, ease the nose on. Don't force it."),
      ST("pedals", 2, "Braking: MINIMUM REQUIRED", "Use the tops of both rudder pedals. Brake only as needed. Stay straight, maintain wind correction and slow to a safe speed before turning off."),
    ],
    text: () => LAND_NOTE,
    src: () => "C172S POH 4 Normal Landing · AFH 8, 9" },
  goaround: { cap: "Go-around flow", title: () => "Balked landing (go-around)", ph: ["Power", "Climb"], panels: true,
    steps: (pn) => [
      adjust("full", "thr", 0, "Throttle: FULL OPEN", "Apply power smoothly without delay. Control the pitch-up and use rudder to maintain direction as power increases."),
      adjust("flaps20", "flp", 0, "Wing flaps: RETRACT TO 20°", "From full flaps, select 20° immediately after full power. Raising all the flap now could cause a sudden sink."),
      ST("asi", 1, "Climb speed: 60 KIAS", "Cross-check the speed for 20° flaps. Keep looking outside. Check the climb, trim and traffic."),
      adjust("flaps10", "flp", 1, "Obstacle clearance: FLAPS 10°", pn==="g"?
        "Page 4-22 lists 10° as the obstacle is cleared. Page 4-44 describes 10° and safe airspeed until clear. Brief your exact handbook with your instructor before flight.":
        "This example has an obstacle. Hold 10° and maintain safe airspeed until clear. Keep checking the climb."),
      adjust("flp", "flp", 1, "Obstacle clear: FLAPS UP at a safe altitude and 65 KIAS", "You’ve now cleared the obstacle, reached a safe altitude and accelerated to 65 KIAS. Check that all three are true before the final retraction. Verify continued climb and retrim."),
    ],
    text: () => GO_NOTE,
    src: () => "C172S POH 4 Balked Landing · AFH 9" },
  afterland: { cap: "After landing flow", title: () => "After landing", ph: ["Clear", "Flaps"], panels: true,
    steps: () => [
      ST("pedals", 0, "Clear the runway and stop", "Here you have no further tower instructions. Exit onto a taxiway. Keep rolling until even the tail is past the holding position marking, then stop with the toe brakes and hold for instructions."),
      adjust("flp", "flp", 1, "Wing flaps: UP", "Positively identify the flap switch before moving it. Then finish your airplane’s after-landing checklist, including any lighting items."),
    ],
    text: () => AFTER_NOTE,
    src: () => "C172S POH 4 After Landing · AFH 2 · AIM 4-3-21" },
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
  brk: {label:"PARK BRAKE",name:"the parking brake"},
  pedals: {label:"TOE BRAKES",name:"the toe brakes"},
  yoke: {label:"YOKE",name:"the yoke"},
  trim: {label:"TRIM",name:"the trim wheel"},
  fsel: {label:"FUEL SEL",name:"the fuel selector"},
  fsh: {label:"SHUTOFF",name:"the fuel shutoff valve"},
  cb: {label:"BREAKERS",name:"the circuit breakers"},
  ap: {label:"AUTOPILOT",name:"the autopilot controls"}
};
const ids = (c) => (Array.isArray(c) ? c : [c]);
const plain = (s) => String(s || "").replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, "$1");
const INST_PARTS = { r: ["asi", "att", "alt", "tc", "hdg", "vsi"], g: ["asi", "att", "alt", "hdg", "vsi"] };
const ENG_PARTS = ["tach", "oil", "fuelq", "amm"];
export function mount(host, opts = {}) {
  const rich = opts.embedded ? plainTerms : linkedTerms;
  const flow = Object.hasOwn(FLOWS, opts.flow) ? opts.flow : "start";
  const FL = FLOWS[flow], PH = FL.ph, PHF = FL.phFull || FL.ph;
  let panel = preferredPanel(), mode = "learn", warm = false, i = 0, tries = 0, missed = [], done = false;
  let oldSecureRun = false, ramp = null;
  const F = frame(host, { cls: "capin startflow ctrl-top sf-deck", corners: {} }); F.root.insertBefore(F.ctrl, F.stage);
  const wrap = h("div", { class: "sf-wrap" }); F.stage.append(wrap);
  const phases = h("div", { class: "sf-phases" + (PH.length > 4 ? " n5" : "") }); phases.style.gridTemplateColumns = `repeat(${PH.length}, 1fr)`;
  const pn = () => (FL.panels ? panel : "r");
  const allSteps = (p) => FL.steps(p);
  const svg = s("svg", { viewBox: "0 0 1500 604", class: "sf-panel", role: "group", "aria-label": "Cessna 172S cockpit controls" });
  const sw = h("div", { class: "sf-sw" }); sw.append(svg);
  const card = h("div", { class: "sf-card", "aria-live": "polite" }); const btns = h("div", { class: "sf-btns" }); wrap.append(phases, sw, card, btns);
  const note=h("p",{class:"sf-why sf-note",hidden:true});
  wrap.append(note);
  const G = {};
  const deck = procedureDeck(sw,svg,flow,hook,CT,gradeSetting,followStep,tap);
  F.on(deck.destroy);
  phases.addEventListener("click",e=>{if(e.target.closest("button"))followStep()});
  const list = (p = pn(), skipPrime = warm) => allSteps(p).filter(x => !(skipPrime && x.prime));
  // Resume at a checklist prompt. The deck reconstructs the earlier settings
  // from the steps, without replaying a click or submitting a partial edit.
  function restore(saved) {
    if (saved?.flow !== flow || !["learn", "practice"].includes(saved.mode) ||
        !["r", "g"].includes(saved.panel) || typeof saved.warm !== "boolean" ||
        (saved.warm && !FL.warm) || typeof saved.retry !== "boolean") return;
    const { step, total, missed: misses } = saved;
    const beforeTaxiItem = flow === "secure" && saved.panel === "g" && total === 10;
    if ((!beforeTaxiItem && total !== list(saved.panel, saved.warm).length) || !Number.isInteger(step) || step < 0 || step > total ||
        !Array.isArray(misses) || misses.length > step || (saved.mode === "learn" && (misses.length || saved.retry)) ||
        (step === total && saved.retry)) return;
    for (const [j, index] of misses.entries()) {
      if (!Number.isInteger(index) || index < 0 || index >= step || (j && index <= misses[j - 1])) return;
    }
    panel = saved.panel; warm = saved.warm; mode = saved.mode;
    i = step; done = i === total; tries = saved.retry ? 1 : 0; missed = [...misses];
    // Keep an existing attempt at its original prompt and score. New runs
    // and anyone still at the brake get the separate taxi light check.
    if (beforeTaxiItem && (step > 1 || step === 1 && saved.retry)) {
      i++;
      missed = missed.map(n => n === 0 ? n : n + 1);
      oldSecureRun = mode === "practice";
    }
  }
  restore(opts.resume);
  let ready = false;
  function remember(total) {
    const index = n => oldSecureRun && n > 1 ? n - 1 : n;
    if (ready) opts.onProgress?.({ flow, panel: pn(), warm, mode, step: index(i), total: index(total),
      retry: tries > 0, missed: missed.map(index) });
  }
  const expand = (c) => {
    const P = pn(), inst = INST_PARTS[P], eng = ENG_PARTS;
    return ids(c).flatMap((id) => (id === "inst" ? inst : id === "eng" ? eng : P==="g"&&id==="rad" ? ["mfd"] : [id]));
  };
  const nameOf = (it) => it.n || ids(it.c).map((c) => (G[c] ? G[c].getAttribute("aria-label") : CT[c].name)).join(" or ");
  function hook(g, id) { g.setAttribute("data-id", id);
    g.addEventListener("click", () => tap(id)); if(g.tagName!=="BUTTON")g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if(!e.repeat)tap(id); } }); G[id] = g; }
  function drawAll(){
    for(const k in G)delete G[k];
    deck.build(pn(),list());
  }
  const nb = (label, fn, cls = "btn") => { const b = h("button", { type: "button", class: cls }, label); b.onclick = fn; return b; };
  function build() { drawAll(); render(); }
  function reset() { i = 0; tries = 0; missed = []; done = false; oldSecureRun = false; build(); }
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
    else if(!editor&&ramp)end=ramp.getBoundingClientRect().bottom;
    else if(!editor){
      const target=sw.querySelector(".sf-extras:not([hidden])")||sw.querySelector(".sf-viewport");
      const tools=sw.querySelector(".sf-tools").getBoundingClientRect().bottom;
      end=Math.max(target.getBoundingClientRect().bottom,tools-prompt.top<=bottom-top?tools:0);
    }
    const delta=Math.min(prompt.top-top,Math.max(0,end-bottom));
    if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:reduced()?"instant":"smooth"});
  }
  function focusStep(){
    if(ramp||mode==="practice"){
      const prompt=card.querySelector(".sf-item");
      prompt.tabIndex=-1;
      prompt.focus({preventScroll:true});
      return;
    }
    const input=sw.querySelector('.sf-operate:not([hidden]) :is(input,button[aria-pressed="true"])');
    const control=!wrap.querySelector('[data-view=detail]')&&wrap.querySelector('.sf-c.on:not([aria-hidden="true"])');
    (input||control||btns.querySelector(".pri"))?.focus({preventScroll:true});
  }
  function perform(step,source){
    const keyboard=source?.matches(":focus-visible");
    advance(step);
    if(keyboard)focusStep();
    followStep();
  }
  function gradeSetting(ok){
    if(done||ramp)return;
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
    const keyboard=document.activeElement?.matches(":focus-visible");
    advance(it);
    if(ramp&&keyboard)focusStep();
    followStep();
  }
  function tap(id) {
    if (done || ramp) return;
    const L=list(),it=L[i];
    const correct=expand(it.c).includes(id);
    if(correct&&deck.adjustable()){
      if(mode==="practice"&&tries)card.querySelector(".sf-cue").textContent="";
      deck.operate(id,G[id].matches(":focus-visible"));
      return;
    }
    if (mode==="learn") {
      if(correct){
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
    followStep();
  }
  function showHint(it){
    if(wrap.querySelector('[data-view=detail]'))return "";
    const verb=matchMedia("(pointer: coarse)").matches?"Tap":"Click";
    const ids=expand(it.c);
    if(ids.length>1)return verb+" a gold control";
    return verb+" "+CT[ids[0]].name;
  }
  const itemHtml = (it) => `<p class="sf-item">${rich(it.t)}</p>${it.k ? `<p class="sf-chk">${rich(it.k)}</p>` : ""}`;
  function backButton(){
    const back = nb("← Back", () => {
      if(i===0)return;
      const keyboard=back.matches(":focus-visible");
      i--;render();
      if(keyboard)focusStep();
      followStep();
    }, "btn ghost");
    back.disabled = i === 0;
    return back;
  }
  function render(justDone = null, tries2 = 0, cleared = false) { const L = list(), it = L[Math.min(i, L.length - 1)], prev = i > 0 ? L[i - 1] : null;
    // The outside check belongs to the ignition item. Revisit it on Back,
    // a phase jump or resume, never persist a clearance across visits.
    ramp?.remove();
    ramp = null;
    const lookOutside = !done && it.action === "key" && !cleared && !tries2;
    if (flow === "start") {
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
        jump.innerHTML=node.innerHTML.replace("</span><span","</span> <span");
        jump.setAttribute("aria-label","Go to "+PH[k]+", "+jump.lastChild.textContent+(PHF[k]!==PH[k]?" ("+PHF[k]+")":""));
        if(node.classList.contains("cur"))jump.setAttribute("aria-current","step");
        node.replaceWith(jump);
      });
    }
    const teaching = !done && !lookOutside && mode==="learn";
    const show = teaching ? expand(it.c) : [];
    const was = teaching && prev && justDone ? expand(prev.c) : [];
    for (const [id, g] of Object.entries(G)) { g.classList.toggle("on", show.includes(id)); g.classList.toggle("was", was.includes(id) && !show.includes(id)); }
    const guided=!done;
    wrap.classList.toggle("sf-practicing",mode==="practice"&&!done);
    if(wrap.classList.contains("sf-guided")!==guided){
      wrap.classList.toggle("sf-guided",guided);
      // Keep the primary action next to the prompt, including in tab order.
      if(guided)sw.before(card,btns);
      else sw.after(card,btns);
    }
    note.hidden=lookOutside||done||mode==="practice"&&!justDone;
    sw.inert = sw.hidden = lookOutside;
    wrap.classList.toggle("sf-checking",lookOutside);
    if(!lookOutside)deck.update(L,i,mode,show,justDone);
    wrap.classList.toggle("sf-coached",teaching&&deck.adjustable());
    btns.replaceChildren();
    if (done) {
      const count = L.length - Number(oldSecureRun);
      card.innerHTML = `<span class="label">${mode === "learn" ? "Flow learned" : `Flow complete · ${count - missed.length} of ${count} first try`}</span><p class="sf-item">Now verify with the printed checklist.</p><p class="sf-why">Read each item and confirm it’s set, then say “checklist complete.”${missed.length ? ` Missed: ${missed.map(index => esc(plain(L[index].t).split(":")[0])).join(", ")}.` : ""}</p>`;
      const nx = mode === "learn" ? "practice" : "learn";
      const again=m=>{
        modeChips.set(m);setMode(m);
        followStep();
      };
      btns.append(nb("Again", () => again(mode), "btn pri"), nb(mode === "learn" ? "Practice it" : "Back to learn", () => again(nx), "btn ghost")); return; }
    const head = `<span class="label">Step ${i + 1} of ${L.length}${" · " + esc(PHF[it.p])}</span>`;
    if(lookOutside){
      card.innerHTML=`<div class="sf-head">${head}<span class="sf-cue">Key OFF · 0 RPM</span></div><p class="sf-item" tabindex="-1"></p>`;
      btns.append(mode==="learn"?backButton():nb("Start over",reset,"btn ghost"));
      ramp = propSafety(card.querySelector(".sf-item"), {
        follow:followStep,
        retry(){
          if(mode==="practice" && !tries){tries=1;remember(L.length)}
        },
        clear(keyboard){
          render(justDone,0,true);
          if(keyboard)focusStep();
          followStep();
        }
      });
      sw.before(ramp);
      return;
    }
    if (mode === "learn") {
      const action=inspectAction[it.action]|| (i===L.length-1?"Finish":"Next");
      const completed=cleared?"Ramp clear":justDone&&(confirmation[justDone.action]||"Step "+i+" complete");
      const cue=completed?"✓ "+completed:deck.adjustable()?"":showHint(it);
      card.innerHTML=`<div class="sf-head"><span class="label">Step ${i+1} of ${L.length}<span class="sf-section"> · ${esc(PHF[it.p])}</span></span><span class="sf-cue${completed?" success":""}">${esc(cue)}</span></div>${itemHtml(it)}`;
      note.innerHTML=rich(it.w);
      if(flow==="goaround")note.append(flapSequence(it));
      if(["bstart","start","secure"].includes(flow)){
        const route=fuelControls(it.action,deck.fuelState);
        if(route)note.append(route);
      }
      btns.append(backButton());
      if(!deck.adjustable())btns.append(nb(action+" →",e=>perform(it,e.currentTarget),"btn pri"));
      return;
    }
    const prompt=it.action==="key"?"Turn the key or use the slider.":deck.adjustable()?
      "Drag or select the control, then press Check.":"Tap where you'd do this.";
    const cue=tries2?"Try another control":cleared?"✓ Ramp clear":justDone?"✓ Step "+i+" complete":"";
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
  }
  function setMode(m) { mode = m === "practice" ? "practice" : "learn"; reset(); }
  const r1 = row(F.ctrl, "Mode"); const modeChips = chips(r1, [["learn", "Learn"], ["practice", "Practice"]], mode, (v) => setMode(v || "learn"), { label: "Mode" });
  if (FL.panels) { const r2 = row(F.ctrl, null); r2.classList.add("sf-opts"); const o1 = h("div", { class: "sf-opt" }, h("span", { class: "label ctrl-lab" }, "Panel")); r2.append(o1);
    chips(o1, [["r", "Round"], ["g", "G1000"]], panel, (v) => { panel = v || "r"; if(!opts.teaching) rememberPanel(panel); reset(); explain(); }, { label: "Panel" });
    if (FL.warm) { const o2 = h("div", { class: "sf-opt" }, h("span", { class: "label ctrl-lab" }, "Engine")); r2.append(o2); chips(o2, [["cold", "Cold"], ["warm", "Warm"]], warm ? "warm" : "cold", (v) => { warm = v === "warm"; reset(); }, { label: "Engine" }); } }
  function explain() {
    const P = pn();
    const opened = F.explainEl.querySelector("details")?.open;
    F.root.setAttribute("aria-label", FL.title(P));
    const more = LEARN;
    F.explain(rich(`
      <div class="sf-reminder">Example panel and readings. Verify every item with the checklist for your airplane and your [[CFI]].</div>
      <details class="sf-reference"${opened ? " open" : ""}>
        <summary>${esc(FL.cap)} · notes and sources</summary>
        <p>${FL.text(P)}${" Control positions vary between airplanes."}</p>
        ${more ? "<p>" + more + "</p>" : ""}
        <span class="src">${FL.src(P)}</span>
      </details>`));
  }
  explain(); build(); ready = true;
  return { destroy: () => F.destroy() };
}
