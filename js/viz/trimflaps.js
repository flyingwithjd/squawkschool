// Trim and flaps as labeled side sections, nose to the left. Trim: the wheel
// moves only the tab; in flight the chain plays out in order (tab -> air
// pushes the tab -> elevator swings opposite -> tail force -> nose pitches).
// PHAK Ch 6 · AFH Ch 9 · POH Sec 2, 7.
import { h, s, clamp, reduced } from "../core/util.js?v=026efb1c50";
import { arrow, dot, label, line, path, group, side, ink, dim, muted, gold, blue, bg } from "./plot.js?v=026efb1c50";
const D = Math.PI / 180, ACC = "#ffad42";
const TAB_MAX = 32, ELEV_MAX = 20, PITCH_MAX = 2.5;          // degrees, exaggerated for clarity
// AFH Ch 9 / Ch 12: up to about 15 deg flaps mostly add lift; beyond that, mostly drag. Shapes for the arrow lengths only.
const liftK = (f) => (1 - Math.exp(-f / 9)) / (1 - Math.exp(-30 / 9)), dragK = (f) => Math.pow(Math.max(0, f) / 30, 2.2);
const W = 400, H = 290, Y = 140;
const r1 = n => Math.round(n * 10) / 10;
// A point `len` behind (x, y) along a surface whose trailing edge is `deg` down.
const aft = (x, y, len, deg) => [r1(x + len * Math.cos(deg * D)), r1(y + len * Math.sin(deg * D))];
const stream = d => `<path class="tf-flow" d="${d}" fill="none" stroke="${blue}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="10 9" stroke-linecap="round"/>`;
const way = v => v > 0 ? "down" : "up";
const tag = (x, y, text, color, to) => (to ? line(x, y + (to[1] > y ? 6 : -16), to[0], to[1], color, 1.2) : "") + label(x, y, text, color, "middle", 15);
const force = (x, y, a, b, color, k, name) => k < .04 ? "" : `<g data-force="${name}" data-dir="${b > y ? "down" : "up"}" opacity="${r1(clamp(k * 2.5, 0, 1) * 100) / 100}">${arrow(x, y, a, b, color, 4, 12)}</g>`;

function tailSection(v, parked) {
  const HX = 176, EL = 112, TL = 66;
  const [tx, ty] = aft(HX, Y, EL, v.elev), tabDeg = v.elev + v.tab;
  const [ex, ey] = aft(tx, ty, TL, tabDeg);
  let out = "";
  if (!parked) {
    const [fx, fy] = aft(ex, ey, 90, tabDeg * .55);
    for (const o of [-34, -20, 20, 34])
      out += stream(`M8 ${Y + o}C70 ${Y + o * 1.25} 120 ${Y + o * 1.2} ${HX} ${Y + o}L${tx} ${ty + o * .9}Q${ex} ${ey + o * .8} ${fx} ${fy + o * .8}`);
  }
  out += line(HX, Y, HX + EL + TL, Y, muted, 1.2, "4 5");
  // Stabilizer, elevator, tab.
  out += path(`M${HX} ${Y - 13}C120 ${Y - 17} 44 ${Y - 15} 40 ${Y}C44 ${Y + 15} 120 ${Y + 17} ${HX} ${Y + 13}Z`, "#a9bfd6", 2, "#1d2c3f");
  out += group(path(`M0 -12L${EL} -7V7L0 12A12 12 0 0 1 0 -12Z`, blue, 2.2, "#1f4466"), HX, Y, r1(v.elev));
  out += group(path(`M0 -7L${TL} -1.5V1.5L0 7A7 7 0 0 1 0 -7Z`, gold, 2.2, "#b07a1e"), tx, ty, r1(tabDeg));
  out += dot(HX, Y, 4.5, bg, ink, 2) + dot(tx, ty, 3.5, bg, ink, 2);
  const [mx, my] = aft(tx, ty, TL * .6, tabDeg), [cx, cy] = aft(HX, Y, EL * .5, v.elev);
  // Each label sits opposite the force arrow on the same surface.
  const eSide = v.elev > .5 ? 1 : -1;
  // Screen direction (+1 down). A lowered tab is pushed up. A raised
  // elevator (v.lift < 0) adds downward force on the tail.
  const push = v.push > 0 ? 1 : -1, dir = v.lift > 0 ? -1 : 1;
  const tSide = parked || Math.abs(v.push) < .04 ? (v.tab < -.5 ? -1 : 1) : -push;
  const sSide = Math.abs(v.lift) < .04 ? 1 : -dir;
  const row = sd => sd < 0 ? 72 : 232;
  out += tag(52, row(sSide), "Stabilizer", "#c5d5e6", [70, Y + sSide * 15]);
  out += tag(eSide === sSide ? 216 : 210, row(eSide), Math.abs(v.elev) > 1 ? `Elevator ${way(v.elev)}` : "Elevator", blue, [cx, cy + eSide * 11]);
  out += tag(350, row(tSide), Math.abs(v.tab) > 1 ? `Tab ${way(v.tab)}` : "Trim tab", gold, [mx, my + tSide * 7]);
  if (!parked) {
    const p = Math.abs(v.push), L = 18 + 30 * p;
    out += force(mx + 6, my + push * (L + 12), mx + 6, my + push * 14, ink, p, "tab");
    const l = Math.abs(v.lift);
    out += force(118, Y + dir * 20, 118, Y + dir * (36 + 34 * l), ACC, l, "tail");
  }
  // Small reminder of what the whole airplane does.
  out += label(14, 30, parked ? "← Nose · still air" : "← Nose · airflow →", dim, "start", 14);
  out += `<g transform="translate(352 30) scale(-1 1)">${side(0, 0, v.pitch * 5, .85, Math.abs(v.pitch) > .3 ? ACC : dim)}</g>`;
  out += label(310, 35, Math.abs(v.pitch) > .4 ? `Nose ${v.pitch > 0 ? "up" : "down"}` : "", ACC, "end", 15);
  out += label(W / 2, 276, "Side view of the tail", dim, "middle", 13);
  return out;
}

