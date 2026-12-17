import {cabinCurve,section,sectionWidth} from "../../js/viz/cabin-curve.js?v=da43fca7b9";
import {RIM,RIB} from "../../js/viz/airframe-wire.js?v=da43fca7b9";
import {GOLD} from "../../js/viz/wire-palette.js?v=da43fca7b9";
import {centers} from "../../js/viz/airframe-centers.js?v=da43fca7b9";
import {exteriorBatches} from "../../js/viz/skyhawk-skin.js?v=da43fca7b9";
// Shared ghost wireframe for the aircraft in the Radio trainer.
// All models share the exact local coordinate convention of c172-model.js:
//   +X = nose forward, +Y = up (ground y = 0), +Z = right wing.
// Piston singles, a rear-engine business jet and two underwing-engine transports.

import {buildTrafficPlane} from "../../js/viz/display-fleet.js?v=da43fca7b9";
import { buildPlane, FT_SPAN } from "../../js/viz/c172-model.js?v=da43fca7b9";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;

function loftRings(THREE, rings, closed = true, caps = true, panels = null, glass = null) {
  const wing=!!panels;
  const n = rings[0].length;
  const pos = [];
  const idx = [];
  rings.forEach((r) => r.forEach((p) => pos.push(p.x, p.y, p.z)));
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = k * n + i;
      const b = k * n + ((i + 1) % n);
      const c = a + n;
      const d = b + n;
      idx.push(a, b, d, a, d, c);
    }
  }
  if (caps) {
    [0, rings.length - 1].forEach((k) => {
      const c = new THREE.Vector3();
      rings[k].forEach((p) => c.add(p));
      c.multiplyScalar(1 / n);
      const ci = pos.length / 3;
      pos.push(c.x, c.y, c.z);
      for (let i = 0; i < n; i++) {
        if (k === 0) idx.push(ci, k * n + ((i + 1) % n), k * n + i);
        else idx.push(ci, k * n + i, k * n + ((i + 1) % n));
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  if(!wing)g.userData.loft={rows:rings.length,steps:n};
  // Draw stations, longerons and hinge lines, never the tessellation diagonals.
  // The wing rings run from the nose of the airfoil to the trailing edge
  // and back. Split only the hinge and trailing-edge strokes at the panel
  // boundaries. The leading edge, ribs, root and tip keep their normal ink.
  const drawing=[],controls=[];
  const join=(a,b,control=false)=>(control?controls:drawing).push(a.x,a.y,a.z,b.x,b.y,b.z);
  const edge=n/2, upper=edge-2, lower=edge+2;
  const rails=wing?[0,upper,edge,lower]:Array.from({length:8},(_,i)=>Math.round(i*n/8));
  // The inner flap ends at station five. The Cub has a longer
  // aileron, and the tail controls extend almost to the root.
  const start=panels==="wing"?5:panels==="aileron"?4:1, end=rings.length-2;
  // Join the lower formers to the sill. On passenger jets the doors
  // extend below this line, so use the next pair of rails down instead.
  const sill=glass?.doors?rails[1]:n/4;
  const inCabin=k=>glass && rings[k][0].x>=glass.aft && rings[k][0].x<=glass.fore;
  rings.forEach((ring,k)=>{
    const cabin=inCabin(k);
    const boundary=wing && (k===start || k===end);
    if(wing || !(k%2) || k===rings.length-1)
      ring.forEach((a,i)=>{
        if(!cabin||i<sill||i>=n-sill)join(a,ring[(i+1)%n],boundary && i>=upper && i<lower);
      });
    if(k)for(const i of rails){
      if((cabin||inCabin(k-1))&&i>sill&&i<n-sill)continue;
      join(rings[k-1][i],ring[i],wing && i!==0 && k>start && k<=end);
    }
  });
  g.userData.contours=drawing;
  if(controls.length)g.userData.controls=controls;
  return g;
}

function nacaThickness(u) {
  const x = clamp(u, 0, 1);
  return 5 * 0.12 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
}

function buildAirfoilWing(THREE, { spanHalf, rootChord, tipChord, rootX, tipX, rootY, dihedralDeg = 4, sweep = 0, thicknessScale = 1, side = 1, panels = "wing" }) {
  const sections = 8;
  const chordSamples = 10;
  const dihRad = (dihedralDeg * Math.PI) / 180;
  const rings = [];
  for (let s = 0; s <= sections; s++) {
    const f = s / sections;
    const zAbs = f * spanHalf;
    const isTip = s === sections;
    const chord = lerp(rootChord, tipChord, f) * (isTip ? 0.82 : 1);
    const leX = lerp(rootX, tipX, f) - sweep * f;
    const yBase = rootY + zAbs * Math.tan(dihRad);
    const thick = chord * thicknessScale * (isTip ? 0.55 : 1);

    const up = [];
    const lo = [];
    for (let i = 0; i <= chordSamples; i++) {
      const u = (i / chordSamples) ** 1.45;
      const t = nacaThickness(u) * thick;
      const x = leX - u * chord;
      up.push(new THREE.Vector3(x, yBase + t * 0.62, side * zAbs));
      if (i > 0 && i < chordSamples) {
        lo.unshift(new THREE.Vector3(x, yBase - t * 0.38, side * zAbs));
      }
    }
    rings.push([...up, ...lo]);
  }
  return loftRings(THREE, rings, true, true, panels);
}

// The traffic-only fins have four corners, starting at the forward root.
// Draw the rudder on both faces, inset from the fin tip and tail cone.
function verticalFin(T,shape,depth){
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
  g.translate(0,0,-depth/2);
  const [root,top,tip,heel]=shape.getPoints();
  const controls=g.userData.controls=[];
  for(const z of [-1,1]){
    const point=(height,chord)=>{
      const p=root.clone().lerp(top,height).lerp(heel.clone().lerp(tip,height),chord);
      return [p.x,p.y,z*(depth/2+.002)];
    };
    const a=point(.1,.7),b=point(.95,.7),c=point(.95,1),d=point(.1,1);
    controls.push(...a,...b,...b,...c,...c,...d,...d,...a);
  }
  return g;
}

// Inside the intake only. The lip, nacelle and exhaust stay neutral.
function fanFace(T,radius) {
  const g=new T.CircleGeometry(radius,24);
  const vanes=g.userData.vanes=[];
  const point=(a,r)=>[Math.cos(a)*r*radius,Math.sin(a)*r*radius,.003];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,hub=point(a,.19);
    vanes.push(...hub,...point(a+.24,.94),...hub,...point(a+Math.PI/8,.19));
  }
  return g;
}

// A single section function for the depth shell, windscreen and side glass.
// Traffic stations run nose to tail in descending X.
function buildLoftedFuselage(THREE,stations,radialSegs,fore,aft,doors=false) {
  const rows=stations.map(([x,...rest])=>[-x,...rest]);
  const evalSec=x=>section(rows,-x,true).slice(1);
  const xs = [];
  for (let k = 0; k < stations.length - 1; k++) {
    const steps = k === 0 || k === stations.length - 2 ? 3 : 2;
    for (let j = 0; j < steps; j++) {
      xs.push(lerp(stations[k][0], stations[k + 1][0], j / steps));
    }
  }
  xs.push(stations[stations.length - 1][0]);

  const rings = xs.map((x) => {
    const [w, yb, yt, ne] = evalSec(x);
    const yc = (yb + yt) / 2;
    const hh = (yt - yb) / 2;
    const ring = [];
    for (let i = 0; i < radialSegs; i++) {
      const angle=-Math.PI/2+2*Math.PI*i/radialSegs;
      const th=angle-.022*Math.cos(angle);
      const c = Math.cos(th);
      const s = Math.sin(th);
      ring.push(
        new THREE.Vector3(
          x,
          yc + hh * Math.sign(s) * Math.abs(s) ** (2 / ne),
          w * Math.sign(c) * Math.abs(c) ** (2 / ne)
        )
      );
    }
    return ring;
  });
  const geo=loftRings(THREE,rings,true,true,null,{fore,aft,doors});
  const lines=geo.userData.glass=[];
  const path=points=>{
    for(let i=1;i<points.length;i++)lines.push(...points[i-1],...points[i]);
  };
  // Angle around the hull for windscreens. Centerline is PI/2. A split
  // screen has just one post joining the center sill to the header.
  function screen(coords,split=false){
    const at=(x,a,side)=>{
      const [w,low,high,n]=evalSec(x),power=v=>Math.sign(v)*Math.abs(v)**(2/n);
      return [x,(low+high)/2+((high-low)/2+.008)*power(Math.sin(a)),side*(w+.008)*power(Math.cos(a))];
    };
    for(const side of [-1,1])path(cabinCurve((x,a)=>at(x,a,side),coords,6));
    if(split)path(cabinCurve((x,a)=>at(x,a,1),[coords[0],coords.at(-1).slice(-2)],8));
  }
  // Side windows are drafted in profile. Solve for the changing beam
  // rather than moving the window sill up and down with each station.
  function sidePath(coords,steps=5){
    for(const s of [-1,1])path(cabinCurve((x,h)=>{
      const width=sectionWidth(h,...evalSec(x));
      return [x,h,s*(width+.009)];
    },coords,steps));
  }
  return {geo,screen,sidePath};
}

// Rounded pressure windows. A short curve on these small panes holds up
// better than four hard corners when a visitor crosses the radio view.
function port(x,y,w,h){
  return [[x,y-h],[x+w*.83,y-h,x+w,y-h*.65,x+w,y],
    [x+w,y+h*.65,x+w*.83,y+h,x,y+h],[x-w*.83,y+h,x-w,y+h*.65,x-w,y],
    [x-w,y-h*.65,x-w*.83,y-h,x,y-h]];
}

// A framed polyline can follow a curved canopy or wing without drawing
// every triangle boundary on the glass.
function frame(T,root,mat,points) {
  const lines=[];
  for(let i=1;i<points.length;i++)lines.push(...points[i-1],...points[i]);
  root.add(new T.LineSegments(new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(lines,3)),mat));
}

function addFaaLights(THREE, root, glows, { wingX, wingY, wingZ, tailX, tailY, noseX, noseY, scale = 1 }) {
  const mk = (tex, x, y, z, sz, op = 0.92) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: op,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.scale.set(sz * scale * .66, sz * scale * .66, 1);
    sp.position.set(x, y, z);
    root.add(sp);
    return sp;
  };
  mk(glows.red, wingX, wingY, -wingZ, 1.35, 0.92);
  mk(glows.green, wingX, wingY, wingZ, 1.35, 0.92);
  mk(glows.white, tailX, tailY - 0.35, 0, 1.05, 0.72);
  const beacon = mk(glows.red, tailX + 0.3, tailY + 0.55, 0, 1.85, 0.92);
  const strobeL = mk(glows.white, wingX - 0.12, wingY, -wingZ - 0.08, 2.2, 0.94);
  const strobeR = mk(glows.white, wingX - 0.12, wingY, wingZ + 0.08, 2.2, 0.94);
  const landing = noseX != null ? mk(glows.white, noseX, noseY, 0, 2.4, 0.85) : null;
  return { beacon, strobeL, strobeR, landing };
}

