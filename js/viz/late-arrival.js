// GL18. Reuse the map landmarks, runway designators and scale of the
// approach scene. The unlit example loses the lights but keeps its pavement.
import {path,line,many,box,label,dot,group,poly,ink,dim,gold,blue,green,red} from "./plot.js?v=c7741bf882";
import {edge,steel,shadow,overhead,halo,ridges,hangar,pine} from "./drafting.js?v=c7741bf882";
import {town,river,road,runwayIcon,lake,hills} from "./map-ink.js?v=c7741bf882";
import {approachPaint} from "./approach-paint.js?v=c7741bf882";

export function lateLeg(i){
  // 45 NM at 90 kt takes half an hour. Show the reachable point after
  // that same half hour, without giving away the elapsed time to B.
  const left=27,right=273, halfHour=i?37.5:45;
  const x=left+(right-left)*halfHour/45;
  const map=box(0,0,300,104,"#142530","none",0)+hills(13,5,.74,13)+hills(273,112,.62,75)+
    river("M136 -10Q130 22 163 39T153 85Q146 110 179 114",5)+lake(178,29,.68,13)+
    road("M0 82L84 66 131 64 190 43 240 45 259 27 304 9")+
    road("M16 5L50 17 61 52 85 68 103 105")+
    town(67,38,.6,-15)+town(242,29,.56,-5)+
    line(left,56,right,56,shadow,4)+line(left,56,right,56,dim,1.2,"4 3")+
    line(left,56,x,56,gold,2.1)+runwayIcon(right,56,75,i?dim:gold,9)+
    dot(left,56,4,ink,shadow)+
    label(27,89,"A",ink,"middle",13)+label(right,89,"B",ink,"middle",13)+
    box(87,5,126,25,shadow,edge,4)+label(150,22,"45 NM to B",ink,"middle",14);
  const spot=dot(x,56,17,shadow,gold,1.2)+overhead(x,56,29,90).repeat(2);
  return map+spot+box(55,83,190,21,shadow,edge,4)+label(150,98,"After 30 minutes",gold,"middle",13)+
    box(0,105,300,43,shadow,"none",0)+line(0,105,300,105,edge)+line(150,111,150,143,edge)+
    label(75,120,"Groundspeed",dim,"middle",12)+label(75,141,i?"75 kt":"90 kt",gold,"middle",16)+
    label(225,120,"Fuel flow",dim,"middle",12)+label(225,141,"9 gal/hr",blue,"middle",16);
}

export function runwayOutage(i){
  const end=5200, scale=z=>365/(365+z), p=(x,z)=>[150+x*1.03*scale(z),26+93*scale(z)];
  const quad=(l,r,z,a,c)=>path(poly([p(l,z),p(r,z),p(r,a),p(l,a)])+"Z","none",0,c);
  const concrete=i?"#101928":"#1a293c", paint=i?"#223247":"#91a7be";
  const {marks,numbers}=approachPaint(100,end);
  const lamp=(x,z,c)=>{
    const [a,b]=p(x,z),r=.46+1.55*scale(z);
    return halo(a,b,r*4.6,c)+dot(a,b,r,c);
  };
  const lights=i?"":[-1,1].map(sign=>many(25,k=>{
    const z=(k+1)*200;
    return lamp(sign*54,z,z>=end-2000?gold:ink);
  })).join("")+many(8,k=>lamp(k*13-45.5,0,green)+lamp(k*13-45.5,end,red));
  const taxi="#203249";
  return box(0,0,300,148,"#0c1522","none",0)+group(ridges(31,28),0,0,0,.9)+
    box(0,27,300,121,"#101c29","none",0)+
    many(16,k=>pine(7+k*20,29+(k%3),.28+.1*(k%4),"#324761","#132332"))+
    quad(205,247,550,2480,taxi)+quad(45,247,550,635,taxi)+quad(205,477,1210,2100,taxi)+
    path(poly([p(45,592),p(226,592),p(226,1580),p(380,1580)]),"#6a5b40",.8)+
    many(2,k=>hangar(208+26*k,44,.81-.1*k)+halo(211+26*k,37,9,"#ffe2ac"))+
    many(7,j=>lamp(249,550+j*96,"#769eff"))+many(5,j=>lamp(203,730+j*139,"#769eff"))+
    many(6,j=>lamp(60+j*29,546,"#769eff")+lamp(60+j*29,640,"#769eff"))+
    quad(-50,50,0,end,concrete)+
    marks.map(([x,z,w,len])=>quad(x-w/2,x+w/2,z,z+len,paint)).join("")+
    numbers.map(rings=>`<path d="${rings.map(r=>poly(r.map(q=>p(...q)))+"Z").join("")}" fill="${paint}" fill-rule="evenodd"/>`).join("")+
    lights+box(7,7,92,24,shadow,edge)+label(53,24,"Cedar · 9",ink,"middle",14)+
    box(0,125,300,23,shadow,"none",0)+line(0,125,300,125,edge)+
    label(11,141,i?"At arrival":"5,200 ft",dim,"start",13)+label(289,141,i?"MIRL U/S":"MIRL · PCL",i?red:gold,"end",14);
}
