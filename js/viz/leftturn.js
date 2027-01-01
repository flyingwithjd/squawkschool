// Four separate causes, four controlled comparisons (PHAK 5). Positions
// and angles are exaggerated. No summing forces or prescribing a rudder input.
import {s} from "../core/util.js?v=026efb1c50";
import {frame,chips,slider,tween,traceControl} from "./base.js?v=026efb1c50";
import {gold,ink,dim,blue,bg,red,box,dot,path,poly,group,line,label,arrow,many,tick,rad} from "./plot.js?v=026efb1c50";
import {tailView,overhead,edge,steel,metal,shadow,ridges,aircraft,hangar,pine,halo} from "./drafting.js?v=026efb1c50";
import {flightView,projector,skyhawk,airframe} from "./flight-view.js?v=026efb1c50";
import {stroke,mark,note,pointer} from "./flight-ink.js?v=026efb1c50";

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

// Camera-independent cues. The propeller clock stays in the pilot’s frame
// even when the student orbits around to the nose.
const action="#ffce5c", result="#8bd4ff", pale="#eff4fc";
function spot(c,pt,r,fill,edge=bg){
  mark(c,pt,r+.7,edge);mark(c,pt,r-.7,fill);
}
function vector(c,points,color,width=2.5){
  const end=points.at(-1),prev=points.at(-2);
  // A vector pointing at the camera projects to a dot.
  if(points.length===2 && Math.hypot(end[0]-prev[0],end[1]-prev[1])<9){
    spot(c,end,3.2,color);return;
  }
  stroke(c,points,bg,width+2.6);pointer(c,prev,end,bg,10);
  stroke(c,points,color,width);pointer(c,prev,end,color,8);
}
const arcPoints=(at,from,to)=>Array.from({length:25},(_,i)=>at(from+(to-from)*i/24));
const rim=(p,r,x=7.83)=>a=>p(x,r*Math.cos(rad(a)),r*Math.sin(rad(a)));

function pilotDisc(c,spin,gyro,value){
  const x=78,y=118,r=56;
  const at=(deg,radius=r)=>[x+radius*Math.sin(rad(deg)),y-radius*Math.cos(rad(deg))];
  const pos=deg=>at(deg,r+5);
  note(c,x,19,"Pilot’s view",pale,14);
  spot(c,[x,y],r,"#102235","#6787a3");
  const amount=gyro?0:value/15;
  if(amount){
    stroke(c,arcPoints(n=>at(n),0,180),action,1.5,action+Math.round(15+amount*61).toString(16).padStart(2,"0"));
  }
  for(let n=0;n<360;n+=10)stroke(c,[at(n),at(n,r-(n%30?3:6))],"#66859e",1);
  // Each blade changes sides twice a revolution. Load belongs to the
  // descending HALF of the disc, never permanently to a single blade.
  for(const n of [spin,spin+180]){
    const color=amount&&Math.sin(rad(n))>.001?action:pale;
    c.save();c.translate(x,y);c.rotate(rad(n));
    const outline=[[2,0],[5,-24],[4,-45],[2,-50],[-2,-49],[-5,-33],[-2,0],[2,0]];
    stroke(c,outline,color,1.3,color+"7a");
    stroke(c,[[-3,-43],[3,-43]],color,3);
    c.restore();
  }
  spot(c,[x,y],8,"#253c54",pale);spot(c,[x,y],2.5,pale);
  if(gyro){
    vector(c,arcPoints(pos,13,77),value?action:dim);
    for(const [n,text,color] of [[0,"12",action],[90,"3",result]]){
      const pt=pos(n);
      spot(c,pt,11,bg,value?color:dim);
      note(c,...pt,text,value?color:dim,12);
    }
    note(c,132,62,"90°",value?action:dim,13);
    note(c,x,199,value?"12 · Top "+(value>0?"forward":"back"):"12 · Top steady",value?action:dim,13);
    note(c,x,220,value?"3 · Right "+(value>0?"forward":"back"):"3 · No push",value?result:dim,13);
  }else{
    vector(c,arcPoints(pos,-113,-67),pale,2);
    vector(c,arcPoints(pos,67,113),amount?action:pale,2+amount);
    note(c,42,196,"Rising",pale,12);
    note(c,115,196,"Descending",amount?action:pale,12);
    // Bar length compares the average thrust on each side.
    for(const side of [-1,1]){
      const mid=x+side*36,w=37+side*amount*21;
      stroke(c,[[mid-29,211],[mid+29,211]],"#294259",6);
      stroke(c,[[mid-w/2,211],[mid+w/2,211]],amount&&side>0?action:pale,6);
    }
    note(c,x,232,amount?"More thrust right":"Equal thrust",amount?action:pale,13);
  }
}

