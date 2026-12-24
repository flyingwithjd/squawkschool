import { partButtons } from "./part-preview.js?v=d1044e3f4b";
// The four forces in 3D on the 172 (GL1 "aero", GL3) as a scripted, step-by-step animation (PHAK Ch 5).
// Each first/then combination plays 3-4 captioned phases from steady cruise, with every arrow, the airspeed and the
// attitude easing smoothly between phases, then holds the end state (static scene, no frames while idle).
//  - Add power, hold altitude: thrust > drag, the airplane speeds up; parasite drag grows with speed until drag equals
//    thrust again at a higher speed. You lower the nose (trim) so lift stays equal to weight. Thrust and drag end LARGER.
//  - Add power, hands off: the extra speed makes extra lift, the nose rises and it settles into a climb at about the
//    original airspeed. Drag is back to about its old value; the extra thrust balances the part of weight that now acts
//    back along the climb path.
//  - Reduce power: the mirror image (hold altitude: slower, nose higher, thrust and drag SMALLER; hands off: descent at
//    about the same speed, part of weight now pulls forward along the path).
//  - Pitch up, no power change: angle of attack and lift rise, it climbs and airspeed bleeds off to a slower climb.
// Thrust acts along the propeller shaft (turns with the airplane); lift is perpendicular and drag parallel to the flight
// path; weight is always straight down. Pair the projected arrows with
// cruise reference ticks in the meters. Each force has its own scale.
import { frame, chips } from "./base.js?v=d1044e3f4b";
import { h, s as svg, reduced } from "../core/util.js?v=d1044e3f4b";
import { planeStage } from "./planestage.js?v=d1044e3f4b";
import { tags3d } from "./tags3d.js?v=d1044e3f4b";
import { INFO } from "./forces.js?v=d1044e3f4b";
const D2R = Math.PI / 180, V0 = 105, LENGTH = 5.6;
// Force origin in airplane coordinates (feet), label offset in screen pixels.
// The drag vector clears the upper edge of the tailcone.
const BASE = {
  lift: [[-0.9,7.5,0], 0,-13],
  weight: [[-1.2,2.6,0], 0,13],
  thrust: [[7.05,4.15,0], -7,-24],
  drag: [[-4.1,7,0], 9,-22]
};
const ST = { T: 1, D: 1, L: 1, V: V0, P: 0, G: 0, C: 0 };   // P pitch attitude (deg), G flight-path angle (deg), C the part of weight along the path (+ back in a climb)
// Each phase: [title, plain-language line, duration ms, target values]. Phase 0 is the steady start.
const START = ["Level cruise", "Thrust balances drag. Lift balances weight. Watch which pair changes first.", 1100, {}];
const SCRIPT = {
  steady: [["Straight and level", "At constant speed, lift balances weight and thrust balances drag. Select any force to see what it does.", 1, {}]],
  "power-hold": [START,
    ["Thrust increases", "Thrust increases first. The airplane starts speeding up.", 1800, { T: 1.4 }],
    ["Thrust exceeds drag", "The airplane accelerates. To stay level you ease the nose down and trim.", 2600, { V: 114, D: 1.18, P: -1.6 }],
    ["Drag grows with speed", "As airspeed rises, parasite drag grows. Total drag catches up with thrust.", 2600, { V: 120, D: 1.4, P: -2.6 }],
    ["New balance at a higher speed", "Thrust = drag again, both larger than before. Lift still equals weight.", 1400, {}]],
  "power-hands": [START,
    ["Thrust increases", "Thrust rises first. In this example, the airplane keeps the same trim setting.", 1800, { T: 1.4 }],
    ["Speed builds, lift grows", "The airplane accelerates. Lift briefly exceeds weight.", 2400, { V: 112, D: 1.14, L: 1.12, P: 3, G: 1.5, C: 0.1 }],
    ["The nose rises into a climb", "The flight path curves up. Speed drops back toward its starting value.", 2600, { V: 106, D: 1.02, L: 1.02, P: 6, G: 6, C: 0.38 }],
    ["Steady climb, same speed", "Thrust balances drag plus the part of weight pulling back along the flight path.", 1600, { V: 105, D: 1, L: Math.cos(6*D2R), C: 0.4 }]],
  "idle-hold": [START,
    ["Thrust decreases", "Thrust drops first. The airplane starts slowing down.", 1800, { T: 0.65 }],
    ["Drag exceeds thrust", "The airplane slows. To stay level you raise the nose and trim.", 2600, { V: 95, D: 0.83, P: 2.2 }],
    ["Drag shrinks with speed", "In this speed range, parasite drag falls enough for total drag to match the reduced thrust.", 2600, { V: 88, D: 0.65, P: 3.6 }],
    ["New balance at a lower speed", "Thrust = drag again, both smaller than before. Lift still equals weight.", 1400, {}]],
  "idle-hands": [START,
    ["Thrust decreases", "Thrust drops before drag has time to change.", 1800, { T: 0.65 }],
    ["Speed and lift fall", "The airplane slows. Lift briefly falls below weight.", 2400, { V: 98, D: 0.9, L: 0.9, P: -2.5, G: -1.5, C: -0.08 }],
    ["The nose drops into a descent", "The flight path curves down. Airspeed builds again.", 2600, { V: 104, D: 0.98, L: 0.98, P: -5, G: -5, C: -0.32 }],
    ["Steady descent, same speed", "Thrust and the forward component of weight together balance drag.", 1600, { V: 105, D: 1, L: Math.cos(5*D2R), C: -0.35 }]],
  slow: [START,
    ["The angle of attack increases", "Power stays constant. Lift briefly exceeds weight as the nose rises.", 1800, { P: 7, L: 1.22, D: 1.08, G: 1, C: 0.02 }],
    ["Climbing, airspeed bleeds off", "With power fixed, climbing and extra drag cost airspeed.", 2600, { V: 90, P: 9, G: 4, L: 1.06, D: 1.0, C: 0.08 }],
    ["Slower climb, new balance", "Thrust now balances drag plus the part of weight acting back along the flight path.", 2400, { V: 80, P: 9.5, G: 4, L: 1, D: 0.88, C: 0.12 }]],
};
const EXPLAIN = {
  steady: "Compare each arrow with its own starting length. Lift and weight are normally much larger than thrust and drag in cruise. The arrows show relative change.",
  "power-hold": "At the higher airspeed, the wing needs less angle of attack to produce the same lift. Compare the pitch attitude with the start of the demonstration.",
  "power-hands": "The airplane was trimmed for level cruise. In this example it settles into a climb near its original airspeed. The dashed segment shows the part of weight pulling back along the flight path.",
  "idle-hold": "Lower airspeed requires a higher angle of attack to keep lift equal to weight. Watch the nose rise as the airplane slows.",
  "idle-hands": "In this example the airplane settles into a descent near its original trimmed airspeed. The dashed segment shows the part of weight pulling forward along the flight path.",
  slow: "Here the airplane trades airspeed for altitude. Raising the nose farther could take the wing past its critical angle of attack and cause a stall."
};
const ease = k => k*k*(3-2*k);

