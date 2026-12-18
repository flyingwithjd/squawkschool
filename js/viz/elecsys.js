// Interactive power traces. Values are illustrative and deliberately static until
// the learner changes a condition. An ammeter is not an endurance clock.
import { chips, row, frame } from "./base.js?v=b94f0f3eeb";
import { planeStage } from "./planestage.js?v=b94f0f3eeb";
import { tags3d } from "./tags3d.js?v=b94f0f3eeb";
import { glowSprite, lightPulse, landingBeam } from "./lightglow.js?v=b94f0f3eeb";
import { buildPitot } from "./pitot3d.js?v=b94f0f3eeb";
import { rich } from "../core/rich.js?v=b94f0f3eeb";
import { h, s as svgEl } from "../core/util.js?v=b94f0f3eeb";
import { T, R, GRAY, DIM } from "./kit.js?v=b94f0f3eeb";
import { dial, eisCell, COL } from "./dial.js?v=b94f0f3eeb";

const CASES = { normal: "Normal", altfail: "Alternator failed", lowrpm: "Low-RPM taxi", sensor: "High voltage", reserve: "Low battery" };
// Fixed, illustrative current draws make before/after comparisons reproducible.
// Main bus only. Standby equipment and capacity depend on the installation.
const LOADS = [
  ["land", "Landing light", 5], ["pitot", "Pitot heat", 8],
  ["nav", "Nav lights", 2], ["beacon", "Beacon", 2],
  ["strobes", "Strobes", 3], ["avion", "Radios", 4]
];

