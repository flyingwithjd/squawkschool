import {addRunwaySystems} from './runway-systems.js?v=557c2abf23';
import {pairTrafficLeg,pathTools} from "./motion.js?v=557c2abf23";
import {pavement} from "./pavement.js?v=557c2abf23";
import {addHorizon,horizonFor} from "./horizon.js?v=557c2abf23";
import {populateValley} from "./valley.js?v=557c2abf23";
// One follow camera tracks the student and nearby radio traffic.
import * as THREE from "three";
import {trafficModel} from "../data/traffic.js?v=557c2abf23";
import {trafficLocation} from "./diagram.js?v=557c2abf23";
import { buildAircraftModel } from "./aircraft-models.js?v=557c2abf23";

const BG = 0x0a0b0e;
// Dusk palette (Squawk School Dark Ink). Fog colour = the horizon haze so the ground, the
// mountains and the sky meet without a visible edge.
const HAZE = 0x141c2a;
const SKY_TOP = "#05070b";
const SKY_MID = "#0a1019";
const INK = 0xf2f1ec;
const ACC = 0xffad42;
const ACC_BRIGHT = 0xff993e;
const YELLOW = 0xeab308;
const AMBER = 0xf59e0b;
const D2R = Math.PI / 180;

export function hdgToRotY(hdg) {
  return (90 - hdg) * D2R;
}

export function hdgToVec(hdg) {
  const r = hdg * D2R;
  return new THREE.Vector3(Math.sin(r), 0, -Math.cos(r));
}

export function vecToHdg(dx, dz, fallback = 0) {
  if (Math.hypot(dx, dz) < 1e-4) return fallback;
  return ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
}

export function angleDiffDeg(from, to) {
  return ((to - from + 540) % 360) - 180;
}

export function lerpAngleDeg(a, b, t) {
  return (a + angleDiffDeg(a, b) * t + 360) % 360;
}

// Local aircraft axes: +X nose, +Y up, +Z right wing.
// In Three.js right-handed coordinates, POSITIVE rotation.x rolls +Y toward +Z (RIGHT wing down).
// Right turn has positive turnDeltaDeg (heading increasing), so bank angle has the SAME sign as turnDeltaDeg.
export function computeBankDeg(turnDeltaDeg, maxBank = 26) {
  return Math.max(-maxBank, Math.min(maxBank, turnDeltaDeg * 1.28));
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function smootherstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function makeCanvasTexture(w, h, drawFn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeGlowTexture(rgbStr) {
  return makeCanvasTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, `rgba(${rgbStr},1)`);
    g.addColorStop(0.22, `rgba(${rgbStr},0.92)`);
    g.addColorStop(0.55, `rgba(${rgbStr},0.28)`);
    g.addColorStop(1, `rgba(${rgbStr},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function makeRunwayAsphaltTexture() {
  return makeCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#2a2e38";
    ctx.fillRect(0, 0, w, h);
    // Subtle asphalt grain
    for (let i = 0; i < 1600; i++) {
      const x = (i * 73) % w;
      const y = (i * 197) % h;
      const v = 38 + (i % 16);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 7})`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Pavement seams and thin shoulder markings stay in the runway texture.
    ctx.fillStyle="rgba(8,12,18,.35)";
    for(let y=0;y<h;y+=22) ctx.fillRect(0,y,w,.75);
    for(let x=32;x<w;x+=64) ctx.fillRect(x,0,1,h);
    for(let i=0;i<76;i++){
      const y=i%2?84:h-155;
      const x=w/2+(i%4<2?-1:1)*(11+(i*17)%23);
      ctx.fillStyle="rgba(5,8,15,.18)";
      ctx.fillRect(x,y+i%31,1,12+i%44);
    }
    // Realistic darker rubber touchdown skid streaks near both touchdown zones
    for (const cy of [h * 0.22, h * 0.78]) {
      const g = ctx.createRadialGradient(w / 2, cy, 4, w / 2, cy, w * 0.42);
      g.addColorStop(0, "rgba(6,7,9,0.55)");
      g.addColorStop(0.6, "rgba(10,11,14,0.22)");
      g.addColorStop(1, "rgba(10,11,14,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, cy - 85, w, 170);
    }
  });
}

function makeLabelSprite(text, { color = "#fbbf24", border = "#f59e0b", scaleW = 11.5, scaleH = 2.2 } = {}) {
  const clean = String(text || "").trim().toUpperCase();
  const tex = makeCanvasTexture(512, 96, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(10,12,17,0.88)";
    ctx.strokeStyle = border;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = "700 36px 'IBM Plex Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const size=Math.min(36,Math.floor(36*(w-54)/ctx.measureText(clean).width));
    ctx.font = `700 ${size}px 'IBM Plex Mono', monospace`;
    ctx.fillText(clean, w / 2, h / 2 + 2);
  });
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })
  );
  sp.scale.set(scaleW, scaleH, 1);
  sp.renderOrder = 20;
  return sp;
}

function makeRadioWaveRings(colorHex) {
  const g = new THREE.Group();
  const rings = [];
  for (let i = 0; i < 2; i++) {
    const geo = new THREE.RingGeometry(0.975, 1.0, 48);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    g.add(m);
    rings.push({ mesh: m, mat, phase: i * 0.5 });
  }
  g.visible = false;
  return { group: g, rings };
}

function matchesTrafficSpeaker(traffic, info) {
  if (!info) return false;
  const role = (info.role || "").toLowerCase();
  // Never steal focus from Tower / Ground / Approach just because ATC mentioned a traffic callsign in text!
  if (role === "tower" || role === "ground" || role === "approach" || role === "atis" || role === "awos") {
    return false;
  }
  if (info.trafficId) return info.trafficId === traffic.id;
  const spk = (info.speaker || "").toLowerCase();
  const rawLabel = (traffic.label || "").toLowerCase();
  if (!rawLabel) return false;
  const tokens = rawLabel
    .replace(/·/g, " ")
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 3 && !["final", "downwind", "straight", "rwy", "base", "ctaf", "traffic"].includes(tok));
  return tokens.some((tok) => /[0-9]/.test(tok) && spk.includes(tok)) || rawLabel === spk;
}

