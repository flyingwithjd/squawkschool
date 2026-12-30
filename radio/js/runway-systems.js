import * as T from "three";
import {runwaySections} from "./pavement.js?v=16d70d56b2";
import {designator,runwayPlan,runwayPaint,lahsoPaint,taxiPaint} from "./runway-markings.js?v=16d70d56b2";
import {airportLights,taxiEdgeLights} from "./runway-lights.js?v=16d70d56b2";

// Batch all opaque markings, sign frames, blue light posts and guard heads.
// The trainer expands pavement widths for readability. Stations along the
// runway use declared lengths, across it use declared widths. Designator
// glyphs have one uniform scale so their stencils never change shape.
const WHITE=0xeeeef1,YELLOW=0xf6c12c,DARK=0x0c111a,STEEL=0x445065;
const xyz=([x,z],h)=>[x,h,z];
const frame=({x,z,angle=0})=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  return (r,f)=>[x+r*c+f*s,z-r*s+f*c];
};

function geometry(root){
  const pos=[],rgb=[],color=new T.Color();
  function triangle(a,b,c,tone){
    pos.push(...a,...b,...c);
    color.setHex(tone);
    for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
  }
  function quad(a,b,c,d,tone){
    triangle(a,b,c,tone);triangle(a,c,d,tone);
  }
  function paint(at,x,t,w,l,tone,y=.083){
    const a=x-w/2,b=x+w/2;
    quad(xyz(at(a,t),y),xyz(at(a,t+l),y),xyz(at(b,t+l),y),xyz(at(b,t),y),tone);
  }
  function box(at,x,z,w,d,y,h,tone){
    const base=[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
      .map(([u,v])=>xyz(at(u,v),y));
    const top=base.map(([u,,v])=>[u,y+h,v]);
    quad(...top,tone);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(base[i],base[j],top[j],top[i],i%2?DARK:tone);
    }
  }
  function glyph(contours,point){
    const paths=contours.map(path=>{
      const out=[];
      for(let i=0;i<path.length;i+=2)out.push(new T.Vector2(path[i],path[i+1]));
      return out;
    });
    const points=paths.flat().map(p=>xyz(point(p.x,p.y),.095));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(paths[0],paths.slice(1))){
      triangle(points[a],points[b],points[c],WHITE);
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    root.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})));
  }
  return {quad,box,paint,glyph,finish};
}

