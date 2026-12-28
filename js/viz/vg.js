// V-g diagram for the 172S, flaps up. Drag the dot (or use the sliders) through airspeed and load factor and see which
// region you are in: stall, normal, caution (smooth air only), or beyond the structural limit.
// Facts, 172S POH Sec 2 + Sec 5: limit load factors flaps up normal +3.8/-1.52 (2,550 lb), utility +4.4/-1.76 (2,200 lb);
// KCAS: VNE 160, VNO 126, VA 102 at 2,550, 95 at 2,200, 88 at 1,900; stall flaps up, 2,550 lb, aft CG, wings level 53 KCAS.
// Illustrative envelope only. Negative CLmax and the return to zero at VNE are hypothetical.
// Positive stall line n = (V/Vs)^2 with Vs scaled by sqrt(weight/2,550) (PHAK 5: stall speed rises with the square root
// of load factor). The negative stall line is not published for the 172S, so it is drawn as a shape with no number.
import { slider, chips, row } from "./base.js?v=0e62e41bda";
import { h } from "../core/util.js?v=0e62e41bda";
import { pxScene, T, L, P, C, R, INK, GRAY, DIM, ACC, r1 } from "./kit.js?v=0e62e41bda";
import { COL } from "./dial.js?v=0e62e41bda";
const VNE = 160, VNO = 126, VA = { 2550: 102, 2200: 95, 1900: 88 }, VAI = { 2550: 105, 2200: 98, 1900: 90 }, VS = 53;
const CAT = { normal: { up: 3.8, dn: -1.52, w: ["2550", "2200", "1900"] }, utility: { up: 4.4, dn: -1.76, w: ["2200", "1900"] } };
const VMAX = 175, NMIN = -2.5, NMAX = 5.6;
// pure: which region is (v, n) in
export function region(v, n, cat = "normal", wt = 2550) {
  const C0 = CAT[cat], vs = VS * Math.sqrt(wt / 2550), sPos = (v / vs) ** 2, sNeg = -((v / (vs * 1.35)) ** 2);
  const negLim = v <= VNO ? C0.dn : C0.dn * (VNE - v) / (VNE - VNO);
  if (v > VNE) return "vne";
  if (n > 0 && n > sPos && sPos < C0.up) return "stall";
  if (n < 0 && n < sNeg && sNeg > C0.dn) return "stall";
  if (n > C0.up || n < negLim) return "over";
  return v > VNO ? "caution" : "normal";
}
const SAY = {
  normal: ["Within this model", "This point fits inside the simplified boundaries. Check actual loading and maneuver restrictions separately."],
  caution: ["Caution range", "Here even a small change in angle of attack can add a large load. Smooth air only, with caution."],
  stall: ["Beyond the stall boundary", "At this speed, the wing would stall before reaching the requested load."],
  over: ["Beyond the load limit", "The load exceeds the structural limit shown. Damage is possible."],
  vne: ["Above VNE", "Airspeed exceeds the red line. Flutter or structural failure is possible."],
};
export function mount(host, {draft = {}, initial, embedded} = {}) {
  let cat = draft.cat === "utility" ? "utility" : "normal";
  let wt = +draft.wt || initial?.weight || 2550, v = draft.v ?? 110, n = draft.n ?? 1;
  let explanationFor = "", release = null;
  const S = pxScene(host, { cls: "xtall vg", corners: { tl: "V-g diagram · flaps up", tr: "POH 2 · PHAK 5" } }, draw);
  // A short dialog still needs room for every tick below the utility limit.
  if (embedded) S.F.stage.style.minHeight = "320px";
  const status = h("output", {class:"viz-key vg-status","aria-live":"polite"});
  S.F.stage.after(status);
  const r0 = row(S.F.ctrl, "Category"); const catC = chips(r0, [["normal", "Normal"], ["utility", "Utility"]], cat, (k) => { cat = k || "normal"; catC.set(cat); if (!CAT[cat].w.includes(String(wt))) wt = 2200; wC.enable(CAT[cat].w); wC.set(String(wt)); pre.set(null); upd(); }, { label: "Category" });
  const r1w = row(S.F.ctrl, "Weight"); const wC = chips(r1w, CAT.normal.w.map((w) => [w, Number(w).toLocaleString("en-US") + " lb"]), String(wt), (k) => { if (k) wt = +k; wC.set(String(wt)); pre.set(null); upd(); }, { label: "Weight" });
  const r2 = row(S.F.ctrl, "Fly"); const sv = slider(r2, { label: "Airspeed", min: 30, max: VMAX, value: v, fmt: (x) => x + " KCAS", oninput: (x) => { v = x; upd(false); } });
  const sn = slider(r2, { label: "Load factor", min: -2.4, max: 5, step: 0.1, value: n, fmt: (x) => (x > 0 ? "+" : "") + x.toFixed(1) + " g", oninput: (x) => { n = x; upd(false); } });
  const r3 = row(S.F.ctrl, "Try"); const pre = chips(r3, [["cruise", "Cruise, 1 g"], ["bank", "60° level turn"], ["va", "At VA"], ["fast", "Beyond limit"], ["gust", "Yellow arc gust"]], draft.preset ?? initial?.preset ?? null, applyPreset, { label: "Try", toggle: true });
  function applyPreset(k) {
    const lim = CAT[cat].up, P0 = { cruise: [110, 1], bank: [95, 2], va: [VA[wt], 1], fast: [VNO, Math.min(5, lim + 0.8)], gust: [145, lim + 0.4] }[k]; if (!P0) return; [v, n] = P0; sv.set(v, false); sn.set(Math.round(n * 10) / 10, false); upd();
  }
  function upd(syncS = true) { if (syncS) { sv.set(v, false); sn.set(Math.round(n * 10) / 10, false); } if (!syncS) pre.set(null); S.redraw(); }
  function draw(g, W, H, top) {
    const ph = S.phone, x0 = ph ? 40 : 54, x1 = W - (ph ? 14 : 24), y0 = top + (ph ? 36 : 22), y1 = H - 30, C0 = CAT[cat], vs = VS * Math.sqrt(wt / 2550);
    const X = (s) => x0 + (s / VMAX) * (x1 - x0), Y = (m) => y1 - ((m - NMIN) / (NMAX - NMIN)) * (y1 - y0);
    const vc = vs * Math.sqrt(C0.up), vcn = vs * 1.35 * Math.sqrt(-C0.dn), reg = region(v, n, cat, wt);
    // grid + axes
    for (let m = -2; m <= 5; m++) { L(g, x0, Y(m), x1, Y(m), { stroke: m === 0 ? GRAY : "rgba(242,241,236,.08)", w: m === 0 ? 1.2 : 1 }); T(g, x0 - 6, Y(m) + 4, (m > 0 ? "+" : "") + m, { size: 11, anchor: "end", fill: m === 1 ? INK : DIM }); }
    for (let s = 40; s <= 160; s += 40) T(g, X(s), y1 + 16, String(s), { size: 11, anchor: "middle", fill: DIM });
    T(g, x0, y1 + 16, "KCAS", { size: 11, anchor: "start", fill: GRAY }); T(g, x0 - 6, y0 - 10, "g", { size: 11, anchor: "end", fill: GRAY });
    // envelope polygon
    const pts = []; for (let s = 0; s <= vc; s += 2) pts.push([s, (s / vs) ** 2]); pts.push([vc, C0.up], [VNE, C0.up], [VNE, 0], [VNO, C0.dn], [vcn, C0.dn]);
    for (let s = vcn; s >= 0; s -= 2) pts.push([s, -((s / (vs * 1.35)) ** 2)]);
    const poly = "M" + pts.map(([a, b]) => r1(X(a)) + "," + r1(Y(b))).join(" L") + " Z";
    P(g, poly, { fill: reg === "normal" ? "rgba(110,173,232,.14)" : "rgba(137,186,232,.06)", stroke: "none" });
    P(g, `M${X(VNO)},${Y(C0.up)} L${X(VNE)},${Y(C0.up)} L${X(VNE)},${Y(0)} L${X(VNO)},${Y(C0.dn)} Z`, { fill: reg === "caution" ? "rgba(217,178,58,.28)" : "rgba(217,178,58,.1)", stroke: "none" });
    const posS = pts.filter(([a, b]) => b > 0 && a <= vc).map(([a, b]) => r1(X(a)) + "," + r1(Y(b))).join(" L");
    P(g, "M" + posS, { stroke: reg === "stall" && n > 0 ? ACC : INK, w: 2 });
    let negS = ""; for (let s = 0; s <= vcn; s += 2) negS += (negS ? " L" : "M") + r1(X(s)) + "," + r1(Y(-((s / (vs * 1.35)) ** 2)));
    P(g, negS, { stroke: reg === "stall" && n < 0 ? ACC : GRAY, w: 1.5, dash: "5 4" });
    const ov = reg === "over"; L(g, X(vc), Y(C0.up), X(VNE), Y(C0.up), { stroke: ov && n > 0 ? ACC : INK, w: 2 });
    P(g, `M${X(vcn)},${Y(C0.dn)} L${X(VNO)},${Y(C0.dn)} L${X(VNE)},${Y(0)}`, { stroke: ov && n < 0 ? ACC : INK, w: 2 });
    L(g, X(VNE), Y(C0.up), X(VNE), Y(0), { stroke: COL.red, w: 3 });
    // speed lines, labels in a row above the plot
    const lines = [["VA", VA[wt], ACC], ["VNO", VNO, COL.yellow], ["VNE", VNE, COL.red]];
    lines.forEach(([k, s, c], i) => { const ly = y0 - 8 - (ph && i === 1 ? 14 : 0); L(g, X(s), ly + 4, X(s), y1, { stroke: c, w: 1, dash: "3 4", op: 0.8 }); T(g, X(s) + (i === 2 ? 2 : 0), ly, k + " " + s, { size: 11, anchor: i === 2 ? "end" : "middle", fill: c }); });
    // the dot
    const dx = X(Math.min(VMAX, Math.max(0, v))), dy = Y(Math.min(NMAX, Math.max(NMIN, n)));
    const signal = ["over", "vne", "stall"].includes(reg) ? "#ff907d" : ACC;
    L(g, x0, dy, dx, dy, {stroke:signal,w:1,op:.55,dash:"3 4"});
    L(g, dx, dy, dx, y1, {stroke:signal,w:1,op:.55,dash:"3 4"});
    // Leave the high-speed side clear for the gust point. Keep the limits
    // level with their lines, and move a caption only if dragged over.
    const caption=(x,y,text,color)=>{
      const t=T(g,x,y,text,{size:11,anchor:"end",fill:color});
      t.setAttribute("stroke","#101925");
      t.setAttribute("stroke-width","3");
      t.setAttribute("paint-order","stroke");
    };
    for (const [corner,limit] of [[vc,C0.up],[vcn,C0.dn]]) {
      const x=X(corner)-16, y=Y(limit), text=(limit>0?"+":"")+limit+" g";
      if (Math.abs(dy-y)<20 && dx<x+14 && dx>x-69) {
        caption(X(limit>0?VNE:VNO)-6,y+(limit>0?-8:16),text,INK);
      } else {
        L(g,x+4,y,X(corner),y,{stroke:INK,w:1,op:.7,dash:"3 2"});
        caption(x,y+4,text,INK);
      }
    }
    const sx=X(vc*.55), sy=Y((vc*.55/vs)**2)-10;
    caption(sx,Math.abs(dy-sy)<23&&dx<sx+14?sy-25:sy,"stall",GRAY);
    C(g, dx, dy, 10, { fill:"#101925",stroke:signal,sw:1.5 });
    C(g, dx, dy, 5, { fill:signal });
    S.el.setAttribute("aria-label", `V-g diagram, ${v} KCAS, ${n.toFixed(1)} g. ${SAY[reg][0]}. Use the airspeed and load factor sliders to move the point.`);
    const atRed=v===VNE&&reg==="caution";
    const title=atRed?"At VNE · red line":SAY[reg][0];
    if (status.textContent!==title) {
      status.textContent = title;
      status.dataset.region = reg;
    }
    // The two native range controls are the keyboard equivalent of dragging.
    const grab = C(g, dx, dy, 24, { fill:"transparent" });
    grab.style.touchAction = "none"; grab.style.cursor = "grab"; grab.setAttribute("class","pad");
    const toVN = (e) => { const b = S.el.getBoundingClientRect(), px = ((e.clientX - b.left) / b.width) * W, py = ((e.clientY - b.top) / b.height) * H;
      v = Math.round(Math.min(VMAX, Math.max(30, ((px - x0) / (x1 - x0)) * VMAX))); n = Math.round(Math.min(5, Math.max(-2.4, NMIN + ((y1 - py) / (y1 - y0)) * (NMAX - NMIN))) * 10) / 10; };
    const move = e => { toVN(e); pre.set(null); upd(); };
    grab.addEventListener("pointerdown", e => {
      e.preventDefault();
      release?.();
      const pointer = e.pointerId;
      const drag = ev => { if (ev.pointerId === pointer) move(ev); };
      const end = ev => { if (ev.pointerId === pointer) release?.(); };
      release = () => {
        window.removeEventListener("pointermove",drag);
        window.removeEventListener("pointerup",end);
        window.removeEventListener("pointercancel",end);
        release = null;
      };
      window.addEventListener("pointermove",drag);
      window.addEventListener("pointerup",end);
      window.addEventListener("pointercancel",end);
    });
    const bg = R(g, x0, y0, x1 - x0, y1 - y0, { fill:"transparent" });
    g.insertBefore(bg, grab);
    bg.addEventListener("click", move);
    const what={
      bank:"In a coordinated, level turn at 60°, only half of the lift acts upward. To hold altitude the wing must supply twice the weight.",
      va:`Published VA at ${wt.toLocaleString("en-US")} lb is ${VAI[wt]} KIAS (${VA[wt]} KCAS). Raise the load to see which boundary comes first in this model.`,
      fast:"At VNO, the wing can produce more lift than the structure is rated to carry. A structural limit can come before a stall.",
      gust:"A gust changes the angle of attack. At this high speed, a small change can add enough lift to overload the airframe."
    };
    S.F.caption(null, atRed?"This is the never-exceed speed. Any increase puts the airplane beyond the red line.":what[pre.value]||SAY[reg][1]);
    if (explanationFor === cat + wt) return;
    explanationFor = cat + wt;
    S.F.explain(`<p><b>${cat === "normal" ? "Normal" : "Utility"} category · ${wt.toLocaleString("en-US")} lb</b></p>
      <p>The example uses +${C0.up} g and ${C0.dn} g with flaps up. The positive flaps-down limit is +3 g. ${cat==="normal"?"Intentional spins are prohibited.":"Utility loading also requires an empty rear seat, no baggage and the correct CG."}</p>
      <p>The chart uses KCAS. On the indicator, VA is ${VAI[wt]} KIAS at this weight, VNO is 129 KIAS and VNE is 163 KIAS. Repeated, reversed or combined control inputs can overload the airplane even below VA.</p>
      <details><summary>How the curves are drawn</summary><p>Load factor is lift divided by weight. At maximum lift coefficient it varies with the square of calibrated airspeed in this model. The positive curve starts from an example 53 KCAS stall at 1 g and 2,550 lb. It scales with weight. Its corner is approximate. Always use published VA. The negative boundary is illustrative. This is a teaching diagram only. <span class="src">C172S POH 2, 5 · PHAK 5</span></p></details>`);
  }
  wC.enable(CAT[cat].w);
  S.F.on(() => {
    release?.();
    Object.assign(draft, {cat,wt,v,n,preset:pre.value});
  });
  if (initial?.preset && draft.v == null) applyPreset(initial.preset);
  else upd();
  return { destroy: () => S.F.destroy() };
}
