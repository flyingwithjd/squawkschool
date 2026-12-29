// 172S NAV III POH §7, Ground Control and Landing Gear, AFH 2.
// Motions are schematic. No time constants or servicing dimensions are
// implied. Follow one disturbance, a steering input or a dying oscillation.
import {h} from "../core/util.js?v=9f2f476199";
import {chips,loop} from "./base.js?v=9f2f476199";
import {weatherWindow} from "./weather-window.js?v=9f2f476199";
import {noseWheel} from "./wheel-detail.js?v=9f2f476199";
import {box,line,path,label,group,dot,many,poly,rad,blue,gold,ink,dim} from "./plot.js?v=9f2f476199";
import {edge,steel,metal,shadow,bracket} from "./drafting.js?v=9f2f476199";

const dark="#172c42",mid="#354e69",amber="#604422";
const lug=(x,y,c=metal,r=4)=>dot(x,y,r,mid,c,1.3)+dot(x,y,.56*r,shadow)+
  line(x-r*.32,y+r*.12,x+r*.32,y-r*.12,c,1.1);
const moving=(part,art)=>`<g data-part="${part}">${art}</g>`;
const xy=(x,y)=>`translate(${x} ${y})`;
function note(part,x,y,t,c){
  return moving(part,path("",shadow,4)+path("",c,1.3)+dot(0,0,2.9,c,shadow,1)+
    label(x,y+5,t,c,"start",15));
}
function point(part,x,y){
  const [back,leader,pin,text]=part.children;
  const a=+text.getAttribute("x"),b=text.getAttribute("y")-5;
  const d=`M${x} ${y}H${a-38}L${a-15} ${b}H${a-6}`;
  back.setAttribute("d",d);
  leader.setAttribute("d",d);
  pin.setAttribute("transform",xy(x,y));
}

// Pin-to-pin lengths are invariant, even at maximum compression.
export function noseMotion(mode,t){
  const rise=mode==="bump"?18*Math.sin(Math.PI*t)**2:0;
  const pedal=mode==="steer"?Math.sin(Math.PI*Math.min(t/.65,1)/2)**2:0;
  const angle=mode==="shimmy"?10*Math.sin(6*Math.PI*t)*Math.exp(-2.8*t):10*pedal;
  const top=75,bottom=117-rise,half=(bottom-top)/2;
  return {rise,angle,pedal,top,bottom,knee:[123+Math.sqrt(32**2-half**2),top+half]};
}
const chartXY=(side,t,{rise,angle})=>[247+94*t,side?210-rise*2.9:183-angle*3.2];
function trace(mode){
  const bump=mode==="bump",base=bump?210:183;
  const curve=poly(Array.from({length:101},(_,i)=>chartXY(bump,i/100,noseMotion(mode,i/100))));
  return box(210,121,145,124,"#0d1b2b",edge,5)+
    label(282,141,bump?"Wheel travel":"Wheel angle",ink,"middle",14)+
    many(5,i=>line(247+i*23.5,150,247+i*23.5,217,"#253b53"))+
    line(247,base,342,base,steel,1,"3 2")+
    label(237,160,bump?"Up":"R",dim,"end",14)+label(237,215,bump?"0":"L",dim,"end",14)+
    path(curve,edge,2.2)+
    `<svg data-part="elapsed" x="245" y="148" height="73" width="1" overflow="hidden"><g transform="translate(-245 -148)">${path(curve,gold,2.1)}</g></svg>`+
    moving("indicator",line(0,148,0,222,metal,1))+
    moving("value",dot(0,0,4,gold,shadow,1.4))+
    label(247,236,"Start",dim,"middle",14)+label(342,236,"Later",dim,"end",14);
}
function bump(){
  const link=path("M0 -6L32 -4V4L0 6Z",gold,1.3,amber)+
    path("M8 -2L24 -1.4V1.4L8 2Z","#c89c50",1,shadow);
  return moving("surface",path("",edge,1.3,"#1a2e42"))+
    many(13,i=>line(7+i*15,243,14+i*15,231,"#30475d",1.2))+
    line(6,218,201,218,steel,.85,"3 5")+
    moving("wheel",group(noseWheel(false,true),-32,58.5,0,1.1))+
    // Fixed housing. The polished sliding tube and lower fork come up together.
    path("M82 11H132L128 34V64L124 75H88L85 64V34Z",metal,1.4,dark)+
    path("M89 16V61Q106 65 122 61V16",steel,1.4,mid)+
    path("M95 19V59M99 19V59",metal,2)+
    box(80,26,53,10,mid,metal,2)+lug(86,31,metal,2.6)+lug(127,31,metal,2.6)+
    path("M85 66H125L127 77H85Z",blue,1.2,dark)+
    moving("toe",path("M112 -6H125V5H112Z",metal,1,mid))+
    moving("upper",link)+moving("lower",link)+lug(123,75,gold,5)+
    moving("pin",lug(123,0,gold,5))+moving("joint",lug(0,0,gold,4.4))+
    moving("travel",path("",blue,1.7))+
    note("strut",225,32,"Air/oil strut",blue)+note("links",225,82,"Torque links",gold);
}
function bumpPose(parts,{rise,top,bottom,knee:[x,y]}){
  const ground=218-rise,angle=Math.atan2(y-top,x-123)*180/Math.PI;
  parts.surface.firstElementChild.setAttribute("d",`M6 218C37 218 35 ${ground} 88 ${ground}H134C171 ${ground} 176 218 203 218V246H6Z`);
  parts.wheel.setAttribute("transform",xy(0,-rise));
  parts.sleeve.setAttribute("transform",xy(0,rise/1.1));
  parts.toe.setAttribute("transform",xy(0,bottom));
  parts.upper.setAttribute("transform",xy(123,top)+" rotate("+angle+")");
  parts.lower.setAttribute("transform",xy(123,bottom)+" rotate("+(-angle)+")");
  parts.pin.setAttribute("transform",xy(0,bottom));
  parts.joint.setAttribute("transform",xy(x,y));
  parts.travel.firstElementChild.setAttribute("d",`M70 86H76M73 86V${bottom-5}M70 ${bottom-5}H76`);
  point(parts.strut,115,48);
  point(parts.links,x,y);
}

