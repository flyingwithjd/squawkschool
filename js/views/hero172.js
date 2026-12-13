// Share the lesson model and its off-screen render budget across both entry points.
import { airframeTrace } from "./airframe-trace.js?v=a6cd468f53";
export async function mountHero172(host,compact=false) {
  const fig=document.createElement("figure");
  fig.className="hero172";
  fig.innerHTML='<div class="hero172-stage"></div>';
  const stage=fig.firstChild;
  host.append(fig);
  let S;
  try {
    const {planeStage}=await import("../viz/planestage.js?v=a6cd468f53");
    if(!fig.isConnected)return;
    S=planeStage(stage,{view:{tg:[-3,4,0],az:-54,el:12,d:47},orbit:false,maxFps:compact?18:30,transparent:true});
  } catch {
    stage.replaceChildren();
    stage.classList.add("static-airframe");
    return;
  }
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let last=0,time=0,moving=!motion.matches&&!compact;
  let trace=motion.matches?null:airframeTrace(S.P.root),elapsed=0;
  let update=()=>{};
  const finishTrace=()=>{trace?.(1);trace=null};
  const motionChange=()=>{
    if(!motion.matches)return;
    finishTrace();moving=false;update();S.kick();
  };
  motion.addEventListener("change",motionChange);
  if(!compact){
    const cap=document.createElement("figcaption");
    cap.innerHTML='<span>Cessna 172S</span><button type="button"></button>';
    fig.append(cap);
    const btn=cap.querySelector("button");
    update=()=>{
      btn.setAttribute("aria-label",(moving?"Pause":"Play")+" airplane rotation");
      btn.textContent=moving?"Ⅱ":"▶";
    };
    update();
    btn.onclick=()=>{finishTrace();moving=!moving;last=0;update();S.kick()};
  }
  S.animate(now=>{
    const dt=last?Math.min(80,now-last):0;
    last=now;
    if(trace){
      elapsed+=dt;
      const progress=Math.min(1,elapsed/(compact?1050:1440));
      trace(progress);
      if(progress<1)return true;
      trace=null;
    }
    if(!moving)return false;
    time+=dt;
    S.pivot.rotation.y=.46*Math.sin(time*.00025);
    return true;
  },{idle:true});
  const mo=new MutationObserver(()=>{if(!fig.isConnected){mo.disconnect();motion.removeEventListener("change",motionChange);S.destroy()}});
  mo.observe(document.body,{childList:true,subtree:true});
  return S;
}
