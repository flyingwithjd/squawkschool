// Secondary flight controls on a 3D wing section (same stage, materials and airflow as the trim and flaps visual).
// Wing: plain, split, slotted and Fowler flaps, a fixed slot, a movable slat and a spoiler, with an angle-of-attack slider
// that shows where the wing stalls. Tail: trim, balance, servo and antiservo tabs, showing which way the tab moves against
// its surface. Airflow: dashed 3D streamlines drift aft; where the flow separates they leave the surface and slow eddies
// roll along in the wake. Lift (amber) and drag (ink) are 3D arrows.
// Facts, PHAK 6 (Flaps, Leading Edge Devices, Spoilers, Trim Systems): plain flap = simplest, more lift and drag, center of
// pressure moves aft (nose-down pitch); split flap = hinged from the lower surface, slightly more lift than plain but more
// drag; slotted flap = a slot lets high-energy air from below flow over the flap, delaying separation, more lift than plain
// or split; Fowler flap = slides aft on tracks before hinging down, adding camber and wing area: the largest lift increase
// with very little drag early on; late in its travel it adds drag with little more lift. Slots route air to the upper surface and slats move forward to open a slot; both delay separation to
// a higher angle of attack. Spoilers kill lift and add drag (descent, roll control on some airplanes, after touchdown).
// Trim tab: moves opposite the surface and holds it. Balance tab: linked so it moves opposite the surface and helps move it.
// Servo tab: the cockpit control moves only the tab, and the tab's force moves the surface. Antiservo tab: moves in the
// same direction as the stabilator's trailing edge, making it less sensitive (more feel); it also trims.
// Lift/drag values, deflection angles and stall angles are illustrative, not published values.
import { frame, chips, slider, row } from "./base.js?v=026efb1c50";
import { planeStage } from "./planestage.js?v=026efb1c50";
import { sectionModel, airfoil, rotP } from "./section-models.js?v=026efb1c50";
import { h, s, clamp, reduced } from "../core/util.js?v=026efb1c50";
import { T } from "./kit.js?v=026efb1c50";
const D = Math.PI / 180;
export const WING = {
  plain: { name: "Plain flap", dl: 0.5, dd: 0.85, curve: [2.2, 0.25, 2], crit: 16, say: ["Plain flap", "The entire trailing edge hinges down, increasing camber. Watch the flow near its tip as you add more flap."] },
  split: { name: "Split flap", dl: 0.56, dd: 1.05, curve: [2.2, 0.35, 1.8], crit: 16, say: ["Split flap", "Only the lower panel swings down. The upper surface stays put and a large wake adds drag."] },
  slotted: { name: "Slotted flap", dl: 0.74, dd: 0.75, curve: [2, 0.2, 2.2], crit: 16, say: ["Slotted flap", "Air from below travels through the gap, delaying separation over the flap and allowing more lift."] },
  fowler: { name: "Fowler flap", dl: 0.95, dd: 0.72, curve: [2.8, 0.08, 3.6], crit: 16, say: ["Fowler flap", "As the flap slides aft it adds wing area. Lowering it adds camber and, especially at large deflections, drag."] },
  slot: { name: "Slot", dl: 0, dd: 0.05, crit: 22, say: ["Fixed slot", "High-pressure air from under the wing flows up through the slot and over the top, re-energizing the airflow there. It stays attached longer, so the wing stalls at a higher angle of attack."] },
  slat: { name: "Slat", dl: 0.15, dd: 0.1, crit: 22, say: ["Slat", "The leading edge moves forward to open a slot, delaying the stall to a higher angle of attack."] },
  spoiler: { name: "Spoiler", dl: -0.6, dd: 0.8, crit: 16, say: ["Spoiler", "A panel on top spoils the airflow: less lift, more drag. Descend without speeding up."] },
};
const extend = {
  plain:"the whole trailing edge hinge down",
  split:"the lower panel swing down while the top stays in place",
  slotted:"air flow through the gap over the flap",
  fowler:"the flap slide aft before it turns down",
  slat:"the leading edge slide forward and open a slot",
  spoiler:"the upper panel rise into the airflow"
};
export const TAIL = {
  trim: { name: "Trim tab", say: ["Trim tab", "The wheel moves the tab. Air on the tab helps hold the elevator and relieves pressure at the yoke."] },
  balance: { name: "Balance tab", say: ["Balance tab", "Linked to move opposite the elevator, so air on the tab helps move it. Lighter control forces."] },
  servo: { name: "Servo tab", say: ["Servo tab", "You move the small tab. Air on the tab moves the larger surface the other way."] },
  anti: { name: "Antiservo tab", say: ["Antiservo tab", "On a stabilator, the tab moves the same way as the trailing edge. Heavier, steadier feel."] },
};
// ---------- geometry (chord units -> model feet). Leading edge toward +x, flying left on screen. ----------
const CH = 5, XLE = 2.5, QC = [XLE - CH * 0.25, 0], ZF = -2.2, ZB = 1.4;   // chord, leading edge, quarter-chord pivot, near and far airflow stations
const M = ([u, y]) => [XLE - CH * u, CH * y];
const [FU, FL] = airfoil(48), [SU, SL] = airfoil(40, 0.1, 0);
const yAt = (pts, u) => { for (let i = 0; i + 1 < pts.length; i++) if (u >= pts[i][0] && u <= pts[i + 1][0]) { const k = (u - pts[i][0]) / (pts[i + 1][0] - pts[i][0] || 1); return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k; } return pts.at(-1)[1]; };
const cut = (pts, lo, hi) => { const a = pts.filter(([x]) => x > lo && x < hi); return [[lo, yAt(pts, lo)], ...a, [hi, yAt(pts, hi)]]; };
const sec = (U, Lo, lo, hi, nose) => [...(nose ? [[lo - 0.012, (yAt(U, lo) + yAt(Lo, lo)) / 2]] : []), ...cut(U, lo, hi), ...cut(Lo, lo, hi).reverse()].map(M);
const HF = 0.75, HY = yAt(FL, HF) + 0.012;   // flap hinge, just inside the lower surface
const PIECES = [
  { name: "wing", pts: sec(FU, FL, 0, 1) },                                   // clean section (spoiler)
  { name: "wingTE", pts: sec(FU, FL, 0, HF) },                                // cut for a trailing-edge flap
  { name: "wingLE", pts: [...cut(FU, 0.12, 1), ...cut(FL, 0.055, 1).reverse(), [0.07, 0.004]].map(M) },   // cut for a slot or slat
  { name: "flap", pts: sec(FU, FL, HF + 0.006, 1, true), pivot: M([HF, HY]) },
  { name: "plate", pts: [[0.7, yAt(FL, 0.7) + 0.009], [1, yAt(FL, 1) + 0.004], [1, yAt(FL, 1)], [0.7, yAt(FL, 0.7)]].map(M), pivot: M([0.7, yAt(FL, 0.7)]) },
  { name: "spoiler", pts: [[0.45, yAt(FU, 0.45)], [0.63, yAt(FU, 0.63)], [0.63, yAt(FU, 0.63) - 0.011], [0.45, yAt(FU, 0.45) - 0.011]].map(M), pivot: M([0.45, yAt(FU, 0.45)]) },
  { name: "slat", pts: [...cut(FU, 0, 0.105), [0.085, 0.03], [0.052, 0.006], ...cut(FL, 0, 0.045).reverse()].map(M), pivot: M([0, 0]) },
  { name: "stab", pts: sec(SU, SL, 0, 0.6) },
  { name: "elev", pts: sec(SU, SL, 0.605, 0.9, true), pivot: M([0.6, 0]) },
  { name: "tab", pts: sec(SU, SL, 0.903, 1, true), pivot: M([0.9, 0]), parent: "elev" },
  { name: "stabtor", pts: sec(SU, SL, 0, 0.9) , pivot: M([0.25, 0]) },
  { name: "atab", pts: sec(SU, SL, 0.903, 1, true), pivot: M([0.9, 0]), parent: "stabtor" },
];
const WALL_S = [[0.105, yAt(FU, 0.105)], [0.085, 0.03], [0.052, 0.006], [0.045, yAt(FL, 0.045)]], WALL_W = [[0.055, yAt(FL, 0.055)], [0.07, 0.004], [0.12, yAt(FU, 0.12)]];   // the two walls of the slot (piece vertices)
const SHOW = { plain: ["wingTE", "flap"], split: ["wing", "plate"], slotted: ["wingTE", "flap"], fowler: ["wingTE", "flap"], slot: ["wingLE", "slat"], slat: ["wingLE", "slat"], spoiler: ["wing", "spoiler"],
  trim: ["stab", "elev", "tab"], balance: ["stab", "elev", "tab"], servo: ["stab", "elev", "tab"], anti: ["stabtor", "atab"] };
