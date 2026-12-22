// The systems and walkaround lessons inspect the same left main wheel.
// Feet in the airframe frame, with +Z pointing inboard on the left side.
// The disc and hose attachment are schematic. See C172S POH §7.
export const XM = -1.22, WZ = -4.1, MAIN_RADIUS = 17.5 / 24;
const ACC = 0xffad42;
// One continuous casing from the outboard rim to the inboard rim.
// The two grooves are recesses in the crown. Color the vertices once
// so the relief is also legible with the software lesson renderer.
export function brakeTire(THREE) {
  // [radius, distance from wheel center plane, rubber color] in ft.
  // Both lips tuck just inside the .30 ft radius, .40 ft wide rim.
  const half=[
    [17.5/24,0,0x28435d],[.728,.045,0x2d4861],[.726,.050,0x68839f],
    [.721,.055,0x101c2b],[.704,.056,0x070e16],[.703,.070,0x070e16],
    [.719,.073,0x263d55],[.723,.078,0x617c98],[.718,.113,0x304963],
    [.706,.145,0x41607c],[.684,.171,0x7996b4],[.654,.191,0x3b5976],
    [.616,.203,0x22364d],[.535,.213,0x162638],[.441,.209,0x101d2b],
    [.405,.206,0x132336],[.398,.209,0x43607c],[.388,.21,0x1a2b41],
    [.344,.207,0x101d2b],[.32,.203,0x263e55],[.296,.192,0x0d1521]
  ];
  const section=half.slice(1).reverse().map(([r,z,c])=>[r,-z,c]).concat(half);
  const geo=new THREE.LatheGeometry(section.map(([r,z])=>new THREE.Vector2(r,z)),56);
  geo.rotateX(Math.PI/2);
  const pos=geo.attributes.position, colors=new Float32Array(pos.count*3);
  const palette=section.map(([,,c])=>new THREE.Color(c));
  const paint=new THREE.Color();
  for(let i=0;i<pos.count;i++){
    const light=.74+.58*pos.getY(i)-.22*pos.getX(i);
    paint.copy(palette[i%section.length]).multiplyScalar(light).toArray(colors,3*i);
  }
  geo.setAttribute("color",new THREE.BufferAttribute(colors,3));
  return geo;
}

