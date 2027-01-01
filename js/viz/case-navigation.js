// A fix goes on the chart only after it has been identified. In particular,
// never show an ownship icon at a precise point in the lost-position case.
import {bg,dim,ink,blue,gold,green,red,box,dot,group,grid,label,line,path,many} from "./plot.js?v=9342e66129";
import {overhead,steel,metal,edge,shadow,badge} from "./drafting.js?v=9342e66129";
import {town,river,road,hills,lake,runwayIcon} from "./map-ink.js?v=9342e66129";

function fuel(second){
  // Equal scale on either side of the observed fix. The alternate lies 8 NM
  // abeam the route. Avoid equating an arrival margin with current endurance.
  const y=second?94:75;
  const map=road("M-8 42L52 85 95 82 171 0")+town(33,65,.6,16)+
    river(second?"M169 -8Q139 29 163 51T139 96Q124 127 163 161":"M129 -8Q161 35 140 52T141 102Q164 125 144 161",3.6)+
    lake(130,y,.67,-53)+hills(265,77,.6,0,edge)+town(307,y+12,.52,0)+
    line(26,y,338,y,steel,1.6,"6 4")+line(26,y,130,y,gold,2.6)+
    many(11,i=>line(52+i*26,y-4,52+i*26,y+4,ink,1.3))+
    runwayIcon(26,y,25,metal)+runwayIcon(338,y,38,metal);
  if(second)return map+line(130,y,130,68,green,2,"3 3")+
    dot(130,y,4,gold,bg,1)+runwayIcon(130,68,105,green,9)+
    badge(75,30,"Fuel stop",green)+line(108,40,124,56,green,1.3)+
    label(80,76,"8 NM",green,"middle",15)+line(106,78,122,78,green,1.4)+
    badge(252,33,"64 NM left",ink)+
    label(10,138,"If you go on",dim,"start",14)+label(345,138,"20 min on landing",gold,"end",15);
  return map+overhead(130,y,70,90)+badge(75,26,"32 NM flown",gold)+badge(248,26,"64 NM left",metal)+
    line(175,134,321,134,dim,1.5)+label(82,117,"Planned 16 min",dim,"middle",15)+
    label(82,142,"Actual  24 min",gold,"middle",15)+label(247,119,"Time left?",ink,"middle",15);
}
function lost(second){
  const map=road("M-4 128L86 93 130 91 160 105 259 108 339 58 370 64")+
    town(147,107,.67,13)+town(229,44,.78,18)+hills(331,117,.61,0,edge)+
    river("M-10 40Q77 124 101 85C127 44 169 88 206 79Q258 60 293 -10",4)+
    lake(64,84,.68,-7)+line(65,84,196,64,gold,1.7,"6 4")+
    dot(64,84,6,shadow,gold,2)+dot(64,84,2.8,gold)+badge(58,33,"Last fix",metal)+
    line(59,46,64,74,metal,1.4)+
    path("M65 84L225 19Q271 46 239 107Z",gold+"70",1,gold+"14")+
    dot(199,63,17,bg,gold,1.4)+label(199,71,"?",gold,"middle",23);
  if(!second)return map+dot(342,42,84,"#dd8eb111","#e096ce",1.8)+
    runwayIcon(342,42,44,"#e096ce",13)+badge(304,87,"Class C","#f3add8")+
    badge(251,132,"Position unknown",ink);
  return map+box(12,104,336,42,shadow,edge,6)+dot(36,125,12,"#233044",steel)+
    line(35,125,30,117,ink,1.5)+line(191,112,191,138,edge,1)+
    label(119,130,"No reply",dim,"middle",15)+label(270,130,"Fuel low",red,"middle",15);
}
function tablet(next){
  if(next)return grid(0,0,360,156,12,5)+
    group(box(0,0,153,125,"#192c40",edge,4)+river("M17 1Q84 36 66 57T99 124",3)+
      road("M0 110L59 70 77 39 152 19")+lake(109,42,.58,-38)+town(49,89,.45,13)+
      line(20,105,143,17,gold,1.6,"6 3")+runwayIcon(21,105,33,ink,8)+
      dot(72,68,4,bg,gold,1.8)+dot(109,42,4,bg,gold,1.8)+
      label(17,88,"A",ink)+label(71,90,"B",ink)+label(113,26,"C",ink),
    19,17,-2)+
    group(box(0,0,145,125,shadow,steel,4)+
      many(4,i=>line(0,29+i*22,145,29+i*22,edge,1))+
      line(39,29,39,95,edge)+
      label(77,25,"LEG LOG",blue,"middle",13)+
      ["A","B","C"].map((a,i)=>label(18,45+22*i,a,dim,"middle",14)+many(4,j=>line(57+j*18,44+22*i,69+j*18,44+22*i,metal,1.2))).join("")+
      box(39,-3,65,12,"#284059",metal,3)+label(71,112,"Next trip",gold,"middle",14),
    195,12,2);
  return grid(0,0,360,156,10,6)+group(
    box(-54,-62,108,124,"#111a26",steel,8)+box(-47,-54,94,102,"#050b12",edge,4)+
    path("M-47 -51H4L-34 47H-47Z","none",0,"#b1d8f50b")+dot(0,55,3,bg,steel)+
    dot(0,14,8,red)+box(-3,-16,6,28,red,"none",3)+
    path("M-7 7V-16A7 7 0 0 1 7 -16V7A11 11 0 1 1 -7 7",metal,1.3)+
    many(4,i=>line(10,-14+i*6,17,-14+i*6,steel,1.4)),78,78,-8)+
    label(246,33,"Last fix",dim)+line(159,48,338,48,edge,1)+
    label(246,79,"6 min ago",gold,"middle",21)+label(246,111,"90 kt GS",ink,"middle",18)+
    label(246,137,"at last check",dim,"middle",14);
}
export function navigationCase(id,next){
  return ({fuel,lost,gps:tablet})[id](next);
}
