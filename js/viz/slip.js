// The 3D view and the diagram share one approach. Crab uses 65 KTAS
// and the crosswind component. Angles and distances are schematic.
import {frame,chips,slider,svg} from "./base.js?v=9342e66129";
import {s,h} from "../core/util.js?v=9342e66129";
import {tailView,mainTireOffset,aircraft,overhead,hangar,ridges,pine,halo,metal,steel,edge,shadow} from "./drafting.js?v=9342e66129";
import {arrow,path,line,blue,gold,dim,dot,group,label,ink,many,green,box,rad} from "./plot.js?v=9342e66129";
import {windField} from "./windfield.js?v=9342e66129";
import {shortFinal} from "./runway-view.js?v=9342e66129";
import {paintNumber} from "./number-paint.js?v=9342e66129";
import {flightView,projector,skyhawk,airframe,worldPoint} from "./flight-view.js?v=9342e66129";
import {windTriangle,runway,bearing,circle} from "./wind-math.js?v=9342e66129";

const offset=n=>n>0?"Right":n<0?"Left":"";
export function approach(mode,kt){
  const wing=mode==="crab"?0:mode==="fwd"?(Math.sign(kt)||1):Math.sign(kt);
  const bank=wing*(mode==="fwd"?15:Math.abs(kt)*.77);
  const heading=mode==="crab"?windTriangle(0,90,kt,65).correction:
    mode==="fwd"?-wing*24:0;
  return {wing,bank,heading,rudder:wing?-wing:0};
}

function skyline(number){
  const {surface,project}=shortFinal(180,88,172,163,880,number);
  return box(0,0,360,138,"#101e31","none",0)+ridges(88,37)+
    box(0,88,360,50,"#102432","none",0)+line(0,88,360,88,edge)+
    many(10,i=>line(...project((i-4.5)*60,12000),...project((i-4.5)*60,600),"#203744",.9))+
    many(7,i=>line(...project(-950,730+i*510),...project(950,730+i*510),"#294451",.85))+
    many(17,i=>pine(6+i*6.5,95+i%4,.31+(i%5)*.068))+
    hangar(254,104,.76)+hangar(279,103,.81)+
    surface;
}

function plan(number="36"){
  return box(0,138,360,181,shadow,"none",0)+line(0,138,360,138,edge)+line(179,138,179,319,edge)+
    box(68,139,42,51,"#293c53",steel,0)+
    line(89,139,89,147,ink,2)+paintNumber(number,89,173,0,.35,ink)+
    many(8,i=>line(76+(i+(i>=4?1:0))*3.25,178,76+(i+(i>=4?1:0))*3.25,187,ink,2))+
    line(89,192,89,315,blue,2,"5 4")+label(10,162,"TOP",dim,"start",14)+
    label(9,309,"Track",blue,"start",14)+line(55,304,84,304,blue,1.25)+
    label(192,162,"PROFILE",dim,"start",14)+
    line(191,287,355,287,steel,1.3)+box(294,282,66,5,metal,"none",0)+
    many(4,i=>pine(214+i*14,287,.53+.24*(i%3)))+
    line(194,222,325,281,steel,1.5,"5 4");
}

// The dashed track stays on the extended centerline. Draw the heading
// from just ahead of the prop so even a small crab angle is legible.
function noseGuide(heading){
  const angle=rad(heading), left=heading<0, color=heading?gold:green;
  const px=89+Math.sin(angle)*59, py=264-Math.cos(angle)*59;
  return group(arrow(0,-37,0,-68,color,2.6,7),89,264,heading)+
    line(left?48:130,204,px+(left?-5:5),py,color,1.2)+
    label(left?9:169,209,"Nose",color,left?"start":"end",14);
}