function buildPropAssembly(THREE, { x, y, radius = 0.78, blades = 2, accentHex = 0x3b82f6 }) {
  const group = new THREE.Group();
  group.position.set(x, y, 0);

  const spin = new THREE.Group();
  group.add(spin);

  // Tapered spinner cone
  const conePts = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    conePts.push(new THREE.Vector2(0.18 * Math.sqrt(Math.max(0.001, 1 - u ** 1.6)), u * 0.32));
  }
  const spinnerGeo = new THREE.LatheGeometry(conePts, 14);
  spinnerGeo.rotateZ(-Math.PI / 2);
  const spinner = new THREE.Mesh(
    spinnerGeo,
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25 })
  );
  spin.add(spinner);

  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1e222b, metalness: 0.35, roughness: 0.45 });
  for (let b = 0; b < blades; b++) {
    const bg = new THREE.Group();
    bg.rotation.x = (b / blades) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, radius, 0.12), bladeMat);
    blade.position.set(0.06, radius * 0.5, 0);
    blade.rotation.y = 0.22;
    bg.add(blade);
    spin.add(bg);
  }

  // Soft translucent spinning propeller blur disc
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.98, 28),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  disc.rotation.y = Math.PI / 2;
  disc.position.x = 0.08;
  group.add(disc);

  batchPanels(THREE,spin,GOLD);
  return { group, spin, disc };
}

