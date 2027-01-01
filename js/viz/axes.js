// Three axes through the CG: rotate the airplane about each, with the axis drawn in the accent.
// Cause, then effect: the control surface deflects first (exaggerated, outlined in gold), then the airplane rotates.
// Model signs: ail>0 = right aileron TE up / left down (roll right); elev<0 = elevator TE up (nose up); rud>0 = rudder TE right (nose right).
import { frame, chips } from "./base.js?v=026efb1c50";
import { planeStage } from "./planestage.js?v=026efb1c50";
import { clamp, h } from "../core/util.js?v=026efb1c50";
const DEF = 28;   // visual surface deflection, deg. Exaggerated for clarity; real travel is smaller (see the POH).
const AX = {
  roll: { label: "Longitudinal axis", surface: "Ailerons", dir: ["right", "left"], verb: "Rolling", held: "Banked", line: [[14, 0, 0], [-24, 0, 0]], att: "bank", amp: 30, hl: ["ailerons"], pose: (s) => ({ ail: s * DEF }),
    view: { tg: [-2, 7.2, 0], az: -162, el: 13, d: 63, fov: 25, fitAll: true },
    inp: (s) => (s > 0 ? "Yoke right" : "Yoke left"), say: (s) => (s > 0 ? "Right aileron UP · left aileron DOWN" : "Left aileron UP · right aileron DOWN"),
    tags: (s) => [[[-3.0, 6.97 + 0.55 * s, 13.4], s > 0 ? "▲ UP" : "▼ DOWN"], [[-3.0, 6.97 - 0.55 * s, -13.4], s > 0 ? "▼ DOWN" : "▲ UP"]], off: "Ailerons neutral · roll stops",
    explain: s => {
      if (!s) return "Turn the yoke to move the ailerons in opposite directions. Watch which wing drops.";
      const [down, up] = s > 0 ? ["right","left"] : ["left","right"];
      return `The <b>${down} aileron rises</b>, reducing lift on that wing. The ${up} aileron drops, increasing lift on the other wing. The airplane rolls ${down}.`;
    } },
  pitch: { label: "Lateral axis", surface: "Elevator", dir: ["up", "down"], verb: "Pitching", held: "Nose", line: [[0, 0, -22], [0, 0, 22]], att: "pitch", amp: 14, hl: ["elevator"], pose: (s) => ({ elev: -s * DEF }),
    view: { tg: [-5.4, 4.6, 0], az: -61, el: 12, d: 47, fov: 25, fitAll: true },
    inp: (s) => (s > 0 ? "Yoke back" : "Yoke forward"), say: (s) => (s > 0 ? "Elevator trailing edge UP" : "Elevator trailing edge DOWN"),
    tags: (s) => [[[-17.7, 4.62 + 0.6 * s, -3.5], s > 0 ? "▲ UP" : "▼ DOWN"]], off: "Elevator neutral · pitch change stops",
    explain: s => !s ? "Move the yoke forward and back. Watch how the tail and nose move in opposite directions."
      : s > 0 ? "Pull back and the <b>elevator rises</b>. The tail moves down and the nose pitches up."
      : "Push forward and the <b>elevator drops</b>. The tail moves up and the nose pitches down." },
  yaw: { label: "Vertical axis", surface: "Rudder", dir: ["right", "left"], verb: "Yawing", held: "Nose", line: [[0, -9, 0], [0, 12, 0]], att: "yaw", amp: 20, hl: ["rudder"], pose: (s) => ({ rud: s * DEF }),
    view: { tg: [-3.6, 4.8, 0], az: -130, el: 32, d: 53, fov: 25, fitAll: true },
    inp: (s) => (s > 0 ? "Right pedal" : "Left pedal"), say: (s) => (s > 0 ? "Rudder trailing edge RIGHT" : "Rudder trailing edge LEFT"),
    tags: (s) => [[[-18.4, 8.86, 0.44 * s], s > 0 ? "RIGHT" : "LEFT"]], off: "Rudder neutral · yaw stops",
    explain: s => !s ? "Press either pedal. Watch the rudder, then compare the motion of the tail with the nose."
      : s > 0 ? "The <b>rudder moves right</b>. Air pushes the tail left, so the nose yaws right."
      : "The <b>rudder moves left</b>. Air pushes the tail right, so the nose yaws left." },
};
// One loop of the demo: [seconds, surface from, to, attitude from, to] with surface and attitude as fractions (+1 = right / nose up).
const D1 = 0.7, ROT = 1.8, N = 0.5, HOLD = 0.8;
const SEQ = [[D1, 0, 1, 0, 0], [ROT, 1, 1, 0, 1], [N, 1, 0, 1, 1], [HOLD, 0, 0, 1, 1],
  [D1, 0, -1, 1, 1], [ROT * 2, -1, -1, 1, -1], [N, -1, 0, -1, -1], [HOLD, 0, 0, -1, -1],
  [D1, 0, 1, -1, -1], [ROT, 1, 1, -1, 0], [N, 1, 0, 0, 0], [HOLD, 0, 0, 0, 0]];
