// AWH Ch 18 and Fig. 24-3. Compare the length of a sightline IN a
// uniform layer. The picture stretches heights, the calculation does not.
import {chips} from "./base.js?v=c2f8d58401";
import {weatherWindow} from "./weather-window.js?v=c2f8d58401";
import {path,line,label,box,dot,many,blue,gold,ink,rad} from "./plot.js?v=c2f8d58401";
import {aircraft,pine,hangar,ridges,halo,edge,shadow,metal,steel} from "./drafting.js?v=c2f8d58401";

const depth=80, angles=[90,15,3];
export const throughFog=angle=>Math.round(depth/Math.sin(rad(angle)));
const base=158, top=94, target=298;
function acrossField(){
  return ridges(115,37)+
    path("M0 93L38 86 70 93 132 78 174 101 210 94 256 97 309 80 336 86 360 72V167H0Z",edge,1,"#132537")+
    many(31,j=>pine((j*61%249),base,.78+(j*23%13)*.059,steel))+
    hangar(233,base,1.1)+hangar(196,base,.67)+
    path("M158 158V125L155 119H169L166 125V158Z M156 125H168M162 119V111",steel,1,shadow)+
    halo(162,110,7,blue)+line(0,base,360,base,metal,1.4)+
    many(12,j=>halo(261+j*8,base-2,4,ink))+
    box(0,top,360,depth*.8,"#9fbad964","none",0)+
    many(56,j=>{
      const x=j*47%364-15,y=top+2+j*83%59;
      return line(x,y,x+13+j*13%48,y,j%4?"#afc8e333":"#c6dff355",1+j%2);
    })+line(0,top,360,top,metal,1,"6 4")+
    path("M17 95H10V157H17",ink,1.35)+box(16,112,61,28,shadow,"none",4)+label(46,131,"80 ft",ink);
}

function profile(angle,distance){
  // Hold eye height and the point on the runway fixed. Move horizontally.
  const span=.100/Math.tan(rad(angle)), x=target-125*span, y=base-125*.8, entry=target-depth*span;
  return acrossField()+
    label(14,20,"Height exaggerated",metal,"start",13.8)+
    label(346,20,"SIDE VIEW",metal,"end",13)+
    line(x,y,entry,top,ink,1.8,"4 3")+
    line(entry,top,target,base,shadow,5)+line(entry,top,target,base,gold,2.7)+
    dot(entry,top,3.7,shadow,gold,2)+halo(target,base,14,gold)+dot(target,base,3,gold)+
    aircraft(x-9,y-2,84)+dot(x,y,2.4,gold,shadow,.9)+
    label(15,188,"Path through fog",ink,"start",15.5)+
    label(345,188,distance.toLocaleString("en-US")+" ft",gold,"end",17)+
    box(15,199,330,8,edge,"none",3)+box(15,199,330*distance/throughFog(3),8,gold,"none",3);
}

export function mount(host,{initial}={}){
  const selection=angles.includes(initial?.angle)?String(initial.angle):"90";
  const {F,draw}=weatherWindow(host,"fog-sight","Same runway",222,"AWH 18, 24");
  const details=[
    ["Looking straight down","From overhead, you’re looking through the shortest part of the layer. You might see the runway markings here.","Keep the layer 80 ft deep. Compare the view from farther away."],
    ["Moving away","The view is now 15° below horizontal. Light from the same runway has to travel through nearly four times as much fog to reach your eye.","What happens when the line of sight flattens even more?"],
    ["A shallow view","At 3° below horizontal, the light passes through about 19 times as much fog. Scattering can hide the runway that looked so clear from above.","The bar measures the length of the light’s path. You still need reports, visual references and a safe way out."]
  ];
  function show(k){
    const a=Number(k), d=throughFog(a), [name,why,tip]=details[angles.indexOf(a)];
    draw(profile(a,d),a+"° below horizontal. A line of sight passes through "+d+" feet of an 80-foot layer of fog. "+why,name,why,tip);
  }
  chips(F.ctrl,[["90","Down 90°"],["15","15°"],["3","3°"]],selection,show,{label:"View below horizontal"});
  show(selection);
  return F;
}
