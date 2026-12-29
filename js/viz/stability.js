// A side view of the two balancing moments about the moving center of gravity.
import { levelTrim, gustResponse, airplaneWeight, wingStation, tailStation } from "./pitch-trim.js?v=826de2cfe4";
import { frame, slider, readout } from "./base.js?v=826de2cfe4";
import { placeProjected } from "./label-layout.js?v=826de2cfe4";
import { planeStage } from "./planestage.js?v=826de2cfe4";
import { h, reduced } from "../core/util.js?v=826de2cfe4";
const XF = 3.62, X = (fs) => XF - fs / 12;          // model x (ft, +x nose) from a fuselage station in inches (firewall = FS 0)
const XCOL=X(wingStation), XV=fs=>XCOL+(X(fs)-XCOL)*3;
const YB=4.6, XT=X(tailStation), YT=4.62, ACC=0xffad42;
export function mount(host,{initial}={}) {
  const F = frame(host, { cls: "capin stab3d", heading: true, corners: { tl: "CG and stability", tr: "PHAK 5 · POH 6" } });
  const slip = host.closest(".sec")?.querySelector("[data-sideslip]");
  if (slip) F.on(sideslip(slip));
  const S = planeStage(F.stage, { view: { tg: [-4.6, 4.2, 0], az: -90, el: 6, d: 46 }, orbit: false,
    maxFps: 30, cg: [XCOL, YB, 0], fov: 30 }); const T = S.THREE;
  const aLift = S.cueArrow({ width: 6, head: 1.4 }), aW = S.cueArrow({ color: ACC, width: 7.5, head: 1.6 }), aT = S.cueArrow({ width: 6, head: 1.3 });
  const cgBall = new T.Mesh(new T.SphereGeometry(0.42, 20, 14), new T.MeshBasicMaterial({ color: ACC, depthTest: false })); cgBall.renderOrder = 8; S.cueGroup.add(cgBall);
  // tags
  const TAG = "position:absolute;left:0;top:0;z-index:3;pointer-events:none;white-space:nowrap;font:600 11px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:rgba(242,241,236,.85);background:rgba(10,10,11,.75);border:1px solid rgba(242,241,236,.22);border-radius:4px;padding:4px 6px;transform:translate(-50%,-50%)";
  const sty = document.createElement("style"); sty.textContent = ".st3-tag.acc{color:#ffe2a9!important;border-color:#ffad42!important}@media (max-width:560px){.st3-tag{font-size:11px!important;padding:3px 5px!important;letter-spacing:.05em!important}}"; F.stage.append(sty);
  const tags = []; const tag = (text, cls = "") => { const e = document.createElement("div"); e.className = "st3-tag " + cls; e.style.cssText = TAG; e.textContent = text; e.setAttribute("aria-hidden", "true"); F.stage.append(e); const t = { e, at: [0, 0, 0] }; tags.push(t); return t; };
  const tLift=tag("Wing lift"), tW=tag("Weight · CG","acc"), tT=tag("Tail down");
  // A vertical reference through the CG stays fixed while the nose responds.
  S.pivot.remove(S.cueGroup);
  S.scene.add(S.cueGroup);
  S.cueGroup.position.set(0,0,0);
  function placeTags() {
    placeProjected(F.stage, tags, t => S.project(t.at, false), 8);
  }
  // camera: frame the airplane and the arrows on any stage
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 800);
  function fit() { const r = F.stage.getBoundingClientRect(); if (!r.width) return; cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); const tg = [-5.4, 4.4, 0], az = -90, el = 6;
    const pts = [[9.2, YB + 6.3], [9.2, YB - 5.9], [XT - 3.2, YB + 6.3], [XT - 3.2, YB - 5.9]].map(([x, y]) => new T.Vector3(x, y, 0)); let lo = 5, hi = 400;
    for (let it = 0; it < 28; it++) { const d = (lo + hi) / 2, e = (el * Math.PI) / 180, a = (az * Math.PI) / 180; cam.position.set(tg[0] + d * Math.cos(e) * Math.cos(a), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(e) * Math.sin(a)); cam.lookAt(...tg); cam.updateMatrixWorld();
      const ok = pts.every((c) => { const q = c.clone().project(cam); return Math.abs(q.x) < 0.87 && q.y < 0.74 && q.y > -0.9; }); if (ok) hi = d; else lo = d; }
    // The profile already includes the arrows. A full orbit
    // would reserve an extra wingspan in this fixed side view.
    S.setView({ tg, az, el, d: hi, fixedFrame: true }, 1); }
  const ro = new ResizeObserver(fit); ro.observe(F.stage); F.on(() => ro.disconnect());
  const set=readout(F.ctrl,[["up","Wing lift"],["down","Tail down"],["w","Weight"],["st","Stability"]]);
  const format=n=>Math.round(n).toLocaleString("en-US")+" lb";
  const gust=h("button",{class:"chip",type:"button"},"Gust");
  const result=h("span",{class:"pitch-result",role:"status"});
  const pos=initial?.cg;
  let cg=Number.isFinite(pos)&&pos>=0&&pos<=1?Math.round(pos*100)/100:.4,t0=null;
  function level() {
    t0=null;
    S.setAttitude({pitch:0,bank:0,yaw:0});
    aLift.visible=aT.visible=true;
    tLift.e.hidden=tT.e.hidden=false;
  }
  function upd(v) {
    cg=v;
    level();
    const {station,down,wing,outside}=levelTrim(v);
    const xc=XV(station), fwd=v<.35, aft=v>.7;
    S.setCGStation(xc);
    // The CG displacement and tail arrow are enlarged. The readout carries
    // the actual comparison, including the additional lift for tail load.
    const Wlen=4, tail=down/37, lift=Wlen*wing/airplaneWeight;
    cgBall.position.set(xc,YB,0);
    aW.set([xc,YB-.2,0],[xc,YB-.2-Wlen,0]);
    aLift.set([XCOL,YB+1.55,0],[XCOL,YB+1.55+lift,0]);
    aT.set([XT,YT+.4,0],[XT,YT+.4-tail,0]);
    tLift.at=[XCOL+.65,YB+2.6+lift,0];
    tW.at=[xc,YB-Wlen-2.45,0];
    tT.at=[XT,YT-tail-1.65,0];
    set("w",format(airplaneWeight));
    set("down",format(down));
    set("up",format(wing));
    set("st",outside?"Unknown":fwd?"Greater":aft?"Reduced":"Positive");
    gust.disabled=outside;
    result.textContent="";
    F.caption(outside?"Outside the envelope":fwd?"Forward CG":aft?"Aft CG":"Mid-range CG",
      outside?"Do not fly":fwd?"More tail force":aft?"Less restoring tendency":"Pitch in balance");
    const detail=outside?
      "A mathematical balance does not establish safe handling. Outside the approved limits, control or stall recovery may be impossible. The gust comparison stops here.":
      fwd?"The wing force is farther behind the CG. It has more leverage to pitch the nose down. The tail must push down harder to balance it. That extra load on the wing can raise stall speed.":
      aft?"The wing force acts closer to the CG, so less tail force balances it. An aft CG also reduces the tendency to recover from a pitch disturbance. Try the same gust.":
      "Picture the orange point as the pitch axis. Lift behind it tends to lower the nose. Downforce farther back at the tail balances that moment. The wing supports both weight and tail load.";
    F.explain(detail+' <span class="dim">Illustrative forces at 1,950 lb in level flight. CG travel and the tail arrow are enlarged.</span>');
    S.kick();
  }
  slider(F.ctrl,{label:"CG · fwd → aft",min:0,max:1.15,step:.01,value:cg,
    fmt:v=>v>1?"Beyond aft":levelTrim(v).station.toFixed(1)+" in",oninput:upd});
  F.ctrl.append(gust,result);
  gust.addEventListener("click",()=>{
    const tendency=cg<.35?"The nose settles quickly after the gust.":
      cg>.7?"The same gust leaves the nose oscillating longer in this example.":
      "The nose tends to return toward trim. Each pitch swing is smaller.";
    result.textContent=tendency;
    if (reduced()) return;
    // These forces describe trim only. Weight stays vertical through the CG.
    aLift.visible=aT.visible=false;
    tLift.e.hidden=tT.e.hidden=true;
    t0=performance.now();
    S.kick();
  });
  upd(cg);
  fit();
  S.animate(now=>{
    if (t0!=null) {
      const t=Math.max(0,(now-t0)/1000), pitch=gustResponse(cg,t);
      if (pitch===0 || pitch===null) level();
      else S.setAttitude({pitch,bank:0,yaw:0});
    }
    placeTags();
    return t0!=null;
  },{idle:true});
  return { destroy() { tags.forEach((t) => t.e.remove()); S.destroy(); F.destroy(); } };
}

