// GL4. Pinhole view from a level airplane flying north. Distances in NM,
// velocities in kt, no wind, constant tracks, same altitude. The targets
// are deliberately magnified so a closing target is visible on a phone.
import { h, s, reduced } from "../core/util.js?v=dacae2cad9";
import { frame, slider, showPlayback } from "./base.js?v=dacae2cad9";
import { ridges, flip, steel, edge, shadow } from "./drafting.js?v=dacae2cad9";
import { dot, path, line, group, many } from "./plot.js?v=dacae2cad9";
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
const tail=[
  [[0,.38,-3.6],[0,1.82,-5],[0,1.92,-5.58],[0,.3,-5.65]],
  [[-1.85,.46,-5.5],[-1.7,.45,-4.8],[0,.45,-4.38],[1.7,.45,-4.8],[1.85,.46,-5.5]]
];
const cabin=[
  [[-.58,.91,1],[.58,.91,1],[.6,.24,1.86],[.48,-.31,1.65],[0,-.48,1.8],[-.5,-.29,1.65],[-.6,.24,1.86]],
  ...[-1,1].map(d=>[[.56*d,.96,1.05],[.56*d,.96,-1],[.09*d,.52,-5.55],[.1*d,.24,-5.58],
    [.63*d,-.42,-.6],[.6*d,-.33,2.19],[.42*d,.08,2.6],[.57*d,.25,1.77]])
];
const details=[
  [[-5.5,.99,1],[-3,1,1.18],[3,1,1.18],[5.5,.99,1],[5.42,.85,-.45],[-5.42,.85,-.45]],
  ...[-1,1].flatMap(d=>[[[.46*d,-.23,.46],[3.33*d,1,.15]],[[.34*d,-.35,-.29],[1.21*d,-1.29,-.5]],
    [[1.21*d,-1.16,-.5],[1.21*d,-1.49,-.5]],[[0,.24,1.85],[.6*d,.24,1.85],[.6*d,.21,.24]]]),
  [[0,-.31,1.98],[0,-1.44,1.98]],
];
function aircraft(q) {
  const v = Math.hypot(q.vx,q.vz), sn = q.vx / v, cs = q.vz / v;
  // Project in real coordinates first. Enlarge the projected image around
  // the airplane reference point so apparent motion stays true, including
  // the stationary bearing as range decreases.
  const m=1/1852, zoom=17;
  const pt = ([right,up,nose]) => {
    const d = focal / (q.z + m*(cs*nose-sn*right));
    const u=300+d*(q.x+m*(cs*right+sn*nose));
    return [(q.cx+zoom*(u-q.cx)).toFixed(2),(132-zoom*d*up*m).toFixed(2)].join(",");
  };
  const layer=(parts,closed=true)=>parts.map((points,i)=>"M"+points.map(pt).join("L")+(closed||!i?"Z":"")).join("");
  const approaching=q.vz*q.z+q.vx*q.x<0;
  return approaching?[layer(tail),layer(cabin),layer(details,false)]:[layer(cabin),layer(details,false),layer(tail)];
}