// One asphalt mesh with disjoint, coplanar panels. Keep texture stations
// measured from the original threshold across all breaks in the secondary
// strip, so seams and skid marks never restart after an intersection.
function pavementSurface(root,layout,surface){
  const pos=[],uv=[];
  for(const strip of layout.runways){
    const vertex=(t,u)=>{
      const [x,z]=strip.at(t,(u-.5)*strip.width);
      pos.push(x,.045,z);
      uv.push(u,1-t/strip.length);
    };
    for(const [a,b] of runwaySections(strip)){
      vertex(a,1);vertex(a,0);vertex(b,0);
      vertex(a,1);vertex(b,0);vertex(b,1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  root.add(new T.Mesh(geo,surface));
}

function runway(strip,rwy,layout,art,lights){
  const profile=runwayPlan(rwy);
  const {width,length,designationStart}=profile;
  const {dx,dz}=strip,cross=strip.width/width,along=strip.length/length;
  // strip.at uses positive offset to the left when viewed from x1,z1.
  const at=(x,t)=>strip.at(t*along,-x*cross);
  for(const rect of runwayPaint(rwy,profile,strip))art.paint(at,...rect,WHITE);
  if(strip.lahso){
    const {station}=strip.lahso;
    art.paint(at,0,station-1,width,9,DARK);
    for(const rect of lahsoPaint(width,station))art.paint(at,...rect,YELLOW,.096);
  }
  for(const end of [0,1]){
    const local=end?(x,t)=>at(-x,length-t):at;
    const marking=designator(rwy.ends[end]);
    for(const contours of marking.shapes){
      art.glyph(contours,(x,y)=>local(x*along/cross,designationStart+y));
    }
  }
  lights.runway({at,profile,strip,layout,axis:[dx,dz],
    blocked:(t,side)=>layout.blocked(strip,t*along,-side),
    post:([x,z],[nx,nz])=>{
      const place=frame({x,z,angle:Math.atan2(nx,nz)});
      art.box(place,0,0,1.7,.82,.46,.51,0xbdc8d4);
      art.box(place,0,0,.17,.17,-.12,.6,STEEL);
    }});
}

// A single atlas keeps all location, direction, mandatory instruction and
// surface signs legible even at the larger, more complex fields.
function signFaces(root,airport){
  const W=320,H=96,cols=4;
  const badges=airport.type==="towered"||airport.towerClosed?airport.holdLines:[];
  const items=[...airport.signs,...badges.map(h=>({type:"hold",text:h.rwy}))];
  const key=s=>[s.type,s.loc,s.text].join("|");
  const unique=new Map(items.map(s=>[key(s),s]));
  const rows=Math.ceil(unique.size/cols);
  const lookup=new Map(),pos=[],uv=[];
  const c=document.createElement("canvas");
  c.width=cols*W;c.height=rows*H;
  const ctx=c.getContext("2d");
  let index=0;
  for(const [k,s] of unique){
    const x=(index%cols)*W,y=Math.floor(index/cols)*H;
    const loc=s.type==="loc",hold=s.type==="hold";
    const badge=s.loc?W*(s.loc.length+1)/(s.loc.length+s.text.length+2):0;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle=loc?"#0b1018":hold?"#cf2d35":"#faca2d";ctx.fillRect(0,0,W,H);
    ctx.textAlign="center";ctx.textBaseline="middle";
    function legend(text,a,width,ink){
      ctx.font="600 62px Inter, sans-serif";
      const factor=Math.min(3,(width-22)/ctx.measureText(text).width);
      ctx.save();ctx.translate(a+width/2,H/2+2);ctx.scale(factor,1);ctx.fillStyle=ink;
      ctx.fillText(text,0,0);ctx.restore();
    }
    if(badge||loc){
      const n=badge||W;
      ctx.fillStyle="#0b1018";ctx.fillRect(0,0,n,H);
      ctx.strokeStyle="#faca2d";ctx.lineWidth=4;ctx.strokeRect(5,5,n-10,H-10);
      legend(s.loc||s.text,0,n,"#faca2d");
    }
    if(!loc)legend(s.text,badge,W-badge,hold?"#fff9f4":"#08101a");
    ctx.restore();
    lookup.set(k,[(x+3)/c.width,1-(y+3)/c.height,(x+W-3)/c.width,1-(y+H-3)/c.height]);
    index++;
  }
  function draw(s,topL,topR,botR,botL){
    const [x,y,u,v]=lookup.get(key(s));
    pos.push(...topL,...botL,...botR,...topL,...botR,...topR);
    uv.push(x,y,x,v,u,v,x,y,u,v,u,y);
  }
  function finish(){
    const tex=new T.CanvasTexture(c);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    root.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,toneMapped:false})));
  }
  return {draw,finish};
}

function ribbon(art,path,offset,width){
  let previous;
  for(let i=0;i<path.length;i++){
    const [x,z]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.0001)continue;
    const pt=d=>[x+dz*d/length,.072,z-dx*d/length];
    const next=[pt(offset-width/2),pt(offset+width/2)];
    if(previous)art.quad(previous[0],previous[1],next[1],next[0],YELLOW);
    previous=next;
  }
}

function guideSigns(airport,art,atlas){
  for(const sign of airport.signs){
    const at=frame(sign),hold=sign.type==="hold";
    const locationWidth=sign.loc ? .79+sign.loc.length*.99 : 0;
    const width=hold?1.05+sign.text.length*.99+locationWidth:sign.type==="loc"?2.3:4.3;
    const height=hold?1.93:1.66,base=.49,top=base+height;
    art.box(at,0,0,width+.14,.3,base-.07,height+.14,0x283342);
    for(const x of [-.34*width,.34*width])art.box(at,x,0,.19,.24,-.2,.68,STEEL);
    const corner=(x,y)=>xyz(at(x*width/2,.17),y);
    atlas.draw(sign,corner(-1,top),corner(1,top),corner(1,base),corner(-1,base));
  }
}

