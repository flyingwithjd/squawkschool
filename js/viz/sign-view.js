// Perspective context for AIM 2-3-8 through 2-3-13. Faces are deliberately
// enlarged. The same artwork is used on the specimen wall and in the drill.
import {s} from "../core/util.js?v=c7741bf882";
import {box,path,group,dot,line,many,ink,gold} from "./plot.js?v=c7741bf882";
import {steel,shadow,edge,halo} from "./drafting.js?v=c7741bf882";
import {fieldSkyline} from "./airport-art.js?v=c7741bf882";
const black="#090d11",white="#fffdf7",red="#c7192c",yellow="#ffd434",taxi="#f3c34d";
const text=(x,v,c=black,size=28)=>`<text x="${x}" y="${.35*size}" text-anchor="middle" fill="${c}" font-family="Arial, sans-serif" font-size="${size}" font-weight="700">${v}</text>`;
const turn=(x,angle)=>group(path("M-10 -2H2L-3 -8H2L10 0 2 8H-3L2 2H-10Z",black,.4,black),x,0,angle);
const panel=(w,c,f,h=44)=>({width:w,height:h,art:box(-w/2,-h/2,w,h,c,black,1)+f});
const stop=(w,t)=>panel(w,red,text(0,t,white,27));
const loc=(w,t)=>panel(w,black,box(3-w/2,-19,w-6,38,"none",yellow,0)+text(0,t,yellow));
export const plates={
  hold:stop(112,"15-33"),toff:stop(62,"33"),apch:stop(146,"15-APCH"),ils:stop(66,"ILS"),
  noent:panel(45,red,dot(0,0,16,"none",white,3)+line(-12,0,12,0,white,4)),
  tloc:loc(46,"B"),rloc:loc(56,"22"),
  // AC 150/5340-18H fig 1-11. The exit side faces the protected area.
  rbound:panel(158,yellow,line(-78,-11,78,-11,black,3.6)+line(-78,-4,78,-4,black,3.6)+
    many(2,i=>many(4,j=>line(-69+36*j,3+7*i,-48+36*j,3+7*i,black,3.6)))),
  ibound:panel(102,yellow,line(-42,-11,42,-11,black,4)+line(-42,11,42,11,black,4)+
    many(3,i=>line(-22+i*19,-11,-22+i*19,11,black,4)+line(-16+i*19,-11,-16+i*19,11,black,4))),
  dir:panel(162,yellow,turn(-65,-135)+text(-37,"A")+loc(44,"B").art+text(38,"C")+turn(66,0)),
  taxiB:panel(68,yellow,text(-14,"B")+turn(17,0)),
  dest:panel(121,yellow,text(-14,"FUEL")+turn(42,0)),
  dest2:panel(127,yellow,turn(-46,180)+text(-14,"22")+dot(10,0,3.3,black)+text(34,"27")),
  to22:panel(84,yellow,text(-13,"22")+turn(25,0)),
  info:panel(166,yellow,text(0,"CTAF 122.8",black,24)),
  dist:panel(42,black,text(0,"3",white,31)),
};
function elevated(sign){
  const w=sign.width;
  const legs=w>70?[-w*.37,w*.37]:[-13,13];
  return group(box(-w/2-5,33,w+10,4,shadow,edge,1)+
    legs.map(x=>box(x-2.6,18,5.2,16,steel,shadow,0)+line(x-4,29,x+4,29,ink,1.5)).join("")+
    box(-w/2-2,-24,w+4,48,shadow,steel,2)+sign.art,91,74);
}
function limit(exit){
  return path("M203 94H299L324 122H186Z",black,.5,black)+
    many(4,i=>line(202-i*4.2,98+i*6.6,302+i*5.2,98+i*6.6,taxi,3.15,(i<2)!==exit?"10 6":""));
}
function ladder(){
  return line(200,100,303,100,taxi,3.3)+line(191,116,317,116,taxi,3.6)+
    many(4,i=>many(2,j=>line(209+i*26+j*5,100,202+i*32+j*6,116,taxi,2.7)));
}
function pavement(id){
  const runway=["rloc","dist"].includes(id),hold=["hold","toff","apch","rbound"].includes(id);
  const ils=["ils","ibound"].includes(id),turns=["dir","taxiB","dest","dest2","to22"].includes(id);
  const enter=id==="hold"||id==="toff";
  const strip=id==="toff"
    ?box(209,51,160,20,"#203046",edge,0)+line(211,54,360,54,steel)+many(8,i=>line(213,55+i*1.9,225,55+i*1.9,ink,1.1))+
      line(278,61,360,61,ink,1.6,"17 10")+many(6,i=>halo(216+i*27,53,4,ink))
    :path("M0 51H360V71H0Z",edge,.7,"#203046")+line(0,54,360,54,steel)+line(0,61,360,61,ink,1.6,"17 10")+
      line(0,70,224,70,ink)+line(272,70,360,70,ink)+many(13,i=>halo(8+i*27,53,4,ink));
  const join=id==="dir"?"M90 52H157L246 69V87Z":id==="dest2"?"M0 68H244V87H0Z":"";
  const fork=turns?path((id==="dest2"?"":"M247 68H360V87H247Z")+join,"none",0,"#253549")+
    (id!=="dest2"?path("M250 91Q248 77 275 77H360",taxi,1.4):"")+
    (join?path(id==="dir"?"M250 91Q246 77 192 68L140 57":"M250 91Q250 77 206 77H0",taxi,1.4):""):"";
  const lead=enter?path((id==="toff"?"":"M246 88Q246 61 208 61")+"M246 88Q246 61 294 61",taxi,1.5):"";
  return (enter?strip:"")+
    path(enter?"M205 70H288Q276 71 281 76L358 157H166L218 76Q222 70 205 70Z":"M229 50H253L358 157H166Z",edge,.9,"#213147")+
    (runway?path("M232 50L176 157 M251 50L346 157",ink,1.8)+
      many(5,i=>group(box(-2,-14,4,14,ink,"none",0),241+i*i*1.05,57+i*5+i*i*4,-10,.35+i*.3)):
      lead+path(enter?"M246 88L247 93":"M241 50L249 93",taxi,1.65)+
      (hold||ils?line(255,124,261,157,taxi,3):line(249,93,261,157,taxi,2.8))+fork+
      (hold?limit(id==="rbound"):ils?ladder():""))+
    many(5,i=>{
      const y=[57,65,82,104,141][i];
      if((turns&&i===2)||(enter&&i<2))return "";
      return [227-(y-50)*.59,256+(y-50)*.985].map(x=>halo(x,y,3+i*1.4,runway?ink:"#53a7ff")).join("");
    });
}
export function signScene(id,alt){
  const svg=s("svg",{class:"sg-scene",viewBox:"0 0 360 156",role:"img","aria-label":alt});
  svg.innerHTML=box(0,0,360,156,"#101b2b","none",0)+
    path("M0 32L52 23 78 36 115 29 140 32 190 20 219 35 261 33 305 18 337 25 360 16V58H0Z",edge,.8,"#15283e")+
    group(fieldSkyline(),-11,-10,0,1.04)+
    box(0,51,360,105,"#101c2a","none",0)+
    many(6,i=>line(0,60+i*i*3.2,360,60+i*i*3.2,"#203548",.8))+
    many(7,i=>line(227+i*4,51,-170+i*90,158,"#22344a",.9))+
    pavement(id)+elevated(plates[id])+
    path("M-1 157Q163 125 361 155V159H-1Z",edge,1.2,shadow)+path("M69 149Q182 135 288 148",steel,1);
  return svg;
}
