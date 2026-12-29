// 172S NAV III POH §1, figure 1-1 and §7, Ground Control. A plan
// drawn on the ramp, at one scale throughout. These are illustrative
// constant-radius paths, never distances for maneuvering a real aircraft.
import {chips,slider} from "./base.js?v=f818a7bc6f";
import {weatherWindow} from "./weather-window.js?v=f818a7bc6f";
import {box,label,line,path,dot,group,many,rad,ink,blue,dim,gold,red} from "./plot.js?v=f818a7bc6f";
import {bracket,edge,shadow,steel,metal} from "./drafting.js?v=f818a7bc6f";

const scale=3.72,halfSpan=(36+1/12)/2*scale,wheelbase=65/12*scale;
// Position the tip just forward of the main axle. The nosewheel runs
// tangent to its own arc. The turn center lies on the main axle line.
const tipLead=3;
export function taxiPlan(right,braked,angle){
  const sign=right?1:-1;
  const steer=braked?30:10,radius=wheelbase/Math.tan(rad(steer));
  const px=right?98:160,py=207,cx=px+sign*radius;
  function station(deg,span,forward){
    const co=Math.cos(rad(deg)),si=Math.sin(rad(deg));
    return [cx+sign*(forward*si-(radius+span)*co),py-forward*co-(radius+span)*si];
  }
  function track(span,forward){
    const radiusPx=Math.hypot(radius+span,forward);
    const start=station(0,span,forward),at=station(angle,span,forward);
    const trace=a=>`M${start.join(" ")}A${radiusPx} ${radiusPx} 0 0 ${+right} ${station(a,span,forward).join(" ")}`;
    return {start,at,end:station(90,span,forward),radius:radiusPx/scale,done:trace(angle),plan:trace(90)};
  }
  return {steer,sign,cx,py,radius:radius/scale,axle:station(angle,0,0),tip:track(halfSpan,tipLead),nose:track(0,wheelbase)};
}
const ramp=box(5,5,248,278,"#0e1a29",edge,4)+bracket(5,5,248,278,11,steel)+
  many(8,i=>line(16+i*31,7,16+i*31,281,"#1c3044",1))+
  many(9,i=>line(6,20+i*31,252,20+i*31,"#1c3044",1))+
  many(4,i=>path(`M6 ${52+i*62}H252M${16+i*62} 6V282`,"#2a3e53",.9))+
  many(4,i=>many(4,j=>group(path("M-3 0H3M0 -3V3",edge,1),16+i*62,52+j*62)));
