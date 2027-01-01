// 172S fuel system in 3D (x-ray, blue = fuel that is flowing). Sequence per C172S POH Sec 7: fuel flows by gravity from the
// two vented integral wing tanks to the three-position selector valve, then through a reservoir tank, the electric
// auxiliary pump, the fuel shutoff valve, the fuel strainer, the engine-driven pump, the fuel/air control unit, the
// distribution valve (manifold) and the injector nozzles. Locations are approximate; routing is schematic.
// Quantity and flight limitations are explored separately in fuellim.js.
import { frame, chips, row } from "./base.js?v=9342e66129";
import { h, s, reduced } from "../core/util.js?v=9342e66129";
import { planeStage } from "./planestage.js?v=9342e66129";
import { tags3d, reserveTitle } from "./tags3d.js?v=9342e66129";
const ACC = 0x428cff, OFF = 0x4b5160, RED = 0xff6354, GOLD = 0xffd459;
const NODES = [
  ["tank", "Wing tanks", "Gravity carries fuel down from two vented tanks. Each holds 28 gallons, of which 26.5 are usable.", { tg: [0.2, 5.6, 0], az: -32, el: 30, d: 36, fitAll: true }],
  ["sel", "Selector valve", "Choose Left or Right to trace a single supply. This 172S requires BOTH on takeoff and landing and uses BOTH for climb.", { tg: [0.6, 3.4, 0], az: -48, el: 30, d: 11 }],
  ["res", "Reservoir tank", "Fuel from the selected wing or wings collects here before it reaches the electric pump. This tank has its own sump drain.", { tg: [0.6, 3.1, 0], az: -48, el: 26, d: 11 }],
  ["aux", "Auxiliary pump", "Electric power lets this pump prime the engine before it turns and provide backup pressure if the engine-driven pump fails.", { tg: [1.8, 3.2, 0], az: -50, el: 24, d: 11 }],
  ["shut", "Shutoff valve", "Pulling the red knob blocks the common line. Change the selector with the valve closed. Neither tank can get fuel through.", { tg: [2.8, 3.3, 0], az: -50, el: 24, d: 11 }],
  ["str", "Fuel strainer", "Traps water and sediment. Sample its drain on preflight.", { tg: [4.0, 3.4, 0], az: -50, el: 20, d: 11 }],
  ["edp", "Engine-driven pump", "Normal source of fuel pressure once the engine runs.", { tg: [4.6, 3.8, 0], az: -46, el: 22, d: 11 }],
  ["fcu", "Fuel/air control unit", "The throttle controls airflow. The unit meters fuel for that flow and the mixture setting you choose.", { tg: [5.0, 3.6, 0], az: -46, el: 18, d: 11 }],
  ["dist", "Distribution valve", "Follow the four branches. Each carries metered fuel to a different cylinder.", { tg: [5.1, 4.4, 0], az: -42, el: 34, d: 11 }],
  ["noz", "Injector nozzles", "One nozzle sprays continuously into each intake port. Fuel enters the cylinder as its intake valve opens.", { tg: [5.1, 4.4, 0], az: -42, el: 34, d: 11 }],
];
const P = { sel: [0.4, 3.25, 0], res: [0.4, 2.8, 0], aux: [1.6, 2.95, 0.25], shut: [2.8, 3.05, 0.25], str: [3.85, 3.25, -0.3], edp: [4.3, 3.95, 0.35], fcu: [5.0, 3.2, 0], dist: [5.2, 4.75, 0] };
const NOZ = [[4.55, 4.35, -1.05], [5.55, 4.35, -1.05], [4.55, 4.35, 1.05], [5.55, 4.35, 1.05]];
const TK = (s) => ({ x: 0.2, y: 6.72, z: s * 5.15 });
export function mount(host, {initial} = {}) {
  const F = frame(host, { cls:"fuel3d capin", corners:{tl:"Fuel · 172S",tr:"POH 7"} });
  const OV = {tg:[-2.4,4.5,0], az:-33, el:25, d:32, fov:22, fitAll:true};
  let step = NODES.findIndex(([key]) => key === initial?.part);
  const S = planeStage(F.stage, { view: NODES[step]?.[3] ?? OV, maxFps: 30 }), THREE = S.THREE, G = S.cueGroup;
  const topY = reserveTitle(F, S);
  S.highlight([]); S.setInkOpacity(0.4);
  const xm = (c, op = 0.9) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthTest: false, depthWrite: false });
  const xl = (c) => new THREE.LineBasicMaterial({ color: c, transparent: true, depthTest: false });
  const solid = (geo, at, c = 0x0c2c6e) => { const g = new THREE.Group(), m = new THREE.Mesh(geo, xm(c, 0.85)), e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), xl(ACC)); g.add(m, e); g.position.set(...at); m.renderOrder = 8; e.renderOrder = 9; G.add(g); return { g, m, e }; };
  // tanks with a fill level
  const tanks = {}; [["L", -1], ["R", 1]].forEach(([k, sd]) => { const t = TK(sd), shell = new THREE.BoxGeometry(2.3, 0.42, 5.6), o = solid(shell, [t.x, t.y, t.z]); o.m.material.opacity = 0.18;
    const fg = new THREE.BoxGeometry(2.24, 1, 5.54); fg.translate(0, 0.5, 0); const fill = new THREE.Mesh(fg, xm(ACC, 0.6)); fill.position.set(t.x, t.y - 0.21, t.z); fill.renderOrder = 8; G.add(fill); tanks[k] = { o, fill }; });
  // components
  const comp = { sel: solid(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 18), P.sel), res: solid(new THREE.BoxGeometry(0.5, 0.3, 0.4), P.res), aux: solid(new THREE.CylinderGeometry(0.12, 0.12, 0.42, 12), P.aux),
    shut: solid(new THREE.BoxGeometry(0.22, 0.22, 0.22), P.shut, 0x5a1010), str: solid(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 12), P.str), edp: solid(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), P.edp),
    fcu: solid(new THREE.BoxGeometry(0.42, 0.3, 0.36), P.fcu), dist: solid(new THREE.CylinderGeometry(0.16, 0.12, 0.16, 12), P.dist) };
  comp.aux.g.rotation.z = Math.PI / 2; comp.str.g.rotation.z = 0; comp.edp.g.rotation.z = Math.PI / 2;
  const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.06), xm(0xffffff, 1)); ptr.position.set(P.sel[0], P.sel[1] + 0.08, P.sel[2]); ptr.renderOrder = 10; G.add(ptr);
  const noz = NOZ.map((p) => solid(new THREE.SphereGeometry(0.08, 10, 8), p));
  // fuel lines with moving fuel
  const lines = [], line = (pts) => { const l = S.cueLine(pts.length, { color: OFF, width: 2.6, opacity: 1 }); l.set(pts); l.obj.material.depthTest = false; l.obj.renderOrder = 7;
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0), len = curve.getLength(), n = Math.max(2, Math.round(len / 0.7));
    const dots = Array.from({ length: n }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), xm(0xbfdbfe, 1)); d.renderOrder = 10; G.add(d); return d; });
    const o = { l, curve, dots, on: false }; lines.push(o); return o; };
  const L = { L: line([[0.9, 6.55, -2.4], [1.3, 6.3, -1.85], [1.2, 3.7, -1.75], [0.55, 3.3, -0.3], P.sel]), R: line([[0.9, 6.55, 2.4], [1.3, 6.3, 1.85], [1.2, 3.7, 1.75], [0.55, 3.3, 0.3], P.sel]),
    main: line([P.sel, P.res, [1.0, 2.85, 0.2], P.aux, P.shut, [3.4, 3.1, 0], P.str, [4.1, 3.6, 0.3], P.edp, [4.7, 3.5, 0.2], P.fcu, [5.4, 3.9, 0.2], P.dist]) };
  const spider = NOZ.map((p) => line([P.dist, [(P.dist[0] + p[0]) / 2, 4.7, p[2] * 0.6], p]));
  const TG = tags3d(F.stage), tPart = TG.add("",{cls:"cg"}), tL = TG.add("Left tank"), tR = TG.add("Right tank");
  const tSel=TG.add("Selector"), tPump=TG.add("Engine pump"), tAux=TG.add("Aux pump"), tStop=TG.add("Shutoff closed",{cls:"bad"});
  tStop.ln.style.stroke=tStop.dot.style.fill="#ff847a";
  // A stationary arrow on each feed still shows direction in reduced motion.
  const arrows = [-1,1].map(side=>{
    const glyph=s("path",{d:"M-4 -3L0 3 4 -3",stroke:"#eff7ff","stroke-width":2.3,
      "stroke-linecap":"round","stroke-linejoin":"round",fill:"none"},tSel.ln.ownerSVGElement);
    const z=side*1.8;
    return ()=>{
      const show=step<=0 && L[side<0?"L":"R"].on;
      glyph.style.display=show?"":"none";
      if (!show) return;
      const a=S.project([1.3,6.3,z]), b=S.project([1.2,3.7,z]);
      const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI-90;
      glyph.setAttribute("transform",`translate(${(a.x+b.x)/2} ${(a.y+b.y)/2}) rotate(${angle})`);
    };
  });
  let sel = ["LEFT","RIGHT"].includes(initial?.sel) ? initial.sel : "BOTH";
  let shut = initial?.shut === true, last=performance.now(), ph=0;
  chips(row(F.ctrl, "Selector"), [["LEFT", "Left"], ["BOTH", "Both"], ["RIGHT", "Right"]], sel, v=>{sel=v; upd();}, { label: "Fuel selector" });
  chips(row(F.ctrl, "Shutoff"), [["open", "Open"], ["closed", "Closed"]], shut ? "closed" : "open", (v) => { shut = v === "closed"; upd(); }, { label: "Shutoff valve" });
  const prev=h("button",{type:"button",class:"chip","aria-label":"Previous part"},"‹");
  const next=h("button",{type:"button",class:"btn pri fu-next"},"Follow the fuel ›");
  const lab=h("span",{class:"fu-step"});
  F.ctrl.append(h("div",{class:"fu-row"},prev,next,lab));
  const go = d=>{
    step+=d;
    if(step===NODES.length) step=-1;
    S.setView(step<0?OV:NODES[step][3]);
    upd();
  };
  prev.onclick=()=>go(-1);
  next.onclick=()=>go(1);

  function upd(){
    prev.disabled=step<0;
    next.textContent=step===NODES.length-1?"Start over":step<0?"Follow the fuel ›":"Next ›";
    lab.textContent=step<0?"":`${step+1} / ${NODES.length}`;
    const current=NODES[step]?.[0];
    L.L.on=!shut && sel!=="RIGHT";
    L.R.on=!shut && sel!=="LEFT";
    L.main.on=!shut;
    spider.forEach(s=>s.on=!shut);
    lines.forEach((o) => { o.l.obj.material.color.setHex(o.on ? ACC : OFF); });
    ptr.rotation.y = sel === "BOTH" ? Math.PI / 2 : sel === "LEFT" ? 0 : Math.PI;
    for(const k of ["L","R"]){
      const {fill,o}=tanks[k];
      fill.scale.y=.31;
      fill.material.color.setHex(L[k].on?ACC:0x798ea9);
      o.e.material.color.setHex(current==="tank"?GOLD:L[k].on?ACC:OFF);
      fill.material.opacity=L[k].on ? .6 : .35;
    }
    function highlight(o,k){
      const active=k===current;
      o.g.scale.setScalar(active?1.55:1);
      o.m.material.color.setHex(active?0xa66412:k==="shut"?0x5a1010:0x0c2c6e);
      o.e.material.color.setHex(k==="shut"&&shut ? RED : active ? GOLD : ACC);
      o.m.renderOrder=active?12:8;
      o.e.renderOrder=active?13:9;
    }
    for(const [k,o] of Object.entries(comp))highlight(o,k);
    for(const o of noz)highlight(o,"noz");
    ptr.renderOrder=current==="sel"?14:10;
    S.setFlow(!shut);
    F.root.dataset.live=shut?"0":"1";
    const status=shut ? "Shutoff closed" : sel==="BOTH" ? "Both tanks feeding" : `${sel==="LEFT"?"Left":"Right"} tank feeding`;
    S.renderer.domElement.setAttribute("role","img");
    S.renderer.domElement.setAttribute("aria-label",`172S fuel system. ${status}. ${step<0?"The two wing lines meet at the selector and share one route to the engine.":NODES[step][1]+" highlighted."}`);
    if(step>=0){
      const [,name,detail]=NODES[step];
      F.caption(shut && step>4 ? "No flow past the valve" : status,name);
      F.explain(detail);
    }else{
      F.caption("Selector on "+sel,shut?"Flow stops at the shutoff valve":status);
      F.explain(shut
        ? "Both tanks share the same shutoff valve. Try changing tanks. Can fuel pass the red mark?"
        : "Blue shows the fuel path. Choose <b>Follow the fuel</b> to trace it from the wings to the engine. Compare the two pumps.");
    }
  }
  S.animate(()=>{
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000);
    last=now;
    if(!reduced())ph=(ph+dt*.5)%1;
    lines.forEach((o) => o.dots.forEach((d, i) => { d.visible = o.on; if (o.on) d.position.copy(o.curve.getPointAt(((i + ph * 1.0) / o.dots.length) % 1)); }));
    const items=[], key=NODES[step]?.[0], overview=step<0;
    const add=(t,point,dx,dy)=>{
      t.on=!!point;
      t.dx=dx; t.dy=dy;
      items.push({t,q:point?S.project(point):null});
    };
    // The airplane can rotate through a full turn. Put the names on the
    // same side of the screen as the projected part, not a fixed side.
    const side=(a,b)=>S.project(a).x<S.project(b).x?-1:1;
    const tankPoint=sign=>{const t=TK(sign);return [t.x,t.y,t.z+sign*1.5];};
    const left=tankPoint(-1),right=tankPoint(1);
    const tankSide=step<=0?side(left,right):1;
    const engineSide=overview||key==="edp"||key==="aux"?side(P.edp,P.sel):1;
    add(tL,step<=0 && left,tankSide*18,-43);
    add(tR,step<=0 && right,-tankSide*18,-43);
    add(tSel,overview && P.sel,-engineSide*16,44);
    add(tPump,(overview&&!shut || key==="aux") && P.edp,engineSide*16,overview?39:48);
    add(tAux,key==="edp" && P.aux,-engineSide*16,48);
    add(tStop,shut && overview && P.shut,engineSide*18,39);
    if(step>0 && tPart.el.textContent!==NODES[step][1])tPart.el.textContent=NODES[step][1];
    const direction=key==="aux"?-engineSide:key==="edp"?engineSide:-1;
    add(tPart,step>0 && (key==="noz"?NOZ[0]:P[key]),direction*24,46);
    TG.place(items,topY());
    for(const arrow of arrows)arrow();
    return false; // setFlow owns continuous drawing, including reduced motion.
  },{idle:true});
  upd();
  return { destroy() { S.destroy(); F.destroy(); } };
}
