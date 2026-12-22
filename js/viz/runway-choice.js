// GL19 · Same two diversion options, three alternative wind reports.
// Use an approach-aligned view of each threshold. Wind comes FROM the
// reported bearing. Gusts are peak speeds, not additions to the steady wind.
import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {approachPaint} from "./approach-paint.js?v=c7741bf882";
import {overhead,shadow,metal,edge,steel} from "./drafting.js?v=c7741bf882";
import {box,line,path,poly,label,group,arrow,rad,dot,many,blue,ink,gold,green,dim,red} from "./plot.js?v=c7741bf882";

const reports={
  steady: {from:240,speed:10},
  gusts: {from:240,speed:10,gust:16},
  shift: {from:210,speed:10,gust:16},
};
const homeWind={from:270,speed:8};
const fuel=76, goal=45, limit=12;
const fields=[
  {id:"lake",name:"Airport B",runway:18,time:16},
  {id:"home",name:"Home",runway:27,time:24},
];
function strip(number){
  const scale=.345, top=29, base=138;
  const {marks,numbers}=approachPaint(100,4800,number);
  const plates=marks.filter(([,z])=>base-z*scale>top).map(([x,z,w,len])=>{
    const start=base-z*scale, end=Math.max(top,start-len*scale);
    return box((x-w/2)*scale,end,Math.max(.85,w*scale),start-end,"#dbe6eb","none",0);
  }).join("");
  const id=numbers.filter(r=>r[0][0][1]<500).map(r=>
    `<path d="${r.map(q=>poly(q.map(([x,z])=>[x*scale,base-z*scale]))+"Z").join("")}" fill="${ink}" fill-rule="evenodd"/>`).join("");
  const side=number===18?-1:1;
  return box(-89,top,178,155,"#112632","none",0)+
    `<g transform="scale(${side} 1)">`+
    box(40,top,8,93,"#2b4253","none",0)+box(50,46,33,37,"#263b4c","none",1)+
    path("M44 30V117H13M44 67H68M44 54H14","#273f50",8)+
    path("M44 30V110Q44 117 37 117H14M44 67H63M44 54H15","#ceae6f",.87)+
    many(3,k=>box(64,50+11*k,14,8,edge,metal,1))+many(2,k=>line(29,50+k*63,29,58+k*63,gold,1.15)+line(27,50+k*63,27,58+k*63,gold,.9,"1 2"))+"</g>"+
    many(8,k=>dot(19.5,36+k*14,.91,metal)+dot(-19.5,36+k*14,.91,metal))+
    box(-17.25,top,34.5,base-top,"#334457",edge,0)+plates+id+
    line(-17,30,-17,base,dim,.8)+line(17,30,17,base,dim,.8)+
    line(0,base,0,183,dim,1.25,"3 3");
}
const pavement=fields.map(f=>strip(f.runway));
function option(f,wind,index,picked){
  const {from,speed,gust}=wind,peak=gust||speed, heading=10*f.runway;
  const offset=from-heading, across=peak*Math.sin(rad(offset));
  const x=4.3*across, y=142-4.3*peak*Math.cos(rad(offset));
  const report=from+"° · "+speed+(gust?" G"+gust:"")+" kt";
  const shown=picked!==null, fits=across<=limit&&fuel-f.time>=goal;
  const accent=shown?(fits?green:red):ink;
  const vector=path(poly([[0,142],[x,y],[x,142]])+"Z",steel,.9,"#499dee27")+
    (shown&&x>0?line(x,142,0,142,accent,2.6):"")+
    line(x,y,0,142,shadow,5)+arrow(x,y,0,142,blue,2.4,8)+dot(x,y,2.5,blue,shadow);
  const title=f.name+" · "+f.runway;
  return {
    art:group(pavement[index]+
      box(-88,.5,176,28,shadow,f.id===picked?gold:edge,3)+
      label(0,20,title,f.id===picked?gold:ink,"middle",16)+
      dot(0,164,19,shadow,edge)+overhead(0,164,43,0).repeat(2)+vector+
      box(-89,184,178,69,shadow,"none",0)+label(0,202,report,blue,"middle",15)+
      label(0,224,shown?across.toFixed(1)+" kt across":f.time+" min away",accent,"middle",15)+
      label(0,246,shown?(fuel-f.time)+" min left":heading+"° magnetic",dim,"middle",14),index?270:90,0),
    alt:`${title}, landing on ${heading}° magnetic, ${f.time} min away. Wind from ${from}° magnetic at ${speed} kt${gust?" gusting to "+gust:""}.`+
      (shown?` ${across.toFixed(1)} kt across, ${fuel-f.time} min left.`:""),
    fits,offset,across,peak,
  };
}

export function mount(host){
  const {F,draw}=weatherWindow(host,"runway-choice","Which airport fits?",253,"PHAK 11, 16");
  const trial=chips(F.ctrl,[["steady","Steady"],["gusts","Gusts"],["shift","Shift"]],"steady",()=>{
    pick.set(null);
    render();
  },{label:"Try a different report at B"});
  const pick=chips(F.ctrl,[["lake","Airport B"],["home","Home"]],null,render,{label:"Choose the sooner airport within your limits",toggle:true});
  function render(){
    const wind=reports[trial.value], choice=pick.value;
    const [lake,home]=fields.map((f,i)=>option(f,i?homeWind:wind,i,choice));
    const best=lake.fits?"lake":"home";
    const title=!choice?"Where can you land first?":
      best==="home"?(choice===best?"Home keeps both margins":"B exceeds your crosswind limit"):
      choice===best?"B works and saves eight minutes":"Home works too, eight minutes later";
    const info=!choice?"You’re facing down each runway. The arrows show how the wind blows. Keep the crosswind at or below 12 kt and land with at least 45 of your 76 minutes of fuel left.":
      `At B the wind is ${lake.offset}° off your right. ${lake.peak} × sin ${lake.offset}° gives ${lake.across.toFixed(1)} kt across. ${lake.fits?"That fits your 12 kt limit.":"Even though 10 kt steady would work, the gust takes you past 12 kt."} Home has a straight headwind. Both leave at least 45 minutes of fuel.`;
    const tip=!choice?"Use the peak speed in gusts. G16 means a peak of 16 kt.":
      trial.value==="steady"?"Try Gusts. Would your decision survive the strongest wind?":
      trial.value==="gusts"?"Try Shift. Keep the same gust and change only its direction.":
      "The wind is just as strong, but more of it now blows along the runway. Recheck actual conditions before committing.";
    draw(lake.art+home.art,lake.alt+" "+home.alt,title,info,tip);
  }
  render();
  return F;
}
