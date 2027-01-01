// North-up surface and caller shared between the listening exercise
// and the student's position reports. Markings and aircraft enlarged.
import { s } from "../core/util.js?v=026efb1c50";
import {paintNumber} from "./number-paint.js?v=026efb1c50";
import { hills,road,river,town,compassNorth } from "./map-ink.js?v=026efb1c50";
import { creek,townRoad,accessRoad } from "./pattern-ground.js?v=026efb1c50";
import { topPlane } from "./shapes.js?v=026efb1c50";

const gold = "#ffbf5f", ink = "#ebf3fd", muted = "#a7bbd2", blue = "#20354b";

// One nominal turn radius gives tangent joins on all four corners.
export const circuit="M266 134 H294 Q318 134 318 110 V70 Q318 46 294 46 H66 Q42 46 42 70 V110 Q42 134 66 134 H94";

export function caller(map,X,Y,track,scale=1){
  const plane=s("g",{class:"calling-plane",transform:`translate(${X} ${Y}) rotate(${track}) scale(${scale})`},map);
  s("circle",{cx:0,cy:0,r:24,fill:"#211e1a",stroke:gold,opacity:.96},plane);
  s("path",{d:"M-5 -17L0 -21L5 -17",stroke:gold,fill:"none","stroke-width":1.6,"stroke-linejoin":"round"},plane);
  topPlane(plane,{stroke:gold,w:14,fill:"#98662c"}).setAttribute("transform","scale(.046)");
}

export function fieldBase(map,northY=22,fieldTransform="") {
  const rect=(x,y,width,height,fill,rx=0)=>s("rect",{x,y,width,height,fill,rx},map);
  const path=(d,stroke,width=1,attrs={})=>s("path",{d,stroke,fill:"none","stroke-width":width,...attrs},map);
  // Field geometry is fixed in earth coordinates even when traffic reverses.
  rect(0,0,360,268,"#0c1522");
  for(let x=12;x<360;x+=24) path(`M${x} 0v268`,"#152437",.65);
  for(let y=14;y<268;y+=24) path(`M0 ${y}h360`,"#152437",.65);
  // Static landmarks keep their compass positions when runway or pattern
  // direction changes. Keep the approach ends clear of ground detail.
  s("g",{opacity:.5},map).innerHTML=hills(10,37,.68,28)+hills(325,227,.88,-30)+
    river(creek,2.6)+
    road(townRoad,2)+road(accessRoad,1.4)+town(281,10,.62,4);
  s("g",{},map).innerHTML=compassNorth(333,northY,.87);
  if(fieldTransform) map=s("g",{transform:fieldTransform},map);
  // A parallel taxiway, apron and three small hangars on the north side.
  rect(147,73,74,26,blue,2);
  const taxi = "M109 126 V105 Q109 100 114 100 H246 Q251 100 251 105 V126 M196 124 V100";
  path(taxi,blue,9);
  path(taxi,"#d7ac59",1);
  for(const x of [109,196,251]){
    for(const y of [110,112]) rect(x-4,y,8,.95,"#f0c46d");
    for(const y of [114,116]) for(let j=-1;j<=1;j++) rect(x-1+j*3,y,2,.8,"#f0c46d");
    for(const dx of [-5,5]) s("circle",{cx:x+dx,cy:106,r:.9,fill:"#72a8f0"},map);
  }
  for(const x of [150,170,201]) {
    rect(x,76,17,11,"#53708e",.7);
    rect(x+1,77,15,4,"#2d4661");
    rect(x+1,82,15,4,"#182b3e");
    rect(x+5,89,7,1,"#94aac0");
  }
  rect(94,121,172,26,"#344b65",1);
  for(const y of [123,145]) path(`M95 ${y}H265`,muted,.8);
  path("M125 134H235",ink,1.2,{"stroke-dasharray":"9 5"});
  s("g",{},map).innerHTML=paintNumber(fieldTransform?"18":"9",105,134,90,.21,ink)+paintNumber(fieldTransform?"36":"27",255,134,-90,.21,ink);
  for(const x of [96,259]) for(const side of [-1,1]){
    for(let i=0;i<4;i++)rect(x,133.32+side*(2+i*2.15),5,1.36,ink);
    rect(x<180?130:223,132.6+6.7*side,7,2.8,ink);
  }
  for(let x=98;x<=262;x+=16)for(const y of [119,149])
    s("circle",{cx:x,cy:y,r:.95,fill:"#bcd5e6",opacity:.72},map);

}
