// Same viewed-from-the-seat geometry for a flight decision and its debrief.
// Project horizontal widths and equal ground lengths through one vanishing
// point. Keep the cockpit fixed when the outside reference starts to tilt.
import {path,box,line,dot,label,group,many,poly,ink,dim,blue,green,red,bg,gold} from "./plot.js?v=9607af86fd";
import {tailView,halo,hangar,pine,ridges,shadow,metal,edge,steel} from "./drafting.js?v=9607af86fd";

export function fields(vx,vy,strip=false){
  const p=(depth,x)=>[vx+depth*x,vy+depth];
  const band=(a,b,l,r,fill,c="none")=>path(
    poly([p(a,l),p(a,r),p(b,r),p(b,l)])+"Z",c,.7,fill);
  const d=j=>112/(1+.51*j);
  const end=strip?1.15:2.33;
  return box(-25,vy,410,170,"#122939","none",0)+
    many(11,j=>band(6,140,(j-5.5)*1.25,(j-4.5)*1.25,["#163238","#1b3c42","#15333c"][j%3],"#31515a"))+
    many(47,j=>line(...p(5,(j-23)*.23),...p(127,(j-23)*.23),"#28474c",.64))+
    many(6,j=>band(d(j*2+.03),d(j*2+.18),-5,5,"#354f51"))+
    many(25,j=>pine(6+j*15,vy+7+j%2,.23+j%4*.05,edge,"#203c48"))+
    band(12,135,-end,-end+.14,"#385262")+
    (strip?band(12,97,-.34,.34,"#253548",metal)+
      many(10,j=>band(d(j+1.53),d(j+1),-.018,.018,ink))+
      many(6,j=>band(83,90,-.25+j*.093,-.21+j*.093,ink))+
      hangar(vx+27,vy+29,.82)+hangar(vx+52,vy+29,.62):
      band(23,106,-.77,.77,"#275151","#6a9091")+
      many(9,j=>line(...p(24,-.64+j*.16),...p(105,-.64+j*.16),"#315e59",.9))+
      hangar(vx+39,vy+36,.79)+hangar(vx+64,vy+36,.6))+
    many(16,j=>{
      const depth=d(j*.66+.52);
      return pine(...p(depth,(strip?-1.3:.85)+(j%3)*.19),.1+depth*.009,"#599199","#162f3d");
    });
}

function caption(a,b,c=gold){
  return box(0,-12,360,42,"#091421","none",0)+line(0,30,360,30,edge)+
    label(12,20,a,ink,"start",15)+label(348,20,b,c,"end",15);
}
export function powerLoss(near){
  const x=near?180:218;
  return ridges(68,19)+fields(x,65)+
    (near?path("M152 93H145V100M208 93H215V100M121 143H110V132M239 143H250V132",gold,1.7):"")+
    tailView(near?180:136,near?58:69,0,near?.55:.65)+
    (near?caption("Restart failed","Field in reach"):caption("3,000 ft AGL","Airport 15 mi away"));
}

function knob(x,y,r=7){
  return dot(x,y,r+2,shadow,steel)+dot(x,y,r,"#203348",edge)+line(x,y-r,x,y-r*.42,ink,1.4);
}
function dash(isolated=false) {
  return path("M0 182V114L32 101Q119 94 201 99L266 100L360 122V182Z",metal,1.2,"#152134")+
    path("M0 122L37 107Q145 99 266 107L360 127",edge,3)+
    many(3,j=>group(dot(0,0,24,bg,steel)+dot(0,0,20,shadow,edge)+
      many(12,k=>group(line(0,-20,0,k%3?-17:-15,dim),0,0,k*30))+
      group(line(-1,3,0,-16,ink,1.8),0,0,[-53,19,122][j])+dot(0,0,3,edge,steel),66+54*j,136))+
    box(204,112,98,56,shadow,steel,3)+many(2,j=>group(
      box(0,0,88,17,"#172535",edge,2)+knob(10,8,4)+knob(78,8,4)+
      box(19,3,50,11,bg,edge,1)+(isolated?"":many(7,k=>box(22+k*6.3,6,3,5,j?gold:blue,"none",0))),209,117+22*j));
}
export function panelSmoke(isolated) {
  return ridges(62,22)+fields(151,59,true)+dash(isolated)+
    (isolated?halo(268,126,12,steel)+line(268,126,321,99,metal,1.2)+
      box(273,76,80,23,bg,edge)+label(313,92,"Power off",dim,"middle",14):
      path("M243 112C254 91 211 78 240 45C226 76 278 81 252 113Z",dim,.95,"#b8ccdb75")+
      path("M260 106C278 73 241 66 256 53C245 68 296 78 264 112Z",steel,1,"#a5bbd044")+
      path("M239 107Q228 98 225 86M258 100Q266 92 246 71",metal,.9))+
    (isolated?caption("Smoke stopped","Runway in sight",green):caption("4,500 ft","Hot insulation",red));
}

export function doorNoise(changed,reveal=false){
  const scenery=ridges(84,27)+fields(147,81);
  return (changed?group(group(scenery,-180,-80),180,80,-12,1.22):scenery)+
    path("M205 0L257 101L271 104L219 0Z",steel,1.2,"#132333")+
    path("M266 101L223 9H354L361 112Z",metal,1.35,"#142b3c66")+
    path("M263 87L352 97V24M310 96V101",steel,1.2)+
    (!changed?path("M351 28V97L333 95V33Z",gold,1.6,"#51402c")+
      many(3,j=>path(`M348 ${49+j*15}Q329 ${34+j*16} 295 ${54+j*13}L303 ${47+j*13}`,blue,1.7))+
      dot(324,95,4,shadow,metal)+line(311,95,324,95,metal,3):"")+
    dash()+(reveal?caption(changed?"Unexpected roll":"Hold the climb",changed?"Fly first":"Check speed",changed?red:blue):
      caption(changed?"Uncommanded bank":"Climb normal",changed?"Source unknown":"Door ajar",changed?red:gold));
}
