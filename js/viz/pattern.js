// Traffic pattern in ink 3D (AC 90-66C, AIM 4-3-3): the C172 model flies a rectangle with round turns around runway 9 on a loop,
// climbing on departure, level at pattern altitude on downwind, descending from abeam the approach end to a touch-and-go. The
// leg it is on (or the leg you pick) is drawn in the accent, the rest of the track in dim ink; corner drop lines show height.
import { frame, chips, row } from "./base.js?v=c7741bf882";
import { field, altitudeProfile } from "./pattern-field.js?v=c7741bf882";
import { planeStage } from "./planestage.js?v=c7741bf882";
import { groundGrid } from "./ground-grid.js?v=c7741bf882";
import { PATHS, RWL, OFF, XX, BX, PA, build } from "./pattern-path.js?v=c7741bf882";
import { reduced, h } from "../core/util.js?v=c7741bf882";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
const LEGS = {
  dep: ["Departure", "Climb straight ahead", "Climb along the extended centerline. A tower request to extend upwind keeps you on this line for spacing. Observe published procedures and follow tower instructions. <span class=\"src\">AIM 4-3-3</span>"],
  xw: ["Crosswind", "Near pattern altitude", "At this airport, wait until beyond the departure end and at least 700 ft AGL. That puts you within 300 ft of the 1,000 ft pattern. Level at 1,000 ft and turn downwind. <span class=\"src\">AC 90-66C 11.7</span>"],
  dw: ["Downwind", "Pattern altitude", "Fly parallel to the runway, opposite the landing direction. Check the Chart Supplement for pattern altitude. This example uses 1,000 ft AGL. Hold it until at least abeam the approach end. <span class=\"src\">AC 90-66C App A, 11.4</span>"],
  base: ["Base", "Descending", "Look back toward the runway. In this example, the approach end is about 45° behind the wing when you turn base. Allow for wind and traffic. Plan a stabilized final. <span class=\"src\">AC 90-66C 11.4</span>"],
  final: ["Final", "On centerline", "Complete the turn to final at least ¼ mile from the runway. Stay aligned with the extended centerline to the landing. <span class=\"src\">AIM 4-3-3 (via AC 90-66C App A)</span>"],
};
const ENTRY = {
  e45: ["45° entry to downwind", "The standard entry", "Arrive at pattern altitude, well clear, and enter the downwind at a 45° angle abeam the midpoint of the runway. A level entry helps you avoid descending onto traffic hidden below you. <span class=\"src\">AC 90-66C 11.3</span>"],
  high: ["Overfly and return", "Descend well clear", "This example crosses at 1,500 ft AGL, 500 ft above the light airplane pattern. Scan for higher traffic. Well clear, descend and return level on the 45°. Yield to aircraft already established. <span class=\"src\">AFH 8</span>"],
  mid: ["Direct midfield crossing", "An alternate entry", "From the upwind side, cross over midfield at pattern altitude and enter the downwind directly. Do not use it when the pattern is congested. <span class=\"src\">AC 90-66C App A</span>"],
  out: ["Departing the pattern", "Straight out or 45°", "Continue straight out, or exit with a 45° turn in the pattern direction, beyond the departure end and after reaching pattern altitude. <span class=\"src\">AC 90-66C 11.8</span>"],
  si: ["Straight-in", "Discouraged", "The FAA discourages VFR straight-in approaches because your path can converge with traffic turning final. Announce 8 to 10 miles out if flying one. Coordinate with other traffic and follow the right-of-way rules. <span class=\"src\">AC 90-66C 9.11.1</span>"],
};
LEGS.roll = ["Touch and go", "On the runway", "In this example the airplane lands, then takes off again. Brief the sequence, the runway remaining and who will handle each control with your instructor."];
const NAME = { roll:"Runway", dep:"Departure", xw:"Crosswind", dw:"Downwind", base:"Base", final:"Final", cross:"Cross above", descend:"Descend clear", join:"Join level" };
// Direction stays visible even while the airplane is paused on a different
// leg. Keep arrowheads on the straights and out of the runway markings.
function directionArrows(samples) {
  const out=[];
  let last=-200;
  for(const {s,p,yaw,pitch,bank,tag} of samples){
    if(s-last<136||s<28||Math.abs(bank)>8||tag==="roll")continue;
    if(Math.abs(p[2])<23&&p[0]>=-5&&p[0]<RWL+18)continue;
    const a=yaw*Math.PI/180,c=Math.cos(a),d=Math.sin(a);
    for(const dir of [-1,1])out.push([p,[p[0]-11*c-dir*6*d,p[1]-11*Math.tan(pitch*Math.PI/180),p[2]-11*d+dir*6*c]]);
    last=s;
  }
  return out;
}
export function mount(host, opts = {}) {
  const runway=opts.runway||9;
  const F = frame(host, { cls: "capin pt3"+(opts.entries?" entries":""), heading:true, corners: { tl:"Rwy "+runway+" · N ↑", tr:"0 ft AGL" } });
  const profile=altitudeProfile(F.stage);
  const still = reduced();
  const S = planeStage(F.stage, { view: { tg: [125, 8, -60], az: 90, el: 56, d: 520 }, orbit: false, maxFps: 30 }); const T = S.THREE;
  // The whole pattern can span several times the aircraft viewer’s depth.
  S.camera.near = 3;
  S.camera.far = 4000;
  S.camera.updateProjectionMatrix();
  let planeScale = 1;
  const world = new T.Group(); S.scene.add(world);
  const res = new T.Vector2(1, 1), mats = [];
  const lm = (color, width, opacity) => { const m = new LineMaterial({ color, linewidth: width, transparent: true, opacity, depthWrite: false }); mats.push(m); return m; };
  const segs = (pairs, mat) => { const g = new LineSegmentsGeometry(); g.setPositions(new Float32Array(pairs.flat(2))); const l = new LineSegments2(g, mat); l.frustumCulled = false; world.add(l); return l; };
  const INK = 0xf2f1ec, ACC = 0xffad42;
  // ground: faint grid; runway outline, threshold bars, numbers, centerline, aiming-point blocks
  const grid = groundGrid(1750, 70, INK, .05);
  grid.position.set(RWL / 2, 0, 0);
  world.add(grid);
  world.add(field(T,runway));
  let windL = null; const mWind = lm(INK, 1.6, 0.7);
  const windArrow = () => { kill(windL); if (mode === "high" || mode === "mid") return; const z = side<0?52:-97, x0 = RWL * 0.62, x1 = RWL * 0.38; windL = segs([[[x0, 0, z], [x1, 0, z]], [[x1, 0, z], [x1 + 9, 0, z - 5]], [[x1, 0, z], [x1 + 9, 0, z + 5]]], mWind); };
  // the path: solid, dim white; the current (or picked) leg in the accent; corner drop lines show height; an amber line under the airplane
  let side = opts.right ? 1 : -1, mode = opts.entries ? "e45" : "circuit", pick = "live", P = null, curTag = null;
  let elapsed = 0, then = null, paused = still;
  let ghost = null, faint = null, drops = null, accent = null, entryL = null;
  const pairsOf = (S0, f = () => true) => { const out = []; for (let i = 0; i + 1 < S0.length; i++) if (f(S0[i])) out.push([S0[i].p, S0[i + 1].p]); return out; };
  function kill(l) { if (l) { world.remove(l); l.geometry.dispose(); } }
  const mFaint = lm(INK, 1.6, 0.42), mGhost = lm(INK, 1.2, 0.16), mDrop = lm(INK, 1, 0.16), mAcc = lm(ACC, 3.4, 1), mEntry = lm(ACC, 2, 0.5), mShadow = lm(ACC, 1.4, 0.7);
  const shadow = segs([[[0, 0, 0], [0, 1, 0]]], mShadow); const shArr = shadow.geometry.attributes.instanceStart.data;
  function rebuild() { P = build(PATHS[mode], side); profile.path(P,mode); [ghost, faint, drops, accent, entryL].forEach(kill); accent = null; entryL = null; ghost = null;
    if (mode !== "circuit") ghost = segs(pairsOf(build(PATHS.circuit, side).S), mGhost);
    faint = segs(pairsOf(P.S).concat(directionArrows(P.S)), mFaint); windArrow();

    const def = PATHS[mode]; const dp = (def.drops ? def.drops.map(i => def.pts[i]) : def.pts).filter((p) => p[1] > 2).map((p) => [[p[0], p[1], p[2] * side], [p[0], 0, p[2] * side]]); drops = dp.length ? segs(dp, mDrop) : null;
    if (mode !== "circuit" && def.entry) { const [a, b] = def.entry;
      const near = (q) => P.S.reduce((bi, o, i) => (Math.hypot(o.p[0] - q[0], o.p[2] - q[2] * side) < Math.hypot(P.S[bi].p[0] - q[0], P.S[bi].p[2] - q[2] * side) ? i : bi), 0);
      const lo = near(def.pts[a]), hi = near(def.pts[b]); if (hi > lo) entryL = segs(pairsOf(P.S.slice(lo, hi + 1)), mEntry); }
    curTag = null; setAccent(); placeTags(); }
  function setAccent() {
    const tag = pick === "live" ? curTag : pick;
    kill(accent);
    accent = null;
    if (!tag) return;
    const pr = pairsOf(P.S, (o) => o.tag === tag);
    if (pr.length) accent = segs(pr, mAcc);
    for (const e of tagEls) {
      e.classList.toggle("on", e.dataset.k === tag);
      if (e.tagName === "BUTTON") e.setAttribute("aria-pressed", e.dataset.k === pick);
    }
  }
  // On the circuit, the labels double as shortcuts to freeze a leg. On
  // the entry page the labels are static references as the route changes.
  const tagEls = [];
  for (const k of ["dep", "xw", "dw", "base", "final", "wind"]) {
    const control = !opts.entries && k !== "wind";
    const e = h(control ? "button" : "span", {
      class:"pt3-tag" + (k === "wind" ? " wind" : ""),
      "data-k":k,
      ...(control ? { type:"button", "aria-label":"Inspect " + NAME[k].toLowerCase() } : { "aria-hidden":"true" })
    }, k === "wind" ? "Wind 090°" : NAME[k]);
    if (control) e.onclick = () => { legChips.set(k); chooseLeg(k); };
    F.stage.append(e);
    tagEls.push(e);
  }
  let tagPos = {};
  function placeTags() { const z = side, has = (k) => P.S.some((o) => o.tag === k);
    tagPos = { dw: [RWL / 2, PA, z * (OFF + 75)], xw: [XX - 60, PA * 0.9, z * OFF * 0.5, "in"], base: [BX + 58, 40, z * OFF * 0.5, "in"], final: [BX * 0.5, 0, -z * 62], dep: [(RWL + XX) / 2 + 6, 0, -z * 68], wind: [RWL / 2, 0, side<0?86:-128] };
    if (mode !== "circuit") for (const k of ["dep", "xw", "dw", "base", "final"]) if (!has(k)) delete tagPos[k];
    if (mode === "out") tagPos.dep = [XX, 0, -z * 62];
    if (mode === "mid" || mode === "high") delete tagPos.wind;
    if (mode === "e45" || mode === "mid" || mode === "high") tagPos.dw = [RWL * 0.2, PA, z * (OFF + 75)]; }   // keep the label off the entry line, which joins at midfield
  function drawTags() {
    const center = S.project([(BX + XX) / 2, PA, side * OFF * .5], false);
    for (const e of tagEls) {
      const p = mode === "high" ? null : tagPos[e.dataset.k];
      e.style.display = p ? "" : "none";
      if (!p) continue;
      const q = S.project(p, false);
      // Grow toward the inside of the pattern. Blend across the center
      // during a camera change instead of flipping by the entire tag width.
      const shift = p[3] === "in" ? 50 + 50 * Math.tanh((q.x - center.x) / 36) : 50;
      e.style.transform = `translate3d(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px,0) translate(-${shift}%,-50%)`;
    }
  }
  // camera: look straight across the runway from the side away from the pattern, then fit the whole scene in the stage
  // Leave room for the wind on the far side of the field and for phone-sized labels.
  const BOX = {
    circuit:[BX-18, XX+18, -84, OFF+58], e45:[BX-18, RWL/2+130, -84, OFF+130],
    mid:[BX-18, RWL+12, -126, OFF+58], high:[BX-8, XX+12, -120, 658],
    out:[-12, XX+130, -84, 140], si:[-252, RWL+10, -84, 40]
  };
  const cam = new T.PerspectiveCamera(34, 1, 0.1, 4000), EL = 69;
  function fit(dur = 1) { const r = F.stage.getBoundingClientRect(); const band = +(F.stage.dataset.band || 0); const asp = r.width / Math.max(1, r.height - band); if (!r.width) return;
    const [x0, x1, low, high] = BOX[mode];
    const za=mode==="mid"||mode==="high"?low:side>0?-155:-104;
    const zb=mode==="circuit"||mode==="mid"?OFF+94:high;
    const zlo = Math.min(za * side, zb * side), zhi = Math.max(za * side, zb * side), tg = [(x0 + x1) / 2, 0, (zlo + zhi) / 2];
    const corners = []; for (const x of [x0, x1]) for (const zz of [zlo, zhi]) for (const y of [0, mode === "high" ? PA+25 : PA]) corners.push(new T.Vector3(x, y, zz));
    cam.aspect = asp; cam.updateProjectionMatrix(); const az = 90; // Fixed north. Right traffic now moves to the other side of the runway.
    let lo = 50, hi = 3000;
    for (let it = 0; it < 30; it++) { const d = (lo + hi) / 2; const e = EL * Math.PI / 180, a = az * Math.PI / 180; cam.position.set(tg[0] + d * Math.cos(e) * Math.cos(a), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(e) * Math.sin(a)); cam.lookAt(...tg); cam.updateMatrixWorld();
      const ok = corners.every((c) => { const q = c.clone().project(cam); return Math.abs(q.x) < 0.96 && q.y < 0.86 && q.y > -Math.min(.94,1-30/r.height); }); if (ok) hi = d; else lo = d; }
    // Aim for a 32 px span so the nose and heading are legible even
    // on the longer overflight route. Keep the circuit itself in view.
    const feetPerPixel = 2 * hi * Math.tan(cam.fov * Math.PI / 360) / (r.height - band);
    planeScale = Math.min(3.4, Math.max(.92, feetPerPixel * 32 / 36));
    const model = S.pivot.children[0];
    model.scale.setScalar(planeScale);
    model.position.copy(S.CG).multiplyScalar(-planeScale);
    S.setView({ tg, az, el: EL, d: hi, fixedFrame:true }, still ? 1 : dur);
  }
  const watch = new ResizeObserver(() => fit());
  watch.observe(F.stage);
  // Scrubbing pauses, including for reduced motion. Resume from the selected
  // point. Time off screen never skips a leg when the student returns.
  const play = h("button", { type:"button", class:"btn small" });
  const seek = h("input", { type:"range", min:0, max:1000, value:0, "aria-label":"Position along the flight path" });
  const phase = h("span", { class:"path-phase" });
  function syncPlay() { play.textContent = paused ? "Play" : "Pause"; S.kick(); }
  function pauseAt(s) {
    paused = true;
    elapsed = s;
    then = null;
    // Selecting a leg also works when the timeline is visible but the WebGL
    // stage is off screen and its IntersectionObserver has stopped rendering.
    positionAt(s);
    syncPlay();
  }
  let legChips;
  function follow() {
    pick = "live";
    legChips?.set(pick);
    curTag = null;
    positionAt(Math.min(P.len, elapsed));
  }
  play.onclick = () => {
    if (paused && elapsed >= P.len) elapsed = 0;
    if (pick !== "live") follow();
    paused = !paused;
    then = null;
    syncPlay();
  };
  seek.oninput = () => {
    if (pick !== "live") follow();
    pauseAt(P.len * seek.valueAsNumber / 1000);
  };
  F.ctrl.append(h("div", { class:"path-time" }, play, seek, phase));
  const SPEED = 36, bufferSize = new T.Vector2();
  function frameAt(now) { const r = S.renderer.getDrawingBufferSize(bufferSize); if (r.x !== res.x || r.y !== res.y) { res.copy(r); mats.forEach((m) => m.resolution.copy(res)); }
    if (!paused && then != null) elapsed += Math.min(.15, Math.max(0, (now - then)/1000)) * SPEED;
    then = now;
    if (!paused && elapsed > P.len + (P.loop ? 0 : 45)) elapsed = 0;
    positionAt(Math.min(P.len, elapsed));
    drawTags();
    return !paused;
  }
  function positionAt(s) {
    const fraction = String(Math.round(s/P.len*1000));
    if (seek.value !== fraction) seek.value = fraction;
    const S0 = P.S; let lo = 0, hi = S0.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S0[m].s <= s) lo = m; else hi = m; }
    const a = S0[lo], b = S0[hi], t = Math.min(1, Math.max(0, (s - a.s) / Math.max(1e-6, b.s - a.s)));
    const p = a.p.map((v, i) => v + (b.p[i] - v) * t); let dy = b.yaw - a.yaw; while (dy > 180) dy -= 360; while (dy < -180) dy += 360;
    S.pivot.position.set(p[0], p[1] + S.CG.y * planeScale, p[2]); S.setAttitude({ yaw: a.yaw + dy * t, bank: a.bank + (b.bank - a.bank) * t, pitch: a.pitch + (b.pitch - a.pitch) * t });
    shArr.array.set([p[0], 0, p[2], p[0], Math.max(0, p[1]), p[2]]); shArr.needsUpdate = true; shadow.visible = p[1] > 1.5;
    if (a.tag !== curTag) {
      curTag = a.tag;
      phase.textContent = NAME[curTag];
      if (pick === "live") { setAccent(); if (mode === "circuit") say(curTag); }
    }
    profile.at(s/P.len,p[1]);
    const alt = Math.round(p[1] * 20 / 50) * 50;
    const value = NAME[a.tag] + ", about " + alt + " feet above the ground";
    if (seek.getAttribute("aria-valuetext") !== value) {
      seek.setAttribute("aria-valuetext", value);
      F.corner("tr", alt.toLocaleString("en-US") + " ft AGL");
    }
  }
  function goToLeg(tag) {
    const samples = P.S.filter(o => o.tag === tag);
    if (!samples.length) return;
    // Freeze on the named straight, clear of the adjacent turns. Dense
    // samples on a curve would otherwise move the pause toward the bank.
    const leg = {dep:[0,(RWL+XX-37)/2], xw:[2,side*OFF/2], dw:[0,RWL/2],
      base:[2,side*OFF/2], final:[0,BX*.41], cross:[2,0]};
    if(mode==="mid")leg.join=[2,0];
    if(!leg[tag]||mode==="out")return pauseAt((samples[0].s+samples.at(-1).s)/2);
    const [axis,goal]=leg[tag];
    const error=o=>Math.abs(o.p[axis]-goal);
    pauseAt(samples.reduce((best,o)=>error(o)<error(best)?o:best).s);
  }
  function say(k) { const L = LEGS[k] || ENTRY[k]; if (!L) return; F.caption(L[0], L[1]); F.explain(L[2]); }
  // controls: direction, then legs (legs page) or entries (entries page)
  const r1 = row(F.ctrl, "Pattern");
  chips(r1, [["-1", "Left traffic"], ["1", "Right traffic"]], String(side), v => {
    side = +v;
    rebuild();
    fit(740);
    intro();
    if (pick !== "live") say(pick);
    positionAt(Math.min(P.len, elapsed));
  }, { label:"Pattern direction" });
  if (opts.entries) {
    const r2 = row(F.ctrl, "Fly");
    chips(r2, [["e45", "45° entry"], ["high", "Overfly + 45°"], ["mid", "Direct midfield"], ["out", "Departure"], ["si", "Straight-in"], ["circuit", "Full circuit"]], mode, v => {
      mode = v;
      elapsed = 0;
      then = null;
      rebuild();
      fit(630);
      intro();
      if (paused) goToLeg(({high:"cross", circuit:"dw", out:"dep", si:"final"})[mode] || "join");
      else positionAt(0);
    }, { label:"Entries and exits" });
  } else {
    const r2 = row(F.ctrl, "Leg");
    r2.classList.add("path-legs");
    legChips = chips(r2, [["live", "Follow"], ["dep", "Departure"], ["xw", "Crosswind"], ["dw", "Downwind"], ["base", "Base"], ["final", "Final"]], "live", chooseLeg, { label:"Pattern leg" });
  }
  function chooseLeg(v) {
    pick = v;
    setAccent();
    if (v === "live") {
      if (curTag) say(curTag);
      paused = false;
      then = null;
      syncPlay();
    } else {
      goToLeg(v);
      say(v);
    }
  }
  function intro() {
    if (mode !== "circuit" && ENTRY[mode]) return say(mode);
    F.caption((side < 0 ? "Left" : "Right") + " traffic · runway " + runway, "Pick a leg, or follow the airplane");
    F.explain((side < 0 ? "For an airplane at this nontowered airport, use left turns unless approved indicators show right traffic." : "Check for approved right turn indicators and the published pattern for this runway.") +
      ' <span class="src">14 CFR 91.126(b)</span>');
  }
  rebuild(); fit(); intro();
  if (paused) goToLeg(opts.entries ? "join" : "dw");
  else positionAt(0);
  syncPlay();
  S.animate(frameAt, { idle:true });
  return { destroy() { watch.disconnect(); kill(windL); [ghost, faint, drops, accent, entryL, shadow].forEach(kill); mats.forEach((m) => m.dispose()); S.destroy(); F.destroy(); } };
}
