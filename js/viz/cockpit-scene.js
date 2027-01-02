import { hoverPointer } from "./part-preview.js?v=026efb1c50";
import { repaintOnRestore } from "./lesson-renderer.js?v=026efb1c50";
import { groundGrid } from "./ground-grid.js?v=026efb1c50";
import * as T from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import {wireFocus} from "./wire-focus.js?v=026efb1c50";
import {GOLD,IVORY,selectedInk,previewInk} from "./wire-palette.js?v=026efb1c50";
import {buildPlane} from "./c172-model.js?v=026efb1c50";
import {airframePose,exteriorCamera,exteriorFov,exteriorPivot} from "../core/skyhawk.js?v=026efb1c50";
import {atPoint,bays,paintPanel,panelWire,W,H} from "./flightdeck.js?v=026efb1c50";
import {glassView,glassTarget,glassSelection} from "./glass-deck.js?v=026efb1c50";
import {finishPanel} from "./flow-panel.js?v=026efb1c50";
import {cockpitMarkURL,columns,wheelY,grips,hub,wheelPath,drawWheels,flatWheelPath} from "./yoke.js?v=026efb1c50";
const V=(x,y,z=0)=>new T.Vector3(x,y,z);
// The yoke is below the gauges on both panel types. Keep its full sweep in view.
const wheelView=["Control wheel",columns[0],392,624,462];
const metal=0x202f41,edge=0x8093a8,ink=0x111b28;
function mesh(parent,g,color,x=0,y=0,z=0){
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
  m.position.set(x,y,z);parent.add(m);return m;
}
function wire(parent,points,color=edge){
  const l=new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color}));
  parent.add(l);return l;
}
function outline(o,col=edge,angle=23){
  o.add(new T.LineSegments(new T.EdgesGeometry(o.geometry,angle),new T.LineBasicMaterial({color:col})));return o;
}
function solid(parent,xy,depth,z,color,bevel=3){
  const s=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)));
  return outline(mesh(parent,new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel}),color,0,0,z),0x55677b,40);
}
function deck(scene,tex,badge){
  const roof=new T.Group();scene.add(roof);
  // Windshield pillars, lower panel, coaming lip, center pedestal.
  for(const side of [-1,1]){
    const edge=side<0?-32:W+32;
    solid(roof,[[edge,-610],[edge,10],[edge-side*156,502],[edge+side*35,502],[edge+side*380,-610]],108,-94,ink);
    solid(roof,[[edge,0],[edge-side*165,512],[edge-side*125,512],[edge+side*40,0]],32,8,metal);
  }
  solid(roof,[[-11,-90],[W+12,-90],[W+12,-592],[W-120,-672],[130,-672],[-11,-592]],113,-128,ink);
  solid(roof,[[612,-601],[1081,-601],[1046,-974],[621,-974]],272,-84,0x182638);
  solid(roof,[[-40,-73],[-32,4],[34,44],[779,39],[838,57],[1100,57],[1163,22],[1476,22],[1537,-49],[1537,-81],[1484,-6],[1164,-6],[1100,24],[845,24],[784,8],[42,8]],186,-135,0x0c141e,5);
  const panel=mesh(roof,new T.PlaneGeometry(W,H),0xffffff,W/2,-H/2,0);
  panel.material.map=tex;panel.material.transparent=true;
  function knob(x,y,color,rad,key){
    const group=new T.Group();roof.add(group);group.position.set(x,-y,3);
    const rod=outline(mesh(group,new T.CylinderGeometry(rad*.48,rad*.48,64,18),metal,0,0,11),0x526175);
    rod.rotation.x=Math.PI/2;
    const head=outline(mesh(group,new T.CylinderGeometry(rad,rad*.90,27,24),color,0,0,47),edge);
    head.rotation.x=Math.PI/2;
    const ring=mesh(group,new T.RingGeometry(rad*.64,rad*.70,24),edge,0,0,61);
    for(const part of [head,rod,ring])part.userData.key=key;
    return group;
  }
  const throttle=knob(831,518,0x202835,25,"throttle"),mixture=knob(965,518,0x9d392c,24,"mixture");
  const knobs=[];
  for(const [x,y,key] of [[526,203,"alt"],[362,365,"dg"],[474,365,"dg"],[691,368,"obs"],[419,209,"ai"],[873,244,"com"],[1065,244,"com"]]){
    const k=knob(x,y,0x202936,9,key==="com"&&x<969?"mhz":key); k.scale.z=.36;
    knobs.push(k);
  }
  const wheels=[];
  for(const x of columns){
    const wheel=new T.Group();roof.add(wheel);wheels.push(wheel);wheel.position.set(x,-wheelY,77);
    const column=outline(mesh(wheel,new T.CylinderGeometry(16,16,167,18),0x1e2734,0,0,-62));
    column.rotation.x=Math.PI/2;
    for(const d of [-1,1]){
      solid(wheel,grips.map(([i,j])=>[i*d,j]),23,9,0x111c2a,4);
    }
    solid(wheel,hub,14,29,metal);
    const decal=mesh(wheel,new T.PlaneGeometry(50,50*34/98),0xffffff,0,-3.7,47);
    Object.assign(decal.material,{map:badge,transparent:true,depthWrite:false,side:T.FrontSide});
    mesh(wheel,new T.BoxGeometry(12,6,10),0xe66a47,-96,78,22);
    wheel.traverse(m=>{if(m.isMesh)m.userData.key="yoke"});
  }
  return {panel,wheels,set(s,show,highlight){
    for(const k of knobs)k.visible=!s.glass;
    for(const w of wheels){
      w.rotation.z=-s.roll*.011;w.position.z=77+s.pitch*.29;w.visible=show;
      for(const child of w.children)if(child.isMesh&&child.children[0])child.children[0].material.color.setHex(highlight??0x55677b);
    }
    throttle.position.z=s.opening!=null?48-s.opening*4:3+(2350-s.throttle)*.019;
    mixture.position.z=3+(100-s.mixture)*.29;
  }};
}
function scenery(scene){
  // One static line batch for the apron, centerline and wireframe ridge.
  const points=[],terrain=[],lights=[];
  for(let i=-36;i<=36;i++){
    points.push(V(750+i*370,-810,-40),V(750+i*370,-810,-15500));
    if(i>=0)points.push(V(-13500,-810,-i*420),V(15000,-810,-i*420));
  }
  wire(scene,points,0x324257);
  const ridge=(i,j)=>V(750+i*500,-810+(1-j/9)*(490+180*Math.sin(i*.4)+75*Math.sin(i*1.21)+108*Math.cos(i*.95)), -15300+j*400);
  for(let i=-32;i<32;i++){
    for(let j=0;j<9;j++)terrain.push(ridge(i,j),ridge(i+1,j),ridge(i,j),ridge(i,j+1));
    if(i<0)for(const sd of [-1,1])lights.push(V(750+sd*970,-798,i*395));
  }
  wire(scene,terrain,0x42556d);
  scene.add(new T.Points(new T.BufferGeometry().setFromPoints(lights),new T.PointsMaterial({color:0x95d6ff,size:2.2,sizeAttenuation:false})));
  mesh(scene,new T.BoxGeometry(23,1,12300),0xc18a37,750,-806,-6350);
  for(let i=0;i<3;i++){
    const x=2000+i*1090;
    solid(scene,[[x,-810],[x,-149],[x+505,-13],[x+1010,-149],[x+1010,-810]],640,-8500,ink);
  }
}
function dispose(scene){
  const resources=new Set();
  scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)for(const m of [].concat(o.material))resources.add(m)});
  resources.forEach(o=>o.dispose());
}
// Procedure mode shares the aircraft, lighting, controls and camera. Its
// accessible hit layer tracks the panel plane, including during a zoom.
export function createDeck(host,select,move,turn,procedure=null){
  const view=document.createElement("canvas");
  if(procedure)view.setAttribute("aria-hidden","true");
  else view.setAttribute("aria-label","Skyhawk cockpit. Choose any instrument below for keyboard controls.");
  host.prepend(view);
  const face=document.createElement("canvas"),ctx=face.getContext("2d");
  const scale=window.innerWidth<=700?1.25:Math.min(1.5,2048/W);
  face.width=W*scale;face.height=H*scale;ctx.scale(scale,scale);
  const tex=new T.CanvasTexture(face);
  tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true,powerPreference:"low-power"})}catch{}
  if(!renderer)host.dataset.flat="true";
  // A longer lens keeps the extended knobs inside the panel-plane targets
  // in the procedure close-ups. Flight Lab picks the meshes directly.
  const scene=new T.Scene(),airScene=new T.Scene(),camera=new T.PerspectiveCamera(procedure?24:37,1,1,35000);
  const logo=new Image(),badge=renderer?new T.Texture():null;
  const panel=renderer?deck(scene,tex,badge):null;
  if(renderer)scenery(scene);
  const ray=new T.Raycaster();
  let width=1,height=1,box=null,frame=0,state,selected,bay,air,angle=2.42,hidden=false,drag;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let curr=null,dirty=true,pose=null,last=0,travel=null;
  // Both wheels share a single tiny texture. Repaint even on a paused deck.
  logo.onload=()=>{
    if(badge){badge.colorSpace=T.SRGBColorSpace;badge.image=logo;badge.needsUpdate=true}
    dirty=true;request();
  };
  logo.src=cockpitMarkURL();
  const attitude=new T.Group(),orbit=new T.PerspectiveCamera(exteriorFov,1,1,500);
  const resolution=new T.Vector2(1,1);
  const surfaces={yoke:["ailerons","elevator"],trim:["trimtab"],flaps:["flaps"]};
  let hover=null,wire=null,outsideKey=null;
  const showWheels=()=>procedure?procedure.wheels():bay==="all"||selected==="yoke";
  function draw(){
    frame=0;
    if(!state||hidden)return;
    const outside=bay==="outside"&&renderer;
    const area=bay==="flight"&&selected==="yoke"?wheelView:state.glass?glassView(state,bay):bays[bay];
    let [_,cx,cy,w,h]=procedure?.framing(bay,width,height)||area||bays.all;
    // The full panel is a useful locator. In a guided check, let the pilot
    // read the needle without squeezing a 3-inch instrument into 50 pixels.
    if(!state.glass&&host.dataset.drill==="setup"&&width<690&&bay==="radio"){
      cx=969;cy=203;w=313;h=143;
    }
    if(!state.glass&&host.dataset.drill==="mags"&&width<690&&bay==="engine"){
      cx=744;cy=150;w=230;h=224;
    }
    const wheelInk=procedure?null:hover?.part==="yoke"?IVORY:selected==="yoke"?GOLD:null;
    if(dirty&&!outside){
      paintPanel(ctx,state);
      if(procedure||state.glass)finishPanel(ctx,state);
      if(!procedure){
        const outline=(key,ink)=>state.glass?glassSelection(ctx,state,key,ink):panelWire(ctx,key,ink);
        if(selected!==hover?.part||hover?.rect)outline(selected,selectedInk);
        if(hover?.rect)panelWire(ctx,hover.part,previewInk,hover.rect,hover.radius);
        else if(hover)outline(hover.part,previewInk);
      }
      if(!renderer&&showWheels())drawWheels(ctx,state,wheelInk===IVORY?previewInk:wheelInk===GOLD?selectedInk:null,logo);
      tex.needsUpdate=true;dirty=false;
    }
    const dest=[cx,cy,Math.max(w,h*width/height),bay==="all"&&!procedure?1:0];
    if(!curr||outside||reduce.matches)curr=dest;
    const t=performance.now();
    if(box&&t<box.until&&!reduce.matches&&!outside){
      const f=Math.max(0,1-(box.until-t)/420),e=f*f*(3-2*f);
      curr=dest.map((n,i)=>box.from[i]+(n-box.from[i])*e);
      frame=requestAnimationFrame(draw);
    }else {curr=dest;box=null}
    const [x,y,fit,full]=curr;
    function align(){
      if(!procedure)return;
      const h=fit*height/width;
      const paths=showWheels()?columns.map((cx,i)=>!renderer?flatWheelPath(cx,state):wheelPath((u,v,z)=>{
        const p=V(u,v,z).applyMatrix4(panel.wheels[i].matrixWorld).project(camera);
        return [x+p.x*fit/2,y-p.y*h/2];
      })):[];
      procedure.align(x,y,fit,h,paths);
    }
    if(!renderer){
      const c=view.getContext("2d"),d=view.width/fit;
      c.setTransform(d,0,0,d,view.width/2-x*d,view.height/2-y*d);
      c.clearRect(-W,-H,3*W,3*H);c.drawImage(face,0,0,W,H);align();return;
    }
    if(outside){
      if(!air){
        air=buildPlane(T,{exteriorOnly:true,focusControls:true});
        wire=wireFocus(air,air.ink,{},resolution,request);
        attitude.position.set(...exteriorPivot);
        air.root.position.sub(attitude.position);
        attitude.add(air.root);airScene.add(attitude);
        const grid=groundGrid(90,22,0x213148,1,0x3f5268);
        grid.position.y=-3;airScene.add(grid);
      }
      if(selected!==outsideKey){
        wire.select(surfaces[selected]||[],outsideKey===null?700:250);
        outsideKey=selected;
      }
      if(wire.update(t))request();
      const {distance:d,rise}=exteriorCamera(orbit.aspect);
      orbit.position.set(-4+Math.cos(angle)*d,4+rise,Math.sin(angle)*d);orbit.lookAt(-4,4,0);
      const goal=airframePose(state,-.52);
      if(!pose||reduce.matches)pose=goal;
      const dt=Math.min(42,t-last);last=t;
      let moving=false;
      for(const k in goal){
        const delta=goal[k]-pose[k];
        if(Math.abs(delta)<.0004)pose[k]=goal[k];
        else {
          // The surfaces lead the airframe. Ease both back to level on Center.
          const tau=k==="flap"?290:k==="bank"||k==="pitch"?175:75;
          pose[k]+=delta*(1-Math.exp(-dt/tau));moving=true;
        }
      }
      if(moving)request();
      attitude.rotation.set(pose.bank,0,pose.pitch,"YZX");
      air.pose(pose);
      renderer.render(airScene,orbit);return;
    }
    const d=fit*.5/camera.aspect/Math.tan(Math.PI*camera.fov/360);
    camera.position.set(x,-y+d*.30*full,d);camera.lookAt(x,-y,0);
    // Move just the knobs. The panel texture and checklist already reflect
    // the completed step and don't need repainting on every animation frame.
    let shown=state;
    if(travel&&t<travel.until&&!reduce.matches){
      const remaining=((travel.until-t)/260)**2;
      shown={...state,throttle:state.throttle+travel.throttle*remaining,mixture:state.mixture+travel.mixture*remaining};
      request();
    }else travel=null;
    panel.set(shown,showWheels(),wheelInk);
    renderer.render(scene,camera);align();
  }
  function request(){if(!frame&&!hidden)frame=requestAnimationFrame(draw)}
  const stopRestore=repaintOnRestore(renderer,request);
  const ro=new ResizeObserver(()=>{
    width=host.clientWidth||1;height=host.clientHeight||1;
    const ratio=Math.min(devicePixelRatio||1,1.6,2048/width);
    for(const c of [camera,orbit]){c.aspect=width/height;c.updateProjectionMatrix()}
    if(renderer){renderer.setPixelRatio(ratio);renderer.setSize(width,height,false)}
    else{view.width=width*ratio;view.height=height*ratio}
    resolution.set(view.width,view.height);
    wire?.resize();
    clearPreview();
    box=null;request();
  });
  ro.observe(host);
  const io=new IntersectionObserver(([e])=>{hidden=!e.isIntersecting;if(!hidden)request();else clearPreview()});io.observe(host);
  function hit(e){
    const rect=view.getBoundingClientRect(),u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height;
    function target(x,y){
      if(!renderer&&showWheels()&&columns.some(cx=>ctx.isPointInPath(new Path2D(flatWheelPath(cx,state)),x*scale,y*scale)))return "yoke";
      if(!state.glass&&x>=927&&x<=1008&&y>=224&&y<=268)return "flip";
      if(!state.glass&&x>=850&&x<902&&y>223&&y<268)return "mhz";
      if(x>=35&&x<=145&&y>=459&&y<=494)return x<72?"R":x<108?"L":"BOTH";
      if(x>=1054&&x<=1146&&y>=465&&y<577)return "flap"+Math.floor((y-465)/28)*10;
      if(state.glass)return glassTarget(state,x,y);
      const key=atPoint(x,y);
      return key==="yoke"?null:key;
    }
    if(!renderer)return target(curr[0]+(u-.5)*curr[2],curr[1]+(v-.5)*curr[2]*height/width);
    ray.setFromCamera({x:u*2-1,y:1-v*2},camera);
    for(const {object,uv} of ray.intersectObjects(scene.children,true)){
      if(!object.isMesh)continue;
      // Raycaster also intersects children of hidden knobs and wheels.
      if(!object.visible||object.parent?.visible===false)continue;
      if(object.userData.key)return object.userData.key;
      if(object===panel.panel)return target(uv.x*W,(1-uv.y)*H);
    }
  }
  const keyOf=target=>target?.key??target;
  function setPreview(target){
    const key=keyOf(target);
    const part=!key?null:key==="mhz"||key==="flip"?"com":
      ["R","L","BOTH"].includes(key)?"ignition":key.startsWith("flap")?"flaps":key;
    if((hover?.part??null)===part&&hover?.rect===target?.rect)return;
    hover=part?{part,rect:target?.rect,radius:target?.radius}:null;
    if(part)view.dataset.hoverPart=part;
    else delete view.dataset.hoverPart;
    dirty=true;
    request();
  }
  const clearPreview=()=>setPreview(null);
  if(!procedure){
    view.onpointerleave=clearPreview;
    window.addEventListener("blur",clearPreview);
    window.addEventListener("scroll",clearPreview,{passive:true,capture:true});
  }
  view.onpointerdown=e=>{
    if(procedure&&bay!=="outside")return;
    if(e.button!==0||!curr||!e.isPrimary)return;
    clearPreview();
    const key=bay==="outside"?bay:keyOf(hit(e));
    if(!key)return;
    drag={key,x:e.clientX,y:e.clientY,angle,state,changed:false};
    view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(procedure&&bay!=="outside")return;
    if(!e.isPrimary)return;
    if(!drag){
      if(!procedure&&hoverPointer(e)&&!e.buttons&&curr&&!box&&bay!=="outside")setPreview(hit(e));
      else clearPreview();
      return;
    }
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<5&&!drag.changed)return;
    drag.changed=true;
    if(drag.key==="outside"){angle=drag.angle+dx/120;request()}
    else if(drag.key==="yoke")move(Math.round(drag.state.roll+dx),Math.round(drag.state.pitch+dy));
    else {
      const control=drag.key.startsWith("flap")?"flaps":drag.key;
      if(turn(control,drag.state,dx))drag=null;
    }
  };
  view.onpointercancel=view.onlostpointercapture=()=>{drag=null;clearPreview()};
  view.onpointerup=e=>{
    if(!e.isPrimary)return;
    if(drag&&!drag.changed&&drag.key!=="outside"&&keyOf(hit(e))===drag.key)select(drag.key);
    drag=null;
  };
  return {webgl:!!renderer,
    update(s,key,next){
      const reframe=!procedure&&next==="flight"&&(key==="yoke")!==(selected==="yoke");
      if(curr&&(next!==bay||reframe||state.glass!==s.glass||state.single!==s.single))box=bay==="outside"||state.glass!==s.glass?null:{from:curr,until:performance.now()+420};
      if(next!==bay)pose=null;
      if(hover&&(next!==bay||state.glass!==s.glass||state.single!==s.single||selected!==key))clearPreview();
      if(renderer&&s.starting&&!s.practicing&&state?.starting&&s.glass===state.glass&&!reduce.matches&&
        (s.throttle!==state.throttle||s.mixture!==state.mixture)){
        travel={throttle:state.throttle-s.throttle,mixture:state.mixture-s.mixture,until:performance.now()+260};
      }else travel=null;
      state=s;selected=key;bay=next;
      dirty=true;
      request();
    },
    destroy(){
      stopRestore?.();
      window.removeEventListener("blur",clearPreview);
      window.removeEventListener("scroll",clearPreview,true);
      logo.onload=null;badge?.dispose();
      cancelAnimationFrame(frame);io.disconnect();ro.disconnect();dispose(scene);dispose(airScene);tex.dispose();
      renderer?.dispose();renderer?.forceContextLoss();view.remove();face.width=face.height=0;
    }};
}
