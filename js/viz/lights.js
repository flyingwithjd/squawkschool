// Airport lighting (AIM 2-1; PHAK Ch 14). Beacon, runway and taxiway lights, PAPI (fly the slider), 2-bar VASI, and
// pilot-controlled lighting (key the mic). Light colors are real because the color is the message.
import { frame, chips, slider, svg, loop, readout, FAINT, FAINT2, INK, ACC } from "./base.js?v=f9815a33bb";
import { s, h, reduced } from "../core/util.js?v=f9815a33bb";
import { T, sidePlane } from "./shapes.js?v=f9815a33bb";
import { responsive, vb } from "./phone.js?v=f9815a33bb";
const C = { w: "#FFF7E0", g: "#39D98A", r: "#FF4D4D", y: "#FFC93C", b: "#4D8DFF" };
const dot0 = (p, x, y, c, r = 7, op = 1) => s("circle", { cx: x, cy: y, r, fill: C[c] || c, opacity: op }, p);
export const mount = responsive(build);
// Phone crops: each mode gets its own viewBox (with a header band on top) and a text size that renders at 11px or more.
const PV = { beacon: [480, 230, 640, 540], runway: [40, 130, 700, 540], taxi: [440, 0, 720, 660], papi: [680, -40, 800, 740], vasi: [560, 50, 480, 540], pcl: [150, 290, 600, 400] };
const TSZ = { beacon: 20, runway: 25, taxi: 25, papi: 26, vasi: 16, pcl: 20 };
function build(host, opts, PH, saved) {
  const F = frame(host, { cls: PH ? "capin" : "", corners: { tl: PH ? "Airport lighting" : "Airport lighting · night view", tr: PH ? "AIM 2-1" : "AIM 2-1 · PHAK Ch 14" } });
  const dot = (p, x, y, c, r = 7, op = 1) => dot0(p, x, y, c, PH && r < 12 ? r * 1.6 : r, op);
  let TS = 14; const view = (m) => { TS = PH ? TSZ[m] : 14; if (PH) { F.stage.style.aspectRatio = `${PV[m][2]} / ${PV[m][3]}`; el.setAttribute("viewBox", PV[m].join(" ")); } };
  const el = svg(F.stage, PH ? PV[opts.mode || "papi"].join(" ") : "0 0 1600 900"); if (PH) F.stage.style.aspectRatio = `${PV[opts.mode || "papi"][2]} / ${PV[opts.mode || "papi"][3]}`; const g = s("g", {}, el); const extra = h("div", { class: "lt-extra" }); F.ctrl.after(extra);
  const values = saved.values ?? {};
  const pcl = saved.pcl ?? { start: 0, count: 0, level: 0, until: 0 };
  let mode = saved.mode ?? opts.mode ?? "papi", anim = null, sub = null, timer = 0;
  const clean = () => {
    if (sub) values[mode] = sub.value;
    anim?.stop(); anim = null;
    clearTimeout(timer);
    extra.replaceChildren();
    sub?.el.remove(); sub = null;
    g.replaceChildren();
  };
  F.on(() => clearTimeout(timer));
  const MODES = {
    beacon() { const types = { land: ["w", "g"], water: ["w", "y"], heli: ["g", "y", "w"], mil: ["w2", "g"] };
      let ty = values.beacon ?? "land"; s("path", { d: "M744 720 L782 430 H818 L856 720 M769 530 H831 M755 632 H845 M782 430 L831 530 L755 632 L856 720 M818 430 L769 530 L845 632 L744 720 M754 430 H846 V404 M754 430 V404 M754 416 H846 M774 403 V366 H826 V403", stroke: FAINT2, "stroke-width": 2, fill: "none" }, g); s("line", { x1: 400, y1: 720, x2: 1200, y2: 720, stroke: FAINT, "stroke-width": 1.5 }, g);
      const lamp = s("circle", { cx: 800, cy: 395, r: 26, fill: C.w }, g), halo = s("circle", { cx: 800, cy: 395, r: 90, fill: C.w, opacity: 0.12, filter: "url(#gw2)" }, g);
      const set = (c, o) => { const col = C[c.replace("2", "")]; lamp.setAttribute("fill", col); halo.setAttribute("fill", col); lamp.setAttribute("opacity", o); halo.setAttribute("opacity", o * 0.25); };
      const info = { land: ["Lighted land airport", "White and green"], water: ["Lighted water airport", "White and yellow"], heli: ["Lighted heliport", "Green, yellow, white"], mil: ["Military airport", "Two quick whites, then green"] };
      const show = () => { if (reduced()) set(types[ty][0], 1); F.caption(info[ty][0], info[ty][1]); F.explain(`Airport beacons flash 24 to 30 times per minute (heliports 30 to 45). Military beacons put two quick white flashes between the green ones. In Class B, C, D or E surface areas, a beacon running in daylight often means visibility under 3 miles and/or ceiling under 1,000 ft, but don't rely on it: check the weather. <span class="src">AIM 2-1-9</span>`); };
      sub = chips(F.ctrl, [["land", "Land"], ["water", "Water"], ["heli", "Heliport"], ["mil", "Military"]], ty, (v) => { ty = v; t0 = 0; show(); }, { label: "Beacon type" });
      let t0 = 0; // 27 flashes/min ≈ 2.2 s per flash; military: dual-peaked white
      anim = loop(F, (now) => { t0 ||= now; const seq = types[ty], per = ty === "heli" ? 1600 : 2200, t = (now - t0) % (per * seq.length), i = Math.floor(t / per), ph = (t % per) / per;
        const c = seq[i]; let o = Math.max(0, 1 - Math.abs(ph - 0.2) / 0.16); if (c === "w2") o = Math.max(0, 1 - Math.abs(ph - 0.12) / 0.05, 1 - Math.abs(ph - 0.28) / 0.05); set(c, 0.08 + o * 0.92); });
      if (!reduced()) anim.start(); show(); },
    runway() { const X0 = 160, X1 = PH ? 700 : 1500, Yt = 300, Yb = 520; let inst = values.runway !== "0";
      const draw = () => { g.innerHTML = ""; s("rect", { x: X0, y: Yt, width: X1 - X0, height: Yb - Yt, fill: "none", stroke: FAINT, "stroke-width": 1 }, g);
        const caut = X1 - Math.min(2000 * 0.24, (X1 - X0) / 2);
        for (let x = X0 + 40; x < X1 - 10; x += 60) for (const y of [Yt - 12, Yb + 12]) dot(g, x, y, inst && x > caut ? "y" : "w", 6);
        for (let y = Yt + 10; y <= Yb - 10; y += 30) { dot(g, X0 - 14, y, "g", 6); dot(g, X1 + 14, y, "r", 6); }
        const r1 = dot(g, X0 - 14, Yt - 40, "w", 10), r2 = dot(g, X0 - 14, Yb + 40, "w", 10);
        T(g, X0 - 14, Yt - 70, "REIL", { anchor: "middle", size: TS, op: 0.6 }); T(g, X0 + 30, Yb + 70, PH ? "green: threshold" : "threshold: green toward you", { size: TS, op: 0.6 }); T(g, X1 - 10, Yb + (PH ? 110 : 70), PH ? "red: far end" : "far end: red toward the runway", { anchor: "end", size: TS, op: 0.6 });
        if (inst) T(g, (caut + X1) / 2, Yt - 40, PH ? "yellow: caution" : "yellow: caution zone", { anchor: "middle", size: TS, op: 0.6 });
        T(g, 60, 420, "→", { size: 40, op: 0.5 });
        anim && anim.stop(); anim = loop(F, (now) => { const o = (now % 1000) < 90 ? 1 : 0.06; r1.setAttribute("opacity", o); r2.setAttribute("opacity", o); }); anim.start();
        F.caption("Runway lights", inst ? "Instrument runway" : "Visual runway");
        F.explain(`Edge lights (HIRL, MIRL or LIRL) are white${inst ? "; on an instrument runway, yellow replaces white on the last 2,000 ft or half the runway, whichever is less, as a caution zone" : ""}. End lights show green outward to landing aircraft and red toward the runway to departing ones. REILs are a synchronized flashing pair at the threshold for quick identification. <span class="src">AIM 2-1-3, 2-1-4</span>`); };
      sub = chips(F.ctrl, [["1", "Instrument runway"], ["0", "Visual runway"]], inst ? "1" : "0", (v) => { inst = v === "1"; draw(); }, { label: "Runway" }); draw(); },
    taxi() { const TX = 800, YE = PH ? 640 : 740; s("rect", { x: 40, y: 120, width: 1520, height: 150, fill: "none", stroke: FAINT, "stroke-width": 1 }, g); T(g, PH ? 460 : 60, 108, "runway", { size: TS, op: 0.45 });
      for (let y = 300; y < YE; y += 50) { dot(g, TX - 70, y, "b", 6); dot(g, TX + 70, y, "b", 6); } for (let y = 400; y < YE; y += 40) dot(g, TX, y, "g", 5);
      const bar = []; for (let x = TX - 56; x <= TX + 56; x += 16) bar.push(dot(g, x, 330, "r", 5)); const gl = [dot(g, TX - 100, 330, "y", 9), dot(g, TX + 100, 330, "y", 9)];
      T(g, TX - 120, 336, PH ? "guard lights" : "runway guard lights", { anchor: "end", size: TS, op: 0.6 }); T(g, TX + 120, 336, PH ? "stop bar" : "stop bar (when lit)", { size: TS, op: 0.6 }); T(g, TX + 90, 560, "blue edges", { size: TS, op: 0.6 }); T(g, TX - 90, 520, PH ? "green center" : "green centerline", { anchor: "end", size: TS, op: 0.6 });
      anim = loop(F, (now) => { const a = Math.floor(now / 500) % 2; gl[0].setAttribute("opacity", a ? 1 : 0.1); gl[1].setAttribute("opacity", a ? 0.1 : 1); }); anim.start();
      F.caption("Taxiway lights", "Blue edges, green center"); F.explain("Taxiway edge lights are blue; centerline lights are steady green. Runway guard lights flash yellow at the holding position to make a runway intersection conspicuous. A lit red stop bar across the taxiway: <b>never cross it</b>, even with a clearance. <span class=\"src\">AIM 2-1-10</span>"); },
    papi() { const GX = 1250, GY = 640, EX = PH ? 5 : 1, PX = PH ? 790 : 300, RL = PH ? 530 : 1100, tan3 = Math.tan(3 * Math.PI / 180); s("line", { x1: 120, y1: GY, x2: 1540, y2: GY, stroke: FAINT2, "stroke-width": 2 }, g); s("rect", { x: GX - 20, y: GY - 6, width: 300, height: 6, fill: INK, opacity: 0.5 }, g);
      const ref = s("line", { x1: GX, y1: GY, x2: GX - RL, y2: GY - RL * tan3 * EX, stroke: FAINT, "stroke-width": 1.5, "stroke-dasharray": "6 8" }, g); T(g, PH ? 929 : 410, PH ? GY - 321 * tan3 * EX - 25 : GY - 840 * tan3 - 18, "3° glidepath", { size: TS, op: 0.45 });
      const path = s("line", { x1: GX, y1: GY, x2: 260, y2: GY, stroke: ACC, "stroke-width": 3, filter: "url(#gw)" }, g); const pl = s("g", {}, g);
      sidePlane(pl,{stroke:INK,w:14}).setAttribute("transform","scale(-.138 .138)");
      const box = s("rect", { x: 980, y: 90, width: 440, height: 120, rx: 14, fill: "none", stroke: FAINT, "stroke-width": 1.5 }, g); T(g, 1200, 240, "PAPI · what you see", { anchor: "middle", size: TS, op: 0.5 });
      const L = [0, 1, 2, 3].map((i) => dot(g, 1050 + i * 100, 150, "w", PH ? 30 : 24)); const thr = [2.5, 2.83, 3.17, 3.5]; // outer (left) to inner (nearest runway)
      const ro = readout(F.ctrl, [["a", "glidepath"], ["s", "lights"]]);
      const set = (a) => { const x = PX, y = GY - (GX - x) * Math.tan(a * Math.PI / 180) * EX; path.setAttribute("x2", x); path.setAttribute("y2", y); pl.setAttribute("transform", `translate(${x} ${y}) rotate(${PH ? Math.atan(Math.tan(a * Math.PI / 180) * EX) * 180 / Math.PI : a}) scale(${PH ? 1.8 : 1})`);
        const wh = thr.map((t) => a > t); L.forEach((c, i) => c.setAttribute("fill", wh[i] ? C.w : C.r)); const nW = wh.filter(Boolean).length;
        const name = ["Low", "Slightly low", "On glidepath", "Slightly high", "High"][nW]; ro("a", a.toFixed(1) + "°"); ro("s", `${nW} white · ${4 - nW} red`);
        F.caption("PAPI", name); F.explain(`Here two red and two white show the example 3° path. More white means high. More red means low. Use the runway for lateral alignment. Check local limits before relying on the lights. <span class="src">PHAK Fig 14-30; AIM 2-1-2</span>`); };
      sub = slider(F.ctrl, { label: "Your glidepath", min: 2, max: 4.2, step: 0.05, value: values.papi ?? 3, fmt: (v) => v.toFixed(2) + "°", oninput: set }); set(sub.value); },
    vasi() { const X = 800; T(g, X, 120, "far bar", { anchor: "middle", size: TS, op: 0.5 }); T(g, X, 420, "near bar", { anchor: "middle", size: TS, op: 0.5 });
      const far = [0, 1].map((i) => dot(g, X - 60 + i * 120, 220, "r", 30)), near = [0, 1].map((i) => dot(g, X - 60 + i * 120, 520, "w", 30));
      const ST = { below: ["r", "r", "Below glidepath", "Both bars red: you are low."], on: ["r", "w", "On glidepath", "Far bar red over near bar white. \"Red over white, you're all right.\""], above: ["w", "w", "Above glidepath", "Both bars white: you are high."] };
      const set = (k) => { far.forEach((c) => c.setAttribute("fill", C[ST[k][0]])); near.forEach((c) => c.setAttribute("fill", C[ST[k][1]])); F.caption("2-bar VASI", ST[k][2]);
        F.explain(`${ST[k][3]} The far bar is shown above the near bar. In this example they define a 3° path. Check the published angle and any restriction for the actual runway. <span class="src">AIM 2-1-2; PHAK Fig 14-29</span>`); };
      sub = chips(F.ctrl, [["below", "Low"], ["on", "On"], ["above", "High"]], values.vasi ?? "on", set, { label: "Position" }); set(sub.value); },
    pcl() { const X0 = 200, X1 = PH ? 700 : 1400, Yt = 360, Yb = 520; const lights = []; for (let x = X0; x <= X1; x += 60) for (const y of [Yt, Yb]) lights.push(dot(g, x, y, "w", 6, 0.06));
      s("rect", { x: X0, y: Yt, width: X1 - X0, height: Yb - Yt, fill: "none", stroke: FAINT, "stroke-width": 1 }, g); const tm = T(g, PH ? 450 : 800, 640, "lights off", { anchor: "middle", size: PH ? TS : 18, op: 0.6 });
      const mic = h("button", { class: "chip on mic", type: "button" }, "Key the mic");
      const cnt = h("span", { class: "hint", role: "status", "aria-live":"polite" });
      extra.append(mic, cnt);
      const levels = { 7: [1, "High"], 5: [0.58, "Medium"], 3: [0.27, "Low"] };
      // Give all seven taps the full five seconds. Three and five are also
      // prefixes of seven, so decide those levels only at the end of the window.
      function update(now) {
        clearTimeout(timer);
        if (now >= pcl.until) pcl.level = 0;
        if (pcl.count && (pcl.count === 7 || now >= pcl.start + 5000)) {
          const n = pcl.count;
          pcl.count = 0;
          if (levels[n]) {
            pcl.level = n;
            pcl.until = (n === 7 ? now : pcl.start + 5000) + 15 * 60000;
            pcl.result = `${n} clicks received`;
          } else {
            pcl.result = `${n} ${n === 1 ? "click" : "clicks"}. Try 7, 5 or 3.`;
          }
        }
        if (pcl.until && now >= pcl.until) {
          pcl.level = 0;
          pcl.until = 0;
          pcl.result = "Lights timed out";
        }
        lights.forEach(l => l.setAttribute("opacity", levels[pcl.level]?.[0] ?? 0.06));
        tm.textContent = pcl.level ? "15 min from activation" : "Lights off";
        const caption = pcl.level ? levels[pcl.level][1] + " intensity" : "Start with 7 clicks";
        F.caption("Pilot-controlled lighting", caption);
        cnt.textContent = pcl.count ? `${pcl.count} ${pcl.count === 1 ? "click" : "clicks"} · ${Math.ceil((pcl.start + 5000 - now) / 1000)} s left` : pcl.result || "5 seconds per set";
        if (pcl.count) {
          // Align the remaining-time cue to the first press.
          const next = 1000 - ((now - pcl.start) % 1000);
          timer = setTimeout(() => update(performance.now()), Math.max(8, next));
        } else if (pcl.level) timer = setTimeout(() => update(performance.now()), pcl.until - now);
      }
      mic.addEventListener("click", () => {
        const now = performance.now();
        if (pcl.count && now >= pcl.start + 5000) update(now);
        if (!pcl.count) pcl.start = now;
        pcl.count++;
        update(now);
      });
      update(performance.now());
      F.explain('Select <strong>Key the mic</strong> seven times within five seconds. In this three-step example, try five for medium or three for low, then let the count finish. Each activation restarts the 15-minute timer. Check the Chart Supplement for local capabilities and the frequency. <span class="src">AIM 2-1-8</span>');
    },
  };
  chips(F.ctrl, [["papi", "PAPI"], ["vasi", "VASI"], ["runway", "Runway"], ["taxi", "Taxiway"], ["beacon", "Beacon"], ["pcl", "Pilot-controlled"]], mode, (v) => { clean(); mode = v; view(v); F.ctrl.querySelectorAll(".readout").forEach((r) => r.remove()); MODES[v](); }, { label: "Lighting" });
  view(mode); MODES[mode]();
  return { snapshot: () => ({ mode, values: sub ? { ...values, [mode]: sub.value } : values, pcl }), destroy: () => F.destroy() };
}