export function leftMain(S, B) {
  const { THREE } = S;
  // ---- brakes: left main wheel close-up (Cleveland single-disc brake, C172) ----
  // Real proportions (ft): 6.00-6 tire ~17.5 in OD (r 0.729, same as the model), 6 in rim, ~10 in disc 1/4 in thick on the
  // INBOARD side, spaced off the wheel half; a compact (~3 x 2.5 in) caliper straddles the disc rim aft: piston housing
  // inboard, backplate outboard behind the disc, bridged over the rim, pads on both faces, two through-bolts, a bleeder on
  // top and the brake line into the housing. The model's coarse left wheel and its fairing hide while this close-up shows
  // (fairing drawn removed, as on a brake inspection); the close-up draws its own ink wheel with depth.
  const WC = [XM, MAIN_RADIUS, WZ], DR = 0.42, DZL = 0.30;
  const W3 = new THREE.Group(); W3.position.set(...WC); B.add(W3);
  W3.add(new THREE.Mesh(brakeTire(THREE),new THREE.MeshBasicMaterial({vertexColors:true})));
  // Rubber is a surface of revolution with baked lighting. Keep that light
  // stationary while the tread witness mark, rim, bolts and disc turn as one.
  // The caliper and hose stay on the leg.
  const rolling = new THREE.Group(); W3.add(rolling);
  // Rim, hub boss, axle and six through-bolts. The lip meets the bead
  // all the way around, even viewed from the side opposite the brake.
  const rim=new THREE.MeshBasicMaterial({color:0x293f56,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const outline=new THREE.LineBasicMaterial({color:0xb1cee8,transparent:true,opacity:.74});
  function hardware(r1,r2,depth,segments,z,x=0,y=0){
    const geo=new THREE.CylinderGeometry(r1,r2,depth,segments).rotateX(Math.PI/2);
    const m=new THREE.Mesh(geo,rim),l=new THREE.LineSegments(new THREE.EdgesGeometry(geo,30),outline);
    m.position.set(x,y,z);
    l.position.copy(m.position);
    rolling.add(m,l);
  }
  hardware(.30,.30,.40,48,0);
  hardware(.205,.225,.10,32,.245);
  hardware(.07,.07,.06,20,.33);
  // The opposite face has only the wheel half, through-bolts and axle cap.
  hardware(.27,.253,.029,40,-.214);
  hardware(.127,.096,.06,32,-.252);
  hardware(.075,.074,.016,24,-.286);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.26;
    hardware(.018,.018,.03,6,DZL+.025,.175*Math.cos(a),.175*Math.sin(a));
    hardware(.021,.021,.022,6,-.24,.175*Math.cos(a),.175*Math.sin(a));
  }
  // disc: pale, semi-transparent blue so the caliper reads in front of it; center hole + six bolt holes + six lightening holes
  const discFill = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  const discEdge = new THREE.LineBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.9 });
  { const sh = new THREE.Shape(); sh.absarc(0, 0, DR, 0, Math.PI * 2, false);
    const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); sh.holes.push(p); };
    hole(0, 0, 0.12); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * Math.PI + 0.26; hole(0.175 * Math.cos(a), 0.175 * Math.sin(a), 0.022); const b = a + Math.PI / 6; hole(0.265 * Math.cos(b), 0.265 * Math.sin(b), 0.03); }
    const dg = new THREE.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: false, curveSegments: 40 }); dg.translate(0, 0, DZL - 0.0125);
    const m = new THREE.Mesh(dg, discFill), l = new THREE.LineSegments(new THREE.EdgesGeometry(dg, 30), discEdge); m.renderOrder = 4; l.renderOrder = 5; rolling.add(m, l); }
  // caliper (local frame: x radial out, y along the rim, z axial inboard from the disc mid-plane). A matcap (no lights
  // needed) shades the cast body so its rounded form reads; light edges outline it.
  const matcap = (c0, c1, c2) => {
    if(S.renderer.isDiagram)return new THREE.MeshBasicMaterial({color:c1,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d");
    const g = x.createRadialGradient(48, 40, 4, 64, 64, 66); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshMatcapMaterial({ matcap: t, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); };
  const calFill = matcap("#ffe2a9", "#2f6fe8", "#0b1f55");
  const calEdge = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 });
  const padFill = matcap("#e5e7eb", "#8b93a1", "#2b2f36");
  const padEdge = new THREE.LineBasicMaterial({ color: 0xf2f1ec, transparent: true, opacity: 0.9 });
  const CA = 125 * Math.PI / 180, calG = new THREE.Group(); calG.position.z = DZL; calG.rotation.z = CA; W3.add(calG);
  const cp = (geo, at, rot, f = calFill, e = calEdge, thr = 28) => { const m = new THREE.Mesh(geo, f), l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, thr), e); [m, l].forEach((o) => { o.position.set(...at); if (rot) o.rotation.set(...rot); calG.add(o); }); };
  // rounded plate in the (radial, along-rim) plane, extruded axially z0..z1 with a soft bevel
  const rr = (x0, x1, hw, r) => { const s = new THREE.Shape(); s.moveTo(x0 + r, -hw); s.lineTo(x1 - r, -hw); s.quadraticCurveTo(x1, -hw, x1, -hw + r); s.lineTo(x1, hw - r); s.quadraticCurveTo(x1, hw, x1 - r, hw); s.lineTo(x0 + r, hw); s.quadraticCurveTo(x0, hw, x0, hw - r); s.lineTo(x0, -hw + r); s.quadraticCurveTo(x0, -hw, x0 + r, -hw); return s; };
  const slab = (x0, x1, hw, r, z0, z1, f, e, b = 0.006) => { const g = new THREE.ExtrudeGeometry(rr(x0 + b, x1 - b, hw - b, r), { depth: Math.max(0.002, z1 - z0 - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, z0 + b); cp(g, [0, 0, 0], null, f, e, 32); };
  slab(0.295, 0.49, 0.125, 0.055, 0.031, 0.09, calFill, calEdge, 0.008);    // inboard cylinder body (cast)
  slab(0.31, 0.485, 0.115, 0.045, -0.072, -0.031, calFill, calEdge);       // outboard backplate behind the disc
  slab(0.445, 0.49, 0.075, 0.02, -0.072, 0.09, calFill, calEdge, 0.005);   // bridge over the disc rim
  slab(0.315, 0.43, 0.105, 0.025, 0.0125, 0.031, padFill, padEdge, 0.003);  // inboard pad
  slab(0.315, 0.43, 0.105, 0.025, -0.031, -0.0125, padFill, padEdge, 0.003); // outboard pad
  // piston housing on the inboard face, with the cylinder bore cap
  cp(new THREE.CylinderGeometry(0.068, 0.074, 0.07, 32).rotateX(Math.PI / 2), [0.375, 0, 0.12]);
  cp(new THREE.CylinderGeometry(0.05, 0.058, 0.018, 32).rotateX(Math.PI / 2), [0.375, 0, 0.163]);
  cp(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 6).rotateX(Math.PI / 2), [0.375, 0, 0.175]);
  // two through-bolts over the disc rim, hex heads both sides
  [-0.098, 0.098].forEach((y) => { cp(new THREE.CylinderGeometry(0.012, 0.012, 0.19, 10).rotateX(Math.PI / 2), [0.465, y, 0.01]);
    cp(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 6).rotateX(Math.PI / 2), [0.465, y, 0.1]); cp(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 6).rotateX(Math.PI / 2), [0.465, y, -0.082]); });
  // bleeder nub on top (radially out) of the body, beside the housing
  cp(new THREE.CylinderGeometry(0.011, 0.013, 0.04, 10).rotateZ(-Math.PI / 2), [0.51, 0.045, 0.065]);
  cp(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6).rotateZ(-Math.PI / 2), [0.525, 0.045, 0.065]);
  // brake line fitting into the housing (inboard)
  cp(new THREE.CylinderGeometry(0.018, 0.018, 0.045, 6).rotateX(Math.PI / 2), [0.44, -0.055, 0.135]);
  const toW = (x, y, z) => { const c = Math.cos(CA), s = Math.sin(CA); return [WC[0] + c * x - s * y, WC[1] + s * x + c * y, WC[2] + DZL + z]; };
  const FITW = toW(0.44, -0.055, 0.16), CAL = toW(0.48, 0.1, 0.07), PADW = toW(0.33, 0.105, 0.022), DISCW = [WC[0] + DR * Math.cos(-0.55), WC[1] + DR * Math.sin(-0.55), WC[2] + DZL];
  // brake line: a real tube from the fitting up the inboard side of the gear leg, then the schematic run to the cockpit
  // Loop away from the disc, meet the aft edge of the spring leg and
  // follow it all the way to the underside of the cabin.
  const LINE0 = [FITW, [FITW[0], FITW[1]+.03, FITW[2]+.07],
    [XM-.23,1.32,-3.44], [XM-.09,1.38,-2.98], [XM-.004,2.27,-1.50]];
  { const curve = new THREE.CatmullRomCurve3(LINE0.map((p) => new THREE.Vector3(...p))); const g = new THREE.TubeGeometry(curve, 40, 0.016, 8, false);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ACC })); B.add(m); }
  const mWheel = S.P.meshes.find((m) => m.userData.tag === "wheel" + WZ), mPant = S.P.meshes.find((m) => m.userData.tag === "pant" + WZ), mLeg = S.P.meshes.find((m) => m.userData.tag === "leg" + WZ);
  // the spring-steel leg stays as a faint ink outline in the close-up, so it does not hide the disc it bolts behind
  if (mLeg) { const gl = new THREE.LineSegments(new THREE.EdgesGeometry(mLeg.geometry, 30), new THREE.LineBasicMaterial({ color: 0xf2f1ec, transparent: true, opacity: 0.28 })); B.add(gl); }
  const hideModelWheel = (on) => { if (mWheel) mWheel.parent.visible = !on; if (mPant) mPant.parent.visible = !on; if (mLeg) mLeg.parent.visible = !on; };
  return { WC, FITW, CAL, PADW, DISCW, LINE0, toW, rolling, hideModelWheel };
}

