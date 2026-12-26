// The flight is still over the same river crossing while we compare paths.
// Schematic landmarks only. The ridge symbol supplies no usable elevation.
import {box,dot,group,path,label,line,ink,gold,blue,dim,red} from "./plot.js?v=9607af86fd";
import {shadow,edge,steel,overhead} from "./drafting.js?v=9607af86fd";
import {hills,road,lake,river,town,runwayIcon,compassNorth} from "./map-ink.js?v=9607af86fd";

const airports=[
  {x:99,y:32,angle:36,name:"A",tx:74,ty:26,width:23},
  {x:222,y:36,angle:0,name:"B",tx:249,ty:23,width:23},
  {x:30,y:110,angle:90,name:"Home",tx:34,ty:134,width:55},
];
function tag(x,y,w,t,c){
  return box(x-w/2,y-10,w,20,shadow,edge)+label(x,y+4.5,t,c,"middle",13);
}

export function routeOptions(i,_,reveal){
  const here=[151,97];
  const terrain=box(0,0,300,148,"#122431","none",0)+hills(49,54,.63,13)+
    hills(99,61,.48,-15,"#77765e")+hills(133,43,.52,-25,"#77765e")+
    hills(294,139,.58,29)+compassNorth(24,25,.91)+
    river("M156 -9C143 24 182 42 163 62S158 87 151 97Q127 133 159 156",5)+
    river("M152 98Q167 78 195 79T230 45L268 9L305 1",2)+lake(246,51,.69,-9)+
    road("M-4 109L76 94 107 97H188L229 85 272 37 309 32")+
    road("M115 154L107 97 183 98 207 115 279 109 303 95")+
    town(66,97,.49,-6)+town(225,86,.52,-12)+town(206,23,.39)+
    tag(77,60,52,"Ridge",ink);
  const route=line(30,110,274,84,shadow,3)+line(30,110,274,84,dim,1.4,"4 4")+
    airports.map(({x,y,angle,name,tx,ty,width},j)=>{
      const on=i===j, c=on?gold:blue;
      return (on?line(...here,x,y,shadow,4)+line(...here,x,y,gold,2.2,"6 3"):"")+
        runwayIcon(x,y,angle,c,10)+tag(tx,ty,width,name,c);
    }).join("");
  // Point to the missing evidence without inventing terrain or a wind.
  const focus=!reveal?"":!i?
    dot(119,55,11,"none",red,1.6)+line(128,49,148,26,red,1.3)+tag(155,15,95,"Elevation?",red):
    i===1?dot(222,36,16,"none",gold,1.5)+line(210,26,193,17,gold,1.3)+tag(152,17,86,"Wind?",gold):
    line(47,113,126,105,gold,1.3)+path("M47 113L54 109M47 113L56 116",gold,1.6)+tag(76,83,92,"Time back?",gold);
  return terrain+route+focus+dot(274,84,10,shadow,red,1.4)+path("M267 77L281 91M267 91L281 77",red,2)+
    tag(261,108,65,"Closed",red)+dot(...here,18,shadow,steel)+overhead(...here,30,84)+
    tag(151,130,48,"You",ink);
}
