import { GOLD, IVORY, selectedInk, previewInk } from "./wire-palette.js?v=c2f8d58401";
import { partButtons } from "./part-preview.js?v=c2f8d58401";
// Blade-section comparison. A deliberately slow prop rotation follows the
// 3D station. Both the cut and the two blades share the pitch schedule.
// PHAK 5, 7 and AFH 12. Static range and red line from C172S POH 2.
// Airflow, governor response and pitch stops illustrate trends only.
import { frame, chips, slider, row } from "./base.js?v=c2f8d58401";
import { planeStage } from "./planestage.js?v=c2f8d58401";
import { airfoil, loftGeo, loftSegs } from "./section-models.js?v=c2f8d58401";
import { buildPlane } from "./c172-model.js?v=c2f8d58401";
import { T, L, P, C, R, INK, GRAY, DIM, ACC } from "./kit.js?v=c2f8d58401";
import { dial, anim, toward, COL } from "./dial.js?v=c2f8d58401";
import { s, h, reduced } from "../core/util.js?v=c2f8d58401";
import * as THREE from "../../vendor/three/build/three.course.min.js?v=c2f8d58401";
const RAD = 0.96, ST = [0.3, 0.6, 0.9], KT = 0.5144, D = Math.PI / 180, PITCH = 1.71, LOW = 12, HIGH = 26;
export const fixedRpm = (thr, v) => 600 + thr * (1750 + 2.2 * v) + v * 0.8; // thr 0-1, v knots
export const phi = (v, rpm, r) => Math.atan2(v * KT, (Math.max(rpm, 1) / 60) * 2 * Math.PI * r) / D;
export const betaFixed = (r, twist = true) => (twist ? Math.atan(PITCH / (2 * Math.PI * r)) : Math.atan(PITCH / (2 * Math.PI * 0.75 * RAD))) / D;
// Teaching model. Balance the load at 75% radius. One continuous RPM
// response across the governor's range and both stops. Higher pitch takes
// more torque. Use the same engine state to compare blade shapes.
const basePitch = betaFixed(.75 * RAD);
export function governor(throttle, speed, selected, blade) {
  const free = fixedRpm(throttle,speed);
  const needed=basePitch+17*Math.log((free-580)/(selected-580));
  const target=Math.min(HIGH,Math.max(LOW,needed));
  const rpm=580+(free-580)*Math.exp((basePitch-(blade ?? target))/17);
  const settled=blade==null || Math.abs(blade-target)<.03;
  return {target,rpm,stop:!settled ? null : needed<LOW?"low":needed>HIGH?"high":null};
}
// A propeller draws air through its disc even at rest. The induced
// component in this idealized example weakens as forward speed rises.
const axialWind=(v,t)=>v+36*t/(1+v/55);
const RF = 38 / 12, F0 = 0.17, NR = 30, PX = 7.36, PY = 4.12;
const chordAt = (f) => 1.15 * (0.27 + 0.26 * Math.sin(Math.PI * Math.min(1, (f - F0) / (1 - F0) * 0.78 + 0.12)) - 0.12 * Math.max(0, (f - 0.9) / 0.1) ** 2);   // chord drawn a little wide for clarity
const ringAt = (f, be, grow = 1) => { const c = chordAt(f) * grow, [U, Lo] = airfoil(16, Math.max(0.085, 0.22 - 0.14 * f) * (grow > 1 ? 1.25 : 1), 0.03), pts = [...U, ...Lo.slice(1, -1).reverse()], b = be * D, cd = [-Math.sin(b), -Math.cos(b)], nn = [Math.cos(b), -Math.sin(b)];
  return pts.map(([u, y]) => { const a = (u - 0.3) * c, t = y * c; return [a * cd[0] + t * nn[0], f * RF, a * cd[1] + t * nn[1]]; }); };
