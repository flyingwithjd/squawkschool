import { airframeInk, partLines } from "./airframe-wire.js?v=026efb1c50";
import { groundGrid } from "./ground-grid.js?v=026efb1c50";
import { centers } from "./airframe-centers.js?v=026efb1c50";
import { wireFocus } from "./wire-focus.js?v=026efb1c50";
import { partPreview, partButtons } from "./part-preview.js?v=026efb1c50";
import { lessonRenderer, releaseLessonRenderer, repaintOnRestore } from "./lesson-renderer.js?v=026efb1c50";
// Live, interactive version of the C172S wireframe explainer scene.
// Depth masks and wire geometry support identical picks in both renderers.
import * as THREE from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { LineSegments2 } from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { LineSegmentsGeometry } from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { LineMaterial } from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { buildPlane } from "./c172-model.js?v=026efb1c50";
import { viewControl, sideName } from "./viewctl.js?v=026efb1c50";
import { h, reduced, clamp } from "../core/util.js?v=026efb1c50";
const INK = 0xf2f1ec, D = Math.PI / 180;
const s5 = (t) => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
export const VIEWS = {
  iso: { tg: [-4.5, 4.2, 0], az: -32, el: 16, d: 34, fitAll: true }, side: { tg: [-4.5, 4.4, 0], az: -90, el: 2, d: 54 }, top: { tg: [-4.5, 4.2, 0], az: -90, el: 88.5, d: 62 },
  front: { tg: [-3, 5, 0], az: 0, el: 4, d: 52 }, rear: { tg: [-4, 5, 0], az: 180, el: 8, d: 52 }, tail: { tg: [-16.5, 5.6, 0], az: -150, el: 22, d: 24 }, tailR: { tg: [-16.8, 5.0, 1.2], az: 145, el: 24, d: 18 },
  wings: { tg: [-2.5, 5.4, 0], az: -21, el: 25, d: 34, fitAll: true },
  nose: { tg: [5.5, 4, 0], az: -38, el: 16, d: 17 }, wingL: { tg: [-2, 6.4, -9], az: -130, el: 34, d: 30 }, wingR: { tg: [-2, 6.4, 9], az: 130, el: 34, d: 30 },
  gear: { tg: [0, 2.2, 0], az: -60, el: 6, d: 28 }, cabin: { tg: [-1, 5, 0], az: -70, el: 18, d: 26 }, strut: { tg: [-2.2, 4.7, 0], az: -16, el: 1, d: 38, fitAll: true } };
