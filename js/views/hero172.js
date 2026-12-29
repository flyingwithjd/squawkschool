// Same six lesson models in both previews. The fixed camera only needs
// the packed exterior, outline normals and stroke timing from build-fleet.mjs.
import {centers} from "../viz/airframe-centers.js?v=f818a7bc6f";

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

// One progressively traced shape per pass. The depth mask stays fixed.
// The opposite endpoint follows the leading endpoint until the line is
// drawn. Only the angle and trace fraction change on an animation frame.
const vertex = `
attribute vec3 point, other, ink;
attribute vec2 times;
attribute vec4 flanks;
uniform vec2 az, el, lens;
uniform vec3 paper;
uniform float distanceToCenter, progress, pass;
varying vec4 color;
vec3 project(vec3 p){
  float across=p.x*az.x-p.z*az.y;
  float along=p.x*az.y+p.z*az.x;
  float up=p.y*el.y-along*el.x;
  return vec3(vec2(across,up)/lens,distanceToCenter-along*el.y-p.y*el.x);
}
vec3 normalFromOct(vec2 uv){
  vec3 n=vec3(uv,1.-abs(uv.x)-abs(uv.y));
  n.xy-=sign(n.xy)*max(-n.z,0.);
  return n;
}
void main(){
  vec3 p=project(point);
  gl_Position=vec4(p.xy,p.z-8.,p.z);
  color=vec4(0.);
  if(pass<.5)return;
  float start=min(times.x,times.y);
  if(progress<=start){
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  // Both endpoints make the same silhouette decision as the plane turns.
  if(dot(flanks,flanks)>0.){
    vec3 eye=vec3(az.y*el.y,el.x,az.x*el.y)*distanceToCenter-(point+other)*.5;
    if(dot(eye,normalFromOct(flanks.xy))*dot(eye,normalFromOct(flanks.zw))>0.){
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
  }
  vec3 q=project(other);
  if(times.x>times.y && progress<times.x){
    vec3 end=mix(q,p,(progress-times.y)/(times.x-times.y));
    gl_Position=vec4(end.xy,end.z-8.,end.z);
  }
  float fade=smoothstep(0.,.055,progress-start);
  if(pass<1.5){
    color=vec4(.596,.722,.839,.19536*fade);
    return;
  }
  // Match airframe-wire's two front strokes and lighter internal ribs.
  vec2 dir=(q.xy*p.z-p.xy*q.z)*paper.xy;
  vec2 normal=vec2(-dir.y,dir.x)/max(length(dir),1e-6);
  float side=(times.x>times.y)==(pass>2.5)?1.:-1.;
  bool rib=ink.r<.70, rim=ink.r>.85;
  float weight=clamp(paper.z*(rib?.77:rim?1.39:1.),1.,1.98);
  gl_Position.xy+=normal*gl_Position.w*side*(weight-1.)/paper.xy;
  float tip=max(0.,1.-abs(progress-times.x)/.068);
  float opacity=.88*((rib?.36:rim?.82:.61)+.18*.88);
  color=vec4(mix(ink,vec3(1.),tip),opacity*fade);
}`;
const fragment = `
precision mediump float;
varying vec4 color;
void main(){gl_FragColor=color;}`;

