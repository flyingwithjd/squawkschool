// Each thought gets its own setting. The picture illustrates the choice
// without identifying the hazardous attitude before the student answers.
import {path,line,box,dot,group,many,arrow,ink,dim,blue,red,gold,label,bg} from "./plot.js?v=c7741bf882";
import {aircraft as side,overhead,ridges,mast,hangar,pine,bearing,halo,edge,steel,shadow,metal,flip} from "./drafting.js?v=c7741bf882";
import {hills,town,road,river,runwayIcon} from "./map-ink.js?v=c7741bf882";
import {profile} from "./pilot-profile.js?v=c7741bf882";
import {cumulus} from "./weather-art.js?v=c7741bf882";

const navy="#172c42";
// The transparent high-resolution linework is very fine at this size.
// A second pass strengthens its alpha against the distant terrain.
const aircraft=(...args)=>side(...args).repeat(2);
const horizon=(y=65,tall=29)=>box(0,0,320,y,"#122238","none",0)+ridges(y,tall)+
  many(24,i=>pine(2+14*i,y,.27+(i*5%13)*.032));
const ramp=y=>horizon(y,30)+box(0,y,320,104-y,"#13263a","none",0)+line(0,y,320,y,steel,.9)+
  many(9,i=>line(80+23*i,y,160+(i-4)*91,104,edge,.75))+path(`M0 ${y+8}H320M0 ${y+24}H320`,edge,.65);
const list=()=>group(
  box(-33,-38,66,80,"#34465c",metal,3)+box(-28,-33,56,71,navy,dim,1)+
  box(-11,-41,22,12,shadow,metal,2)+dot(0,-35,2,steel)+
  many(5,j=>box(-21,-23+12*j,7,7,shadow,steel,1)+
    line(-9,-21+12*j,19-7*(j%2),-21+12*j,metal,1.3)+line(-9,-17+12*j,12-4*(j%2),-17+12*j,edge)+
    (j<3?path(`M-22 ${-21+12*j}l3 4 6 -8`,gold,1.65):"")),59,53,-8);
