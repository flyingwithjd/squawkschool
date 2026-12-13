// Radio keeps a single selected preview. Home uses the same WebGL stage
// and frame budget for an entire rotating fleet.
import {airframeTrace} from "./airframe-trace.js?v=717b9c56c7";

const fleet=["c172","sf50","sr22","da42","pa28","s2c"];
const duration=9000,traceMs=1440,turn=58*Math.PI/180;

// Fit an entire turn once, including perspective. Use the silhouette of the
// actual mesh so even the long twin's wingtips stay clear of the frame.
// Only the centre moves during the turn. No zooming as the span foreshortens.
export function frameTurn(S,root,start,sweep=turn){
  const {camera,THREE:T}=S,geo=root.getObjectByProperty("isMesh",true).geometry;
  if(!geo.boundingBox)geo.computeBoundingBox();
  const center=geo.boundingBox.getCenter(new T.Vector3());
  root.position.copy(center).negate();
  const m=camera.matrixWorld.elements,d=camera.position.length();
  const tan=Math.tan(camera.fov*Math.PI/360),mx=tan*camera.aspect*.91,my=tan*.84;
  const points=geo.attributes.position.array,offsets=[],steps=sweep?12:1;
  let scale=Infinity;
  for(let i=0;i<=steps;i++){
    const a=start+sweep*i/steps,c=Math.cos(a),s=Math.sin(a);
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
    for(let j=0;j<points.length;j+=3){
      const dx=points[j]-center.x,y=points[j+1]-center.y,dz=points[j+2]-center.z;
      const x=c*dx+s*dz,z=c*dz-s*dx;
      const u=x*m[0]+y*m[1]+z*m[2],v=x*m[4]+y*m[5]+z*m[6],w=x*m[8]+y*m[9]+z*m[10];
      l=Math.min(l,u-mx*w);r=Math.max(r,u+mx*w);
      b=Math.min(b,v-my*w);t=Math.max(t,v+my*w);
    }
    scale=Math.min(scale,2*d*mx/(r-l),2*d*my/(t-b));
    offsets.push(new T.Vector3(-(l+r)/2,-(b+t)/2,0).applyQuaternion(camera.quaternion));
  }
  const path=sweep?new T.CatmullRomCurve3(offsets,false,"catmullrom"):null;
  S.pivot.scale.setScalar(scale);
  return progress=>{
    S.pivot.rotation.y=start+sweep*progress;
    if(path)path.getPoint(progress,S.pivot.position);
    else S.pivot.position.copy(offsets[0]);
    S.pivot.position.multiplyScalar(scale);
  };
}

function flyBy(S,stage,motion){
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
        build??=(await import("../viz/display-fleet.js?v=717b9c56c7")).buildDisplayPlane;
        if(!stage.isConnected||motion.matches)return;
        const root=build(S.THREE,id);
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
  let entering=true,leaving=false;
  S.animate(now=>{
    if(motion.matches){
      if(turns)pose=null;
      pass=last=turns=0;
      elapsed=.24*duration;
      entering=leaving=reverse=false;
    }else{
      if(last)elapsed+=Math.min(80,now-last);
      last=now;
    }
    if(elapsed>=duration){
      elapsed-=duration;
      if(leaving)pass++;
      // Even a late model download must not reverse the rotation.
      turns++;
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
      const next=fleet[(pass+1)%fleet.length];
      prepare(next);
      leaving=cache.has(next);
    }
    const drawIn=entering?elapsed/traceMs:1;
    const drawOut=leaving?(duration-elapsed)/traceMs:1;
    active.draw(Math.min(1,drawIn,drawOut));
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
          ({buildDisplayPlane}=await import("../viz/display-fleet.js?v=717b9c56c7"));
        }catch{
          if(wanted!==id || !stage.isConnected)return;
          if(active)active.root.visible=false;
          active=null;
          still(stage,id);
          return;
        }
        if(wanted!==id||!stage.isConnected||active?.id===id)return;
        root=buildDisplayPlane(S.THREE,id);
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
  const fig=document.createElement("figure");
  fig.className="hero172";
  fig.setAttribute("aria-hidden","true");
  fig.innerHTML='<div class="hero172-stage"></div>';
  const stage=fig.firstChild;
  host.append(fig);
  let S;
  try {
    const {planeStage}=await import("../viz/planestage.js?v=717b9c56c7");
    if(!fig.isConnected)return;
    const view={tg:[0,0,0],az:-55,el:14,d:110};
    S=planeStage(stage,{view,fov:16,orbit:false,maxFps:compact?18:30,transparent:true});
  } catch {
    stage.replaceChildren();
    still(stage,aircraft);
    if(compact)return {setAircraft:id=>still(stage,id)};
    return;
  }
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const motionChange=()=>S.kick();
  motion.addEventListener("change",motionChange);
  if(compact){
    S.setAircraft=radioPreview(S,stage,motion);
    S.setAircraft(aircraft);
  }else flyBy(S,stage,motion);
  const mo=new MutationObserver(()=>{if(!fig.isConnected){mo.disconnect();motion.removeEventListener("change",motionChange);S.destroy()}});
  mo.observe(document.body,{childList:true,subtree:true});
  return S;
}
