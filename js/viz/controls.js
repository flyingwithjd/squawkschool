// Flight controls on their hinges. Drag the drawn yoke (turn = roll, pull/push = pitch) and press the rudder pedals (yaw);
// the 3D airplane moves its surfaces and responds gently about each axis. Secondary mode: trim and flaps.
import { drawYoke,drawPedals } from "./cockpit-inputs.js?v=026efb1c50";
import { frame, chips } from "./base.js?v=026efb1c50";
import { trimFlaps } from "./trimflaps.js?v=026efb1c50";
import { h, s, clamp, reduced } from "../core/util.js?v=026efb1c50";
// model signs: ail>0 = roll right; elev<0 = trailing edge up (nose up); rud>0 = right rudder; trim>0 = tab TE down (nose-up trim); steer>0 = nosewheel left
// Shared drag-and-spring behaviour for the drawn cockpit controls: drag moves them, release springs them back to neutral.
function springy(box, { get, set, fromDown, fromMove, keys }) {
  let drag = null, raf = 0, st0 = null;
  box.addEventListener("pointerdown", (e) => { if(drag!==null)return; e.stopPropagation(); drag = e.pointerId; box.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); st0 = { x: e.clientX, y: e.clientY, v: get() }; const v = fromDown && fromDown(e, st0); if (v) set(...v); });
  box.addEventListener("pointermove", (e) => { if (drag===e.pointerId) set(...fromMove(e, st0)); });
  const release = e => { if (drag!==e.pointerId) return; drag = null; if (reduced()) return set(0, 0); const v0 = get(), t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / 700), e = 1 - (1 - k) ** 3; set(v0[0] * (1 - e), v0[1] * (1 - e)); if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  box.addEventListener("pointerup", release); box.addEventListener("pointercancel", release); box.addEventListener("lostpointercapture", release);
  box.addEventListener("keydown", e=>{
    // Escape belongs to the enclosing question. Zero or space still centers
    // the control in both the lesson and the preview.
    if(e.key==="Escape" && box.closest("dialog")) return;
    const delta=keys[e.key];
    if(!delta && !["0"," ","Escape"].includes(e.key)) return;
    e.preventDefault();
    cancelAnimationFrame(raf);
    const v=get();
    if(delta) set(v[0]+delta[0],v[1]+delta[1]);
    else set(0,0);
  });
  return () => cancelAnimationFrame(raf);
}
const direction=(x,l,r)=>Math.abs(x)<.01?"centered":(x<0?l:r)+" "+Math.round(100*Math.abs(x))+"%";
// A 172 yoke seen from the left seat. Drag left/right to turn it (roll); drag down to pull it toward you (nose up), up to push it (nose down).
function yokeCtl(parent, { onmove }) {
  const box=h("div",{class:"pad pf-yoke",role:"slider",tabindex:"0","aria-valuemin":"-1","aria-valuemax":"1",
    "aria-label":"Yoke. Left and right arrows roll. Down pulls back for nose up. Up pushes for nose down. Zero centers."});
  const move=drawYoke(box);
  let x=0,y=0;
  function draw(){
    move(x,y);
    box.setAttribute("aria-valuenow",x.toFixed(2));
    box.setAttribute("aria-valuetext",direction(x,"left","right")+", "+direction(y,"pushed forward","pulled back"));
  }
  const set = (nx, ny) => { x = clamp(nx, -1, 1); y = clamp(ny, -1, 1); draw(); onmove(x, y); };
  const off = springy(box, { get: () => [x, y], set, fromMove: (e, s0) => { const r = box.getBoundingClientRect(); return [s0.v[0] + (e.clientX - s0.x) / (r.width * 0.42), s0.v[1] + (e.clientY - s0.y) / (r.height * 0.42)]; },
    keys: { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] } });
  parent.append(h("div", { class: "pf-item" }, box, h("span", { class: "pf-lab" }, "Yoke"))); draw(); return { set(...values){ off(); set(...values); }, destroy: off };
}
// Rudder pedals from the seat: press or drag toward a pedal to push it forward (the other comes back). Left pedal = left rudder.
function pedalsCtl(parent, { onmove }) {
  const box=h("div",{class:"pad pf-pedals",role:"slider",tabindex:"0","aria-valuemin":"-1","aria-valuemax":"1",
    "aria-label":"Rudder pedals. Use the left or right arrow to push that pedal. Zero centers."});
  const move=drawPedals(box);
  let x=0;
  function draw(){
    move(x);
    box.setAttribute("aria-valuenow",x.toFixed(2));
    box.setAttribute("aria-valuetext",direction(x,"left","right"));
  }
  const set = (nx) => { x = clamp(nx, -1, 1); draw(); onmove(x); };
  const at = (e) => { const r = box.getBoundingClientRect(); return [clamp((((e.clientX - r.left) / r.width) * 2 - 1) * 1.4, -1, 1), 0]; };
  const off = springy(box, { get: () => [x, 0], set: (a) => set(a), fromDown: at, fromMove: at, keys: { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0] } });
  parent.append(h("div", { class: "pf-item" }, box, h("span", { class: "pf-lab" }, "Rudder pedals"))); draw(); return { set(...values){ off(); set(...values); }, destroy: off };
}
// Vertical trim wheel, like the 172S: roll it forward (up) for nose down, back (down) for nose up. It stays where you leave it.
function trimWheel(parent, { onchange }) {
  const W = 64, H = 170, sx = 16, sw = 32, sy = 22, sh = H - 44;
  const box = h("div", { class: "pad trimwheel", role: "slider", tabindex: "0", "aria-label": "Trim wheel", "aria-orientation": "vertical", "aria-valuemin": "-1", "aria-valuemax": "1", "aria-valuenow": "0" });
  const sv = s("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: "100%" }, box);
  const txt = (y, t) => { const e = s("text", { x: W / 2, y, "text-anchor": "middle", fill: "#d3e4f6", "font-size": 10, "font-family": "IBM Plex Mono, monospace", "letter-spacing": ".08em" }, sv); e.textContent = t; };
  txt(12, "NOSE DN"); txt(H - 4, "NOSE UP");
  s("rect", { x: sx, y: sy, width: sw, height: sh, rx: 8, fill: "#18283a", stroke: "#66809c" }, sv);
  s("rect",{x:sx+3,y:sy+3,width:sw-6,height:sh-6,rx:6,fill:"#09111b"},sv);
  for(let i=-4;i<=4;i++){
    const y=H/2+i*(sh/2-8)/4;
    for(const x of [3,53])s("path",{d:`M${x} ${y}h8`,stroke:i?"#567594":"#d7e9fa","stroke-width":i?1:1.7},sv);
  }
  const clipId = "tw" + Math.random().toString(36).slice(2, 7); const cp = s("clipPath", { id: clipId }, sv); s("rect", { x: sx + 2, y: sy + 2, width: sw - 4, height: sh - 4, rx: 8 }, cp);
  const g = s("g", { "clip-path": `url(#${clipId})` }, sv); const ridges = [];
  for (let i = -1; i <= Math.ceil(126 / 9) + 1; i++) ridges.push(s("line", { x1: sx + 5, x2: sx + sw - 5, y1: 0, y2: 0, stroke: "#7690ad", "stroke-width": 2.1, "stroke-linecap":"round" }, g));
  const idx = s("line", { x1: sx - 6, x2: sx + sw + 6, y1: 0, y2: 0, stroke: "#ffad42", "stroke-width": 3, "stroke-linecap": "round" }, sv);
  let v = 0, drag = null, y0 = 0, v0 = 0, travel = 1;
  const draw = () => { const off = (((v * 60) % 9) + 9) % 9; ridges.forEach((r, i) => { const y = sy + (i - 1) * 9 + off; r.setAttribute("y1", y); r.setAttribute("y2", y); }); const iy = sy + sh / 2 + v * (sh / 2 - 8); idx.setAttribute("y1", iy); idx.setAttribute("y2", iy); box.setAttribute("aria-valuenow", v.toFixed(2));
    box.setAttribute("aria-valuetext", v ? Math.round(Math.abs(v)*100)+"% nose "+(v>0?"up":"down") : "Centered"); };
  const set = (nv) => { v = clamp(Math.round(nv * 20) / 20, -1, 1); draw(); onchange(v); };   // v>0 = rolled back (down) = nose-up trim (trim>0)
  box.addEventListener("pointerdown", (e) => { if(drag!==null)return; e.stopPropagation(); drag = e.pointerId; box.setPointerCapture(e.pointerId); y0 = e.clientY; v0 = v;
    // Use the rendered track length, including the SVG's letterboxing.
    const r=sv.getBoundingClientRect();
    travel=Math.max(1,(sh/2-8)*Math.min(r.width/W,r.height/H)); });
  box.addEventListener("pointermove", (e) => { if (drag === e.pointerId) set(v0 + (e.clientY - y0) / travel); });
  const end = e => { if (drag === e.pointerId) drag = null; };
  box.addEventListener("pointerup",end);
  box.addEventListener("pointercancel",end);
  box.addEventListener("lostpointercapture",end);
  box.addEventListener("keydown", (e) => { const m = { ArrowUp: -0.1, ArrowDown: 0.1 }[e.key]; if (m) { e.preventDefault(); set(v + m); } if (e.key === "0" || e.key === "Home") { e.preventDefault(); set(0); } });
  parent.append(box); draw(); return { set, box };
}

let tags3d, surfaceLabel;
function surfaceCues(stage,S,select){
  const tags=tags3d(stage);
  // From behind, the cabin can hide the nose. Compare the airplane's
  // projected axis with its original direction, not a scripted heading.
  const direction=s("g",{class:"pf-direction","stroke-linecap":"round"}, stage.querySelector(".t3-lines"));
  const reference=s("path",{stroke:"#93aec8","stroke-width":1.5,"stroke-dasharray":"3 5"},direction);
  const heading=s("path",{stroke:"var(--gold)","stroke-width":2,fill:"none"},direction);
  const axis=ft=>[S.CG.x+ft,S.CG.y,S.CG.z];
  const from=axis(10),to=axis(34);
  let compare=false;
  function nose(){
    // A turn of the View slider is a request to inspect the surfaces.
    // Only the rear view has a clear line of sight for this comparison.
    const opacity=compare ? clamp(1-Math.abs(S.viewTurn())/12,0,1) : 0;
    direction.style.opacity=opacity;
    if(!opacity)return;
    const a=S.project(from,false), b=S.project(to,false);
    const c=S.project(from), d=S.project(to);
    reference.setAttribute("d",`M${a.x} ${a.y}L${b.x} ${b.y}`);
    heading.setAttribute("transform",`translate(${d.x} ${d.y}) rotate(${Math.atan2(c.y-d.y,c.x-d.x)*180/Math.PI-90})`);
    heading.setAttribute("d",`M0 ${Math.hypot(c.x-d.x,c.y-d.y)}V1M-4 8L0 1L4 8`);
  }
  const mark=(key,at,x,y,idle,negative,positive,axis)=>({
    t:tags.add(idle,{dx:x,dy:y,tight:true,button:true}),project:surfaceLabel(S,key,at),idle,negative,positive,axis
  });
  const hints=[
    mark("aileronsL",[-3,6.97,-13.4],-12,-42,"Aileron","Left up","Left down","ail"),
    mark("aileronsR",[-3,6.97,13.4],12,-42,"","Right down","Right up","ail"),
    mark("elevatorSurf",[-17.55,4.62,-3.5],-11,36,"Elevator","Elevator up","Elevator down","elev"),
    mark("rudderSurf",[-18.77,7.55,0],14,-39,"Rudder","Rudder left","Rudder right","rud")
  ];
  const parts={ail:"ailerons",elev:"elevator",rud:"rudder"};
  const describe=part=>Object.values(parts).includes(part) ? {name:part,targets:[part]} : null;
  for(const {t,axis} of hints){
    S.pickDot(t.dot,parts[axis]);
    t.el.dataset.surface=parts[axis];
    t.el.onclick=()=>select(parts[axis]);
  }
  S.enablePicking({describe,pick:part=>{if(describe(part))select(part);}});
  S.previewButtons(stage,b=>describe(b.dataset.surface)?.targets,b=>describe(b.dataset.surface));
  // Reserve air above the highest wingtip and below the lowest tire.
  // At a side view the two ailerons can project onto almost the same
  // point. Split the labels horizontally, keeping each leader attached.
  const outline=[[.5,7.15,-18],[.5,7.15,18],[-17,9,0],[6,0,0],
    [-1,0,-4.1],[-1,0,4.1],[-17,4.6,5.7],[-17,4.6,-5.7]];
  S.setOverlay(()=>{
    const w=stage.clientWidth,h=stage.clientHeight;
    nose();
    const items=hints.map(({t,project})=>({t,q:project()}));
    const ys=outline.map(p=>S.project(p).y).concat(items.map(a=>a.q.y));
    function pair(a,b,y){
      if(a.q.x>b.q.x)[a,b]=[b,a];
      const padA=a.t.el.offsetWidth/2+16,padB=b.t.el.offsetWidth/2+16;
      let left=clamp(a.q.x-20,padA,w-padA),right=clamp(b.q.x+20,padB,w-padB);
      if(a.t.on&&b.t.on&&right-left<padA+padB){
        const mid=clamp((left+right)/2,padA*2,w-padB*2);
        left=mid-padA;
        right=mid+padB;
      }
      a.center={x:left,y}; b.center={x:right,y};
    }
    // Each pair already has its own horizontal clearance. A vertical
    // stack would push the second button over a wingtip in a steep bank.
    const top=Math.max(26,Math.min(...ys)-41);
    const bottom=Math.min(h-26,Math.max(...ys)+41);
    pair(items[0],items[1],top);
    pair(items[2],items[3],bottom);
    tags.place(items.slice(0,2),top-21,top+21);
    tags.place(items.slice(2),bottom-21,bottom+21);
  });
  return (st,active)=>{
    compare=active&&Math.abs(st.elev)<=.15;
    for(const {t,idle,negative,positive,axis} of hints){
      const v=st[axis];
      const moved=Math.abs(v)>.15;
      const label=moved?(v<0?negative:positive):idle;
      t.on=!!label;
      if(t.el.textContent!==label)t.el.textContent=label;
      t.el.classList.toggle("on",moved);
      t.el.setAttribute("aria-pressed",String(moved));
    }
  };
}
export async function mount(host, { mode = "primary", initial } = {}) {
  // Trim and flaps are a flat side section and need no 3D renderer.
  if (mode !== "primary") {
    const F = frame(host, { cls: "tall", corners: { tl: "Trim and flaps", tr: "PHAK 6 · POH 7" } });
    const off = trimFlaps({ ...F, chipsApi: (opts, val, fn, label) => chips(F.ctrl, opts, val, fn, { label }) }, { initial, wheel: (fn) => trimWheel(F.stage, { onchange: fn }) });
    return { destroy() { off(); F.destroy(); } };
  }
  const [{ planeStage }, labels] = await Promise.all([import("./planestage.js?v=026efb1c50"), import("./tags3d.js?v=026efb1c50")]);
  if (!host.isConnected) return null;
  ({ tags3d, surfaceLabel } = labels);
  const F = frame(host, { cls: "tall", corners: { tl: mode === "primary" ? "Primary flight controls" : "Trim and flaps", tr: mode === "primary" ? "Drag the yoke and pedals" : "PHAK 6 · POH 7" } });
  // Allow 30 ft of vertical travel at the pivot for a banked wingtip.
  // On a phone the wingspan sets the distance instead.
  const primaryView = { tg: [-1.9, 4.35, 0], az: 180, el: 20, d: 103, fov: 20, fitAll: true };
  const S = planeStage(F.stage, { view: mode === "primary" ? primaryView : "tailR", orbit: mode === "primary" });   // trim/flaps keeps its fixed close-ups of the tab and flap
  let st = { ail: 0, elev: 0, rud: 0 }, att = { pitch: 0, bank: 0, yaw: 0 };
  const cleanup = [];
  if (mode === "primary") {
    S.highlight([]);
    // title band above, the 3D view with the cockpit controls right beside it (below it on phones), words band under them
    F.root.classList.add("tf", "pf","pf-roll");
    const title = h("div", { class: "tf-title" }), chain = h("p", { class: "tf-chain", "aria-live": "polite" });
    const body = h("div", { class: "pf-body" }), col = h("div", { class: "pf-ctl" });
    F.root.insertBefore(title, F.stage); F.root.insertBefore(body, F.stage); body.append(col, F.stage); body.after(chain); if (S.viewCtl) F.stage.after(S.viewCtl.el);   // the View slider stays right under the picture (see .pf-body > .viewctl)
    const name=h("span",{}),yawLabel=h("span",{class:"tf-sub"});
    title.append(name,yawLabel);
    const cues=surfaceCues(F.stage,S,part=>{
      // Isolate a single input. The yoke and pedals use their normal
      // setters so every view, including the nose position, stays in sync.
      const center=(part==="ailerons"&&st.ail)||(part==="elevator"&&st.elev)||(part==="rudder"&&st.rud);
      yoke.set(!center&&part==="ailerons"?1:0,!center&&part==="elevator"?1:0);
      ped.set(!center&&part==="rudder"?1:0);
    });
    const yoke=yokeCtl(col,{onmove(x,y){st.ail=x;st.elev=-y;update();}});
    const ped=pedalsCtl(col,{onmove(x){st.rud=x;update();}});
    cleanup.push(yoke.destroy,ped.destroy);

    // A freeze-frame of the start of a roll. Show the initial yaw tendency
    // relative to the intended turn, not the heading in a sustained bank.
    // The gains exaggerate the motion. They aren't control travel ratios.
    const yaw=()=>16*(st.rud-st.ail*.5);
    const target=()=>({bank:st.ail*26,pitch:-st.elev*10,yaw:yaw()});
    const example=()=>st.elev===0&&st.ail===1&&st.rud===0?"roll":
      st.elev===0&&st.ail===1&&st.rud===.5?"balance":
      st.elev===0&&st.ail===0&&st.rud===0?"center":null;
    const presets=chips(F.ctrl,[["roll","Yoke only"],["balance","With rudder"],["center","Center"]],"center",key=>{
      yoke.set(key==="center"?0:1,0);
      ped.set(key==="balance" ? .5 : 0);
    },{label:"Compare a right roll"});
    title.after(F.ctrl);
    let lastFocus=null;
    function update(){
      const roll=Math.abs(st.ail)>.15,pitch=Math.abs(st.elev)>.15,rudder=Math.abs(st.rud)>.15;
      const right=st.ail>0,up=st.elev<0,turn=right?"right":"left",other=right?"left":"right";
      const nose=Math.abs(yaw())<1.1?"":yaw()>0?"right":"left";
      S.pose({ail:st.ail*28,elev:st.elev*28,rud:st.rud*28,steer:-st.rud*10});
      const big=roll?"Roll "+turn:pitch?"Pitch "+(up?"up":"down"):rudder?"Yaw "+nose:"Hands off";
      const sub=roll?(nose?"Yaw "+nose:"Yaw balanced"):pitch&&rudder?"Yaw "+nose:"";
      if(name.textContent!==big)name.textContent=big;
      if(yawLabel.textContent!==sub)yawLabel.textContent=sub;
      presets.set(example());

      const lines=[];
      if(roll)lines.push(right?"Right aileron up and left down.":"Left aileron up and right down.");
      if(pitch)lines.push(up?"Elevator up. Nose up.":"Elevator down. Nose down.");
      if(rudder)lines.push(st.rud>0?"Rudder right.":"Rudder left.");
      if(roll){
        if(!nose)lines.push("The rudder offsets the extra drag on the rising "+other+" wing.");
        else if(nose===other)lines.push("Extra drag on the rising "+other+" wing pulls the nose "+other+".");
        else lines.push("The pedal input outweighs the adverse yaw. The nose swings "+turn+".");
      }else if(rudder)lines.push("The nose swings "+nose+".");
      const words=lines.join(" ")||"Select a surface to see which control moves it. Compare a right roll with and without rudder. Watch the nose as the roll starts.";
      if(words!==chain.textContent)chain.textContent=words;
      const surfaces=[roll&&"ailerons",pitch&&"elevator",rudder&&"rudder"].filter(Boolean);
      const focus=surfaces.join();
      cues(st,surfaces.length);
      if(focus!==lastFocus){
        lastFocus=focus;
        S.focus(surfaces,155);
      }
      wake();
    }
    F.explain('From behind, the gold arrow shows where the nose points as a roll starts. The dashes mark the original direction. The rudder needed varies with airspeed and aileron movement. Drag the yoke left or right to roll, down to pull back or up to push forward. Press a pedal to yaw. You can also use the arrow keys and press 0 to center a control. <span class="src">PHAK 6 · Motion exaggerated</span>');
    // The same illustrative response at 30, 60 and 120 Hz. Stop drawing
    // after settling, including when a keyboard input remains selected.
    let running=false,last=0;
    const step=now=>{
      const dt=last?clamp((now-last)/1000,0,.1):1/60;
      last=now;
      const next=target();
      let moving=false;
      for(const key in att){
        const delta=next[key]-att[key];
        if(Math.abs(delta)<.085)att[key]=next[key];
        else {att[key]+=delta*(1-Math.exp(-dt*(key==="bank" ? 2.5 : 3.2)));moving=true;}
      }
      S.setAttitude(att);
      if(!moving){running=false;S.animate(null);}
    };
    function wake(){
      if(reduced()){
        if(running){running=false;S.animate(null);}
        Object.assign(att,target());
        S.setAttitude(att);
      }else if(!running){
        last=0;
        running=true;
        S.animate(step);
      }
    }
    if(initial?.preset==="roll")yoke.set(1,0);
    else update();
  }
  return { destroy() { cleanup.forEach((f) => f()); S.destroy(); F.destroy(); } };
}