// Project the same endpoints as the 3D model. A light open head stays
// readable at phone sizes without obscuring the landing gear or the tail.
function vector(layer, name) {
  const path = svg("path", {"data-vector":name}, layer);
  return (a,b,tone) => {
    if (!b) { path.removeAttribute("d"); return; }
    const dx = b.x-a.x, dy = b.y-a.y, length = Math.hypot(dx,dy);
    const size = Math.min(12, length*.28);
    path.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${Math.atan2(dy,dx)/D2R})`);
    const head = name === "component" ? "" : `M${length-size} ${-size*.52}L${length} 0l${-size} ${size*.52}`;
    path.setAttribute("d", `M0 0H${length}` + head);
    path.setAttribute("class", tone);
  };
}

// Position in a scenario from elapsed time, also used to review one
// change at a time without having to catch a moving frame.
function at(script, ms) {
  let start = ST;
  for (const [i, [title,line,duration,change]] of script.entries()) {
    const end = {...start,...change};
    if (ms < duration || i === script.length - 1) {
      const k = ease(Math.min(1,Math.max(0,ms/duration)));
      const state = {};
      for (const name in end) state[name] = start[name] + (end[name]-start[name])*k;
      return {i, title, line, state};
    }
    ms -= duration;
    start = end;
  }
}
function meter(key) {
  const ink = h("i");
  const el = h("div", {class:"f3-bar"}, h("span",{},INFO[key][0]), h("b",{},ink, h("em")));
  return {el, update(value, active) {
    ink.style.transform = "scaleX(" + value / 1.6 + ")";
    el.classList.toggle("win",active);
  }};
}

export function mount(host, {draft = {}} = {}) {
  const F = frame(host, {cls:"forces3d capin",heading:true,corners:{tl:"Four forces",tr:"Not to scale"}});
  F.root.querySelector(".caption").remove();
  const S = planeStage(F.stage, {view:{tg:[-2,5,0], az:-83, el:10, d:37.5, fitAll:true},maxFps:30});
  const speed = h("b"), trend = h("em");
  F.root.querySelector(".viz-heading .tr").before(h("div", {class:"f3-asi"}, h("span",{},"Airspeed"),speed,trend));
  let {st="steady",path="hold",sel=null} = draft;
  let preview = null, paused = null, start = 0, key, script, duration, phase = -1;
  const now = () => Math.min(duration, paused ?? Math.max(0, performance.now()-start));
  const layer = svg("svg", {class:"f3-vectors","aria-hidden":"true"},F.stage);
  const labels = tags3d(F.stage), arrows = {}, tag = {};
  const controls = new AbortController();
  for (const [name, [,dx,dy]] of Object.entries(BASE)) {
    arrows[name] = vector(layer,name);
    const label = tag[name] = labels.add(INFO[name][0], {cls:"pick",dx,dy});
    const el = label.el;
    el.setAttribute("role","button");
    el.tabIndex = 0;
    el.dataset.force = name;
    const select = () => {
      // Give the student time to inspect the force without the next
      // animation phase immediately replacing its explanation.
      paused = now();
      sel = sel === name ? null : name;
      update();
    };
    el.addEventListener("click",select);
    el.addEventListener("keydown",e=>{
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) select();
      }
    });
  }
  const component = vector(layer,"component");
  partButtons(F.stage,b=>b.dataset.force?[b.dataset.force]:null,keys=>{
    preview = keys[0] || null;
    S.kick();
  },controls.signal);
  F.on(()=>controls.abort());

  chips(F.ctrl,[["steady","Steady"],["power","Add power"],["idle","Reduce power"],["slow","Pitch up"]],st,
    v=>{st=v; play();},{label:"Flight condition"});
  const thenLabel = h("span",{class:"label"});
  const then = h("div",{class:"f3-then"}, thenLabel);
  F.ctrl.append(then);
  const responses = chips(then,[["hold","Hold altitude"],["hands","Hands off"]],path,v=>{
    path=v;
    if (st === "power" || st === "idle") play();
  },{label:"Response to a power change"});

  const prev = h("button",{class:"chip",type:"button","aria-label":"Previous step",onclick:()=>seek(-1)},"←");
  const next = h("button",{class:"chip",type:"button","aria-label":"Next step",onclick:()=>seek(1)},"→");
  const replay = h("button",{class:"chip f3-replay",type:"button"});
  const stepN = h("span",{class:"f3-n label"}), progress = h("i");
  const stepT = h("b"), stepX = h("p");
  const transport = h("div",{class:"f3-sh"},stepN,prev,replay,next);
  const step = h("div",{class:"f3-step"}, transport, h("div",{class:"f3-prog"},progress),
    h("div",{"aria-live":"polite","aria-atomic":"true"},stepT,stepX));
  F.ctrl.append(step);

  const meters = {}, bars = h("div",{class:"viz-key f3-bars"});
  for (const name of ["thrust","lift","drag","weight"]) {
    meters[name] = meter(name);
    bars.append(meters[name].el);
  }
  bars.append(h("small",{},"Vertical marks show the starting values."));
  F.stage.after(bars);

  function update() {
    F.root.dataset.reading = sel || "";
    F.explain(EXPLAIN[key] + ' <span class="src">PHAK 5</span>');
    phase = -1;
    S.kick();
  }
  function play(restore = false) {
    key = st === "power" || st === "idle" ? st + "-" + path : st;
    script = SCRIPT[key];
    duration = script.reduce((sum,p)=>sum+p[2],0);
    if (!restore) sel = null;
    start = performance.now();
    paused = (restore ? draft.elapsed : null) ?? (st === "steady" || reduced() ? duration : null);
    transport.hidden = st === "steady";
    const changingPower = st === "power" || st === "idle";
    thenLabel.textContent = changingPower ? "With a power change" : "Add or reduce power first";
    then.classList.toggle("standby", !changingPower);
    responses.enable(changingPower ? ["hold","hands"] : []);
    update();
  }
  function seek(delta) {
    const pos = at(script,now()).i;
    const index = Math.min(script.length-1,Math.max(0,pos+delta));
    // Show each change at its endpoint rather than the preceding pose.
    paused = index === 0 ? 0 : script.slice(0,index+1).reduce((sum,p)=>sum+p[2],0) - (index< script.length-1 ? .01 : 0);
    sel = null;
    update();
  }
  replay.onclick = () => {
    const ms = now();
    if (ms >= duration) {
      paused = reduced() ? 0 : null;
      start = performance.now();
    } else if (paused === null) {
      paused = ms;
    } else {
      paused = null;
      start = performance.now()-ms;
    }
    sel = null;
    update();
  };

  function describe({i,title,line}, done) {
    if (phase === i && !done) return;
    const n = script.length-1;
    const show = (el,text) => { if (el.textContent !== text) el.textContent=text; };
    show(stepN,i===0?"Start":i+" / "+n);
    show(stepT,sel?INFO[sel][0]:title);
    show(stepX,sel?INFO[sel][1]:line);
    show(replay,done?"↻ Replay":paused===null?"Pause":"Play");
    prev.disabled = i===0;
    next.disabled = i===n;
    phase = i;
  }

  S.animate(()=>{
    const ms = now(), frame = at(script,ms), done = ms >= duration;
    const {T,D,L,P,G,C,V} = frame.state;
    S.setAttitude({pitch:P,bank:0,yaw:0});
    const angle = {thrust:0, lift:90+G-P, drag:180+G-P, weight:-90-P};
    const value = {thrust:T,drag:D,lift:L,weight:1};
    const win = {thrust:T>D+C+.06,drag:D+C>T+.06,lift:L>1.04,weight:L<.96};
    const items = [];
    const extend = (p,length,degrees) => {
      const d = degrees*D2R;
      return [p[0]+Math.cos(d)*length, p[1]+Math.sin(d)*length, 0];
    };
    // Project all points before writing labels, to share one layout read.
    for (const [name,[origin]] of Object.entries(BASE)) {
      const end = extend(origin,LENGTH*value[name],angle[name]);
      const tip = S.project(end);
      const active = sel ? name === sel : win[name], over = name === preview;
      const tone = active ? "on" : over ? "preview" : preview || sel ? "dimmed" : "";
      arrows[name](S.project(origin),tip,tone);
      tag[name].el.classList.toggle("on",active);
      tag[name].el.classList.toggle("preview",over && !active);
      tag[name].el.setAttribute("aria-pressed",String(sel===name));
      tag[name].ln.setAttribute("class",tone);
      items.push({t:tag[name],q:tip});
      meters[name].update(value[name],active);
      if (Math.abs(C)>.03 && name===(C>0?"drag":"thrust")) {
        const q = S.project(extend(end,LENGTH*Math.abs(C),G-P+(C>0?180:0)));
        component(tip,q,"component");
      }
    }
    if (Math.abs(C)<=.03) component();
    labels.place(items,6);
    const kt = Math.round(V)+" kt", state = G>1?"Climbing":G< -1?"Descending":"Level";
    if (speed.textContent!==kt) speed.textContent=kt;
    if (trend.textContent!==state) trend.textContent=state;
    describe(frame,done);
    progress.style.transform = "scaleX(" + ms/duration + ")";
    Object.assign(F.root.dataset,{v:String(Math.round(V)),thrust:T.toFixed(2),drag:D.toFixed(2),lift:L.toFixed(2),
      weight:"1.00",pitch:P.toFixed(1),mode:st,path,phase:String(frame.i),
      busy:paused===null&&!done?"1":"0",settled:done?"1":"0"});
    return paused === null && !done;
  },{idle:true});
  play(true);
  if (Number.isFinite(draft.turn)) S.viewCtl?.set(draft.turn,true);
  return {destroy(){
    Object.assign(draft,{st,path,sel,turn:S.viewTurn(),elapsed:now()});
    S.destroy();
    F.destroy();
  }};
}
