// A small, opt-in 3D layer for the three Radio examples. The regular
// trainer still uses its own 2D chart and has no dependency on WebGL.
import * as T from "../../vendor/three/build/three.module.js?v=a9a436c6c2";
import {buildAircraftModel} from "../../radio/js/aircraft-models.js?v=a9a436c6c2";
import {surfacePlan,drawAirport,signBoard} from "../aerodrome.js?v=a9a436c6c2";
import {terrain} from "../terrain.js?v=a9a436c6c2";

function paint(w,h,draw){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  draw(c.getContext("2d"));
  const texture=new T.CanvasTexture(c);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}
function glow(rgb){
  return paint(128,128,c=>{
    const a=c.createRadialGradient(64,64,0,64,64,64);
    for(const [p,alpha] of [[0,1],[.065,1],[.15,.62],[.32,.24],[.56,.08],[1,0]]){
      a.addColorStop(p,`rgba(${p<.06?"255,255,255":rgb},${alpha})`);
    }
    c.fillStyle=a;c.fillRect(0,0,128,128);
  });
}
function plane(parent,w,d,x,y,z,material){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial(material));
  mesh.position.set(x,y,z);mesh.rotation.x=-Math.PI/2;
  parent.add(mesh);return mesh;
}

function airfield(plan,anisotropy,lights){
  const group=new T.Group(),chart=new T.Group(),perspective=new T.Group();
  const bounds={u:100,v:-126,width:216,height:144},k=16;
  const {u,v,width,height}=bounds;
  const surface=paint(width*k,height*k,c=>{
    c.setTransform(k,0,0,k,-u*k,-v*k);
    terrain(c,plan,bounds,k);drawAirport(c,plan,k,0,{showSigns:false});
  });
  surface.anisotropy=anisotropy;
  plane(group,width,height,u+width/2,0,v+height/2,{map:surface});
  plane(perspective,600,440,223,-.06,-22,{color:0x152935});
  group.add(chart,perspective);
  const t=plan.connectors.find(t=>t.id==="M");
  const board=paint(544,288,c=>signBoard(c,272,130,200,[["loc",t.id],["rw",t.rw]]));
  board.anisotropy=anisotropy;
  plane(chart,10.88,5.76,t.x+12.4,.08,t.y,{map:board,transparent:true});
  const sign=plane(perspective,4.56,2.42,t.x+9.4,1.21,t.y,{map:board,transparent:true});
  sign.rotation.set(0,Math.PI,0);
  // Blue taxiway edge fixtures and white runway lights. The painted
  // positions live on the same surface as the 2D field chart.
  const post=new T.CylinderGeometry(.043,.075,.32,6);
  const steel=new T.MeshBasicMaterial({color:0x869aa6});
  function lamp(x,z,blue){
    const support=new T.Mesh(post,steel);support.position.set(x,.16,z);perspective.add(support);
    const light=new T.Sprite(new T.SpriteMaterial({map:blue?lights.blue:lights.white,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    light.position.set(x,.38,z);light.scale.setScalar(blue?1.75:1.38);perspective.add(light);
  }
  for(let i=-87;i<-58;i+=8)for(const side of [-1,1])lamp(t.x+side*(plan.tw/2+.8),i,true);
  for(let x=132;x<264;x+=9){
    for(const side of [-1,1])if(side>0||Math.abs(x-t.x)>9)lamp(x,plan.y+side*(plan.width/2+1),false);
  }
  // Two quiet ridgelines beyond the far edge of the airport.
  for(const layer of [0,1]){
    const path=new T.Shape();
    path.moveTo(-320,-8);
    for(let x=-320;x<=320;x+=3){
      const a=x+49*layer;
      path.lineTo(x,9+layer*9+3.2*Math.cos(.083*a)+1.7*Math.cos(.21*a)+.9*Math.cos(.79*a));
    }
    path.lineTo(320,-8);
    const ridge=new T.Mesh(new T.ShapeGeometry(path),new T.MeshBasicMaterial({
      color:layer?0x456581:0x203f54,side:T.DoubleSide,fog:false}));
    ridge.position.set(215,0,55+57*layer);perspective.add(ridge);
  }
  return {group,chart,perspective};
}

export function createScene(canvas,w){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  const scene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.05,500);
  const camera=new T.PerspectiveCamera(40,2,.08,620);
  const glowMaps={white:glow("244,250,255"),red:glow("255,38,21"),green:glow("50,255,132"),blue:glow("38,165,255")};
  const plan=surfacePlan(w),field=airfield(plan,Math.min(8,renderer.capabilities.getMaxAnisotropy()),glowMaps);
  scene.add(field.group);
  const shadow=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,"#030711ee");g.addColorStop(.46,"#04091296");g.addColorStop(1,"#06101900");
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function add(kind,player=false){
    const model=buildAircraftModel(T,kind,glowMaps,{isPlayer:player});
    const base=new T.Group();scene.add(base);base.add(model.root);
    if(kind!=="sr22"){
      plane(base,8,10,-.5,.015,.32,{map:shadow,transparent:true,depthWrite:false});
      plane(base,3,10,0,.02,.32,{map:shadow,transparent:true,depthWrite:false});
    }
    // The course wireframe normally writes invisible depth masks against
    // empty navy paper. Give those same masks a shaded skin on the map so
    // taxiway lines and bright lights stay behind the airframe.
    const skin=new T.MeshStandardMaterial({color:player?0x305779:0x2d5070,roughness:.85,
      metalness:.09,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
    model.root.traverse(o=>{
      if(o.isSprite)o.scale.multiplyScalar(.67);
      if(o.isMesh&&o.material.colorWrite===false){
        if(!o.geometry.getAttribute("normal"))o.geometry.computeVertexNormals();
        o.material=skin;
      }
    });
    return {model,base};
  }
  const own=add("c172",true),lead=add("mooney"),cirrus=add("sr22");
  scene.add(new T.HemisphereLight(0xd3ebff,0x476384,1.65));
  const key=new T.DirectionalLight(0xfff8dd,2.2);key.position.set(4,8,-5);scene.add(key);
  const fog=new T.FogExp2(0x5484a6,.013);
  function pose(a,p,t,scale,strobe){
    const {base,model}=a;
    base.scale.setScalar(scale);
    base.position.set(p.u,.04,p.v);
    base.rotation.y=(90-(p.hdg-w.frame.angle))*Math.PI/180;
    model.pose({altitude:p.ft,prop:22*t,wheel:0,wheelN:0,steer:0,rud:0,flap:0,ail:0,elev:0,extension:1});
    const l=model.lights;
    l.strobeL.visible=l.strobeR.visible=strobe&&(t%1.44<.046||Math.abs(t%1.44-.19)<.027);
    l.beacon.material.opacity=.21+.74*Math.pow(.5+.5*Math.cos(t*5),7);
    if(l.landing)l.landing.material.opacity=strobe?.62:.13;
  }
  function frame(span,aspect,fx=.5,fy=.5){
    ortho.left=-span*fx;ortho.right=span*(1-fx);
    ortho.top=span/aspect*fy;ortho.bottom=-span/aspect*(1-fy);
    ortho.updateProjectionMatrix();
  }
  let last="";
  return (view,t,width,height)=>{
    const ratio=Math.min(2,Math.max(1.5,window.devicePixelRatio));
    const size=[width,height,ratio].join();
    if(size!==last){renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);last=size;}
    const aspect=width/height,near=width<=720,traffic=view==="traffic",side=view==="runway";
    const cam=side?camera:ortho;
    scene.fog=side?fog:null;
    field.group.visible=own.base.visible=lead.base.visible=!traffic;
    field.chart.visible=!side;field.perspective.visible=side;
    cirrus.base.visible=traffic;
    if(traffic){
      pose(cirrus,{u:0,v:0,hdg:90+w.frame.angle,ft:350},t+.57,1,true);
      cirrus.base.rotation.x=.10+.035*Math.sin(t*.58);
      cirrus.base.rotation.z=-.035;
      frame(near?10.7:Math.max(15.2,7.6*aspect),aspect,near?.55:.665,near?.60:.532);
      ortho.position.set(10+.94*Math.sin(.38*t),5.6,-9.6);ortho.lookAt(0,.82,0);
    }else{
      const pos=w.own.p,start=w.departingLead.p;
      const elapsed=Math.max(0,t-5.7);
      const dist=(start.u+45)*(elapsed/14)**2;
      pose(own,pos,t+.36,side?1:1.37,false);
      pose(lead,{...start,u:start.u-dist},t+.04,side?1:1.36,true);
      if(side){
        camera.fov=near?51:42;camera.aspect=aspect;
        camera.position.set(pos.u+(near?2.75:3.6)+.72*Math.sin(t*.36),6.32,pos.v-(near?16.3:12.75));
        camera.lookAt(pos.u+(near?1.55:.91),1.87,pos.v+3.35);camera.updateProjectionMatrix();
      }else{
        const cx=222-Math.min(14,dist*.38);
        frame(Math.max(near?63:65,54*aspect),aspect);
        ortho.position.set(cx+13.5,73,-55+49);ortho.lookAt(cx,0,-55);
      }
    }
    renderer.render(scene,cam);
    const label=(a,h)=>{
      const v=a.base.position.clone();v.y=h;v.project(cam);
      return [(1+v.x)*width/2,(1-v.y)*height/2];
    };
    return [label(own,10.6),label(lead,11.3)];
  };
}
