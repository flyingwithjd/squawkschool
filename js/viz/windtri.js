// Draw the three vectors in the order used in PHAK 16, figure 16-21.
// The scale and origin stay fixed when comparing the two heading choices.
import {frame,chips,slider} from "./base.js?v=ca0d48736e";
import {s} from "../core/util.js?v=ca0d48736e";
import {line,dot,path,poly,group,label,box,arrow,ink,dim,blue,gold,many} from "./plot.js?v=ca0d48736e";
import {overhead,bearing as xy,edge,shadow,bracket} from "./drafting.js?v=ca0d48736e";
import {windTriangle,bearing,circle} from "./wind-math.js?v=ca0d48736e";

export function vectors(course,from,speed,tas,crab){
  const {cross,head,correction,heading,gs}=windTriangle(course,from,speed,tas);
  const wind=xy(0,0,from+180,speed),wanted=xy(0,0,course,gs);
  const straight=xy(...wind,course,tas);
  const actual=crab?wanted:straight;
  return {cross,head,correction,wind,straight,wanted,actual,heading:crab?heading:course,
    ground:Math.hypot(...actual),track:crab?course:circle(course-Math.atan2(cross,tas-head)*180/Math.PI)};
}
function plot(course,from,speed,tas,v){
  const {heading,wind,straight,wanted,actual,ground,track,cross}=v;
  const pts=[[0,0],wind,straight,wanted],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys),dx=Math.max(...xs)-x,dy=Math.max(...ys)-y;
  const k=Math.min(2.1,164/Math.max(dx,dy));
  const ax=119-(x+dx*.5)*k,ay=118-(y+dy*.5)*k;
  const onMap=([u,v])=>[ax+u*k,ay+v*k];
  const end=onMap(actual),tail=onMap(wind);
  // If the three lines coincide, show the ground and air arrows just
  // either side of the true course. Keep direction and length exact.
  const gap=Math.max(0,7-Math.abs(cross*k)*.48);
  const offset=xy(0,0,course+90,cross>=0?gap:-gap);
  const shift=([x,y],n)=>[x+n*offset[0],y+n*offset[1]];
  const vec=(p,q,c,w=2.3)=>{
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(l<.1)return "";
    const mark=l>40?.65:1;
    const mid=q.map((a,i)=>p[i]+(a-p[i])*mark);
    return line(...p,...q,c,w)+arrow(...p,...mid,c,w,Math.min(8,l*.64));
  };
  const guide=xy(ax,ay,course,280);
  const read=(y,name,angle,count,color)=>line(247,y-5,260,y-5,color,2.6)+
    label(266,y,name,color,"start",14)+label(296,y+25,angle,ink,"middle",20)+
    label(296,y+45,count+" kt",dim,"middle",14);
  const paper=box(6,5,226,227,"#0d1929",edge,4)+
    `<svg x="6" y="5" width="226" height="227" overflow="hidden"><g transform="translate(-6 -5)">`+
    many(24,i=>line(ax+(i-12)*20*k,5,ax+(i-12)*20*k,232,"#20354a",.85)+
      line(6,ay+(i-12)*20*k,232,ay+(i-12)*20*k,"#20354a",.85))+
    dot(ax,ay,40*k,"none","#42678980",.8)+dot(ax,ay,80*k,"none","#42678980",.8)+
    many(36,i=>group(line(0,-40*k,0,-40*k+(i%3?2:5),i%3?"#345472":"#587a9a"),ax,ay,i*10))+
    line(ax,ay,...guide,gold+"95",1.5,"4 4")+
    path(poly([[ax,ay],tail,end])+"Z","none",0,blue+"14")+
    vec(shift(tail,-1),shift(end,-1),ink)+
    vec(shift([ax,ay],1),shift(end,1),gold,2.9)+
    vec([ax,ay],tail,blue,2.6)+
    dot(ax,ay,13,shadow+"c3")+dot(ax,ay,2,ink)+
    dot(...end,3,shadow,gold,1.9)+
    `</g></svg>`;
  return paper+bracket(6,5,226,227,9,dim)+overhead(ax,ay,63,heading)+
    box(239,5,115,227,shadow,edge,4)+
    read(25,"Wind to",speed?bearing(from+180):"Calm",speed,blue)+
    line(249,80,344,80,edge)+read(101,"Heading",bearing(heading),tas,ink)+
    line(249,156,344,156,edge)+read(177,"Track",bearing(track),Math.round(ground),gold)+
    arrow(19,263,19,241,dim,1.6,6)+label(32,258,"N",ink,"start",14)+
    label(65,258,"TC "+bearing(course),gold,"start",15)+
    line(175,252,175+20*k,252,dim,1.5)+line(175,246,175,258,dim,1.5)+
    line(175+20*k,246,175+20*k,258,dim,1.5)+label(343,258,"20 NM · 1 hr",dim,"end",14);
}
export function mount(host,{initial}={}){
  const F=frame(host,{cls:"wx-view wind-diagram capin",heading:true,corners:{tl:"Wind triangle",tr:"True north up"}});
  F.stage.style.aspectRatio="360 / 273";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 273",role:"img"},F.stage);
  let crab=initial?.crab??true;
  chips(F.ctrl,[["straight","Aim along course"],["crab","Correct for wind"]],crab?"crab":"straight",v=>{crab=v==="crab";draw();},{label:"Where to point the nose"});
  const knobs=(label,min,max,step,value,fmt=bearing)=>slider(F.ctrl,{label,min,max,step,value,fmt,oninput:draw}).input;
  const kt=v=>v+" kt";
  const source=knobs("Wind from",0,355,5,initial?.from??45);
  const spd=knobs("Wind speed",0,60,5,initial?.speed??40,kt);
  const tc=knobs("True course",0,355,5,initial?.course??90);
  const air=knobs("Airspeed",80,160,5,initial?.tas??120,kt);
  function draw(){
    const [course,from,speed,tas]=[tc,source,spd,air].map(i=>i.valueAsNumber);
    const v=vectors(course,from,speed,tas,crab);
    const {cross,correction,heading,ground,track}=v;
    const distance=(Math.abs(cross)/6).toFixed(1),side=cross<0?"left":"right",other=cross<0?"right":"left";
    const angle=Math.abs(correction).toFixed(1).replace(/\.0$/,"");
    const data="Heading "+bearing(heading)+", track "+bearing(track)+", "+Math.round(ground)+" kt over the ground.";
    svg.setAttribute("aria-label",data+" "+(speed?"The wind blows toward "+bearing(from+180)+".":"Calm."));
    svg.innerHTML=plot(course,from,speed,tas,v);
    const topic=!cross?(speed?(v.head>0?"Headwind":"Tailwind"):"Calm"):crab?"Corrected heading":"Uncorrected drift";
    F.caption(topic,!cross?"No crab · "+Math.round(ground)+" kt":crab?angle+"° "+side+" · on course":distance+" NM "+other+" in 10 min");
    const explain=!cross?(speed?"Wind along the route changes groundspeed without pushing you sideways.":"In still air, heading and track agree. Groundspeed equals true airspeed."):
      crab?"Point "+angle+"° "+side+" of course. The sideways part of your airspeed cancels the wind’s push. Aim along course to see the drift.":
      "Pointing the nose at "+bearing(course)+" gives a track of "+bearing(track)+". The wind pushes you "+distance+" NM "+other+" of course in ten minutes. Try the correction.";
    F.explain("<p>"+explain+"</p><p class='assumptions'>"+(speed?"Wind from "+bearing(from)+" blows toward "+bearing(from+180)+". ":"")+
      (speed?"The blue wind arrow plus the white airspeed arrow gives the gold track over one hour.":"The parallel arrows show your path through the air and over the ground, separated here for clarity.")+
      (Math.abs(cross)<.01&&speed?" Parallel arrows are offset for clarity.":"")+"</p>");
  }
  draw();
  return F;
}