function power(panel, fc, st) {
  const draw = LOADS.reduce((sum, [key, , amps]) => sum + (st[key] ? amps : 0), 2);
  const failed = fc === "altfail" || fc === "reserve";
  const output = failed ? 0 : fc === "lowrpm" ? 8 : fc === "sensor" ? draw + 40 : draw + 2;
  const amps = output - draw;
  const lowV = amps < 0, highV = fc === "sensor";
  const stby = panel === "g1000" && fc === "reserve";
  const v = highV ? 32.5 : fc === "reserve" ? 19.5 : lowV ? 24 : fc === "lowrpm" ? 26 : 28;
  return { draw, output, amps, v, lowV, highV, stby, failed };
}
export function mount(host) {
  let panel = "round", fc = "normal", lastLoad = null;
  const preset = () => ({ land: false, pitot: false, nav: true, beacon: true, strobes: false, avion: true });
  let st = preset();
  const F = frame(host, { cls: "elec3d capin", clamp: true, corners: { tl: "Electrical system · 28 V", tr: "Example" } });
  const S3 = planeStage(F.stage, { view: { tg: [-2.6, 4.8, 0], az: -38, el: 24, d: 50 }, maxFps: 30 }), X = buildX(S3);
  const gsv = svgEl("svg", { class: "el-g", viewBox: "0 0 360 120", role: "img", "aria-label": "Electrical gauges" });
  F.ctrl.append(gsv);
  const summary = h("output", { class: "electric-summary", "aria-live": "polite", "aria-atomic": "true" });
  F.ctrl.append(summary);
  chips(row(F.ctrl, "Panel"), [["round", "Round dials"], ["g1000", "G1000"]], panel,
    (value) => { panel = value || "round"; update(); }, { label: "Panel" });
  const modes = chips(row(F.ctrl, "Case"), Object.entries(CASES), fc,
    (value) => { fc = value || "normal"; lastLoad = null; update(); }, { label: "Case" });
  const switches = h("div", { class: "chips", role: "group", "aria-label": "Loads" });
  row(F.ctrl, "Loads").append(switches);
  const buttons = LOADS.map(([key, label]) => {
    const button = h("button", { class: "chip", type: "button" }, label);
    button.addEventListener("click", () => { st[key] = !st[key]; lastLoad = key; update(); });
    switches.append(button);
    return [key, button];
  });
  const reset = h("button", { class: "chip", type: "button" }, "Reset");
  reset.addEventListener("click", () => {
    st = preset(); lastLoad = null; fc = "normal"; modes.set(fc); update();
  });
  switches.append(reset);

  const lit = () => st.nav || st.beacon || st.strobes || st.land;
  function tickLights(now) {
    const t = now / 1000;
    X.hint(lastLoad);
    X.pulse(t, st);
    X.place();
    F.stage.dataset.strobe = String(Math.round((st.strobes ? lightPulse(t, "strobe") : 0) * 100));
    F.stage.dataset.beacon = String(Math.round((st.beacon ? lightPulse(t, "beacon") : 0) * 100));
  }
  // The stage already ticks the lights and their labels on each drawing
  // frame. Let it own scheduling and pause everything off screen.
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  S3.animate(() => {
    tickLights(motion.matches ? 100 : performance.now());
    return !motion.matches && lit();
  }, { idle: true });
  function update() {
    F.root.dataset.reading = fc;
    for (const [k, button] of buttons) {
      button.classList.toggle("on", st[k]);
      button.setAttribute("aria-pressed", String(st[k]));
    }
    const c = power(panel, fc, st);
    X.set({ ...st, bat: true, batSrc: c.lowV, alt: !c.failed, altBad: c.failed || c.highV, bus: true });
    S3.setFlow(!motion.matches && lit());
    tickLights(motion.matches ? 100 : performance.now());
    // gauges (instrument faces)
    gsv.replaceChildren(); const g = svgEl("g", {}, gsv);
    if (panel === "round") { const am = dial(g, 70, 62, 48, { min: -60, max: 60, a0: -60, a1: 60, ticks: [-60, -30, 0, 30, 60], title: "AMPS", focus: true }); for (const x of g.querySelectorAll("text")) if (x.textContent.toUpperCase() === "AMPS") x.setAttribute("font-size", 12.5); am.set(c.amps);
      T(g, 34, 66, "−", { size: 14, anchor: "middle", fill: GRAY }); T(g, 106, 66, "+", { size: 14, anchor: "middle", fill: GRAY });
      R(g, 160, 44, 90, 36, { rx: 4, fill: c.lowV ? COL.red : "#1a1a1c", stroke: GRAY, sw: 1 }); T(g, 205, 67, "VOLTS", { size: 13, anchor: "middle", fill: c.lowV ? "#fff" : DIM, weight: 700 });
      T(g, 308, 51, "BATTERY", { size: 11, fill: GRAY, anchor: "middle" });
      T(g, 308, 74, (c.amps > 0 ? "+" : "") + c.amps + " A", { size: 16, fill: c.lowV || c.highV ? COL.yellow : "#f2f1ec", anchor: "middle", weight: 700 });
    } else { eisCell(g, 8, 22, 190, { label: "M BUS VOLTS", min: 18, max: 34, reds: [24.5, 32], value: c.v || 18, fmt: (v) => (c.v ? v.toFixed(1) : "0.0"), focus: true });
      eisCell(g, 8, 60, 190, { label: "M BATT AMPS", min: -40, max: 40, value: c.amps, fmt: (v) => (v > 0 ? "+" : "") + v.toFixed(0) });
      eisCell(g, 8, 98, 190, { label: "S BATT AMPS", min: -10, max: 10, value: c.stby ? -4 : 0, fmt: (v) => (v > 0 ? "+" : "") + v.toFixed(0) });
      [["LOW VOLTS", c.lowV, COL.red], ["HIGH VOLTS", c.highV, COL.red], ["STBY BATT", c.stby, COL.yellow]].forEach(([t, lit, col], i) => {
        R(g, 230, 8 + i * 38, 120, 26, { rx: 3, fill: lit ? col : "#1a1a1c", stroke: GRAY, sw: 1 }); T(g, 290, 25 + i * 38, t, { size: 11, anchor: "middle", fill: lit ? "#000" : DIM, weight: 700 }); }); }
    const current = c.amps === 0 ? "balanced" : c.amps < 0 ? "discharging" : "charging";
    summary.replaceChildren(...[["Alternator", `${c.output} A`], ["Loads", `${c.draw} A`], ["Battery", current]].map(([name, value]) => {
      const part = h("span", {}, name);
      part.append(h("strong", {}, value));
      return part;
    }));
    gsv.setAttribute("aria-label", `${panel === "round" ? "Ammeter" : "G1000"}, ${c.amps} amps at the main battery, ${c.v} volts.${c.stby ? " Standby supply active." : ""}`);
    const [title, note] = {
      normal: ["Alternator supplying the bus", "Add a load. In this example the alternator picks it up and the battery keeps charging."],
      altfail: ["Battery supplying the bus", "Toggle a load. Watch how much current the battery must supply while the alternator is offline."],
      lowrpm: ["Limited output at idle", c.lowV ? "The loads need more than this alternator can deliver at idle. Try switching off a load." : "Demand now fits the available output. Check any warning using the POH before flight."],
      sensor: ["Abnormal charging", "The charging current stays high. Treat this as a fault and consult the airplane’s checklist."],
      reserve: ["Main battery running low", c.stby ? "The standby supply now serves selected equipment. It cannot power every load." : "Low voltage can take equipment offline. An ammeter alone cannot tell you how long you have."]
    }[fc];
    F.caption(title, note);
  }
  F.explain(rich(`<p>Amber traces show powered circuits. Try <strong>Alternator failed</strong>, then toggle the landing light. A negative battery reading means the battery is supplying current. Magnetos have their own ignition source.</p><p>This training diagram uses sample loads and voltages. Real loads, standby equipment and required lights vary. Use the aircraft checklist for failures and load shedding. <span class="src">PHAK 7 · AFH 18 · POH 3, 7</span></p>`));
  motion.addEventListener?.("change", update);
  update();
  return { destroy: () => { motion.removeEventListener?.("change", update); S3.destroy(); F.destroy(); } };
}

