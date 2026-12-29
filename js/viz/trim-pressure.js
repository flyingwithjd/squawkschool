// Two snapshots of a pilot holding a settled pitch attitude. A tick is
// relative effort, not a pitch-command step or a setting for a real airplane.
import { frame,row,chips } from "./base.js?v=dacae2cad9";
import { h,s } from "../core/util.js?v=dacae2cad9";
import { drawYoke } from "./cockpit-inputs.js?v=dacae2cad9";
import { cockpitView } from "./sight-picture.js?v=dacae2cad9";
import { edge,shadow,steel,metal } from "./drafting.js?v=dacae2cad9";
import { path,label,box,dot,line,group,many,blue,dim,gold,green,ink } from "./plot.js?v=dacae2cad9";

const limit=4;
const clamp=v=>Math.max(-limit,Math.min(limit,v));
const y=253;
export function trimFeel(start,trim,ease){
  // Positive pressure means pulling. Holding pitch keeps the elevator
  // where the airplane needs it, even as the pilot's share of the work changes.
  const required=start==="pull"?3:-3;
  const effort=required-trim;
  const freed=ease?-effort:0;
  // Display only the initial tendency as the hand lightens.
  return {effort,hand:ease?0:effort,yoke:(required+freed)*.178,
          horizon:Math.round(34*Math.tanh(freed/3))};
}

function scale(x,name,upper,lower){
  const hand=name==="HAND";
  return box(x-37,168,74,164,shadow,edge,8)+label(x,186,name,dim,"middle",15)+
    label(x,205,upper,ink,"middle",14)+label(x,317,lower,ink,"middle",14)+
    many(hand?15:9,i=>{
      const v=i-(hand?7:4),b=y+v*(hand?5.5:8.5);
      return line(x-(v?19:23),b,x+(v?19:23),b,v?edge:blue,v?1:1.8);
    });
}
function handScale(v,balanced){
  const h=y+5.5*v,tone=balanced?green:v?gold:blue;
  return line(48,y,48,h,tone,6)+
    path(`M22 ${h-5}l9 5-9 5ZM74 ${h-5}l-9 5 9 5Z`,tone,1,tone)+
    dot(48,h,5.3,shadow,tone,2.6);
}
function trimWheel(v){
  const ribs=many(13,i=>{
    const a=(i-6)*Math.PI/14;
    return line(297,y+37*Math.sin(a),315,y+37*Math.sin(a),metal,1+Math.cos(a)*1.8);
  });
  return box(291,y-39,30,78,"#213249",steel,9)+ribs+
    box(294,y-2+v*8.5,24,4,gold,"none",1)+
    group(path("M0 0L10 -6H16V6H10Z",gold,1,"#795526"),322,y+v*8.5);
}

export function mount(host,{start="pull",draft={}}={}){
  const f=frame(host,{cls:"wx-view trim-pressure capin"});
  f.stage.style.aspectRatio="360 / 342";
  const svg=s("svg",{class:"full",role:"img",viewBox:"0 0 360 342"},f.stage);
  svg.innerHTML=cockpitView(3,0)+box(0,168,360,174,"#0b1421","none",0)+
    // Fixed sight references on the windshield match the original horizon.
    path("M21 88L31 93 21 98ZM339 88L329 93 339 98Z",shadow,1,gold)+
    scale(48,"HAND","Push","Pull")+scale(312,"TRIM","Nose DN","Nose UP");
  const scene=svg.querySelector(".sight-land");
  const pad=s("svg",{x:89,y:182,width:182,height:141},svg);
  const wheel=drawYoke(pad);
  const needles=s("g",{},svg);
  const status=f.root.querySelector(".caption");
  status.setAttribute("role","status");
  let trim=clamp(draft.trim??0);
  const initial=chips(row(f.ctrl,"Start"),[["pull","Pulling"],["push","Pushing"]],draft.start??start,()=>{
    trim=0;grip.set("hold");draw();
  },{label:"Initial yoke pressure"});
  const adjust=h("div",{class:"chips",role:"group","aria-label":"Elevator trim"});
  row(f.ctrl,"Trim").append(adjust);
  const nudge=(step,text)=>{
    const b=h("button",{type:"button",class:"chip",onclick:()=>{
      if(grip.value!=="hold"||clamp(trim+step)===trim)return;
      trim+=step;draw();
    }},text);
    adjust.append(b);return b;
  };
  const down=nudge(-1,"Nose down"),up=nudge(1,"Nose up");
  const grip=chips(row(f.ctrl,"Yoke"),[["hold","Hold"],["ease","Ease grip"]],draft.grip??"hold",draw,{label:"Hold the sight picture or ease your grip"});
  function draw(){
    const ease=grip.value==="ease";
    const {effort,hand,yoke,horizon}=trimFeel(initial.value,trim,ease);
    const pull=effort>0,matched=effort===0;
    const amount=Math.abs(effort);
    const force=amount>3?"Stronger":amount===3?"Steady":amount===2?"Lighter":"Very light";
    const steady=matched?"No steady pressure":force+(pull?" pull":" push");
    const result=matched?"The nose stays put":pull?"The nose drops":"The nose rises";
    const amt=v=>Math.abs(v)+(Math.abs(v)===1?" mark":" marks");
    const feel=hand?(pull?"Pull":"Push")+" indicator at "+amt(hand):"No hand pressure";
    const position=trim?amt(trim)+(trim>0?" nose up":" nose down"):"middle mark";
    Object.assign(draft,{start:initial.value,grip:grip.value,trim});
    up.setAttribute("aria-disabled",ease||trim===limit);
    down.setAttribute("aria-disabled",ease||trim===-limit);
    scene.style.transform=`translateY(${horizon}px)`;
    wheel(0,yoke);
    needles.innerHTML=handScale(hand,matched)+trimWheel(trim);
    svg.setAttribute("aria-label",`${ease?result:"Holding the original sight picture"}. ${feel}. Elevator trim at the ${position}.`);
    status.dataset.result=matched?"balanced":ease?"moved":"holding";
    f.caption(ease?"Grip relaxed":"Holding attitude",ease?result:steady);
    const sense=pull?"pulling":"pushing",toward=pull?"nose-up":"nose-down";
    const why=matched
      ? ease?"The trim now does the steady work your hand was doing. Change speed or power and you may need to trim again.":"You’re holding the same picture with a light touch. Choose Ease grip to see if the nose moves."
      : ease?`You were ${sense} to keep the cowling in place. Choose Hold to restore the picture, then try ${toward} trim.`
      : Math.sign(effort)!==(initial.value==="pull"?1:-1) ? `You passed the lightest point. Now you’re ${sense}. Try one step of ${toward} trim.`
      : amount>3 ? `Your hand is working harder. Try ${toward} trim and watch the marker move toward the blue line.`
      : "Watch the hand marker move as you trim. The cowling should stay put. When the marker meets the blue line, ease your grip.";
    f.explain(`<p>${why}</p><p class="assumptions">The marks compare effort. This shows the first pitch change at a settled speed. <span class="src">AFH 3 · PHAK 6</span></p>`);
  }
  draw();
  return f;
}