const FOCUS = { plain: ["flap"], split: ["plate"], slotted: ["flap"], fowler: ["flap"], slot: [], slat: ["slat"], spoiler: ["spoiler"], trim: ["tab"], balance: ["tab"], servo: ["tab"], anti: ["atab"] };
const ALSO = { trim: ["elev"], balance: ["elev"], servo: ["elev"], anti: ["stabtor"] };   // the surface the tab moves gets accent lines too (tint stays on the tab)
// These are cut sections. Keep the fixed part visible through the airflow,
// even while the wireframe marks the moving device in gold.
function controlSection(THREE) {
  const model = sectionModel(THREE,PIECES,{ stations:2, spanEvery:9 });
  const body = model.meshes[0].material, movable = body.clone(), tab = body.clone();
  body.color.setHex(0x233d58);
  movable.color.setHex(0x735326);
  tab.color.setHex(0xe5ab4d);
  for (const mesh of model.meshes) {
    const {part} = mesh.userData;
    if (["tab","atab"].includes(part)) mesh.material = tab;
    else if (["flap","plate","spoiler","slat","elev","stabtor"].includes(part)) mesh.material = movable;
  }
  model.colorSection = true;
  return model;
}
// pose of every piece for a device at deflection k (0-1): [dx, dy] in feet, angle in rad (+ = trailing edge down)
function poseOf(dev, k) { const p = {};
  if (dev === "plain") p.flap = [0, 0, 40 * D * k];
  else if (dev === "slotted") p.flap = [-0.04 * CH * k, -0.035 * CH * k, 35 * D * k];
  else if (dev === "fowler") { const sl = Math.min(1, k * 1.6), dn = Math.max(0, k * 1.6 - 0.6); p.flap = [-0.2 * CH * sl, -0.03 * CH * k, 32 * D * dn]; }
  else if (dev === "split") p.plate = [0, 0, 50 * D * k];
  else if (dev === "spoiler") p.spoiler = [0, 0, -50 * D * k];
  else if (dev === "slat") p.slat = [0.075 * CH * k, -0.045 * CH * k, 0.12 * k];
  else if (dev === "slot") p.slat = [0.085 * CH, -0.055 * CH, 0.12];   // fixed gap: the slot is always open
  else if (dev === "trim") { p.tab = [0, 0, 22 * D * k]; p.elev = [0, 0, -10 * D * k]; }
  else if (dev === "balance") { p.elev = [0, 0, -18 * D * k]; p.tab = [0, 0, 16 * D * k]; }
  else if (dev === "servo") { p.tab = [0, 0, 20 * D * k]; p.elev = [0, 0, -14 * D * k]; }
  else if (dev === "anti") { p.stabtor = [0, 0, -12 * D * k]; p.atab = [0, 0, -10 * D * k]; }
  return p; }
