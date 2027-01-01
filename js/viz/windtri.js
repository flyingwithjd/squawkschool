// Draw the three vectors in the order used in PHAK 16, figure 16-21.
// The scale and origin stay fixed when comparing the two heading choices.
import {frame,chips,slider} from "./base.js?v=9342e66129";
import {s} from "../core/util.js?v=9342e66129";
import {line,dot,path,poly,group,label,box,arrow,ink,dim,blue,gold,red,many} from "./plot.js?v=9342e66129";
import {overhead,bearing as xy,edge,shadow,bracket} from "./drafting.js?v=9342e66129";
import {windTriangle,bearing,circle} from "./wind-math.js?v=9342e66129";

export function vectors(course,from,speed,tas,crab){
  const {cross,head,correction,heading,gs}=windTriangle(course,from,speed,tas);
  const wind=xy(0,0,from+180,speed),wanted=xy(0,0,course,gs);
  const straight=xy(...wind,course,tas);
  const actual=crab?wanted:straight;
  return {cross,head,correction,wind,straight,wanted,actual,heading:crab?heading:course,
    ground:Math.hypot(...actual),track:crab?course:circle(course-Math.atan2(cross,tas-head)*180/Math.PI)};
}
function plot(course,from,speed,tas,v,result){
  const {heading,wind,straight,wanted,actual,ground,track,cross,head}=v;
  // Project the uncorrected endpoint onto the planned course. This point
  // is generally farther along than the corrected airplane after equal time.
  const abeam=xy(0,0,course,tas-head);
  const pts=[[0,0],wind,straight,wanted,abeam],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys),dx=Math.max(...xs)-x,dy=Math.max(...ys)-y;
  // The lesson compares ten minutes of flight. Six knots is one NM.
  const k=Math.min(2.1,154/Math.max(dx,dy)),gridStep=30*k;
  const ax=119-(x+dx*.5)*k,ay=130-(y+dy*.5)*k;
  const onMap=([u,v])=>[ax+u*k,ay+v*k];
  const end=onMap(actual),tail=onMap(wind),foot=onMap(abeam);
  const drifting=track!==course;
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
  const read=(y,name,angle,count,color)=>(count?
    group(arrow(0,8,0,-8,color,2,5),253,y-5,angle):dot(253,y-5,4,"none",color,2))+
    label(266,y,name,color,"start",14)+label(296,y+25,count?bearing(angle):"Calm",ink,"middle",20)+
    label(296,y+45,count+" kt",dim,"middle",14);
  const paper=box(6,5,226,227,"#0d1929",edge,4)+
    `<svg x="6" y="5" width="226" height="227" overflow="hidden"><g transform="translate(-6 -5)">`+
    many(22,i=>line(ax+(i-11)*gridStep,5,ax+(i-11)*gridStep,232,"#20354a",.85)+
      line(6,ay+(i-11)*gridStep,232,ay+(i-11)*gridStep,"#20354a",.85))+
    line(ax,ay,...guide,gold,1.7,"5 4")+
    path(poly([[ax,ay],tail,end])+"Z","none",0,blue+"14")+
    vec(shift(tail,-1),shift(end,-1),ink)+
    vec(shift([ax,ay],1),shift(end,1),gold,2.9)+
    vec([ax,ay],tail,blue,2.6)+
    (drifting&&Math.abs(cross)*k>7?'<g class="drift-offset">'+line(...foot,...end,red,2,"3 2")+dot(...foot,3,shadow,gold,1.7)+'</g>':"")+
    dot(...end,4,gold,shadow,1.5)+
    box(7,6,224,26,shadow,"none",2)+label(119,24,"10 min · "+result,drifting?red:gold,"middle",14)+
    `</g></svg>`;
  return paper+bracket(6,5,226,227,9,dim)+overhead(ax,ay,53,heading)+
    box(239,5,115,227,shadow,edge,4)+
    read(25,"Wind to",from+180,speed,blue)+
    line(249,80,344,80,edge)+read(101,"Heading",heading,tas,ink)+
    line(249,156,344,156,edge)+read(177,"Track",track,Math.round(ground),gold)+
    arrow(19,263,19,241,dim,1.6,6)+label(32,258,"N",ink,"start",14)+
    line(58,253,82,253,gold,1.7,"5 4")+label(90,258,"Course "+bearing(course),gold,"start",15)+
    '<g class="wind-scale">'+line(294-gridStep,252,294,252,dim,1.5)+line(294-gridStep,246,294-gridStep,258,dim,1.5)+
    line(294,246,294,258,dim,1.5)+label(343,258,"5 NM",dim,"end",14)+'</g>';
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
    const drift=!crab&&cross;
    const result=drift?distance+" NM "+other:"On course";
    svg.setAttribute("aria-label",data+" "+(speed?"The wind blows toward "+bearing(from+180)+".":"Calm.")+
      " After ten minutes, "+(drift?result+" of course.":"on course."));
    svg.innerHTML=plot(course,from,speed,tas,v,result);
    const topic=!cross?(speed?(v.head>0?"Headwind":"Tailwind"):"Calm"):crab?"Corrected heading":"Uncorrected drift";
    F.caption(topic,!cross?"No crab · "+Math.round(ground)+" kt":crab?angle+"° "+side+" · on course":distance+" NM "+other+" in 10 min");
    const explain=!cross?(speed?"Wind along the route changes groundspeed without pushing you sideways.":"In still air, heading and track agree. Groundspeed equals true airspeed."):
      crab?"Point "+angle+"° "+side+" of course. The sideways part of your airspeed cancels the wind’s push. Aim along course to see the drift.":
      "Pointing the nose at "+bearing(course)+" gives a track of "+bearing(track)+". The wind pushes you "+distance+" NM "+other+" of course in ten minutes. Try the correction.";
    F.explain("<p>"+explain+"</p><p class='assumptions'>"+(speed?"Wind from "+bearing(from)+" blows toward "+bearing(from+180)+". ":"")+
      (speed?"The blue wind arrow plus the white airspeed arrow gives the gold track. The gold dot marks your position after ten minutes.":"The parallel arrows show your path through the air and over the ground, separated here for clarity.")+
      (Math.abs(cross)<.01&&speed?" Parallel arrows are offset for clarity.":"")+"</p>");
  }
  draw();
  return F;
}