function addMeshWithWire(THREE, parent, geo, bodyMat, edgeMat, threshold = 24) {
  const m = new THREE.Mesh(geo, bodyMat);
  parent.add(m);
  if (edgeMat) {
    geo.userData.outlined=true;
    const points=geo.userData.contours;
    const lines=points ? new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(points,3))
      : new THREE.EdgesGeometry(geo, threshold);
    const e = new THREE.LineSegments(lines, edgeMat);
    parent.add(e);
  }
  return m;
}

// 1. The shared Skyhawk. Keep each moving hinge independent, without the
// internal engine and the teaching overlays used in the systems lessons.
function buildSkyhawkModel(THREE, glows, opts = {}) {
  const accentHex = opts.accentHex ?? 0xffad42;
  const planeData = buildPlane(THREE,{exteriorOnly:true,accent:GOLD});
  const root = new THREE.Group();
  const scale = opts.scale ?? 0.24;
  planeData.root.scale.setScalar(scale);
  root.add(planeData.root);

  // Subtle spinning prop blur disc aligned with spinner
  const propDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.15 * scale, 24),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  propDisc.rotation.y = Math.PI / 2;
  propDisc.position.set(7.55 * scale, planeData.PROP_Y * scale, 0);
  root.add(propDisc);

  const lights = addFaaLights(THREE, root, glows, {
    wingX: .72 * scale,
    wingY: 7.17 * scale,
    wingZ: FT_SPAN / 2 * scale,
    tailX: -4.45 * (scale / 0.24),
    tailY: 1.65 * (scale / 0.24),
    noseX: 1.9 * (scale / 0.24),
    noseY: 0.92 * (scale / 0.24),
    scale: scale / 0.24,
  });
  lights.beacon.position.set(-17.30 * scale, 8.92 * scale, 0);

  return {
    root,
    lights,
    pose(a = {}) {
      planeData.pose(a);
    },
  };
}