// Keep the rear view tied to the calculated component. A runway outside
// the brief leads back to choosing a runway, never to an extreme bank cue.
function windCheck(conditions){
  const {course,from,kt,personal}=conditions;
  const {head,cross}=windTriangle(course,from,kt,65);
  const tooMuch=Math.abs(cross)>personal+1e-8, tail=head<0;
  const show=n=>Math.round(Math.abs(n)*10)/10+" kt";
  const key=runway(course);
  const bars=(x,y,name,value,color)=>label(x,y,name,dim,"start",15)+
    label(327,y,show(value),color,"end",16)+box(x,y+11,296,9,"#273c53")+
    box(x,y+11,296*Math.abs(value)/30,9,color);
  const warning="#ff9d83";
  const issue=tooMuch?"Crosswind above limit":"Tailwind on this end";
  const advice=tooMuch?
    "Both ends exceed the crosswind limit. Reversing the runway changes the side but leaves the magnitude unchanged. Look for a better runway or change the plan.":
    "This exercise excludes a tailwind. Compare the opposite end in Wind, or try a different wind here.";
  return {key,kt:cross,tail,tooMuch,issue,advice,show,head,personal,
    diagram:()=>box(0,0,360,319,shadow,"none",0)+
      box(12,10,336,80,"#1c2839",edge,8)+
      label(180,39,"RWY "+key+"   ·   Wind "+bearing(from)+" at "+kt+" kt",ink)+
      label(180,70,issue,warning,"middle",19)+
      bars(31,123,"Crosswind"+(cross?" from "+offset(cross).toLowerCase():""),cross,tooMuch?warning:blue)+
      line(31+296*personal/30,129,31+296*personal/30,150,ink,2)+
      label(31+296*personal/30,169,personal+" kt limit",dim,"middle",14)+
      bars(31,213,tail?"Tailwind":"Headwind",head,tail?warning:blue)+
      label(180,278,"Briefed for this exercise",dim)+
      label(180,301,"No tailwind · "+personal+" kt across",ink)};
}
// The view follows the aircraft. Ground travel and height are schematic.
// Only the wing-low sequence continues to contact. Use the same wheel
// locations as the airframe so pitch and bank never bury a tire.
export function finalPose(mode,kt,t){
  const {wing,bank,heading,rudder}=approach(mode,kt);
  const side=mode==="side",fwd=mode==="fwd";
  const flare=side?Math.max(0,(t-.52)/.48):0;
  const pitch=fwd?-5:1+5*flare*flare*(3-2*flare);
  // As speed falls in the roundout, show increasing correction into wind.
  const pose={yaw:heading,pitch,bank,aileron:bank*(1.1+.45*flare),rudder:rudder*Math.abs(bank)*1.5,
    elevator:flare*9,prop:360*13*t};
  const contact=-worldPoint(pose,-1,-4,4*(wing||1))[1];
  const clearance=side?5*(1-t)**1.4:fwd?7+8*(1-t):4+4*(1-t);
  pose.y=contact+clearance;
  return pose;
}

