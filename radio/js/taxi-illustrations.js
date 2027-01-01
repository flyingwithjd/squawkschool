import {holdingMark} from "./runway-plate.js?v=9c1dee524a";
import {pathReplay} from "./call-motion.js?v=9c1dee524a";
// A clearance-sized chart. Use the live airfield's real coordinates and the
// route of this single instruction. Later legs never appear as cleared.
import {gold,blue,paper,warn,quiet,mint,draw,fill,group,pos,label,box,arrow,track,aircraft,art,dot} from "./call-art.js?v=9c1dee524a";

import {bayLane} from "./pavement.js?v=9c1dee524a";

const background='<rect width="540" height="360" fill="url(#call-land)"/><rect width="540" height="360" fill="url(#call-grid)"/>';
const len=([x,y],[a,b])=>Math.hypot(a-x,b-y);
const angle=([x,y],[a,b])=>Math.atan2(a-x,y-b)*180/Math.PI;
const mid=([x,y],[a,b],u=.5)=>[x+(a-x)*u,y+(b-y)*u];
function distance(t,a,b){
  const [x,y]=a,[u,v]=b;
  const f=((t[0]-x)*(u-x)+(t[1]-y)*(v-y))/(len(a,b)**2||1);
  return len(t,mid(a,b,Math.min(1,Math.max(f,0))));
}
const point=node=>[node.x,node.z];
const line=(a,b)=>"M"+a.join(" ")+"L"+b.join(" ");
function project(pts){
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
  const k=Math.min(4.8,382/(b-a||1),167/(d-c||1));
  return {k,at:([x,y])=>[270+k*(x-(a+b)/2),152+k*(y-(c+d)/2)]};
}

function pavement(airport,{k,at}){
  let out="";
  for(const ap of airport.aprons){
    const [x,y]=at(point(ap));
    out+=group(pos(x,y,ap.angleDeg||0,k),'<rect x="'+(-ap.w/2)+'" y="'+(-ap.h/2)+'" width="'+ap.w+'" height="'+ap.h+'" rx="3" fill="#273949" stroke="#526273" stroke-width="1.2"/>');
  }
  let edges="",centers="",shoulder="";
  for(const taxi of airport.taxiways){
    for(const [x,y,u,v] of taxi.segments){
      const d=line(at([x,y]),at([u,v]));
      const weight=Math.max(11,Math.min(43,k*taxi.width));
      shoulder+=draw(d,"#223644",weight+4);
      edges+=draw(d,"#364b5f",weight);
      centers+=draw(d,"#b29653",Math.min(1.9,weight*.095));
    }
  }
  out+=shoulder+edges+centers;
  for(const r of airport.runways){
    const d=line(at([r.x1,r.z1]),at([r.x2,r.z2]));
    const w=Math.max(20,Math.min(66,r.width*k));
    const [a,b]=[at([r.x1,r.z1]),at([r.x2,r.z2])],length=len(a,b);
    const side=w*.42,style='style="stroke-linecap:butt"';
    out+=draw(d,"#1c2e40",w+4,"",style)+draw(d,"#45576b",w,"",style)+
      group(pos(...a,angle(a,b)-90),draw("M0 "+side+"H"+length+"M0 "+(-side)+"H"+length,"#b3c9da",1.3,"",style)+
        draw("M0 0H"+length,"#dce8f2",Math.min(2.7,w*.072),"14 12",style));
  }
  return out;
}

