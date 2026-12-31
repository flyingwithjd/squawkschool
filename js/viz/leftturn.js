// Four separate causes, four controlled comparisons (PHAK 5). Positions
// and angles are exaggerated. No summing forces or prescribing a rudder input.
import {s} from "../core/util.js?v=352907c997";
import {frame,chips,slider,tween,traceControl} from "./base.js?v=352907c997";
import {gold,ink,dim,blue,bg,red,box,dot,path,poly,group,line,label,arrow,many,tick,rad} from "./plot.js?v=352907c997";
import {tailView,overhead,edge,steel,metal,shadow,ridges,aircraft,hangar,pine,halo} from "./drafting.js?v=352907c997";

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
// A clockwise helix as seen from the cockpit. In the overhead view
// the near portions cross to the right. Dim the far portions beneath
// the airplane, then follow the airflow into the left side of the fin.
const wash=[
  "M0 -68Q22 -60 22 -52",
  "C22 -42 -21 -32 -21 -20",
  "C-21 -9 20 1 20 12",
  "C20 24 -18 32 -18 44",
  "Q-18 51 -4 59"
];
function slipstream(airframe,ratio,length){
  const width=1.4+1.6*ratio;
  const below="M22 -52"+wash[1]+"M20 12"+wash[3];
  const above=wash[0]+"M-21 -20"+wash[2]+"M-18 44"+wash[4];
  return path(below,"#c8974e",width)+airframe+
    path(above,bg,width+2.4)+path(above,gold,width)+
    arrow(-13,53,-4,59,gold,1.7,5)+
    arrow(1,60,29+length,60,gold,2.4,7)+tick(0,59,4,gold)+
    `<g class="wash-flow"><path pathLength="100" d="${wash.join("")}"/><path pathLength="100" d="M1 60H${28+length}"/></g>`;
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
    airplane=slipstream(airplane,ratio,length);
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
// Look at the same propeller first from the cockpit, then from above.
// Gold marks the pitch input, blue the yaw tendency a quarter turn around.
function precession(pitch){
  const rate=pitch/10, direction=rate>0?"forward":"back";
  const blade=path("M-3 -5L-6 -42Q-4 -64 1 -66Q5 -67 5 -61L3 -6Z",metal,1.3,"#27425c")+
    line(-4,-58,5,-58,gold,3);
  const mark=(x,y,n,c)=>dot(x,y,13,bg,c,1.8)+label(x,y+5,n,c,"middle",15);
  const disk=dot(0,0,71,"#0a1726",edge,1.1)+
    many(36,i=>group(line(0,-71,0,i%9?-67:-63,steel,1.3),0,0,i*10))+
    group(blade,0,0,-35)+group(blade,0,0,145)+
    (rate?path("M0 0V-71A71 71 0 0 1 71 0Z","none",0,gold+"25")+
      line(0,0,0,-57,gold,1.5)+line(0,0,58,0,blue,1.5)+
      rotorTurns(0,0,69,13,75,gold)+label(30,-25,"90°",gold,"middle",15)+
      mark(0,-71,"12",gold)+mark(71,0,"3",blue):
      rotorTurns(0,0,69,13,75,dim))+
    dot(0,0,8,steel,metal,1.5)+dot(0,0,3,bg);
  const plane=path("M-7 -40Q0 -46 7 -40L9 -9 2 38 16 40Q20 44 18 48L2 47Q0 52 -2 47L-18 48Q-20 44 -16 40L-2 38 -9 -9Z",metal,1.4,"#253b52")+
    path("M-6 -32L0 -35 6 -32V-27H-6Z",steel,1,shadow)+
    path("M-62 -23Q-70 -23 -70 -15V-5L-11 -4 -6 -7H6L11 -4 70 -5V-15Q70 -23 62 -23Z",metal,1.4,"#253b52")+
    path("M-66 -10H-34V-5M66 -10H34V-5M-8 -23V-5M8 -23V-5M0 -6V47",steel,1)+
    line(-15,-44,15,-44,ink,2)+dot(0,-44,2.8,metal,bg)+
    (rate?arrow(15,-44,15,-44-Math.sign(rate)*(12+14*Math.abs(rate)),blue,2.3,5)+dot(15,-44,3.5,blue,bg):"");
  return line(184,12,184,232,edge)+
    label(92,23,rate?"Top moves "+direction:"Top steady",rate?gold:ink,"middle",14)+group(disk,92,126)+
    label(92,225,rate?"Right side "+direction:"Axis steady",rate?blue:dim,"middle",14)+
    label(272,23,"From above",ink,"middle",14)+
    line(272,41,272,194,steel,1.2,"5 4")+
    (rate?rotorTurns(272,131,83,0,-Math.sign(rate)*(10+19*Math.abs(rate)),blue):"")+
    group(plane,272,131,-23*rate)+
    label(272,225,rate?"Nose yaws "+(rate>0?"left":"right"):"No gyroscopic yaw",rate?blue:dim,"middle",14);
}

// AFH 9. Compare the same instant in two responses to adding power.
// The flight path cannot rotate as quickly as the fuselage. These
// angles are deliberately exaggerated, not attitude targets.
function trimComparison(chart){
  const x=158,y=98,end=300,pathY=t=>y+(t-x)*.079;
  chart.innerHTML=ridges(184,39)+
    many(28,i=>pine(13*i,183,.38+.16*Math.cos(i),edge,"#152938"))+
    hangar(305,183,.84)+hangar(277,183,.54)+
    box(0,183,360,12,"#273952","none",0)+
    many(10,i=>line(11+36*i,188,27+36*i,188,metal,1))+
    many(14,i=>halo(8+i*27,183,4,"#ffecbe"))+
    line(8,pathY(8),350,pathY(350),blue,1.7,"7 4")+
    path("M306 116L322 129",blue,1.3)+label(345,144,"Initial path",blue,"end",14)+
    label(16,24,"Power added",ink,"start",14);
  const marks=s("g",{},chart),plane=s("g",{},chart);
  plane.innerHTML=aircraft(x,y,192);
  return pressure=>{
    const angle=22-16*pressure,top=y-(end-x)*Math.tan(rad(angle));
    const color=pressure<.5?red:gold;
    plane.setAttribute("transform",`rotate(${-angle} ${x} ${y})`);
    marks.innerHTML=path(poly([[x,y],[end,top],[end,pathY(end)]])+"Z","none",0,color+"16")+
      line(x,y,end,top,color,1.9,"5 3")+line(end,top,end,pathY(end),color,1.3)+
      tick(end,top,3,color)+tick(end,pathY(end),3,blue)+
      label(345,24,"Nose",color,"end",14)+path(`M310 26L300 ${top-6}`,color,1.2)+
      label(180,225,pressure<.5?"Landing trim · nose rises":"Forward pressure limits the rise",color,"middle",15);
  };
}
export function mount(host,{initial,goAround=false}={}){
  const F=frame(host,{cls:"prop-effects principle capin",heading:true,corners:{tl:"Overhead",tr:"PHAK 5"}});
  const chart=s("svg",{viewBox:"0 0 360 245",class:"full",role:"img"},F.stage);
  let mode=initial?.mode??"slip";
  const motion=traceControl(F.stage,F.root.querySelector(".viz-heading"),"slipstream animation");
  F.on(motion.destroy);
  const modes=[["torque","Torque"],["slip","Slipstream"],["pf","P-factor"],["gyro","Precession"]];
  if(goAround)modes.unshift(["trim","Landing trim"]);
  const effects=chips(F.ctrl,modes,mode,v=>{mode=v;draw();},{label:"Power effects"});
  if(goAround)effects.el.classList.add("go-around");
  const power=slider(F.ctrl,{label:"Power",min:10,max:100,step:5,value:80,fmt:n=>n+"%",oninput:draw});
  const angle=slider(F.ctrl,{label:"Axis above airflow",min:0,max:15,value:initial?.angle??12,fmt:n=>n+"°",oninput:draw});
  const pitch=slider(F.ctrl,{label:"Tail motion",min:-10,max:10,value:initial?.pitch??6,
    fmt:n=>!n?"Steady":(n>0?"Rise":"Fall")+" · "+Math.abs(n)+"°/s",oninput:draw});
  let pressure=0,stop,showPitch;
  const compare=goAround?chips(F.ctrl,[["free","Pitch tendency"],["hold","Pilot input"]],"free",v=>{
    stop?.();
    const next=v==="hold"?1:0;
    explainTrim(next);
    stop=tween({p:pressure},{p:next},320,({p})=>{pressure=p;showPitch(p);});
  },{label:"Response to power"}):null;
  F.on(()=>stop?.());
  function explainTrim(held){
    const title=held?"Keep the pitch change under control":"The nose can rise too far";
    const why=held?
      "In this trainer the pilot applies enough forward pressure as power comes in to set the climb attitude. Check airspeed and the climb, then trim to relieve the pressure. Select Slipstream to investigate the yaw.":
      "The airplane is trimmed for a slow approach. Added power can raise the nose before the flight path follows. The angle of attack can increase quickly. Choose Pilot input to compare.";
    chart.setAttribute("aria-label",title+". Same power change and initial flight path. "+
      (held?"Forward pressure keeps the nose closer to the flight path.":"The nose swings far above the initial path."));
    F.explain(`<div aria-live="polite"><b>${title}</b><p>${why}</p></div><p class="assumptions">Two responses at the same instant. Pitch changes are exaggerated. Use your airplane’s go-around procedure.</p>`);
  }
  function draw(){
    stop?.();
    motion.toggle.hidden=mode!=="slip";
    const trim=mode==="trim";
    if(compare)compare.el.style.display=trim?"":"none";
    const gyro=mode==="gyro", pf=mode==="pf", roll=mode==="torque";
    const active=trim?null:gyro?pitch:pf?angle:power;
    for(const input of [power,angle,pitch]) {
      input.el.hidden=input!==active;
      input.el.style.display=input===active?"":"none";
      input.input.setAttribute("aria-valuetext",input.el.querySelector("output").textContent);
    }
    showPitch=null;
    F.corner("tr",trim?"AFH 9":"PHAK 5");
    if(trim){
      F.corner("tl","Go-around");
      pressure=compare.value==="hold"?1:0;
      showPitch=trimComparison(chart);
      showPitch(pressure);
      explainTrim(pressure);
      return;
    }
    const p=power.value, a=angle.value, v=pitch.value;
    const view=gyro?"Propeller · pilot view":roll?"From behind":"Overhead";
    const [title,description]=roll?torqueNote():gyro?
      [!v?"No change in pitch":v>0?"Tail rises, nose yaws left":"Tail drops, nose yaws right",
        !v?"With the propeller axis steady, there’s no gyroscopic yaw from pitch change. Try raising the tail, then lower it.":
        `As the tail ${v>0?"rises":"drops"}, the top of the propeller disc moves ${v>0?"forward":"back"}. Trace 90° clockwise from 12 to 3. Imagine ${v>0?"pushing the right side forward":"pulling the right side back"}. That turns the nose ${v>0?"left":"right"}. Move the tail faster and the yawing tendency gets stronger.`]:
      pf?[a?"The descending blade pulls harder":"P-factor fades with alignment",
        a?"At high power, tilting the shaft up into the oncoming airflow shifts thrust toward the pilot’s right. Imagine pulling the right wingtip forward. The nose swings left.":
        "Both blades meet the oncoming air at a similar angle. Thrust is centered. Switch to Slipstream to see why the airplane can still yaw."]:
      ["Airflow pushes the tail right","At low airspeed the propeller’s spiraling wash strikes the left side of the fin. Add power to make that sideways push stronger. The nose swings left."];
    F.corner("tl",view);
    chart.innerHTML=roll?torque(p):gyro?precession(v):topView(!pf,p,a);
    chart.setAttribute("aria-label",view+". "+title+". "+active.input.getAttribute("aria-valuetext")+"."+(gyro?" "+description:""));
    F.explain(`<div aria-live="polite"><b>${title}</b><p>${description}</p></div><p class="assumptions">${gyro?"Tailwheel example.":"Trainer at low airspeed."} Clockwise propeller as seen by the pilot. One effect at a time, exaggerated for clarity.</p>`);
  }
  draw();
  return F;
}