// ---- 3D x-ray of the electrical system (positions as in systems3d.js, per C172S POH 7) ----
function buildX(S) {
  const THREE = S.THREE, G = S.cueGroup, ACCH = 0xffad42, OFFH = 0x4b5160, REDH = 0xef4444;
  S.highlight([]); S.setInkOpacity(0.5);
  const parts = {}, wires = {};
  const mk = (k, geo, at, rot) => { const fill = new THREE.MeshBasicMaterial({ color: 0x663000, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false }), edge = new THREE.LineBasicMaterial({ color: ACCH, transparent: true, depthTest: false });
    const m = new THREE.Mesh(geo, fill), e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), edge); [m, e].forEach((o) => { o.position.set(...at); if (rot) o.rotation.set(...rot); o.renderOrder = 9; G.add(o); }); (parts[k] ||= []).push({ fill, edge, mesh: m }); };
  const wire = (k, pts, w = 2.2) => { const l = S.cueLine(pts.length, { color: ACCH, width: w, opacity: 0.95 }); l.set(pts); l.obj.material.depthTest = false; l.obj.renderOrder = 8; (wires[k] ||= []).push(l); };
  const BAT = [3.95, 4.2, -0.95], ALT = [6.7, 4.35, -0.65], BUS = [2.15, 4.55, -1.05], AV = [2.15, 5.35, 0];
  const LDG = [1.62, 6.72, -7.6], TIPL = [0.1, 7.12, -18.0], TIPR = [0.1, 7.12, 18.0], TAIL = [-18.95, 8.55, 0], BCN = [-17.75, 9.05, 0];
  const STL = [-0.75, 7.30, -18.65], STR = [-0.75, 7.30, 18.65], MAG = [3.9, 4.3, 0.55];   // landing light: left wing LE (C172S POH 7); strobes slightly aft and outboard of the nav lights
  mk("bat", new THREE.BoxGeometry(0.75, 0.6, 0.45), BAT); mk("alt", new THREE.CylinderGeometry(0.28, 0.28, 0.32, 16), ALT, [Math.PI / 2, 0, 0]); mk("bus", new THREE.BoxGeometry(0.12, 0.42, 1.2), BUS); mk("avion", new THREE.BoxGeometry(0.12, 0.5, 0.9), AV);
  mk("land", new THREE.SphereGeometry(0.24, 12, 8), LDG);
  mk("navL", new THREE.SphereGeometry(0.22, 12, 8), TIPL); mk("navR", new THREE.SphereGeometry(0.22, 12, 8), TIPR); mk("navT", new THREE.SphereGeometry(0.2, 12, 8), TAIL);
  mk("beacon", new THREE.SphereGeometry(0.24, 12, 8), BCN);
  mk("strobes", new THREE.SphereGeometry(0.16, 10, 8), STL); mk("strobes", new THREE.SphereGeometry(0.16, 10, 8), STR);
  const pitot = buildPitot(THREE, { parent: G, depthTest: false, renderOrder: 9, fillColor: 0x663000, inkColor: ACCH, opacity: 0.85 });
  const PIT = pitot.tip; (parts.pitot ||= []).push(...pitot.parts);
  mk("mag", new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), MAG, [0, 0, Math.PI / 2]); mk("mag", new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), [MAG[0], MAG[1], -MAG[2]], [0, 0, Math.PI / 2]);
  const FW = (z, y = 4.6) => [3.55, y, z];
  wire("bat", [BAT, FW(-0.95, 4.3), BUS]); wire("alt", [ALT, [5.2, 4.6, -0.8], FW(-0.8), BUS]); wire("avion", [BUS, AV], 1.8);
  wire("land", [BUS, [1.4, 6.3, -1.1], [1.55, 6.7, -3.5], LDG], 1.8);
  wire("nav", [BUS, [1.4, 6.3, -1.1], [0.9, 6.9, -9], [0.4, 7.05, -14], TIPL], 1.6);
  wire("nav", [[1.4, 6.3, -1.1], [1.4, 6.3, 1.0], [0.6, 6.8, 6], [0.4, 7.0, 12], TIPR], 1.6);
  wire("nav", [BUS, [0.5, 3.6, -0.6], [-12, 4.6, 0], [-17.2, 6.0, 0], TAIL], 1.6);
  wire("beacon", [[-17.2, 6.0, 0], [-17.5, 8.2, 0], BCN], 1.6);
  wire("strobes", [[0.4, 7.05, -14], STL], 1.5); wire("strobes", [[0.4, 7.0, 12], STR], 1.5);
  wire("pitot", [[1.55, 6.7, -3.5], [1.4, 6.5, -7.2], pitot.plate], 1.6);
  const NAVCOL = { navL: 0xff2a2a, navR: 0x22c55e, navT: 0xf2f1ec };
  const glows = {
    land: glowSprite(S, { color: 0xfff4d4, size: 3.2 }),
    navL: glowSprite(S, { color: 0xff2a2a, size: 1.7, tight: true }),
    navR: glowSprite(S, { color: 0x22c55e, size: 1.7, tight: true }),
    navT: glowSprite(S, { color: 0xf2f1ec, size: 1.5, tight: true }),
    beacon: glowSprite(S, { color: 0xff2a2a, size: 3.8 }),
    strobesL: glowSprite(S, { color: 0xffffff, size: 3.6 }),
    strobesR: glowSprite(S, { color: 0xffffff, size: 3.6 })
  };
  const beam = landingBeam(S);
  const TG = tags3d(S.renderer.domElement.parentElement), tight = (text, cls, dx, dy) => TG.add(text, { cls: "tight " + cls, dx, dy, tight: true });
  const T = {
    bat: [TG.add("Battery", { dx: -30, dy: 44 }), BAT], alt: [TG.add("Alternator", { dx: 30, dy: 44 }), ALT], bus: [TG.add("Bus + breakers", { dx: -56, dy: 22 }), BUS],
    land: [TG.add("Landing light", { cls: "tight", dx: 44, dy: -16, tight: true }), LDG],
    navL: [tight("Nav · red", "nav-l", 14, 10), TIPL], navR: [tight("Nav · green", "nav-r", -16, -16), TIPR], navT: [tight("Nav · white", "nav-w", 12, 12), TAIL],
    beacon: [tight("Beacon", "", 10, -16), BCN],
    strobeL: [tight("Strobe", "strobe", 14, 22), STL], strobeR: [tight("Strobe", "strobe", -16, 16), STR],
    pitot: [TG.add("Pitot heat", { dx: 36, dy: 52 }), PIT], mag: [TG.add("Magnetos (own circuit)", { dx: -36, dy: 58 }), MAG] };
  let hint = null;
  const paint = (k, on, lit, hex) => { (parts[k] || []).forEach((p) => { p.edge.color.setHex(on ? (hex || lit || ACCH) : OFFH); p.fill.color.setHex(on ? (hex || (lit ? 0x663000 : 0x1a1d24)) : 0x1a1d24); p.fill.opacity = on && hex ? 0.95 : 0.85; }); (wires[k] || []).forEach((l) => { l.obj.material.color.setHex(on ? ACCH : OFFH); l.opacity = on ? 0.95 : 0.55; }); };
  paint("mag", true, ACCH, 0xffffff);
  let st = { land: false, nav: false, beacon: false, strobes: false };
  return {
    set(o) { paint("bat", o.bat, ACCH); paint("alt", o.alt || o.altBad, o.altBad ? REDH : ACCH, o.altBad ? 0x4a0d0d : 0x663000); paint("bus", o.bus, ACCH); paint("avion", o.avion, ACCH); paint("pitot", o.pitot, ACCH); paint("land", o.land, ACCH, o.land ? 0xfff4d4 : 0);
      paint("nav", o.nav, ACCH); paint("navL", o.nav, ACCH, o.nav ? NAVCOL.navL : 0); paint("navR", o.nav, ACCH, o.nav ? NAVCOL.navR : 0); paint("navT", o.nav, ACCH, o.nav ? NAVCOL.navT : 0);
      paint("beacon", o.beacon, ACCH, o.beacon ? 0xff2a2a : 0); paint("strobes", o.strobes, ACCH, o.strobes ? 0xf2f1ec : 0);
      st = { land: !!o.land, nav: !!o.nav, beacon: !!o.beacon, strobes: !!o.strobes };
      T.alt[0].el.classList.toggle("bad", !!o.altBad); S.kick(); },
    hint(k) { hint = k; },
    pulse(t, on = st) {
      glows.land.set(LDG, on.land ? 1 : 0); beam.set(LDG, on.land ? 1 : 0);
      glows.navL.set(TIPL, on.nav ? 0.95 : 0); glows.navR.set(TIPR, on.nav ? 0.95 : 0); glows.navT.set(TAIL, on.nav ? 0.8 : 0);
      glows.beacon.set(BCN, on.beacon ? lightPulse(t, "beacon") : 0);
      const fl = on.strobes ? lightPulse(t, "strobe") : 0; glows.strobesL.set(STL, fl); glows.strobesR.set(STR, fl);
    },
    place() { const stg = S.renderer.domElement.parentElement, top = Math.max(34, ...[...stg.querySelectorAll(".corner")].map((e) => e.offsetTop + e.offsetHeight + 6));
      const narrow = stg.clientWidth <= 430, show = (k) => !narrow || !!st[k] || hint === k;
      T.navL[0].on = T.navR[0].on = T.navT[0].on = show("nav");
      T.beacon[0].on = show("beacon"); T.strobeL[0].on = T.strobeR[0].on = show("strobes");
      const items = [
        { t: T.bat[0], q: S.project(BAT) }, { t: T.alt[0], q: S.project(ALT) }, { t: T.bus[0], q: S.project(BUS) },
        { t: T.land[0], q: S.project(LDG) }, { t: T.pitot[0], q: S.project(PIT) }, { t: T.mag[0], q: S.project(MAG) },
        { t: T.navL[0], q: S.project(TIPL) }, { t: T.navR[0], q: S.project(TIPR) }, { t: T.navT[0], q: S.project(TAIL) },
        { t: T.beacon[0], q: S.project(BCN) }, { t: T.strobeL[0], q: S.project(STL) }, { t: T.strobeR[0], q: S.project(STR) }
      ];
      TG.place(items, top); }
  };
}