// model: optional small model in the same { root, parts, meshes } format (section views, see section-models.js)
// orbit: show the View slider under the stage (true for whole-airplane and scene views). The picture itself never captures a
// swipe or the mouse wheel, so the page always scrolls over it. viewNames: name the side you look from (airplane models).
export function planeStage(stage, { view = "iso", orbit = true, viewNames = null, onPick = null, describePick = null, onPreview = null, ortho = false, ground = false, maxFps = 64, transparent = false, model = null, cg = null, fov = 34, accent } = {}) {
  const renderer = lessonRenderer({ antialias: !model || transparent || stage.parentElement.matches(".cyl3d,.eng4") || !matchMedia("(max-width: 760px)").matches, alpha: transparent, powerPreference: "low-power" });
  const canvas=renderer.domElement;
  stage.prepend(canvas);
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));   // retina / iPad: 1.5x (+ MSAA on airframes) looks the same as 2x and fills ~45% fewer pixels
  renderer.setClearColor(0x0f1620, transparent ? 0 : 1); renderer.debug.checkShaderErrors = false;   // skip the synchronous shader-log readback (a stall on first draw of each program)
  const scene = new THREE.Scene(); const res = new THREE.Vector2(1, 1);
  const V0 = typeof view === "string" ? VIEWS[view] : view;
  const camera = new THREE.PerspectiveCamera(V0.fov || fov, 16 / 9, 0.1, 800);
  const P = model ? model(THREE) : buildPlane(THREE,transparent ? {exteriorOnly:true,freeze:true,accent} : {}); const pivot = new THREE.Group(); scene.add(pivot);
  const CG = new THREE.Vector3(...(cg || centers.c172)); P.root.position.sub(CG); pivot.position.copy(CG); pivot.add(P.root);
  const inkMat = P.airframe ? airframeInk(THREE) : new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: transparent ? 0.83 : 0.6 });
  const inkLines = {};
  for (const [name,part] of Object.entries(P.parts)) {
    inkLines[name] = [];
    if (name === "fuel" || name === "propDim") continue;
    for (const sb of part.subs) {
      const {obj,segs}=sb;
      if (!segs.length) continue;
      if(P.airframe){
        inkLines[name].push(partLines(THREE,inkMat,name,sb));
        continue;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position",new THREE.Float32BufferAttribute(segs,3));
      const line = new THREE.LineSegments(g,inkMat);
      obj.add(line);
      inkLines[name].push(line);
    }
  }
  P.root.updateMatrixWorld(true);
  const wires = wireFocus(P, inkMat, inkLines, res, kick);
  let preview = null;
  function highlight(names) { preview?.clear(); wires.select(names); }
  function focus(names, dur = 320) { preview?.clear(); wires.select(names,dur); }
  const grid = ground ? groundGrid(140, 28, INK, .07) : null;
  if (grid) scene.add(grid);
  // camera state (spherical around a target), eased transitions
  const cs = { ...V0, tg: [...V0.tg] }; let camTw = null;
  // Zoom stays put while the View slider turns: the camera distance is decided once, when a view is set, never while rotating.
  //  - a whole-model view holds one distance that fits the whole model from EVERY side (so it never refits per angle);
  //  - a focused view (a selected part: the preset crops the model) holds the distance that keeps that part framed from every side,
  //    and the rest of the airplane may leave the frame. The distance eases only when the view changes (setView's tween).
  // Fit points: a sample of the visible model's vertices, cached until setView. Distance needed is solved in closed form per side.
  let fitPts = null, tgtView = V0, targetDistance = V0.d;
  function samplePts() { scene.updateMatrixWorld(true); const pts = []; P.root.traverse((o) => { if (!o.isMesh || o.isLineSegments2 || !o.geometry || !o.geometry.attributes.position) return; let vis = true; for (let q = o; q; q = q.parent) if (q.visible === false) vis = false; if (!vis) return;
      const a = o.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 60)); for (let i = 0; i < a.count; i += st) pts.push(new THREE.Vector3().fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)); }); return pts; }
  const fF = new THREE.Vector3(), fR = new THREE.Vector3(), fU = new THREE.Vector3(), fT = new THREE.Vector3(), fUp = new THREE.Vector3(0, 1, 0), fP = new THREE.Vector3();
  // smallest distance at which every point sits inside the frame (margins mx, my) when looking at tg from (az, el)
  function needD(pts, tg, az, el, fv, mx, my) { const tY = Math.tan(fv * D / 2), tX = tY * camera.aspect; const ce = Math.cos(el);
    fF.set(-ce * Math.cos(az), -Math.sin(el), -ce * Math.sin(az)); fR.crossVectors(fF, fUp).normalize(); fU.crossVectors(fR, fF); fT.set(...tg); let d = 0.5;
    for (const p of pts) { fP.copy(p).sub(fT); const f = fP.dot(fF), x = Math.abs(fP.dot(fR)), y = Math.abs(fP.dot(fU)); d = Math.max(d, x / (mx * tX) - f, y / (my * tY) - f, 0.5 - f); } return d; }
  function holdD(to) { if (to.fixedFrame) return to.d;  // A moving aircraft in a pre-fitted scene (traffic pattern).
    if (!fitPts) fitPts = samplePts(); if (!fitPts.length) return to.d; const fv = to.fov || fov, el = to.el * D, tg = to.tg;
    const sweep = (pts) => { let m = 0; for (let a = 0; a < 360; a += 10) m = Math.max(m, needD(pts, tg, a * D, el, fv, 0.9, 0.84)); return m; };
    if (to.fitHere) return Math.max(to.d, ...[-12, 0, 12].map(o => needD(fitPts, tg, (to.az + o) * D, el, fv, 0.92, to.fitHere)));
    if (to.fitAll || needD(fitPts, tg, to.az * D, el, fv, 1, 1) <= to.d * 1.02) return Math.max(to.d, sweep(fitPts));   // whole model fits in the preset: hold the all-sides fit
    const c = Math.cos(el), cam = new THREE.Vector3(tg[0] + to.d * c * Math.cos(to.az * D), tg[1] + to.d * Math.sin(el), tg[2] + to.d * c * Math.sin(to.az * D));   // focused: the part is what sits in the middle of the preset frame
    const fc = camera.clone(); fc.fov = fv; fc.aspect = camera.aspect; fc.updateProjectionMatrix(); fc.position.copy(cam); fc.lookAt(...tg); fc.updateMatrixWorld(); const v = new THREE.Vector3();
    const subj = fitPts.filter((p) => { v.copy(p).project(fc); return Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.75 && v.z < 1 && Math.hypot(p.x - tg[0], p.y - tg[1], p.z - tg[2]) <= 0.3 * to.d; });   // only what the preset frames around its target, not the depth behind it
    return Math.max(to.d, subj.length > 4 ? sweep(subj) : 0); }
  function applyCam() { const az = (cs.az + azOff) * D, el = cs.el * D, dd = cs.d;
    camera.position.set(cs.tg[0] + dd * Math.cos(el) * Math.cos(az), cs.tg[1] + dd * Math.sin(el), cs.tg[2] + dd * Math.cos(el) * Math.sin(az)); camera.lookAt(...cs.tg);
    // Project callouts with the same inverse view matrix as this frame's
    // aircraft, even before renderer.render() updates the scene.
    camera.updateMatrixWorld();
    stage.dataset.camd = dd.toFixed(2); if (controls) controls.target.set(...cs.tg); }
  function setView(v, dur = 1600) { preview?.clear(); const to = typeof v === "string" ? VIEWS[v] : v; if (!to) return; tgtView = to;
    // a new preset (a part, a step: dur > 1) folds the slider turn into the camera and re-centres the slider; an instant refit (resize) keeps the turn
    fitPts = null; if (azOff && dur > 1) { cs.d = camera.position.distanceTo(new THREE.Vector3(...cs.tg)); cs.az += azOff; azOff = 0; if (vctl) vctl.set(0); }
    const from = { ...cs, tg: [...cs.tg] }; let daz = to.az - from.az; while (daz > 180) daz -= 360; while (daz < -180) daz += 360;
    targetDistance = holdD(to);
    const f0 = camera.fov, f1 = to.fov || fov;   // optional narrower lens for flat, profile-like side views
    // The initial rAF timestamp can precede setView(). An instant refit
    // must use the final camera on its very first paint, including labels.
    const t0 = performance.now(), dd = reduced() ? 1 : dur;
    camTw = (now) => {
      const k = dd <= 1 ? 1 : s5((now - t0) / dd);
      cs.az = from.az + daz * k; cs.el = from.el + (to.el - from.el) * k; cs.d = Math.exp(Math.log(from.d) + (Math.log(targetDistance) - Math.log(from.d)) * k); cs.tg = from.tg.map((x, i) => x + (to.tg[i] - x) * k); if (f0 !== f1) { camera.fov = f0 + (f1 - f0) * k; camera.updateProjectionMatrix(); } applyCam(); if (k >= 1) { camTw = null; preview?.refresh(); if (vctl) vctl.refresh(); } }; kick(); }
  const controls = null, zone = null, hit = canvas;   // taps on the canvas still pick parts; drags and swipes scroll the page
  let azOff = 0; const names = viewNames ?? !model;
  const vctl = orbit && stage.parentElement ? viewControl(stage, { name: names ? (v) => sideName(cs.az + v) : null, oninput: (v) => { preview?.clear(); azOff = v; applyCam(); kick(); } }) : null;
  if (orbit) stage.classList.add("has3d");
  applyCam();
  // attitude (deg) and control surface pose (deg)
  const att = { pitch: 0, bank: 0, yaw: 0 }; let poseA = {};
  function setAttitude(a) { Object.assign(att, a); pivot.rotation.set(0, 0, 0); pivot.rotation.order = "YZX"; pivot.rotation.y = -att.yaw * D; pivot.rotation.z = att.pitch * D; pivot.rotation.x = att.bank * D; kick(); }
  function pose(a) { poseA = { ...poseA, ...a }; const r = {}; for (const [k, v] of Object.entries(poseA)) r[k] = k === "prop" || k === "wheel" || k === "wheelN" ? v : v * D; P.pose(r); kick(); }
  // picking
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
  const pickable = P.meshes;
  // A pick is a quick single-finger tap: under 8 px of travel and 450 ms. Orbit drags, long presses and pinches never pick.
  const picks = new AbortController();
  function previewButtons(group,resolve,describe=null){
    const show=(parts,button)=>{
      if(!preview||!describe)return wires.hover(parts);
      if(!button)return preview.clear();
      const {name,text}=describe(button);
      preview.preview(name,parts,text);
    };
    return partButtons(group,resolve,show,picks.signal);
  }
  const down = new Set(); let multi = false;
  // A projected label can point to something thinner than a finger, or
  // hidden just behind another surface. Let its dot select that same part.
  const pickDots = new Map();
  function pickDot(dot, part) { pickDots.set(dot,part); }
  function nearDot(e) {
    const rect=stage.getBoundingClientRect();
    const x=e.clientX-rect.left, y=e.clientY-rect.top;
    let hit, best=e.pointerType==="touch"?12:5;
    for(const [dot,part] of pickDots) {
      if(dot.style.opacity!=="1")continue;
      const d=Math.hypot(dot.cx.baseVal.value-x,dot.cy.baseVal.value-y);
      if(d<best){ hit=part; best=d; }
    }
    return hit;
  }
  function enablePicking({pick,describe,hover=wires.hover,intersect}){
    const hitTest = e => {
      const part=pickDots.size && nearDot(e);
      if(part)return {part};
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      const x=e.clientX-r.left, y=e.clientY-r.top;
      const direct=cast(r,x,y);
      // Fins and fairings can be only a few pixels wide on a phone.
      // Prefer an exact hit. Only on a completed tap with no usable
      // target, check a small area under the finger for a nearby wire.
      if(e.pointerType!=="touch" || !describe || intersect || direct && describe(direct.part,direct.tag))return direct;
      for(const offset of [4,8]){
        for(const [dx,dy] of [[offset,0],[-offset,0],[0,offset],[0,-offset]]){
          const near=cast(r,x+dx,y+dy);
          if(near && describe(near.part,near.tag))return near;
        }
      }
      return direct;
    };
    function cast(r,x,y){
      ndc.set(x*2/r.width-1,1-y*2/r.height);
      ray.setFromCamera(ndc, camera);
      if(intersect)return intersect(ray);
      // A wire-only cowling can be picked around the exposed engine.
      // Let the engine and propeller win through it. A fully hidden
      // cowling has no ink and must never intercept a pick.
      let shell = null;
      for (const {object} of ray.intersectObjects(pickable, false)) {
        const {part} = object.userData;
        if (!object.visible && part === "cowling" && inkLines.cowling?.some(line=>line.visible)) {
          shell = object.userData;
          continue;
        }
        let obj=object;
        while (obj && obj.visible) obj=obj.parent;
        if (!obj && object.material.visible) {
          if (shell && part !== "engine" && part !== "propeller") return shell;
          return object.userData;
        }
      }
      return shell;
    }
    if (describe) preview=partPreview({stage,canvas,hover,hitTest,describe,signal:picks.signal});
    hit.addEventListener("pointerdown", (e) => {
      down.add(e.pointerId);
      if (down.size > 1) multi = true;
      else { multi = false; downAt = [e.clientX, e.clientY, performance.now()]; }
    }, {signal:picks.signal});
    // A drag can end right back at its starting point.
    hit.addEventListener("pointermove", e=>{
      if (downAt && down.has(e.pointerId) &&
          Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>8) downAt=null;
    }, {signal:picks.signal, passive:true});
    hit.addEventListener("pointercancel", e=>{down.delete(e.pointerId);downAt=null;}, {signal:picks.signal});
    hit.addEventListener("pointerleave", e=>{down.delete(e.pointerId);downAt=null;}, {signal:picks.signal});
    hit.addEventListener("pointerup", e=>{
      const d=downAt;
      down.delete(e.pointerId);
      if (!down.size) downAt=null;
      if (!d || multi || e.button!==0 || Math.hypot(e.clientX-d[0],e.clientY-d[1])>8 || performance.now()-d[2]>450) return;
      const target=hitTest(e);
      pick(target?.part || null,target?.tag || null);
    }, {signal:picks.signal});
  }
  if(onPick)enablePicking({
    pick:onPick, describe:describePick,
    hover(parts) { onPreview?.(parts); wires.hover(parts); }
  });
  // project a model-space point (feet) to stage pixels, for SVG overlays
  const tmp = new THREE.Vector3();
  const cueMats = [];
  let projectionRect = null;
  function project(p, local = true) { tmp.set(p[0], p[1], p[2]); if (local) { tmp.sub(CG); tmp.applyEuler(pivot.rotation); tmp.add(pivot.position); }
    tmp.project(camera);
    // Share one layout snapshot across all projections in this frame.
    if (!inLoop || !projectionRect) {
      const r = canvas.getBoundingClientRect(), bounds = stage.getBoundingClientRect();
      projectionRect = { x: r.left - bounds.left, y: r.top - bounds.top, w: r.width, h: r.height };
    }
    const r = projectionRect;
    return { x: r.x + (tmp.x * .5 + .5) * r.w, y: r.y + (.5 - tmp.y * .5) * r.h, z: tmp.z };
  }
  // Optional title band: the canvas starts below it, so corner labels in the band never sit over the model at any camera angle.
  let topBand = 0; function setTopBand(px) { px = Math.max(0, Math.round(px)); if (px === topBand) return; topBand = px; stage.dataset.band = px; if (!zone) { canvas.style.top = px + "px"; canvas.style.height = px ? `calc(100% - ${px}px)` : ""; } resize(); }
  function resize() {
    preview?.clear();
    if (zone) zone.layout();
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    // The lesson can finish laying out during a camera move. Keep the
    // destination fitted to the actual canvas, even during the first turn.
    fitPts = null;
    targetDistance = holdD(tgtView);
    if (!camTw) { cs.d = targetDistance; applyCam(); }
    const pr = renderer.getPixelRatio();
    res.set(r.width * pr, r.height * pr);
    cueMats.forEach((m) => m.resolution.copy(res));
    wires.resize();
    kick();
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  // ONE render loop per stage. kick() only schedules a frame when none is pending and we are not inside loop();
  // calls made during a frame (pose, setAttitude, OrbitControls "change") just extend idleUntil, and loop() decides
  // once, at its end, whether to continue. (Bug fixed 2026-10-31: kick() inside loop() used to schedule a second
  // loop while the tail scheduled another, doubling the live loops every frame during any part switch or animation.)
  let raf = 0, alive = true, visible = true, pageVisible = !document.hidden, idleUntil = 0, extra = null, inLoop = false;
  let overlay = null;
  let extraIdle = false, quiet = false;   // animate(fn, { idle: true }): fn returns true while it still needs frames; kicks from inside it don't by themselves keep the loop alive
  function kick(ms = 400) { if (!quiet) idleUntil = Math.max(idleUntil, performance.now() + ms); if (!raf && !inLoop && alive && visible && pageVisible) raf = requestAnimationFrame(loop); }
  const stopRestore = repaintOnRestore(renderer, () => kick(0));
  // Frame cap: 120 Hz displays (ProMotion Mac / iPad) would otherwise draw every animation twice as often for no visible gain.
  let lastDraw = 0; const MIN_DT = renderer.isDiagram ? 1000/20 - .4 : maxFps === 30 ? 1000 / 30 - 0.4 : 1000 / maxFps;   // sub-ms tolerance prevents missing the next 30 Hz slot due to rAF timestamp rounding
  // keepGoing: idle extras that return true (and setFlow / non-idle extras / camera tweens) must schedule the next
  // frame directly. A 50 ms idleUntil window used to die after one hitch or a slow 30 fps frame, which froze swerve, fuel flow, and similar animations.
  function loop(now) { raf = 0; if (!alive || !visible || !pageVisible) return; if (now - lastDraw < MIN_DT && visible) { raf = requestAnimationFrame(loop); return; } lastDraw = now; inLoop = true; let keepGoing = false;
    try {
      projectionRect = null;
      if (camTw) camTw(now); if (camTw) keepGoing = true;
      const moving = ambientTick(now), clock = resting ? restAt : now;
      if (extra) { quiet = extraIdle || ambient; let more = false; try { more = extra(ambient ? clock : now); } finally { quiet = false; }
        if (ambient ? moving && (!extraIdle || more) : !extraIdle || more) keepGoing = true; }
      if (wires.update(now)) keepGoing = true;
      if (flowOn && !reduced() && moving) { keepGoing = true; flowPhase = (now / 900) % 1000; cueMats.forEach((m) => { if (m.dashed) m.dashOffset = -flowPhase * (m.dashSize + m.gapSize); }); canvas._flowPhase = flowPhase; }   // airflow dashes drift aft
      if (flowOn && flowUpdate) flowUpdate(clock);
      if (overlay) overlay(now);
      renderer.render(scene, camera);
    } finally { inLoop = false; }
    if (alive && visible && pageVisible && !raf && (keepGoing || now < idleUntil)) raf = requestAnimationFrame(loop); }
  const io = new IntersectionObserver((es) => { const back = !visible && es[0].isIntersecting; visible = es[0].isIntersecting; if (back) wake(); if (visible) kick(); else { cancelAnimationFrame(raf); raf = 0; } }); io.observe(stage);
  // Continuous airflow: while flow is on, the loop keeps drawing as long as the stage is on screen (independent of the
  // surface tweens and of animate()). Off-screen the IntersectionObserver stops it; a hidden tab gets no frames at all;
  // coming back kicks it again. Reduced motion: dashes stay put and no extra frames are drawn.
  let flowOn = false, flowPhase = 0, flowUpdate = null; const onVis = () => { pageVisible = !document.hidden; if (pageVisible) kick(); else { cancelAnimationFrame(raf); raf = 0; } }; document.addEventListener("visibilitychange", onVis);
  // Repeating motion (airflow, spin, flashing lights) plays for a while and
  // then holds its frame. Any input in the figure, returning to it, or the
  // replay button starts it again. One-shot tweens and demos are unaffected.
  let ambient = false, budget = 8000, canRest = null, spent = 0, lastTick = 0, resting = false, restAt = 0, replay = null;
  const hasAmbient = () => (flowOn || (ambient && extra)) && !reduced();
  function showReplay() {
    if (!replay) {
      if (!resting) return;
      replay = h("button", { type:"button", class:"motion-replay", "aria-label":"Replay motion", title:"Replay motion", onclick:() => {
        wake(); kick();
        // The button hides itself. Keep keyboard focus inside the figure.
        const next = vctl?.el.querySelector("input") || host.querySelector(".ctrl button:enabled,.ctrl input:enabled");
        next?.focus({ preventScroll:true });
      } });
      replay.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10a6 6 0 1 1-1.8-4.3M16 3v4h-4"/></svg>';
      (vctl?.el || stage).append(replay);
    }
    replay.hidden = !resting;
  }
  function wake() { spent = 0; lastTick = 0; if (resting) { resting = false; delete stage.dataset.resting; showReplay(); kick(); } }
  function ambientTick(now) {
    if (!hasAmbient()) { if (resting) wake(); return true; }
    if (resting) return false;
    if (lastTick && !(extra && !extraIdle && !ambient)) spent += Math.min(250, Math.max(0, now - lastTick));
    lastTick = now;
    if (spent < budget || (canRest && !canRest(now))) return true;
    resting = true; restAt = now; stage.dataset.resting = ""; showReplay();
    return false;
  }
  const host = stage.closest("figure") || stage;
  for (const type of ["click", "input", "change", "keydown", "pointerdown"])
    host.addEventListener(type, e => { if (e.target !== canvas || type !== "pointerdown") wake(); }, { capture:true, passive:true, signal:picks.signal });
  function setFlow(on, update, { settle = 8000, canRest: rest = null } = {}) { flowOn = !!on; if (update !== undefined) flowUpdate = update;
    budget = settle; canRest = rest; wake();
    const fig = stage.closest("figure"); if (on && fig) fig.dataset.live = "1";   // gl2-visuals: on-screen frames are expected; off-screen must still go idle
    kick(); }
  resize();
  kick(1000);
  // 3D cues (airflow lines, force arrows) in MODEL space under the pivot: they are real scene objects, so they stay glued to
  // the airplane through every camera move, orbit and pitch change. Drawn on top (no depth test) so the near-side cues
  // are never hidden by the airframe. Polylines keep a fixed point count and are rewritten in place (no per-frame buffers).
  const cueG = new THREE.Group(); cueG.position.copy(CG).negate(); pivot.add(cueG);
  // Move the pitch axis without translating the level model, its attached
  // arrows or the labels projected through the shared CG.
  function setCGStation(x) {
    const dx=x-CG.x;
    CG.x=x;
    pivot.position.x+=dx;
    P.root.position.x-=dx;
    if (cueG.parent===pivot) cueG.position.x-=dx;
    kick();
  }
  const cueMat = (color, width, opacity, dash) => { const m = new LineMaterial({ color, linewidth: width, transparent: true, opacity, depthTest: false, depthWrite: false, dashed: !!dash, dashSize: dash ? dash[0] : 1, gapSize: dash ? dash[1] : 1 }); m.resolution.copy(res); cueMats.push(m); return m; };
  const segsOf = (pts) => { const a = new Float32Array((pts.length - 1) * 6); for (let i = 0; i + 1 < pts.length; i++) a.set([...pts[i], ...pts[i + 1]], i * 6); return a; };
  function cueLine(n, { color = INK, width = 1.4, opacity = 0.6, dash = null } = {}) {
    const geo = new LineSegmentsGeometry(); geo.setPositions(segsOf(Array.from({ length: n }, (_, i) => [i * 0.01, 0, 0]))); const mat = cueMat(color, width, opacity, dash);
    const l = new LineSegments2(geo, mat); l.renderOrder = 6; l.frustumCulled = false; cueG.add(l); if (dash) l.computeLineDistances();
    return { obj: l, set(pts) { const st = geo.attributes.instanceStart.data; st.array.set(segsOf(pts)); st.needsUpdate = true;
        if (dash) { const dd = geo.attributes.instanceDistanceStart.data, arr = dd.array; let acc = 0; for (let i = 0; i + 1 < pts.length; i++) { arr[i * 2] = acc; acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); arr[i * 2 + 1] = acc; } dd.needsUpdate = true; }
        kick(); },
      set opacity(o) { mat.opacity = o; l.visible = o > 0.004; }, set visible(v) { l.visible = v; } };
  }
  const UPV = new THREE.Vector3(0, 1, 0);
  function cueArrow({ color = INK, width = 2.6, head = 0.3, dash = null, opacity = 1 } = {}) {
    const ln = cueLine(2, { color, width, opacity, dash }), hm = new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, opacity });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(head * 0.42, head, 14), hm); cone.renderOrder = 7; cone.frustumCulled = false; cueG.add(cone); let hd = head, vis = true, op = 1;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), dv = new THREE.Vector3();
    return { set(p0, p1) { a.set(...p0); b.set(...p1); dv.subVectors(b, a); const L = dv.length(); if (L < 1e-5) return; dv.divideScalar(L); const h = Math.min(hd, L * 0.6);
        ln.set([p0, b.clone().addScaledVector(dv, -h * 0.85).toArray()]); cone.scale.setScalar(h / hd); cone.quaternion.setFromUnitVectors(UPV, dv); cone.position.copy(b).addScaledVector(dv, -h / 2); kick(); },
      set color(c) { ln.obj.material.color.setHex(c); hm.color.setHex(c); },
      set opacity(o) { op = o; ln.opacity = o; hm.opacity = o; cone.visible = vis && o > 0.004; }, set visible(v) { vis = v; ln.visible = v && op > 0.004; cone.visible = v && op > 0.004; kick(); } };
  }
  return { THREE, P, scene, camera, renderer, pivot, CG, viewCtl: vctl, viewTurn: () => azOff, highlight, focus, previewButtons, enablePicking, pickDot, setView, setAttitude, pose, project, kick, setTopBand, parts: Object.keys(P.parts), inkLines, cueLine, cueArrow, cueGroup: cueG, setCGStation, grid,
    setOverlay(fn) { overlay = fn; kick(); },
    animate(fn, { idle = false, ambient: loop = false } = {}) { extra = fn; extraIdle = idle; ambient = loop; if (loop) wake(); kick(); }, setFlow, wake, resting: () => resting, flowPhase: () => flowPhase, setInkOpacity(o) { wires.opacity(o); kick(); },
    destroy() { if(!alive)return; alive = false; stopRestore?.(); picks.abort(); document.removeEventListener("visibilitychange", onVis); cancelAnimationFrame(raf); raf = 0; ro.disconnect(); io.disconnect(); vctl && vctl.el.remove(); replay?.remove(); delete stage.dataset.resting;
      // Dispose GPU resources as well as the renderer; shared geometries/materials are released just once.
      const geometries = new Set(), materials = new Set(), textures = new Set();
      scene.traverse((o) => { if (o.geometry) geometries.add(o.geometry); for (const m of [].concat(o.material || [])) materials.add(m); });
      wires.materials(materials); if(inkMat.isMaterial)materials.add(inkMat);
      materials.forEach((m) => { for (const v of Object.values(m)) if (v && v.isTexture) textures.add(v); m.dispose(); });
      geometries.forEach((g) => g.dispose()); textures.forEach((t) => t.dispose()); releaseLessonRenderer(renderer); } };
}