// motion blur: a soft wedge trailing each blade, drawn once into a texture that turns with the hub
function blurTex(THREE) { const N = 256, cv = document.createElement("canvas"); cv.width = cv.height = N; const cx = cv.getContext("2d"), im = cx.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 - 1, y = 1 - (j + 0.5) / N * 2, r = Math.hypot(x, y); if (r > 1 || r < F0) continue;
    const th = Math.atan2(x, y); let a = 0.05; for (const b0 of [0, Math.PI]) { let dl = ((b0 - th) % (2 * Math.PI) + 4 * Math.PI) % (2 * Math.PI); a += 0.32 * Math.exp(-dl / 0.55) * (dl > 0.04 ? 1 : 0); }
    const edge = Math.min(1, (1 - r) / 0.05) * Math.min(1, (r - F0) / 0.08); const k = (j * N + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 225; im.data[k + 3] = Math.round(255 * Math.min(0.6, a) * edge * (0.55 + 0.45 * r)); }
  cx.putImageData(im, 0, 0); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
// Retain the C172 spinner and airframe. Replace only the two blades
// for this exercise. Each has two lofts, an airfoil at every station
// and a local pitch axis. All depth, wire and focus strokes are children
// of the corresponding shape, so the hidden blade can't mask the other.
function propModel(THREE) {
  const P = buildPlane(THREE), blades = [], bands = [], band = new THREE.MeshBasicMaterial({ color:GOLD });
  const prop=P.parts.propeller, originals=prop.subs.filter(sb=>sb.tag==="blade");
  const hub=originals[0].obj.parent;
  prop.subs=prop.subs.filter(x=>x.tag!=="blade");
  P.meshes=P.meshes.filter(mesh=>mesh.userData.tag!=="blade");
  for(const [i,old] of originals.entries()){
    const pg=old.obj, mat=pg.children[0].material;
    pg.clear(); old.geometry.dispose();
    pg.rotation.x=i*Math.PI;
    pg.position.x=.15;
    const pitch=new THREE.Group();
    pg.add(pitch);
    const vars={};
    for(const [key,twisted] of [["tw",true],["fl",false]]){
      const obj=vars[key]=new THREE.Group();
      pitch.add(obj);
      const rings=Array.from({length:NR+1},(_,k)=>{
        const f=F0+(1-F0)*k/NR;
        return ringAt(f,betaFixed(f*RAD,twisted));
      });
      const geometry=loftGeo(THREE,rings), mesh=new THREE.Mesh(geometry,mat);
      mesh.userData={tag:"blade",part:"propeller"};
      obj.add(mesh);
      P.meshes.push(mesh);
      prop.subs.push({obj,geometry,tag:"blade",segs:loftSegs(rings,6,[0,7,16,25])});
    }
    blades.push({pitch,vars});
  }
  ST.forEach((f,i)=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(chordAt(f)*1.08,.085,.105),band);
    m.userData.st=i;
    blades[0].pitch.add(m);
    bands.push(m);
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(RF, 72), new THREE.MeshBasicMaterial({ map: blurTex(THREE), transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
  disc.rotation.y = Math.PI / 2; disc.position.x = 0.17; hub.add(disc);
  return Object.assign(P, { hub, blades, bands, disc }); }
const presets = { static: [0, 1], climb: [74, 1], cruise: [110, 0.85], dive: [145, 1] };
const views = { fixed: [-54, 14], cs: [-28, 18], flat: [-40, 26] };
const rpmText = x => String(Math.round(x / 10) * 10);
const degreeText = x => Math.round(x) + (Math.abs(Math.round(x)) === 1 ? " degree" : " degrees");
export function mount(host, {initial} = {}) {
  const preset = Object.hasOwn(presets, initial?.preset) ? initial.preset : "static";
  let [v, thr] = presets[preset], set = 2400;
  let stn = Number.isInteger(initial?.station) && ST[initial.station] ? initial.station : 2;
  let mode = initial?.mode === "cs" ? "cs" : "fixed", twist = initial?.twist !== false;
  let b75 = mode === "cs" ? governor(thr, v, set).target : basePitch;
  const F = frame(host, { cls: "capin sec3d prop3d", clamp: true, corners: { tl: "Propeller", tr: "PHAK 7 · POH 2" } });
  F.root.dataset.live = "1";   // the prop turns slowly while on screen; zero frames offscreen
  const S = planeStage(F.stage, { model: propModel, cg: [PX, PY, 0], orbit: false, maxFps: 30, fov: 24, view: { tg: [PX - 1, PY, 0], az: -42, el: 12, d: 20, fov: 24 } });
  const M3 = S.P; S.highlight(["propeller"]);
  // camera: three-quarter front from the left so the twist from hub to tip reads; framed to the propeller disk and the cowling
  const [az, el] = views[twist ? mode : "flat"];
  const VZ = { az, el, fov: 24 }, fitPts = []; { for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI; fitPts.push([PX, PY + Math.cos(a) * RF, Math.sin(a) * RF]); }
    M3.meshes.forEach((m) => { if (m.userData.part !== "cowling" && !["wheel0", "pant0", "leg0"].includes(m.userData.tag)) return; m.updateWorldMatrix(true, false); const pa = m.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < pa.count; i += 3) { v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld); if (v.x > 2.2) fitPts.push(v.toArray()); } }); }
  function fit(aspect, reserve) { const cam = new THREE.PerspectiveCamera(VZ.fov, aspect, 0.1, 500), tg = new THREE.Vector3(PX - 1.2, PY, 0); let d = 20;
    for (let it = 0; it < 6; it++) { const az = VZ.az * D, el = VZ.el * D; cam.position.set(tg.x + d * Math.cos(el) * Math.cos(az), tg.y + d * Math.sin(el), tg.z + d * Math.cos(el) * Math.sin(az)); cam.lookAt(tg); cam.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const v3 = new THREE.Vector3(); fitPts.forEach((q) => { v3.set(...q).project(cam); x0 = Math.min(x0, v3.x); x1 = Math.max(x1, v3.x); y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y); });
      const k = Math.max((x1 - x0) / 2 / 0.92, (y1 - y0) / 2 / (.9-reserve)); // ~4% margin each side
      // re-center: move the target by the screen offset (in world units at the target's depth)
      const half = d * Math.tan((VZ.fov / 2) * D), right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      tg.addScaledVector(right, ((x0 + x1) / 2) * half * aspect).addScaledVector(up, ((y0 + y1) / 2 - reserve) * half); d *= k; }
    return { tg: tg.toArray(), az: VZ.az, el: VZ.el, d, fov: VZ.fov, fixedFrame:true }; }
  const band = (dur = 1) => { const sr = F.stage.getBoundingClientRect(); if (!sr.height) return; let b = 0; F.stage.querySelectorAll(".corner").forEach((c) => { if (c.textContent.trim()) b = Math.max(b, c.getBoundingClientRect().bottom - sr.top); }); S.setTopBand(b ? b + 4 : 0);
    const Hh = Math.max(1, sr.height - (+F.stage.dataset.band || 0)); S.setView(fit(sr.width / Hh,Math.min(.22,angles.offsetHeight/Hh)), typeof dur === "number" ? dur : 1); };
  // camera glides to the angle that shows the current choice best: down the blade from the tip for twist, front three-quarter for pitch change
  const glide = (az, el) => { VZ.az = az; VZ.el = el; band(1400); };
  const bro = new ResizeObserver(() => band()); bro.observe(F.stage); F.on(() => bro.disconnect());
  // Mark the cut itself, even when the gold band is edge-on.
  const lab = s("svg", { class: "full lab3d", role: "img" }, F.stage);
  const locator=s("g",{},lab);
  C(locator,0,0,6,{stroke:"#080f18",sw:4});
  C(locator,0,0,6,{stroke:"#eff4fc",sw:1.6});
  const tag=T(lab,0,0,"",{size:12,anchor:"middle",fill:selectedInk,weight:700});
  tag.setAttribute("stroke","#080f18");
  tag.setAttribute("stroke-width","3.5");
  tag.setAttribute("paint-order","stroke");
  const wp=new THREE.Vector3();
  let preview=null;
  function labels(){
    const r=F.stage.getBoundingClientRect();
    if(!r.width || !r.height)return;
    const vb=`0 0 ${r.width} ${r.height}`;
    if(lab.getAttribute("viewBox")!==vb)lab.setAttribute("viewBox",vb);
    const i=preview??stn,m=M3.bands[i];
    m.getWorldPosition(wp);
    const q=S.project([wp.x,wp.y,wp.z],false), c=S.project([PX,PY,0],false);
    const dx=q.x-c.x,dy=q.y-c.y,n=Math.hypot(dx,dy)||1;
    const x=Math.max(18,Math.min(r.width-18,q.x-dy/n*28));
    const y=Math.max((+F.stage.dataset.band||0)+12,Math.min(r.height-angles.offsetHeight-12,q.y+dx/n*28+4));
    locator.setAttribute("transform",`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`);
    const txt=["hub","mid","tip"][i];
    if(tag.textContent!==txt) tag.textContent=txt;
    const section=["near the hub","at midspan","near the tip"][i];
    const description=`Propeller. Blade section ${section} ${preview===null?"selected":"previewed"} at ${Math.round(ST[i]*100)} percent of radius.`;
    if(lab.getAttribute("aria-label")!==description)lab.setAttribute("aria-label",description);
    tag.setAttribute("x",x.toFixed(1));
    tag.setAttribute("y",y.toFixed(1));
    tag.setAttribute("fill",preview===null?selectedInk:previewInk);
  }
  // Move only the cut marker on hover. Keep the selected cross section,
  // RPM and camera still until the student chooses a new station.
  function showBand() {
    M3.bands[0].material.color.setHex(preview===null ? GOLD : IVORY);
    M3.bands.forEach((m,i)=>{ m.visible = i === (preview ?? stn); });
    // A narrow screen may leave the prop offscreen while the controls are active.
    // Its render loop sleeps there, but the marker still needs to track the choice.
    labels();
    S.kick();
  }
  // the blade section + gauges: their own SVG strip under the controls, drawn in screen pixels
  const angles=h("output",{class:"prop-readout"});
  F.stage.append(angles);
  const strip = h("div", { class: "vstrip" }); F.stage.after(strip);
  const svgEl = s("svg", { class: "full", role: "img" }, strip); s("defs", {}, svgEl).innerHTML = `<marker id="pkahg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${GRAY}"/></marker><marker id="pkahw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#90d6eb"/></marker>`;
  let gEl = s("g", {}, svgEl);
  const redraw = () => { const W = strip.clientWidth || 600; gEl.remove(); gEl = s("g", {}, svgEl); const H = draw(gEl, W); svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`); svgEl.setAttribute("height", H); strip.style.height = H + "px"; apply3d(); };
  let redrawFrame;
  const sro=new ResizeObserver(()=>{
    cancelAnimationFrame(redrawFrame);
    redrawFrame=requestAnimationFrame(redraw);
  });
  sro.observe(strip);
  F.on(()=>{sro.disconnect();cancelAnimationFrame(redrawFrame);});
  const r0 = row(F.ctrl, "Prop"); chips(r0, [["fixed", "Fixed pitch"], ["cs", "Constant speed"]], mode, (k) => { mode = k || "fixed"; glide(...views[mode]); syncRpm(); b75 = targetB(); upd(); }, { label: "Prop" });
  const r1 = row(F.ctrl, "Blade"); chips(r1, [["tw", "Twisted"], ["flat", "No twist"]], twist ? "tw" : "flat", (k) => { twist = k !== "flat"; glide(...views[twist ? "fixed" : "flat"]); upd(); }, { label: "Blade" });
  const r5 = row(F.ctrl, "AOA"); chips(r5, [["0", "Hub"], ["1", "Mid"], ["2", "Tip"]], String(stn), (k) => { if (k == null) return; stn = +k; showBand(); redraw(); }, { label: "Blade station" });
  // Keep all three angles visible while comparing twist. The small sections
  // use the same blade angle and incoming wind as the enlarged diagram.
  const stationViews = [...r5.querySelectorAll("button")].map(button=>{
    const name=button.textContent;
    button.setAttribute("aria-label",name);
    Object.assign(button.style,{flex:"1 1 0",minWidth:"0",gap:"3px",justifyContent:"center",paddingInline:"4px"});
    const value=h("strong",{style:"display:block;font-variant-numeric:tabular-nums"});
    const svg=s("svg",{viewBox:"0 0 44 36",width:40,height:32,"aria-hidden":"true",style:"flex:1 1 30px;min-width:16px;max-width:42px"});
    const wind=P(svg,"M-20 0H-4M-9 -3L-4 0 -9 3",{stroke:"#90d6eb",w:2});
    const chord=P(svg,"M-15 0H0",{stroke:"#ffc95a",dash:"2 2",w:1.5});
    const blade=P(svg,"M0 0Q.5 -4 7 -3L20 0Q4 2 0 0Z",{stroke:"#f2f1ec",fill:"#537292",w:1.25});
    button.replaceChildren(svg,h("span",{},name,value));
    return (beta,aoa)=>{
      const angle=Math.round(aoa)+"°";
      if(value.textContent!==angle){
        value.textContent=angle;
        value.style.color=Math.round(aoa)<0?"#ffb393":"";
        button.setAttribute("aria-description","Angle of attack "+degreeText(aoa));
      }
      const pose=degrees=>`translate(22 18) rotate(${degrees.toFixed(2)})`;
      wind.setAttribute("transform",pose(beta-aoa));
      chord.setAttribute("transform",pose(beta));
      blade.setAttribute("transform",pose(beta));
    };
  });
  const previews = new AbortController();
  partButtons(r5, b=>Number(b.dataset.v)===stn ? null : [Number(b.dataset.v)], keys=>{
    preview = keys[0] ?? null;
    showBand();
  }, previews.signal);
  F.on(()=>previews.abort());
  const r2 = row(F.ctrl, "Fly"); const sv = slider(r2, { label: "Airspeed", min: 0, max: 150, value: v, fmt: (x) => x + " KTAS", oninput: (x) => { v = x; pre.set(null); upd(); } });
  const st = slider(r2, { label: "Throttle", min: 0, max: 100, value: thr * 100, fmt: (x) => (x >= 100 ? "Full" : x <= 0 ? "Idle" : x + "%"), oninput: (x) => { thr = x / 100; pre.set(null); upd(); } });
  const r3 = row(F.ctrl, "Try"); const pre = chips(r3, [["static", "Static"], ["climb", "Climb"], ["cruise", "Cruise"], ["dive", "Dive"]], preset, (k) => {
    if (!k) return; [v, thr] = presets[k]; sv.set(v, false); st.set(Math.round(thr * 100), false); upd(); }, { label: "Try", toggle: true });
  const r4 = row(F.ctrl, "Prop control"); const rs = slider(r4, { label: "RPM set", min: 2100, max: 2700, step: 50, value: set, fmt: (x) => x.toLocaleString("en-US") + " RPM", oninput: (x) => { set = x; upd(); } });
  function syncRpm() {
    r4.classList.toggle("off", mode !== "cs");
    rs.input.disabled = mode !== "cs";
  }
  syncRpm();
  // Keep the three comparisons in the same order as the lesson prompt.
  F.ctrl.prepend(r3,r5,r1);
  const targetB=()=>governor(thr,v,set).target;
  function rpmNow() {
    if (mode === "fixed") return [fixedRpm(thr,v), null];
    const {rpm,stop}=governor(thr,v,set,b75);
    return [rpm,stop];
  }
  const A = anim(F, (dt) => {
    if (mode !== "cs") return false;
    let moving;
    [b75,moving]=toward(b75,targetB(),4,dt,.02);
    redraw();
    return moving;
  });
  function upd(){
    if(mode==="cs"&&reduced()) b75=targetB();
    redraw();
    if(mode==="cs"&&!reduced()) A.kick();
  }
  function apply3d(){
    for(const {vars,pitch} of M3.blades){
      vars.tw.visible=twist;
      vars.fl.visible=!twist;
      pitch.rotation.y=(mode==="cs"?b75-basePitch:0)*D;
    }
    M3.bands.forEach((m,i)=>{
      const f=ST[i], b=betaFixed(f*RAD,twist)*D;
      const mid=-.2*chordAt(f);
      m.position.set(mid*Math.sin(b),f*RF,mid*Math.cos(b));
      m.rotation.y=b-Math.PI/2;
    });
    S.kick();
  }
  const spin = reduced() ? 0 : 0.2 * 2 * Math.PI;   // 0.2 rev/s: slow enough to follow the lit stations; the blur disc stands in for the real speed
  M3.disc.visible = spin > 0;
  let t0 = null; S.setFlow(true, (now) => { t0 ??= now; M3.pose({ prop: ((now - t0) / 1000) * spin }); labels(); });
  const FO = (() => { const [U, Lo] = airfoil(30, 0.12, 0.04); return [...U, ...Lo.slice(1, -1).reverse()]; })();
  function draw(g, W) {
    const wide = W >= 600, [rpm, stop] = rpmNow(), cs = mode === "cs";
    const beta = (r) => (cs ? b75 + (betaFixed(r, twist) - betaFixed(0.75 * RAD, twist)) : betaFixed(r, twist));
    const axial=axialWind(v,thr);
    const stall = ST.map(f=>beta(f*RAD)-phi(axial,rpm,f*RAD));
    stationViews.forEach((update,i)=>update(beta(ST[i]*RAD),stall[i]));
    const pad = 14, gcw = wide ? Math.max(170, W * 0.26) : 0, pw = W - pad * 2 - gcw, x0 = pad, top = 14;
    // Triangle of flow components as seen by the section. Scale both
    // vectors identically within each view to preserve the angle.
    const r = ST[stn] * RAD, u = (Math.max(rpm, 1) / 60) * 2 * Math.PI * r, va = axial * KT, ph = phi(axial, rpm, r), be = beta(r), aoa = be - ph, bad = aoa > 15 || aoa < -.5, col = bad ? '#ffb393' : ACC;
    const hv = Math.min(wide ? 110 : 84, pw * 0.3), k = Math.min((pw * 0.56) / u, va > 1 ? hv / va : 9), c = Math.min(pw * 0.34, 170), le = [x0 + pw * 0.62, top + 47 + hv + 14];   // each station fills the panel; the angles are true
    const cb = Math.cos(be * D), sb = Math.sin(be * D), f2 = (n) => n.toFixed(1), rot = (el, x, y, a) => el.setAttribute("transform", `rotate(${f2(a)} ${f2(x)} ${f2(y)})`);
    T(g, x0, top + 8, ["Near the hub", "Mid-blade", "Near the tip"][stn], { size: 13, weight: 600 });
    T(g, x0, top + 25, `blade angle ${Math.round(be)}°`, { size: 11.5, fill: GRAY });
    T(g, x0 + pw, top + 8, `${pw<330 ? "AOA" : "angle of attack"} ${Math.round(aoa)}°`, { size: 13, weight: 600, anchor: "end", fill: col });
    if (bad) T(g, x0 + pw, top + 25, aoa<0 ? "negative AOA" : "high AOA", { size: 11.5, anchor: "end", fill: col });
    const readout=`${["Hub","Mid","Tip"][stn]} · Blade ${Math.round(be)}° · AOA ${Math.round(aoa)}° · ${rpmText(rpm)} RPM`;
    if(angles.textContent!==readout) angles.textContent=readout;
    svgEl.setAttribute("aria-label",`${twist?"Twisted":"Untwisted"} blade at ${Math.round(ST[stn]*100)} percent radius. Blade angle ${degreeText(be)}. Angle of attack ${degreeText(aoa)}. ${rpmText(rpm)} RPM.${stop?" At "+stop+" pitch stop.":""}`);
    L(g, x0, le[1], x0 + pw, le[1], { stroke: DIM, w: 1, dash: "3 5" }); T(g, x0, le[1] + 32, "plane of rotation", { size: 11.5, fill: GRAY });
    // Separate the readouts from the arrows. An acute or very steep
    // triangle should never make two labels collide.
    const qx = le[0] - u * k, qy = le[1] - va * k, hyp = Math.hypot(u, va) * k, ah = va * k;
    const wind="#90d6eb";
    if (ah > 8) {
      L(g,qx,qy,qx,le[1]-1,{stroke:GRAY,w:1.45,arrow:"pkahg"});
      const midY=le[1]-Math.max(36,ah*.5);
      rot(T(g,qx-6,midY,"axial flow",{size:11,anchor:"middle",fill:GRAY}),qx-6,midY,-90);
      L(g,qx,le[1],le[0]-4,le[1],{stroke:GRAY,w:1.45,arrow:"pkahg"});
      T(g,le[0]-8,le[1]+17,"from rotation",{size:11,anchor:"end",fill:GRAY});
    }
    const ex=le[0]-5*Math.cos(ph*D),ey=le[1]-5*Math.sin(ph*D);
    L(g,qx,qy,ex,ey,{stroke:wind,w:2.25,arrow:"pkahw"});
    // Keep clear of the extended chord, including a steep hub section.
    T(g,Math.min(qx,x0+pw*.08),top+48,"relative wind",{size:11.5,fill:wind});
    // the blade section, its chord line run forward, and the angle of attack between chord and relative wind
    const roof = Math.min(1, (le[1] - top - 36) / Math.max(1, c * 1.05 * sb)), ext = c * 1.05 * roof, ar = Math.max(44, Math.min(c * 0.95, ext * 0.92, 130));
    L(g, le[0], le[1], le[0] - cb * ext, le[1] - sb * ext, { stroke: col, w: 1.6, dash: "5 4" });
    if (hyp < ar + 12) { const wc = Math.cos(ph * D), ws = Math.sin(ph * D); L(g, le[0], le[1], le[0] - wc * (ar + 12), le[1] - ws * (ar + 12), { stroke: "rgba(242,241,236,.4)", w: 1, dash: "2 4" }); }
    const pts = FO.map(([x, y]) => [le[0] + cb * x * c + sb * y * c, le[1] + sb * x * c - cb * y * c]);
    P(g, "M" + pts.map((q) => f2(q[0]) + "," + f2(q[1])).join("L") + "Z", { fill: "#2e4b65", stroke: bad ? COL.red : INK, w: 1.8 });
    L(g, le[0], le[1], le[0] + cb * c, le[1] + sb * c, { stroke: "rgba(242,241,236,.35)", w: 1, dash: "3 3" });
    T(g, Math.min(le[0] + cb * c + 6, x0 + pw - 46), le[1] + sb * c + 14, "chord", { size: 11, fill: GRAY });
    const a0 = Math.PI + ph * D, a1 = Math.PI + be * D;
    if (Math.abs(aoa) > 0.4) { const p0 = [le[0] + Math.cos(a0) * ar, le[1] + Math.sin(a0) * ar], p1 = [le[0] + Math.cos(a1) * ar, le[1] + Math.sin(a1) * ar], sw = aoa > 0 ? 1 : 0;
      P(g, `M${f2(le[0])},${f2(le[1])} L${f2(p0[0])},${f2(p0[1])} A${f2(ar)},${f2(ar)} 0 0 ${sw} ${f2(p1[0])},${f2(p1[1])} Z`, { fill: bad ? "rgba(217,73,62,.3)" : "rgba(255,173,66,.34)", stroke: "none" });
      P(g, `M${f2(p0[0])},${f2(p0[1])} A${f2(ar)},${f2(ar)} 0 0 ${sw} ${f2(p1[0])},${f2(p1[1])}`, { stroke: col, w: 3.4 }); }
    // one line on what the station shows
    const by = le[1] + Math.max(56,Math.sin(49*D)*c+36), spread = Math.max(...stall) - Math.min(...stall);
    const l1 = !twist ? "Same blade angle along the blade." : ["Slowest here. Steepest blade angle.", "Middle speed and blade angle.", "Fastest here. Flattest blade angle."][stn];
    const l2 = twist && spread < 7 && Math.max(...stall) <= 15 ? "Twist helps keep AOA similar." : !twist && Math.min(...stall) < 0 ? "Near the hub, AOA is negative." : "";
    T(g, x0, by, l1, { size: 13, fill: INK, mono: false }); if (l2) T(g, x0, by + 18, l2, { size: 12, fill: GRAY, mono: false });
    T(g, x0, by + 36, "angles illustrative", { size: 11.5, fill: GRAY });
    const sH = by + 36 + 4 - top;
    // instruments: tachometer, and on a constant-speed prop manifold pressure plus what the governor is doing
    const tilt = cs ? Math.max(-1, Math.min(1, (rpm - set) / 120)) : 0, gov = Math.abs(tilt) > 0.15 ? (tilt > 0 ? "flyweights out: more pitch" : "flyweights in: less pitch") : "governor holding RPM";
    const tach = (x, y, r) => dial(g, x, y, r, { min: 0, max: 3500, arcs: [[2100, 2500, "green"]], reds: [2700], ticks: [0, 500, 1000, 1500, 2000, 2500, 3000, 3500], nums: [[1000, "10"], [2000, "20"], [3000, "30"]], title: "RPM ×100", focus: true, value: rpm, fmt: rpmText });
    const mp = (x, y, r) => dial(g, x, y, r, { min: 10, max: 35, ticks: [10, 15, 20, 25, 30, 35], nums: [[15, "15"], [25, "25"]], title: "MAN PRESS", sub: "in. Hg", value: 12 + thr * 16 });
    const note = (x, y, anchor) => { if (cs) T(g, x, y, stop ? (stop==="low"?"Low":"High")+" pitch stop" : gov, { size: 11, anchor, fill: Math.abs(tilt) > 0.15 ? ACC : GRAY });
      else T(g, x, y, rpm > 2700 ? "Above redline" : "Fixed pitch", { size: 12, anchor, fill: rpm > 2700 ? COL.red : INK, weight: 600 }); };
    let Hh;
    if (wide) { const gx0 = W - pad - gcw, gxc = gx0 + gcw / 2; L(g, gx0, top + 4, gx0, top + sH, { stroke: "rgba(242,241,236,.07)", w: 1 });
      if (cs) { const r = 56, y1 = top + r + 2; tach(gxc, y1, r); mp(gxc, y1 + 2 * r + 16, r); Hh = y1 + 3 * r + 34; note(gxc, Hh - 8, "middle"); Hh = Math.max(Hh, top + sH + 10); }
      else { const r = Math.min(64, gcw / 2 - 8), y1 = top + 8 + r; tach(gxc, y1, r); note(gxc, y1 + r + 26, "middle"); Hh = Math.max(top + sH + 10, y1 + r + 40); } }
    else { const iy0 = top + sH + 14, r = 56, gy = iy0 + r + 6; L(g, pad, iy0 - 4, W - pad, iy0 - 4, { stroke: "rgba(242,241,236,.08)", w: 1 });
      if (cs) { tach(pad + r + 2, gy, r); mp(W - pad - r - 2, gy, r); Hh = gy + r + 32; note(W / 2, Hh - 10, "middle"); }
      else { tach(pad + r + 2, gy, r); const tx = pad + 2 * r + 20; note(tx, gy - 4, "start"); (W < 350 ? ["RPM varies with", "throttle and", "airspeed."] : ["RPM varies with", "throttle and airspeed."]).forEach((s2, j) => T(g, tx, gy + 14 + j * 15, s2, { size: 11, fill: GRAY })); Hh = gy + r + 12; } }
    let cap;
    const neg = Math.min(...stall);
    if (stop) cap = stop==="low"
      ? ["Low pitch stop", "The blades can’t go any finer. There is too little power or airspeed to hold the selected RPM."]
      : ["High pitch stop", "The blades can’t go any coarser. RPM can now rise above the selection as power or airspeed increases."];
    else if (!cs && rpm > 2700) cap = ["Overspeed", "RPM is past the red line. Watch airspeed and reduce power as the procedure directs."];
    else if (!twist) cap = ["No twist", neg<0?"Near the hub, the angle of attack is negative. Compare it with the tip at the same RPM and airspeed.":"All three sections have the same blade angle. Compare their angles of attack."];
    else if (!cs && v<5 && thr>=.99) cap = ["Static RPM", "Even at rest, the prop draws air through the disc. This 172S calls for 2,300–2,400 RPM at full throttle on the ground."];
    else if (!cs && v===presets.climb[0] && thr===1) cap = ["Twisted blade", "The tip moves faster and has a flatter blade angle. Compare all three angles of attack (AOA), then try No twist."];
    else if (!cs) cap = ["Fixed pitch", "With the throttle fixed, more airspeed can unload the blade and raise RPM. Compare stations at one speed."];
    else if (Math.abs(rpm-set)>30) cap = ["Governor adjusting", rpm>set ? "The flyweights swing out and blade angle increases to slow the propeller." : "The flyweights move in and blade angle decreases to let the propeller speed up."];
    else cap = ["Constant speed", "The governor adjusts blade angle to hold your RPM. Use manifold pressure and RPM together to set power."];
    F.caption(cap[0], cap[1]);
    return Hh;
  }
  F.explain(`<p>The gold band marks a slice through the blade. It moves around the hub as air flows through the disc. This <strong>axial flow</strong> includes forward speed and air drawn in by the propeller. The angle between the resulting relative wind and the chord is the blade’s angle of attack.</p><p>At the same RPM the tip travels farther each turn. Select <strong>Climb</strong> and compare Hub and Tip with and without twist. No twist keeps the same engine conditions so you can isolate the effect of blade shape.</p><p>Rotation is slowed down. The velocity triangle scales to fit. Angles, loads and governor limits illustrate the principle. The 172S has a fixed-pitch propeller. Constant speed shows a different installation.</p>`);
  showBand(); band(); upd();
  return { destroy: () => { A.stop(); S.destroy(); F.destroy(); } };
}
