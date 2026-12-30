// Trim and flaps on ONE 3D stage. Trim: the wheel moves only the tab; in flight the chain plays out in order on the
// real airplane (tab -> air pushes the tab -> elevator swings opposite -> tail force -> airplane pitches). Flaps: the
// same stage slides along the right side, square to the fuselage, to frame the right wing and flap (both modes use a fixed right rear 3/4 view from slightly above)
// while the flap, the 3D airflow lines over and under that wing and the 3D lift/drag arrows (scene objects, so they stay attached when orbiting) show the camber change. Title and chain sit in their own bands above and
// below the stage, never over the model. PHAK Ch 6 · AFH Ch 9 · POH Sec 2, 7.
import { h, clamp, reduced } from "../core/util.js?v=352907c997";
const D = Math.PI / 180, ACC = "#ffad42", INK = "#F2F1EC";
const TAB_MAX = 35, ELEV_MAX = 25, PITCH_MAX = 2.5;          // degrees, exaggerated for clarity
const HX = -16.4, Y0 = 4.62, EL = 0.92, TL = 0.44, ZF = 1.75, SLE = -14.33;  // elevator hinge, chord to the tab hinge, tab chord, span station of the cues, stabilizer leading edge at that station (ft, model space)
// right-wing section used for the flaps cues (matches c172-model.js at ~7 ft out): leading edge, flap hinge, chord line height,
// flap chord, upper/lower thickness, and the span station of the cues (flaps run 2.0-9.4 ft out)
const WLE = 1.6, WXH = -2.41, WY = 6.79, WCF = 1.34, WTU = 0.37, WTL = 0.25, ZS = 7.25;
const nn = (u) => { const N = (q) => 0.2969 * Math.sqrt(q) - 0.126 * q - 0.3516 * q * q + 0.2843 * q ** 3 - 0.1015 * q ** 4; return u <= 0 || u >= 1 ? 0 : N(u) / N(0.3); };
const s5 = (k) => k * k * k * (k * (k * 6 - 15) + 10);
// AFH Ch 9 / Ch 12: up to about 15 deg flaps mostly add lift; beyond that, mostly drag. Shapes for the arrow lengths only.
const liftK = (f) => (1 - Math.exp(-f / 9)) / (1 - Math.exp(-30 / 9)), dragK = (f) => Math.pow(Math.max(0, f) / 30, 2.2);
export function trimFlaps(F, S, { wheel, initial }) {
  const phone = () => F.stage.getBoundingClientRect().width < 560;
  // Both modes default to a right rear 3/4 view (camera swung about 20 deg aft of square, a few degrees above), so the
  // surfaces read as surfaces while the airflow still runs across the screen. Both modes share one azimuth, so switching only slides.
  // w = feet of airplane to fit across the stage; the distance follows from the lens and the stage shape.
  // w x h = feet of airplane to fit around (cx, cy); reserve = stage pixels kept clear on the left for the trim wheel.
  const FOV = 6, TN = Math.tan((FOV / 2) * D);
  // az 90 = square to the right side; larger az swings the camera toward the tail (right rear 3/4, like the orbited reference views)
  const side = (cx, cy, [w, h], [wp, hp], { reserve = 0, cz = 1.0, el = 3, az = 90 } = {}) => { const r = F.stage.getBoundingClientRect(), W = Math.max(1, r.width - reserve), H = Math.max(1, r.height), ph = phone();
    const ww = ph ? wp : w, hh = ph ? hp : h, d = Math.max(ww / (2 * TN * (W / H)), hh / (2 * TN)), ftPx = (2 * TN * d) / H, sh = (reserve / 2) * ftPx, rx = Math.sin(az * D), rz = -Math.cos(az * D);
    return { tg: [cx - sh * rx, cy, cz - sh * rz], az, el, fov: FOV, d, fixedFrame: true }; };   // slide the target against screen-right to leave the wheel gap
  const wheelPx = () => (phone() ? 92 : 124);
  const AZ = 110;   // right rear 3/4: about 20 deg from square toward the tail
  const VIEW = { trim: () => side(-16.2, 4.75, [6.0, 4.6], [4.6, 4.9], { reserve: wheelPx(), cz: ZF, el: 6, az: AZ }),
    flaps: () => side(-2.0, 7.9, [12.7, 6.3], [12.6, 6.3], { cz: ZS, el: 4, az: AZ }) };
  F.root.classList.add("tf","tf-lesson");
  // bands: big title above the stage, the step chain below it
  const title = h("div", { class: "tf-title" }), chain = h("p", { class: "tf-chain", "aria-live": "polite" });
  const tName = h("span", {}), tSub = h("span", { class: "tf-sub" }); title.append(tName, tSub);
  const primary=h("span"), secondary=h("span");
  const legend=h("div",{class:"tf-legend"},primary,secondary);
  F.root.insertBefore(title, F.stage); F.stage.after(legend,chain);
  // airflow lines and force arrows are real 3D objects in model space (planestage cueLine/cueArrow), so they stay attached
  // to the tail and the right wing in the default views AND whenever the user orbits. No flat 2D overlays.
  const TD = [0.32, 0.26], WD = [0.7, 0.55];   // dash/gap in feet: short on the small tail, longer on the wing
  const NT = 42, NW = Math.floor((WLE + 2.6 - (WXH - 4.4)) / 0.12) + 1;
  const flows = [[0.38, 1], [0.8, 0.55], [-0.38, 1], [-0.8, 0.55]].map(([d, w]) => ({ d, w, el: S.cueLine(NT, { dash: TD, width: 1.4, opacity: 0.6 }) }));
  const tabF = S.cueArrow({ color: 0xf2f1ec, width: 2.8, head: 0.2 });
  const tailF = S.cueArrow({ color: 0xffad42, width: 3.4, head: 0.28 });
  const wflows = [[0.42, 1, 1], [1.0, 0.55, 1], [-0.36, 1, -1], [-0.9, 0.5, -1]].map(([d, w, sd]) => ({ d, w, sd, el: S.cueLine(NW, { dash: WD, width: 1.4, opacity: 0.6 }) }));
  const liftF = S.cueArrow({ color: 0xffad42, width: 3.4, head: 0.55 });
  const dragF = S.cueArrow({ color: 0xf2f1ec, width: 2.8, head: 0.5 });
  let fadeT0 = -1e9, fadeFrom = 1;   // trim cues fade out / flap cues fade in when the mode changes
  // Open at a selected notch with the wing and its arrows already settled.
  const startFlaps = [0,10,20,30].includes(initial?.flap);
  let parked = !startFlaps && initial?.parked === true;
  let mode = startFlaps ? "flaps" : "trim", trim = 0, flap = startFlaps ? initial.flap : 0, flap0 = flap, chainKey = "", last = 0, running = false;
  const v = { tab: 0, push: 0, elev: 0, lift: 0, pitch: 0, flap, cam: flap, force: flap, path: flap };
  const tau = { tab: 140, push: 340, elev: 480, lift: 340, pitch: 560, cam: 260, force: 520, path: 620 };
  const targets = () => ({ tab: trim * TAB_MAX, push: parked ? 0 : v.tab / TAB_MAX, elev: -v.push * ELEV_MAX, lift: v.elev / ELEV_MAX, pitch: -v.lift * PITCH_MAX, cam: v.flap, force: v.cam, path: v.force });
  const P = (x, y, z = ZF) => [x, y, z];
  const camber = (s0) => { const e = v.elev * D, a = (v.elev + v.tab) * D, ts = EL * Math.cos(e), ty = Y0 - EL * Math.sin(e);   // s0 = distance aft of the hinge
    if (s0 <= 0) return Y0; if (s0 <= ts) return Y0 - s0 * Math.tan(e);
    const es = ts + TL * Math.cos(a), ey = ty - TL * Math.sin(a); if (s0 <= es) return ty - (s0 - ts) * Math.tan(a);
    return ey - (s0 - es) * Math.tan(a) * Math.exp(-(s0 - es) / 0.5); };
  const smooth = (pts, k = 3) => pts.map((p, i) => { let acc = 0, n = 0; for (let j = -k; j <= k; j++) { const q = pts[i + j]; if (q) { const wt = k + 1 - Math.abs(j); acc += q[1] * wt; n += wt; } } return [p[0], acc / n]; });
  // mode cross-fade of the two cue sets (0 = trim cues, 1 = flap cues); instant with reduced motion
  const mixF = () => { const k = reduced() ? 1 : clamp((performance.now() - fadeT0) / 500, 0, 1), to = mode === "flaps" ? 1 : 0; return fadeFrom + (to - fadeFrom) * k; };
  const trimCues = () => {
    flows.forEach((f) => { const pts = []; for (let i = 0; i < NT; i++) { const x = -13.2 - i * 0.15; pts.push([x, Y0 + (camber(HX - x) - Y0) * f.w + f.d]); } f.el.set(smooth(pts).map((p) => P(p[0], p[1]))); });
    const e = v.elev * D, a = (v.elev + v.tab) * D, tx = HX - EL * Math.cos(e), ty = Y0 - EL * Math.sin(e);
    const mx = tx - (TL / 2) * Math.cos(a), my = ty - (TL / 2) * Math.sin(a), nx = -Math.sin(a), ny = Math.cos(a);   // tab middle and its upper-surface normal
    const p = v.push, sg = p > 0 ? -1 : 1, L = 0.25 + 0.75 * Math.abs(p);   // air pushes the tab up (+): the arrow comes from below
    tabF.set(P(mx + nx * sg * (L + 0.12), my + ny * sg * (L + 0.12)), P(mx + nx * sg * 0.12, my + ny * sg * 0.12));
    // the tail force acts on the whole tail: draw it on the stabilizer, inboard and ahead of the tab so the two arrows never bunch
    const lf = v.lift, dir = lf > 0 ? 1 : -1, LL = 0.25 + 0.75 * Math.abs(lf), sx = HX + 0.9, sy = Y0 + (dir > 0 ? 0.16 : -0.12);
    tailF.set(P(sx, sy, 3.6), P(sx, sy + dir * LL, 3.6)); };
  // mean line of the wing section with the flap at angle f (deg); x in ft (model), returns y
  const wcam = (x, f) => { const a = f * D, xte = WXH - WCF * Math.cos(a), yte = WY - WCF * Math.sin(a);
    if (x >= WXH) return WY; if (x >= xte) return WY - (WXH - x) * Math.tan(a); return yte - (xte - x) * Math.tan(a) * 0.8 * Math.exp(-(xte - x) / 1.4); };
  const flapCues = () => { const f = v.cam, lk = liftK(Math.max(0, v.force)), dk = dragK(v.force), C = WLE - WXH + WCF;
    wflows.forEach((w) => { const pts = []; for (let i = 0; i < NW; i++) { const x = WLE + 2.6 - i * 0.12, u = (WLE - x) / C, th = w.sd > 0 ? WTU * nn(u) : -WTL * nn(u);
        const up = x > WLE ? 0.22 * liftK(Math.max(0, f)) * Math.exp(-(x - WLE) / 1.2) : 0;   // upwash ahead of the wing grows with lift
        pts.push([x, WY + (wcam(x, f) - WY + th + up) * w.w + w.d]); }
      w.el.set(smooth(pts, 4).map((p) => P(p[0], p[1], ZS))); });
    const ly = WY + WTU + 0.14, lx = -0.6; liftF.set(P(lx, ly, ZS), P(lx, ly + 1.1 + 1.7 * lk, ZS));
    const a = v.flap * D, xte = WXH - WCF * Math.cos(a), yte = WY - WCF * Math.sin(a) * 0.55; dragF.set(P(xte - 0.25, yte, ZS), P(xte - 0.25 - (0.8 + 2.6 * dk), yte, ZS)); };
  // Keep the two sets of geometry in model space. A camera slide only
  // changes their alpha. Rebuild just the curves whose shape changed.
  const previous = {};
  let shownMix = -1;
  function fadeCues(){
    const amount=parked && mode==="trim" ? 0 : mixF();
    if(amount===shownMix)return;
    shownMix=amount;
    flows.forEach(({el})=>{el.opacity=parked ? 0 : .6*(1-amount);});
    tabF.opacity=parked ? 0 : clamp(Math.abs(v.push)*2.5,0,1)*(1-amount);
    tailF.opacity=parked ? 0 : clamp(Math.abs(v.lift)*2.5,0,1)*(1-amount);
    wflows.forEach(({el})=>{el.opacity=.6*amount;});
    liftF.opacity=dragF.opacity=amount;
  }
  function cues(){
    if(previous.tab!==v.tab || previous.elev!==v.elev || previous.push!==v.push || previous.lift!==v.lift){
      trimCues();
      shownMix=-1;
    }
    if(previous.flap!==v.flap || previous.force!==v.force || previous.cam!==v.cam)flapCues();
    Object.assign(previous,v);
    fadeCues();
  }
  const seg = (i, t) => `<span data-i="${i}">${t}</span>`, ar = ' <span class="ar" aria-hidden="true">→</span> ';
  const setChain = () => { const key = mode === "flaps" ? "f" + flap0 + ">" + flap : (parked ? "park" : "t") + Math.sign(trim); if (key === chainKey) return; chainKey = key;
    primary.textContent=mode==="flaps" ? "Lift" : "Change in tail force";
    secondary.textContent=mode==="flaps" ? "Drag" : "Force on tab";
    if (mode === "flaps") { tName.textContent = flap ? `Flaps ${flap}°` : "Flaps up"; tSub.textContent = flap ? `Max ${flap === 10 ? 110 : 85} KIAS` : "";
      if (flap === flap0) { chain.textContent = "Choose a different setting and compare the two arrows."; return; }
      const dn = flap > flap0, big = Math.max(flap, flap0) >= 20;
      const act = `${flap0}° to ${flap}°`;
      chain.innerHTML = dn ? [seg(0, act), seg(1, "more camber"), seg(2, big ? "much more drag" : "mainly more lift"), seg(3, big ? "steeper descent possible" : "lower stall speed")].join(ar)
        : [seg(0, act), seg(1, "less camber"), seg(2, big ? "much less drag, less lift" : "less lift"), seg(3, "higher stall speed")].join(ar); return; }
    tSub.textContent = "";
    if (parked) {
      tName.textContent="Still air";
      chain.textContent=trim ? `Tab ${trim<0?"up":"down"}. Without airflow, the tab has no air load to swing the elevator.` : "Choose a trim setting. Which surface does the wheel move directly?";
      return;
    }
    if (!trim) { tName.textContent = "Elevator trim"; chain.textContent = "Drag the trim wheel or try a trim setting. Watch the gold tab first."; return; }
    const up = trim < 0; tName.textContent = up ? "Nose-down trim" : "Nose-up trim";
    chain.innerHTML = [seg(0, `Tab ${up ? "up" : "down"}`), seg(1, `air pushes ${up ? "down" : "up"}`), seg(2, `elevator ${up ? "down" : "up"}`), seg(4, `nose ${up ? "down" : "up"}`)].join(ar); };
  const light = () => { let prog;
    if (mode === "flaps") { const dd = flap - flap0 || 1; prog = [v.flap, v.cam, v.force, v.path].map((x) => (x - flap0) / dd); }
    else { const k = Math.abs(trim) || 1; prog = [Math.abs(v.tab) / TAB_MAX, Math.abs(v.push), Math.abs(v.elev) / ELEV_MAX, Math.abs(v.lift), Math.abs(v.pitch) / PITCH_MAX].map((x) => x / k); }
    chain.querySelectorAll("[data-i]").forEach((el) => el.classList.toggle("on", prog[+el.dataset.i] > 0.55)); };
  const apply = () => { S.pose({ trim: v.tab, elev: v.elev, flap: v.flap }); S.setAttitude({ pitch: v.pitch }); cues(); light(); };
  const tick = (now) => { const dt = Math.min(64, now - (last || now)); last = now; let busy = false; const tg = targets();
    for (const k in tau) { const d = tg[k] - v[k]; if (Math.abs(d) < (k === "push" || k === "lift" ? 0.002 : 0.02)) v[k] = tg[k]; else { v[k] += d * Math.min(1, dt / tau[k]); busy = true; } }
    const df = flap - v.flap; if (Math.abs(df) < 0.05) v.flap = flap; else { v.flap += Math.sign(df) * Math.min(Math.abs(df), dt * 0.03); busy = true; }   // the flap motor runs at a steady rate
    apply(); if (!busy) { running = false; last = 0; S.animate(null); } };
  const go = () => { setChain(); if (reduced()) { for (let i = 0; i < 8; i++) Object.assign(v, targets()); v.flap = flap; Object.assign(v, { cam: flap, force: flap, path: flap }); apply(); return; } if (!running) { running = true; last = 0; S.animate(tick); } };
  const FOCUS = { trim: ["trimtab"], flaps: ["flaps"] };
  const show = (m) => { showChips.set(m); if (m === mode) return; fadeFrom = parked && mode === "trim" ? 0 : mixF(); fadeT0 = performance.now(); mode = m; flap0 = flap; syncMode(); S.focus(FOCUS[m]); S.setView(VIEW[m](), 950); go(); explain(); };
  const src = (t) => `<span class="src">${t}</span>`;
  const explain = () => F.explain(mode === "trim" && parked
    ? "In still air the trim linkage moves the <b>tab</b> relative to the elevator. Switch to <b>In flight</b> without changing the setting and compare. " + src("PHAK 6 · Example 172S POH 7.")
    : mode === "flaps"
    ? "At the same airspeed and angle of attack, extending the flaps usually adds <b>lift</b> and <b>drag</b>. The first notch mainly adds lift. Larger deflections add substantial drag, making a steeper descent possible without speeding up. " +
      src("PHAK 6 · AFH 9 · Example 172S POH 2, 7. Arrows show trends only.")
    : "In flight, the trim wheel moves the small <b>trim tab</b>. Air pushes the tab and turns a free elevator the other way. Set the attitude with the yoke, then trim to relieve the pressure. " +
      src("PHAK 6 · Example 172S POH 7. Motion exaggerated to show the effect."));
  // one draw-on for the part in focus, then never again (switching modes only moves the camera and fades the accent)
  S.setView(VIEW[mode](), 1); S.highlight(FOCUS[mode]);
  const showChips = F.chipsApi([["trim", "Elevator trim"], ["flaps", "Flaps"]], mode, (m) => show(m), "Flight control");
  F.root.insertBefore(showChips.el,title);
  const control = wheel((x) => {
    trim=x;
    trimSelect.set(String(trim));
    go();
  });
  S.previewButtons(showChips.el,b=>FOCUS[b.dataset.v]);
  const trimSelect=F.chipsApi([["-1","Nose down"],["0","Center"],["1","Nose up"]],"0",x=>control.set(+x),"Try a trim setting");
  const flapSelect=F.chipsApi([["0","0°"],["10","10°"],["20","20°"],["30","30°"]],String(flap),x=>{
    if(flap===+x)return;
    flap0=flap;flap=+x;go();
  },"Flap lever");
  const environment = F.chipsApi([["air","In flight"],["parked","Parked"]],parked?"parked":"air",key=>{
    if (parked === (key==="parked")) return;
    parked=key==="parked";
    environment.set(key);
    shownMix=-1;
    syncMode();
    go(); explain();
  },"Airflow at the tail");
  title.append(environment.el);
  const syncMode=()=>{
    const flaps=mode==="flaps";
    F.root.classList.toggle("tf-flaps",flaps);
    environment.el.hidden=flaps;
    tSub.hidden=!flaps;
    const still=parked && !flaps;
    F.root.classList.toggle("tf-still",still);
    legend.classList.toggle("still",still);
    legend.setAttribute("aria-hidden",String(still));
    S.setFlow(!still,fadeCues);
    control.box.inert=flaps;
    trimSelect.el.hidden=flaps;
    flapSelect.el.hidden=!flaps;
  };
  syncMode();
  const size=new ResizeObserver(()=>{
    if(F.stage.clientWidth)S.setView(VIEW[mode](),1);
  });
  size.observe(F.stage);
  setChain(); explain(); apply();
  return () => { size.disconnect(); };
}
