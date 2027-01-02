import { GOLD, IVORY } from "./wire-palette.js?v=c2f8d58401";
// Fictional airspace model. Every airport is at sea level and the ground
// is flat. The profile exercise uses the same floors and radii. AIM 3-2.
import {layers,eBase,aBase} from "./airspace-data.js?v=c2f8d58401";
import { frame, chips } from "./base.js?v=c2f8d58401";
import { placeProjected } from "./label-layout.js?v=c2f8d58401";
import { planeStage } from "./planestage.js?v=c2f8d58401";
import { LineSegments2 } from "../../vendor/three/build/three.course.min.js?v=c2f8d58401";
import { LineSegmentsGeometry } from "../../vendor/three/build/three.course.min.js?v=c2f8d58401";
import { LineMaterial } from "../../vendor/three/build/three.course.min.js?v=c2f8d58401";
const INFO = {
  A:["IFR normally required","From 18,000 ft MSL through FL600 in this example. Only the base of this layer is drawn. Above FL600 the class changes back to E.","AIM 3-2-2 · 14 CFR 91.135"],
  B:["Get an explicit ATC clearance","Follow the gold steps toward the runways. Here the floor drops from 6,000 to 3,000 ft MSL, then to the surface. Every Bravo has its own shape. Check pilot privileges and equipment even if you plan to fly under a shelf.","AIM 3-2-3 · 14 CFR 61.95 · 14 CFR 91.131"],
  C:["Establish two-way contact","For this arrival, call Approach early. The surface area extends 5 NM. From there to 10 NM the floor is 1,200 ft above airport elevation. Both top out 4,000 ft above the airport. Check transponder and ADS-B Out requirements too.","AIM 3-2-4 · 14 CFR 91.130"],
  D:["Establish two-way contact","For this arrival, call Tower before entry. The example extends 2,500 ft above the airport. The actual boundary and hours vary. Look up which class applies when the tower closes.","AIM 3-2-5 · 14 CFR 91.129"],
  E:["Controlled airspace","For basic VFR, the class alone requires no entry call. Compare the surface area with the surrounding 700 ft and 1,200 ft AGL floors. Class E also fills the space around the other classes up to, but not including, 18,000 ft MSL, where Class A begins.","AIM 3-2-6"],
  G:["Uncontrolled airspace","Here Class G starts at the ground and ends where controlled airspace begins. Look under a shelf. Part of that space is Class E. Check height and time of day for the applicable VFR weather minimums.","AIM 3-3 · 14 CFR 91.155"]
};
const colors={A:0xb1cae7,B:0x6dbaff,C:0xed90df,D:0x82ceff,E:0xbb9ddb,G:0x75d2bd};
const INK=IVORY;
const NM = 0.5, Y = (ft) => (ft <= 10000 ? ft / 700 : 10000 / 700 + (ft - 10000) / 1600);   // 1 unit = 2 NM across; 700 ft up to 10,000 ft, compressed above
const GX = [-38, 25], GZ = [-17, 17];   // ground extent
// airports: [x, z]
const APT = { B: [-20, 0], C: [5, -8], D: [6, 9], E: [19, 1] };
// Outlines of shelves. Adjacent volumes share one wall at the step.
// Class E steps only rise to the next floor and have no lid.
const SHELLS=Object.entries(layers).flatMap(([k,sections])=>sections.map(([lo,hi,f,t],j)=>
  [k,APT[k],lo,hi,f,t,sections[j+1]?.[2]??t??eBase]));
