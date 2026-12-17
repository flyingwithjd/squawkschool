import * as THREE from "three";

// Looking out from the airport, 0° is +X and 90° is +Z. Both ridges
// surround the most distant fixes. Only the sky dome moves with the camera.
const rad=Math.PI/180;
const wave=(angle,n,phase=0)=>Math.sin((n*angle+phase)*rad);
const rise=(angle,center,width)=>Math.max(0,1-Math.abs((angle-center+540)%360-180)/width);

// Keep the pass open between the two high ridges. The small secondary
// shoulders break up the outline below the summits.
const peaks=[[6,27,200],[33,15,165],[77,31,270],[112,24,115],[123,19,245],
  [141,20,281],[157,14,121],[190,30,236],[205,16,145],[228,21,262],
  [252,17,149],[283,40,228],[305,25,181],[332,15,224]];
function alpine(a){
  let high=0;
  for(const [center,width,height] of peaks)high=Math.max(high,height*rise(a,center,width));
  return 99+high+wave(a,27)*20+wave(a,69)*10+wave(a,157)*6;
}

const buttes=[[9,23,125],[44,9,174],[79,17,116],[99,8,212],[112,5,182],
  [135,26,146],[158,5,144],[172,11,212],[203,22,153],[226,7,229],
  [256,32,120],[299,15,183],[323,8,135],[339,6,150]];
function mesa(a){
  let high=0;
  for(const [center,width,height] of buttes){
    const side=rise(a,center,width);
    const cap=Math.min(1,Math.max(0,side*8-3.6));
    high=Math.max(high,height*(.44*side+.56*cap));
  }
  return 49+high+wave(a,12)*10+wave(a,32)*4+wave(a,85)*3;
}

const horizons={
  // Gentle, overlapping pasture ridges.
  KSQA:{sky:"#202e49",rim:"#796054",edge:0x76959d,crest:0x233241,
    height:a=>93+33*wave(a,4)+20*wave(a,9)+7*wave(a,17)+3*wave(a,42)},
  KSQT:{sky:"#172e49",rim:"#406181",edge:0x85aed4,crest:0x283f59,height:alpine},
  // Low headlands with long breaks out to sea.
  KSQM:{sky:"#142e45",rim:"#416061",edge:0x629aa5,crest:0x1a3543,
    height:a=>Math.max(3,36+54*wave(a,3,-14)+24*wave(a,8)+10*wave(a,21)+4*wave(a,31))},
  KSQR:{sky:"#272c49",rim:"#84524c",edge:0xb38c83,crest:0x392d40,height:mesa},
  // A low, cool backdrop leaves room for the city.
  KSQI:{sky:"#182446",rim:"#514e72",edge:0x768ab7,crest:0x222a49,
    height:a=>Math.max(8,49+32*wave(a,4)+20*wave(a,9)+10*wave(a,16)+4*wave(a,33))},
};

export const horizonFor=id=>horizons[id] || horizons.KSQT;

// Two static draw calls for the entire 360° backdrop, including the
// contour lines. Shared endpoints keep the skyline closed around the field.
export function addHorizon(root,center,horizon){
  const pos=[],colors=[],indices=[],wire=[],ink=[];
  const color=new THREE.Color();
  const edge=new THREE.Color(horizon.edge);
  const alpineField=horizon.height===alpine;
  const n=alpineField || horizon.height===mesa ? 720 : 360;
  const line=(from,to,strength)=>{
    wire.push(...from,...to);
    color.copy(edge).multiplyScalar(strength);
    ink.push(color.r,color.g,color.b,color.r,color.g,color.b);
  };
  for(const far of [true,false]){
    const r=far ? 3350 : 2750;
    const start=pos.length/3;
    const base=new THREE.Color(far ? 0x111a2a : 0x090f19);
    const top=new THREE.Color(horizon.crest).multiplyScalar(far ? 1 : .38);
    const ring=[];
    for(let i=0;i<n;i++){
      const a=i*360/n;
      const h=far ? horizon.height(a) : horizon.height(a+47)*.44;
      const x=Math.cos(a*rad),z=Math.sin(a*rad);
      const point=(v)=>[center.x+x*(r-180*(1-v)), -30+(h+30)*v,center.z+z*(r-180*(1-v))];
      const peak=point(1);
      pos.push(...point(0),...peak);
      color.copy(top).multiplyScalar(1+.08*wave(a,18));
      colors.push(base.r,base.g,base.b,color.r,color.g,color.b);
      ring.push([peak,point(.75+.06*wave(a,7)),point(.45+.05*wave(a,5)),point(.14)]);
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n, k=start+i*2, l=start+j*2;
      indices.push(k,k+1,l+1,k,l+1,l);
      const a=ring[i],b=ring[j];
      line(a[0],b[0],far && alpineField && a[0][1]>250 ? .85 : .33);
      line(a[1],b[1],.17);
      line(a[2],b[2],.11);
      if(i%6===0 && a[0][1]>65){
        const rib=ring[(i+3)%n];
        line(a[0],rib[3],.13);
      }
    }
  }
  const geometry=(positions,shades)=>new THREE.BufferGeometry()
    .setAttribute("position",new THREE.Float32BufferAttribute(positions,3))
    .setAttribute("color",new THREE.Float32BufferAttribute(shades,3));
  const strip=geometry(pos,colors);
  strip.setIndex(indices);
  const material={vertexColors:true,fog:false,toneMapped:false};
  const ridge=new THREE.Mesh(strip,new THREE.MeshBasicMaterial({...material,
    polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2,side:THREE.DoubleSide}));
  ridge.renderOrder=-2;
  root.add(ridge,new THREE.LineSegments(geometry(wire,ink),new THREE.LineBasicMaterial({
    ...material,transparent:true,opacity:.53,depthWrite:false
  })));
}
