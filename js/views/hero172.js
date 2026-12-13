// Radio keeps its single Skyhawk preview. Home uses the same WebGL stage
// and frame budget for an entire rotating fleet.
import {airframeTrace} from "./airframe-trace.js?v=491e7fe5cf";

// Start each turn where its silhouette reads best. The twin separates the
// two low-wing singles, which show opposite sides of the aircraft.
const fleet=[
  {id:"c172",start:0}, {id:"sf50",start:58}, {id:"sr22",start:83},
  {id:"da42",start:-6}, {id:"pa28",start:256}, {id:"s2c",start:290}
];
const duration=9000,traceMs=1440,turn=58*Math.PI/180;

// Fit an entire turn once, including perspective. Use the silhouette of the
// actual mesh so even the long twin's wingtips stay clear of the frame.
// Only the centre moves during the turn. No zooming as the span foreshortens.
export function frameTurn(S,root,start){
  const {camera,THREE:T}=S,geo=root.getObjectByProperty("isMesh",true).geometry;
  if(!geo.boundingBox)geo.computeBoundingBox();
  const center=geo.boundingBox.getCenter(new T.Vector3());
  root.position.copy(center).negate();
  const m=camera.matrixWorld.elements,d=camera.position.length();
  const tan=Math.tan(camera.fov*Math.PI/360),mx=tan*camera.aspect*.91,my=tan*.84;
  const points=geo.attributes.position.array,offsets=[],steps=12;
  let scale=Infinity;
  for(let i=0;i<=steps;i++){
    const a=start+turn*i/steps,c=Math.cos(a),s=Math.sin(a);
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
  const path=new T.CatmullRomCurve3(offsets,false,"catmullrom");
  S.pivot.scale.setScalar(scale);
  return progress=>{
    S.pivot.rotation.y=start+turn*progress;
    path.getPoint(progress,S.pivot.position).multiplyScalar(scale);
  };
}

function flyBy(S,stage,motion){
  const cache=new Map();
  function add(id,root){
    root.visible=false;
    cache.set(id,{root,draw:airframeTrace(root,id==="c172")});
  }
  add(fleet[0].id,S.P.root);
  let loading=false,build,offline=false;
  function prepare(id){
    if(cache.has(id)||loading||offline)return;
    loading=true;
    // Build just the next aircraft during the fully drawn hold, never at
    // the handoff. Each of the six is reused until the stage is disposed.
    const create=async()=>{
      try{
        if(!stage.isConnected||motion.matches)return;
        build??=(await import("../viz/display-fleet.js?v=491e7fe5cf")).buildDisplayPlane;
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
  let active,pose,aspect,pass=0,last=0,elapsed=0;
  let entering=true,leaving=false,reverse=false;
  S.animate(now=>{
    if(motion.matches){
      pass=last=0;
      elapsed=.24*duration;
      entering=leaving=reverse=false;
    }else{
      if(last)elapsed+=Math.min(80,now-last);
      last=now;
    }
    if(elapsed>=duration){
      elapsed-=duration;
      if(leaving)pass++;
      // If a download is late, sweep the same plane back through its
      // existing framing instead of snapping to a new angle or scale.
      reverse=!leaving&&!reverse;
      entering=leaving;
      leaving=false;
    }
    const {id,start}=fleet[pass%fleet.length];
    if(active!==cache.get(id)||aspect!==S.camera.aspect){
      if(active)active.root.visible=false;
      active=cache.get(id);
      active.root.visible=true;
      stage.dataset.aircraft=id;
      aspect=S.camera.aspect;
      pose=frameTurn(S,active.root,start*Math.PI/180);
    }
    pose(reverse?1-elapsed/duration:elapsed/duration);
    // Only commit to an exit during the fully drawn hold. A late import
    // cannot join mid-erase and make half the wireframe disappear.
    if(!motion.matches&&elapsed>=traceMs&&elapsed<duration-traceMs){
      const next=fleet[(pass+1)%fleet.length].id;
      prepare(next);
      leaving=cache.has(next);
    }
    const drawIn=entering?elapsed/traceMs:1;
    const drawOut=leaving?(duration-elapsed)/traceMs:1;
    active.draw(Math.min(1,drawIn,drawOut));
    return !motion.matches;
  },{idle:true});
}

export async function mountHero172(host,compact=false) {
  const fig=document.createElement("figure");
  fig.className="hero172";
  fig.setAttribute("aria-hidden","true");
  fig.innerHTML='<div class="hero172-stage"></div>';
  const stage=fig.firstChild;
  host.append(fig);
  let S;
  try {
    const {planeStage}=await import("../viz/planestage.js?v=491e7fe5cf");
    if(!fig.isConnected)return;
    const view=compact?{tg:[-3,4,0],az:-54,el:12,d:47}:{tg:[0,0,0],az:-55,el:14,d:110};
    S=planeStage(stage,{view,fov:compact?34:16,orbit:false,maxFps:compact?18:30,transparent:true});
  } catch {
    stage.replaceChildren();
    stage.classList.add("static-airframe");
    return;
  }
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const motionChange=()=>S.kick();
  motion.addEventListener("change",motionChange);
  if(compact){
    let last=0,elapsed=0;
    const draw=airframeTrace(S.P.root);
    S.animate(now=>{
      elapsed=motion.matches?1050:elapsed+(last?Math.min(80,now-last):0);
      last=now;
      draw(Math.min(1,elapsed/1050));
      return elapsed<1050;
    },{idle:true});
  }else flyBy(S,stage,motion);
  const mo=new MutationObserver(()=>{if(!fig.isConnected){mo.disconnect();motion.removeEventListener("change",motionChange);S.destroy()}});
  mo.observe(document.body,{childList:true,subtree:true});
  return S;
}
