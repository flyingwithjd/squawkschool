// Scenario sketches. True north up on the route. Runway inset uses magnetic
// north so that the runway numbers and the wind vector can be compared.
import {bg,blue,dim,gold,ink,green,red,muted,arrow,box,dot,grid,group,label,line,many,path,poly} from "./plot.js?v=c7741bf882";
import {aircraft,overhead,badge,bearing,compass,edge,metal,steel,shadow,ridges,hangar,pine} from "./drafting.js?v=c7741bf882";
import {cumulus} from "./weather-art.js?v=c7741bf882";
import {hills,town,lake,river,road,mastIcon,compassNorth,runwayIcon} from "./map-ink.js?v=c7741bf882";

const magenta="#f399dc";
const field=grid(0,0,360,180,12,6);
const title=(x,y,t,c=dim)=>label(x,y,t,c,"start",14);
const point=nm=>bearing(26,137,72,3.73*nm);
function chart(inFlight=false){
  const from=point(0),to=point(86),long=point(18),abeam=point(41),vor=point(63);
  const [cx,cy]=bearing(...abeam,162,7*3.73);
  const terrain=road("M-6 154L78 134 139 151 179 115 264 125 324 42 369 25")+
    river("M80 185Q88 154 74 147T88 124C124 111 71 97 88 76S66 38 71 -6",3.6)+
    hills(126,37,.51,-22,edge)+hills(289,151,.61,5,edge)+
    town(46,156,.49,7)+town(cx-12,cy+6,.51,11)+town(301,71,.56,-12)+
    lake(...long,.72,53)+(inFlight?'':mastIcon(121,63,.85,metal));
  const ring=dot(cx,cy,37.3,magenta+"0b",magenta,1.6)+dot(cx,cy,18.65,"none",magenta,1.35)+
    runwayIcon(cx,cy,18,magenta,9);
  return field+terrain+ring+compassNorth(24,31,.9)+
    line(...from,...to,bg,5)+line(...from,...to,inFlight?steel:gold,2.3,inFlight?"5 4":"")+
    many(8,i=>group(line(0,-3,0,3,ink,1.3),...point((i+1)*10),-18))+
    runwayIcon(...from,82,ink,10)+runwayIcon(...to,142,ink,10)+
    group(path("M-8 0L-4 -7H4L8 0 4 7H-4Z",blue,1.4,shadow)+dot(0,0,2,blue),...vor)+
    dot(...abeam,3,gold,shadow,1)+
    title(7,169,"KXAF",ink)+label(350,20,"KXBV",ink,"end",14)+
    title(211,43,"BRM",blue)+label(178,167,"Fenwick",magenta,"middle",14)+
    (inFlight?
      line(...point(3),...long,gold,3)+dot(...long,5,gold,bg,2)+
      overhead(...long,62,66)+badge(91,66,"1720Z")+badge(42,102,"1710Z",metal)+
      title(55,166,"18 NM",gold)+badge(286,105,"68 NM left",ink):
      dot(...long,4,gold,bg,1)+title(45,90,"Long Lake",blue)+badge(119,29,"3,900",metal)+
      title(223,115,"41/25",magenta)+badge(283,156,"072°T · 86 NM"));
}