const trackColor="#8bd4ff",noseColor="#ffce5c",white="#eff4fc";
function stroke(ctx,a,b,color,width=1){
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
function vector(ctx,a,b,color,width=2){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),r=width*3.5;
  stroke(ctx,a,b,color,width);
  for(const side of [-1,1]){
    const d=angle+side*.52;
    stroke(ctx,b,[b[0]-r*Math.cos(d),b[1]-r*Math.sin(d)],color,width);
  }
}
function caption(ctx,x,y,text,color=white,align="center",size=13){
  ctx.font="600 "+size+"px system-ui, sans-serif";
  ctx.textAlign=align;ctx.textBaseline="middle";
  ctx.strokeStyle="#0a172a";ctx.lineWidth=3.4;ctx.strokeText(text,x,y);
  ctx.fillStyle=color;ctx.fillText(text,x,y);
}
function brief(ctx,check){
  caption(ctx,180,36,check.issue,"#ff9d83","center",18);
  const bar=(y,label,value,color)=>{
    caption(ctx,30,y,label,white,"left",15);
    caption(ctx,330,y,check.show(value),color,"right",15);
    ctx.fillStyle="#304461";ctx.fillRect(30,y+14,300,8);
    ctx.fillStyle=color;ctx.fillRect(30,y+14,10*Math.abs(value),8);
  };
  bar(84,"Crosswind"+(check.kt?" from "+offset(check.kt).toLowerCase():""),check.kt,check.tooMuch?"#ff9d83":trackColor);
  const x=30+10*check.personal;
  stroke(ctx,[x,93],[x,111],white,2);
  caption(ctx,x,125,check.personal+" kt limit");
  bar(157,check.tail?"Tailwind":"Headwind",check.head,check.tail?"#ff9d83":trackColor);
  caption(ctx,180,217,"Briefed limit · No tailwind · "+check.personal+" kt across");
}
function pavement(ctx,p,mode,t,pose){
  const ground=(x,z)=>p(x,0,z);
  function slab(start,end,left,right,tone){
    ctx.fillStyle=tone;ctx.beginPath();
    for(const [x,z] of [[start,left],[start,right],[end,right],[end,left]]){
      const [u,v]=ground(x,z);ctx.lineTo(u,v);
    }
    ctx.closePath();ctx.fill();
  }
  const threshold=mode==="fwd"?32-52*t:(mode==="side"?-8:25)-90*t;
  slab(threshold,310,-20,20,"#243951");
  for(const side of [-1,1]){
    stroke(ctx,ground(threshold,side*19),ground(310,side*19),"#9cb1c7",1.8);
    for(let i=0;i<4;i++)slab(threshold+1,threshold+9,side*(1.6+i*4),side*(3.7+i*4),"#8196ae");
    for(let i=threshold;i<300;i+=16){
      const [x,y]=ground(i,side*20.5);
      ctx.fillStyle="#b4d1ee";ctx.fillRect(x-1.2,y-1.2,2.4,2.4);
    }
  }
  for(let i=threshold+13;i<300;i+=19)slab(i,i+11,-.32,.32,"#9bb1c899");
  // A projected shadow makes the gap between each tire and the surface
  // visible in the last few frames, even with a shallow viewing angle.
  const shadow=airframe((x,y,z)=>ground(x,z),pose);
  ctx.fillStyle="#091527b3";ctx.beginPath();
  for(const sign of [-1,1]){
    for(const [x,z] of [[7,0],[7,1],[2,2],[2,17],[1,18],[-2.5,18],[-3,2],[-14,.6],
      [-15,5.5],[-18,5.5],[-18,0]]){
      const [u,v]=shadow(x,0,z*sign);ctx.lineTo(u,v);
    }
    ctx.closePath();
  }
  ctx.fill();
  for(const sign of [-1,1]){
    const [x,,z]=worldPoint(pose,-1,-4,4*sign);
    stroke(ctx,ground(x-.65,z),ground(x+.65,z),"#040d1f",3);
  }
  ctx.setLineDash([6,5]);
  stroke(ctx,ground(-310,0),ground(310,0),trackColor,1.9);
  ctx.setLineDash([]);
}

// The arrows depict the crosswind component, so they run across the
// runway and turn with the camera. Hide them when viewed end-on.
function crossflow(ctx,p,kt,t,height){
  if(!kt)return;
  const [a,b]=p(0,height,0),[u,v]=p(0,height,-Math.sign(kt));
  const d=Math.hypot(u-a,v-b);
  if(d<1.7)return;
  const dx=(u-a)/d,dy=(v-b)/d;
  ctx.save();
  for(let i=-8;i<=8;i++){
    const along=((10+i*.382+t*Math.abs(kt)*d/65)%1-.5)*420;
    const x=180+along*dx-i*24*dy,y=125+along*dy+i*24*dx;
    if(y<35||y>215)continue;
    ctx.globalAlpha=.64*Math.min(d/4,1);
    vector(ctx,[x-2.9*d*dx,y-2.9*d*dy],[x,y],"#f6bb65",1.25);
  }
  ctx.restore();
}

