// The second picture carries the consequences forward, including the
// risks that remain after a pilot removes a single source of pressure.
import {ink,dim,gold,red,green,blue,bg,box,line,path,label,dot,many,group,arrow} from "./plot.js?v=9342e66129";
import {edge,shadow,metal,steel,aircraft,overhead,hangar,ridges,pine,halo} from "./drafting.js?v=9342e66129";
import {profile} from "./pilot-profile.js?v=9342e66129";
import {cumulus,layer} from "./weather-art.js?v=9342e66129";
import {runwayIcon,hills,town,river,road} from "./map-ink.js?v=9342e66129";

const navy="#15273c";
const title=(x,y,what,c=ink)=>label(x,y,what,c,"middle",15);
const ribbon=(left,right,c=gold)=>box(0,121,360,35,shadow,edge,0)+
  label(12,144,left,ink,"start",15)+label(348,144,right,c,"end",15);
const checklist=(x,y,z=1)=>group(
  box(-38,-47,76,96,navy,metal,5)+box(-31,-40,62,82,shadow,steel,2)+
  box(-17,-50,34,17,edge,metal,3)+dot(0,-43,3,shadow,steel)+
  many(5,j=>{
    const top=-24+13*j;
    return box(-23,top,8,8,bg,j===2?gold:steel,1)+
      line(-9,top+2,21-(j%3)*4,top+2,metal,1.6)+line(-9,top+6,15-(j%2)*5,top+6,edge,1.15)+
      (j<2?path(`M-23 ${top+3}l4 4 6 -10`,green,1.65):"");
  }),x,y,-8,z);

function pressure(next){
  if(!next){
    // Both forecasts use the same ground datum. The marked ceiling
    // represents this pilot's own threshold, not a VFR weather minimum.
    const forecast=(x,base,head)=>group(
      title(88,20,head)+layer(5,base,165,21)+
      line(5,58,171,58,gold,1.5,"5 4")+
      many(6,j=>pine(107+11*j,108,.42+(j%3)*.22))+
      hangar(31,108,.95)+hangar(11,108,.64)+
      line(6,109,170,109,steel,1.5)+line(68,109,110,109,ink,2.4)+
      path(`M39 ${base}H47M43 ${base}V109M39 109H47`,base>58?red:gold,1.7)+
      box(49,(base+109)/2-11,84,22,shadow,"none",3)+
      label(91,(base+109)/2+5,((108-base)*50).toLocaleString("en-US")+" ft",base>58?red:gold,"middle",15),
      x,0);
    return forecast(1,58,"Now")+line(180,7,180,114,edge)+forecast(184,78,"At arrival")+
      ribbon("Your ceiling limit","2,500 ft AGL");
  }
  const lens=(x,lit)=>dot(x,65,22,lit?"#ffe9bf":"#111e2b",metal,1.7)+
    dot(x,65,17,"none",lit?gold:edge,1.1)+many(5,j=>{
      const dx=(j-2)*6,dy=Math.sqrt(16*16-dx*dx);
      return line(x+dx,65-dy,x+dx,65+dy,lit?"#937d5c":steel,.8);
    })+
    (lit?halo(x,65,36,"#ffdc87"):"");
  return path("M7 39Q80 11 188 35L197 84Q93 118 11 89Z",metal,1.5,navy)+
    path("M11 53Q119 29 192 48M10 69Q85 53 195 65M162 33L168 90",steel,.9)+
    box(39,35,112,60,shadow,steel,9)+lens(68,false)+lens(122,true)+
    many(4,i=>dot(i%2?145:45,i>1?88:42,1.7,metal))+
    path("M63 42L47 11H203V32",gold,1.4)+dot(63,42,2.5,gold)+
    label(122,113,"Taxi",dim,"middle",14)+
    label(211,37,"Landing light",ink,"start",15)+label(211,60,"Inoperative",gold,"start",16)+
    label(211,95,"No MEL",dim,"start",15)+ribbon("Next morning","Day VFR");
}