// 2. High-Poly Low-Wing GA Single (Piper Cherokee / Beechcraft V-Tail Bonanza / Mooney)
function buildLowWingModel(THREE, glows, opts = {}) {
  const vTail = Boolean(opts.vTail), mooney=opts.mooney;
  const accentHex = opts.accentHex ?? (vTail ? 0xf59e0b : 0x38bdf8);
  const skinHex = opts.skinHex ?? (vTail ? 0x2a2318 : 0x1c2430);
  const wireHex = opts.wireHex ?? (vTail ? 0xfbbf24 : 0x93c5fd);

  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: skinHex,
    metalness: 0.34,
    roughness: 0.36,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const pantMat = new THREE.MeshBasicMaterial({color:0x1c334e});
  const wireMat = new THREE.LineBasicMaterial({ color: wireHex, transparent: true, opacity: 0.72 });

  // The Bonanza's roof falls away behind the third light. The M20's
  // long windshield sweeps farther back into a lower, flatter cabin.
  const stations = [
    [2.35, .18, .82, 1.18, 2.2],
    [1.85, .46, .62, 1.34, 2.5],
    [1.15, .56, .56, 1.41, 2.8],
    [.50, .6, .55, mooney?1.64:1.74, 3.1],
    [-.25, .6, .56, mooney?1.7:1.78, 3.3],
    [-1.15, .52, .62, vTail?1.66:1.61, 3],
    [-2.05, .36, .74, vTail?1.49:1.42, 2.6],
    [-3.1, .22, .88, 1.28, 2.4],
    [-4.15, .12, .98, 1.22, 2.2],
  ];
  const {geo,screen,sidePath}=buildLoftedFuselage(THREE,stations,24,1.21,vTail?-1.93:-1.63);
  addMeshWithWire(THREE,root,geo,bodyMat,wireMat);
  const crown=Math.PI/2;
  if(vTail){
    screen([[1.14,crown],[1.14,1.06,1,.18,.91,.105],
      [.84,.045,.81,.11,.78,.25],[.73,.48,.61,.83,.56,.98],[.49,1.18,.50,1.39,.50,crown]],true);
    sidePath([[.72,1.25],[.68,1.35],[.53,1.58,.51,1.66,.36,1.66],
      [-.1,1.67],[-.18,1.67,-.19,1.65,-.19,1.58],[-.19,1.28],[-.19,1.22,-.17,1.21,-.12,1.21],[.66,1.21],[.72,1.21,.73,1.22,.72,1.25]]);
    sidePath([[-.29,1.22],[-.29,1.66],[-.93,1.61],[-.99,1.6,-1,1.57,-1,1.53],
      [-1,1.26],[-1,1.22,-.98,1.22,-.94,1.22],[-.29,1.22]]);
    sidePath([[-1.1,1.22],[-1.1,1.58],[-1.32,1.56,-1.69,1.5,-1.83,1.44],
      [-1.96,1.38,-1.84,1.23,-1.73,1.23],[-1.1,1.22]]);
  }else if(mooney){
    screen([[1.18,crown],[1.1,1.01,.9,.24,.82,.14],
      [.77,.06,.69,.12,.65,.23],[.39,.9],[.31,1.11,.32,1.4,.32,crown]]);
    sidePath([[.6,1.21],[.41,1.55],[.38,1.6,.36,1.61,.29,1.61],
      [-.13,1.62],[-.19,1.62,-.2,1.59,-.2,1.53],[-.2,1.2],[.55,1.2],[.6,1.2,.61,1.2,.6,1.21]]);
    sidePath([[-.31,1.2],[-.31,1.61],[-.73,1.6,-1.21,1.56,-1.43,1.49],
      [-1.54,1.46,-1.59,1.26,-1.45,1.21],[-.31,1.2]]);
  }else{
    screen([[1.14,crown],[1.13,.9,.94,.21,.86,.13],
      [.81,.06,.74,.09,.73,.2],[.57,.94],[.53,1.22,.54,1.41,.54,crown]],true);
    sidePath([[.64,1.22],[.5,1.59],[.47,1.65,.43,1.66,.39,1.66],[-.24,1.66],[-.24,1.22],[.64,1.22]]);
    sidePath([[-.33,1.22],[-.33,1.65],[-.94,1.61],[-1.05,1.6,-1.38,1.37,-1.37,1.27],
      [-1.36,1.21,-1.33,1.22,-1.23,1.22],[-.33,1.22]]);
  }

  // Tapered low-mounted NACA airfoil wings with 5.5° upward dihedral!
  for (const side of [1, -1]) {
    const wg = buildAirfoilWing(THREE, {
      spanHalf: mooney?4.7:4.35,
      rootChord: 1.55,
      tipChord: mooney?.65:.88,
      rootX: 0.62,
      tipX: 0.34,
      rootY: 0.72,
      dihedralDeg: 5.5,
      thicknessScale: 1.05,
      side,
    });
    addMeshWithWire(THREE, root, wg, bodyMat, wireMat, 22);
  }

  // Tail: V-Tail for Bonanza OR swept vertical fin + stabilator for Cherokee / Mooney
  if (vTail) {
    for (const side of [1, -1]) {
      const vtGeo = buildAirfoilWing(THREE, {
        spanHalf: 1.65, panels:"tail",
        rootChord: 0.92,
        tipChord: 0.52,
        rootX: -3.25,
        tipX: -3.72,
        rootY: 1.15,
        dihedralDeg: 35,
        thicknessScale: 0.85,
        side,
      });
      addMeshWithWire(THREE, root, vtGeo, bodyMat, wireMat, 20);
    }
  } else {
    // Swept horizontal stabilator
    for (const side of [1, -1]) {
      const hs = buildAirfoilWing(THREE, {
        spanHalf: 1.55, panels:"tail",
        rootChord: 0.76,
        tipChord: 0.54,
        rootX: -3.35,
        tipX: -3.55,
        rootY: 1.14,
        dihedralDeg: 0,
        thicknessScale: 0.85,
        side,
      });
      addMeshWithWire(THREE, root, hs, bodyMat, wireMat, 20);
    }
    // Swept vertical stabilizer
    const finShape = new THREE.Shape([
      new THREE.Vector2(-2.95, 1.18),
      new THREE.Vector2(mooney?-3.02:-3.75, 2.48),
      new THREE.Vector2(mooney?-3.91:-4.22, 2.42),
      new THREE.Vector2(-4.15, 1.14),
    ]);
    const finGeo = verticalFin(THREE,finShape,0.1);
    addMeshWithWire(THREE, root, finGeo, bodyMat, wireMat, 20);
  }

  // Tricycle landing gear with aerodynamic wheel pants
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.85 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35 });
  const gearCoords = [
    [1.38, 0, 0.24],
    [-0.18, 1.18, 0.28],
    [-0.18, -1.18, 0.28],
  ];
  for (const [gx, gz, gr] of gearCoords) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.56, 8), legMat);
    leg.position.set(gx, 0.44, gz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(gr, gr, 0.14, 14), wheelMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(gx, gr, gz);
    root.add(leg,tire);
    if (mooney || vTail) continue;
    const pant = new THREE.Mesh(new THREE.SphereGeometry(gr * 0.87, 12, 8), pantMat);
    pant.scale.set(2.1, 0.78, 0.55);
    pant.position.set(gx - 0.04, gr + 0.05, gz);
    root.add(pant);
  }

  const prop = buildPropAssembly(THREE, { x: 2.38, y: 1.0, radius: 0.78, blades: vTail ? 3 : 2, accentHex });
  root.add(prop.group);

  const lights = addFaaLights(THREE, root, glows, {
    wingX: 0.08,
    wingY: 1.14,
    wingZ: mooney?4.7:4.35,
    tailX: -4.15,
    tailY: vTail ? 1.9 : 2.15,
    noseX: 2.32,
    noseY: 0.85,
  });

  return {
    root,
    lights,
    pose(a = {}) {
      prop.spin.rotation.x = a.prop || 0;
    },
  };
}