const RISE=9000;   // height of the arrow tip that points from the E floor toward Class A
const TAGS={
  A:[["18,000 MSL", [GX[1]-6,Y(18000),GZ[1]]], ["Through FL600 ↑", [GX[1]-6,Y(21500),GZ[1]]]],
  B:[["Top 10,000",[0,10000]],["6,000",[-26,6000]],["3,000",[16,3000]],["Surface",[0,0]]],
  C:[["Top 4,000",[0,4000]],["1,200",[7.5,1200]],["Surface",[0,0]]],
  D:[["Top 2,500",[0,2500]],["Surface",[0,0]]],
  E:[["1,200",[9,eBase]],["700",[-5.2,700]],["Surface",[0,0]],["Up to 18,000 MSL ↑",[0,RISE]]],
  G:[["Below 1,200",[9,1200]],["Below 700",[-5.8,700]]]
};
const LETTER = { A: [GX[0] + 10, Y(19750), 0], B: [APT.B[0], Y(8000), APT.B[1]], C: [APT.C[0], Y(2600), APT.C[1]], D: [APT.D[0], Y(1300), APT.D[1]], E: [2, Y(13000), 0], G: [-4, Y(600), GZ[1] - 2] };
export function mount(host, {draft={},focus} = {}) {
  let sel=draft.sel ?? (/^[ABCDEG]$/.test(focus) ? focus : "all");
  const AZ = 66;
  const F = frame(host, { cls: "capin as3d", corners: { tl: "3D · Practice", tr: "Sea level" } });
  const empty = (THREE) => ({ root: new THREE.Group(), parts: {}, meshes: [], pose() {} });
  const S = planeStage(F.stage, { view: { tg: [0, 6, 0], az: AZ, el: 26, d: 150 }, orbit: true, maxFps: 30, model: empty, cg: [0, 0, 0], fov: 30 }); const T = S.THREE;
  const world = new T.Group(); S.scene.add(world);
  const res = new T.Vector2(1, 1), buffer = new T.Vector2(), mats = [];
  const lm = (o) => { const m = new LineMaterial({ color: INK, linewidth: 1.2, transparent: true, opacity: 0.5, depthWrite: false, ...o }); mats.push(m); return m; };
  const segs = (pairs, mat) => { const g = new LineSegmentsGeometry(); g.setPositions(new Float32Array(pairs.flat(2))); const l = new LineSegments2(g, mat); if (mat.dashed) l.computeLineDistances(); l.frustumCulled = false; l.renderOrder = 4; world.add(l); return l; };
  const circ = (cx, cz, r, y, n = 72) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; o.push([[cx + r * Math.cos(a), y, cz + r * Math.sin(a)], [cx + r * Math.cos(b), y, cz + r * Math.sin(b)]]); } return o; };
  const box = (x0, x1, y0, y1, z0, z1) => { const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], o = []; for (let i = 0; i < 4; i++) { const [a, b] = [c[i], c[(i + 1) % 4]]; o.push([[a[0], y0, a[1]], [b[0], y0, b[1]]], [[a[0], y1, a[1]], [b[0], y1, b[1]]], [[a[0], y0, a[1]], [a[0], y1, a[1]]]); } return o; };
  // per class: line material + fill material, so a highlight is a colour/opacity change only
  const K = {}; const fill = (o) => new T.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.04, side: T.DoubleSide, depthWrite: false, ...o });
  for (const k of "ABCDEG") K[k] = { line: lm(k === "G" ? { dashed: true, dashSize: 1.2, gapSize: 1.2, opacity: 0.35 } : {}), fill: fill(), meshes: [] };
  const mesh = (k, geo) => { const m = new T.Mesh(geo, K[k].fill); m.userData.cls = k; m.renderOrder = 2; world.add(m); K[k].meshes.push(m); return m; };
  // ground: outline, faint grid, runway marks at each airport
  const perimeter=lm({opacity:.45,linewidth:1.15});
  segs(box(GX[0],GX[1],0,0,GZ[0],GZ[1]).filter((_,i)=>i%3!==2),perimeter);
  const gl = []; for (let x = GX[0] + 7; x < GX[1]; x += 7) gl.push([[x, 0, GZ[0]], [x, 0, GZ[1]]]); for (let z = GZ[0] + 6; z < GZ[1]; z += 6) gl.push([[GX[0], 0, z], [GX[1], 0, z]]); segs(gl, lm({ opacity: 0.08 }));
  // Small field diagrams and approach axes give the volumes a ground reference.
  // Runways are symbols. The rings and vertical labels carry the dimensions.
  const pavement=[],center=[],edges=[];
  for(const k of "BCDE"){
    const [cx,cz]=APT[k];
    const runway=(len,angle,z)=>{
      const point=(x,dz)=>[cx+x*Math.cos(angle)-dz*Math.sin(angle),.02,cz+z+dz*Math.cos(angle)+x*Math.sin(angle)];
      pavement.push([point(-len,0),point(len,0)]);
      center.push([point(-len,0),point(len,0)]);
      edges.push([point(len,0),point(len+.38,0)],[point(-len,0),point(-len-.38,0)]);
      for(const side of [-1,1])edges.push([point(side*len,.1),point(side*len,-.1)]);
    };
    const L=k==="B"?1.7:k==="C"?1.18:.93;
    runway(L,-.43,k==="B"?.49:0);
    if(k==="B")runway(L,-.43,-.46);
    if(k!=="E")runway(L*.72,1.27,0);
  }
  segs(pavement,lm({opacity:1,color:0x101b2a,linewidth:5}));
  segs(center,lm({opacity:.92,linewidth:2.3}));
  segs(edges,lm({opacity:.75,linewidth:1.1,color:GOLD}));
  // A point can be in just one class. Cut each airport out of the
  // surrounding layer at its actual radius as the shelves step out.
  // Each shape is local XY, rotated flat to -Z, then lifted to its floor.
  function region(k,bottom,top){
    const shape=new T.Shape();
    shape.moveTo(GX[0],-GZ[0]);
    shape.lineTo(GX[1],-GZ[0]);
    shape.lineTo(GX[1],-GZ[1]);
    shape.lineTo(GX[0],-GZ[1]);
    shape.closePath();
    for(const [name,rings] of Object.entries(layers)){
      const r=rings.findLast(([,,f,t])=>f<=bottom&&bottom<(t??eBase))?.[1];
      if(!r)continue;
      const [x,z]=APT[name],hole=new T.Path();
      hole.absarc(x,-z,r*NM,0,Math.PI*2,false);
      shape.holes.push(hole);
    }
    if(top===null)return mesh(k,new T.ShapeGeometry(shape,32).rotateX(-Math.PI/2).translate(0,Y(bottom),0));
    const slab=new T.ExtrudeGeometry(shape,{depth:Y(top)-Y(bottom),bevelEnabled:false,curveSegments:32});
    mesh(k,slab.rotateX(-Math.PI/2).translate(0,Y(bottom),0)).userData.blanket=true;
  }
  const borders=[];
  for(const [k,steps] of [["G",[0,700,1200]],["E",[eBase,2500,3000,4000,6000,10000,aBase]],["A",[aBase,21500]]]){
    const lines=box(GX[0],GX[1],Y(steps[0]),Y(steps.at(-1)),GZ[0],GZ[1]);
    borders.push(segs(k==="G"?lines.filter((_,i)=>i%3!==0):lines,K[k].line));
    for(let i=1;i<steps.length;i++)region(k,steps[i-1],steps[i]);
  }
  // The changing height of the Class G ceiling around the far airport.
  segs([...circ(...APT.E,4*NM,Y(700)),...circ(...APT.E,7*NM,Y(700))],K.G.line);
  // Class E is drawn as one floor across the map. The slabs above it stay
  // invisible and only catch taps in the open sky.
  const eFloor=region("E",eBase,null);
  eFloor.userData.blanket=true;
  eFloor.material=fill({color:colors.E});
  const fy=Y(eBase),floorEdge=segs(box(GX[0],GX[1],fy,fy,GZ[0],GZ[1]).filter((_,i)=>i%3===0),K.E.line);
  // A faint grid on that floor, broken where an airport cuts through it.
  const holes=Object.entries(layers).map(([k,rings])=>[...APT[k],rings.findLast(([,,f,t])=>f<eBase&&eBase<=(t??eBase))[1]*NM]);
  const floorGrid=[];
  const run=(fixed,from,to,alongX)=>{
    const cuts=holes.map(([x,z,r])=>{const d=fixed-(alongX?z:x),c=alongX?x:z,w=r*r-d*d;return w>0?[c-Math.sqrt(w),c+Math.sqrt(w)]:null;}).filter(Boolean).sort((a,b)=>a[0]-b[0]);
    const at=v=>alongX?[v,fy,fixed]:[fixed,fy,v];
    let start=from;
    for(const [a,b] of [...cuts,[to,to]]){if(a>start)floorGrid.push([at(start),at(a)]);start=Math.max(start,b);}
  };
  for(let x=GX[0]+7;x<GX[1];x+=7)run(x,GZ[0],GZ[1],false);
  for(let z=GZ[0]+6;z<GZ[1];z+=6)run(z,GX[0],GX[1],true);
  const floorLines=segs(floorGrid,lm({color:colors.E,opacity:.1}));
  const walls=[];
  for(const [k,[cx,cz],ri,ro,f,t,step] of SHELLS){
    const r0=ri*NM,r1=ro*NM,y0=Y(f),y1=Y(t),y2=Y(step);
    if(y2>y0){
      mesh(k,new T.CylinderGeometry(r1,r1,y2-y0,96,1,true).translate(cx,(y0+y2)/2,cz));
      const edge=segs([[[0,y0,0],[0,y2,0]]],K[k].line);
      const other=edge.clone();
      world.add(other);
      walls.push({cx,cz,r1,edge,other});
    }
    for(const y of t===null?[y0]:[y0,y1])mesh(k,new T.RingGeometry(r0,r1,96).rotateX(-Math.PI/2).translate(cx,y,cz));
    const ls=circ(cx,cz,r1,y0,96);
    if(y1===y2)ls.push(...circ(cx,cz,r1,y1,96));
    if(r0)ls.push(...circ(cx,cz,r0,y0,96));
    segs(ls,K[k].line);
  }
  const lowE=fill({color:colors.E});
  for(const m of K.E.meshes)if(!m.userData.blanket)m.material=lowE;
  // A vertical slice through the runway connects the concentric rims to
  // the steps in Fly a route. Keep it face-on as the model rotates.
  const profiles={};
  const cut=lm({color:GOLD,opacity:1,linewidth:3,depthTest:false});
  for(const k of "BCDE"){
    const steps=layers[k],rim=steps.at(-1)[1]*NM,top=Y(steps[0][3]??eBase);
    // Echo keeps going up. Beyond its lowered transition floor the 1,200
    // ft reference continues outwards. It's also the top of Golf here.
    const pairs=k==="E"?[-1,1].map(d=>[[d*rim,top,0],[d*11*NM,top,0]]):[[[-rim,top,0],[rim,top,0]]];
    for(const side of [-1,1])for(const [i,[lo,hi,f,t]] of steps.entries()){
      const x=hi*NM*side,y=Y(f),next=Y(steps[i+1]?.[2]??t??eBase);
      if(lo)pairs.push([[lo*NM*side,y,0],[x,y,0]]);
      pairs.push([[x,y,0],[x,next,0]]);
    }
    const [cx,cz]=APT[k],profile=profiles[k]=segs(pairs,cut);
    profile.position.set(cx,0,cz);
    profile.renderOrder=6;
  }
  // An open arrow rises from the E floor toward the base of Class A.
  const tip=Y(RISE),rise=segs([[[0,Y(3400),0],[0,tip,0]],[[0,tip,0],[-.9,tip-1.3,0]],[[0,tip,0],[.9,tip-1.3,0]]],cut);
  rise.position.set(APT.E[0],0,APT.E[1]);
  rise.renderOrder=6;
  // Follow the visible silhouettes when the student turns the model.
  function sidewalls(){
    const p=S.camera.position;
    const key=sel==="G"?"E":sel;
    if(profiles[key]){
      const [cx,cz]=APT[key];
      profiles[key].rotation.y=Math.atan2(p.x-cx,p.z-cz);
      rise.rotation.y=profiles[key].rotation.y;
    }
    for(const {cx,cz,r1,edge,other} of walls){
      const dx=p.x-cx,dz=p.z-cz;
      const a=Math.atan2(dz,dx),b=Math.acos(Math.min(1,r1/Math.hypot(dx,dz)));
      edge.position.set(cx+r1*Math.cos(a-b),0,cz+r1*Math.sin(a-b));
      other.position.set(cx+r1*Math.cos(a+b),0,cz+r1*Math.sin(a+b));
    }
  }
  // labels: a letter per class always; the selected class adds its altitudes and sizes
  let tags = [];
  function tag(text, at, letter=false) {
    const e = document.createElement(letter ? "button" : "span");
    e.className = letter ? "as3-tag let" : "as3-tag";
    e.textContent = text;
    if (letter) {
      e.type = "button";
      e.dataset.v = text;
      e.setAttribute("aria-label", "Class " + text);
      e.addEventListener("click", () => choose(text));
    } else e.setAttribute("aria-hidden", "true");
    F.stage.append(e);
    const t = {e, at};
    tags.push(t);
    return t;
  }
  const letters = Object.entries(LETTER).map(([k, at]) => tag(k, at, true));
  let sTags = [];
  function placeTags() {
    const top = F.stage.clientWidth < 560 ? 44 : 32;
    const key=sel==="G"?"E":sel;
    placeProjected(F.stage, [...sTags, ...letters], (t, w, h) => {
      const isLetter=letters.includes(t);
      // Labels for the selected cross-section sit just outside the line.
      let where=t.at;
      const section=t.at.length===2&&profiles[key];
      if(section){
        const [r,ft]=t.at,[cx,cz]=APT[key],a=section.rotation.y;
        where=[cx+r*NM*Math.cos(a),Y(ft),cz-r*NM*Math.sin(a)];
      }
      if(isLetter&&(sel==="E"||sel==="G")){
        const [cx,cz]=APT.E,free=sel==="G",p=S.camera.position;
        const a=Math.atan2(p.z-cz,p.x-cx);
        where=free?[cx+4.7*Math.cos(a),Y(460),cz+4.7*Math.sin(a)]:[cx+3.4*Math.sin(a),Y(5800),cz-3.4*Math.cos(a)];
      }
      const q=S.project(where,false);
      if(section){
        const above=sel!=="G"&&(sel==="E"||!t.at[0]);
        q.y+=!t.at[1]?26:sel==="G"?36:above?-19:18;
      }
      const off=isLetter&&((sel!=="all"&&t.e.dataset.v!==sel)||q.z>1||q.x<0||q.x>w||q.y<top||q.y>h);
      t.e.style.visibility=off?"hidden":"";
      return off ? null : q;
    }, top);
  }
  function outline(preview=null){
    const focused=sel!=="all"&&sel!=="A";
    perimeter.opacity=focused?.12:.44;
    for(const border of borders)border.visible=!focused;
    rise.visible=sel==="E";
    floorEdge.visible=sel==="E"||sel==="all"||preview==="E";
    floorLines.material.opacity=sel==="E"?.2:sel==="all"?.13:.03;
    for(const k of "ABCDEG"){
      const active=k===sel, over=k===preview, broad=k==="E"||k==="A";
      const {line,fill}=K[k];
      if(profiles[k])profiles[k].visible=active||k==="E"&&sel==="G";
      line.color.setHex(over&&!active?IVORY:active?GOLD:colors[k]);
      line.opacity=active||over?1:(broad?.27:k==="G"?.54:.93)*(preview||sel!=="all"?.33:1);
      line.linewidth=active||over?2.05:broad?1:1.5;
      if(active&&(profiles[k]||k==="G")){
        line.color.setHex(colors[k]);
        line.opacity=.73;
        line.linewidth=1.45;
      }
      fill.color.setHex(colors[k]);
      fill.opacity=k==="E"?0:k==="G"?(active?.065:.006):active?.15:sel==="all"?(k==="A"?.037:.09):.014;
      // Keep the E transition and surface area visible. Only their
      // upper airspace is indicated entirely by outlines.
      if(k==="E"){
        lowE.color.copy(fill.color);
        lowE.opacity=active?.23:sel==="all"?.078:.02;
        eFloor.material.opacity=active?.13:over?.12:sel==="all"?.085:.012;
      }
    }
    letters.forEach(t=>{
      const key=t.e.dataset.v;
      t.e.setAttribute("aria-pressed",String(key===sel));
      t.e.classList.toggle("on",key===sel);
      t.e.classList.toggle("preview",key===preview);
    });
    S.kick();
  }
  function apply() {
    outline();
    sTags.forEach((t) => t.e.remove()); tags = tags.filter((t) => !sTags.includes(t)); sTags = (TAGS[sel] || []).map(([txt, at]) => tag(txt, at));
    F.corner("tl",sel==="E"?"3D · floors ft AGL":sel==="G"?"3D · ft AGL":profiles[sel]?"3D · ft MSL":"3D · Practice");
    F.corner("tr",({B:"10 · 20 · 30 NM",C:"5 · 10 NM",D:"4 NM"})[sel]||"Sea level");
    fit(650);
    if(sel==="all"){
      F.caption("Airspace classes","Find the shelves");
      F.explain('Choose B or C. Start at the runway and follow the lower edge out. Which parts reach the ground? <span class="src">AIM 3-2 · Training dimensions · Heights exaggerated</span>');
    } else {
      const [rule,detail,source]=INFO[sel];
      F.caption("Class "+sel,rule);
      F.explain(`${detail} <span class="src">${source} · Training dimensions · Heights exaggerated</span>`);
    }
    S.kick();
  }
  const ch = chips(F.ctrl, [["all", "All"], ...["B", "C", "D", "E", "G", "A"].map((k) => [k, "Class " + k])], sel, choose, { label: "Airspace class" });
  function choose(k) {
    if (!k || k===sel) return;
    const focusKey=letters.some(t=>t.e===document.activeElement);
    sel=k;
    ch.set(k);
    apply();
    if(focusKey)ch.el.querySelector(".on")?.focus({preventScroll:true});
  }
  // Both hover and tap prefer individual airport shells over the
  // surrounding A/E/G volumes. Only activation changes the framing.
  const volumes=Object.values(K).flatMap(k=>k.meshes);
  S.enablePicking({
    intersect(ray){
      const hits=ray.intersectObjects(volumes,false);
      const hit=hits.find(h=>!h.object.userData.blanket)||hits[0];
      return hit?{part:hit.object.userData.cls}:null;
    },
    describe:k=>({name:k,targets:[k]}),
    hover:keys=>outline(keys[0]),
    pick:choose
  });
  // A letter can sit over an overlapping volume after projection. Target
  // its own shell, just like the corresponding button below the picture.
  S.previewButtons(F.root,b=>K[b.dataset.v]?[b.dataset.v]:null,b=>({name:b.dataset.v}));
  // Fit the selected region or the full area on any stage.
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 4000);
  // each class gets its own framing: B, C and D zoom in on their shells; E and A show the whole block
  const FOCUS = { B: [APT.B, 16, Y(10000) + 1.5], C: [APT.C, 6.5, Y(4000) + 1.3], D: [APT.D, 3.95, Y(2500) + 1.2],
    G: [APT.E, 6.7, Y(3900)] };
  function fit(dur = 1) { const r = F.stage.getBoundingClientRect(); if (!r.width) return; cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); const az = AZ, el = r.width < 560 ? 27 : 24;
    const fo = FOCUS[sel], pts = []; let tg;
    if (fo) { const [[cx, cz], R, yt] = fo; tg = [cx, yt * 0.42, cz]; for (const a of [0, 1, 2, 3, 4, 5, 6, 7]) for (const y of [0, yt]) pts.push(new T.Vector3(cx + R * Math.cos(a * Math.PI / 4), y, cz + R * Math.sin(a * Math.PI / 4))); }
    else { tg = [(GX[0] + GX[1]) / 2, Y(sel==="E"?5000:8000), 0]; for (const x of GX) for (const z of GZ) for (const y of [0, Y(sel==="E"?12000:21500)]) pts.push(new T.Vector3(x, y, z)); }
    let lo = 5, hi = 2000;
    for (let it = 0; it < 30; it++) { const d = (lo + hi) / 2, e = (el * Math.PI) / 180, a = (az * Math.PI) / 180; cam.position.set(tg[0] + d * Math.cos(e) * Math.cos(a), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(e) * Math.sin(a)); cam.lookAt(...tg); cam.updateMatrixWorld();
      const ok = pts.every((c) => { const q = c.clone().project(cam); return q.z < 1 && Math.abs(q.x) < 0.95 && q.y < 0.76 && q.y > -0.92; }); if (ok) hi = d; else lo = d; }
    S.setView({ tg, az, el, d: hi }, dur); }
  const resize=new ResizeObserver(()=>fit());
  resize.observe(F.stage);
  F.on(()=>{draft.sel=sel;resize.disconnect();});
  apply(); fit(1);
  S.animate(() => { const r = S.renderer.getDrawingBufferSize(buffer); if (r.x !== res.x || r.y !== res.y) { res.copy(r); mats.forEach((m) => m.resolution.copy(res)); } sidewalls(); placeTags(); return false; }, { idle: true });
  return { destroy() { tags.forEach((t) => t.e.remove()); mats.forEach((m) => m.dispose()); S.destroy(); F.destroy(); } };
}