function tired(next){
  const band=(y,n,c)=>
    many(12,j=>box(120+18*j,y,14,18,j<n?c:shadow,j<n?metal:edge,2));
  if(!next)return checklist(53,60,.92)+
    path("M65 86Q89 89 91 73T79 63",gold,1.45)+path("M86 58L79 63 86 68",gold,1.55)+
    label(120,27,"Sleep",dim,"start",15)+label(331,27,"5 h",blue,"end",17)+band(34,5,"#306898")+
    label(120,79,"Work",dim,"start",15)+label(331,79,"12 h",gold,"end",17)+band(86,12,"#a16729")+
    ribbon("Checklist","Lost your place");
  return box(11,12,122,98,navy,steel,5)+box(12,13,120,23,edge,steel,3)+
    many(5,i=>box(19+22*i,6,6,14,shadow,metal,2))+
    many(15,i=>box(19+i%5*22,43+Math.floor(i/5)*21,17,16,i===8?gold:shadow,i===8?gold:steel,2))+
    path("M89 71L92 75 98 68",shadow,1.8)+
    label(157,29,"Flight booking",ink,"start",16)+
    line(158,57,329,57,steel,1.45)+
    box(158,47,102,20,"#725033",gold,3)+box(268,47,26,20,"#293f55",edge,2)+
    aircraft(313,56,49,0,true).repeat(2)+
    title(206,90,"Shift",gold)+title(280,90,"?",blue)+
    ribbon("Next booking","After work");
}

function distracted(next){
  if(!next)return ridges(112,31)+many(23,i=>pine(5+i*16,113,.45+(i%5)*.11))+
    hangar(9,116,1.3)+hangar(47,116,.91)+
    box(0,115,360,9,bg,edge,0)+line(0,114,128,114,steel,3.6)+
    many(9,j=>dot(5+j*14,114,1.4,ink))+
    line(85,112,353,57,metal,1.55,"5 5")+aircraft(223,37,111,0,false).repeat(2)+
    path("M285 36h51M294 44h52M289 52h36",steel,1.4)+
    box(9,10,125,29,shadow,edge)+title(71,30,"High and fast",gold)+
    ribbon("Short final","Checks missed");
  return town(33,21,.61,4)+road("M0 34H73L132 5",1.2)+
    box(54,30,186,17,"#24364a",steel,1)+line(65,39,230,39,ink,1.05,"8 6")+
    many(4,j=>path(`M59 ${33+j*3}h5M230 ${33+j*3}h5`,ink,1))+
    path("M81 30V18H197V30M126 18V30",steel,2.25)+
    path("M44 51Q33 51 33 71T55 91H207",edge,1.6)+
    line(52,91,246,91,gold,1.55,"5 5")+overhead(136,90,73,90)+
    checklist(301,62,.93)+ribbon("Now on downwind","Next approach");
}

function escape(next){
  const haze=`<g opacity=".87">${cumulus(319,54,.93)+cumulus(294,80,1.12)+cumulus(331,103,1.08)}</g>`;
  return river("M85 0Q90 31 75 55T91 99Q127 114 108 127",3)+
    town(94,32,.52,-24)+town(152,86,.51,-20)+hills(226,36,.53,16)+hills(255,108,.42,12)+
    road("M-3 104L91 33 167 13",1.4)+runwayIcon(44,63,56,blue,16)+
    line(73,63,288,63,steel,1.3,"4 4")+haze+
    (next?path("M190 53C202 3 104 17 66 51",blue,1.7)+path("M70 42L65 52 76 51",blue,1.6)+
      line(202,62,252,29,steel,1.4,"3 5")+line(202,62,252,95,steel,1.4,"3 5"):
      label(18,24,"Clear",blue,"start",15))+
    overhead(178,63,65,90)+
    ribbon(next?"Still in clear air":"Alternate behind",next?"Time to choose":"Closing in");
}

function risks(next){
  const panel=(i,t,art,value,c=gold)=>group(box(0,0,169,65,navy,edge,6)+art+
    label(61,25,t,dim,"start",14)+label(61,47,value,c,"start",15),
    7+(i%2)*177,9+Math.floor(i/2)*73);
  return panel(0,"Pilot",profile(27,38,.31,{headset:true}),"Poor sleep")+
    panel(1,"Airplane",checklist(29,33,.53),"Open item")+
    panel(2,"Route",cumulus(30,30,.53)+many(4,j=>line(18+j*8,34,12+j*8,47,blue,1.25)),"Rain")+
    panel(3,"Passenger",next?
      box(13,11,33,39,shadow,metal,6)+box(17,16,25,15,edge,steel,2)+
      dot(20,40,2.6,gold)+dot(39,40,2.6,gold)+path("M22 50L15 58M36 50L43 58M20 54H39",steel,1.8):
      dot(28,32,20,shadow,steel,2)+line(28,32,28,18,ink,1.8)+line(28,32,39,36,gold,1.8)+dot(28,32,2,ink),
      next?"By train":"Deadline",next?green:gold);
}

export function decisionCase(id,next){
  return ({press:pressure,tired,dist:distracted,attitude:escape,pave:risks})[id](next);
}