function wingSection(v) {
  const HX = 196, WY = 160, FL = 76, f = v.flap;
  const gap = f / 30 * 8, fx = HX + gap, fy = WY + 4 + gap * .6;
  const [ex, ey] = aft(fx, fy, FL, f);
  const lk = liftK(Math.max(0, v.force)), dk = dragK(v.force);
  let out = "";
  for (const o of [-52, -34, 26, 44]) {
    const up = o < 0 ? 8 * lk : 0;
    out += stream(`M8 ${WY + o + up}C60 ${WY + o - (o < 0 ? 14 : 0)} 150 ${WY + o - (o < 0 ? 8 : 0)} ${HX} ${WY + o * .8}Q${ex} ${ey + o * .7} 396 ${r1(ey + (ey - fy) * .5 + o * .7)}`);
  }
  out += path(`M${HX} ${WY - 6}C160 ${WY - 30} 60 ${WY - 34} 34 ${WY - 8}C26 ${WY} 34 ${WY + 8} 60 ${WY + 10}L${HX - 6} ${WY + 12}Q${HX - 12} ${WY} ${HX} ${WY - 6}Z`, "#a9bfd6", 2, "#1d2c3f");
  out += group(path(`M0 -8C20 -12 50 -6 ${FL} 0L4 8C-8 8 -8 -6 0 -8Z`, gold, 2.2, "#b07a1e"), fx, fy, r1(f));
  const top = WY - 66 - 70 * lk;
  out += force(110, WY - 32, 110, top, ACC, 1, "lift");
  out += label(124, top + 14, "Lift", ACC, "start", 16);
  const dx = ex + 12, dy = Math.max(ey, WY + 6);
  out += arrow(dx, dy, Math.min(392, dx + 24 + 90 * dk), dy, ink, 4, 12);
  out += label(392, dy + 30, "Drag", ink, "end", 16);
  out += tag(236, 256, f > .5 ? `Flap ${Math.round(f)}°` : "Flap", gold, aft(fx, fy, FL * .45, f).map((n, i) => i ? n + 8 : n));
  out += label(100, 256, "Wing", "#c5d5e6", "middle", 16);
  out += label(W / 2, 280, "Side view of the wing", dim, "middle", 13);
  return out;
}

