// Four separate causes, four controlled comparisons (PHAK 5). Positions
// and angles are exaggerated. No summing forces or prescribing a rudder input.
import {s} from "../core/util.js?v=c7741bf882";
import {frame,chips,slider} from "./base.js?v=c7741bf882";
import {gold,ink,dim,blue,bg,dot,path,poly,group,line,label,arrow,many,tick,rad} from "./plot.js?v=c7741bf882";
import {tailView,overhead,edge,steel,metal,ridges} from "./drafting.js?v=c7741bf882";

const rotorTurns=(x,y,r,a,b,c)=>{
  const at=k=>[x+r*Math.sin(rad(k)),y-r*Math.cos(rad(k))];
  const pts=Array.from({length:41},(_,i)=>at(a+(b-a)*i/40));
  return path(poly(pts.slice(0,-1)),c,2.1)+arrow(...at(b+(a-b)*.09),...at(b),c,1.8,6);
};
function torque(power){
  const p=power/100, bank=-14*p;
  return ridges(204,38)+line(0,163,360,163,steel,1,"4 6")+
    label(180,23,"Propeller turns clockwise",blue,"middle",14)+
    line(14,124,346,124,edge,1.3,"6 4")+
    rotorTurns(180,127,75,-57,55,blue)+
    group(tailView(0,0,0,.93),180,132,bank)+
    rotorTurns(180,92,96,206+44*p,154-44*p,gold)+
    label(180,228,"Airframe rolls left",gold,"middle",15);
}
function torqueNote(){
  return ["Torque acts about the nose-to-tail axis","The engine twists the propeller clockwise. The opposite torque tends to lower the left wing. On the ground, the left tire can carry extra load and add drag on that side."];
}
function topView(slip,power,angle){
  const ratio=slip?power/100:angle/15;
  const yaw=-13*ratio;
  const length=24*ratio;
  const c=Math.cos(rad(yaw)), sYaw=Math.sin(rad(yaw));
  const tip=[180+c*(31+length)-sYaw*60,132+sYaw*(31+length)+c*60];
  // A top view with a separate cue for each force. Propeller spin is
  // defined from the cockpit, so the right blade is the descending one.
  let airplane=overhead(0,0,232)+line(-22,-66,22,-66,ink,2.3);
  if(slip) {
    airplane+=path("M0 -69C68 -35 -61 -29 0 4S-58 28 -5 59",gold,1+ratio*2)+
      arrow(-20,48,-4,59,gold,1.7,5)+
      arrow(1,60,29+length,60,gold,2.4,7)+tick(0,59,4,gold);
  }else{
    airplane+=arrow(-15,-69,-15,-97+length*.5,blue,2.4,6)+
      arrow(15,-69,15,-97-length*.5,gold,2.4,6)+
      dot(length*.47,-66,3.7,gold,bg,1.1);
  }
  return line(180,15,180,216,steel,1,"4 6")+
    (ratio?rotorTurns(180,132,96,-30,-40-21*ratio,gold):"")+
    group(airplane,180,132,yaw)+
    (slip?label(17,24,"Nose left",gold,"start",15)+
      label(344,210,"Tail right",gold,"end",15)+
      line(...tip,271,194,steel)+label(180,235,"Slipstream pushes the fin",ink,"middle",14):
      label(18,24,"Rising",blue,"start",14)+label(342,24,"Descending",gold,"end",14)+
      label(180,233,angle?"More thrust on the right":"Thrust balanced",gold,"middle",14));
}
function precession(pitch){
  const forward=pitch>0, rate=Math.abs(pitch)/10;
  const mark=(x,y,c,away)=>dot(x,y,11,bg,c,1.6)+(away?
    path(`M${x-4} ${y-4}l8 8m0 -8l-8 8`,c,2):dot(x,y,3.7,c));
  const dir=pitch>0?"left":pitch<0?"right":"";
  const blade=path("M-3 -5L-6 -42Q-4 -64 1 -66Q5 -67 5 -61L3 -6Z",metal,1.3,"#27425c")+
    line(-4,-58,5,-58,gold,3);
  return dot(180,126,72,"#0a1726",edge,1.1)+
    many(36,i=>group(line(0,-71,0,i%9?-67:-63,steel,1.3),180,126,i*10))+
    group(blade,180,126,-35)+group(blade,180,126,145)+
    dot(180,126,8,steel,metal,1.5)+dot(180,126,3,bg)+
    rotorTurns(180,126,84,10,79,blue)+
    label(247,61,"90°",blue,"middle",14)+
    label(180,21,!pitch?"Axis steady":forward?"Top moves forward":"Top moves back",ink,"middle",14)+
    (pitch?mark(180,54,ink,forward)+mark(252,126,gold,forward)+
      label(274,125,forward?"Forward":"Back",gold,"start",14)+
      arrow(73,131,73-Math.sign(pitch)*(15+34*rate),131,gold,2.4,6):"")+
    label(180,227,pitch?`Nose yaws ${dir}`:"No gyroscopic yaw",gold,"middle",15);
}


