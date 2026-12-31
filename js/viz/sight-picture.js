// Visual flying exercise. Each view freezes one instant. Attitude comes
// from the visible horizon. Performance is supplied separately by the scan.
import { frame,chips } from "./base.js?v=9342e66129";
import { h,s } from "../core/util.js?v=9342e66129";
import { path,box,line,label,dot,many,group,gold,dim,blue,bg,ink } from "./plot.js?v=9342e66129";
import { ridges,edge,steel,metal,pine,hangar,shadow } from "./drafting.js?v=9342e66129";
import { drawAI } from "./round-gauges.js?v=9342e66129";

const examples=[
  {pitch:3,bank:0,alt:"3,500",rate:"0",speed:93,
    view:"The horizon stays the same height on both sides. There’s a narrow strip of ground above the nose.",
    note:"Level wings, slightly nose high. In this snapshot you’re holding altitude. The pilot needs some angle of attack even in level flight."},
  {pitch:7,bank:15,alt:"3,640",rate:"+400",speed:78,
    view:"The horizon rises to your right. Much less ground is visible ahead of the nose.",
    note:"Right wing low, nose higher. The vertical speed confirms a climb. An increase in pitch by itself could also be slowing the airplane."},
  {pitch:-2,bank:-10,alt:"3,470",rate:"−300",speed:93,
    view:"The horizon rises to your left. There’s a wider strip of ground above the nose.",
    note:"Left wing low, nose lower. Compare the airspeed to the reference view. Here the airplane is descending at that same indicated speed."}
];
const windowFrame=path("M0 0H57Q17 54 13 173H0ZM360 0H303Q343 54 347 173H360Z",steel,1.3,"#0a1626")+
  path("M49 0Q9 66 5 163M311 0Q351 66 355 163M0 0L360 0",edge,3)+
  path("M38 152C72 140 74 125 126 122Q182 118 234 122C286 125 288 140 322 152V169H38Z",metal,1.4,"#2c435b")+
  path("M73 141Q118 123 180 125T287 141M166 121L153 148M193 121L207 148",steel,1)+
  path("M0 163Q38 142 106 140H255Q322 142 360 163V258H0Z",metal,1,"#0b1421")+
  path("M0 171Q38 150 106 148H255Q322 150 360 171",edge,3)+
  many(7,i=>dot(90+30*i,144,1.1,steel));

// All outside landmarks move together with the horizon. The near farm
// road and river are references for bank while the cowling stays fixed.
function countryside(){
  const bank="#3a5e6f";
  const rows=[0,3,7,13,22,38,67,130];
  const fields=many(rows.length-1,i=>{
    const p=rows[i],q=rows[i+1];
    return many(8,j=>{
      const a=-8+1.8*j, b=a+1.8;
      const f=["#152f37","#17363f","#1b3840","#16303b"][(i*3+j+(i+j)%3)%4];
      return path(`M${a*p} ${p}H${b*p}L${b*q} ${q}H${a*q}Z`,"#264856",.55,f);
    });
  });
  // Project equal lengths on the ground. The gaps shrink as well as the dashes.
  const far=t=>100/(1+.48*t),X=y=>-28-2*y;
  const road=path("M-28 0L-283 120H-253Z","#688496",.58,"#30465a")+
    many(16,i=>{const a=far(i),b=far(i+.41);return line(X(a),a,X(b),b,metal,.011*a+.25)});
  const river="M37 0Q25 4 56 8C92 13 86 22 53 26Q-10 35 45 53T171 95L152 107Q98 78 41 61C-7 47 -4 32 49 24C86 19 88 14 56 9Q23 4 37 0Z";
  const hedge=(x,y,z)=>many(7,i=>pine(x+i*z*9,y+(i%3)*z,z*(.65+((i*7)%3)*.18),"#618185","#102934"));
  return box(-340,0,680,172,"#142c39","none",0)+
    group(ridges(0,20),-180,0)+group(ridges(0,20),180,0)+
    fields+path(river,bank,1,"#21455f")+road+
    line(-202,38,-111,38,"#64818c",1.8)+line(-117,38,-92,29,"#64818c",1.6)+
    hangar(-98,30,.49)+hangar(-73,22,.3)+hedge(-151,35,.47)+hedge(-70,23,.22)+
    hedge(77,24,.38)+hedge(109,44,.56)+hedge(-39,15,.18)+hedge(-165,63,.82)+
    line(-345,0,345,0,blue,1.55);
}
export {view as cockpitView};
const ground=countryside();
function view(pitch,bank){
  return box(0,0,360,170,"#12253c","none",0)+
    '<g class="sight-land">'+group(ground,180,80+pitch*4.2,-bank)+'</g>'+windowFrame;
}

// The same bezel and instrument slots stay put through the cross-check.
function panel(checked,values) {
  const screw=(x,y)=>dot(x,y,3,shadow,steel,.8)+line(x-1.4,y+1.1,x+1.4,y-1.1,steel,.9);
  const cover=dot(65,204,39,shadow,steel,1.55)+dot(65,204,32,"#172739",edge)+
    path("M42 187Q64 158 89 187",steel,1.1)+dot(65,204,10,shadow,edge,1.5)+
    dot(65,204,6,edge,steel)+path("M62 201L65 200",metal,1.6)+
    box(76,228,10,13,gold,shadow,2);
  return dot(65,204,46,"#101e30",edge,1.5)+(checked?"":cover)+
    box(121,165,226,78,"#142338",edge,7)+box(128,172,212,64,shadow,edge,4)+
    screw(127,171)+screw(341,171)+screw(127,237)+screw(341,237)+
    line(139,199,329,199,edge)+line(193,178,193,230,edge)+line(272,178,272,230,edge)+
    ["KIAS","FT","FPM"].map((k,j)=>{
      const x=[161,232,305][j];
      return label(x,191,k,dim,"middle",14)+(checked?
        label(x,223,values[j],ink,"middle",17.5):line(x-11,216,x+11,216,steel,2));
    }).join("");
}
export function mount(host,opts={}){
  const F=frame(host,{cls:"principle sight-picture capin",heading:true,corners:{tl:"Sight picture",tr:"AFH 3"}});
  const plot=s("svg",{viewBox:"0 0 360 254",class:"full",role:"img"},F.stage);
  let checked=opts.draft?.state?.checked??false;
  const selector=chips(F.ctrl,[["0","Reference"],["1","Pass A"],["2","Pass B"]],opts.draft?.state?.index??"0",
    ()=>{checked=false;draw();},{label:"View from the seat"});
  const reveal=h("button",{class:"btn crosscheck",type:"button",onclick(){checked=!checked;draw();}});
  F.ctrl.append(reveal);
  F.explainEl.setAttribute("aria-live","polite");
  function draw(){
    const {pitch,bank,alt,rate,speed,note,view:outside}=examples[selector.value];
    plot.innerHTML=view(pitch,bank)+panel(checked,[speed,alt,rate]);
    if(checked)drawAI(plot,65,204,40,pitch,bank);
    const performance=`${speed} KIAS, ${alt} ft and ${rate} feet per minute.`;
    plot.setAttribute("aria-label",outside+(checked?" "+performance:" Instruments covered."));
    reveal.setAttribute("aria-expanded",String(checked));
    reveal.textContent=checked?"Cover instruments":"Cross-check instruments";
    F.explain(checked?note:"Compare the blue horizon with the top of the cowling. Which wing, if either, is low? Predict what the attitude indicator will show, then check altitude and vertical speed.");
  }
  draw();
  return {destroy(){
    if(opts.draft)opts.draft.state={index:selector.value,checked};
    F.destroy();
  }};
}