function background(g) {
  // The eye stays fixed. Deliberately keep the skyline below the traffic.
  const pillar=path("M-300 -5H-276L-294 183Q-296 194 -277 201L-162 247L-300 245Z",steel,1,"#0a121e")+
    path("M-281 0L-298 184Q-300 198 -281 205L-201 239",edge,3)+
    path("M-300 226L-265 231 -182 268H-300Z",edge,2,"#1b3045");
  const dash=path("M-300 236Q-264 237 -218 247Q-99 234 0 236",steel,2)+
    path("M-216 249Q-120 239 0 241",edge,1)+
    path("M-285 242L-227 254 -201 252 -187 259Q-176 270 -185 303H-300Z",edge,1,shadow)+
    many(7,i=>line(-286+10*i,252+2*i,-290+10*i,273+1.3*i,"#24374c",3))+
    dot(-275,290,3,edge)+dot(-201,272,2.5,steel);
  g.innerHTML=path("M0 0H600V300H0Z","none",0,"#15273c")+
    `<g transform="translate(0 28) scale(1.6666667 1.2)">${ridges(187,65)}</g>`+
    group(pillar+flip(pillar),300,0)+
    path("M0 236Q36 237 82 247Q300 225 518 247Q564 237 600 236V300H0Z","none",0,face)+
    group(dash+flip(dash),300,0)+
    path("M248 300V255Q248 246 257 246H343Q352 246 352 255V300",steel,1.5,"#0b1522")+
    many(13,i=>line(258+7*i,258,258+7*i,258+(i%3?6:11),i===6?gold:steel,1.5))+
    path("M300 267L294 278H306Z",gold,1,gold)+line(300,269,300,295,gold,2);
  for (let i=-3;i<=3;i++) {
    const x=300+focal*Math.tan(i*Math.PI/18);
    s("path",{d:`M${x} 40v65m0 55v40`,stroke:"#7aa5c8","stroke-dasharray":"3 6",opacity:.4},g);
    s("text",{x,y:29,"font-size":20,"text-anchor":"middle",fill:"#aec5dc"},g).textContent=Math.abs(i*10)+"°";
  }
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
    const plane = s("g",{class:"sight-target",fill:face,stroke:ice,"stroke-width":1.54,"stroke-linejoin":"round","stroke-linecap":"round"},g);
    for(let i=0;i<3;i++)s("path",{},plane);
    const label = s("text",{y:81,"text-anchor":"middle","font-size":23,fill:ice,stroke:"#15273c","stroke-width":6,"paint-order":"stroke"},g);
    const range=s("text",{class:"sight-range",y:283,"text-anchor":"middle","font-size":21,fill:ice},g);
    return {trail,plane,label,range};
  });
  let scene=draft.scene??initial, t=draft.t??0, raf=0, pick=draft.pick??null;
  const controls = h("div",{class:"lookout-time"});
  const watch = h("button",{type:"button",class:"btn lookout-watch"}, "Play");
  const skip = h("button",{type:"button",class:"btn lookout-step",onclick:()=>{
    pause();
    showPlayback(F.stage);
    t=t===end?0:Math.min(end, Math.round(t*10)/10+5);
    draw();
  }}, "+5 s");
  const bar = slider(controls, {label:"Time",value:0,min:0,max:end,step:.1,fmt:v=>v.toFixed(1)+" s",
    oninput:v=>{pause(); t=v; draw();}});
  const next = h("button",{type:"button",class:"btn ghost",onclick:()=>{
    pause(); scene=(scene+1)%cases.length; t=0; pick=null; draw(); update();
  }},"New view");
  controls.prepend(watch,skip);
  const guesses = h("div",{class:"btns",role:"group","aria-label":"Which traffic stays on one bearing?"});
  const idle = () => t===end ? "Replay" : "Play";
  const choices = sides.map(side=>h("button",{class:"chip",type:"button",onclick:()=>{
    pause(); t=end; pick=side; draw(); update();
  }},name(side)));
  guesses.append(...choices,next);
  F.ctrl.append(controls,guesses);
  F.explainEl.setAttribute("aria-live","polite");

  function draw() {
    bar.set(t,false);
    const lines = sides.map((side,i)=>{
      const q=relative(scene,side,t), start=relative(scene,side,0), x0=start.cx;
      const {plane, trail, label, range} = markers[i];
      const color = pick && side===cases[scene][0] ? gold : ice;
      const deg = Math.abs(q.bearing).toFixed(1);
      aircraft(q).forEach((d,index)=>plane.children[index].setAttribute("d",d));
      plane.setAttribute("stroke",color);
      trail.setAttribute("d", `M${x0} 94v75M${x0} 132H${q.cx}`);
      // Keep the first scan unassisted. Once the pilot answers, connect
      // the change in size to actual remaining range on either side.
      range.setAttribute("x",300+side*118);
      range.setAttribute("fill",color);
      range.textContent=pick?`${side<0?"L":"R"} ${q.distance.toFixed(2)} NM`:"";
      label.setAttribute("x",q.cx);
      label.setAttribute("fill",color);
      label.textContent = (side===-1?"L ":"R ")+deg+"°";
      // Give the same bearing and apparent-size clues in text. Hold
      // the actual ranges back until the student picks a side.
      const size=(start.distance/q.distance).toFixed(1);
      const cue=pick?`${q.distance.toFixed(2)} nautical miles away`:
        t===0?"starting size":`about ${size} times its initial size`;
      return `${name(side)} traffic ${deg} degrees from the nose, ${cue}`;
    });
    const alt = lines.join(". ");
    g.setAttribute("aria-label",alt);
    bar.input.setAttribute("aria-valuetext",t.toFixed(1)+" seconds. "+alt);
    if (!raf) watch.textContent = idle();
    skip.textContent = t===end ? "Reset" : "+5 s";
  }
  function pause() {
    cancelAnimationFrame(raf); raf=0;
    watch.textContent = idle();
  }
  function update() {
    const steady = cases[scene][0];
    choices.forEach((b,i)=>b.setAttribute("aria-pressed",String(sides[i]===pick)));
    if (!pick) {
      F.explain((reduced() ? "Use +5 s or drag through 20 seconds." : "Use +5 s for a step or Play for a 5× replay.")+" The dashed marks show where each airplane started. Both are level at your altitude. Pick a side to reveal the distances.");
      return;
    }
    const first = relative(scene,steady,0), last = relative(scene,steady,end);
    F.explain(`<strong>${pick===steady ? "Yes. " : "Look again. "}Watch the ${name(steady).toLowerCase()} airplane.</strong> Its bearing stays ${Math.abs(first.bearing).toFixed(0)}° off the nose while range drops from ${first.distance.toFixed(1)} to ${last.distance.toFixed(1)} NM. That’s an urgent collision warning. Replay and compare the distances below the windshield. In flight, take prompt action to stay well clear and keep scanning. A changing bearing alone never guarantees clearance. <span class="src">AIM 8-1-8 · AC 90-48E</span>`);
  }
  watch.onclick = () => {
    if (raf) { pause(); return; }
    if (reduced()) return;
    showPlayback(F.stage);
    if (t===end) t=0;
    // Four seconds for the full replay. Skip or drag to pause at any point.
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
  observer.observe(F.stage);
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const change=()=>{pause();update();};
  motion.addEventListener("change",change);
  draw(); update();
  return {destroy(){
    observer.disconnect();
    motion.removeEventListener("change",change);
    pause();
    Object.assign(draft,{scene,t,pick});
    F.destroy();
  }};
}
