// Perspective context for AIM 2-3-8 through 2-3-13. Faces are deliberately
// enlarged. The same artwork is used on the specimen wall and in the drill.
import {s} from "../core/util.js?v=026efb1c50";
import {box,path,group,dot,line,many,ink,gold} from "./plot.js?v=026efb1c50";
import {steel,shadow,edge,halo,aircraft} from "./drafting.js?v=026efb1c50";
import {paintNumber} from "./number-paint.js?v=026efb1c50";
import {fieldSkyline} from "./airport-art.js?v=026efb1c50";
const black="#090d11",white="#fffdf7",red="#c7192c",yellow="#ffd434",taxi="#f3c34d";
const text=(x,v,c=black,size=28)=>`<text x="${x}" y="${.35*size}" text-anchor="middle" fill="${c}" font-family="Arial, sans-serif" font-size="${size}" font-weight="700">${v}</text>`;
const turn=(x,angle)=>group(path("M-10 -2H2L-3 -8H2L10 0 2 8H-3L2 2H-10Z",black,.4,black),x,0,angle);
const panel=(w,c,f,h=44)=>({width:w,height:h,art:box(-w/2,-h/2,w,h,c,black,1)+f});
const stop=(w,t)=>panel(w,red,text(0,t,white,27));
const loc=(w,t)=>panel(w,black,box(3-w/2,-19,w-6,38,"none",yellow,0)+text(0,t,yellow));
export const plates={
  hold:stop(112,"15-33"),toff:stop(62,"22"),apch:stop(146,"15-APCH"),ils:stop(66,"ILS"),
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
  return group(path(`M${-w/2-5} 36l-19 6h${w+9}l20 -6Z`,"none",0,"#060d17ad")+
    box(-w/2-5,33,w+10,4,shadow,edge,1)+
    legs.map(x=>box(x-2.6,18,5.2,16,steel,shadow,0)+line(x-4,29,x+4,29,ink,1.5)).join("")+
    box(-w/2-2,-24,w+4,48,shadow,steel,2)+sign.art,91,74);
}
// Shared vanishing point for pavement edges, stripe widths, lamps, and
// foreground lane markings. One depth step spans a dash and its gap.
const xAt=(y,offset=0)=>238+(.2+offset)*(y-34);
const depth=z=>34+108/(1+.65*z);
function patch(far,near,from,to,c){
  return path(`M${xAt(far,from)} ${far}H${xAt(far,to)}L${xAt(near,to)} ${near}H${xAt(near,from)}Z`,"none",0,c);
}
function centerMarks(width){
  return '<g class="sg-dashes">'+many(8,i=>patch(depth(i+.57),depth(i),-width,width,ink))+'</g>';
}
function limit(exit){
  return '<g class="sg-limit">'+patch(94,122,-.8,.8,black)+many(4,i=>{
    const y=depth(1.04-.19*i);
    const paint=(a,b)=>patch(y,y+2.85+i*.21,a,b,taxi);
    return (i<2)!==exit?many(6,n=>paint(-.764+n*.274,-.606+n*.274)):paint(-.765,.765);
  })+"</g>";
}
function ladder(){
  const top=99,bottom=114;
  return '<g class="sg-ladder">'+patch(top,top+3,-.76,.76,taxi)+patch(bottom,bottom+4,-.76,.76,taxi)+
    many(4,i=>many(2,j=>patch(top,bottom,-.66+i*.41+j*.07,-.625+i*.41+j*.07,taxi)))+"</g>";
}
function roadway(){
  const truck=box(-15,-1,30,3,shadow)+
    many(2,i=>box(-10+15*i,-7,5,8,black,steel,1))+
    path("M-11 -5V-18L-7 -25H7L11 -18V-5Z",steel,.9,"#293f58")+
    path("M-9 -18L-6 -23H6L9 -18Z",edge,.7,shadow)+
    box(-12,-17,24,11,"#475d72",ink,1)+line(-9,-10,9,-10,edge)+
    many(2,i=>dot(-9+i*18,-11,1.5,"#ff8466"))+halo(0,-27,7,gold)+dot(0,-27,1.6,gold);
  return patch(50,157,-.79,.79,"#243447")+
    patch(50,157,-.74,-.705,ink)+patch(50,157,.705,.74,ink)+centerMarks(.018)+
    group(truck,xAt(88,.36),88,0,.88);
}
function pavement(id,older){
  const runway=["rloc","dist"].includes(id),hold=["hold","toff","rbound"].includes(id)||(older&&id==="apch");
  // AC 150/5340-1M, sections 3.4–3.5. The red sign identifies what the ladder protects.
  const paired=["ils","ibound","apch"].includes(id),turns=["dir","taxiB","dest","dest2","to22"].includes(id);
  const enter=id==="hold"||id==="toff";
  const strip=id==="toff"
    ?box(209,51,160,20,"#203046",edge,0)+line(211,54,360,54,steel)+many(8,i=>line(213,55+i*1.9,225,55+i*1.9,ink,1.1))+
      paintNumber(22,229,61,90,.192,ink)+line(278,61,360,61,ink,1.6,"17 10")+many(6,i=>halo(216+i*27,53,4,ink))
    :path("M0 51H360V71H0Z",edge,.7,"#203046")+line(0,54,360,54,steel)+line(0,61,360,61,ink,1.6,"17 10")+
      line(0,70,224,70,ink)+line(272,70,360,70,ink)+many(13,i=>halo(8+i*27,53,4,ink));
  const join=id==="dir"?"M90 52H157L246 69V87Z":id==="dest2"?"M0 68H244V87H0Z":"";
  const fork=turns?path((id==="dest2"?"":"M247 68H360V87H247Z")+join,"none",0,"#253549")+
    (id!=="dest2"?path("M250 91Q248 77 275 77H360",taxi,1.4):"")+
    (join?path(id==="dir"?"M250 91Q246 77 192 68L140 57":"M250 91Q250 77 206 77H0",taxi,1.4):""):"";
  const lead=enter?path((id==="toff"?"":"M246 88Q246 61 208 61")+"M246 88Q246 61 294 61",taxi,1.5):"";
  return (enter?strip:"")+
    path(enter?"M205 70H288Q276 71 281 76L358 157H166L218 76Q222 70 205 70Z":"M229 50H253L358 157H166Z",edge,.9,"#213147")+
    (id==="noent"?roadway():runway?
      patch(50,157,-.743,-.71,ink)+patch(50,157,.71,.743,ink)+centerMarks(.036):
      lead+path(enter?"M246 88L247 93":"M241 50L249 93",taxi,1.65)+
      (hold||paired?line(255,124,261,157,taxi,3):line(249,93,261,157,taxi,2.8))+fork+
      (hold?limit(id==="rbound"):paired?ladder():""))+
    (id==="apch"?aircraft(166,31,72,2).repeat(2):"")+
    (id==="noent"?"":many(7,i=>{
      const y=depth(6-i);
      if((turns&&y>66&&y<90)||(enter&&y<77))return "";
      const c=runway?ink:"#6caffc",r=(y-34)*.084;
      return [-.83,.83].map(t=>{
        const x=xAt(y,t);
        return line(x,y-r*.48,x,y,steel,1)+halo(x,y-r*.48,r,c)+dot(x,y-r*.48,r*.21,c);
      }).join("");
    }));
}
// `older` draws the four-line pattern some airports still use at an approach hold.
export function signScene(id,alt,older=false){
  const svg=s("svg",{class:"sg-scene",viewBox:"0 0 360 156",role:"img","aria-label":alt});
  svg.innerHTML=box(0,0,360,156,"#101b2b","none",0)+
    path("M0 32L52 23 78 36 115 29 140 32 190 20 219 35 261 33 305 18 337 25 360 16V58H0Z",edge,.8,"#15283e")+
    group(fieldSkyline(318),-11,-10,0,1.04)+
    box(0,51,360,105,"#101c2a","none",0)+
    many(8,i=>line(0,depth(i),360,depth(i),"#203548",.8))+
    many(8,i=>line(xAt(51,-3.5+i*.7),51,xAt(158,-3.5+i*.7),158,"#22344a",.9))+
    pavement(id,older)+elevated(plates[id])+
    path("M-1 157Q163 125 361 155V159H-1Z",edge,1.2,shadow)+path("M69 149Q182 135 288 148",steel,1);
  return svg;
}
