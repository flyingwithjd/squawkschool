// Each small sketch supports an explanation already in the reference.
// In practice it stays hidden until after a choice.
import {h} from "../core/util.js?v=c7741bf882";
import {path,box,group,dot,label,line,many,ink,gold,blue,red,green,dim,bg,arrow} from "./plot.js?v=c7741bf882";
import {aircraft,halo,shadow,edge,steel,pine,hangar} from "./drafting.js?v=c7741bf882";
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
function inspections(i){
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
      line(60,50,85,56,ink,2)+line(60,50,61,35,blue,3)+dot(60,50,3,gold)+pair("IFR in controlled","airspace");
    case 4:return box(9,20,103,60,navy,edge)+box(18,28,84,29,bg,steel,2)+
      label(61,49,"1200",gold,"middle",20)+many(4,k=>dot(28+15*k,68,4,bg,dim))+
      dot(91,68,7,bg,dim)+line(91,62,91,65,ink,2)+pair("Transponder use","VFR and IFR");
    case 5:return group(box(7,33,57,51,"#614327",gold)+box(15,40,41,26,bg,edge,2)+
      label(36,58,"ELT",ink)+path("M18 33V26H53V33M46 26V8",dim,2),6,6,-8)+
      box(79,38,29,44,bg,dim)+box(87,33,12,5,dim)+box(83,60,21,18,gold,"none",1)+
      pair("ELT inspection","Check battery too");
  }
}
const diagrams={pilotdocs,limits,arrow:documents,av1ate:inspections};
export function addMemoryScene(host,key,index){
  const scene=diagrams[key]?.(index);
  if(!scene||host.querySelector(".mn-scene"))return;
  const wrap=h("div",{class:"mn-scene","aria-hidden":"true"});
  wrap.innerHTML=`<svg viewBox="0 0 300 100" focusable="false">${scene}</svg>`;
  host.querySelector("p").before(wrap);
}
