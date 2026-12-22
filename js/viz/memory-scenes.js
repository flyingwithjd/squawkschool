// Each small sketch supports an explanation already in the reference.
// In practice it stays hidden until after a choice.
import {flightChecks} from "./memory-flight.js?v=c7741bf882";
import {decisions,speedFace} from "./memory-decisions.js?v=c7741bf882";
import {oxygenStage} from "./oxygen-route.js?v=c7741bf882";
import {h} from "../core/util.js?v=c7741bf882";
import {path,box,group,dot,label,line,many,ink,gold,blue,red,green,dim,bg,arrow} from "./plot.js?v=c7741bf882";
import {aircraft,overhead,halo,shadow,edge,steel,pine,hangar,bearing} from "./drafting.js?v=c7741bf882";
import {tachAngle} from "./dial-scales.js?v=c7741bf882";
import {magneticCard} from "./magnetic-card.js?v=c7741bf882";
const navy="#182c43";
const pair=(a,b,c=gold)=>label(203,43,a,ink,"middle",14)+label(203,65,b,c,"middle",14);
const script=path("M-30 3Q-18 -17 -21 4T-9 -3Q-6 5 1 1T17 0L32 -2M-20 8L19 1",dim,1.3);
const person=(x,y,c,z=1)=>group(dot(0,-5,6,c)+path("M-11 10Q-12 0 0 2Q12 0 11 10Z",c,.6,c),x,y,0,z);
const book=(x,y)=>group(box(-48,-30,96,65,"#1a3646",steel)+
  box(-44,-32,88,63,"#16263a",steel)+path("M0 -31V31",steel)+
  many(5,i=>line(-40,i*10-21,39,i*10-21,edge,.8)),x,y);
