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
const diagrams={pilotdocs,limits};
export function addMemoryScene(host,key,index){
  const scene=diagrams[key]?.(index);
  if(!scene||host.querySelector(".mn-scene"))return;
  const wrap=h("div",{class:"mn-scene","aria-hidden":"true"});
  wrap.innerHTML=`<svg viewBox="0 0 300 100" focusable="false">${scene}</svg>`;
  host.querySelector("p").before(wrap);
}