// Fit the walkaround overlay only when the student reaches this station.
// Place the inspection mark on the same patch that rotates in the SVG.
export function wheelInspection(S) {
  const { THREE }=S;
  const root=new THREE.Group();
  S.cueGroup.add(root);
  const { WC, FITW, rolling, hideModelWheel }=leftMain(S,root);
  const mesh=(parent,geometry,color)=>{
    const piece=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
    parent.add(piece);
    return piece;
  };
  const stripe=mesh(rolling,new THREE.BoxGeometry(.048,.103,.012),0xffcb65);
  stripe.position.set(0,-.475,-.216);
  const patch=new THREE.Group();
  rolling.add(patch);
  // A short scuffed area follows the curvature of the tread. Build this
  // once. No per-frame texture uploads, even in the software renderer.
  function strip(left,right,angle,rise,color) {
    const points=[],faces=[];
    for(let i=0;i<=8;i++){
      const a=(i/4-1)*angle;
      for(const z of [left,right]){
        const r=MAIN_RADIUS+rise-1.12*z*z;
        points.push(r*Math.sin(a),-r*Math.cos(a),z+.014*Math.sin(a*6));
      }
      const n=i*2;
      if(i)faces.push(n-2,n-1,n,n,n-1,n+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
    g.setIndex(faces);
    mesh(patch,g,color);
  }
  strip(-.11,.11,.161,.005,0x995929);
  for(let i=-2;i<=2;i++)strip(i*.035-.009,i*.035+.009,.126-.015*Math.abs(i),.010,0xffdc8e);
  const drop=mesh(root,new THREE.SphereGeometry(.039,10,8),0xf5815b);
  drop.position.set(FITW[0],FITW[1]-.077,FITW[2]);
  drop.scale.y=1.7;
  const track=[...WC];
  let finding=null;
  function turn(t) {
    const angle=t*Math.PI/2, distance=angle*MAIN_RADIUS;
    rolling.rotation.z=-angle;
    patch.visible=finding==="cords"&&t>.08;
    track[0]=WC[0]-MAIN_RADIUS*Math.sin(angle);
    track[1]=WC[1]-MAIN_RADIUS*Math.cos(angle);
    S.pose({wheel:distance,wheelN:distance});
  }
  function show(kind){
    if(finding===kind)return;
    finding=kind;
    root.visible=!!kind;
    hideModelWheel(root.visible);
    stripe.visible=kind==="even"||kind==="cords";
    drop.visible=kind==="gear";
    turn(0);
  }
  return {show,turn,point:()=>finding==="gear"?FITW:track};
}
