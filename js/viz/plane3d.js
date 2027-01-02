// 3D part explorer and feature tour for the C172S wireframe.
import { frame, chips } from "./base.js?v=026efb1c50";
import { planeStage } from "./planestage.js?v=026efb1c50";
import { h, reduced, loadPart } from "../core/util.js?v=026efb1c50";
import { rampCues } from "./ramp-cues.js?v=026efb1c50";
import { tags3d } from "./tags3d.js?v=026efb1c50";
import { PARTS, MAP, SUBS, PARENT, majors } from "./skyhawk-parts.js?v=026efb1c50";
export async function mount(host, opts = {}) {
  const { mode = "explore", draft = {} } = opts;
  // The introductory ramp, systems tour and inspection overlay are separate
  // lessons. Keep optional controls out of every other 3D view.
  const [systemsView, clues, rampView] = await Promise.all([
    mode === "systems" ? import("./systems3d.js?v=026efb1c50") : null,
    opts.inspection ? import("./inspection-art.js?v=026efb1c50") : null,
    opts.ramp ? loadPart(import.meta.url, "./ramp.js") : null
  ]);
  if (!host.isConnected) return null;
  // Dimensions sit top-right on two lines, clear of the part title at bottom-left at every width.
  const SPEC = "Span 36 ft 1 in\nLength 27 ft 2 in".replace(/ /g, "\u00a0");   // each line stays whole on narrow phones
  const F = frame(host, { cls: "capin p3cap", corners: { tl: "Cessna 172S", tr: SPEC } });   // caption under the stage, so it never covers the model on a phone
  const focus=clues&&Object.hasOwn(opts.inspection,opts.focus)?opts.focus:null;
  let cur = null; const groups = [];
  // Tap a part on the model to select it; tap empty space to clear back to the default view.
  if (mode === "tour" || mode === "systems") F.stage.classList.add("p3-" + mode);
  let pickRamp, pickFeature;
  function describePick(part) {
    if (pickFeature) return pickFeature.preview(part);
    if (pickRamp && F.root.classList.contains("on-ramp")) return pickRamp.preview(part);
    const name = MAP[part];
    if (!name) return null;
    return {name, targets: PARTS[name].hl, text: PARTS[name].name};
  }
  const S = planeStage(F.stage, {
    view:"iso", ground:Boolean(opts.ramp), maxFps:mode==="systems"?30:64, describePick, onPreview:showCowl,
    onPick:mode==="tour" ? p=>pickFeature(p) :
      mode==="explore" ? p=>pickRamp?.(p) || (p && MAP[p] ? select(MAP[p]) : !p && cur && reset()) : null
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
    // Some selections change only the wire color. Cancel a prior tween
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
  const INTRO = clues ? ["Preflight inspection", "Would you take this airplane?", "Select a component on the Skyhawk. Inspect the close-up and decide what you’d do before starting the engine."] : ["Five major components", "Try the wings", "Which parts move in opposite directions when you turn the yoke? Choose <b>Wings</b>, then <b>Ailerons</b> to test your prediction. Compare them with <b>Flaps</b>. Move the View slider to rotate the airplane."];
  function reset() {
    // A link to a specific finding always needs a close-up for its question.
    if (clues && (opts.teaching || focus)) return;
    cur = null;
    markChip(null); showCowl(); S.highlight([]); S.setView("iso"); animatePose({});
    F.caption(INTRO[0], INTRO[1]); F.explain(INTRO[2]);
    if (clues) opts.onFinding?.(null);
  }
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
        if (key === cur) reset();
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
      const cues = rampCues(S, F.stage);
      pickRamp = rampView.ramp(F, {
        previewButtons:S.previewButtons,
        turn:S.viewTurn,
        restoreTurn:v => S.viewCtl?.set(v, true),
        show(parts, pose, {view, restoring} = {}) {
          cur = null;
          showCowl();
          S.focus(parts, parts.length ? 220 : 0);
          cues(parts, pose);
          if (view) { band(); S.setView(view, restoring ? 1 : 620); }
          animatePose(pose, restoring || reduced() ? 1 : 520);
        },
        explore(key, restoring) {
          const part = PARTS[key];
          band();
          cur = key;
          showCowl();
          S.highlight(part.hl);
          cues();
          S.setView(part.view, restoring ? 1 : 640);
          animatePose(part.pose || {}, restoring || reduced() ? 1 : 680);
        }
      }, opts);
    }
    if (!opts.ramp) {
      const inside=document.createElement("a");
      inside.className="flight-link";
      inside.href="/flight/cockpit";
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
    const stop=systemsView.systems(S,F,{
      draft, initial:opts.focus==="wheel"?"brk":opts.initial?.system??"air",
      cowl,top:()=>bandB,animatePose,
      setPoseNow:p=>{ S.animate(null); curPose={...p}; S.pose(curPose); }
    });
    F.on(stop);
  } else {
    // Keep the airplane in the same attitude when moving between features.
    // The labels and the meshes drive the same selection, even on touch.
    const TG = tags3d(F.stage);
    const features = {
      wing: {
        title:"Wing clearance", hl:["wing","struts"],
        text:"The wing sits above your eye level. When you taxi past a hangar, the nose can clear a post while a wingtip still hits it. Check both tips before you turn."
      },
      engine: {
        title:"Rated power",
        text:"This engine is rated at 180 horsepower at 2,700 revolutions per minute (RPM). A similar-looking 172 may have a different engine. Use the handbook for the airplane you’re flying."
      },
      propeller: {
        title:"Fixed-pitch propeller",
        text:"The blades sweep a circle 76 inches across. Before starting, make sure the whole arc is clear, even if the blades are vertical."
      },
      flaps: {
        title:"Electric flaps",
        text:"An electric motor moves both flaps. Check the indicator and look at both wings. The switch position alone can’t tell you whether the flaps moved together."
      },
      fuel: {
        title:"53 gallons usable",
        text:"Each wing holds 28 gallons. Of those, 1½ gallons may not reach the engine. Subtract 3 from 56 before you budget fuel for taxi, the flight and your reserve."
      },
      gear: {
        title:"Steering on the ground",
        text:"A steerable nosewheel lets you turn with the rudder pedals. A tailwheel airplane sits nose high, so the nose can hide part of the taxiway ahead."
      }
    };
    // The two outer callouts track their anchors on the left and right.
    // Keep the middle leader between the outer two on narrow screens.
    const labels = [
      ["wing", "High wing", [-1.6, 7.25, -12.5], -1, 1],
      ["engine", "180 hp", [5.2, 5.0, -1.0], 1, -1],
      ["propeller", "76 in prop", [7.25, 7.4, 0], -1, -1],
      ["flaps", "Flaps", [-3.75, 6.7, -5.8], 1, 1],
      ["fuel", "56 gal total", [-0.4, 7.0, 7.5], -1, 0],
      ["gear", "Landing gear", S.P.noseWheel, 1, 0],
    ].map(([key,text,at,side,slot]) => {
      const t = TG.add(text,{button:true});
      S.pickDot(t.dot,key);
      t.el.dataset.feature=key;
      t.el.onclick=()=>feature(cur===key ? null : key);
      return {key,t,at,side,slot};
    });
    const featureFor = part => part==="struts" ? "wing" : part==="cowling" ? "engine" : MAP[part];
    const targets = key => features[key]?.hl || PARTS[key]?.hl;
    const describe = key => key && {name:key, targets:targets(key)};
    const clearButtons=S.previewButtons(F.stage,b=>targets(b.dataset.feature),b=>describe(b.dataset.feature));
    function feature(key) {
      clearButtons();
      cur=key;
      for(const {key:id,t} of labels){
        t.el.setAttribute("aria-pressed",String(id===key));
        t.ln.classList.toggle("on",id===key);
        t.dot.classList.toggle("on",id===key);
      }
      const part=PARTS[key], detail=features[key];
      showCowl();
      S.focus(targets(key)||[],220);
      animatePose(part?.pose||{},reduced()?1:500);
      if (part) {
        F.caption(part.name,detail?.title||part.group);
        F.explain(detail?.text||part.text);
      } else {
        F.caption("Walkaround", "Cessna 172S");
        F.explain("Select a label or a part on the airplane. Use View to compare what you can see from different angles.");
      }
    }
    pickFeature=part=>feature(featureFor(part)||null);
    pickFeature.preview=part=>describe(featureFor(part));
    F.explainEl.setAttribute("role","status");
    const center = [-3.4, 3.1, 0];
    feature(Object.hasOwn(PARTS,draft.cur) ? draft.cur : null);
    S.setView({ tg: center, az: -38, el: 20, d: 51, fitAll: true }, 1);
    S.setOverlay(() => {
      const c = S.project(center), top = bandB + 6, bottom = F.stage.clientHeight - 6;
      const above = [], below = [];
      const half = F.stage.clientWidth / 2;
      const h = labels[0].t.el.offsetHeight;
      for (const {t, at, side, slot} of labels) {
        const q = S.project(at);
        const x = slot
          ? half + slot * Math.max(half * .66, slot * (q.x - half) * 1.2)
          : half + (q.x - half) * Math.min(.24, Math.max(0, (half - 190) / 400));
        const y = side < 0 ? top + h : bottom - h;
        (side < 0 ? above : below).push({t, q, center: {x, y}});
      }
      // Each bank can pack into two rows without covering the airframe.
      TG.place(above.reverse(), top, top + 2*h + 6);
      TG.place(below, bottom - 2*h - 6, bottom);
    });
  }
  if(clues)F.root.classList.add("component-inspection");
  if(clues && (focus||opts.teaching))F.root.classList.add("inspection-focus");
  const initial=draft.cur || focus || (opts.teaching&&opts.inspection?.gear?"gear":null);
  if (mode === "explore" && initial) {
    select(initial);
    if (clues && draft.inspected) F.explainEl.querySelector("details")?.setAttribute("open","");
  }
  if (draft.turn != null) S.viewCtl?.set(draft.turn,true);
  return { destroy() { Object.assign(draft,{cur,turn:S.viewTurn(),inspected:!!F.explainEl.querySelector(".inspection-detail details[open]")}); S.destroy(); F.destroy(); host.querySelector('a[href="/flight/cockpit"]')?.remove(); } };
}