// 3. Classic High-Wing Taildragger (Yellow Piper J-3 Cub)
function buildCubModel(THREE, glows, opts = {}) {
  const accentHex = opts.accentHex ?? 0xfacc15;
  const skinHex = opts.skinHex ?? 0x5c470b;
  const wireHex = opts.wireHex ?? 0xfde047;

  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: skinHex,
    metalness: 0.18,
    roughness: 0.52,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const wireMat = new THREE.LineBasicMaterial({ color: wireHex, transparent: true, opacity: 0.85 });

  // Tandem cabin with a steep windscreen and a tapered quarter light
  // behind the rear seat. Keep the cowling low ahead of the front post.
  const stations = [
    [2.15,.2,.92,1.30,2.4],[1.55,.36,.72,1.39,3],
    [1.15,.39,.68,1.42,3.6],[.73,.42,.68,1.74,4.2],
    [-.55,.42,.70,1.74,4.2],[-1.27,.36,.75,1.58,3.1],
    [-2.55,.2,.84,1.28,2.5],[-3.85,.08,.92,1.15,2.2],
  ];
  const {geo,screen,sidePath}=buildLoftedFuselage(THREE,stations,24,1.18,-1.32);
  addMeshWithWire(THREE,root,geo,bodyMat,wireMat);
  screen([[1.18,Math.PI/2],[1.18,1.15,1.12,.29,1.10,.105],
    [1.06,.08,1,.1,.975,.16],[.72,.85],[.69,1.16,.68,1.4,.68,Math.PI/2]]);
  sidePath([[.94,1.18],[.65,1.68],[.14,1.68],[.14,1.18],[.94,1.18]]);
  sidePath([[.09,1.18],[.09,1.68],[-.57,1.68],[-.49,1.18],[.09,1.18]]);
  sidePath([[-.55,1.18],[-.64,1.66],[-.84,1.63,-1.25,1.42,-1.25,1.32],
    [-1.25,1.19,-1.16,1.18,-1.08,1.18],[-.55,1.18]]);

  // High constant-chord airfoil wings + classic V-struts
  const strutMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, metalness: 0.5, roughness: 0.4 });
  for (const side of [1, -1]) {
    const wg = buildAirfoilWing(THREE, {
      spanHalf: 4.5, panels:"aileron",
      rootChord: 1.36,
      tipChord: 1.30,
      rootX: 0.65,
      tipX: 0.63,
      rootY: 1.78,
      dihedralDeg: 1.8,
      thicknessScale: 1.0,
      side,
    });
    addMeshWithWire(THREE, root, wg, bodyMat, wireMat, 22);

    const base=new THREE.Vector3(.31,.72,side*.36);
    for(const x of [.53,-.52]){
      const tip=new THREE.Vector3(x,1.84,side*2.5);
      const rod=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,base.distanceTo(tip),6),strutMat);
      rod.position.copy(base).lerp(tip,.5);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tip.sub(base).normalize());
      root.add(rod);
    }
  }

  // Rounded Cub horizontal stabilizer & vertical fin
  for (const side of [1, -1]) {
    const hs = buildAirfoilWing(THREE, {
      spanHalf: 1.35, panels:"tail",
      rootChord: 0.68,
      tipChord: 0.52,
      rootX: -3.22,
      tipX: -3.32,
      rootY: 1.08,
      dihedralDeg: 0,
      side,
    });
    addMeshWithWire(THREE, root, hs, bodyMat, wireMat, 20);
  }
  const finShape = new THREE.Shape([
    new THREE.Vector2(-2.95, 1.12),
    new THREE.Vector2(-3.45, 2.28),
    new THREE.Vector2(-3.98, 2.18),
    new THREE.Vector2(-3.92, 1.05),
  ]);
  const finGeo = verticalFin(THREE,finShape,0.09);
  addMeshWithWire(THREE, root, finGeo, bodyMat, wireMat, 20);

  // Conventional taildragger bush tires + tailwheel
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.9 });
  for (const side of [1, -1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.85, 8), strutMat);
    leg.position.set(0.62, 0.61, side * 0.56);
    leg.rotation.x = -side * 0.84;
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 14), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(0.62, 0.35, side * 0.86);
    root.add(leg, tire);
  }
  const tailWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 10), tireMat);
  tailWheel.rotation.x = Math.PI / 2;
  tailWheel.position.set(-3.72, 0.14, 0);
  root.add(tailWheel);
  // Spring and fork from the lower longeron to the tailwheel axle.
  const spring=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,.87,8),strutMat);
  spring.position.set(-3.57,.54,0);
  spring.rotation.z=-.37;
  root.add(spring);

  const prop = buildPropAssembly(THREE, { x: 2.18, y: 1.12, radius: 0.74, blades: 2, accentHex });
  root.add(prop.group);

  const lights = addFaaLights(THREE, root, glows, {
    wingX: 0.1,
    wingY: 1.9,
    wingZ: 4.52,
    tailX: -3.95,
    tailY: 1.95,
    noseX: 2.1,
    noseY: 1.0,
  });

  return {
    root,
    lights,
    pose(a = {}) {
      prop.spin.rotation.x = a.prop || 0;
    },
  };
}

