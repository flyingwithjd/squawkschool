// Rectangular course, turns around a point, S-turns. Keep one track,
// compare equal seconds, and vary only the wind (AFH 7).
import {frame,slider,chips,svg,loop} from "./base.js?v=026efb1c50";
import {h,s,reduced} from "../core/util.js?v=026efb1c50";
import {windField} from "./windfield.js?v=026efb1c50";
import {bearing} from "./wind-math.js?v=026efb1c50";
import {advance,groundPath,groundSample,stepPosition} from "./ground-track.js?v=026efb1c50";
import {path,arrow,line,dot,group,box,label,blue,gold,ink,dim,many} from "./plot.js?v=026efb1c50";
import {overhead,tailView,edge,steel,shadow,halo} from "./drafting.js?v=026efb1c50";

const scale={point:.074,rect:.044,s:.040};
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
export function mount(host,{mode="point",draft={},initial}={}){
  mode=initial?.mode??mode;
  const st=draft.track??={mode,from:270,kt:15,u:mode==="rect"?stepPosition(mode,0):0,fly:false};
  const F=frame(host,{cls:"track-scene",heading:true,corners:{tl:names[mode],tr:"90 KTAS"}});
  F.stage.style.aspectRatio="360/297";
  const art=svg(F.stage,"0 0 360 297");
  s("g",{},art).innerHTML=fields();
  const field=s("g",{},art);
  const wind=windField(F,s("g",{transform:"scale(.3)"},art),{w:1200,h:990,n:70,op:.66});
  const track=s("g",{},art);
  const marker=s("g",{},art);
  const arm=s("line",{x1:180,y1:148,stroke:dim,"stroke-width":1.1,"stroke-dasharray":"3 4"},marker);
  s("rect",{x:100,y:269,width:160,height:24,rx:5,fill:"#081624ed",stroke:edge},marker);
  const readout=s("text",{x:180,y:286,"text-anchor":"middle","font-size":14},marker);
  const plane=s("g",{},art);
  const vector=s("g",{},art);
  // The map can show the nose and track but a plan view hides the bank.
  // Put a rear view immediately above the bank readout, off the flight path.
  const horizon=s("g",{transform:"translate(313 266)"},art);
  horizon.innerHTML=box(-41,-26,82,52,"#132538","#49617a",6)+
    path("M-40 0H40V20Q40 25 35 25H-35Q-40 25 -40 20Z","none",0,"#0b1722")+
    line(-40,0,40,0,dim,1,"4 3");
  const wings=s("g",{"data-bank-view":""},horizon);
  wings.innerHTML=tailView(0,0,0,.211);
  const info=h("div",{class:"viz-key axes-strip"});
  const values=["Groundspeed","Wind correction","Bank"].map(title=>{
    const v=h("b");info.append(h("div",{},h("span",{},title),v));return v;
  });
  F.stage.after(info);
  chips(F.ctrl,[["point","Circle"],["rect","Rectangle"],["s","S-turns"]],st.mode,m=>{
    stop();st.mode=m;st.fixed=false;st.u=m==="rect"?stepPosition(m,0):0;draw();
  },{label:"Ground track"});
  const action=h("div",{class:"track-play"});
  const fly=h("button",{class:"chip",type:"button"},"Fly");
  const step=h("button",{class:"chip",type:"button"},"Step");
  const held=h("button",{class:"chip",type:"button","aria-pressed":"false"},"Hold bank");
  const exercise=()=>st.fixed?"fixed":st.mode;
  action.append(step,held,fly);
  F.ctrl.append(action);
  const pos=slider(F.ctrl,{label:"Position",min:0,max:1,step:.001,value:st.u,fmt:n=>st.fixed?Math.round(n*180)+"°":Math.round(100*n)+"%",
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
    st.u=advance(exercise(),st.u,st.from,st.kt,elapsed*.003);
    elapsed=0;
    if((st.mode==="s"||st.fixed)&&st.u===1)stop();
    place();
  },{always:true});
  function stop(){
    st.fly=false;clock.stop();fly.textContent="Fly";elapsed=0;
  }
  function play(){
    if(st.u>=1)st.u=0;
    st.fly=true;fly.textContent="Pause";clock.start();
  }
  step.onclick=()=>{stop();st.u=stepPosition(exercise(),st.u);place();};
  held.onclick=()=>{
    stop();
    // Match the entry and upwind endpoints in both directions.
    st.u=st.fixed?st.u/2:st.u>.5?0:st.u*2;
    st.fixed=!st.fixed;
    draw();
  };
  fly.onclick=()=>st.fly?stop():play();
  function place(){
    const {mode,from,kt,u}=st;
    const d=groundSample(exercise(),u,from,kt);
    const [x,y]=xy(d,scale[mode]);
    plane.setAttribute("transform",`translate(${x},${y}) rotate(${d.heading})`);
    wings.setAttribute("transform",`rotate(${d.bank})`);
    const hdg=bearing(d.heading),trk=bearing(d.track);
    const crab=wing(d.correction)?turnLabel(d.correction):"None";
    const bank=turnLabel(d.bank),gs=Math.round(d.gs)+" kt";
    [gs,crab,bank].forEach((v,i)=>{if(values[i].textContent!==v)values[i].textContent=v;});
    pos.set(u,false);
    pos.input.setAttribute("aria-valuetext",pos.el.querySelector("output").textContent);
    const msg=`Track ${trk}  ·  Heading ${hdg}`;
    if(text.textContent!==msg)text.textContent=msg;
    let distance="";
    if(mode==="point"){
      const ft=Math.round(Math.hypot(d.x,d.y)).toLocaleString("en-US");
      arm.setAttribute("x2",x);arm.setAttribute("y2",y);
      const value=`Barn · ${ft} ft`;
      if(readout.textContent!==value)readout.textContent=value;
      distance=` ${st.fixed?"Entry bank held":"Bank adjusted"}. ${ft} feet from the barn.`;
    }
    art.setAttribute("aria-label",`${names[mode]}. North up. ${msg}. Groundspeed ${gs}. Nose relative to track ${crab}. Bank ${bank}.${distance}`);
  }
  function draw(){
    const {mode,from,kt}=st,z=scale[mode];
    const kind=exercise();
    const xyAt=u=>xy(st.fixed?groundSample(kind,u,from,kt):groundPath(mode,u,from),z);
    held.hidden=mode!=="point";
    held.setAttribute("aria-pressed",String(!!st.fixed));
    action.classList.toggle("has-bank",!held.hidden);
    values[1].previousElementSibling.textContent=st.fixed?"Nose vs track":"Wind correction";
    marker.setAttribute("visibility",mode==="point"?"visible":"hidden");
    readout.setAttribute("fill",st.fixed?gold:ink);
    const lines=many(160,i=>{
      const a=i/160,b=(i+1)/160;
      const {bank}=groundSample(kind,(a+b)*.5,from,kt);
      return line(...xyAt(a),...xyAt(b),bank?gold:blue,bank?1.35+Math.abs(bank)*.117:1.8);
    });
    // Time ticks are integrated at half-second intervals.
    let ticks="",u=0;
    for(let n=0;n<400;n++){
      if(n%10===0)ticks+=dot(...xyAt(u),2.55,ink,shadow,.85);
      const next=advance(kind,u,from,kt,.5);
      if(next<u||next===1)break;
      u=next;
    }
    field.innerHTML=terrain(mode);
    // The field and its traffic pattern use the same map scale. Leave
    // clearance for the tips of both wings throughout all four corners.
    if(mode==="rect")field.setAttribute("transform",`translate(180 148) scale(${z/.05}) translate(-180 -148)`);
    else field.removeAttribute("transform");
    const goal=st.fixed?`<circle cx="180" cy="148" r="${1300*z}" fill="none" stroke="${blue}" stroke-width="1.5" stroke-dasharray="5 4"/>`:"";
    track.innerHTML=goal+`<g stroke-linecap="round">${lines}</g>${ticks}`;
    plane.innerHTML=dot(0,0,21,"#06121edd")+
      overhead(0,0,55)+arrow(0,-14,0,-35,blue,2.4,6);
    vector.innerHTML=label(338,23,"N",ink)+arrow(338,49,338,29,ink,1.65,5)+
      (kt?dot(23,25,20,"#101a27ee",edge)+group(arrow(0,-14,0,14,gold,2.4,7),23,25,from)+label(50,30,"Wind",gold,"start",14):"");
    wind.set(from,kt);
    F.corner("tl",st.fixed?"Fixed bank · 180°":names[mode]);
    F.corner("tr",kt?bearing(from)+" · "+kt+" kt":"Calm");
    const task=mode==="s"?"Cross the road at right angles. Step to halfway to see the bank reverse through level as you cross.":
      st.fixed?(kt?"The dashed circle is 1,300 ft from the barn. Hold the downwind bank through half a turn. As you slow over the ground, where does the gold track go?":"Without wind the two paths agree. Add wind and compare the distance from the barn.") :
      mode==="point"?"Start downwind. Step halfway around, then select Hold bank. Compare your distance from the barn.":
      "Compare the crab on each straight leg, then the bank in each corner.";
    why.innerHTML=task+" The blue arrow points along the nose. White dots are five seconds apart. "+(st.fixed?"":"A thicker line means a steeper bank. ")+
      "This 90 KTAS model omits roll time. <span class='src'>AFH 7</span>";
    place();
  }
  draw();
  if(st.fly&&!reduced())play();else stop();
  return F;
}
