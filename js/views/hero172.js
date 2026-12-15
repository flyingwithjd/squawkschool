// Radio keeps a single selected preview. Home uses the same WebGL stage
// and frame budget for an entire rotating fleet.
import {airframeTrace} from "./airframe-trace.js?v=47afdaca80";

import {GOLD} from "../viz/wire-palette.js?v=47afdaca80";
import {centers} from "../viz/airframe-centers.js?v=47afdaca80";

// One revolution per circuit keeps the same viewing angles every time.
// The DA42 crosses nose-on during pass two, then the Vision Jet turns
// from a front quarter view to a profile so its inlet is visible.
export const fleet=["c172","da42","sf50","sr22","s2c","pa28"];
export const homeView={tg:[0,0,0],az:-84,el:18,d:110,fixedFrame:true};
export const stillPose=0; // Match the opening image even when motion is disabled.
const duration=9000,traceMs=1440,turn=Math.PI*2/fleet.length;

// Fit one complete revolution around the same fixed point on every frame.
// A vertex at radius r sweeps a circle about Y. Its furthest projection
// onto a plane normal n is r * hypot(nx,nz) + y * ny. Apply that to the
// four padded frustum planes, including depth, once per model or resize.
// Neither the start angle nor a wing passing the camera changes the fit.
export function frameTurn(S,root,start,sweep=turn){
  const {camera,pivot}=S;
  const [cx,cy,cz]=centers[root.name]||centers.c172;
  root.position.set(-cx,-cy,-cz);
  pivot.position.set(0,0,0);
  const m=camera.matrixWorld.elements;
  const tan=Math.tan(camera.fov*Math.PI/360),mx=tan*camera.aspect*.91,my=tan*.84;
  const planes=[];
  for(const [i,size] of [[0,mx],[4,my]])for(const sign of [-1,1]){
    const a=sign/size;
    planes.push([Math.hypot(m[8]+a*m[i],m[10]+a*m[i+2]),m[9]+a*m[i+1]]);
  }
  const points=root.getObjectByProperty("isMesh",true).geometry.attributes.position;
  let reach=0;
  for(let i=0;i<points.count;i++){
    const r=Math.hypot(points.getX(i)-cx,points.getZ(i)-cz),y=points.getY(i)-cy;
    for(const edge of planes)reach=Math.max(reach,r*edge[0]+y*edge[1]);
  }
  pivot.scale.setScalar(camera.position.length()/reach);
  return progress=>{pivot.rotation.y=start+sweep*progress;};
}

function flyBy(S,stage,motion,poster){
  const cache=new Map();
  function add(id,root){
    root.visible=false;
    cache.set(id,{root,draw:airframeTrace(root,id==="c172")});
  }
  add(fleet[0],S.P.root);
  let loading=false,build,offline=false;
  function prepare(id){
    if(cache.has(id)||loading||offline)return;
    loading=true;
    // Build just the next aircraft during the fully drawn hold, never at
    // the handoff. Each of the six is reused until the stage is disposed.
    const create=async()=>{
      try{
        if(!stage.isConnected||motion.matches)return;
        build??=(await import("../viz/display-fleet.js?v=47afdaca80")).buildDisplayPlane;
        if(!stage.isConnected||motion.matches)return;
        const root=build(S.THREE,id,GOLD);
        add(id,root);
        S.pivot.add(root);
      }catch(error){
        // Keep the existing plane turning if the optional bundle is offline.
        offline=true;
        console.warn("Could not load the display fleet",error);
      }finally{loading=false}
    };
    if(window.requestIdleCallback)window.requestIdleCallback(create,{timeout:900});
    else setTimeout(create,0);
  }
  let active,pose,aspect,pass=0,last=0,elapsed=0,turns=0;
  // The first reveal runs on the shared wrapper while WebGL starts up.
  // Later aircraft use the usual geometry trace as they enter and leave.
  let entering=!poster,leaving=false;
  S.animate(now=>{
    if(motion.matches){
      if(turns)pose=null;
      pass=last=turns=0;
      elapsed=stillPose*duration;
      entering=leaving=false;
    }else{
      if(last)elapsed+=Math.min(80,now-last);
      last=now;
    }
    if(elapsed>=duration){
      elapsed-=duration;
      // A missed handoff leaves the current plane turning. Future
      // aircraft stay in their own angular slots even on a slow network.
      turns++;
      if(leaving)pass=turns;
      pose=null;
      entering=leaving;
      leaving=false;
    }
    const id=fleet[pass%fleet.length];
    if(!pose||active!==cache.get(id)||aspect!==S.camera.aspect){
      if(active)active.root.visible=false;
      active=cache.get(id);
      active.root.visible=true;
      stage.dataset.aircraft=id;
      aspect=S.camera.aspect;
      // Keep the angle continuous even when the last model hands back to the first.
      pose=frameTurn(S,active.root,turns*turn);
    }
    pose(elapsed/duration);
    // Only commit to an exit during the fully drawn hold. A late import
    // cannot join mid-erase and make half the wireframe disappear.
    if(!motion.matches&&elapsed>=traceMs&&elapsed<duration-traceMs){
      const next=fleet[(turns+1)%fleet.length];
      prepare(next);
      leaving=cache.has(next);
    }
    const drawIn=entering?elapsed/traceMs:1;
    const drawOut=leaving?(duration-elapsed)/traceMs:1;
    active.draw(Math.min(1,drawIn,drawOut));
    if(poster){
      poster.remove();
      poster=null;
    }
    return !motion.matches;
  },{idle:true});
}

