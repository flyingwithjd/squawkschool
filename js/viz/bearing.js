// GL4. Pinhole view from a level airplane flying north. Distances in NM,
// velocities in kt, no wind, constant tracks, same altitude. The targets
// are deliberately magnified so a closing target is visible on a phone.
import { h, s, reduced } from "../core/util.js?v=c7741bf882";
import { frame, slider } from "./base.js?v=c7741bf882";
const own = 96, end = 20, focal = 383;
const face = "#0a1422", ice = "#daebfa", gold = "#ffbb49";
const cases = [
  // side on a steady bearing, starting bearing, time to intersection, other track
  [-1, 17, 29, 54, 75],
  [ 1, 20, 31, 42, 69],
  [ 1, 14, 28, 46, 91],
  [-1, 19, 32, 50, 82],
];
export function relative(i, side, seconds) {
  const [steady, angle, meet, cross, forward] = cases[i];
  const start = 1.5, lateral = side * start * Math.tan(angle * Math.PI / 180);
  const vx = side===steady ? -lateral * 3600 / meet : side * cross;
  const vz = side===steady ? own - start * 3600 / meet : forward;
  const x = lateral + vx * seconds / 3600, z = start + (vz - own) * seconds / 3600;
  return {x, z, vx, vz, bearing: Math.atan2(x,z)*180/Math.PI, distance: Math.hypot(x,z), cx:300 + focal*x/z};
}

// Planes in local coordinates (m). Project the wings, high cabin, fuselage,
// struts, tail and wheels separately so aspect changes with the sight line.
const paths = [
  [[-5.5,1,1],[-5.5,1,-.3],[-3,.96,-.6],[3,.96,-.6],[5.5,1,-.3],[5.5,1,1],[3,1,1.2],[-3,1,1.2]],
  [[0,.2,2.65],[-.5,.42,1.85],[-.59,1,.74],[-.57,.9,-.83],[-.14,.55,-5.6],[.15,.25,-5.6],[.62,-.35,.9],[.34,-.24,2.1]],
  [[0,.2,2.65],[.5,.42,1.85],[.59,1,.74],[.57,.9,-.83],[.14,.55,-5.6],[-.15,.25,-5.6],[-.62,-.35,.9],[-.34,-.24,2.1]],
  [[0,.45,-3.45],[0,1.85,-5.1],[0,1.9,-5.64],[0,.36,-5.7]],
  [[-1.7,.4,-5.45],[-1.62,.4,-4.8],[0,.4,-4.4],[1.62,.4,-4.8],[1.7,.4,-5.45]],
  ...[-1,1].flatMap(d=>[[[.42*d,-.19,.5],[3.3*d,1,.15]],[[.28*d,-.27,.4],[1.1*d,-1,.32],[1.1*d,-1.42,.32]]]),
  [[0,0,2],[0,-1.4,2]],
];
function aircraft(q) {
  const v = Math.hypot(q.vx,q.vz), sn = q.vx / v, cs = q.vz / v;
  const m = 10/1852; // ten times life size
  const pt = ([right,up,nose]) => {
    const d = focal / (q.z + m*(cs*nose-sn*right));
    return [(300 + d*(q.x+m*(cs*right+sn*nose))).toFixed(2),(132-d*up*m).toFixed(2)].join(",");
  };
  return paths.map((points,i)=>"M"+points.map(pt).join("L")+(i<5?"Z":"")).join("");
}

function background(g) {
  // Angular marks give a fixed reference. Leave the horizon clear for the planes.
  s("rect",{width:600,height:300,fill:"#16293f"},g);
  for (let i=-3;i<=3;i++) {
    const x=300+focal*Math.tan(i*Math.PI/18);
    s("path",{d:`M${x} 44v66m0 45v70`,stroke:"#7aa5c8","stroke-dasharray":"3 6",opacity:.47},g);
    s("text",{x,y:32,"font-size":20,"text-anchor":"middle",fill:"#becfe2"},g).textContent=i ? Math.abs(i*10)+"°" : "0°";
  }
  for (let j=0;j<3;j++){
    const ridge = Array.from({length:49},(_,i)=>[i*12.5,179+j*30+9*Math.sin(.25*i+2*j)+4*Math.cos(i+3*j)+2*Math.sin(i*3+j)]);
    s("path",{d:"M"+ridge.join("L")+"V300H0Z",fill:["#182638","#121d2c",face][j],stroke:"#344d64"},g);
    ridge.filter((_,i)=>i%2===0).forEach(([x,y])=>s("path",{d:`M${x} ${y}L${300+(x-300)*1.8} 300`,stroke:"#263d52"},g));
  }
  s("path",{d:"M0 300V223L85 261Q300 242 515 261L600 223V300Z",fill:"#09111d",stroke:"#506780","stroke-width":2},g);
  s("path",{d:"M258 285h84m-42-7v14",stroke:gold,"stroke-width":2},g);
}


