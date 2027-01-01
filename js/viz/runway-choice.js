// GL19 · Same two diversion options, three alternative wind reports.
// Use an approach-aligned view of each threshold. Wind comes FROM the
// reported bearing. Gusts are peak speeds, not additions to the steady wind.
import {chips} from "./base.js?v=026efb1c50";
import {weatherWindow} from "./weather-window.js?v=026efb1c50";
import {approachPaint} from "./approach-paint.js?v=026efb1c50";
import {overhead,shadow,metal,edge,steel} from "./drafting.js?v=026efb1c50";
import {box,line,path,poly,label,group,arrow,rad,dot,many,blue,ink,gold,green,dim,red} from "./plot.js?v=026efb1c50";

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
  const scale=.228, top=29, base=138, half=50*scale;
  const {marks,numbers}=approachPaint(100,4800,number);
  const plates=marks.filter(([,z])=>base-z*scale>top).map(([x,z,w,len])=>{
    const start=base-z*scale, end=Math.max(top,start-len*scale);
    return box((x-w/2)*scale,end,Math.max(.85,w*scale),start-end,"#dbe6eb","none",0);
  }).join("");
  const id=numbers.filter(r=>r[0][0][1]<500).map(r=>
    `<path d="${r.map(q=>poly(q.map(([x,z])=>[x*scale,base-z*scale]))+"Z").join("")}" fill="${ink}" fill-rule="evenodd"/>`).join("");
  // Show the first 480 feet. Both diagrams keep the landing direction
  // straight up, so gusts and changes of wind angle stay comparable.
  const lake=number===18,side=lake?-1:1;
  const surroundings=lake?
    path("M82 29H89V184H47Q53 157 72 153T68 121Q49 110 59 82T82 29",edge,.85,"#183651")+
    path("M83 66L77 78M69 95L77 90M64 112L76 117M70 176L84 168","#38566f",1):
    path("M-89 29H-30L-43 106L-84 173H-89Z",edge,.7,"#23373f")+
    many(10,i=>line(-88,42+8*i,-47,46+8*i,"#30494f",1))+
    path("M-70 29L-80 113 -52 139 -60 181",steel,.8);
  const ramp=
    line(45,29,45,123,"#2a3d53",8)+
    path("M45 46H10M45 119H8M45 83H68","#2a3d53",8)+
    box(46,44,36,61,"#233545",edge,1)+
    many(3,k=>group(
      box(0,0,14,12,"#1c2635",steel,1)+
      path("M0 6V0H14V6Z",edge,.6,"#3b5974")+
      line(0,6,14,6,steel,1)+line(0,8,0,11,dim,1)+
      path("M-11 3V9M-14 6H-8",steel,.8)+dot(-11,6,1.3,dim),65,50+18*k))+
    path("M45 29V112Q45 119 38 119H10M45 83H59M45 46H10","#cca963",.87)+
    many(2,k=>group(line(0,-4,0,4,gold,1.15)+line(1.6,-4,1.6,4,gold,.94)+
      many(2,t=>line(-2-t*1.6,-4,-2-t*1.6,4,gold,.9,"1.5 1")),31,46+73*k));
  return box(-89,top,178,155,"#112632","none",0)+surroundings+
    `<g transform="scale(${side} 1)">${ramp}</g>`+
    many(4,k=>dot(half+1.8,42+k*31,.9,metal)+dot(-half-1.8,42+k*31,.9,metal))+
    box(-half,top,2*half,base-top,"#334457",edge,0)+plates+id+
    line(-half,top,-half,base,dim,.8)+line(half,top,half,base,dim,.8)+
    line(0,base,0,183,dim,1.25,"3 3");
}
const pavement=fields.map(f=>strip(f.runway));
function option(f,wind,index,picked){
  const {from,speed,gust}=wind,peak=gust||speed, heading=10*f.runway;
  const offset=from-heading, across=peak*Math.sin(rad(offset));
  const scale=4.3,x=scale*across,y=142-scale*peak*Math.cos(rad(offset));
  const report=from+"° · "+speed+(gust?" G"+gust:"")+" kt";
  const shown=picked!==null, fits=Math.abs(across)<=limit&&fuel-f.time>=goal;
  const accent=shown?(fits?green:red):ink;
  // Measure from the centerline toward the source of the wind. The
  // arrowhead itself points the opposite way, toward the threshold.
  const angle=rad(offset),r=31;
  const angleArt=shown?(
    (offset?line(0,142,0,98,shadow,4)+line(0,142,0,98,gold,1.6)+
      path(`M0 ${142-r}A${r} ${r} 0 0 1 ${r*Math.sin(angle)} ${142-r*Math.cos(angle)}`,shadow,4)+
      path(`M0 ${142-r}A${r} ${r} 0 0 1 ${r*Math.sin(angle)} ${142-r*Math.cos(angle)}`,gold,2):"")+
    line(42,67,r*Math.sin(angle/2),142-r*Math.cos(angle/2),gold,1.35,"3 3")+
    box(21,42,50,25,shadow,edge)+label(46,60,offset+"°",gold,"middle",17)):"";
  const vector=path(poly([[0,142],[x,y],[x,142]])+"Z",steel,.9,"#499dee27")+
    angleArt+
    (shown&&x!==0?line(x,142,0,142,accent,3)+
      group(line(0,-6,0,8,shadow,3.8)+line(0,-6,0,8,gold,1.45)+
        box(-30,10,60,22,shadow,edge,3)+label(0,26,"12 kt",gold),Math.sign(x)*scale*limit,142):"")+
    line(x,y,0,142,shadow,5)+arrow(x,y,0,142,blue,2.4,8)+dot(x,y,2.5,blue,shadow);
  const title=f.name+" · "+f.runway;
  return {
    art:group(pavement[index]+
      box(-88,.5,176,28,shadow,f.id===picked?gold:edge,3)+
      label(0,20,title,f.id===picked?gold:ink,"middle",16)+
      dot(0,164,19,shadow,edge)+overhead(0,164,43,0)+vector+
      box(-89,184,178,69,shadow,"none",0)+label(0,202,report,blue,"middle",15)+
      label(0,224,shown?Math.abs(across).toFixed(1)+" kt across":f.time+" min away",accent,"middle",15)+
      label(0,246,shown?(fuel-f.time)+" min left":heading+"° magnetic",dim,"middle",14),index?270:90,0),
    alt:`${title}, landing on ${heading}° magnetic, ${f.time} min away. Wind from ${from}° magnetic at ${speed} kt${gust?" gusting to "+gust:""}.`+
      (shown?` ${Math.abs(across).toFixed(1)} kt across, ${fuel-f.time} min left.`:""),
    fits,offset,across,peak,
  };
}

export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"runway-choice","Which airport fits?",253,"PHAK 11, 16");
  const report=Object.hasOwn(reports,initial?.report)?initial.report:"steady";
  const trial=chips(F.ctrl,[["steady","Steady"],["gusts","Gusts"],["shift","Shift"]],report,()=>{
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
      `At B the wind is ${lake.offset}° off your right. The horizontal line shows the crosswind, ${lake.peak} × sin ${lake.offset}° = ${Math.abs(lake.across).toFixed(1)} kt. ${lake.fits?"That fits your 12 kt limit.":"Even though 10 kt steady would work, the gust takes you past 12 kt."} Home has a straight headwind. Both leave at least 45 minutes of fuel.`;
    const tip=!choice?"Use the peak speed in gusts. G16 means a peak of 16 kt.":
      trial.value==="steady"?"Try Gusts. Would your decision survive the strongest wind?":
      trial.value==="gusts"?"Try Shift. Keep the same gust and change only its direction.":
      "The wind is just as strong, but more of it now blows along the runway. Recheck actual conditions before committing.";
    draw(lake.art+home.art,lake.alt+" "+home.alt,title,info,tip);
  }
  render();
  return F;
}
