// Freeze the indications a pilot must compare. The decision and its
// accessible text live in the same SCEN step as the diagram.
import { tachAngle, airspeedAngle } from "./dial-scales.js?v=c7741bf882";
import { path,line,box,dot,group,label,many,dim,gold,blue,ink,red,green,bg } from "./plot.js?v=c7741bf882";
import { overhead, bearing,steel,edge,metal,shadow,tailView } from "./drafting.js?v=c7741bf882";

const bezel=box(-72,-72,144,144,"#172435",edge,18)+
  [-60,60].map(x=>[-60,60].map(y=>dot(x,y,4.6,bg,steel)+line(x-2,y+1,x+2,y-1,steel)).join("")).join("")+
  dot(0,0,69,"#273b51",steel)+dot(0,0,65,"#09131f","#050c16",2.2);
const polar=(deg,r)=>bearing(0,0,deg,r);
const mark=(a,inward,outer,color=metal,w=1.5)=>line(...polar(a,inward),...polar(a,outer),color,w);
const arc=(start,end,r,color,width)=>path(`M${polar(start,r)} A${r} ${r} 0 ${end-start>180?1:0} 1 ${polar(end,r)}`,color,width);
const needle=(angle,before)=> (before==null?"":mark(before,5,60,blue,1.8)+
    group(path("M-4 -63H4L0 -57Z",blue,1,blue),0,0,before))+
  group(path("M-2.3 11V-39L0 -59L2.3 -39V11Z",gold,.7,gold),0,0,angle)+
  dot(0,0,5,"#283c50",ink,1.2)+dot(0,0,1.8,ink);
const dial=art=>group(bezel+art,80,78);
const text=(y,str,c=dim,n=15)=>label(170,y,str,c,"start",n);
const header=(title,value,caption,color=gold)=>text(37,title)+line(170,52,345,52,edge,.9)+
  text(88,value,color,value.length>=12?19:22)+text(121,caption,ink,15);

// Use the same dial angles as the 172S instrument lesson. Only a change
// in RPM is diagnostic here. A blue witness mark records the earlier RPM.
function speed(id,second){
  const tach=id==="mag"||id==="carb", mag=id==="mag",pitot=id==="pitot";
  const angle=tach?tachAngle:airspeedAngle;
  const scale=many(tach?36:31,i=>{
    const v=tach?100*i:30+5*i, a=angle(v),major=tach?i%5===0:v%20===0;
    const [x,y]=polar(a,tach?44:39);
    return mark(a,major?55:59,62,major?ink:steel,major?1.8:1)+
      (major?label(x,y+3.5,tach?v/100:v,ink,"middle",tach?11:10):"");
  });
  const colorArcs=tach?"":arc(angle(40),angle(85),47,ink,3.5)+arc(angle(48),angle(129),52,green,3.5)+
    arc(angle(129),angle(163),52,"#ffde66",4)+mark(angle(163),47,62,red,2.4);
  const current=mag?1550:tach?(second?2050:2200):pitot?0:143;
  const earlier=mag?1800:tach?(second?2200:2350):null;
  const info=mag?header(second?"Recheck · Left":"Left magneto","−250 RPM","BOTH at 1,800"):
    tach?header(second?"Full carb heat":"15 °C · Humid",second?"Falls further":"RPM falling",second?"Rougher":"Runs rough"):
    pitot?header(second?"Clear of ice":"Ice forming",second?"Unreliable":"Toward zero",second?"Landing soon":"Power steady"):
    second?header("Choose a speed","Light load","Check the POH"):header("Rough air","Yellow arc","Cruise");
  return dial(scale+colorArcs+label(0,pitot?-16:24,tach?"RPM":"KNOTS",dim,"middle",11)+
    (tach?label(0,37,"×100",dim,"middle",10):"")+needle(angle(current),earlier==null?null:angle(earlier)))+
    info+(tach?line(170,139,188,139,blue,2.6)+label(197,143,"Earlier",blue,"start",13):"");
}
function amps(second){
  const scale=many(13,i=>mark((i-6)*10,i%3===0?44:50,55,i%3===0?ink:steel));
  return dial(scale+arc(-60,60,55,metal,1)+needle(-34)+
    label(-35,-19,"−",ink)+label(0,-32,0,ink,"middle",13)+label(35,-19,"+",ink)+
    label(0,27,"AMPS",dim,"middle",13))+
    box(170,18,167,33,"#4a2826",red,4)+label(253,40,"LOW VOLTAGE",red,"middle",17)+
    text(87,"Discharging",gold,21)+text(121,second?"Weak radio":"No smoke",ink);
}
function attitude(roll){
  const pitchBars=many(4,i=>{
    const y=[-22,-11,11,22][i],r=Math.abs(y)===11?9:17;
    return line(-r,y,r,y,ink,1.3);
  });
  const card=dot(0,0,50,"#28557b",ink,1)+path("M-50 0H50A50 50 0 0 1 -50 0Z",metal,1,"#674632")+
    pitchBars+line(-50,0,50,0,ink,1.6)+path("M-4 -49H4L0 -55Z",gold,1,gold);
  return dial([-90,-60,-45,-30,-20,-10,0,10,20,30,45,60,90].map(a=>
    mark(a,a%30===0?53:57,62,a%30===0?ink:steel)).join("")+
    group(card,0,0,-roll)+path("M-42 0H-17L-10 6 M42 0H17L10 6",shadow,6)+
    path("M-42 0H-17L-10 6 M42 0H17L10 6",gold,3)+dot(0,0,3,gold,bg,1)+dot(0,54,7,bg,steel));
}
function suction(second){
  // A real horizon in the same frame as the false bank.
  const weather=second?path("M164 76Q171 52 196 64Q208 42 231 57Q246 38 273 63Q301 48 333 60L338 78H164Z",steel,.9,"#3b4e60"):"";
  return attitude(second?23:14)+text(25,"Low suction",red,18)+
    box(165,37,185,88,"#1c354b",edge)+weather+
    path("M166 84H349V123H166Z","none",0,"#233738")+
    path("M166 86L232 104L349 90M186 123L228 86M320 123L294 86",edge,1)+
    line(165,84,349,84,blue,1.3)+tailView(258,90,0,.53)+
    label(257,145,second?"Clouds ahead":"Outside",ink,"middle",15);
}
export function instruments(id,second){
  switch(id){
    case "alt":return amps(second);
    case "mag":case "carb":case "pitot":case "turb":return speed(id,second);
    case "vac":return suction(second);
    case "accel":return attitude(second?60:48)+(second?header("Level turn","60° bank","Coordinated"):header("Steep turn","Buffet","Pulling harder"));
    case "wingdrop":return second?header("After recovery","Altitude?","Private · ASEL")+
      line(8,125,148,125,steel)+tailView(79,58,0,.42)+path("M79 75V120M73 80L79 74L85 80M73 115L79 121L85 115",gold,1.2):
      attitude(-32)+header("Power off","Left wing","Drops at stall");
    case "spinrec":return overhead(78,78,112,second?70:32)+
      (second?path("M10 78H29M128 78H147M78 12V30M78 125V143",steel,1.3):
        path("M29 44A59 59 0 1 1 43 126M58 124L43 126L48 139",gold,2.5))+
      (second?header("Rotation","Stopped","Next step?"):header("Stall + yaw","Rotating","With instructor"));
    case "fix":return attitude(0)+(second?header("Level wings","+200 ft","Correction?"):header("Level wings","+200 ft","Scan paused"));
    default:throw Error("Unknown instrument case "+id);
  }
}
