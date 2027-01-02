import {loop,showPlayback} from "./base.js?v=c2f8d58401";
import {h,clamp,reduced} from "../core/util.js?v=c2f8d58401";
export {skyhawk,airframe,worldPoint} from "./trainer-shape.js?v=c2f8d58401";

// Orthographic, in airplane axes. X forward, Y up, Z toward the right wing.
// Azimuth 0 looks back at the nose. Positive depth is closer to the viewer.
const rad = Math.PI/180;
export function projector(az,el,scale=1,cx=180,cy=125) {
  const c=Math.cos(az*rad),s=Math.sin(az*rad),u=Math.sin(el*rad),v=Math.cos(el*rad);
  return (x,y,z=0)=>{
    const d=x*c+z*s;
    return [cx+scale*(x*s-z*c),cy-scale*(y*v-d*u),y*u+d*v];
  };
}

const icons={
  Pause:"M5 3h3v14H5zM12 3h3v14h-3z",
  Play:"M5 2l12 8-12 8z",
  Replay:"M3 3v6h6L6.7 6.7a5 5 0 1 1-.9 5.8l-2.5 1a7.7 7.7 0 1 0 1.5-8.7z",
  Step:"M3 3l10 7L3 17zM14 3h2.5v14H14z"
};
function icon(el,name) {
  if(el.title===name) return;
  el.title=name;
  el.setAttribute("aria-label",name==="Step"?"Step forward":name);
  el.innerHTML=`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="${icons[name]}"/></svg>`;
}

