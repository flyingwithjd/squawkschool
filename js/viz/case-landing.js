// Keep the aircraft, pavement and wind in the same frame of reference
// across a comparison. Position and attitude are illustrative only.
import {path,many,group,line,label,dot,box,arrow,ink,dim,green,gold,red,blue} from "./plot.js?v=9342e66129";
import {shadow,edge,metal,steel,ridges,pine,hangar,halo,aircraft,overhead,bracket} from "./drafting.js?v=9342e66129";
import {caption,wingSection} from "./case-field.js?v=9342e66129";

const trainer=(...args)=>aircraft(...args).repeat(3);
function airport(){
  return ridges(102,25)+
    many(16,j=>pine(j*14,103,.32+(j%5)*.15,"#4e7782","#152c37"))+
    hangar(249,101,1.2)+hangar(286,101,1.38)+hangar(324,101,.97)+
    box(0,102,360,21,"#193237",edge,0)+
    box(179,104,182,9,"#243348",steel,0)+many(12,j=>dot(184+j*15,104,1.45,ink));
}
function stabilized(review){
  return airport()+
    path("M-5 9L201 103",steel,1.45,"none","6 4")+
    (review?
      line(68,42,68,101,gold,1.5,"3 3")+path("M60 42H76M60 101H76",gold,1.7)+
      dot(68,71,14,shadow,gold)+label(68,77,"?",gold,"middle",18)+
      trainer(119,41,125,-3)+label(348,27,"Next approach",ink,"end",16)+
      caption("Good visibility","Stable by …?"):
      trainer(147,29,131,-6)+arrow(227,37,227,78,gold,2.4)+
      label(244,51,"1,200",gold,"start",17)+label(244,71,"ft/min",dim,"start",15)+
      caption("300 ft above field","15 kt fast",red));
}
function goAround(){
  return ridges(115,27)+box(0,110,360,14,"#172f37",edge,0)+
    box(0,108,162,9,"#2b4354",steel,1)+many(11,j=>dot(3+j*15,107,1.2,ink))+
    hangar(177,110,.78)+pine(213,111,.87)+
    trainer(108,43,186,9)+
    bracket(214,12,137,81,9,gold)+group(wingSection(37),281,46,0,.68)+
    path("M117 26H133L167 84H214",gold,1.1)+dot(117,26,2.8,gold,shadow)+
    caption("Go-around","Full landing flaps");
}
function rebound(slight){
  const strike=126,tire=slight?103:68;
  return ridges(111,27)+hangar(36,109,.97)+hangar(76,109,.74)+
    box(0,108,360,15,"#24344a",steel,0)+
    many(16,k=>dot(6+23*k,108,1,ink))+line(0,117,360,117,metal,1,"13 10")+
    path(`M-5 37Q71 66 ${strike} 108Q171 ${slight?95:52} 235 ${tire}`,gold,1.9,"none","5 3")+
    dot(strike,108,4,shadow,gold,1.6)+
    trainer(231,tire-22,151,slight?4:-7)+
    label(12,22,slight?"Later approach":"High flare",ink,"start",15)+
    caption(slight?"Slight skip":"Hard contact",slight?"Aligned":"Nose dropping",slight?green:red);
}
function crosswind(aligned){
  const x=151,hdg=aligned?0:60;
  const map=box(0,0,360,122,"#142b35","none",0)+
    box(62,0,16,122,"#1d3142",edge,0)+box(77,42,59,16,"#1d3142")+
    path("M70 0V122M70 60Q70 50 84 50H128","#b29962",1)+
    many(6,k=>dot(62,9+21*k,1.2,"#5c9eff"))+
    box(x-15,-1,30,127,"#303d51",metal,0)+
    line(x,-6,x,118,ink,1.3,"8 5")+
    many(8,j=>dot(x-17,5+16*j,1.1,ink)+dot(x+17,5+16*j,1.1,ink))+
    many(2,j=>line(110+j*4,42,110+j*4,58,gold,1.5)+
      line(118+j*4,42,118+j*4,58,gold,1.5,"2 2"));
  const wind=group(arrow(0,-75,0,-25,blue,2.65)+line(-7,-76,-7,-51,blue,1.6)+line(7,-76,7,-51,blue,1.6),x,81,hdg);
  const angle=aligned?"":path("M151 29A52 52 0 0 1 196.03 55",gold,2)+
    label(195,27,"60°",gold,"middle",16);
  return map+dot(x,81,37,"#0e1a2ccc",edge)+overhead(x,81,92)+wind+
    angle+label(282,28,aligned?"Headwind":"Wind",ink,"middle",15)+
    label(282,55,aligned?"10 G20 kt":"15 G25 kt",blue,"middle",16)+
    caption(aligned?"New runway":"Limit · 10 kt",aligned?"Half the spread":"Demo · 15 kt");
}
export function hover(){
  // Plan view of a helicopter over the grass just beside the taxiway.
  return box(0,0,360,156,"#122a35")+
    box(0,105,360,31,"#1b3044",edge,0)+
    line(0,120,360,120,gold,1.4)+many(11,k=>dot(8+k*34,139,1.2,blue)+dot(8+k*34,102,1.2,blue))+
    overhead(70,120,68,90)+label(15,28,"Low hover",ink,"start",16)+
    group(path("M-60 -6V6L-45 3 -21 1Q-3 13 12 10C27 7 27 -7 12 -10Q-6 -14 -21 -1L-45 -3Z",metal,1.5,"#1f3a50")+
      path("M11 -10Q3 0 11 10M11 0H22M-14 -16H16M-14 16H16M-10 -15V15M6 -15V15",metal,1.2)+
      dot(0,0,42,"#82b4d81a",steel)+dot(0,0,37,"none",edge)+
      group(many(4,k=>group(path("M-1 -2L-2 -41H2L1 -2",gold,.9,"#e1b965"),0,0,k*90)),0,0,21)+
      dot(0,0,3,shadow,gold),229,49,13)+
    many(3,k=>path(`M${161-11*k} 52q-14 30 13 48M${292+10*k} 40q17 34 -9 55`,steel,1.35))+
    arrow(185,66,169,92,blue,1.85,6)+arrow(266,69,282,92,blue,1.85,6);
}
export function landingCase(id,next){
  if(id==="xw")return crosswind(next);
  if(id==="stab")return stabilized(next);
  if(id==="bounce")return rebound(next);
  return goAround();
}