function buildAirportGeometry(airport, glows) {
  const root = new THREE.Group();
  const windsocks = [];
  let beaconObj = null;
  let towerRadioWaves = null;
  let towerLabel = null;

  const makeLight = (tex, x, y, z, size = 3.2, op = 0.85) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: op,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.scale.set(size*.56, size*.56, 1);
    sp.position.set(x, y, z);
    return sp;
  };

  // Subtle dark valley ground plane + radar grid
  const groundPlane = new THREE.Mesh(
    new THREE.CircleGeometry(3300, 96),
    new THREE.MeshStandardMaterial({ color: 0x101520, roughness: 0.96, metalness: 0.04 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.25;
  root.add(groundPlane);

  const grid = new THREE.GridHelper(2400, 96, 0x3d506b, 0x2b3b54);
  grid.position.y = -0.1;
  grid.material.transparent = true;
  grid.material.opacity = .46;
  // Leave room for the most distant runway and its approach lights.
  // A single constant-sized clearing puts trees across the second bank.
  const envelope=Math.max(390,...airport.runways.map(r=>{
    const extend=(r.approach==="precision"?2400:0)/r.footLength;
    const x=(r.x2-r.x1)*extend,z=(r.z2-r.z1)*extend;
    return Math.max(Math.hypot(r.x1-x,r.z1-z),Math.hypot(r.x2+x,r.z2+z))+20;
  }));
  // Tile the valley with irregular strips of farmland, leaving the airport clear.
  let seed=732;
  const sample=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296};
  const fields=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({roughness:1}),1800);
  const patch=new THREE.Object3D();
  const palette=[0x161e2a,0x121923,0x101722,0x1c242e,0x121a24];
  let count=0;
  for(let z=-2190;z<2190;) {
    const h=78+sample()*92;
    for(let x=-2100;x<2100;) {
      const w=70+sample()*150;
      if (Math.hypot(Math.max(0,x,-x-w),Math.max(0,z,-z-h))>envelope && count<1800) {
        patch.rotation.x=-Math.PI/2;
        patch.position.set(x+w/2,-.21,z+h/2);
        patch.scale.set(w-2,h-2,1);
        patch.updateMatrix();
        fields.setMatrixAt(count,patch.matrix);
        fields.setColorAt(count++,new THREE.Color(palette[Math.floor(sample()*palette.length)]));
      }
      x+=w;
    }
    z+=h;
  }
  fields.count=count;
  root.add(fields);
  root.add(grid);
  populateValley(root,sample,envelope+100,airport);

  // Calibrated NM range rings (2 NM, 5 NM Class C / 4 NM, 8 NM, 10 NM)
  const center = airport.center || { x: 0, z: 0 };
  const innerRingR = (airport.airspaceRadiusNm || 4) * 90;
  for (const [r, op] of [[180, 0.14], [innerRingR, 0.28], [720, 0.12], [900, 0.12]]) {
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(center.x + Math.cos(a) * r, -0.02, center.z + Math.sin(a) * r));
    }
    root.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: r === innerRingR && airport.airspace === "Class C" ? 0xc084fc : 0x3b82f6, transparent: true, opacity: op })
      )
    );
  }

  const horizon=horizonFor(airport.id);
  addHorizon(root,center,horizon);

  // Dusk sky dome + stars. This group follows the camera every frame, so the sky never warps or
  // shows an edge however far out the inbound views start.
  const skyGroup = new THREE.Group();
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(3900, 48, 24),
    new THREE.MeshBasicMaterial({
      map: makeCanvasTexture(16, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0.0, SKY_TOP);
        g.addColorStop(0.3, SKY_MID);
        g.addColorStop(0.464,horizon.sky);
        g.addColorStop(0.493,horizon.rim);
        g.addColorStop(0.5,"#141c2a");
        g.addColorStop(1.0, "#0b0e14");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }),
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    })
  );
  skyDome.renderOrder = -3;
  skyDome.material.map.colorSpace = THREE.SRGBColorSpace;
  skyDome.material.map.needsUpdate = true;
  skyGroup.add(skyDome);
  const starPos = [];
  for (let i = 0; i < 350; i++) {
    const a = i * 2.39996;
    const el = 0.064 + ((i * 0.61803) % 1) ** 2 * 1.25;
    const r = 3700;
    starPos.push(Math.cos(a) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(a) * Math.cos(el) * r);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  skyGroup.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xc8d8ff, size: 1.35, transparent: true, opacity: 0.38, sizeAttenuation: false, fog: false, depthWrite: false })
    )
  );

  const flatRect = (w, l, color, y = 0.01, op = 1) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, l),
      new THREE.MeshBasicMaterial({
        color,
        transparent: op < 1,
        opacity: op,
        depthWrite: false,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    return m;
  };

  // Aprons / Ramps / Run-Up Pads (respecting airport true rotation!)
  for (const ap of airport.aprons || []) {
    const ag = new THREE.Group();
    ag.position.set(ap.x, 0, ap.z);
    ag.rotation.y = -(ap.angleDeg || 0) * D2R;
    root.add(ag);

    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(ap.w, ap.h),
      new THREE.MeshStandardMaterial({
        color: ap.nonMovement ? 0x161922 : 0x202938,
        roughness: 0.9,
        metalness: 0.05,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.015;
    ag.add(pad);

    if (ap.nonMovement) {
      const pool = new THREE.Mesh(
        new THREE.PlaneGeometry(ap.w * 0.92, ap.h * 0.92),
        new THREE.MeshBasicMaterial({
          map: glows.amber,
          transparent: true,
          opacity: 0.06,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.03;
      ag.add(pool);
    }

    if(ap.id==="runup")continue; // No seam across the bay entrance.
    const pts = [
      new THREE.Vector3(-ap.w / 2, 0.06, -ap.h / 2),
      new THREE.Vector3(ap.w / 2, 0.06, -ap.h / 2),
      new THREE.Vector3(ap.w / 2, 0.06, ap.h / 2),
      new THREE.Vector3(-ap.w / 2, 0.06, ap.h / 2),
      new THREE.Vector3(-ap.w / 2, 0.06, -ap.h / 2),
    ];
    ag.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x454d5e, transparent: true, opacity: 0.72 })
      )
    );
  }

  // A single mesh for the curved pavement at taxiway intersections.
  const layout=pavement(airport);
  const corners=[];
  for(const [origin,...arc] of layout.corners){
    for(let i=1;i<arc.length;i++){
      for(const [x,z] of [origin,arc[i-1],arc[i]])corners.push(x,.024,z);
    }
  }
  const cornersGeo=new THREE.BufferGeometry();
  cornersGeo.setAttribute("position",new THREE.Float32BufferAttribute(corners,3));
  cornersGeo.computeVertexNormals();
  root.add(new THREE.Mesh(cornersGeo,new THREE.MeshStandardMaterial({color:0x202938,roughness:.92,side:THREE.DoubleSide})));
  for (const twy of airport.taxiways || []) {
    const w = twy.width || 12;
    for (const [x1, z1, x2, z2] of twy.segments) {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz);
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;

      const tg = new THREE.Group();
      tg.position.set(cx, 0, cz);
      tg.rotation.y = ang;
      root.add(tg);

      const pav = new THREE.Mesh(
        new THREE.PlaneGeometry(w, len + w * 0.55),
        new THREE.MeshStandardMaterial({ color: 0x202938, roughness: 0.92 })
      );
      pav.rotation.x = -Math.PI / 2;
      pav.position.y = 0.025;
      tg.add(pav);

    }
  }

  const updateAirportLights=addRunwaySystems(root,airport,layout,makeRunwayAsphaltTexture());

  // Detailed Shaded Buildings: Control Tower, Arched Hangars, Airline Terminal, Segmented Circle, Windsock
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x1b202b, roughness: 0.72, metalness: 0.15 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x242a38, roughness: 0.55, metalness: 0.25 });
  const glassCabMat = new THREE.MeshStandardMaterial({
    color: 0x163864,
    emissive: 0x2563eb,
    emissiveIntensity: 0.42,
    metalness: 0.85,
    roughness: 0.15,
    transparent: true,
    opacity: 0.92,
  });
  const bldgEdge = new THREE.LineBasicMaterial({ color: 0x9eb9db, transparent: true, opacity: 0.51,depthWrite:false });
  const trace=(group,coords,mat=bldgEdge)=>group.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(coords,3)),mat));
  const accEdge = new THREE.LineBasicMaterial({ color: ACC_BRIGHT, transparent: true, opacity: 0.92 });

  for (const b of airport.buildings || []) {
    if (b.type === "tower") {
      const tg = new THREE.Group();
      tg.position.set(b.x, 0, b.z);

      const baseGeo = new THREE.CylinderGeometry(5.6, 6.4, 5, 8);
      const base = new THREE.Mesh(baseGeo, concreteMat);
      base.position.y = 2.5;

      const shaftGeo = new THREE.CylinderGeometry(3.4, 4.8, 22, 8);
      const shaft = new THREE.Mesh(shaftGeo, concreteMat);
      shaft.position.y = 14;
      const shaftE = new THREE.LineSegments(new THREE.EdgesGeometry(shaftGeo), bldgEdge);
      shaftE.position.y = 14;

      // Exterior catwalk deck below cab
      const deckGeo = new THREE.CylinderGeometry(7.2, 5.4, 1.4, 8);
      const deck = new THREE.Mesh(deckGeo, roofMat);
      deck.position.y = 25.2;

      // Sloped glass control cab
      const cabGeo = new THREE.CylinderGeometry(6.8, 5.2, 6.8, 8);
      const cab = new THREE.Mesh(cabGeo, glassCabMat);
      cab.position.y = 29.2;
      const cabE = new THREE.LineSegments(new THREE.EdgesGeometry(cabGeo), accEdge);
      cabE.position.y = 29.2;

      const roofGeo = new THREE.CylinderGeometry(7.3, 7.1, 1.4, 8);
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = 33.2;
      const roofE = new THREE.LineSegments(new THREE.EdgesGeometry(roofGeo), bldgEdge);
      roofE.position.y = 33.2;

      const lines=[];
      const deckPoint=(i,r,y)=>[r*Math.sin(i*Math.PI/4),y,r*Math.cos(i*Math.PI/4)];
      for(let i=0;i<8;i++){
        for(const [r,y] of [[6.5,.15],[5.66,5],[7.2,25.9],[7.2,26.9],[6.9,32.6]]){
          lines.push(...deckPoint(i,r,y),...deckPoint(i+1,r,y));
        }
        lines.push(...deckPoint(i,7.2,25.9),...deckPoint(i,7.2,26.9));
        for(const j of [.25,.5,.75]){
          const glass=(r,y)=>deckPoint(i,r,y).map((x,k)=>x*(1-j)+deckPoint(i+1,r,y)[k]*j);
          lines.push(...glass(5.3,25.82),...glass(6.9,32.5));
        }
      }
      for(const x of [-4.2,3.1,4.8])lines.push(x,33.9,0,x,39+x*.6,0);
      trace(tg,lines);
      // Rotating green-and-white airport beacon + roof antennas
      beaconObj = new THREE.Group();
      beaconObj.position.y = 35.8;
      beaconObj.add(makeLight(glows.green, 1.9, 0, 0, 11.5, 0.96));
      beaconObj.add(makeLight(glows.white, -1.9, 0, 0, 11.5, 0.96));

      towerRadioWaves = makeRadioWaveRings(ACC_BRIGHT);
      towerRadioWaves.group.position.set(0, 29.4, 0);

      towerLabel = makeLabelSprite(b.label || `${airport.shortName} Tower`, { color: "#ffda65", border: "#ffad42", scaleW: 15, scaleH: 2.8 });
      towerLabel.position.set(0, 43.5, 0);
      towerLabel.visible = false;

      tg.add(base, shaft, shaftE, deck, cab, cabE, roof, roofE, beaconObj, towerRadioWaves.group, towerLabel);
      root.add(tg);
    } else if (b.type === "hangar" || b.type === "terminal") {
      const hg = new THREE.Group();
      hg.position.set(b.x, 0, b.z);
      hg.rotation.y = b.angle || 0;
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const mesh = new THREE.Mesh(geo, concreteMat);
      mesh.position.y = b.h / 2;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), bldgEdge);
      edges.position.y = b.h / 2;
      hg.add(mesh, edges);
      const seams=[],terminal=b.type==="terminal";
      const half=b.w*(terminal?.44:.325),front=b.d/2+.15;
      const base=b.h*(terminal?.39:.03),top=b.h*(terminal?.77:.65);
      for(let i=0;i<=(terminal?32:8);i++){
        const x=half*(2*i/(terminal?32:8)-1);
        seams.push(x,base,front,x,top,front);
      }
      for(const y of [base,(top+base)/2,top])seams.push(-half,y,front,half,y,front);
      trace(hg,seams);

      // Arched hangar roof or illuminated terminal concourse windows
      if (b.type === "hangar") {
        const archGeo = new THREE.CylinderGeometry(b.d / 2, b.d / 2, b.w, 14, 1, false, 0, Math.PI);
        archGeo.rotateZ(Math.PI / 2);
        archGeo.scale(1, 0.32, 1);
        const arch = new THREE.Mesh(archGeo, roofMat);
        arch.position.y = b.h;
        hg.add(arch);
        const ribs=[];
        const point=(x,a)=>[x,b.h+Math.sin(a)*b.d*.161,Math.cos(a)*b.d*.505];
        for(let i=0;i<=8;i++)for(let j=0;j<14;j++){
          const x=b.w*(i/8-.5);
          ribs.push(...point(x,j*Math.PI/14),...point(x,(j+1)*Math.PI/14));
        }
        trace(hg,ribs);
        // Warm illuminated hangar door bay glow
        const doorGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(b.w * 0.65, b.h * 0.62),
          new THREE.MeshBasicMaterial({ color: 0x507bb3, transparent: true, opacity: 0.26 })
        );
        doorGlow.position.set(0, b.h * 0.34, b.d / 2 + 0.1);
        hg.add(doorGlow);
        hg.add(makeLight(glows.amber, 0, b.h - 1, b.d / 2 + 1.2, 8, 0.45));
      } else {
        // Keep the apron scale and stand clearances independent of traffic routes.
        for(const [x,kind] of [[-30,"airliner"],[21,"widebody"]]){
          const parked=buildAircraftModel(THREE,kind,glows);
          for(const child of parked.root.children)if(child.isSprite)child.visible=false;
          parked.root.rotation.y=Math.PI/2;
          parked.root.position.set(x,.04,34);
          hg.add(parked.root);
          trace(hg,[x,.08,15,x,.08,53,x-3,.08,20,x+3,.08,20],accEdge);
        }
        // Illuminated regional terminal concourse glass strip
        const winStrip = new THREE.Mesh(
          new THREE.PlaneGeometry(b.w * 0.88, b.h * 0.38),
          new THREE.MeshBasicMaterial({ color: 0x5887bd, transparent: true, opacity: 0.31 })
        );
        winStrip.position.set(0, b.h * 0.58, b.d / 2 + 0.12);
        const landside=winStrip.clone();
        landside.rotation.y=Math.PI;
        landside.position.z*=-1;
        hg.add(winStrip,landside);
        const roof=[];
        for(let i=0;i<=12;i++){
          const x=b.w*(i/12-.5);
          roof.push(x,b.h+.09,-b.d/2,x,b.h+.09,b.d/2);
        }
        for(const z of [-.4,.4])roof.push(-b.w/2,b.h+.09,z*b.d,b.w/2,b.h+.09,z*b.d);
        trace(hg,roof.concat(seams.map((v,i)=>i%3===2?-v:v)));
        const canopy=new THREE.Mesh(new THREE.BoxGeometry(b.w*.7,.32,5),roofMat);
        canopy.position.set(0,base,-front-2.4);
        hg.add(canopy);
        trace(hg,[-b.w*.35,base,-front-5,b.w*.35,base,-front-5],accEdge);
        for(const x of [-.33,-.17,0,.17,.33]){
          trace(hg,[x*b.w,0,-front-4,x*b.w,base,-front-4]);
        }
        for (const gx of [-b.w * 0.32, 0, b.w * 0.32]) {
          hg.add(makeLight(glows.white, gx, b.h - 2, b.d / 2 + 1.5, 9, 0.55));
        }
      }
      root.add(hg);
    } else if (b.type === "segcircle") {
      const sg = new THREE.Group();
      sg.position.set(b.x, 0.08, b.z);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const seg = flatRect(1.5, 3.8, INK, 0.08, 0.8);
        seg.position.set(Math.cos(a) * 11, 0.08, Math.sin(a) * 11);
        seg.rotation.z = -a;
        sg.add(seg);
      }
      root.add(sg);
    } else if (b.type === "windsock") {
      const wg = new THREE.Group();
      wg.position.set(b.x, 0, b.z);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.3, 12, 8),
        new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.5 })
      );
      pole.position.y = 6;
      const pivot = new THREE.Group();
      pivot.position.y = 11.5;
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.45, 6.8, 10, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6, side: THREE.DoubleSide })
      );
      cone.rotation.z = Math.PI / 2;
      cone.position.x = 3.4;
      pivot.add(cone);
      wg.add(pole, pivot);
      wg.add(makeLight(glows.amber, 0, 12.6, 0, 4.6, 0.72));
      root.add(wg);
      windsocks.push(pivot);
    }
  }

  return { root, skyGroup, grid, beaconObj, updateAirportLights, windsocks, towerRadioWaves, towerLabel };
}

