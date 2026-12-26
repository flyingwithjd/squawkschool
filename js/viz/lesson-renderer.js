// Lessons use unlit surfaces, wire edges and a few illustrated effects.
// Keep the same scene, camera, controls and hit tests if the device has no
// WebGL context. The CPU drawing code is downloaded only on those devices.
import { WebGLRenderer } from "three";

// WebKit can hit its context limit on a fast trip through a lesson even
// when every old renderer has already been disposed. Keep one empty, 1px
// drawing surface for each antialias setting. Scenes are never cached here.
const idle=new Map();
const keys=new WeakMap();
let expiry;
function discard(gl){
  if(!gl.isContextLost())gl.getExtension("WEBGL_lose_context")?.loseContext();
}
function dropIdle(){
  clearTimeout(expiry);
  for(const gl of idle.values())discard(gl);
  idle.clear();
}
if(typeof window!=="undefined")window.addEventListener("pagehide",dropIdle);

export function releaseLessonRenderer(renderer){
  const canvas=renderer.domElement;
  canvas.remove();
  if(renderer.isDiagram){renderer.dispose();return;}
  const gl=renderer.getContext(),key=keys.get(canvas);
  if(!gl.isContextLost())renderer.resetState();
  renderer.dispose();
  if(gl.isContextLost())return;
  if(idle.has(key)){discard(gl);return;}
  // Texture upload flags survive both renderer disposal and a resize.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  canvas.width=canvas.height=1;
  canvas.removeAttribute("style");
  // A reused diagram must never announce the previous lesson's parts.
  canvas.removeAttribute("aria-label");
  canvas.removeAttribute("role");
  delete canvas._flowPhase;
  idle.set(key,gl);
  // Leave a short window for another diagram. Long reading sessions,
  // quizzes and other tools should not reserve graphics resources.
  clearTimeout(expiry);
  expiry=setTimeout(dropIdle,60000);
}

export function lessonRenderer(options){
  const key=options.antialias;
  const saved=idle.get(key);
  idle.delete(key);
  const canvas=saved&&!saved.isContextLost()?saved.canvas:document.createElement("canvas");
  // Acquire the context on this canvas, using the same attributes as
  // Three. A WebGL2 API may exist even when all GPU contexts are busy.
  // Reusing this canvas avoids consuming an extra context just to test.
  let gl;
  try{
    gl=canvas.getContext("webgl2",{alpha:true,antialias:options.antialias,powerPreference:options.powerPreference});
  }catch{/* Some managed browsers throw when WebGL is blocked. */}
  if(gl){
    keys.set(canvas,key);
    return new WebGLRenderer({...options,canvas});
  }
  const ctx=canvas.getContext("2d",{alpha:!!options.alpha});
  if(!ctx)throw new Error("No drawing context available");
  canvas.dataset.renderer="diagram";
  const info={render:{frame:0,calls:0,triangles:0},memory:{geometries:0,textures:0}};
  let ratio=1,request=1,color=0,alpha=1,dead=false,draw=null,pending;
  import("./line-plot.js?v=9607af86fd").then(({plotter})=>{
    if(dead)return;
    draw=plotter(ctx,info);
    if(pending)draw(...pending,color,alpha);
    pending=null;
  });
  return {
    domElement:canvas,info,debug:{},isDiagram:true,
    getPixelRatio:()=>ratio,
    setPixelRatio(n){request=n;},
    setSize(w,h,style=true){
      // Bound the CPU and memory cost independently of Retina pixel density.
      ratio=Math.min(request,1.5,Math.sqrt(480000/Math.max(1,w*h)));
      const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
      if(canvas.width!==width)canvas.width=width;
      if(canvas.height!==height)canvas.height=height;
      if(style){canvas.style.width=w+"px";canvas.style.height=h+"px";}
    },
    getDrawingBufferSize(out){return out.set(canvas.width,canvas.height);},
    setClearColor(c,a){color=c;alpha=a;},
    render(scene,camera){
      if(dead)return;
      if(draw)draw(scene,camera,color,alpha);
      else pending=[scene,camera];
    },
    dispose(){dead=true;draw=null;pending=null;canvas.width=canvas.height=1;}
  };
}