function pilotdocs(i){
  const card=box(13,16,95,69,navy,steel,6)+box(13,25,95,6,"#36556d","none",0);
  switch(i){
    case 0:return card+aircraft(59,50,71)+line(22,69,99,69,edge)+line(22,75,84,75,gold)+pair("Student certificate","Pilot status");
    case 1:return card+box(20,37,33,40,shadow,edge)+person(36,56,blue,1.25)+
      line(60,43,99,43,dim,1.5)+line(60,51,91,51,steel)+group(script,80,68,0,.58)+pair("Photo ID","Face and name");
    case 2:return box(22,15,78,70,navy,steel)+box(22,15,78,13,"#2d465f",steel)+
      many(2,k=>line(38+k*43,10,38+k*43,23,ink,3))+many(15,j=>box(30+j%5*13,35+12*Math.floor(j/5),9,8,j===14?gold:edge,"none",1))+
      pair("Exam date","Age that day");
    case 3:return book(60,51)+group(script,81,62,0,.56)+path("M73 17V38L79 34 85 38V17",gold,1,gold)+pair("Solo cross-country","Logbook on board");
  }
}
const receipt=(t,c)=>group(box(0,0,42,25,navy,c,2)+box(4,4,34,17,bg,edge,1)+label(21,18,t,c,"middle",15),66,17,-11);
const ramp=box(0,73,300,27,"#1b2b3e","none",0)+line(0,73,300,73,edge)+many(8,i=>line(8+i*40,88,27+i*40,88,steel,1.7));
function limits(i){
  switch(i){
    case 0:return group(many(2,n=>box(n*44,0,37,50,navy,steel,9)+
      box(n*44+6,-6,25,12,shadow,steel)+person(n*44+19,26,n?gold:blue,1.12)),20,26)+pair("Student and friend","Two on board");
    case 1:return group(path("M0 0L25 -11 51 0V32L25 43 0 31Z",dim,1.4,navy)+
      path("M0 0L25 11 51 0M25 11V43M13 -5L39 5V17",gold,1.5),29,39)+receipt("$",green)+pair("Delivery fee","For the cargo");
    case 2:return ramp+aircraft(58,55,104)+receipt("$",green)+pair("Paid to ferry","For flying");
    case 3:return ramp+hangar(25,73,1.6)+path("M83 73V27H90V73M57 26H114M61 27L86 16L111 26M107 26V42L104 44",gold,1.6)+
      pair("Check a jobsite","Business purpose");
    case 4:return path("M-5 69L47 57 53 66 123 43V101H-5Z",edge,1,"#15313b")+
      label(31,29,"U.S.",dim)+label(81,87,"Mexico",dim)+
      arrow(58,15,86,70,gold,2.2,9)+pair("Across the border","International");
    case 5:return many(2,j=>{
      const y=29+j*42,c=j?blue:gold;
      return (j?dot(26,y,11,c)+dot(31,y-3,10,bg):halo(26,y,22)+dot(26,y,9,c))+
        label(49,y+5,j?"Night":"Day",ink,"start",15)+many(5,k=>box(109+22*k,y-5,18,10,k>2&&!j?navy:c,"none",2))+
        label(281,y+5,j?"5 SM":"3 SM",c,"end",16);
    });
    case 6:return many(8,n=>pine(8+14*n,97,.5+(n%3)*.23))+aircraft(60,20,95)+
      path("M59 35V86",gold,1.1)+many(6,j=>dot(10+j*20,57,14,edge))+
      box(0,53,122,14,edge,"none",1)+line(0,66,122,66,steel)+pair("Solid overcast","Surface hidden");
    case 7:return label(56,21,"Crosswind",ink)+
      path("M55 87V51",steel,15)+path("M55 87V51",ink,1.4)+arrow(12,65,95,65,gold,2,8)+
      label(56,40,"7 kt",gold)+pair("Logbook limit","5 kt maximum");
  }
}
function paper(head,c){
  return box(15,15,90,72,navy,edge)+box(12,11,90,72,shadow,steel)+
    label(57,30,head,c)+line(20,37,94,37,steel)+
    many(3,j=>line(20,43+j*6,86-j*8,43+j*6,edge,1.6))+
    group(script,66,68,-4,.78);
}
function documents(i){
  switch(i){
    case 0:return path("M6 94V30Q6 6 27 6H93Q115 6 115 29V94",steel,2,navy)+
      path("M14 94V30Q14 13 32 13H89Q107 13 107 30V94",edge,1.2,bg)+
      box(23,23,75,36,"#253f58",steel,7)+group(paper("FAA",ink),34,53,0,.46)+
      line(84,74,101,74,dim,3)+pair("Cabin entrance","On display");
    case 1:return paper("N123AB",gold)+pair("N-number","Registered owner");
    case 2:return box(8,30,106,42,navy,steel)+dot(19,51,6,bg,dim)+dot(103,51,6,bg,dim)+
      box(29,37,64,28,shadow,edge)+label(61,56,"122.8",green)+
      many(3,j=>group(path("M0 0Q8 -8 16 0",blue,1.5),53-4*j,24-4*j,0,1+j*.55))+
      pair("Aircraft station","Check the route");
    case 3:return box(13,13,92,74,navy,steel)+
      many(4,j=>dot(22+74*(j%2),22+56*Math.floor(j/2),2.4,steel))+
      label(59,45,"FLAPS",ink)+label(59,65,"LIMIT",gold)+pair("Required placard","Read it in place");
    case 4:return aircraft(62,33,113)+line(9,65,115,65,steel,2)+
      path("M62 65l-10 14h20Z",blue,1,navy)+arrow(64,26,64,61,gold,1.8)+
      path("M8 68V79M8 74H47M47 70V79",steel)+pair("Empty aircraft","Weight × arm");
  }
}
function inspections(i,caption){
  switch(i){
    case 0:return box(14,11,94,78,navy,steel)+label(61,30,"12 mo",ink)+
      many(12,j=>box(23+j%4*20,38+15*Math.floor(j/4),15,11,j===11?gold:edge,"none",2))+
      pair("Annual","Calendar months");
    case 1:return dot(58,50,40,navy,steel)+dot(58,50,32,bg,edge)+
      many(36,j=>group(line(0,-38,0,j%3?-34:-31,dim,1.2),58,50,10*j))+
      label(58,36,"360",ink,"middle",12)+path("M58 42V71",gold,2)+
      many(10,j=>dot(58+(j<5?j-5:j-4)*5.5,55,1.3,dim))+
      pair("IFR using VOR","30-day check");
    case 2:return ramp+aircraft(60,38,100,7)+
      path("M21 60H111",steel,1.4)+arrow(28,60,107,60,gold,1.65)+
      pair("100 hours","Time in service");
    case 3:return dot(60,50,40,navy,steel)+dot(60,50,35,bg,edge)+
      many(50,j=>group(line(0,-34,0,j%5?-31:-29,ink,1),60,50,7.2*j))+
      many(10,k=>group(label(0,4,k+"",ink,"middle",11),60+22*Math.sin(k*Math.PI/5),50-22*Math.cos(k*Math.PI/5)))+
      line(60,50,85,56,ink,2)+line(60,50,61,35,blue,3)+dot(60,50,3,gold)+(caption??pair("IFR in controlled","airspace"));
    case 4:return box(9,20,103,60,navy,edge)+box(18,28,84,29,bg,steel,2)+
      label(61,49,"1200",gold,"middle",20)+many(4,k=>dot(28+15*k,68,4,bg,dim))+
      dot(91,68,7,bg,dim)+line(91,62,91,65,ink,2)+pair("Transponder use","VFR and IFR");
    case 5:return group(box(7,33,57,51,"#614327",gold)+box(15,40,41,26,bg,edge,2)+
      label(36,58,"ELT",ink)+path("M18 33V26H53V33M46 26V8",dim,2),6,6,-8)+
      box(79,38,29,44,bg,dim)+box(87,33,12,5,dim)+box(83,60,21,18,gold,"none",1)+
      (caption??pair("ELT inspection","Check battery too"));
  }
}
// Illustrative round-gauge 172S markings (POH fig 2-3, sea level).
// Manifold and coolant are separate examples, with no borrowed 172 limits.
function engineFace(unit,ang,ticks,legend,range,marks=[]){
  const at=(v,r)=>bearing(59,50,ang(v),r);
  const d=(a,b,r)=>`M${at(a,r)}A${r} ${r} 0 ${ang(b)-ang(a)>180?1:0} 1 ${at(b,r)}`;
  const [min,max,step,reading]=ticks;
  return dot(59,50,46,navy,edge)+dot(59,50,42,shadow,steel,1.6)+
    path(d(min,max,39),steel,.9)+
    many(1+Math.round((max-min)/step),i=>{
      const v=min+i*step,major=legend.includes(v);
      return line(...at(v,major?32:35),...at(v,39),major?ink:steel,major?1.65:1);
    })+(range?path(d(...range,31),green,2.6):"")+
    marks.map(v=>line(...at(v,29),...at(v,40),red,2.25)).join("")+
    legend.map(v=>{
      const [x,y]=at(v,22);
      return label(x,y+3.6,v,ink,"middle",10);
    }).join("")+
    label(59,unit==="RPM ×100"?79:76,unit,dim,"middle",unit==="RPM ×100"?9:10.8)+
    group(path("M-2 7V-27L0 -37 2 -27V7Z",shadow,1.5,gold),59,50,ang(reading))+
    dot(59,50,4.4,navy,ink,1.3)+dot(59,50,1.8,steel);
}
function coolant(){
  return box(10,11,99,78,navy,steel,7)+box(16,17,87,66,shadow,edge)+
    path("M25 48Q59 13 93 48",steel,1.2)+
    many(13,j=>group(line(0,-49,0,j%3?-44:-40,j%3?steel:ink,1.35),59,79,j*7.5-45))+
    label(29,61,"C",blue,"middle",13)+label(88,61,"H",red,"middle",13)+
    group(path("M-2 0L0 -46 2 0Z",gold,1,gold),59,79,-12)+dot(59,79,5,navy,steel)+
    path("M42 72q4 -4 8 0t8 0t8 0t8 0M42 66q4 -4 8 0t8 0t8 0t8 0",blue,1.1);
}
function day(i){
  switch(i){
    case 0:return speedFace(84)+pair("Airspeed","Flap limits");
    case 1:return engineFace("RPM ×100",v=>tachAngle(v*100),[0,35,1,23],[5,10,15,20,25,30],[21,25],[27])+pair("Revolutions","Per minute");
    case 2:return engineFace("PSI",v=>-120+2*v,[0,120,5,78],[0,60,120],[50,90],[20,115])+pair("Oil pressure","After start");
    case 3:return engineFace("inHg",v=>-120+6*(v-10),[10,50,2,25],[10,20,30,40,50])+pair("Manifold","Altitude engine");
    case 4:return inspections(3,pair("Set pressure","Read altitude"));
    case 5:return coolant()+pair("Coolant","Liquid cooling");
    case 6:return engineFace("°F",v=>(v-180)*1.2,[80,280,10,212],[100,180,260],[100,245],[245])+pair("Oil temperature","Air cooling");
    case 7:return box(8,10,105,80,navy,steel,6)+
      many(2,j=>group(box(-17,0,34,52,bg,steel,2)+
        box(-14,j?29:14,28,j?20:35,"#255077","none",1)+line(-14,j?29:14,14,j?29:14,blue,1.5)+
        many(5,k=>line(-14,5+k*10,k%2?-10:-5,5+k*10,k===4?red:ink,1.4))+
        label(1,-5,j?"R":"L",ink,"middle",13),36+49*j,31))+
      pair("Fuel quantity","Each tank");
    case 8:return box(12,8,96,84,navy,steel,8)+
      label(60,26,"GEAR",dim,"middle",13)+
      path("M60 41V57M29 56L60 54 91 56M35 55V69M85 55V69",steel,1.4)+
      [[60,41],[35,70],[85,70]].map(([x,y])=>dot(x,y,12,shadow,edge)+halo(x,y,15,green)+dot(x,y,7,"#317256",green,1.5)+path(`M${x-4} ${y}l3 3 5 -6`,ink,1.8)).join("")+
      pair("Retractable gear","Check indication");
    case 9:return aircraft(60,59,114).repeat(2)+halo(14,43,22,red)+dot(14,43,3,red)+
      path("M14 27V17M6 30L2 24M25 31L32 24",red,1.9)+pair("Beacon or strobe","Anticollision");
    case 10:return magneticCard(59,50,0,.68)+pair("Magnetic north","Heading check");
    case 11:return inspections(5,pair("Distress beacon","Check §91.207"));
    case 12:return box(25,10,70,82,navy,steel,14)+box(38,6,44,18,bg,edge,7)+
      person(60,43,dim,1.5)+
      path("M30 20L85 74M24 64L86 74",gold,5)+box(71,64,13,13,bg,dim,2)+
      pair("Check restraints","Each occupant");
  }
}
function night(i){
  switch(i){
    case 0:return many(3,n=>group(box(-35,-7,70,14,navy,steel,2)+
      box(-35,-7,13,14,dim,ink,2)+box(22,-7,13,14,dim,ink,2)+
      path("M-22 0H-9L-5 -3L0 3L5 0H22",gold,1.3),62,25+25*n,-8))+
      pair("Spare fuses","Within reach");
    case 1:return ramp+path("M74 50L123 73H81Z","none",0,"#fbd67f40")+
      aircraft(41,51,76,4)+halo(76,50,21)+pair("Landing light","For hire");
    case 2:return many(12,k=>dot(9+9*k,12+(k*37)%78,.9,steel))+
      overhead(60,53,99).repeat(2)+[20,100].map(x=>halo(x,42,21,ink)+
        group(path("M-10 0H10M0 -10V10M-5 -5L5 5M5 -5L-5 5",ink,1.5),x,42)).join("")+
      pair("Beacon or strobe","Anticollision");
    case 3:return overhead(61,47,105)+halo(18,35,24,red)+halo(104,35,24,green)+
      halo(61,78,15,ink)+dot(18,35,3,red)+dot(104,35,3,green)+dot(61,78,2,ink)+
      pair("Left red","Right green");
    case 4:return box(16,31,89,51,navy,steel)+box(23,24,17,7,steel)+box(82,24,17,7,steel)+
      path("M26 47H38M32 41V53M84 47H96",ink,1.9)+
      path("M64 38L50 57H59L55 72L71 51H61Z",gold,1.3,gold)+pair("Electrical load","Lights and radios");
  }
}
const strip=box(15,37,93,27,navy,steel,1)+line(20,50,103,50,dim,1.3,"7 3")+
  many(2,n=>many(4,k=>line(19+n*80,42+5*k,24+n*80,42+5*k,ink,2)));