// Both ends remain pinned as the steering horn moves. The rod slides
// inside a cutaway bungee tube or the shimmy damper.
function unit(spring,active){
  const c=active?gold:metal;
  return box(6,-7,spring?51:37,14,active?amber:mid,c,2)+
    path(spring?"":"M11 -4H35M35 -6V6",c,1.4)+
    (spring?group(line(0,0,67,0,steel,3)+line(0,-6,0,6,c,2)+lug(67,0,c),0,0):
      group(line(43,0,50,0,metal,3)+group(lug(0,0,c),0,0),0,0))+
    lug(0,0);
}
function aim(unit,x,y,a,b,spring){
  unit.setAttribute("transform",xy(x,y)+" rotate("+Math.atan2(b-y,a-x)*180/Math.PI+")");
  const len=Math.hypot(a-x,b-y);
  if(spring){
    const coil=Array.from({length:11},(_,i)=>[10+(len-77)*i/10,i===0||i===10?0:i%2?4:-4]);
    unit.children[1].setAttribute("d",poly(coil));
    unit.children[2].setAttribute("transform",xy(len-67,0));
  }else{
    unit.children[2].firstElementChild.setAttribute("d","M43 0H"+len);
    unit.children[2].lastElementChild.setAttribute("transform",xy(len,0));
  }
}
function overhead(shake){
  const pedals=sign=>{
    const hot=sign>0&&!shake;
    return moving("bungee"+sign,unit(true,hot))+
      moving("pedal"+sign,path("M-15 -7H15L17 8H-17Z",hot?gold:steel,1.2,hot?amber:dark)+
        many(3,i=>line(-12,-4+i*4,12,-4+i*4,hot?gold:steel,.9))+
        label(0,24,sign>0?"R":"L",hot?gold:metal,"middle",14));
  };
  return path("M107 12V234M101 19L107 12L113 19",steel,1.25)+
    path("M94 24Q107 21 120 24M94 21V27M120 21V27",edge,1.3)+
    path("M157 18H180V37L163 46H157Z",steel,1,mid)+
    moving("fork",
      path("M-14 -64C-30 -60 -28 -44 -28 0S-30 64 -14 66H14C30 64 28 44 28 0S30 -60 14 -64Z",metal,1.5,"#192939")+
      path("M-14 -62C-24 -59 -25 43 -14 64H14C25 42 24 -59 14 -62Z",edge,.9,"#263d52")+
      path("M-14 -62Q-19 -56 -20 -38M22 7Q21 56 14 64",steel,1.4)+
      many(3,i=>group(path("M-1 -58V61",shadow,3.5)+line(1,-58,1,61,steel,.85),11*(i-1),0))+
      path("M0 -43V-68M-5 -60L0 -68L5 -60",blue,2.3)+
      path("M-59 -7L-19 -13H13L68 -7V7L13 13H-19L-59 7Z",metal,1.3,mid)+
      path("M-48 0H53",edge,3)+
      dot(0,0,21,dark,metal,1.5)+dot(0,0,13,mid,steel,1.3)+
      many(6,i=>group(lug(0,17,metal,2),0,0,60*i))+
      path("M-5 -4L0 -11L5 -4M0 -11V9",blue,2.3))+
    moving("damper",unit(false,shake))+pedals(-1)+pedals(1)+
    note("damp",222,34,"Shimmy damper",shake?gold:metal)+
    note("spring",222,89,"Bungee",shake?metal:gold);
}
function steeringPose(parts,{angle,pedal}){
  const s=Math.sin(rad(angle)),c=Math.cos(rad(angle));
  const tx=107+68*c,ty=98+68*s;
  parts.fork.setAttribute("transform",xy(107,98)+" rotate("+angle+")");
  aim(parts.damper,166,28,tx,ty,false);
  for(const sign of [-1,1]){
    const px=107+62*sign,py=206-7*sign*pedal;
    parts["pedal"+sign].setAttribute("transform",xy(px,py));
    aim(parts["bungee"+sign],107+55*sign*c,98+55*sign*s,px,py-6,true);
  }
  const at=(x,y,a,b,t)=>[x+(a-x)*t,y+(b-y)*t];
  point(parts.damp,...at(166,28,tx,ty,.38));
  point(parts.spring,...at(107+55*c,98+55*s,169,200-7*pedal,.31));
}