// Allow for the far wing rising in a bank and for the heading arrow
// projecting past the nose. Keep the two lines of labels clear.
function camera(az,el,pose,overhead){
  // At low elevations use a long lens to show depth along the runway.
  // Ease into a plan projection overhead for heading/track comparisons.
  const project=projector(az,el,1,0,0);
  const perspective=(1-Math.abs(Math.sin(rad(el))))**2/115;
  const unit=(x,y,z=0)=>{
    const [u,v,d]=project(x,y,z),k=1/Math.max(.04,1-perspective*d);
    return [u*k,v*k,d];
  };
  const at=airframe(unit,{...pose,y:0});
  const points=[at(-18,4.7),at(8,3.2),at(8,-3.2)];
  for(const s of [-1,1]){
    points.push(at(2,2.7,18*s),at(-3,2.7,18*s),at(-19,0,5.5*s),at(-1,-4,4*s));
  }
  if(overhead)points.push(unit(18*Math.cos(rad(pose.yaw)),0,18*Math.sin(rad(pose.yaw))));
  else points.push(unit(0,-pose.y,0));
  const ys=points.map(q=>q[1]),top=Math.min(...ys),bottom=Math.max(...ys);
  const cx=180+14*Math.sin(rad(az));
  const scale=Math.min(8.35,190/(bottom-top),...points.map(([u])=>u<0?(cx-11)/-u:(349-cx)/u));
  const up=scale*Math.cos(rad(el));
  const center=Math.max(29-scale*top,Math.min(120+up*(4-.45*pose.y),219-scale*bottom));
  return (x,y,z=0)=>{
    const [u,v,d]=unit(x,y-pose.y,z);
    return [cx+scale*u,center+scale*v,d];
  };
}

function approachView(ctx,{az,el,t},mode,kt){
  const pose=finalPose(mode,kt,t);
  const overhead=el>38,p=camera(az,el,pose,overhead);
  const local=airframe(p,pose),side=mode==="side";
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  pavement(ctx,p,mode,t,pose);
  crossflow(ctx,p,kt,t,pose.y);
  if(!overhead&&!side&&Math.abs(Math.sin(rad(az)))>.86){
    const slope=mode==="fwd"?8/52:4/90;
    vector(ctx,p(-42,pose.y+42*slope,0),p(17,pose.y-17*slope,0),trackColor,2.25);
  }
  skyhawk(ctx,p,pose);
  if(overhead){
    const dir=rad(pose.yaw);
    const tip=len=>p(len*Math.cos(dir),pose.y,len*Math.sin(dir));
    vector(ctx,tip(8.7),tip(18),noseColor,2.6);
    caption(ctx,12,17,"Nose",noseColor,"left");
    const [x,y]=tip(0),[u,v]=tip(1);
    const angle=Math.atan2(v-y,u-x);
    const sample=r=>[60+r*Math.cos(angle),17+r*Math.sin(angle)];
    vector(ctx,sample(-9),sample(9),noseColor);
    caption(ctx,348,17,"Track",trackColor,"right");
    ctx.setLineDash([5,4]);stroke(ctx,[280,17],[307,17],trackColor,2);ctx.setLineDash([]);
  }else if(pose.rudder&&Math.abs(az-180)<10&&Math.abs(el)<10){
    const wing=Math.sign(pose.bank);
    const tag=(pt,text,x)=>{
      stroke(ctx,[x,28],pt,"#ffce5ca6",1.1);
      caption(ctx,x,16,text,noseColor);
    };
    tag(local(-2.7,2.4,13*wing),offset(wing)+" aileron up",180+111*wing);
    tag(local(-18,4,0),offset(-wing)+" rudder",180-50*wing);
  }else{
    const cue=mode==="fwd"?"Steeper descent":side&&kt?offset(kt)+" wing low":"Wings level";
    caption(ctx,12,17,cue,white,"left");
    if(pose.rudder){
      caption(ctx,348,17,offset(-pose.bank)+" rudder",noseColor,"right");
    }
  }
  const wheel=side&&kt;
  if(wheel&&!overhead){
    const [x,y]=local(-1,-3.4,Math.sign(kt)*4);
    ctx.strokeStyle=noseColor;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(x,y,9,0,2*Math.PI);ctx.stroke();
    stroke(ctx,[x,y+9],[x,220],noseColor,1.15);
    caption(ctx,x,233,offset(kt)+" main first",noseColor);
  }else if(!overhead){
    caption(ctx,180,233,mode==="fwd"?"Recover before landing":side?"Both mains together":
      kt?"Align the nose before touchdown":"Nose aligned",trackColor);
  }
  ctx.restore();
}

