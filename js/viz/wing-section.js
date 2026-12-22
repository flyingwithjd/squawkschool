// Side view, nose right. The single-slot flap moves aft and down along
// its track. Its chord angle matches the 172S selector (POH 7, Fig 7-3).
// Dimensions and clearance through the slot are illustrative.
import {path,line,dot,group,ink,dim,gold} from "./plot.js?v=c7741bf882";

export function wingSection(deg){
  const u=deg/30, x=42-u*6, y=16+u*5;
  const wing=path("M43 11C68 6 102 1 119 9C130 14 125 20 115 20L43 18Q49 15 43 11Z",ink,1.6,"#324e68")+
    path("M49 15Q111 6 121 15M72 9V18M86 7V19M105 7V20",dim,.8);
  const track=path("M59 18Q48 29 34 20",dim,1.4)+line(50,18,x-6,y+2,dim,1.6);
  const flap=path("M0 0Q0 -5 -6 -4Q-17 -4 -33 1L-7 2Q-1 3 0 0Z",gold,1.7,"#805026")+
    line(-19,.1,-4,-1,gold,.8)+dot(-4,-.5,1.35,gold);
  return `<g data-flap="${deg}">${wing}${track}${deg?line(8,17,41,17,dim,1.2,"3 3"):""}${group(flap,x,y,-deg)}</g>`;
}