// The ramp vehicle uses the same paths and heading convention as traffic
// aircraft. Build it only in the ground drill that calls for it.
function makeFuelTruck(glows) {
  const root=new THREE.Group();
  const body=new THREE.MeshBasicMaterial({color:0x152235});
  const ink=new THREE.LineBasicMaterial({color:0xabc1d9});
  const stripe=new THREE.LineBasicMaterial({color:0xffcc68});
  function part(geometry,x,y,z,line=ink) {
    const shell=new THREE.Mesh(geometry,body);
    shell.position.set(x,y,z);
    shell.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry,25),line));
    root.add(shell);
    return shell;
  }
  const box=(x,y,z,w,h,d,line)=>part(new THREE.BoxGeometry(w,h,d),x,y,z,line);
  box(0,.74,0,6.8,.42,1.78);        // chassis
  box(2.36,1.26,0,1.88,.64,1.85);  // cab
  box(2.18,1.96,0,1.5,.77,1.82);
  box(2.18,2.39,0,1.65,.08,1.89,stripe);
  part(new THREE.CylinderGeometry(.83,.83,4.4,16),-1.05,1.78,0).rotation.z=Math.PI/2;
  for(const x of [-2.6,.5])part(new THREE.CylinderGeometry(.85,.85,.1,16),x,1.78,0,stripe).rotation.z=Math.PI/2;
  const wheels=[];
  for(const side of [-1,1]){
    box(-1.05,1.78,side*.83,4.35,.12,.055,stripe);
    box(3.32,1.24,side*.65,.04,.16,.33,stripe);
    for(const x of [-2.55,-1.51,2.3]){
      const tire=part(new THREE.CylinderGeometry(.43,.43,.27,12).rotateX(Math.PI/2),x,.52,side*.86);
      tire.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-.31,0,side*.14),new THREE.Vector3(.31,0,side*.14)
      ]),ink));
      wheels.push(tire);
    }
  }
  const beacon=new THREE.Sprite(new THREE.SpriteMaterial({map:glows.amber,depthWrite:false}));
  beacon.position.set(2.2,2.57,0);
  beacon.scale.setScalar(1.5);
  root.add(beacon);
  return {root,span:6.8,pose({wheel}){
    for(const tire of wheels)tire.rotation.z=-wheel;
    beacon.material.opacity=.64+.34*Math.sin(performance.now()*.008);
  }};
}