// The 2D diagram always shares the same lesson state. Only the camera and
// playhead belong here. No simulation timers tick behind a closed lesson.
export function flightView(F,{diagram,views,duration=0,loop:repeat=true,start=0,render,onView,stops,phase}) {
  // Respond to deliberate choices only. Restoring a lesson or adjusting a
  // slider must not scroll the picture away from the learner's finger.
  F.ctrl.addEventListener("click",e=>{
    if(e.target.closest("button.chip"))showPlayback(F.stage);
  });
  const canvas=h("canvas",{class:"flight-scene",role:"img",tabindex:"0",title:"Drag to rotate or use the arrow keys"});
  const ctx=canvas.getContext("2d");
  if(!ctx) return {active:false,select(){},restart(){},draw(){},block(){},show(){},manual(){}};
  let index=0, [,az,el]=views[0], paused=reduced(), t=paused?start:0, active=true, blocked=false;
  // Reduced motion opens on a useful still. If the learner opts into
  // playback, show the whole maneuver unless they picked a specific frame.
  let preview=paused&&!repeat;
  let laps=0, rested=false;
  let initialized=false, accumulator=0, factor=2, drag, manual=false;
  const options=views.map(([label],i)=>h("button",{type:"button",onclick:()=>{select(i);showPlayback(F.stage)}},label));
  const flat=h("button",{type:"button",class:"flight-diagram",onclick:()=>{select(-1);showPlayback(F.stage)}},"Diagram");
  const nav=h("div",{class:"flight-cameras",role:"group","aria-label":"View"},options,flat);
  const heading=F.root.querySelector(".viz-heading .tr");
  const cue=h("span",{class:"flight-cue","aria-hidden":"true"},"Drag to rotate");
  heading?.before(cue);
  const play=h("button",{type:"button",onclick:()=>{
    if(t>=1||preview)t=0;
    laps=0;rested=false;
    preview=false;
    paused=!paused;
    if(!paused)showPlayback(F.stage);
    paint();sync();
  }});
  const seek=h("input",{type:"range",min:0,max:1000,step:1,value:t*1000,"aria-label":"Animation progress",
    oninput:()=>scrub(Number(seek.value)/1000)});
  const step=h("button",{type:"button",onclick:()=>{
    const frames=stops?.();
    scrub(t>=1?0:frames?frames.find(v=>v>t)??1:Math.min(1,t+.05));
    showPlayback(F.stage);
  }});
  icon(step,"Step");
  const timeline=h("div",{class:"flight-timeline"},play,seek,step);
  const hint=h("div",{class:"flight-hint",hidden:true});
  const strip=h("div",{class:"flight-strip"},nav,duration?timeline:null,hint);
  F.stage.append(canvas);
  // Allow frame() to arrange the side-by-side layout before inserting.
  queueMicrotask(()=>F.stage.after(strip));
  function paint(){
    if(!active || !initialized) return;
    ctx.save();
    ctx.setTransform(factor,0,0,factor,0,0);
    ctx.clearRect(0,0,360,250);
    ctx.beginPath();
    for(let i=0;i<360;i+=24){ctx.moveTo(i+12,0);ctx.lineTo(i+12,250)}
    for(let i=5;i<250;i+=24){ctx.moveTo(0,i);ctx.lineTo(360,i)}
    ctx.lineWidth=.55;
    ctx.strokeStyle="#263f584d";
    ctx.stroke();
    ctx.lineJoin="round";ctx.lineCap="round";
    render(ctx,{az,el,t});
    ctx.restore();
    if(duration) {
      const value=Math.round(1000*t);
      seek.value=value;
      const label=phase?.(t);
      seek.setAttribute("aria-valuetext",Math.round(t*100)+"%"+(label?" · "+label:""));
    }
  }
  const driver=duration?loop(F,(_,delta)=>{
    accumulator+=delta;
    if(accumulator<31)return;
    const before=t;
    t+=accumulator/1000/duration;
    accumulator=0;
    if(t>=1){
      if(repeat){t%=1;laps++;}
      else { t=1;paused=true;sync(); }
    }
    // Repeating maneuvers play for about 15 seconds, then rest on their still frame.
    if(repeat&&laps*duration>=15&&(before<start||before>t)&&t>=start){t=start;paused=rested=true;laps=0;sync();}
    paint();
  },{always:true,threshold:repeat?0:.6}):null;
  function sync(){
    if(!duration)return;
    const moving=active && initialized && !paused && !blocked && !manual;
    icon(play,paused?(t>=1?"Replay":"Play"):"Pause");
    if(moving)driver.start();else driver.stop();
  }
  function scrub(v){rested=false;preview=false;paused=true;t=v;sync();paint()}
  function select(i){
    const changed=active!==(i!==-1);
    index=i;
    if(i>=0)[,az,el]=views[i];
    active=i!==-1;
    F.root.classList.toggle("flight-active",active);
    canvas.hidden=!active;
    diagram.style.display=active?"none":"";
    timeline.hidden=!active||manual;
    options.forEach((option,k)=>option.setAttribute("aria-pressed",String(i===k)));
    flat.setAttribute("aria-pressed",String(!active));
    if(initialized&&changed)onView?.(active,i);
    sync();paint();
  }
  function orbit(x,y){
    az=(az+x+360)%360;
    el=clamp(el+y,-25,90);
    if(index!==-2)select(-2);
    else paint();
  }
  canvas.addEventListener("keydown",e=>{
    const dirs={ArrowUp:[0,5],ArrowDown:[0,-5],ArrowLeft:[-10,0],ArrowRight:[10,0]};
    if(!dirs[e.key]||blocked)return;
    e.preventDefault();
    orbit(...dirs[e.key]);
  });
  canvas.addEventListener("pointerdown",e=>{
    if(blocked||!e.isPrimary||e.button!==0)return;
    drag=e;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!drag || drag.pointerId!==e.pointerId)return;
    const rate=240/canvas.clientWidth;
    orbit((drag.clientX-e.clientX)*rate,(e.clientY-drag.clientY)*rate);
    drag=e;
  });
  canvas.addEventListener("lostpointercapture",()=>{drag=null});
  function resize(width){
    if(width<=0)return;
    const w=Math.round(clamp(width*devicePixelRatio,540,1440));
    if(canvas.width===w)return;
    canvas.width=w; canvas.height=Math.round(w*250/360);
    factor=w/360;
    paint();
  }
  resize(F.stage.clientWidth||540);
  const ro=new ResizeObserver(entries=>resize(entries[0].contentRect.width));
  ro.observe(F.stage);
  F.on(()=>ro.disconnect());
  select(0);
  return {
    select, get active(){return active},
    draw(alt){
      canvas.setAttribute("aria-label",blocked?alt:alt+" Drag to rotate or choose a view.");
      if(!initialized){initialized=true;sync()}
      paint();
    },
    show(visible){
      if(strip.hidden===!visible)return;
      strip.hidden=!visible;
      select(visible?0:-1);
    },
    manual(value){
      manual=value;
      timeline.hidden=!active||manual;
      sync();
    },
    block(value,message=""){
      blocked=value;
      // Keep the heading height fixed while a wind slider crosses a limit.
      cue.style.visibility=value?"hidden":"";
      nav.style.visibility=timeline.style.visibility=value?"hidden":"";
      hint.hidden=!value||!message;
      hint.textContent=message;
      canvas.tabIndex=value?-1:0;
      sync();
    },
    restart(){
      if(!repeat&&!reduced()&&play.title==="Replay")paused=false;
      if(repeat&&!reduced()&&rested)paused=false;
      rested=false;
      laps=0;
      preview=paused&&!repeat;
      t=paused?start:0; accumulator=0;
      paint();sync();
    }
  };
}
