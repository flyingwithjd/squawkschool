// Rectangular course, turns around a point, S-turns. Keep one track,
// compare equal seconds, and vary only the wind (AFH 7).
import {frame,slider,chips,svg,loop} from "./base.js?v=c7741bf882";
import {h,s,reduced} from "../core/util.js?v=c7741bf882";
import {windField} from "./windfield.js?v=c7741bf882";
import {bearing} from "./wind-math.js?v=c7741bf882";
import {advance,groundPath,groundSample,stepPosition} from "./ground-track.js?v=c7741bf882";
import {path,arrow,line,dot,group,box,label,blue,gold,ink,dim,many} from "./plot.js?v=c7741bf882";
import {overhead,edge,steel,shadow,halo} from "./drafting.js?v=c7741bf882";

const scale={point:.074,rect:.050,s:.040};
const names={point:"Around a point",rect:"Rectangle",s:"S-turns"};
const xy=({x,y},z)=>[180+x*z,148+y*z];
const wing=v=>Math.round(Math.abs(v))===0?"":v>0?"R":"L";
const turnLabel=v=>wing(v)?Math.round(Math.abs(v))+"° "+wing(v):"Level";
function fields(){
  const plots=["#102133","#142639","#182d40","#0e1e2e","#152939"];
  return box(0,0,360,299,shadow,"none",0)+many(35,i=>{
    const a=i%5,b=Math.floor(i/5);
    const w=[56,74,99,60,71][a],x=[0,56,130,229,289][a],y=b*43;
    const rows=i%2?many(8,j=>line(x+4,y+3+5*j,x+w-4,y+3+5*j,edge,.6)):
      many(11,j=>line(x+3+j*(w-6)/10,y+3,x+3+j*(w-6)/10,y+39,edge,.7));
    return box(x+.7,y+.7,w-1.4,41.6,plots[(i*7+b*3)%5],"#243748",1)+`<g opacity=".29">${rows}</g>`;
  })+many(8,i=>{
    const [a,b]=[[58,257],[130,86],[289,129],[230,258],[55,43],[290,215],[55,215],[230,86]][i];
    return many(6,j=>dot(a-2+3*Math.sin(j*i+4),b+3+j*5,2+.7*Math.cos(j+1),"#0b2025","#305161",.75));
  })+path("M-4 181Q30 164 23 139T72 78Q124 63 149 25L182 -7","#2f5269",5)+
    path("M-4 181Q30 164 23 139T72 78Q124 63 149 25L182 -7","#172f48",3);
}
const structure=(x,y,z=1)=>group(path("M-12 -6H8L14 -1V11H-6L-12 6Z","none",0,shadow)+
  box(-12,-6,20,12,"#465977","#aec4da",0)+path("M-12 0H8V6H-12Z",steel,.7,"#223953")+
  line(-9,-5,-9,5,steel)+dot(13,-3,3,edge,dim),x,y,0,z);