// Place a taxiway sign on the longest matching leg. Choose the side with
// enough margin for the label, airplane and preceding signs.
function signs(airport,ids,raw,at,more=[]){
  const pts=raw.map(at);
  const reserved=[...more,[...pts[0],43],[...pts.at(-1),31],[506,39,37]];
  let content="";
  for(const id of ids){
    const lines=airport.taxiways.find(t=>t.id===id)?.segments||[];
    const segments=raw.slice(1).map((to,j)=>{
      const from=raw[j],p=mid(from,to);
      const d=Math.min(...lines.map(([x,y,u,v])=>distance(p,[x,y],[u,v])));
      return {j,d,length:len(from,to)};
    }).filter(a=>a.d<2).sort((a,b)=>b.length-a.length);
    if(!segments.length)continue;
    const {j}=segments[0];
    const center=mid(pts[j],pts[j+1]);
    let best=null;
    for(const size of [38,57,80,100]){
      for(let n=0;n<16;n++){
        const theta=angle(pts[j],pts[j+1])*Math.PI/180+(n%2?1:-1)*Math.floor((n+1)/2)*Math.PI/8;
        const p=[center[0]+Math.cos(theta)*size,center[1]+Math.sin(theta)*size];
        if(p[0]<28||p[0]>512||p[1]<26||p[1]>271)continue;
        const clearance=Math.min(...reserved.map(t=>len(t,p)-t[2]),...pts.slice(1).map((to,k)=>distance(p,pts[k],to)-6));
        const score=Math.min(27,clearance)-size*.09-n*.12;
        if(!best||score>best.score)best={p,score};
      }
    }
    if(!best)continue;
    reserved.push([...best.p,25]);
    content+=draw(line(center,best.p),gold,1.5)+box(...best.p,id,gold,20);
  }
  return content;
}
function footer(tokens){
  const width=tokens.reduce((s,[text])=>s+text.length,0);
  const size=Math.min(20,(480-(tokens.length-1)*35)/(width*.62));
  const w=t=>size*.61*t.length;
  let p=(540-(tokens.length-1)*35-w(" ".repeat(width)))/2;
  let result='<rect y="296" width="540" height="64" fill="#0a1521"/>'+draw("M0 296H540","#31455a",1.5);
  for(const [i,[text,color]] of tokens.entries()){
    if(i){result+=label(p+18,335,"›",quiet,24);p+=35}
    result+=label(p+w(text)/2,335,text,color,size);
    p+=w(text);
  }
  return result;
}
const north=label(511,58,"N",quiet,17)+arrow(511,26,0,paper,.78)+draw("M511 34V38",paper,1.9);