export function mount(host,{initial}={}){
  const F=frame(host,{cls:"prop-effects principle capin",heading:true,corners:{tl:"Overhead",tr:"PHAK 5"}});
  const chart=s("svg",{viewBox:"0 0 360 245",class:"full",role:"img"},F.stage);
  let mode=initial?.mode??"slip";
  chips(F.ctrl,[["torque","Torque"],["slip","Slipstream"],["pf","P-factor"],["gyro","Precession"]],mode,v=>{mode=v;draw();},{label:"Propeller effect"});
  const power=slider(F.ctrl,{label:"Power",min:10,max:100,step:5,value:80,fmt:n=>n+"%",oninput:draw});
  const angle=slider(F.ctrl,{label:"Axis above airflow",min:0,max:15,value:12,fmt:n=>n+"°",oninput:draw});
  const pitch=slider(F.ctrl,{label:"Tail motion",min:-10,max:10,value:6,
    fmt:n=>!n?"Steady":(n>0?"Rise":"Fall")+" · "+Math.abs(n)+"°/s",oninput:draw});
  function draw(){
    const gyro=mode==="gyro", pf=mode==="pf", roll=mode==="torque";
    const active=gyro?pitch:pf?angle:power;
    for(const input of [power,angle,pitch]) {
      input.el.hidden=input!==active;
      input.el.style.display=input===active?"":"none";
      input.input.setAttribute("aria-valuetext",input.el.querySelector("output").textContent);
    }
    const p=power.value, a=angle.value, v=pitch.value;
    const view=gyro?"Propeller from cockpit":roll?"From behind":"Overhead";
    const [title,description]=roll?torqueNote():gyro?
      [!v?"No change in pitch":v>0?"Tail rises, nose yaws left":"Tail drops, nose yaws right",
        !v?"With the propeller axis steady, there’s no gyroscopic yaw from pitch change. Try raising the tail, then lower it.":
        `The spinning disc responds 90° around its rim. With clockwise rotation, the response to moving the top ${v>0?"forward":"back"} appears on the right. Faster pitch changes produce a larger moment. A cross points away from you and a dot points toward you.`]:
      pf?[a?"The descending blade pulls harder":"P-factor fades with alignment",
        a?"At high power, tilting the shaft up into the oncoming airflow shifts thrust toward the pilot’s right. Imagine pulling the right wingtip forward. The nose swings left.":
        "Both blades meet the oncoming air at a similar angle. Thrust is centered. Switch to Slipstream to see why the airplane can still yaw."]:
      ["Airflow pushes the tail right","At low airspeed the propeller’s spiraling wash strikes the left side of the fin. Add power to make that sideways push stronger. The nose swings left."];
    F.corner("tl",view);
    chart.innerHTML=roll?torque(p):gyro?precession(v):topView(!pf,p,a);
    chart.setAttribute("aria-label",view+". "+title+". "+active.input.getAttribute("aria-valuetext")+".");
    F.explain(`<div aria-live="polite"><b>${title}</b><p>${description}</p></div><p class="assumptions">${gyro?"Tailwheel example.":"Trainer at low airspeed."} Clockwise propeller as seen by the pilot. One effect at a time, exaggerated for clarity.</p>`);
  }
  draw();
  return F;
}
