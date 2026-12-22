// PHAK ch 16, figure 16-21. An hour of travel at 1.5 drawing units per
// nautical mile. Fix the scale before placing a line, including a wrong one.
import {h,clamp} from "../core/util.js?v=c7741bf882";
import {chips,slider} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {line,dot,path,poly,label,group,many,ink,blue,gold,dim,green,red,arrow,box} from "./plot.js?v=c7741bf882";
import {bearing as point,bracket,edge,steel,shadow} from "./drafting.js?v=c7741bf882";
import {windTriangle,bearing,circle} from "./wind-math.js?v=c7741bf882";

const E=[76,142],unit=1.5,wind=40,tas=120,course=90,length=unit*tas;
const low=70,high=110;
export function plotState(from,dir,heading){
  const to=circle(from+180),valid=dir===to;
  const W=point(...E,dir,wind*unit);
  const exact=windTriangle(course,from,wind,tas);
  const aligned=valid&&Math.round(exact.heading)===heading;
  // Snap to the exact geometric intersection at the closest marked degree.
  const angle=aligned?exact.heading:heading;
  const P=point(...W,angle,length);
  return {W,P,aligned,angle,valid,gs:exact.gs,offset:(P[1]-E[1])/unit};
}
function sheet(){
  const [x,y]=E;
  return box(5,5,350,274,"#0e1a29",edge,4)+bracket(5,5,350,274,10,steel)+
    many(23,i=>line(16+i*15,12,16+i*15,272,i%4?"#182839":"#243a50",.7))+
    many(17,i=>line(11,22+15*i,349,22+15*i,i%4?"#182839":"#243a50",.7))+
    // One straight scale, shared by the course and the swinging ruler.
    line(x,255,x+240,255,steel,1.2)+many(33,i=>line(x+7.5*i,255,x+7.5*i,255-(i%4?3:7),dim,1))+
    many(5,i=>label(x+60*i,273,String(i*40),dim,"middle",14))+label(18,273,"NM",dim,"start",14)+
    path("M25 15L19 36L25 32L31 36Z",ink,1.2,steel)+line(25,15,25,32,ink,1.1)+label(25,53,"N",ink)+
    label(342,25,"1 hour",dim,"end",14)+label(181,25,"090° true course",gold,"middle",15)+
    dot(x,y,wind*unit,"none",edge,1.25)+
    many(36,i=>group(line(0,-60,0,i%9===0?-52:i%3===0?-55:-57,steel,1),x,y,i*10))+
    line(x,y,338,y,gold,1.3,"5 4")+path("M334 138L342 142L334 146Z",gold,1,gold);
}