function checklist(){
  return ramp(64)+hangar(282,64,1.17)+mast(270,64,1.05)+
    line(144,76,237,76,shadow,2.5)+aircraft(180,48,171)+list();
}
function departure(windy){
  const mark=(from,to)=>{
    // Equal stretches of paint and pavement project to progressively
    // shorter dashes toward the distant end of the runway.
    const depth=t=>1/(1+t*.82);
    const l=depth(from),s=depth(to);
    return path(`M${160-2.4*l} ${54+54*l}H${160+2.4*l}L${160+2.4*s} ${54+54*s}H${160-2.4*s}Z`,"none",0,ink);
  };
  let art=horizon(60,windy?22:13)+box(0,60,320,44,"#142e37","none",0)+
    hangar(209,60,.82)+hangar(235,60,.73)+mast(259,60,.93)+
    path("M147 60H173L273 105H47Z",steel,1.2,"#2b3c51")+
    path("M150 60L62 104M170 60L258 104",dim,1.4)+many(10,j=>mark(j,j+.42))+
    many(8,j=>{
      const s=1/(1+.82*j);
      return [-1,1].map(k=>dot(160+k*122*s,54+49*s,.45+1.15*s,metal)).join("");
    });
  if(!windy){
    return art+cumulus(31,39,1.21)+cumulus(266,37,.98)+cumulus(133,46,1.23)+
      path("M0 43H97M22 48H128M156 44H312M194 48H320",steel,1)+
      many(20,i=>line(124+i*8,41,118+i*8,56+i%5*2,"#97b6ce55",.9));
  }
  return art+
    line(45,32,45,85,metal,2)+dot(45,30,2.5,gold)+line(38,85,52,85,dim,1.5)+
    path("M45 37L62 27V48Z",dim,1.1)+path("M62 27L125 37V45L62 48Z",gold,1.2,"#b55b2b")+
    path("M75 29L87 31V47L75 47ZM100 33L113 35V45L100 46Z",ink,1,ink)+
    path("M60 28Q54 37 60 47",dim,.8)+
    arrow(14,14,78,14,blue,1.6,6)+arrow(83,21,148,21,blue,1.6,6)+arrow(184,19,269,19,blue,1.6,6);
}
function gauge(){
  return group(dot(0,0,46,navy,steel,2)+dot(0,0,42,shadow,edge,1.3)+
    many(17,j=>line(...bearing(0,0,243+j*14.625,j%4?34:30),...bearing(0,0,243+j*14.625,38),j<3?red:metal,j%4?1:2.4))+
    label(-24,20,"E",red,"middle",14)+label(24,20,"F",ink,"middle",14)+
    label(0,-12,"FUEL",dim,"middle",13)+
    path("M-32 9L1 -3 4 1Z",gold,1,gold)+dot(0,0,5,navy,metal,1.2),63,52);
}
function fuel(){
  const pump=group(box(-18,-34,36,58,navy,metal)+box(-13,-28,26,18,shadow,steel,2)+
    path("M18 -23Q27 -23 27 -10V10C26 25 38 25 38 11V-21L25 -34",steel,2.8)+
    path("M38 -21V-8L30 -14V-25Z",gold,1.5,bg)+
    path("M0 -5C-12 10 -10 15 0 15S12 10 0 -5Z",gold,1.2)+line(-22,25,22,25,dim,2),264,56);
  return ramp(47)+hangar(169,47,1.4)+aircraft(177,70,124)+pump+gauge();
}
function audience(){
  const person=(x,y,z,shirt,wave=false)=>group(
    path("M-6 -29L-6 -38Q-1 -43 5 -40L7 -35 6 -30 4 -27V-22L11 -19 13 -10 10 -4 11 17H-12L-11 -8 -15 -13 -12 -19 -4 -23 -3 -27Z",metal,1.1,shirt)+
    path("M-6 -32Q-10 -42 0 -43Q9 -43 8 -34L5 -29 -3 -30ZM-12 -20L-4 -23 3 -22 9 -20 3 -15 -5 -16Z",steel,.95,navy)+
    path("M-12 -17L-8 -14 -9 1M10 -17L8 -12 9 1M-7 -9L4 -10M-7 -6H-3",steel,.8)+
    (wave?path("M-10 -20L-18 -29 -19 -40 -24 -40 -26 -27 -14 -10",dim,1.2,shirt)+
      path("M-24 -40L-25 -44 -23 -50 -21 -49 -21 -45 -18 -47 -18 -43 -20 -40Z",metal,1,navy):""),
    x,y,0,z);
  return horizon(59,17)+hangar(267,59,1.33)+mast(250,59,1.05)+
    box(0,59,320,45,"#142e37","none",0)+box(0,64,320,13,"#2a4057",steel,0)+
    line(0,70,320,70,metal,1.1,"19 15")+aircraft(100,32,127,-4)+
    many(5,j=>line(186+j*35,74,186+j*35,110,steel,1.75))+
    line(186,77,320,77,dim,2)+line(186,89,320,89,edge,1.4)+
    person(212,100,.79,"#375b75",true)+person(256,99,1.01,"#493822")+person(296,97,.85,"#233750");
}
function route(restricted){
  let art=box(0,0,320,104,"#0f2234","none",0)+hills(94,21,.69,10)+hills(195,14,.79,-6)+
    river("M76 -5Q67 6 92 26C111 39 76 48 90 61S129 72 106 113",3.4)+
    road("M0 89L43 85L69 70L122 67L186 82L214 70L270 73L321 51",1)+
    town(43,83,.61,-17)+town(253,75,.6,16);
  if(restricted){
    art+=dot(184,49,41,"#63303a73",red,1.7)+
      many(30,j=>line(...bearing(184,49,j*12,33),...bearing(184,49,j*12,41),red,.9))+
      label(184,38,"TFR",red,"middle",15);
  }else{
    art+=cumulus(200,41,1.18)+cumulus(249,55,1.24)+
      many(20,j=>line(177+6*j,46+j%4*4,172+6*j,61+j%4*4,"#99bbd177"));
  }
  return art+line(80,49,286,49,shadow,4)+line(80,49,286,49,gold,1.8,"5 4")+
    runwayIcon(285,49,25,ink,10)+runwayIcon(24,49,86,blue,9)+overhead(57,49,59,90).repeat(3);
}
function rough(){
  return ramp(65)+hangar(273,65,1.35)+
    aircraft(129,44,203)+
    path("M232 26Q241 44 232 62M240 30Q246 44 240 58M248 34Q253 44 248 54",gold,1.6)+
    path("M166 87H192L198 82L204 95L210 79L215 89L224 82L230 85L239 79L247 95L254 83L259 87H305",gold,1.5);
}
function valley(){
  return horizon(103,64)+path("M40 105L134 73 177 57 205 65 250 24 292 49 320 20V105Z",steel,1,navy)+
    path("M123 103L160 91 173 95 220 58 245 75 267 52 306 62 320 54V105Z",edge,1,"#142734")+
    many(15,j=>pine(147+12*j,104,.6+(j%3)*.42))+
    cumulus(157,42,1.3)+cumulus(242,58,1.41)+cumulus(303,42,1.04)+
    aircraft(52,50,94);
}
function passenger(){
  return horizon(72,32)+
    box(0,73,320,31,"#172b38","none",0)+path("M7 93L135 76H156L77 105H-5Z",edge,1,"#243847")+
    path("M33 0Q4 12 2 101M287 0Q316 12 318 101M0 7H320",metal,4)+
    path("M188 5L154 104",edge,5)+
    profile(57,64,.8,{headset:true})+group(flip(profile(0,62,.75,{headset:true,tied:true})),235,0)+
    path("M188 59q-7 7 0 13M181 54Q168 66 181 78",gold,1.6);
}
const pictures={checklist,rush:()=>departure(false),fuel,audience,weather:()=>route(false),
  tfr:()=>route(true),rough,wind:()=>departure(true),valley,passenger};

export function thoughtArt(name){
  return `<svg viewBox="0 0 320 104" focusable="false" aria-hidden="true">${pictures[name]()}</svg>`;
}