function still(stage,id){
  stage.dataset.aircraft=id;
  stage.classList.add("static-airframe");
  stage.style.backgroundImage=fleet.includes(id) && id!=="c172"
    ? 'url("'+new URL("../../radio/css/"+id+".webp",import.meta.url)+'")' : "";
}

// Reuse the same canvas across aircraft changes. Only build a model on
// request, and let the render loop sleep once the trace has finished.
function radioPreview(S,stage,motion){
  const cache=new Map();
  let wanted,active,aspect,last,elapsed;
  S.P.root.visible=false;
  S.animate(now=>{
    if(!active)return false;
    if(aspect!==S.camera.aspect){
      aspect=S.camera.aspect;
      frameTurn(S,active.root,0,0)(0);
    }
    elapsed=motion.matches?1050:elapsed+(last?Math.min(80,now-last):0);
    last=now;
    active.draw(Math.min(1,elapsed/1050));
    return elapsed<1050;
  },{idle:true});
  return async id=>{
    wanted=id;
    if(active?.id===id)return;
    if(!cache.has(id)){
      let root=S.P.root;
      if(id!=="c172"){
        let buildDisplayPlane;
        try{
          ({buildDisplayPlane}=await import("../viz/display-fleet.js?v=47afdaca80"));
        }catch{
          if(wanted!==id || !stage.isConnected)return;
          if(active)active.root.visible=false;
          active=null;
          still(stage,id);
          return;
        }
        if(wanted!==id||!stage.isConnected||active?.id===id)return;
        root=buildDisplayPlane(S.THREE,id,GOLD);
        S.pivot.add(root);
      }
      cache.set(id,{id,root,draw:airframeTrace(root,id==="c172")});
    }
    if(active)active.root.visible=false;
    active=cache.get(id);
    stage.classList.remove("static-airframe");
    stage.style.backgroundImage="";
    stage.dataset.aircraft=id;
    active.root.visible=true;
    aspect=last=elapsed=0;
    S.kick();
  };
}

export async function mountHero172(host,compact=false,aircraft="c172") {
  const poster=compact?null:host.querySelector(":scope > img");
  const fig=document.createElement("figure");
  fig.className="hero172";
  fig.setAttribute("aria-hidden","true");
  fig.innerHTML='<div class="hero172-stage"></div>';
  const stage=fig.firstChild;
  host.append(fig);
  let S;
  try {
    const {planeStage}=await import("../viz/planestage.js?v=47afdaca80");
    if(!fig.isConnected)return;
    const view=compact?{tg:[0,0,0],az:-55,el:14,d:110,fixedFrame:true}:homeView;
    S=planeStage(stage,{view,fov:16,orbit:false,maxFps:compact?18:30,transparent:true,accent:GOLD});
  } catch {
    if(poster){fig.remove();return;}
    stage.replaceChildren();
    still(stage,aircraft);
    if(!compact)stage.style.backgroundImage='url("'+new URL("../../assets/skyhawk-home.webp",import.meta.url)+'")';
    if(compact)return {setAircraft:id=>still(stage,id)};
    return;
  }
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const motionChange=()=>S.kick();
  motion.addEventListener("change",motionChange);
  if(compact){
    S.setAircraft=radioPreview(S,stage,motion);
    S.setAircraft(aircraft);
  }else flyBy(S,stage,motion,poster);
  const mo=new MutationObserver(()=>{if(!fig.isConnected){mo.disconnect();motion.removeEventListener("change",motionChange);S.destroy()}});
  mo.observe(document.body,{childList:true,subtree:true});
  return S;
}
