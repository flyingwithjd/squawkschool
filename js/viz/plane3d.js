import { ramp } from "./ramp.js?v=0307e35d86";
// 3D part explorer and feature tour for the C172S wireframe.
import { frame, chips } from "./base.js?v=0307e35d86";
import { planeStage } from "./planestage.js?v=0307e35d86";
import { h, reduced } from "../core/util.js?v=0307e35d86";
import { mount as taxiWind } from "./taxiwind.js?v=0307e35d86";
import { systems } from "./systems3d.js?v=0307e35d86";
import { tags3d } from "./tags3d.js?v=0307e35d86";
import { PARTS, MAP, SUBS, PARENT, majors } from "./skyhawk-parts.js?v=0307e35d86";
export async function mount(host, opts = {}) {
  const { mode = "explore", draft = {} } = opts;
  if (mode === "taxi") return taxiWind(host, opts);   // taxiing in wind: control positions on the same 3D airplane (AFH Ch 2)
  if (mode === "walk") {
    const walk = await import("./walkaround.js?v=0307e35d86");
    return host.isConnected ? walk.mount(host, opts) : null;
  }
  const clues = opts.inspection ? await import("./inspection-art.js?v=0307e35d86") : null;
  if (clues && !host.isConnected) return null;
  // Dimensions sit top-right on two lines, clear of the part title at bottom-left at every width.
  const SPEC = "Span 36 ft 1 in\nLength 27 ft 2 in".replace(/ /g, "\u00a0");   // each line stays whole on narrow phones
  const F = frame(host, { cls: "capin p3cap", corners: { tl: "Cessna 172S", tr: SPEC } });   // caption under the stage, so it never covers the model on a phone
  let cur = null; const groups = [];
  // Tap a part on the model to select it; tap empty space to clear back to the default view.
  if (mode === "tour" || mode === "systems") F.stage.classList.add("p3-" + mode);
  let pickRamp;
  function describePick(part) {
    if (pickRamp && F.root.classList.contains("on-ramp")) return pickRamp.preview(part);
    const name = MAP[part];
    if (!name) return null;
    return {name, targets: PARTS[name].hl, text: PARTS[name].name};
  }
  const S = planeStage(F.stage, {
    view:"iso", ground:Boolean(opts.ramp), maxFps:mode==="systems"?30:64, describePick, onPreview:showCowl,
    onPick:mode==="explore" ? p=>pickRamp?.(p) || (p && MAP[p] ? select(MAP[p]) : !p && cur && reset()) : null
  });
  // Corner labels (type top-left, dimensions top-right) live in a band above the canvas, never over the model.
  let bandW = 0, bandB = 0;   // the band only grows at a given width (a shorter tour label must not resize the canvas)
  const band = () => {
    // Both ramp modes hide the corner labels. A hidden label measures at
    // viewport y=0, even if a definition just sent us here from far below.
    if (opts.ramp) { S.setTopBand(0); return; }
    const sr = F.stage.getBoundingClientRect(); if (!sr.height) return; let b = 0; F.stage.querySelectorAll(".corner.tl, .corner.tr").forEach((c) => { if (c.offsetHeight && c.textContent.trim()) b = Math.max(b, c.getBoundingClientRect().bottom - sr.top); }); if (sr.width !== bandW) { bandW = sr.width; bandB = 0; } bandB = Math.max(bandB, b ? b + 8 : 0); S.setTopBand(bandB); };
  band(); const bandRO = new ResizeObserver(band); bandRO.observe(F.stage); F.stage.querySelectorAll(".corner.tl, .corner.tr").forEach((c) => bandRO.observe(c)); F.on && F.on(() => bandRO.disconnect());
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  let curPose = {};
  function animatePose(to, dur = reduced() ? 1 : 1400) {
    const from = curPose;
    const keys = [...new Set([...Object.keys(from), ...Object.keys(to)])];
    // Most questions change the wire color alone. Cancel a prior tween
    // without spending another half second rendering the same geometry.
    if (!keys.some(k => (from[k] || 0) !== (to[k] || 0))) {
      S.animate(null);
      return;
    }
    const t0 = performance.now();
    S.animate(now => {
      const t = dur <= 1 ? 1 : Math.max(0, Math.min(1, (now - t0) / dur));
      const e = ease(t), pose = {};
      for (const k of keys) pose[k] = (from[k] || 0) * (1-e) + (to[k] || 0) * e;
      curPose = pose;
      S.pose(pose);
      if (t >= 1) S.animate(null);
    });
  }
  // Cowling: solid (default), wire = outline only so the engine shows through (faces hidden), or hidden entirely.
  // Accent lines (LineSegments2 are meshes too) are left to highlight(), which runs right after.
  let cowlMode;
  function cowl(show, wire = false) {
    const next = wire ? "wire" : show ? "closed" : "hidden";
    if (next === cowlMode) return;
    cowlMode = next;
    for (const line of S.inkLines.cowling) line.visible = show || wire;
    for (const mesh of S.P.meshes) if (mesh.userData.part === "cowling") mesh.visible = show && !wire;
    S.kick();
  }
  // A detail may be inside the closed cowling, or be the cowling itself
  // while the engine is exposed. Preview the cutaway without changing view.
  function showCowl(preview = []) {
    const selected = PARTS[cur];
    const peek = selected?.hideCowl ? preview.includes("cowling") : preview.includes("engine");
    cowl(!selected?.hideCowl, selected?.cowlWire || peek);
  }
  // A major component can stay open for navigation while its selected
  // detail is the only part shown in gold. A second tap on the detail
  // returns to that component, and a second tap on the component clears it.
  let subHint = null;
  function showSubs(major) { const g = groups[1]; if (!g) return; const list = SUBS[major] || []; g.el.querySelectorAll(".chip").forEach((b) => (b.style.display = list.includes(b.dataset.v) ? "" : "none"));
    if (subHint) subHint.textContent = !major ? "Pick a component to see its parts" : list.length ? "" : "Tap another component to see its parts"; if (subHint) subHint.style.display = subHint.textContent ? "" : "none"; }
  const markChip = (key) => { const major = key ? PARENT[key] || key : null; if (groups[0]) groups[0].set(major); if (groups[1]) groups[1].set(PARENT[key] ? key : null); showSubs(major); };
  const INTRO = clues ? ["Preflight inspection", "Find a clue", "Pick <b>Landing gear</b> to look behind the wheel. What could go wrong on the ground? Look at the detail before revealing the risk."] : ["Five major components", "Try the wings", "Which parts move in opposite directions when you turn the yoke? Choose <b>Wings</b>, then <b>Ailerons</b> to test your prediction. Compare them with <b>Flaps</b>. Move the View slider to rotate the airplane."];
  function reset() { cur = null; markChip(null); showCowl(); S.highlight([]); S.setView("iso"); animatePose({}); F.caption(INTRO[0], INTRO[1]); F.explain(INTRO[2]); }
  function select(key) {
    const P = PARTS[key];
    if (!P) return;
    cur = key;
    markChip(key); showCowl(); S.highlight(P.hl);
    S.setView(P.view); animatePose(P.pose || {});
    F.caption(P.group, P.name);
    F.explain(clues && opts.inspection[key] ? clues.inspectPart(key,opts.inspection[key]) : P.text);
    if(clues)opts.onFinding?.(key);
  }
  if (mode === "explore") {
    if (!opts.ramp) {
      const option = key => [key, PARTS[key].name];
      groups.push(chips(F.ctrl, majors.map(option), null, key => {
        if (key === cur && !(clues && opts.teaching)) { reset(); if(clues)opts.onFinding?.(null); }
        else select(key);
      }, {label:"Major components"}));
      const r2 = h("div", {class:"p3subs"});
      F.ctrl.append(r2);
      const details = majors.flatMap(key => SUBS[key] || []);
      groups.push(chips(r2, details.map(option), null, key => {
        select(key === cur ? PARENT[key] : key);
      }, {label:"Parts"}));
      subHint = h("span", { class: "label p3hint" }); r2.prepend(subHint);
      S.previewButtons(F.ctrl,b=>PARTS[b.dataset.v]?.hl,
        b=>({name:b.dataset.v,text:PARTS[b.dataset.v].name}));
      markChip(null);   // the parts row sits under the components row, so the component buttons never move when it changes
      F.caption(INTRO[0], INTRO[1]); F.explain(INTRO[2]);
    } else {
      // A small parking T and three contact shadows anchor the wheels to
      // the ramp. These geometry and material resources belong to the scene.
      const T = S.THREE, x = S.P.noseWheel[0];
      const parking = new T.Group();
      const mark = new T.MeshBasicMaterial({ color: 0xecad48, transparent: true, opacity: .44 });
      const shadow = new T.MeshBasicMaterial({ color: 0x030812, transparent: true, opacity: .72 });
      function pavement(geometry, material, dx, dz) {
        const obj = new T.Mesh(geometry, material);
        obj.rotation.x = -Math.PI / 2;
        obj.position.set(x + dx, .012, dz);
        parking.add(obj);
      }
      pavement(new T.PlaneGeometry(16, .12), mark, -7, 0);
      pavement(new T.PlaneGeometry(.12, 4), mark, 1, 0);
      const pad = new T.CircleGeometry(1, 28);
      for (const [dx,dz] of [[0,0],[-65/12,4.1],[-65/12,-4.1]]) {
        pavement(pad, shadow, dx, dz);
        parking.children.at(-1).scale.set(1.1, .54, 1);
      }
      S.scene.add(parking);
      pickRamp = ramp(F, {
        previewButtons:S.previewButtons,
        turn:S.viewTurn,
        restoreTurn:v => S.viewCtl?.set(v, true),
        show(parts, pose, {view, tentative, restoring} = {}) {
          cur = null;
          showCowl();
          S.focus(parts, 240, {tentative});
          if (view) { band(); S.setView(view, restoring ? 1 : 620); }
          animatePose(pose, reduced() ? 1 : 620);
        },
        explore(key, restoring) {
          const part = PARTS[key];
          band();
          cur = key;
          showCowl();
          S.highlight(part.hl);
          S.setView(part.view, restoring ? 1 : 640);
          animatePose(part.pose || {}, restoring || reduced() ? 1 : 680);
        }
      }, opts);
    }
    if (!opts.ramp) {
      const inside=document.createElement("a");
      inside.className="flight-link";
      inside.href="#/flight/cockpit";
      inside.textContent="Explore the cockpit →";
      host.append(inside);
    }
  } else if (mode === "systems") {
    if(opts.focus==="wheel"){
      // Start outside the airplane. The student turns the wheel view
      // toward the fuselage to find the brake, then can retrace the line.
      draft.brake??="wheel";
      draft.turn??=115;
    }
    const stop=systems(S,F,{
      draft, initial:opts.teaching||opts.focus==="wheel"?"brk":"air",
      cowl,top:()=>bandB,animatePose,
      setPoseNow:p=>{ S.animate(null); curPose={...p}; S.pose(curPose); }
    });
    F.on(stop);
  } else {
    // "tour": the 172's key facts all at once, as labels on one view (gl1-fix13: replaces a 7-stop click-through tour that
    // repeated the spec table on the same page). Static scene: no frames while idle.

    const TG = tags3d(F.stage);
    // Keep three labels above the model and three below. The horizontal
    // spread follows the part through the center without flipping edges.
    const labels = [
      // Text, model anchor, side, horizontal spread, horizontal offset
      ["High wing · struts", [-1.6, 7.25, -12.5], -1, .32, 0],
      ["180 hp engine", [5.2, 5.0, -1.0], 1, .48, -72],
      ["76 in prop", [7.25, 7.4, 0], -1, 1.22, 0],
      ["Electric flaps", [-3.75, 6.7, -5.8], 1, .55, 20],
      ["56 gal in wings", [-0.4, 7.0, 7.5], -1, .22, 24],
      ["Tricycle gear", S.P.noseWheel, 1, .36, 78],
    ].map(([text, at, side, spread, dx]) => ({ t: TG.add(text), at, side, spread, dx }));
    const center = [-3.4, 3.1, 0];
    S.highlight([]);
    S.setView({ tg: center, az: -38, el: 20, d: 51, fitAll: true }, 1);
    S.setOverlay(() => {
      const c = S.project(center), top = bandB + 6, bottom = F.stage.clientHeight - 6;
      const span = c.y - top;
      const above = [], below = [];
      let high = c.y, low = c.y;
      for (const {t, at, side, spread, dx} of labels) {
        const q = S.project(at);
        high = Math.min(high, q.y);
        low = Math.max(low, q.y);
        const x = q.x + (q.x - c.x) * spread + dx;
        const y = c.y + side * span * .58;
        (side < 0 ? above : below).push({t, q, center: {x, y}});
      }
      // Reserve enough room to stack all three on a narrow or end-on view.
      const room = 3 * labels[0].t.el.offsetHeight + 12;
      TG.place(above, top, Math.max(top + room, high - 12));
      TG.place(below, Math.min(bottom - room, low + 12), bottom);
    });
    F.caption("Four seats · high wing", "Cessna 172S"); F.explain("Use the View slider to turn the Skyhawk. Compare its features with the specifications in the lesson.");
  }
  const focus=clues&&Object.hasOwn(opts.inspection,opts.focus)?opts.focus:null;
  if(clues)F.root.classList.add("component-inspection");
  if(clues && (focus||opts.teaching))F.root.classList.add("inspection-focus");
  const initial=draft.cur || focus || (opts.teaching&&opts.inspection?.gear?"gear":null);
  if (mode === "explore" && initial) {
    select(initial);
    if (clues && draft.inspected) F.explainEl.querySelector("details")?.setAttribute("open","");
  }
  if (draft.turn != null) S.viewCtl?.set(draft.turn,true);
  return { destroy() { Object.assign(draft,{cur,turn:S.viewTurn(),inspected:!!F.explainEl.querySelector(".inspection-detail details[open]")}); S.destroy(); F.destroy(); host.querySelector('a[href="#/flight/cockpit"]')?.remove(); } };
}
