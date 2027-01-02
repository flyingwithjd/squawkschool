// Combustion: normal burn vs detonation vs preignition on a 3D cutaway of one horizontal cylinder (planeStage): head with
// intake and exhaust valves, two spark plugs (one per magneto), piston, rod and crank; a cylinder-pressure trace over crank
// angle sits in a strip under it. Tap a case to run one cycle (it stops by itself, no frames while idle); compare at the same crank angle.
// Facts, PHAK 7 (Detonation, Preignition): detonation is an uncontrolled, explosive ignition of the mixture in the
// combustion chamber; it causes excessive temperatures and pressures and can damage pistons, valves and rings. Causes:
// a lower fuel grade than specified, very high manifold pressure with low RPM, high power with an excessively lean
// mixture, and extended ground operation or steep climbs where cylinder cooling is reduced. Preventives: the right fuel
// grade, cowl flaps open on the ground, an enriched mixture and a shallow climb, and watching the engine instruments.
// Preignition is ignition before the normally timed spark, from residual hot spots: a carbon deposit on a spark plug, a
// cracked spark plug insulator or other cylinder damage; it causes power loss and high temperatures. The two can occur
// together, and one can cause the other. Spark timing, flame speeds and the pressure curves are illustrative.
import { frame, chips, row, slider } from "./base.js?v=026efb1c50";
import { planeStage } from "./planestage.js?v=026efb1c50";
import { modelKit, fitView } from "./section-models.js?v=026efb1c50";
import { h, s, reduced } from "../core/util.js?v=026efb1c50";
import * as THREE from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { T, L, P, C, R, INK, GRAY, DIM, ACC } from "./kit.js?v=026efb1c50";
import { COL } from "./dial.js?v=026efb1c50";
const A0 = -90, A1 = 90, SPARK = -20, KNOCK = 14, HOT = -55;
// cylinder pressure (0-1 scale) at crank angle a (deg after top dead center) for each case
export function press(kind, a) {
  const comp = 0.18 + 0.32 * Math.exp(-((a / 38) ** 2)); // compression only (motoring)
  if (kind === "none") return comp;
  const burn = (st, pk, w, amp) => (a < st ? 0 : amp * Math.exp(-(((a - pk) / w) ** 2)) * Math.min(1, (a - st) / (pk - st + 1e-6) * 1.6));
  if (kind === "pre") return comp + burn(HOT, -4, 22, 0.62);
  const n = comp + burn(SPARK, 14, 20, 0.42); if (kind !== "det" || a < KNOCK) return n;
  const k = a - KNOCK; return n + 0.38 * Math.exp(-k / 7) * (0.6 + 0.4 * Math.cos(k * 1.9));
}
const SAY = {
  normal: ["Normal combustion", "The burn takes time. Pressure peaks just after the piston passes the top."],
  det: ["Detonation", "The spark comes on time. Some remaining mixture ignites abruptly and pressure spikes."],
  pre: ["Preignition", "A hot spot starts the burn before the spark. Rising pressure fights the piston."],
};
const CAUSE = {
  normal: `<p>Two flame fronts spread out from the spark plugs. The piston can use the pressure to turn the crankshaft as it starts down. Compare the other burns at the same crank angle. Timing and pressure here are illustrative.</p>`,
  det: `<p>The gray curve shows the normal burn. The sudden spike above it can damage a piston or valve. Low-octane fuel, excessive heat or an overly lean mixture at high power can set this up.</p><p>Detonation can be hard to detect. Use the airplane’s procedures for power, mixture and cooling. A smoother sound cannot rule out damage. <span class="src">PHAK 7</span></p>`,
  pre: `<p>A glowing deposit or damaged plug can start the burn while the piston is still compressing the charge. Look left of the spark mark for the early rise above the gray curve.</p><p>Preignition and detonation can trigger each other. Heat and power loss can accompany either. Follow the airplane’s procedures and have suspected damage evaluated. <span class="src">PHAK 7</span></p>`,
};
// ---------- 3D cylinder (inches; x along the cylinder axis, head at left, crank at right; y up; cut plane z = 0, back half kept) ----------
const BR = 2.56, CR = 2.19, ROD = 7.0, PIN = 1.8, CLR = 0.25, XC = CLR + PIN + ROD + CR, DOME = 0.9, BAR = 7.9, D = Math.PI / 180;
const domeX = (y) => -DOME * (1 - (y / BR) ** 2);                    // chamber roof (head) at height y
export const crownX = (a) => { const th = a * D, px = XC - CR * Math.cos(th), py = CR * Math.sin(th); return px - Math.sqrt(ROD * ROD - py * py) - PIN; };
const edges = (g, ang = 30) => Array.from(new THREE.EdgesGeometry(g, ang).attributes.position.array);
const half = (prof, segs = 32) => { const g = new THREE.LatheGeometry(prof.map(([r, x]) => new THREE.Vector2(r, x)), segs, Math.PI / 2, Math.PI); g.rotateZ(-Math.PI / 2); return g; };   // lathe about x, z <= 0
const cutFace = (pts, depth = 0.04) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth); return g; };
const PLUGS = [{ x: 0.35, y: 1, tip: [0.35, BR - 0.35, 0] }, { x: 0.35, y: -1, tip: [0.35, -BR + 0.35, 0] }];
export const CYL = { BR, CR, ROD, PIN, XC, DOME, BAR, domeX, PLUGS };   // shared with the four-stroke visual (engine4.js)
// Color is baked into the section at construction time. Keep the faces when
// one component is highlighted so the connecting rod can still be followed.
function sectionFinish(K, piston, rod, crank, valves, plugs) {
  const tint = (g, low, high, shade) => {
    const a = g.attributes.position, data = new Float32Array(3 * a.count);
    const dark = new THREE.Color(low), light = new THREE.Color(high), c = new THREE.Color();
    for (let i = 0; i < a.count; i++) {
      const v = shade(a.getX(i), a.getY(i), a.getZ(i));
      c.copy(dark).lerp(light, Math.max(0, Math.min(1, v))).toArray(data, i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(data, 3));
  };
  const finishes = {
    barrel: [0x111d2a, 0x355373, (x,y,z) => 1 + z / BR],
    head: [0x142234, 0x395375, (x,y,z) => 1 + z / BR],
    piston: [0x233c59, 0x7a9cbe, (x,y,z) => .87 - .22*x + z / 6],
    crank: [0x1b324d, 0x486883, (x,y,z) => .41 + .12*y + z / 3],
    rod: [0x35536f, 0x96b6d3, (x,y,z) => .45 + .35*y + .2*z],
    intake: [0x377baa, 0x9fdcfa, (x,y,z) => .9 + z],
    exhaust: [0xa16147, 0xffcf94, (x,y,z) => .9 + z],
    plug: [0x59708b, 0xf1f4ea, (x,y,z) => .65 + z]
  };
  K.faceMat.color.set(0xffffff);
  K.faceMat.vertexColors = true;
  for (const mesh of K.meshes) {
    const kind = mesh.userData.part;
    const g = mesh.geometry;
    tint(g,...(finishes[kind] || finishes.plug));
  }
  // The cut faces lie just in front of the shell. Thin bronze rings at the
  // crown travel with the piston. Each bearing turns around its actual pin.
  // Batch all flat details on each moving part into a single draw.
  const groups = new Map();
  function face(parent, g, color) {
    if (!groups.has(parent)) groups.set(parent,{xyz:[],rgb:[]});
    const {xyz,rgb} = groups.get(parent), c = new THREE.Color(color);
    const a = g.attributes.position;
    for (const index of g.index.array) {
      xyz.push(a.getX(index),a.getY(index),a.getZ(index));
      rgb.push(c.r,c.g,c.b);
    }
    g.dispose();
  }
  const plate = (parent, points, z, color) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y))));
    g.translate(0,0,z);
    face(parent,g,color);
  };
  const band=(parent,x,y,w,h,z,color)=>plate(parent,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],z,color);
  const disc=(parent,x,y,z,outer,color,inner=0) => {
    const g = inner ? new THREE.RingGeometry(inner,outer,32) : new THREE.CircleGeometry(outer,32);
    g.translate(x,y,z);
    face(parent,g,color);
  };
  disc(crank,0,0,-.27,2.97,0x7291af,2.82);
  disc(crank,0,0,-.26,2.58,0x0e1b2b,2.49);
  disc(crank,0,0,-.25,1.03,0x9ab6cd);
  disc(crank,0,0,-.24,.86,0x14283b);
  disc(crank,0,0,-.23,.64,0x354f68);
  // Connecting rod has a recessed web between two shoulders.
  plate(rod,[[.35,-.23],[ROD-1,-.37],[ROD-1,.37],[.35,.23]],.33,0x20354d);
  for (const [x,r] of [[0,.61],[ROD,.83]]) {
    disc(rod,x,0,.37,r,0xa9c4db);
    disc(rod,x,0,.38,r*.85,0x1a2b40);
    disc(rod,x,0,.39,r*.55,0xc99551);
    disc(rod,x,0,.40,r*.37,0xffd486);
  }
  for (const sg of [-1,1]) {
    band(piston,0,sg*(BR-.34),3,sg*.27,.025,0x7599b8);
    for (const x of [.25,.55,.85]) band(piston,x,sg*(BR-.33),.106,sg*.31,.045,0xead299);
    // Liner, a port behind each moving poppet, ceramic and valve stems.
    band(K.root,0,sg*BR,BAR,sg*.09,.018,0x9ab7cd);
    const valve=valves.find(v=>Math.sign(v.userData.vy)===sg);
    const ink=valve.userData.part==="intake"?0x81cafa:0xf1b77f;
    const vp=(x,y)=>[x,y*sg];
    plate(K.root,[vp(-2.22,BR+1.39),vp(-1,BR+1.4),vp(-.9,1.8),vp(-.71,1.63),vp(-.81,.64),vp(-1.59,.6),vp(-1.98,1.08)],.025,0x0b1927);
    band(valve,-4.28,sg*1.06,3.52,sg*.18,.06,0xc4d5e4);
    band(valve,-4.18,sg*.64,.13,sg*1.02,.07,0x7597b8);
    const x=domeX(1.15);
    plate(valve,[vp(x-.23,.88),vp(x,.35),vp(x+.08,.35),vp(x+.08,1.96),vp(x,1.96),vp(x-.23,1.42)],.08,ink);
    const plug=plugs.find(p=>p.userData.side===sg);
    band(plug,.15,sg*(BR+1.6),.4,sg*1.14,.05,0xd7e6ec);
    band(plug,.12,sg*(BR-.31),.46,sg*.91,.05,0xdda556);
    band(plug,-.03,sg*(BR+.59),.75,sg*1.03,.05,0x6e8eaa);
  }
  band(piston,.025,-BR+.05,.29,BR*2-.1,.06,0xb5c9d8);
  for(const [parent,{xyz,rgb}] of groups) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute("color",new THREE.Float32BufferAttribute(rgb,3));
    parent.add(new THREE.Mesh(g,K.faceMat));
  }
}
export function cylModel(_T, { swap = false } = {}) { const K = modelKit(THREE), root = K.root, cutMat = new THREE.MeshBasicMaterial({ color: 0x304659, side: THREE.DoubleSide });
  const addCut = (name, parent, pts) => { const g = cutFace(pts); const o = K.add(name, parent, null, edges(g, 20)); o.add(new THREE.Mesh(g, cutMat)); return o; };
  // barrel: bore surface (back half) and its cut walls with cooling fins
  K.add("barrel", root, half([[BR, 0], [BR, BAR]]), []);
  for (const sg of [1, -1]) { const w = [[0, sg * BR], [BAR, sg * BR], [BAR, sg * (BR + 0.42)]]; for (let x = BAR - 0.5; x > 0.2; x -= 0.62) { w.push([x + 0.12, sg * (BR + 0.42)], [x + 0.12, sg * (BR + 1.25)], [x - 0.12, sg * (BR + 1.25)], [x - 0.12, sg * (BR + 0.42)]); } w.push([0, sg * (BR + 0.42)]); addCut("barrel", root, w); }
  // the barrel's outside and its fins in 3D (back half), so the cut reads as a solid finned cylinder
  K.add("barrel", root, half([[BR + 0.42, 0], [BR + 0.42, BAR]]), []);
  for (let x = BAR - 0.5; x > 0.2; x -= 0.62) { const fg = half([[BR + 0.42, x - 0.12], [BR + 1.25, x - 0.12], [BR + 1.25, x + 0.12], [BR + 0.42, x + 0.12]], 28); const sgm = []; for (let i = 0; i < 28; i++) { const a0 = Math.PI / 2 + (i * Math.PI) / 28, a1 = Math.PI / 2 + ((i + 1) * Math.PI) / 28; sgm.push(x + 0.12, (BR + 1.25) * Math.sin(a0), (BR + 1.25) * Math.cos(a0), x + 0.12, (BR + 1.25) * Math.sin(a1), (BR + 1.25) * Math.cos(a1)); } K.add("barrel", root, fg, sgm); }
  { const hg = half([[BR + 0.6, 0], [BR + 1.6, -0.6], [BR + 1.6, -2.4], [0.4, -2.6]], 28); const sgm = []; for (let i = 0; i < 28; i++) { const a0 = Math.PI / 2 + (i * Math.PI) / 28, a1 = Math.PI / 2 + ((i + 1) * Math.PI) / 28; sgm.push(-0.6, (BR + 1.6) * Math.sin(a0), (BR + 1.6) * Math.cos(a0), -0.6, (BR + 1.6) * Math.sin(a1), (BR + 1.6) * Math.cos(a1)); } K.add("head", root, hg, sgm); }
  // head: domed chamber roof plus a finned head section; valve ports in the cut
  const roof = Array.from({ length: 17 }, (_, i) => { const y = -BR + (2 * BR * i) / 16; return [domeX(y), y]; });
  K.add("head", root, half(Array.from({ length: 9 }, (_, i) => { const y = (BR * i) / 8; return [y, domeX(y)]; }).reverse()), []);
  for (const sg of [1, -1]) { const w = [[0, sg * BR], [0, sg * (BR + 0.6)], [-0.6, sg * (BR + 1.6)], [-2.4, sg * (BR + 1.6)], [-2.6, sg * 0.4]];
    const rr = roof.filter(([, y]) => sg * y >= 0.35).sort((p, q) => sg * (q[1] - p[1])); w.push(...rr.reverse()); addCut("head", root, w.map(([x, y]) => [x, y])); }
  // valves (in the cut plane): intake on top, exhaust below; stems run out through the head to their springs
  const valves = [1, -1].map((sg) => { const g = new THREE.Group(); root.add(g); const vy = sg * 1.15;
    const disc = new THREE.CylinderGeometry(0.85, 0.55, 0.22, 24, 1, false, 0, Math.PI); disc.rotateY(Math.PI / 2); disc.rotateZ(Math.PI / 2); disc.translate(domeX(vy) - 0.02, vy, 0);
    const stem = new THREE.CylinderGeometry(0.11, 0.11, 3.6, 10, 1, false, 0, Math.PI); stem.rotateZ(Math.PI / 2); stem.translate(domeX(vy) - 1.85, vy, 0);
    const vn = (sg > 0) !== swap ? "intake" : "exhaust"; K.add(vn, g, disc, edges(disc)); K.add(vn, g, stem, []);
    const coil = []; for (let i = 0; i < 64; i++) { const a0 = i * 0.5, a1 = (i + 1) * 0.5, x0 = -2.9 - i * 0.019, x1 = -2.9 - (i + 1) * 0.019; coil.push(x0, vy + 0.42 * Math.cos(a0), Math.min(0, 0.42 * Math.sin(a0)), x1, vy + 0.42 * Math.cos(a1), Math.min(0, 0.42 * Math.sin(a1))); }
    K.add(vn, g, null, coil); g.userData.vy = vy; g.userData.part = vn; return g; });
  // spark plugs: radial through the head near the chamber, top and bottom; white insulator, electrode into the chamber
  const plugs = PLUGS.map((pl) => { const g = new THREE.Group(); root.add(g); const sg = pl.y; g.userData.side = sg;
    const body = new THREE.CylinderGeometry(0.42, 0.42, 1.0, 6, 1, false, 0, Math.PI); body.rotateY(-Math.PI / 2); body.translate(pl.x, sg * (BR + 1.1), 0);
    const ins = new THREE.CylinderGeometry(0.22, 0.28, 1.2, 16, 1, false, 0, Math.PI); ins.rotateY(-Math.PI / 2); ins.translate(pl.x, sg * (BR + 2.2), 0);
    const thr = new THREE.CylinderGeometry(0.24, 0.24, 0.9, 12, 1, false, 0, Math.PI); thr.rotateY(-Math.PI / 2); thr.translate(pl.x, sg * (BR + 0.2), 0);
    K.add("plug" + (sg > 0 ? 1 : 2), g, body, edges(body)); const im = new THREE.Mesh(ins, cutMat); g.add(im); K.add("plug" + (sg > 0 ? 1 : 2), g, null, edges(ins, 40));
    K.add("plug" + (sg > 0 ? 1 : 2), g, thr, [...edges(thr, 40), pl.x, sg * (BR - 0.25), 0, pl.x, sg * (BR - 0.42), 0, pl.x, sg * (BR - 0.42), 0, pl.x + 0.16, sg * (BR - 0.42), 0]); return g; });
  // piston: back-half skirt, crown, ring grooves, wrist pin; rod and crank
  const piston = new THREE.Group(); root.add(piston);
  K.add("piston", piston, half([[BR - 0.04, 0], [BR - 0.04, 3.0]]), [...[0.25, 0.55, 0.85].flatMap((x) => { const s2 = []; for (let i = 0; i < 24; i++) { const a0 = Math.PI / 2 + (i * Math.PI) / 24, a1 = Math.PI / 2 + ((i + 1) * Math.PI) / 24; s2.push(x, (BR - 0.04) * Math.sin(a0), (BR - 0.04) * Math.cos(a0), x, (BR - 0.04) * Math.sin(a1), (BR - 0.04) * Math.cos(a1)); } return s2; })]);
  addCut("piston", piston, [[0, BR - 0.04], [3.0, BR - 0.04], [3.0, BR - 0.3], [0.35, BR - 0.3], [0.35, -BR + 0.3], [3.0, -BR + 0.3], [3.0, -BR + 0.04], [0, -BR + 0.04]]);
  const crown = new THREE.Mesh(new THREE.CircleGeometry(BR - 0.04, 40, Math.PI / 2, Math.PI), cutMat); crown.rotation.y = Math.PI / 2; piston.add(crown);
  const wp = new THREE.CylinderGeometry(0.45, 0.45, 0.1, 18); wp.rotateX(Math.PI / 2); wp.translate(PIN, 0, 0.02); K.add("piston", piston, wp, edges(wp));
  const rod = new THREE.Group(); root.add(rod); { const rg = cutFace([[0, -0.55], [ROD, -0.75], [ROD, 0.75], [0, 0.55]], 0.3); rg.translate(0, 0, 0.32); K.add("rod", rod, rg, edges(rg)); }
  const crank = new THREE.Group(); crank.position.set(XC, 0, 0); root.add(crank); { const cg = new THREE.CylinderGeometry(3.0, 3.0, 0.4, 40); cg.rotateX(Math.PI / 2); cg.translate(0, 0, -0.5); K.add("crank", crank, cg, edges(cg));
    const pg = new THREE.CylinderGeometry(0.75, 0.75, 0.9, 20); pg.rotateX(Math.PI / 2); pg.translate(-CR, 0, -0.1); K.add("crank", crank, pg, edges(pg)); }
  // The case opens into the barrel on the left. The crank rotates inside it.
  const arc = Array.from({length:49},(_,i)=>{
    const theta=(i/48-.5)*(2*Math.PI-1.8);
    return [XC+4.1*Math.cos(theta),4.1*Math.sin(theta),-.74];
  });
  const shell=[[BAR,-BR-.42,-.74],...arc,[BAR,BR+.42,-.74]];
  const back = new THREE.ShapeGeometry(new THREE.Shape(shell.map(([x,y])=>new THREE.Vector2(x,y))));
  back.translate(0,0,-.75);
  root.add(new THREE.Mesh(back,new THREE.MeshBasicMaterial({color:0x192c40,side:THREE.DoubleSide})));
  K.add("case",root,null,shell.slice(1).flatMap((p,i)=>[...shell[i],...p]));
  sectionFinish(K,piston,rod,crank,valves,plugs);
  // flame volumes: spheres clipped to the chamber (roof, piston crown, cut plane); the end-gas flash for detonation
  const clipCrown = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), clips = [new THREE.Plane(new THREE.Vector3(1, 0, 0), DOME), clipCrown, new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.01), new THREE.Plane(new THREE.Vector3(0, -1, 0), BR - 0.05), new THREE.Plane(new THREE.Vector3(0, 1, 0), BR - 0.05)];
  const fMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: clips, blending: THREE.AdditiveBlending });
  const flames = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), fMat(i === 2 ? 0xe0503e : 0xe8a83a, 0.34)); m.visible = false; root.add(m); return m; });
  const flash = new THREE.Mesh(half([[BR - 0.05, -DOME], [BR - 0.05, 9]], 32), fMat(0xff3b2b, 0)); root.add(flash);
  return K.model({ colorSection:true, piston, rod, crank, valves, plugs, flames, flash, clipCrown, cutMat }); }