export function trimFlaps(F, { wheel, initial }) {
  F.root.classList.add("tf", "tf-lesson", "tf-flat");
  const title = h("div", { class: "tf-title" }), chain = h("p", { class: "tf-chain", "aria-live": "polite" });
  const tName = h("span", {}), tSub = h("span", { class: "tf-sub" }); title.append(tName, tSub);
  const primary = h("span"), secondary = h("span");
  const legend = h("div", { class: "tf-legend" }, primary, secondary);
  F.root.insertBefore(title, F.stage); F.stage.after(legend, chain);
  const svg = s("svg", { class: "full tf-section", viewBox: `0 0 ${W} ${H}`, role: "img", preserveAspectRatio: "xMidYMid meet" });
  F.stage.prepend(svg);
  const startFlaps = [0, 10, 20, 30].includes(initial?.flap);
  let parked = !startFlaps && initial?.parked === true;
  let mode = startFlaps ? "flaps" : "trim", trim = 0, flap = startFlaps ? initial.flap : 0, flap0 = flap, chainKey = "", last = 0, raf = 0;
  const v = { tab: 0, push: 0, elev: 0, lift: 0, pitch: 0, flap, cam: flap, force: flap, path: flap };
  const tau = { tab: 140, push: 340, elev: 480, lift: 340, pitch: 560, cam: 260, force: 520, path: 620 };
  const targets = () => ({ tab: trim * TAB_MAX, push: parked ? 0 : v.tab / TAB_MAX, elev: -v.push * ELEV_MAX, lift: v.elev / ELEV_MAX, pitch: -v.lift * PITCH_MAX, cam: v.flap, force: v.cam, path: v.force });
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
    const d = up ? "down" : "up", o = up ? "up" : "down";
    chain.innerHTML = [seg(0, `Tab ${o}`), seg(1, `air pushes elevator ${d}`), seg(3, `tail goes ${o}`), seg(4, `nose goes ${d}`)].join(ar); };
  const light = () => { let prog;
    if (mode === "flaps") { const dd = flap - flap0 || 1; prog = [v.flap, v.cam, v.force, v.path].map((x) => (x - flap0) / dd); }
    else { const k = Math.abs(trim) || 1; prog = [Math.abs(v.tab) / TAB_MAX, Math.abs(v.push), Math.abs(v.elev) / ELEV_MAX, Math.abs(v.lift), Math.abs(v.pitch) / PITCH_MAX].map((x) => x / k); }
    chain.querySelectorAll("[data-i]").forEach((el) => el.classList.toggle("on", prog[+el.dataset.i] > 0.55)); };
  function describe() {
    if (mode === "flaps") return `Side view of the wing with the flap at ${flap} degrees.`;
    if (!trim) return "Side view of the tail: stabilizer, elevator and trim tab in line.";
    const t = `The trim tab moves ${way(trim)}.`;
    return parked ? `${t} In still air the elevator stays level.`
      : `${t} Air pushes the elevator ${way(-trim)}, the tail goes ${way(trim)} and the nose goes ${way(-trim)}.`;
  }
  const apply = () => {
    svg.innerHTML = mode === "flaps" ? wingSection(v) : tailSection(v, parked, trim);
    svg.setAttribute("aria-label", describe());
    light();
  };
  const tick = (now) => {
    raf = 0;
    const dt = Math.min(64, now - (last || now)); last = now; let busy = false; const tg = targets();
    for (const k in tau) { const d = tg[k] - v[k]; if (Math.abs(d) < (k === "push" || k === "lift" ? 0.004 : 0.04)) v[k] = tg[k]; else { v[k] += d * Math.min(1, dt / tau[k]); busy = true; } }
    const df = flap - v.flap; if (Math.abs(df) < 0.05) v.flap = flap; else { v.flap += Math.sign(df) * Math.min(Math.abs(df), dt * 0.03); busy = true; }
    apply();
    if (busy) raf = requestAnimationFrame(tick); else { last = 0; drift(); }
  };
  // Airflow drifts for a few seconds after each change, then rests.
  let driftTimer = 0;
  function drift() {
    clearTimeout(driftTimer);
    const on = !reduced() && !(parked && mode === "trim");
    F.root.classList.toggle("tf-drift", on);
    if (on) driftTimer = setTimeout(() => F.root.classList.remove("tf-drift"), 6000);
  }
  const go = () => {
    setChain();
    if (reduced()) { for (let i = 0; i < 8; i++) Object.assign(v, targets()); v.flap = flap; Object.assign(v, { cam: flap, force: flap, path: flap }); apply(); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  };
  const show = (m) => { showChips.set(m); if (m === mode) return; mode = m; flap0 = flap; syncMode(); apply(); go(); explain(); };
  const src = (t) => `<span class="src">${t}</span>`;
  const explain = () => F.explain(mode === "trim" && parked
    ? "In still air the trim linkage moves the <b>tab</b> relative to the elevator. Switch to <b>In flight</b> without changing the setting and compare. " + src("PHAK 6 · Example 172S POH 7.")
    : mode === "flaps"
    ? "At the same airspeed and angle of attack, extending the flaps usually adds <b>lift</b> and <b>drag</b>. The first notch mainly adds lift. Larger deflections add substantial drag, making a steeper descent possible without speeding up. " +
      src("PHAK 6 · AFH 9 · Example 172S POH 2, 7. Arrows show trends only.")
    : (trim > 0 ? "Nose-up trim lowers the small <b>trim tab</b>. Air flowing under the tab pushes the back of the elevator up. The raised elevator pushes the tail down, which raises the nose. "
      : trim < 0 ? "Nose-down trim raises the small <b>trim tab</b>. Air flowing over the tab pushes the back of the elevator down. The lowered elevator pushes the tail up, which lowers the nose. "
      : "In flight, the trim wheel moves the small <b>trim tab</b>. Air striking the tab swings the elevator the opposite way. ") +
      "Set the attitude with the yoke, then trim to relieve the pressure. " +
      src("PHAK 6 · Example 172S POH 7. Motion exaggerated to show the effect."));
  const showChips = F.chipsApi([["trim", "Elevator trim"], ["flaps", "Flaps"]], mode, (m) => show(m), "Flight control");
  F.root.insertBefore(showChips.el, title);
  const control = wheel((x) => { const turned = Math.sign(x) !== Math.sign(trim); trim = x; trimSelect.set(String(trim)); go(); if (turned) explain(); });
  const trimSelect = F.chipsApi([["-1", "Nose down"], ["0", "Center"], ["1", "Nose up"]], "0", x => control.set(+x), "Try a trim setting");
  const flapSelect = F.chipsApi([["0", "0°"], ["10", "10°"], ["20", "20°"], ["30", "30°"]], String(flap), x => {
    if (flap === +x) return;
    flap0 = flap; flap = +x; go();
  }, "Flap lever");
  const environment = F.chipsApi([["air", "In flight"], ["parked", "Parked"]], parked ? "parked" : "air", key => {
    if (parked === (key === "parked")) return;
    parked = key === "parked";
    environment.set(key);
    syncMode(); apply(); go(); explain();
  }, "Airflow at the tail");
  title.append(environment.el);
  const syncMode = () => {
    const flaps = mode === "flaps";
    F.root.classList.toggle("tf-flaps", flaps);
    environment.el.hidden = flaps;
    tSub.hidden = !flaps;
    const still = parked && !flaps;
    F.root.classList.toggle("tf-still", still);
    legend.classList.toggle("still", still);
    legend.setAttribute("aria-hidden", String(still));
    if (still) F.root.classList.remove("tf-drift");
    control.box.inert = flaps;
    trimSelect.el.hidden = flaps;
    flapSelect.el.hidden = !flaps;
  };
  // On a narrow figure the presets sit beside the wheel, under the drawing.
  const dock = h("div", { class: "tf-dock" });
  F.stage.append(dock); dock.append(control.box);
  const arrange = () => {
    const narrow = F.root.clientWidth > 0 && F.root.clientWidth <= 520;
    if (narrow === F.root.classList.contains("tf-narrow") && arrange.done) return;
    arrange.done = true;
    F.root.classList.toggle("tf-narrow", narrow);
    if (narrow) dock.append(trimSelect.el); else F.ctrl.prepend(trimSelect.el);
  };
  const size = new ResizeObserver(arrange); size.observe(F.root);
  arrange();
  syncMode(); setChain(); explain(); apply(); drift();
  return () => { size.disconnect(); cancelAnimationFrame(raf); clearTimeout(driftTimer); };
}