export function mount(host,{draft={},initial}={}){
  const {F,svg,draw}=weatherWindow(host,"nose-gear","Nosewheel motion",250,"172S");
  let mode=draft.mode??initial?.mode??"bump",t=draft.t??27,first=draft.t==null,active=false,parts;
  chips(F.ctrl,[["bump","Bump"],["steer","Right pedal"],["shimmy","Shimmy"]],mode,value=>{
    pause();
    first=true;
    mode=value;
    setup();
  },{label:"What moves the wheel?"});
  const scrub=h("input",{type:"range",min:0,max:100,value:t,"aria-label":"Nosewheel motion"});
  const play=h("button",{type:"button",class:"btn"},"Play");
  F.ctrl.append(h("div",{class:"motion-play"},play,scrub));
  function setup(){
    const side=mode==="bump",shake=mode==="shimmy";
    draw(box(5,5,198,240,"#0c1725",edge,5)+bracket(5,5,198,240,9,steel)+
      (side?bump():overhead(shake))+trace(mode),"",
      side?"How the strut absorbs a bump":shake?"A shake reverses direction":"Follow the right pedal",
      side?"Air in the strut acts like a spring. Oil slows the motion. The links fold like scissors so the wheel can rise and still point where you steer it.":
      shake?"Even with steady pedals, the wheel can shake left and right. The shimmy damper resists that rapid motion. Report shaking and have the gear checked. Several faults can cause it.":
        "The pedal moves a spring-loaded bungee. It turns the steering collar and the links turn the fork. The wheel can turn about 10° either way on pedals alone in this 172S.",
      side?"Drag to the peak. Watch the shiny tube and the three gold pivots.":"Seen from above, nose up the page. Follow the gold trace as you play or drag.");
    parts=Object.fromEntries(Array.from(svg.querySelectorAll("[data-part]"),el=>[el.dataset.part,el]));
    if(side)parts.sleeve=svg.querySelector("[data-sleeve]");
    render();
  }
  function render(){
    const f=t/100,state=noseMotion(mode,f),side=mode==="bump",shake=mode==="shimmy";
    if(side)bumpPose(parts,state);
    else steeringPose(parts,state);
    const [x,y]=chartXY(side,f,state);
    parts.elapsed.setAttribute("width",x-245);
    parts.indicator.setAttribute("transform",xy(x,0));
    parts.value.setAttribute("transform",xy(x,y));
    const position=side?(state.rise<.05?"Normal length":t<49.5?"Compressing":t<50.5?"Shortest":"Extending"):
      Math.abs(state.angle)<.1?"Straight":state.angle>0?"Turned right":"Turned left";
    const alt=side?"Side view. The wheel rises and the hinged links fold as the strut shortens.":
      "From above. "+(shake?"A disturbance swings the wheel from side to side. The swings die away.":"Right pedal moves forward. The wheel turns through about ten degrees.");
    svg.setAttribute("aria-label",alt+" "+position+".");
    scrub.setAttribute("aria-valuetext",Math.floor(t)+"%, "+position);
    scrub.value=Math.floor(t);
    draft.t=t;
    draft.mode=mode;
  }
  function pause(){
    active=false;
    driver.stop();
    play.textContent=t===100?"Replay":"Play";
  }
  const driver=loop(F,(_,ms)=>{
    t=Math.min(100,t+ms/(mode==="shimmy"?58:40));
    render();
    if(t>=100){pause();return false;}
  },{always:true});
  driver.stop();
  play.onclick=()=>{
    if(active)return pause();
    if(first||t===100)t=0;
    first=false;
    active=true;
    play.textContent="Pause";
    driver.start();
  };
  scrub.oninput=()=>{
    first=false;
    t=+scrub.value;
    pause();
    render();
  };
  setup();
  pause();
  return F;
}