export function taxiGraphic(item,scene,call,i){
  const {airport}=scene,{node,step}=call,spec=step.evalSpec;
  const request=step.progressiveRequest||!step.replyPath?.length||call.incoming.some(m=>m.breakup);
  // Ground can shorten a clearance en route. Show the route just issued,
  // even if the simulation will pause partway for a new instruction.
  const path=step.routeHint?.length ? step.routeHint : step.replyPath;
  const route=request?[]:path.slice(path[0]===call.nodeId?1:0).map(id=>airport.nodes[id]);
  // Trace the same curved path through the run-up pad as the airplane.
  const raw=[point(node)];
  for(const [j,next] of route.entries()){
    const from=j?route[j-1]:node;
    if(from.bay)raw.push(...bayLane(from,true,next).map(point));
    if(next.bay)raw.push(...bayLane(next,false).map(point));
    raw.push(point(next));
  }
  // Frame the actual intersection beyond a taxiway hold. Never extend
  // the amber track past the red line to make room for a label.
  const letter=!request&&spec.holdTaxiway?.[0];
  const ends=letter&&airport.taxiways.find(t=>t.id===letter)?.segments.flatMap(([x,z,a,b])=>[[x,z],[a,b]]);
  const junction=ends?.length&&ends.sort((a,b)=>len(a,raw.at(-1))-len(b,raw.at(-1)))[0];
  const near=junction&&len(junction,raw.at(-1))<60;
  const frame=project(near?[...raw,junction]:raw),{at}=frame,pts=raw.map(at);
  const start=pts[0],end=pts.at(-1);
  const base=pavement(airport,frame)+north;
  if(request){
    const here=call.nodeId==="twy_b_f"?"Bravo & Foxtrot":call.nodeId==="west_ramp"?"West ramp":
      call.nodeId==="ramp"?"FBO ramp":node.area;
    const intent=step.progressiveRequest||/request progressive/i.test(call.example)?"Request progressive taxi":
      item.id==="west-ramp"?"Request Zulu ramp":step.study?.focus||"Hold position";
    return art(here,intent+". Stationary. No taxi clearance shown.",
      base+aircraft(...start,node.hdg,1.04)+box(270,48,here,gold,18)+
      draw("M270 66V105",gold,1.8)+label(270,244,"Stopped",warn,19)+
      footer([[intent,intent==="Hold position"?warn:blue]]),background);
  }
  const limit=spec.holdShort||spec.holdTaxiway||route.at(-1).holdShort;
  const crossing=spec.crossRunway;
  const ribbon=[];
  const via=spec.taxiways||[];
  if(item.id==="combined")ribbon.push(["Exit F",quiet]);
  if(crossing)ribbon.push(["Cross "+crossing+(spec.crossAt?" at "+spec.crossAt:""),blue]);
  if(via.length)ribbon.push(["Via "+via.join(" › "),gold]);
  if(limit)ribbon.push(["Hold short "+limit,warn]);
  else if(["ramp","cargo"].includes(step.replyPath.at(-1)))ribbon.push([step.replyPath.at(-1)==="cargo"?"Zulu ramp":"FBO",mint]);
  else if(crossing)ribbon.push(["Clear of "+crossing,mint]);
  else if(step.replyPath.at(-1)==="runup")ribbon.push(["Run-up",mint]);
  // Only the authorized crossing is blue. The remaining route is amber.
  const runway=airport.runways.find(r=>r.ends.includes(crossing));
  const onCrossing=p=>runway&&distance(p,[runway.x1,runway.z1],[runway.x2,runway.z2])<=Math.max(27,runway.width);
  // Follow the centerlines through a tangent arc. Highlight one
  // clearance only, preserving the distinction between a taxiway hold
  // (one dashed stripe) and a runway hold (two solid, two dashed).
  const pathParts=[],marks=[];
  const points=pts.filter((p,j)=>!j||len(p,pts[j-1])>.01);
  let previous=points[0],trace="M"+previous.join(" ");
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],c=points[j+1];
    const radius=c?Math.min(len(a,b)*.30,len(b,c)*.30,13):0;
    const before=c?mid(b,a,radius/len(a,b)):b,after=c?mid(b,c,radius/len(b,c)):b;
    const turn=c?"Q"+b.join(" ")+" "+after.join(" "):"";
    const fragment="L"+before.join(" ")+turn;
    const half=mid(a,b);
    const actual=[raw[0][0]+(half[0]-start[0])/frame.k,raw[0][1]+(half[1]-start[1])/frame.k];
    const color=onCrossing(actual)?blue:gold;
    pathParts.push(draw("M"+previous.join(" ")+fragment,color,5.4));
    if(len(previous,before)>65)marks.push(arrow(...mid(previous,before,.58),angle(a,b),color,.92));
    trace+=fragment;previous=after;
  }
  const linework=draw(trace,"#0a1725",9)+pathParts.join("")+marks.join("");
  const to=points.at(-1),from=points.at(-2)||start;
  const heading=len(from,to)>.1?angle(from,to):node.hdg;
  const stopPosition=airport.holdLines.find(m=>m.nodeId===path.at(-1));
  const rotation=heading-180;
  const width=Math.max(22,Math.min(40,(stopPosition?.width||12)*frame.k));
  const ahead=mid(to,from,-Math.max(8,Math.min(17,frame.k*8))/Math.max(len(to,from),.1));
  const stop=!limit?dot(...end,mint):letter?
    group(pos(...ahead,rotation),draw("M-18 0H18","#132029",7)+
        draw("M-18 0H18","#f8d454",3.5,"6 4",'style="stroke-linecap:butt"'),'data-hold-mark="taxiway"'):
    holdingMark(...ahead,width,rotation);
  const [x,y]=near?at(junction):[];
  const offset=near?(y>150?-58:58):0;
  const show=near && len(end,[x,y+offset])>32 && len(ahead,[x,y+offset])>48 && len(start,[x,y+offset])>62 && (x<472||y+offset>78);
  const sign=show?draw(line([x,y],[x,y+offset]),warn,1.8)+box(x,y+offset,letter,warn,21):"";
  const labels=sign+signs(airport,[...new Set([spec.crossAt,...via].filter(Boolean))],raw,at,show?[[x,y+offset,28]]:[]);
  const desc=ribbon.map(t=>t[0]).join(", ")+". North up.";
  return art(node.area,desc,base+linework+labels+stop+aircraft(...start,node.hdg,.76)+
    pathReplay(trace,{kind:"taxi",time:Math.min(7800,3500+points.length*380)})+footer(ribbon),background);
}
