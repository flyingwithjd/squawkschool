// Physical evidence for the ARROW examples. Sample markings stay masked,
// and no diagram is an official certificate or a copy of a real owner's data.
import {aircraft,bracket,steel,edge,metal,shadow,bearing} from "./drafting.js?v=d1044e3f4b";
import {box,path,dot,line,many,label,arrow,group,ink,dim,green,blue,gold} from "./plot.js?v=d1044e3f4b";
import {airspeedGauge} from "./round-gauges.js?v=d1044e3f4b";
import {airspeedAngle} from "./dial-scales.js?v=d1044e3f4b";

const rose="#ffa7c5",paint="#1a3046";
const screw=(x,y)=>dot(x,y,3,shadow,steel)+line(x-2,y-1,x+2,y+1,steel);
const panel=(x,y,w,h,c=metal)=>box(x,y,w,h,shadow,c,4)+
  many(4,i=>screw(i%2?x+w-7:x+7,i<2?y+7:y+h-7));
function marks(number,special){
  const accent=special?rose:gold;
  return path("M0 29L75 35Q122 51 252 70L310 71 329 84Q223 95 127 105L0 116",metal,1.4,paint)+
    path(special?"M205 63L248 12H288L305 72Z":"M211 64L275 9H310L305 72Z",metal,1.35,paint)+
    path(special?"M270 13L281 68M237 26L291 26":"M288 9L274 70M261 21L309 21",steel,1)+
    path("M12 36L61 42 96 54 13 54Z",steel,1,shadow)+
    path("M0 103Q179 78 299 80M0 109Q161 81 299 80",accent,2)+
    path("M247 71L306 70 342 73 308 76 244 74Z",metal,1.4,"#34506c")+
    path("M0 63Q50 61 61 43M46 89L45 109 M209 70L200 97M227 70L221 95M0 112L341 81",edge,.8)+
    many(10,i=>dot(66+14*i,99-i*1.4,1,steel))+
    group(label(131,81,number,ink,"middle",24),-3,7,-3)+
    bracket(73,55,115,30,6,accent);
}

const plate=(serial)=>aircraft(94,62,183,0,false).repeat(3)+
  path("M109 68V103H249V90",gold,1.4)+dot(109,68,3,gold)+
  panel(188,20,147,70)+label(261,45,"Cessna 172S",serial?dim:gold)+
  label(261,71,"S/N · Sample",serial?gold:dim);
const door=(special,inside=false)=>path("M0 21H153L225 48 249 109H0",metal,1.4,paint)+
  path("M8 30H63V65H8Z M160 34L207 51 211 64H160Z",steel,1.4,shadow)+
  box(74,27,76,90,shadow,metal,7)+box(81,32,62,32,"#162e45",steel)+
  path("M88 60L113 35M101 60L126 35M9 88H62M168 88H210",edge,1.6)+
  path("M155 106L187 123H199L180 103",steel,1,"#263950")+
  box(87,70,46,36,inside?paint:special?"#e9b7ca":"#e1e8e9",inside?gold:steel,2)+
  (inside?path("M90 75H106L110 79H130V103H90Z",gold,1,"#42331b"):
    many(4,i=>line(93,78+i*6,i===3?113:126,78+i*6,edge,1.6)))+
  path("M133 85H275L285 75",gold,1.5)+dot(134,85,3,gold)+
  label(287,46,inside?"On board":"Readable",ink)+label(287,66,inside?"papers":"at entry",gold);

function calendar(issue){
  const month=(x,title,d,selected)=>group(box(0,9,116,89,shadow,selected?gold:steel,6)+
    box(2,10,112,31,selected?"#55431f":paint,"none",4)+
    many(3,i=>box(16+38*i,3,6,12,metal,shadow,3))+
    label(58,32,title,ink)+label(58,82,d,selected?gold:dim,"middle",33),x,10);
  return month(7,"Mar 2026","14",issue)+month(220,"Mar 2033","31",!issue)+
    label(171,45,"7 years",gold)+arrow(131,62,212,62,gold)+
    label(171,84,"to month",dim)+label(171,102,"end",dim);
}