// 4. Sleek Business / Regional Jet (Citation / Embraer / Express at KSQR Class C)
function buildJetModel(THREE, glows, opts = {}) {
  const skinHex = opts.skinHex ?? 0x222836;
  const wireHex = opts.wireHex ?? 0xe2e8f0;

  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: skinHex,
    metalness: 0.45,
    roughness: 0.28,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const accentMat = new THREE.MeshBasicMaterial({color:0x213b60});
  const wireMat = new THREE.LineBasicMaterial({ color: wireHex, transparent: true, opacity: 0.62 });

  // Sleek pressurized jet fuselage (larger presence at KSQR!)
  const stations = [
    [5.6, 0.12, 1.32, 1.54, 2.0],
    [4.7, 0.56, 1.05, 1.88, 2.2],
    [3.8, 0.80, 0.94, 2.38, 2.4],
    [2.6, 0.86, 0.90, 2.58, 2.5],
    [-2.4, 0.86, 0.90, 2.58, 2.5],
    [-3.8, 0.68, 1.02, 2.36, 2.4],
    [-5.2, 0.38, 1.24, 2.05, 2.2],
    [-6.1, 0.16, 1.44, 1.85, 2.0],
  ];
  const {geo,screen,sidePath}=buildLoftedFuselage(THREE,stations,32,4.78,-2.34);
  addMeshWithWire(THREE,root,geo,bodyMat,wireMat);
  // Split flight deck ahead of a row of tall oval pressure windows.
  screen([[4.64,Math.PI/2],[4.60,1.15,4.47,.62,4.36,.43],
    [4.28,.32,4.17,.3,4.1,.35],[3.86,.95],[3.85,1.08,3.88,1.37,3.9,Math.PI/2]],true);
  sidePath([[4.04,1.91],[3.76,2.26],[3.67,2.34,3.37,2.34,3.25,2.32],
    [3.17,2.3,3.15,1.89,3.22,1.87],[3.92,1.86],[4.01,1.86,4.05,1.87,4.04,1.91]]);
  for(let i=0;i<7;i++)sidePath(port(2.24-.68*i,1.96,.123,.188),4);
  // Swept airfoil wings + upward blended winglets
  for (const side of [1, -1]) {
    const wg = buildAirfoilWing(THREE, {
      spanHalf: 5.8,
      rootChord: 2.3,
      tipChord: 0.78,
      rootX: 1.05,
      tipX: -1.65,
      rootY: 1.15,
      dihedralDeg: 4.5,
      thicknessScale: 0.88,
      side,
    });
    addMeshWithWire(THREE, root, wg, bodyMat, wireMat, 22);

    const h=1.15+5.8*Math.tan(4.5*Math.PI/180);
    const winglet=new THREE.BufferGeometry();
    const rim=[[-1.65,h,side*5.8],[-2.29,h,side*5.8],[-2.58,h+.82,side*6],[-2.35,h+.85,side*6]];
    winglet.setAttribute("position",new THREE.Float32BufferAttribute(rim.flat(),3));
    winglet.setIndex([0,1,2,0,2,3]);
    winglet.userData.outlined=true;
    root.add(new THREE.Mesh(winglet,accentMat));
    frame(THREE,root,wireMat,[...rim,rim[0]]);
  }

  // Twin rear-mounted turbofan engine nacelles
  const intakeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 });
  const exhaustMat = new THREE.MeshBasicMaterial({ color: 0x0e1520 });
  for (const side of [1, -1]) {
    const eng = new THREE.Group();
    eng.position.set(-3.1, 1.92, side * 1.18);
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 1.95, 16), bodyMat);
    nac.rotation.z = Math.PI / 2;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.045, 8, 16), intakeMat);
    lip.rotation.y = Math.PI / 2;
    lip.position.x = 0.96;
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.24, 12), exhaustMat);
    core.rotation.y = -Math.PI / 2;
    core.position.x = -0.98;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      frame(THREE,root,wireMat,[-1,1].map(k=>[-3.1+k*.97,1.92+(.35+k*.02)*Math.sin(a),side*1.18+(.35+k*.02)*Math.cos(a)]));
    }
    const fan = new THREE.Mesh(fanFace(THREE,.29),exhaustMat);
    fan.rotation.y = Math.PI/2;
    fan.position.x = .977;
    eng.add(nac, lip, fan, core);
    root.add(eng);
  }

  // Swept T-Tail vertical fin + high horizontal stabilizer
  const finShape = new THREE.Shape([
    new THREE.Vector2(-3.2, 2.2),
    new THREE.Vector2(-5.2, 4.4),
    new THREE.Vector2(-6.15, 4.35),
    new THREE.Vector2(-5.5, 1.85),
  ]);
  const finGeo = verticalFin(THREE,finShape,0.16);
  addMeshWithWire(THREE, root, finGeo, accentMat, wireMat, 20);

  for (const side of [1, -1]) {
    const hs = buildAirfoilWing(THREE, {
      spanHalf: 2.35, panels:"tail",
      rootChord: 1.05,
      tipChord: 0.52,
      rootX: -5.05,
      tipX: -5.95,
      rootY: 4.32,
      dihedralDeg: -2,
      thicknessScale: 0.82,
      side,
    });
    addMeshWithWire(THREE, root, hs, bodyMat, wireMat, 20);
  }

  // Tricycle jet landing gear
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.85 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.3 });
  for (const [gx, gz] of [[3.5, 0], [-0.4, 1.35], [-0.4, -1.35]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.92, 8), legMat);
    leg.position.set(gx, 0.66, gz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14), wheelMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(gx, 0.28, gz);
    root.add(leg, tire);
  }

  const lights = addFaaLights(THREE, root, glows, {
    wingX: -2.0,
    wingY: 1.68,
    wingZ: 5.88,
    tailX: -5.95,
    tailY: 4.35,
    noseX: 3.6,
    noseY: 0.72,
    scale: 1.25,
  });

  return {
    root,
    lights,
    pose() {},
  };
}

// Home geometry is in feet aft of the nose. Centre it on the wing and
// translate the wheel contact plane to y=0 in the same units as the Skyhawk.
// Light locations stay in aircraft coordinates so they pitch with the Pitts.
const fleetMounts={
  pa28:{height:3.84,wing:[8.35,.7,17.75],tail:[23.75,1.32],beacon:[22.3,3.53],nose:[1.1,-.55]},
  sr22:{height:4.09,wing:[9.4,.44,19.17],tail:[25.68,1.16],beacon:[24.42,4.84],nose:[1,-.5]},
  sf50:{height:4.16,wing:[14.18,.13,19.36],tail:[30.51,.78],beacon:[14.52,2.65],nose:[2.19,-1.96]},
  da42:{height:4.04,wing:[12.32,2.02,22.27],tail:[27.91,7.11],beacon:[25.49,6.99],nose:[1.87,-1.26]},
  s2c:{height:3.97,wing:[4.13,3.15,10],tail:[17.58,1.52],beacon:[15.83,4],nose:[1,-.61]},
};
function fleetAircraft(T,kind,glows,opts){
  const mount=fleetMounts[kind],scale=opts.scale??.24;
  const root=new T.Group(),frame=new T.Group(),plane=buildTrafficPlane(T,kind,GOLD);
  root.add(frame);
  frame.add(plane.root);
  frame.scale.setScalar(scale);
  const {height,wing,tail,beacon,nose}=mount;
  const center=-centers[kind][0];
  frame.position.set(center*scale,height*scale,0);
  const lights=addFaaLights(T,frame,glows,{
    wingX:-wing[0],wingY:wing[1],wingZ:wing[2],tailX:-tail[0],tailY:tail[1],
    noseX:-nose[0],noseY:nose[1],scale:1/.24
  });
  lights.beacon.position.set(-beacon[0],beacon[1],0);
  function pose({prop=0,gearDown=true,extension=gearDown?1:0,altitude=0}={}){
    plane.pose(prop,extension);
    if(kind==="s2c"){
      // Settle onto the tailwheel around the main axle on rollout.
      const angle=.2315*(1-clamp(altitude/2.5,0,1));
      frame.rotation.z=angle;
      frame.position.y=scale*(.52+3.45*Math.cos(angle)+3.88*Math.sin(angle));
    }
  }
  pose();
  return {root,lights,span:wing[2]*2*scale,pose};
}

