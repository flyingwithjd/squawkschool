import { buildPitot } from "./pitot3d.js?v=e1feb68ba6";
import { dressSkyhawk,packExterior } from "./skyhawk-skin.js?v=e1feb68ba6";
// Feet, +X forward, +Y up and +Z starboard. Surface landmarks are shared
// by the lesson overlays, radio fleet and cockpit's external inspection view.
// Overall dimensions from Textron’s published Skyhawk specifications. The mesh,
// linkages and clearances are illustrative. See data/c172s-facts-source.md.
export const FT_SPAN = 36 + 1 / 12, FT_LEN = 27 + 2 / 12, FT_H = 8 + 11 / 12;
export function buildPlane(THREE, opts = {}) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, w) => a + (b - a) * w;
  const faceMat = new THREE.MeshBasicMaterial({ colorWrite:false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  root.name="c172";
  const parts = {}, meshes = [];
  const part = (name) => (parts[name] ||= { name, subs: [] });
  // sub = one object3D carrying faces + its own line segments (local coords)
  let TAG = null; const tag = (t) => (TAG = t);
  function addSub(name, parent, geo, segs, obj) { const o = obj || new THREE.Group(); if (!obj) parent.add(o);
    if (geo) { const m = new THREE.Mesh(geo, faceMat); o.add(m); meshes.push(m); m.userData.part = name; m.userData.tag = TAG || name; }
    const s = segs || (geo ? Array.from(new THREE.EdgesGeometry(geo, 22).attributes.position.array) : []);
    part(name).subs.push({ obj: o, segs: s, tag: TAG||name, geometry:geo }); return o; }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // ---------- loft helper: rings[k] = array of Vector3 (same count) ----------
  function loft(rings, closed = true, caps = true) {
    const n = rings[0].length, pos = [], idx = []; rings.forEach((r) => r.forEach((p) => pos.push(p.x, p.y, p.z)));
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < (closed ? n : n - 1); i++) { const a = k * n + i, b = k * n + (i + 1) % n, c = a + n, d = b + n; idx.push(a, b, d, a, d, c); }
    if (caps) [0, rings.length - 1].forEach((k) => { const c = new THREE.Vector3(); rings[k].forEach((p) => c.add(p)); c.multiplyScalar(1 / n); const ci = pos.length / 3; pos.push(c.x, c.y, c.z);
      for (let i = 0; i < n; i++) idx.push(ci, k * n + i, k * n + (i + 1) % n); });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const segLines = (rings, ringEvery, longIdx, closed = true) => { const s = []; const push = (a, b) => s.push(a.x, a.y, a.z, b.x, b.y, b.z);
    rings.forEach((r, k) => { if (k % ringEvery === 0 || k === rings.length - 1) for (let i = 0; i < (closed ? r.length : r.length - 1); i++) push(r[i], r[(i + 1) % r.length]); });
    longIdx.forEach((i) => { for (let k = 0; k < rings.length - 1; k++) push(rings[k][i], rings[k + 1][i]); }); return s; };
  const polyl = (pts, close) => { const s = []; for (let i = 0; i < pts.length - (close ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s.push(a.x, a.y, a.z, b.x, b.y, b.z); } return s; };

  // ---------- fuselage + cowling (superellipse sections) ----------
  const ST=[
    [7.35,.67,3.42,4.77,2.2],[7.14,1.09,3.11,4.94,2.5],[6.49,1.53,2.69,5.05,2.9],
    [5.4,1.72,2.42,5.13,3.3],[3.62,1.86,2.14,5.23,3.7],[2.9,1.89,2.05,5.49,4.1],
    [1.49,1.91,2,6.42,4.5],[-1.19,1.91,2,6.47,4.6],[-3.76,1.79,2.18,6.40,4.3],
    [-4.72,1.65,2.37,6.11,3.7],[-6.58,1.29,2.70,5.28,3.2],[-7.51,1.11,2.84,5.12,3],
    [-11.5,.72,3.32,4.99,2.6],[-14.6,.45,3.71,4.91,2.3],[-17.3,.24,4.04,4.79,2.15]
  ];
  // Smooth longitudinal derivatives across unequal station spacing. A smoothstep
  // per pair would make the skin go flat at every frame along the tail cone.
  const sec=x=>{
    const k=Math.max(1,ST.findIndex(row=>row[0]<=Math.max(x,-17.3)));
    const a=ST[k-1],b=ST[k],before=ST[Math.max(0,k-2)],after=ST[Math.min(k+1,ST.length-1)];
    const dx=b[0]-a[0],t=clamp((x-a[0])/dx);
    return [1,2,3,4].map(j=>{
      const v0=dx*(b[j]-before[j])/(b[0]-before[0]), v1=dx*(after[j]-a[j])/(after[0]-a[0]);
      return lerp(a[j],b[j],t*t*(3-2*t))+t*(1-t)*((1-t)*v0-t*v1);
    });
  };
  const NR = 28;
  const surf = (x, th, off = 0) => { const [w, yb, yt, ne] = sec(x), yc = (yb + yt) / 2, hh = (yt - yb) / 2, c = Math.cos(th), s = Math.sin(th);
    return V(x, yc + (hh + off) * Math.sign(s) * Math.abs(s) ** (2 / ne), (w + off) * Math.sign(c) * Math.abs(c) ** (2 / ne)); };
  const ring = (x) => Array.from({ length: NR }, (_, i) => surf(x, -Math.PI / 2 + (2 * Math.PI * i) / NR));
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
  const XF = 3.62;   // firewall = POH datum FS 0 (Fig 6-1): spinner tip FS -53, MAC LE FS 25.9
  const cowlR = range(7.35, XF, 10).map(ring), fusR = range(XF,-17.3,48).map(ring);
  // The skin is a depth mask. Keep frames and stringers below the
  // windows, and follow the door posts instead of passing through glass.
  function hull(name,rings,caps){
    const geo=loft(rings,true,caps);
    geo.userData.loft={rows:rings.length,steps:NR};
    const seams=[];
    function line(a,b){seams.push(a.x,a.y,a.z,b.x,b.y,b.z)}
    for(let k=0;k<rings.length;k++){
      const row=rings[k],x=row[0].x;
      const cowl=name==="cowling";
      const cabin=!cowl&&x> -6.82;
      // Continuous formers run round the tail cone, half-frames stop at
      // the window sill, and the baggage hatch interrupts the port frame.
      if(cowl?k%3===0:k%6===0||k===48){
        for(let i=0;i<NR;i++){
          if(cabin&&k&&i>=7&&i<21)continue;
          const a=row[i],b=row[(i+1)%NR];
          const door=cabin&&x<1.42&&x>-1.78;
          const baggage=cabin&&x< -3.93&&x> -5.60&&i>=21;
          if(door||baggage){
            // The bottom of a ring is index zero. Keep the belly line
            // and end each side exactly at the lower edge of the door.
            const floor=baggage?2.79:x< -1.42?2.56:2.51;
            if(Math.min(a.y,b.y)>=floor)continue;
            if(Math.max(a.y,b.y)>floor){
              const [,low,high,n]=sec(x);
              const angle=-Math.asin(((low+high-2*floor)/(high-low))**(n/2));
              line(a.y<b.y?a:b,surf(x,i<7?angle:Math.PI-angle));
              continue;
            }
          }
          line(a,b);
        }
      }
      if(k===0)continue;
      for(const i of [0,3,7,11,14,17,21,25]){
        if(cabin&&(i===11||i===14||i===17))continue;
        if(!cowl&&k===24&&(i===11||i===17))continue;
        if(cabin&&(i===7||i===21)){
          // Terminate the belt line at the doors instead of projecting
          // a stringer across the door handle and baggage compartment.
          const front=rings[k-1][i];
          if(x<1.36&&front.x> -1.78){
            if(front.x>1.36)line(front,surf(1.36,i===7?0:Math.PI));
            if(x< -1.78)line(surf(-1.78,i===7?0:Math.PI),row[i]);
            continue;
          }
          if(i===21&&x< -3.97&&front.x> -5.59){
            if(front.x> -3.97)line(front,surf(-3.97,Math.PI));
            if(x< -5.59)line(surf(-5.59,Math.PI),row[i]);
            continue;
          }
        }
        line(rings[k-1][i],row[i]);
      }
    }
    tag(name);addSub(name,body,geo,seams);
  }
  hull("cowling",cowlR,false);
  hull("fuselage",fusR,true);
  // ---------- propeller: spinner + 2 blades (76 in dia, ground clearance 11.25 in) ----------
  const PROP_Y = 4.12, prop = new THREE.Group(); prop.position.set(7.32, PROP_Y, 0); body.add(prop);
  const sp = new THREE.LatheGeometry(range(0, 1, 7).map((u) => new THREE.Vector2(0.629 * Math.sqrt(Math.max(0, 1 - u ** 1.7)) + 0.001, u * 0.68)), 14); sp.rotateZ(-Math.PI / 2);
  const bladeG = (sgn) => { const rs = range(0.45, 3.167, 9), rings = rs.map((r) => { const u = (r - 0.45) / 2.72, c = lerp(0.42, 0.26, u) * (u > 0.85 ? Math.sqrt(1 - ((u - 0.85) / 0.152) ** 2 * 0.9) : 1), th = 0.06,
      phi = Math.atan(5.0 / (2 * Math.PI * r)); const cd = [Math.sin(phi), Math.cos(phi)], nd = [Math.cos(phi), -Math.sin(phi)];
      return [[-c / 2, -th / 2], [c / 2, -th / 2], [c / 2, th / 2], [-c / 2, th / 2]].map(([a, b]) => V(0.15 + cd[0] * a + nd[0] * b, sgn * r, sgn * (cd[1] * a + nd[1] * b))); });
    return { g: loft(rings, true, true), s: segLines(rings, 3, [0, 1, 2, 3]) }; };
  sp.userData.loft={rows:8,steps:14,across:true};
  const pspin = new THREE.Group(); prop.add(pspin);
  const spinSub = new THREE.Group(); pspin.add(spinSub); tag("spinner"); addSub("propeller", null, sp, null, spinSub);
  { const bp = new THREE.CylinderGeometry(0.63, 0.63, 0.03, 18); bp.rotateZ(Math.PI / 2); bp.translate(0.015, 0, 0); const o = new THREE.Group(); pspin.add(o); tag("spinner"); addSub("propeller", null, bp, [], o); }   // spinner bulkhead (blade/hub mount)
  [1, -1].forEach((sg) => { const b = bladeG(sg), o = new THREE.Group(); pspin.add(o); tag("blade"); addSub("propeller", null, b.g, b.s, o); });
  // ---------- wing: high wing, 1.73 deg dihedral, constant-chord inboard, tapered outboard; flaps + ailerons on hinges ----------
  const DIH = Math.tan((1.73 * Math.PI) / 180), N = (u) => (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4) / 0.06 * 0.12 / 0.12 / 1.0;
  const Nn = (u) => N(u) / N(0.3), HF = 0.75;
  const wst = (a) => { const o = clamp((a - 7.5) / (FT_SPAN / 2 - 7.5)); return { le: lerp(1.6, 1.15, o), te: lerp(-3.75, -2.40, o), t: lerp(0.7, 0.45, clamp((a - 1.9) / (FT_SPAN / 2 - 1.9))), y: 6.62 + Math.max(0, a - 1.9) * DIH }; };
  const wingRing = (a, sd) => { const w = wst(a), c = w.le - w.te, us = range(0, 1, 9).map((v) => HF * (v * v)), up = us.map((u) => V(w.le - u * c, w.y + 0.6 * w.t * Nn(Math.max(u, 1e-4)), sd * a)),
      lo = us.slice(1).reverse().map((u) => V(w.le - u * c, w.y - 0.4 * w.t * Nn(Math.max(u, 1e-4)), sd * a)); return [...up, ...lo]; };
  const pivots = {};
  for (const sd of [1, -1]) {
    const as = [0, 1.9, 3.5, 5.5, 7.5, 9.5, 11.5, 13.5, 15.5, 17.25, FT_SPAN / 2], rr = as.map((a) => wingRing(a, sd));
    tag(sd > 0 ? "wingR" : "wingL"); addSub("wing", body, loft(rr, true, true), segLines(rr, 1, [0, 4, 9, 10, 14]).slice(sd<0?rr[0].length*6:0));
    const surface = (name, a0, a1) => { const h0 = wst(a0), h1 = wst(a1), hp = (w) => V(w.le - HF * (w.le - w.te), w.y + 0.1 * w.t * Nn(HF), 0);
      const p0 = hp(h0); p0.z = sd * a0; const p1 = hp(h1); p1.z = sd * a1; const pv = new THREE.Group(); pv.position.copy(p0); body.add(pv);
      const axis = p1.clone().sub(p0).normalize(); if (axis.z < 0) axis.negate(); pv.userData.axis = axis;
      const cs = (a) => { const w = wst(a), c = w.le - w.te, xh = w.le - HF * c, tu = 0.6 * w.t * Nn(HF), tl = 0.4 * w.t * Nn(HF);
        return [V(xh + 0.05, w.y + 0.1 * w.t, sd * a), V(xh - 0.02, w.y + tu * 0.96, sd * a), V(w.te, w.y + 0.02, sd * a), V(xh - 0.02, w.y - tl * 0.96, sd * a)].map((p) => p.sub(p0)); };
      const rs = range(a0, a1, 4).map(cs); const o = new THREE.Group(); pv.add(o); tag(name + (sd > 0 ? "R" : "L")); addSub(name, null, loft(rs, true, true), segLines(rs, 2, [0, 1, 2, 3]), o);
      (pivots[name] ||= []).push({ pv, sd }); };
    { const te = (a) => { const w = wst(a), c = w.le - w.te, xh = w.le - HF * c, tu = 0.6 * w.t * Nn(HF), tl = 0.4 * w.t * Nn(HF);   // fixed full-chord centre section over the cabin
        return [V(xh + 0.05, w.y + 0.1 * w.t, sd * a), V(xh - 0.02, w.y + tu * 0.98, sd * a), V(w.te, w.y + 0.02, sd * a), V(xh - 0.02, w.y - tl * 0.98, sd * a)]; };
      const rs = [0, 1.0, 1.98].map(te); tag(sd > 0 ? "wingR" : "wingL"); addSub("wing", body, loft(rs, true, true), segLines(rs, 2, [1, 2, 3])); }
    surface("flaps", 2.0, 9.4); surface("ailerons", 9.6, 17.2);
    // strut (fuselage lower side -> wing underside)
    const lower=surf(1.75,sd>0?-.68:Math.PI+.68,-.07), upper=V(.58,wst(8.55).y-.17,sd*8.55);
    const spar=[0,.058,.94,1].map((u,i)=>{
      const p=lower.clone().lerp(upper,u),width=i===0?.29:i===3?.25:.155;
      return range(0,7,7).map(j=>{const a=j*Math.PI/4;
        return V(p.x+width*Math.cos(a),p.y+.065*Math.sin(a),p.z-sd*.041*Math.sin(a));
      });
    });
    tag(sd>0?"strutR":"strutL");addSub("struts",body,loft(spar),segLines(spar,1,[0,2,4,6]));
  }
  dressSkyhawk(THREE,{surf,section:sec,wing:wst,span:FT_SPAN,body,
    top(a,u,sd){
      const w=wst(a);
      return V(lerp(w.le,w.te,u),w.y+.6*w.t*Nn(u)+.027,sd*a);
    },
    register(name,parent,geometry,lines){tag(name+"Detail");addSub(name,parent,geometry,lines);}
  });
  // wing root fairing: fills cabin roof -> wing underside along the whole root chord (windshield sweeps into the LE, rear window into the TE)
  { const w0 = wst(0), c0 = w0.le - w0.te, lowerY = (x) => { const u = (w0.le - x) / c0; if (u <= 0.5) return w0.y + 0.1 * w0.t * Nn(Math.max(u, 1e-4)) - 0.03; if (u <= 0.68) return w0.y + 0.08; if (u <= 0.8) return w0.y + 0.19; if (u <= 0.9) return w0.y + 0.08;
      const tl = 0.4 * w0.t * Nn(HF) * 0.98, f = (u - HF) / (1 - HF); return w0.y - 0.01; };
    const roofY = (x, z) => { const [w,yb,yt,n]=sec(x);return (yb+yt+(yt-yb)*Math.pow(Math.max(0,1-Math.abs(z/w)**n),1/n))/2; };
    // Keep the fairing up on the roof. A fixed width wider than the
    // cabin creates a skirt that masks part of the side windows.
    const rings = range(w0.le-.02,w0.te+.05,16).map(x=>{
      const half=sec(x)[0]*.85,zs=range(-half,half,12);
      return [...zs.map(z=>V(x,lowerY(x)+.03,z)),...zs.reverse().map(z=>V(x,roofY(x,z)-.06,z))];
    });
    const strips=[];
    for(let j=0;j<rings.length;j++){
      const a=rings[j];
      for(const i of [0,12]){
        if(j)strips.push(...rings[j-1][i].toArray(),...a[i].toArray());
        if(j%4===0)strips.push(...a[i].toArray(),...a[25-i].toArray());
      }
    }
    tag("fairing"); addSub("fairing", body, loft(rings, true, true), strips); }
  // ---------- tail: horizontal stab (11 ft 4 in span) + elevator with trim tab; swept fin + rudder ----------
  const flat = (pts, th, planeXZ, y0 = 0) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2);
    if (planeXZ) { g.rotateX(Math.PI / 2); g.translate(0, y0, 0); } return g; };
  const HY = 4.62, HS = 11 + 4 / 12, hz = HS / 2;
  tag("hstab"); addSub("hstab", body, flat([[-15.0, -hz], [-14.1, -0.4], [-14.1, 0.4], [-15.0, hz], [-16.4, hz], [-16.4, -hz]], 0.2, true, HY));
  const epv = new THREE.Group(); epv.position.set(-16.4, HY, 0); epv.userData.axis = V(0, 0, 1); body.add(epv);
  // elevator with a trailing-edge cutout on the right side for the trim tab (POH p.7-6); the tab is its own hinged piece
  const ETE = (z) => -17.85 + ((z - 0.45) * (-17.5 + 17.85)) / (hz - 0.45), TZ0 = 0.5, TZ1 = 3.0, TX = -17.32;   // v4.1: tab ~44% of the right elevator half-span from the root, ~1/3 elevator chord (sized from photos; no dimension in POH/web)
  const eg = flat([[-16.4, -hz], [-16.4, hz], [-17.5, hz], [ETE(TZ1), TZ1], [TX, TZ1], [TX, TZ0], [ETE(TZ0), TZ0], [-17.85, 0.45], [-17.4, 0.3], [-17.4, -0.3], [-17.85, -0.45], [-17.5, -hz]], 0.12, true, HY); eg.translate(16.4, -HY, 0);
  const eo = new THREE.Group(); epv.add(eo); tag("elevatorSurf"); addSub("elevator", null, eg, null, eo);
  const tpv = new THREE.Group(); tpv.position.set(TX - 0.02 + 16.4, 0, 0); tpv.userData.axis = V(0, 0, 1); eo.add(tpv);
  const tg = flat([[TX - 0.02, TZ0 + 0.04], [TX - 0.02, TZ1 - 0.04], [ETE(TZ1 - 0.04), TZ1 - 0.04], [ETE(TZ0 + 0.04), TZ0 + 0.04]], 0.08, true, HY); tg.translate(-(TX - 0.02), -HY, 0);
  const to = new THREE.Group(); tpv.add(to); tag("trimTab"); addSub("trimtab", null, tg, null, to);
  pivots.elevator = [{ pv: epv, sd: 1 }];
  tag("fin"); addSub("fin", body, flat([[-10.8, 4.98], [-13.4, 5.42], [-16.95, 8.85], [-17.75, 8.85], [-17.45, 4.75], [-14.5, 4.9]], 0.3, false));
  const rh0 = V(-17.47, 4.75, 0), rh1 = V(-17.77, 8.85, 0), rpv = new THREE.Group(); rpv.position.copy(rh0); rpv.userData.axis = rh1.clone().sub(rh0).normalize(); body.add(rpv);
  const rg = flat([[-17.47, 4.75], [-17.77, 8.85], [-18.5, FT_H], [-19.0, 7.3], [-19.15, 5.0], [-18.7, 4.75]], 0.18, false); rg.translate(17.47, -4.75, 0);
  const ro = new THREE.Group(); rpv.add(ro); tag("rudderSurf"); addSub("rudder", null, rg, null, ro); pivots.rudder = [{ pv: rpv, sd: 1 }];
  // Panel lines follow each hinge in its own coordinate system.
  const join=(part,...points)=>{
    const segs=parts[part].subs[0].segs;
    for(let i=1;i<points.length;i++)segs.push(...points[i-1],...points[i]);
  };
  for(const sd of [-1,1]){
    for(const y of [5.47,6.42,7.37,8.36]){
      const hinge=-17.45-.3*(y-4.75)/4.1;
      const leading=-13.4-3.55*(y-5.42)/3.43;
      const trailing=y<7.3?-19.15+.15*(y-5)/2.3:-19+.5*(y-7.3)/(FT_H-7.3);
      join("fin",[leading,y,sd*.152],[hinge,y,sd*.152]);
      join("rudder",[hinge-.02+17.47,y-4.75,sd*.092],[trailing+17.47,y-4.75,sd*.092]);
    }
    for(const z of [1.01,2.12,3.21,4.38,5.36]){
      const leading=-14.1-.9*(z-.4)/(hz-.4);
      for(const f of [-1,1]){
        join("hstab",[leading,HY+.102*f,z*sd],[-16.4,HY+.102*f,z*sd]);
        join("elevator",[0,.062*f,z*sd],[(sd>0&&z<TZ1?TX:ETE(z))+16.4,.062*f,z*sd]);
      }
    }
  }
  // ---------- fixed tricycle gear with fairings (wheelbase 65 in) ----------
  const gear = new THREE.Group(); root.add(gear);   // stays on the ground while the body compresses
  const XN = XF + 7 / 12, XM = XN - 65 / 12, TR = 4.1, RW = 17.5 / 24;   // nose wheel FS ~-7, mains FS ~58 (Fig 6-1); tire ODs 17.5/14 in ASSUMED (6.00x6 / 5.00x5)
  const steer = new THREE.Group(); steer.position.set(XN, 0, 0); gear.add(steer);   // nose wheel steers about a vertical axis (POH p.7-12: ~10 deg each side with the pedals)
  const WHEELS = [];   // hub groups: pose({wheel}) spins each one (rad of roll = distance / radius)
  const wheelSet = (x,z,r,pantL,par=gear,ox=0)=>{
    const hub=new THREE.Group();hub.position.set(x-ox,r,z);hub.userData.r=r;par.add(hub);WHEELS.push(hub);
    const tire=[[-.22,.44],[-.21,.77],[-.16,.94],[-.08,1],[.08,1],[.16,.94],[.21,.77],[.22,.44]]
      .map(([dz,k])=>range(0,19,19).map(i=>V(k*r*Math.cos(i*Math.PI/10),k*r*Math.sin(i*Math.PI/10),dz)));
    const rims=[];
    for(const f of [-1,1])for(const k of [.16,.47])rims.push(...polyl(range(0,19,19).map(i=>V(k*r*Math.cos(i*Math.PI/10),k*r*Math.sin(i*Math.PI/10),f*.224)),true));
    const wheel=loft(tire);
    wheel.userData.loft={rows:tire.length,steps:20};
    tag("wheel"+z);addSub("gear",null,wheel,[...segLines(tire,3,[0,5,10,15]),...rims],hub);
    // Open-bottom wheel fairing. Leave the tire and hub visible below the skirt.
    const shell=[[.93,.015],[.74,.69],[.34,1],[0,1.02],[-.46,.88],[-.87,.46],[-1.15,.04]].map(([u,k])=>
      range(0,Math.PI,12).map(a=>V(x-ox+u*pantL,r+.055-u*.09+Math.sin(a)*k*r*1.12,z+k*.321*Math.cos(a))));
    tag("pant"+z);addSub("gear",par,loft(shell,true,true),segLines(shell,2,[0,3,6,9,12]));
  };
  wheelSet(XM, TR, RW, 1.25); wheelSet(XM, -TR, RW, 1.25); wheelSet(XN, 0, 14 / 24, 1.0, steer, XN);
  const leg = (a, b, r) => { const L = a.distanceTo(b), g = new THREE.CylinderGeometry(r, r * 1.4, L, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize())); g.translate(...a.clone().add(b).multiplyScalar(0.5).toArray()); return g; };
  const legs = new THREE.Group(); body.add(legs);
  [1, -1].forEach((sd) => tag("leg" + sd * 4.1) && addSub("gear", legs, leg(surf(XM + 0.1, sd > 0 ? -0.9 : Math.PI + 0.9, -0.04), V(XM, RW + 0.1, sd * (TR - 0.25)), 0.09)));
  tag("leg0"); addSub("gear", legs, leg(V(XN - 0.35, 2.85, 0), V(XN, 14 / 24 + 0.12, 0), 0.11));
  // ---------- Lycoming IO-360-L2A (POH p.1-4 / 7-19: horizontally opposed, 4 cylinders, fuel injected, wet sump p.7-21). Minimal, schematic. ----------
  if(!opts.exteriorOnly){
  const engine = new THREE.Group(); body.add(engine); const CY = PROP_Y + 0.03;
  const box = (x0, x1, y0, y1, hz2) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, 2 * hz2); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); return g; };
  const tube = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 6, false);
  tag("crankcase"); addSub("engine", engine, box(4.25, 6.45, 3.62, 4.58, 0.5));
  { const g = new THREE.CylinderGeometry(0.28, 0.32, 0.88, 16); g.rotateZ(Math.PI / 2); g.translate(6.89, PROP_Y, 0); tag("propHub"); addSub("engine", engine, g); }
  const CYLS = [[5.85, 1], [4.85, 1], [5.45, -1], [4.45, -1]];   // 2 per side, staggered
  CYLS.forEach(([xc, sd], k) => { const g = new THREE.CylinderGeometry(0.27, 0.27, 0.72, 16, 1, false); g.rotateX(Math.PI / 2); g.translate(xc, CY, sd * 0.86);
      const fins = []; for (let j = 0; j < 8; j++) { const z = sd * (0.58 + j * 0.085); fins.push(...polyl(range(0, 1, 16).map((u) => V(xc + 0.36 * Math.cos(u * 2 * Math.PI), CY + 0.36 * Math.sin(u * 2 * Math.PI), z)), false)); }
      tag("cyl" + (k + 1)); addSub("engine", engine, g, [...Array.from(new THREE.EdgesGeometry(g, 22).attributes.position.array), ...fins]);
      const h = box(xc - 0.31, xc + 0.31, CY - 0.3, CY + 0.32, 0.14); h.translate(0, 0, sd * 1.24); tag("head" + (k + 1)); addSub("engine", engine, h); });
  tag("sump"); addSub("engine", engine, box(4.4, 5.95, 3.12, 3.62, 0.42));
  [[3.7, 0.45], [3.7, -0.45], [4.5, 0.45], [4.5, -0.45]].forEach(([y, z]) => { tag("mount"); addSub("engine", engine, tube([V(XF + 0.02, y + (y > 4 ? 0.2 : -0.2), z * 1.6), V(3.95, y + (y > 4 ? 0.1 : -0.1), z * 1.3), V(4.3, y, z)], 0.04)); });
  tag("intake"); addSub("engine", engine, box(5.95, 6.45, 2.95, 3.38, 0.28));   // fuel/air control unit + air inlet at the front of the sump
  CYLS.forEach(([xc, sd]) => { tag("intake"); addSub("engine", engine, tube([V(xc, 3.45, sd * 0.4), V(xc, 3.55, sd * 0.85), V(xc, CY - 0.33, sd * 1.2)], 0.07)); });
  CYLS.forEach(([xc, sd]) => { tag("exhaust"); addSub("engine", engine, tube([V(xc - 0.18, CY - 0.3, sd * 1.3), V(xc - 0.25, 3.1, sd * 1.25), V(4.1, 2.9, sd * 0.95)], 0.07)); });
  { const g = new THREE.CylinderGeometry(0.17, 0.17, 2.0, 12); g.rotateX(Math.PI / 2); g.translate(4.0, 2.85, 0); tag("exhaust"); addSub("engine", engine, g);
    tag("exhaust"); addSub("engine", engine, tube([V(4.0, 2.75, 0.45), V(3.9, 2.45, 0.45), V(3.72, 2.2, 0.45)], 0.08)); }
  }
  // ---------- fuel: one integral tank in each wing (POH p.7-23); outline drawn on the upper skin, inboard (extent schematic) ----------
  if(!opts.exteriorOnly) for (const sd of [1, -1]) { const up = (a, u) => { const w = wst(a), c = w.le - w.te; return V(w.le - u * c, w.y + 0.6 * w.t * Nn(Math.max(u, 1e-4)) + 0.03, sd * a); };
    const pts = [...range(2.3, 7.2, 10).map((a) => up(a, 0.06)), ...range(0.06, 0.5, 6).map((u) => up(7.2, u)), ...range(7.2, 2.3, 10).map((a) => up(a, 0.5)), ...range(0.5, 0.06, 6).map((u) => up(2.3, u))];
    tag(sd > 0 ? "tankR" : "tankL"); addSub("fuel", body, null, polyl(pts, true)); }
  // ---------- pitot: short L under the left wing, just outboard of the strut (POH 7) ----------
  { const pit = buildPitot(THREE, { style: "model", fill: faceMat, parent: body }); tag("pitot"); addSub("pitot", body, null, pit.segs, pit.group); }
  // ---------- 76 in propeller diameter dimension (lines only) ----------
  if (!opts.exteriorOnly) { const R = 38 / 12, xd = 8.45; tag("propDim"); addSub("propDim", body, null, [...polyl([V(xd, PROP_Y - R, 0), V(xd, PROP_Y + R, 0)], false), ...polyl([V(7.6, PROP_Y + R, 0), V(xd + 0.15, PROP_Y + R, 0)], false), ...polyl([V(7.6, PROP_Y - R, 0), V(xd + 0.15, PROP_Y - R, 0)], false)]); }
  // ---------- animation (pure function of t) ----------
  const rot = (pv, ang) => pv.quaternion.setFromAxisAngle(pv.userData.axis, ang);
  function pose(a) { pspin.rotation.x = a.prop || 0; (pivots.flaps || []).forEach((p) => rot(p.pv, a.flap || 0)); (pivots.ailerons || []).forEach((p) => rot(p.pv, (a.ail || 0) * (p.sd < 0 ? 1 : -1)));
    rot(epv, a.elev || 0); rot(tpv, a.trim || 0); rot(rpv, a.rud || 0); steer.rotation.y = a.steer || 0; WHEELS.forEach((h, i) => (h.rotation.z = -((i < 2 ? a.wheel : a.wheelN) || 0) / h.userData.r)); body.position.y = -(a.squat || 0); root.updateMatrixWorld(true); }
  pose({prop:opts.freeze ? -.44 : 0});
  if(opts.exteriorOnly){
    const joints=new Set([body,pspin,steer,...WHEELS,tpv,...Object.values(pivots).flat().map(p=>p.pv)]);
    const ink=packExterior(THREE,root,parts,joints,opts.freeze,opts.accent);
    const result={root,ink,parts:{},meshes:[],pose:opts.freeze?()=>{}:pose,PROP_Y};
    if(opts.focusControls && !opts.freeze){
      // Flight Lab keeps the same low draw count as Radio. Reuse the
      // packed line buffers under each hinge for its optional focus wire.
      const names=new Map([[tpv,"trimtab"]]);
      for(const key of ["flaps","ailerons","elevator","rudder"])
        for(const {pv} of pivots[key])names.set(pv,key);
      root.traverse(o=>{
        if(!o.isMesh&&!o.isLineSegments)return;
        const name=names.get(o.parent)||"fixed";
        const part=result.parts[name]??={subs:[]};
        if(o.isMesh){
          o.userData.part=name;
          result.meshes.push(o);
        }else{
          if(name!=="fixed")part.subs.push({obj:o.parent,segs:o.geometry.attributes.position.array});
        }
      });
    }
    return result;
  }
  return { root, parts, meshes, pose, PROP_Y, airframe:true, noseWheel: [XN, 14 / 24, 0], surf, sec };
}