function radio(slot){
  if(slot===2)return aircraft(90,54,172).repeat(3)+
    path("M241 69Q202 71 199 93H313Q308 71 270 69",steel,1.4,paint)+
    dot(256,45,26,paint,metal,1.4)+path("M224 48Q218 10 255 10T288 48M283 52Q283 69 259 64",gold,2.5)+
    dot(258,64,4,gold)+box(218,36,13,24,shadow,gold,3)+box(281,36,13,24,shadow,gold,3)+
    line(172,12,172,113,steel,1,"4 4")+label(91,113,"Station",ink)+label(256,113,"Operator",gold);
  const foreign=slot===1;
  const x=foreign?275:164,y=foreign?36:56;
  return path("M205 0L239 25 229 43 255 60 244 83 276 111 315 101 344 118V0Z","none",0,"#2c3849")+
    path("M68 0L89 22 80 38 108 56 86 78 91 110 65 125M0 65Q55 28 98 61T195 78",edge,1.6)+
    path("M205 0L239 25 229 43 255 60 244 83 276 111 315 101 344 118",steel,1.4)+
    label(286,22,"Canada",ink)+label(50,35,"U.S.",ink)+
    line(41,82,x,y,gold,2)+dot(41,82,5,shadow,gold,2)+dot(x,y,5,shadow,gold,2)+
    group(aircraft(0,0,72).repeat(3),(41+x)/2,foreign?42:52,-10)+
    label(139,110,foreign?"International":"Domestic",gold);
}

function limits(i){
  if(i===1){
    const {el}=airspeedGauge(118);
    const [x,y]=bearing(83,62,airspeedAngle(85),37);
    return group(el.innerHTML,83,62,0,.56)+path(`M${x} ${y}L112 6H163L182 31H316`,gold,1.4)+
      dot(x,y,3,gold)+label(243,57,"White arc",dim)+label(243,84,"85 KIAS",gold,"middle",22)+
      label(243,107,"Full flaps",ink);
  }
  if(i===2)return dot(80,62,51,paint,metal,1.4)+dot(80,62,37,shadow,steel)+
    many(8,i=>screw(...bearing(80,62,i*45,44)))+
    group(box(-8,-30,16,60,paint,metal,3)+line(0,-25,0,25,steel,2),80,62,37)+
    panel(151,18,185,88)+label(243,43,"AVGAS",ink)+label(243,68,"100LL / 100",gold,"middle",19)+label(243,91,"Min. grade",dim);
  return path("M18 19L103 12 178 23V108L102 97 18 106Z",metal,1.5,paint)+
    line(102,12,102,98,metal,1.6)+aircraft(59,59,80,0,false).repeat(2)+
    many(5,i=>line(117,50+8*i,162,55+8*i,steel,1.2))+label(137,40,"§ 2",ink)+
    path("M166 22H185V49H166Z",gold,1,"#513612")+label(176,41,"2",gold)+
    label(263,46,"Section 2",gold,"middle",19)+label(263,70,"Operating",ink)+label(263,90,"limits",ink);
}

function balance(i){
  const a=i===1||i===2?gold:dim,w=i===0||i===2?gold:dim;
  return aircraft(145,43,248,0,false).repeat(3)+
    line(80,7,80,94,blue,1.35,"4 4")+label(42,19,"Datum",blue)+
    path("M109 73L102 85H116Z",a,1,a)+line(109,46,109,72,a,1.35,"3 3")+
    dot(109,45,4,shadow,a,2)+path("M109 49L133 84",a,1)+
    label(138,90,"CG",a,"start")+
    label(45,114,"1,680 lb",w)+label(92,114,"×",steel)+label(143,114,"39.8 in",a)+
    label(191,114,"=",steel)+label(269,114,"66,864 lb·in",i===2?gold:ink);
}
function crosscheck(a,b,c=gold){
  return aircraft(91,54,172,0,false).repeat(3)+
    many(2,i=>group(box(0,0,19,19,shadow,c,4)+path("M5 9L9 14 16 4",c,2.2)+
      label(28,15,i?b:a,ink,"start"),181,31+i*41));
}
function file(title,subtitle,c=gold){
  return group(many(3,i=>group(box(0,0,91,75,i===2?paint:shadow,steel,3)+
    many(4,j=>line(12,35+j*8,62,35+j*8,steel)),12*i,8*i))+
    line(35,34,102,34,c,3)+path("M92 90V64H115",steel,1.2),19,15)+
    label(241,52,title,c,"middle",17)+label(241,77,subtitle,ink);
}
export function recordArt(key,i,value){
  switch(key){
    case "registration":
      return [()=>marks(value,false),()=>plate(false),()=>file("Owner changed","Check validity"),
        ()=>calendar(true),()=>calendar(false),()=>door(false,true)][i]();
    case "radio":return radio(i);
    case "limits":return limits(i);
    case "balance":return i===3?file("New equipment","New figures?"):balance(i);
    case "special":
      return [()=>marks(value,true),()=>file("Experimental","Check purpose",rose),
        ()=>file("Limitations","Attached",rose),()=>file("Duration","Check terms",rose),()=>door(true)][i]();
    default:
      return [()=>marks(value,false),()=>plate(false),()=>plate(true),()=>crosscheck("Loading","CG limits"),
        ()=>crosscheck("Conforms","Safe to fly"),()=>file("Records","Check currency"),()=>door(false)][i]();
  }
}