export function mount(host, {draft = {}} = {}) {
  let {kind = "normal", a = KNOCK} = draft;
  const F = frame(host, { cls: "capin sec3d cyl3d", corners: { tl: "Combustion", tr: "PHAK 7" } });
  const S = planeStage(F.stage, { model: () => cylModel(), cg: [5, 0, 0], orbit: false, maxFps: 30, fov: 22, view: { tg: [5.5, 0, 0], az: 74, el: 16, d: 60, fov: 22 } });
  const M3 = S.P; S.renderer.localClippingEnabled = true;
  // camera: one fixed view for every case (slightly from the front and above the cut), framed to the whole cylinder, valve
  // springs, plugs and crank. Switching Normal / Detonation / Preignition never moves, rescales or reframes it.
  const valveEnd = -4.8;
  const VZ = { az: 80, el: 11, fov: 22 }, FIT = [[valveEnd, 0, 0], [valveEnd, -1.6, 0], [0.35, BR + 2.85, 0], [0.35, -BR - 2.85, 0], [XC + 4.2, 0, -0.7], [XC, 4.2, -0.7], [XC, -4.2, -0.7], [BAR, BR + 1.3, 0], [BAR, -BR - 1.3, 0], [0, 0, -BR - 1.6]];
  let labelsDirty = true;
  function band() { const sr = F.stage.getBoundingClientRect(); if (!sr.height) return; let b = 0; F.stage.querySelectorAll(".corner").forEach((c) => { if (c.textContent.trim()) b = Math.max(b, c.getBoundingClientRect().bottom - sr.top); }); S.setTopBand(b ? b + 4 : 0);
    const {width, height} = S.renderer.domElement.getBoundingClientRect();
    if (!width || !height) return;
    labelsDirty = true;
    S.setView({ ...fitView(THREE, FIT, VZ, width / height, .9, Math.min(.8, 1-65/height)), fixedFrame:true }, 1);
  }
  const bro = new ResizeObserver(() => band()); bro.observe(F.stage); F.on(() => bro.disconnect());
  // part labels projected from the model into an SVG over the stage
  const lab = s("svg", { class: "full lab3d", role: "img" }, F.stage); let lg = s("g", {}, lab);
  // Project after the camera refit, including the first reduced-motion frame.
  S.setOverlay(() => { if (labelsDirty) { labels(); labelsDirty = false; } });
  function labels() { const W = F.stage.clientWidth, H = F.stage.clientHeight, ph = W < 520, k = kind; lab.setAttribute("viewBox", `0 0 ${W} ${H}`); lg.remove(); lg = s("g", {}, lab);
    // a dark halo behind every label keeps it readable where it meets an edge line
    const at = (p, str, o = {}) => { const q = S.project(p); const e = T(lg, Math.max(6, Math.min(W - 6, q.x + (o.dx || 0))), q.y + (o.dy || 0), str, { size: W < 350 ? 11.5 : ph ? 12 : 14, anchor: o.anchor || "middle", fill: o.fill || GRAY }); e.setAttribute("stroke", "#000"); e.setAttribute("stroke-width", "4"); e.setAttribute("paint-order", "stroke"); e.setAttribute("stroke-linejoin", "round"); return e; };
    // valve labels sit left of the valve springs (the stem ends), plug labels above the top plug and below the bottom one, clear of the fins
    at([valveEnd, 1.15, 0], ph ? "intake" : "intake valve", { anchor: "end", dx: -7, dy: ph ? -1 : 4 }); at([valveEnd, -1.15, 0], ph ? "exhaust" : "exhaust valve", { anchor: "end", dx: -7, dy: ph ? 10 : 4 });
    at([PLUGS[0].x, BR + 2.85, 0], ph ? "plug · left mag" : "spark plug · left magneto", { anchor: "start", dx: 12, dy: -19 }); { // bottom label: below the lowest projected fin edge (the fins reach lower on wide screens) and below the plug
      const yb = Math.max(S.project([PLUGS[1].x, -BR - 2.85, 0]).y + 36, H - 12);   // fins reach lower on wide stages, so sit on the stage floor beside the plug tip
      at([PLUGS[1].x, -BR - 2.85, 0], ph ? "plug · right mag" : "spark plug · right magneto", { anchor: "start", dx: 12, dy: Math.min(H - 6, yb) - S.project([PLUGS[1].x, -BR - 2.85, 0]).y }); }
    at([crownX(a) + 2.0, 1.3, 0], "piston", { fill: INK });
    if (k === "pre") at([PLUGS[1].tip[0] + 0.6, PLUGS[1].tip[1] + 0.35, 0], "hot spot", { anchor: "start", dx: 6, fill: COL.red }); }
  // strip under the stage: the cylinder-pressure trace
  const strip = h("div", { class: "vstrip" }); F.stage.after(strip); const sv = s("svg", { class: "full", role: "img" }, strip); let sg = s("g", {}, sv), cursor, chartKind, chartWidth;
  const sro = new ResizeObserver(() => redraw()); sro.observe(strip); F.on(() => sro.disconnect());
  const r0 = row(F.ctrl,"Burn");
  const kc = chips(r0,[["normal","Normal"],["det","Detonation"],["pre","Preignition"]],kind,v=>{
    stop();
    kind = v;
    upd();
  },{label:"Burn"});
  const r1 = row(F.ctrl,"Timing");
  const rb = h("button",{type:"button",class:"chip e4-play"},"Play");
  r1.append(rb);
  const angle = slider(r1,{label:"Crank",min:A0,max:A1,value:a,
    fmt:v=>v===0?"Top":(v>0?"+":"")+v+"°",
    oninput:v=>{a=v;played=true;stop();scene3d();redraw();}});
  let last=0, running=false, played=draft.a!=null;
  function stop() {
    running=false;
    rb.textContent=a>=A1?"Replay":"Play";
    rb.setAttribute("aria-pressed","false");
    S.animate(null);
  }
  function step(now) {
    a=Math.min(A1,a+(last?Math.min(50,now-last):0)*.046);
    last=now;
    scene3d();
    redraw();
    if(a>=A1)stop();
  }
  rb.addEventListener("click",()=>{
    if(running){stop();return;}
    if(a>=A1||!played && a===KNOCK)a=A0;
    played=true;
    running=true;last=0;
    rb.textContent="Pause";
    rb.setAttribute("aria-pressed","true");
    S.animate(step);
  });
  function scene3d() { const k = kind, cx = crownX(a), th = a * D;
    const deg=Math.round(a);
    angle.set(deg,false);
    angle.input.setAttribute("aria-valuetext",deg===0?"Top dead center":Math.abs(deg)+" degrees "+(deg<0?"before":"after")+" top dead center");
    M3.piston.position.x = cx; M3.clipCrown.constant = cx;   // flame stops at the crown
    const pin = [XC - CR * Math.cos(th), CR * Math.sin(th)], wpn = [cx + PIN, 0]; M3.rod.position.set(wpn[0], 0, 0); M3.rod.rotation.z = Math.atan2(pin[1] - wpn[1], pin[0] - wpn[0]); M3.crank.rotation.z = -th;
    const far = 9, fade = Math.max(0, Math.min(1, 1 - (a - 45) / 45)); M3.flames.forEach((m) => (m.visible = false)); fronts.forEach((f2) => (f2.opacity = 0));
    if (k !== "pre" && a >= SPARK) PLUGS.forEach((pl, i) => { const m = M3.flames[i], r = Math.min(far, 0.25 + (a - SPARK) * 0.11); m.visible = true; m.position.set(...pl.tip); m.scale.setScalar(r); m.material.opacity = 0.55 * fade; m.material.color.set(k === "det" && a >= KNOCK ? 0xff7a3a : 0xffb347); front(i, pl.tip, r, fade, k === "det" && a >= KNOCK ? 0xff7a3a : 0xffd27a); });
    if (k === "pre" && a >= HOT) { const m = M3.flames[2], r = Math.min(far, 0.25 + (a - HOT) * 0.085); m.visible = true; m.position.set(PLUGS[1].tip[0] + 0.2, PLUGS[1].tip[1] + 0.25, 0); m.scale.setScalar(r); m.material.opacity = 0.6 * fade; front(2, m.position.toArray(), r, fade, 0xff6a4a); }
    const f = k === "det" && a >= KNOCK ? Math.max(0, 1 - (a - KNOCK) / 30) * (0.7 + 0.3 * Math.cos((a - KNOCK) * 1.9)) : 0; M3.flash.material.opacity = 0.75 * f; M3.flash.visible = f > 0.01;
    // spark: a bright point at each plug tip for a moment; preignition: the glowing deposit
    sparks.forEach((sp, i) => { const on = k !== "pre" && a >= SPARK && a < SPARK + 8; sp.opacity = on ? 1 : 0; sp.set([PLUGS[i].tip, [PLUGS[i].tip[0] + 0.16, PLUGS[i].tip[1] + (i ? 0.17 : -0.17), 0.02]]); });
    hotS.opacity = k === "pre" ? 1 : 0; hotS.set([[PLUGS[1].tip[0] - 0.1, PLUGS[1].tip[1] + 0.05, 0.03], [PLUGS[1].tip[0] + 0.3, PLUGS[1].tip[1] + 0.05, 0.03]]);
    shocks.forEach((sh2, j) => { const r = f > 0.01 ? 0.4 + ((a - KNOCK) * 0.12 + j * 0.7) % 2.4 : 0; sh2.opacity = f > 0.01 ? 0.9 * f : 0; if (f > 0.01) sh2.set(Array.from({ length: 33 }, (_, i) => { const an = (i / 32) * 2 * Math.PI; return [Math.max(domeX(0), Math.min(cx - 0.05, (cx - 0.2) * 0.62 + r * Math.cos(an))), Math.max(-BR + 0.1, Math.min(BR - 0.1, r * Math.sin(an))), 0.04]; })); });
    const dmg = k !== "normal" && a > -10 && a < 40; crownL.opacity = dmg ? 0.95 : 0; crownL.set([[cx + 0.02, BR - 0.1, 0.05], [cx + 0.02, -BR + 0.1, 0.05]]);
    labelsDirty = true; S.kick(); }
  // the flame front in the cut plane: the sphere's edge, kept inside the chamber (roof, crown, bore)
  const fronts = [0, 1, 2].map(() => S.cueLine(49, { width: 2.4, opacity: 0, color: 0xffd27a }));
  const fcol = new THREE.Color();
  function front(i, c, r, op, col) { const cx = crownX(a), pts = []; for (let j = 0; j <= 48; j++) { const an = (j / 48) * 2 * Math.PI; let y = Math.max(-BR + 0.06, Math.min(BR - 0.06, c[1] + r * Math.sin(an))), x = c[0] + r * Math.cos(an); x = Math.max(domeX(y) + 0.04, Math.min(cx - 0.04, x)); pts.push([x, y, 0.05]); }
    fronts[i].set(pts); fronts[i].opacity = 0.95 * op; fronts[i].obj.material.color.set(fcol.set(col)); }
  const sparks = [0, 1].map(() => S.cueLine(2, { width: 4, opacity: 0, color: 0xffffff })), hotS = S.cueLine(2, { width: 6, opacity: 0, color: 0xff5a3c });
  const shocks = [0, 1, 2].map(() => S.cueLine(33, { width: 2, opacity: 0, color: 0xff5a4a })), crownL = S.cueLine(2, { width: 3.4, opacity: 0, color: 0xe0503e });
  function upd() {
    kc.set(kind);
    F.explain(CAUSE[kind]);
    F.caption(...SAY[kind]);
    lab.setAttribute("aria-label",SAY[kind].join(". "));
    sv.setAttribute("aria-label", "Illustrative cylinder pressure during compression and power. "+SAY[kind][1]);
    scene3d();
    redraw();
  }
  function redraw() {
    const W=strip.clientWidth || 600;
    if(chartWidth!==W || chartKind!==kind) {
      chartWidth=W;
      chartKind=kind;
      sg.remove();
      sg=s("g",{},sv);
      const height=draw(sg,W);
      sv.setAttribute("viewBox",`0 0 ${W} ${height}`);
      sv.setAttribute("height",height);
      strip.style.height=height+"px";
    }
    cursor();
  }
  function draw(g, W) { const wide = W >= 540, k = kind, Hh = wide ? 166 : 155;
    const gx0 = wide ? 142 : 16, gx1 = W - 16, gy0 = 30, gy1 = Hh - 30;
    const X = (an) => gx0 + ((an - A0) / (A1 - A0)) * (gx1 - gx0), Y = (p) => gy1 - Math.min(1.36, p) / 1.36 * (gy1 - gy0) * 0.92;
    if (wide) { T(g, 16, 22, "Cylinder pressure", { size: 11.5, fill: INK, weight: 600 }); [["normal", "normal burn", k === "normal" ? ACC : GRAY, ""], ["this", k === "normal" ? "" : k === "det" ? "detonation" : "preignition", COL.red, ""], ["mot", "no burn", DIM, "4 4"]].forEach(([, nm, col, da], i) => { if (!nm) return; L(g, 16, 48 + i * 20, 36, 48 + i * 20, { stroke: col, w: 2, dash: da || undefined }); T(g, 42, 52 + i * 20, nm, { size: 11.5, fill: GRAY }); }); }
    else {
      T(g,16,18,"Cylinder pressure",{size:12,fill:INK,weight:600});
      if(k!=="normal") {
        L(g,W-87,14,W-69,14,{stroke:GRAY,w:2});
        T(g,W-16,18,"normal",{size:12,fill:GRAY,anchor:"end"});
      }
    }
    R(g, gx0, gy0, gx1 - gx0, gy1 - gy0, { stroke: "rgba(242,241,236,.16)", sw: 1, fill: "#101d2b" }); L(g, X(0), gy0, X(0), gy1, { stroke: DIM, w: 1, dash: "3 4" });
    for (let an = -60; an <= 60; an += 30) if (an) L(g, X(an), gy0, X(an), gy1, { stroke: "rgba(242,241,236,.06)", w: 1 });
    T(g, X(0), gy1 + 15, W < 405 ? "TDC" : "top dead center", { size: 11.5, anchor: "middle", fill: GRAY }); T(g, gx0, gy1 + 15, "compression", { size: 11.5, fill: GRAY }); T(g, gx1, gy1 + 15, "power", { size: 11.5, anchor: "end", fill: DIM });
    let m = ""; for (let an = A0; an <= A1; an += 2) m += (m ? "L" : "M") + X(an).toFixed(1) + "," + Y(press("none", an)).toFixed(1); P(g, m, { stroke: DIM, w: 1.2, dash: "4 4" });
    if (k !== "normal") { let n = ""; for (let an = A0; an <= A1; an += 2) n += (n ? "L" : "M") + X(an).toFixed(1) + "," + Y(press("normal", an)).toFixed(1); P(g, n, { stroke: GRAY, w: 1.2 }); }
    let curve = "";
    for (let an=A0;an<=A1;an++)curve+=(curve?"L":"M")+X(an).toFixed(1)+","+Y(press(k,an)).toFixed(1);
    const color=k==="normal"?ACC:COL.red;
    P(g, curve+"L"+gx1+" "+gy1+"H"+gx0+"Z",{fill:k==="normal"?"#fcbd4721":"#ff795120",stroke:"none"});
    P(g,curve,{stroke:color,w:2.25});
    L(g,X(SPARK),gy0,X(SPARK),gy1,{stroke:COL.yellow,w:1,dash:"2 3"});
    T(g,X(SPARK)-5,gy1-6,"spark",{size:11.5,anchor:"end",fill:COL.yellow});
    if(k==="pre") {
      L(g,X(HOT),gy0+16,X(HOT),gy1-20,{stroke:COL.red,w:1.5,dash:"2 3"});
      T(g,X(HOT),gy0+12,"hot spot",{size:11.5,anchor:"middle",fill:COL.red});
    }
    const trace=s("g",{},g), marker=s("g",{},g);
    L(trace,0,gy0,0,gy1,{stroke:INK,w:1.3});
    C(marker,0,0,5.5,{fill:INK});
    C(marker,0,0,3.6,{fill:color});
    cursor=()=>{
      trace.setAttribute("transform",`translate(${X(a)} 0)`);
      marker.setAttribute("transform",`translate(${X(a)} ${Y(press(k,a))})`);
    };
    return Hh;
  }
  band(); stop(); upd();
  return { destroy: () => { Object.assign(draft,{kind,a}); S.animate(null); S.destroy(); F.destroy(); } };
}
