// Frontal cross-section in ink 3D (PHAK Ch 12): a slab of the atmosphere cut west to east. The frontal surface (blue) is the
// boundary between the air masses: a cold front's cold air wedges under steeply and shoves warm air up into cumulonimbus; a warm
// front's warm air slides up a shallow slope, so layered clouds run far ahead. Flows run continuously while on screen: air moving
// along the surface, rain, and the ground sliding west under the front (the front advancing east). Place an airport ahead of it, at the boundary or
// behind it and compare the local weather. Vertical scale is greatly exaggerated; distances are not to scale.
import { frame, chips } from "./base.js?v=026efb1c50";
import { placeProjected } from "./label-layout.js?v=026efb1c50";
import { planeStage } from "./planestage.js?v=026efb1c50";
import { reduced } from "../core/util.js?v=026efb1c50";
import { LineSegments2 } from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { LineSegmentsGeometry } from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { LineMaterial } from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
// One possible passage over a U.S. airport. The trend and the wind shift
// matter more than a particular compass direction. See AWH 11.3.
const WX = {
  cold: {
    before: ["Towers nearby", "Dry so far", "Good locally", "S, increasing", "Warm, humid", "Falling",
      "Where could the first storm be?", "Lift ahead of the front can start a line of storms before the cooler air reaches you. Check reports and radar upstream."],
    at: ["Cumulonimbus", "Heavy showers", "Poor", "Variable, gusty", "Cooling quickly", "Near its low",
      "Wind shift at the field", "In this example a sharp wind shift and heavy rain arrive together. Stay well clear of the storms and their outflow."],
    after: ["Cumulus", "Showers easing", "Improving", "WNW, gusty", "Cooler, drier", "Rising",
      "Better view, still bumpy", "Behind this front the rain is easing. Gusts and turbulence can persist. Check for a runway change and review your crosswind limits."]
  },
  warm: {
    before: ["Lowering layers", "Steady rain", "Poor", "SSE", "Cool, moist", "Falling",
      "A low ceiling ahead of the line", "Moist air slides up over colder air. The cloud base can lower and rain spread over the field long before the boundary arrives at the surface."],
    at: ["Stratus", "Drizzle", "Poor", "Variable", "Warming", "Leveling off",
      "The warm air reaches you", "A rise in temperature and a wind shift are clues to the passage. Low clouds and drizzle can still keep you on the ground."],
    after: ["Stratocumulus", "A few showers", "Hazy", "SSW", "Warm, moist", "Nearly steady",
      "Check the haze", "The ceiling can lift while warm, moist air lingers. Check the actual visibility and reports along the route before launching."]
  }
};
// Put the wind shift under the three position buttons, even on a phone.
const ROWS = [["Wind",3], ["Clouds",0], ["Weather",1], ["Visibility",2], ["Air",4], ["Pressure",5]];
const INK = 0xd4e8ff, ACC = 0x63abff, RED = 0xff8c78, GOLD=0xffcc63;
const XW = 46, ZD = 9, TOPY = 31;   // the slab: x from -XW (west) to +XW (east), z from -ZD to +ZD; y up
// frontal surface profiles (x at height y). The first point is the ground
// contact. The warm front starts west of center to stretch its wedge.
const WX0 = -21;
const PROF = { cold: [[0, 0], [-3, 5], [-7, 10], [-14, 16], [-25, 21], [-40, 24.5]], warm: [[WX0, 0], [-8, 1.9], [6, 4.1], [20, 6.6], [34, 9.4], [XW, 12]] };
// Overlapping lobes form a connected tower, a spreading anvil or
// broad sheets as seen in profile. Radii and heights are in section units.
const CLOUDS = {
  cold: [
    { name:"Cumulonimbus", tag:[3,34,0], storm:true,
      puffs:[[-3,6,0,4],[3,7,1,6.5],[8,7,1,5],[12,6,0,3],[-1,10,-1,4],
        [6,10,2,5.4],[2,13,-1,5.7],[7,15,1,4.9],[3,17,1,5],[1,19,-1,4.4],
        [6,20,1,4],[4,23,0,4.5],[7,25,-1,4.3],[2,26,0,4],[3,28,0,3.7]],
      anvil:[[-1,27,0,6],[7,27.5,0,9],[15,28,0,7.5],[21,28.5,1,4.5],[25,29,1,2.7]] },
    { name:"Towering cumulus", tag:[28,18,0],
      puffs:[[21,6,0,3.6],[26,6,1,4.5],[31,6,0,3],[24,9,0,3.5],[28,9,1,3.3],[25,11.5,0,3.4],[26,13.5,1,2.3]] },
    { name:"Cumulus", tag:[-32,15,0],
      puffs:[[-36,8,0,2.5],[-33,8,1,3.6],[-29,8,0,3],[-31,10,0,3.3],[-27,8,-1,2],[-23,8,0,1.5]] }
  ],
  warm: [
    // PHAK 12: stratocumulus and possible showers behind the front,
    // stratiform cloud and drizzle as it passes.
    { name:"Stratocumulus", tag:[-36,13.6,0], flat:.95, base:8.4,
      puffs:[[-43,8.8,0,2.3],[-40.4,9,1,2.9],[-37.6,8.8,-.5,2.4],[-33.4,8.9,0,2.4],[-30.8,9.1,1,3],[-28.2,8.8,0,2.1]] },
    { name:"Stratus", tag:[-24,6.2,0], flat:.3, base:2.3,
      puffs:[[-24.5,2.9,0,3.4],[-21,3,1,4],[-17.5,3.2,0,3.2]] },
    { name:"Nimbostratus", tag:[-6,11.8,0], flat:.5, storm:true,
      puffs:[[-12.5,4.8,0,4.4],[-7,5.3,1,6],[-.5,6.2,-1,6],[5.5,7.1,0,4.8],[9.5,7.9,0,3]] },
    { name:"Altostratus", tag:[8,15.5,0], flat:.36,
      puffs:[[8,10.8,0,5.5],[15,11.6,0,6.5],[22.5,12.6,1,5.8],[28,13.5,0,4]] },
    { name:"Cirrostratus", tag:[17,20.5,0], flat:.22,
      puffs:[[22,17.4,0,5],[29,18.1,1,6],[36,18.8,0,5.5],[41.5,19.3,0,3.5]] },
    { name:"Cirrus", tag:[19,26.5,0], wisps:[[29,24.2,0],[36,26.8,1],[40.5,23.6,-1]] }
  ]
};
const RAIN = { cold: [-1, 10, 6, 1.6, "Heavy showers"], warm: [-14, 8, 3.4, 0.7, "Steady rain"] };   // x0, x1, top y, streak speed scale, label
const SHOWERS = { warm: [[-42, -38.5, 8.2, 14], [-24, -18, 2.3, 7]] };   // extra bands: x0, x1, top y, streaks
const YOU = { cold: { before: 37, at: 0, after: -38 }, warm: { before: -5, at: WX0, after: -36 } };
export function mount(host, opts = {}) {
  const F = frame(host, { cls: "capin fr3d", corners: { tl: "Cold front ▶", tr: "Not to scale" } });
  const still = reduced();
  const empty = (THREE) => ({ root: new THREE.Group(), parts: {}, meshes: [], pose() {} });
  const S = planeStage(F.stage, { view: { tg: [0, 13, 0], az: 98, el: 14, d: 170 }, orbit: true, maxFps: 30, model: empty, cg: [0, 0, 0], fov: 30 }); const T = S.THREE;
  const world = new T.Group(); S.scene.add(world); let dyn = new T.Group(); world.add(dyn);
  const res = new T.Vector2(1, 1), mats = [];
  const lm = (color, width, opacity, dash) => { const m = new LineMaterial({ color, linewidth: width, transparent: true, opacity, depthWrite: false, dashed: !!dash, dashSize: dash ? dash[0] : 1, gapSize: dash ? dash[1] : 1 }); mats.push(m); return m; };
  const segs = (pairs, mat, parent = world) => { const g = new LineSegmentsGeometry(); g.setPositions(new Float32Array(pairs.flat(2))); const l = new LineSegments2(g, mat); if (mat.dashed) l.computeLineDistances(); l.frustumCulled = false; l.renderOrder = 4; parent.add(l); return l; };
  const poly = (pts) => { const out = []; for (let i = 0; i + 1 < pts.length; i++) out.push([pts[i], pts[i + 1]]); return out; };
  // ground slab: outline, faint cross lines, and ground lines that slide west under the front (= the front moving east)
  const mInk = lm(INK, 1.3, 0.7), mFaint = lm(INK, 1, 0.12), mSlide = lm(INK, 1.2, 0.3, [2.2, 5]);
  segs([[[-XW, 0, -ZD], [XW, 0, -ZD]], [[-XW, 0, ZD], [XW, 0, ZD]], [[-XW, 0, -ZD], [-XW, 0, ZD]], [[XW, 0, -ZD], [XW, 0, ZD]], [[-XW, -2, ZD], [XW, -2, ZD]], [[-XW, 0, ZD], [-XW, -2, ZD]], [[XW, 0, ZD], [XW, -2, ZD]]], mInk);
  const fl = []; for (let x = -XW + 10; x < XW; x += 10) fl.push([[x, 0, -ZD], [x, 0, ZD]]); segs(fl, mFaint);
  const slide = []; for (const z of [-ZD * 0.6, 0, ZD * 0.6]) slide.push([[XW, 0.05, z], [-XW, 0.05, z]]); segs(slide, mSlide);
  // Bake soft directional tones into the vertices once per section. Both
  // the hardware and software renderers support these ordinary triangles.
  const body = new T.MeshBasicMaterial({vertexColors:true});
  const outline = new T.MeshBasicMaterial({color:0xc0dcf7, side:T.BackSide});
  const coldFill = new T.MeshBasicMaterial({color:ACC,transparent:true,opacity:.095,side:T.DoubleSide,depthWrite:false});
  const surfMat = new T.MeshBasicMaterial({color:0x305988,transparent:true,opacity:.31,side:T.DoubleSide,depthWrite:false});
  const unitLobe=new T.SphereGeometry(1,10,8).toNonIndexed().attributes.position;
  const mWisps = lm(0xf4f9ff, 2.2, .95), mWispsF = lm(INK, 1.3, .6);
  function cloud(c) {
    const verts=[], edges=[], colors=[];
    const lo=new T.Color(c.storm?0x20344b:0x314d6c), hi=new T.Color(c.storm?0x799dbc:0xabc8e4);
    const tint=new T.Color();
    // Keep tower bases level as the vertical exaggeration changes.
    const floor=c.base??(c.flat?1:c.storm?5:4.8);
    const p=unitLobe;
    function lobe([x,y,z,r],flat){
      const h=flat*.72;
      for(let k=0;k<p.count;k++){
        const a=p.getX(k), b=p.getY(k), d=p.getZ(k);
        const py=Math.max(floor,y+b*h*r)*ys, size=r+.18;
        verts.push(x+a*r,py,z+d*r*.75);
        edges.push(x+a*size,py+b*.18,z+d*size*.75);
        const tone=Math.min(1,Math.max(0,.29+.27*b-.13*a+.06*d+.22*(py/ys/30)));
        tint.copy(lo).lerp(hi,tone);
        colors.push(tint.r,tint.g,tint.b);
      }
    }
    c.puffs.forEach(([x,y,z,r],j)=>{
      lobe([x,y,z,r],c.flat||.92);
      // Small irregular lobes break up the profile of rising cumulus.
      if(c.flat||S.renderer.isDiagram)return;
      for(let k=0;k<3;k++){
        const a=2.1*k+j*3.79, h=(j*7+k*3)%11;
        lobe([x+.91*r*Math.cos(a), y+.6*r*Math.sin(a), z+r*.38, r*(.18+.02*h)],1);
      }
    });
    for(const p of c.anvil||[]) lobe(p,.25);
    for(const [points,paint] of [[edges,outline],[verts,body]]){
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(points,3));
      if(paint===body)g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      dyn.add(new T.Mesh(g,paint));
    }
  }
  // labels (HTML, projected each frame)
  let tags=[];
  function tag(text,at,cls=""){
    const e=document.createElement("span");
    e.className="fr3-tag "+cls;
    e.textContent=text;
    e.setAttribute("aria-hidden","true");
    F.stage.append(e);
    tags.push({e,at});
  }
  function placeTags() {
    placeProjected(F.stage, tags, t => S.project([t.at[0], t.at[1] * ys, t.at[2]], false),
      F.stage.clientWidth < 560 ? 50 : 34);
  }
  // flows: dashed lines that drift along their direction while the flow runs
  let ys = 1.5, rain = null, rainArr = null, rainN = 0, rainSeed = [], you = null;
  let kind = opts.kind || "cold";
  let pos = Object.hasOwn(WX[kind], opts.initial?.pos) ? opts.initial.pos : "before";
  const mSurf = lm(ACC, 3, 1), mSurfF = lm(ACC, 1.2, 0.45), mWarm = lm(RED, 2, 0.8, [2.6, 3.4]), mCold = lm(0x7fb0ff, 2, 0.8, [2.6, 3.4]), mRain = lm(0x9fc3ff, 1.6, 0.85), mYou = lm(GOLD, 2.2, 1), mSym = lm(ACC, 2, 1), mSymR = lm(RED, 2, 1);
  const fieldAnchor=[0,-3.2,ZD+2], mArrowR=lm(RED,1.85,1), mArrowB=lm(ACC,1.85,1);
  const symFill = new T.MeshBasicMaterial({ color: ACC }), symFillR = new T.MeshBasicMaterial({ color: RED });
  function build() { world.remove(dyn); dyn.traverse((o) => o.geometry && o.geometry.dispose()); dyn = new T.Group(); world.add(dyn); tags.forEach(({ e }) => e.remove()); tags = [];
    const P0 = PROF[kind], P = P0.map(([x, y]) => [x, y * ys]), sy = (pts) => pts.map(([x, y, z]) => [x, y * ys, z]);
    // the frontal surface, extruded across the slab, with the blue profile on both faces
    const g = new T.BufferGeometry(), vs = []; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; vs.push(a[0], a[1], -ZD, b[0], b[1], -ZD, b[0], b[1], ZD, a[0], a[1], -ZD, b[0], b[1], ZD, a[0], a[1], ZD); }
    g.setAttribute("position", new T.Float32BufferAttribute(vs, 3)); const sm = new T.Mesh(g, surfMat); sm.renderOrder = 2; dyn.add(sm);
    // the cold-air wedge: a faint blue fill of the cross-section under the frontal surface, on both faces
    const sh = new T.Shape(); const x0=P[0][0]; sh.moveTo(x0, 0); P.forEach(([x, y]) => sh.lineTo(x, y)); const end = P[P.length - 1]; sh.lineTo(end[0] < 0 ? -XW : XW, end[1]); sh.lineTo(end[0] < 0 ? -XW : XW, 0); sh.lineTo(x0, 0);
    for (const z of [ZD, -ZD]) { const m = new T.Mesh(new T.ShapeGeometry(sh), coldFill); m.position.z = z; m.renderOrder = 2; dyn.add(m); }
    segs(poly(P.map(([x, y]) => [x, y, ZD])), mSurf, dyn); segs(poly(P.map(([x, y]) => [x, y, -ZD])), mSurfF, dyn);
    const zs = []; for (let i = 1; i < P.length; i++) zs.push([[P[i][0], P[i][1], -ZD], [P[i][0], P[i][1], ZD]]); segs(zs, mSurfF, dyn);
    // weather-map symbol along the front on the ground: blue triangles (cold) pointing east, red half-circles (warm)
    for (let z = -ZD + 3; z <= ZD - 3; z += 6) { if (kind === "cold") { const t = new T.BufferGeometry(); t.setAttribute("position", new T.Float32BufferAttribute([0, 0.1, z - 1.6, 2.6, 0.1, z, 0, 0.1, z + 1.6], 3)); const m = new T.Mesh(t, symFill); m.material.side = T.DoubleSide; dyn.add(m); }
      else { const c = new T.CircleGeometry(1.6, 16, -Math.PI / 2, Math.PI); c.rotateX(-Math.PI / 2); c.translate(x0, 0.1, z); const m = new T.Mesh(c, symFillR); m.material.side = T.DoubleSide; dyn.add(m); } }
    segs([[[x0, 0.08, -ZD], [x0, 0.08, ZD]]], kind === "cold" ? mSym : mSymR, dyn);
    // Cirrus: hooked streaks, each a small bundle of curved filaments.
    function wisps(list) {
      const core=[], fine=[];
      for(const [x,y,z] of list) for(const [dx,dy,len] of [[0,0,1],[-1.4,-.9,.8],[1.2,.8,.7]]) {
        const pts=Array.from({length:13},(_,i)=>{
          const t=i/12, hook=Math.max(0,(t-.72)/.28);
          return [x+dx+len*(9*t-5-1.1*hook*hook), (y+dy+len*(2.2*t*t+.35*Math.sin(hook*Math.PI*.8)))*ys, z];
        });
        (len===1?core:fine).push(...poly(pts));
      }
      segs(fine,mWispsF,dyn); segs(core,mWisps,dyn);
    }
    CLOUDS[kind].forEach((c) => { if (c.wisps) wisps(c.wisps); else cloud(c); tag(c.name, c.tag); });
    // air flow along the surface: warm air (red dashes) and cold air (blue dashes) near the ground
    const fy = (x) => { for (let i = 0; i + 1 < P0.length; i++) { const [a, b] = [P0[i], P0[i + 1]]; if ((x - a[0]) * (x - b[0]) <= 0) return a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0] || 1)); } return P0[P0.length - 1][1]; };
    function wind(pts,warm){
      const line=sy(pts);
      segs(poly(line),warm?mWarm:mCold,dyn);
      // Static arrowheads keep flow directions readable in reduced motion.
      const head=[];
      for(let j=1;j<line.length;j+=2){
        const [x,y,z]=line[j], [a,b]=line[j-1], d=Math.hypot(x-a,y-b);
        const u=(x-a)/d, v=(y-b)/d;
        for(const s of [-1,1]) head.push([[x,y,z],[x-1.7*u-s*v,y-1.7*v+s*u,z]]);
      }
      segs(head,warm?mArrowR:mArrowB,dyn);
    }
    if (kind === "cold") {
      wind([[35,2,ZD],[16,2.7,ZD],[7,4,ZD],[4,9,ZD],[3,16,ZD],[5,24,ZD]],true);
      wind([[-44,1.2,ZD],[-25,1.2,ZD],[-10,1.4,ZD],[-2.5,1.6,ZD]]);
      wind([[-44,4,ZD],[-19,4.5,ZD],[-10,4.5,ZD]]);
      tag("Steep slope", [-27,23,0], "acc");
      tag("Warm air",[32,23,0],"big warm");
      tag("Cold air",[-16,6.5,ZD],"big");
    } else {
      wind([[-44,1.4,ZD],[-27,1.4,ZD],[-16,fy(-16)+1.3,ZD],[4,fy(4)+1.5,ZD],[24,fy(24)+1.6,ZD],[44,fy(44)+1.6,ZD]],true);
      wind([[44,1.2,ZD],[22,1.2,ZD],[2,1.2,ZD]]);
      tag("Gentle slope",[17,fy(17),ZD],"acc");
      tag("Warm air",[-22,22,0],"big warm");
      tag("Cold air",[38,4.4,ZD],"big");
    }
    F.corner("tl", kind === "cold" ? "Cold front ▶" : "Warm front ▶");
    // rain streaks under the main cloud: short lines that fall and wrap
    const [r0, r1] = RAIN[kind]; rainN = kind==="cold"?92:45; rainSeed = Array.from({ length: rainN }, (_, i) => [r0 + Math.random() * (r1 - r0), Math.random(), (Math.random() * 2 - 1) * ZD * 0.8]);
    for (const [a, b, h, n] of SHOWERS[kind] || []) for (let i = 0; i < n; i++) rainSeed.push([a + Math.random() * (b - a), Math.random(), (Math.random() * 2 - 1) * ZD * 0.4, h]);
    rainN = rainSeed.length;
    rain = segs(Array.from({ length: rainN }, () => [[0, 0, 0], [0, 1, 0]]), mRain, dyn); rainArr = rain.geometry.attributes.instanceStart.data;
    // Move only the small field marker when the student changes position.
    you=segs([ [[-3,.4,ZD],[3,.4,ZD]], [[0,.4,ZD],[0,5.4,ZD]],
      [[0,5.4,ZD],[2.5,4.7,ZD]], [[2.5,4.7,ZD],[0,3.9,ZD]] ],mYou,dyn);
    tag("Field",fieldAnchor,"you");
    placeField();
    fit();
  }
  function placeField(){
    fieldAnchor[0]=you.position.x=YOU[kind][pos];
    S.kick();
  }
  const rainUpd = (now) => { if (!rainArr) return; const [, , top0, sp] = RAIN[kind], top = top0 * ys; const t = still ? 0.4 : now / 1000; for (let i = 0; i < rainN; i++) { const [x, ph, z, h] = rainSeed[i]; const f = (ph + t * 0.55 * sp) % 1, y = (h ? h * ys : top) * (1 - f); rainArr.array.set([x - 0.3, y, z, x, Math.max(0, y - 1.3), z], i * 6); } rainArr.needsUpdate = true; };
  // camera: fit the slab and the tallest cloud on any stage size
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 4000);
  function fit(dur = 1) { const r = F.stage.getBoundingClientRect(); if (!r.width) return; const asp = r.width / Math.max(1, r.height - 34);  
    const tg = [0, TOPY * ys * 0.46, 0], az = 96, el = 10;
    const pts = []; for (const x of [-XW, XW]) for (const z of [-ZD, ZD]) for (const y of [-4, TOPY * ys]) pts.push(new T.Vector3(x, y, z)); cam.aspect = asp; cam.updateProjectionMatrix(); let lo = 30, hi = 2000;
    for (let it = 0; it < 30; it++) { const d = (lo + hi) / 2, e = el * Math.PI / 180, a = az * Math.PI / 180; cam.position.set(tg[0] + d * Math.cos(e) * Math.cos(a), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(e) * Math.sin(a)); cam.lookAt(...tg); cam.updateMatrixWorld();
      const ok = pts.every((c) => { const q = c.clone().project(cam); return Math.abs(q.x) < 0.98 && q.y < 0.8 && q.y > -0.95; }); if (ok) hi = d; else lo = d; }
    S.setView({ tg, az, el, d: hi }, dur); }
  const ysFor = () => { const r = F.stage.getBoundingClientRect(); const asp = r.width / Math.max(1, r.height - 34); return Math.round(Math.max(1.15, Math.min(2.1, (2 * XW) / (TOPY * asp * 1.05))) * 20) / 20; };
  const observer = new ResizeObserver(() => {
    const n=ysFor();
    if(Math.abs(n-ys)>.01){ys=n;build();}
    else fit();
  });
  observer.observe(F.stage);
  const panel = document.createElement("div");
  panel.className = "fr-cmp";
  panel.setAttribute("aria-live","polite");
  panel.setAttribute("aria-atomic","true");
  function draw(rebuild=true) {
    if(rebuild) build(); else placeField();
    const report=WX[kind][pos];
    const name=kind==="cold"?"Cold":"Warm";
    const when=pos==="before"?"Ahead of the front":pos==="at"?"During passage":"Behind the front";
    panel.innerHTML=`<span>Example at your field</span><dl>${ROWS.map(([key,i])=>`<div><dt>${key}</dt><dd>${report[i]}</dd></div>`).join("")}</dl>`;
    F.caption(`${name} front · ${when}`, report[6]);
    F.explain(report[7]+` <span class="src">AWH 11 · Height exaggerated</span>`);
  }
  chips(F.ctrl, [["cold", "Cold front"], ["warm", "Warm front"]], kind, (v) => { kind = v || kind; draw(); }, { label: "Front" });
  chips(F.ctrl, [["before", "Ahead"], ["at", "Passing"], ["after", "Behind"]], pos, (v) => { pos = v || pos; draw(false); }, { label: "Where you are" });
  F.ctrl.append(panel); ys = ysFor(); draw();
  S.animate((now) => { const r = S.renderer.getDrawingBufferSize(new T.Vector2()); if (r.x !== res.x || r.y !== res.y) { res.copy(r); mats.forEach((m) => m.resolution.copy(res)); }
      // the drifting dashes: shift every dashed material each frame (the slide lines move west, the flows along their direction)
      if (!still) { const ph = now / 900; mats.forEach((m) => { if (m.dashed) m.dashOffset = -ph * (m.dashSize + m.gapSize); }); }
      rainUpd(now); placeTags(); return !still; }, { idle: still, ambient: !still });
  return {destroy(){
    observer.disconnect();
    tags.forEach(({e})=>e.remove());
    // planeStage disposes active materials. Also free variants previously
    // initialized by the other front and no longer in the scene.
    const spare=new Set([...mats,symFill,symFillR]);
    world.traverse(o=>spare.delete(o.material));
    spare.forEach(m=>m.dispose());
    S.destroy();
    F.destroy();
  }};
}
