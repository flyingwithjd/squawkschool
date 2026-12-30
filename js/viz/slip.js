// Three projections of the same approach. Crab uses 65 KTAS and a direct
// crosswind. Slip and glide angles illustrate direction, never target values.
import {frame,chips,slider,svg} from "./base.js?v=4b124b0b31";
import {s,h} from "../core/util.js?v=4b124b0b31";
import {tailView,mainTireOffset,aircraft,overhead,hangar,ridges,pine,halo,metal,steel,edge,shadow} from "./drafting.js?v=4b124b0b31";
import {arrow,path,line,blue,gold,dim,dot,group,label,ink,many,green,box,rad} from "./plot.js?v=4b124b0b31";
import {windField} from "./windfield.js?v=4b124b0b31";
import {shortFinal} from "./runway-view.js?v=4b124b0b31";
import {paintNumber} from "./number-paint.js?v=4b124b0b31";
import {windTriangle,runway,bearing} from "./wind-math.js?v=4b124b0b31";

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
  const technique=chips(F.ctrl,modes,st.mode,m=>{st.mode=m;draw();},{label:"Technique"});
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
  }else slider(F.ctrl,{label:"Crosswind from",min:-15,max:15,step:1,value:st.kt,
    fmt:v=>v?Math.abs(v)+" kt "+(v>0?"R":"L"):"Calm",oninput:v=>{st.kt=v;draw();}});
  let lastKey;
  function draw(){
    const check=conditions&&windCheck(conditions);
    if(check){
      const blocked=check.tooMuch||check.tail;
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
        F.explain(`<strong>Change the plan.</strong> ${check.advice} <span class="src">AFH 9</span>`);
        art.setAttribute("aria-label",`Runway ${check.key}. ${check.issue}. Crosswind ${check.show(check.kt)}. ${check.tail?"Tailwind":"Headwind"} ${check.show(check.head)}. ${check.advice}`);
        return;
      }
    }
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
    wf.set(kt>0?90:270,Math.abs(kt));
    const result=fwd?"The nose points away from the ground track. Extra drag lets you descend more steeply at the same airspeed. Follow the gold path to the blue one. Ease out of the slip with room to restore the normal glide and correct for drift.":
      !kt?"There’s no sideways drift to correct. Try adding a crosswind from either side.":
      crab?"The nose points into the wind. The track stays on the centerline. Compare Sideslip to see how to align the wheels before touchdown.":
      `Use bank to stop drift and opposite rudder to align the nose. With this wind the ${up.toLowerCase()} main normally touches first. If you can’t hold alignment and stop drift, go around.`;
    art.setAttribute("aria-label",wind+". "+metrics.map(a=>a.join(" ")).join(". ")+". "+result);
    F.explain(`<strong>${crab&&kt?"Crab at 65 KTAS.":fwd?"Forward slip.":kt?"Wing low.":check?"No crosswind.":"Calm air."}</strong> ${result} The slip and descent angles are illustrative. <span class="src">AFH 9 · C172S POH 4</span>`);
  }
  if (conditions) {conditions.render=draw; F.on(()=>{delete conditions.render;});}
  draw();return F;
}