function preflight(i){
  switch(i){
    case 0:return strip+path("M37 39L58 61M37 61L58 39M72 39L93 61M72 61L93 39",gold,3.2)+
      pair("Runway closure","Effective time");
    case 1:return path("M8 73L35 57L45 63L64 55L100 77H8Z",steel,1,navy)+
      many(4,j=>group(path("M-20 4Q-28 -7 -11 -9C-12 -18 7 -20 8 -11Q19 -16 23 4Z",dim,1,edge),27+17*j,24+9*j,0,.85))+
      many(3,j=>line(76+13*j,57,70+13*j,67,blue,1.5))+pair("Reports now","Forecast at ETA");
    case 2:return dot(60,49,36,navy,steel)+many(12,n=>group(line(0,-32,0,-26,dim),60,49,n*30))+
      path("M59 21V49H78",gold,2.5)+dot(59,49,3,ink)+pair("ATC delay","New arrival time");
    case 3:return strip+path("M15 73V86M15 80H108M108 73V86",gold,1.6)+
      label(61,25,"Available",ink)+pair("Runway length","Check reductions");
    case 4:return line(20,68,98,68,steel,1.8,"4 4")+
      dot(19,68,5,navy,ink)+path("M89 59L107 77M107 59L89 77",red,2.5)+
      path("M24 68H44L85 26",gold,2)+dot(85,26,6,navy,green,1.4)+
      dot(58,54,18,shadow,edge)+overhead(58,54,47,42)+pair("Destination shut","Pick another");
    case 5:return box(14,35,95,30,shadow,steel)+box(19,40,53,20,edge,"none",2)+
      box(75,40,29,20,gold,"none",2)+line(16,74,107,74,dim,1)+
      label(43,26,"Trip",ink)+label(88,90,"Reserve",gold)+pair("Wind and weather","Protect reserve");
    case 6:return strip+path("M24 51H54L94 28",gold,1.8)+aircraft(82,32,63,14)+
      arrow(16,80,63,80,blue)+path("M16 74V85M63 74V85",blue)+
      pair("Distance needed","Today’s conditions");
  }
}
function powerLoss(i) {
  switch(i) {
    case 0:return speedFace(68)+pair("Pitch for the glide","Watch airspeed");
    case 1:return path("M7 93L40 17 77 17 111 93Z",steel,1.2,"#193e42")+
      many(9,j=>line(42+4*j,18,13+11*j,92,"#37615f",1))+
      path("M34 36V30H42M75 30H83V36M24 67V73H32M85 73H93V67",gold,2)+
      many(6,j=>pine(85+j*5,20+j*11,.45+j*.05,steel,navy))+
      overhead(58,74,66)+pair("Reach the field","Clear the obstacles");
    case 2:return box(25,11,69,80,navy,steel,4)+box(31,17,57,68,shadow,edge,2)+
      box(46,6,28,14,bg,steel,4)+dot(60,12,2,steel)+
      many(4,j=>box(37,27+j*15,10,10,bg,j===2?gold:dim,2)+line(53,32+j*15,81,32+j*15,j===2?gold:steel,1.6)+
        (j<2?path(`M38 ${30+15*j}l4 5 7 -9`,green,1.8):""))+pair("Correct checklist","If time allows");
    case 3:return box(9,12,101,76,navy,steel,6)+box(16,21,87,33,shadow,edge,3)+
      label(59,43,"COM 1",blue,"middle",15)+dot(30,71,11,bg,steel,1.5)+dot(30,71,7,navy,ink)+line(27,61,29,68,ink,1.4)+
      many(9,j=>{const d=[2,5,9,2,4,8,10,5,2][j];return line(52+j*6,71-d,52+j*6,71+d,gold,2)})+
      pair("Declare distress","As workload allows");
    case 4:return path("M4 74H114V88H4Z",edge,.8,navy)+
      many(5,j=>line(8+22*j,82,19+22*j,82,steel,1.5))+
      aircraft(59,58.7,119,5)+line(69,75,83,75,gold,2.6)+
      pair("Fly the approach","Through touchdown");
  }
}
// Carry a single planned leg through each step of the heading conversion.
function headingSteps(i){
  const rose=(magnetic)=>{
    const north=magnetic?-8:0;
    return dot(57,51,43,shadow,edge)+many(36,j=>group(line(0,-42,0,j%3?-38:-34,steel,1),57,51,j*10+north))+
      line(...bearing(57,51,0,41),57,51,dim,1,"3 3")+
      path(`M${bearing(57,51,north,28)}A28 28 0 0 1 ${bearing(57,51,76,28)}`,gold,1.35)+
      (magnetic?arrow(57,51,...bearing(57,51,-8,41),blue,1.8,5):arrow(57,51,57,10,ink,1.8,5))+
      label(36,35,magnetic?"M":"T",magnetic?blue:ink,"middle",12)+
      arrow(57,51,...bearing(57,51,76,41),gold,2,6)+
      overhead(57,51,54,76).repeat(2)+dot(57,51,2,ink);
  };
  switch(i){
    case 0:return path("M5 29Q34 7 63 23T108 15M35 13L22 86M85 12L76 89",edge,1.1)+
      line(31,61,108,61,gold,1.9,"5 3")+arrow(31,61,...bearing(31,61,76,78),ink,2,6)+
      arrow(...bearing(31,61,76,78),106.68,61,blue,2.1,5)+dot(106.68,61,2.3,gold)+
      overhead(31,61,57,76).repeat(2)+pair("090° course","14° left → 076° T");
    case 1:return rose(false)+pair("076° true","Add 8° west");
    case 2:return rose(true)+pair("084° magnetic","Same nose direction");
    case 3:return box(5,17,108,67,shadow,steel,5)+
      label(59,35,"COMPASS",dim,"middle",13)+line(6,42,112,42,edge)+
      label(13,58,"FOR",dim,"start",13)+label(104,58,"084",ink,"end",14)+
      label(13,77,"STEER",dim,"start",13)+label(104,77,"086",gold,"end",14)+pair("Check the card","+2° in this example");
    case 4:return magneticCard(58,50,86,.68)+pair("Steer 086°","Check the track");
  }
}
function uncertain(i){
  switch(i){
    case 0:return path("M4 86L17 70 30 73 48 47 60 63 67 61 86 76 108 68V94H4Z",steel,1,"#193446")+
      path("M84 77L88 48 92 75M87 57L91 66 85 62 91 72M79 74H97",dim)+halo(88,48,9,red)+
      line(25,54,88,48,red,1,"3 2")+line(29,24,88,48,green,1.4,"4 2")+
      arrow(12,52,12,29,gold,1.6,4)+aircraft(39,21,58,5)+pair("A wider view","If clear and legal");
    case 1:return box(6,18,105,63,navy,steel,7)+box(12,26,93,28,shadow,edge,3)+
      label(58,46,"COM 1",green,"middle",17)+dot(21,66,8,bg,steel)+line(21,58,21,63,ink,1.4)+
      many(13,j=>{const h=2+6*Math.sin(1.7*j)**2;return line(37+5*j,66-h,37+5*j,66+h,gold,1.6)})+
      pair("Ask early","Use your frequency");
    case 2:return path("M6 30Q32 10 52 25T110 29M16 87L42 12M6 73L109 64",edge,1.1)+
      path("M26 61L51 38 83 52",gold,1.6)+dot(26,61,4,shadow,blue,1.6)+
      dot(84,52,20,"#132438",steel)+label(84,60,"?",gold,"middle",24)+
      pair("“I’m lost”","Last known position");
    case 3:return dot(56,50,41,bg,edge)+many(36,j=>group(line(0,-41,0,j%3?-38:-34,j%3?edge:steel,1.1),56,50,10*j))+
      arrow(30,68,82,27,green,2,6)+overhead(54,49,53,51)+pair("Fly safe vectors","Say unable if unsafe");
    case 4:return box(7,26,99,47,shadow,steel,6)+box(10,29,35,41,"#6b4d21",gold,4)+
      many(9,j=>line(17+10*j,28,17+10*j,j%4?34:39,j<3?gold:steel))+
      label(72,60,"FUEL",ink,"middle",15)+pair("Fuel remaining","Update ATC early");
  }
}
function hypoxia(i){
  const prompts=[
    ["Low pressure","Less enters blood"],
    ["Less capacity","CO or blood loss"],
    ["Slow delivery","Impaired flow"],
    ["Failed use","Tissue affected"]
  ];
  return group(oxygenStage(i,i),57,50,0,1.17)+pair(...prompts[i]);
}
const diagrams={...flightChecks,...decisions,hypoxia,fivec:uncertain,tvmdc:headingSteps,abcde:powerLoss,pilotdocs,limits,arrow:documents,av1ate:inspections,atomato:day,flaps:night,nwkraft:preflight};
export function addMemoryScene(host,key,index){
  const scene=diagrams[key]?.(index);
  if(!scene||host.querySelector(".mn-scene"))return;
  const wrap=h("div",{class:"mn-scene","aria-hidden":"true"});
  wrap.innerHTML=`<svg viewBox="0 0 300 100" focusable="false">${scene}</svg>`;
  const copy=host.querySelector("p");
  if(copy)copy.before(wrap);
  else {
    wrap.removeAttribute("aria-hidden");
    wrap.setAttribute("role","img");
    wrap.setAttribute("aria-label",Array.from(wrap.querySelectorAll("text"),el=>el.textContent).join(" · "));
    host.append(wrap);
  }
}
