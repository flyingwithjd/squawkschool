// Share the lesson model and its off-screen render budget across both entry points.
import { reduced } from "../core/util.js?v=79c50f1534";
export async function mountHero172(host,compact=false) {
  const fig=document.createElement("figure");
  fig.className="hero172";
  fig.innerHTML='<div class="hero172-stage"></div>';
  const stage=fig.firstChild;
  host.append(fig);
  let S;
  try {
    const {planeStage}=await import("../viz/planestage.js?v=79c50f1534");
    if(!fig.isConnected)return;
    S=planeStage(stage,{view:{tg:[-3,4,0],az:-54,el:12,d:47},orbit:false,maxFps:compact?18:30,transparent:true});
  } catch {
    stage.replaceChildren();
    stage.classList.add("static-airframe");
    return;
  }
  let last=0,time=0,moving=!reduced()&&!compact;
  if(!compact){
    const cap=document.createElement("figcaption");
    cap.innerHTML='<span>Cessna 172S</span><button type="button"></button>';
    fig.append(cap);
    const btn=cap.querySelector("button");
    const update=()=>{
      btn.setAttribute("aria-label",(moving?"Pause":"Play")+" airplane rotation");
      btn.textContent=moving?"Ⅱ":"▶";
    };
    update();
    btn.onclick=()=>{moving=!moving;last=0;update();S.kick()};
  }
  S.animate(now=>{
    if(!moving)return false;
    time+=last?Math.min(80,now-last):0;last=now;
    S.pivot.rotation.y=.46*Math.sin(time*.00025);
    return true;
  },{idle:true});
  const mo=new MutationObserver(()=>{if(!fig.isConnected){mo.disconnect();S.destroy()}});
  mo.observe(document.body,{childList:true,subtree:true});
  return S;
}