export function mount(host,{initial=0,draft={}}={}) {
  const F = frame(host, {cls:"capin lookout",heading:true,corners:{tl:"Windshield view",tr:"Traffic enlarged"}});
  const prompt = h("p", {class:"chart-task"}, "Which airplane grows larger while staying in the same spot?");
  F.stage.before(prompt);
  const g = s("svg", {viewBox:"0 0 600 300",role:"img",class:"full"});
  F.stage.append(g);
  background(g);
  const sides = [-1,1];
  const name = side => side === -1 ? "Left" : "Right";
  const markers = sides.map(()=>{
    const trail = s("path",{stroke:"#94c2eb","stroke-width":2,"stroke-dasharray":"5 6"},g);
    const plane = s("path",{fill:face,stroke:ice,"stroke-width":1.9,"stroke-linejoin":"round"},g);
    const label = s("text",{y:83,"text-anchor":"middle","font-size":23,fill:ice},g);
    return {trail,plane,label};
  });
  let scene=draft.scene??initial, t=draft.t??0, raf=0, pick=draft.pick??null;
  const controls = h("div",{class:"lookout-time"});
  const watch = h("button",{type:"button",class:"btn"}, "Play");
  const bar = slider(controls, {label:"Time",value:0,min:0,max:end,step:.1,fmt:v=>v.toFixed(1)+" s",
    oninput:v=>{pause(); t=v; draw();}});
  const next = h("button",{type:"button",class:"btn ghost",onclick:()=>{
    pause(); scene=(scene+1)%cases.length; t=0; pick=null; draw(); update();
  }},"New view");
  controls.prepend(watch);
  const guesses = h("div",{class:"btns",role:"group","aria-label":"Which traffic stays on one bearing?"});
  const idle = () => reduced() ? (t===end ? "Reset" : "+5 s") : (t===end ? "Replay" : "Play");
  const choices = sides.map(side=>h("button",{class:"chip",type:"button",onclick:()=>{
    pause(); t=end; pick=side; draw(); update();
  }},name(side)));
  guesses.append(...choices,next);
  F.ctrl.append(controls,guesses);
  F.explainEl.setAttribute("aria-live","polite");

  function draw() {
    bar.set(t,false);
    const lines = sides.map((side,i)=>{
      const q=relative(scene,side,t), x0=relative(scene,side,0).cx;
      const {plane, trail, label} = markers[i];
      const color = pick && side===cases[scene][0] ? gold : ice;
      const deg = Math.abs(q.bearing).toFixed(1);
      plane.setAttribute("d",aircraft(q));
      plane.setAttribute("stroke",color);
      trail.setAttribute("d", `M${x0} 108v43M${x0} 130H${q.cx}`);
      label.setAttribute("x",q.cx);
      label.setAttribute("fill",color);
      label.textContent = (side===-1?"L ":"R ")+deg+"°";
      return `${name(side)} traffic ${deg} degrees from the nose, ${q.distance.toFixed(2)} nautical miles away`;
    });
    const alt = lines.join(". ");
    g.setAttribute("aria-label",alt);
    bar.input.setAttribute("aria-valuetext",t.toFixed(1)+" seconds. "+alt);
    if (!raf) watch.textContent = idle();
  }
  function pause() {
    cancelAnimationFrame(raf); raf=0;
    watch.textContent = idle();
  }
  function update() {
    const steady = cases[scene][0];
    choices.forEach((b,i)=>b.setAttribute("aria-pressed",String(sides[i]===pick)));
    if (!pick) {
      F.explain((reduced() ? "Use +5 s or drag through 20 seconds." : "Drag through 20 seconds or play the 5× replay.")+" The dashed marks show where each airplane started. Both are level at your altitude. Try either side without affecting your score.");
      return;
    }
    const first = relative(scene,steady,0), last = relative(scene,steady,end);
    F.explain(`<strong>${pick===steady ? "Yes. " : "Look again. "}Watch the ${name(steady).toLowerCase()} airplane.</strong> Its bearing stays ${Math.abs(first.bearing).toFixed(0)}° off the nose while range drops from ${first.distance.toFixed(1)} to ${last.distance.toFixed(1)} NM. That’s an urgent collision warning. Take prompt action to stay well clear and keep scanning. A changing bearing alone never guarantees clearance. <span class="src">AIM 8-1-8 · AC 90-48E</span>`);
  }
  watch.onclick = () => {
    if (raf) { pause(); return; }
    if (t===end) { t=0; if(reduced()) { draw(); return; } }
    // Four seconds for the replay. Reduced motion users can step through
    // the same observations on demand with no automatic playback.
    if(reduced()) { t=Math.min(end,t+5); draw(); return; }
    const start=performance.now()-200*t;
    const step=now=>{
      t=Math.max(0,Math.min(end,(now-start)/200));
      if(t>=end) pause(); else raf=requestAnimationFrame(step);
      draw();
    };
    watch.textContent="Pause";
    raf=requestAnimationFrame(step);
  };
  const observer = new IntersectionObserver(([entry])=>{ if(!entry.isIntersecting) pause(); });
  observer.observe(F.root);
  draw(); update();
  return {destroy(){ observer.disconnect(); pause(); Object.assign(draft,{scene,t,pick}); F.destroy(); }};
}
