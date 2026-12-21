// Visual flying exercise. Each view freezes one instant. Attitude comes
// from the visible horizon. Performance is supplied separately by the scan.
import { frame,chips } from "./base.js?v=c7741bf882";
import { h,s } from "../core/util.js?v=c7741bf882";
import { path,box,line,label,dot,many,group,gold,dim,blue,bg,ink } from "./plot.js?v=c7741bf882";
import { ridges,edge,steel,metal } from "./drafting.js?v=c7741bf882";
import { drawAI } from "./attind.js?v=c7741bf882";

const examples=[
  {pitch:3,bank:0,alt:"3,500",rate:"0",speed:93,
    view:"The horizon stays the same height on both sides. There’s a narrow strip of ground above the nose.",
    note:"Level wings, slightly nose high. In this snapshot you’re holding altitude. The pilot needs some angle of attack even in level flight."},
  {pitch:7,bank:15,alt:"3,640",rate:"+400",speed:78,
    view:"The horizon rises to your right. Much less ground is visible ahead of the nose.",
    note:"Right wing low, nose higher. The vertical speed confirms a climb. An increase in pitch by itself could also be slowing the airplane."},
  {pitch:-2,bank:-10,alt:"3,470",rate:"−300",speed:93,
    view:"The horizon rises to your left. There’s a wider strip of ground above the nose.",
    note:"Left wing low, nose lower. Compare the airspeed to View 1. Here the airplane is descending at that same indicated speed."}
];
const windowFrame=path("M0 0H57Q17 54 13 173H0ZM360 0H303Q343 54 347 173H360Z",steel,1.3,"#0a1626")+
  path("M49 0Q9 66 5 163M311 0Q351 66 355 163M0 0L360 0",edge,3)+
  path("M38 152C72 140 74 125 126 122Q182 118 234 122C286 125 288 140 322 152V169H38Z",metal,1.4,"#2c435b")+
  path("M73 141Q118 123 180 125T287 141M166 121L153 148M193 121L207 148",steel,1)+
  path("M0 163Q38 142 106 140H255Q322 142 360 163V258H0Z",metal,1,"#0b1421")+
  path("M0 171Q38 150 106 148H255Q322 150 360 171",edge,3)+
  many(7,i=>dot(90+30*i,144,1.1,steel));

export {view as cockpitView};
function view(pitch,bank){
  const land=box(-180,0,720,240,"#132b35","none",0)+
    group(ridges(0,18),-180,0)+group(ridges(0,18),180,0)+
    many(15,i=>line(13,0,(i-7)*130,123,"#31505b",.82))+
    many(9,i=>line(-320,1+i*i*1.4,320,1+i*i*1.4,"#2b4a54",.84))+
    path("M26 0Q78 4 70 17C55 30 -43 19 -11 39S241 45 127 114","#3a657e",2.4)+
    path("M-41 1L-178 80M-165 29L-125 26 -82 31M70 23L155 38M67 26L152 41","#73909c",1.6)+
    line(-345,0,345,0,blue,1.6);
  return box(0,0,360,170,"#12253c","none",0)+
    group(land,180,80+pitch*4.2,-bank)+windowFrame;
}
export function mount(host,opts={}){
  const F=frame(host,{cls:"principle sight-picture capin",heading:true,corners:{tl:"Sight picture",tr:"AFH 3"}});
  const plot=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  let checked=opts.draft?.state?.checked??false;
  const selector=chips(F.ctrl,[["0","View 1"],["1","View 2"],["2","View 3"]],opts.draft?.state?.index??"0",
    ()=>{checked=false;draw();},{label:"View from the seat"});
  const reveal=h("button",{class:"btn crosscheck",type:"button",onclick(){checked=!checked;draw();}});
  F.ctrl.append(reveal);
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const {pitch,bank,alt,rate,speed,note,view:outside}=examples[selector.value];
    plot.innerHTML=view(pitch,bank);
    if(checked){
      plot.insertAdjacentHTML("beforeend",dot(65,204,46,"#101e30",edge,1.5)+
        line(132,201,341,201,edge)+
        [["KIAS",speed,159],["FT",alt,228],["FPM",rate,305]].map(([k,v,x])=>
          label(x,191,k,dim,"middle",14)+label(x,225,v,ink,"middle",18)).join(""));
      drawAI(plot,65,204,40,pitch,bank);
    }else{
      plot.insertAdjacentHTML("beforeend",many(3,i=>dot(77+i*103,205,42,"#111f30",edge)+
        dot(77+i*103,205,36,bg,steel,.65)+label(77+i*103,212,"?",gold,"middle",21)));
    }
    const performance=`${speed} KIAS, ${alt} ft and ${rate} feet per minute.`;
    plot.setAttribute("aria-label",outside+(checked?" "+performance:" Instruments covered."));
    reveal.textContent=checked?"Cover instruments":"Cross-check instruments";
    F.explain(checked?note:"Compare the blue horizon with the top of the cowling. Which wing, if either, is low? Predict what the attitude indicator will show, then check altitude and vertical speed.");
  }
  draw();
  return {destroy(){
    if(opts.draft)opts.draft.state={index:selector.value,checked};
    F.destroy();
  }};
}
