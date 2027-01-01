// Freeze the indications a pilot must compare. The decision and its
// accessible text live in the same SCEN step as the diagram.
import { tachAngle, airspeedAngle, verticalSpeedAngle } from "./dial-scales.js?v=9342e66129";
import { path,line,box,dot,group,label,many,dim,gold,blue,ink,red,green,bg } from "./plot.js?v=9342e66129";
import { overhead, bearing,steel,edge,metal,shadow,tailView } from "./drafting.js?v=9342e66129";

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
function speedDial(tach,current,earlier,probe=false){
  const angle=tach?tachAngle:airspeedAngle;
  const scale=many(tach?36:31,i=>{
    const v=tach?100*i:30+5*i, a=angle(v),major=tach?i%5===0:v%20===0;
    const [x,y]=polar(a,tach?44:39);
    return mark(a,major?55:59,62,major?ink:steel,major?1.8:1)+
      (major?label(x,y+3.5,tach?v/100:v,ink,"middle",tach?11:10):"");
  });
  const colorArcs=tach?"":arc(angle(40),angle(85),47,ink,3.5)+arc(angle(48),angle(129),52,green,3.5)+
    arc(angle(129),angle(163),52,"#ffde66",4)+mark(angle(163),47,62,red,2.4);
  return scale+colorArcs+label(0,probe?-16:24,tach?"RPM":"KNOTS",dim,"middle",11)+
    (tach?label(0,37,"×100",dim,"middle",10):"")+needle(angle(current),earlier==null?null:angle(earlier));
}
function speed(id,second){
  if(id==="mag"&&!second){
    // Preserve all three observations. A lone needle on LEFT hides the
    // other comparison the question asks for, the difference between sides.
    const both=1800;
    return label(14,25,"BOTH · 1,800",blue,"start",17)+label(149,25,"RPM",blue,"start",17)+
      label(344,25,"Max drop 150",dim,"end",16)+line(14,37,346,37,edge)+
      [1700,1550].map((reading,i)=>{
        const y=64+51*i,drop=both-reading;
        return label(15,y,i?"LEFT":"RIGHT",ink,"start",16)+
          label(144,y,reading.toLocaleString("en-US"),ink,"end",17)+
          label(344,y,"−"+drop+" RPM",gold,"end",16)+
          box(16,y+9,328,9,edge,"none",2)+box(16,y+9,328*drop/300,9,gold,"none",2)+
          line(180,y+5,180,y+22,bg,4)+line(180,y+5,180,y+22,ink,2);
      }).join("");
  }
  if(id==="turb"&&second){
    // Use the POH comparison from the second prompt. The earlier cruise
    // indication does not tell the learner which weight to look up.
    const weights=["1,900 lb","2,200 lb","2,550 lb"],speeds=["90","?","105"];
    return label(180,24,"Maneuvering speed · KIAS",ink,"middle",16)+
      weights.map((weight,i)=>{
        const selected=i===1,c=selected?gold:dim;
        return group(box(-53,0,106,108,selected?"#352a1e":bg,selected?gold:edge,6)+
          label(0,25,weight,c,"middle",16)+line(-44,38,44,38,edge)+
          label(0,69,speeds[i],selected?gold:ink,"middle",25)+label(0,94,"KNOTS",c,"middle",14),64+i*116,37);
      }).join("");
  }
  const tach=id==="mag"||id==="carb", mag=id==="mag",pitot=id==="pitot";
  const current=mag?1550:tach?(second?2050:2200):pitot?0:143;
  const earlier=mag?1800:tach?(second?2200:2350):null;
  const info=mag?header("Recheck · Left","−250 RPM","BOTH at 1,800"):
    tach?header(second?"Full carb heat":"15 °C · Humid",second?"Falls further":"RPM falling",second?"Rougher":"Runs rough"):
    pitot?header(second?"Out of icing":"Ice forming",second?"Unreliable":"Toward zero",second?"Landing soon":"Power steady"):
    header("Rough air","Yellow arc","Cruise");
  return dial(speedDial(tach,current,earlier,pitot))+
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
// Pair the gyro with one other source so a student can catch a scan
// omission. All readings are repeated in the decision stem.
function altitudeError(second){
  const tape=box(163,5,191,146,shadow,edge,8)+
    label(229,25,"ALT · FT",dim,"middle",14)+label(313,25,"Target",blue,"middle",14)+
    line(275,32,275,143,edge)+
    many(21,i=>line(i%5?182:174,37+5*i,191,37+5*i,i%5?steel:metal,i%5?.9:1.5))+
    label(230,43,"4,900",dim,"middle",14)+label(230,67,"4,800",dim,"middle",14)+label(230,117,"4,600",dim,"middle",14)+label(230,142,"4,500",blue,"middle",14)+
    path("M177 87L191 72H268V102H191Z",ink,1.5,bg)+label(229,93,"4,700",ink,"middle",20)+
    path("M274 137L285 126H345V146H285Z",blue,1.4,"#122b42")+label(314,142,"4,500",blue,"middle",14);
  const cue=second?line(296,87,296,122,gold,1.8)+line(288,87,304,87,gold,1.8)+
    line(288,122,304,122,gold,1.8)+label(314,76,"+200",gold,"middle",17):
    group(path("M-47 -24V-45H-26 M26 -45H47V-24 M47 24V45H26 M-26 45H-47V24",gold,2),80,78);
  return attitude(0)+tape+cue;
}
function horizonLost(second){
  const haze=box(165,6,188,144,"#50647a",edge,8)+
    many(7,i=>path(`M171 ${26+i*12}q35 -18 86 -2t90 -6`,i%2?"#7b90a538":"#93a2af28",11))+
    path("M168 6H349V15Q269 3 171 18Z M165 6L174 6L192 109H178Z M351 7L341 7L327 109H346Z",steel,.85,"#1a2a3e")+
    path("M166 113Q195 94 269 98L352 104V150H166Z",metal,1,"#0c1725")+
    line(213,85,224,85,metal,1.4)+line(263,85,273,85,metal,1.4)+
    path("M223 96V79Q231 69 243 69Q255 69 264 79V96Z",steel,1,shadow)+
    path("M229 85H257M233 80H253M233 91H253",metal,1.5)+
    label(259,132,"No horizon",ink,"middle",16);
  const radio=box(162,5,193,146,"#192a3b",edge,10)+
    box(174,15,169,98,bg,steel,5)+label(189,40,"COM 1",gold,"start",15)+label(330,40,"ACTIVE",green,"end",14)+
    line(183,50,334,50,edge)+label(258,75,"Approach",ink,"middle",19)+
    many(34,i=>{const h=2+Math.abs(Math.cos(i*.27)*Math.sin(i*.72))*9;return line(192+4*i,95-h,192+4*i,95+h,blue,2.1);})+
    [189,328].map(x=>dot(x,132,12,shadow,steel,2)+line(x,122,x,129,metal,1.8)).join("")+label(258,137,"4,500 ft",ink,"middle",16);
  return attitude(0)+(second?radio:haze);
}
function suction(second){
  // A real horizon in the same frame as the false bank.
  const weather=second?path("M164 76Q171 52 196 64Q208 42 231 57Q246 38 273 63Q301 48 333 60L338 78H164Z",steel,.9,"#3b4e60"):"";
  return attitude(second?23:14)+text(25,"Low suction",red,18)+
    box(165,37,185,88,"#1c354b",edge)+weather+
    path("M166 84H349V123H166Z","none",0,"#233738")+
    path("M166 86L232 104L349 90M186 123L228 86M320 123L294 86",edge,1)+
    line(165,84,349,84,blue,1.3)+tailView(258,90,0,.53)+
    label(257,145,second?"Clouds ahead":"Level outside",ink,"middle",15);
}
export function instruments(id,second){
  switch(id){
    case "static":return second?cabinStatic():group(pressurePanel(2,true),21,1,0,1.06);
    case "alt":return amps(second);
    case "mag":case "carb":case "pitot":case "turb":return speed(id,second);
    case "vac":return suction(second);
    case "accel":return attitude(second?60:48)+(second?header("Level turn","60° bank","Coordinated"):header("Steep turn","Buffet","Pulling harder"));
    case "wingdrop":return second?label(190,42,"Recovery",dim,"start")+label(190,72,"? ft MSL",gold,"start",21)+
      line(8,119,352,119,steel,2)+many(22,i=>line(13+16*i,120,8+16*i,125,edge))+
      tailView(78,32,0,.42)+path("M78 54V115M72 60L78 53L84 60M72 108L78 115L84 108",gold,1.6)+
      label(92,90,"AGL",gold,"start")+label(180,145,"Terrain · 2,200 ft MSL",ink,"middle",16):
      attitude(-32)+header("Power off","Left wing","Drops at stall");
    case "spinrec":return overhead(78,78,112,second?70:32)+
      (second?path("M10 78H29M128 78H147M78 12V30M78 125V143",steel,1.3):
        path("M29 44A59 59 0 1 1 43 126M58 124L43 126L48 139",gold,2.5))+
      (second?header("Rotation","Stopped","Next step?"):header("Stall + yaw","Rotating","With instructor"));
    case "fix":return altitudeError(second);
    case "imc":return horizonLost(second);
    default:throw Error("Unknown instrument case "+id);
  }
}

// Same scales as the pressure lesson. Compare both climbs at 3,100 ft.
// Trapping static pressure 100 ft below produces a ~13 kt error here.
function altitudeDial(ft){
  return many(50,i=>{
    const major=i%5===0,[x,y]=polar(i*7.2,44);
    return mark(i*7.2,major?52:58,62,major?ink:steel,major?1.8:1)+
      (major?label(x,y+4+(i===10?-2.5:i===15?2.5:0),i/5,ink,"middle",12):"");
  })+box(24,-5,32,11,shadow,steel,1.7)+label(40,3.5,"29.92",ink,"middle",9.3)+
    group(path("M-4 -55L0 -62L4 -55Z",ink,1,ink)+line(0,-55,0,0,ink,1.15),0,0,ft*.0036)+
    group(path("M-3.5 7V-23L0 -32L3.5 -23V7Z",ink,1,ink),0,0,ft*.036)+needle(ft*.36);
}
function verticalDial(fpm){
  return needle(verticalSpeedAngle(fpm))+many(41,i=>{
    const f=i*100-2000,a=verticalSpeedAngle(f),major=f%500===0,[x,y]=polar(a,44);
    return mark(a,major?53:59,62,major?ink:steel,major?1.8:1)+
      (major?dot(x,y,6,bg)+label(x,y+3.5,Math.abs(f/100),ink,"middle",11):"");
  })+label(-4,-21,"UP",dim,"middle",9)+label(-9,23,"DOWN",dim,"middle",9)+
    label(18,17,"×100",dim,"middle",9);
}
export function pressurePanel(index,diagnose=false,trace=false){
  const k=index===2?72:85,h=index===1?3100:3000,v=index===1?500:0;
  const title=diagnose?"Climb · field at 3,000 ft":["Level · clear","Climb A","Climb B"][index];
  const pipe=index===2?red:blue;
  return (trace?
    label(28,14,"Pitot",gold,"middle",12.8)+path("M28 18V37",gold,1.65)+
    label(150,14,["Static pressure","Static falling","Static blocked"][index],pipe,"middle",12.8)+
    path("M52 36V25H248V36M150 17V36",pipe,1.6)+
    (index===2?dot(150,23,6,shadow,red,1.5)+path("M147 20L153 26M153 20L147 26",red,1.75):dot(150,25,2.7,pipe)):
    label(150,14,title,ink,"middle",13))+
    [speedDial(false,k),altitudeDial(h),verticalDial(v)].map((face,i)=>{
      const x=52+i*98;
      return group(bezel+face,x,trace?71:67,0,trace?.52:.61)+label(x,120,["ASI","ALT","VSI"][i],trace?pipe:dim,"middle",12)+
        label(x,141,[k+" kt",h.toLocaleString("en-US")+" ft",(v?"+500":"0")+" fpm"][i],gold,"middle",14);
    }).join("");
}
function cabinStatic(){
  // The cockpit source joins the shared line downstream of the blockage.
  return box(4,6,352,144,"#101f2e",edge,8)+
    label(108,27,"Outside blocked",dim)+label(89,85,"Lower pressure",blue)+
    label(89,108,"in cabin",blue)+
    box(26,35,29,29,"#30465b",steel,3)+dot(40,49,7,shadow,metal,2)+
    many(4,i=>dot(30+(i%2)*21,39+Math.floor(i/2)*21,1.4,dim))+
    path("M55 49H202V83",steel,3)+dot(95,49,9,shadow,red,1.6)+path("M91 45l8 8m0 -8l-8 8",red,2.2)+
    path("M38 124H202V83H245",blue,3)+
    line(38,119,38,129,blue,2)+
    dot(202,83,4,blue)+dot(160,124,10,bg,blue,1.5)+line(151,124,169,124,blue,2.4)+
    label(160,146,"Open",ink,"middle",14)+
    path("M245 41V124M245 41H271M245 83H271M245 124H271",blue,3)+
    [41,83,124].map((y,i)=>box(271,y-15,70,30,bg,steel,4)+label(306,y+5,["ASI","ALT","VSI"][i],ink)).join("");
}
