// GL5 and FL8. No scale estimates from the profiles. The comparison
// values come from these cases only, never a generic performance chart.
import {path,many,group,line,label,dot,box,arrow,ink,dim,green,gold,red,blue} from "./plot.js?v=9342e66129";
import {shadow,edge,metal,steel,ridges,pine,hangar,halo,aircraft} from "./drafting.js?v=9342e66129";

export const caption=(left,right,c=gold)=>box(0,122,360,34,shadow,edge,0)+
  label(12,144,left,ink,"start",15)+label(348,144,right,c,"end",15);
// Reinforce the fine linework on the large side render.
const trainer=(...args)=>aircraft(...args).repeat(3);
const tag=(x,y,w,t,c=ink)=>box(x-w*.5,y-13,w,25,shadow,edge)+label(x,y+5,t,c,"middle",15);

function loading(off){
  const seat=(x,y,taken)=>group(
    box(-13,-11,26,24,"#1c3041",steel,4)+box(-12,8,24,5,edge,metal,2)+
    (taken?path("M-9 4V0Q-6 -4 0 -4T9 0V4Z",metal,1.1,"#436488")+
      dot(0,-3,5.7,shadow,ink,1.2):path("M-6 -5L6 4M6 -5L-6 4",steel,1.6)),x,y);
  const half=path("M0 5Q35 6 39 32V71Q38 89 27 109L16 117H0",steel,1.4,"#15273b")+
    path("M0 10Q25 10 31 22H0M33 29V70L29 81M0 86H28L21 107H0",edge,1,"#223551");
  const cabin=group(half+`<g transform="scale(-1 1)">${half}</g>`+
    many(4,k=>seat(k%2?16:-16,k<2?38:67,k<2||k===2&&!off))+
    box(-17,90,21,13,"#5b4022",gold,2)+path("M-14 90V103M-1 90V103M-10 90V87H-4V90",gold,1.15)+
    box(7,89,10,17,"#5b4022",gold,2),62,0);
  const x=gallons=>127+208*gallons/53;
  const gauge=label(123,22,"Full tanks · 53 gal",ink,"start",16)+
    box(124,32,214,24,"#1c334c",steel,5)+box(x(0),35,208,18,"#265d79","none",3)+
    (off?"":box(x(53-20),35,x(20)-x(0),18,"#482e26","none",0)+
      label(300,49,"−20 gal",red,"middle",14))+
    line(x(35),29,x(35),63,gold,2)+
    path(`M${x(35)-5} 60l5 -6 5 6`,gold,1.5,gold)+
    label(x(35),82,"Need 35 gal",gold,"middle",16)+label(230,105,"including reserves",dim,"middle",15);
  return cabin+gauge+(off?caption("Two adults","Check balance"):caption("Three adults","+120 lb at full",red));
}