function storm(x,y,z=1){
  return group(
    many(16,i=>line(i*4-32,0,i*4-37,14+(i*7%15),blue,.9))+
    path("M6 -4L-7 17 1 16 -6 32 14 10 6 11 14 -4Z",gold,.6,gold)+
    path("M-21 -15Q-19 -29 -35 -34T-48 -45Q-52 -54 -39 -54L43 -55Q59 -55 52 -47Q28 -34 29 -21L24 -13Z",metal,1.35,"#233a51")+
    path("M-30 -40Q-18 -38 -12 -29M-43 -49L44 -50M14 -37L33 -43M24 -25Q22 -35 34 -38",steel,1)+
    cumulus(0,0,1,true),x,y,0,z);
}
function horizon(){
  return ridges(113,24)+line(0,113,360,113,steel,1.2)+
    pine(16,113,.6)+hangar(40,113,1.2)+hangar(74,113,.77)+pine(115,113,.6)+pine(233,113,.54)+
    many(3,i=>line(0,116+i*2,360,116+i*2,i===1?dim:edge,.75));
}
function weather(delay=false){
  if(!delay) return field+horizon()+cumulus(49,58,.72)+cumulus(145,44,.98)+
    aircraft(119,85,92,-4)+storm(279,74,1.11)+
    line(214,12,214,168,muted,1.4,"4 4")+title(16,141,"KXBV · TAF",blue)+title(16,164,"P6SM SCT050",ink)+
    title(229,141,"FM242100",gold)+title(229,164,"5SM -TSRA",ink);
  // Equal time intervals. Show the final few minutes again at larger scale.
  const at=minute=>30+minute*300/240;
  return field+horizon()+cumulus(72,53,.73)+aircraft(64,83,86,3)+storm(310,67,.86)+
    line(at(0),139,at(240),139,steel,1.6)+many(17,i=>line(at(i*15),134,at(i*15),i%4?143:147,steel,1.3))+
    many(5,i=>label(at(i*60),165,(17+i)+"Z",i===4?red:dim,"middle",14))+
    line(at(0),139,at(53),139,blue,3)+dot(at(53),139,4,blue)+
    line(at(180),139,at(233),139,gold,3)+dot(at(233),139,4,gold)+line(at(240),119,at(240),146,red,2.4)+
    path(`M${at(233)} 133V102H260L222 67`,gold,1.4)+badge(196,61,"2053Z")+title(124,26,"+3 hours",metal);
}
function loading(){
  // Distances measured aft from a reference datum. Leader stations are at
  // the given arms, with the side drawing for orientation.
  const x=arm=>303-1.92*arm;
  return field+aircraft(165,82,294)+line(x(0),32,x(0),144,dim,1.3,"4 3")+
    line(x(115),138,x(0),138,steel,1.2)+many(12,i=>line(x(10*i),134,x(10*i),142,steel,1.2))+
    many(6,i=>label(x(20*i),161,20*i,i?dim:ink,"middle",13))+title(18,161,"IN",steel)+
    [[95,75,17,62,"Bags"],[48,147,17,76,"Fuel"],[37,237,17,78,"Seats"]].map(([arm,l,t,w,s],i)=>{
      const c=[blue,green,gold][i];
      return line(x(arm),63,x(arm),138,c,1.3,"3 3")+dot(x(arm),138,3.5,c)+
        path(`M${x(arm)} 63L${x(arm)} 50 ${l} 34`,c,1.3)+badge(l,t+10,s,c,w);
    }).join("")+label(348,26,"Datum",ink,"end",14);
}
function takeoff(){
  const x=ft=>21+ft/4200*318;
  const roll=x(1250),clear=x(2250);
  return field+ridges(112,24)+hangar(70,112,.79)+pine(322,112,.89)+
    line(21,115,339,115,muted,6)+line(21,115,339,115,ink,1.2,"9 4")+
    line(21,111,roll,111,blue,2.5)+path(`M${roll} 111Q${roll+15} 111 ${roll+28} 103L${clear} 72L311 21`,gold,2.1)+
    line(clear,72,clear,112,gold,1.2,"3 2")+line(roll,110,roll,67,blue,1.25,"3 2")+
    aircraft(229,41,99,7)+label(clear+10,96,"50 ft",ink,"start",14)+
    label(17,28,"KXAF · 27",metal,"start",15)+badge(84,61,"1,250 ft",blue)+
    many(2,i=>{const end=i?339:clear,y=i?163:134;
      return line(21,y,end,y,i?steel:gold,1.5)+[21,end].map(t=>line(t,y-5,t,y+5,i?steel:gold,1.5)).join("")+
        badge((21+end)/2,y+4,i?"4,200 ft available":"2,250 ft",i?metal:gold);
    });
}
function wind(plan){
  // Vector sum on one scale. The tip of the air vector is the tail of the wind vector.
  const start=[29,135], air=bearing(...start,plan.heading,110*2.32),ground=bearing(...start,72,plan.gs*2.32);
  return field+compassNorth(28,34,.87)+path(poly([start,air,ground])+"Z","none",0,gold+"18")+
    arrow(...start,...ground,gold,2.5,8)+arrow(...start,...air,blue,2.2,8)+arrow(...air,...ground,ink,2.2,7)+
    dot(...start,4,ink)+overhead(...bearing(...start,plan.heading,95),81,plan.heading)+
    title(57,44,"110 KT TAS",blue)+line(147,49,176,66,blue,1.1)+
    badge(259,21,"300°T / 15",ink)+line(274,31,277,39,ink)+
    badge(253,120,"Track 072°T")+line(227,105,220,77,gold)+title(15,164,"KXAF",ink)+label(344,87,"KXBV",ink,"end",14);
}