// Both views keep the pilot's left on the left. Mirror the force and the
// turning arrow together, leaving the airplane and lettering stationary.
function sideslip(target) {
  const root = h("div", { class:"slip-compare" });
  const header = h("div", { role:"group", "aria-label":"Relative wind", class:"slip-choice" },
    h("span", {}, "Relative wind"));
  const views = h("div", { class:"slip-views", "aria-live":"polite", "aria-atomic":"true" });
  root.append(h("style", {}, `
    .slip-compare{margin:20px 0;border:1px solid var(--line2);border-radius:14px;overflow:hidden;background:var(--surface)}
    .slip-compare .slip-choice{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:12px;border-bottom:1px solid var(--line)}
    .slip-compare .slip-choice span,.slip-compare .slip-view{font:500 12px/1.4 var(--mono);letter-spacing:.08em;color:var(--ink2);text-transform:uppercase}
    .slip-compare .slip-choice span{margin-right:auto}
    .slip-compare .slip-choice button{min-height:44px;padding:0 13px}
    .slip-compare .slip-views{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,242px),1fr));gap:1px;background:var(--line)}
    .slip-compare .slip-panel{text-align:center;background:var(--bg);padding:14px 3px 16px;font:500 15px/1.5 var(--sans);color:var(--ink2)}
    .slip-compare svg{display:block;width:100%;max-width:354px;margin:0 auto 6px;background-image:linear-gradient(#98b9d00b 1px,transparent 1px),linear-gradient(90deg,#98b9d00b 1px,transparent 1px);background-size:22px 22px;background-position:center}
    .slip-compare .slip-motion{font:700 19px/1.4 var(--sans);color:var(--acc)}
    @media(max-width:540px){.slip-compare .slip-choice span{width:100%;text-align:center}}
  `), header, views);

  function panel(roll) {
    const motion = h("div", {class:"slip-motion"}), effect = h("div");
    const picture = h("div",{class:"slip-panel"},h("div",{class:"slip-view"},roll ? "Rear view · Force above CG" : "Top view · Force aft of CG"));
    const y = roll ? 47 : 137, cg = roll ? 96 : 80;
    picture.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 292 162" aria-hidden="true">
      <g fill="#14283e" stroke="#bdcfe0" stroke-width="1.6" stroke-linejoin="round">
      ${roll ? `
        <path d="M130 106L93 69M162 106L199 69M133 107L121 132M159 107L171 132"/>
        <path d="M117 129q4-4 8 0v11q-4 4-8 0zM167 129q4-4 8 0v11q-4 4-8 0z"/>
        <path d="M130 65L124 98Q146 129 168 98L162 65Z"/>
        <path d="M98 89L146 86L194 89L194 93L146 91L98 93Z"/>
        <path d="M38 60L146 65L254 60L251 65L166 72H126L41 65Z"/>
        <path d="M141 88L143 26H149L151 88ZM146 26V87M128 102L146 89L164 102" />
      ` : `
        <path d="M146 29Q134 29 134 53V80L143 144H149L158 80V53Q158 29 146 29Z"/>
        <path d="M135 51Q146 41 157 51M45 60H247L251 65L249 78L210 83H82L43 78L41 65Z"/>
        <path d="M43 73L85 78H207L249 73M85 78V83M207 78V83M134 60V83M158 60V83"/>
        <path d="M109 131L146 126L183 131V141L146 139L109 141ZM146 109V148M131 31H161"/>
      `}
      </g>
      <g class="slip-arrows">
        <path d="M146 ${y}H231" stroke="#86d7ff" stroke-width="4"/><path d="M242 ${y}l-14 -8v16Z" fill="#86d7ff"/>
        <path d="${roll ? "M28 119Q4 87 25 52" : "M191 25Q146 2 107 22"}" fill="none" stroke="var(--acc)" stroke-width="4"/>
        <path d="${roll ? "M32 42L17 52L31 60Z" : "M97 27L108 13L115 28Z"}" fill="var(--acc)"/>
      </g>
      <g font-size="14" font-weight="600" style="paint-order:stroke;stroke:var(--bg);stroke-width:4;stroke-linejoin:round">
        <text y="${y-11}" text-anchor="middle" fill="#86d7ff">Side force</text>
        <text x="202" y="${cg+24}" fill="var(--ink)">CG</text>
      </g>
      <path d="M146 ${cg}l37 19h14" fill="none" stroke="var(--ink)" stroke-width="1.4"/>
      <circle cx="146" cy="${cg}" r="6.5" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
      <circle cx="146" cy="${cg}" r="2.5" fill="var(--ink)"/>
    </svg>`);
    picture.append(motion,effect);
    views.append(picture);
    return { arrows:picture.querySelector(".slip-arrows"), label:picture.querySelector("text"), motion, effect };
  }

  const rear = panel(true), top = panel(false);
  const sides = ["left","right"];
  const buttons = sides.map(side => h("button", {
    type:"button", class:"chip", onclick:() => show(side)
  }, "From " + side));
  function show(from) {
    const left = from === "left", other = left ? "right" : "left";
    buttons.forEach((b,i) => b.setAttribute("aria-pressed", String(sides[i] === from)));
    for (const view of [rear,top]) {
      view.arrows.setAttribute("transform", left ? "translate(0)" : "translate(292 0) scale(-1 1)");
      view.label.setAttribute("x", left ? 203 : 89);
    }
    rear.motion.textContent = "Roll " + other;
    rear.effect.textContent = "The " + from + " wing rises.";
    top.motion.textContent = "Yaw " + from;
    top.effect.textContent = "The tail moves " + other + ".";
  }
  header.append(...buttons);
  show("left");
  target.replaceChildren(root);
  return () => root.remove();
}