function terrain(mode){
  if(mode==="rect")return box(100,123,160,50,"#243e47","#9bbcbf",1)+
    many(13,i=>line(104+12*i,126,104+12*i,170,"#35535d",2))+
    path("M98 121H262V175H98Z","#738b9d",.8)+structure(245,136,.63)+
    group(label(0,5,"Field",ink),173,149);
  if(mode==="point")return dot(180,148,32,"#10202b",edge)+structure(180,148,1.25)+
    line(163,148,197,148,gold)+line(180,132,180,164,gold)+halo(180,148,12,gold);
  return line(180,0,180,299,steel,9)+line(180,0,180,299,"#24384d",7)+
    line(180,0,180,299,dim,1,"7 4")+many(3,i=>line(164,44+i*104,196,44+i*104,blue,2))+
    structure(62,116)+structure(308,218)+label(83,59,"Road",ink)+path("M108 54H145L174 66",dim,1);
}
export function mount(host,{mode="point",draft={}}={}){
  const st=draft.track??={mode,from:270,kt:15,u:mode==="rect"?stepPosition(mode,0):0,fly:false};
  const F=frame(host,{cls:"track-scene",heading:true,corners:{tl:names[mode],tr:"90 KTAS"}});
  F.stage.style.aspectRatio="360/297";
  const art=svg(F.stage,"0 0 360 297");
  s("g",{},art).innerHTML=fields();
  const field=s("g",{},art);
  const wind=windField(F,s("g",{transform:"scale(.3)"},art),{w:1200,h:990,n:70,op:.66});
  const track=s("g",{},art);
  const plane=s("g",{},art);
  const vector=s("g",{},art);
  const info=h("div",{class:"viz-key axes-strip"});
  const values=["Groundspeed","Wind correction","Bank"].map(title=>{
    const v=h("b");info.append(h("div",{},h("span",{},title),v));return v;
  });
  F.stage.after(info);
  chips(F.ctrl,[["point","Circle"],["rect","Rectangle"],["s","S-turns"]],st.mode,m=>{
    stop();st.mode=m;st.u=m==="rect"?stepPosition(m,0):0;draw();
  },{label:"Ground track"});
  const action=h("div",{class:"track-play"});
  const fly=h("button",{class:"chip",type:"button"},"Fly");
  const step=h("button",{class:"chip",type:"button"},"Step");
  action.append(step,fly);
  F.ctrl.append(action);
  const pos=slider(F.ctrl,{label:"Position",min:0,max:1,step:.001,value:st.u,fmt:n=>Math.round(100*n)+"%",
    oninput:n=>{stop();st.u=n;place();}});
  slider(F.ctrl,{label:"Wind from",min:0,max:350,step:10,value:st.from,fmt:bearing,oninput:n=>{st.from=n;draw();}});
  slider(F.ctrl,{label:"Wind speed",min:0,max:25,value:st.kt,fmt:n=>n+" kt",oninput:n=>{st.kt=n;draw();}});
  const text=h("div",{class:"track-values"});
  F.explainEl.style.display="";
  F.explainEl.append(text);
  const why=h("div");F.explainEl.append(why);
  let elapsed=0;
  // Time compression is fixed. Along-track speed responds to the wind.
  const clock=loop(F,(_,dt)=>{
    elapsed+=dt;if(elapsed<33)return;
    st.u=advance(st.mode,st.u,st.from,st.kt,elapsed*.003);
    elapsed=0;
    if(st.mode==="s"&&st.u===1)stop();
    place();
  },{always:true});
  function stop(){
    st.fly=false;clock.stop();fly.textContent="Fly";elapsed=0;
  }
  function play(){
    if(st.u>=1)st.u=0;
    st.fly=true;fly.textContent="Pause";clock.start();
  }
  step.onclick=()=>{stop();st.u=stepPosition(st.mode,st.u);place();};
  fly.onclick=()=>st.fly?stop():play();
  function place(){
    const {mode,from,kt,u}=st;
    const d=groundSample(mode,u,from,kt);
    const [x,y]=xy(d,scale[mode]);
    plane.setAttribute("transform",`translate(${x},${y}) rotate(${d.heading})`);
    const hdg=bearing(d.heading),trk=bearing(d.track);
    const crab=wing(d.correction)?turnLabel(d.correction):"None";
    const bank=turnLabel(d.bank),gs=Math.round(d.gs)+" kt";
    [gs,crab,bank].forEach((v,i)=>{if(values[i].textContent!==v)values[i].textContent=v;});
    pos.set(u,false);
    const msg=`Track ${trk}  ·  Heading ${hdg}`;
    if(text.textContent!==msg)text.textContent=msg;
    art.setAttribute("aria-label",`${names[mode]}. North up. ${msg}. Groundspeed ${gs}. Wind correction ${crab}. Bank ${bank}.`);
  }
  function draw(){
    const {mode,from,kt}=st,z=scale[mode];
    const xyAt=u=>xy(groundPath(mode,u),z);
    const lines=many(160,i=>{
      const a=i/160,b=(i+1)/160;
      const {bank}=groundSample(mode,(a+b)*.5,from,kt);
      return line(...xyAt(a),...xyAt(b),bank?gold:blue,bank?1.35+Math.abs(bank)*.117:1.8);
    });
    // Time ticks are integrated at half-second intervals.
    let ticks="",u=0;
    for(let n=0;n<400;n++){
      if(n%10===0)ticks+=dot(...xyAt(u),2.55,ink,shadow,.85);
      const next=advance(mode,u,from,kt,.5);
      if(next<u||next===1)break;
      u=next;
    }
    field.innerHTML=terrain(mode);
    track.innerHTML=`<g stroke-linecap="round">${lines}</g>${ticks}`;
    plane.innerHTML=dot(0,0,21,"#06121edd")+
      arrow(0,-13,0,-34,blue,1.9,6)+overhead(0,0,55);
    vector.innerHTML=label(338,23,"N",ink)+arrow(338,49,338,29,ink,1.65,5)+
      (kt?dot(23,25,20,"#101a27ee",edge)+group(arrow(0,-14,0,14,gold,2.4,7),23,25,from):"");
    wind.set(from,kt);
    F.corner("tl",names[mode]);
    F.corner("tr",kt?bearing(from)+" · "+kt+" kt":"Calm");
    const task=mode==="s"?"Cross the road at right angles. Step to halfway to see the bank reverse through level as you cross.":
      mode==="point"?"Watch the bank as you circle the barn at a steady 90 KTAS.":
      "Compare the crab on each straight leg, then the bank in each corner.";
    why.innerHTML=task+" White dots mark 5 seconds of flight. A thicker gold line means a steeper bank. This 90 KTAS model uses 1,300 ft turns and omits roll time. <span class='src'>AFH 7</span>";
    place();
  }
  draw();
  if(st.fly&&!reduced())play();else stop();
  return F;
}
