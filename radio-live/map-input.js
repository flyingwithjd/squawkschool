// Pointer capture keeps a pan going outside the chart. Taking one finger
// off a pinch starts a fresh one-finger drag, never a tap on a contact.
const distance=(p,q)=>Math.hypot(q.x-p.x,q.y-p.y);
function gesture(pointers){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(distance(a,b),4)}:{...a,span:1};
}
export function mapInput(canvas,map){
  const controller=new AbortController(),pointers=new Map();
  const listen=(el,type,fn,opts)=>el.addEventListener(type,fn,{signal:controller.signal,...opts});
  const on=(type,fn,opts)=>listen(canvas,type,fn,opts);
  let origin,prior,tap,lastTap,pressed,holdTimer,inspecting=false;
  const endInspect=()=>{
    clearTimeout(holdTimer);
    if(inspecting)map.hover?.(null);
    inspecting=false;
  };
  const local=e=>{
    const r=canvas.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  };
  const cancel=()=>{
    endInspect();
    pointers.clear();tap=false;lastTap=pressed=null;
    canvas.removeAttribute("data-drag");
    canvas.removeAttribute("data-target");
  };
  on("pointerdown",e=>{
    if(e.button!==0||pointers.size>=2)return;
    endInspect();
    e.preventDefault();
    canvas.focus({preventScroll:true});
    pointers.set(e.pointerId,local(e));
    canvas.setPointerCapture(e.pointerId);
    origin=prior=gesture(pointers);
    tap=pointers.size===1;
    // A fast-moving aircraft can cross a whole tap target between touch
    // down and release. Follow the target the pilot originally touched.
    pressed=tap?map.pick(origin,e.pointerType!=="mouse"):null;
    if(!tap)lastTap=null;
    // A long press can inspect even a crowded junction without adding a
    // waypoint. A second finger, drag or cancellation takes priority.
    if(tap&&!pressed&&e.pointerType==="touch")holdTimer=setTimeout(()=>{
      if(tap&&map.hover?.(origin,true)){inspecting=true;lastTap=null;}
    },390);
  });
  on("pointermove",e=>{
    if(!pointers.has(e.pointerId)){
      if(!pointers.size&&e.pointerType==="mouse"){
        const pt=local(e),contact=map.pick(pt,false);
        const pin=map.hover?.(contact?null:pt);
        canvas.toggleAttribute("data-target",!!contact||!!pin);
      }
      return;
    }
    pointers.set(e.pointerId,local(e));
    const now=gesture(pointers);
    if(tap&&distance(origin,now)<(e.pointerType==="mouse"?4:7))return;
    endInspect();
    tap=false;lastTap=null;
    canvas.setAttribute("data-drag","");
    map.move(prior,now,now.span/prior.span);
    prior=now;
  });
  on("pointerleave",()=>map.hover?.(null));
  function end(e){
    if(!pointers.delete(e.pointerId))return;
    if(inspecting)tap=false;
    endInspect();
    if(pointers.size){prior=gesture(pointers);tap=false;return;}
    canvas.removeAttribute("data-drag");
    const pt=local(e);
    if(!tap||e.type!=="pointerup"||distance(pt,origin)>9)return;
    const a=pressed;pressed=null;
    if(a){map.track(a);lastTap=null;return;}
    if(lastTap&&e.timeStamp-lastTap.at<330&&distance(lastTap,pt)<25){
      map.move(pt,pt,2);
      lastTap=null;
    }else {
      lastTap=map.plan?.(pt,e.pointerType!=="mouse")?null:{...pt,at:e.timeStamp};
    }
  }
  for(const type of ["pointerup","pointercancel","lostpointercapture"])on(type,end);
  listen(window,"blur",cancel);
  on("wheel",e=>{
    if(pointers.size||!e.deltaY&&!e.deltaX)return;
    e.preventDefault();
    const scale=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1;
    const pt=local(e),dx=e.deltaX*scale,dy=e.deltaY*scale;
    // Browsers expose a trackpad pinch as a ctrl-wheel with small deltas.
    if(!e.ctrlKey&&(e.shiftKey||Math.abs(dx)>Math.abs(dy))){
      map.move(pt,{x:pt.x-(dx||dy),y:pt.y-(dx?dy:0)},1);
    }else{
      const dz=Math.max(-1,Math.min(1,-dy*(e.ctrlKey?.012:.0025)));
      map.move(pt,pt,Math.exp(dz));
    }
  },{passive:false});
  // Safari also emits proprietary gesture events for a trackpad pinch.
  let startScale=1;
  on("gesturestart",e=>{e.preventDefault();startScale=e.scale||1;},{passive:false});
  on("gesturechange",e=>{
    e.preventDefault();
    if(pointers.size||!e.scale)return;
    const pt=e.clientX||e.clientY?local(e):{x:canvas.clientWidth/2,y:canvas.clientHeight/2};
    map.move(pt,pt,e.scale/startScale);
    startScale=e.scale;
  },{passive:false});
  on("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    const dirs={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowDown:[0,-1],ArrowUp:[0,1]};
    if(Object.hasOwn(dirs,e.key)){
      const [x,y]=dirs[e.key],step=e.shiftKey?115:44;
      map.move({x:0,y:0},{x:x*step,y:y*step},1);
    }else if(["+","=","-","_"].includes(e.key))map.zoom(e.key==="+"||e.key==="="?1.5:1/1.5);
    else if(e.key==="Home"||e.key==="0")map.home();
    else if(e.key.toLowerCase()==="f")map.fit();
    else return;
    e.preventDefault();
  });
  return ()=>{cancel();controller.abort();};
}