function swing(W,P,angle,aligned){
  const [a,b]=point(...W,low,length),[c,d]=point(...W,high,length);
  const gauge=box(0,-6,length,12,"#a2d7ff24",dim,2)+
    many(25,i=>line(7.5*i,5.8,7.5*i,i%4?3:-.3,dim,.92))+
    line(0,0,length,0,ink,1.25)+arrow(62,0,93,0,ink,1.9,7);
  return `<path d="M${a} ${b}A${length} ${length} 0 0 1 ${c} ${d}" fill="none" stroke="${steel}" stroke-dasharray="3 4"/>`+
    group(gauge,...W,angle-90)+
    (!aligned?line(P[0],P[1],P[0],E[1],dim,1.5,"3 3")+dot(P[0],E[1],2.5,gold):"")+
    dot(...P,13,aligned?"#143832":"#22364a",aligned?green:ink,1.7)+label(P[0],P[1]+5,"P",aligned?green:ink,"middle",15);
}
function drawing(paper,state,chosen){
  const {P,W,valid,aligned,angle}=state;
  const color=valid||!chosen?blue:red;
  const guide=aligned?path(poly([E,W,P])+"Z","none",0,"#86c9fc18")+
    arrow(...E,P[0]-12,P[1],gold,2.4,7)+line(...P,P[0],255,green,1.25,"4 3")+
    dot(P[0],255,3.5,green,shadow):"";
  const mark=(p,t,c)=>dot(...p,11,shadow,c,1.3)+label(p[0],p[1]+5,t,c,"middle",15);
  const windLine=chosen?line(...E,...W,color,2.2)+arrow(...E,(E[0]+2*W[0])/3,(E[1]+2*W[1])/3,color,2.35,8)+mark(W,"W",color):"";
  const windOptions=chosen?"": [45,225].map(d=>{
    const end=point(...E,d,60);
    return line(...E,...end,blue,1.6,"3 4")+dot(...end,5,shadow,blue,1.6)+
      label(end[0],end[1]+(d===45?-14:23),bearing(d),blue);
  }).join("");
  return paper+guide+windOptions+(valid?swing(W,P,angle,aligned):"")+windLine+mark(E,"E",gold);
}
export function mount(host,{draft={}}={}){
  const {F,svg,draw}=weatherWindow(host,"wind-plot","Plot the wind",284,"TAS 120 kt");
  let from=draft.from??45;
  const paper=sheet();
  const status=h("div",{class:"plot-goal",role:"status"});
  const swap=h("button",{type:"button",class:"chip swap-wind",onclick:()=>{
    from=circle(from+180);dir.set(null);gyro.set(90,false);render();
  }},"Reverse wind");
  F.ctrl.append(status);
  const dir=chips(F.ctrl,[["45","Toward 045°"],["225","Toward 225°"]],draft.dir,()=>{
    gyro.set(90,false);render();
  },{label:"Where would the wind carry you?"});
  const gyro=slider(F.ctrl,{label:"True heading",min:low,max:high,step:1,value:draft.heading??90,fmt:bearing,oninput:render});
  F.ctrl.append(swap);
  // Capture on a persistent target. Redrawing the SVG must not remove
  // the element a finger is dragging or consume scrolls elsewhere.
  const handle=h("div",{class:"plot-handle","aria-hidden":"true"});
  F.stage.append(handle);
  let pointer=null,pivot,grabOffset;
  function headingAt(event){
    const pt=svg.createSVGPoint();
    pt.x=event.clientX;pt.y=event.clientY;
    const {x,y}=pt.matrixTransform(svg.getScreenCTM().inverse());
    return Math.atan2(x-pivot[0],pivot[1]-y)*180/Math.PI;
  }
  handle.addEventListener("pointerdown",e=>{
    if(pointer!==null||e.button!==0)return;
    e.preventDefault();
    pointer=e.pointerId;
    grabOffset=headingAt(e)-gyro.value;
    handle.setPointerCapture(pointer);
  });
  handle.addEventListener("pointermove",e=>{
    if(pointer!==e.pointerId)return;
    const angle=clamp(headingAt(e)-grabOffset,low,high);
    const exact=windTriangle(course,from,wind,tas).heading;
    // A drag within roughly three drawing units of the course line
    // catches it. The slider is always adjustable one degree at a time.
    const value=Math.round(Math.abs(angle-exact)<=1?exact:angle);
    if(value!==gyro.value)gyro.set(value);
  });
  handle.addEventListener("lostpointercapture",()=>pointer=null);
  function render(){
    const chosen=!!dir.value;
    const state=plotState(from,Number(dir.value)||0,gyro.value);
    const {W,valid,aligned,offset,gs}=state;
    pivot=W;
    handle.hidden=!valid;
    if(valid){
      handle.style.left=state.P[0]/360*100+"%";
      handle.style.top=state.P[1]/284*100+"%";
    }
    Object.assign(draft,{from,heading:gyro.value,dir:dir.value});
    F.corner("tl","From "+bearing(from)+" · 40 kt");
    gyro.el.hidden=!valid;
    gyro.input.setAttribute("aria-valuetext",bearing(gyro.value)+" true");
    const drawingText=drawing(paper,state,chosen);
    const range=Math.round(gs)+" NM";
    const windText="Wind from "+bearing(from)+" at 40 kt. ";
    const alt=windText+"E starts the eastbound course. "+(!chosen?"Two possible wind tips lie northeast and southwest.":"The arrow to W points toward "+bearing(+dir.value)+".");
    if(!valid){
      status.textContent=chosen?"That points into the wind. Try again.":"Which way should the wind arrow point?";
      draw(drawingText,alt,"Start at E and follow the air",
        chosen?"A forecast names where the wind comes from. Picture a balloon released at E. Which way would it drift?":
          "You want to track due east for one hour. Before you fly, move the air mass. Mark where the wind alone would carry you.",
        "Each small grid square is 10 NM. The blue wind line will be 40 NM long.");
      return;
    }
    const side=offset>0?"south":"north";
    status.textContent=aligned?bearing(gyro.value)+" true · "+Math.round(gs)+" kt over the ground":
      "P is "+Math.abs(offset).toFixed(1)+" NM "+side+" of course";
    const summary=alt+" The 120 NM ruler starts at W. "+status.textContent+".";
    draw(drawingText,summary,aligned?"Read the ground distance":"Swing the ruler to meet the course",
      aligned?"From E to P you made "+range+" east in an hour. From W to P you flew 120 NM through the air. "+
        (from===45?"Pointing north of east cancels drift to the south. The headwind still slows you down.":"Pointing south of east cancels drift to the north. The tailwind adds to your progress."):
        "Drag P or change the heading until P sits on the gold line. The white ruler pivots at the wind tip W. Its length stays at 120 NM, the distance you fly through the air in an hour.",
      aligned?"Reverse the wind. Predict what happens to your heading and groundspeed.":"The dashed line shows the gap. Will turning left or right close the gap?");
  }
  render();
  return F;
}
