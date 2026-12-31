// PHAK 11, component chart. AFH 9, crab on final. Both references are
// magnetic. The wind and runway are fixed when the measurement rotates.
import {frame,chips} from "./base.js?v=9342e66129";
import {s} from "../core/util.js?v=9342e66129";
import {windTriangle,bearing} from "./wind-math.js?v=9342e66129";
import {overhead,edge,steel,shadow,halo,badge} from "./drafting.js?v=9342e66129";
import {arrow,box,dim,dot,gold,grid,ink,label,line,many,num,path,rad,blue} from "./plot.js?v=9342e66129";
import {paintNumber} from "./number-paint.js?v=9342e66129";

const course=360,tas=65;
const weather=[[30,15],[330,15],[30,26]];
const tenth=n=>num(Math.abs(Math.round(n*10)/10));
const heading=angle=>angle.toFixed(1).padStart(5,"0")+"°";
export function windAxes(i){
  const [from,speed]=weather[i];
  const strip=windTriangle(course,from,speed,tas);
  // A projection only. No second change in the airplane's heading.
  const noseAngle=strip.angle-strip.correction;
  const nose={angle:noseAngle,cross:speed*Math.sin(rad(noseAngle)),head:speed*Math.cos(rad(noseAngle))};
  return {strip,nose,from,speed};
}

const background=grid(0,0,360,256,18,13)+
  box(140,-5,80,78,"#253950",edge,0)+
  [145,215].map(x=>line(x,-2,x,70,steel,1.5)+many(3,i=>halo(x<180?138:222,8+i*25,8,ink))).join("")+
  line(180,0,180,14,ink,2)+paintNumber("36",180,44,0,.44,ink)+
  many(8,i=>line(151+(i>3?5:0)+i*7.5,50,151+(i>3?5:0)+i*7.5,66,ink,3.2))+
  many(7,i=>halo(145+i*11.66,73,9,"#91f1ce"));
const point=(angle,len)=>[180+len*Math.sin(rad(angle)),198-len*Math.cos(rad(angle))];
function plan(data,useNose) {
  const {strip,nose,from,speed}=data,ref=useNose?nose:strip;
  const sign=Math.sign(strip.angle),noseAngle=strip.correction;
  const [a,b]=point(useNose?noseAngle:0,104),[u,v]=point(strip.angle,104);
  const [nx,ny]=point(noseAngle,119),[wx,wy]=point(strip.angle,165);
  const wind=180+sign*119,plain=180-sign*119;
  const color=useNose?gold:ink;
  const angle=180+sign*113;
  const call=point(noseAngle,83);
  return background+
    line(180,76,180,253,ink,useNose?1.1:2.2,"6 5")+
    (useNose?path(`M180 198V94A104 104 0 0 ${sign>0?1:0} ${a} ${b}Z`,"none",0,gold+"37"):"")+
    path(`M 180 198 L ${a} ${b} A104 104 0 0 ${sign>0?1:0} ${u} ${v} Z`,"none",0,"#7dbdef1d")+
    path(`M ${a} ${b} A104 104 0 0 ${sign>0?1:0} ${u} ${v}`,color,2.6)+
    line(180,198,wx,wy,blue,1.2,"4 3")+
    arrow(wx,wy,...point(strip.angle,71),blue,2.5,8)+
    arrow(...point(noseAngle,39),nx,ny,gold,useNose?2.6:1.5,6)+
    line(180-sign*40,43,plain+sign*43,43,steel,1.2)+
    label(plain,24,"Runway",dim)+label(plain,52,"360°",ink,"middle",19)+
    label(wind,18,"Wind from",dim)+label(wind+sign*7,44,bearing(from),blue,"middle",18)+
    label(wind+sign*7,69,speed+" kt",blue)+
    line(...call,plain+sign*43,call[1],gold,1.2)+dot(...call,3,gold)+
    label(plain,98,"Nose",dim)+label(plain,127,heading(strip.heading),gold,"middle",19)+
    line(u,v,angle-sign*38,114,color,1)+badge(angle,118,tenth(ref.angle)+"°",color,78)+
    overhead(180,198,151,noseAngle)+
    box(6,258,348,60,shadow,edge,7)+line(180,258,180,318,edge)+
    label(92,280,useNose?"Across nose":"Crosswind",dim)+label(269,280,useNose?"Along nose":"Headwind",dim)+
    label(92,306,tenth(ref.cross)+" kt "+(sign>0?"right":"left"),color,"middle",18)+
    label(269,306,tenth(ref.head)+" kt",color,"middle",18);
}

export function mount(host){
  const f=frame(host,{cls:"wx-view wind-axis capin",heading:true,corners:{tl:"Final · Runway 36",tr:"65 kt TAS"}});
  f.stage.style.aspectRatio="360 / 324";
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 324"},f.stage);
  let i=0,useNose=false;
  chips(f.ctrl,[["axis","From runway"],["nose","From nose"]],"axis",
    v=>{useNose=v==="nose";draw();},{label:"Measure the wind angle"});
  chips(f.ctrl,[["0","15 kt R"],["1","15 kt L"],["2","26 kt R"]],"0",
    v=>{i=Number(v);draw();},{label:"Wind speed and side"});
  function draw(){
    const data=windAxes(i),{strip,nose,speed,from}=data;
    const cross=tenth(strip.cross),side=strip.cross>0?"right":"left";
    chart.innerHTML=plan(data,useNose);
    chart.setAttribute("aria-label",`Runway and track 360°, nose ${heading(strip.heading)}, wind from ${bearing(from)} at ${speed} kt. Measured from the ${useNose?"nose":"runway"}, ${tenth(useNose?nose.angle:strip.angle)}° from the ${side}. Runway crosswind ${cross} kt, headwind ${tenth(strip.head)} kt.`);
    f.caption(useNose?"Runway wind unchanged":"Runway reference",cross+" kt across the runway from the "+side);
    const why=useNose
      ?`The nose already points ${tenth(strip.correction)}° into the wind. That leaves just ${tenth(nose.angle)}° from the nose to the wind. Using that smaller angle gives ${tenth(nose.cross)} kt across the nose. The runway still has ${cross} kt of crosswind.`
      :`The wind comes from 30° off the runway. At 30°, half the wind speed blows across the pavement. That’s ${speed} ÷ 2 = ${cross} kt. Now measure from the gold nose line. What changes?`;
    f.explain(`<p>${why}</p><p class="assumptions">The dashed line extends the centerline. The blue arrow shows which way the air moves. All directions are magnetic. <span class="src">PHAK 11 · AFH 9</span></p>`);
  }
  draw();
  return f;
}
