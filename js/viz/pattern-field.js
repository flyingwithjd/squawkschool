// One cached surface per mounted diagram. The runway length and its two
// thresholds are positional references. Width and paint are exaggerated
// so they remain legible from pattern altitude on small screens.
import { designator } from "../../radio/js/runway-markings.js?v=9342e66129";
import { label, line, path, dot, box, gold, dim, blue, ink } from "./plot.js?v=9342e66129";
import { s } from "../core/util.js?v=9342e66129";
import { RWL, PA } from "./pattern-path.js?v=9342e66129";

export function field(T,runway){
  const sheet=document.createElement("canvas");
  sheet.width=1024;
  sheet.height=512;
  const g=sheet.getContext("2d");
  g.scale(3.2,3.2);
  g.translate(50,80);
  const rect=(x,z,w,h,c)=>{ g.fillStyle=c;g.fillRect(x,z,w,h); };
  const stroke=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(p));};
  // Ramp and connectors stay on the same north side when traffic flips.
  const twy="M12 -12V-34Q12 -43 21 -43H199Q208 -43 208 -34V-12M139 -44V-12";
  rect(80,-73,100,33,"#162a3c");
  stroke(twy,"#263e55",9);
  stroke(twy,"#d7ac59",.95);
  for(let i=0;i<4;i++){
    rect(83+i*21,-72,17,13,"#48637b");
    rect(84+i*21,-71,15,5,"#1e3347");
    rect(84+i*21,-65,15,5,"#2b4761");
    rect(88+i*21,-57,7,1,"#708eaa");
  }
  for(const x of [12,139,208]){
    for(let i=0;i<2;i++)rect(x-4,-29+i*1.7,8,.8,"#edc470");
    for(const z of [-25,-23.3])for(let i=0;i<3;i++)rect(x-4+i*3,z,2,.8,"#edc470");
  }
  const white="#deeaf6";
  rect(0,-16,RWL,32,"#293e54");
  for(const z of [-15,14])rect(0,z,RWL,1,white);
  for(let x=35;x<RWL-35;x+=10)rect(x,-.7,6,1.4,white);
  for(const dir of [1,-1]){
    g.save();
    if(dir<0){g.translate(RWL,0);g.rotate(Math.PI);}
    for(const side of [-1,1]){
      rect(49,side*7.8-1.75,8,3.5,white);
      for(let i=0;i<4;i++)rect(1.5,side*(2.7+i*3.2)-.93,7.8,1.86,white);
    }
    for(const glyph of designator(dir>0?runway:(runway+17)%36+1).shapes){
      g.beginPath();
      for(const coords of glyph){
        for(let i=0;i<coords.length;i+=2){
          const x=13+coords[i+1]*.26,z=coords[i]*.41;
          if(i)g.lineTo(x,z);else g.moveTo(x,z);
        }
        g.closePath();
      }
      g.fillStyle=white;g.fill("evenodd");
    }
    g.restore();
  }
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;
  const surface=new T.Mesh(new T.PlaneGeometry(320,160),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  surface.position.set(RWL/2,.025,0);
  surface.rotation.x=-Math.PI/2;
  surface.renderOrder=-1;
  return surface;
}

// The profile and the 3D airplane use the same arc-length coordinate.
// A constant horizontal rule shows where traffic at pattern height could be.
export function altitudeProfile(stage){
  const wrap=document.createElement("div");
  wrap.className="viz-key path-altitude";
  stage.after(wrap);
  const el=s("svg",{viewBox:"0 0 360 69",role:"img"},wrap);
  const X=f=>65+285*f, Y=h=>58-31*h/PA;
  el.innerHTML=line(65,58,350,58,"#536880",1)+label(54,62,"0 ft",dim,"end",13)+
    label(54,31,"1,000",blue,"end",13)+line(65,27,350,27,blue,1.25,"4 4")+
    label(10,13,"AGL",ink,"start",12);
  const trace=s("g",{},el);
  const leg=s("path",{fill:"none",stroke:gold,"stroke-width":3.2,"stroke-linecap":"round"},el);
  const segments=new Map();
  const cursor=s("g",{},el);
  cursor.innerHTML=line(0,-6,0,6,gold,1.5)+dot(0,0,4.5,"#071320",gold,2.5);
  return {
    path(P,mode){
      const stride=Math.max(1,Math.floor(P.S.length/240));
      // Trace each leg once, preserving exact handoffs even on long entries.
      // Only the selected leg is gold, matching the flight path above.
      const samples=P.S.filter((p,i)=>i%stride===0||p.tag!==P.S[i-1]?.tag||i===P.S.length-1);
      const point=({s,p})=>X(s/P.len).toFixed(2)+" "+Y(p[1]).toFixed(2);
      const d="M"+samples.map(point).join("L");
      segments.clear();
      delete leg.dataset.leg;
      for(let i=0;i+1<samples.length;i++){
        const q=samples[i],tag=q.tag;
        const start=i===0||tag!==samples[i-1].tag?"M"+point(q):"";
        segments.set(tag,(segments.get(tag)||"")+start+"L"+point(samples[i+1]));
      }
      trace.innerHTML=path(d+"L350 58H65Z","none",0,"#789fca1c")+path(d,"#becde1",1.8);
      if(mode==="circuit"||mode==="out"){
        for(const [tag,when,text] of [["dep",x=>x>=RWL,"Runway end"],["dw",x=>x<=0,"Abeam approach end"]]){
          const q=P.S.find(o=>o.tag===tag&&when(o.p[0]));
          if(!q)continue;
          const x=X(q.s/P.len);
          trace.innerHTML+=label(x,13,text,dim,"middle",12)+line(x,17,x,Y(q.p[1])-2,dim,1.2,"2 2");
        }
      }
      const crosses=mode==="high"||mode==="mid";
      if(mode==="high")trace.innerHTML+=box(3,0,58,18,"#0c1623","none",0)+label(54,14,"1,500",gold,"end",13);
      if(crosses){
        const station=P.S.find(q=>Math.abs(q.p[2])<.8);
        if(station){
          const x=X(station.s/P.len),y=Y(station.p[1]);
          const tag=Math.max(92,x);
          trace.innerHTML+=line(x,y,x,45,dim,1,"2 3")+dot(x,y,3,ink)+box(tag-25,39,50,18,"#17273b","none",2)+label(tag,52,"RWY 9",ink,"middle",12);
        }
      }
      const desc=mode==="high"?"Cross Runway 9 at 1,500 ft. Descend clear of the pattern to join level at 1,000 ft.":mode==="mid"?"Cross Runway 9 at 1,000 ft and turn onto downwind at that height.":mode==="si"?"Descend on final.":mode==="out"?"Climb through pattern altitude.":mode==="e45"?"Join at pattern altitude, descend after the approach end.":"Climb to pattern altitude and hold it until abeam the approach end.";
      el.setAttribute("aria-label","Height along route. Dashed line at 1,000 feet AGL. "+desc);
    },
    at(f,h,tag){
      if(leg.dataset.leg!==tag){
        leg.dataset.leg=tag;
        leg.setAttribute("d",segments.get(tag)||"");
      }
      cursor.setAttribute("transform",`translate(${X(f).toFixed(1)} ${Y(h).toFixed(1)})`);
    }
  };
}
