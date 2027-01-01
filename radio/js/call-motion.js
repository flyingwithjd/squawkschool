// Replay a single authorized maneuver on demand. The still diagram
// always shows the moment being taught and is restored on navigation.
// The route lives in the same SVG coordinate system as the artwork.
import {esc} from "../../js/core/util.js?v=3cd1d0f8c5";

export function pathReplay(path,{flip=false,kind="flight",time=5400,scale=.85}={}){
  return `<path d="${esc(path)}" data-replay-path="${kind}" data-flip="${flip}" data-time="${time}" data-scale="${scale}" fill="none" stroke="none" pointer-events="none"/>`;
}

export function attachMotion(host){
  const svg=host.querySelector("svg.sc-art"),path=svg?.querySelector("[data-replay-path]");
  if(!path)return;
  const own=svg.querySelector("[data-own-plane]");
  const strip=host.parentElement.querySelector(".sc-strip");
  if(!own||!strip)return;
  const kind=path.dataset.replayPath,flip=path.dataset.flip==="true";
  const taxi=kind==="taxi";
  const title=({lineup:"Watch line-up",exit:"Watch exit",taxi:"Trace route",circuit:"Watch turn",extend:"Watch extension",depart:"Watch exit",around:"Watch go-around"})[kind]||"Watch entry";
  const button=document.createElement("button");
  button.className="sc-motion";button.type="button";
  const icon='<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2 14 8 4 14Z" fill="currentColor"/></svg>';
  const text=document.createElement("span");
  button.innerHTML=icon;button.append(text);
  strip.insertBefore(button,strip.querySelector(".sc-surface")||strip.lastElementChild);
  const altitude=svg.querySelector("[data-call-altitude]");
  const motionLabel=svg.querySelector("[data-motion-label]");
  const original=motionLabel?.textContent;
  const detail=svg.querySelector("[data-motion-detail]"),originalDetail=detail?.textContent;
  const status=svg.querySelector("[data-exit-status] text");
  const message=status?.textContent;
  function showExit(exited){
    if(kind!=="exit"||!status)return;
    if(status.textContent===(exited?message:"Exit the runway"))return;
    const color=exited?"#8de1c1":"#ffc165";
    motionLabel.setAttribute("fill",color);
    detail.textContent=exited?originalDetail:"Wait for the tail";
    status.textContent=exited?message:"Exit the runway";
    status.setAttribute("fill",color);
    status.previousElementSibling.setAttribute("stroke",color);
  }
  const distance=path.getTotalLength();
  const start=path.getPointAtLength(0);
  const moving=own.cloneNode(true);
  if(taxi){
    // A tracer marks the authorized route, not a second airplane.
    moving.innerHTML='<circle r="11" fill="#c8eaff44"/><circle r="6.5" fill="white" stroke="#061c2a" stroke-width="2"/>';
  }
  moving.removeAttribute("data-own-plane");
  moving.setAttribute("aria-hidden","true");
  moving.setAttribute("data-moving-plane","");
  const duration=Number(path.dataset.time)||5500;
  const scale=Number(path.dataset.scale)||.85;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf=0,started=0,pressed=false;
  const toggle=(active)=>{
    pressed=active;
    button.setAttribute("aria-pressed",String(active));
    text.textContent=active?"Return to call":title;
    button.firstElementChild.hidden=active;
    if(active)button.firstElementChild.style.display="none";
    else button.firstElementChild.style.display="";
  };
  function stop(){
    cancelAnimationFrame(raf);
    if(motionLabel)motionLabel.textContent=original;
    showExit(true);
    moving.remove();
    altitude?.removeAttribute("visibility");
    own.removeAttribute("visibility");
    svg.removeAttribute("data-replaying");
    toggle(false);
  }
  function draw(time){
    if(!host.isConnected)return stop();
    const now=(time-started)/duration;
    if(now>1.16){stop();return;}
    const u=Math.max(0,Math.min(1,now));
    // Accelerate from a stop and straighten before braking. For an entry,
    // keep an even speed through the turn. Respect reduced-motion settings.
    const progress=["flight","circuit","extend","depart","around"].includes(kind)?u:u*u*(3-2*u);
    const d=distance*(reduced?Math.round(progress*6)/6:progress);
    const p=d?path.getPointAtLength(d):start;
    const a=path.getPointAtLength(Math.max(0,d-2)),b=path.getPointAtLength(Math.min(distance,d+2));
    const rotation=Math.atan2((b.x-a.x)*(flip?-1:1),a.y-b.y)*180/Math.PI;
    moving.setAttribute("transform",`translate(${flip?540-p.x:p.x} ${p.y}) rotate(${rotation}) scale(${scale})`);
    if(motionLabel&&kind==="lineup"){
      const cue=p.y<99?"Cleared to line up":p.x>370?"Entering the runway":u<.985?"Turn onto centerline":original;
      if(cue!==motionLabel.textContent)motionLabel.textContent=cue;
    }
    if(motionLabel&&kind==="exit"){
      const clear=p.y<75;
      showExit(clear);
      const cue=p.x>162?"On the runway":clear?original:"Exiting runway";
      if(cue!==motionLabel.textContent)motionLabel.textContent=cue;
    }
    raf=requestAnimationFrame(draw);
  }
  button.onclick=()=>{
    if(pressed){stop();return;}
    toggle(true);
    altitude?.setAttribute("visibility","hidden");
    if(!taxi)own.setAttribute("visibility","hidden");
    svg.setAttribute("data-replaying",kind);
    if(taxi)own.before(moving);else svg.append(moving);
    started=performance.now();
    draw(started);
  };
  toggle(false);
  return ()=>{stop();button.remove();};
}