function fuel(plan){
  const leg=plan.cruiseGal,start=31,y=82;
  const parts=[1.5,leg,1.5,40-3-leg-4.25,4.25];
  const at=i=>start+parts.slice(0,i).reduce((a,b)=>a+b*7.4,0);
  return field+path("M11 84L30 73H330L349 84 331 104H29Z",metal,1.2,"#102638")+
    parts.map((q,i)=>box(at(i),y-1,q*7.4,14,[blue,metal,blue,green,gold][i],shadow,1)).join("")+
    many(9,i=>line(start+i*37,101,start+i*37,106,steel,1))+
    many(5,i=>label(start+i*74,121,i*10,dim,"middle",13))+
    badge(74,32,"Trip burn",metal)+path(`M31 77V64H${at(3)}V77M65 64V43`,metal,1.35)+
    label(202,66,"Margin",green,"middle",15)+line(310,77,310,46,gold,1.4)+badge(300,33,"Reserve")+
    title(14,162,"40 US gal usable",ink)+label(346,162,"8.5 gal/h",dim,"end",14);
}

function shelf(){
  const top=63,base=98;
  return field+ridges(153,20)+
    path(`M36 ${top}H324V${base}H252V149H108V${base}H36Z`,magenta,1.85,magenta+"11")+
    line(0,32,360,32,gold,1.6,"6 4")+aircraft(82,20,95)+
    badge(285,32,"5,500 MSL")+title(44,86,"41/25",magenta)+title(116,86,"Class C",magenta)+
    label(314,55,"4,100",ink,"end",14)+label(315,117,"2,500",ink,"end",14)+
    line(79,33,79,62,metal,1.1,"3 4")+line(79,100,79,143,metal,1.1,"3 4")+hangar(139,149,.85)+hangar(165,149,1.36)+
    line(125,150,232,150,ink,1.5)+label(178,171,"Fenwick",magenta,"middle",14)+
    path('M79 142H180M79 137V147M180 137V147',metal,1.3)+badge(129,123,'7 NM',metal);
}

function destination(){
  const strip=(r,closed)=>group(
    box(-11,-76,22,152,"#1e3146",metal,1)+line(0,-45,0,45,dim,1.4,"7 5")+
    (closed?[-61,61].map(y=>group(path("M-7 -8L7 8M-7 8L7 -8",gold,4),0,y)).join(""):
      group(label(0,5,"15",ink,"middle",13),0,-58,180)+label(0,63,"33",ink,"middle",13)),
    109,90,r);
  return field+compass(109,90,87,5)+road("M44 141H113L146 126 183 126 196 154")+
    group(town(0,0,.55),44,53,0)+
    strip(90,true)+strip(-30,false)+line(26,90,82,90,gold,1.3,"5 4")+
    title(208,32,"Wind 308°M",blue)+arrow(202,42,247,77,blue,2.3,9)+
    overhead(265,91,86,330)+title(207,143,"09/27 closed",gold)+title(207,165,"15/33 open",ink);
}

export function xcArt(key,plan){
  return ({route:()=>chart(),wx:()=>weather(),wb:loading,perf:takeoff,log:()=>wind(plan),fuel:()=>fuel(plan),
    air:shelf,notice:destination,go:()=>weather(true),time:()=>chart(true)})[key]();
}
