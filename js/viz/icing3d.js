// Installation view. Use the same separate equipment examples as the wing
// cutaway. Hardware other than the heated probe illustrates other airplanes.
import { frame } from "./base.js?v=c7741bf882";
import { reduced } from "../core/util.js?v=c7741bf882";
import { compareIce } from "./ice-state.js?v=c7741bf882";
import { planeStage } from "./planestage.js?v=c7741bf882";
import { tags3d, reserveTitle } from "./tags3d.js?v=c7741bf882";
import { buildPitot } from "./pitot3d.js?v=c7741bf882";
const ACC = 0xffad42, ICE = 0xd6ecff, HEAT = 0xef4444, FLUID = 0x22d3ee, DIH = Math.tan(1.73 * Math.PI / 180);
const LE = (a) => { const o = Math.min(1, Math.max(0, (a - 7.5) / 10.54)); return [1.6 + (1.15 - 1.6) * o, 6.62 + Math.max(0, a - 1.9) * DIH, -a]; };
export function mount(host,{draft={}}={}) {
  const F = frame(host, { cls: "icing3d capin", corners: { tl: "Anti-ice and deice", tr: "PHAK 7" } });
  // Side-front view of the mid-span leading edge and the short L-shaped pitot under the left wing; high enough to see runback ice
  const S = planeStage(F.stage, { orbit: false, view: { tg: [0.85, 6.35, -9.0], az: -72, el: 8, d: 11.5 }, maxFps: 30 }), THREE = S.THREE, G = S.cueGroup;
  const topY = reserveTitle(F, S);
  S.highlight([]);
  const mat = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op });
  const curve = (a0, a1, dx = 0, dy = 0) => new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const p = LE(a0 + ((a1 - a0) * i) / 8); return new THREE.Vector3(p[0] + dx, p[1] + dy, p[2]); }));
  const tube = (c, r, m) => { const o = new THREE.Mesh(new THREE.TubeGeometry(c, 24, r, 8, false), m); G.add(o); return o; };
  // protection hardware (shown per choice)
  const boot = tube(curve(2.2, 15.5, -0.02), 0.2, mat(0x663000)), bootE = new THREE.LineSegments(new THREE.EdgesGeometry(boot.geometry, 40), new THREE.LineBasicMaterial({ color: ACC })); boot.add(bootE);
  const heat = tube(curve(2.2, 17.3, -0.02), 0.19, mat(HEAT, 0.75));
  const weep = new THREE.Group(); G.add(weep); for (let i = 0; i < 22; i++) { const p = LE(2.4 + i * 0.68); const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(FLUID)); d.position.set(p[0] - 0.33, p[1], p[2]); weep.add(d); }
  const panel = tube(curve(2.2, 17.3, -0.02), 0.17, mat(0x0e3a44, 0.9)); panel.add(new THREE.LineSegments(new THREE.EdgesGeometry(panel.geometry, 40), new THREE.LineBasicMaterial({ color: FLUID })));
  // pitot: short L under the left wing, just outboard of the strut (shared with elecsys / systems3d / the airplane model)
  const pit = buildPitot(THREE, { parent: G, depthTest: false, renderOrder: 9, fillColor: 0x0a0a0b, inkColor: 0xffffff });
  const PIT = pit.tip, pe = pit.edge;   // pe flashes red when pitot heat is on
  const pIce = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat(ICE, 0.9)); pIce.position.set(PIT[0], PIT[1], PIT[2]); G.add(pIce);
  // ice on the leading edge and runback ice behind a heated strip
  const iceM = mat(ICE, 0.95); iceM.depthTest = false; iceM.depthWrite = false; let iceMesh = null, iceR = -1, runMesh = null, runR = -1;
  const TG = tags3d(F.stage), tIce = TG.add("Ice", { dx: -42, dy: -56 }), tProt = TG.add("Rubber boot", { dx: -78, dy: 58 }), tPit = TG.add("Pitot tube", { dx: 64, dy: 46 }), tRun = TG.add("Runback ice", { dx: 8, dy: -62 });
  // Visual interpolation only. Accretion, exit and residual ice are event-driven.
  let state, ice=0, run=0, pice=0, bootT=0, last=0;
  compareIce(F,draft,(m,inflate)=>{
    if(!state||state.prot!==m.prot||!m.seen) ice=run=pice=0;
    state=m;
    const {prot}=m;
    bootT=inflate&&!reduced()?1:0;
    boot.visible=m.boots;
    heat.visible=prot==="heated";
    weep.visible=panel.visible=prot==="weep";
    last=performance.now();
    S.kick();
  });
  S.animate(()=>{
    const {prot}=state;
    const now=performance.now(),dt=Math.min(.09,(now-last)/1000);
    last=now;
    bootT=Math.max(0,bootT-dt*1.35);
    const move=(v,target)=>reduced()?target:v+Math.sign(target-v)*Math.min(dt*1.7,Math.abs(target-v));
    ice=move(ice,bootT>.53?1:state.ice);
    run=move(run,state.run);
    pice=move(pice,state.pice);
    // geometry follows the state
    const r = Math.round(ice * 20) / 20;
    if (r !== iceR) { iceR = r; if (iceMesh) { G.remove(iceMesh); iceMesh.traverse((o) => o.geometry && o.geometry.dispose()); iceMesh = null; }
      if (r > 0.02) { iceMesh = new THREE.Group(); G.add(iceMesh); iceMesh.add(tube(curve(2.2, 15.8, 0.1 + r * 0.12, 0), 0.10 + r * 0.30, iceM));
        for (let i = 0; i < 7; i++) { const p = LE(3.0 + i * 1.7); const s = new THREE.Mesh(new THREE.SphereGeometry(0.11 + r * 0.26, 8, 6), iceM); s.position.set(p[0] + 0.18 + r * 0.28, p[1], p[2]); s.scale.set(1.7, 0.75, 0.85); iceMesh.add(s); } } }
    const rr = Math.round(run * 20) / 20;
    // runback sits on the upper surface just aft of the heated leading-edge strip (not above or ahead of the LE)
    if (rr !== runR) { runR = rr; if (runMesh) { G.remove(runMesh); runMesh.geometry.dispose(); runMesh = null; } if (rr > 0.02) runMesh = tube(curve(3.2, 15.2, -1.05 - rr * 0.2, 0.28), 0.08 + rr * 0.16, iceM); }
    const inf=Math.sin(bootT*Math.PI);
    boot.material.color.setHex(inf>.3?0x1d4ed8:0x663000);
    bootE.material.color.setHex(inf>.3?0xffffff:ACC);
    boot.position.set(inf*.14,inf*.05,0);
    pIce.visible = pice > 0.05; pIce.scale.setScalar(0.07 + pice * 0.16); pe.color.setHex(prot!=="none"?HEAT:0xffffff);
    tPit.el.textContent=prot==="none"?"Pitot tube":"Heated probe";
    tIce.on = ice > 0.05; tRun.on = run > 0.1; tProt.on = prot === "boots" || prot === "heated" || prot === "weep"; tPit.on = true;
    tProt.el.textContent = { boots: "Rubber boot", heated: "Heated leading edge", weep: "Antifreeze holes" }[prot] || "";
    const heatAt = LE(3.4), runAt = LE(10.4); TG.place([{ t: tIce, q: S.project(LE(12.4)) }, { t: tProt, q: S.project(heatAt) }, { t: tPit, q: S.project(PIT) }, { t: tRun, q: S.project([runAt[0] - 1.2, runAt[1] + 0.32, runAt[2]]) }], topY());
    return bootT>0||Math.abs(state.ice-ice)>.001||Math.abs(state.run-run)>.001||Math.abs(state.pice-pice)>.001;
  },{idle:true});
  return { destroy() { S.destroy(); F.destroy(); } };
}