// A streamline crosses the top from left to right as seen from the
// cockpit. Split at each depth crossing so the far arcs pass BEHIND
// the fuselage. The last arc arrives at the left face of the fin.
function helix(c,p,t,power){
  const stream=s=>{
    const x=7.83-25.1*s,r=3.12+.65*Math.sin(Math.PI*s),a=rad(720*s);
    const point=p(x,r*Math.cos(a),r*Math.sin(a));
    return {point,near:point[2]>=p(x,0,0)[2]};
  };
  const runs=[];
  for(let i=0;i<=144;i++){
    const {point,near}=stream(i/144);
    const last=runs.at(-1);
    if(last?.near!==near)runs.push({near,pts:last?[last.pts.at(-1)]:[]});
    runs.at(-1).pts.push(point);
  }
  return front=>{
    if(front){
      // A faint dashed trace connects the arcs hidden by the aircraft.
      for(const {near,pts} of runs)if(!near)stroke(c,pts,"#ffd98b85",1.4,null,[3,3]);
    }
    for(const {near,pts} of runs){
      if(near!==front)continue;
      stroke(c,pts,near?bg:"#252e35",4+power*3);
      stroke(c,pts,near?action:"#b39258",1.6+power*2);
    }
    for(let i=0;i<5;i++){
      const s=(i+t*3)/5%1;
      const {point,near}=stream(s);
      if(near===front)spot(c,point,2+power,near?"#fff8d6":action,near?action:"#a0804a");
    }
    if(front){
      for(const s of [.37,.86]){
        const {point,near}=stream(s);
        if(near)vector(c,[stream(s-.035).point,point],action,2.1);
      }
      const fin=stream(1).point;
      vector(c,[fin,p(-17.27,3.12,3+5*power)],result);
      spot(c,fin,4,action);
    }
  };
}