function renderer(canvas){
  const gl=canvas.getContext("webgl",{antialias:true,alpha:true,powerPreference:"low-power"});
  if(!gl) throw Error("WebGL unavailable");
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const attr=name=>gl.getAttribLocation(program,name);
  const pos=attr("point"),other=attr("other"),ink=attr("ink"),times=attr("times");
  const flanks=attr("flanks"),stride=52; // Eleven floats and four signed shorts
  const uniform=name=>gl.getUniformLocation(program,name);
  const az=uniform("az"),el=uniform("el"),lens=uniform("lens"),distance=uniform("distanceToCenter"),
    progress=uniform("progress"),pass=uniform("pass"),paper=uniform("paper");
  const skin=gl.createBuffer(),index=gl.createBuffer(),lines=gl.createBuffer();
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.enableVertexAttribArray(pos);
  let coords,skinCount,faceCount,lineCount,hiddenCount;
  function model(buffer){
    const [n,v,f,l,h]=new Uint16Array(buffer,0,5);
    skinCount=v; faceCount=f; lineCount=l; hiddenCount=h;
    const colors=new Uint8Array(buffer,10,12);
    coords=Float32Array.from(new Int16Array(buffer,22,n*3),x=>x/1024);
    const faces=new Uint16Array(buffer,22+n*6,f);
    const endpoints=new Uint16Array(buffer,22+n*6+f*2,l);
    const timing=new Uint8Array(buffer,endpoints.byteOffset+endpoints.byteLength,l);
    const normals=new Int16Array(buffer,timing.byteOffset+l);
    const data=new Float32Array(l*stride/4),shorts=new Int16Array(data.buffer);
    for(let i=0;i<l;i++){
      const at=i*stride/4;
      const a=(endpoints[i]&16383)*3,b=(endpoints[i^1]&16383)*3,c=(endpoints[i]>>14)*3;
      for(let k=0;k<3;k++){
        data[at+k]=coords[a+k];
        data[at+3+k]=coords[b+k];
        data[at+6+k]=colors[c+k]/255;
      }
      data[at+9]=timing[i]/255;
      data[at+10]=timing[i^1]/255;
      if(i>=h){
        const pair=((i-h)>>1)*4;
        for(let k=0;k<4;k++)shorts[(at+11)*2+k]=normals[pair+k];
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,skin);
    gl.bufferData(gl.ARRAY_BUFFER,coords,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,lines);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  }
  function fit(elevation,ratio){
    const se=Math.sin(elevation),ce=Math.cos(elevation);
    const ty=Math.tan(8*Math.PI/180),tx=ty*canvas.width/canvas.height;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(el,se,ce);
    gl.uniform2f(lens,tx,ty);
    const factor=Math.min(1.48,Math.max(.82,(canvas.width/(600*ratio))**.43));
    gl.uniform3f(paper,canvas.width,canvas.height,ratio*factor);
    // Maximize the projected extent over the whole turn, once per resize.
    const side=Math.hypot(ce,1/(tx*.91)),top=1/(ty*.84);
    let reach=0;
    for(let i=0;i<skinCount*3;i+=3){
      const r=Math.hypot(coords[i],coords[i+2]),y=coords[i+1];
      reach=Math.max(reach,side*r+se*y,Math.abs(ce-top*se)*r+(se+top*ce)*y,
        Math.abs(ce+top*se)*r+(se-top*ce)*y);
    }
    gl.uniform1f(distance,reach);
  }
  function draw(angle,t){
    gl.uniform2f(az,Math.sin(angle),Math.cos(angle));
    gl.uniform1f(progress,t);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.colorMask(false,false,false,false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1,1);
    gl.bindBuffer(gl.ARRAY_BUFFER,skin);
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
    gl.uniform1f(pass,0);
    gl.drawElements(gl.TRIANGLES,faceCount,gl.UNSIGNED_SHORT,0);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.depthMask(false);
    gl.colorMask(true,true,true,true);
    gl.bindBuffer(gl.ARRAY_BUFFER,lines);
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,stride,0);
    gl.enableVertexAttribArray(other);
    gl.enableVertexAttribArray(ink);
    gl.enableVertexAttribArray(times);
    gl.enableVertexAttribArray(flanks);
    gl.vertexAttribPointer(other,3,gl.FLOAT,false,stride,12);
    gl.vertexAttribPointer(ink,3,gl.FLOAT,false,stride,24);
    gl.vertexAttribPointer(times,2,gl.FLOAT,false,stride,36);
    gl.vertexAttribPointer(flanks,4,gl.SHORT,true,stride,44);
    gl.uniform1f(pass,1);
    gl.depthFunc(gl.GREATER);
    gl.drawArrays(gl.LINES,0,hiddenCount);
    gl.uniform1f(pass,2);
    gl.depthFunc(gl.LEQUAL);
    gl.drawArrays(gl.LINES,0,lineCount);
    gl.uniform1f(pass,3);
    gl.drawArrays(gl.LINES,0,lineCount);
    gl.disableVertexAttribArray(flanks);
    gl.disableVertexAttribArray(other);
    gl.disableVertexAttribArray(ink);
    gl.disableVertexAttribArray(times);
  }
  function destroy(){
    for(const buffer of [skin,index,lines])gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return {model,fit,draw,destroy};
}

const models=new Map();
async function aircraftData(id){
  if(!fleet.includes(id))throw Error("Unknown preview");
  if(!models.has(id)){
    const url=new URL("/assets/fleet/"+id+".bin",import.meta.url);
    url.search=new URL(import.meta.url).search;
    const response=await fetch(url);
    if(!response.ok)throw Error("Aircraft unavailable");
    const buffer=await response.arrayBuffer();
    // Check prefetched aircraft before erasing the one on screen.
    const [n,v,f,l,h]=new Uint16Array(buffer,0,5);
    if(!n || !v || !f || !l || v>n || h>l || buffer.byteLength!==22+n*6+f*2+l*3+(l-h)*4)throw Error("Incomplete aircraft");
    models.set(id,buffer);
  }
  return models.get(id);
}

export async function mountHero172(host,compact=false,aircraft="c172"){
  const fig=document.createElement("figure");
  fig.className="hero172";
  fig.setAttribute("aria-hidden","true");
  fig.innerHTML='<div class="hero172-stage"><canvas></canvas></div>';
  const stage=fig.firstChild,canvas=stage.firstChild;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const radians=Math.PI/180, angle=(compact?-55:homeView.az)*radians;
  const elevation=(compact?14:homeView.el)*radians;
  let view,raf=0,visible=false,resize=true,pass=0,last=0,elapsed=0,active,wanted,prepared,dead=false,entering=true;
  const quiet=()=>motion.matches || navigator.connection?.saveData;
  function kick(){
    if(visible && !dead && !document.hidden && !raf && active) raf=requestAnimationFrame(frame);
  }
  function activate(id,buffer){
    view.model(buffer);
    active=stage.dataset.aircraft=id;
    resize=true;
  }
  function frame(now){
    raf=0;
    if(dead || !visible || document.hidden || !fig.isConnected)return;
    if(last && now-last<1000/(compact?18:30)-1){ kick(); return; }
    if(quiet()){
      if(!compact && active!=="c172")activate("c172",models.get("c172"));
      elapsed=pass=last=0;
      entering=false;
      prepared=null;
    }else{
      if(last)elapsed+=Math.min(80,now-last);
      last=now;
    }
    if(!compact && elapsed>=duration){
      elapsed-=duration;
      pass++;
      entering=prepared && models.has(prepared);
      if(entering)activate(prepared,models.get(prepared));
      prepared=null;
    }
    if(resize){
      const ratio=Math.min(devicePixelRatio||1,1.5);
      canvas.width=Math.max(1,Math.round(stage.clientWidth*ratio));
      canvas.height=Math.max(1,Math.round(stage.clientHeight*ratio));
      view.fit(elevation,ratio);
      resize=false;
    }
    if(!compact && elapsed>traceMs && elapsed<duration-traceMs && !prepared){
      const id=fleet[(pass+1)%fleet.length];
      prepared=id;
      aircraftData(id).catch(()=>{});
    }
    // Only erase if the next plane is already available at the handoff.
    if(!compact && elapsed>=duration-traceMs && prepared && !models.has(prepared))prepared=null;
    const trace=quiet()?1:compact?Math.min(1,elapsed/1050):
      Math.min(1,entering?elapsed/traceMs:1,prepared?(duration-elapsed)/traceMs:1);
    view.draw(angle+(compact?0:(pass+elapsed/duration)*turn),trace);
    if(!quiet() && (!compact || trace<1))kick();
  }
  async function setAircraft(id){
    if(dead)return fallback(id);
    if(wanted===id)return;
    wanted=id;
    if(active===id)return;
    try{
      const buffer=await aircraftData(id);
      if(dead || wanted!==id)return;
      activate(id,buffer);
      last=elapsed=0;
      kick();
    }catch{ if(!dead && wanted===id) fallback(id); }
  }
  function wake(){ last=0; kick(); }
  const size=new ResizeObserver(()=>{resize=true;kick()});
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});
  const removed=new MutationObserver(()=>{if(!fig.isConnected)destroy()});
  function destroy(){
    if(dead)return;
    dead=true;
    cancelAnimationFrame(raf);
    removed.disconnect();
    size.disconnect();
    visibility.disconnect();
    motion.removeEventListener("change",wake);
    document.removeEventListener("visibilitychange",wake);
    view?.destroy();
  }
  function fallback(id){
    destroy();
    canvas.remove();
    stage.classList.add("static-airframe");
    stage.dataset.aircraft=id;
    const path=!compact?"/assets/skyhawk-home.webp":id==="c172"?"/assets/skyhawk-quarter.webp":"/radio/css/"+id+".webp";
    stage.style.backgroundImage='url("'+new URL(path,import.meta.url)+'")';
  }
  try{
    const buffer=await aircraftData(aircraft);
    if(!host.isConnected)return;
    view=renderer(canvas);
    activate(aircraft,buffer);
    canvas.addEventListener("webglcontextlost",()=>{if(!dead)fallback(active)});
    size.observe(stage);
    visibility.observe(stage);
    removed.observe(document.body,{childList:true,subtree:true});
    motion.addEventListener("change",wake);
    document.addEventListener("visibilitychange",wake);
  }catch{ fallback(aircraft); }
  if(!host.isConnected){destroy();return;}
  host.append(fig);
  return {destroy,setAircraft};
}