const TOTAL = SEQ.reduce((a, s) => a + s[0], 0);
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
function at(t) { if (t < 0) return { s: 0, a: 0, ds: 0, da: 0, s1: 0, a1: 0 }; t %= TOTAL; for (const [d, s0, s1, a0, a1] of SEQ) { if (t <= d) { const e = ease(t / d); return { s: s0 + (s1 - s0) * e, a: a0 + (a1 - a0) * e, ds: s1 - s0, da: a1 - a0, s1, a1 }; } t -= d; } return { s: 0, a: 0, ds: 0, da: 0, s1: 0, a1: 0 }; }
export function mount(host, {resume, onProgress} = {}) {
  const F = frame(host, { cls: "capin manual-axis", corners: { tl: "Axes of flight", tr: "Motion exaggerated" } });
  const S = planeStage(F.stage, { view: "iso", orbit: true }); const T = S.THREE;
  // Keep the blue axis and gold surface names in view as the pose changes.
  const axisName = h("strong"), surface = h("strong");
  const legend = h("div", { class:"viz-key axis-key", "aria-live":"polite", "aria-atomic":"true" },
    axisName, " · ", surface);
  F.stage.after(legend);
  // Keep the axis visible through the model with a single thin line.
  const mat = new T.MeshBasicMaterial({ color: 0x75baff, transparent:true, depthTest:false, depthWrite:false, opacity:.86 });
  const line = new T.Mesh(new T.BufferGeometry(),mat);
  line.renderOrder=3;
  S.scene.add(line);
  const Y = new T.Vector3(0, 1, 0);
  const rodGeo = (a, b, r, head) => { const L = a.distanceTo(b), parts = [new T.CylinderGeometry(r, r, L - (head ? 2 * head[1] : 0), 12, 1, !head)];
    if (head) for (const sg of [1, -1]) { const c = new T.ConeGeometry(head[0], head[1], 16); if (sg < 0) c.rotateX(Math.PI); c.translate(0, sg * (L / 2 - head[1] / 2), 0); parts.push(c); }
    const arrs = parts.map((g) => { const n = g.index ? g.toNonIndexed() : g; const a = n.attributes.position.array; g.dispose(); if (n !== g) n.dispose(); return a; });
    const pos = new Float32Array(arrs.reduce((k, a) => k + a.length, 0)); let o = 0; for (const a of arrs) { pos.set(a, o); o += a.length; }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
  const setAxis = (a,b) => { line.geometry.dispose(); line.geometry = rodGeo(a,b,0.16,[0.62,1.7]); };
  let first = true, key = "roll", t0 = performance.now(), lastCap = "", explanation = "";
  const caption = (label, big) => { const k = label + "|" + big; if (k !== lastCap) { lastCap = k; F.caption(label, big); } };
  // Small labels pinned to each deflected trailing edge (positioned in the same frame as the render, no extra loop).
  const TAG = "position:absolute;left:0;top:0;z-index:3;pointer-events:none;white-space:nowrap;font:600 11px/1 var(--mono);letter-spacing:.12em;color:#ffe2a9;background:rgba(10,10,11,.78);border:1px solid #ffad42;border-radius:4px;padding:4px 6px;opacity:0;will-change:transform";
  const tagEls = [0, 1].map(() => { const e = document.createElement("div"); e.className = "axtag"; e.setAttribute("aria-hidden", "true"); e.style.cssText = TAG; F.stage.append(e); return e; });
  function tags(st) {
    const list = Math.abs(st.s) > .05 ? AX[key].tags(st.s) : [];
    const labels = list.map(([point,text]) => {
      const p = S.project(point);
      let top = p.y;
      // At full bank a label placed at the middle of the aileron can
      // cover its upper edge. Follow the higher end as the camera turns.
      if (key === "roll") {
        const side = Math.sign(point[2]);
        for (const z of [9.6,17.2]) top = Math.min(top,S.project([-2.6,7.3,side*z]).y);
      }
      const x = clamp(p.x,34,F.stage.clientWidth-34);
      return {x, y:Math.max(60,top-10), text};
    });
    // Seen end-on, opposite wings can project to the same point.
    if (labels.length===2 && Math.abs(labels[0].x-labels[1].x)<60 && Math.abs(labels[0].y-labels[1].y)<25) {
      const [l,r] = labels.sort((a,b)=>a.x-b.x);
      const mid = clamp((l.x+r.x)/2,66,F.stage.clientWidth-66);
      l.x = mid-32;
      r.x = mid+32;
    }
    tagEls.forEach((e,i) => {
      const label = labels[i];
      if (!label) { e.style.opacity="0"; return; }
      if (e.textContent!==label.text) e.textContent=label.text;
      e.style.opacity=String(Math.min(1,Math.abs(st.s)*2));
      e.style.transform=`translate3d(${label.x.toFixed(2)}px,${label.y.toFixed(2)}px,0) translate(-50%,-100%)`;
    });
  }
  function apply(st) { pose = st; const A = AX[key]; S.setAttitude({ pitch: 0, bank: 0, yaw: 0, [A.att]: st.a * A.amp }); S.pose({ ail: 0, elev: 0, rud: 0, ...A.pose(st.s) });
    const side = (v) => A.dir[v > 0 ? 0 : 1];
    const next = key + Math.sign(st.s1);
    if (next !== explanation) {
      explanation = next;
      F.explain(A.explain(st.s1) + ' <span class="src">PHAK 6</span>');
    }
    if (st.s1 !== 0 && st.ds !== 0) caption(A.say(st.s1), A.inp(st.s1));            // cause: the surface moves first
    else if (st.s1 !== 0) caption(A.say(st.s1), `${A.verb} ${side(st.da || st.s1)}`);   // effect: the airplane rotates
    else caption(A.off, Math.abs(st.a) > 0.05 ? `${A.held} ${side(st.a)}` : "Level"); }
  // Only the first response in flight is illustrated. Old saved views may
  // still contain an airborne flag from the former parked/flight switch.
  let pose = at(-1), demo = false, paused = null;
  const input = h("input", { type: "range", min: -100, max: 100, step: 5, value: 0, class: "axis-input" });
  const left = h("span"), right = h("span");
  const center = h("button", { type:"button", class:"chip" }, "Center");
  const play = h("button", { type:"button", class:"chip", "aria-pressed":"false" }, "Play demo");
  const sliderBox = h("div", { class:"axis-slider" }, h("div", {}, left, right), input);
  const switches = h("div", { class:"axis-mode" });

  const axes = chips(switches, [["roll", "Roll"], ["pitch", "Pitch"], ["yaw", "Yaw"]], "roll", set, { label:"Axis" });
  // The surface a student points to is another way to choose the axis.
  // Leave a demonstration or a held input alone on a repeat tap.
  const surfaceAxis={ailerons:"roll",elevator:"pitch",rudder:"yaw"};
  const describe = k => k && {name:k,targets:AX[k].hl,text:AX[k].surface};
  S.enablePicking({
    describe:part=>describe(surfaceAxis[part]),
    pick:part=>{
      const axis=surfaceAxis[part];
      if(axis && axis!==key){ axes.set(axis); set(axis); }
    }
  });
  S.previewButtons(switches,b=>AX[b.dataset.v]?.hl,b=>describe(b.dataset.v));
  const tools = h("div", { class:"axis-tools" }, sliderBox, center, play);
  F.ctrl.append(switches, tools);
  function remember() { onProgress?.({key, value:+input.value, turn:S.viewTurn(), paused}); }
  F.root.querySelector(".viewctl input")?.addEventListener("input", remember);
  function stop(time = null) {
    S.animate(null);
    demo = false;
    paused = time;
    play.textContent = paused === null ? "Play demo" : "Resume demo";
    play.setAttribute("aria-pressed","false");
  }
  function direct() {
    const a = AX[key], s = +input.value/100;
    const state = { s, a: s * 0.86, s1: s, ds: 0, da: s };
    apply(state);
    const action = s ? a.inp(s) : "Centered";
    if (!s) caption(a.surface + " neutral", "Centered");
    input.setAttribute("aria-valuetext", s ? action + " " + Math.abs(+input.value) + " percent" : action);
  }
  function set(k) {
    stop();
    key = k;
    F.root.dataset.reading = k;
    const A = AX[k], c = S.CG;
    const pts = A.line.map(p => new T.Vector3(p[0]+c.x,p[1]+c.y,p[2]+c.z));
    setAxis(pts[0],pts[1]);
    S.highlight(A.hl);
    lastCap = "";
    input.value = 0;
    input.setAttribute("aria-label", k === "yaw" ? "Rudder pedals" : k === "roll" ? "Turn the yoke" : "Push or pull the yoke");
    left.textContent = A.inp(-1);
    right.textContent = A.inp(1);
    axisName.textContent = A.label;
    surface.textContent = A.surface;
    // Fit the wings in the neutral pose even if the previous demo stopped mid-bank.
    direct();
    S.setView(A.view, first ? 1 : 900);
    if (!first) remember();
    first = false;
  }
  input.oninput = () => { stop(); direct(); remember(); };
  center.onclick = () => { input.value = 0; stop(); direct(); remember(); };
  function showDemo(seconds) {
    const st = at(seconds);
    input.value = Math.round(st.s*100);
    input.setAttribute("aria-valuetext", st.s ? AX[key].inp(st.s) : "Centered");
    apply(st);
  }
  play.onclick = () => {
    if (demo) {
      stop(((performance.now()-t0)/1000)%TOTAL);
      showDemo(paused);
      remember();
      return;
    }
    t0 = performance.now() - (paused ?? 0) * 1000;
    paused = null;
    demo = true;
    play.textContent = "Pause";
    play.setAttribute("aria-pressed","true");
    S.animate(now => showDemo((now-t0)/1000));
  };
  S.setOverlay(() => tags(pose));
  const initial = Object.hasOwn(AX, resume?.key) ? resume.key : "roll";
  axes.set(initial);
  set(initial);
  if (Number.isFinite(resume?.paused)) {
    stop(resume.paused);
    showDemo(paused);
  } else if (Number.isFinite(resume?.value)) { input.value = resume.value; direct(); }
  if (Number.isFinite(resume?.turn) && Math.abs(resume.turn) <= 180) S.viewCtl?.set(resume.turn, true);
  return { destroy() { S.destroy(); F.destroy(); } };
}