function departure(near){
  const highGround=path("M196 119L215 113 232 94 241 97 262 78 273 80 308 46 319 50 352 24 366 28V124H196Z",steel,1.2,"#223a52")+
    path("M253 91L273 80 308 47 299 69 317 66 291 103 312 91 300 124H216Z",edge,.9,"#1b2d41")+
    path("M320 50L320 74 344 56 352 24M273 82L258 107 248 108 241 118",edge,1)+
    many(13,j=>pine(217+j*12,128-j*4.2,.49+(j%3)*.26,edge,shadow));
  const ground=ridges(118,37)+hangar(18,109,.91)+hangar(53,109,.62)+highGround+
    box(0,109,196,13,"#223141",edge,0)+line(0,109,196,109,metal,1.7)+
    many(12,k=>dot(9+16*k,108,1.2,ink));
  if(!near)return ground+halo(278,25,37,"#ffe89b")+dot(278,25,9,"#ffdb83")+
    many(4,j=>path("M"+(83+j*26)+" 62q-5 -5 0 -10t0 -10","#d6a767",.9))+
    tag(60,21,98,"5,000 ft")+tag(163,21,85,"30 °C",gold)+
    trainer(122,87,137)+caption("4,000 ft runway","Near maximum");
  return ground+path("M0 107H105Q126 107 148 99L361 17",gold,2,"none","6 3")+
    trainer(177,65,124,15)+line(308,38,308,46,red,2.5)+dot(308,46,3,red)+
    tag(93,21,164,"Climb estimate",gold)+caption("5,000 ft · 30 °C","Little room",red);
}
function grass(slope){
  if(!slope){
    return ridges(105,24)+hangar(15,107,1.05)+many(6,k=>pine(186+19*k,106,.85+k%3*.3))+
      box(0,106,360,16,"#163b39",edge,0)+line(0,106,325,106,green,2)+
      many(86,k=>path("M"+(k*4)+" 106l-1 -"+(k%4+2)+"m1 1 2 -2","#719d84",.9))+
      pine(334,105,3.3,"#77a39e","#143542")+
      line(301,43,301,105,gold,1.4)+path("M294 43H308M294 105H308",gold,1.5)+
      tag(267,30,68,"50 ft",gold)+trainer(104,89,109)+tag(105,21,184,"2,200 ft dry grass")+
      label(18,56,"Add 15% of roll",gold,"start",15)+
      caption("Paved · 1,195 roll","2,035 ft total");
  }
  return ridges(116,27)+
    path("M-12 68L285 111H365V123H-12Z",edge,1,"#173530")+
    group(line(0,0,281,0,green,2)+
      many(71,k=>path("M"+(k*4)+" 0l-1 -5m1 5 2 -3","#73a48d",.95)),0,70,8)+
    many(5,k=>pine(288+17*k,112,2.6+(k%3)*.51,"#75a19d","#0d2736"))+
    arrow(138,39,246,54,gold,2.2)+trainer(101,63,129,-8)+
    tag(89,19,158,"Longer strip")+caption("Calm","Downhill to trees");
}

// Flap angles are schematic. Do not imply a model-specific setting.
export function wingSection(angle,c=gold){
  return path("M-89 1C-95 -8-75 -17-42 -17Q-10 -18 31 -10L30 4Q-19 7-57 6Q-84 7-89 1Z",metal,1.55,"#29415b")+
    path("M-75 -5Q-22 -12 28 -3M-34 -15V5M14 -12V4",steel,.9)+
    line(0,3,97,3,edge,1.25,"4 3")+
    group(path("M4 -6Q31 -5 58 3Q19 6 4 5Q-2 1 4 -6Z",c,1.5,"#55432a")+
      path("M7 -2L48 2",c,.9),32,0,angle)+dot(32,1,3,shadow,c,1.4);
}
function trees(setup){
  if(setup){
    return line(180,9,180,110,edge,1)+
      label(90,29,"Chart calls for",ink,"middle",15)+group(wingSection(10),90,67,0,.84)+
      label(270,29,"Actual setting",ink,"middle",15)+group(wingSection(0,red),270,67,0,.84)+
      label(90,108,"10°",gold,"middle",18)+label(270,108,"UP",red,"middle",18)+
      caption("Before rolling","Flap mismatch",red);
  }
  return ridges(115,32)+box(0,112,360,12,"#182e36",edge,0)+
    many(14,k=>dot(k*15,109,1.2,ink))+line(0,110,198,110,metal,1.7)+
    many(6,k=>pine(217+k*22,113,2.1+k%4*.24,"#7299a0","#153039"))+
    trainer(116,86,147,9)+tag(91,19,150,"56 KIAS",gold)+tag(269,19,150,"74 KIAS",gold)+
    label(91,50,"At 50 ft",ink)+label(269,50,"Flaps up",ink)+
    caption("Short field","Example speeds");
}

export function fieldCase(id,next){
  if(id==="da")return departure(next);
  if(id==="over")return loading(next);
  if(id==="grass")return grass(next);
  return trees(next);
}
