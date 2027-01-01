// Unfiltered instantaneous slant range and its rate of change. PHAK 16.
// A triangle uses equal horizontal and vertical scales, including overhead.
// Airplane, antenna and the surrounding scenery are schematic.
import {s} from "../core/util.js?v=026efb1c50";
import {frame,slider,chips} from "./base.js?v=026efb1c50";
import {ink,dim,gold,blue,green,grid,box,line,path,group,label,dot,many,arrow} from "./plot.js?v=026efb1c50";
import {steel,edge,shadow,metal,aircraft,tailView,overhead,ridges,pine,hangar,halo} from "./drafting.js?v=026efb1c50";
const x0=52,y0=161,scale=61,kt=100,feet=h=>Math.round(h*6076.12).toLocaleString("en-US")+" ft";
export function reading(nm,h,leg){
  const range=Math.hypot(nm,h);
  return {range,rate:leg==="arc"?0:Math.round(kt*nm/range)};
}
function station(){
  return grid(0,0,360,215,18,11)+ridges(212,28)+
    many(20,i=>pine(9+i*18,208,.23+i%3*.08))+
    path("M0 195L42 191H69L126 205L198 207L232 203H310L360 209V216H0Z",edge,1,"#1c3339")+
    hangar(248,203,.53)+hangar(270,203,.64)+
    many(5,i=>pine(165+i*12,205,.45-.06*(i%3)))+
    group(
      path("M-19 30V17L-14 14H14L19 17V30Z",steel,1,"#17293a")+
      path("M-20 18L-21 15H21L20 18Z",metal,1,edge)+
      path("M-10 15L-4 6H4L10 15ZM-14 2H14L6 8H-6Z",metal,1,"#233954")+
      path("M0 5V-1M-11 14V10M11 14V10M-13 30V21H-7V30M5 19V30M9 19V30M13 19V30",steel)+
      halo(0,0,10,gold),x0,y0)+
    label(x0,208,"DME",ink,"middle",13);
}
function meter(x,name,v,c){
  return box(x-55,219,110,49,shadow,edge,6)+label(x,236,name,dim,"middle",13)+label(x,258,v,c,"middle",17);
}
// A constant-radius turn can look stationary in the side diagram. Sketch
// the same turn from above, leaving the scaled distance triangle clear.
function orbit(left){
  const cx=left?59:301,cy=64,r=34;
  return group(box(-52,-59,104,102,shadow,edge,6)+label(0,-40,"From above",ink,"middle",13)+
    dot(0,0,r,"none",steel,1.4)+line(0,0,r,0,blue,2)+dot(0,0,3.5,shadow,gold,1.7)+
    arrow(6,-33,-3,-34,green,1.8,6)+arrow(-6,33,3,34,green,1.8,6)+
    overhead(r,0,36),cx,cy);
}
export function mount(host,{initial}={}){
  const F=frame(host,{cls:"wx-view dme-triangle capin",heading:true,corners:{tl:"Distance to the antenna",tr:"100 kt GS"}});
  F.stage.style.aspectRatio="360 / 272";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 272",role:"img"},F.stage);
  svg.innerHTML=station();
  const g=s("g",{},svg);
  const legs=chips(F.ctrl,[["in","Toward"],["arc","Circle"],["out","Away"]],initial?.leg??"in",v=>{
    if(v==="arc"&&!distance.value)distance.set(1,false);
    draw();
  },{label:"Level flight path"});
  const distance=slider(F.ctrl,{label:"On chart",min:0,max:4,step:.1,value:initial?.distance??1,fmt:v=>v.toFixed(1)+" NM",oninput:v=>{
    if(!v&&legs.value==="arc")legs.set("in");
    draw();
  }});
  const height=slider(F.ctrl,{label:"Above antenna",min:.25,max:2,step:.25,value:initial?.height??1,fmt:feet,oninput:draw});
  function draw(){
    const n=distance.value,h=height.value,leg=legs.value,arc=leg==="arc",inbound=leg==="in";
    const {range,rate}=reading(n,h,leg);
    const x=x0+n*scale,y=y0-h*scale;
    const length=range.toFixed(2)+" NM";
    const lift=feet(h);
    const marks=path(`M${x0} ${y0}L${x} ${y}V${y0}Z`,"none",0,"#f8be5421")+
      line(x0,y0,x,y0,blue,2)+line(x,y,x,y0,metal,1.3,"4 3")+
      (n>=.2?path(`M${x-7} 161v-7h7`,metal):"")+
      many(Math.floor(n*2),j=>line(x0+(j+1)*scale/2,158,x0+(j+1)*scale/2,165,blue))+
      many(h*4,j=>line(x-3,y0-(j+1)*scale/4,x+3,y0-(j+1)*scale/4,metal))+
      line(x0,y0,x,y,gold,2.4)+dot(x0,y0,3.5,shadow,gold,1.7);
    const note=n?arc?"Constant range":inbound?"Closing":"Opening":"Overhead";
    // The rear view in a level circle banks toward the station. Still air.
    const bank=-Math.atan((kt*1852/3600)**2/(9.80665*n*1852))*180/Math.PI;
    // Scale down the enlarged symbol close to the antenna, especially
    // the low wing of the steepest turn. The reference point stays put.
    const marker=arc?tailView(x,y,bank,Math.min(.26,.44*range)):aircraft(x,y,87,0,!inbound);
    const insetLeft=arc&&x>=198,keyX=insetLeft?121:8;
    g.innerHTML=marks+marker+dot(x,y,2.6,shadow,gold,1.3)+
      group(line(0,0,15,0,gold,2.5)+label(20,5,"Slant range",gold,"start",12)+
        line(107,0,124,0,metal,1.4,"4 3")+label(129,5,"Height "+h.toFixed(2)+" NM",ink,"start",12),keyX,13)+
      (arc?orbit(insetLeft):arrow(x+(inbound?-8:8),y-16,x+(inbound?-39:39),y-16,green,1.6,5))+
      meter(62,"On chart",n.toFixed(1)+" NM",blue)+meter(180,"DME",length,gold)+meter(298,arc?"No change":note,rate+" kt",green);
    const desc=`${n.toFixed(1)} NM horizontally and ${lift} above the antenna. DME ${length}. ${note}, range changes at ${rate} kt.`;
    svg.setAttribute("aria-label",desc);
    for(const [k,value] of [[distance,n.toFixed(1)+" nautical miles"],[height,lift]])k.input.setAttribute("aria-valuetext",value);
    F.caption("100 kt across the ground",arc?"Circling · steady range":!n?"Directly over the antenna":note+" at "+rate+" kt");
    const why=!n?"The chart distance is zero. The whole measurement is height. At this instant the range stops shrinking and is about to grow.":
      arc?"Look at the turn from above. The airplane circles the station at a fixed radius and height. The gold line stays the same length, so DME can indicate zero speed while you fly at 100 kt.":
      "The gold line "+(inbound?"shrinks":"grows")+" more slowly than the horizontal distance changes. Move straight overhead, then try circling. Only a change in range registers as speed here.";
    F.explain(`<p>${why}</p><p class="assumptions">The triangle uses the same scale in both directions. Aircraft and antenna enlarged.${arc?" The inset shows direction only.":""} Real displays can smooth or suppress the speed.</p>`);
  }
  draw();
  return F;
}