// Fit both ends of the maneuver at once so that the camera stays still
// during playback. The small left panel in two modes is the pilot's disc.
function propCamera(az,el,split,start,end){
  const project=projector(az,el,1,0,0),pts=[];
  for(const pose of [start,end]){
    const p=airframe(project,pose);
    pts.push(p(-18.78,4.7,0)); // Top aft corner of the rudder.
    for(const s of [-1,1])pts.push(
      p(-3,2,s*18),p(2,2,s*18),p(-19,0,s*6),p(-18,4,s*8),
      p(8,5,s*5),p(8,-5,s*5),p(-1,-4,s*4),
      p(14,1,s*3),p(-18,-4,s*3));
  }
  const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]);
  const l=Math.min(...xs),r=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  const scale=Math.min((split?178:314)/(r-l),182/(bottom-top),split?7.3:10);
  return projector(az,el,scale,(split?256:180)-scale*(l+r)/2,125-scale*(top+bottom)/2);
}
function propScene(c,{az,el,t},mode,power,angle,pitch){
  const gyro=mode==="gyro",pf=mode==="pf",roll=mode==="torque",slip=mode==="slip";
  const split=pf||gyro,rate=gyro?pitch/10:pf?angle/15:power/100;
  const spin=720*t;
  const poseAt=f=>({
    bank:roll?-17*rate*f:0,yaw:roll?0:-15*rate*f,
    pitch:pf?angle:gyro?7-14*rate*(f-.5):0,
    tailwheel:gyro,prop:spin,accent:slip?"fin":"prop"
  });
  const project=propCamera(az,el,split,poseAt(0),poseAt(1));
  const pose=poseAt(slip||pf ? 1 : t);
  const p=airframe(project,pose);
  c.save();c.lineCap="round";c.lineJoin="round";
  if(split){
    stroke(c,[[155,12],[155,238]],"#36506a",1);
    pilotDisc(c,spin,gyro,gyro?pitch:angle);
  }
  const axis=pf?airframe(project,{yaw:pose.yaw}):project;
  const reference=roll?[axis(-.3,2.6,-18),axis(-.3,2.6,18)]:[axis(-19,0,0),axis(13,0,0)];
  stroke(c,reference,dim,1.3,null,[4,4]);
  const flow=slip?helix(c,p,t,rate):null;
  flow?.(false);
  skyhawk(c,project,pose);
  flow?.(true);
  if(slip){
    vector(c,[p(10,0,0),p(10,0,-3-4*rate)],result);
    note(c,180,19,"Tail right  ·  Nose left",result,15);
    note(c,180,232,"Wash hits the left side of the fin",action,15);
  }else if(roll){
    // Trace the spinning tips even when the wing hides part of the prop.
    const disc=rim(p,3.15);
    stroke(c,arcPoints(disc,0,360),"#ffce5c99",1,"#ffce5c10");
    stroke(c,[disc(spin),disc(spin+180)],action,2);
    spot(c,p(7.83,0,0),2.6,action);
    // Edge-on, use the SAME side of the prop and fuselage so the
    // two moments still project in opposite directions.
    const d=p(0,0,0)[2];
    const edge=Math.abs(p(1,0,0)[2]-d)<.4;
    const face=edge?Math.atan2(p(0,0,1)[2]-d,p(0,1,0)[2]-d)*180/Math.PI:0;
    const reaction=edge?face:180;
    const sweep=32+30*rate;
    vector(c,arcPoints(rim(p,5),face-sweep,face+sweep),action);
    vector(c,arcPoints(rim(p,7,-3),reaction+.75*sweep,reaction-.75*sweep),result);
    // In the rear view measure the roll at the tips, where the change
    // is largest. Keep the level reference fixed as the power changes.
    if(Math.abs(az-180)<12&&Math.abs(el)<60){
      for(const side of [-1,1]){
        const [tx,ty]=p(-.3,2.6,side*18), [lx,ly]=axis(-.3,2.6,side*18);
        const x=lx+side*11;
        stroke(c,[[lx,ly],[x,ly]],dim,1.25);
        if(Math.abs(ty-ly)>6){
          stroke(c,[[x,ly],[x,ty]],result,1.8);
          pointer(c,[x,ly],[x,ty],result,5);
          stroke(c,[[tx,ty],[x,ty]],result,1);
        }
      }
    }
    note(c,180,19,"Prop turns clockwise for the pilot",action,15);
    note(c,180,232,"Airframe rolls left",result,15);
  }else if(pf){
    // In profile the thrust arrows overlap. Show the airflow against the
    // shaft angle instead. Compare the two thrust vectors from above.
    const sideView=Math.abs(Math.sin(rad(az))*Math.cos(rad(el)))>.96;
    if(sideView){
      const dir=Math.sign(Math.sin(rad(az)));
      vector(c,[[256+dir*54,177],[256-dir*54,177]],pale,1.8);
      note(c,256,196,"Oncoming air",pale,13);
      stroke(c,[p(-5,0,0),p(13,0,0)],action,1.7);
      stroke(c,[p(7.83,-3.15,0),p(7.83,3.15,0)],action,1.6);
    }else for(const side of [-1,1]){
      const color=rate&&side>0?action:pale;
      vector(c,[p(7.83,0,side*2.6),p(12.8+side*rate*2,0,side*2.6)],color,1.9+side*rate*.7);
    }
    note(c,256,19,angle?"Axis up "+angle+"°":"Axis aligned",action,14);
    note(c,256,232,angle?"Nose yaws left":"No P-factor yaw",result,14);
  }else if(gyro){
    if(rate){
      const step=Math.sign(rate)*(3+3*Math.abs(rate));
      vector(c,[p(-17,0,0),p(-17,step,0)],action);
      for(const [y,z,color] of [[3,0,action],[0,3,result]]){
        const origin=p(7.83,y,z);
        vector(c,[origin,p(7.83+step,y,z)],color,2);
        spot(c,origin,2.6,color);
      }
    }
    note(c,256,19,rate?rate>0?"Tail rises":"Tail drops":"Tail steady",action,14);
    note(c,256,232,rate?"Nose yaws "+(rate>0?"left":"right"):"No gyroscopic yaw",result,14);
  }
  c.restore();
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
  const effects=chips(F.ctrl,modes,mode,v=>{
    const changed=v!==mode;
    mode=v;
    if(changed)chooseView();
    draw();
  },{label:"Power effects"});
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
  function heading(active){
    const title=mode==="gyro"?"Tailwheel":modes.find(([key])=>key===mode)?.[1];
    F.corner("tl",mode==="trim"?"Go-around":active?"3D · "+title:
      mode==="gyro"?"Propeller · pilot view":mode==="torque"?"From behind":"Overhead");
  }
  const rear=["Rear",180,43];
  const V=flightView(F,{
    diagram:chart,views:[["Quarter",236,22],rear,["Above",180,90],["Side",90,0]],
    duration:5,start:.63,onView:heading,
    render(c,frame){propScene(c,frame,mode,power.value,angle.value,pitch.value);}
  });
  function chooseView(){
    rear[2]=mode==="torque"?34:43;
    V.show(mode!=="trim");
    if(V.active){
      V.select(mode==="torque"?1:mode==="pf"?3:mode==="slip"&&goAround?2:0);
      V.restart();
    }
  }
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
    heading(V.active);
    if(trim){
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
        `The top of the disc moves ${v>0?"forward":"back"}. Trace 90° clockwise from 12 to 3. The effect is like ${v>0?"pushing the right side forward":"pulling the right side back"}. A faster pitch change increases the yawing moment.`]:
      pf?[a?"The descending blade pulls harder":"P-factor fades with alignment",
        a?"With the shaft tilted up, the descending blade on the pilot’s right produces more thrust. That side pulls ahead and the nose yaws left. Set the angle to 0° to compare.":
        "Both blades meet the oncoming air at a similar angle. Thrust is centered. Switch to Slipstream to see why the airplane can still yaw."]:
      ["Airflow pushes the tail right","At low airspeed the propeller’s spiraling wash strikes the left side of the fin. Add power to make that sideways push stronger. The nose swings left."];
    chart.innerHTML=roll?torque(p):gyro?precession(v):topView(!pf,p,a);
    chart.setAttribute("aria-label",view+". "+title+". "+active.input.getAttribute("aria-valuetext")+"."+(gyro?" "+description:""));
    const control=active.input.getAttribute("aria-label")+" "+active.input.getAttribute("aria-valuetext");
    V.draw(`${gyro?"Tailwheel example. ":""}${title}. ${control}. ${description}`);
    F.explain(`<div aria-live="polite"><b>${title}</b><p>${description}</p></div><p class="assumptions">${gyro?"Tailwheel example.":pf?"Trainer at high power.":"Trainer at low airspeed."} Clockwise propeller as seen by the pilot. One effect at a time, slowed and exaggerated.</p>`);
  }
  chooseView();
  draw();
  return F;
}