const paint=(d,fill="#203953",stroke=metal,w=1)=>path(d,stroke,w,fill);
// Plan view centered on the main axle. The wing is translucent so the
// braking wheel, its opposite number and the struts remain legible.
function planform(sign,steer,braked){
  const rim="#90aecb";
  const side=dir=>{
    const brake=braked&&dir===sign,cap=dir===-sign?gold:steel;
    return `<g transform="scale(${dir} 1)">`+
      paint("M5 6L6 -11H31L64 -9Q67 -9 67 -7V4Q67 6 64 6Z","#315577c7")+
      path("M7 1H65M7 -8H32L63 -6M8 3H30M31 1V6M62 1V6",steel,.85)+
      path("M62 -9L66 -8Q67 -7 67 -4V4L65 6H62Z",cap,1,cap+"57")+
      many(6,i=>line(35+i*4.5,2,35+i*4.5,5,edge,.75))+
      paint("M2 49L20 53Q21 53 21 56V62L2 63Z")+
      path("M3 58H20M16 58V62",steel,.9)+
      path("M5 1L15.8 0L24 -3",rim,1.4)+
      (brake?dot(15.8,0,6,"#ffad4240",gold,1):"")+
      box(13.9,-3.1,3.8,6.2,brake?gold:shadow,brake?gold:ink,1.7)+"</g>";
  };
  return paint("M-6 -17Q-6 -24 -3 -27L0 -31L3 -27Q6 -24 6 -17L7 4L6 14L2 58H-2L-6 14L-7 4Z")+
    paint("M-5 -11L-4 -15Q0 -17 4 -15L5 -11Z",shadow,steel)+
    paint("M-6 7L6 7L5 13Q0 17 -5 13Z",shadow,steel)+
    path("M0 54V19M-4 9L4 9M-10 -28H10",steel,1)+
    side(-1)+side(1)+box(-5.8,-11,11.6,17,"#2b465f",metal,1)+
    path("M-5 -7H5M0 37L2 58L0 67L-2 58Z",metal,.95,edge)+
    dot(0,-wheelbase,5.3,shadow,blue,1.3)+
    group(box(-1.8,-3.8,3.6,7.6,blue,ink,1.75),0,-wheelbase,sign*steer)+
    dot(-sign*halfSpan,-tipLead,3.35,gold,shadow,1.1);
}
function trace(t,c,dashes){
  return path(t.plan,shadow,4)+
    `<path d="${t.plan}" fill="none" stroke="${c}" stroke-opacity=".68" stroke-width="1.9" stroke-dasharray="${dashes}"/>`+
    path(t.done,c,2.1)+dot(...t.start,3,shadow,c,1.3)+dot(...t.end,3,shadow,c,1.4);
}
// The proposed light pole stays fixed relative to the starting position
// in both steering cases. Mirror the entire ramp for a left turn.
function drawing(state,braked,angle){
  const {cx,py,steer,sign,tip,nose,axle}=state;
  const right=sign>0;
  const [x,y]=taxiPlan(right,false,45).tip.at;
  const mark=group((!braked&&Math.abs(angle-45)<=3?dot(0,0,12,"#ffb37623",red,1.4):"")+dot(0,0,7,shadow,red,1.6)+path("M-3 -3L3 3M-3 3L3 -3",red,2),x,y);
  const where=right?16:242;
  const leader=path(`M${where} 31h${sign*25}L${x} ${y}`,red,1.1);
  const airplane=planform(sign,steer,braked);
  return ramp+leader+label(where,23,"Pole site",red,right?"start":"end",14)+
    trace(nose,blue,"2 3")+trace(tip,gold,"6 4")+
    line(cx,py,...axle,steel,1,"3 3")+
    dot(cx,py,4,shadow,steel,1)+group(path("M-6 0H6M0 -6V6",dim,1),cx,py)+
    group(airplane,...axle,angle*sign)+mark+
    gauges(steer,sign,braked);
}
function gauges(steer,sign,braked){
  const pedal=i=>{
    const active=i===sign,c=active?gold:steel;
    return group(box(-13,-15,26,31,shadow,c,4)+
      box(-10,-12,20,8,active&&braked?gold:edge,c,1.5)+
      box(-10,-2,20,15,active?"#674421":"#17283b",c,2)+
      many(3,k=>line(-7,1+4*k,7,1+4*k,c,1.1))+
      label(0,33,i>0?"R":"L",c,"middle",14),305+i*19,152,0,1);
  };
  return box(259,5,96,107,"#112135",edge,5)+
    label(307,24,"Nosewheel",ink,"middle",14)+
    path("M280 44Q307 23 334 44",steel,1)+
    many(7,i=>group(line(0,-30,0,i%3===0?-23:-26,dim,1),307,63,(i-3)*10))+
    line(307,34,307,86,steel,1,"2 2")+
    group(path("M-10 1H10",metal,3)+box(-6,-15,12,30,shadow,blue,5)+
      path("M-2 -13V13M2 -13V13",steel,.8)+path("M0 -16V-28M-3 -25L0 -28L3 -25",blue,1.8),307,63,sign*steer)+
    label(307,101,steer+"° "+(sign>0?"R":"L"),blue,"middle",16)+
    box(259,117,96,97,"#112135",edge,5)+pedal(-1)+pedal(1)+
    label(307,204,braked?(sign>0?"R brake":"L brake"):"No brake",braked?gold:dim,"middle",14)+
    box(259,219,96,64,shadow,edge,5)+
    line(266,239,282,239,gold,2)+dot(273,239,3,gold)+label(289,244,"Wingtip",ink,"start",14)+
    line(266,263,282,263,blue,2,"2 2")+dot(273,263,3,shadow,blue,1.5)+label(289,268,"Nose",ink,"start",14);
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"taxi-turn","Plan a taxi turn",288,"172S");
  const direction=chips(F.ctrl,[["left","Left turn"],["right","Right turn"]],initial?.direction??"right",render,{label:"Turn direction"});
  const technique=chips(F.ctrl,[["pedal","Pedal only"],["brake","Pedal + brake"]],initial?.technique??"pedal",render,{label:"Steering input"});
  const turn=slider(F.ctrl,{label:"Trace turn",min:0,max:90,value:initial?.angle??15,fmt:v=>v+"°",oninput:render});
  function render(){
    const right=direction.value==="right",braked=technique.value==="brake";
    const side=right?"right":"left",outside=right?"left":"right";
    const plan=taxiPlan(right,braked,turn.value);
    const alt="Overhead plan of a "+side+" turn at "+turn.value+" degrees. The nosewheel points "+plan.steer+" degrees "+side+". The "+outside+" wingtip "+(braked?"passes inside":"crosses")+" the proposed pole site.";
    const before=turn.value<42;
    draw(drawing(plan,braked,turn.value),alt,
      braked?"Even a tight turn needs wing room":before?"Which path crosses the mark?":"The "+outside+" wingtip crosses the pole site",
      braked?"At low speed, adding "+side+" toe brake slows the inside main wheel. The nosewheel can turn farther. Even at minimum radius, the outside tip sweeps about 27 feet from the center of the turn in this 172S.":
        before?"Trace the turn to 45°. The blue line follows the nosewheel. See where the gold line takes the "+outside+" wingtip.":
          "The wheels miss the proposed light pole. The "+outside+" wing reaches far beyond the wheel track and sweeps over the mark. Add inside brake to compare the paths.",
      "These paths illustrate the turn. If clearance is in doubt on the ramp, stop and check before moving.");
  }
  render();
  return F;
}