export function createAirportScene(container, airport, weather = null, {layoutTraffic} = {}) {
  const canvas = document.createElement("canvas");
  container.prepend(canvas);

  const isPhone = matchMedia("(max-width: 760px)").matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(isPhone?1.35:1.6, window.devicePixelRatio || 1));
  renderer.setClearColor(BG, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.debug.checkShaderErrors = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(HAZE, 0.00042);

  // Shared twilight lighting keeps aircraft and runway markings consistent.
  scene.add(new THREE.HemisphereLight(0x9dc2ff, 0x334462, 1.75));
  const keyLight = new THREE.DirectionalLight(0xf0f6ff, 1.55);
  keyLight.position.set(-420, 560, -280);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x3b82f6, 0.55);
  rimLight.position.set(460, 220, 380);
  scene.add(rimLight);

  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.5, 9000);

  const glows = {
    white: makeGlowTexture("242,241,236"),
    blue: makeGlowTexture("59,130,246"),
    guide: makeGlowTexture("255,165,56"),
    amber: makeGlowTexture("245,158,11"),
    red: makeGlowTexture("239,68,68"),
    green: makeGlowTexture("34,197,94"),
  };

  const env = buildAirportGeometry(airport, glows);
  scene.add(env.root);
  scene.add(env.skyGroup);

  const windBlowTo = (((weather?.windDir ?? airport.defaultWind.dir) + 180) % 360);
  env.windsocks.forEach((ws) => {
    ws.rotation.y = hdgToRotY(windBlowTo);
  });

  const playerKind=weather?.aircraft || (weather?.lowWing?"pa28":"c172");
  const playerModel = buildAircraftModel(THREE,playerKind,glows,{isPlayer:true});
  const spanScale=playerModel.span/8.7;
  const planeWrap = new THREE.Group();
  planeWrap.add(playerModel.root);

  // Warm-blue taxi/landing light beam cone ahead of nose
  const beamGeo = new THREE.ConeGeometry(4.8, 22, 12, 1, true);
  beamGeo.rotateZ(Math.PI / 2);
  beamGeo.translate(12.2, 0.45, 0);
  const beamMesh = new THREE.Mesh(
    beamGeo,
    new THREE.MeshBasicMaterial({
      color: ACC,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  planeWrap.add(beamMesh);
  scene.add(planeWrap);

  // One soft footprint anchors the wheels without a shadow-map pass.
  const shadowTex=makeCanvasTexture(128,128,ctx=>{
    ctx.filter="blur(4px)";
    ctx.fillStyle="#000";
    ctx.fillRect(20,57,78,14);
    ctx.fillRect(61,14,17,100);
    ctx.fillRect(23,42,9,44);
  });
  // All aircraft share one decal and one quad. The offset shrinks
  // on short final until the shadow meets the gear at touchdown.
  const shadowQuad=new THREE.PlaneGeometry(1,1);
  function footprint(span,truck=false) {
    const mesh=new THREE.Mesh(shadowQuad,new THREE.MeshBasicMaterial({
      map:truck?null:shadowTex,color:truck?0x000000:0xffffff,transparent:true,depthWrite:false
    }));
    mesh.rotation.x=-Math.PI/2;
    mesh.visible=false;
    mesh.scale.setScalar(1.26*span);
    if(truck)mesh.scale.set(span,2,1);
    scene.add(mesh);
    return mesh;
  }
  function updateFootprint(mesh,pose) {
    mesh.visible=pose.y<10;
    if(!mesh.visible)return;
    const fade=smootherstep(pose.y/10);
    mesh.position.set(pose.x+.36*pose.y,.135,pose.z+.22*pose.y);
    mesh.rotation.z=hdgToRotY(pose.hdg);
    mesh.material.opacity=.62*(1-fade);
  }
  const shadow=footprint(playerModel.span);

  // Single glowing amber route guidance ribbon (same spline shape as flight!)
  let routeGroup = null;
  let routeDots = [];
  let routeCurve = null;

  const {buildFlightCurve,buildShapedWaypoints,planLeg}=pathTools(THREE);

  function setRouteHint(nodeIds = []) {
    if (routeGroup) {
      scene.remove(routeGroup);
      for(const item of routeGroup.children){
        if(item.isMesh)item.geometry.dispose();
        item.material.dispose();
      }
      routeGroup = null;
      routeDots = [];
      routeCurve = null;
    }
    if (!nodeIds || nodeIds.length < 2) return;
    const nodes = nodeIds.map((id) => airport.nodes[id]).filter(Boolean);
    if (nodes.length < 2) return;

    const curve = buildFlightCurve(buildShapedWaypoints(nodes[0],nodes.slice(1)));
    if (!curve) return;

    routeGroup = new THREE.Group();
    routeGroup.position.y = .28;
    routeCurve = curve;
    const isAir = nodes.some((n) => !n.ground);
    const segs = clamp(Math.ceil(curve.getLength() / (isAir ? 4 : 1.5)),48,480);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, segs, .14, 5, false),
      new THREE.MeshBasicMaterial({ color: ACC_BRIGHT, transparent: true, opacity: 0.58, depthWrite: false })
    );
    routeGroup.add(tube);

    const orbCount = isAir ? 6 : 5;
    for (let i = 0; i < orbCount; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glows.guide, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      const sz = isAir ? 2.7 : 2.2;
      sp.scale.set(sz, sz, 1);
      routeGroup.add(sp);
      routeDots.push({ sp, offset: i / orbCount });
    }
    scene.add(routeGroup);
  }

  // High-Poly Choreographed AI Traffic Aircraft!
  // Each traffic aircraft sits truthfully at its assigned airport node (never drifting randomly)
  // AND can smoothly fly approaches, flare, touch down, roll out, and exit runways on cue!
  const aiTraffic = [];

  // The camera faces the airfield on downwind, putting an arrival on
  // final well outside the frame. Keep its identity and bearing visible.
  function makeTrafficTag(label,id) {
    const button=document.createElement("button");
    button.type="button";
    button.className="fs-traffic";
    button.hidden=true;
    const name=document.createElement("span");
    name.textContent=label;
    const detail=document.createElement("small");
    button.append(name,detail);
    button.onclick=()=>{
      if(speakerFocus?.inspect)clearSpeakerFocus();
      else if(!speakerFocus)focusSpeaker({trafficId:id,watchTraffic:true,inspect:true});
    };
    container.append(button);
    return {button,detail,name,label,id,width:144};
  }

  const projected=new THREE.Vector3();
  const trafficPoints=Object.values(airport.nodes);
  // Restored flights can have coordinates rather than a node ID. Never
  // give moving traffic a reporting point it has already left.
  function trafficPoint(tr) {
    if(tr.anim || tr.state.moving)return null;
    const {x,y,z}=tr.state;
    return trafficPoints.find(n=>n.x===x && n.z===z && (n.y||0)===y);
  }
  let viewportWidth=0,viewportHeight=0;
  const visibleTags=[];
  function positionTrafficTags() {
    visibleTags.length=0;
    const w=viewportWidth,h=viewportHeight,bottom=Math.max(8,h-108);
    for(const tr of aiTraffic){
      if(!tr.tag)continue;
      const {button,detail}=tr.tag;
      const inspecting=!!speakerFocus?.inspect && speakerFocus.traffic===tr;
      const hidden=!tr.visible || !!(speakerFocus && !inspecting);
      if(button.hidden!==hidden)button.hidden=hidden;
      if(hidden)continue;

      const stop=tr.anim || tr.state.moving ? null : tr.state;
      const x=stop?.x,y=stop?.y,z=stop?.z;
      if(tr.tag.x!==x || tr.tag.y!==y || tr.tag.z!==z || tr.tag.inspecting!==inspecting){
        Object.assign(tr.tag,{x,y,z,inspecting});
        const where=trafficLocation(trafficPoint(tr));
        detail.textContent=inspecting?"Back to my plane":where || "View traffic";
        button.title=inspecting?"Return to my aircraft":`View ${tr.label}${where?" · "+where:""}`;
        button.setAttribute("aria-label",button.title);
      }

      // Project in camera space so a target behind us never flips to the
      // opposite side. Reserve room below for the runway scan controls.
      const p=projected.copy(tr.wrap.position);
      p.y+=tr.transport?10.5:tr.kind==="fuelTruck"?2.7:3;
      p.applyMatrix4(camera.matrixWorldInverse);
      const scale=.5*h*camera.projectionMatrix.elements[5]/Math.max(.1,-p.z);
      const tag=tr.tag;
      tag.px=w/2+p.x*scale;
      tag.py=h/2-p.y*scale;
      tag.xPos=inspecting?(w-144)/2:clamp(tag.px-16,8,w-152);
      tag.yPos=inspecting?8:clamp(tag.py-64,8,bottom);
      visibleTags.push(tag);
    }

    // A line of aircraft on final can project onto the same edge. Keep
    // 6px between 144x44 tags, splitting into columns on short screens.
    if(!visibleTags.length)return;
    if(layoutTraffic)return layoutTraffic(visibleTags,w,h);
    const rows=1+Math.floor((bottom-8)/50);
    let width=144;
    if(visibleTags.length>rows){
      visibleTags.sort((a,b)=>a.xPos-b.xPos);
      const columns=Math.ceil(visibleTags.length/rows);
      // Expanding Example can leave one row on a phone. Keep the bearing
      // and tail number there, with the full position in the button label.
      width=Math.min(width,Math.floor(w/columns)-6);
      const inset=clamp(Math.floor((w-width*columns-6*(columns-1))/2),0,8);
      const stride=(w-width-2*inset)/(columns-1);
      visibleTags.forEach((tag,i)=>tag.xPos=inset+stride*Math.floor(i/rows));
    }
    visibleTags.sort((a,b)=>a.yPos-b.yPos);
    for(let i=0;i<visibleTags.length;i++){
      const tag=visibleTags[i];
      for(let j=0;j<i;j++){
        const above=visibleTags[j];
        if(Math.abs(tag.xPos-above.xPos)<width+6)tag.yPos=Math.max(tag.yPos,above.yPos+50);
      }
    }
    // Pack overflow back up from the scan controls. Point every chevron
    // at the aircraft's projection, even when its label had to move.
    for(let i=visibleTags.length-1;i>=0;i--){
      const tag=visibleTags[i],button=tag.button;
      tag.yPos=Math.min(tag.yPos,bottom);
      for(let j=i+1;j<visibleTags.length;j++){
        const below=visibleTags[j];
        if(Math.abs(tag.xPos-below.xPos)<width+6)tag.yPos=Math.min(tag.yPos,below.yPos-50);
      }
      const left=Math.round(tag.xPos),top=Math.round(tag.yPos);
      const angle=tag.inspecting?180:Math.round(Math.atan2(tag.py-top-22,tag.px-left-16)/D2R);
      if(tag.width!==width){
        tag.width=width;
        button.style.width=width<144?width+"px":"";
        tag.name.textContent=width<144?tag.label.split(" ").at(-1):tag.label;
        tag.detail.hidden=width<144;
      }
      if(tag.angle!==angle)button.style.setProperty("--bearing",angle+"deg");
      if(tag.left!==left || tag.top!==top)button.style.transform=`translate(${left}px,${top}px)`;
      tag.left=left;
      tag.top=top;
      tag.angle=angle;
    }
  }

  function resolveNodeOrPose(item) {
    if (item.nodeId && airport.nodes[item.nodeId]) {
      const n = airport.nodes[item.nodeId];
      return { x: n.x, y: n.y || 0, z: n.z, hdg: n.hdg, ground: Boolean(n.ground) };
    }
    return {
      x: item.x || 0,
      y: item.y || 0,
      z: item.z || 0,
      hdg: item.hdg || 0,
      ground: (item.y || 0) < 0.7,
    };
  }

  function applyAircraftTransform(obj, st) {
    obj.position.set(st.x, st.y, st.z);
    // Aviation Tait-Bryan order: Y (heading yaw) -> Z (local pitch) -> X (local roll)
    obj.rotation.order = "YZX";
    obj.rotation.y = hdgToRotY(st.hdg);
    obj.rotation.z = st.pitch * D2R;
    obj.rotation.x = st.bank * D2R;
  }

  function setTraffic(list = []) {
    while (aiTraffic.length) removeTraffic(aiTraffic.at(-1).id);
    for (const t of list) addTraffic(t);
  }

  function removeTraffic(id) {
    const i = aiTraffic.findIndex((a) => a.id === id);
    if (i < 0) return;
    const [old] = aiTraffic.splice(i, 1);
    if (speakerFocus && speakerFocus.traffic === old) clearSpeakerFocus();
    old.tag?.button.remove();
    scene.remove(old.wrap,old.shadow);
    old.shadow.material.dispose();
    // Sprites share geometry and the glow atlas lives for the whole scene.
    const resources=new Set();
    old.wrap.traverse(obj=>{
      if (!obj.isSprite && obj.geometry) resources.add(obj.geometry);
      if (obj.material) for(const mat of [].concat(obj.material))resources.add(mat);
    });
    for (const resource of resources) resource.dispose();
  }

  // Adds one aircraft (keeps the others). Used for mission traffic and for pilots heard on frequency.
  function addTraffic(t) {
    {
      if (t.id) removeTraffic(t.id);
      const pose = resolveNodeOrPose(t);
      const kind = trafficModel(t);
      const transport=kind==="airliner" || kind==="widebody" || kind==="jet";
      const model = kind==="fuelTruck"?makeFuelTruck(glows):
        buildAircraftModel(THREE, kind, glows, { isPlayer: false, accentHex: t.accentHex });
      const wrap = new THREE.Group();
      wrap.add(model.root);

      const id=t.id || t.label || `t-${aiTraffic.length}`;
      const tag=t.label ? makeTrafficTag(t.label,id) : null;

      const radioWaves = makeRadioWaveRings(transport ? 0x38bdf8 : AMBER);
      radioWaves.group.position.set(0, 1.8, 0);
      wrap.add(radioWaves.group);

      // A taxiway can be used in either direction. Orient newly spawned
      // traffic along its actual outbound segment before it becomes visible.
      const first=typeof t.path?.[0]==="string"?airport.nodes[t.path[0]]:t.path?.[0];
      if(pose.ground && first?.ground && !airport.nodes[t.nodeId]?.bay){
        pose.hdg=vecToHdg(first.x-pose.x,first.z-pose.z,pose.hdg);
      }
      const st = {
        x: pose.x,
        y: pose.y,
        z: pose.z,
        hdg: pose.hdg,
        pitch: 0,
        bank: 0,
        onGround: pose.ground,
        propAngle: Math.random() * 6,
        wheelDist:0,steer:0,
      };
      applyAircraftTransform(wrap, st);
      scene.add(wrap);

      aiTraffic.push({
        id,tag,
        role: t.role || null,
        label: t.label || "",
        kind,
        transport,
        model,
        shadow:footprint(model.span,kind==="fuelTruck"),
        wrap,
        radioWaves,
        state: st,
        anim: null,
        visible: true,
      });
      if (Array.isArray(t.path) && t.path.length) {
        animateTraffic([{ id: t.id, path: t.path, durationMs: t.durationMs || null }]);
      }
    }
  }

  // Recover the pad geometry for departures, including resumed lessons
  // and other aircraft restored from saved coordinates.
  function startWaypoint(st) {
    const pad=airport.nodes.runup;
    const bay=st.onGround && pad && Math.hypot(st.x-pad.x,st.z-pad.z)<.1 ? pad.bay : null;
    return {x:st.x,y:st.y,z:st.z,hdg:st.hdg,ground:st.onGround,bay};
  }

  function animateTraffic(moves = [], { onDone = null, preview = false } = {}) {
    const valid = (moves || []).filter((m) => m && m.id && Array.isArray(m.path) && m.path.length);
    if (!valid.length) {
      if (onDone) onDone();
      return;
    }

    let remaining = 0;
    const doneOne = () => {
      remaining--;
      if (remaining <= 0 && onDone) onDone();
    };

    for (const mv of valid) {
      const tr = aiTraffic.find((a) => a.id === mv.id);
      if (!tr?.visible) continue;
      const targetNodes = mv.path.map((id) => (typeof id === "string" ? airport.nodes[id] : id)).filter(Boolean);
      if (!targetNodes.length) continue;

      const leg=planLeg(startWaypoint(tr.state),targetNodes,{traffic:true,durationMs:mv.durationMs,spacing:mv.spacing});
      if (!leg) {
        const last = targetNodes[targetNodes.length - 1];
        tr.state.x = last.x;
        tr.state.y = last.y || 0;
        tr.state.z = last.z;
        tr.state.hdg = last.hdg;
        tr.state.onGround = Boolean(last.ground);
        applyAircraftTransform(tr.wrap, tr.state);
        continue;
      }

      if ((preview || onDone) && activeAnim) pairTrafficLeg(activeAnim,leg);

      remaining++;
      tr.anim = {
        ...leg,
        preview,
        removeOnDone: Boolean(mv.removeOnDone),
        onDone: onDone ? doneOne : null,
      };
    }

    if (remaining === 0 && onDone) onDone();
  }

  function finishTrafficAnim(tr,skip=false) {
    if (!tr.anim) return;
    const anim = tr.anim;
    const last = anim.lastNode;
    tr.state.x = last.x;
    tr.state.y = last.y || 0;
    tr.state.z = last.z;
    if(skip) tr.state.hdg=arrivalHeading(anim);
    tr.state.steer=0;
    // Bank and pitch settle over the next frames.
    tr.state.onGround = Boolean(last.ground);
    tr.anim = null;
    if (anim.removeOnDone) {
      if(speakerFocus?.traffic===tr)clearSpeakerFocus();
      if(tr.tag)tr.tag.button.hidden=true;
      tr.visible = false;
      tr.wrap.visible = false;
      tr.shadow.visible = false;
    }
    applyAircraftTransform(tr.wrap, tr.state);
    if (anim.onDone) anim.onDone();
  }

  // A saved lesson resumes at the reporting point even when the student
  // reached the next call before its visual replay finished.
  function getTrafficPositions({checkpoint=false} = {}) {
    return aiTraffic
      .filter(t=>t.visible && !(checkpoint && t.anim?.preview && t.anim.removeOnDone))
      .map(t=>{
        const end=checkpoint && t.anim?.preview;
        const pose=end ? t.anim.lastNode : t.state;
        return {
          id:t.id, role:t.role, label:t.label, kind:t.kind,
          x:pose.x, y:pose.y || 0, z:pose.z,
          hdg:end ? arrivalHeading(t.anim) : pose.hdg,
        };
      });
  }

  // Radio handoffs start at the current pose even when interrupted.
  let speakerFocus = null; // { type: "tower"|"traffic", traffic?, pos: Vector3, label: string }
  let onSpeakerFocusChange = null;
  let runwayLook = null;
  const camPos = new THREE.Vector3(0, 22, 40);
  const camLook = new THREE.Vector3(0, 2, 0);
  let camSnapped = false;
  let followYaw=0,watchBlend=0,watchAngle=0;
  let camDolly = null;

  function startCameraDolly(dur = 1350, lift = 22) {
    if (!camSnapped) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {camSnapped=false;camDolly=null;return;}
    camDolly = {
      fromPos: camPos.clone(),
      from: new THREE.Spherical().setFromVector3(camLook.clone().sub(camPos)),
      t0: performance.now(),
      fromFov:camera.fov,
      dur,
      lift,
    };
  }

  function setSpeakerFocusListener(fn) {
    onSpeakerFocusChange = fn;
  }

  // A deliberate look down the runway is separate from a radio call.
  // Do not change the aircraft heading, pose or movement state.
  function lookAlongRunway(nodeId,side) {
    const node=airport.nodes[nodeId];
    if(!node?.holdShort || !state.onGround || state.moving ||
        (side!=="left"&&side!=="right") || Math.hypot(node.x-state.x,node.z-state.z)>2){
      if(runwayLook)clearSpeakerFocus();
      return false;
    }
    if(runwayLook?.side===side)return true;
    if(speakerFocus)clearSpeakerFocus();
    startCameraDolly(runwayLook?690:510,2.5);
    runwayLook={side,heading:node.hdg};
    return true;
  }

  function focusSpeaker(info) {
    if(runwayLook)clearSpeakerFocus();
    if (!info) {
      clearSpeakerFocus();
      return null;
    }
    const role = (info.role || "").toLowerCase();

    if (env.towerRadioWaves) env.towerRadioWaves.group.visible = false;
    if (env.towerLabel) env.towerLabel.visible = false;
    for (const t of aiTraffic) t.radioWaves.group.visible = false;

    const matchedTraffic = aiTraffic.find((t) => t.visible && matchesTrafficSpeaker(t, info))
      || (!info.trafficId && role && aiTraffic.find(t=>t.visible && t.role?.toLowerCase()===role));
    // Reduced motion still shows the calling pilot. startCameraDolly cuts
    // directly between views in that mode, without flying across the field.
    if (reduceMotion.matches && !info.inspect && (!matchedTraffic || info.watchTraffic)) {
      clearSpeakerFocus();
      return null;
    }
    if (matchedTraffic) {
      matchedTraffic.radioWaves.group.visible = !info.watchTraffic;
      const sameTarget = speakerFocus && speakerFocus.type === "traffic" && speakerFocus.traffic === matchedTraffic;
      const point=trafficPoint(matchedTraffic);
      speakerFocus = {
        type: "traffic",
        traffic: matchedTraffic,
        location: trafficLocation(point),
        onFinal: /final|straight-in/i.test(point?.area),
        inspect: !!info.inspect,
        watchTraffic: !!info.watchTraffic,
        // Keep the exit in frame if the pilot calls clear as the wheels
        // stop. Switching to the radio close-up here can reverse the view.
        wide: !!info.watchTraffic || !!(sameTarget && speakerFocus.wide && matchedTraffic.state.onGround),
        label: matchedTraffic.label || info.speaker,
      };
      if (!sameTarget) {
        lastTracked.copy(matchedTraffic.wrap.position);
        startCameraDolly(info.watchTraffic ? 780 : 1200, 10);
      }
      // Looking at an aircraft doesn't mean it transmitted on the radio.
      if (!info.inspect && onSpeakerFocusChange) onSpeakerFocusChange(speakerFocus);
      return speakerFocus;
    }

    if ((role === "tower" || role === "ground") && airport.towerPos && state.onGround) {
      if (env.towerRadioWaves) env.towerRadioWaves.group.visible = true;
      if (env.towerLabel) env.towerLabel.visible = true;
      const sameTarget = speakerFocus && speakerFocus.type === "tower";
      speakerFocus = {
        type: "tower",
        pos: new THREE.Vector3(airport.towerPos.x, airport.towerPos.y, airport.towerPos.z),
        label: info.speaker || `${airport.shortName} Tower`,
      };
      if (!sameTarget) startCameraDolly(1400, 26);
      if (onSpeakerFocusChange) onSpeakerFocusChange(speakerFocus);
      return speakerFocus;
    }

    if (speakerFocus) clearSpeakerFocus();
    return null;
  }

  function clearSpeakerFocus() {
    if(runwayLook){
      runwayLook=null;
      startCameraDolly(500,2.5);
    }
    if (env.towerRadioWaves) env.towerRadioWaves.group.visible = false;
    if (env.towerLabel) env.towerLabel.visible = false;
    for (const t of aiTraffic) t.radioWaves.group.visible = false;
    if (speakerFocus) {
      const inspecting=speakerFocus.inspect;
      speakerFocus = null;
      startCameraDolly(1100, 6);
      if (!inspecting && onSpeakerFocusChange) onSpeakerFocusChange(null);
    }
  }

  const state = {
    x: 0, y: 0, z: 0,
    hdg: 0,
    pitch: 0,
    bank: 0,
    propAngle: 0,
    wheelDist: 0,
    steer: 0,
    moving: false,
    onGround: true,
    incursionFlash: 0,
    animProgress: 0,
  };

  let activeAnim = null;

  function placeAtNode(nodeId) {
    const n = airport.nodes[nodeId];
    if (!n) return;
    if(speakerFocus?.inspect)clearSpeakerFocus();
    activeAnim = null;
    runwayLook=null;
    state.x = n.x;
    state.y = n.y || 0;
    state.z = n.z;
    state.hdg = n.hdg;
    state.pitch = 0;
    state.bank = 0;
    state.steer = 0;
    state.moving = false;
    state.animProgress = 0;
    watchBlend=watchAngle=0;
    state.onGround = Boolean(n.ground);
    state.departing = Boolean(n.ground) || /^(go_around|upwind|dep_|cross)/.test(nodeId);
    beamMesh.visible = state.onGround;
    camSnapped = false;
    camDolly = null;
    applyAircraftTransform(planeWrap, state);
  }

  function animateToNodes(nodeIds, { durationMs = null, onDone = null } = {}) {
    const targetNodes = nodeIds.map((id) => airport.nodes[id]).filter(Boolean);
    if (!targetNodes.length) {
      if (onDone) onDone();
      return;
    }

    const leg=planLeg(startWaypoint(state),targetNodes,{durationMs});
    if (!leg) {
      placeAtNode(nodeIds[nodeIds.length - 1]);
      if (onDone) onDone();
      return;
    }

    clearSpeakerFocus();
    state.moving = true;
    state.animProgress = 0;
    activeAnim = {...leg,onDone};
  }

  // Heading at the end of a path: the path's own direction there (so skipping an animation never
  // leaves the nose pointing somewhere stale), or the node's published heading when the two agree.
  function arrivalHeading(anim) {
    const last = anim.lastNode;
    anim.curve.getTangentAt(1, tmpTan);
    const tanHdg = vecToHdg(tmpTan.x, tmpTan.z, last.hdg ?? 0);
    if (last.hdg != null && Math.abs(angleDiffDeg(tanHdg, last.hdg)) < 35) return last.hdg;
    return tanHdg;
  }

  function finishActiveAnim(skip=false) {
    if (!activeAnim) return;
    const done = activeAnim.onDone;
    const last = activeAnim.lastNode;
    state.x = last.x;
    state.y = last.y || 0;
    state.z = last.z;
    if(skip) {
      state.hdg=arrivalHeading(activeAnim);
      state.pitch=state.bank=0;
    }
    state.moving = false;
    state.animProgress = 1;
    state.onGround = Boolean(last.ground);
    beamMesh.visible = state.onGround;
    activeAnim = null;
    applyAircraftTransform(planeWrap, state);
    if (done) done();
  }

  function skipAnimation({previewOnly=false} = {}) {
    // An arrival callback can start the next leg synchronously. Only skip
    // the animations that were playing when the student pressed Skip.
    const own = activeAnim;
    const traffic = aiTraffic.map(tr => [tr, tr.anim]);
    for (const [tr, anim] of traffic) {
      if (anim && tr.anim === anim && (!previewOnly || anim.preview)) finishTrafficAnim(tr,true);
    }
    if (own && activeAnim === own) {
      if (previewOnly) camSnapped = false;
      finishActiveAnim(true);
    }
  }

  // The console also ticks when the 3D viewport is offscreen or WebGL has
  // stopped drawing. Settle overdue moves through the normal callbacks so
  // the next radio step never depends on one last rendered frame.
  function syncMovement() {
    const now = suspendedAt ?? performance.now();
    let remaining = 0;
    function overdue(anim) {
      const ms = anim.t0 + anim.dur - now;
      remaining = Math.max(remaining, ms);
      return suspendedAt === null && ms < -250;
    }
    for (const tr of aiTraffic) {
      if ((tr.anim?.onDone || tr.anim?.preview) && overdue(tr.anim)) finishTrafficAnim(tr,true);
    }
    if (activeAnim && overdue(activeAnim)) finishActiveAnim(true);
    return {remaining, holding: !activeAnim, playing: !!activeAnim || aiTraffic.some(t=>t.anim?.preview)};
  }

  function flashIncursion() {
    state.incursionFlash = 1.0;
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    viewportWidth=rect.width;
    viewportHeight=rect.height;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const onCanvasPointerDown=()=>{if(speakerFocus)clearSpeakerFocus()};
  canvas.addEventListener("pointerdown",onCanvasPointerDown);
  let rafId = null;
  let lastT = performance.now();
  let lastFrameT = 0;
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const viewAngles=new THREE.Spherical();
  let destroyed = false;
  // The prop spins and the strobes flash the whole time a mission is on screen, so the scene
  // rests at 30 fps and can reach 60 in motion. It drops to zero frames when paused (debrief,
  // menus), when the tab is hidden, or when the 3D view is scrolled off screen.
  let paused = false;
  let suspendedAt = document.hidden ? performance.now() : null;
  let onScreen = true;

  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpTanAhead = new THREE.Vector3();
  const targetCamPos = new THREE.Vector3();
  const targetCamLook = new THREE.Vector3();
  const lastTracked = new THREE.Vector3();

  function animateWaveRings(waveObj, tSec, baseScale) {
    if (!waveObj || !waveObj.group.visible) return;
    for (const r of waveObj.rings) {
      const cyc = (tSec * 0.72 + r.phase) % 1;
      const sc = baseScale * (0.65 + cyc * 2.2);
      r.mesh.scale.set(sc, sc, 1);
      r.mat.opacity = (1 - cyc) * 0.32;
    }
  }

  function advanceSplineEntity(st, anim, now, dt) {
    // Clamp the visual smoothing step, never the flight clock. At 5 fps
    // counting just 65 ms per frame used to triple the duration of a leg.
    const uRaw=clamp((now-anim.t0)/anim.dur,0,1);
    const s=anim.distance(uRaw);
    anim.curve.getPointAt(s,tmpPos);
    // A short chord filters local spline noise. Preview the turn in time,
    // so the bank starts before the nose turns and rolls out on the tangent.
    const span=Math.min(.04,(tmpPos.y<1?2:6)/anim.len);
    anim.curve.getPointAt(Math.min(1,s+span),tmpTan);
    anim.curve.getPointAt(Math.max(0,s-span),tmpTanAhead);
    tmpTan.sub(tmpTanAhead).normalize();
    // Sample both sides of the turn. A small lead compensates for roll
    // inertia without rolling level halfway through a long constant turn.
    anim.curve.getTangentAt(anim.distance(uRaw-95/anim.dur),tmpTanAhead);
    const recentHdg=vecToHdg(tmpTanAhead.x,tmpTanAhead.z,st.hdg);
    anim.curve.getTangentAt(anim.distance(uRaw+305/anim.dur),tmpTanAhead);

    const moved = Math.hypot(tmpPos.x - st.x, tmpPos.z - st.z);
    if (st.wheelDist != null && tmpPos.y<.08) st.wheelDist += moved * 2.4;

    const tanHdg = vecToHdg(tmpTan.x, tmpTan.z, st.hdg);
    const aheadHdg = vecToHdg(tmpTanAhead.x, tmpTanAhead.z, tanHdg);
    const turnDelta = angleDiffDeg(recentHdg, aheadHdg);

    const ground=tmpPos.y<.08;
    const end=anim.lastNode.hdg??tanHdg;
    // The taxi curve already ends on its tangent. Pulling the nose toward
    // a checkpoint's nominal heading can cut the last part of the turn.
    const blend=ground?0:smootherstep((uRaw-.80)/.2)*(1-smootherstep((Math.abs(angleDiffDeg(tanHdg,end))-12)/18));
    const desired=lerpAngleDeg(tanHdg,end,blend);
    const hdgDiff=angleDiffDeg(st.hdg,desired);
    // Turn the nose on the same clock as the path, including when two
    // flights share a shorter animation or the device misses a frame.
    const turnDt=dt*Math.max(1,anim.plannedDur/anim.dur);
    const rate=(ground?54:68)*turnDt;
    st.hdg=(st.hdg+clamp(hdgDiff*(1-Math.exp(-13*turnDt)),-rate,rate)+360)%360;
    if(st.steer!=null)st.steer+=(clamp(-turnDelta*.012,-.28,.28)-st.steer)*(1-Math.exp(-6*dt));
    st.onGround=ground;

    const slope=Math.atan2(tmpTan.y,Math.hypot(tmpTan.x,tmpTan.z))/D2R;
    const level=1-smootherstep((uRaw-.86)/.14);
    let pitch=clamp(slope*.7,-7,10);
    if((anim.isLanding||anim.isTouchAndGo)&&slope<0){
      const flare=1-smootherstep((tmpPos.y-1)/6);
      pitch+=(4.5-pitch)*flare;
    }
    if((anim.isTakeoff||anim.isTouchAndGo)&&tmpTanAhead.y>0){
      pitch=Math.max(pitch,8*smootherstep(tmpTanAhead.y/.12));
    }
    const bank=computeBankDeg(turnDelta,25)*level*smootherstep(tmpPos.y/9);
    if (ground || slope>1) st.departing=true;
    else if (slope<-.5 || st.y>42) st.departing=false;
    const attitude=1-Math.exp(-5.2*dt);
    st.pitch+=clamp((pitch*level-st.pitch)*attitude,-17*dt,17*dt);
    st.bank+=clamp((bank-st.bank)*attitude,-36*dt,36*dt);

    st.x = tmpPos.x;
    st.y = Math.max(0, tmpPos.y);
    st.z = tmpPos.z;
    return uRaw;
  }

  // Airport name tag that stays readable from far out (inbound views), hidden up close.
  const aptTag = makeLabelSprite(`${airport.name.toUpperCase()} · ${airport.id}`, { color: "#f2f1ec", border: "#ffad42", scaleW: 22, scaleH: 3.2 });
  const aptCenter = airport.center || { x: 0, z: 0 };
  const labelDistance=Math.max(570,...airport.runways.map(r=>Math.max(
    Math.hypot(r.x1-aptCenter.x,r.z1-aptCenter.z),Math.hypot(r.x2-aptCenter.x,r.z2-aptCenter.z))+135));
  // The pattern follows the arrival strip. Extra runways can move the
  // airport centroid far enough to make the camera reverse on base.
  const arrivalStrip=airport.runways[0];
  const circuitX=(arrivalStrip.x1+arrivalStrip.x2)/2;
  const circuitZ=(arrivalStrip.z1+arrivalStrip.z2)/2;
  const cameraStrips=airport.runways.map(r=>{
    const len=Math.hypot(r.x2-r.x1,r.z2-r.z1);
    return {x:r.x1,z:r.z1,dx:(r.x2-r.x1)/len,dz:(r.z2-r.z1)/len,width:r.width};
  });
  aptTag.position.set(aptCenter.x, 40, aptCenter.z);
  aptTag.visible = false;
  aptTag.material.opacity=0;
  scene.add(aptTag);

  function flaps(st,dt) {
    const setting=st.departing || st.onGround ? 0 : .35*(1-smootherstep((st.y-22)/20));
    return (st.flap||0)+(setting-(st.flap||0))*(1-Math.exp(-2.6*dt));
  }

  function step(now) {
    rafId = null;
    if (destroyed || document.hidden || paused || !onScreen) return;
    const moving=state.moving || activeAnim || camDolly || aiTraffic.some(t=>t.anim);
    const interval=1000/(moving&&!reduceMotion.matches?60:30);
    if (now - lastFrameT < interval-1) {
      rafId = requestAnimationFrame(step);
      return;
    }
    lastFrameT = now - clamp(now-lastFrameT-interval,0,interval*.45);
    if (typeof window !== "undefined") window.__rdFrames = (window.__rdFrames || 0) + 1;

    const dt = clamp((now-lastT)/1000,0,.25);
    lastT = now;
    const tSec = now / 1000;

    // Propeller spin & lights
    const propSpeed = state.onGround ? (state.moving ? 26 : 14) : 38;
    state.rpmSpeed=(state.rpmSpeed??propSpeed)+(propSpeed-(state.rpmSpeed??propSpeed))*(1-Math.exp(-4*dt));
    state.propAngle += dt * state.rpmSpeed;

    if (env.beaconObj) env.beaconObj.rotation.y += dt * 1.5;

    env.updateAirportLights(state,tSec);

    const wsRipple = Math.sin(now * 0.005) * 0.07;
    for (const ws of env.windsocks) ws.rotation.z = wsRipple;

    const beaconOp = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(tSec * 4.4)), 4);
    const strobeCycle = tSec % 1.35;
    const strobeOn = (strobeCycle < 0.07) || (strobeCycle > 0.14 && strobeCycle < 0.21);
    playerModel.lights.beacon.material.opacity = beaconOp;
    playerModel.lights.strobeL.visible = strobeOn;
    playerModel.lights.strobeR.visible = strobeOn;

    if (routeCurve && routeDots.length) {
      const baseU = (tSec * 0.16) % 1;
      for (const d of routeDots) {
        const u = (baseU + d.offset) % 1;
        routeCurve.getPointAt(u, d.sp.position);
        d.sp.position.y += 0.65;
      }
    }

    // Update choreographed AI traffic aircraft (smooth spline flights + spinning props + FAA lights!)
    for (let i = 0; i < aiTraffic.length; i++) {
      const tr = aiTraffic[i];
      if (!tr.visible) continue;
      tr.state.propAngle += dt * (tr.state.onGround ? 18 : 36);
      if (tr.anim) {
        const u = advanceSplineEntity(tr.state, tr.anim, now, dt);
        applyAircraftTransform(tr.wrap, tr.state);
        if (u >= 1) finishTrafficAnim(tr);
      }
      else if(tr.state.bank || tr.state.pitch) {
        tr.state.pitch*=Math.exp(-4*dt);
        tr.state.bank*=Math.exp(-4*dt);
        applyAircraftTransform(tr.wrap,tr.state);
      }
      if(!tr.visible)continue;
      updateFootprint(tr.shadow,tr.state);
      tr.state.flap=flaps(tr.state,dt);
      tr.model.pose({
        gearDown:tr.state.y<45,altitude:tr.state.y,extension:1-smootherstep((tr.state.y-34)/8),
        prop:tr.state.propAngle,flap:tr.state.flap,
        wheel:tr.state.wheelDist,wheelN:tr.state.wheelDist,steer:tr.state.steer,rud:tr.state.steer*.8,
        ail:clamp(tr.state.bank*.018,-.35,.35),elev:tr.state.pitch*.024,
      });
      if (tr.model.lights) {
        tr.model.lights.beacon.material.opacity = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(tSec * 4.2 + i * 1.1)), 4);
        const sc = (tSec + i * 0.37) % 1.35;
        const son = (sc < 0.07) || (sc > 0.14 && sc < 0.21);
        tr.model.lights.strobeL.visible = son;
        tr.model.lights.strobeR.visible = son;
      }
      animateWaveRings(tr.radioWaves, tSec, tr.model.span*1.12);
    }
    animateWaveRings(env.towerRadioWaves, tSec, 15);

    const prevX=state.x,prevY=state.y,prevZ=state.z;
    // Update player ownship spline flight/taxi
    if (activeAnim) {
      const uRaw = advanceSplineEntity(state, activeAnim, now, dt);
      state.animProgress = uRaw;
      beamMesh.visible = state.onGround;
      if (uRaw >= 1) finishActiveAnim();
    } else if(!state.moving) {
      const relax = 1 - Math.exp(-6 * dt);
      state.steer *= (1 - relax);
      state.pitch *= (1 - relax);
      state.bank *= (1 - relax);
    }

    applyAircraftTransform(planeWrap, state);
    updateFootprint(shadow,state);
    // Keep the taxi grid at pavement level. From pattern height the
    // landmarks below the wing give a much stronger sense of distance.
    env.grid.material.opacity=.46-.405*smootherstep(state.y/32);
    state.flap=flaps(state,dt);
    beamMesh.material.opacity=.024*(1-smootherstep(state.y/9));
    beamMesh.visible=state.y<9;
    playerModel.pose({
      altitude:state.y,extension:1-smootherstep((state.y-34)/8),
      prop: state.propAngle,
      wheel: state.wheelDist,
      wheelN: state.wheelDist,
      steer: state.steer,
      rud: state.steer * 0.8,
      flap:state.flap,
      ail: clamp(state.bank * 0.018, -0.35, 0.35),
      elev: clamp(state.pitch * 0.024, -0.25, 0.25),
    });

    // Compute live target camera position & look-at
    const center = airport.center || { x: 0, z: 0 };

    let targetFov=43;
    if(runwayLook){
      // Keep the near holding position and the far centerline in frame
      // together. Narrow viewports need more stand-off and a wider lens.
      targetFov=clamp(2*Math.atan(.54/camera.aspect)/D2R,47,75);
      const half=Math.atan(camera.aspect*Math.tan(targetFov*D2R/2))/D2R;
      const yaw=clamp(96-half,54,78);
      const side=runwayLook.side==="left"?-1:1;
      // Looking right brings the mandatory sign nearest the lens.
      const offset=Math.max(side>0?33:24,18+29/Math.tan(clamp(2*half-8,24,83)*D2R));
      const dir=hdgToVec(runwayLook.heading);
      const view=hdgToVec(runwayLook.heading+side*yaw);
      targetCamPos.set(state.x-6*dir.x+side*dir.z*offset,12+.12*offset,
        state.z-6*dir.z-side*dir.x*offset);
      targetCamLook.copy(targetCamPos).addScaledVector(view,offset);
      targetCamLook.y-=offset*.33;
    } else if (speakerFocus) {
      if (speakerFocus.type === "tower") {
        const tp = speakerFocus.pos;
        const toOwn = new THREE.Vector3(state.x - tp.x, 0, state.z - tp.z);
        if (toOwn.lengthSq() < 1) toOwn.set(0, 0, 1);
        toOwn.normalize();
        const side = new THREE.Vector3(-toOwn.z, 0, toOwn.x);
        targetCamPos.set(
          tp.x + toOwn.x * 52 + side.x * 18,
          tp.y + 16,
          tp.z + toOwn.z * 52 + side.z * 18
        );
        targetCamLook.set(tp.x, tp.y + 1, tp.z);
      } else if (speakerFocus.type === "traffic" && speakerFocus.traffic) {
        const {state:ts,model,kind,transport}=speakerFocus.traffic;
        // Show the twin's engines and the Cirrus canopy from ahead, the
        // Vision Jet's engine and the other aircraft from the rear quarter.
        const framing=model.span/8.7;
        const wide=speakerFocus.wide;
        // For a final call, frame both the aircraft and its landing runway.
        const finalCall=!wide && speakerFocus.onFinal;
        const angle=wide?46:finalCall?Math.min(22,14*camera.aspect):kind==="da42"?149:kind==="sr22"?127:53;
        const axis=hdgToVec(ts.hdg-angle);
        const radius=framing*(wide?1.85:finalCall?1.35:1)*(transport?Math.max(17,16/camera.aspect):Math.max(13.3,13/camera.aspect));
        targetCamPos.set(ts.x-axis.x*radius,ts.y+1.1*framing+radius*(wide ? .39 : .29),ts.z-axis.z*radius);
        targetCamLook.set(ts.x,ts.y+1.1*framing,ts.z).addScaledVector(hdgToVec(ts.hdg),radius*(wide ? .12 : finalCall ? .28 : .018));
      }
    } else {
      const dir=hdgToVec(state.hdg);
      // Use the course in the circuit, not the shifting bearing to the
      // airport. A fixed heading on extended downwind keeps the camera
      // still. As the aircraft turns base and final the offset unwinds,
      // with less than one degree of compensation per degree of turn.
      const primary=cameraStrips[0];
      const along=clamp(-dir.x*primary.dx-dir.z*primary.dz,-1,1);
      let phase=(1-along)*.5;
      // A final for the perpendicular runways would otherwise look like
      // base for the main runway. Ease the orbit out on either extended
      // centerline, without letting a nearby parallel change the view.
      if(state.y>0)for(const r of cameraStrips){
        const track=Math.abs((state.x-r.x)*r.dz-(state.z-r.z)*r.dx);
        const heading=Math.abs(dir.x*r.dx+dir.z*r.dz);
        phase*=1-smootherstep((heading-.91)/.08)*(1-smootherstep((track-r.width/2)/32));
      }
      const climb=smootherstep(state.y/32);
      const pattern=smootherstep(state.y/14)*(1-smootherstep((Math.hypot(state.x-circuitX,state.z-circuitZ)-530)/310));
      // Look into the circuit so the runway stays on the correct side.
      const side=airport.patternSide==="left"?-1:1;
      // On crosswind the departure end is just behind the wing. Looking
      // forward over the wing here used to leave only an empty grid. Blend
      // toward a broadside view on this leg, without turning the camera on
      // base, on a midfield transition, or on a perpendicular final.
      const beyond=-(state.x-circuitX)*primary.dx-(state.z-circuitZ)*primary.dz;
      const across=side*(dir.x*primary.dz-dir.z*primary.dx);
      const crossView=smootherstep(across)*smootherstep((beyond-120)/130)*smootherstep(phase/.3);
      const ordinary=108*phase*(1.14-.14*phase);
      const orbit=side*(ordinary+(112-ordinary)*crossView)*pattern;
      const taxiView=activeAnim?.isTouchAndGo ? 0 : activeAnim?.isLanding ? smootherstep((state.animProgress-.77)/.23) : 1;
      // On narrow screens keep the pilot's left-hand mandatory sign and
      // both hold bars in frame. Fade the adjustment away as we turn onto
      // the runway or taxi away from the crossing.
      let signView=0,crossingView=0;
      if(camera.aspect<2.45 && state.y<1){
        for(const h of airport.holdLines){
          const x=state.x-h.x,z=state.z-h.z;
          if(x*x+z*z>35*35)continue;
          const alignment=-dir.x*Math.sin(h.angle)-dir.z*Math.cos(h.angle);
          const close=smootherstep((alignment-.45)/.45)*smootherstep((35-Math.hypot(x,z))/19);
          signView=Math.max(signView,close);
          if(h.rwy.includes("-"))crossingView=Math.max(crossingView,close);
        }
        // A midfield crossing sign carries two designators and its
        // location panel. Leave enough room for its full width.
        crossingView*=smootherstep((2.45-camera.aspect)/.6)*(1-smootherstep(state.y));
        signView=Math.max(crossingView,signView*smootherstep((1.95-camera.aspect)/.45)*(1-smootherstep(state.y)));
      }
      const lateral=(12-34*signView-4*crossingView)*taxiView*(1-climb)*(1-smootherstep((state.y+state.animProgress*(activeAnim?.isTakeoff?12:0))/5));
      // Stay behind the student while holding short. Pan gently with the
      // arrival through the narrow part of the view, then return to center.
      const visitor=state.onGround && !activeAnim && !reduceMotion.matches &&
        aiTraffic.find(t=>t.visible && t.anim?.isLanding && t.role!=="ambient");
      let weight=0,bearing=0;
      if(visitor){
        const dx=visitor.state.x-state.x,dz=visitor.state.z-state.z;
        const ahead=dir.x*dx+dir.z*dz;
        if(ahead>0){
          weight=1-smootherstep((Math.hypot(dx,dz)-65)/95);
          bearing=clamp(angleDiffDeg(state.hdg,vecToHdg(dx,dz))*.65,-31,31);
        }
      }
      const ease=1-Math.exp(-2.8*dt);
      watchBlend+=(weight-watchBlend)*ease;
      watchAngle+=(weight*bearing-watchAngle)*ease;
      // Look across the fuselage and down over the wing after departure.
      // Blend out before the pattern turns and keep final straight ahead.
      const outbound=climb*smootherstep((beyond-175)/230)*smootherstep((along-.75)/.25);
      const offset=orbit+lateral*(1-watchBlend)+watchAngle+side*31*outbound;
      // In a spacing 360 keep the view aligned with the airfield. The
      // aircraft should turn in front of the student, not carry the
      // horizon all the way around with it. Ease back in on rollout.
      const circling=activeAnim?.lastNode.spacingTurn;
      const widen=circling?Math.sin(Math.PI*state.animProgress)**2:0;
      const desiredYaw=circling?activeAnim.lastNode.hdg+side*108:state.hdg+offset;
      const yawStep=(state.onGround?58:62)*dt;
      // Bound the orbit as well as the airframe. At a runway overflight
      // the bearing can change by 180 degrees in just a handful of frames.
      followYaw=camSnapped && !camDolly
        ? (followYaw+clamp(angleDiffDeg(followYaw,desiredYaw),-yawStep,yawStep)+360)%360
        : desiredYaw;
      const axis=hdgToVec(followYaw);
      const back=Math.max(18.8+5*climb,(16+5*signView+6*crossingView)/Math.max(.45,camera.aspect))*Math.max(.74+.26*signView,spanScale)+watchBlend*9+9*widen;
      const tilt=.33+.06*signView+.25*pattern*(circling?1:phase)+.05*climb+.045*outbound;
      const lead=back*(.55-.18*pattern+.22*outbound);
      targetCamPos.set(state.x-axis.x*back,state.y+1.2+back*tilt,state.z-axis.z*back);
      targetCamLook.set(state.x+axis.x*lead,state.y+1.1-lead*(tilt-.21-.13*pattern*(circling?1:phase)),state.z+axis.z*lead);
    }

    let fov=targetFov;
    if (!camSnapped) {
      camPos.copy(targetCamPos);
      camLook.copy(targetCamLook);
      camSnapped = true;
    } else if (camDolly) {
      const move=camDolly;
      const end=viewAngles.setFromVector3(tmpPos.subVectors(targetCamLook,targetCamPos));
      if(move.yaw==null){
        move.yaw=move.from.theta;
        const range=move.fromPos.distanceTo(targetCamPos);
        move.dur+=Math.min(900,range*1.25);
        move.lift=Math.max(move.lift,Math.min(105,range*.16));
      }
      // Interpolating two opposing look vectors can pass through zero
      // and flip the horizon. Unwrap yaw and pitch around the camera instead.
      move.yaw+=angleDiffDeg(move.yaw/D2R,end.theta/D2R)*D2R;
      const u=clamp((now-move.t0)/move.dur,0,1),e=smootherstep(u);
      const arc=16*e*e*(1-e)*(1-e);
      camPos.lerpVectors(move.fromPos,targetCamPos,e);
      camPos.y+=arc*move.lift;
      camLook.setFromSphericalCoords(
        THREE.MathUtils.lerp(move.from.radius,end.radius,e),
        THREE.MathUtils.lerp(move.from.phi,end.phi,e)+arc*.30,
        THREE.MathUtils.lerp(move.from.theta,move.yaw,e)
      ).add(camPos);
      fov=THREE.MathUtils.lerp(move.fromFov,targetFov,e);
      if(u>=1)camDolly=null;
    } else {
      // Keep translation locked to a moving subject. Smooth only the rig.
      if (!speakerFocus || speakerFocus.traffic) {
        const target=speakerFocus?.traffic?.state;
        const shift=target ? tmpPos.set(target.x,target.y,target.z).sub(lastTracked) :
          tmpPos.set(state.x-prevX,state.y-prevY,state.z-prevZ);
        camPos.add(shift);
        camLook.add(shift);
      }
      const k=1-Math.exp(-4.3*dt);
      camPos.lerp(targetCamPos,k);
      camLook.lerp(targetCamLook,k);
      fov=camera.fov+(targetFov-camera.fov)*k;
    }
    if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
    if(speakerFocus?.traffic)lastTracked.copy(speakerFocus.traffic.wrap.position);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    env.skyGroup.position.copy(camPos);

    if (state.incursionFlash > 0) {
      state.incursionFlash = Math.max(0, state.incursionFlash - dt * 1.4);
      const r = Math.round(10 + state.incursionFlash * 48);
      renderer.setClearColor((r << 16) | (11 << 8) | 14, 1);
    } else {
      renderer.setClearColor(BG, 1);
    }

    {
      const d = Math.hypot(camera.position.x - aptCenter.x, camera.position.z - aptCenter.z);
      const showLabel=!speakerFocus?smootherstep((d-labelDistance)/170):0;
      aptTag.material.opacity+= (showLabel-aptTag.material.opacity)*(1-Math.exp(-6*dt));
      aptTag.visible=aptTag.material.opacity>.01;
      if (aptTag.visible) {
        const k = clamp(d / 165, 1, 12) * (isPhone ? 1.45 : 1.15);
        aptTag.scale.set(22 * k, 3.2 * k, 1);
        aptTag.position.y = 30 + d * 0.05;
      }
    }

    renderer.render(scene, camera);
    positionTrafficTags();
    rafId = requestAnimationFrame(step);
  }

  function kick() {
    if (!destroyed && !rafId && !document.hidden && !paused && onScreen) {
      lastT = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  const onVis = () => {
    if (document.hidden || paused) {
      suspendedAt ??= performance.now();
      return;
    }
    if (suspendedAt !== null) {
      const now = performance.now();
      for (const anim of [camDolly,activeAnim,...aiTraffic.map(tr=>tr.anim)]) {
        if (anim) anim.t0 += now - Math.max(anim.t0,suspendedAt);
      }
      suspendedAt = null;
    }
    kick();
  };
  document.addEventListener("visibilitychange", onVis);
  let io = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      if (onScreen) kick();
    });
    io.observe(container);
  }
  kick();

  return {
    setLivePose(id,pose){
      const tr=id && aiTraffic.find(t=>t.id===id);
      const st=id?tr?.state:state;
      if(!st)return;
      if(!id&&runwayLook)clearSpeakerFocus();
      if(st.wheelDist!=null && pose.onGround)st.wheelDist+=Math.hypot(st.x-pose.x,st.z-pose.z)*2.4;
      if(pose.onGround || pose.pitch>0)st.departing=true;
      else if(pose.pitch<0)st.departing=false;
      Object.assign(st,pose);
      if(tr)applyAircraftTransform(tr.wrap,st);
    },
    placeAtNode,
    animateToNodes,
    skipAnimation,
    syncMovement,
    setRouteHint,
    setTraffic,
    animateTraffic,
    getTrafficPositions,
    addTraffic,
    removeTraffic,
    focusSpeaker,
    clearSpeakerFocus,
    lookAlongRunway,
    getRunwayLook:()=>runwayLook?.side??null,
    setSpeakerFocusListener,
    getSpeakerFocus: () => speakerFocus,
    flashIncursion,
    getState: () => ({ ...state,aircraft:playerKind }),
    setPaused(p) {
      paused = !!p;
      if (paused && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      onVis();
    },
    isAnimating: () => !!rafId,
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", onCanvasPointerDown);
      const materials=new Set(),geometries=new Set(),textures=new Set();
      scene.traverse(o=>{
        if(o.geometry) geometries.add(o.geometry);
        if(o.material) for(const m of [].concat(o.material)) materials.add(m);
      });
      for(const m of materials) {
        for(const t of Object.values(m)) if(t?.isTexture) textures.add(t);
        m.dispose();
      }
      for(const t of textures)t.dispose();
      for(const g of geometries)g.dispose();
      renderer.dispose();
      for(const tr of aiTraffic)tr.tag?.button.remove();
      canvas.remove();
    },
  };
}