function assemble(THREE, kind = "c172", glows, opts = {}) {
  switch (kind) {
    case "airliner":
    case "widebody":
      return passengerJet(THREE,glows,opts,kind==="widebody");
    case "bonanza":
      return buildLowWingModel(THREE, glows, { ...opts, vTail: true });
    case "lowwing":
    case "mooney":
      return buildLowWingModel(THREE, glows, { ...opts, mooney:kind==="mooney", vTail: false });
    case "cub":
      return buildCubModel(THREE, glows, opts);
    case "jet":
      return buildJetModel(THREE, glows, opts);
    case "c172":
    default:
      return buildSkyhawkModel(THREE, glows, opts);
  }
}

// Two transport silhouettes in the same +X nose frame as the Skyhawk.
// Distances are relative to the gear contact plane, including parked aircraft.
function passengerJet(T,glows,opts,wide){
  const root=new T.Group(), gear=new T.Group();
  const skin=new T.MeshBasicMaterial({color:opts.skinHex,side:T.DoubleSide});
  const glass=new T.MeshBasicMaterial({color:0x305888,side:T.DoubleSide});
  const rubber=new T.MeshBasicMaterial({color:0x080d16});
  const line=new T.LineBasicMaterial({color:opts.wireHex});
  const mesh=(geo,mat=skin)=>addMeshWithWire(T,root,geo,mat,line,26);
  const detail=[];
  const segment=(list,...points)=>{
    for(let i=1;i<points.length;i++)list.push(...points[i-1],...points[i]);
  };
  const half=wide?16.6:12.3, radius=wide?1.63:1.26, y=radius+1.32;
  const span=wide?16.9:11.9;
  const stations=[[1,.05,-.23,.07],[.97,.43,-.2,.32],[.938,.68,-.12,.48],
    [.91,.79,-.11,.61],[.881,.88,-.025,.86],[.83,.96,0,.97],
    [.72,1,0,1],[.46,1,0,1],[.17,1,0,1],[-.12,1,0,1],[-.42,1,0,1],[-.61,1,0,1],
    [-.72,.95,.08,.92],[-.82,.75,.19,.74],[-.92,.44,.33,.46],[-1,.09,.46,.11]]
    .map(([x,w,c,h])=>[x*half,w*radius,y+(c-h)*radius,y+(c+h)*radius,2]);
  const {geo,screen,sidePath}=buildLoftedFuselage(T,stations,32,half*.95,-half*.62,true);
  mesh(geo);
  // Three lights on each side with individual posts. Use angle around
  // the changing nose section so the eyebrow never floats off the shell.
  const facet=points=>sidePath(points.map(([x,h])=>[x*half,y+radius*h]));
  screen([[.938*half,Math.PI/2],[.935*half,1.20,.925*half,.83,.911*half,.58],
    [.876*half,.90],[.878*half,1.12,.882*half,1.38,.884*half,Math.PI/2]],true);
  facet([[.905,.225],[.856,.203],[.842,.566],[.870,.636],[.905,.225]]);
  facet(wide?[[.85,.203],[.817,.214],[.812,.49],[.835,.554],[.85,.203]]:
    [[.85,.203],[.818,.217],[.823,.475],[.835,.554],[.85,.203]]);
  const count=wide?37:28;
  for(let i=0;i<=count;i++){
    const x=half*(.694-1.285*i/count);
    if(i===0||i===count||i===14){
      const w=radius*.17,h=radius*.44,r=.08;
      sidePath([[x-w,y-h+r],[x-w,y+h-r],[x-w,y+h,x-w,y+h,x-w+r,y+h],
        [x+w-r,y+h],[x+w,y+h,x+w,y+h,x+w,y+h-r],[x+w,y-h+r],
        [x+w,y-h,x+w,y-h,x+w-r,y-h],[x-w+r,y-h],[x-w,y-h,x-w,y-h,x-w,y-h+r]],4);
    }else sidePath(port(x,y+.14*radius,radius*.058,radius*.088),3);
  }
  const panel=(coords,mat)=>{
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(coords.flat(),3));
    g.setIndex([0,1,2,0,2,3]);
    g.userData.outlined=true;
    root.add(new T.Mesh(g,mat));
    segment(detail,...coords,coords[0]);
  };
  for(const s of [-1,1]){
    const wy=y-.58*radius;
    mesh(buildAirfoilWing(T,{spanHalf:span,rootChord:half*.44,tipChord:1.13,rootX:half*.24,tipX:-half*.31,rootY:wy,dihedralDeg:5.8,side:s}));
    const tip=-half*.31,h=wy+span*.102;
    panel([[tip,h,s*span],[tip-.94,h,s*span],[tip-1.42,h+(wide?.48:1.42),s*(span+(wide?1.4:.38))],
      [tip-1.09,h+(wide?.48:1.42),s*(span+(wide?1.4:.38))]],glass);
    mesh(buildAirfoilWing(T,{spanHalf:span*.39,panels:"tail",rootChord:half*.2,tipChord:.76,rootX:-half*.72,tipX:-half*.96,rootY:y+.34,dihedralDeg:8,side:s}));
    // Underwing pylons, rolled intake lip, fan vanes and stepped exhaust.
    const z=s*span*.355,ex=half*.125,ey=wide?1.55:1.34,r=wide?1.14:.9;
    panel([[ex-.95,ey,z],[ex+1,ey,z],[ex+.46,wy+.46,z],[ex-1.86,wy+.46,z]],skin);
    const rings=[[1.3,.72],[1.24,.96],[.67,1],[-.5,.94],[-1.06,.80],[-1.08,.52],[-1.60,.42],[-1.74,.21]]
      .map(([x,w])=>Array.from({length:24},(_,i)=>new T.Vector3(ex+x*r,ey+Math.sin(i*Math.PI/12)*w*r,z+Math.cos(i*Math.PI/12)*w*r)));
    mesh(loftRings(T,rings));
    for(const [x,w] of [[1.305,.72],[-1.75,.22]]){
      const disk=new T.Mesh(x>0 ? fanFace(T,w*r) : new T.CircleGeometry(w*r,24),rubber);
      disk.position.set(ex+x*r,ey,z);
      disk.rotation.y=Math.sign(x)*Math.PI/2;
      root.add(disk);
    }
  }
  const fin=verticalFin(T,new T.Shape([[-.52,.38],[-.91,wide?5.9:4.95],[-1,wide?5.9:4.95],[-.96,.45]].map(([x,h])=>new T.Vector2(x*half,y+h))),.18);
  mesh(fin);
  root.add(new T.LineSegments(new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(detail,3)),line));
  for(const z of [0,-span*.158,span*.158]){
    const x=z?-half*.105:half*.77;
    const strut=new T.Mesh(new T.CylinderGeometry(.085,.085,1.7,8),glass);
    strut.position.set(x,1.04,z);gear.add(strut);
    const r=z?.36:.26;
    for(const track of [-.15,.15])for(const axle of (wide&&z?[-.4,.4]:[0])){
      const tire=new T.Mesh(new T.CylinderGeometry(r,r,.22,16),rubber);
      tire.rotation.x=Math.PI/2;tire.position.set(x+axle,r,z+track);
      gear.add(tire);
    }
  }
  batchPanels(T,gear);
  root.add(gear);
  const lights=addFaaLights(T,root,glows,{wingX:-half*.31,wingY:y-.58*radius+span*.102,wingZ:span,tailX:-half*.95,tailY:y+(wide?5.4:4.45),noseX:half*.91,noseY:y-.6,scale:1.35});
  return {root,lights,span:2*span,pose({gearDown=true}={}){gear.visible=gearDown}};
}