function holds(airport,art,lights,atlas){
  const controlled=airport.type==="towered"||airport.towerClosed;
  for(const h of airport.holdLines){
    const at=frame(h),w=h.width;
    // Pattern A. Approach from the two solid lines, dashes on runway side.
    // The dark surround stops the taxi centerline running through the bars.
    art.paint(at,0,-1.24,w,2.48,DARK,.087);
    for(const z of [.18,.81])art.paint(at,0,z,w,.29,YELLOW,.096);
    const n=Math.round(w/1.8);
    for(let i=0;i<n;i++){
      for(const z of [-.47,-1.10])art.paint(at,(i+.5)*w/n-w/2,z,w/n*.58,.29,YELLOW,.096);
    }
    if(!controlled)continue;
    // Enhanced centerline dashes and a painted mandatory sign to the
    // left of the centerline, before the holding position.
    for(const side of [-1,1]){
      for(let i=0;i<13;i++)art.paint(at,side*.57,1.42+i*1.44,.17,i===12 ? .72 : 1.08,YELLOW,.088);
      const x=side*(w/2+1.13);
      art.box(at,x,.48,.2,.21,-.1,1.1,STEEL);
      art.box(at,x,.48,1.55,.5,.81,.66,DARK);
      for(const half of [-1,1]){
        const lamp=x+half*.37;
        art.box(at,lamp,.74,.4,.09,.957,.39,0x382a16);
        lights.guard(at(lamp,.812),[Math.sin(h.angle),Math.cos(h.angle)],half===1);
      }
    }
    const right=-1.12,left=Math.max(-w/2+.13,right-(1.48+h.rwy.length*.58));
    const p=(x,z)=>xyz(at(x,z),.104);
    atlas.draw({type:"hold",text:h.rwy},p(left,1.84),p(right,1.84),p(right,5.48),p(left,5.48));
  }
  for(const nmb of airport.nonMovementLines||[]){
    const dx=nmb.x2-nmb.x1,dz=nmb.z2-nmb.z1;
    const len=Math.hypot(dx,dz);
    const at=frame({x:(nmb.x1+nmb.x2)/2,z:(nmb.z1+nmb.z2)/2,angle:Math.atan2(-dz,dx)});
    // The unbroken line faces the apron, regardless of segment ordering.
    const [px,pz]=at(0,1);
    const d=airport.aprons.filter(a=>a.nonMovement).sort((a,b)=>
      Math.hypot(px-a.x,pz-a.z)-Math.hypot(px-b.x,pz-b.z))[0];
    const side=d&&(d.x-px)*-dz+(d.z-pz)*dx<0?-1:1;
    art.paint(at,0,-.74,len,1.48,DARK,.083);
    art.paint(at,0,side*.36-.13,len,.26,YELLOW,.088);
    const n=Math.round(len/2.4);
    for(let i=0;i<n;i++)art.paint(at,(i+.5)*len/n-len/2,-side*.36-.13,len/n*.5,.26,YELLOW,.088);
  }
}

export function addRunwaySystems(root,airport,layout,asphalt){
  const stop=layout.runways.find(r=>r.lahso)?.lahso;
  const signage=stop?{...airport,signs:[...airport.signs,...stop.signs]}:airport;
  const art=geometry(root),atlas=signFaces(root,signage),lights=airportLights(root,T);
  asphalt.colorSpace=T.SRGBColorSpace;
  const surface=new T.MeshBasicMaterial({map:asphalt,toneMapped:false,color:0xbacff5});
  pavementSurface(root,layout,surface);
  for(const [i,rwy] of airport.runways.entries()){
    runway(layout.runways[i],rwy,layout,art,lights);
  }
  for(const [x,z] of taxiEdgeLights(airport,layout)){
    // Two crossed faces per post are enough at this scale.
    art.quad([x-.1,0,z],[x+.1,0,z],[x+.1,.56,z],[x-.1,.56,z],0x344155);
    art.quad([x,0,z-.1],[x,0,z+.1],[x,.56,z+.1],[x,.56,z-.1],0x344155);
    lights.taxi([x,z]);
  }
  const markings=[...taxiPaint(layout)];
  for(const {kind,path} of markings){
    if(kind==="edge"){
      ribbon(art,path,-.14,.14);ribbon(art,path,.14,.14);
    }else ribbon(art,path,0,.3);
  }
  if(airport.id==="KSQI")lights.taxiCenter(airport,layout,markings);
  holds(airport,art,lights,atlas);
  guideSigns(signage,art,atlas);
  art.finish();atlas.finish();
  return lights.finish();
}
