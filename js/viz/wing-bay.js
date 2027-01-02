// A cut section of a metal wing, skin removed. PHAK ch. 3, AMT Airframe
// ch. 1. Illustrative sections and spacing, not a parts drawing of a 172.
// Same aircraft axes as the structure viewer (+x forward, +z starboard).
import * as THREE from "../../vendor/three/build/three.course.min.js?v=026efb1c50";
import { GOLD, IVORY } from "./wire-palette.js?v=026efb1c50";

export const members = new Set(["spar","rib","wstr"]);
export const labels = [
  ["SPARS","resist bending",true,"spar","t"],
  ["STRINGERS","stiffen skin",true,"wstr","t"],
  ["LEADING EDGE","faces forward",false,"nose","b"],
  ["RIBS","hold shape",true,"rib","b"]
];
export const view = {az:-37,el:23,tg:[0,0,0]};

export function wingBay(merge) {
  const scene=new THREE.Scene(), solids={spar:[],cap:[],rib:[],flange:[],wstr:[],rim:[]};
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const chord=5.2, span=9.4, end=span/2;
  const x=u=>chord*(.5-u);
  // Use the same section for the rib, caps, stringers and their leaders.
  const camber=u=>.29*u*(1-u);
  const thickness=u=>3.35*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1015*u**4);
  const y=(u,side=1)=>camber(u)+side*thickness(u);
  const surface=(u,z)=>v(x(u),y(u),z);

  function beam(list,u,center,width,height){
    list.push(new THREE.BoxGeometry(width,height,span).translate(x(u),center,0));
  }
  // Wrap two narrow edge strips around the nose and trailing edge.
  // The broad skins are off so each rib can be followed across the chord.
  function strip(a,b,z,width,side){
    const points=[],indices=[],n=24;
    for(let i=0;i<=n;i++){
      const u=a+(b-a)*(i/n)**(a===0?2:1);
      const h=y(u,side)+(u===0?0:.007*side);
      points.push(x(u),h,z-width/2,x(u),h,z+width/2);
      if(i){const j=2*i;indices.push(j-2,j-1,j,j,j-1,j+1);}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }
  for(const side of [1,-1]){
    solids.rim.push(strip(0,.052,0,span,side),strip(.945,1,0,span,side));
  }
  for(const u of [.22,.68]){
    beam(solids.spar,u,camber(u),.065,2*thickness(u)-.06);
    for(const side of [-1,1])beam(solids.cap,u,y(u,side)-.035*side,.20,.065);
  }
  for(const u of [.085,.38,.535,.825]){
    for(const side of [-1,1])beam(solids.wstr,u,y(u,side)-.032*side,.075,.064);
  }

  // Lightening holes leave material at the two spar stations. Sample
  // more closely at the nose, where curvature changes fastest.
  const section=new THREE.Shape();
  section.moveTo(x(0),0);
  for(const side of [1,-1]) for(let i=0;i<=28;i++){
    const u=(side>0?i/28:1-i/28)**2;
    section.lineTo(x(u),y(u,side));
  }
  for(const [u,r] of [[.11,.178],[.31,.232],[.455,.215],[.59,.166],[.76,.103]]){
    const cut=new THREE.Path();
    cut.absarc(x(u),camber(u),r,0,Math.PI*2,true);
    section.holes.push(cut);
  }
  const rib=new THREE.ShapeGeometry(section,8);
  const station=i=>(i/6-.5)*(span-.08);
  for(let i=0;i<=6;i++){
    solids.rib.push(rib.clone().translate(0,0,station(i)));
    for(const side of [1,-1])solids.flange.push(strip(.052,.945,station(i),.115,side));
  }
  rib.dispose();

  // Shared surface batches and their outlines. No allocation on a turn.
  const layers=[];
  for(const [name,geometries] of Object.entries(solids)){
    const key=name==="cap"?"spar":name==="flange"?"rib":name;
    const shape=merge(geometries);
    const rim=name==="rim";
    if(rim){
      const p=shape.attributes.position,colors=[];
      // Soft highlight on the rolled leading edge.
      for(let i=0;i<p.count;i++){
        const h=p.getY(i),t=.24+.74*Math.exp(-((h-.112)**2)/.0045);
        colors.push(t,t,t);
      }
      shape.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    }
    const skin=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:rim,polygonOffset:true,
      polygonOffsetFactor:1,polygonOffsetUnits:1});
    const edge=new THREE.LineBasicMaterial();
    scene.add(new THREE.Mesh(shape,skin),new THREE.LineSegments(new THREE.EdgesGeometry(shape,24),edge));
    layers.push({name,key,skin,edge});
  }

  const anchors={spar:surface(.22,2.62),wstr:surface(.535,-2.44),
    nose:surface(0,station(4)),rib:surface(.395,station(0))};
  const bounds=[];
  for(const u of [0,.1,.3,.7,1])for(const side of [-1,1])for(const z of [-end,end])
    bounds.push(v(x(u),y(u,side)+side*.025,z));
  return {
    scene,bounds,anchors,
    paint(key,preview){
      for(const layer of layers){
        if(layer.name==="rim"){
          layer.skin.color.setHex(0x6283a5);
          layer.edge.color.setHex(0x98b3ce);
          continue;
        }
        const over=layer.key===preview;
        const lit=!preview&&layer.key===key;
        const thin=["flange","cap","wstr"].includes(layer.name);
        layer.edge.color.setHex(over?IVORY:lit?GOLD:0x90aac6);
        layer.skin.color.setHex(over?0x91a9be:lit?(thin?0xe1a237:0x955a17):(thin?0x526e8a:0x203950));
      }
    },
    dispose(){ for(const o of scene.children){o.geometry.dispose();o.material.dispose();} }
  };
}