// Merge the static hierarchy using its local transforms. The spinner, gear
// and other moving groups have their own buffers and retain their pivots.
function batchPanels(T,root,accent){
  const b={points:[],indices:[],edges:[],colors:[],lofts:[]};
  const p=new T.Vector3(),color=new T.Color();
  const local=new T.Matrix4();
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  const remove=[];
  function draw(geo,hex){
    const a=geo.attributes.position;
    color.setHex(hex);
    for(let i=0;i<(geo.index?.count??a.count);i++){
      p.fromBufferAttribute(a,geo.index?.getX(i)??i).applyMatrix4(local).toArray(b.edges,b.edges.length);
      color.toArray(b.colors,b.colors.length);
    }
  }
  function collect(m){
    if(m.isSprite||m.userData.batched)return;
    if(!m.isMesh&&!m.isLineSegments){
      for(const child of m.children)collect(child);
      return;
    }
    if(m.isMesh&&m.material.transparent)return; // prop disc
    const g=m.geometry;
    local.multiplyMatrices(inverse,m.matrixWorld);
    // Pack window and control strokes alongside the existing neutral wires.
    // No extra draw calls or per-frame color work for traffic.
    for(const [strokes,hex] of [[g.userData.controls,GOLD],[g.userData.glass,RIM],[g.userData.vanes,GOLD]]){
      if(!strokes)continue;
      color.setHex(hex);
      for(let i=0;i<strokes.length;i+=3){
        p.fromArray(strokes,i).applyMatrix4(local).toArray(b.edges,b.edges.length);
        color.toArray(b.colors,b.colors.length);
      }
    }
    if(m.isLineSegments)draw(g,0xc4d7e9);
    else{
      const start=b.points.length/3,a=g.attributes.position;
      if(g.userData.loft)b.lofts.push({...g.userData.loft,points:b.points,offset:b.points.length});
      for(let i=0;i<a.count;i++)p.fromBufferAttribute(a,i).applyMatrix4(local).toArray(b.points,b.points.length);
      for(let i=0;i<(g.index?.count??a.count);i++)b.indices.push(start+(g.index?.getX(i)??i));
      if(!g.userData.outlined){
        // Rails on struts, spinner and tires close their outlines at grazing angles.
        const shape=g.type==="CylinderGeometry"||g.type==="SphereGeometry"||g.type==="LatheGeometry";
        const edges=new T.EdgesGeometry(g,shape?36:32);
        draw(edges,accent??RIB);
        edges.dispose();
        if(shape){
          const steps=g.parameters.radialSegments||g.parameters.widthSegments||g.parameters.segments;
          const across=g.type==="LatheGeometry";
          b.lofts.push({points:b.points,offset:start*3,accent,across,steps,rows:g.type==="CylinderGeometry"?g.parameters.heightSegments+1:a.count/(steps+1),stride:steps+1});
        }
      }
    }
    remove.push(m);
  }
  for(const m of root.children)collect(m);
  for(const m of remove){m.removeFromParent();m.geometry.dispose()}
  exteriorBatches(T)(root,b);
  root.userData.batched=true;
}

export function buildAircraftModel(T,kind="c172",glows,options={}){
  if(kind==="cherokee")kind="pa28";
  if(Object.hasOwn(fleetMounts,kind))return fleetAircraft(T,kind,glows,options);
  const model=assemble(T,kind,glows,{...options,skinHex:0x111c2d,wireHex:0xd0def1,accentHex:0xa4bed7});
  if(kind!=="c172" && model.root.children.some(c=>c.isLineSegments))batchPanels(T,model.root);
  model.span??=kind==="jet"?11.7:8.7;
  return model;
}