export function mount(host,{mode="side",draft={},conditions}={}){
  const st=draft.slip??={mode,kt:10};
  const F=frame(host,{cls:"slip-scene",heading:true,corners:{tl:"From behind",tr:"Wind"}});
  F.stage.style.aspectRatio="360/319";
  const art=svg(F.stage,"0 0 360 319");
  const scenery=s("g",{},art);
  if(!conditions)scenery.innerHTML=skyline()+plan();
  const wind=s("g",{transform:"translate(0 138) scale(.2)"},art);
  const wf=windField(F,wind,{x:80,y:85,w:732,h:772,n:55,op:.55});
  const live=s("g",{},art);
  const info=h("div",{class:"viz-key axes-strip",role:"status"});
  F.stage.after(info);
  const modes=[["crab","Crab"],["side","Sideslip"]];
  if (!conditions) modes.push(["fwd","Forward slip"]);
  const technique=chips(F.ctrl,modes,st.mode,m=>{
    if(st.mode!==m){st.mode=m;draw();V.restart();}
  },{label:"Technique"});
  let wd,speed;
  if(conditions){
    F.root.classList.add("runway-slip");
    const set=(prop,value)=>{
      conditions[prop]=value;
      conditions.apply?.(conditions.from,conditions.kt);
      draw();
    };
    wd=slider(F.ctrl,{label:"Wind from",min:0,max:355,step:5,value:conditions.from,fmt:bearing,oninput:v=>set("from",v)});
    speed=slider(F.ctrl,{label:"Wind speed",min:0,max:30,step:1,value:conditions.kt,fmt:v=>v+" kt",oninput:v=>set("kt",v)});
  }else wd=slider(F.ctrl,{label:"Crosswind from",min:-15,max:15,step:1,value:st.kt,
    fmt:v=>v?Math.abs(v)+" kt "+(v>0?"R":"L"):"Calm",oninput:v=>{st.kt=v;draw();}});
  const reverse=h("button",{class:"chip",type:"button",onclick:()=>{
    wd.set(conditions?circle(2*conditions.course-conditions.from):-st.kt);
  }},conditions?"Reverse crosswind":"Reverse wind");
  F.ctrl.append(reverse);
  let lastKey,check,blocked=false;
  const V=flightView(F,{
    diagram:art,views:[["Above",180,76],["Rear",180,2.5],["Side",95,8]],
    duration:5,loop:false,start:.3,
    render(ctx,view){
      if(blocked)brief(ctx,check);
      else approachView(ctx,view,st.mode,check?check.kt:st.kt);
    },
    onView(active){
      if(!conditions)F.corner("tl",active?"Runway 36":"From behind");
      syncWind(active);
    }
  });
  function syncWind(active){
    const kt=active||blocked?0:check?check.kt:st.kt;
    wf.set(kt>0?90:270,Math.abs(kt));
  }
  if(st.mode==="side")V.select(1);
  if(st.mode==="fwd")V.select(2);
  function draw(){
    check=conditions&&windCheck(conditions);
    blocked=!!(check&&(check.tooMuch||check.tail));
    V.block(blocked,!blocked?"":check.tooMuch?
      "Choose a runway with less crosswind or change the plan.":
      "Compare the opposite runway in Wind.");
    reverse.disabled=!(check?check.kt:st.kt);
    if(check){
      F.corner("tl","Runway "+check.key);
      if(!blocked && lastKey!==check.key){
        lastKey=check.key;
        scenery.innerHTML=skyline(check.key)+plan(check.key);
      }
      scenery.setAttribute("visibility",blocked?"hidden":"visible");
      wd.set(conditions.from,false);speed.set(conditions.kt,false);
      technique.enable(blocked?[]:["crab","side"]);
      if(blocked){
        info.replaceChildren(...[["Crosswind",check.show(check.kt)],[check.tail?"Tailwind":"Headwind",check.show(check.head)],["Decision","Replan"]].map(([t,v])=>h("div",{},h("span",{},t),h("b",{},v))));
        wf.set(0,0);
        F.corner("tr","Check the brief");
        live.innerHTML=check.diagram();
        F.explain(`<strong>${check.issue}.</strong> ${check.advice} <span class="src">AFH 9</span>`);
        art.setAttribute("aria-label",`Runway ${check.key}. ${check.issue}. Crosswind ${check.show(check.kt)}. ${check.tail?"Tailwind":"Headwind"} ${check.show(check.head)}. ${check.advice}`);
        V.draw(art.getAttribute("aria-label"));
        return;
      }
    }else F.corner("tl",V.active?"Runway 36":"From behind");
    const mode=st.mode, kt=check?check.kt:st.kt;
    const {wing,bank,heading,rudder}=approach(mode,kt);
    const fwd=mode==="fwd",crab=mode==="crab";
    const wind=kt?(check?check.show(kt):Math.abs(kt)+" kt")+" from "+offset(kt).toLowerCase():check?"No crosswind":"Calm";
    const up=offset(wing),nose=heading?offset(heading)+(crab?" "+Math.round(Math.abs(heading))+"°":""):"Aligned";
    F.corner("tr",wind);
    const thumb=kt?arrow(180+Math.sign(kt)*45,16,180-Math.sign(kt)*45,16,gold,2.5,8):"";
    const [wx,wy]=mainTireOffset(wing,bank,.94,3.5);
    live.innerHTML=thumb+tailView(180,74,bank,.94,null,null,heading)+
      (wing&&!fwd?group(halo(0,3,11,gold)+dot(0,0,6.5,"none",gold,1.3),180+wx,74+wy):"")+
      overhead(89,264,130,heading)+noseGuide(heading)+
      (fwd?path("M222 206L254 239Q266 254 285 263",gold,2.2)+
        path("M285 263L325 281",blue,2)+dot(267,253,2.7,gold)+
        path("M267 247L309 229V222",steel,1.2)+label(309,213,"Recover",ink,"middle",14)
        :line(217,232.36,325,281,blue,2))+
      aircraft(225,fwd?196:227,77,fwd?-7:0)+
      label(271,310,fwd?"Steeper descent":"Normal descent",fwd?gold:blue);
    const metrics=[["Wings",wing?up+" low":"Level"],["Rudder",offset(rudder)||"Coordinated"],["Nose",nose]];
    info.replaceChildren(...metrics.map(([title,value])=>h("div",{},h("span",{},title),h("b",{},value))));
    syncWind(V.active);
    const result=fwd?"The nose points away from the ground track. Extra drag lets you descend more steeply at the same airspeed. Ease out of the slip with room to restore the normal glide and correct for drift.":
      !kt?"There’s no sideways drift to correct. Try adding a crosswind from either side.":
      crab?"The nose points into the wind. The track stays on the centerline. Compare Sideslip to see how to align the wheels before touchdown.":
      `Use bank to stop drift and opposite rudder to align the nose. With this wind the ${up.toLowerCase()} main normally touches first. If you can’t hold alignment and stop drift, go around.`;
    art.setAttribute("aria-label",wind+". "+metrics.map(a=>a.join(" ")).join(". ")+". "+result);
    F.explain(`<strong>${crab&&kt?"Crab at 65 KTAS.":fwd?"Forward slip.":kt?"Wing low.":check?"No crosswind.":"Calm air."}</strong> ${result} Slip angles and distances are illustrative. <span class="src">AFH 9 · C172S POH 4</span>`);
    const surfaces=wing?` ${up} aileron up. ${offset(-wing)} aileron down.`:"";
    V.draw(art.getAttribute("aria-label")+surfaces);
  }
  if (conditions) {conditions.render=draw; F.on(()=>{delete conditions.render;});}
  draw();return F;
}