// White is the force change due to the tab alone. Use the hinge angle
// relative to the elevator for its sign and strength. A balance tab can
// point slightly up in world space even while it deflects down on the elevator.
export function tabCue(type, k, pose = poseOf(type, k)) {
  const tab = type === "anti" ? "atab" : "tab";
  const surface = type === "anti" ? "stabtor" : "elev";
  const hinge = pose[tab][2], surfaceAngle = pose[surface][2];
  const angle = hinge + surfaceAngle, sign = Math.sign(hinge);
  return {
    tab, surface, surfaceAngle,
    x: -Math.sin(angle) * sign, y: Math.cos(angle) * sign,
    length: 0.35 + 1.2 * Math.min(1, Math.abs(hinge) / (25 * D)),
    opacity: clamp(Math.abs(hinge) / (6 * D), 0, 1)
  };
}
// Share of a flap's full lift and drag gain at deflection k (PHAK 6).
// curve = [lift easing, linear share of drag, drag exponent]: most lift
// arrives early and most drag arrives late. Other devices stay linear.
function flapShare({ curve }, k) {
  if (!curve) return [k, k];
  const [ease, lin, late] = curve;
  return [1 - (1 - k) ** ease, lin * k + (1 - lin) * k ** late];
}
// Graded wording for a change from the clean wing, in WING units.
export function grade(change, high = 0.58) {
  const size = Math.abs(change), word = change > 0 ? "more" : "less";
  return size < 0.01 ? "similar" : size < 0.25 ? "a bit " + word : size < high ? word : "much " + word;
}
export function flowState(dev, aoa, k) {
  if (!dev) return { regime: "tail", stalled: false, sepU: 1.02, str: 0, liftV: 0.5, dragV: 0.2 };
  if (dev === "slot") k=1; // A fixed slot stays open, whatever the last slider value.
  const Wd = WING[dev], crit = Wd.crit - (dev === "slat" ? (1 - k) * 6 : 0), stalled = aoa > crit;
  let sepU = aoa <= crit - 4 ? 1.02 : aoa <= crit ? 1 - (0.2 * (aoa - crit + 4)) / 4 : Math.max(0.12, 0.6 - (aoa - crit) * 0.1), str = stalled ? 1 : aoa > crit - 4 ? 0.3 * (aoa - crit + 4) / 4 : 0;
  if (!stalled && dev === "plain" && k > 0.55) { sepU = Math.min(sepU, 0.86); str = Math.max(str, Math.min(0.3, (k - 0.55) * 0.7)); }
  const spoiled = !stalled && dev === "spoiler" && k > 0.08;
  if (spoiled) { sepU = Math.min(sepU, 0.6); str = Math.max(str, Math.min(0.6, k * 0.8)); }
  const regime = stalled ? "stalled" : spoiled ? "spoiled" : sepU < 0.99 ? "separating" : "attached";
  const [kl, kd] = flapShare(Wd, k);
  const liftV = Math.max(0.05, (stalled ? 0.6 : 1) * (0.35 + aoa / 30 + Wd.dl * kl * 0.6)), dragV = 0.2 + aoa / 60 + Wd.dd * kd * 0.6 + (stalled ? 0.3 : 0);
  return { crit, stalled, regime, sepU, str: clamp(str, 0, 1), liftV, dragV, gain: [Wd.dl * kl, Wd.dd * kd], nearStall: !stalled && aoa > crit - 4 };
}
export function mount(host, { initial } = {}) {
  const device = initial?.device;
  const deflection = Number.isInteger(initial?.deflection) ? clamp(initial.deflection,0,100) : 70;
  const angle = Number.isInteger(initial?.aoa) ? clamp(initial.aoa,0,26) : 6;
  let viewKind, dev = "plain", tail = null, tgt = deflection / 100, k = 0, aoaT = angle, aoa = angle, first = true;
  const F = frame(host, { cls: "capin sec3d", corners: { tl: "Vs clean wing", tr: "PHAK 6" } });
  F.root.dataset.live = "1";   // airflow drifts while on screen; zero frames offscreen
  const S = planeStage(F.stage, { model: controlSection, cg: [0, 0, 0], orbit: false, maxFps: 30, fov: 18, view: { tg: [-0.6, 0.2, 0], az: -112, el: 13, d: 60, fov: 18 } });
  const O = S.P.objs, byName = Object.fromEntries(PIECES.map((p) => [p.name, p]));
  // corner labels sit in a band above the canvas, never over the section
  const band = () => { const sr = F.stage.getBoundingClientRect(); if (!sr.height) return; let b = 0; F.stage.querySelectorAll(".corner").forEach((c) => { if (c.textContent.trim()) b = Math.max(b, c.getBoundingClientRect().bottom - sr.top); }); S.setTopBand(b ? b + 6 : 0); fit(); };
  // Reserve the full range of travel, including force arrows. The previous
  // device's pose must not affect the next device's scale.
  const fit = (dur = 1) => { const r = F.stage.getBoundingClientRect(), Hh = Math.max(1, r.height - (+F.stage.dataset.band || 0)), Ww = Math.max(1, r.width), TN = Math.tan(9 * D), ph = Ww < 560;
    const distance=(width,height)=>Math.max(width*Hh/Ww,height)/(2*TN);
    // Look aft at a spoiler, forward at a flap and across the opening in a slot.
    const view = viewKind==="slot" ? { tg: [-.5,.1,-.6], az:-89, el:3, d:distance(10.2,6.2) }
      : tail ? { tg: [-.4,0,-.8], az:-96, el:8, d:distance(7.9,5.9) }
      : viewKind==="spoiler" ? { tg: [-.8,.25,-.4], az:-75, el:12, d:distance(11.5,6.8) }
      : { tg: [ph ? -.6 : -.9,.1,-.4], az:-104, el:9, d:distance(11,7.8) };
    S.setView({...view,fov:18,fixedFrame:true}, dur); };
  const bro = new ResizeObserver(band); bro.observe(F.stage); F.on(() => bro.disconnect());
  // live readout band under the stage: three values, fixed slots so nothing moves
  const rb = h("div", { class: "readout sec-read viz-key" }); const cells = [0, 1, 2].map(() => { const b = h("b", {}, "–"), sp = h("span", {}); rb.append(h("div", {}, b, sp)); return [b, sp]; }); F.stage.after(rb);
  const setR = (i, v, lab) => { if (cells[i][0].textContent !== v) cells[i][0].textContent = v; if (cells[i][1].textContent !== lab) cells[i][1].textContent = lab; };
  // Separate scales. The tick on each bar follows that force on the clean
  // wing at the current angle. No measured coefficients are implied.
  const scales = ["liftV","dragV"].map((key,i)=>{
    const el=s("svg",{width:"82%",height:12,viewBox:"0 0 100 12",preserveAspectRatio:"none","aria-hidden":true},cells[i][0].parentElement);
    s("rect",{x:0,y:4,width:100,height:4,fill:"#293c50"},el);
    const fill=s("rect",{x:0,y:4,height:4,fill:i?"#eff4fc":"#ffbc50"},el);
    const tick=s("rect",{y:1,width:1.5,height:10,fill:"#c6d7eb",stroke:"#0a131e","stroke-width":.6},el);
    return (clean)=>{
      const scale = i ? 76 : 70;
      tick.setAttribute("x",clamp(clean[key]*scale,1,99)-.75);
      fill.setAttribute("width",clamp(st[key]*scale,0,100));
    };
  });
  // ---------- airflow cues (3D, model space) ----------
  const NP = 60, XA = 6.4, XB = -8.6;
  // each streamline = a faint continuous line (so it reads as one line) + bright dashes drifting aft along it
  const mk = (d, z, op, dash = [0.9, 0.55]) => { const color=0x9edff5, base = S.cueLine(NP, { color, width: 1, opacity: op * 0.28 }), dl = S.cueLine(NP, { color, dash, width: 1.5, opacity: op });
    base.obj.material.depthTest = dl.obj.material.depthTest = true;
    return { d, z, el: { set(p) { base.set(p); dl.set(p); } } }; };
  const ups = [0.2, 0.7, 1.45].map((d, i) => mk(d, ZF, [0.75, 0.6, 0.42][i])), los = [-0.24, -0.9].map((d, i) => mk(d, ZF, [0.6, 0.42][i]));
  const back = [0.55].map((d) => mk(d, ZB, 0.22));
  const jetB = S.cueLine(30, { width: 4, opacity: 0.2, color: 0xffad42 }), jetD = S.cueLine(30, { dash: [0.4, 0.26], width: 2, opacity: 1, color: 0xffad42 });
  // slot: a wide glow, a solid core so the path reads as one line, and long bright streaks racing along it (driven in the flow loop)
  const jetS = S.cueLine(30, { dash: [0.6, 0.5], width: 3.6, opacity: 0, color: 0xdbeafe });
  let jetW = 0, jetO = 0; const jet = { set(p) { jetB.set(p); jetD.set(p); jetS.set(p); }, set opacity(o) { jetO = o; jetB.opacity = o * (jetW ? 0.6 : 0.25); jetD.opacity = o; jetS.opacity = jetW ? o : 0; },
    bold(on) { if (on === jetW) return; jetW = on; jetB.obj.material.linewidth = on ? 8 : 4; jetD.obj.material.linewidth = on ? 3.6 : 2; jetD.obj.material.dashed = !on; jetD.obj.material.needsUpdate = true; this.opacity = jetO; } };
  // the slot itself: its two walls (the back of the leading-edge piece and the nose of the wing) traced in the accent
  const gapA = S.cueLine(4, { width: 3, opacity: 0, color: 0x60a5fa }), gapB = S.cueLine(3, { width: 3, opacity: 0, color: 0x60a5fa });
  const outS = S.cueLine(byName.slat.pts.length + 1, { width: 2.2, opacity: 0, color: 0xf2f1ec }), outW = S.cueLine(byName.wingLE.pts.length + 1, { width: 1.6, opacity: 0, color: 0xf2f1ec });   // slot: crisp outlines so the slat and the wing read as two pieces with a channel between
  const gapF = Array.from({ length: 9 }, () => S.cueLine(2, { width: 2.4, opacity: 0, color: 0xffad42 }));   // the channel between the walls, filled with accent rungs
  const tracks = [-2,1.6].map(z=>({z,rail:S.cueLine(2,{color:0xacc4dc,width:2.2,opacity:0})}));
  const eddies = Array.from({ length: 5 }, () => S.cueLine(22, { width: 1.2, opacity: 0.3 }));
  const liftA = S.cueArrow({ color: 0xffad42, width: 3.4, head: 0.38 }), dragA = S.cueArrow({ color: 0xf2f1ec, width: 2.8, head: 0.33 });
  const tabA = S.cueArrow({ color: 0xf2f1ec, width: 3.2, head: 0.36 }), tailA = S.cueArrow({ color: 0xffad42, width: 3.8, head: 0.5 });
  const labels = s("svg",{class:"full lab3d","aria-hidden":true},F.stage);
  const forceLabels = ["Lift","Drag"].map((text,i)=>{
    const el=T(labels,0,0,text,{mono:false,size:13,weight:650,anchor:"middle",fill:i?"#f2f1ec":"#ffce5c"});
    el.setAttribute("stroke","#0f1620");
    el.setAttribute("stroke-width","4");
    el.setAttribute("paint-order","stroke");
    return el;
  });
  let liftTip, dragTip;
  S.setOverlay(()=>{
    const w=F.stage.clientWidth,h=F.stage.clientHeight,top=+F.stage.dataset.band||0;
    if(!w || !h || tail || !liftTip || !dragTip)return;
    const viewBox=`0 0 ${w} ${h}`;
    if(labels.getAttribute("viewBox")!==viewBox)labels.setAttribute("viewBox",viewBox);
    [liftTip,dragTip].forEach((p,i)=>{
      const q=S.project(p);
      const x=clamp(q.x+(i?0:-25),23,w-23).toFixed(1);
      const y=clamp(q.y+(i?-10:9),top+14,h-6).toFixed(1);
      if(forceLabels[i].getAttribute("x")!==x)forceLabels[i].setAttribute("x",x);
      if(forceLabels[i].getAttribute("y")!==y)forceLabels[i].setAttribute("y",y);
    });
  });
  // world outline of a piece under the current pose (mirrors the three.js groups exactly)
  let pose = {}, A = 0;
  const xf = (name, q) => { const pc = byName[name], pv = pc.pivot || [0, 0]; let p = q;
    const own = pose[name]; if (own) { p = rotP(p, own[2], pv); p = [p[0] + own[0], p[1] + own[1]]; }
    if (pc.parent) { const pp = byName[pc.parent], ppv = pp.pivot || [0, 0], po = pose[pc.parent]; if (po) { p = rotP(p, po[2], ppv); p = [p[0] + po[0], p[1] + po[1]]; } }
    return rotP(p, A, QC); };
  let segsW = [];
  const env = (x) => { let lo = Infinity, hi = -Infinity; for (const [a, b] of segsW) if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const y = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); lo = Math.min(lo, y); hi = Math.max(hi, y); } return hi > -Infinity ? [lo, hi] : null; };
  const smooth = (pts, kk = 4) => pts.map((p, i) => { let acc = 0, n = 0; for (let j = -kk; j <= kk; j++) { const q = pts[i + j]; if (q) { const wt = kk + 1 - Math.abs(j); acc += q[1] * wt; n += wt; } } return [p[0], acc / n]; });
  const resample = (pts, n) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const out = [];
    for (let i = 0; i < n; i++) { const t = (L.at(-1) * i) / (n - 1); let j = 1; while (j < L.length - 1 && L[j] < t) j++; const k2 = (t - L[j - 1]) / (L[j] - L[j - 1] || 1); out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k2, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k2]); } return out; };
  let wake = [], st = {};
  // ONE flow state for both the drawing and the text: physics() runs on every frame of the ease (and on every input), and
  // cues() and text() both read st, so the drawn separation and the words always describe the same state. Regimes:
  // attached; separating (trailing-edge separation starting, within 4° of the critical angle, or over a plain flap at a big
  // deflection: drawn faint, never a full wake); spoiled (spoiler panel up); stalled (past the critical angle: full wake).
  function physics() { st = flowState(tail ? null : dev, aoa, k); }
  // Project the attachments and moving air from the same section geometry.
  function cues(now = performance.now()) {
    const cur = tail || dev, vis = SHOW[cur];
    for (const {z,rail} of tracks) {
      const deployed = cur==="fowler" && k>.01;
      if (deployed) {
        const hinge=M([HF,HY]);
        rail.set([[...xf("wingTE",hinge),z],[...xf("flap",hinge),z]]);
      }
      rail.opacity = deployed ? .84 : 0;
    }
    segsW = []; for (const n of vis) { const w = byName[n].pts.map((q) => xf(n, q)); for (let i = 0; i < w.length; i++) segsW.push([w[i], w[(i + 1) % w.length]]); }
    let xLE = -Infinity, xTE = Infinity, pLE = null, pTE = null; for (const [a] of segsW) { if (a[0] > xLE) { xLE = a[0]; pLE = a; } if (a[0] < xTE) { xTE = a[0]; pTE = a; } }
    const Ls = st.liftV || 0.5, dw = tail ? 0 : 0.3 * Ls;
    const sepP = !tail && st.sepU < 0.99 ? xf(vis[0], M([Math.min(1, st.sepU), yAt(FU, Math.min(1, st.sepU))])) : null;
    const eLE = env(xLE - 0.03), yLE = up0 => (up0 && eLE ? Math.max(pLE[1], eLE[1]) : pLE[1]), lp = !tail && (dev === "slot" || dev === "slat");   // the nose height the lines bend over: the top of the nose, so a drooped slat does not leave a step
    const line = (d) => { const pts = []; const up = d > 0, h0 = d + (up ? 0.15 : -0.1);
      for (let i = 0; i < NP; i++) { const x = XA - ((XA - XB) * i) / (NP - 1); let y;
        const e = env(x);
        if (x > xLE) y = h0 + (yLE(up) + d * 0.9 - h0) * Math.exp(-(x - xLE) / 2.2);
        else if (e && x > xTE) y = (up ? e[1] : e[0]) + d;
        else y = pTE[1] + d + (h0 - dw - pTE[1] - d) * (1 - Math.exp(-(xTE - x) / 3.2));
        if (sepP && up && x < sepP[0]) { const wd = st.str * Math.exp(-d / 1.5), det = sepP[1] + d * (1 + 0.5 * st.str) + 0.3 * st.str * (1 - Math.exp(-(sepP[0] - x) / 1.4)), fade = Math.exp(-Math.max(0, xTE - 1.5 - x) / 5);
          y = Math.max(y, y + (det - y) * wd * fade); }
        pts.push([x, y]); }
      return smooth(pts, lp && up ? 7 : 4); };
    const upLine = line(ups[0].d), loLine = line(los[0].d), up2 = line(ups[1].d); ups.forEach((l) => l.el.set(line(l.d).map(([x, y]) => [x, y, l.z]))); los.forEach((l) => l.el.set(line(l.d).map(([x, y]) => [x, y, l.z])));
    back.forEach((l) => l.el.set(line(l.d).map(([x, y]) => [x, y, l.z])));
    // wake regions for eddies: behind the separation point, and behind a lowered split flap
    wake = [];
    if (sepP && st.str > 0.05) { const top = line(ups[0].d); wake.push({ x0: sepP[0], x1: xTE - 2.2, str: st.str, top: (x) => { const i = clamp(Math.round(((XA - x) / (XA - XB)) * (NP - 1)), 0, NP - 1); return top[i][1]; }, bot: (x) => { const e = env(x); return e ? e[1] : pTE[1]; } }); }
    if (dev === "split" && !tail && k > 0.25) { const tip = xf("plate", M([1, yAt(FL, 1)])), wte = xf("wing", M([1, yAt(FL, 1)])); wake.push({ x0: wte[0] + 0.6, x1: tip[0] - 2.4, str: clamp((k - 0.25) * 1.6, 0, 1), top: () => wte[1] + 0.05, bot: () => tip[1] + 0.05 }); }
    eddyDraw(now);
    // what the drawing shows, for the consistency test: a full wake = stalled; a spoiler panel up = spoiled; any separation point = separating
    const mainStr = sepP && wake.length ? wake[0].str : 0, panel = dev === "spoiler" && Math.abs((pose.spoiler || [0, 0, 0])[2]) > 4 * D;
    F.root.dataset.flowDrawn = tail ? "tail" : mainStr >= 0.9 ? "stalled" : panel && sepP ? "spoiled" : sepP ? "separating" : "attached";
    // the teaching flow: through a slot, a slat gap or a slotted flap's gap
    let jp = null;
    const lePiece = !tail && (dev === "slot" || (dev === "slat" && k > 0.25));
    if (lePiece) { const z = ZF - 0.06, wall = (name, uv) => uv.map((q) => [...xf(name, M(q)), z]);
      gapA.set(wall("slat", WALL_S));
      gapB.set(wall("wingLE", WALL_W));
      const wa = resample(wall("slat", WALL_S).map((q) => q.slice(0, 2)), gapF.length + 2).slice(1, -1), wb = resample(wall("wingLE", WALL_W).map((q) => q.slice(0, 2)).reverse(), gapF.length + 2).slice(1, -1);
      const ol = (n) => { const w = byName[n].pts.map((q) => [...xf(n, q), z + 0.01]); return [...w, w[0]]; };
      if (dev === "slot") { outS.set(ol("slat")); outW.set(ol("wingLE")); outS.opacity = 0.95; outW.opacity = 0.7; } else outS.opacity = outW.opacity = 0;
      gapF.forEach((g, i) => { g.set([[...wa[i], z - 0.01], [...wb[i], z - 0.01]]); g.opacity = 0.45; });
      gapA.opacity = gapB.opacity = 1; } else { gapA.opacity = gapB.opacity = 0; outS.opacity = outW.opacity = 0; gapF.forEach((g) => (g.opacity = 0)); }
    jet.bold(lePiece && dev === "slot");
    if (lePiece) {   // through the gap: in at the mouth between the two lower edges, out between the two upper edges, then along the top
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], inn = mid(xf("slat", M([0.045, yAt(FL, 0.045)])), xf("wingLE", M([0.055, yAt(FL, 0.055)]))), out = mid(xf("slat", M([0.105, yAt(FU, 0.105)])), xf("wingLE", M([0.12, yAt(FU, 0.12)])));
      const dx = out[0] - inn[0], dy = out[1] - inn[1], n = Math.hypot(dx, dy) || 1;
      jp = [[inn[0] + 0.9, inn[1] - 1.2], [inn[0] + 0.3, inn[1] - 0.55], [inn[0] - dx / n * 0.15, inn[1] - dy / n * 0.15], inn, mid(xf("slat", M([0.085, 0.03])), xf("wingLE", M([0.07, 0.004]))), out, xf("wingLE", M([0.2, yAt(FU, 0.2) + 0.03])), xf("wingLE", M([0.4, yAt(FU, 0.4) + 0.035])), xf("wingLE", M([0.62, yAt(FU, 0.62) + 0.04])), ...(dev === "slot" ? [xf("wingLE", M([0.85, yAt(FU, 0.85) + 0.035]))] : [])]; }
    if (!tail && dev === "slotted" && k > 0.15) { const mt = xf("wingTE", M([HF, yAt(FU, HF)])), fn = xf("flap", M([HF, (yAt(FU, HF) + yAt(FL, HF)) / 2]));
      jp = [xf("wingTE", M([0.55, yAt(FL, 0.55) - 0.05])), xf("wingTE", M([0.7, yAt(FL, 0.7) - 0.025])), [(mt[0] + fn[0]) / 2, (mt[1] + fn[1]) / 2 - 0.02], xf("flap", M([0.84, yAt(FU, 0.84) + 0.03])), xf("flap", M([0.94, yAt(FU, 0.94) + 0.03])), xf("flap", M([1.06, yAt(FU, 1) + 0.03])), xf("flap", M([1.25, yAt(FU, 1) + 0.03]))]; }
    if (jp) { const sp = []; for (let i = 0; i + 1 < jp.length; i++) for (let t = 0; t < 1; t += 0.1) { const a = jp[Math.max(0, i - 1)], b = jp[i], c = jp[i + 1], d2 = jp[Math.min(jp.length - 1, i + 2)], t2 = t * t, t3 = t2 * t;   // Catmull-Rom
        sp.push([0, 1].map((j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d2[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d2[j]) * t3))); }
      sp.push(jp.at(-1)); let rs = resample(sp, 30); for (let pass = 0; pass < 4; pass++) rs = rs.map((q, i) => (i === 0 || i === rs.length - 1 ? q : [(rs[i - 1][0] + 2 * q[0] + rs[i + 1][0]) / 4, (rs[i - 1][1] + 2 * q[1] + rs[i + 1][1]) / 4]));   // calm the bends
      jet.set(resample(rs, 30).map(([x, y]) => [x, y, ZF - 0.05])); jet.opacity = 0.95; } else jet.opacity = 0;
    // forces
    if (!tail) { const sp2 = dev === "spoiler" && k > 0.05, lv = dev === "slot" || dev === "slat", q = rotP([QC[0] - (sp2 ? CH * 0.57 : lv ? CH * 0.22 : 0), QC[1] + CH * (lv ? 0.075 : 0.09)], A, QC), L1 = .5 + 1.23 * st.liftV, y0 = q[1] + (sp2 ? 0.95 : lv ? 0.3 : 0.55), zl = ZF;   // with a spoiler up, the (small) lift arrow stands behind the panel, never on it
      liftTip=[q[0],y0+L1,zl];
      liftA.set([q[0], y0, zl], liftTip); liftA.opacity = 1;
      const L2 = Math.min(2.5, 0.3 + 1.5 * st.dragV + 1.1 * Math.max(0, st.gain[1]));
      dragTip=[xTE-0.35-L2,pTE[1],ZF];
      dragA.set([xTE - 0.35, pTE[1], ZF], dragTip); dragA.opacity = 1; tabA.opacity = 0; tailA.opacity = 0; }
    else {
      liftA.opacity = 0; dragA.opacity = 0;
      const {tab, surface: sn, surfaceAngle: sAng, x, y, length, opacity} = tabCue(cur, k, pose);
      const mid = xf(tab, M([0.95, 0]));
      if (opacity) tabA.set([mid[0] - x * (length + 0.15), mid[1] - y * (length + 0.15), ZF],
        [mid[0] - x * 0.15, mid[1] - y * 0.15, ZF]);
      tabA.opacity = opacity;
      const dir = sAng < 0 ? -1 : 1, L3 = 0.4 + 1.6 * Math.min(1, Math.abs(sAng) / (15 * D)), c = xf(sn, M([cur === "anti" ? 0.5 : 0.72, 0]));
      tailA.set([c[0], c[1] + dir * 0.35, ZF], [c[0], c[1] + dir * (0.35 + L3), ZF]); tailA.opacity = clamp(Math.abs(sAng) / (4 * D), 0, 1); }
  }
  // eddies: slow open loops rolling aft in a wake region; top moves aft, so they turn with the flow above them
  function eddyDraw(now) { const ph = reduced() ? 0 : now / 1000; let e = 0;
    for (const w of wake) { const n = w === wake[0] ? 3 : 2, L = w.x0 - w.x1; if (L <= 0.2) continue;
      for (let j = 0; j < n && e < eddies.length; j++, e++) { const s0 = ((j + 0.5) / n + ph * 0.07) % 1, x = w.x0 - s0 * L, top = w.top(x), bot = w.bot(x), gap = Math.max(0, top - bot);
        const fade = Math.sin(Math.PI * s0) ** 0.8, r = Math.min(0.55, gap * 0.36) * (0.55 + 0.45 * fade), cy = bot + gap * 0.5, th0 = ph * 2.2 + j * 1.9;
        const pts = Array.from({ length: 22 }, (_, i) => { const u = i / 21, th = th0 + u * 4.2, rr = r * (0.25 + 0.75 * u); return [x + rr * 1.35 * Math.cos(th), cy + rr * Math.sin(th), ZF]; });   // an open spiral, stretched along the flow
        eddies[e].set(pts); eddies[e].opacity = 0.34 * w.str * fade; } }
    for (; e < eddies.length; e++) eddies[e].opacity = 0; }
  // ---------- state -> scene ----------
  function apply() { const cur = tail || dev, vis = new Set(SHOW[cur]); pose = poseOf(cur, cur === "slot" ? 1 : k); A = tail ? 0 : aoa * D;
    for (const pc of PIECES) { const o = O[pc.name]; o.visible = vis.has(pc.name); if (!o.visible) continue; const pv = pc.pivot || [0, 0], par = pc.parent ? byName[pc.parent].pivot || [0, 0] : [0, 0], p = pose[pc.name] || [0, 0, 0];
      o.position.set(pv[0] - par[0] + p[0], pv[1] - par[1] + p[1], 0); o.rotation.z = p[2]; }
    S.P.root.rotation.z = 0; aoaG(); physics(); cues(); text(); S.kick(); }
  // the wing (not the tail) pitches to the angle of attack about its quarter chord: rotate the top-level pieces
  function aoaG() { for (const pc of PIECES) if (!pc.parent) { const o = O[pc.name]; if (!o.visible) continue; const pv = pc.pivot || [0, 0], p = pose[pc.name] || [0, 0, 0], w = rotP([pv[0] + p[0], pv[1] + p[1]], A, QC); o.position.set(w[0], w[1], 0); o.rotation.z = p[2] + A; } }
  let lastCap = "";
  function text() { const cur = tail || dev;
    if (tail) {
      const Tl = TAIL[tail];
      setR(0, k<.03?"neutral":tail==="anti"?"heavier":tail==="trim"?"relieved":"lighter","effort");
      setR(1, k<.03?"neutral":tail==="anti"?"same":"opposite","tab motion");
      setR(2, `${Math.round(k * 100)}%`, tail === "trim" ? "trim" : "input");
      const key = "t" + tail; if (key !== lastCap) { lastCap = key; F.caption(Tl.say[0], Tl.say[1]); } return; }
    // Relative to the clean section at this angle, rather than a fixed 6°
    // section. The sketch has no measured lift or drag coefficients.
    const Wd = WING[dev];
    const clean = flowState("plain",aoa,0);
    for (const update of scales) update(clean);
    // Slots and slats mostly help by delaying the stall, so compare totals.
    const [lift,drag] = dev === "slot" || dev === "slat" ? [(st.liftV-clean.liftV)/.6,(st.dragV-clean.dragV)/.6] : st.gain;
    setR(0,grade(lift),"lift");
    setR(1,grade(drag,.6),"drag");
    setR(2, st.regime, "top flow");
    const say = dev!=="slot" && k===0 && tgt===0 && !st.stalled && !st.nearStall
      ? [Wd.name+" · retracted","At zero deflection the wing keeps its clean shape. Move the Deflection slider to see "+extend[dev]+"."]
      : st.stalled ? ["Stalled", dev === "slot" || dev === "slat" ? "Even with the leading-edge device, past the critical angle of attack it stalls." : "Past the critical angle of attack. Try a slot or slat: they delay the stall."]
      : st.nearStall && dev !== "spoiler" ? ["Close to the stall", (dev === "slot" || dev === "slat" ? "The slot is holding the flow on, but it is starting to separate near the trailing edge." : "The flow is starting to separate near the trailing edge.") + " A little more angle of attack and the wing stalls."] : Wd.say;
    F.root.dataset.flowText = st.regime;
    const key = say[0] + say[1]; if (key !== lastCap) { lastCap = key; F.caption(say[0], say[1]); } }
  // ---------- controls: every row stays in place; rows that do not apply are disabled, not hidden ----------
  const r0 = row(F.ctrl, "Wing"); const wc = chips(r0, Object.entries(WING).map(([kk, v]) => [kk, v.name]), dev, (kk) => { if (!kk) return; pick(kk, null); }, { label: "Wing" });
  const r1 = row(F.ctrl, "Tail"); const tc = chips(r1, Object.entries(TAIL).map(([kk, v]) => [kk, v.name]), null, (kk) => { if (!kk) return; pick(null, kk); }, { label: "Tail" });
  const r2 = row(F.ctrl, "Move"); const sd = slider(r2, { label: "Deflection", min: 0, max: 100, value: tgt * 100, fmt: (x) => dev==="slot" ? "Fixed" : x + "%", oninput: (x) => { tgt = x / 100; go(); } });
  const ra = row(F.ctrl, "Wing angle"); const sa = slider(ra, { label: "Angle of attack", min: 0, max: 26, value: aoa, fmt: (x) => tail ? "—" : x + "°", oninput: (x) => { aoaT = x; go(); } });
  function pick(d, t) { dev = d; tail = t;
    labels.style.display=t?"none":"";
    for (const scale of rb.querySelectorAll("svg")) scale.style.display=t?"none":"";
    rb.classList.toggle("tail",!!t);
    F.corner("tl",t ? "Control feel" : "Vs clean wing");
    F.corner("tr",t ? TAIL[t].name : WING[d].name);
    F.explain(t
      ? "Compare balance and antiservo tabs. Watch each tab move relative to the trailing edge. White shows the change in force from moving the tab. Gold shows the change in tail force. <span class=\"src\">PHAK 6 · Illustrative movement</span>"
      : "Each tick marks the clean wing at the same angle and speed. Compare Plain and Fowler at the same deflection. Then try 18° and switch from a plain flap to a fixed slot. <span class=\"src\">PHAK 6 · Illustrative trends. Actual stall angles depend on the wing.</span>");
    wc.set(d); tc.set(t); sa.input.disabled = !!t; ra.classList.toggle("off", !!t); sd.input.disabled = d === "slot"; r2.classList.toggle("off", d === "slot");
    sd.set(sd.value,false); sa.set(sa.value,false);
    const was=viewKind;
    viewKind=t?"tail":d==="slot"||d==="slat"?"slot":d==="spoiler"?"spoiler":"flap";
    k=0;
    const fl=[...FOCUS[t || d], ...(ALSO[t] || [])];
    if (first) { S.highlight(fl); first=false; } else S.focus(fl);
    if (was!==viewKind) fit(was?850:1);
    apply(); go();
  }
  // motion: deflection and angle of attack ease to their targets, then the surfaces stop (the airflow keeps drifting on screen)
  let last = 0, running = false;
  const tick = (now) => { const dt = Math.min(0.064, (now - (last || now)) / 1000); last = now; let busy = false;
    const dk = tgt - k; if (Math.abs(dk) < 0.003) k = tgt; else { k += dk * Math.min(1, dt * 4); busy = true; }
    const da = aoaT - aoa; if (Math.abs(da) < 0.05) aoa = aoaT; else { aoa += da * Math.min(1, dt * 5); busy = true; }
    apply(); if (!busy) { running = false; last = 0; S.animate(null); } };
  function go() { if (reduced()) { k = tgt; aoa = aoaT; apply(); return; } if (!running) { running = true; last = 0; S.animate(tick); } }
  S.setFlow(true, (now) => { if (wake.length) eddyDraw(now); if (jetW && !reduced()) jetS.obj.material.dashOffset = -((now / 420) % 1000) * 1.15; });
  band(); fit(1);
  if (Object.hasOwn(TAIL,device)) pick(null,device);
  else pick(Object.hasOwn(WING,device) ? device : "plain", null);
  return { destroy() { S.destroy(); F.destroy(); } };
}
